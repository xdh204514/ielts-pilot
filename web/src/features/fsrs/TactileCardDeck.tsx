import React from 'react';
import { FLUID_EASE, sanitizeGhostNode } from '../../components/FluidMotion';
import {
  projectMomentum,
  rubberband,
  shouldSkipMotion,
  Spring,
  SPRING_PRESETS,
} from '../../engine/springPhysics';

/**
 * V10.1 TactileCardDeck (spec §2.4 / silky_motion_reference Demo 04)
 * - 3-layer physical stack by `remainingCount` (>2: two under-cards, 2: one, 1: none).
 * - After `revealed`, the top card follows the pointer 1:1 (setPointerCapture), tilt `dx * 0.035deg`,
 *   vertical `rubberband(dy, 140)`, and the under-card rises with `pull = min(1, hypot / 145)`.
 * - Release: `projectMomentum(vx)` decides fly-out (commit grade 1 left / 3 right) or a velocity-seeded
 *   `Spring(SPRING_PRESETS.tactileDeck)` spring-back (grabbable again mid-flight).
 * - Grade buttons / keys commit immediately; `pushSignal` only adds a light directional push.
 * - Under test runtime / reduced motion: renders the bare card element (no layers, no listeners).
 * Under-cards and exit ghosts are aria-hidden, pointer-events-none and carry no data-* / id / role.
 */

export type DeckSwipeGrade = 1 | 3;

export interface DeckPushSignal {
  dir: 1 | -1;
  nonce: number;
}

export interface TactileCardDeckProps {
  /** Changes whenever the top card is replaced (drives exit ghost + rise-in). */
  cardKey: string;
  remainingCount: number;
  /** Drag is enabled only after the card back is revealed. */
  revealed: boolean;
  allowLeft?: boolean;
  allowRight?: boolean;
  onSwipeCommit?: (grade: DeckSwipeGrade) => void;
  pushSignal?: DeckPushSignal | null;
  leftLabel?: string;
  rightLabel?: string;
  cardClassName: string;
  cardAttrs?: Record<string, string | undefined>;
  children?: React.ReactNode;
}

const DRAG_SLOP = 6;
const FLY_THRESHOLD = 120;
const UNDER_CLASS =
  'absolute inset-x-0 top-0 h-full rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] pointer-events-none origin-bottom';

interface DragState {
  pointerId: number;
  originX: number;
  originY: number;
  rawY: number;
  active: boolean;
  samples: Array<{ t: number; x: number; y: number }>;
}

interface GhostSnapshot {
  node: HTMLElement;
  width: number;
  height: number;
  x: number;
  y: number;
  dir: 1 | -1;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

export class TactileCardDeck extends React.Component<TactileCardDeckProps> {
  private readonly isStatic = shouldSkipMotion();
  private wrapRef = React.createRef<HTMLDivElement>();
  private topRef = React.createRef<HTMLDivElement>();
  private under1Ref = React.createRef<HTMLDivElement>();
  private under2Ref = React.createRef<HTMLDivElement>();
  private leftStampRef = React.createRef<HTMLSpanElement>();
  private rightStampRef = React.createRef<HTMLSpanElement>();
  private xs = new Spring(0, SPRING_PRESETS.tactileDeck, () => this.apply());
  private ys = new Spring(0, SPRING_PRESETS.tactileDeck, () => this.apply());
  private drag: DragState | null = null;
  private flying = false;
  private pendingDir: 1 | -1 | 0 = 0;
  private pushAnim: Animation | null = null;
  private safetyTimer: ReturnType<typeof setTimeout> | null = null;

  componentWillUnmount(): void {
    this.xs.stop();
    this.ys.stop();
    this.pushAnim?.cancel();
    if (this.safetyTimer) clearTimeout(this.safetyTimer);
  }

  getSnapshotBeforeUpdate(prevProps: TactileCardDeckProps): GhostSnapshot | null {
    if (this.isStatic || prevProps.cardKey === this.props.cardKey) return null;
    const top = this.topRef.current;
    if (!top || (!this.flying && this.pendingDir === 0)) return null;
    const node = top.cloneNode(true) as HTMLElement;
    const pushX = this.pendingDir !== 0 && !this.flying ? this.pendingDir * 14 : 0;
    const x = this.flying ? this.xs.x : pushX;
    const dir: 1 | -1 = (this.pendingDir || (x < 0 ? -1 : 1)) as 1 | -1;
    return { node, width: top.offsetWidth, height: top.offsetHeight, x, y: this.flying ? this.ys.x : 0, dir };
  }

  componentDidUpdate(prevProps: TactileCardDeckProps, _s: unknown, ghost: GhostSnapshot | null): void {
    if (this.isStatic) return;
    const push = this.props.pushSignal;
    if (push && push.nonce !== prevProps.pushSignal?.nonce && prevProps.cardKey === this.props.cardKey) {
      this.pendingDir = push.dir;
      if (!this.flying) this.playPush(push.dir);
    }
    if (prevProps.cardKey === this.props.cardKey) {
      if (!this.props.revealed && prevProps.revealed && !this.flying) this.springHome(0, 0);
      return;
    }
    // Top card replaced: hand the old visual to a sanitized ghost, then rise the new card into place.
    if (this.safetyTimer) clearTimeout(this.safetyTimer);
    this.safetyTimer = null;
    this.pushAnim?.cancel();
    this.pushAnim = null;
    this.flying = false;
    this.pendingDir = 0;
    this.drag = null;
    this.xs.snap(0);
    this.ys.snap(0);
    const wrap = this.wrapRef.current;
    if (ghost && wrap) this.launchGhost(wrap, ghost);
    const top = this.topRef.current;
    if (top && typeof top.animate === 'function') {
      top.animate(
        [
          { transform: 'translate3d(0, 12px, 0) scale(0.955)', opacity: 0.85 },
          { transform: 'translate3d(0, 0, 0) scale(1)', opacity: 1 },
        ],
        { duration: 280, easing: FLUID_EASE }
      );
    }
  }

  private launchGhost(wrap: HTMLDivElement, g: GhostSnapshot): void {
    const node = g.node;
    sanitizeGhostNode(node);
    node.style.position = 'absolute';
    node.style.left = '0';
    node.style.top = '0';
    node.style.width = `${g.width}px`;
    node.style.height = `${g.height}px`;
    node.style.margin = '0';
    node.style.pointerEvents = 'none';
    node.style.zIndex = '3';
    node.style.transform = '';
    node.classList.add('pointer-events-none');
    wrap.appendChild(node);
    if (typeof node.animate !== 'function') {
      node.remove();
      return;
    }
    const endX = g.x + g.dir * Math.max(160, Math.abs(g.x) * 0.6 + 120);
    const anim = node.animate(
      [
        { transform: `translate3d(${g.x}px, ${g.y}px, 0) rotate(${g.x * 0.035}deg)`, opacity: this.flyOpacity(g.x) },
        { transform: `translate3d(${endX}px, ${g.y + 10}px, 0) rotate(${endX * 0.035}deg)`, opacity: 0 },
      ],
      { duration: 240, easing: 'cubic-bezier(0.32, 0, 0.67, 0)', fill: 'forwards' }
    );
    const cleanup = () => node.remove();
    anim.onfinish = cleanup;
    anim.oncancel = cleanup;
  }

  private playPush(dir: 1 | -1): void {
    const top = this.topRef.current;
    if (!top || typeof top.animate !== 'function') return;
    this.pushAnim?.cancel();
    this.pushAnim = top.animate(
      [
        { transform: 'translate3d(0, 0, 0) rotate(0deg)', opacity: 1 },
        { transform: `translate3d(${dir * 14}px, 0, 0) rotate(${dir * 0.5}deg)`, opacity: 0.92 },
      ],
      { duration: 140, easing: FLUID_EASE, fill: 'forwards' }
    );
    this.armSafety();
  }

  /** If a commit never swaps the card (e.g. rejected grade), return the card home. */
  private armSafety(): void {
    if (this.safetyTimer) clearTimeout(this.safetyTimer);
    const key = this.props.cardKey;
    this.safetyTimer = setTimeout(() => {
      this.safetyTimer = null;
      if (this.props.cardKey !== key) return;
      this.pushAnim?.cancel();
      this.pushAnim = null;
      this.pendingDir = 0;
      if (this.flying) {
        this.flying = false;
        this.springHome(0, 0);
      }
    }, 1200);
  }

  private flyOpacity(x: number): number {
    return 1 - clamp01((Math.abs(x) - 160) / 320);
  }

  private apply(): void {
    const top = this.topRef.current;
    if (!top) return;
    const x = this.xs.x;
    const y = this.ys.x;
    const atRest = Math.abs(x) < 0.01 && Math.abs(y) < 0.01;
    top.style.transform = atRest ? '' : `translate3d(${x}px, ${y}px, 0) rotate(${x * 0.035}deg)`;
    top.style.opacity = atRest ? '' : String(this.flyOpacity(x));
    const pull = Math.min(1, Math.hypot(x, y) / 145);
    const u1 = this.under1Ref.current;
    if (u1) {
      u1.style.transform = `translate3d(0, ${12 - 12 * pull}px, 0) scale(${0.955 + 0.045 * pull})`;
      u1.style.opacity = String(0.85 + 0.15 * pull);
    }
    const u2 = this.under2Ref.current;
    if (u2) {
      u2.style.transform = `translate3d(0, ${24 - 12 * pull}px, 0) scale(${0.91 + 0.045 * pull})`;
    }
    const ls = this.leftStampRef.current;
    if (ls) ls.style.opacity = this.props.allowLeft ? String(clamp01(-x / 110)) : '0';
    const rs = this.rightStampRef.current;
    if (rs) rs.style.opacity = this.props.allowRight ? String(clamp01(x / 110)) : '0';
  }

  private springHome(vx: number, vy: number): void {
    this.xs.v = vx;
    this.ys.v = vy;
    this.xs.animateTo(0);
    this.ys.animateTo(0);
  }

  private handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!this.props.revealed || this.flying || e.button !== 0) return;
    const target = e.target as Element | null;
    if (target?.closest('button, a, input, textarea, select, label, summary, [contenteditable="true"]')) return;
    // Mid-flight catch: freeze the spring exactly where it is.
    this.xs.stop();
    this.ys.stop();
    this.pushAnim?.cancel();
    this.pushAnim = null;
    const now = performance.now();
    this.drag = {
      pointerId: e.pointerId,
      originX: e.clientX - this.xs.x,
      originY: e.clientY - this.ys.x,
      rawY: this.ys.x,
      active: Math.abs(this.xs.x) > 1 || Math.abs(this.ys.x) > 1,
      samples: [{ t: now, x: e.clientX, y: e.clientY }],
    };
    if (this.drag.active) this.capture(e);
  };

  private capture(e: React.PointerEvent<HTMLDivElement>): void {
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore (synthetic pointers)
    }
    const top = this.topRef.current;
    if (top) top.style.userSelect = 'none';
  }

  private handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = this.drag;
    if (!d || d.pointerId !== e.pointerId) return;
    const dx = e.clientX - d.originX;
    const dyRaw = e.clientY - d.originY;
    if (!d.active) {
      const start = d.samples[0];
      if (Math.hypot(e.clientX - start.x, e.clientY - start.y) < DRAG_SLOP) return;
      // Mostly-vertical gestures on touch stay native scroll.
      if (e.pointerType !== 'mouse' && Math.abs(e.clientY - start.y) > Math.abs(e.clientX - start.x) * 1.4) {
        this.drag = null;
        return;
      }
      d.active = true;
      this.capture(e);
    }
    e.preventDefault();
    const now = performance.now();
    d.samples.push({ t: now, x: e.clientX, y: e.clientY });
    while (d.samples.length > 2 && now - d.samples[0].t > 100) d.samples.shift();
    d.rawY = dyRaw;
    this.xs.x = dx;
    this.xs.target = dx;
    this.ys.x = rubberband(dyRaw, 140);
    this.ys.target = this.ys.x;
    this.apply();
  };

  private handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = this.drag;
    if (!d || d.pointerId !== e.pointerId) return;
    this.drag = null;
    const top = this.topRef.current;
    if (top) top.style.userSelect = '';
    if (!d.active) {
      if (Math.abs(this.xs.x) > 0.5 || Math.abs(this.ys.x) > 0.5) this.springHome(0, 0);
      return;
    }
    const first = d.samples[0];
    const last = d.samples[d.samples.length - 1];
    const dt = Math.max(1, last.t - first.t) / 1000;
    const vx = e.type === 'pointercancel' ? 0 : (last.x - first.x) / dt;
    const vy = e.type === 'pointercancel' ? 0 : (last.y - first.y) / dt;
    const projected = this.xs.x + projectMomentum(vx);
    const dir: 1 | -1 = projected < 0 ? -1 : 1;
    const allowed = dir < 0 ? this.props.allowLeft : this.props.allowRight;
    if (allowed && Math.abs(projected) > FLY_THRESHOLD && this.props.onSwipeCommit) {
      this.flying = true;
      this.pendingDir = dir;
      const width = typeof window !== 'undefined' ? window.innerWidth : 800;
      this.xs.v = dir * Math.max(Math.abs(vx), 900);
      this.xs.animateTo(dir * (width * 0.7 + 200));
      this.ys.v = vy;
      this.ys.animateTo(this.ys.x + vy * 0.08);
      this.armSafety();
      this.props.onSwipeCommit(dir < 0 ? 1 : 3);
      return;
    }
    this.springHome(vx, vy);
  };

  render(): React.ReactNode {
    const { cardClassName, cardAttrs, children, revealed, remainingCount } = this.props;
    if (this.isStatic) {
      return (
        <div className={cardClassName} {...cardAttrs}>
          {children}
        </div>
      );
    }
    const layers = Math.max(0, Math.min(2, Math.floor(remainingCount) - 1));
    return (
      <div ref={this.wrapRef} className="relative">
        {layers >= 2 && (
          <div
            ref={this.under2Ref}
            aria-hidden="true"
            className={UNDER_CLASS}
            style={{ transform: 'translate3d(0, 24px, 0) scale(0.91)', opacity: 0.55 }}
          />
        )}
        {layers >= 1 && (
          <div
            ref={this.under1Ref}
            aria-hidden="true"
            className={UNDER_CLASS}
            style={{ transform: 'translate3d(0, 12px, 0) scale(0.955)', opacity: 0.85 }}
          />
        )}
        <div
          ref={this.topRef}
          {...cardAttrs}
          className={`relative ${cardClassName}`}
          style={{ touchAction: revealed ? 'pan-y' : undefined, willChange: revealed ? 'transform' : undefined }}
          onPointerDown={this.handlePointerDown}
          onPointerMove={this.handlePointerMove}
          onPointerUp={this.handlePointerEnd}
          onPointerCancel={this.handlePointerEnd}
        >
          {revealed && (
            <>
              <span
                ref={this.leftStampRef}
                aria-hidden="true"
                className="absolute top-4 left-4 px-2.5 py-1 rounded-md border border-[var(--status-danger)]/50 text-[13px] font-semibold text-[var(--status-danger)] pointer-events-none select-none -rotate-6"
                style={{ opacity: 0 }}
              >
                {this.props.leftLabel ?? '重来 (1)'}
              </span>
              <span
                ref={this.rightStampRef}
                aria-hidden="true"
                className="absolute top-4 right-4 px-2.5 py-1 rounded-md border border-[var(--status-success)]/50 text-[13px] font-semibold text-[var(--status-success)] pointer-events-none select-none rotate-6"
                style={{ opacity: 0 }}
              >
                {this.props.rightLabel ?? '掌握良好 (3)'}
              </span>
            </>
          )}
          {children}
        </div>
      </div>
    );
  }
}

export default TactileCardDeck;
