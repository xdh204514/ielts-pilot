import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ArrowRight,
  BookOpen,
  Brain,
  ChevronDown,
  Clock,
  Compass,
  EyeOff,
  ListChecks,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Target,
  User,
} from 'lucide-react';
import { navigateHash } from '../../app/Router';
import { db } from '../../db/db';
import { getEndOfTomorrowTimestamp } from '../../engine/firstDayFlow';
import {
  APP_BUILD_TIME,
  APP_GIT_HASH,
  APP_VERSION_TAG,
  checkAndTriggerAppUpdate,
} from '../../engine/version';

export interface FsrsCurveSvgProps {
  compact?: boolean;
}

type WordDifficultyMode = 'hard' | 'easy' | 'normal';
type CompareBaselineMode = 'fixed' | 'frequent' | 'none';
type RatingDemoId = 'again' | 'hard' | 'good' | 'easy';

interface DecaySegment {
  startDay: number;
  endDay: number;
  stability: number;
}

interface CurveScheduleSpec {
  reviewDays: readonly number[];
  segments: readonly DecaySegment[];
}

const MAX_DAY = 30;
const PLOT_LEFT = 74;
const PLOT_RIGHT = 602;
const PLOT_WIDTH = PLOT_RIGHT - PLOT_LEFT; // 528px -> 17.6px per day
const PLOT_TOP = 24;
const PLOT_Y_90 = 64; // Dedicated 40px upper zone so 90%–100% recall sawtooth reads cleanly
const PLOT_Y_70 = 112;
const PLOT_BOTTOM = 194;

const WORD_DIFFICULTY_OPTIONS: ReadonlyArray<{
  id: WordDifficultyMode;
  label: string;
  exampleWord: string;
  difficultyLabel: string;
  difficultyTone: string;
}> = [
  {
    id: 'hard',
    label: '总忘难词',
    exampleWord: 'ubiquitous',
    difficultyLabel: '高难度 D',
    difficultyTone: 'text-amber-700 dark:text-amber-300',
  },
  {
    id: 'easy',
    label: '秒答熟词',
    exampleWord: 'environment',
    difficultyLabel: '低难度 D',
    difficultyTone: 'text-emerald-700 dark:text-emerald-300',
  },
  {
    id: 'normal',
    label: '普通新词',
    exampleWord: 'sustain',
    difficultyLabel: '中等难度 D',
    difficultyTone: 'text-blue-700 dark:text-blue-300',
  },
];

const COMPARE_BASELINE_OPTIONS: ReadonlyArray<{
  id: CompareBaselineMode;
  label: string;
  trackLabel: string;
  legendLabel: string;
}> = [
  {
    id: 'fixed',
    label: '艾宾浩斯固定表 (1/2/4/7/15天)',
    trackLabel: '固定表',
    legendLabel: '艾宾浩斯固定表（一刀切 6 次）',
  },
  {
    id: 'frequent',
    label: '隔天盲刷 (15次)',
    trackLabel: '隔天盲刷',
    legendLabel: '隔天盲刷（不管会否都刷 15 次）',
  },
  {
    id: 'none',
    label: '只背不复习',
    trackLabel: '不复习',
    legendLabel: '只背不复习（0 次）',
  },
];

// Real FSRS power-law forgetting curve: R(dt, S) = 100 / (1 + dt / (9 * S)).
// When dt === S, R equals exactly 90.0%.
const FSRS_SCHEDULES: Record<WordDifficultyMode, CurveScheduleSpec> = {
  easy: {
    reviewDays: [4, 23],
    segments: [
      { startDay: 0, endDay: 4, stability: 4 },
      { startDay: 4, endDay: 23, stability: 19 },
      { startDay: 23, endDay: 30, stability: 45 },
    ],
  },
  normal: {
    reviewDays: [1, 4, 12, 30],
    segments: [
      { startDay: 0, endDay: 1, stability: 1 },
      { startDay: 1, endDay: 4, stability: 3 },
      { startDay: 4, endDay: 12, stability: 8 },
      { startDay: 12, endDay: 30, stability: 18 },
    ],
  },
  hard: {
    reviewDays: [1, 3, 6, 11, 19, 30],
    segments: [
      { startDay: 0, endDay: 1, stability: 1 },
      { startDay: 1, endDay: 3, stability: 2 },
      { startDay: 3, endDay: 6, stability: 3 },
      { startDay: 6, endDay: 11, stability: 5 },
      { startDay: 11, endDay: 19, stability: 8 },
      { startDay: 19, endDay: 30, stability: 11 },
    ],
  },
};

const FIXED_DAYS = [1, 2, 4, 7, 15, 30] as const;
const FREQUENT_DAYS = [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30] as const;

function buildSegmentsFromDays(
  reviewDays: readonly number[],
  stabilities: readonly number[]
): DecaySegment[] {
  const segs: DecaySegment[] = [];
  let prev = 0;
  for (let i = 0; i < reviewDays.length; i++) {
    const end = reviewDays[i];
    segs.push({
      startDay: prev,
      endDay: end,
      stability: stabilities[Math.min(i, stabilities.length - 1)],
    });
    prev = end;
  }
  if (prev < MAX_DAY) {
    segs.push({
      startDay: prev,
      endDay: MAX_DAY,
      stability: stabilities[stabilities.length - 1],
    });
  }
  return segs;
}

const BASELINE_SCHEDULES: Record<CompareBaselineMode, Record<WordDifficultyMode, CurveScheduleSpec>> = {
  fixed: {
    easy: {
      reviewDays: FIXED_DAYS,
      segments: buildSegmentsFromDays(FIXED_DAYS, [4, 8, 14, 24, 36, 50]),
    },
    normal: {
      reviewDays: FIXED_DAYS,
      segments: buildSegmentsFromDays(FIXED_DAYS, [1, 2, 3.5, 6, 11, 18]),
    },
    hard: {
      reviewDays: FIXED_DAYS,
      segments: buildSegmentsFromDays(FIXED_DAYS, [0.55, 0.8, 1.1, 1.45, 1.8, 2.3]),
    },
  },
  frequent: {
    easy: {
      reviewDays: FREQUENT_DAYS,
      segments: buildSegmentsFromDays(FREQUENT_DAYS, [4, 7, 11, 16, 22, 28, 34, 40, 46, 52, 58, 64, 70, 76, 82]),
    },
    normal: {
      reviewDays: FREQUENT_DAYS,
      segments: buildSegmentsFromDays(FREQUENT_DAYS, [1.2, 2.2, 3.6, 5.2, 7.2, 9.5, 12, 15, 18, 21, 24, 28, 32, 36, 40]),
    },
    hard: {
      reviewDays: FREQUENT_DAYS,
      segments: buildSegmentsFromDays(FREQUENT_DAYS, [0.7, 1.1, 1.6, 2.2, 2.9, 3.8, 4.8, 6.0, 7.2, 8.6, 10, 11.5, 13, 15, 17]),
    },
  },
  none: {
    easy: {
      reviewDays: [],
      segments: [{ startDay: 0, endDay: MAX_DAY, stability: 4 }],
    },
    normal: {
      reviewDays: [],
      segments: [{ startDay: 0, endDay: MAX_DAY, stability: 1 }],
    },
    hard: {
      reviewDays: [],
      segments: [{ startDay: 0, endDay: MAX_DAY, stability: 0.45 }],
    },
  },
};

function dayToX(day: number): number {
  const clamped = Math.max(0, Math.min(MAX_DAY, day));
  return PLOT_LEFT + (clamped / MAX_DAY) * PLOT_WIDTH;
}

function retentionToY(rPct: number): number {
  const r = Math.max(0, Math.min(100, rPct));
  if (r >= 90) {
    return PLOT_TOP + ((100 - r) / 10) * (PLOT_Y_90 - PLOT_TOP);
  }
  if (r >= 70) {
    return PLOT_Y_90 + ((90 - r) / 20) * (PLOT_Y_70 - PLOT_Y_90);
  }
  return PLOT_Y_70 + ((70 - r) / 70) * (PLOT_BOTTOM - PLOT_Y_70);
}

export function evaluateScheduleAtDay(schedule: CurveScheduleSpec, day: number): number {
  const clamped = Math.max(0, Math.min(MAX_DAY, day));
  for (const seg of schedule.segments) {
    if (clamped >= seg.startDay && clamped <= seg.endDay) {
      const dt = clamped - seg.startDay;
      return 100 / (1 + dt / (9 * seg.stability));
    }
  }
  const last = schedule.segments[schedule.segments.length - 1];
  const dt = Math.max(0, clamped - last.startDay);
  return 100 / (1 + dt / (9 * last.stability));
}

function getActiveStabilityAtDay(schedule: CurveScheduleSpec, day: number): number {
  const clamped = Math.max(0, Math.min(MAX_DAY, day));
  for (const seg of schedule.segments) {
    if (clamped >= seg.startDay && clamped <= seg.endDay) {
      return seg.stability;
    }
  }
  return schedule.segments[schedule.segments.length - 1].stability;
}

function buildSchedulePath(schedule: CurveScheduleSpec, upToDay: number, closedArea = false): string {
  const limit = Math.max(0, Math.min(MAX_DAY, upToDay));
  if (limit <= 0.001) return '';
  const parts: string[] = [];
  let lastX = PLOT_LEFT;

  for (let i = 0; i < schedule.segments.length; i++) {
    const seg = schedule.segments[i];
    if (seg.startDay >= limit) break;
    const segEnd = Math.min(seg.endDay, limit);
    const steps = Math.max(4, Math.ceil((segEnd - seg.startDay) * 4));
    for (let s = 0; s <= steps; s++) {
      const t = seg.startDay + ((segEnd - seg.startDay) * s) / steps;
      const dt = t - seg.startDay;
      const r = 100 / (1 + dt / (9 * seg.stability));
      const x = dayToX(t);
      const y = retentionToY(r);
      if (i === 0 && s === 0) {
        parts.push(`M ${x.toFixed(1)} ${y.toFixed(1)}`);
      } else if (s === 0 && !closedArea) {
        parts.push(`M ${x.toFixed(1)} ${y.toFixed(1)}`);
      } else {
        parts.push(`L ${x.toFixed(1)} ${y.toFixed(1)}`);
      }
      lastX = x;
    }
  }

  if (closedArea && parts.length > 0) {
    parts.push(`L ${lastX.toFixed(1)} ${PLOT_BOTTOM}`);
    parts.push(`L ${PLOT_LEFT} ${PLOT_BOTTOM} Z`);
  }
  return parts.join(' ');
}

function computeMinRetention(schedule: CurveScheduleSpec): number {
  let minR = 100;
  for (const seg of schedule.segments) {
    const dt = seg.endDay - seg.startDay;
    const endR = 100 / (1 + dt / (9 * seg.stability));
    if (endR < minR) minR = endR;
  }
  return Math.round(minR);
}

function buildTakeawayText(
  wordMode: WordDifficultyMode,
  compareMode: CompareBaselineMode,
  fsrsTotal: number,
  baseTotal: number,
  baseMinR: number
): { badge: string; summary: string; tone: 'emerald' | 'blue' | 'amber' } {
  if (compareMode === 'none') {
    return {
      badge: `防止跌至 ${baseMinR}%`,
      summary: `只背不复习 30 天后记忆跌至 ${baseMinR}% 几乎白背；FSRS 仅需 ${fsrsTotal} 次精准拉回，每次稳定度 S 递增，全程稳守 90%↑。`,
      tone: 'emerald',
    };
  }
  if (compareMode === 'frequent') {
    const savedPct = Math.round(((baseTotal - fsrsTotal) / baseTotal) * 100);
    return {
      badge: `省下 ${savedPct}% 无效刷屏`,
      summary: `隔天盲刷 30 天硬刷 ${baseTotal} 次（大多在记忆还剩 97% 时白刷）；FSRS 只在快跌破 90% 时拉 ${fsrsTotal} 次，省下 ${savedPct}% 时间。`,
      tone: 'emerald',
    };
  }
  // compareMode === 'fixed'
  if (wordMode === 'easy') {
    const savedPct = Math.round(((baseTotal - fsrsTotal) / baseTotal) * 100);
    return {
      badge: `熟词少打扰 ${savedPct}%`,
      summary: `固定表不管熟不熟都硬刷 ${baseTotal} 次（其实保持率一直在 96%↑）；FSRS 识别出低难度 D，稳定度 S 从 4天→19天→45天 飞涨，30 天只复 ${fsrsTotal} 次！`,
      tone: 'emerald',
    };
  }
  if (wordMode === 'hard') {
    return {
      badge: `难词救回：固定表跌至 ${baseMinR}%`,
      summary: `艾宾浩斯固定表在 7→15→30 天大空档里，让难词跌到 ${baseMinR}% 几乎忘光重背；FSRS 识别出高难度 D，自动放慢间隔增幅（1→2→3→5→8→11天），全程守住 90%↑。`,
      tone: 'amber',
    };
  }
  const savedPct = Math.round(((baseTotal - fsrsTotal) / baseTotal) * 100);
  return {
    badge: `省时 ${savedPct}% 且坡度越来越平`,
    summary: `艾宾浩斯固定表机械刷 ${baseTotal} 次（前密后松）；FSRS 每次都在 90% 边缘拉你一把，稳定度 S 顺着 1→3→8→18 天稳步拉长，只需 ${fsrsTotal} 次。`,
    tone: 'blue',
  };
}

/**
 * Interactive, animated 30-day FSRS vs Ebbinghaus/Baseline forgetting-curve simulator.
 * Defaults to 'hard' vs 'fixed' so the Ebbinghaus "one-size-fits-all" failure is unmistakable at first glance.
 * Pure inline SVG + React RAF playback (zero charting libraries; light/dark theme native).
 */
export const FsrsCurveSvg: React.FC<FsrsCurveSvgProps> = ({ compact = false }) => {
  const gradId = useId().replace(/:/g, '');
  const [wordMode, setWordMode] = useState<WordDifficultyMode>('hard');
  const [compareMode, setCompareMode] = useState<CompareBaselineMode>('fixed');

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const [currentDay, setCurrentDay] = useState<number>(() => (prefersReducedMotion ? MAX_DAY : 0));
  const [isPlaying, setIsPlaying] = useState<boolean>(() => !prefersReducedMotion);
  const currentDayRef = useRef<number>(currentDay);
  currentDayRef.current = currentDay;

  const fsrsSchedule = FSRS_SCHEDULES[wordMode];
  const baselineSchedule = BASELINE_SCHEDULES[compareMode][wordMode];
  const wordMeta =
    WORD_DIFFICULTY_OPTIONS.find((o) => o.id === wordMode) || WORD_DIFFICULTY_OPTIONS[0];
  const compareMeta =
    COMPARE_BASELINE_OPTIONS.find((o) => o.id === compareMode) || COMPARE_BASELINE_OPTIONS[0];

  // Smooth 4.6-second animated sweep from Day 0 -> Day 30
  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let lastTs = performance.now();
    const daysPerSec = MAX_DAY / 4.6;

    const tick = (now: number) => {
      const dtSec = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;
      const next = currentDayRef.current + dtSec * daysPerSec;
      if (next >= MAX_DAY) {
        currentDayRef.current = MAX_DAY;
        setCurrentDay(MAX_DAY);
        setIsPlaying(false);
        return;
      }
      currentDayRef.current = next;
      setCurrentDay(next);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPlaying]);

  const handleRestartAnimation = () => {
    if (prefersReducedMotion) {
      currentDayRef.current = MAX_DAY;
      setCurrentDay(MAX_DAY);
      setIsPlaying(false);
      return;
    }
    currentDayRef.current = 0;
    setCurrentDay(0);
    setIsPlaying(true);
  };

  const handleSelectWordMode = (next: WordDifficultyMode) => {
    setWordMode(next);
    if (!prefersReducedMotion) {
      currentDayRef.current = 0;
      setCurrentDay(0);
      setIsPlaying(true);
    } else {
      currentDayRef.current = MAX_DAY;
      setCurrentDay(MAX_DAY);
    }
  };

  const handleSelectCompareMode = (next: CompareBaselineMode) => {
    setCompareMode(next);
    if (!prefersReducedMotion) {
      currentDayRef.current = 0;
      setCurrentDay(0);
      setIsPlaying(true);
    } else {
      currentDayRef.current = MAX_DAY;
      setCurrentDay(MAX_DAY);
    }
  };

  const fullFsrsPath = useMemo(() => buildSchedulePath(fsrsSchedule, MAX_DAY), [fsrsSchedule]);
  const fullBasePath = useMemo(
    () => buildSchedulePath(baselineSchedule, MAX_DAY),
    [baselineSchedule]
  );

  const activeFsrsPath = useMemo(
    () => buildSchedulePath(fsrsSchedule, currentDay),
    [fsrsSchedule, currentDay]
  );
  const activeFsrsArea = useMemo(
    () => buildSchedulePath(fsrsSchedule, currentDay, true),
    [fsrsSchedule, currentDay]
  );
  const activeBasePath = useMemo(
    () => buildSchedulePath(baselineSchedule, currentDay),
    [baselineSchedule, currentDay]
  );

  const fsrsRNow = Math.round(evaluateScheduleAtDay(fsrsSchedule, currentDay));
  const baseRNow = Math.round(evaluateScheduleAtDay(baselineSchedule, currentDay));
  const activeStabilityNow = getActiveStabilityAtDay(fsrsSchedule, currentDay);
  const fsrsDoneCount = fsrsSchedule.reviewDays.filter((d) => currentDay >= d - 0.05).length;
  const baseDoneCount = baselineSchedule.reviewDays.filter((d) => currentDay >= d - 0.05).length;

  const baseMinR = useMemo(() => computeMinRetention(baselineSchedule), [baselineSchedule]);
  const takeaway = useMemo(
    () =>
      buildTakeawayText(
        wordMode,
        compareMode,
        fsrsSchedule.reviewDays.length,
        baselineSchedule.reviewDays.length,
        baseMinR
      ),
    [wordMode, compareMode, fsrsSchedule.reviewDays.length, baselineSchedule.reviewDays.length, baseMinR]
  );

  const cursorX = dayToX(currentDay);
  const fsrsTipY = retentionToY(fsrsRNow);
  const baseTipY = retentionToY(baseRNow);
  const displayDay = Math.min(MAX_DAY, Math.round(currentDay));

  const baselineStrokeCls =
    compareMode === 'none'
      ? 'stroke-slate-400 dark:stroke-slate-500'
      : 'stroke-rose-500/85 dark:stroke-rose-400/85';
  const baselineDotFillCls =
    compareMode === 'none'
      ? 'fill-slate-400 dark:fill-slate-500'
      : 'fill-rose-500 dark:fill-rose-400';

  return (
    <div
      data-fsrs-curve-svg="true"
      className={`rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-950/85 ${
        compact ? 'p-3 space-y-2.5' : 'p-4 sm:p-5 space-y-3.5'
      }`}
    >
      {/* Row 1: Interactive Scenario Controls (Switch Hard vs Easy to immediately see why fixed tables fail!) */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-bold text-slate-500 dark:text-slate-400 mr-0.5">切换词卡：</span>
          <div className="inline-flex rounded-xl bg-slate-200/70 dark:bg-slate-900 p-0.5 gap-0.5">
            {WORD_DIFFICULTY_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSelectWordMode(opt.id)}
                className={`px-2.5 py-1 rounded-lg font-bold transition ${
                  wordMode === opt.id
                    ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-bold text-slate-500 dark:text-slate-400 mr-0.5">对比：</span>
          <div className="inline-flex flex-wrap rounded-xl bg-slate-200/70 dark:bg-slate-900 p-0.5 gap-0.5">
            {COMPARE_BASELINE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSelectCompareMode(opt.id)}
                className={`px-2.5 py-1 rounded-lg font-bold transition ${
                  compareMode === opt.id
                    ? 'bg-white dark:bg-slate-800 text-rose-600 dark:text-rose-400 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Live FSRS D/S/R Telemetry Strip (Synchronized with Day Cursor!) */}
      {!compact && (
        <div
          data-fsrs-dsr-hud="true"
          className="grid grid-cols-3 gap-2 p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-[11px] sm:text-xs"
        >
          <div className="space-y-0.5">
            <div className="text-slate-400 dark:text-slate-500">当前模拟词卡 · 难度 D</div>
            <div className="font-extrabold flex flex-wrap items-baseline gap-1.5">
              <span className="font-mono text-slate-900 dark:text-white">{wordMeta.exampleWord}</span>
              <span className={`text-[10px] sm:text-[11px] ${wordMeta.difficultyTone}`}>
                {wordMeta.difficultyLabel}
              </span>
            </div>
          </div>
          <div className="space-y-0.5 border-l border-slate-100 dark:border-slate-800 pl-2.5">
            <div className="text-slate-400 dark:text-slate-500">记忆稳定度 S（管用几天）</div>
            <div className="font-mono font-extrabold text-blue-600 dark:text-blue-400">
              {activeStabilityNow} 天
              <span className="font-sans font-normal text-[10px] text-slate-400 ml-1">
                (越复越长)
              </span>
            </div>
          </div>
          <div className="space-y-0.5 border-l border-slate-100 dark:border-slate-800 pl-2.5">
            <div className="text-slate-400 dark:text-slate-500">第 {displayDay} 天记住概率 R</div>
            <div className="font-mono font-extrabold flex flex-wrap items-baseline gap-1.5">
              <span className="text-emerald-600 dark:text-emerald-400">FSRS {fsrsRNow}%</span>
              <span
                className={`text-[10px] sm:text-[11px] ${
                  baseRNow < 70
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                vs {baseRNow}%
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Row 2: Crisp Legend + Live Takeaway Badge */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 font-bold text-blue-700 dark:text-blue-300">
            <span className="w-4 h-0.5 rounded-full bg-gradient-to-r from-blue-600 to-emerald-500 inline-block" />
            <span>本系统 FSRS（{fsrsSchedule.reviewDays.length} 次）</span>
          </span>
          <span
            className={`inline-flex items-center gap-1.5 font-semibold ${
              compareMode === 'none'
                ? 'text-slate-500 dark:text-slate-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            <span
              className={`w-4 border-t-2 border-dashed inline-block ${
                compareMode === 'none'
                  ? 'border-slate-400 dark:border-slate-500'
                  : 'border-rose-500 dark:border-rose-400'
              }`}
            />
            <span>{compareMeta.legendLabel}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-amber-700 dark:text-amber-300">
            <span className="w-4 border-t border-dashed border-amber-500 inline-block" />
            <span>90% 触发线</span>
          </span>
        </div>

        <span
          className={`px-2.5 py-0.5 rounded-full font-bold text-[11px] ${
            takeaway.tone === 'amber'
              ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
              : takeaway.tone === 'blue'
                ? 'bg-blue-600/12 text-blue-700 dark:text-blue-300'
                : 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
          }`}
        >
          {takeaway.badge}
        </span>
      </div>

      {/* Main Linear 0->30 Day SVG Chart + Aligned 30-Day Workload Comparison Tracks */}
      <svg
        viewBox="0 0 680 306"
        role="img"
        aria-label={`FSRS 动态遗忘曲线与${compareMeta.label}30天动态对比图：同一真实时间轴展示记忆保持率演变与复习次数差异`}
        className="w-full h-auto block select-none"
      >
        <defs>
          <linearGradient id={`${gradId}-stroke`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2563eb" />
            <stop offset="100%" stopColor="#10b981" />
          </linearGradient>
          <linearGradient id={`${gradId}-fill`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Danger Zone Shading (<70% retention = high risk of total forgetting) */}
        <rect
          x={PLOT_LEFT}
          y={PLOT_Y_70}
          width={PLOT_WIDTH}
          height={PLOT_BOTTOM - PLOT_Y_70}
          className="fill-rose-500/[0.04] dark:fill-rose-500/[0.07]"
        />

        {/* Horizontal Reference Grid Lines */}
        <line
          x1={PLOT_LEFT}
          y1={PLOT_TOP}
          x2={PLOT_RIGHT}
          y2={PLOT_TOP}
          className="stroke-slate-200 dark:stroke-slate-800"
          strokeWidth="1"
        />
        <line
          x1={PLOT_LEFT}
          y1={PLOT_Y_70}
          x2={PLOT_RIGHT}
          y2={PLOT_Y_70}
          className="stroke-slate-200/80 dark:stroke-slate-800/80"
          strokeWidth="1"
          strokeDasharray="3 4"
        />
        <line
          x1={PLOT_LEFT}
          y1={retentionToY(40)}
          x2={PLOT_RIGHT}
          y2={retentionToY(40)}
          className="stroke-slate-200/60 dark:stroke-slate-800/60"
          strokeWidth="1"
          strokeDasharray="3 4"
        />

        {/* 90% Trigger Threshold Dashed Line */}
        <line
          x1={PLOT_LEFT}
          y1={PLOT_Y_90}
          x2={PLOT_RIGHT}
          y2={PLOT_Y_90}
          className="stroke-amber-500/85 dark:stroke-amber-400/80"
          strokeWidth="1.5"
          strokeDasharray="5 4"
        />
        <text
          x={PLOT_RIGHT + 6}
          y={PLOT_Y_90 + 4}
          className="fill-amber-700 dark:fill-amber-300 text-[10px] font-bold"
        >
          90% 线
        </text>
        <text
          x={PLOT_RIGHT + 6}
          y={PLOT_Y_70 + 18}
          className="fill-rose-500/75 dark:fill-rose-400/75 text-[10px] font-semibold"
        >
          易忘险区
        </text>

        {/* Axes */}
        <line
          x1={PLOT_LEFT}
          y1={PLOT_TOP - 6}
          x2={PLOT_LEFT}
          y2={PLOT_BOTTOM}
          className="stroke-slate-300 dark:stroke-slate-700"
          strokeWidth="1.5"
        />
        <line
          x1={PLOT_LEFT}
          y1={PLOT_BOTTOM}
          x2={PLOT_RIGHT}
          y2={PLOT_BOTTOM}
          className="stroke-slate-300 dark:stroke-slate-700"
          strokeWidth="1.5"
        />

        {/* Y-Axis Labels (Cleanly Spaced, Zero Collision) */}
        {[
          { pct: 100, y: PLOT_TOP + 4, cls: 'fill-slate-500 dark:fill-slate-400' },
          { pct: 90, y: PLOT_Y_90 + 4, cls: 'fill-amber-600 dark:fill-amber-400 font-bold' },
          { pct: 70, y: PLOT_Y_70 + 4, cls: 'fill-slate-400 dark:fill-slate-500' },
          { pct: 40, y: retentionToY(40) + 4, cls: 'fill-slate-400 dark:fill-slate-500' },
          { pct: 0, y: PLOT_BOTTOM + 3, cls: 'fill-slate-400 dark:fill-slate-500' },
        ].map((tick) => (
          <text
            key={tick.pct}
            x={PLOT_LEFT - 8}
            y={tick.y}
            textAnchor="end"
            className={`${tick.cls} text-[10.5px] font-mono`}
          >
            {tick.pct}%
          </text>
        ))}

        {/* Ghost Full-30-Day Preview Curves (Subtle Orientation Before Cursor Passes) */}
        <path
          d={fullBasePath}
          fill="none"
          className={baselineStrokeCls}
          strokeWidth="1.6"
          strokeDasharray="4 4"
          opacity="0.2"
        />
        <path
          d={fullFsrsPath}
          fill="none"
          stroke={`url(#${gradId}-stroke)`}
          strokeWidth="2"
          opacity="0.16"
        />

        {/* Soft Area Fill Under Active FSRS Curve */}
        {activeFsrsArea && <path d={activeFsrsArea} fill={`url(#${gradId}-fill)`} />}

        {/* Active Comparison Baseline Curve (Drawn Up To CurrentDay) */}
        {activeBasePath && (
          <path
            d={activeBasePath}
            fill="none"
            className={baselineStrokeCls}
            strokeWidth="2.2"
            strokeDasharray="6 4"
            strokeLinecap="round"
          />
        )}

        {/* Vertical Recall Boost Lines for Triggered FSRS Nodes */}
        {fsrsSchedule.reviewDays.map((day) => {
          const x = dayToX(day);
          const triggered = currentDay >= day - 0.05;
          const justTriggered = Math.abs(currentDay - day) <= 0.65 && currentDay >= day - 0.1;
          return (
            <g key={`fsrs-node-${day}`} opacity={triggered ? 1 : 0.25}>
              <line
                x1={x}
                y1={PLOT_Y_90}
                x2={x}
                y2={PLOT_TOP}
                className="stroke-emerald-500 dark:stroke-emerald-400"
                strokeWidth="1.8"
                strokeDasharray="2.5 2.5"
              />
              {justTriggered && (
                <circle
                  cx={x}
                  cy={PLOT_Y_90}
                  r="10"
                  className="fill-emerald-500/20 stroke-emerald-500/60"
                  strokeWidth="1.5"
                />
              )}
              <circle
                cx={x}
                cy={PLOT_Y_90}
                r="4.2"
                className="fill-blue-600 dark:fill-blue-400 stroke-white dark:stroke-slate-950"
                strokeWidth="1.8"
              />
            </g>
          );
        })}

        {/* Active FSRS Curve (Drawn Smoothly Up To CurrentDay) */}
        {activeFsrsPath && (
          <path
            d={activeFsrsPath}
            fill="none"
            stroke={`url(#${gradId}-stroke)`}
            strokeWidth="3"
            strokeLinecap="round"
          />
        )}

        {/* Quiet-Gap Labels Above Wide FSRS Segments ("S=X天 · 免打扰") */}
        {fsrsSchedule.segments.map((seg, idx) => {
          const spanDays = seg.endDay - seg.startDay;
          const segWidthPx = (spanDays / MAX_DAY) * PLOT_WIDTH;
          if (segWidthPx < 92) return null;
          const midX = dayToX((seg.startDay + seg.endDay) / 2);
          const visible = currentDay >= seg.startDay + spanDays * 0.35;
          return (
            <g key={`gap-${idx}`} opacity={visible ? 1 : 0.25}>
              <rect
                x={midX - 46}
                y={PLOT_TOP - 17}
                width="92"
                height="16"
                rx="8"
                className="fill-emerald-500/12 dark:fill-emerald-400/15"
              />
              <text
                x={midX}
                y={PLOT_TOP - 6}
                textAnchor="middle"
                className="fill-emerald-700 dark:fill-emerald-300 text-[10px] font-bold"
              >
                S={seg.stability}天 免打扰
              </text>
            </g>
          );
        })}

        {/* Animated Scanning Time Cursor Across Chart + Workload Tracks */}
        {currentDay > 0.05 && (
          <g>
            <line
              x1={cursorX}
              y1={PLOT_TOP - 4}
              x2={cursorX}
              y2="294"
              className="stroke-blue-500/45 dark:stroke-blue-400/45"
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />
            <circle
              cx={cursorX}
              cy={baseTipY}
              r="3.8"
              className={`${baselineDotFillCls} stroke-white dark:stroke-slate-950`}
              strokeWidth="1.5"
            />
            <circle
              cx={cursorX}
              cy={fsrsTipY}
              r="5"
              className="fill-emerald-500 dark:fill-emerald-400 stroke-white dark:stroke-slate-950"
              strokeWidth="2"
            />
          </g>
        )}

        {/* Linear 0 -> 30 Day X-Axis Labels */}
        {[0, 5, 10, 15, 20, 25, 30].map((d) => {
          const x = dayToX(d);
          return (
            <g key={`xtick-${d}`}>
              <line
                x1={x}
                y1={PLOT_BOTTOM}
                x2={x}
                y2={PLOT_BOTTOM + 4}
                className="stroke-slate-300 dark:stroke-slate-700"
                strokeWidth="1.2"
              />
              <text
                x={x}
                y={PLOT_BOTTOM + 16}
                textAnchor="middle"
                className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono font-semibold"
              >
                {d === 0 ? '初学' : `${d}天`}
              </text>
            </g>
          );
        })}

        {/* Synchronized 30-Day Review Workload Comparison Tracks (Pixel-Aligned To Same X-Axis!) */}
        <text
          x={PLOT_LEFT}
          y="231"
          className="fill-slate-500 dark:fill-slate-400 text-[10.5px] font-bold"
        >
          同一 30 天内实际复习次数对比（每亮起 1 个点 = 复习 1 次）
        </text>

        {/* Track 1: Baseline Comparison Method */}
        <text
          x={PLOT_LEFT - 8}
          y="254"
          textAnchor="end"
          className={`${
            compareMode === 'none'
              ? 'fill-slate-500 dark:fill-slate-400'
              : 'fill-rose-600 dark:fill-rose-400'
          } text-[11px] font-bold`}
        >
          {compareMeta.trackLabel}
        </text>
        <rect
          x={PLOT_LEFT}
          y="242"
          width={PLOT_WIDTH}
          height="18"
          rx="9"
          className="fill-slate-200/70 dark:fill-slate-800/80"
        />
        {baselineSchedule.reviewDays.length === 0 ? (
          <text
            x={PLOT_LEFT + PLOT_WIDTH / 2}
            y="254"
            textAnchor="middle"
            className="fill-slate-400 dark:fill-slate-500 text-[10px] font-medium"
          >
            全程 0 次复习（记忆持续下滑）
          </text>
        ) : (
          baselineSchedule.reviewDays.map((d) => {
            const x = dayToX(d);
            const reached = currentDay >= d - 0.05;
            return (
              <circle
                key={`base-dot-${d}`}
                cx={x}
                cy="251"
                r={reached ? 4.4 : 3}
                className={
                  reached
                    ? 'fill-rose-500 dark:fill-rose-400'
                    : 'fill-rose-300/50 dark:fill-rose-500/25'
                }
              />
            );
          })
        )}
        <text
          x={PLOT_RIGHT + 8}
          y="254"
          className={`${
            compareMode === 'none'
              ? 'fill-slate-500 dark:fill-slate-400'
              : 'fill-rose-600 dark:fill-rose-400'
          } text-[11px] font-mono font-extrabold`}
        >
          {baseDoneCount}/{baselineSchedule.reviewDays.length} 次
        </text>

        {/* Track 2: FSRS Adaptive Recall */}
        <text
          x={PLOT_LEFT - 8}
          y="285"
          textAnchor="end"
          className="fill-blue-700 dark:fill-blue-300 text-[11px] font-bold"
        >
          FSRS
        </text>
        <rect
          x={PLOT_LEFT}
          y="273"
          width={PLOT_WIDTH}
          height="18"
          rx="9"
          className="fill-blue-600/10 dark:fill-blue-500/15"
        />
        {fsrsSchedule.reviewDays.map((d) => {
          const x = dayToX(d);
          const reached = currentDay >= d - 0.05;
          return (
            <circle
              key={`fsrs-dot-${d}`}
              cx={x}
              cy="282"
              r={reached ? 5 : 3.2}
              className={
                reached
                  ? 'fill-emerald-500 dark:fill-emerald-400 stroke-white dark:stroke-slate-950'
                  : 'fill-blue-400/40 dark:fill-blue-400/25'
              }
              strokeWidth={reached ? 1.5 : 0}
            />
          );
        })}
        <text
          x={PLOT_RIGHT + 8}
          y="285"
          className="fill-emerald-700 dark:fill-emerald-300 text-[11px] font-mono font-extrabold"
        >
          {fsrsDoneCount}/{fsrsSchedule.reviewDays.length} 次
        </text>
      </svg>

      {/* Row 3: Interactive Playback & Day Scrubber + Live Numeric Comparison */}
      <div className="pt-1 border-t border-slate-200/80 dark:border-slate-800/80 space-y-2.5">
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <div className="inline-flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (!isPlaying && currentDay >= MAX_DAY - 0.1) {
                  currentDayRef.current = 0;
                  setCurrentDay(0);
                  setIsPlaying(true);
                } else {
                  setIsPlaying((p) => !p);
                }
              }}
              className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold inline-flex items-center gap-1 transition"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? '暂停' : currentDay >= MAX_DAY - 0.1 ? '重播演示' : '继续播放'}</span>
            </button>
            <button
              type="button"
              aria-label="重置到第 0 天重新播放"
              onClick={handleRestartAnimation}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-blue-500 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex-1 min-w-[140px] flex items-center gap-2">
            <span className="font-mono font-bold text-slate-700 dark:text-slate-200 shrink-0 w-14">
              第 {displayDay} 天
            </span>
            <input
              type="range"
              aria-label="拖动查看第 0 到第 30 天记忆对比"
              min={0}
              max={MAX_DAY}
              step={0.25}
              value={currentDay}
              onChange={(e) => {
                const v = Number(e.target.value);
                currentDayRef.current = v;
                setIsPlaying(false);
                setCurrentDay(v);
              }}
              className="w-full accent-blue-600 cursor-pointer"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono shrink-0">
            <span className="text-emerald-700 dark:text-emerald-300 font-bold">
              FSRS {fsrsRNow}% ({fsrsDoneCount}次)
            </span>
            <span
              className={
                compareMode === 'none'
                  ? 'text-slate-500 dark:text-slate-400 font-bold'
                  : 'text-rose-600 dark:text-rose-400 font-bold'
              }
            >
              {compareMeta.trackLabel} {baseRNow}% ({baseDoneCount}次)
            </span>
          </div>
        </div>

        <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          <strong className="text-slate-900 dark:text-white">核心结论：</strong>
          {takeaway.summary}
        </p>
      </div>
    </div>
  );
};

const RATING_SIMULATOR_ITEMS: ReadonlyArray<{
  id: RatingDemoId;
  label: string;
  nextS: string;
  dDelta: string;
  btnCls: string;
  activeCls: string;
  headline: string;
  detail: string;
}> = [
  {
    id: 'again',
    label: '忘记 (Again)',
    nextS: 'S：10天 → 3天',
    dDelta: '难度 D 上调',
    btnCls: 'border-rose-500/35 bg-rose-500/8 text-rose-700 dark:text-rose-300',
    activeCls: 'ring-2 ring-rose-500 border-rose-500 bg-rose-500/15',
    headline: '忘了也不会「一棒子打回第 1 天」',
    detail:
      '传统固定表常把遗忘的词清零重头背；FSRS 知道大脑仍有二次学习残留，只会把稳定度 S 回调到约 2–3 天并调高难度 D，帮你短时抢救而不浪费之前的积累。',
  },
  {
    id: 'hard',
    label: '模糊 (Hard)',
    nextS: 'S：10天 → 12天',
    dDelta: '难度 D 略升',
    btnCls: 'border-amber-500/35 bg-amber-500/8 text-amber-800 dark:text-amber-300',
    activeCls: 'ring-2 ring-amber-500 border-amber-500 bg-amber-500/15',
    headline: '想起来很吃力：趁热早点再见一面',
    detail:
      '说明这条记忆通道还不够稳固。FSRS 只让稳定度 S 小幅增长（例如 10 天→12 天）并略升难度 D，避免像固定表那样贸然跳到 30 天后彻底忘光。',
  },
  {
    id: 'good',
    label: '记得 (Good)',
    nextS: 'S：10天 → 25天',
    dDelta: '难度 D 保持',
    btnCls: 'border-blue-500/35 bg-blue-500/8 text-blue-700 dark:text-blue-300',
    activeCls: 'ring-2 ring-blue-500 border-blue-500 bg-blue-500/15',
    headline: '卡准 90% 边缘成功提取：记忆暴涨黄金点',
    detail:
      '刚好在快忘但还没忘时费点劲想起来，大脑会认为这条信息很重要！稳定度 S 从 10 天直接跃升到约 25 天，遗忘曲线明显变平，接下来大半个月都不打扰你。',
  },
  {
    id: 'easy',
    label: '秒答 (Easy)',
    nextS: 'S：10天 → 42天',
    dDelta: '难度 D 下调',
    btnCls: 'border-emerald-500/35 bg-emerald-500/8 text-emerald-700 dark:text-emerald-300',
    activeCls: 'ring-2 ring-emerald-500 border-emerald-500 bg-emerald-500/15',
    headline: '脱口而出零压力：大幅拉长免打扰窗口',
    detail:
      '说明这词对你已经非常轻松。FSRS 下调它的难度 D 并大幅拉长稳定度 S（如直接跳到 42 天后），把每天宝贵的复习名额让给真正容易忘的词。',
  },
];

const FSRS_VS_EBBINGHAUS_WINS = [
  {
    badge: '优势 1 · 一词一节奏',
    title: '熟词不刷屏，难词不掉坑',
    desc: '艾宾浩斯固定表让 2000 个词共用 1/2/4/7/15 天：熟词 98% 还记得却被迫白刷，难词在 15→30 天大空档直接忘光。FSRS 靠难度 D 自动分流，熟词少刷、难词加密护航。',
  },
  {
    badge: '优势 2 · 重学不归零',
    title: '忘了不会「一棒子打回解放前」',
    desc: '背过一个月的词偶尔忘了，固定表常粗暴重置回第 1 天重来；FSRS 结合历史稳定度保留记忆残留，回调至更合理的巩固间隔，重学效率更高。',
  },
  {
    badge: '优势 3 · 间隔效应红利',
    title: '快忘边缘想起，记得反而更牢',
    desc: '提前刷词（98% 保持率）大脑毫不费力，记忆几乎不增长；卡在 90% 边缘、甚至超期几天依然想起来时，大脑强化信号最强，FSRS 会直接奖励更长间隔。',
  },
  {
    badge: '优势 4 · 全局省力 20%–35%',
    title: '同样记住 90%，少做 1/3 复习量',
    desc: '在真实大规模评测中，达到同样的 90% 长期记住率，FSRS 比固定间隔/传统算法少刷 20%–35% 的卡片——每天 30 分钟能省出更多时间练精听、阅读与写作。',
  },
] as const;

interface SystemGuideAboutPanelProps {
  section?: string;
  onNotify: (msg: string) => void;
}

const MODULE_GUIDES = [
  {
    id: 'today',
    hash: '#/today',
    Icon: ListChecks,
    name: '今天',
    accentCls: 'bg-blue-600/10 text-blue-700 dark:text-blue-300',
    solves: '解决「每天打开不知道先练什么、容易东一榔头西一棒子」的问题。',
    howToUse: '按你的目标档位与可用时长自动排好整块任务，跟着清单从上到下完成即可，拒绝碎片打卡。',
    cta: '前往「今天」',
  },
  {
    id: 'foundation',
    hash: '#/foundation/vocab',
    Icon: BookOpen,
    name: '英语基础',
    accentCls: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300',
    solves: '解决「词汇有盲区、发音拼写老踩坑、长难句读不懂、缺乏真实语境」的问题。',
    howToUse: '先做分级高频词快速筛选，再用发音/拼写/句法诊所逐个补洞，搭配真实语境与个人文章精读。',
    cta: '前往「英语基础」',
  },
  {
    id: 'ielts',
    hash: '#/ielts/overview',
    Icon: Target,
    name: '雅思实战',
    accentCls: 'bg-violet-500/12 text-violet-700 dark:text-violet-300',
    solves: '解决「盲目刷题效率低、听说读写各科提分方向不明确」的问题。',
    howToUse: '先通过 4 维定级摸底定位薄弱点，再针对听力、阅读、写作、口语四科做限时定向训练与复盘。',
    cta: '前往「雅思实战」',
  },
  {
    id: 'me',
    hash: '#/me/overview',
    Icon: User,
    name: '我的档案',
    accentCls: 'bg-amber-500/12 text-amber-800 dark:text-amber-300',
    solves: '解决「学过就忘、反复踩同一个坑、看不见自己到底进步了多少」的问题。',
    howToUse: '每天清空 FSRS 复习本，在错题本直达高频薄弱专项，用英语时光机与月度复盘见证真实成长。',
    cta: '前往「我的档案」',
  },
] as const;

const PRODUCT_FEATURES = [
  {
    Icon: EyeOff,
    iconCls: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
    title: '防透题与主动提取',
    desc: '释义、词根、拼写提示与写作思路默认隐藏，先逼大脑独立提取再揭晓答案，杜绝“看着都眼熟、一用就写不出”的假会幻觉。',
  },
  {
    Icon: Clock,
    iconCls: 'bg-blue-600/10 text-blue-600 dark:text-blue-400',
    title: '整块跨天轮换（≥15 分钟）',
    desc: '30 分钟档自动启用整块跨天轮换，保证大脑真正进入有效输入与输出状态，不做 5 分钟浅尝辄止的无效打卡。',
  },
  {
    Icon: Sparkles,
    iconCls: 'bg-violet-500/10 text-violet-600 dark:text-violet-400',
    title: '一词一护照 + 英语时光机',
    desc: '生词在听、读、写、说跨场景遇到的原句会自动归档到同一张词卡；口语与写作保留原始初稿，几周后可直接对比真实进步。',
  },
  {
    Icon: ShieldCheck,
    iconCls: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    title: '纯本地离线 + 按需轻助教',
    desc: '学习进度与录音 100% 存于本机、零订阅无广告；仅在结果页遇到真卡壳时按需唤起上下文助教（支持自带 Key、免费额度或一键复制提问）。',
  },
] as const;

export const SystemGuideAboutPanel: React.FC<SystemGuideAboutPanelProps> = ({
  section,
  onNotify,
}) => {
  const fsrsSectionRef = useRef<HTMLElement | null>(null);
  const [highlightFsrs, setHighlightFsrs] = useState(false);
  const [selectedRatingDemo, setSelectedRatingDemo] = useState<RatingDemoId>('good');

  useEffect(() => {
    if (section !== 'fsrs') return;
    setHighlightFsrs(true);
    const scrollTimer = window.setTimeout(() => {
      fsrsSectionRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
    }, 60);
    const fadeTimer = window.setTimeout(() => {
      setHighlightFsrs(false);
    }, 2800);
    return () => {
      window.clearTimeout(scrollTimer);
      window.clearTimeout(fadeTimer);
    };
  }, [section]);

  // Indexed Dexie queries only (Guardrails §2.3)
  const fsrsLiveStats = useLiveQuery(async () => {
    const now = Date.now();
    const endOfTomorrow = getEndOfTomorrowTimestamp(now);
    const [total, dueToday, dueTomorrow] = await Promise.all([
      db.fsrsCards.count(),
      db.fsrsCards.where('due').belowOrEqual(now).count(),
      db.fsrsCards.where('due').between(now, endOfTomorrow, false, true).count(),
    ]);
    return { total, dueToday, dueTomorrow };
  }, []);

  const totalCards = fsrsLiveStats?.total ?? 0;
  const dueToday = fsrsLiveStats?.dueToday ?? 0;
  const dueTomorrow = fsrsLiveStats?.dueTomorrow ?? 0;

  const activeRatingMeta =
    RATING_SIMULATOR_ITEMS.find((item) => item.id === selectedRatingDemo) ||
    RATING_SIMULATOR_ITEMS[2];

  return (
    <div className="max-w-4xl space-y-6 text-sm leading-relaxed">
      {/* Top Product Positioning Banner */}
      <section className="p-5 sm:p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-gradient-to-br from-blue-600/8 via-white to-emerald-500/8 dark:from-blue-600/15 dark:via-slate-900 dark:to-emerald-500/10 shadow-2xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="text-base sm:text-xl font-extrabold inline-flex items-center gap-2 text-slate-900 dark:text-white">
            <Compass className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600 dark:text-blue-400 shrink-0" />
            <span>IELTS Pilot {APP_VERSION_TAG}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-mono font-bold">
              #{APP_GIT_HASH} · {APP_BUILD_TIME}
            </span>
            <button
              type="button"
              onClick={() => void checkAndTriggerAppUpdate(onNotify)}
              className="px-2.5 py-0.5 rounded-full bg-blue-600/12 hover:bg-blue-600/20 text-blue-600 dark:text-blue-400 text-xs font-bold transition"
            >
              检查新版本
            </button>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
              纯本地离线优先 PWA
            </span>
          </div>
        </div>
        <p className="text-sm sm:text-[15px] font-medium text-slate-700 dark:text-slate-200">
          面向从基础恢复到雅思 6.5–7.5+ 的离线全栈英语训练系统——把每日排课、高频词记忆、基础补洞与听说读写实战串成一条完整闭环。
        </p>
      </section>

      {/* Block 1: 4-Module Closed Loop Navigation */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
            四大模块学习闭环：先看懂每个入口怎么用
          </h2>
          <span className="text-xs text-slate-500">点击卡片按钮可立即直达</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {MODULE_GUIDES.map((mod) => {
            const Icon = mod.Icon;
            return (
              <div
                key={mod.id}
                className="p-4 sm:p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs flex flex-col justify-between gap-3.5"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`w-8 h-8 rounded-xl inline-flex items-center justify-center shrink-0 ${mod.accentCls}`}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="font-extrabold text-base text-slate-900 dark:text-white">
                      {mod.name}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                    <strong className="text-slate-800 dark:text-slate-100">解决什么：</strong>
                    {mod.solves}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                    <strong className="text-slate-800 dark:text-slate-100">怎么用：</strong>
                    {mod.howToUse}
                  </p>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => navigateHash(mod.hash)}
                    className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-blue-600 hover:text-white dark:bg-slate-800 dark:hover:bg-blue-600 text-slate-700 dark:text-slate-200 text-xs font-bold inline-flex items-center gap-1.5 transition"
                  >
                    <span>{mod.cta}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Block 2 (Core Anchor): Built-in FSRS Forgetting Curve Principle */}
      <section
        id="guide-fsrs-section"
        ref={fsrsSectionRef}
        data-guide-fsrs-section="true"
        className={`scroll-mt-6 p-5 sm:p-6 rounded-2xl border bg-white dark:bg-slate-900 shadow-2xs space-y-5 transition-all duration-500 ${
          highlightFsrs
            ? 'border-blue-500 ring-2 ring-blue-500/35 bg-blue-50/35 dark:bg-blue-950/20'
            : 'border-slate-200/90 dark:border-slate-800'
        }`}
      >
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-600/10 text-blue-700 dark:text-blue-300 text-xs font-bold">
            <Brain className="w-3.5 h-3.5" />
            <span>核心记忆引擎 · 3 分钟彻底看懂 FSRS vs 艾宾浩斯</span>
          </div>
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
            艾宾浩斯是「死时刻表」，FSRS 是给每张词卡配的「专属记忆导航」
          </h2>
        </div>

        {/* Step 1: One-Glance Contrast (Ebbinghaus Fixed Schedule vs FSRS) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
          <div className="p-3.5 rounded-xl border border-rose-500/25 bg-rose-50/50 dark:bg-rose-950/15 space-y-1">
            <div className="font-extrabold text-rose-700 dark:text-rose-300">
              传统艾宾浩斯表 = 固定公交时刻表
            </div>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              1885 年测出的是一条<strong>全人类平均曲线</strong>。硬套成 <code>1 / 2 / 4 / 7 / 15 / 30 天</code> 后，不管词多简单还是多难、不管你上次答得有多费劲，全都盲目按同一张日历发车。
            </p>
          </div>
          <div className="p-3.5 rounded-xl border border-blue-500/25 bg-blue-50/50 dark:bg-blue-950/20 space-y-1">
            <div className="font-extrabold text-blue-700 dark:text-blue-300">
              内置 FSRS 模型 = 一词一档的动态预测
            </div>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              基于数亿条真实人类复习记录训练，为<strong>你的每一张词卡</strong>单独追踪 3 个动态指标（R / S / D），实时预测它哪一天快忘掉，只在临近遗忘前拉你一把。
            </p>
          </div>
        </div>

        {/* Step 2: The 3 Plain-English Numbers Behind FSRS (R / S / D) */}
        <div className="space-y-2">
          <div className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
            FSRS 到底是怎么算「下次哪天复习」的？只需懂 3 个数字：
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs sm:text-sm">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 space-y-1">
              <div className="flex items-center gap-1.5 font-extrabold text-slate-900 dark:text-white">
                <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-800 dark:text-amber-300 font-mono text-[11px]">
                  R
                </span>
                <span>此刻想起概率（盯紧 90%）</span>
              </div>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                刚复完是 100%，随天数自然下滑。系统盯住 <strong>90% 警戒线</strong>：还没到快忘绝不打扰，快跌破时立刻推给你。
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 space-y-1">
              <div className="flex items-center gap-1.5 font-extrabold text-slate-900 dark:text-white">
                <span className="px-1.5 py-0.5 rounded bg-blue-600/12 text-blue-700 dark:text-blue-300 font-mono text-[11px]">
                  S
                </span>
                <span>记忆稳定度（管用几天）</span>
              </div>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                代表「从 100% 掉到 90% 需要几天」。每次成功回忆，<code>S</code> 就会变大（如 1天→4天→12天→30天），<strong>下次复习日 = 今天 + S 天</strong>。
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 space-y-1">
              <div className="flex items-center gap-1.5 font-extrabold text-slate-900 dark:text-white">
                <span className="px-1.5 py-0.5 rounded bg-violet-500/15 text-violet-700 dark:text-violet-300 font-mono text-[11px]">
                  D
                </span>
                <span>词卡难度（对你有多难）</span>
              </div>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                熟词 <code>D</code> 低，<code>S</code> 每次翻倍飞涨；难词 <code>D</code> 高，<code>S</code> 稳步慢涨、自动加密拦截，绝不让你在长空档里掉队。
              </p>
            </div>
          </div>
        </div>

        {/* Step 3: Animated Interactive 30-Day Simulator (Default: Hard Word vs Ebbinghaus Fixed Table) */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
              动手切换「总忘难词 / 秒答熟词」，亲眼看一刀切固定表怎么「两头翻车」：
            </div>
            <span className="text-[11px] text-slate-500">支持拖动下方滑块逐天查看 S 与 R 的变化</span>
          </div>
          <FsrsCurveSvg />
        </div>

        {/* Step 4: Interactive 4-Button Rating Sandbox */}
        <div
          data-fsrs-rating-sandbox="true"
          className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 space-y-3"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
              复习页 4 个按钮如何改写未来？点一下试试：
            </div>
            <span className="text-[11px] text-slate-500">
              假设这张卡当前稳定度 <strong className="font-mono text-slate-700 dark:text-slate-200">S = 10 天</strong>，今天刚好到期
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {RATING_SIMULATOR_ITEMS.map((item) => {
              const active = selectedRatingDemo === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedRatingDemo(item.id)}
                  className={`p-2.5 rounded-xl border text-left transition ${item.btnCls} ${
                    active ? item.activeCls : 'opacity-85 hover:opacity-100'
                  }`}
                >
                  <div className="text-xs font-extrabold">{item.label}</div>
                  <div className="text-[10.5px] font-mono font-bold mt-0.5">{item.nextS}</div>
                  <div className="text-[10px] opacity-80">{item.dDelta}</div>
                </button>
              );
            })}
          </div>

          <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-xs sm:text-sm space-y-1">
            <div className="font-extrabold text-slate-900 dark:text-white">
              {activeRatingMeta.headline}
            </div>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              {activeRatingMeta.detail}
            </p>
          </div>
        </div>

        {/* Step 5: 4 Concrete Advantages Over Ebbinghaus Fixed Schedules */}
        <div className="space-y-2">
          <div className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
            放大到 2,000 个雅思词时，FSRS 相比艾宾浩斯固定表的 4 大真实优势：
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
            {FSRS_VS_EBBINGHAUS_WINS.map((win) => (
              <div
                key={win.title}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 space-y-1"
              >
                <div className="text-[11px] font-bold text-blue-600 dark:text-blue-400">
                  {win.badge}
                </div>
                <div className="font-extrabold text-slate-900 dark:text-white">{win.title}</div>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{win.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Live FSRS Status Bar from IndexedDB */}
        <div
          data-guide-fsrs-live-bar="true"
          className="p-4 rounded-xl border border-blue-500/25 bg-blue-600/5 dark:bg-blue-950/30 flex flex-wrap items-center justify-between gap-3"
        >
          {totalCards === 0 ? (
            <>
              <div className="space-y-0.5">
                <div className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
                  你的复习本目前还没有卡片（0 张）
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  去「英语基础 → 分级词库」花 2 分钟筛出第一批生词，FSRS 就会立即为你接管后续复习节奏。
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigateHash('#/foundation/vocab')}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0 transition"
              >
                <span>前往分级词库加入第一批词</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs sm:text-sm">
                <div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">当前已入库卡片</div>
                  <div className="text-lg font-extrabold font-mono text-slate-900 dark:text-white">
                    {totalCards}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">今日待复习</div>
                  <div className="text-lg font-extrabold font-mono text-blue-600 dark:text-blue-400">
                    {dueToday}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">明日预计到期</div>
                  <div className="text-lg font-extrabold font-mono text-emerald-600 dark:text-emerald-400">
                    {dueTomorrow}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigateHash('#/me/deck')}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0 transition"
              >
                <span>{dueToday > 0 ? '去清空今日复习' : '查看我的复习本'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>
      </section>

      {/* Block 3: 4 Core Product Highlights */}
      <section className="space-y-3">
        <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
          核心学习理念与产品特色
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {PRODUCT_FEATURES.map((feat) => {
            const Icon = feat.Icon;
            return (
              <div
                key={feat.title}
                className="p-4 sm:p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs space-y-2"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`w-8 h-8 rounded-xl inline-flex items-center justify-center shrink-0 ${feat.iconCls}`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <h3 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
                    {feat.title}
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {feat.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Block 4 (Secondary Collapsed Section): Open Source Licenses & Attribution */}
      <details className="group rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs">
        <summary className="cursor-pointer list-none px-5 py-4 flex items-center justify-between gap-2 text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition">
          <span>开源许可声明与数据组件鸣谢（MIT / CC BY-SA 4.0 / Attribution）</span>
          <ChevronDown className="w-4 h-4 text-slate-400 transition-transform group-open:rotate-180 shrink-0" />
        </summary>
        <div className="px-5 pb-5 pt-1 space-y-4 border-t border-slate-100 dark:border-slate-800/80">
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 pt-3">
            零付费服务器依赖、零商业教材侵权照搬的离线英语基础与雅思练习工具（记忆排期基于开源 FSRS 算法）。全部学习进度、记忆参数与录音均存储于用户本地浏览器 IndexedDB（IeltsPilotDB_V8）。
          </p>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2 text-xs sm:text-sm">
            <div className="font-bold text-slate-800 dark:text-slate-100">开源与内容许可声明</div>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-600 dark:text-slate-300">
              <li>
                <strong>应用源代码（Code）：</strong> 采用 <code>MIT License</code> 开源发布。
              </li>
              <li>
                <strong>自研课程内容与词库（Content）：</strong> 由开源词表与原创自编练习材料融合构建，采用{' '}
                <code>CC BY-SA 4.0</code> 许可发布（详见仓库 <code>LICENSE-CONTENT</code>）。所有自编文本与中文释义均在数据层标注 <code>self_generated</code>，不声称为官方真题。
              </li>
              <li>
                <strong>语音合成与课外拓展说明：</strong> 课内预生成听力由 <code>Kokoro-82M</code>（Apache-2.0）离线合成；「课外拓展」中的外部情景视听资料与用户书签独立于仓库内置开源语料，仅供个人非商业学习参考。
              </li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
            <div className="font-bold text-slate-800 dark:text-slate-100">开源数据与组件鸣谢（Attribution）</div>
            <ul className="list-disc pl-5 space-y-1 text-slate-600 dark:text-slate-300">
              <li>
                <strong>NGSL 1.01 &amp; NAWL 1.0</strong> — Browne, C., Culligan, B., &amp; Phillips, J. (<code>CC BY-SA 4.0</code>)
              </li>
              <li>
                <strong>CEFR-J Vocabulary Profile 1.5 &amp; Grammar Profile</strong> (TUFS) &amp; <strong>Octanove C1/C2 1.0</strong> (<code>CC BY-SA 4.0</code>)
              </li>
              <li>
                <strong>English Wiktionary / Kaikki.org</strong> (<code>CC BY-SA 4.0</code>) · <strong>MorphyNet</strong> (<code>CC BY-SA 3.0</code>) · <strong>verb.forms.dictionary</strong>, <strong>fraze-finder</strong> &amp; <strong>generated-english-phrasal-verbs</strong> (<code>MIT</code>)
              </li>
              <li>
                <strong>ipa-dict (en_UK)</strong> (<code>MIT</code>) &amp; <strong>CMU Pronouncing Dictionary</strong> (<code>BSD-2-Clause</code>) &amp; <strong>ECDICT</strong> (<code>MIT</code>，仅词性/变体元数据)
              </li>
              <li>
                <strong>Tatoeba</strong> (<code>CC BY 2.0 FR</code>) · <strong>VOA Learning English</strong> (<code>Public Domain</code>) · <strong>Simple English Wikipedia</strong> (<code>CC BY-SA 4.0</code>)
              </li>
              <li>
                <strong>OpenStax</strong> (<code>CC BY 4.0</code>) · <strong>Project Gutenberg</strong> (<code>Public Domain</code>) · <strong>Global Voices</strong> (<code>CC BY 3.0</code>) · <strong>U.S. NIH / Public Domain Speeches</strong> (<code>Public Domain</code>)
              </li>
              <li>
                <strong>Kokoro-82M</strong> &amp; <strong>Automattic Harper</strong> (<code>Apache-2.0</code>) · <strong>React / ts-fsrs / Zod / Tailwind CSS</strong> (<code>MIT</code>) · <strong>Dexie.js</strong> (<code>Apache-2.0</code>)
              </li>
            </ul>
          </div>
        </div>
      </details>
    </div>
  );
};
