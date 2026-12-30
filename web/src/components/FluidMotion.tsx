import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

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
 * Hydraulic 0fr -> 1fr height transition wrapper so expanding hints/translations
 * never kick content below abruptly, while keeping unmounted state clean when closed.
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
  const [entered, setEntered] = useState(open);

  useEffect(() => {
    if (open) {
      const raf = requestAnimationFrame(() => setEntered(true));
      return () => cancelAnimationFrame(raf);
    }
    setEntered(false);
    return undefined;
  }, [open]);

  if (!open) return null;

  return (
    <div
      data-open={entered ? 'true' : 'false'}
      className={`hydraulic-collapse ${className}`}
    >
      <div className="hydraulic-collapse-inner">{children}</div>
    </div>
  );
};
