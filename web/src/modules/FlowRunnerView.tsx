import React, { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  Clock,
  Flame,
  ListChecks,
  Play,
  RefreshCw,
  Sparkles,
  User,
} from 'lucide-react';
import { db, getStudyDayKey } from '../db/db';
import { humanizePlannerText } from '../engine/localPlannerL0';
import type { PlaylistStep, StudyPlanRecord, UserProfileRecord } from '../types/pack';

interface FlowRunnerViewProps {
  plan: StudyPlanRecord | null;
  profile?: UserProfileRecord;
  streakDays?: number;
  onStartStep: (step: PlaylistStep, stepIndex: number) => void;
  onGoCourse: () => void;
  onGoMe: (section?: 'overview' | 'coach') => void;
  onRefreshL0Plan: () => void;
}

export const FlowRunnerView: React.FC<FlowRunnerViewProps> = ({
  plan,
  profile,
  streakDays = 0,
  onStartStep,
  onGoCourse,
  onGoMe,
  onRefreshL0Plan,
}) => {
  const activityRows = useLiveQuery(() => db.dailyActivity.toArray(), []);
  const lessonRows = useLiveQuery(() => db.lessonProgress.toArray(), []);

  const todayKey = getStudyDayKey();
  const todayCompletedSteps = useMemo(() => {
    const todayRow = (activityRows || []).find((r) => r.dayKey === todayKey);
    return todayRow?.completedSteps || [];
  }, [activityRows, todayKey]);

  const completedLessonsCount = useMemo(
    () => (lessonRows || []).filter((r) => r.status === 'completed' && (r.stars ?? 0) >= 1).length,
    [lessonRows]
  );

  const daysUntilExam = useMemo(() => {
    if (!profile?.examDate) return null;
    const target = new Date(profile.examDate + 'T09:00:00');
    return Math.ceil((target.getTime() - Date.now()) / (24 * 3600 * 1000));
  }, [profile?.examDate]);

  if (!plan) {
    return <div className="p-12 text-center text-sm text-slate-500">正在生成今日学习清单...</div>;
  }

  const totalMinutes = plan.playlist.reduce((acc, s) => acc + s.estimatedMinutes, 0);
  const doneStepsCount = plan.playlist.filter((s) => todayCompletedSteps.includes(s.stepId)).length;
  const firstUnfinishedIdx = plan.playlist.findIndex((s) => !todayCompletedSteps.includes(s.stepId));
  const nextStepIdx = firstUnfinishedIdx === -1 ? 0 : firstUnfinishedIdx;
  const progressPct = Math.round((doneStepsCount / Math.max(1, plan.playlist.length)) * 100);

  return (
    <div className="w-full max-w-5xl xl:max-w-6xl mx-auto space-y-5">
      {/* Primary Focus Header Card */}
      <div className="p-6 sm:p-7 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4 shadow-2xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-600/10 text-blue-600 dark:text-blue-400 font-bold">
                <Clock className="w-3.5 h-3.5" />
                <span>今日预计 {totalMinutes} 分钟</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-amber-500" />
                <span>连续 {streakDays} 天</span>
              </span>
              <span>· 已完成 {completedLessonsCount} 课</span>
              {daysUntilExam !== null && daysUntilExam >= 0 && (
                <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-bold">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>距考 {daysUntilExam} 天</span>
                </span>
              )}
            </div>

            <h1 className="text-lg sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-snug">
              {humanizePlannerText(plan.headline)}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {humanizePlannerText(plan.summary)}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onStartStep(plan.playlist[nextStepIdx], nextStepIdx)}
            className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-xs inline-flex items-center gap-2 shrink-0 transition"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>
              {doneStepsCount === 0
                ? '开始今日学习'
                : doneStepsCount < plan.playlist.length
                  ? `继续第 ${nextStepIdx + 1} 项`
                  : '今日已达成 · 再练一轮'}
            </span>
          </button>
        </div>

        {/* Thin Linear Completion Bar */}
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold">
              今日进度：{doneStepsCount} / {plan.playlist.length} 项已完成
            </span>
            <span className="font-mono font-bold">{progressPct}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-blue-600 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Unified Today Checklist */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-2xs">
        <div className="px-5 py-3.5 bg-slate-50/70 dark:bg-slate-950/50 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
          <span className="font-bold text-slate-800 dark:text-slate-200 inline-flex items-center gap-2">
            <ListChecks className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>今日任务清单</span>
          </span>
          <div className="flex items-center gap-4 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <button
              type="button"
              onClick={onRefreshL0Plan}
              className="hover:text-blue-600 dark:hover:text-blue-400 inline-flex items-center gap-1 transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>刷新排课</span>
            </button>
            <button
              type="button"
              onClick={() => onGoMe('coach')}
              className="hover:text-blue-600 dark:hover:text-blue-400 inline-flex items-center gap-1 transition"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI 诊断与定制</span>
            </button>
          </div>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
          {plan.playlist.map((step, idx) => {
            const isDone = todayCompletedSteps.includes(step.stepId);
            const isCurrentNext = !isDone && idx === firstUnfinishedIdx;
            return (
              <button
                key={step.stepId}
                type="button"
                onClick={() => onStartStep(step, idx)}
                className={`w-full px-5 py-4 sm:py-5 text-left flex items-start justify-between gap-4 transition group ${
                  isCurrentNext
                    ? 'bg-blue-50/45 dark:bg-blue-950/20 hover:bg-blue-50/80 dark:hover:bg-blue-950/30'
                    : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40'
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-mono font-bold shrink-0 mt-0.5 transition ${
                      isDone
                        ? 'bg-emerald-600 text-white'
                        : isCurrentNext
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 group-hover:bg-blue-600 group-hover:text-white'
                    }`}
                  >
                    {isDone ? <Check className="w-4 h-4" /> : idx + 1}
                  </div>
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-md text-xs font-semibold ${
                          isCurrentNext
                            ? 'bg-blue-600/12 text-blue-700 dark:text-blue-300'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {humanizePlannerText(step.badge)}
                      </span>
                      {step.lessonId && (
                        <span className="px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-mono text-xs font-semibold">
                          课程 {step.lessonId}
                        </span>
                      )}
                      {isCurrentNext && (
                        <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
                          当前推荐
                        </span>
                      )}
                    </div>

                    <div
                      className={`text-base font-bold leading-snug group-hover:text-blue-600 dark:group-hover:text-blue-400 transition ${
                        isDone ? 'text-slate-500 dark:text-slate-400' : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {humanizePlannerText(step.title)}
                    </div>

                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {humanizePlannerText(step.description)}
                    </p>

                    {step.reason && (
                      <div className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                        安排依据：{humanizePlannerText(step.reason)}
                      </div>
                    )}
                  </div>
                </div>

                <span
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 mt-1 inline-flex items-center gap-1 transition ${
                    isDone
                      ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                      : isCurrentNext
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 group-hover:bg-blue-600 group-hover:text-white'
                  }`}
                >
                  <span>{isDone ? '已完成' : `${step.estimatedMinutes} 分钟`}</span>
                  {!isDone && (
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Subtle Secondary Footer Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1 text-sm text-slate-500 dark:text-slate-400">
        <button
          type="button"
          onClick={onGoCourse}
          className="hover:text-blue-600 dark:hover:text-blue-400 font-semibold inline-flex items-center gap-1.5 transition"
        >
          <BookOpen className="w-4 h-4" />
          <span>浏览六阶完整课程表与专项训练</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onGoMe('overview')}
          className="hover:text-blue-600 dark:hover:text-blue-400 font-semibold inline-flex items-center gap-1.5 transition"
        >
          <User className="w-4 h-4" />
          <span>查看学习热力图、四千词库与错题本</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
