import React, { Suspense, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  AlertTriangle,
  ArrowRight,
  BookMarked,
  BookOpen,
  Calendar,
  Check,
  Clock,
  FileText,
  Flame,
  Headphones,
  Layers,
  Lock,
  Mic,
  PenLine,
  Pin,
  RefreshCw,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Stethoscope,
  Tv,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { lazyWithRetry } from '../app/lazyWithRetry';
import { navigateHash } from '../app/Router';
import {
  db,
  getStudyDayKey,
  hydrateProfileV9Defaults,
  isFlowStepCompleted,
} from '../db/db';
import { getTrackDescriptor } from '../tracks/registry';
import { isWithinFirstDayTomorrowPreviewWindow } from '../engine/firstDayFlow';
import { humanizePlannerText } from '../engine/localPlannerL0';
import type {
  BenchmarkTrackId,
  PlanConfigurableModuleId,
  PlaylistStep,
  StudyPlanRecord,
  UserProfileRecord,
} from '../types/pack';

interface Day1MissionStripProps {
  profile?: UserProfileRecord;
  firstTaskCompleted: boolean;
  onOpenGuide?: () => void;
  onOpenQuickAuth?: () => void;
}

const Day1MissionStrip = lazyWithRetry<React.ComponentType<Day1MissionStripProps>>(() =>
  import('../features/onboarding/Day1MissionStrip').then((m) => ({
    default: m.Day1MissionStrip || m.default,
  }))
);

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
  onNotify?: (msg: string) => void;
}

interface StepVisualMeta {
  Icon: React.ComponentType<{ className?: string }>;
  badgeCls: string;
  ctaLabel: string;
}

const NEUTRAL_MODULE_BADGE_CLS =
  'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
const AI_OUTPUT_MODULE_BADGE_CLS =
  'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300';

const STEP_VISUAL_META: Record<PlaylistStep['module'], StepVisualMeta> = {
  fsrs: {
    Icon: Layers,
    badgeCls: 'bg-blue-500/12 text-blue-700 dark:text-blue-300',
    ctaLabel: '立即复习',
  },
  vocab_screener: {
    Icon: BookOpen,
    badgeCls: NEUTRAL_MODULE_BADGE_CLS,
    ctaLabel: '开始筛词',
  },
  clinic: {
    Icon: Stethoscope,
    badgeCls: NEUTRAL_MODULE_BADGE_CLS,
    ctaLabel: '开始专项',
  },
  sentences100: {
    Icon: FileText,
    badgeCls: NEUTRAL_MODULE_BADGE_CLS,
    ctaLabel: '开始拆句',
  },
  sentence_builder: {
    Icon: PenLine,
    badgeCls: AI_OUTPUT_MODULE_BADGE_CLS,
    ctaLabel: '开始造句',
  },
  immersion_library: {
    Icon: BookMarked,
    badgeCls: NEUTRAL_MODULE_BADGE_CLS,
    ctaLabel: '进入精读',
  },
  fausa: {
    Icon: Tv,
    badgeCls: NEUTRAL_MODULE_BADGE_CLS,
    ctaLabel: '进入剧场',
  },
  listening: {
    Icon: Headphones,
    badgeCls: NEUTRAL_MODULE_BADGE_CLS,
    ctaLabel: '开始听写',
  },
  reading: {
    Icon: BookOpen,
    badgeCls: NEUTRAL_MODULE_BADGE_CLS,
    ctaLabel: '开始阅读',
  },
  writing: {
    Icon: PenLine,
    badgeCls: AI_OUTPUT_MODULE_BADGE_CLS,
    ctaLabel: '开始写作',
  },
  speaking: {
    Icon: Mic,
    badgeCls: AI_OUTPUT_MODULE_BADGE_CLS,
    ctaLabel: '开始口语',
  },
  paraphrase: {
    Icon: Sparkles,
    badgeCls: 'bg-amber-500/12 text-amber-700 dark:text-amber-300',
    ctaLabel: '立即开始',
  },
};

export interface PoolModuleItem {
  id: PlanConfigurableModuleId;
  label: string;
  desc: string;
  isOutput?: boolean;
}

const FOUNDATION_POOL_ITEMS: readonly PoolModuleItem[] = [
  { id: 'vocab_screener', label: '分级词库与快速筛词', desc: '跳过熟词，生词入复习本' },
  { id: 'clinic', label: '发音、拼写与语法专项', desc: '音标、拼写规则与语法诊所' },
  { id: 'sentences100', label: '100 句长难句拆解', desc: '划主干、遮原句汉译英回译' },
  {
    id: 'sentence_builder',
    label: '核心微造句',
    desc: '看中文写英文，强化主动句型输出',
    isOutput: true,
  },
  { id: 'immersion_library', label: '精选精读库', desc: '按档位推荐 A2–C1 短文精听精读' },
  { id: 'fausa', label: '《走遍美国》情景剧场', desc: '生活对话精听与跟读输入' },
];

const IELTS_POOL_ITEMS: readonly PoolModuleItem[] = [
  { id: 'listening', label: '雅思听力听写', desc: '三档进阶听写与高频错因扫雷' },
  { id: 'reading', label: '雅思阅读 TFNG', desc: '先点证据句再判断，专克脑补陷阱' },
  { id: 'writing', label: '雅思写作大小作文', desc: '奇偶日轮换 Task 1 / Task 2', isOutput: true },
  { id: 'speaking', label: '雅思口语 Part 1~3', desc: '母题录音与语速停顿检查', isOutput: true },
];

export function buildTrackContentPoolItems(
  trackId: BenchmarkTrackId
): readonly PoolModuleItem[] {
  if (trackId === 'ielts') return IELTS_POOL_ITEMS;
  const track = getTrackDescriptor(trackId);
  const skillLabel = (skillId: 'listening' | 'reading' | 'writing' | 'speaking', fallback: string) =>
    `${track.navLabelZh} · ${track.skills.find((s) => s.skillId === skillId)?.labelZh || fallback}`;

  if (trackId === 'general') {
    return [
      {
        id: 'listening',
        label: skillLabel('listening', '多场景精听'),
        desc: '生活服务与职场会议真实语流信息捕捉',
      },
      {
        id: 'reading',
        label: skillLabel('reading', '外刊与纪实阅读'),
        desc: '外刊报道与工作文档证据定位与深度理解',
      },
      {
        id: 'writing',
        label: skillLabel('writing', '职场邮件与实用写作'),
        desc: '职场沟通邮件与结构化表达 + 逐句修改',
        isOutput: true,
      },
      {
        id: 'speaking',
        label: skillLabel('speaking', '汇报与情景沟通'),
        desc: '2 分钟工作进展汇报与情景沟通录音自检',
        isOutput: true,
      },
    ];
  }

  return [
    {
      id: 'listening',
      label: skillLabel('listening', '听力'),
      desc:
        trackId === 'cet6'
          ? '长对话、篇章与学术讲座关键事实抓取'
          : '短篇新闻、长对话与短文关键事实抓取',
    },
    {
      id: 'reading',
      label: skillLabel('reading', '阅读'),
      desc: '15 选 10 词性预判、长篇段落匹配与仔细阅读定位',
    },
    {
      id: 'writing',
      label: skillLabel('writing', '写作'),
      desc:
        trackId === 'cet6'
          ? '议论文与哲理评论写作 + 段落汉译英联动修改'
          : '应用文书信与提纲写作 + 段落汉译英联动修改',
      isOutput: true,
    },
    {
      id: 'speaking',
      label: skillLabel('speaking', '口语'),
      desc: '校园与社会话题陈述、问答录音与流利度自检',
      isOutput: true,
    },
  ];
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
  onRefreshL0Plan,
  onNotify,
}) => {
  const [poolPanelOpen, setPoolPanelOpen] = useState(false);
  const [savingPool, setSavingPool] = useState(false);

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

  const hydratedProfile = useMemo(() => hydrateProfileV9Defaults(profile), [profile]);
  const activeTrack = useMemo(
    () => getTrackDescriptor(hydratedProfile.activeTrackId || 'ielts'),
    [hydratedProfile.activeTrackId]
  );
  const trackPoolItems = useMemo(
    () => buildTrackContentPoolItems(activeTrack.trackId),
    [activeTrack.trackId]
  );

  const daysUntilExam = useMemo(() => {
    const rawExamDate =
      hydratedProfile.enrolledTracks?.[activeTrack.trackId]?.examDate || profile?.examDate;
    if (!activeTrack.hasExamCountdown || !rawExamDate) return null;
    const target = new Date(rawExamDate + 'T09:00:00');
    return Math.ceil((target.getTime() - Date.now()) / (24 * 3600 * 1000));
  }, [activeTrack.hasExamCountdown, activeTrack.trackId, hydratedProfile.enrolledTracks, profile?.examDate]);

  const mutedList = useMemo(
    () => profile?.mutedPlanModules || [],
    [profile?.mutedPlanModules]
  );
  const mutedSet = useMemo(() => new Set<PlanConfigurableModuleId>(mutedList), [mutedList]);
  const pinnedModule = profile?.pinnedPlanModule;
  const isPureEnglish = activeTrack.trackId === 'general' || Boolean(profile?.pureEnglishMode);

  const missingActiveOutput = isPureEnglish
    ? mutedSet.has('sentence_builder')
    : mutedSet.has('sentence_builder') && mutedSet.has('writing') && mutedSet.has('speaking');

  const hasCustomPool = mutedList.length > 0 || Boolean(pinnedModule);

  const persistPoolPrefs = async (
    nextMuted: PlanConfigurableModuleId[],
    nextPinned: PlanConfigurableModuleId | undefined,
    toastText?: string,
    nextPinnedAtDayKey?: string
  ) => {
    setSavingPool(true);
    try {
      await db.profile.update('singleton', {
        mutedPlanModules: nextMuted,
        pinnedPlanModule: nextPinned,
        pinnedAtDayKey: nextPinned
          ? (nextPinnedAtDayKey ?? profile?.pinnedAtDayKey ?? getStudyDayKey())
          : undefined,
      });
      onRefreshL0Plan();
      if (toastText && onNotify) onNotify(toastText);
    } finally {
      setSavingPool(false);
    }
  };

  const handleToggleMute = (modId: PlanConfigurableModuleId) => {
    const nextMuted = mutedSet.has(modId)
      ? mutedList.filter((id) => id !== modId)
      : [...mutedList, modId];
    const nextPinned = !mutedSet.has(modId) && pinnedModule === modId ? undefined : pinnedModule;
    void persistPoolPrefs(nextMuted, nextPinned);
  };

  const handleTogglePin = (modId: PlanConfigurableModuleId) => {
    if (mutedSet.has(modId)) return;
    const nextPinned = pinnedModule === modId ? undefined : modId;
    void persistPoolPrefs(
      mutedList,
      nextPinned,
      undefined,
      nextPinned ? getStudyDayKey() : undefined
    );
  };

  const handleResetPoolDefaults = () => {
    void persistPoolPrefs([], undefined, '已恢复默认每日排课内容池', undefined);
  };

  if (!plan) {
    return <div className="p-12 text-center text-sm text-slate-500">正在生成今日整块学习清单...</div>;
  }

  const mainSteps = plan.playlist.filter((s) => !s.isRemediation);
  const remediationStep = plan.playlist.find((s) => s.isRemediation) || null;
  const totalMinutes = mainSteps.reduce((acc, s) => acc + s.estimatedMinutes, 0);
  const doneStepsCount = mainSteps.filter((s) =>
    isFlowStepCompleted(s, todayCompletedSteps)
  ).length;
  const firstUnfinishedIdx = mainSteps.findIndex(
    (s) => !isFlowStepCompleted(s, todayCompletedSteps)
  );
  const progressPct = Math.round((doneStepsCount / Math.max(1, mainSteps.length)) * 100);

  const renderPoolRow = (item: PoolModuleItem, disabledByPureMode = false) => {
    const isMuted = mutedSet.has(item.id);
    const isPinned = pinnedModule === item.id && !isMuted && !disabledByPureMode;

    return (
      <div
        key={item.id}
        data-pool-module={item.id}
        className={`flex flex-wrap items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl border text-xs transition ${
          disabledByPureMode
            ? 'border-slate-200/70 dark:border-slate-800/70 bg-slate-50/70 dark:bg-slate-900/40 opacity-55'
            : isMuted
              ? 'border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 text-slate-400'
              : isPinned
                ? 'border-blue-500/45 bg-blue-50/50 dark:bg-blue-950/20'
                : 'border-[var(--border-hairline)] bg-[var(--surface-card)]'
        }`}
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5 font-bold text-slate-800 dark:text-slate-100">
            <span className={isMuted && !disabledByPureMode ? 'line-through text-slate-400' : ''}>
              {item.label}
            </span>
            {item.isOutput && (
              <span className="px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 text-[10px] font-bold">
                主动输出
              </span>
            )}
            {isPinned && (
              <span className="px-1.5 py-0.5 rounded bg-blue-600/15 text-blue-700 dark:text-blue-300 text-[10px] font-bold inline-flex items-center gap-1">
                <Pin className="w-2.5 h-2.5" />
                <span>本周主攻</span>
              </span>
            )}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{item.desc}</div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            disabled={disabledByPureMode || isMuted || savingPool}
            onClick={() => handleTogglePin(item.id)}
            aria-pressed={isPinned}
            title={isPinned ? '点击取消本周主攻' : '隔天优先排入当日核心整块'}
            className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold inline-flex items-center gap-1 transition disabled:opacity-40 disabled:cursor-not-allowed ${
              isPinned
                ? 'border-blue-500/50 bg-blue-600/12 text-blue-700 dark:text-blue-300'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-blue-500'
            }`}
          >
            <Pin className="w-3 h-3" />
            <span>{isPinned ? '已设主攻' : '设为本周主攻'}</span>
          </button>

          <button
            type="button"
            disabled={disabledByPureMode || savingPool}
            onClick={() => handleToggleMute(item.id)}
            aria-pressed={!isMuted}
            className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold inline-flex items-center gap-1 transition disabled:opacity-40 disabled:cursor-not-allowed ${
              isMuted
                ? 'border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-500'
                : 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/15'
            }`}
          >
            {isMuted ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
            <span>{isMuted ? '已静音' : '已开启'}</span>
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full max-w-5xl xl:max-w-6xl mx-auto space-y-4">
      {/* Primary Focus Header Card */}
      <div className="p-5 sm:p-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] shadow-[var(--shadow-card)] space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-600/10 text-blue-600 dark:text-blue-400 font-semibold">
                <Clock className="w-3.5 h-3.5 shrink-0" />
                <span>今日预计 {totalMinutes} 分钟</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>连续 {streakDays} 天</span>
              </span>
              <span>· 已达标专项 {masteredAtomsCount} 项</span>
              {liveDueCount > 0 && (
                <span className="text-blue-600 dark:text-blue-400 font-semibold">
                  · 到期复习 {liveDueCount} 张{liveDueConceptCount > 0 ? `（含 ${liveDueConceptCount} 巩固卡）` : ''}
                </span>
              )}
              {daysUntilExam !== null && daysUntilExam > 0 && (
                <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                  <Calendar className="w-3.5 h-3.5 shrink-0" />
                  <span>距目标考期 {daysUntilExam} 天</span>
                </span>
              )}
            </div>

            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {humanizePlannerText(plan.headline)}
            </h1>
            <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">
              {humanizePlannerText(plan.summary)}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setPoolPanelOpen((v) => !v)}
              aria-expanded={poolPanelOpen}
              data-toggle-content-pool="true"
              className={`px-3.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition ${
                poolPanelOpen || hasCustomPool
                  ? 'border-blue-500/45 bg-blue-600/10 text-blue-700 dark:text-blue-300'
                  : 'border-slate-200 dark:border-slate-700 hover:border-blue-500/60 text-slate-700 dark:text-slate-200'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>定制课表</span>
              {hasCustomPool && (
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400" />
              )}
            </button>
          </div>
        </div>

        {/* Collapsible Content Pool & Schedule Customization Drawer (default collapsed) */}
        {poolPanelOpen && (
          <div
            data-content-pool-panel="true"
            className="p-4 sm:p-5 rounded-2xl bg-[var(--surface-inset)] space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">
                  定制今日课表与内容池
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  按需静音暂不练习的模块，或置顶 1 项「本周主攻」（隔天优先排入核心整块），也可一键重新排课。
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  data-force-rebuild-plan="true"
                  onClick={() => {
                    onRefreshL0Plan();
                    onNotify?.('已重新生成今日清单！');
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-[var(--surface-card)] text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-500 inline-flex items-center gap-1 transition"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>重新生成今日清单</span>
                </button>
                <button
                  type="button"
                  disabled={!hasCustomPool || savingPool}
                  onClick={handleResetPoolDefaults}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-[var(--surface-card)] text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:border-blue-500 inline-flex items-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>一键恢复默认</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPoolPanelOpen(false)}
                  aria-label="收起内容池面板"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 dark:hover:bg-slate-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Locked FSRS Row */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-blue-500/10 text-xs">
              <div className="flex items-center gap-2 font-semibold text-blue-900 dark:text-blue-200">
                <Lock className="w-3.5 h-3.5 shrink-0" />
                <span>FSRS 记忆复习</span>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-blue-600/15 text-blue-700 dark:text-blue-300 text-[11px] font-semibold">
                核心防线 · 固定开启
              </span>
            </div>

            {/* Gentle Output Guardrail (Non-Blocking) */}
            {missingActiveOutput && (
              <div
                data-output-guardrail-warning="true"
                className="flex items-start gap-2 px-3 py-2.5 rounded-xl bg-amber-500/12 text-xs text-amber-900 dark:text-amber-200"
              >
                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <span>
                  当前计划缺少主动输出训练，建议至少保留 1 项（如核心微造句）避免哑巴英语
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Foundation 6 */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  英语基础（6 项）
                </div>
                <div className="space-y-1.5">
                  {FOUNDATION_POOL_ITEMS.map((item) => renderPoolRow(item, false))}
                </div>
              </div>

              {/* Active Track 4 */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    {activeTrack.navLabelZh}（4 项）
                  </span>
                  {isPureEnglish && (
                    <span className="text-[11px] font-medium text-amber-700 dark:text-amber-300">
                      综合日常标尺下专注通用输入与微造句输出
                    </span>
                  )}
                </div>
                <div className="space-y-1.5">
                  {trackPoolItems.map((item) => renderPoolRow(item, isPureEnglish))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Single-Line Progress Trajectory Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-100 dark:border-slate-800/80">
          <div className="flex-1 min-w-[200px] space-y-1.5">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              <span>今日完成度 {doneStepsCount} / {mainSteps.length}</span>
              <span className="font-mono font-semibold">{progressPct}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-[var(--surface-inset)] overflow-hidden">
              <div className="h-full bg-blue-600 transition-all" style={{ width: `${progressPct}%` }} />
            </div>
          </div>
          {firstUnfinishedIdx === -1 && mainSteps.length > 0 && (
            <span className="px-3 py-1.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0">
              <Check className="w-3.5 h-3.5" />
              <span>今日主线已全部达成</span>
            </span>
          )}
        </div>
      </div>

      {/* Single-Focus Stream Task List */}
      <div className="space-y-2.5">
        {mainSteps.map((step, idx) => {
          const done = isFlowStepCompleted(step, todayCompletedSteps);
          const isFocusStep = !done && idx === firstUnfinishedIdx;
          const visual = STEP_VISUAL_META[step.module] || STEP_VISUAL_META.fsrs;
          const StepIcon = visual.Icon;
          const cleanTitle = humanizePlannerText(step.title);

          if (done) {
            return (
              <div
                key={step.stepId}
                data-flow-step-state="done"
                className="px-4 py-2.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-card)] flex items-center justify-between gap-3 transition"
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <span className="w-6 h-6 rounded-lg bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5 stroke-[2.2]" />
                  </span>
                  <span
                    className="text-sm font-semibold text-slate-700 dark:text-slate-200 truncate"
                    title={cleanTitle}
                  >
                    {cleanTitle}
                  </span>
                  <span className="text-xs text-slate-400 font-mono tabular-nums shrink-0">
                    {step.estimatedMinutes} 分钟
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onStartStep(step, idx)}
                  className="px-2.5 py-1 rounded-lg border border-transparent hover:border-slate-200 dark:hover:border-slate-700 hover:bg-[var(--surface-inset)] text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 inline-flex items-center gap-1 shrink-0 transition"
                >
                  <span>再练一遍</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            );
          }

          return (
            <div
              key={step.stepId}
              data-flow-step-state={isFocusStep ? 'focus' : 'queued'}
              className={`rounded-2xl bg-[var(--surface-card)] flex flex-wrap items-center justify-between gap-4 transition ${
                isFocusStep
                  ? 'p-5 sm:p-6 border border-blue-500/45 shadow-[var(--shadow-focus)]'
                  : 'p-4 sm:p-5 border border-[var(--border-hairline)] shadow-[var(--shadow-card)]'
              }`}
            >
              <div className="flex items-start gap-3.5 min-w-0 flex-1">
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 font-mono tabular-nums text-xs font-bold ${
                    isFocusStep
                      ? 'bg-blue-600/12 text-blue-700 dark:text-blue-300'
                      : 'bg-[var(--surface-inset)] text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {idx + 1}
                </div>
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs tabular-nums">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-semibold ${
                        isFocusStep
                          ? 'bg-blue-500/12 text-blue-700 dark:text-blue-300'
                          : visual.badgeCls
                      }`}
                    >
                      <StepIcon className="w-3.5 h-3.5 stroke-[1.85]" />
                      <span>{step.badge}</span>
                    </span>
                    {isFocusStep && (
                      <span className="text-blue-600 dark:text-blue-400 font-semibold">
                        当前焦点
                      </span>
                    )}
                    <span className="text-slate-400 font-mono">约 {step.estimatedMinutes} 分钟</span>
                  </div>
                  <div className="text-base font-bold text-slate-900 dark:text-white">
                    {cleanTitle}
                  </div>
                  <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">
                    {humanizePlannerText(step.description)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onStartStep(step, idx)}
                className={
                  isFocusStep
                    ? 'px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center gap-1.5 shrink-0 shadow-2xs transition'
                    : 'px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[var(--surface-card)] hover:border-blue-500/50 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 transition'
                }
              >
                <span>{visual.ctaLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>

      {/* 72h Day-1 Exploration Strip (placed strictly below primary task stream) */}
      <Suspense fallback={null}>
        <Day1MissionStrip
          profile={profile}
          firstTaskCompleted={doneStepsCount >= 1}
          onOpenGuide={() => navigateHash('#/me/guide')}
        />
      </Suspense>

      {/* Optional Non-Intrusive Remediation Slot (Max 1 / <= 5m, ADR-07 with 7-day mute) */}
      {remediationStep && (
        <div
          data-remediation-banner="true"
          className="p-4 rounded-2xl border border-dashed border-amber-500/45 bg-amber-50/45 dark:bg-amber-950/15 flex flex-wrap items-center justify-between gap-3 text-xs"
        >
          <div className="space-y-1 flex-1 min-w-[220px]">
            <div className="font-bold text-amber-900 dark:text-amber-200 flex items-center gap-1.5 tabular-nums">
              <Stethoscope className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>
                {remediationStep.title}（{remediationStep.estimatedMinutes} 分钟 · 可选补漏位）
              </span>
            </div>
            <div className="text-sm leading-6 text-slate-600 dark:text-slate-300">
              {remediationStep.description}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onDismissRemediation && (
              <button
                type="button"
                onClick={() => onDismissRemediation(remediationStep)}
                className="px-3 py-2 rounded-xl border border-amber-500/30 text-amber-900 dark:text-amber-200 hover:bg-amber-500/10 font-semibold transition"
              >
                暂不需要（7天冷却）
              </button>
            )}
            <button
              type="button"
              onClick={() => onStartStep(remediationStep, mainSteps.length)}
              className="px-3.5 py-2 rounded-xl border border-amber-600/45 bg-amber-500/15 hover:bg-amber-500/25 text-amber-950 dark:text-amber-100 font-semibold inline-flex items-center gap-1 transition"
            >
              <span>{remediationStep.module === 'paraphrase' ? '去同义替换网' : '顺手扫雷'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* First-Day Tomorrow Preview Banner */}
      {isWithinFirstDayTomorrowPreviewWindow(profile) && (
        <div className="p-4 rounded-2xl bg-[var(--surface-inset)] text-xs sm:text-sm leading-6 text-slate-600 dark:text-slate-300 flex items-center gap-2 tabular-nums">
          <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
          <span>
            明日节奏预告：系统已为你锁定每日 {profile?.dailyMinutes || 30} 分钟防碎片计划，预计明日到期复习{' '}
            <strong>{tomorrowDueCount ?? liveDueCount}</strong> 张卡。
          </span>
        </div>
      )}
    </div>
  );
};
