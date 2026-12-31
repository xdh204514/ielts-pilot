import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Tooltip } from './Tooltip';
import { shouldSkipMotion, Spring, SPRING_PRESETS } from '../engine/springPhysics';

/**
 * V10.1 FluidMotion entry-shell core (kept lean for the app-v8 entry chunk):
 * OpticalClipTabs · useDelayedPresence · RouteTransitionStage. Re-exported by FluidMotion.tsx.
 */

export const FLUID_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
export const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export type DataAttrs = Record<string, string | number | boolean | undefined>;

export function canAnimate(el: Element | null): el is HTMLElement & { animate: HTMLElement['animate'] } {
  return !!el && typeof (el as HTMLElement).animate === 'function';
}

/* ------------------------------------------------------------------ */
/* useDelayedPresence */
/* ------------------------------------------------------------------ */

export interface DelayedPresence { mounted: boolean; shown: boolean }

/** Keeps content mounted for `exitMs` after `open` flips false so exits can animate (0ms in tests). */
export function useDelayedPresence(open: boolean, exitMs = 230): DelayedPresence {
  const instant = shouldSkipMotion();
  const [mounted, setMounted] = useState(open);
  const [shown, setShown] = useState(open);

  useEffect(() => {
    if (instant) {
      setMounted(open);
      setShown(open);
      return;
    }
    if (open) {
      setMounted(true);
      let cancelled = false;
      let inner = 0;
      const outer = requestAnimationFrame(() => {
        inner = requestAnimationFrame(() => {
          if (!cancelled) setShown(true);
        });
      });
      return () => {
        cancelled = true;
        cancelAnimationFrame(outer);
        if (inner) cancelAnimationFrame(inner);
      };
    }
    setShown(false);
    const t = window.setTimeout(() => setMounted(false), exitMs);
    return () => window.clearTimeout(t);
  }, [open, exitMs, instant]);

  if (instant) return { mounted: open, shown: open };
  return { mounted: mounted || open, shown: shown && open };
}

/** Keeps lazy modal chunks unloaded until first open, then stays mounted so exit animations finish cleanly. */
export function useLazyModalMount(open: boolean): boolean {
  const [everOpened, setEverOpened] = useState(open);
  if (open && !everOpened) {
    setEverOpened(true);
  }
  return open || everOpened;
}

/* ------------------------------------------------------------------ */
/* Shared tab item model */
/* ------------------------------------------------------------------ */

export interface FluidTabItem<T extends string = string> {
  id: T;
  label: React.ReactNode;
  icon?: React.ReactNode;
  disabled?: boolean;
  title?: string;
  tooltip?: React.ReactNode;
  /** Business data-* attributes applied ONLY to the real <button>. */
  dataAttrs?: DataAttrs;
  ariaLabel?: string;
  className?: string;
  /** Extra trailing node (badges). Receives mirror=true inside the aria-hidden clip layer: never put data-* there. */
  suffix?: (ctx: { mirror: boolean; active: boolean }) => React.ReactNode;
}

export function toDataProps(attrs?: DataAttrs): Record<string, string> {
  const out: Record<string, string> = {};
  if (!attrs) return out;
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === false) continue;
    out[k] = String(v);
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* OpticalClipTabs */
/* ------------------------------------------------------------------ */

export type OpticalClipVariant = 'solid-brand' | 'elevated-card' | 'subtle-pill';

export interface OpticalClipTabsProps<T extends string = string> {
  items: ReadonlyArray<FluidTabItem<T>>;
  value: T | null | undefined;
  onChange: (id: T) => void;
  variant?: OpticalClipVariant;
  ariaLabel?: string;
  size?: 'sm' | 'md';
  className?: string;
  /** Container-level data-* attributes (applied to the real tablist). */
  dataAttrs?: DataAttrs;
  /** Set false when parents wrap items in non-tab semantics (e.g. top navigation). */
  tabRole?: boolean;
}

const MIRROR_BG: Record<OpticalClipVariant, string> = {
  'solid-brand': 'bg-[var(--brand-primary)] text-[var(--brand-on-primary)]',
  'elevated-card': 'bg-[var(--surface-card)] text-[var(--brand-text)]',
  'subtle-pill': 'bg-[color-mix(in_srgb,var(--brand-primary)_9%,var(--surface-canvas))] text-[var(--brand-text)]',
};

export function OpticalClipTabs<T extends string = string>({
  items,
  value,
  onChange,
  variant = 'elevated-card',
  ariaLabel,
  size = 'md',
  className = '',
  dataAttrs,
  tabRole = true,
}: OpticalClipTabsProps<T>): React.ReactElement {
  const baseRef = useRef<HTMLDivElement>(null);
  const mirrorRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const radius = 10;
  const springs = useRef<{ l: Spring; r: Spring } | null>(null);
  const primed = useRef(false);

  const applyClip = () => {
    const m = mirrorRef.current;
    const s = springs.current;
    if (!m || !s) return;
    m.style.clipPath = `inset(0px ${Math.max(0, s.r.x).toFixed(1)}px 0px ${Math.max(0, s.l.x).toFixed(1)}px round ${radius}px)`;
  };
  if (!springs.current) {
    springs.current = {
      l: new Spring(0, SPRING_PRESETS.glider, () => applyClip()),
      r: new Spring(0, SPRING_PRESETS.glider, () => applyClip()),
    };
  }

  const activeIdx = items.findIndex((it) => it.id === value);

  const measure = (snap: boolean) => {
    const base = baseRef.current;
    const m = mirrorRef.current;
    const s = springs.current;
    if (!base || !m || !s) return;
    const btn = activeIdx >= 0 ? btnRefs.current[activeIdx] : null;
    if (!btn) {
      m.style.opacity = '0';
      return;
    }
    m.style.opacity = '1';
    const l = btn.offsetLeft;
    const r = Math.max(0, base.scrollWidth - (l + btn.offsetWidth));
    if (snap || !primed.current) {
      s.l.snap(l);
      s.r.snap(r);
      primed.current = true;
    } else {
      s.l.setTarget(l);
      s.r.setTarget(r);
    }
    applyClip();
    const scroller = base.parentElement;
    if (
      scroller &&
      !shouldSkipMotion() &&
      typeof scroller.scrollTo === 'function' &&
      scroller.scrollWidth > scroller.clientWidth + 4
    ) {
      const targetLeft = Math.max(0, l - (scroller.clientWidth - btn.offsetWidth) / 2);
      scroller.scrollTo({ left: targetLeft, behavior: snap ? 'auto' : 'smooth' });
    }
  };

  useIsoLayoutEffect(() => {
    measure(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIdx, items.length]);

  useEffect(() => {
    const base = baseRef.current;
    if (!base || typeof ResizeObserver !== 'function') return;
    const ro = new ResizeObserver(() => measure(true));
    ro.observe(base);
    const s = springs.current;
    return () => {
      ro.disconnect();
      s?.l.stop();
      s?.r.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIdx]);

  const pad = size === 'sm' ? 'px-2.5 py-1.5 text-[13px]' : 'px-3 py-1.5 text-[13.5px]';
  const itemCls = `${pad} rounded-[10px] font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap`;

  return (
    <div
      className={`relative inline-flex max-w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden rounded-[14px] p-1 ${
        variant === 'subtle-pill' ? '' : 'bg-[var(--surface-inset)]'
      } ${className}`}
    >
      <div
        ref={baseRef}
        role={tabRole ? 'tablist' : undefined}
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
              role={tabRole ? 'tab' : undefined}
              aria-selected={tabRole ? active : undefined}
              aria-current={!tabRole && active ? 'page' : undefined}
              aria-label={it.ariaLabel}
              title={it.title}
              disabled={it.disabled}
              onClick={() => onChange(it.id)}
              className={`${itemCls} relative transition-colors duration-150 disabled:opacity-50 ${
                active
                  ? 'text-[var(--brand-text)]'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-inset)]'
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
          ref={mirrorRef}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 flex items-center gap-1 select-none ${MIRROR_BG[variant]}`}
          style={{ clipPath: 'inset(0px 100% 0px 0px)' }}
        >
          {items.map((it, idx) => (
            <span key={it.id} className={`${itemCls} ${it.className ?? ''}`}>
              {it.icon}
              <span>{it.label}</span>
              {it.suffix?.({ mirror: true, active: idx === activeIdx })}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* RouteTransitionStage (top-level <main> direction-aware transitions) */
/* ------------------------------------------------------------------ */

export type RouteTransitionKind = 'forward' | 'back' | 'depth-in' | 'depth-out' | 'none';

const ROUTE_KEYFRAMES: Record<Exclude<RouteTransitionKind, 'none'>, Keyframe[]> = {
  forward: [
    { opacity: 0, transform: 'translate3d(16px,0,0)' },
    { opacity: 1, transform: 'translate3d(0,0,0)' },
  ],
  back: [
    { opacity: 0, transform: 'translate3d(-16px,0,0)' },
    { opacity: 1, transform: 'translate3d(0,0,0)' },
  ],
  'depth-in': [
    { opacity: 0, transform: 'translate3d(0,10px,0) scale(0.985)' },
    { opacity: 1, transform: 'translate3d(0,0,0) scale(1)' },
  ],
  'depth-out': [
    { opacity: 0, transform: 'translate3d(0,-6px,0) scale(1.01)' },
    { opacity: 1, transform: 'translate3d(0,0,0) scale(1)' },
  ],
};

export interface RouteTransitionStageProps {
  transitionKey: string;
  kind: RouteTransitionKind;
  className?: string;
  children?: React.ReactNode;
}

export const RouteTransitionStage: React.FC<RouteTransitionStageProps> = ({
  transitionKey,
  kind,
  className,
  children,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  useIsoLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const el = ref.current;
    if (kind === 'none' || shouldSkipMotion() || !canAnimate(el)) return;
    const anim = el.animate(ROUTE_KEYFRAMES[kind], { duration: 280, easing: FLUID_EASE });
    return () => anim.cancel();
  }, [transitionKey]);
  return (
    <div ref={ref} className={className} data-route-transition={kind}>
      {children}
    </div>
  );
};
