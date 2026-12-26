import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, Check, Clock, Compass, Sparkles, Star } from 'lucide-react';
import { applyRoadmapAndExemptions, db, loadStagePackV6, recordFirstDayTrialLesson } from '../../db/db';
import { buildZeroBaseDirectRoadmap } from '../../engine/catPlacementEngine';
import {
  getEndOfTomorrowTimestamp,
  pickFirstDayLessonId,
  pickTomorrowNextLessonId,
  POST_ONBOARDING_SESSION_KEY,
  resolveEffectiveOnboardingStage,
} from '../../engine/firstDayFlow';
import { buildDailyReminderIcs, shareOrDownloadIcs } from '../../engine/icsReminder';
import { playKeyClick, playMilestoneChord, playSuccessDing } from '../../engine/soundEffects';
import type { CurriculumManifestV6, InteractiveLesson, PersonalizedStudyRoadmap, StageId } from '../../types/curriculum';
import type { UserProfileRecord } from '../../types/pack';
import { FirstDayPlacementCard } from './FirstDayPlacementCard';
import { LiteFirstLessonPlayer } from './LiteFirstLessonPlayer';

interface FirstDayExperienceProps {
  profile: UserProfileRecord;
  curriculum: CurriculumManifestV6;
  externalKeyboardDetected?: boolean;
  onFinishedOnboarding: () => Promise<void>;
  onNotify: (msg: string) => void;
}

const GOAL_MINUTES_OPTIONS: Array<{ value: 15 | 30 | 60; label: string; desc: string }> = [
  { value: 15, label: '15 分钟', desc: '碎片打卡，稳步起步' },
  { value: 30, label: '30 分钟', desc: '推荐节奏，每天一节微课' },
  { value: 60, label: '60 分钟', desc: '冲刺备考，更快提分' },
];

export const FirstDayExperience: React.FC<FirstDayExperienceProps> = ({
  profile,
  curriculum,
  externalKeyboardDetected = false,
  onFinishedOnboarding,
  onNotify,
}) => {
  const stage = resolveEffectiveOnboardingStage(profile);

  const [examDate, setExamDate] = useState(profile.examDate || '');
  const [dailyMinutes, setDailyMinutes] = useState<15 | 30 | 60>(
    profile.dailyGoalMinutes || 30
  );
  const [reminderTime, setReminderTime] = useState(profile.reminderTime || '20:00');
  const [loadedLesson, setLoadedLesson] = useState<InteractiveLesson | null>(null);
  const [tomorrowDueCount, setTomorrowDueCount] = useState<number>(4);

  const firstLessonId = useMemo(
    () => profile.firstDayLessonId || pickFirstDayLessonId(curriculum, profile.roadmap),
    [curriculum, profile.firstDayLessonId, profile.roadmap]
  );
  const [tomorrowNextLessonId, setTomorrowNextLessonId] = useState<string>(firstLessonId);

  const firstLessonMeta = useMemo(
    () => curriculum.lessonIndex.find((l) => l.lessonId === firstLessonId) || curriculum.lessonIndex[0],
    [curriculum.lessonIndex, firstLessonId]
  );

  const refreshCompletionStats = async (fallbackLessonId: string) => {
    const endOfTomorrow = getEndOfTomorrowTimestamp();
    const [dueByTomorrow, lpRows] = await Promise.all([
      db.fsrsCards.where('due').belowOrEqual(endOfTomorrow).count(),
      db.lessonProgress.toArray(),
    ]);
    setTomorrowDueCount(Math.max(1, dueByTomorrow));
    setTomorrowNextLessonId(
      pickTomorrowNextLessonId(curriculum, fallbackLessonId, lpRows, profile.roadmap)
    );
  };

  useEffect(() => {
    setTomorrowNextLessonId(firstLessonId);
  }, [firstLessonId]);

  useEffect(() => {
    if (stage !== 'first_lesson' || profile.firstDayTrialDone) return;
    let mounted = true;
    const sid = (firstLessonMeta?.stageId || 'stage_1') as StageId;
    void loadStagePackV6(sid).then((pack) => {
      if (!mounted) return;
      const found = pack.lessons.find((l) => l.lessonId === firstLessonId) || pack.lessons[0];
      setLoadedLesson(found || null);
    });
    return () => {
      mounted = false;
    };
  }, [firstLessonId, firstLessonMeta?.stageId, profile.firstDayTrialDone, stage]);

  useEffect(() => {
    if (stage !== 'first_lesson' || !profile.firstDayTrialDone) return;
    void refreshCompletionStats(firstLessonId);
  }, [firstLessonId, profile.firstDayTrialDone, stage]);

  const markCurrentSessionCounted = () => {
    try {
      sessionStorage.setItem(POST_ONBOARDING_SESSION_KEY, '1');
    } catch {
      // Ignore storage errors in restricted contexts
    }
  };

  const handleSkipAllOnboarding = async () => {
    markCurrentSessionCounted();
    await db.profile.update('singleton', {
      onboardingStage: 'done',
      onboardingDone: true,
      postOnboardingOpens: 0,
      firstDayLessonId: firstLessonId,
    });
    await onFinishedOnboarding();
  };

  const handleConfirmWelcome = async () => {
    playKeyClick();
    await db.profile.update('singleton', {
      examDate: examDate || undefined,
      dailyGoalMinutes: dailyMinutes,
      reminderTime,
      onboardingStage: 'placement',
    });
  };

  const handleApplyPlacementRoadmap = async (roadmap: PersonalizedStudyRoadmap) => {
    await applyRoadmapAndExemptions(roadmap, { preserveOnboardingStage: true });
    const pickedId = pickFirstDayLessonId(curriculum, roadmap);
    await db.profile.update('singleton', {
      firstDayLessonId: pickedId,
      onboardingStage: 'placement',
    });
  };

  const handleSkipPlacement = async () => {
    playSuccessDing();
    const roadmap = buildZeroBaseDirectRoadmap({
      targetBand: '6.5',
      dailyMinutes: dailyMinutes === 15 ? 30 : dailyMinutes,
      stages: curriculum.stages,
      ledger: curriculum.studyHoursLedger,
    });
    await handleApplyPlacementRoadmap(roadmap);
  };

  const handleStartLiteFirstLesson = async () => {
    playKeyClick();
    await db.profile.update('singleton', {
      onboardingStage: 'first_lesson',
      firstDayLessonId: firstLessonId,
    });
  };

  const handleFinishLiteLesson = async () => {
    if (!loadedLesson) return;
    await recordFirstDayTrialLesson(loadedLesson);
    await refreshCompletionStats(loadedLesson.lessonId);
  };

  const handleAddCalendarReminder = async () => {
    const siteUrl =
      typeof window !== 'undefined' && window.location.origin.startsWith('http')
        ? `${window.location.origin}${window.location.pathname}`
        : 'https://ielts.204514.xyz/';
    const ics = buildDailyReminderIcs({
      reminderTime,
      dailyMinutes,
      siteUrl,
      nextLessonId: tomorrowNextLessonId,
    });
    const mode = await shareOrDownloadIcs(ics);
    onNotify(
      mode === 'shared'
        ? `已打开系统日历分享，每天 ${reminderTime} 提醒你学习！`
        : `已下载日历提醒文件（每天 ${reminderTime}），打开即可导入系统日历！`
    );
  };

  const handleEnterToday = async () => {
    playMilestoneChord();
    markCurrentSessionCounted();
    await db.profile.update('singleton', {
      onboardingStage: 'done',
      onboardingDone: true,
      postOnboardingOpens: 0,
      firstDayCompletedAt: Date.now(),
      reminderTime,
      dailyGoalMinutes: dailyMinutes,
    });
    await onFinishedOnboarding();
  };

  const showResultCard = stage === 'placement' && Boolean(profile.firstDayLessonId);
  const showCompleteCard = stage === 'first_lesson' && Boolean(profile.firstDayTrialDone);

  const resultHeadline =
    profile.roadmap?.mode === 'cat_assessed'
      ? `已为你匹配最合适的起点：从第 ${firstLessonMeta?.stageId.replace('stage_', '') || '1'} 阶出发，按你的当前水平精准起步。`
      : '已为你准备好零基础友好路线：先打通听得清、读得懂、写得出的核心基本功。';

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <header className="px-4 sm:px-6 py-3.5 border-b border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xs flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 font-extrabold text-sm sm:text-base">
          <Compass className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <span>IELTS Pilot · 雅思领航舱</span>
        </div>
        <button
          type="button"
          onClick={() => void handleSkipAllOnboarding()}
          className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition"
        >
          跳过引导
        </button>
      </header>

      <main className="flex-1 overflow-y-auto px-4 py-6 sm:py-10">
        <div className="max-w-2xl mx-auto">
          {/* 1. WELCOME (30s) */}
          {stage === 'welcome' && (
            <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6 shadow-xs animate-fade-up">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-600/10 text-blue-700 dark:text-blue-300 text-xs font-bold">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>首日 10 分钟上手</span>
                </div>
                <h1 className="text-xl sm:text-2xl font-extrabold leading-snug">
                  欢迎开始你的雅思学习计划
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  先告诉我们 2 个小问题，马上为你开启第一堂约 8 分钟的轻体验课。
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-blue-600" />
                    <span>1. 计划什么时候考试？（可跳过）</span>
                  </span>
                  {examDate && (
                    <button
                      type="button"
                      onClick={() => setExamDate('')}
                      className="text-xs text-slate-400 hover:text-slate-600"
                    >
                      暂不确定
                    </button>
                  )}
                </label>
                <input
                  type="date"
                  value={examDate}
                  onChange={(e) => setExamDate(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm"
                />
              </div>

              <div className="space-y-2.5">
                <div className="text-sm font-bold inline-flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-blue-600" />
                  <span>2. 每天大概能学多久？</span>
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  {GOAL_MINUTES_OPTIONS.map((opt) => {
                    const active = dailyMinutes === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setDailyMinutes(opt.value)}
                        className={`p-3.5 rounded-2xl border text-left transition space-y-1 ${
                          active
                            ? 'border-2 border-blue-600 bg-blue-50/70 dark:bg-blue-950/40'
                            : 'border-slate-200 dark:border-slate-800 hover:border-blue-400'
                        }`}
                      >
                        <div className="text-base font-extrabold text-slate-900 dark:text-white">
                          {opt.label}
                        </div>
                        <div className="text-[11px] text-slate-500 leading-snug">{opt.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                <span>希望每天几点提醒学习（稍后可一键加入日历）：</span>
                <input
                  type="time"
                  value={reminderTime}
                  onChange={(e) => setReminderTime(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm text-slate-900 dark:text-white"
                />
              </div>

              <button
                type="button"
                onClick={() => void handleConfirmWelcome()}
                className="w-full py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm sm:text-base transition"
              >
                下一步：确认学习起点 →
              </button>
            </div>
          )}

          {/* 2. PLACEMENT */}
          {stage === 'placement' && !showResultCard && (
            <FirstDayPlacementCard
              curriculum={curriculum}
              dailyMinutes={dailyMinutes}
              onSkipPlacement={handleSkipPlacement}
              onCompletePlacement={async (roadmap) => {
                playMilestoneChord();
                await handleApplyPlacementRoadmap(roadmap);
              }}
            />
          )}

          {/* 3. RESULT PAGE */}
          {showResultCard && (
            <div className="rounded-3xl border border-emerald-500/35 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6 shadow-xs animate-fade-up">
              <div className="space-y-2">
                <span className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                  起点已就绪
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold leading-snug">
                  {resultHeadline}
                </h2>
              </div>

              <div className="p-5 rounded-2xl bg-blue-600/8 border border-blue-500/25 space-y-2">
                <div className="text-base sm:text-lg font-extrabold text-blue-800 dark:text-blue-200">
                  你的第一课：{firstLessonId}（约 8 分钟）
                </div>
                {firstLessonMeta && (
                  <div className="text-sm text-slate-700 dark:text-slate-300 font-semibold">
                    {firstLessonMeta.title}
                  </div>
                )}
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  只需看 1 张核心要点卡 + 完成 3 道循序渐进的小练习，马上收获第一颗星！
                </p>
              </div>

              <button
                type="button"
                onClick={() => void handleStartLiteFirstLesson()}
                className="w-full py-4 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-base shadow-sm transition"
              >
                开始第一课 →
              </button>
            </div>
          )}

          {/* 4. LITE FIRST LESSON */}
          {stage === 'first_lesson' && !showCompleteCard && (
            loadedLesson ? (
              <LiteFirstLessonPlayer
                lesson={loadedLesson}
                accent={profile.accent || 'en-GB'}
                externalKeyboardDetected={externalKeyboardDetected}
                onFinished={handleFinishLiteLesson}
              />
            ) : (
              <div className="p-12 text-center text-sm text-slate-500">正在准备你的第一课...</div>
            )
          )}

          {/* 5. COMPLETION PAGE */}
          {showCompleteCard && (
            <div className="rounded-3xl border border-amber-500/40 bg-white dark:bg-slate-900 p-6 sm:p-8 text-center space-y-6 shadow-xs animate-fade-up">
              <div className="w-16 h-16 rounded-3xl bg-amber-500/15 text-amber-500 flex items-center justify-center mx-auto">
                <Star className="w-9 h-9 fill-amber-400 text-amber-500" />
              </div>

              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 text-xs font-extrabold">
                  <Check className="w-3.5 h-3.5" />
                  <span>{firstLessonId} 已体验 · 点亮体验 1★</span>
                </div>
                <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  太棒了，你的第一颗星亮起来了！
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
                  每节课最多可点亮 3 颗星：完成体验或正课得 1★，做完课内练习得 2★，完成专项实操得 3★。
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-bold text-slate-800 dark:text-slate-200">
                明天：复习 {tomorrowDueCount} 张卡 + 下一课 {tomorrowNextLessonId}
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => void handleAddCalendarReminder()}
                  className="flex-1 py-3.5 px-4 rounded-2xl border-2 border-blue-600 text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/40 font-bold text-sm inline-flex items-center justify-center gap-2 transition"
                >
                  <Calendar className="w-4 h-4" />
                  <span>加到日历提醒（每天 {reminderTime}）</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleEnterToday()}
                  className="flex-1 py-3.5 px-4 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm transition"
                >
                  进入今天 →
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
