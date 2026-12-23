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
  loadCurriculumPackV5,
  markFlowStepDone,
} from './db/db';
import { buildOrUpdateDailyPlan } from './engine/localPlannerL0';
import { playMilestoneChord, setSoundEnabled } from './engine/soundEffects';
import { BookmarkVaultView } from './modules/BookmarkVaultView';
import { CurriculumMapView } from './modules/CurriculumMapView';
import { FlowRunnerView } from './modules/FlowRunnerView';
import { FsrsView } from './modules/FsrsView';
import { ListeningView } from './modules/ListeningView';
import { ReadingView } from './modules/ReadingView';
import { SpeakingView } from './modules/SpeakingView';
import { SyncSettingsView } from './modules/SyncSettingsView';
import { WritingView } from './modules/WritingView';
import type {
  CurriculumPackV5,
  InteractiveLesson,
  PersonalizedStudyRoadmap,
} from './types/curriculum';
import type { PlaylistStep, StudyPlanRecord, UserProfileRecord } from './types/pack';

type NavTabId =
  | 'curriculum'
  | 'vault'
  | 'flow'
  | 'fsrs'
  | 'listening'
  | 'reading'
  | 'writing'
  | 'speaking'
  | 'sync';

const NAV_ITEMS: Array<{
  id: NavTabId;
  group: 'guided' | 'arena';
  icon: string;
  label: string;
  short: string;
  sub: string;
  hint: string;
  showInMobileDock?: boolean;
}> = [
  {
    id: 'curriculum',
    group: 'guided',
    icon: '🗺️',
    label: '五阶通关课',
    short: '五阶课',
    sub: '5 大阶段 · 36 节零基础自包含互动教案（先精讲 ➔ 切音节 ➔ 拆长句 ➔ 搭梯子微练）',
    hint: '🌱 每通关 1 课自动将本课核心新词汇入你的遗忘曲线；有四六级底子可点「3分钟摸底」智能跳过基础阶',
    showInMobileDock: true,
  },
  {
    id: 'vault',
    group: 'guided',
    icon: '🗂️',
    label: '随身资料夹',
    short: '资料夹',
    sub: '阶段挂合集 · 36 课挂单点视频/文章 · 粘贴口令自动猜课 · 导出资料单分享朋友',
    hint: '📎 直接粘贴抖音 / B站 / 小红书分享口令，系统自动清洗链接并匹配对应课节',
    showInMobileDock: false,
  },
  {
    id: 'flow',
    group: 'arena',
    icon: '🧭',
    label: '自由刷题舱',
    short: '刷题舱',
    sub: '每日四科沉浸闯关 · 28 天学习热力图 · 四千词掌握进度总览',
    hint: '💡 建议每天按「记忆唤醒 ➔ 听写盲打 ➔ 双栏阅读 ➔ 表达实战」顺序完成 30 分钟训练',
    showInMobileDock: true,
  },
  {
    id: 'fsrs',
    group: 'arena',
    icon: '🧠',
    label: '记忆与词库',
    short: '词库',
    sub: '遗忘曲线闪卡复习 · 4,480 词三层分仓词库浏览 · 个人错题本',
    hint: '⌨️ 快捷键：[Enter] 核对拼写 / [Space] 翻开答案 ➔ 数字键 [1-4] 评分 ➔ [⌘Z] 撤销上一张',
    showInMobileDock: true,
  },
  {
    id: 'listening',
    group: 'arena',
    icon: '🎧',
    label: '听力盲打',
    short: '听力',
    sub: '15 章 1,420 核心必拼语料 · 逐字母节奏跟打与盲听纠偏',
    hint: '⌨️ 快捷键：[Enter] 提交判分 | [Tab] 重播发音 | [Shift+Tab] 查看提示 | [Space] 输入词组空格',
    showInMobileDock: true,
  },
  {
    id: 'reading',
    group: 'arena',
    icon: '📖',
    label: '双栏阅读',
    short: '阅读',
    sub: '1:1 仿官方机考左右分栏卷面 · 荧光笔定位与真伪未提及逻辑训练',
    hint: '🖍️ 在左侧文章拖拽或点击首尾词涂上荧光笔，再点击右侧 TRUE / FALSE / NOT GIVEN 提交',
    showInMobileDock: true,
  },
  {
    id: 'writing',
    group: 'arena',
    icon: '✍️',
    label: '机考写作',
    short: '写作',
    sub: 'Task 1 图表与 Task 2 议论文限时模考 · 考官四维批改与历史作文集',
    hint: '🖥️ 已关闭浏览器自动拼写提示以还原真实考场环境，草稿实时自动保存',
    showInMobileDock: true,
  },
  {
    id: 'speaking',
    group: 'arena',
    icon: '🎙️',
    label: '口语模考',
    short: '口语',
    sub: '8 组高频万能串题卡 · 1 分钟关键词白板 + Part 2 & Part 3 连考录音室',
    hint: '🎧 录音完毕后建议立即回听一遍，重点自查过去时态与句间停顿流利度',
    showInMobileDock: true,
  },
  {
    id: 'sync',
    group: 'arena',
    icon: '✨',
    label: '私教与数据',
    short: '私教',
    sub: 'AI 复盘定制课表 · 扩展题包导入 · 跨设备学习进度迁移备份',
    hint: '🔒 所有练习记录与录音均保存在你的设备本地，支持随时导出备份文件',
    showInMobileDock: true,
  },
];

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
  const [curriculum, setCurriculum] = useState<CurriculumPackV5 | null>(null);
  const [activeTab, setActiveTab] = useState<NavTabId>('curriculum');
  const [initialTrackApplied, setInitialTrackApplied] = useState(false);

  const [fsrsSubView, setFsrsSubView] = useState<'review' | 'catalog' | 'collocations' | 'mistakes'>('review');
  const [plan, setPlan] = useState<StudyPlanRecord | null>(null);
  const [flowStepIdx, setFlowStepIdx] = useState<number | null>(null);
  const [activeFilterTag, setActiveFilterTag] = useState<string | undefined>(undefined);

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
  const listenCount = useLiveQuery(() => db.listeningItems.count(), []) ?? 0;
  const readingVocabCount = useLiveQuery(() => db.readingVocabItems.count(), []) ?? 0;
  const collocCount = useLiveQuery(() => db.collocationItems.count(), []) ?? 0;
  const readCount = useLiveQuery(() => db.readingItems.count(), []) ?? 0;
  const writeCount = useLiveQuery(() => db.writingItems.count(), []) ?? 0;
  const speakCount = useLiveQuery(() => db.speakingItems.count(), []) ?? 0;
  const fsrsTotal = useLiveQuery(() => db.fsrsCards.count(), []) ?? 0;
  const dueCount = useLiveQuery(() => db.fsrsCards.where('due').belowOrEqual(Date.now()).count(), [activeTab]) ?? 0;
  const bookmarkCount = useLiveQuery(() => db.resourceBookmarks.count(), []) ?? 0;

  const soundOn = profile?.soundEnabled !== false;

  useEffect(() => {
    setSoundEnabled(soundOn);
  }, [soundOn]);

  const notify = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 4500);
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
        const [, loadedV5] = await Promise.all([
          bootstrapStarterPackIfNeeded(),
          loadCurriculumPackV5(),
        ]);
        if (mounted) {
          setCurriculum(loadedV5);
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

  // Honor user's preferred track & auto-open Stage 0 Panoramic Guide on first visit
  useEffect(() => {
    if (booting || !profile) return;
    if (!initialTrackApplied) {
      setInitialTrackApplied(true);
      if (profile.preferredTrack === 'arena') {
        setActiveTab('flow');
      } else {
        setActiveTab('curriculum');
      }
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
      }
    };
    window.addEventListener('keydown', onPhysicalKey);
    return () => window.removeEventListener('keydown', onPhysicalKey);
  }, [isTouchDevice]);

  const handleSwitchTopTrack = async (track: 'curriculum' | 'arena') => {
    setFlowStepIdx(null);
    setActiveFilterTag(undefined);
    setActiveTab(track === 'curriculum' ? 'curriculum' : 'flow');
    if (profile) {
      await db.profile.update('singleton', { preferredTrack: track });
    }
  };

  const handleApplyRoadmap = async (roadmap: PersonalizedStudyRoadmap) => {
    if (!curriculum) return;
    const { sampledExemptWords } = await applyRoadmapAndExemptions(roadmap, curriculum.lessons);
    await refreshPlan(true);
    const goArena = roadmap.estimatedBand === '6.5+';
    setActiveTab(goArena ? 'flow' : 'curriculum');
    notify(
      roadmap.mode === 'zero_base_direct'
        ? `🌱 已为你开启零基础五阶带教路线（目标 ${roadmap.targetBand} 分 · 预计 ${roadmap.estimatedWeeksToComplete} 周）！`
        : `🎯 专属方案已生效：从 ${roadmap.entryStageId.replace('stage_', '第')} 阶起步${
            sampledExemptWords > 0 ? `（免修阶段已抽样 ${sampledExemptWords} 个核心拼写词托底）` : ''
          }！`
    );
  };

  const handleTargetPresetChange = async (preset: UserProfileRecord['targetPreset']) => {
    const speed: 1.0 | 1.2 = preset === '6.0' ? 1.0 : 1.2;
    if (profile) {
      await db.profile.update('singleton', { targetPreset: preset, defaultSpeed: speed });
    }
    const nextPlan = await buildOrUpdateDailyPlan();
    setPlan(nextPlan);
    notify(`目标分数已切换为 ${preset}（默认语速 ${speed}x）`);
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
    if (step.module === 'fsrs') setFsrsSubView('review');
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
      notify('🎉 恭喜通关今日全部四节训练！今日学习热力格已点亮！');
    }
  };

  const handleJumpTab = (tab: Exclude<NavTabId, 'flow' | 'curriculum' | 'vault'>, subView?: string) => {
    setFlowStepIdx(null);
    setActiveFilterTag(undefined);
    if (tab === 'fsrs') {
      setFsrsSubView(
        subView === 'catalog' ? 'catalog' : subView === 'collocations' ? 'collocations' : 'review'
      );
    }
    setActiveTab(tab);
  };

  const handleJumpFromCurriculumToArena = (
    mod: NonNullable<InteractiveLesson['arenaJumpModule']> | 'fsrs_review'
  ) => {
    setFlowStepIdx(null);
    setActiveFilterTag(undefined);
    if (mod === 'fsrs_review') {
      setFsrsSubView('review');
      setActiveTab('fsrs');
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

  const currentNav = NAV_ITEMS.find((n) => n.id === activeTab) || NAV_ITEMS[0];
  const totalWordsCount = listenCount + (readingVocabCount || 2750) + collocCount;
  const isGuidedTrackActive = activeTab === 'curriculum' || activeTab === 'vault';

  if (booting) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex items-center justify-center p-6">
        <div className="text-center space-y-2.5">
          <div className="text-2xl font-extrabold">🧭 IELTS Pilot</div>
          <div className="text-xs text-slate-500">正在加载五阶 36 课互动教案与四千词三层词库...</div>
        </div>
      </div>
    );
  }

  if (bootError) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex items-center justify-center p-6">
        <div className="max-w-md rounded-3xl border border-red-500/40 bg-white dark:bg-slate-900 p-6 space-y-3 text-xs">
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

  const guidedNavItems = NAV_ITEMS.filter((x) => x.group === 'guided');
  const arenaNavItems = NAV_ITEMS.filter((x) => x.group === 'arena');
  const mobileDockItems = NAV_ITEMS.filter((x) => x.showInMobileDock);

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <IpadInstallBanner
        isTouchTablet={isTouchDevice}
        isStandalone={isStandalone}
        onNotify={notify}
        onDataRestored={() => void refreshPlan(true)}
      />

      {/* Floating Toast Notification */}
      {toastMsg && (
        <div className="fixed top-4 right-4 z-50 max-w-md rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 px-4 py-3 text-xs shadow-xl flex items-center justify-between gap-3 animate-fade-up">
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

      <div className="flex-1 flex flex-col lg:flex-row max-w-[1400px] w-full mx-auto lg:p-4 gap-0 lg:gap-4">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex lg:w-64 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex-col justify-between shrink-0 shadow-2xs">
          <div className="space-y-4">
            <div className="px-2 py-1 flex items-center justify-between">
              <div>
                <div className="text-base font-extrabold tracking-tight">🧭 IELTS Pilot</div>
                <div className="text-[11px] text-slate-500">五阶互动带教 · 四科全真机考</div>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-blue-600/10 text-blue-600 dark:text-blue-400 text-[11px] font-mono font-bold">
                V5
              </span>
            </div>

            {/* Track A: Guided Curriculum */}
            <div className="space-y-1">
              <div className="px-2.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                🌱 零基础手把手带教
              </div>
              {guidedNavItems.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setFlowStepIdx(null);
                      setActiveFilterTag(undefined);
                      setActiveTab(item.id);
                    }}
                    className={`w-full px-3.5 py-2.5 rounded-2xl text-left text-xs font-bold flex items-center justify-between transition ${
                      active
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="text-sm">{item.icon}</span>
                      <span>{item.label}</span>
                    </span>
                    {item.id === 'vault' && bookmarkCount > 0 && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-mono ${
                          active ? 'bg-white text-blue-700' : 'bg-blue-600/15 text-blue-600 dark:text-blue-400'
                        }`}
                      >
                        {bookmarkCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Track B: Free Practice Arena */}
            <div className="space-y-1 pt-2 border-t border-slate-100 dark:border-slate-800/80">
              <div className="px-2.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                ⚡ 四科自由训练场
              </div>
              {arenaNavItems.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setFlowStepIdx(null);
                      setActiveFilterTag(undefined);
                      if (item.id === 'fsrs') setFsrsSubView('review');
                      setActiveTab(item.id);
                    }}
                    className={`w-full px-3.5 py-2 rounded-2xl text-left text-xs font-bold flex items-center justify-between transition ${
                      active
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="text-sm">{item.icon}</span>
                      <span>{item.label}</span>
                    </span>
                    {item.id === 'fsrs' && dueCount > 0 && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-mono ${
                          active ? 'bg-white text-blue-700' : 'bg-blue-600/15 text-blue-600 dark:text-blue-400'
                        }`}
                      >
                        {dueCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2 text-xs">
            <button
              type="button"
              onClick={() => setStageZeroModal({ open: true, mode: 'guide' })}
              className="w-full px-3 py-2 rounded-2xl border border-blue-500/30 bg-blue-600/6 text-blue-700 dark:text-blue-300 font-extrabold text-left flex items-center justify-between hover:bg-blue-600/12"
            >
              <span>📘 雅思新手指南 & 定级</span>
              <span>→</span>
            </button>

            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">连续打卡</span>
                <strong>🔥 {profile?.streakDays || 1} 天</strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">课程与词库</span>
                <span className="font-mono font-bold text-blue-600 dark:text-blue-400">
                  36 课 · {totalWordsCount.toLocaleString()} 词
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">离线状态</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold">● 全库离线可用</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Stage */}
        <div className="flex-1 min-w-0 flex flex-col justify-between lg:rounded-3xl lg:border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 overflow-hidden">
          <div>
            {/* Clean Top Bar (Zero raw <select>!) */}
            <header className="px-4 sm:px-6 py-3.5 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <h1 className="text-base sm:text-lg font-extrabold truncate">
                  {currentNav.icon} {currentNav.label}
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{currentNav.sub}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                {/* Dual-Track Segmented Switcher */}
                <div className="inline-flex items-center rounded-xl bg-slate-100 dark:bg-slate-800 p-0.5">
                  <button
                    type="button"
                    onClick={() => void handleSwitchTopTrack('curriculum')}
                    className={`px-2.5 py-1 rounded-lg font-extrabold transition ${
                      isGuidedTrackActive
                        ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-2xs'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    🌱 五阶带教
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleSwitchTopTrack('arena')}
                    className={`px-2.5 py-1 rounded-lg font-extrabold transition ${
                      !isGuidedTrackActive
                        ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-2xs'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    ⚡ 自由刷题
                  </button>
                </div>

                {/* Quick Access: Guide & Bookmark Vault */}
                <button
                  type="button"
                  onClick={() => setStageZeroModal({ open: true, mode: 'guide' })}
                  className="px-2.5 py-1.5 rounded-xl border border-blue-500/30 bg-blue-600/6 text-blue-700 dark:text-blue-300 font-bold"
                >
                  📘 指南
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('vault')}
                  className={`px-2.5 py-1.5 rounded-xl border font-bold ${
                    activeTab === 'vault'
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950'
                  }`}
                >
                  🗂️ 资料夹{bookmarkCount > 0 ? ` (${bookmarkCount})` : ''}
                </button>

                {/* Segmented Target Band Pill */}
                <div className="hidden sm:inline-flex items-center rounded-xl bg-slate-100 dark:bg-slate-800 p-0.5">
                  <span className="px-2 text-[11px] text-slate-500">目标</span>
                  {(['6.0', '6.5', '7.0+'] as const).map((band) => (
                    <button
                      key={band}
                      type="button"
                      onClick={() => void handleTargetPresetChange(band)}
                      className={`px-2 py-1 rounded-lg font-bold transition ${
                        (profile?.targetPreset || '6.5') === band
                          ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-2xs'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {band}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => void handleToggleSound()}
                  className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 font-medium"
                  title="开启或关闭打字按键音与过关提示音"
                >
                  {soundOn ? '🔊' : '🔇'}
                </button>

                <button
                  type="button"
                  onClick={() => setUseSoftKeyboard((v) => !v)}
                  className="hidden sm:inline-flex px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 font-medium"
                  title="切换屏幕纯拼写软键盘与物理键盘"
                >
                  {useSoftKeyboard ? '🖐️ 软键' : '⌨️ 实体键'}
                </button>

                <button
                  type="button"
                  onClick={() => setCambridgeOpen(true)}
                  className="px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-bold shadow-2xs"
                >
                  + 记真题错题
                </button>
              </div>
            </header>

            {/* Immersive Flow Runner Progress Strip */}
            {flowStepIdx !== null && plan && (
              <div className="px-4 sm:px-6 py-2.5 bg-blue-600 text-white flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2.5">
                  <span className="px-2 py-0.5 rounded-md bg-white/20 font-mono font-bold">
                    专注连闯 {flowStepIdx + 1} / {plan.playlist.length}
                  </span>
                  <span className="font-bold">{plan.playlist[flowStepIdx]?.title}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleAdvanceFlow()}
                    className="px-3 py-1 rounded-lg bg-white text-blue-700 font-extrabold"
                  >
                    {flowStepIdx + 1 < plan.playlist.length ? '完成本节 · 下一节 →' : '完成今日全部训练 ✓'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFlowStepIdx(null);
                      setActiveTab('flow');
                    }}
                    className="px-2 py-1 text-blue-100 hover:text-white"
                  >
                    暂离
                  </button>
                </div>
              </div>
            )}

            <main className="p-4 sm:p-6 pb-24 lg:pb-6">
              {activeTab === 'curriculum' && curriculum && (
                <CurriculumMapView
                  curriculum={curriculum}
                  profile={profile}
                  dueCount={dueCount}
                  onOpenStageZeroGuide={(mode) => setStageZeroModal({ open: true, mode })}
                  onSwitchToArenaTrack={() => void handleSwitchTopTrack('arena')}
                  onJumpArenaModule={handleJumpFromCurriculumToArena}
                  onNotify={notify}
                />
              )}

              {activeTab === 'vault' && curriculum && (
                <BookmarkVaultView curriculum={curriculum} onNotify={notify} />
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
                  useSoftKeyboard={useSoftKeyboard}
                  onNotify={notify}
                  onAdvanceFlow={flowStepIdx !== null ? () => void handleAdvanceFlow() : undefined}
                />
              )}

              {activeTab === 'listening' && (
                <ListeningView
                  profile={profile}
                  initialFilterTag={activeFilterTag}
                  useSoftKeyboard={useSoftKeyboard}
                  onNotify={notify}
                  onAdvanceFlow={flowStepIdx !== null ? () => void handleAdvanceFlow() : undefined}
                />
              )}

              {activeTab === 'reading' && (
                <ReadingView
                  initialTrapFilter={activeFilterTag}
                  useSoftKeyboard={useSoftKeyboard}
                  onNotify={notify}
                  onAdvanceFlow={flowStepIdx !== null ? () => void handleAdvanceFlow() : undefined}
                />
              )}

              {activeTab === 'writing' && (
                <WritingView
                  initialTaskType={activeFilterTag === 'task2' ? 'task2' : 'task1'}
                  onNotify={notify}
                  onCompleteFlow={flowStepIdx !== null ? () => void handleAdvanceFlow() : undefined}
                />
              )}

              {activeTab === 'speaking' && (
                <SpeakingView
                  onNotify={notify}
                  onCompleteFlow={flowStepIdx !== null ? () => void handleAdvanceFlow() : undefined}
                />
              )}

              {activeTab === 'sync' && (
                <SyncSettingsView onNotify={notify} onPlanUpdated={() => void refreshPlan(false)} />
              )}
            </main>
          </div>

          <footer className="hidden lg:flex px-6 py-2.5 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 items-center justify-between text-xs text-slate-400">
            <span>{currentNav.hint}</span>
            <span>IELTS Pilot V5 · 五阶互动带教 & 四科全功能离线系统</span>
          </footer>
        </div>
      </div>

      {/* Tablet / Mobile Bottom Dock */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 px-1.5 py-1.5">
        <div className="grid grid-cols-8 gap-1 max-w-2xl mx-auto">
          {mobileDockItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setFlowStepIdx(null);
                  setActiveFilterTag(undefined);
                  if (item.id === 'fsrs') setFsrsSubView('review');
                  setActiveTab(item.id);
                }}
                className={`py-1.5 px-0.5 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition ${
                  active ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <span className="text-sm leading-none">{item.icon}</span>
                <span className="truncate max-w-full">{item.short}</span>
              </button>
            );
          })}
        </div>
      </nav>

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
