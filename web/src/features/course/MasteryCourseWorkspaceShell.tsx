import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Check, ChevronDown, PanelLeftClose, PanelLeftOpen, ShieldCheck } from 'lucide-react';
import { useIsoLayoutEffect } from '../../components/FluidMotionCore';
import { Tooltip } from '../../components/Tooltip';
import { shouldSkipMotion, Spring, SPRING_PRESETS } from '../../engine/springPhysics';

/**
 * V10.1 MasteryCourseWorkspaceShell — the single shared layout for multi-unit mastery courses
 * (IeltsStrategyCoursePanel / GrammarStudioView / SoundSpellingStudioView connected + spelling).
 *
 * Contracts:
 * - Outer grid carries NO `.surface-card`; the left <aside> is card #1 and the right column renders
 *   <MasteryUnitPlayer> (card #2) as a sibling => `.surface-card .surface-card` stays 0.
 * - Exactly ONE unit button list in the DOM (desktop sidebar & mobile drawer share the same <aside>);
 *   collapsing the desktop catalog never unmounts unit buttons.
 * - Desktop width springs 256/272px <-> 0px via SPRING_PRESETS.shell (CSS var progress).
 */

const ASIDE_PX = 272;

export type WorkspaceUnitStatus = 'mastered' | 'exempt' | 'progress';

export interface WorkspaceShellUnit {
  unitId: string;
  titleZh: string;
  /** 0..4 completed mastery stages. */
  stagesDone: number;
  status: WorkspaceUnitStatus;
  /** Optional tier heading (rendered when it changes between consecutive units). */
  tierLabel?: string;
}

export interface MasteryWorkspaceContextValue {
  nextUnit: WorkspaceShellUnit | null;
  onSelectNextUnit?: () => void;
}

export const MasteryWorkspaceContext =
  React.createContext<MasteryWorkspaceContextValue | null>(null);

export interface WorkspaceShellRenderApi {
  catalogCollapsed: boolean;
  expandCatalog: () => void;
  /** Present only while the desktop catalog is collapsed. */
  onExpandCatalog?: () => void;
  nextUnit: WorkspaceShellUnit | null;
  onSelectNextUnit?: () => void;
}

export interface MasteryCourseWorkspaceShellProps {
  courseTitle: string;
  icon?: React.ReactNode;
  units: ReadonlyArray<WorkspaceShellUnit>;
  activeUnitId: string;
  onSelectUnit: (unitId: string) => void;
  /** Exact data attribute stamped on every unit button, e.g. `data-ielts-unit-pill`. */
  unitPillAttr: `data-${string}`;
  masteredCount: number;
  /** Data attribute (and value) stamped on the mastery summary, e.g. ['data-grammar-mastery-summary', 'true']. */
  summaryAttr?: [`data-${string}`, string];
  headerNotice?: React.ReactNode;
  sidebarFooter?: React.ReactNode;
  /** Root data attributes (e.g. data-ielts-strategy-course). */
  rootAttrs?: Record<`data-${string}`, string>;
  ariaLabel?: string;
  defaultCollapsed?: boolean;
  children: React.ReactNode | ((api: WorkspaceShellRenderApi) => React.ReactNode);
}

function UnitProgressMark({ unit }: { unit: WorkspaceShellUnit }) {
  if (unit.status === 'mastered') {
    return (
      <span className="inline-flex items-center gap-0.5 text-xs font-medium text-[var(--status-success)]">
        <Check className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
        <span className="font-mono tabular-nums">4/4</span>
      </span>
    );
  }
  if (unit.status === 'exempt') {
    return (
      <span className="inline-flex items-center gap-0.5 text-xs font-medium text-[var(--ink-secondary)]">
        <ShieldCheck className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
        <span>免修</span>
      </span>
    );
  }
  return (
    <span className="font-mono text-xs text-[var(--ink-muted)] tabular-nums">{Math.max(0, Math.min(4, unit.stagesDone))}/4</span>
  );
}

export const MasteryCourseWorkspaceShell: React.FC<MasteryCourseWorkspaceShellProps> = ({
  courseTitle,
  icon,
  units,
  activeUnitId,
  onSelectUnit,
  unitPillAttr,
  masteredCount,
  summaryAttr,
  headerNotice,
  sidebarFooter,
  rootAttrs,
  ariaLabel,
  defaultCollapsed = false,
  children,
}) => {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const [mobileOpen, setMobileOpen] = useState(false);
  const gridRef = useRef<HTMLDivElement>(null);
  const tablistRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const pillPrimedRef = useRef(false);
  const pillSpringsRef = useRef<{ y: Spring; h: Spring } | null>(null);
  const springRef = useRef<Spring | null>(null);
  if (!springRef.current) {
    // Spring runs in pixel space (0..272) so the 0.08px settle threshold stays sub-pixel precise.
    springRef.current = new Spring(defaultCollapsed ? 0 : ASIDE_PX, SPRING_PRESETS.shell, (x) => {
      gridRef.current?.style.setProperty('--ws-aside-p', Math.max(0, Math.min(1, x / ASIDE_PX)).toFixed(4));
    });
  }

  const applyPill = () => {
    const pill = pillRef.current;
    const s = pillSpringsRef.current;
    if (!pill || !s) return;
    pill.style.transform = `translate3d(0, ${s.y.x.toFixed(1)}px, 0)`;
    pill.style.height = `${Math.max(0, s.h.x).toFixed(1)}px`;
  };
  if (!pillSpringsRef.current) {
    pillSpringsRef.current = {
      y: new Spring(0, SPRING_PRESETS.glider, applyPill),
      h: new Spring(0, SPRING_PRESETS.glider, applyPill),
    };
  }

  useEffect(() => {
    const s = springRef.current;
    if (!s) return;
    s.setTarget(collapsed ? 0 : ASIDE_PX);
    return undefined;
  }, [collapsed]);

  useEffect(
    () => () => {
      springRef.current?.stop();
      pillSpringsRef.current?.y.stop();
      pillSpringsRef.current?.h.stop();
    },
    []
  );

  const activeIdx = Math.max(0, units.findIndex((u) => u.unitId === activeUnitId));
  const activeUnit = units[activeIdx];
  const total = units.length;
  const pct = total > 0 ? Math.round((masteredCount / total) * 100) : 0;

  const measurePill = (snap: boolean) => {
    const pill = pillRef.current;
    const s = pillSpringsRef.current;
    if (!pill || !s || shouldSkipMotion()) {
      if (pill) pill.style.opacity = '0';
      return;
    }
    const btn = btnRefs.current[activeIdx];
    if (!btn || btn.offsetHeight <= 0) {
      pill.style.opacity = '0';
      return;
    }
    pill.style.opacity = '1';
    if (snap || !pillPrimedRef.current) {
      s.y.snap(btn.offsetTop);
      s.h.snap(btn.offsetHeight);
      pillPrimedRef.current = true;
    } else {
      s.y.setTarget(btn.offsetTop);
      s.h.setTarget(btn.offsetHeight);
    }
    applyPill();
  };

  useIsoLayoutEffect(() => {
    measurePill(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIdx, units.length, mobileOpen, collapsed]);

  useEffect(() => {
    const list = tablistRef.current;
    if (!list || typeof ResizeObserver !== 'function') return;
    const ro = new ResizeObserver(() => measurePill(true));
    ro.observe(list);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIdx, units.length]);

  const tierStarts = useMemo(() => {
    const set = new Set<number>();
    let prev: string | undefined;
    units.forEach((u, i) => {
      if (u.tierLabel && u.tierLabel !== prev) set.add(i);
      prev = u.tierLabel;
    });
    return set;
  }, [units]);

  const expandCatalog = () => setCollapsed(false);
  const nextUnit = activeIdx >= 0 && activeIdx + 1 < units.length ? units[activeIdx + 1] : null;
  const onSelectNextUnit = useMemo(
    () =>
      nextUnit
        ? () => {
            onSelectUnit(nextUnit.unitId);
            setMobileOpen(false);
          }
        : undefined,
    [nextUnit, onSelectUnit]
  );
  const workspaceCtx = useMemo<MasteryWorkspaceContextValue>(
    () => ({ nextUnit, onSelectNextUnit }),
    [nextUnit, onSelectNextUnit]
  );
  const api: WorkspaceShellRenderApi = {
    catalogCollapsed: collapsed,
    expandCatalog,
    onExpandCatalog: collapsed ? expandCatalog : undefined,
    nextUnit,
    onSelectNextUnit,
  };

  const handleSelect = (id: string) => {
    onSelectUnit(id);
    setMobileOpen(false);
  };

  const summaryProps = summaryAttr ? { [summaryAttr[0]]: summaryAttr[1] } : {};

  return (
    <div
      {...rootAttrs}
      data-mastery-workspace-shell="true"
      data-catalog-collapsed={collapsed ? 'true' : 'false'}
      className="space-y-3"
    >
      {/* Mobile (< md): compact single-row current-unit strip toggling the same <aside> */}
      <button
        type="button"
        data-workspace-mobile-strip="true"
        aria-expanded={mobileOpen}
        onClick={() => setMobileOpen((v) => !v)}
        title={activeUnit ? `${activeUnit.unitId} ${activeUnit.titleZh}` : courseTitle}
        className="press-soft md:hidden w-full min-h-[44px] px-3.5 py-2 rounded-[10px] bg-[var(--surface-inset)] flex items-center gap-2 text-left"
      >
        <span className="px-1.5 py-0.5 rounded-md bg-[var(--brand-primary)] text-[var(--brand-on-primary)] font-mono text-xs font-semibold shrink-0">
          {activeUnit?.unitId}
        </span>
        <span className="flex-1 min-w-0 text-[14px] font-medium text-[var(--ink-primary)] truncate">{activeUnit?.titleZh}</span>
        <span className="text-xs text-[var(--ink-muted)] tabular-nums shrink-0">
          {activeIdx + 1}/{total} 讲
        </span>
        <span className="inline-flex items-center gap-0.5 text-xs font-medium text-[var(--brand-text)] shrink-0">
          {mobileOpen ? '收起目录' : '展开目录'}
          <ChevronDown
            className={`w-3.5 h-3.5 stroke-[1.75] transition-transform duration-200 ${mobileOpen ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </span>
      </button>

      <div
        ref={gridRef}
        data-workspace-grid="true"
        style={{ ['--ws-aside-p' as string]: defaultCollapsed ? '0' : '1' }}
        className="grid grid-cols-1 items-start gap-4 md:[--ws-aside-base:256px] lg:[--ws-aside-base:272px] md:grid-cols-[calc(var(--ws-aside-base)*var(--ws-aside-p))_minmax(0,1fr)] md:gap-[calc(1.25rem*var(--ws-aside-p))]"
      >
        <aside
          data-workspace-catalog="true"
          aria-label={ariaLabel ?? `${courseTitle}目录`}
          className={`surface-card rounded-2xl min-w-0 grid md:block md:sticky md:top-4 transition-[grid-template-rows,opacity,translate,visibility] duration-[240ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
            mobileOpen
              ? 'grid-rows-[1fr] opacity-100'
              : 'grid-rows-[0fr] opacity-0 max-md:border-0 max-md:shadow-none max-md:pointer-events-none max-md:-mt-3'
          } ${collapsed ? 'md:opacity-0 md:-translate-x-3 md:pointer-events-none md:overflow-hidden md:invisible' : 'md:opacity-100'}`}
        >
          <div className="min-h-0 overflow-hidden md:overflow-visible md:w-[var(--ws-aside-base)] min-w-0">
            <div className="px-4 pt-4 pb-3 space-y-2.5 border-b border-[var(--border-hairline)]">
              <div className="flex items-center gap-2 min-w-0">
                <span className="shrink-0 text-[var(--brand-text)]">
                  {icon ?? <BookOpen className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />}
                </span>
                <h2
                  className="flex-1 min-w-0 text-[15px] font-semibold text-[var(--ink-primary)] whitespace-nowrap truncate"
                  title={courseTitle}
                >
                  {courseTitle}
                </h2>
                <Tooltip content="收起目录专注学习" side="bottom">
                  <button
                    type="button"
                    data-workspace-collapse-btn="true"
                    aria-label="收起目录专注学习"
                    onClick={() => setCollapsed(true)}
                    className="hidden md:inline-flex p-1.5 rounded-[10px] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-inset)] transition shrink-0"
                  >
                    <PanelLeftClose className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                  </button>
                </Tooltip>
              </div>
              <div className="space-y-1.5">
                <span
                  {...summaryProps}
                  className="block text-xs font-medium text-[var(--ink-secondary)] tabular-nums"
                >
                  已达标 {masteredCount} / {total} 讲
                </span>
                <div className="h-1 rounded-full bg-[var(--surface-inset)] overflow-hidden" aria-hidden="true">
                  <div
                    className="h-full rounded-full bg-[var(--status-success)] transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
              {headerNotice}
            </div>

            <div
              ref={tablistRef}
              role="tablist"
              aria-orientation="vertical"
              aria-label={ariaLabel ?? `${courseTitle}单元列表`}
              className="relative p-2 space-y-0.5 max-h-[60dvh] md:max-h-[calc(100dvh-11rem)] overflow-y-auto overscroll-contain [scrollbar-gutter:stable] [overflow-anchor:none]"
            >
              <div
                ref={pillRef}
                aria-hidden="true"
                className="pointer-events-none absolute left-2 right-2 top-0 rounded-[10px] bg-[var(--brand-subtle)]"
                style={{ height: 0, opacity: 0 }}
              />
              {units.map((u, i) => {
                const isActive = u.unitId === activeUnit?.unitId;
                const pillProps = { [unitPillAttr]: u.unitId };
                const skipMotion = shouldSkipMotion();
                return (
                  <React.Fragment key={u.unitId}>
                    {tierStarts.has(i) && (
                      <div className="relative z-[1] px-2.5 pt-3 pb-1 text-xs font-medium text-[var(--ink-muted)]" role="presentation">
                        {u.tierLabel}
                      </div>
                    )}
                    <button
                      ref={(el) => {
                        btnRefs.current[i] = el;
                      }}
                      type="button"
                      data-no-press-scale="true"
                      role="tab"
                      aria-selected={isActive}
                      {...pillProps}
                      onClick={() => handleSelect(u.unitId)}
                      className={`relative z-[1] w-full min-h-[44px] px-2.5 py-2 rounded-[10px] text-left flex items-start gap-2.5 transition-colors duration-150 ${
                        isActive
                          ? `${skipMotion ? 'bg-[var(--brand-subtle)] ' : ''}text-[var(--ink-primary)]`
                          : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-inset)]/70 hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      <span
                        className={`mt-0.5 px-1.5 py-0.5 rounded-md font-mono text-xs font-semibold shrink-0 tabular-nums transition-colors duration-200 ${
                          isActive
                            ? 'bg-[var(--brand-primary)] text-[var(--brand-on-primary)]'
                            : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)]'
                        }`}
                      >
                        {u.unitId}
                      </span>
                      <span
                        className="flex-1 min-w-0 text-[13.5px] font-medium leading-snug line-clamp-2"
                        title={u.titleZh}
                      >
                        {u.titleZh}
                      </span>
                      <span className="mt-0.5 shrink-0">
                        <UnitProgressMark unit={u} />
                      </span>
                    </button>
                  </React.Fragment>
                );
              })}
            </div>

            {sidebarFooter && (
              <div data-workspace-sidebar-footer="true" className="px-3 pb-3 pt-2 border-t border-[var(--border-hairline)]">
                {sidebarFooter}
              </div>
            )}
          </div>
        </aside>

        <div className="min-w-0 space-y-3">
          {collapsed && typeof children !== 'function' && (
            <button
              type="button"
              data-workspace-expand-btn="true"
              onClick={expandCatalog}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] bg-[var(--surface-inset)] text-[13px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors"
            >
              <PanelLeftOpen className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              <span>展开目录</span>
            </button>
          )}
          <MasteryWorkspaceContext.Provider value={workspaceCtx}>
            {typeof children === 'function' ? children(api) : children}
          </MasteryWorkspaceContext.Provider>
        </div>
      </div>
    </div>
  );
};

export default MasteryCourseWorkspaceShell;
