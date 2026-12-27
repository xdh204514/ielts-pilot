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

type WordDifficultyMode = 'easy' | 'normal' | 'hard';
type CompareBaselineMode = 'fixed' | 'frequent' | 'none';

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
  shortHint: string;
}> = [
  { id: 'easy', label: '秒答熟词', shortHint: '记忆衰减慢' },
  { id: 'normal', label: '普通新词', shortHint: '标准遗忘速率' },
  { id: 'hard', label: '总忘难词', shortHint: '极易遗忘' },
];

const COMPARE_BASELINE_OPTIONS: ReadonlyArray<{
  id: CompareBaselineMode;
  label: string;
  trackLabel: string;
  legendLabel: string;
}> = [
  {
    id: 'fixed',
    label: '固定表 (1/2/4/7/15天)',
    trackLabel: '固定表',
    legendLabel: '传统固定表（一刀切 6 次）',
  },
  {
    id: 'frequent',
    label: '高频死刷 (隔天刷)',
    trackLabel: '高频死刷',
    legendLabel: '高频盲刷（隔天过一遍，15 次）',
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
      summary: `只背不复习 30 天后记忆跌至 ${baseMinR}% 几乎白背；FSRS 仅需 ${fsrsTotal} 次精准拉回，全程稳在 90%↑。`,
      tone: 'emerald',
    };
  }
  if (compareMode === 'frequent') {
    const savedPct = Math.round(((baseTotal - fsrsTotal) / baseTotal) * 100);
    return {
      badge: `省下 ${savedPct}% 无效重复`,
      summary: `隔天硬刷 30 天要刷 ${baseTotal} 次；FSRS 只在快忘时拉 ${fsrsTotal} 次，省下 ${savedPct}% 时间去学新词。`,
      tone: 'emerald',
    };
  }
  // compareMode === 'fixed'
  if (wordMode === 'easy') {
    const savedPct = Math.round(((baseTotal - fsrsTotal) / baseTotal) * 100);
    return {
      badge: `熟词少打扰 ${savedPct}%`,
      summary: `固定表不管熟不熟都硬刷 ${baseTotal} 次（每次保持率都在 96%↑）；FSRS 识别为熟词仅复 ${fsrsTotal} 次。`,
      tone: 'emerald',
    };
  }
  if (wordMode === 'hard') {
    return {
      badge: `避免难词跌破 ${baseMinR}% 忘光`,
      summary: `固定表在 15→30 天空档让难词跌至 ${baseMinR}% 相当于从零重背；FSRS 自动加密拦截（${fsrsTotal} 次）稳守 90%↑。`,
      tone: 'amber',
    };
  }
  const savedPct = Math.round(((baseTotal - fsrsTotal) / baseTotal) * 100);
  return {
    badge: `省时 ${savedPct}% 且更稳`,
    summary: `传统固定表机械刷 ${baseTotal} 次（前密后松）；FSRS 精准卡准 90% 拐点仅复 ${fsrsTotal} 次，越往后越省心。`,
    tone: 'blue',
  };
}

/**
 * Interactive, animated 30-day FSRS vs Baseline forgetting-curve simulator.
 * Pure inline SVG + React RAF playback (zero charting libraries; light/dark theme native).
 */
export const FsrsCurveSvg: React.FC<FsrsCurveSvgProps> = ({ compact = false }) => {
  const gradId = useId().replace(/:/g, '');
  const [wordMode, setWordMode] = useState<WordDifficultyMode>('normal');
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
      {/* Row 1: Interactive Scenario Controls (Word Difficulty × Comparison Method) */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-bold text-slate-500 dark:text-slate-400 mr-0.5">词卡情景：</span>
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
          <span className="font-bold text-slate-500 dark:text-slate-400 mr-0.5">对比方式：</span>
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
          className="fill-rose-500/[0.035] dark:fill-rose-500/[0.06]"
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

        {/* Quiet-Gap Labels Above Wide FSRS Segments ("免打扰 X 天") */}
        {fsrsSchedule.segments.map((seg, idx) => {
          const spanDays = seg.endDay - seg.startDay;
          const segWidthPx = (spanDays / MAX_DAY) * PLOT_WIDTH;
          if (segWidthPx < 92) return null;
          const midX = dayToX((seg.startDay + seg.endDay) / 2);
          const visible = currentDay >= seg.startDay + spanDays * 0.35;
          return (
            <g key={`gap-${idx}`} opacity={visible ? 1 : 0.25}>
              <rect
                x={midX - 40}
                y={PLOT_TOP - 17}
                width="80"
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
                免打扰 {spanDays} 天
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
            <span>核心记忆引擎 · 内置 FSRS 遗忘曲线</span>
          </div>
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
            为什么只复习「快忘的词」，反而记得更牢、花时更少？
          </h2>
        </div>

        <FsrsCurveSvg />

        {/* 3 plain-Chinese explanations */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs sm:text-sm">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 space-y-1.5">
            <div className="font-extrabold text-slate-900 dark:text-white">
              1. 告别「1/2/4/7 天一刀切」
            </div>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              传统固定艾宾浩斯表把简单词和硬骨头词绑在同一套节奏上，容易熟词刷屏、难词漏复。FSRS 会为<strong>每一张卡</strong>独立追踪难度与记忆稳定度：难词多照面，熟词放心拉长间隔。
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 space-y-1.5">
            <div className="font-extrabold text-slate-900 dark:text-white">
              2. 复习页 4 个按钮的实际作用
            </div>
            <ul className="space-y-1 text-slate-600 dark:text-slate-300 leading-relaxed">
              <li>
                <strong className="text-rose-600 dark:text-rose-400">忘记 (Again)</strong>：短时或次日重来，及时抢救；
              </li>
              <li>
                <strong className="text-amber-700 dark:text-amber-300">模糊 (Hard)</strong>：回忆吃力，缩短间隔趁热巩固；
              </li>
              <li>
                <strong className="text-blue-700 dark:text-blue-300">记得 (Good)</strong>：顺利想起，按曲线稳步拉长；
              </li>
              <li>
                <strong className="text-emerald-700 dark:text-emerald-300">秒答 (Easy)</strong>：脱口而出，大幅拉长减少打扰。
              </li>
            </ul>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 space-y-1.5">
            <div className="font-extrabold text-slate-900 dark:text-white">
              3. 卡准 90% 临界点精准拉一把
            </div>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              系统会在某张卡的记忆保持率快跌破 90% 时自动推给你复习——既不提前浪费时间，也不拖到彻底忘光再重背，每次成功回忆都会让下一次遗忘变得更慢。
            </p>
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
                <strong>CEFR-J Vocabulary Profile 1.5</strong> (TUFS) &amp; <strong>Octanove C1/C2 1.0</strong> (<code>CC BY-SA 4.0</code>)
              </li>
              <li>
                <strong>ipa-dict (en_UK)</strong> (<code>MIT</code>) &amp; <strong>CMU Pronouncing Dictionary</strong> (<code>BSD-2-Clause</code>) &amp; <strong>ECDICT</strong> (<code>MIT</code>，仅词性/变体元数据)
              </li>
              <li>
                <strong>Tatoeba</strong> (<code>CC BY 2.0 FR</code>) · <strong>VOA Learning English</strong> (<code>Public Domain</code>) · <strong>Simple English Wikipedia</strong> (<code>CC BY-SA 4.0</code>)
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
