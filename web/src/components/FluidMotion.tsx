import React, { useEffect, useRef, useState } from 'react';
import { Tooltip } from './Tooltip';
import { isTestRuntime, shouldSkipMotion, Spring, SPRING_PRESETS } from '../engine/springPhysics';
import {
  canAnimate,
  FLUID_EASE,
  toDataProps,
  useDelayedPresence,
  useIsoLayoutEffect,
  type DataAttrs,
  type FluidTabItem,
} from './FluidMotionCore';

/**
 * V10.1 FluidMotion primitives (zero external motion libraries):
 * LiquidMorphBox · OpticalClipTabs · SpringUnderlineTabs · HydraulicCollapse · useDelayedPresence
 * Under isTestRuntime() every primitive renders synchronously with zero ghosts / zero async delays.
 * OpticalClipTabs / useDelayedPresence / RouteTransitionStage live in FluidMotionCore.tsx (entry-lean) and are re-exported here.
 */
export * from './FluidMotionCore';

/** Recursively strips nested ghosts + id / data-* / role / tabindex / name / for / aria-relations so clones never leak selectors. */
export function sanitizeGhostNode(root: Element): void {
  root.querySelectorAll('.liquid-ghost-layer').forEach((g) => g.remove());
  const all: Element[] = [root, ...Array.from(root.querySelectorAll('*'))];
  for (const el of all) {
    for (const attr of Array.from(el.attributes)) {
      const n = attr.name.toLowerCase();
      if (
        n === 'id' || n === 'role' || n === 'tabindex' || n === 'name' || n === 'for' || n === 'autofocus' ||
        n.startsWith('data-') || n === 'aria-controls' || n === 'aria-labelledby' || n === 'aria-describedby'
      ) {
        el.removeAttribute(attr.name);
      }
    }
  }
  root.setAttribute('aria-hidden', 'true');
  root.setAttribute('inert', '');
}


/* ------------------------------------------------------------------ */
/* HydraulicCollapse */
/* ------------------------------------------------------------------ */

export interface HydraulicCollapseProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  open: boolean;
  /** Anti-spoiler: changing itemKey remounts instantly (no exit fade leaking into the next item). */
  itemKey?: string;
  durationMs?: number;
  children?: React.ReactNode;
  [dataAttr: `data-${string}`]: string | number | boolean | undefined;
}

const HydraulicCollapseInner: React.FC<HydraulicCollapseProps> = ({
  open,
  itemKey: _itemKey,
  durationMs = 230,
  children,
  className = '',
  style,
  ...rest
}) => {
  const { mounted, shown } = useDelayedPresence(open, durationMs);
  const [settledOpen, setSettledOpen] = useState(open);

  useEffect(() => {
    if (!shown) setSettledOpen(false);
    else if (shouldSkipMotion()) setSettledOpen(true);
  }, [shown]);

  if (!mounted) return null;
  const isAnimating = !shouldSkipMotion() && !(shown && settledOpen);
  return (
    <div
      {...rest}
      data-hydraulic-collapse={shown ? 'open' : 'closing'}
      data-hydraulic-animating={isAnimating ? 'true' : undefined}
      className={`grid ${className}`}
      onTransitionEnd={(e) => {
        if (e.target === e.currentTarget && shown) setSettledOpen(true);
      }}
      style={{
        gridTemplateRows: shown ? '1fr' : '0fr',
        opacity: shown ? 1 : 0,
        transform: shown ? 'none' : 'translate3d(0, -4px, 0)',
        transition: `grid-template-rows ${durationMs}ms ${FLUID_EASE}, opacity ${durationMs}ms ${FLUID_EASE}, transform ${durationMs}ms ${FLUID_EASE}`,
        ...style,
      }}
    >
      <div className="min-h-0 min-w-0" style={{ overflow: shown && settledOpen ? 'visible' : 'hidden' }}>
        {children}
      </div>
    </div>
  );
};

export const HydraulicCollapse: React.FC<HydraulicCollapseProps> = (props) => (
  <HydraulicCollapseInner key={props.itemKey ?? '__hc'} {...props} />
);

/* ------------------------------------------------------------------ */
/* LiquidMorphBox */
/* ------------------------------------------------------------------ */

export interface LiquidMorphBoxProps {
  stageKey: string;
  direction?: 1 | -1 | 0;
  /** Glide axis: 'x' for horizontal tab/drill rails (default), 'y' for vertical unit/catalog rails. */
  axis?: 'x' | 'y';
  /**
   * Enable SPRING_PRESETS.shell (420, 38) + ResizeObserver height breathing ONLY on self-contained
   * bordered card shells (e.g. MasteryUnitPlayer's .surface-card). Keep false (default) on transparent
   * outer page wrappers so ancestors of `position: sticky` sidebars never receive `overflow: hidden`.
   */
  animateHeight?: boolean;
  /**
   * Clip exiting ghost layers strictly inside this box while ghosts are active (without running a second
   * nested height spring). Ideal for inner stages above static footers inside an animateHeight card shell.
   */
  clipExit?: boolean;
  className?: string;
  innerClassName?: string;
  children?: React.ReactNode;
}

const MAX_GHOSTS = 2;

class LiquidMorphBoxAnimated extends React.Component<LiquidMorphBoxProps> {
  private shellRef = React.createRef<HTMLDivElement>();
  private liveRef = React.createRef<HTMLDivElement>();
  private lastHeight = 0;
  private ro: ResizeObserver | null = null;
  private liveAnim: Animation | null = null;
  private ghosts = new Set<HTMLElement>();
  private spring = new Spring(0, SPRING_PRESETS.shell, () => this.syncShellStyle());

  componentDidMount(): void {
    this.syncHeightObserver();
  }

  componentWillUnmount(): void {
    this.detachHeightObserver();
    this.spring.stop();
    this.liveAnim?.cancel();
    this.ghosts.clear();
  }

  private syncHeightObserver(): void {
    const live = this.liveRef.current;
    if (!live || !this.props.animateHeight) {
      this.detachHeightObserver();
      return;
    }
    this.lastHeight = live.offsetHeight;
    this.spring.snap(this.lastHeight);
    if (!this.ro && typeof ResizeObserver === 'function') {
      this.ro = new ResizeObserver(() => this.handleResize());
      this.ro.observe(live);
    }
  }

  private detachHeightObserver(): void {
    this.ro?.disconnect();
    this.ro = null;
    const shell = this.shellRef.current;
    if (shell) {
      shell.style.height = '';
      shell.style.overflow = '';
    }
  }

  private releaseGhost(g: HTMLElement): void {
    if (this.ghosts.delete(g)) {
      g.remove();
      this.syncShellStyle();
    }
  }

  getSnapshotBeforeUpdate(prevProps: LiquidMorphBoxProps): HTMLElement | null {
    const live = this.liveRef.current;
    if (!live || prevProps.stageKey === this.props.stageKey || shouldSkipMotion()) return null;
    return live.cloneNode(true) as HTMLElement;
  }

  componentDidUpdate(prevProps: LiquidMorphBoxProps, _s: unknown, ghost: HTMLElement | null): void {
    if (prevProps.animateHeight !== this.props.animateHeight) {
      this.syncHeightObserver();
    }
    if (!ghost || prevProps.stageKey === this.props.stageKey) return;
    const shell = this.shellRef.current;
    const live = this.liveRef.current;
    if (!shell || !live) return;
    const dir = this.props.direction ?? 0;
    const axis = this.props.axis ?? 'x';
    const travel = axis === 'y' ? 20 : 24;
    const outX = axis === 'x' && dir !== 0 ? -dir * travel : 0;
    const outY = axis === 'y' ? (dir === 0 ? -12 : -dir * travel) : dir === 0 ? -12 : 0;
    const inX = axis === 'x' && dir !== 0 ? dir * travel : 0;
    const inY = axis === 'y' ? (dir === 0 ? 12 : dir * travel) : dir === 0 ? 12 : 0;

    sanitizeGhostNode(ghost);
    ghost.className = `${this.props.innerClassName ?? ''} liquid-ghost-layer pointer-events-none`;
    ghost.style.cssText = 'position:absolute;top:0;left:0;right:0;pointer-events:none;will-change:transform,opacity,filter;';
    if (this.ghosts.size >= MAX_GHOSTS) {
      const oldest = this.ghosts.values().next().value;
      if (oldest) this.releaseGhost(oldest);
    }
    this.ghosts.add(ghost);
    shell.appendChild(ghost);
    if (this.props.clipExit && !this.props.animateHeight) {
      this.syncShellStyle();
    }

    if (canAnimate(ghost)) {
      const anim = ghost.animate(
        [
          { opacity: 1, transform: 'translate3d(0,0,0) scale(1)', filter: 'blur(0px)' },
          { opacity: 0, transform: `translate3d(${outX}px, ${outY}px, 0) scale(0.978)`, filter: 'blur(4px)' },
        ],
        { duration: 195, easing: FLUID_EASE, fill: 'forwards' }
      );
      anim.onfinish = () => this.releaseGhost(ghost);
      anim.oncancel = () => this.releaseGhost(ghost);
    } else {
      this.releaseGhost(ghost);
    }

    if (this.props.animateHeight) {
      // Card shell height breathes from its current visual height to the new content height.
      const fromH = this.spring.settled ? this.lastHeight : this.spring.x;
      const nextH = live.offsetHeight;
      this.lastHeight = nextH;
      if (Math.abs(nextH - fromH) > 0.5 || !this.spring.settled) {
        if (this.spring.settled) this.spring.x = fromH;
        this.spring.setTarget(nextH);
      }
      this.syncShellStyle();
    }

    this.liveAnim?.cancel();
    if (canAnimate(live)) {
      this.liveAnim = live.animate(
        [
          {
            opacity: 0,
            transform: `translate3d(${inX}px, ${inY}px, 0) scale(0.985)`,
            filter: 'blur(4px)',
          },
          { opacity: 1, transform: 'translate3d(0,0,0) scale(1)', filter: 'blur(0px)' },
        ],
        { duration: 265, easing: FLUID_EASE, fill: 'both' }
      );
      const done = this.liveAnim;
      done.onfinish = () => {
        // Release fill so transforms never trap fixed/sticky descendants after settling.
        if (this.liveAnim === done) done.cancel();
      };
    }
  }

  private handleResize(): void {
    if (!this.props.animateHeight) return;
    const live = this.liveRef.current;
    if (!live) return;
    const h = live.offsetHeight;
    if (Math.abs(h - this.lastHeight) < 0.5) return;
    if (this.ghosts.size === 0 && live.querySelector('[data-hydraulic-animating="true"]')) {
      this.lastHeight = h;
      this.spring.snap(h);
      this.syncShellStyle();
      return;
    }
    if (this.spring.settled) {
      this.spring.x = this.lastHeight;
    }
    this.lastHeight = h;
    this.spring.setTarget(h);
    this.syncShellStyle();
  }

  private syncShellStyle(): void {
    const shell = this.shellRef.current;
    if (!shell) return;
    if (!this.props.animateHeight) {
      if (this.props.clipExit) {
        shell.style.overflow = this.ghosts.size > 0 ? 'hidden' : '';
      }
      return;
    }
    if (!this.spring.settled) {
      shell.style.height = `${this.spring.x.toFixed(1)}px`;
      shell.style.overflow = 'hidden';
    } else {
      shell.style.height = '';
      shell.style.overflow = this.ghosts.size > 0 ? 'hidden' : '';
    }
  }

  render(): React.ReactNode {
    return (
      <div
        ref={this.shellRef}
        className={`relative [overflow-anchor:none] ${this.props.className ?? ''}`}
        data-liquid-morph-box="true"
        data-liquid-animate-height={this.props.animateHeight ? 'true' : undefined}
      >
        <div ref={this.liveRef} className={this.props.innerClassName}>
          {this.props.children}
        </div>
      </div>
    );
  }
}

export const LiquidMorphBox: React.FC<LiquidMorphBoxProps> = (props) => {
  if (isTestRuntime()) {
    return (
      <div
        className={`relative [overflow-anchor:none] ${props.className ?? ''}`}
        data-liquid-morph-box="true"
        data-liquid-animate-height={props.animateHeight ? 'true' : undefined}
      >
        <div className={props.innerClassName}>{props.children}</div>
      </div>
    );
  }
  return <LiquidMorphBoxAnimated {...props} />;
};

/* ------------------------------------------------------------------ */
/* SpringUnderlineTabs */
/* ------------------------------------------------------------------ */

export interface SpringUnderlineTabsProps<T extends string = string> {
  items: ReadonlyArray<FluidTabItem<T>>;
  value: T | null | undefined;
  onChange: (id: T) => void;
  ariaLabel?: string;
  className?: string;
  dataAttrs?: DataAttrs;
}

export function SpringUnderlineTabs<T extends string = string>({
  items,
  value,
  onChange,
  ariaLabel,
  className = '',
  dataAttrs,
}: SpringUnderlineTabsProps<T>): React.ReactElement {
  const rowRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const primed = useRef(false);
  const springs = useRef<{ l: Spring; w: Spring } | null>(null);

  const applyBar = () => {
    const bar = barRef.current;
    const s = springs.current;
    if (!bar || !s) return;
    bar.style.transform = `translate3d(${s.l.x.toFixed(1)}px, 0, 0) scaleX(${Math.max(0, s.w.x).toFixed(2)})`;
  };
  if (!springs.current) {
    springs.current = {
      l: new Spring(0, SPRING_PRESETS.glider, () => applyBar()),
      w: new Spring(0, SPRING_PRESETS.glider, () => applyBar()),
    };
  }
  const activeIdx = items.findIndex((it) => it.id === value);

  const measure = (snap: boolean) => {
    const s = springs.current;
    const bar = barRef.current;
    if (!s || !bar) return;
    const btn = activeIdx >= 0 ? btnRefs.current[activeIdx] : null;
    if (!btn) {
      bar.style.opacity = '0';
      return;
    }
    bar.style.opacity = '1';
    if (snap || !primed.current) {
      s.l.snap(btn.offsetLeft);
      s.w.snap(btn.offsetWidth);
      primed.current = true;
    } else {
      s.l.setTarget(btn.offsetLeft);
      s.w.setTarget(btn.offsetWidth);
    }
    applyBar();
    const scroller = rowRef.current?.parentElement;
    if (
      scroller &&
      !shouldSkipMotion() &&
      typeof scroller.scrollTo === 'function' &&
      scroller.scrollWidth > scroller.clientWidth + 4
    ) {
      const targetLeft = Math.max(0, btn.offsetLeft - (scroller.clientWidth - btn.offsetWidth) / 2);
      scroller.scrollTo({ left: targetLeft, behavior: snap ? 'auto' : 'smooth' });
    }
  };

  useIsoLayoutEffect(() => {
    measure(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIdx, items.length]);

  useEffect(() => {
    const row = rowRef.current;
    if (!row || typeof ResizeObserver !== 'function') return;
    const ro = new ResizeObserver(() => measure(true));
    ro.observe(row);
    const s = springs.current;
    return () => {
      ro.disconnect();
      s?.l.stop();
      s?.w.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIdx]);

  return (
    <div className={`relative max-w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden border-b border-[var(--border-hairline)] ${className}`}>
      <div
        ref={rowRef}
        role="tablist"
        aria-label={ariaLabel}
        className="relative flex min-w-max shrink-0 items-center gap-1"
        {...toDataProps(dataAttrs)}
      >
        {items.map((it, idx) => {
          const active = idx === activeIdx;
          const btn = (
            <button
              key={it.id}
              ref={(el) => {
                btnRefs.current[idx] = el;
              }}
              type="button"
              data-no-press-scale="true"
              role="tab"
              aria-selected={active}
              aria-label={it.ariaLabel}
              title={it.title}
              disabled={it.disabled}
              onClick={() => onChange(it.id)}
              className={`relative min-h-[44px] px-3 py-2.5 text-[14px] inline-flex items-center gap-1.5 whitespace-nowrap transition-colors duration-150 disabled:opacity-50 ${
                active
                  ? 'text-[var(--brand-text)] font-semibold'
                  : 'text-[var(--ink-secondary)] font-medium hover:text-[var(--ink-primary)]'
              } ${it.className ?? ''}`}
              {...toDataProps(it.dataAttrs)}
            >
              {it.icon}
              <span>{it.label}</span>
              {it.suffix?.({ mirror: false, active })}
            </button>
          );
          return it.tooltip ? (
            <Tooltip key={it.id} content={it.tooltip}>
              {btn}
            </Tooltip>
          ) : (
            btn
          );
        })}
        <div
          ref={barRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 bottom-0 h-[2px] w-px origin-left bg-[var(--brand-primary)] dark:bg-[var(--brand-text)]"
          style={{ transform: 'translate3d(0, 0, 0) scaleX(0)' }}
        />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* FluidModalShell (accessible enter/exit modal & right-drawer shell) */
/* ------------------------------------------------------------------ */

export interface FluidModalShellProps {
  open: boolean;
  onClose?: () => void;
  variant?: 'dialog' | 'drawer-right';
  ariaLabel?: string;
  ariaLabelledBy?: string;
  zIndexClass?: string;
  overlayClassName?: string;
  backdropClassName?: string;
  panelClassName?: string;
  dataAttrs?: DataAttrs;
  exitMs?: number;
  closeOnBackdrop?: boolean;
  children?: React.ReactNode;
}

export const FluidModalShell: React.FC<FluidModalShellProps> = ({
  open,
  onClose,
  variant = 'dialog',
  ariaLabel,
  ariaLabelledBy,
  zIndexClass = 'z-50',
  overlayClassName,
  backdropClassName = 'bg-zinc-950/55 backdrop-blur-xs',
  panelClassName = '',
  dataAttrs,
  exitMs = 175,
  closeOnBackdrop = true,
  children,
}) => {
  const { mounted, shown } = useDelayedPresence(open, exitMs);

  useEffect(() => {
    if (!open || !onClose) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!mounted) return null;

  const isDrawer = variant === 'drawer-right';
  const defaultOverlay = isDrawer
    ? `fixed inset-0 ${zIndexClass} flex justify-end`
    : `fixed inset-0 ${zIndexClass} flex items-center justify-center p-3 sm:p-5 overflow-y-auto overscroll-contain`;
  const closedTransform = isDrawer
    ? 'translate3d(28px, 0, 0)'
    : 'translate3d(0, 8px, 0) scale(0.975)';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      data-state={shown ? 'open' : 'closed'}
      className={overlayClassName ?? defaultOverlay}
      style={{ pointerEvents: shown ? undefined : 'none' }}
      {...toDataProps(dataAttrs)}
    >
      <div
        aria-hidden="true"
        onClick={closeOnBackdrop ? onClose : undefined}
        className={`fixed inset-0 ${backdropClassName}`}
        style={{
          opacity: shown ? 1 : 0,
          transition: `opacity ${exitMs}ms ${FLUID_EASE}`,
        }}
      />
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative z-10 overscroll-contain ${panelClassName}`}
        style={{
          opacity: shown ? 1 : 0,
          transform: shown ? 'none' : closedTransform,
          transition: `opacity ${exitMs}ms ${FLUID_EASE}, transform ${exitMs}ms ${FLUID_EASE}`,
        }}
      >
        {children}
      </div>
    </div>
  );
};
