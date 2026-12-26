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
  Play,
  RefreshCw,
  Stethoscope,
  Target,
  User,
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
  onStartStep: (step: PlaylistStep, stepIndex: number) => void;
  onDismissRemediation?: (step: PlaylistStep) => void;
  onGoFoundation: (tab?: 'vocab' | 'clinic' | 'immersion') => void;
  onGoIelts: () => void;
  onGoMe: (section?: 'overview' | 'deck' | 'mistakes') => void;
  onRefreshL0Plan: () => void;
  onOpenStageZero?: (mode: 'guide' | 'cat_quiz') => void;
}

export const FlowRunnerView: React.FC<FlowRunnerViewProps> = ({
  plan,
  profile,
  streakDays = 0,
  liveDueCount = 0,
  liveDueConceptCount = 0,
  tomorrowDueCount,
  onStartStep,
  onDismissRemediation,
  onGoFoundation,
  onGoIelts,
  onGoMe,
  onRefreshL0Plan,
  onOpenStageZero,
}) => {
  const activityRows = useLiveQuery(() => db.dailyActivity.toArray(), []);
  const masteredAtomsCount =
    useLiveQuery(
      async () =>
        (await db.atomProgress.toArray()).filter(
          (a) => a.status === 'mastered' || a.status === 'exempt_by_cat'
        ).length,
      []
    ) ?? 0;

  const todayKey = getStudyDayKey();
  const todayCompletedSteps = useMemo(() => {
    const todayRow = (activityRows || []).find((r) => r.dayKey === todayKey);
    return todayRow?.completedSteps || [];
  }, [activityRows, todayKey]);

  const daysUntilExam = useMemo(() => {
    if (profile?.pureEnglishMode || !profile?.examDate) return null;
    const target = new Date(profile.examDate + 'T09:00:00');
    return Math.ceil((target.getTime() - Date.now()) / (24 * 3600 * 1000));
  }, [profile?.examDate, profile?.pureEnglishMode]);

  if (!plan) {
    return <div className="p-12 text-center text-sm text-slate-500">正在生成今日整块学习清单...</div>;
  }

  const mainSteps = plan.playlist.filter((s) => !s.isRemediation);
  const remediationStep = plan.playlist.find((s) => s.isRemediation) || null;
  const totalMinutes = mainSteps.reduce((acc, s) => acc + s.estimatedMinutes, 0);
  const doneStepsCount = mainSteps.filter((s) => todayCompletedSteps.includes(s.stepId)).length;
  const firstUnfinishedIdx = mainSteps.findIndex((s) => !todayCompletedSteps.includes(s.stepId));
  const nextStepIdx = firstUnfinishedIdx === -1 ? 0 : firstUnfinishedIdx;
  const progressPct = Math.round((doneStepsCount / Math.max(1, mainSteps.length)) * 100);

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
              <span>· 已完成专项 {masteredAtomsCount} 项</span>
              {liveDueCount > 0 && (
                <span className="text-blue-600 dark:text-blue-400 font-bold">
                  · 到期复习 {liveDueCount} 张{liveDueConceptCount > 0 ? `（含 ${liveDueConceptCount} 巩固卡）` : ''}
                </span>
              )}
              {daysUntilExam !== null && daysUntilExam > 0 && (
                <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-bold">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>距目标考期 {daysUntilExam} 天</span>
                </span>
              )}
            </div>

            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {humanizePlannerText(plan.headline)}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {humanizePlannerText(plan.summary)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!profile?.catProfile && onOpenStageZero && (
              <button
                type="button"
                onClick={() => onOpenStageZero('cat_quiz')}
                className="px-3.5 py-2 rounded-xl border border-indigo-500/30 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>3 分钟 4D 定级免修</span>
              </button>
            )}
            <button
              type="button"
              onClick={onRefreshL0Plan}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-500 text-xs font-bold inline-flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>重排清单</span>
            </button>
          </div>
        </div>

        {/* Progress Bar + Primary CTA */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex-1 min-w-[200px] space-y-1.5">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>今日完成度 {doneStepsCount} / {mainSteps.length}</span>
              <span className="font-mono font-bold">{progressPct}%</span>
            </div>
            <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div className="h-full bg-blue-600 transition-all" style={{ width: `${progressPct}%` }} />
            </div>
          </div>
          {mainSteps[nextStepIdx] && (
            <button
              type="button"
              onClick={() => onStartStep(mainSteps[nextStepIdx], nextStepIdx)}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 shadow-xs"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>开始今日主任务</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Plan Steps */}
      <div className="space-y-3">
        {mainSteps.map((step, idx) => {
          const done = todayCompletedSteps.includes(step.stepId);
          return (
            <div
              key={step.stepId}
              className={`p-4 sm:p-5 rounded-2xl border bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-4 transition ${
                done
                  ? 'border-emerald-500/35 bg-emerald-500/5'
                  : 'border-slate-200/90 dark:border-slate-800 hover:border-blue-500/50'
              }`}
            >
              <div className="flex items-start gap-3.5 min-w-0 flex-1">
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 font-mono text-xs font-extrabold ${
                    done
                      ? 'bg-emerald-600 text-white'
                      : 'bg-blue-600/10 text-blue-700 dark:text-blue-300'
                  }`}
                >
                  {done ? <Check className="w-4 h-4" /> : idx + 1}
                </div>
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold">
                      {step.badge}
                    </span>
                    <span className="text-slate-400 font-mono">约 {step.estimatedMinutes} 分钟</span>
                  </div>
                  <div className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                    {humanizePlannerText(step.title)}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {humanizePlannerText(step.description)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onStartStep(step, idx)}
                className={`px-4 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0 ${
                  done
                    ? 'border border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                    : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90'
                }`}
              >
                <span>{done ? '再练一遍' : '立即开始'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Optional Non-Intrusive Remediation Slot (Max 1 / <= 5m, ADR-07 with 7-day mute) */}
      {remediationStep && (
        <div
          data-remediation-banner="true"
          className="p-4 rounded-2xl border border-amber-500/35 bg-amber-50/50 dark:bg-amber-950/15 flex flex-wrap items-center justify-between gap-3 text-xs"
        >
          <div className="space-y-0.5 flex-1 min-w-[220px]">
            <div className="font-extrabold text-amber-900 dark:text-amber-200">
              🩺 {remediationStep.title}（{remediationStep.estimatedMinutes} 分钟 · 可选补漏位）
            </div>
            <div className="text-slate-600 dark:text-slate-300">{remediationStep.description}</div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onDismissRemediation && (
              <button
                type="button"
                onClick={() => onDismissRemediation(remediationStep)}
                className="px-3 py-2 rounded-xl border border-amber-500/40 text-amber-900 dark:text-amber-200 hover:bg-amber-500/10 font-bold"
              >
                暂不需要（7天冷却）
              </button>
            )}
            <button
              type="button"
              onClick={() => onStartStep(remediationStep, mainSteps.length)}
              className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold"
            >
              {remediationStep.module === 'paraphrase' ? '去同义替换网 →' : '顺手扫雷 →'}
            </button>
          </div>
        </div>
      )}

      {/* First-Day Tomorrow Preview Banner */}
      {isWithinFirstDayTomorrowPreviewWindow(profile) && (
        <div className="p-4 rounded-2xl border border-blue-500/25 bg-blue-600/5 text-xs text-slate-600 dark:text-slate-300">
          ✨ 明日节奏预告：系统已为你锁定每日 {profile?.dailyMinutes || 30} 分钟防碎片计划，预计明日到期复习{' '}
          <strong>{tomorrowDueCount ?? liveDueCount}</strong> 张卡。
        </div>
      )}

      {/* Quick Target Portals */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <button
          type="button"
          onClick={() => onGoFoundation('vocab')}
          className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-500 text-left space-y-1 transition"
        >
          <BookOpen className="w-4 h-4 text-blue-600" />
          <div className="font-extrabold">分级词库</div>
          <div className="text-slate-500">快速筛词与三档词表</div>
        </button>
        <button
          type="button"
          onClick={() => onGoFoundation('clinic')}
          className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-500 text-left space-y-1 transition"
        >
          <Stethoscope className="w-4 h-4 text-emerald-600" />
          <div className="font-extrabold">发音、拼写与语法</div>
          <div className="text-slate-500">拼写纠错、辨音与长难句</div>
        </button>
        <button
          type="button"
          onClick={onGoIelts}
          className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-500 text-left space-y-1 transition"
        >
          <Target className="w-4 h-4 text-indigo-600" />
          <div className="font-extrabold">雅思实战</div>
          <div className="text-slate-500">听说读写四科练习</div>
        </button>
        <button
          type="button"
          onClick={() => onGoMe('deck')}
          className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-500 text-left space-y-1 transition"
        >
          <User className="w-4 h-4 text-amber-600" />
          <div className="font-extrabold">复习本</div>
          <div className="text-slate-500">已收录词卡与遗忘曲线复习</div>
        </button>
      </div>
    </div>
  );
};
