import React, { useId, useMemo, useState } from 'react';

export interface FsrsCurveSvgProps {
  compact?: boolean;
}

type WordDifficultyMode = 'hard' | 'easy' | 'normal';
type CompareBaselineMode = 'fixed' | 'frequent' | 'none';

interface DecaySegment {
  startDay: number;
  endDay: number;
  stability: number;
}

export interface CurveScheduleSpec {
  reviewDays: readonly number[];
  segments: readonly DecaySegment[];
}

const MAX_DAY = 30;
const PLOT_LEFT = 74;
const PLOT_RIGHT = 602;
const PLOT_WIDTH = PLOT_RIGHT - PLOT_LEFT;
const PLOT_TOP = 24;
const PLOT_Y_90 = 64;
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

function buildSchedulePath(schedule: CurveScheduleSpec, closedArea = false): string {
  const parts: string[] = [];
  let lastX = PLOT_LEFT;

  for (let i = 0; i < schedule.segments.length; i++) {
    const seg = schedule.segments[i];
    const steps = Math.max(4, Math.ceil((seg.endDay - seg.startDay) * 3));
    for (let s = 0; s <= steps; s++) {
      const t = seg.startDay + ((seg.endDay - seg.startDay) * s) / steps;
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
 * Pure static 30-day FSRS vs Ebbinghaus/Baseline SVG comparison diagram.
 * Zero 60fps animation loops; instant static SVG mode switching.
 */
export const FsrsCurveSvg: React.FC<FsrsCurveSvgProps> = ({ compact = false }) => {
  const gradId = useId().replace(/:/g, '');
  const [wordMode, setWordMode] = useState<WordDifficultyMode>('hard');
  const [compareMode, setCompareMode] = useState<CompareBaselineMode>('fixed');
  const [inspectDay, setInspectDay] = useState<number>(MAX_DAY);

  const fsrsSchedule = FSRS_SCHEDULES[wordMode];
  const baselineSchedule = BASELINE_SCHEDULES[compareMode][wordMode];
  const wordMeta =
    WORD_DIFFICULTY_OPTIONS.find((o) => o.id === wordMode) || WORD_DIFFICULTY_OPTIONS[0];
  const compareMeta =
    COMPARE_BASELINE_OPTIONS.find((o) => o.id === compareMode) || COMPARE_BASELINE_OPTIONS[0];

  const fullFsrsPath = useMemo(() => buildSchedulePath(fsrsSchedule), [fsrsSchedule]);
  const fullFsrsArea = useMemo(() => buildSchedulePath(fsrsSchedule, true), [fsrsSchedule]);
  const fullBasePath = useMemo(() => buildSchedulePath(baselineSchedule), [baselineSchedule]);

  const fsrsRAtDay = Math.round(evaluateScheduleAtDay(fsrsSchedule, inspectDay));
  const baseRAtDay = Math.round(evaluateScheduleAtDay(baselineSchedule, inspectDay));
  const activeStabilityAtDay = getActiveStabilityAtDay(fsrsSchedule, inspectDay);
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

  const baselineStrokeCls =
    compareMode === 'none'
      ? 'stroke-slate-400 dark:stroke-slate-500'
      : 'stroke-rose-500/85 dark:stroke-rose-400/85';

  return (
    <div
      data-fsrs-curve-svg="true"
      data-fsrs-static-svg="true"
      className={`rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-950/85 ${
        compact ? 'p-3 space-y-2.5' : 'p-4 sm:p-5 space-y-3.5'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-bold text-slate-500 dark:text-slate-400 mr-0.5">切换词卡：</span>
          <div className="inline-flex rounded-xl bg-slate-200/70 dark:bg-slate-900 p-0.5 gap-0.5">
            {WORD_DIFFICULTY_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setWordMode(opt.id)}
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
                onClick={() => setCompareMode(opt.id)}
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
            <div className="text-slate-400 dark:text-slate-500">记忆稳定度 S（第 {inspectDay} 天）</div>
            <div className="font-mono font-extrabold text-blue-600 dark:text-blue-400">
              {activeStabilityAtDay} 天
              <span className="font-sans font-normal text-[10px] text-slate-400 ml-1">
                (越复越长)
              </span>
            </div>
          </div>
          <div className="space-y-0.5 border-l border-slate-100 dark:border-slate-800 pl-2.5">
            <div className="text-slate-400 dark:text-slate-500">第 {inspectDay} 天记住概率 R</div>
            <div className="font-mono font-extrabold flex flex-wrap items-baseline gap-1.5">
              <span className="text-emerald-600 dark:text-emerald-400">FSRS {fsrsRAtDay}%</span>
              <span
                className={`text-[10px] sm:text-[11px] ${
                  baseRAtDay < 70
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-slate-400 dark:text-slate-500'
                }`}
              >
                vs {baseRAtDay}%
              </span>
            </div>
          </div>
        </div>
      )}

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

      <svg
        viewBox="0 0 680 306"
        role="img"
        aria-label={`FSRS 遗忘曲线与${compareMeta.label}30天静态对比图解`}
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

        <rect
          x={PLOT_LEFT}
          y={PLOT_Y_70}
          width={PLOT_WIDTH}
          height={PLOT_BOTTOM - PLOT_Y_70}
          className="fill-rose-500/[0.04] dark:fill-rose-500/[0.07]"
        />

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

        {fullFsrsArea && <path d={fullFsrsArea} fill={`url(#${gradId}-fill)`} />}

        {fullBasePath && (
          <path
            d={fullBasePath}
            fill="none"
            className={baselineStrokeCls}
            strokeWidth="2.2"
            strokeDasharray="6 4"
            strokeLinecap="round"
          />
        )}

        {fsrsSchedule.reviewDays.map((day) => {
          const x = dayToX(day);
          return (
            <g key={`fsrs-node-${day}`}>
              <line
                x1={x}
                y1={PLOT_Y_90}
                x2={x}
                y2={PLOT_TOP}
                className="stroke-emerald-500 dark:stroke-emerald-400"
                strokeWidth="1.8"
                strokeDasharray="2.5 2.5"
              />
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

        {fullFsrsPath && (
          <path
            d={fullFsrsPath}
            fill="none"
            stroke={`url(#${gradId}-stroke)`}
            strokeWidth="3"
            strokeLinecap="round"
          />
        )}

        {fsrsSchedule.segments.map((seg, idx) => {
          const spanDays = seg.endDay - seg.startDay;
          const segWidthPx = (spanDays / MAX_DAY) * PLOT_WIDTH;
          if (segWidthPx < 92) return null;
          const midX = dayToX((seg.startDay + seg.endDay) / 2);
          return (
            <g key={`gap-${idx}`}>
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

        <text
          x={PLOT_LEFT}
          y="231"
          className="fill-slate-500 dark:fill-slate-400 text-[10.5px] font-bold"
        >
          同一 30 天内实际复习次数对比（每 1 个圆点 = 复习 1 次）
        </text>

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
          baselineSchedule.reviewDays.map((d) => (
            <circle
              key={`base-dot-${d}`}
              cx={dayToX(d)}
              cy="251"
              r="4.2"
              className="fill-rose-500 dark:fill-rose-400"
            />
          ))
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
          共 {baselineSchedule.reviewDays.length} 次
        </text>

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
        {fsrsSchedule.reviewDays.map((d) => (
          <circle
            key={`fsrs-dot-${d}`}
            cx={dayToX(d)}
            cy="282"
            r="4.8"
            className="fill-emerald-500 dark:fill-emerald-400 stroke-white dark:stroke-slate-950"
            strokeWidth="1.5"
          />
        ))}
        <text
          x={PLOT_RIGHT + 8}
          y="285"
          className="fill-emerald-700 dark:fill-emerald-300 text-[11px] font-mono font-extrabold"
        >
          共 {fsrsSchedule.reviewDays.length} 次
        </text>
      </svg>

      <div className="pt-1 border-t border-slate-200/80 dark:border-slate-800/80 space-y-2">
        {!compact && (
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <span className="font-mono font-bold text-slate-700 dark:text-slate-200 shrink-0">
              定点查看：第 {inspectDay} 天
            </span>
            <input
              type="range"
              aria-label="拖动查看第 0 到第 30 天记忆对比"
              min={0}
              max={MAX_DAY}
              step={1}
              value={inspectDay}
              onChange={(e) => setInspectDay(Number(e.target.value))}
              className="flex-1 min-w-[140px] accent-blue-600 cursor-pointer"
            />
            <span className="text-[11px] font-mono text-emerald-700 dark:text-emerald-300 font-bold">
              FSRS {fsrsRAtDay}% vs {compareMeta.trackLabel} {baseRAtDay}%
            </span>
          </div>
        )}
        <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          <strong className="text-slate-900 dark:text-white">核心结论：</strong>
          {takeaway.summary}
        </p>
      </div>
    </div>
  );
};
