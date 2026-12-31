import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export interface TooltipProps {
  content: React.ReactNode;
  children: React.ReactElement<Record<string, unknown>>;
  side?: 'top' | 'bottom' | 'right';
  delayMs?: number;
  disabled?: boolean;
  maxWidthClass?: string;
}

interface Coords {
  top: number;
  left: number;
  resolvedSide: 'top' | 'bottom' | 'right';
}

let lastTooltipClosedAt = 0;
const TOOLTIP_WARM_WINDOW_MS = 400;

export const Tooltip: React.FC<TooltipProps> = ({
  content,
  children,
  side = 'top',
  delayMs = 110,
  disabled = false,
  maxWidthClass = 'max-w-xs sm:max-w-sm',
}) => {
  const [open, setOpen] = useState(false);
  const [anchorRect, setAnchorRect] = useState<DOMRect | null>(null);
  const [coords, setCoords] = useState<Coords | null>(null);
  const timerRef = useRef<number | null>(null);
  const bubbleRef = useRef<HTMLDivElement | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const hide = useCallback(() => {
    clearTimer();
    setOpen((wasOpen) => {
      if (wasOpen) lastTooltipClosedAt = Date.now();
      return false;
    });
  }, [clearTimer]);

  const scheduleShow = useCallback(
    (el: HTMLElement) => {
      if (disabled || !content) return;
      clearTimer();
      const effectiveDelay =
        Date.now() - lastTooltipClosedAt <= TOOLTIP_WARM_WINDOW_MS ? 0 : delayMs;
      if (effectiveDelay === 0) {
        setAnchorRect(el.getBoundingClientRect());
        setOpen(true);
        return;
      }
      timerRef.current = window.setTimeout(() => {
        setAnchorRect(el.getBoundingClientRect());
        setOpen(true);
      }, effectiveDelay);
    },
    [clearTimer, content, delayMs, disabled]
  );

  useEffect(() => () => clearTimer(), [clearTimer]);

  useEffect(() => {
    if (!open) return;
    const onScrollOrResize = () => hide();
    window.addEventListener('scroll', onScrollOrResize, true);
    window.addEventListener('resize', onScrollOrResize);
    return () => {
      window.removeEventListener('scroll', onScrollOrResize, true);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [open, hide]);

  useLayoutEffect(() => {
    if (!open || !anchorRect || !bubbleRef.current) return;
    const bRect = bubbleRef.current.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const gap = 8;
    const pad = 12;

    if (side === 'right' && anchorRect.right + gap + bRect.width + pad <= vw) {
      const top = Math.min(
        Math.max(pad, anchorRect.top + anchorRect.height / 2 - bRect.height / 2),
        vh - bRect.height - pad
      );
      setCoords({ top, left: anchorRect.right + gap, resolvedSide: 'right' });
      return;
    }

    let resolvedSide: 'top' | 'bottom' = side === 'bottom' ? 'bottom' : 'top';
    if (resolvedSide === 'top' && anchorRect.top - gap - bRect.height < pad) {
      resolvedSide = 'bottom';
    } else if (resolvedSide === 'bottom' && anchorRect.bottom + gap + bRect.height > vh - pad) {
      resolvedSide = 'top';
    }

    const top =
      resolvedSide === 'top'
        ? Math.max(pad, anchorRect.top - gap - bRect.height)
        : Math.min(vh - bRect.height - pad, anchorRect.bottom + gap);

    const rawLeft = anchorRect.left + anchorRect.width / 2 - bRect.width / 2;
    const left = Math.min(Math.max(pad, rawLeft), Math.max(pad, vw - bRect.width - pad));

    setCoords({ top, left, resolvedSide });
  }, [open, anchorRect, side, content]);

  if (disabled || !content) {
    return children;
  }

  const childProps = children.props;

  const cloned = React.cloneElement(children, {
    onPointerEnter: (e: React.PointerEvent<HTMLElement>) => {
      if (typeof childProps.onPointerEnter === 'function') {
        (childProps.onPointerEnter as (ev: React.PointerEvent<HTMLElement>) => void)(e);
      }
      if (e.pointerType === 'touch') return;
      scheduleShow(e.currentTarget);
    },
    onPointerLeave: (e: React.PointerEvent<HTMLElement>) => {
      if (typeof childProps.onPointerLeave === 'function') {
        (childProps.onPointerLeave as (ev: React.PointerEvent<HTMLElement>) => void)(e);
      }
      hide();
    },
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
      if (typeof childProps.onPointerDown === 'function') {
        (childProps.onPointerDown as (ev: React.PointerEvent<HTMLElement>) => void)(e);
      }
      hide();
    },
    onFocus: (e: React.FocusEvent<HTMLElement>) => {
      if (typeof childProps.onFocus === 'function') {
        (childProps.onFocus as (ev: React.FocusEvent<HTMLElement>) => void)(e);
      }
      if (e.currentTarget.matches(':focus-visible')) {
        scheduleShow(e.currentTarget);
      }
    },
    onBlur: (e: React.FocusEvent<HTMLElement>) => {
      if (typeof childProps.onBlur === 'function') {
        (childProps.onBlur as (ev: React.FocusEvent<HTMLElement>) => void)(e);
      }
      hide();
    },
  });

  return (
    <>
      {cloned}
      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={bubbleRef}
            role="tooltip"
            style={{
              top: coords ? `${coords.top}px` : '-9999px',
              left: coords ? `${coords.left}px` : '-9999px',
              opacity: coords ? 1 : 0,
              transform: coords
                ? 'translate3d(0, 0, 0) scale(1)'
                : side === 'bottom'
                  ? 'translate3d(0, -3px, 0) scale(0.96)'
                  : 'translate3d(0, 3px, 0) scale(0.96)',
            }}
            className={`fixed z-[100] pointer-events-none ${maxWidthClass} rounded-lg bg-[#18181B] dark:bg-[#27272A] text-[#F4F4F5] border border-white/10 px-3 py-1.5 text-xs font-medium leading-relaxed shadow-[var(--shadow-popover)] transition-[opacity,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]`}
          >
            {content}
          </div>,
          document.body
        )}
    </>
  );
};
