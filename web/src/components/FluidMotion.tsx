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

/** Recursively strips id / data-* / role / tabindex / name / for / aria-relations so clones never leak selectors. */
export function sanitizeGhostNode(root: Element): void {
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
  return (
    <div
      {...rest}
      data-hydraulic-collapse={shown ? 'open' : 'closing'}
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
  private spring = new Spring(0, SPRING_PRESETS.shell, (x, settled) => this.applyHeight(x, settled));

  componentDidMount(): void {
    const live = this.liveRef.current;
    if (!live) return;
    this.lastHeight = live.offsetHeight;
    this.spring.snap(this.lastHeight);
    if (typeof ResizeObserver === 'function') {
      this.ro = new ResizeObserver(() => this.handleResize());
      this.ro.observe(live);
    }
  }

  componentWillUnmount(): void {
    this.ro?.disconnect();
    this.spring.stop();
    this.liveAnim?.cancel();
  }

  getSnapshotBeforeUpdate(prevProps: LiquidMorphBoxProps): HTMLElement | null {
    const live = this.liveRef.current;
    if (!live || prevProps.stageKey === this.props.stageKey || shouldSkipMotion()) return null;
    return live.cloneNode(true) as HTMLElement;
  }

  componentDidUpdate(prevProps: LiquidMorphBoxProps, _s: unknown, ghost: HTMLElement | null): void {
    if (!ghost || prevProps.stageKey === this.props.stageKey) return;
    const shell = this.shellRef.current;
    const live = this.liveRef.current;
    if (!shell || !live) return;
    const dir = this.props.direction ?? 0;

    sanitizeGhostNode(ghost);
    ghost.className = `${this.props.innerClassName ?? ''} liquid-ghost-layer pointer-events-none`;
    ghost.style.cssText = 'position:absolute;top:0;left:0;right:0;pointer-events:none;will-change:transform,opacity,filter;';
    const ghosts = shell.querySelectorAll(':scope > .liquid-ghost-layer');
    if (ghosts.length >= MAX_GHOSTS) ghosts[0].remove();
    shell.appendChild(ghost);

    const offX = dir === 0 ? 0 : -dir * 22;
    const offY = dir === 0 ? -12 : 0;
    if (canAnimate(ghost)) {
      const anim = ghost.animate(
        [
          { opacity: 1, transform: 'translate3d(0,0,0) scale(1)', filter: 'blur(0px)' },
          { opacity: 0, transform: `translate3d(${offX}px, ${offY}px, 0) scale(0.982)`, filter: 'blur(4px)' },
        ],
        { duration: 190, easing: FLUID_EASE, fill: 'forwards' }
      );
      anim.onfinish = () => ghost.remove();
      anim.oncancel = () => ghost.remove();
    } else {
      (ghost as HTMLElement).remove();
    }

    // Shell height breathes from its current visual height to the new content height.
    const fromH = this.spring.settled ? this.lastHeight : this.spring.x;
    if (this.spring.settled) this.spring.x = fromH;
    this.lastHeight = live.offsetHeight;
    this.applyHeight(fromH, false);
    this.spring.setTarget(this.lastHeight);

    this.liveAnim?.cancel();
    if (canAnimate(live)) {
      this.liveAnim = live.animate(
        [
          {
            opacity: 0,
            transform: `translate3d(${dir === 0 ? 0 : dir * 22}px, ${dir === 0 ? 12 : 0}px, 0) scale(0.988)`,
            filter: 'blur(4px)',
          },
          { opacity: 1, transform: 'translate3d(0,0,0) scale(1)', filter: 'blur(0px)' },
        ],
        { duration: 260, easing: FLUID_EASE, fill: 'both' }
      );
      const done = this.liveAnim;
      done.onfinish = () => {
        // Release fill so transforms never trap fixed/sticky descendants after settling.
        if (this.liveAnim === done) done.cancel();
      };
    }
  }

  private handleResize(): void {
    const live = this.liveRef.current;
    if (!live) return;
    const h = live.offsetHeight;
    if (Math.abs(h - this.lastHeight) < 0.5) return;
    if (this.spring.settled) {
      this.spring.x = this.lastHeight;
      this.applyHeight(this.lastHeight, false);
    }
    this.lastHeight = h;
    this.spring.setTarget(h);
  }

  private applyHeight(x: number, settled: boolean): void {
    const shell = this.shellRef.current;
    if (!shell) return;
    if (settled) {
      shell.style.height = '';
      shell.style.overflow = '';
    } else {
      shell.style.height = `${x.toFixed(1)}px`;
      shell.style.overflow = 'hidden';
    }
  }

  render(): React.ReactNode {
    return (
      <div ref={this.shellRef} className={`relative ${this.props.className ?? ''}`} data-liquid-morph-box="true">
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
      <div className={props.className} data-liquid-morph-box="true">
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
    bar.style.transform = `translate3d(${s.l.x.toFixed(1)}px, 0, 0)`;
    bar.style.width = `${Math.max(0, s.w.x).toFixed(1)}px`;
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
    <div className={`relative max-w-full overflow-x-auto border-b border-[var(--border-hairline)] ${className}`}>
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
              role="tab"
              aria-selected={active}
              aria-label={it.ariaLabel}
              title={it.title}
              disabled={it.disabled}
              onClick={() => onChange(it.id)}
              className={`relative px-3 py-2.5 text-[14px] inline-flex items-center gap-1.5 whitespace-nowrap transition-colors duration-150 disabled:opacity-50 ${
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
          className="pointer-events-none absolute left-0 bottom-0 h-[2px] rounded-full bg-[var(--brand-primary)] dark:bg-[var(--brand-text)]"
          style={{ width: 0 }}
        />
      </div>
    </div>
  );
}
