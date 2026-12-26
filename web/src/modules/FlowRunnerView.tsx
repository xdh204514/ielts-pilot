import React, { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  Clock,
  Compass,
  Flame,
  Layers,
  ListChecks,
  Play,
  RefreshCw,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { db, getStudyDayKey } from '../db/db';
import { isWithinFirstDayTomorrowPreviewWindow } from '../engine/firstDayFlow';
import { humanizePlannerText } from '../engine/localPlannerL0';
import type { PlaylistStep, StudyPlanRecord, UserProfileRecord } from '../types/pack';

interface FlowRunnerViewProps {
  plan: StudyPlanRecord | null;
  profile?: UserProfileRecord;
  streakDays?: number;
  liveDueCount?: number;
  liveDueConceptCount?: number;
  tomorrowDueCount?: number;
  tomorrowNextLessonId?: string;
  onStartStep: (step: PlaylistStep, stepIndex: number) => void;
  onGoCourse: () => void;
  onGoBanks?: () => void;
  onGoExplore?: () => void;
  onGoMe: (section?: 'overview' | 'mistakes' | 'deck') => void;
  onRefreshL0Plan: () => void;
  onOpenStageZero?: (mode: 'guide' | 'cat_quiz') => void;
  onDismissOnboarding?: () => void;
}

export const FlowRunnerView: React.FC<FlowRunnerViewProps> = ({
  plan,
  profile,
  streakDays = 0,
  liveDueCount = 0,
  liveDueConceptCount = 0,
  tomorrowDueCount,
  tomorrowNextLessonId,
  onStartStep,
  onGoCourse,
  onGoBanks,
  onGoExplore,
  onGoMe,
  onRefreshL0Plan,
  onOpenStageZero,
  onDismissOnboarding,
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

  const showNewcomerBanner = Boolean(
    profile &&
      !profile.roadmap &&
      !profile.onboardingDone &&
      profile.onboardingStage === 'done' &&
      onOpenStageZero
  );

  return (
    <div className="w-full max-w-5xl xl:max-w-6xl mx-auto space-y-5">
      {showNewcomerBanner && (
        <div className="p-4 sm:p-5 rounded-2xl border border-blue-500/30 bg-gradient-to-r from-blue-600/8 via-indigo-500/6 to-transparent dark:from-blue-500/12 dark:via-indigo-500/8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3 max-w-2xl">
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 mt-0.5">
              <Compass className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <div className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                第一次接触雅思？无需焦虑，先选最舒服的起步方式
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                零基础可直接点下方「开始今日学习」从第 1 阶语音与简单句起步；也可花 1 分钟了解雅思算分规则，或用 3 分钟摸底测出你的跳级起点。
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenStageZero?.('guide')}
              className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-blue-500 text-xs font-bold text-slate-800 dark:text-slate-100 shadow-2xs transition"
            >
              📖 1分钟了解雅思与路线
            </button>
            <button
              type="button"
              onClick={() => onOpenStageZero?.('cat_quiz')}
              className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-2xs transition"
            >
              🧭 3分钟测起点定级
            </button>
            {onDismissOnboarding && (
              <button
                type="button"
                onClick={onDismissOnboarding}
                aria-label="关闭起点引导，直接从零基础第一课开始"
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                title="我直接从零基础第1课开始"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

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
              {liveDueCount > 0 && (
                <span className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 font-bold">
                  · 复习 {liveDueCount} 张卡
                  {liveDueConceptCount > 0 ? `（含 ${liveDueConceptCount} 个要点）` : ''}
                </span>
              )}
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
              onClick={() => onGoMe('overview')}
              className="hover:text-blue-600 dark:hover:text-blue-400 inline-flex items-center gap-1 transition"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI 复盘定制</span>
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

      {/* F-C Tomorrow Preview Card (visible ONLY within 1 day after first-day completion) */}
      {isWithinFirstDayTomorrowPreviewWindow(profile) && tomorrowNextLessonId && (
        <div className="p-4 sm:p-5 rounded-2xl border border-blue-500/25 bg-blue-600/5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
          <div className="space-y-0.5">
            <div className="font-extrabold text-blue-800 dark:text-blue-200 inline-flex items-center gap-1.5">
              <Calendar className="w-4 h-4" />
              <span>
                明天预告：复习 {Math.max(1, tomorrowDueCount ?? liveDueCount)} 张卡 + 下一课{' '}
                {tomorrowNextLessonId}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              每天坚持 {profile?.dailyGoalMinutes || 30} 分钟
              {profile?.reminderTime ? `（已设每日 ${profile.reminderTime} 学习提醒）` : ''}，今天也可以继续完成上方清单。
            </p>
          </div>
          <button
            type="button"
            onClick={onGoCourse}
            className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-blue-500/30 text-blue-700 dark:text-blue-300 text-xs font-bold hover:bg-blue-600 hover:text-white transition"
          >
            查看课程地图 →
          </button>
        </div>
      )}

      {/* Subtle Secondary Footer Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={onGoCourse}
            className="hover:text-blue-600 dark:hover:text-blue-400 font-semibold inline-flex items-center gap-1.5 transition"
          >
            <BookOpen className="w-4 h-4" />
            <span>课程地图</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          {onGoBanks && (
            <button
              type="button"
              onClick={onGoBanks}
              className="hover:text-blue-600 dark:hover:text-blue-400 font-semibold inline-flex items-center gap-1.5 transition"
            >
              <Layers className="w-4 h-4" />
              <span>专项练习</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
          {onGoExplore && (
            <button
              type="button"
              onClick={onGoExplore}
              className="hover:text-blue-600 dark:hover:text-blue-400 font-semibold inline-flex items-center gap-1.5 transition"
            >
              <Compass className="w-4 h-4" />
              <span>课外拓展（走遍美国 / 资料夹）</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={() => onGoMe('overview')}
          className="hover:text-blue-600 dark:hover:text-blue-400 font-semibold inline-flex items-center gap-1.5 transition"
        >
          <User className="w-4 h-4" />
          <span>学习档案与词库</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
