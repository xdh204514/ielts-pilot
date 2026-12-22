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

const SOURCE_BADGES: Record<StudyPlanRecord['source'], string> = {
  L0_LOCAL: '智能自适应课表',
  L1_API: 'AI 私教定制课表',
  L1_CLIPBOARD: 'AI 复盘定制课表',
};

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
    const diff = Math.ceil((target.getTime() - Date.now()) / (24 * 3600 * 1000));
    return diff;
  }, [profile?.examDate]);

  if (!plan) {
    return <div className="p-10 text-center text-sm text-slate-500">正在准备今日学习计划...</div>;
  }

  const totalMinutes = plan.playlist.reduce((acc, s) => acc + s.estimatedMinutes, 0);
  const totalLexical = corpusCounts.listening + corpusCounts.readingVocab + corpusCounts.collocations;
  const firstUnfinishedIdx = plan.playlist.findIndex((s) => !todayCompletedSteps.includes(s.stepId));
  const nextStepIdx = firstUnfinishedIdx === -1 ? 0 : firstUnfinishedIdx;

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Top Hero Banner: Exam Countdown + Study Heatmap */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 rounded-3xl bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white p-5 sm:p-6 flex flex-col justify-between shadow-md">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-xs font-semibold">
                ✨ {SOURCE_BADGES[plan.source]} · 已连续学习 {profile?.streakDays || 1} 天
              </span>

              {!editingDate ? (
                <button
                  type="button"
                  onClick={() => setEditingDate(true)}
                  className="px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 transition font-medium"
                >
                  {daysUntilExam !== null
                    ? daysUntilExam >= 0
                      ? `📅 距雅思考试还有 ${daysUntilExam} 天`
                      : '📅 考试日已过 · 点击重设'
                    : '📅 设置目标考试日期'}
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
                  className="px-2.5 py-1 rounded-lg bg-white text-slate-900 text-xs font-mono"
                />
              )}
            </div>

            <h2 className="text-lg sm:text-xl font-extrabold leading-snug pt-1">{plan.headline}</h2>
            <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed">{plan.summary}</p>
          </div>

          <div className="pt-5 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onStartStep(plan.playlist[nextStepIdx], nextStepIdx)}
              className="px-5 py-3 rounded-2xl bg-white text-blue-700 hover:bg-blue-50 text-xs sm:text-sm font-extrabold shadow-sm transition active:scale-98"
            >
              {todayCompletedSteps.length === 0
                ? `▶️ 开启今日 ${totalMinutes} 分钟沉浸训练`
                : todayCompletedSteps.length < plan.playlist.length
                  ? `▶️ 继续第 ${nextStepIdx + 1} 节训练 (${todayCompletedSteps.length}/${plan.playlist.length} 已完成)`
                  : '🎉 今日四节已通关 · 再刷一轮巩固'}
            </button>

            <div className="flex items-center gap-3 text-xs text-blue-100">
              <button type="button" onClick={onRefreshL0Plan} className="hover:text-white underline">
                刷新计划
              </button>
              <span>·</span>
              <button type="button" onClick={() => onJumpTab('sync')} className="hover:text-white underline">
                AI 私教复盘
              </button>
            </div>
          </div>
        </div>

        {/* 28-Day Study Activity Heatmap Card */}
        <div className="lg:col-span-5 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-col justify-between shadow-2xs">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-bold">近 28 天学习活跃热力图</div>
              <div className="text-xs text-slate-500 mt-0.5">
                今日练习热度：<strong className="text-slate-900 dark:text-white">{todayTotalScore}</strong> 点 · 完成{' '}
                <strong className="text-emerald-600 dark:text-emerald-400">
                  {todayCompletedSteps.length}/{plan.playlist.length}
                </strong>{' '}
                节
              </div>
            </div>
            <span className="text-xs font-mono text-slate-400">04:00 切日</span>
          </div>

          <div className="py-3">
            <div className="grid grid-cols-7 gap-1.5">
              {recent28Keys.map((dk) => {
                const score = activityMap.totals.get(dk) || 0;
                const isToday = dk === todayKey;
                let bgCls = 'bg-slate-100 dark:bg-slate-800/80';
                if (score >= 40) bgCls = 'bg-emerald-600 text-white';
                else if (score >= 20) bgCls = 'bg-emerald-500/80 text-white';
                else if (score >= 8) bgCls = 'bg-emerald-400/60';
                else if (score > 0) bgCls = 'bg-emerald-300/40';

                return (
                  <div
                    key={dk}
                    title={`${dk}: 练习热度 ${score}`}
                    className={`h-7 rounded-lg flex items-center justify-center text-[10px] font-mono transition ${bgCls} ${
                      isToday ? 'ring-2 ring-blue-500 font-bold' : ''
                    }`}
                  >
                    {dk.slice(8)}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>坚持每天点亮一格，胜过考前突击熬夜</span>
            <div className="flex items-center gap-1">
              <span>少</span>
              <span className="w-2.5 h-2.5 rounded-xs bg-slate-200 dark:bg-slate-800" />
              <span className="w-2.5 h-2.5 rounded-xs bg-emerald-300/60" />
              <span className="w-2.5 h-2.5 rounded-xs bg-emerald-500" />
              <span className="w-2.5 h-2.5 rounded-xs bg-emerald-700" />
              <span>多</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3-Tier 4,480-Word & 4-Skill System Asset Overview */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => onJumpTab('listening')}
          className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-500 text-left space-y-2 transition group"
        >
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-blue-600 dark:text-blue-400">🎧 听力必拼词库</span>
            <span className="text-slate-400 group-hover:translate-x-0.5 transition">15 章 →</span>
          </div>
          <div className="text-xl font-extrabold font-mono">
            {masteryStats.listenMastered}{' '}
            <span className="text-xs font-normal text-slate-400">/ {corpusCounts.listening} 词</span>
          </div>
          <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-blue-600 rounded-full transition-all"
              style={{
                width: `${Math.min(100, Math.round((masteryStats.listenMastered / Math.max(1, corpusCounts.listening)) * 100))}%`,
              }}
            />
          </div>
          <div className="text-[11px] text-slate-500">要求听音 1.5s 内零失误盲打拼出</div>
        </button>

        <button
          type="button"
          onClick={() => onJumpTab('fsrs', 'catalog')}
          className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-500 text-left space-y-2 transition group"
        >
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-indigo-600 dark:text-indigo-400">📖 阅读核心认知词</span>
            <span className="text-slate-400 group-hover:translate-x-0.5 transition">25 单元 →</span>
          </div>
          <div className="text-xl font-extrabold font-mono">
            {corpusCounts.readingVocab || 2750}{' '}
            <span className="text-xs font-normal text-slate-400">学术大词</span>
          </div>
          <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-indigo-500 rounded-full"
              style={{ width: `${Math.min(100, Math.max(8, Math.round((corpusCounts.fsrsTotal / 200) * 100)))}%` }}
            />
          </div>
          <div className="text-[11px] text-slate-500">眼见秒认中文与同义改写 · 免盲打</div>
        </button>

        <button
          type="button"
          onClick={() => onJumpTab('fsrs', 'collocations')}
          className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-500 text-left space-y-2 transition group"
        >
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-emerald-600 dark:text-emerald-400">✍️ 说写十大母题词伙</span>
            <span className="text-slate-400 group-hover:translate-x-0.5 transition">10 专题 →</span>
          </div>
          <div className="text-xl font-extrabold font-mono">
            {corpusCounts.collocations} <span className="text-xs font-normal text-slate-400">高分搭配</span>
          </div>
          <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div className="h-full bg-emerald-500 rounded-full w-1/4" />
          </div>
          <div className="text-[11px] text-slate-500">总词库规模合计 {totalLexical.toLocaleString()} 条</div>
        </button>

        <button
          type="button"
          onClick={() => onJumpTab('reading')}
          className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-amber-500 text-left space-y-2 transition group"
        >
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-amber-600 dark:text-amber-400">📄 四科真题实战篇目</span>
            <span className="text-slate-400 group-hover:translate-x-0.5 transition">去闯关 →</span>
          </div>
          <div className="text-xl font-extrabold font-mono">
            {masteryStats.readDone}{' '}
            <span className="text-xs font-normal text-slate-400">
              / {corpusCounts.reading + corpusCounts.writing + corpusCounts.speaking} 篇
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-amber-500 rounded-full transition-all"
              style={{
                width: `${Math.min(100, Math.round((masteryStats.readDone / Math.max(1, corpusCounts.reading)) * 100))}%`,
              }}
            />
          </div>
          <div className="text-[11px] text-slate-500">
            阅读 {corpusCounts.reading} 篇 · 写作 {corpusCounts.writing} 套 · 口语 {corpusCounts.speaking} 组
          </div>
        </button>
      </div>

      {/* Today's 4-Section Persistent Flow Checklist */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold">今日四科训练清单</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              按顺序完成以下 4 个微模块（共约 {totalMinutes} 分钟），系统会自动记录每节通关状态
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-semibold">
            今日进度：{todayCompletedSteps.length} / {plan.playlist.length}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {plan.playlist.map((step, idx) => {
            const isDone = todayCompletedSteps.includes(step.stepId);
            return (
              <button
                key={step.stepId}
                type="button"
                onClick={() => onStartStep(step, idx)}
                className={`p-4 rounded-2xl border text-left flex items-start gap-3.5 transition group ${
                  isDone
                    ? 'border-emerald-500/40 bg-emerald-50/40 dark:bg-emerald-950/20'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 hover:border-blue-500'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 mt-0.5 ${
                    isDone
                      ? 'bg-emerald-600 text-white'
                      : 'bg-blue-600/10 text-blue-600 dark:text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition'
                  }`}
                >
                  {isDone ? '✓' : idx + 1}
                </div>

                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-500 dark:text-slate-400">{step.badge}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
                        isDone
                          ? 'bg-emerald-600/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {isDone ? '今日已通关' : `约 ${step.estimatedMinutes} 分钟`}
                    </span>
                  </div>
                  <div className="text-sm font-bold group-hover:text-blue-600 dark:group-hover:text-blue-400 transition">
                    {step.title}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{step.description}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
