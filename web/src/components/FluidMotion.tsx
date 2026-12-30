import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export type FluidTransitionScope = 'route' | 'hub' | 'sub' | 'card';
export type FluidTransitionDirection =
  | 'forward'
  | 'back'
  | 'depth-in'
  | 'depth-out'
  | 'slide-up'
  | 'slide-down'
  | 'cross';

interface BrowserViewTransition {
  finished: Promise<void>;
  skipTransition: () => void;
}

let inFlightVt: BrowserViewTransition | null = null;
let vtEpoch = 0;

function isTestRuntime(): boolean {
  if (import.meta.env.MODE === 'test') return true;
  return typeof globalThis !== 'undefined' && '__vitest_worker__' in globalThis;
}

export function supportsNativeViewTransition(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  if (isTestRuntime()) return false;
  return typeof (document as Document & { startViewTransition?: unknown }).startViewTransition === 'function';
}

/**
 * Runs a scoped, directional native View Transition on `[data-vt-target="<scope>"]`
 * while keeping top navs, sliding pills, and sidebars 100% live & unfrozen.
 * Gracefully degrades to a synchronous update in Vitest, reduced-motion, or older browsers.
 */
export function runScopedViewTransition(
  scope: FluidTransitionScope,
  dir: FluidTransitionDirection,
  updateFn: () => void
): void {
  if (!supportsNativeViewTransition()) {
    updateFn();
    return;
  }
  const startVt = (
    document as Document & {
      startViewTransition: (cb: () => void) => BrowserViewTransition;
    }
  ).startViewTransition;
  const reduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const targetExists = Boolean(document.querySelector(`[data-vt-target="${scope}"]`));

  if (reduced || !targetExists) {
    updateFn();
    return;
  }

  if (inFlightVt) {
    try {
      inFlightVt.skipTransition();
    } catch {
      // Ignore already-finished transitions
    }
    inFlightVt = null;
  }

  const html = document.documentElement;
  const myEpoch = ++vtEpoch;
  html.setAttribute('data-vt-scope', scope);
  html.setAttribute('data-vt-dir', dir);

  try {
    const vt = startVt.call(document, () => {
      flushSync(() => {
        updateFn();
      });
    });
    inFlightVt = vt;
    void vt.finished
      .catch(() => {})
      .finally(() => {
        if (inFlightVt === vt) {
          inFlightVt = null;
        }
        if (vtEpoch === myEpoch) {
          html.removeAttribute('data-vt-scope');
          html.removeAttribute('data-vt-dir');
        }
      });
  } catch {
    html.removeAttribute('data-vt-scope');
    html.removeAttribute('data-vt-dir');
    updateFn();
  }
}

export interface FluidStageProps extends React.HTMLAttributes<HTMLDivElement> {
  target: FluidTransitionScope;
  stageKey: string;
  children: React.ReactNode;
}

/**
 * Marks a swapped view region for scoped View Transitions.
 * On View-Transition-capable browsers, renders a stable single container with zero
 * inner keyframe wrappers (avoiding post-VT replay or redundant subtree remounts).
 * On legacy browsers without View Transitions, plays `.vt-fallback-enter` per stageKey.
 */
export const FluidStage: React.FC<FluidStageProps> = ({
  target,
  stageKey,
  className = '',
  children,
  ...rest
}) => {
  const hasVt = supportsNativeViewTransition();
  if (hasVt) {
    return (
      <div data-vt-target={target} className={className} {...rest}>
        {children}
      </div>
    );
  }
  return (
    <div data-vt-target={target} className={className} {...rest}>
      <div key={stageKey} className="vt-fallback-enter">
        {children}
      </div>
    </div>
  );
};

/**
 * Attaches a gliding background pill ('pill' = Style A) or bottom ink rule ('underline' = Style B)
 * to any segmented tab container without changing button children or their data-* contracts.
 */
export interface FluidGliderTrackProps extends React.HTMLAttributes<HTMLDivElement> {
  activeKey: string | number;
  variant?: 'pill' | 'underline' | 'subtle-pill';
  children: React.ReactNode;
}

export const FluidGliderTrack: React.FC<FluidGliderTrackProps> = ({
  activeKey,
  variant = 'pill',
  className = '',
  children,
  ...rest
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [box, setBox] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });
  const hasMeasuredRef = useRef(false);

  const measure = useCallback(() => {
    const host = trackRef.current;
    if (!host) return;
    const activeEl = host.querySelector<HTMLElement>('[data-fluid-active="true"]');
    if (!activeEl) {
      setBox((prev) => (prev.ready ? { ...prev, ready: false } : prev));
      return;
    }
    const left = activeEl.offsetLeft;
    const width = activeEl.offsetWidth;
    if (width <= 0) return;
    setBox({ left, width, ready: true });
    hasMeasuredRef.current = true;
  }, []);

  useIsoLayoutEffect(() => {
    measure();
  }, [activeKey, children, measure]);

  useEffect(() => {
    const host = trackRef.current;
    if (!host || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(host);
    const activeEl = host.querySelector<HTMLElement>('[data-fluid-active="true"]');
    if (activeEl) ro.observe(activeEl);
    return () => ro.disconnect();
  }, [activeKey, measure]);

  const gliderClass =
    variant === 'underline'
      ? 'pointer-events-none absolute bottom-0 left-0 h-[2px] rounded-full bg-[var(--brand-primary)] dark:bg-[var(--brand-text)]'
      : variant === 'subtle-pill'
        ? 'pointer-events-none absolute top-0 bottom-0 left-0 rounded-[10px] bg-[var(--brand-subtle)]'
        : 'pointer-events-none absolute top-1 bottom-1 left-0 rounded-[10px] bg-[var(--surface-card)] shadow-2xs border border-[var(--border-hairline)]';

  return (
    <div ref={trackRef} className={`relative ${className}`} {...rest}>
      <span
        aria-hidden="true"
        style={{
          width: `${box.width}px`,
          transform: `translate3d(${box.left}px, 0, 0)`,
          opacity: box.ready ? 1 : 0,
        }}
        className={`${gliderClass} ${hasMeasuredRef.current ? 'fluid-glider' : ''}`}
      />
      {children}
    </div>
  );
};

/**
 * Keeps a collapsible/floating element mounted during its exit transition so
 * closing/collapsing fades & shrinks progressively instead of vanishing in 0ms.
 * Falls back to synchronous 0ms unmount in Vitest so DOM assertions stay deterministic.
 */
export function useDelayedPresence(
  open: boolean,
  exitMs = 230
): { mounted: boolean; active: boolean } {
  const isVitest = isTestRuntime();
  const [mounted, setMounted] = useState(open);
  const [active, setActive] = useState(open);

  useEffect(() => {
    if (isVitest) {
      setMounted(open);
      setActive(open);
      return undefined;
    }
    if (open) {
      setMounted(true);
      let raf2 = 0;
      const raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => setActive(true));
      });
      return () => {
        cancelAnimationFrame(raf1);
        if (raf2) cancelAnimationFrame(raf2);
      };
    }
    setActive(false);
    const timer = window.setTimeout(() => {
      setMounted(false);
    }, exitMs);
    return () => window.clearTimeout(timer);
  }, [exitMs, isVitest, open]);

  if (isVitest) {
    return { mounted: open, active: open };
  }

  return { mounted: open || mounted, active: open && active };
}

/**
 * Hydraulic 0fr <-> 1fr bidirectional height + opacity transition wrapper:
 * - Expanding smoothly pushes content below;
 * - Collapsing smoothly folds up (1fr -> 0fr) & fades out over 235ms before unmounting!
 */
export interface HydraulicCollapseProps {
  open: boolean;
  className?: string;
  children: React.ReactNode;
}

export const HydraulicCollapse: React.FC<HydraulicCollapseProps> = ({
  open,
  className = '',
  children,
}) => {
  const { mounted, active } = useDelayedPresence(open, 240);

  if (!mounted) return null;

  return (
    <div
      data-open={active ? 'true' : 'false'}
      aria-hidden={!open ? 'true' : undefined}
      className={`hydraulic-collapse ${!open ? 'pointer-events-none' : ''} ${className}`}
    >
      <div className="hydraulic-collapse-inner">{children}</div>
    </div>
  );
};
