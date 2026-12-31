/**
 * V10.1 240Hz frame-rate-independent sub-stepped spring kernel (zero third-party deps).
 * Semi-implicit Euler: a = -k(x - target) - c v; v += a h; x += v h (h = 1/240 s).
 * A single on-demand rAF scheduler steps active springs and stops at rest (0% idle CPU).
 */
export function isTestRuntime(): boolean {
  return import.meta.env.MODE === 'test' || (typeof globalThis !== 'undefined' && '__vitest_worker__' in globalThis);
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function shouldSkipMotion(): boolean {
  return isTestRuntime() || prefersReducedMotion();
}

export interface SpringConfig { stiffness: number; damping: number }

export const SPRING_PRESETS = {
  shell: { stiffness: 420, damping: 38 },
  glider: { stiffness: 460, damping: 38 },
  spatial: { stiffness: 390, damping: 34 },
  tactileDeck: { stiffness: 350, damping: 26 },
} as const satisfies Record<string, SpringConfig>;

export const SPRING_STEP = 1 / 240;
const MAX_FRAME_DT = 0.064;

const subscribers = new Set<Spring>();
let rafId = 0;
let lastTs = 0;

function tick(now: number): void {
  const dt = Math.max(0.001, (now - lastTs) / 1000);
  lastTs = now;
  rafId = 0;
  stepAllSprings(dt);
  if (subscribers.size > 0 && typeof requestAnimationFrame === 'function') rafId = requestAnimationFrame(tick);
}

function ensureLoop(): void {
  if (rafId || typeof requestAnimationFrame !== 'function') return;
  lastTs = typeof performance !== 'undefined' ? performance.now() : Date.now();
  rafId = requestAnimationFrame(tick);
}

/** Steps every active spring by `dt` seconds (exported for deterministic tests). */
export function stepAllSprings(dt: number): void {
  for (const s of Array.from(subscribers)) {
    if (!s.step(dt)) subscribers.delete(s);
  }
  if (subscribers.size === 0 && rafId && typeof cancelAnimationFrame === 'function') {
    cancelAnimationFrame(rafId);
    rafId = 0;
  }
}

export function getActiveSpringCount(): number { return subscribers.size; }
export function isSpringLoopRunning(): boolean { return rafId !== 0; }

export class Spring {
  x: number; target: number; v = 0; k: number; c: number; settled = true;
  onChange?: (x: number, settled: boolean) => void;

  constructor(initial: number, config: SpringConfig = SPRING_PRESETS.shell, onChange?: (x: number, settled: boolean) => void) {
    this.x = initial; this.target = initial; this.k = config.stiffness; this.c = config.damping; this.onChange = onChange;
  }

  /** Retargets without zeroing velocity (mid-flight interruption keeps momentum). Snaps under test / reduced motion. */
  setTarget(t: number, boostVelocity = 0): void {
    if (shouldSkipMotion()) { this.snap(t); return; }
    this.animateTo(t, boostVelocity);
  }

  /** Always integrates (used by setTarget and by deterministic physics tests). */
  animateTo(t: number, boostVelocity = 0): void {
    this.target = t;
    if (boostVelocity !== 0) this.v += boostVelocity;
    if (Math.abs(this.target - this.x) > 0.05 || Math.abs(this.v) > 0.5) {
      this.settled = false; subscribers.add(this); ensureLoop();
    } else if (!this.settled || this.x !== this.target) {
      this.x = this.target; this.v = 0; this.settled = true;
      subscribers.delete(this); this.onChange?.(this.x, true);
    }
  }

  snap(val: number): void {
    this.x = val; this.target = val; this.v = 0; this.settled = true;
    subscribers.delete(this); this.onChange?.(val, true);
  }

  stop(): void { this.settled = true; this.v = 0; subscribers.delete(this); }

  /** Integrates with fixed 1/240s sub-steps; returns true while still moving. */
  step(dt: number): boolean {
    if (this.settled) return false;
    let rem = Math.min(dt, MAX_FRAME_DT);
    while (rem > 1e-9) {
      const h = rem > SPRING_STEP ? SPRING_STEP : rem;
      const a = -this.k * (this.x - this.target) - this.c * this.v;
      this.v += a * h; this.x += this.v * h; rem -= h;
    }
    if (Math.abs(this.target - this.x) < 0.08 && Math.abs(this.v) < 0.8) {
      this.x = this.target; this.v = 0; this.settled = true;
    }
    this.onChange?.(this.x, this.settled);
    return !this.settled;
  }
}

export function rubberband(offset: number, dimension: number, constant = 0.55): number {
  return (offset * dimension * constant) / (dimension + constant * Math.abs(offset));
}

export function projectMomentum(velocityPxPerSec: number, decel = 0.9965): number {
  return ((velocityPxPerSec / 1000) * decel) / (1 - decel);
}
