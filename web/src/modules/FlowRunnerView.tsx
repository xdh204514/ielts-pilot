import React, { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, getStudyDayKey } from '../db/db';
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
    return <div className="p-10 text-center text-sm text-slate-500">正在生成今日学习清单...</div>;
  }

  const totalMinutes = plan.playlist.reduce((acc, s) => acc + s.estimatedMinutes, 0);
  const doneStepsCount = plan.playlist.filter((s) => todayCompletedSteps.includes(s.stepId)).length;
  const firstUnfinishedIdx = plan.playlist.findIndex((s) => !todayCompletedSteps.includes(s.stepId));
  const nextStepIdx = firstUnfinishedIdx === -1 ? 0 : firstUnfinishedIdx;

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      {/* Top Today Status Banner */}
      <div className="p-5 sm:p-6 rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="px-2.5 py-0.5 rounded-full bg-blue-600/10 text-blue-600 dark:text-blue-400 font-extrabold">
              🧭 今天 · 预计 {totalMinutes} 分钟
            </span>
            <span>🔥 连续学习 {streakDays} 天</span>
            <span>· 已学完 {completedLessonsCount} 课</span>
            {daysUntilExam !== null && daysUntilExam >= 0 && (
              <span className="text-amber-600 dark:text-amber-400 font-bold">· 距考 {daysUntilExam} 天</span>
            )}
          </div>
          <h1 className="text-base sm:text-xl font-extrabold leading-snug">{plan.headline}</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">{plan.summary}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onStartStep(plan.playlist[nextStepIdx], nextStepIdx)}
            className="px-5 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-extrabold shadow-sm transition"
          >
            {doneStepsCount === 0
              ? '▶ 开始今日任务'
              : doneStepsCount < plan.playlist.length
                ? `▶ 继续第 ${nextStepIdx + 1} 项`
                : '🎉 今日已通关 · 再练一轮'}
          </button>
        </div>
      </div>

      {/* Unified Today Checklist */}
      <div className="rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <div className="px-5 py-3.5 bg-slate-50/70 dark:bg-slate-950/60 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-extrabold text-slate-700 dark:text-slate-200">
            📋 今日任务清单（已完成 {doneStepsCount} / {plan.playlist.length}）
          </span>
          <div className="flex items-center gap-3 text-slate-400">
            <button type="button" onClick={onRefreshL0Plan} className="hover:text-blue-600 underline">
              刷新清单 (v{plan.version})
            </button>
            <button
              type="button"
              onClick={() => onGoMe('coach')}
              className="hover:text-blue-600 underline"
            >
              AI 定制重点
            </button>
          </div>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
          {plan.playlist.map((step, idx) => {
            const isDone = todayCompletedSteps.includes(step.stepId);
            return (
              <button
                key={step.stepId}
                type="button"
                onClick={() => onStartStep(step, idx)}
                className="w-full px-5 py-4 text-left flex items-start justify-between gap-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition group"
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
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-extrabold text-blue-600 dark:text-blue-400">
                        {step.badge}
                      </span>
                      {step.lessonId && (
                        <span className="px-1.5 py-0.2 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 font-mono text-[10px] font-bold">
                          归属 {step.lessonId}
                        </span>
                      )}
                    </div>
                    <div className="text-sm font-extrabold group-hover:text-blue-600 dark:group-hover:text-blue-400">
                      {step.title}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {step.description}
                    </p>
                    {step.reason && (
                      <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
                        💡 为什么派发：{step.reason}
                      </div>
                    )}
                  </div>
                </div>

                <span
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold shrink-0 mt-1 ${
                    isDone
                      ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 group-hover:bg-blue-600 group-hover:text-white transition'
                  }`}
                >
                  {isDone ? '已完成' : `${step.estimatedMinutes}m →`}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Subtle Bottom Links to Course & Me */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-slate-500">
        <button type="button" onClick={onGoCourse} className="hover:text-blue-600 font-semibold">
          🗺️ 查看六阶完整课表与专项练习 →
        </button>
        <button type="button" onClick={() => onGoMe('overview')} className="hover:text-blue-600 font-semibold">
          👤 查看学习热力图、错题本与备份 →
        </button>
      </div>
    </div>
  );
};
