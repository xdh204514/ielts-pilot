import React, { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { lazyWithRetry } from './app/lazyWithRetry';
import {
  ArrowLeft,
  BookOpen,
  Check,
  Compass,
  Flame,
  Headphones,
  ListChecks,
  Settings,
  Star,
  User,
} from 'lucide-react';
import {
  buildDeckHash,
  buildPracticeHash,
  navigateHash,
  useHashRoute,
  type CourseSubTabId,
  type DeckViewId,
  type ExploreTabId,
  type MeSectionId,
  type PracticeModuleId,
  type SettingsTabId,
} from './app/Router';
import { GlobalWordLookupLayer } from './components/GlobalWordLookupLayer';
import { IpadInstallBanner } from './components/IpadInstallBanner';
import { Tooltip } from './components/Tooltip';
import {
  applyRoadmapAndExemptions,
  bootstrapStarterPackIfNeeded,
  db,
  getStudyDayKey,
  loadCurriculumManifestV6,
  markFlowStepDone,
} from './db/db';
import { buildOrUpdateDailyPlan } from './engine/localPlannerL0';
import { stopAllAudio } from './engine/audioEngine';
import { playMilestoneChord, setSoundEnabled } from './engine/soundEffects';
import { computeStreakDays } from './engine/streak';
import { THEME_OPTIONS, useThemeMode, type ThemeMode } from './engine/theme';
import {
  APP_BUILD_SUMMARY,
  APP_GIT_HASH,
  APP_VERSION_TAG,
  checkAndTriggerAppUpdate,
} from './engine/version';
import {
  evaluateFirstDaySuppression,
  getEndOfTomorrowTimestamp,
  pickTomorrowNextLessonId,
  POST_ONBOARDING_SESSION_KEY,
} from './engine/firstDayFlow';
import type {
  CurriculumManifestV6,
  InteractiveLesson,
  PersonalizedStudyRoadmap,
  StageId,
} from './types/curriculum';
import type { PlaylistStep, StudyPlanRecord, UserProfileRecord } from './types/pack';

// I2: Route-level lazyWithRetry code splitting across Today, Course, Me, and all 7 practice arenas!
const FlowRunnerView = lazyWithRetry(() =>
  import('./modules/FlowRunnerView').then((m) => ({ default: m.FlowRunnerView }))
);
const CourseHubView = lazyWithRetry(() =>
  import('./features/course/CourseHubView').then((m) => ({ default: m.CourseHubView }))
);
const ExploreHubView = lazyWithRetry(() =>
  import('./features/explore/ExploreHubView').then((m) => ({ default: m.ExploreHubView }))
);
const MeHubView = lazyWithRetry(() =>
  import('./modules/MeHubView').then((m) => ({ default: m.MeHubView }))
);
const SystemSettingsView = lazyWithRetry(() =>
  import('./features/settings/SystemSettingsView').then((m) => ({
    default: m.SystemSettingsView,
  }))
);
const ListeningView = lazyWithRetry(() =>
  import('./modules/ListeningView').then((m) => ({ default: m.ListeningView }))
);
const ReadingView = lazyWithRetry(() =>
  import('./modules/ReadingView').then((m) => ({ default: m.ReadingView }))
);
const WritingView = lazyWithRetry(() =>
  import('./modules/WritingView').then((m) => ({ default: m.WritingView }))
);
const SpeakingView = lazyWithRetry(() =>
  import('./modules/SpeakingView').then((m) => ({ default: m.SpeakingView }))
);
const ParaphraseReflexView = lazyWithRetry(() =>
  import('./modules/ParaphraseReflexView').then((m) => ({ default: m.ParaphraseReflexView }))
);
const HundredSentencesView = lazyWithRetry(() =>
  import('./modules/HundredSentencesView').then((m) => ({ default: m.HundredSentencesView }))
);
const StageZeroAndCatModal = lazyWithRetry(() =>
  import('./components/StageZeroAndCatModal').then((m) => ({ default: m.StageZeroAndCatModal }))
);
const ExemptionQuizModal = lazyWithRetry(() =>
  import('./components/ExemptionQuizModal').then((m) => ({ default: m.ExemptionQuizModal }))
);
const CambridgeReflowModal = lazyWithRetry(() =>
  import('./components/CambridgeReflowModal').then((m) => ({ default: m.CambridgeReflowModal }))
);
const FirstDayExperience = lazyWithRetry(() =>
  import('./features/onboarding/FirstDayExperience').then((m) => ({
    default: m.FirstDayExperience,
  }))
);

function detectTouchTablet(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isIpadUa = /iPad|Android|Mobile/i.test(ua);
  const isMacTouch = /Macintosh/i.test(ua) && navigator.maxTouchPoints > 1;
  return isIpadUa || isMacTouch || navigator.maxTouchPoints > 1;
}

function detectStandalonePwa(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = navigator as Navigator & { standalone?: boolean };
  return Boolean(nav.standalone) || window.matchMedia('(display-mode: standalone)').matches;
}

const TOP_DESTINATIONS = [
  {
    id: 'today' as const,
    hash: '#/today',
    Icon: ListChecks,
    label: '今天',
    mobileLabel: '今天',
    hint: '每日自适应任务清单与待复习执行',
  },
  {
    id: 'course' as const,
    hash: '#/course',
    Icon: BookOpen,
    label: '课程与练习',
    mobileLabel: '课程练习',
    hint: '六阶 60 课课程地图与七项专项练习',
  },
  {
    id: 'explore' as const,
    hash: '#/explore',
    Icon: Headphones,
    label: '课外拓展',
    mobileLabel: '课外拓展',
    hint: '《走遍美国》全 26 集情景听说与外部视频/文章资料夹',
  },
  {
    id: 'me' as const,
    hash: '#/me',
    Icon: User,
    label: '我的档案',
    mobileLabel: '我的档案',
    hint: '备考目标、热力图、错题本、词库与 AI 复盘',
  },
];

export const App: React.FC = () => {
  const route = useHashRoute();
  const { themeMode, setThemeMode } = useThemeMode();
  const [booting, setBooting] = useState(true);
  const [bootError, setBootError] = useState<string | null>(null);
  const [curriculum, setCurriculum] = useState<CurriculumManifestV6 | null>(null);

  const [selectedStageId, setSelectedStageId] = useState<StageId>('stage_1');
  const [plan, setPlan] = useState<StudyPlanRecord | null>(null);
  const [activeFlowStepId, setActiveFlowStepId] = useState<string | null>(null);
  const [exemptQuizStageId, setExemptQuizStageId] = useState<StageId | null>(null);
  const [swUpdateAvailable, setSwUpdateAvailable] = useState(false);

  const [stageZeroModal, setStageZeroModal] = useState<{
    open: boolean;
    mode: 'guide' | 'cat_quiz';
  }>({ open: false, mode: 'guide' });

  const [cambridgeOpen, setCambridgeOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const isTouchDevice = useMemo(() => detectTouchTablet(), []);
  const isStandalone = useMemo(() => detectStandalonePwa(), []);
  const [useSoftKeyboard, setUseSoftKeyboard] = useState<boolean>(() => detectTouchTablet());
  const [externalKeyboardDetected, setExternalKeyboardDetected] = useState(false);

  const profile = useLiveQuery(() => db.profile.get('singleton'), []);
  const lessonProgressRows = useLiveQuery(() => db.lessonProgress.toArray(), []) ?? [];
  const totalFsrsCardsCount = useLiveQuery(() => db.fsrsCards.count(), []) ?? 0;
  const dueStats = useLiveQuery(async () => {
    const now = Date.now();
    const list = await db.fsrsCards.where('due').belowOrEqual(now).toArray();
    const concept = list.filter(
      (c) => c.cardType === 'concept' || c.snapshot.cardKind === 'concept'
    ).length;
    return { total: list.length, concept };
  }, [route.top, profile?.onboardingStage, profile?.firstDayTrialDone, totalFsrsCardsCount]);
  const dueCount = dueStats?.total ?? 0;
  const dueConceptCount = dueStats?.concept ?? 0;
  const tomorrowDueCount = useLiveQuery(
    () => db.fsrsCards.where('due').belowOrEqual(getEndOfTomorrowTimestamp()).count(),
    [route.top, profile?.onboardingStage, profile?.firstDayTrialDone, totalFsrsCardsCount]
  ) ?? dueCount;
  const allDailyActivities = useLiveQuery(() => db.dailyActivity.toArray(), []) ?? [];
  const liveStreakDays = useMemo(
    () => computeStreakDays(allDailyActivities),
    [allDailyActivities]
  );

  const soundOn = profile?.soundEnabled !== false;

  // F2 #5 + I2 SW Update Prompt + G4 iPad Soft Keyboard Scroll-Into-View
  useEffect(() => {
    const win = window as unknown as {
      __IELTS_PILOT_READY__?: boolean;
      __IELTS_APPLY_SW_UPDATE__?: () => Promise<void>;
    };
    win.__IELTS_PILOT_READY__ = true;
    if (typeof win.__IELTS_APPLY_SW_UPDATE__ === 'function') {
      setSwUpdateAvailable(true);
    }

    const onSwReady = () => setSwUpdateAvailable(true);
    window.addEventListener('ielts-sw-update-ready', onSwReady);

    const scrollActiveInputIntoView = () => {
      const el = document.activeElement as HTMLElement | null;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')) {
        window.setTimeout(() => {
          el.scrollIntoView({ block: 'center', behavior: 'smooth' });
        }, 120);
      }
    };
    window.visualViewport?.addEventListener('resize', scrollActiveInputIntoView);
    document.addEventListener('focusin', scrollActiveInputIntoView);

    return () => {
      window.removeEventListener('ielts-sw-update-ready', onSwReady);
      window.visualViewport?.removeEventListener('resize', scrollActiveInputIntoView);
      document.removeEventListener('focusin', scrollActiveInputIntoView);
    };
  }, []);

  useEffect(() => {
    setSoundEnabled(soundOn);
  }, [soundOn]);

  const notify = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 4200);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  const refreshPlan = useCallback(
    async (forceRecalc = false, explicitManifest?: CurriculumManifestV6 | null) => {
      const todayKey = getStudyDayKey();
      if (!forceRecalc) {
        const existing = await db.studyPlans.get(todayKey);
        if (existing) {
          setPlan(existing);
          return;
        }
      }
      const built = await buildOrUpdateDailyPlan(undefined, {
        manifest: explicitManifest ?? curriculum ?? undefined,
      });
      setPlan(built);
    },
    [curriculum]
  );

  useEffect(() => {
    let mounted = true;
    void (async () => {
      try {
        const loadedManifest = await loadCurriculumManifestV6();
        const bootRes = await bootstrapStarterPackIfNeeded(loadedManifest);
        if (mounted) {
          setCurriculum(loadedManifest);
          if (bootRes.errataUpdatedCards > 0) {
            setToastMsg(`题库已更新 ${bootRes.errataUpdatedCards} 处修正`);
          }
        }
        await refreshPlan(false, loadedManifest);
      } catch (err) {
        if (mounted) {
          setBootError(err instanceof Error ? err.message : String(err));
        }
      } finally {
        if (mounted) setBooting(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (booting || !profile) return;
    if (profile.roadmap?.entryStageId && route.top === 'today') {
      setSelectedStageId(profile.roadmap.entryStageId);
    }
  }, [booting, profile, route.top]);

  useEffect(() => {
    stopAllAudio();
    if (route.top === 'course' && route.stageId) {
      setSelectedStageId(route.stageId);
    }
  }, [route]);

  useEffect(() => {
    if (!isTouchDevice) return;
    const onPhysicalKey = (e: KeyboardEvent) => {
      if (e.isTrusted && e.key.length === 1 && !e.metaKey && !e.ctrlKey) {
        setUseSoftKeyboard(false);
        setExternalKeyboardDetected(true);
      }
    };
    window.addEventListener('keydown', onPhysicalKey);
    return () => window.removeEventListener('keydown', onPhysicalKey);
  }, [isTouchDevice]);

  const completedLessonSet = useMemo(
    () =>
      new Set(
        lessonProgressRows
          .filter((r) => r.status === 'completed' && (r.stars ?? 0) >= 1)
          .map((r) => r.lessonId)
      ),
    [lessonProgressRows]
  );

  const handleApplyRoadmap = async (roadmap: PersonalizedStudyRoadmap) => {
    const { sampledExemptWords } = await applyRoadmapAndExemptions(roadmap);
    await refreshPlan(true);
    setSelectedStageId(roadmap.entryStageId);
    navigateHash('#/today');
    notify(
      roadmap.mode === 'zero_base_direct'
        ? `🌱 已开启零基础六阶完整路线（目标 ${roadmap.targetBand} 分 · 预计 ${roadmap.estimatedWeeksToComplete} 周）`
        : `🎯 定级方案已生效：推荐起点第 ${roadmap.entryStageId.replace('stage_', '')} 阶${
            roadmap.pendingExemptStageIds.length > 0
              ? `（请先完成今日清单中的免修验证小测）`
              : sampledExemptWords > 0
                ? `（已抽样 ${sampledExemptWords} 词纳入复习）`
                : ''
          }`
    );
  };

  const handleStartTodayStep = (step: PlaylistStep) => {
    setActiveFlowStepId(step.stepId);
    if (step.module === 'exemption_quiz' && step.stageId) {
      setExemptQuizStageId(step.stageId as StageId);
      return;
    }
    if (step.module === 'lesson' && step.lessonId) {
      const st = (step.stageId as StageId) || selectedStageId;
      navigateHash(`#/course/${st}/${encodeURIComponent(step.lessonId)}`);
      return;
    }
    const pracMod = step.module as PracticeModuleId;
    navigateHash(
      buildPracticeHash({
        module: pracMod,
        itemIds: step.itemIds,
        lessonId: step.lessonId,
        filterTag: step.filterTag,
        subView: pracMod === 'fsrs' ? 'review' : undefined,
        from: 'today',
      })
    );
  };

  const handleCompleteActivePractice = async () => {
    if (activeFlowStepId) {
      await markFlowStepDone(activeFlowStepId);
      setActiveFlowStepId(null);
    }
    playMilestoneChord();
    const backTarget =
      route.top === 'practice' && route.from === 'practice'
        ? '#/course/practice'
        : route.top === 'practice' && route.from === 'course'
          ? `#/course/${selectedStageId}`
          : route.top === 'practice' && route.from === 'me'
            ? '#/me'
            : route.top === 'me' && route.from === 'course'
              ? `#/course/${selectedStageId}`
              : '#/today';
    navigateHash(backTarget);
    notify('✅ 本项训练已完成！');
  };

  const handleJumpFromCourseToPractice = (
    mod: NonNullable<InteractiveLesson['arenaJumpModule']> | 'fsrs_review',
    lessonId?: string,
    origin: 'course' | 'practice' = 'course'
  ) => {
    setActiveFlowStepId(null);
    if (mod === 'cambridge') {
      setCambridgeOpen(true);
      return;
    }
    if (mod === 'fsrs_review') {
      navigateHash(buildDeckHash({ view: 'review', lessonId, from: origin }));
      return;
    }
    const mapped: { module: Exclude<PracticeModuleId, 'fsrs'>; filterTag?: string } =
      mod === 'writing_task1'
        ? { module: 'writing', filterTag: 'task1' }
        : mod === 'writing_task2'
          ? { module: 'writing', filterTag: 'task2' }
          : { module: mod };

    navigateHash(
      buildPracticeHash({
        ...mapped,
        lessonId,
        from: origin,
      })
    );
  };

  const hasLegacyProgress = lessonProgressRows.length > 0 || totalFsrsCardsCount > 0;
  const firstDaySuppression = useMemo(
    () => evaluateFirstDaySuppression(profile, hasLegacyProgress),
    [hasLegacyProgress, profile]
  );

  // Track opens after onboarding completion: only increment once per NEW session (`sessionStorage`)
  useEffect(() => {
    if (!profile || !firstDaySuppression.isCompleted) return;
    try {
      if (sessionStorage.getItem(POST_ONBOARDING_SESSION_KEY) === '1') return;
      sessionStorage.setItem(POST_ONBOARDING_SESSION_KEY, '1');
      const currentOpens = profile.postOnboardingOpens ?? 1;
      const nextOpens = currentOpens + 1;
      void db.profile.update('singleton', {
        postOnboardingOpens: nextOpens,
        ...(profile.onboardingStage === undefined ? { onboardingStage: 'done' as const, onboardingDone: true } : {}),
      });
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, [firstDaySuppression.isCompleted, profile?.onboardingStage]);

  if (booting) {
    return (
      <div className="h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex items-center justify-center p-6">
        <div className="text-center space-y-2.5">
          <div className="inline-flex items-center gap-2 text-xl font-extrabold">
            <Compass className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            <span>IELTS Pilot</span>
          </div>
          <div className="text-sm text-slate-400">正在就绪六阶课程与本地词库...</div>
        </div>
      </div>
    );
  }

  if (bootError) {
    return (
      <div className="h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex items-center justify-center p-6">
        <div className="max-w-md rounded-2xl border border-red-500/40 bg-white dark:bg-slate-900 p-6 space-y-3 text-xs">
          <div className="text-base font-bold text-red-600">资源加载遇到问题</div>
          <p className="text-slate-600 dark:text-slate-300">{bootError}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold"
          >
            重新加载
          </button>
        </div>
      </div>
    );
  }

  const activeTopTab =
    route.top === 'practice'
      ? route.from === 'course' || route.from === 'practice'
        ? 'course'
        : route.from || 'today'
      : route.top;
  const isImmersiveLesson = route.top === 'course' && Boolean(route.lessonId);
  const isImmersiveShell = route.top === 'practice' || isImmersiveLesson;
  const isSplitExamWorkspace =
    route.top === 'practice' && (route.module === 'reading' || route.module === 'writing');

  const backupOverdue = Boolean(
    firstDaySuppression.allowBackupReminder &&
      profile &&
      !profile.backupReminderDisabled &&
      completedLessonSet.size >= 1 &&
      Date.now() - (profile.lastBackupExportedAt || 0) > 7 * 24 * 3600 * 1000
  );

  const handleSelectThemeMode = (next: ThemeMode) => {
    setThemeMode(next);
    const meta = THEME_OPTIONS.find((o) => o.id === next) || THEME_OPTIONS[2];
    notify(`已切换外观主题：${meta.label}`);
  };

  // F-C: Dedicated distraction-free First-Day Experience before `onboardingStage === 'done'`
  if (profile && curriculum && firstDaySuppression.showFirstDayFlow) {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-xs text-slate-500">
            正在准备首日体验...
          </div>
        }
      >
        <FirstDayExperience
          profile={profile}
          curriculum={curriculum}
          externalKeyboardDetected={externalKeyboardDetected}
          onFinishedOnboarding={async () => {
            await refreshPlan(true);
            navigateHash('#/today');
          }}
          onNotify={notify}
        />
        {toastMsg && (
          <div className="fixed top-4 right-4 z-50 max-w-sm rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 px-4 py-2.5 text-xs shadow-xl">
            {toastMsg}
          </div>
        )}
      </Suspense>
    );
  }

  return (
    <div className="h-screen overflow-hidden bg-slate-50/50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      {swUpdateAvailable && (
        <div className="bg-blue-600 text-white px-4 py-2 text-xs flex flex-wrap items-center justify-between gap-2 shrink-0">
          <span className="font-bold">✨ 新版本可用！题库或功能已更新（你的本地学习进度与录音不会受影响）</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const win = window as unknown as {
                  __IELTS_APPLY_SW_UPDATE__?: () => Promise<void>;
                };
                if (win.__IELTS_APPLY_SW_UPDATE__) {
                  void win.__IELTS_APPLY_SW_UPDATE__();
                } else {
                  window.location.reload();
                }
              }}
              className="px-3 py-1 rounded-lg bg-white text-blue-700 font-extrabold"
            >
              点击刷新升级
            </button>
            <button
              type="button"
              onClick={() => setSwUpdateAvailable(false)}
              className="px-2 py-1 text-blue-100 hover:text-white"
            >
              稍后
            </button>
          </div>
        </div>
      )}

      {!isImmersiveShell && firstDaySuppression.allowInstallBanner && (
        <IpadInstallBanner
          isTouchTablet={isTouchDevice}
          isStandalone={isStandalone}
          onNotify={notify}
          onDataRestored={() => void refreshPlan(true)}
        />
      )}

      <GlobalWordLookupLayer
        accent={profile?.accent || 'en-GB'}
        onNotify={notify}
        onCardEnrolled={() => void refreshPlan(true)}
      />

      {toastMsg && (
        <div className="fixed top-4 right-4 z-50 max-w-sm rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 px-4 py-2.5 text-xs shadow-xl flex items-center justify-between gap-3 animate-fade-up">
          <span className="font-semibold leading-relaxed">{toastMsg}</span>
          <button
            type="button"
            onClick={() => setToastMsg(null)}
            className="opacity-70 hover:opacity-100 font-bold shrink-0"
          >
            ✕
          </button>
        </div>
      )}

      <div className="flex-1 min-h-0 flex">
        {!isImmersiveShell && (
          <aside className="hidden md:flex md:w-20 xl:w-56 h-full bg-white dark:bg-slate-900 border-r border-slate-200/80 dark:border-slate-800 flex-col items-center xl:items-stretch justify-between py-4 shrink-0 select-none transition-[width] duration-200">
            <div className="space-y-4 flex flex-col items-center xl:items-stretch w-full px-2.5 xl:px-3.5">
              <Tooltip side="right" content={`返回今日学习主线（${APP_BUILD_SUMMARY}）`}>
                <button
                  type="button"
                  onClick={() => navigateHash('#/today')}
                  className="w-11 h-11 xl:w-full xl:h-auto xl:px-3 xl:py-2.5 rounded-2xl bg-blue-600/10 hover:bg-blue-600/15 text-blue-600 dark:text-blue-400 flex items-center justify-center xl:justify-start gap-2.5 transition"
                >
                  <Compass className="w-5 h-5 shrink-0" strokeWidth={2.1} />
                  <div className="hidden xl:block text-left min-w-0">
                    <div className="text-sm font-extrabold text-slate-900 dark:text-white leading-tight">
                      IELTS Pilot
                    </div>
                    <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      雅思领航舱 {APP_VERSION_TAG}
                    </div>
                  </div>
                </button>
              </Tooltip>

              <nav className="w-full space-y-1.5 pt-1">
                {TOP_DESTINATIONS.map((dest) => {
                  const active = activeTopTab === dest.id;
                  const NavIcon = dest.Icon;
                  const tipText =
                    dest.id === 'today' && dueCount > 0
                      ? `${dest.label} · ${dest.hint}（当前 ${dueCount} 张待复习）`
                      : `${dest.label} · ${dest.hint}`;
                  return (
                    <Tooltip key={dest.id} side="right" content={tipText}>
                      <button
                        type="button"
                        onClick={() => navigateHash(dest.hash)}
                        className={`relative w-full py-2.5 px-1 xl:px-3.5 rounded-2xl xl:rounded-xl flex flex-col xl:flex-row items-center justify-center xl:justify-between gap-1 xl:gap-2.5 text-xs xl:text-sm font-bold transition ${
                          active
                            ? 'bg-blue-600 text-white shadow-xs'
                            : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
                        }`}
                      >
                        <span className="flex flex-col xl:flex-row items-center gap-1 xl:gap-2.5">
                          <NavIcon className="w-5 h-5 shrink-0" strokeWidth={active ? 2.2 : 1.8} />
                          <span>{dest.label}</span>
                        </span>
                        {dest.id === 'today' && dueCount > 0 && (
                          <>
                            {!active && (
                              <span className="xl:hidden absolute top-2 right-2.5 w-2 h-2 rounded-full bg-blue-600" />
                            )}
                            <span
                              className={`hidden xl:inline-flex px-2 py-0.5 rounded-full text-[11px] font-mono font-bold ${
                                active
                                  ? 'bg-white/20 text-white'
                                  : 'bg-blue-600/12 text-blue-600 dark:text-blue-400'
                              }`}
                            >
                              {dueCount}
                            </span>
                          </>
                        )}
                      </button>
                    </Tooltip>
                  );
                })}
              </nav>
            </div>

            <div className="w-full px-2.5 xl:px-3.5 flex flex-col items-center xl:items-stretch gap-2 text-xs text-slate-500 dark:text-slate-400">
              <Tooltip
                side="right"
                content={`连续有效训练 ${liveStreakDays} 天（凌晨 04:00 换日，完成真实练习自动计入）`}
              >
                <div className="w-full py-2 px-1 xl:px-3 rounded-xl bg-slate-100/70 dark:bg-slate-800/60 flex items-center justify-center xl:justify-between font-semibold">
                  <span className="hidden xl:inline text-slate-500 dark:text-slate-400">连续打卡</span>
                  <span className="inline-flex items-center gap-1 font-mono font-bold text-slate-700 dark:text-slate-200">
                    <Flame className="w-3.5 h-3.5 text-amber-500" />
                    <span>{liveStreakDays}</span>
                    <span className="hidden xl:inline text-xs font-sans font-normal text-slate-400">
                      天
                    </span>
                  </span>
                </div>
              </Tooltip>

              <Tooltip
                side="right"
                content={
                  backupOverdue
                    ? '系统设置 · 外观主题、训练偏好、数据备份与迁移（距上次备份已超 7 天）、AI 密钥与关于'
                    : '系统设置 · 外观主题、训练偏好、数据备份与迁移、AI 密钥与关于'
                }
              >
                <button
                  type="button"
                  onClick={() => navigateHash('#/settings')}
                  className={`relative w-full py-2 px-1 xl:px-3 rounded-2xl xl:rounded-xl border flex flex-col xl:flex-row items-center justify-center xl:justify-between gap-1 font-bold transition ${
                    activeTopTab === 'settings'
                      ? 'border-blue-600 bg-blue-600 text-white shadow-2xs'
                      : 'border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 hover:border-blue-500 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    <Settings className="w-4 h-4" strokeWidth={1.9} />
                    <span className="hidden xl:inline">系统设置</span>
                  </span>
                  {backupOverdue && activeTopTab !== 'settings' && (
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  )}
                </button>
              </Tooltip>

              <Tooltip
                side="right"
                content={`当前运行版本：${APP_BUILD_SUMMARY}（点击检查是否有新版本）`}
              >
                <button
                  type="button"
                  onClick={() => void checkAndTriggerAppUpdate(notify)}
                  className="w-full py-1.5 px-1 xl:px-3 rounded-xl text-[11px] font-mono text-slate-400 dark:text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100/80 dark:hover:bg-slate-800/70 flex items-center justify-center xl:justify-between transition"
                >
                  <span>{APP_VERSION_TAG}</span>
                  <span className="hidden xl:inline text-[10px] opacity-80">#{APP_GIT_HASH}</span>
                </button>
              </Tooltip>
            </div>
          </aside>
        )}

        <div className="flex-1 min-w-0 h-full flex flex-col">
          {!isImmersiveShell && (
            <header className="md:hidden h-12 px-4 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => navigateHash('#/today')}
                  className="flex items-center gap-2 font-extrabold text-sm text-slate-900 dark:text-white shrink-0"
                >
                  <Compass className="w-5 h-5 text-blue-600 dark:text-blue-400" strokeWidth={2} />
                  <span>IELTS Pilot</span>
                </button>
                <button
                  type="button"
                  onClick={() => void checkAndTriggerAppUpdate(notify)}
                  title={`当前版本：${APP_BUILD_SUMMARY}（点击检查更新）`}
                  className="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[10px] font-mono font-bold text-slate-500 dark:text-slate-400"
                >
                  {APP_VERSION_TAG}
                </button>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <span
                  title="连续打卡天数"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 font-mono font-bold text-slate-600 dark:text-slate-300"
                >
                  <Flame className="w-3.5 h-3.5 text-amber-500" />
                  {liveStreakDays}
                </span>
                <button
                  type="button"
                  onClick={() => navigateHash('#/settings')}
                  title="系统设置（外观主题、偏好、备份与密钥）"
                  className={`relative p-1.5 rounded-xl border transition ${
                    activeTopTab === 'settings'
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <Settings className="w-4 h-4" />
                  {backupOverdue && activeTopTab !== 'settings' && (
                    <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-500" />
                  )}
                </button>
              </div>
            </header>
          )}

          {route.top === 'practice' && (
            <header className="h-13 px-4 sm:px-6 bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3 text-xs sm:text-sm shrink-0">
              <button
                type="button"
                onClick={() =>
                  navigateHash(
                    route.from === 'practice'
                      ? '#/course/practice'
                      : route.from === 'course'
                        ? `#/course/${selectedStageId}`
                        : route.from === 'me'
                          ? '#/me'
                          : '#/today'
                  )
                }
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 font-bold hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>
                  {route.from === 'practice'
                    ? '返回专项练习'
                    : route.from === 'course'
                      ? '返回课程地图'
                      : route.from === 'me'
                        ? '返回我的档案'
                        : '返回今日清单'}
                </span>
              </button>

              <div className="flex items-center gap-2 truncate">
                {route.lessonId ? (
                  <span className="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-300 font-bold inline-flex items-center gap-1 text-xs">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                    <span>{route.lessonId} 本课作业（达标自动点亮第 3★）</span>
                  </span>
                ) : route.from === 'today' ? (
                  <span className="px-2.5 py-1 rounded-full bg-blue-600/10 text-blue-700 dark:text-blue-300 font-bold text-xs">
                    今日清单专项任务
                  </span>
                ) : (
                  <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold text-xs">
                    自由加练（不影响课程星级）
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void handleCompleteActivePractice()}
                  className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold inline-flex items-center gap-1 text-xs sm:text-sm"
                >
                  <Check className="w-4 h-4" />
                  <span>完成并返回</span>
                </button>
              </div>
            </header>
          )}

          <main
            className={`flex-1 overflow-y-auto ${
              isImmersiveLesson
                ? 'pb-6'
                : isSplitExamWorkspace
                  ? 'lg:overflow-hidden pb-6 lg:pb-0'
                  : 'pb-20 md:pb-6'
            }`}
          >
            <div
              className={
                isImmersiveLesson
                  ? 'w-full'
                  : isSplitExamWorkspace
                    ? 'w-full max-w-[1600px] 2xl:max-w-[1800px] mx-auto p-3 sm:p-5 lg:h-full'
                    : 'w-full max-w-[1440px] 2xl:max-w-[1680px] mx-auto px-4 py-5 sm:px-7 sm:py-7 xl:px-10'
              }
            >
              <Suspense
                fallback={
                  <div className="py-16 text-center text-xs text-slate-400">
                    正在加载训练模块...
                  </div>
                }
              >
                {route.top === 'today' && (
                  <FlowRunnerView
                    plan={plan}
                    profile={profile}
                    streakDays={liveStreakDays}
                    liveDueCount={dueCount}
                    liveDueConceptCount={dueConceptCount}
                    tomorrowDueCount={tomorrowDueCount}
                    tomorrowNextLessonId={
                      curriculum
                        ? pickTomorrowNextLessonId(
                            curriculum,
                            profile?.firstDayLessonId || 'L1.1',
                            lessonProgressRows,
                            profile?.roadmap
                          )
                        : undefined
                    }
                    onStartStep={(step) => handleStartTodayStep(step)}
                    onGoCourse={() => navigateHash('#/course')}
                    onGoBanks={() => navigateHash('#/course/practice')}
                    onGoExplore={() => navigateHash('#/explore')}
                    onGoMe={(sec) => navigateHash(sec ? `#/me/${sec}` : '#/me')}
                    onRefreshL0Plan={() => void refreshPlan(true)}
                    onOpenStageZero={(mode) => setStageZeroModal({ open: true, mode })}
                    onDismissOnboarding={() => {
                      if (profile) {
                        void db.profile.update('singleton', {
                          onboardingDone: true,
                          onboardingStage: 'done',
                          postOnboardingOpens: Math.max(1, profile.postOnboardingOpens ?? 1),
                        });
                        notify('已开启零基础第 1 阶主线！随时可在「课程与练习」或「我的档案」重开导览与定级');
                      }
                    }}
                  />
                )}

                {route.top === 'course' && curriculum && (
                  <CourseHubView
                    subTab={route.subTab}
                    curriculum={curriculum}
                    profile={profile}
                    selectedStageId={route.stageId || selectedStageId}
                    activeLessonId={route.lessonId || null}
                    externalKeyboardDetected={externalKeyboardDetected}
                    onSelectSubTab={(tab: CourseSubTabId) => {
                      if (tab === 'lessons') {
                        navigateHash(`#/course/${route.stageId || selectedStageId}`);
                      } else {
                        navigateHash('#/course/practice');
                      }
                    }}
                    onSelectStageId={(sid) => {
                      setSelectedStageId(sid);
                      navigateHash(`#/course/${sid}`);
                    }}
                    onSetActiveLessonId={(lid) => {
                      const sid = route.stageId || selectedStageId;
                      navigateHash(lid ? `#/course/${sid}/${encodeURIComponent(lid)}` : `#/course/${sid}`);
                    }}
                    onOpenStageZeroGuide={(mode) => setStageZeroModal({ open: true, mode })}
                    onJumpArenaModule={(mod, lid) =>
                      handleJumpFromCourseToPractice(
                        mod,
                        lid,
                        route.subTab === 'practice' ? 'practice' : 'course'
                      )
                    }
                    onOpenFreePractice={(mod, filterTag, writingMode) => {
                      setActiveFlowStepId(null);
                      navigateHash(
                        buildPracticeHash({
                          module: mod,
                          filterTag,
                          writingMode,
                          from: 'practice',
                        })
                      );
                    }}
                    onRoadmapUpdated={() => void refreshPlan(true)}
                    onLessonCompleted={() => {
                      if (activeFlowStepId) {
                        void markFlowStepDone(activeFlowStepId);
                        setActiveFlowStepId(null);
                      }
                      void refreshPlan(true);
                    }}
                    onNotify={notify}
                  />
                )}

                {route.top === 'explore' && (
                  <ExploreHubView
                    tab={route.tab}
                    fausaActId={route.actId}
                    curriculum={curriculum}
                    onSelectTab={(tab: ExploreTabId, actId?: string) => {
                      if (tab === 'fausa' && actId) {
                        navigateHash(`#/explore/fausa/${encodeURIComponent(actId)}`);
                      } else {
                        navigateHash(`#/explore/${tab}`);
                      }
                    }}
                    onNotify={notify}
                  />
                )}

                {route.top === 'me' && (
                  <MeHubView
                    section={route.section}
                    deckView={route.deckView}
                    activeLessonId={route.lessonId}
                    onSelectSection={(sec: MeSectionId) => {
                      setActiveFlowStepId(null);
                      navigateHash(sec === 'deck' ? buildDeckHash({ view: 'review' }) : `#/me/${sec}`);
                    }}
                    onChangeDeckView={(view: DeckViewId) =>
                      navigateHash(
                        buildDeckHash({
                          view,
                          lessonId: view === 'review' ? route.lessonId : undefined,
                          from: route.from,
                        })
                      )
                    }
                    onClearLessonFilter={() => navigateHash(buildDeckHash({ view: 'review' }))}
                    onBackToCourse={
                      route.lessonId || route.from === 'course' || route.from === 'practice'
                        ? () =>
                            navigateHash(
                              route.from === 'practice'
                                ? '#/course/practice'
                                : `#/course/${selectedStageId}`
                            )
                        : undefined
                    }
                    onAdvanceFlow={
                      activeFlowStepId ? () => void handleCompleteActivePractice() : undefined
                    }
                    profile={profile}
                    streakDays={liveStreakDays}
                    useSoftKeyboard={useSoftKeyboard}
                    onTargetPresetChange={async (preset: UserProfileRecord['targetPreset']) => {
                      const speed: 1.0 | 1.2 = preset === '6.0' ? 1.0 : 1.2;
                      if (profile) {
                        await db.profile.update('singleton', { targetPreset: preset, defaultSpeed: speed });
                      }
                      await refreshPlan(true);
                      notify(`目标总分已切换为 ${preset}`);
                    }}
                    onUpdateExamDate={async (dateStr: string) => {
                      if (profile) {
                        await db.profile.update('singleton', { examDate: dateStr });
                        notify(`已设定考试日期：${dateStr}`);
                      }
                    }}
                    onOpenStageZero={(mode) => setStageZeroModal({ open: true, mode })}
                    onOpenCambridgeModal={() => setCambridgeOpen(true)}
                    onGoAiKeySettings={() => navigateHash('#/settings/ai_keys')}
                    onPlanUpdated={() => void refreshPlan(true)}
                    onNotify={notify}
                  />
                )}

                {route.top === 'settings' && (
                  <SystemSettingsView
                    tab={route.tab}
                    onSelectTab={(tab: SettingsTabId) => navigateHash(`#/settings/${tab}`)}
                    profile={profile}
                    themeMode={themeMode}
                    onThemeModeChange={handleSelectThemeMode}
                    soundOn={soundOn}
                    useSoftKeyboard={useSoftKeyboard}
                    backupOverdue={backupOverdue}
                    onToggleSound={async () => {
                      const next = !soundOn;
                      setSoundEnabled(next);
                      if (profile) await db.profile.update('singleton', { soundEnabled: next });
                    }}
                    onToggleSoftKeyboard={() => setUseSoftKeyboard((v) => !v)}
                    onPlanUpdated={() => void refreshPlan(true)}
                    onNotify={notify}
                  />
                )}

                {route.top === 'practice' && route.module === 'listening' && (
                  <ListeningView
                    profile={profile}
                    initialFilterTag={route.filterTag}
                    initialItemIds={route.itemIds}
                    activeLessonId={route.lessonId}
                    useSoftKeyboard={useSoftKeyboard}
                    onNotify={notify}
                    onAdvanceFlow={() => void handleCompleteActivePractice()}
                  />
                )}

                {route.top === 'practice' && route.module === 'reading' && (
                  <ReadingView
                    initialTrapFilter={route.filterTag}
                    initialItemIds={route.itemIds}
                    activeLessonId={route.lessonId}
                    useSoftKeyboard={useSoftKeyboard}
                    onNotify={notify}
                    onAdvanceFlow={() => void handleCompleteActivePractice()}
                  />
                )}

                {route.top === 'practice' && route.module === 'writing' && (
                  <WritingView
                    initialTaskType={route.filterTag === 'task2' ? 'task2' : 'task1'}
                    initialMode={route.writingMode}
                    activeLessonId={route.lessonId}
                    onNotify={notify}
                    onCompleteFlow={() => void handleCompleteActivePractice()}
                  />
                )}

                {route.top === 'practice' && route.module === 'speaking' && (
                  <SpeakingView
                    activeLessonId={route.lessonId}
                    onNotify={notify}
                    onCompleteFlow={() => void handleCompleteActivePractice()}
                  />
                )}

                {route.top === 'practice' && route.module === 'paraphrase' && (
                  <ParaphraseReflexView activeLessonId={route.lessonId} onNotify={notify} />
                )}

                {route.top === 'practice' && route.module === 'sentences100' && (
                  <HundredSentencesView activeLessonId={route.lessonId} />
                )}
              </Suspense>
            </div>
          </main>
        </div>
      </div>

      {!isImmersiveShell && (
        <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs border-t border-slate-200 dark:border-slate-800 grid grid-cols-4 px-1 pb-[env(safe-area-inset-bottom)]">
          {TOP_DESTINATIONS.map((dest) => {
            const active = activeTopTab === dest.id;
            const NavIcon = dest.Icon;
            return (
              <button
                key={dest.id}
                type="button"
                onClick={() => navigateHash(dest.hash)}
                className={`relative flex flex-col items-center justify-center gap-1 text-[11px] font-bold transition ${
                  active ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400'
                }`}
              >
                <NavIcon className="w-5 h-5" strokeWidth={active ? 2.2 : 1.8} />
                <span>{dest.mobileLabel}</span>
                {dest.id === 'today' && dueCount > 0 && !active && (
                  <span className="absolute top-2 right-1/4 w-2 h-2 rounded-full bg-blue-600" />
                )}
              </button>
            );
          })}
        </nav>
      )}

      <Suspense fallback={null}>
        {curriculum && stageZeroModal.open && (
          <StageZeroAndCatModal
            open={stageZeroModal.open}
            initialMode={stageZeroModal.mode}
            curriculum={curriculum}
            onClose={() => {
              setStageZeroModal((p) => ({ ...p, open: false }));
            }}
            onApplyRoadmap={handleApplyRoadmap}
          />
        )}

        {curriculum && profile?.roadmap && Boolean(exemptQuizStageId) && (
          <ExemptionQuizModal
            open={Boolean(exemptQuizStageId)}
            stageId={exemptQuizStageId}
            curriculum={curriculum}
            roadmap={profile.roadmap}
            onClose={() => setExemptQuizStageId(null)}
            onRoadmapUpdated={(_updated, passed, ratio) => {
              void refreshPlan(true);
              notify(
                passed
                  ? `🎉 免修验证通过（${Math.round(ratio * 100)}%）！今日主线已刷新`
                  : `📌 免修验证正确率 ${Math.round(ratio * 100)}%（未达 80%），已为你保留本阶系统课程`
              );
            }}
          />
        )}

        {cambridgeOpen && (
          <CambridgeReflowModal
            open={cambridgeOpen}
            onClose={() => setCambridgeOpen(false)}
            onSuccess={(msg) => {
              notify(msg);
              void refreshPlan(true);
            }}
          />
        )}
      </Suspense>
    </div>
  );
};
