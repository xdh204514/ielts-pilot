import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, getRecentDayKeys, getStudyDayKey } from '../db/db';
import type { PlaylistStep, StudyPlanRecord, UserProfileRecord } from '../types/pack';

interface FlowRunnerViewProps {
  plan: StudyPlanRecord | null;
  profile?: UserProfileRecord;
  corpusCounts: {
    listening: number;
    readingVocab: number;
    collocations: number;
    reading: number;
    writing: number;
    speaking: number;
    fsrsTotal: number;
  };
  onStartStep: (step: PlaylistStep, stepIndex: number) => void;
  onJumpTab: (tab: 'fsrs' | 'listening' | 'reading' | 'writing' | 'speaking' | 'sync', subView?: string) => void;
  onRefreshL0Plan: () => void;
  onUpdateExamDate: (dateStr: string) => void;
}

export const FlowRunnerView: React.FC<FlowRunnerViewProps> = ({
  plan,
  profile,
  corpusCounts,
  onStartStep,
  onJumpTab,
  onRefreshL0Plan,
  onUpdateExamDate,
}) => {
  const [editingDate, setEditingDate] = useState(false);

  const recent28Keys = useMemo(() => getRecentDayKeys(28), []);
  const activityRows = useLiveQuery(() => db.dailyActivity.toArray(), []);
  const progressRows = useLiveQuery(() => db.itemProgress.toArray(), []);

  const activityMap = useMemo(() => {
    const m = new Map<string, number>();
    const stepMap = new Map<string, string[]>();
    for (const row of activityRows || []) {
      const total =
        (row.reviewsCount || 0) +
        (row.listeningCount || 0) +
        (row.readingCount || 0) * 3 +
        (row.outputCount || 0) * 10;
      m.set(row.dayKey, total);
      stepMap.set(row.dayKey, row.completedSteps || []);
    }
    return { totals: m, steps: stepMap };
  }, [activityRows]);

  const masteryStats = useMemo(() => {
    let listenMastered = 0;
    let readDone = 0;
    for (const p of progressRows || []) {
      if (p.module === 'listening' && p.status === 'mastered') listenMastered++;
      if (p.module === 'reading') readDone++;
    }
    return { listenMastered, readDone };
  }, [progressRows]);

  const todayKey = getStudyDayKey();
  const todayCompletedSteps = activityMap.steps.get(todayKey) || [];
  const todayTotalScore = activityMap.totals.get(todayKey) || 0;

  const daysUntilExam = useMemo(() => {
    if (!profile?.examDate) return null;
    const target = new Date(profile.examDate + 'T09:00:00');
    return Math.ceil((target.getTime() - Date.now()) / (24 * 3600 * 1000));
  }, [profile?.examDate]);

  if (!plan) {
    return <div className="p-10 text-center text-sm text-slate-500">正在准备今日学习计划...</div>;
  }

  const totalMinutes = plan.playlist.reduce((acc, s) => acc + s.estimatedMinutes, 0);
  const firstUnfinishedIdx = plan.playlist.findIndex((s) => !todayCompletedSteps.includes(s.stepId));
  const nextStepIdx = firstUnfinishedIdx === -1 ? 0 : firstUnfinishedIdx;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Left Main Column (7 cols): Single Unified Today's 4-Step Training Panel */}
      <div className="lg:col-span-7 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        {/* Clean Header */}
        <div className="p-5 border-b border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1 max-w-lg">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span>今日四科专项课表 · 约 {totalMinutes} 分钟</span>
              <span>·</span>
              <button type="button" onClick={onRefreshL0Plan} className="hover:text-blue-600 underline">
                重算计划
              </button>
              <span>·</span>
              <button type="button" onClick={() => onJumpTab('sync')} className="hover:text-blue-600 underline">
                AI 复盘
              </button>
            </div>
            <h2 className="text-base sm:text-lg font-extrabold leading-snug">{plan.headline}</h2>
          </div>

          <button
            type="button"
            onClick={() => onStartStep(plan.playlist[nextStepIdx], nextStepIdx)}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold shadow-2xs shrink-0 transition"
          >
            {todayCompletedSteps.length === 0
              ? '▶ 开始今日连闯'
              : todayCompletedSteps.length < plan.playlist.length
                ? `▶ 继续第 ${nextStepIdx + 1} 节`
                : '↻ 再刷一轮'}
          </button>
        </div>

        {/* Clean Vertical 4-Row Divider List (Zero 2x2 Box Clutter!) */}
        <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
          {plan.playlist.map((step, idx) => {
            const isDone = todayCompletedSteps.includes(step.stepId);
            return (
              <button
                key={step.stepId}
                type="button"
                onClick={() => onStartStep(step, idx)}
                className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition group"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-mono font-extrabold shrink-0 mt-0.5 ${
                      isDone
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 group-hover:bg-blue-600 group-hover:text-white transition'
                    }`}
                  >
                    {isDone ? '✓' : idx + 1}
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-[11px] font-semibold text-slate-400">{step.badge}</div>
                    <div className="text-sm font-bold truncate group-hover:text-blue-600 dark:group-hover:text-blue-400">
                      {step.title}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                      {step.description}
                    </p>
                  </div>
                </div>

                <span
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold shrink-0 ${
                    isDone
                      ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                  }`}
                >
                  {isDone ? '已完成' : `${step.estimatedMinutes}m →`}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Insights Column (5 cols): Compact Heatmap + Unified Corpus Mastery List */}
      <div className="lg:col-span-5 space-y-4">
        {/* Compact 28-Day Heatmap */}
        <div className="p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-extrabold">近 28 天打卡热力图（今日 {todayTotalScore} 点）</span>
            {!editingDate ? (
              <button
                type="button"
                onClick={() => setEditingDate(true)}
                className="text-blue-600 dark:text-blue-400 font-semibold hover:underline"
              >
                {daysUntilExam !== null && daysUntilExam >= 0
                  ? `距考 ${daysUntilExam} 天`
                  : '设考试日'}
              </button>
            ) : (
              <input
                type="date"
                defaultValue={profile?.examDate || ''}
                onChange={(e) => {
                  if (e.target.value) onUpdateExamDate(e.target.value);
                  setEditingDate(false);
                }}
                onBlur={() => setEditingDate(false)}
                className="px-2 py-0.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-mono"
              />
            )}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {recent28Keys.map((dk) => {
              const score = activityMap.totals.get(dk) || 0;
              const isToday = dk === todayKey;
              let bgCls = 'bg-slate-100 dark:bg-slate-800/80 text-slate-400';
              if (score >= 40) bgCls = 'bg-emerald-600 text-white';
              else if (score >= 20) bgCls = 'bg-emerald-500/80 text-white';
              else if (score >= 8) bgCls = 'bg-emerald-400/60';
              else if (score > 0) bgCls = 'bg-emerald-300/40';

              return (
                <div
                  key={dk}
                  title={`${dk}: 练习热度 ${score}`}
                  className={`h-6 rounded-md flex items-center justify-center text-[10px] font-mono ${bgCls} ${
                    isToday ? 'ring-2 ring-blue-500 font-bold' : ''
                  }`}
                >
                  {dk.slice(8)}
                </div>
              );
            })}
          </div>
        </div>

        {/* Compact Unified 4-Row Corpus Directory (Replaces 4 giant tiled cards!) */}
        <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
          <div className="px-4 py-2.5 bg-slate-50/70 dark:bg-slate-950/60 text-[11px] font-bold text-slate-400">
            专项词库与真题库直达
          </div>

          <button
            type="button"
            onClick={() => onJumpTab('listening')}
            className="w-full px-4 py-3 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/40 transition"
          >
            <span className="font-bold">🎧 听力必拼语料（15 章）</span>
            <span className="font-mono text-slate-500">
              {masteryStats.listenMastered} / {corpusCounts.listening} 词 →
            </span>
          </button>

          <button
            type="button"
            onClick={() => onJumpTab('fsrs', 'catalog')}
            className="w-full px-4 py-3 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/40 transition"
          >
            <span className="font-bold">📖 阅读核心认知词（25 单元）</span>
            <span className="font-mono text-slate-500">{corpusCounts.readingVocab || 2750} 词 →</span>
          </button>

          <button
            type="button"
            onClick={() => onJumpTab('fsrs', 'collocations')}
            className="w-full px-4 py-3 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/40 transition"
          >
            <span className="font-bold">✍️ 说写十大母题高分词伙</span>
            <span className="font-mono text-slate-500">{corpusCounts.collocations} 组 →</span>
          </button>

          <button
            type="button"
            onClick={() => onJumpTab('reading')}
            className="w-full px-4 py-3 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/40 transition"
          >
            <span className="font-bold">📄 四科机考实战篇目</span>
            <span className="font-mono text-slate-500">
              已练 {masteryStats.readDone} / {corpusCounts.reading + corpusCounts.writing + corpusCounts.speaking} →
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
