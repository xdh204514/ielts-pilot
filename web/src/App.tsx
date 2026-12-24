import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { CambridgeReflowModal } from './components/CambridgeReflowModal';
import { IpadInstallBanner } from './components/IpadInstallBanner';
import { StageZeroAndCatModal } from './components/StageZeroAndCatModal';
import {
  applyRoadmapAndExemptions,
  bootstrapStarterPackIfNeeded,
  db,
  getStudyDayKey,
  loadCurriculumManifestV6,
  markFlowStepDone,
} from './db/db';
import { buildOrUpdateDailyPlan } from './engine/localPlannerL0';
import { playMilestoneChord, setSoundEnabled } from './engine/soundEffects';
import { computeStreakDays } from './engine/streak';
import { BookmarkVaultView } from './modules/BookmarkVaultView';
import { CurriculumMapView } from './modules/CurriculumMapView';
import { FlowRunnerView } from './modules/FlowRunnerView';
import { FsrsView } from './modules/FsrsView';
import { HundredSentencesView } from './modules/HundredSentencesView';
import { ListeningView } from './modules/ListeningView';
import { ParaphraseReflexView } from './modules/ParaphraseReflexView';
import { ReadingView } from './modules/ReadingView';
import { SpeakingView } from './modules/SpeakingView';
import { SyncSettingsView } from './modules/SyncSettingsView';
import { WritingView } from './modules/WritingView';
import type {
  CurriculumManifestV6,
  InteractiveLesson,
  PersonalizedStudyRoadmap,
  StageId,
} from './types/curriculum';
import type { PlaylistStep, StudyPlanRecord, UserProfileRecord } from './types/pack';

type NavTabId =
  | 'curriculum'
  | 'vault'
  | 'paraphrase'
  | 'sentences100'
  | 'flow'
  | 'fsrs'
  | 'listening'
  | 'reading'
  | 'writing'
  | 'speaking'
  | 'sync';

const NAV_META: Record<NavTabId, { icon: string; label: string; groupLabel: string }> = {
  curriculum: {
    icon: '🗺️',
    label: '六阶通关课程',
    groupLabel: '主线带教',
  },
  vault: {
    icon: '🗂️',
    label: '随身外挂资料夹',
    groupLabel: '主线带教',
  },
  paraphrase: {
    icon: '⚡',
    label: '同义替换快反 (538/179)',
    groupLabel: '专项提分靶场',
  },
  sentences100: {
    icon: '🦴',
    label: '百句长难句精拆',
    groupLabel: '专项提分靶场',
  },
  flow: {
    icon: '🧭',
    label: '今日训练课表',
    groupLabel: '四科全真训练',
  },
  fsrs: {
    icon: '🧠',
    label: '记忆与四千词库',
    groupLabel: '四科全真训练',
  },
  listening: {
    icon: '🎧',
    label: '听力语料盲打',
    groupLabel: '四科全真训练',
  },
  reading: {
    icon: '📖',
    label: '双栏学术阅读',
    groupLabel: '四科全真训练',
  },
  writing: {
    icon: '✍️',
    label: '机考限时写作',
    groupLabel: '四科全真训练',
  },
  speaking: {
    icon: '🎙️',
    label: '口语串题录音',
    groupLabel: '四科全真训练',
  },
  sync: {
    icon: '✨',
    label: 'AI 复盘与备份',
    groupLabel: '工具与数据',
  },
};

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

export const App: React.FC = () => {
  const [booting, setBooting] = useState(true);
  const [bootError, setBootError] = useState<string | null>(null);
  const [curriculum, setCurriculum] = useState<CurriculumManifestV6 | null>(null);

  const [activeTab, setActiveTab] = useState<NavTabId>('curriculum');
  const [selectedStageId, setSelectedStageId] = useState<StageId>('stage_1');
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [initialTrackApplied, setInitialTrackApplied] = useState(false);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const [fsrsSubView, setFsrsSubView] = useState<'review' | 'catalog' | 'collocations' | 'mistakes'>('review');
  const [plan, setPlan] = useState<StudyPlanRecord | null>(null);
  const [flowStepIdx, setFlowStepIdx] = useState<number | null>(null);
  const [activeFilterTag, setActiveFilterTag] = useState<string | undefined>(undefined);
  const [activePracticeLessonId, setActivePracticeLessonId] = useState<string | undefined>(undefined);
  const [activePracticeItemIds, setActivePracticeItemIds] = useState<string[] | undefined>(undefined);
  const [externalKeyboardDetected, setExternalKeyboardDetected] = useState(false);

  const [stageZeroModal, setStageZeroModal] = useState<{
    open: boolean;
    mode: 'guide' | 'cat_quiz';
  }>({ open: false, mode: 'guide' });
  const [autoPromptedOnboarding, setAutoPromptedOnboarding] = useState(false);

  const [cambridgeOpen, setCambridgeOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const isTouchDevice = useMemo(() => detectTouchTablet(), []);
  const isStandalone = useMemo(() => detectStandalonePwa(), []);
  const [useSoftKeyboard, setUseSoftKeyboard] = useState<boolean>(() => detectTouchTablet());

  const profile = useLiveQuery(() => db.profile.get('singleton'), []);
  const lessonProgressRows = useLiveQuery(() => db.lessonProgress.toArray(), []) ?? [];
  const listenCount = useLiveQuery(() => db.listeningItems.count(), []) ?? 0;
  const readingVocabCount = useLiveQuery(() => db.readingVocabItems.count(), []) ?? 0;
  const collocCount = useLiveQuery(() => db.collocationItems.count(), []) ?? 0;
  const readCount = useLiveQuery(() => db.readingItems.count(), []) ?? 0;
  const writeCount = useLiveQuery(() => db.writingItems.count(), []) ?? 0;
  const speakCount = useLiveQuery(() => db.speakingItems.count(), []) ?? 0;
  const fsrsTotal = useLiveQuery(() => db.fsrsCards.count(), []) ?? 0;
  const dueCount = useLiveQuery(() => db.fsrsCards.where('due').belowOrEqual(Date.now()).count(), [activeTab]) ?? 0;
  const bookmarkCount = useLiveQuery(() => db.resourceBookmarks.count(), []) ?? 0;
  const allDailyActivities = useLiveQuery(() => db.dailyActivity.toArray(), []) ?? [];
  const liveStreakDays = useMemo(
    () => computeStreakDays(allDailyActivities),
    [allDailyActivities]
  );

  const soundOn = profile?.soundEnabled !== false;

  // F2 #5: Signal boot readiness only after App actually mounts and runs its first effect!
  useEffect(() => {
    (window as unknown as { __IELTS_PILOT_READY__?: boolean }).__IELTS_PILOT_READY__ = true;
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

  const refreshPlan = useCallback(async (forceRecalc = false) => {
    const todayKey = getStudyDayKey();
    if (!forceRecalc) {
      const existing = await db.studyPlans.get(todayKey);
      if (existing) {
        setPlan(existing);
        return;
      }
    }
    const built = await buildOrUpdateDailyPlan();
    setPlan(built);
  }, []);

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
        await refreshPlan(false);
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
  }, [refreshPlan]);

  useEffect(() => {
    if (booting || !profile) return;
    if (!initialTrackApplied) {
      setInitialTrackApplied(true);
      if (profile.roadmap?.entryStageId) {
        setSelectedStageId(profile.roadmap.entryStageId);
      }
      setActiveTab('flow');
    }
    if (!profile.onboardingDone && !autoPromptedOnboarding) {
      setAutoPromptedOnboarding(true);
      setStageZeroModal({ open: true, mode: 'guide' });
    }
  }, [booting, profile, initialTrackApplied, autoPromptedOnboarding]);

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
    () => new Set(lessonProgressRows.filter((r) => r.status === 'completed').map((r) => r.lessonId)),
    [lessonProgressRows]
  );

  const exemptStageSet = useMemo(
    () => new Set<StageId>(profile?.roadmap?.exemptStageIds || []),
    [profile?.roadmap?.exemptStageIds]
  );

  const handleSelectTab = (tab: NavTabId) => {
    setFlowStepIdx(null);
    setActiveFilterTag(undefined);
    setActivePracticeLessonId(undefined);
    setActivePracticeItemIds(undefined);
    if (tab === 'fsrs') setFsrsSubView('review');
    if (tab === 'curriculum') setActiveLessonId(null);
    setActiveTab(tab);
    setMobileDrawerOpen(false);
  };

  const handleSelectStageInSidebar = (stageId: StageId) => {
    setFlowStepIdx(null);
    setSelectedStageId(stageId);
    setActiveLessonId(null);
    setActiveTab('curriculum');
    setMobileDrawerOpen(false);
  };

  const handleApplyRoadmap = async (roadmap: PersonalizedStudyRoadmap) => {
    const { sampledExemptWords } = await applyRoadmapAndExemptions(roadmap);
    await refreshPlan(true);
    setSelectedStageId(roadmap.entryStageId);
    setActiveLessonId(null);
    setActiveTab('curriculum');
    notify(
      roadmap.mode === 'zero_base_direct'
        ? `🌱 已开启零基础六阶完整路线（目标 ${roadmap.targetBand} 分 · 预计 ${roadmap.estimatedWeeksToComplete} 周）`
        : `🎯 定级方案已生效：推荐起点第 ${roadmap.entryStageId.replace('stage_', '')} 阶${
            roadmap.pendingExemptStageIds.length > 0
              ? `（含 ${roadmap.pendingExemptStageIds.length} 阶待验证免修）`
              : sampledExemptWords > 0
                ? `（免修阶已抽样 ${sampledExemptWords} 词托底）`
                : ''
          }`
    );
  };

  const handleTargetPresetChange = async (preset: UserProfileRecord['targetPreset']) => {
    const speed: 1.0 | 1.2 = preset === '6.0' ? 1.0 : 1.2;
    if (profile) {
      await db.profile.update('singleton', { targetPreset: preset, defaultSpeed: speed });
    }
    const nextPlan = await buildOrUpdateDailyPlan();
    setPlan(nextPlan);
    notify(`目标总分已切换为 ${preset}`);
  };

  const handleToggleSound = async () => {
    const next = !soundOn;
    setSoundEnabled(next);
    if (profile) {
      await db.profile.update('singleton', { soundEnabled: next });
    }
  };

  const handleUpdateExamDate = async (dateStr: string) => {
    if (profile) {
      await db.profile.update('singleton', { examDate: dateStr });
      notify(`已设定目标考试日期：${dateStr}`);
    }
  };

  const handleStartFlowStep = (step: PlaylistStep, idx: number) => {
    setFlowStepIdx(idx);
    setActiveFilterTag(step.filterTag);
    setActivePracticeLessonId(step.lessonId);
    setActivePracticeItemIds(step.itemIds);
    if (step.module === 'fsrs') {
      setFsrsSubView('review');
      setActiveTab('fsrs');
      return;
    }
    if (step.module === 'lesson' || step.module === 'exemption_quiz') {
      if (step.stageId) setSelectedStageId(step.stageId as StageId);
      if (step.lessonId) setActiveLessonId(step.lessonId);
      setActiveTab('curriculum');
      return;
    }
    setActiveTab(step.module);
  };

  const handleAdvanceFlow = async () => {
    if (!plan || flowStepIdx === null) return;
    const curStep = plan.playlist[flowStepIdx];
    if (curStep) {
      await markFlowStepDone(curStep.stepId);
    }
    const nextIdx = flowStepIdx + 1;
    if (nextIdx < plan.playlist.length) {
      playMilestoneChord();
      handleStartFlowStep(plan.playlist[nextIdx], nextIdx);
    } else {
      playMilestoneChord();
      setFlowStepIdx(null);
      setActiveTab('flow');
      notify('🎉 恭喜通关今日全部四节训练！');
    }
  };

  const handleJumpTab = (
    tab: 'fsrs' | 'listening' | 'reading' | 'writing' | 'speaking' | 'sync',
    subView?: string
  ) => {
    setFlowStepIdx(null);
    setActiveFilterTag(undefined);
    setActivePracticeLessonId(undefined);
    setActivePracticeItemIds(undefined);
    if (tab === 'fsrs') {
      setFsrsSubView(
        subView === 'catalog' ? 'catalog' : subView === 'collocations' ? 'collocations' : 'review'
      );
    }
    setActiveTab(tab);
  };

  const handleJumpFromCurriculumToArena = (
    mod: NonNullable<InteractiveLesson['arenaJumpModule']> | 'fsrs_review',
    lessonId?: string
  ) => {
    setFlowStepIdx(null);
    setActiveFilterTag(undefined);
    setActivePracticeLessonId(lessonId);
    setActivePracticeItemIds(undefined);
    if (mod === 'fsrs_review') {
      setFsrsSubView('review');
      setActiveTab('fsrs');
    } else if (mod === 'paraphrase') {
      setActiveTab('paraphrase');
    } else if (mod === 'sentences100') {
      setActiveTab('sentences100');
    } else if (mod === 'listening') {
      setActiveTab('listening');
    } else if (mod === 'reading') {
      setActiveTab('reading');
    } else if (mod === 'writing_task1') {
      setActiveFilterTag('task1');
      setActiveTab('writing');
    } else if (mod === 'writing_task2') {
      setActiveFilterTag('task2');
      setActiveTab('writing');
    } else if (mod === 'speaking') {
      setActiveTab('speaking');
    } else if (mod === 'cambridge') {
      setCambridgeOpen(true);
    }
  };

  if (booting) {
    return (
      <div className="h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <div className="text-xl font-extrabold">🧭 IELTS Pilot</div>
          <div className="text-xs text-slate-400">正在就绪六阶 60 课全题型课程与词库...</div>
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

  const currentMeta = NAV_META[activeTab];
  const currentStageMeta = curriculum?.stages.find((s) => s.stageId === selectedStageId);
  const currentLessonMeta = activeLessonId
    ? curriculum?.lessonIndex.find((l) => l.lessonId === activeLessonId)
    : null;

  const renderSidebarBody = (collapsed: boolean) => (
    <div className="h-full flex flex-col justify-between select-none">
      <div>
        <div className="h-14 px-3.5 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2">
          {!collapsed ? (
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-lg">🧭</span>
              <div className="truncate">
                <div className="text-sm font-extrabold tracking-tight leading-none">IELTS Pilot</div>
                <div className="text-[10px] text-slate-400 mt-0.5">雅思领航舱 V6 · 180h体系</div>
              </div>
            </div>
          ) : (
            <span className="text-lg mx-auto">🧭</span>
          )}

          <button
            type="button"
            onClick={() => {
              setSidebarCollapsed((v) => !v);
              setMobileDrawerOpen(false);
            }}
            className="hidden sm:inline-flex p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 text-xs"
            title={collapsed ? '展开左侧导航栏' : '收起为紧凑图标栏'}
          >
            {collapsed ? '⇥' : '⇤'}
          </button>
        </div>

        <div className="px-2.5 py-3 space-y-4 overflow-y-auto max-h-[calc(100vh-170px)]">
          {/* Group 1: Guided 6-Stage Curriculum */}
          <div className="space-y-1">
            {!collapsed && (
              <div className="px-2.5 pb-0.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                零基础带教主线
              </div>
            )}

            <button
              type="button"
              onClick={() => setStageZeroModal({ open: true, mode: 'guide' })}
              title="雅思入门导览与 3 分钟摸底定级"
              className="w-full px-2.5 py-1.5 rounded-xl text-left text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/80 flex items-center gap-2.5 transition"
            >
              <span className="text-sm shrink-0">📘</span>
              {!collapsed && <span className="truncate">入门导览与定级</span>}
            </button>

            <button
              type="button"
              onClick={() => handleSelectTab('curriculum')}
              title="六阶 60 课全题型通关课程"
              className={`w-full px-2.5 py-2 rounded-xl text-left text-xs font-bold flex items-center justify-between transition ${
                activeTab === 'curriculum'
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'text-slate-700 dark:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800/80'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <span className="text-sm shrink-0">🗺️</span>
                {!collapsed && <span className="truncate">六阶通关课程</span>}
              </span>
              {!collapsed && curriculum && (
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.5 rounded-md ${
                    activeTab === 'curriculum'
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-200/80 dark:bg-slate-800 text-slate-500'
                  }`}
                >
                  {curriculum.lessonIndex.length}课
                </span>
              )}
            </button>

            {/* Indented 6-Stage Sub-Navigation Tree */}
            {!collapsed && curriculum && (
              <div className="ml-3.5 pl-2.5 border-l border-slate-200 dark:border-slate-800 space-y-0.5 py-0.5">
                {curriculum.stages.map((st) => {
                  const stageLessons = curriculum.lessonIndex.filter((l) => l.stageId === st.stageId);
                  const doneCnt = exemptStageSet.has(st.stageId)
                    ? stageLessons.length
                    : stageLessons.filter((l) => completedLessonSet.has(l.lessonId)).length;
                  const isCurrentStage = activeTab === 'curriculum' && selectedStageId === st.stageId;

                  return (
                    <button
                      key={st.stageId}
                      type="button"
                      onClick={() => handleSelectStageInSidebar(st.stageId)}
                      className={`w-full px-2 py-1 rounded-lg text-left text-[11px] flex items-center justify-between transition ${
                        isCurrentStage
                          ? 'bg-blue-600/10 text-blue-700 dark:text-blue-300 font-extrabold'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200/40 dark:hover:bg-slate-800/50 font-medium'
                      }`}
                    >
                      <span className="truncate">
                        {st.icon} 第{st.order}阶 · {st.badge.split('·')[1]?.trim() || st.title.slice(0, 6)}
                      </span>
                      <span className="font-mono text-[10px] opacity-75 shrink-0">
                        {doneCnt}/{stageLessons.length}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              onClick={() => handleSelectTab('vault')}
              title="随身外挂资料夹"
              className={`w-full px-2.5 py-1.5 rounded-xl text-left text-xs font-semibold flex items-center justify-between transition ${
                activeTab === 'vault'
                  ? 'bg-blue-600 text-white font-bold shadow-2xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/80'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <span className="text-sm shrink-0">🗂️</span>
                {!collapsed && <span className="truncate">随身资料夹</span>}
              </span>
              {!collapsed && bookmarkCount > 0 && (
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono ${
                    activeTab === 'vault' ? 'bg-white text-blue-700' : 'bg-blue-600/12 text-blue-600 dark:text-blue-400'
                  }`}
                >
                  {bookmarkCount}
                </span>
              )}
            </button>
          </div>

          {/* Group 2: V6 Core Open-Source Fusion Arenas (538/179 Paraphrase & 100 Long Sentences) */}
          <div className="space-y-1">
            {!collapsed && (
              <div className="px-2.5 pb-0.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                专项提分靶场
              </div>
            )}

            <button
              type="button"
              onClick={() => handleSelectTab('paraphrase')}
              title="阅读 538 与听力 179 同义替换快反舱"
              className={`w-full px-2.5 py-1.5 rounded-xl text-left text-xs flex items-center justify-between transition ${
                activeTab === 'paraphrase'
                  ? 'bg-blue-600 text-white font-bold shadow-2xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/80 font-semibold'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <span className="text-sm shrink-0">⚡</span>
                {!collapsed && <span className="truncate">同义替换 (538/179)</span>}
              </span>
              {!collapsed && curriculum && (
                <span className="text-[10px] font-mono opacity-70">
                  {curriculum.specialBanksMeta.paraphraseTotalPairs}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleSelectTab('sentences100')}
              title="剑桥同构 100 句长难句剥洋葱与双模造句"
              className={`w-full px-2.5 py-1.5 rounded-xl text-left text-xs flex items-center justify-between transition ${
                activeTab === 'sentences100'
                  ? 'bg-blue-600 text-white font-bold shadow-2xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/80 font-semibold'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <span className="text-sm shrink-0">🦴</span>
                {!collapsed && <span className="truncate">百句长难句精拆</span>}
              </span>
              {!collapsed && <span className="text-[10px] font-mono opacity-70">100</span>}
            </button>
          </div>

          {/* Group 3: 4-Skill Free Practice Arena */}
          <div className="space-y-1">
            {!collapsed && (
              <div className="px-2.5 pb-0.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                四科全真训练
              </div>
            )}

            {(['flow', 'fsrs', 'listening', 'reading', 'writing', 'speaking'] as const).map((tabId) => {
              const item = NAV_META[tabId];
              const active = activeTab === tabId;
              return (
                <button
                  key={tabId}
                  type="button"
                  onClick={() => handleSelectTab(tabId)}
                  title={item.label}
                  className={`w-full px-2.5 py-1.5 rounded-xl text-left text-xs flex items-center justify-between transition ${
                    active
                      ? 'bg-blue-600 text-white font-bold shadow-2xs'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/80 font-semibold'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <span className="text-sm shrink-0">{item.icon}</span>
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </span>
                  {!collapsed && tabId === 'fsrs' && dueCount > 0 && (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono ${
                        active ? 'bg-white text-blue-700' : 'bg-blue-600/12 text-blue-600 dark:text-blue-400'
                      }`}
                    >
                      {dueCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Group 4: Utilities */}
          <div className="space-y-1">
            {!collapsed && (
              <div className="px-2.5 pb-0.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                工具与数据
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setMobileDrawerOpen(false);
                setCambridgeOpen(true);
              }}
              title="录入剑桥真题错题"
              className="w-full px-2.5 py-1.5 rounded-xl text-left text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/80 flex items-center gap-2.5 transition"
            >
              <span className="text-sm shrink-0">➕</span>
              {!collapsed && <span className="truncate">记剑桥真题错题</span>}
            </button>

            <button
              type="button"
              onClick={() => handleSelectTab('sync')}
              title="AI 复盘与备份"
              className={`w-full px-2.5 py-1.5 rounded-xl text-left text-xs flex items-center gap-2.5 transition ${
                activeTab === 'sync'
                  ? 'bg-blue-600 text-white font-bold shadow-2xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/80 font-semibold'
              }`}
            >
              <span className="text-sm shrink-0">✨</span>
              {!collapsed && <span className="truncate">AI 复盘与备份</span>}
            </button>
          </div>
        </div>
      </div>

      {/* Sidebar Bottom Compact Preferences */}
      <div className="p-2.5 border-t border-slate-200/80 dark:border-slate-800 space-y-2 text-[11px]">
        {!collapsed ? (
          <>
            <div className="flex items-center justify-between px-1">
              <span className="text-slate-400">目标分</span>
              <div className="inline-flex rounded-lg bg-slate-200/70 dark:bg-slate-800 p-0.5">
                {(['6.0', '6.5', '7.0+'] as const).map((band) => (
                  <button
                    key={band}
                    type="button"
                    onClick={() => void handleTargetPresetChange(band)}
                    className={`px-2 py-0.5 rounded-md font-bold text-[10px] transition ${
                      (profile?.targetPreset || '6.5') === band
                        ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-2xs'
                        : 'text-slate-500'
                    }`}
                  >
                    {band}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between px-1 text-slate-500">
              <span>🔥 打卡 {liveStreakDays} 天</span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => void handleToggleSound()}
                  className="px-2 py-1 rounded-md hover:bg-slate-200/70 dark:hover:bg-slate-800"
                  title="按键与过关音效开关"
                >
                  {soundOn ? '🔊' : '🔇'}
                </button>
                <button
                  type="button"
                  onClick={() => setUseSoftKeyboard((v) => !v)}
                  className="px-2 py-1 rounded-md hover:bg-slate-200/70 dark:hover:bg-slate-800"
                  title="切换屏幕软键盘与物理键盘"
                >
                  {useSoftKeyboard ? '🖐️' : '⌨️'}
                </button>
              </div>
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={() => void handleToggleSound()}
            className="w-full py-1.5 rounded-lg hover:bg-slate-200/70 dark:hover:bg-slate-800 text-center"
            title="音效开关"
          >
            {soundOn ? '🔊' : '🔇'}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="h-screen overflow-hidden bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <IpadInstallBanner
        isTouchTablet={isTouchDevice}
        isStandalone={isStandalone}
        onNotify={notify}
        onDataRestored={() => void refreshPlan(true)}
      />

      {profile &&
        !profile.backupReminderDisabled &&
        completedLessonSet.size >= 1 &&
        Date.now() - (profile.lastBackupExportedAt || 0) > 7 * 24 * 3600 * 1000 && (
          <div className="bg-emerald-600/10 border-b border-emerald-500/25 px-4 py-1.5 text-xs flex flex-wrap items-center justify-between gap-2">
            <span>
              💾 <strong>定期数据安全提醒：</strong> 距离上次导出完整备份已超过 7 天，建议导出备份文件防止浏览器清理缓存。
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleSelectTab('sync')}
                className="px-2.5 py-0.5 rounded-lg bg-emerald-600 text-white font-bold"
              >
                去导出备份
              </button>
              <button
                type="button"
                onClick={() =>
                  void db.profile.update('singleton', { backupReminderDisabled: true })
                }
                className="text-slate-500 hover:underline"
              >
                关闭提醒
              </button>
            </div>
          </div>
        )}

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

      {mobileDrawerOpen && (
        <div className="sm:hidden fixed inset-0 z-50 flex">
          <div className="w-64 h-full bg-slate-50 dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 shadow-2xl">
            {renderSidebarBody(false)}
          </div>
          <div
            className="flex-1 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setMobileDrawerOpen(false)}
          />
        </div>
      )}

      <div className="flex-1 min-h-0 flex">
        <aside
          className={`hidden sm:block h-full bg-slate-50/90 dark:bg-slate-900/90 border-r border-slate-200/80 dark:border-slate-800 shrink-0 transition-all duration-200 ${
            sidebarCollapsed ? 'w-14' : 'w-60'
          }`}
        >
          {renderSidebarBody(sidebarCollapsed)}
        </aside>

        <div className="flex-1 min-w-0 h-full flex flex-col bg-white dark:bg-slate-950">
          <header className="h-14 px-4 sm:px-7 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0 bg-white/90 dark:bg-slate-950/90 backdrop-blur-xs">
            <div className="flex items-center gap-2.5 min-w-0 text-xs sm:text-sm">
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(true)}
                className="sm:hidden px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs font-bold"
              >
                ☰ 菜单
              </button>

              <span className="text-slate-400 font-medium hidden md:inline">{currentMeta.groupLabel}</span>
              <span className="text-slate-300 dark:text-slate-700 hidden md:inline">/</span>
              <button
                type="button"
                onClick={() => {
                  if (activeTab === 'curriculum' && activeLessonId) {
                    setActiveLessonId(null);
                  }
                }}
                className={`font-extrabold truncate ${
                  activeTab === 'curriculum' && activeLessonId
                    ? 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                    : ''
                }`}
              >
                {currentMeta.icon} {currentMeta.label}
              </button>

              {activeTab === 'curriculum' && currentStageMeta && (
                <>
                  <span className="text-slate-300 dark:text-slate-700">/</span>
                  <button
                    type="button"
                    onClick={() => setActiveLessonId(null)}
                    className={`truncate font-bold ${
                      activeLessonId
                        ? 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                        : 'text-blue-600 dark:text-blue-400'
                    }`}
                  >
                    {currentStageMeta.icon} 第{currentStageMeta.order}阶
                  </button>
                </>
              )}

              {activeTab === 'curriculum' && currentLessonMeta && (
                <>
                  <span className="text-slate-300 dark:text-slate-700">/</span>
                  <span className="font-mono font-extrabold text-blue-600 dark:text-blue-400 truncate">
                    {currentLessonMeta.lessonId}
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs shrink-0">
              {activeTab === 'curriculum' && !activeLessonId && (
                <button
                  type="button"
                  onClick={() => setStageZeroModal({ open: true, mode: 'cat_quiz' })}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-blue-500 text-slate-600 dark:text-slate-300 font-semibold transition"
                >
                  🧭 {profile?.roadmap ? '重新定级' : '3分钟摸底跳级'}
                </button>
              )}
              <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-[11px] font-semibold">
                ● 离线就绪
              </span>
            </div>
          </header>

          {flowStepIdx !== null && plan && (
            <div className="px-6 py-2 bg-blue-600 text-white flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
              <div className="flex items-center gap-2.5">
                <span className="px-2 py-0.5 rounded-md bg-white/20 font-mono font-bold">
                  连闯 {flowStepIdx + 1} / {plan.playlist.length}
                </span>
                <span className="font-bold">{plan.playlist[flowStepIdx]?.title}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleAdvanceFlow()}
                  className="px-3 py-1 rounded-lg bg-white text-blue-700 font-extrabold"
                >
                  {flowStepIdx + 1 < plan.playlist.length ? '下一节 →' : '完成训练 ✓'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFlowStepIdx(null);
                    setActiveTab('flow');
                  }}
                  className="px-2 py-1 text-blue-100 hover:text-white"
                >
                  退出连闯
                </button>
              </div>
            </div>
          )}

          <main className="flex-1 overflow-y-auto bg-slate-50/40 dark:bg-slate-950">
            <div className="max-w-5xl mx-auto p-4 sm:p-7">
              {activeTab === 'curriculum' && curriculum && (
                <CurriculumMapView
                  curriculum={curriculum}
                  profile={profile}
                  selectedStageId={selectedStageId}
                  onSelectStageId={setSelectedStageId}
                  activeLessonId={activeLessonId}
                  onSetActiveLessonId={setActiveLessonId}
                  externalKeyboardDetected={externalKeyboardDetected}
                  onOpenStageZeroGuide={(mode) => setStageZeroModal({ open: true, mode })}
                  onJumpArenaModule={handleJumpFromCurriculumToArena}
                  onRoadmapUpdated={() => void refreshPlan(true)}
                  onLessonCompleted={() => void refreshPlan(true)}
                  onNotify={notify}
                />
              )}

              {activeTab === 'vault' && curriculum && (
                <BookmarkVaultView curriculum={curriculum} onNotify={notify} />
              )}

              {activeTab === 'paraphrase' && (
                <ParaphraseReflexView activeLessonId={activePracticeLessonId} onNotify={notify} />
              )}

              {activeTab === 'sentences100' && (
                <HundredSentencesView activeLessonId={activePracticeLessonId} />
              )}

              {activeTab === 'flow' && (
                <FlowRunnerView
                  plan={plan}
                  profile={profile}
                  corpusCounts={{
                    listening: listenCount,
                    readingVocab: readingVocabCount,
                    collocations: collocCount,
                    reading: readCount,
                    writing: writeCount,
                    speaking: speakCount,
                    fsrsTotal,
                  }}
                  onStartStep={handleStartFlowStep}
                  onJumpTab={handleJumpTab}
                  onRefreshL0Plan={() => void refreshPlan(true)}
                  onUpdateExamDate={(d) => void handleUpdateExamDate(d)}
                />
              )}

              {activeTab === 'fsrs' && (
                <FsrsView
                  profile={profile}
                  initialSubView={fsrsSubView}
                  activeLessonId={activePracticeLessonId}
                  useSoftKeyboard={useSoftKeyboard}
                  onNotify={notify}
                  onAdvanceFlow={flowStepIdx !== null ? () => void handleAdvanceFlow() : undefined}
                />
              )}

              {activeTab === 'listening' && (
                <ListeningView
                  profile={profile}
                  initialFilterTag={activeFilterTag}
                  initialItemIds={activePracticeItemIds}
                  activeLessonId={activePracticeLessonId}
                  useSoftKeyboard={useSoftKeyboard}
                  onNotify={notify}
                  onAdvanceFlow={flowStepIdx !== null ? () => void handleAdvanceFlow() : undefined}
                />
              )}

              {activeTab === 'reading' && (
                <ReadingView
                  initialTrapFilter={activeFilterTag}
                  initialItemIds={activePracticeItemIds}
                  activeLessonId={activePracticeLessonId}
                  useSoftKeyboard={useSoftKeyboard}
                  onNotify={notify}
                  onAdvanceFlow={flowStepIdx !== null ? () => void handleAdvanceFlow() : undefined}
                />
              )}

              {activeTab === 'writing' && (
                <WritingView
                  initialTaskType={activeFilterTag === 'task2' ? 'task2' : 'task1'}
                  activeLessonId={activePracticeLessonId}
                  onNotify={notify}
                  onCompleteFlow={flowStepIdx !== null ? () => void handleAdvanceFlow() : undefined}
                />
              )}

              {activeTab === 'speaking' && (
                <SpeakingView
                  activeLessonId={activePracticeLessonId}
                  onNotify={notify}
                  onCompleteFlow={flowStepIdx !== null ? () => void handleAdvanceFlow() : undefined}
                />
              )}

              {activeTab === 'sync' && (
                <SyncSettingsView onNotify={notify} onPlanUpdated={() => void refreshPlan(false)} />
              )}
            </div>
          </main>
        </div>
      </div>

      {curriculum && (
        <StageZeroAndCatModal
          open={stageZeroModal.open}
          initialMode={stageZeroModal.mode}
          curriculum={curriculum}
          onClose={() => {
            setStageZeroModal((p) => ({ ...p, open: false }));
            if (profile && !profile.onboardingDone) {
              void db.profile.update('singleton', { onboardingDone: true });
            }
          }}
          onApplyRoadmap={handleApplyRoadmap}
        />
      )}

      <CambridgeReflowModal
        open={cambridgeOpen}
        onClose={() => setCambridgeOpen(false)}
        onSuccess={(msg) => {
          notify(msg);
          void refreshPlan(false);
        }}
      />
    </div>
  );
};
