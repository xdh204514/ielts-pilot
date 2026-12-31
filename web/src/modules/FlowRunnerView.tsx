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
import { HydraulicCollapse, LiquidMorphBox } from '../components/FluidMotion';
import {
  buildFlowStepId,
  db,
  firstUnfinishedStage,
  getStudyDayKey,
  hydrateProfileV9Defaults,
  isFlowStepCompleted,
} from '../db/db';
import { resolveAtomRouteTarget } from '../engine/courseCatalogResolver';
import { getTrackDescriptor } from '../tracks/registry';
import { isWithinFirstDayTomorrowPreviewWindow } from '../engine/firstDayFlow';
import {
  humanizePlannerText,
  resolveCanonicalFourStageAtomId,
} from '../engine/localPlannerL0';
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
  Icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;
  isAiOutput?: boolean;
  ctaLabel: string;
}

const STEP_VISUAL_META: Record<PlaylistStep['module'], StepVisualMeta> = {
  fsrs: {
    Icon: Layers,
    ctaLabel: '立即复习',
  },
  vocab_screener: {
    Icon: BookOpen,
    ctaLabel: '开始筛词',
  },
  clinic: {
    Icon: Stethoscope,
    ctaLabel: '开始专项',
  },
  sentences100: {
    Icon: FileText,
    ctaLabel: '开始拆句',
  },
  sentence_builder: {
    Icon: PenLine,
    isAiOutput: true,
    ctaLabel: '开始造句',
  },
  immersion_library: {
    Icon: BookMarked,
    ctaLabel: '进入精读',
  },
  fausa: {
    Icon: Tv,
    ctaLabel: '进入剧场',
  },
  listening: {
    Icon: Headphones,
    ctaLabel: '开始听写',
  },
  reading: {
    Icon: BookOpen,
    ctaLabel: '开始阅读',
  },
  writing: {
    Icon: PenLine,
    isAiOutput: true,
    ctaLabel: '开始写作',
  },
  speaking: {
    Icon: Mic,
    isAiOutput: true,
    ctaLabel: '开始口语',
  },
  paraphrase: {
    Icon: Sparkles,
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
  onGoFoundation,
  onGoIelts,
  onGoMe,
  onRefreshL0Plan,
  onNotify,
}) => {
  const [poolPanelOpen, setPoolPanelOpen] = useState(false);
  const [savingPool, setSavingPool] = useState(false);

  const activityRows = useLiveQuery(() => db.dailyActivity.toArray(), []);
  const liveAtomRows = useLiveQuery(() => db.atomProgress.toArray(), []) ?? [];
  const liveDueRemediationCards =
    useLiveQuery(async () => {
      const now = Date.now();
      const due = await db.fsrsCards.where('due').belowOrEqual(now).toArray();
      return due.filter(
        (c) =>
          Boolean(c.snapshot?.remediationRoute?.targetHash) &&
          ((c.lapses ?? 0) >= 2 ||
            (c.consecutiveWrongCount ?? 0) >= 2 ||
            (c.totalWrongCount ?? 0) >= 2)
      );
    }, []) ?? [];

  const liveAtomMap = useMemo(
    () => new Map(liveAtomRows.map((a) => [a.atomId, a])),
    [liveAtomRows]
  );
  const masteredAtomsCount = useMemo(
    () =>
      liveAtomRows.filter(
        (a) =>
          !a.atomId.startsWith('atom:ielts:') &&
          (a.status === 'mastered' || a.status === 'exempt_by_cat')
      ).length,
    [liveAtomRows]
  );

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
    return (
      <div className="p-12 text-center text-sm text-[var(--ink-muted)]">
        正在生成今日整块学习清单...
      </div>
    );
  }

  const rawMainSteps = plan.playlist.filter((s) => !s.isRemediation);
  const mainSteps = rawMainSteps.map((s) => {
    if (s.module !== 'clinic' || !s.atomId) return s;
    const canonicalAtomId = resolveCanonicalFourStageAtomId(s.atomId);
    if (!canonicalAtomId) return s;
    const liveRec = liveAtomMap.get(canonicalAtomId) || liveAtomMap.get(s.atomId);
    const liveMask = (liveRec?.completedStagesMask ?? 0) & 0b1111;
    const isAllFourDone =
      liveMask === 0b1111 ||
      liveRec?.status === 'mastered' ||
      liveRec?.status === 'exempt_by_cat';
    const liveStage: 1 | 2 | 3 | 4 = isAllFourDone ? 4 : firstUnfinishedStage(liveMask);
    const target = resolveAtomRouteTarget(canonicalAtomId, liveStage);
    const targetHash = target
      ? target.hash.startsWith('#/foundation/')
        ? `${target.hash}&from=today`
        : target.hash
      : s.targetHash;
    const cleanBaseBadge = s.badge.replace(/\s*·\s*Stage\s*[1-4]\s*\/\s*4（约\s*6\s*分钟）/g, '');
    return {
      ...s,
      stepId: isAllFourDone
        ? buildFlowStepId('clinic', todayKey, canonicalAtomId)
        : buildFlowStepId('clinic', todayKey, {
            atomId: canonicalAtomId,
            stageIndex: liveStage,
          }),
      stageIndex: liveStage,
      targetHash,
      badge: isAllFourDone
        ? `${cleanBaseBadge} · 全 4 阶已达标`
        : `${cleanBaseBadge} · Stage ${liveStage} / 4（约 6 分钟）`,
    };
  });

  const liveFsrsRemediationStep: PlaylistStep | null = (() => {
    const now = Date.now();
    const candidate = [...liveDueRemediationCards]
      .filter((c) => {
        const route = c.snapshot.remediationRoute;
        if (!route?.targetHash) return false;
        if (
          isPureEnglish &&
          (route.targetHash.includes('/benchmark/ielts/') ||
            Boolean(route.atomId?.startsWith('atom:ielts:')))
        ) {
          return false;
        }
        if (route.atomId) {
          const cd = liveAtomMap.get(route.atomId)?.cooldownUntil ?? 0;
          if (cd > now) return false;
        }
        return true;
      })
      .sort(
        (a, b) =>
          Math.max(b.lapses ?? 0, b.consecutiveWrongCount ?? 0, b.totalWrongCount ?? 0) -
          Math.max(a.lapses ?? 0, a.consecutiveWrongCount ?? 0, a.totalWrongCount ?? 0)
      )[0];
    if (!candidate || !candidate.snapshot.remediationRoute) return null;
    const route = candidate.snapshot.remediationRoute;
    const wrongSignal = Math.max(
      candidate.lapses ?? 0,
      candidate.consecutiveWrongCount ?? 0,
      candidate.totalWrongCount ?? 0
    );
    const stageNo = route.stageIndex ?? 2;
    return {
      stepId: buildFlowStepId('clinic', todayKey, {
        atomId: route.atomId,
        isRemediation: true,
        remediationCardId: candidate.cardId,
      }),
      module: 'clinic',
      badge: '概念回炉 · 5 分钟',
      title: route.labelZh || `概念切片回炉：${route.unitId} Stage ${stageNo} / 4`,
      description: `到期复习卡「${candidate.snapshot.word}」累计答错 ${wrongSignal} 次，建议先花 5 分钟回看 ${route.unitId} 第 ${stageNo} 阶机制切片再继续刷卡。`,
      targetCount: 1,
      atomId: route.atomId,
      stageIndex: stageNo,
      targetHash: route.targetHash,
      estimatedMinutes: 5,
      isRemediation: true,
    };
  })();

  const remediationStep =
    plan.playlist.find((s) => s.isRemediation) || liveFsrsRemediationStep;
  const totalMinutes = mainSteps.reduce((acc, s) => acc + s.estimatedMinutes, 0);
  const isMainStepDone = (s: PlaylistStep) => {
    if (isFlowStepCompleted(s, todayCompletedSteps)) return true;
    if (s.module === 'clinic' && s.atomId) {
      const canonical = resolveCanonicalFourStageAtomId(s.atomId);
      if (canonical) {
        const rec = liveAtomMap.get(canonical);
        if (rec && ((rec.completedStagesMask ?? 0) & 0b1111) === 0b1111) return true;
      }
    }
    return false;
  };
  const doneStepsCount = mainSteps.filter(isMainStepDone).length;
  const firstUnfinishedIdx = mainSteps.findIndex((s) => !isMainStepDone(s));
  const progressPct = Math.round((doneStepsCount / Math.max(1, mainSteps.length)) * 100);

  const indexedMainSteps = mainSteps.map((step, idx) => ({
    step,
    idx,
    done: isMainStepDone(step),
  }));
  const focusEntry =
    firstUnfinishedIdx >= 0 ? indexedMainSteps[firstUnfinishedIdx] : null;
  const agendaEntries = (
    firstUnfinishedIdx >= 0
      ? indexedMainSteps.filter((_, i) => i !== firstUnfinishedIdx)
      : [...indexedMainSteps]
  ).sort((a, b) => Number(a.done) - Number(b.done) || a.idx - b.idx);

  const renderPoolRow = (item: PoolModuleItem, disabledByPureMode = false) => {
    const isMuted = mutedSet.has(item.id);
    const isPinned = pinnedModule === item.id && !isMuted && !disabledByPureMode;

    return (
      <div
        key={item.id}
        data-pool-module={item.id}
        className={`flex flex-wrap items-center justify-between gap-3 py-3 text-xs transition ${
          disabledByPureMode
            ? 'opacity-50'
            : isMuted
              ? 'text-[var(--ink-muted)]'
              : 'text-[var(--ink-primary)]'
        }`}
      >
        <div className="min-w-0 flex-1 space-y-0.5">
          <div className="flex flex-wrap items-center gap-1.5 font-medium text-[var(--ink-primary)]">
            <span
              className={
                isMuted && !disabledByPureMode
                  ? 'line-through text-[var(--ink-muted)]'
                  : ''
              }
            >
              {item.label}
            </span>
            {item.isOutput && (
              <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] text-xs font-medium">
                主动输出
              </span>
            )}
            {isPinned && (
              <span className="px-2 py-0.5 rounded-md bg-[var(--brand-subtle)] text-[var(--brand-text)] text-xs font-medium inline-flex items-center gap-1">
                <Pin className="w-3 h-3 stroke-[1.75]" aria-hidden="true" />
                <span>本周主攻</span>
              </span>
            )}
          </div>
          <div className="text-xs text-[var(--ink-secondary)]">{item.desc}</div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            disabled={disabledByPureMode || isMuted || savingPool}
            onClick={() => handleTogglePin(item.id)}
            aria-pressed={isPinned}
            title={isPinned ? '点击取消本周主攻' : '隔天优先排入当日核心整块'}
            className={`min-h-[34px] px-2.5 py-1.5 rounded-[10px] border text-xs font-medium inline-flex items-center gap-1 transition disabled:opacity-40 disabled:cursor-not-allowed ${
              isPinned
                ? 'border-[var(--brand-primary)]/40 bg-[var(--brand-subtle)] text-[var(--brand-text)]'
                : 'border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-inset)]'
            }`}
          >
            <Pin className="w-3 h-3 stroke-[1.75]" aria-hidden="true" />
            <span>{isPinned ? '已设主攻' : '设为本周主攻'}</span>
          </button>

          <button
            type="button"
            disabled={disabledByPureMode || savingPool}
            onClick={() => handleToggleMute(item.id)}
            aria-pressed={!isMuted}
            className={`min-h-[34px] px-2.5 py-1.5 rounded-[10px] border text-xs font-medium inline-flex items-center gap-1 transition disabled:opacity-40 disabled:cursor-not-allowed ${
              isMuted
                ? 'border-[var(--border-hairline)] bg-[var(--surface-inset)] text-[var(--ink-muted)]'
                : 'border-[var(--border-strong)] bg-[var(--surface-card)] text-[var(--ink-primary)] hover:bg-[var(--surface-inset)]'
            }`}
          >
            {isMuted ? (
              <VolumeX className="w-3 h-3 stroke-[1.75]" aria-hidden="true" />
            ) : (
              <Volume2 className="w-3 h-3 stroke-[1.75]" aria-hidden="true" />
            )}
            <span>{isMuted ? '已静音' : '已开启'}</span>
          </button>
        </div>
      </div>
    );
  };

  const focusVisual = focusEntry
    ? STEP_VISUAL_META[focusEntry.step.module] || STEP_VISUAL_META.fsrs
    : null;
  const FocusStepIcon = focusVisual ? focusVisual.Icon : Layers;
  const focusCleanTitle = focusEntry ? humanizePlannerText(focusEntry.step.title) : '';

  return (
    <div className="w-full max-w-3xl lg:max-w-4xl mx-auto space-y-7 animate-fade-up">
      {/* Open-Paper Editorial Masthead (Zero Boxed Banner) */}
      <header className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[var(--ink-muted)] tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 stroke-[1.75] shrink-0" aria-hidden="true" />
                <span>今日预计 {totalMinutes} 分钟</span>
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 stroke-[1.75] shrink-0" aria-hidden="true" />
                <span>连续 {streakDays} 天</span>
              </span>
              <span aria-hidden="true">·</span>
              <span>已达标专项 {masteredAtomsCount} 项</span>
              {liveDueCount > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[var(--brand-text)]">
                    到期复习 {liveDueCount} 张
                    {liveDueConceptCount > 0 ? `（含 ${liveDueConceptCount} 巩固卡）` : ''}
                  </span>
                </>
              )}
              {daysUntilExam !== null && daysUntilExam > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 stroke-[1.75] shrink-0" aria-hidden="true" />
                    <span>距目标考期 {daysUntilExam} 天</span>
                  </span>
                </>
              )}
            </div>

            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--ink-primary)]">
              {humanizePlannerText(plan.headline)}
            </h1>
            <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
              {humanizePlannerText(plan.summary)}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setPoolPanelOpen((v) => !v)}
              aria-expanded={poolPanelOpen}
              data-toggle-content-pool="true"
              className={`min-h-[38px] px-3.5 py-2 rounded-[10px] border text-xs font-medium inline-flex items-center gap-1.5 active:scale-[0.99] transition ${
                poolPanelOpen || hasCustomPool
                  ? 'border-[var(--brand-primary)]/40 bg-[var(--brand-subtle)] text-[var(--brand-text)]'
                  : 'border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>定制课表</span>
              {hasCustomPool && (
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--brand-primary)] dark:bg-[var(--brand-text)]" />
              )}
            </button>
          </div>
        </div>

        {/* Hairline Open-Paper Progress Trajectory */}
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between text-xs font-medium text-[var(--ink-muted)] tabular-nums">
            <span>
              今日完成度 {doneStepsCount} / {mainSteps.length}
            </span>
            <span className="font-mono">{progressPct}%</span>
          </div>
          <div className="h-1 rounded-full bg-[var(--surface-inset)] overflow-hidden">
            <div
              className="h-full bg-[var(--brand-primary)] transition-[width] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </header>

      {/* Collapsible Content Pool & Schedule Customization Drawer (Single-Layer Card) */}
      <HydraulicCollapse open={poolPanelOpen} itemKey="flow-pool-panel" className="!mt-0">
        <div className="pt-7">
          <section
            data-content-pool-panel="true"
            className="p-5 sm:p-6 rounded-2xl surface-card space-y-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-0.5">
                <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
                  定制今日课表与内容池
                </h2>
                <p className="text-xs text-[var(--ink-secondary)]">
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
                  className="min-h-[36px] px-3 py-1.5 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-primary)] inline-flex items-center gap-1.5 transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>重新生成今日清单</span>
                </button>
                <button
                  type="button"
                  disabled={!hasCustomPool || savingPool}
                  onClick={handleResetPoolDefaults}
                  className="min-h-[36px] px-3 py-1.5 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] inline-flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>一键恢复默认</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPoolPanelOpen(false)}
                  aria-label="收起内容池面板"
                  title="收起内容池面板"
                  className="p-1.5 rounded-[10px] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-inset)] transition-colors"
                >
                  <X className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Locked FSRS Row */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-[10px] bg-[var(--surface-inset)] text-xs">
              <div className="flex items-center gap-2 font-medium text-[var(--ink-primary)]">
                <Lock className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-muted)] shrink-0" aria-hidden="true" />
                <span>FSRS 记忆复习</span>
              </div>
              <span className="px-2 py-0.5 rounded-md bg-[var(--surface-card)] text-[var(--ink-secondary)] text-xs font-medium">
                核心防线 · 固定开启
              </span>
            </div>

            {/* Gentle Output Guardrail (Non-Blocking) */}
            {missingActiveOutput && (
              <div
                data-output-guardrail-warning="true"
                className="flex items-start gap-2 border-l-2 border-[var(--status-warning)] pl-3.5 py-1 text-xs text-[var(--ink-secondary)]"
              >
                <AlertTriangle
                  className="w-4 h-4 stroke-[1.75] text-[var(--status-warning)] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>
                  当前计划缺少主动输出训练，建议至少保留 1 项（如核心微造句）避免哑巴英语
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Foundation 6 */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[var(--ink-secondary)]">
                  英语基础（6 项）
                </div>
                <div className="divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)]">
                  {FOUNDATION_POOL_ITEMS.map((item) => renderPoolRow(item, false))}
                </div>
              </div>

              {/* Active Track 4 */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="text-xs font-semibold text-[var(--ink-secondary)]">
                    {activeTrack.navLabelZh}（4 项）
                  </span>
                  {isPureEnglish && (
                    <span className="text-xs font-medium text-[var(--ink-muted)]">
                      综合日常标尺下专注通用输入与微造句输出
                    </span>
                  )}
                </div>
                <div className="divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)]">
                  {trackPoolItems.map((item) => renderPoolRow(item, isPureEnglish))}
                </div>
              </div>
            </div>
          </section>
        </div>
      </HydraulicCollapse>

      {/* Single-Layer Hero Focus Card */}
      <LiquidMorphBox
        stageKey={focusEntry ? `focus:${focusEntry.step.stepId}` : `all-done:${mainSteps.length}:${liveDueCount > 0 ? 'due' : 'clear'}`}
        direction={1}
        animateHeight
        clipExit
        className="rounded-2xl surface-card"
      >
        {focusEntry && focusVisual ? (
          <section
            data-flow-step-state="focus"
            className="p-6 sm:p-8 space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--ink-secondary)] tabular-nums">
                <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] font-mono text-[var(--brand-text)]">
                  {String(focusEntry.idx + 1).padStart(2, '0')}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5">
                  <FocusStepIcon
                    className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-muted)]"
                    aria-hidden="true"
                  />
                  <span>{focusEntry.step.badge}</span>
                </span>
                {focusVisual.isAiOutput && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-500/[0.08] text-[var(--ai-accent)]">
                    <Sparkles className="w-3 h-3 stroke-[1.75]" aria-hidden="true" />
                    <span>主动输出</span>
                  </span>
                )}
              </div>
              <span className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)] tabular-nums">
                约 {focusEntry.step.estimatedMinutes} 分钟
              </span>
            </div>

            <div className="space-y-2 max-w-2xl">
              <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-[var(--ink-primary)]">
                {focusCleanTitle}
              </h2>
              <p className="text-[15px] leading-relaxed text-[var(--ink-secondary)]">
                {humanizePlannerText(focusEntry.step.description)}
              </p>
            </div>

            <div className="pt-1 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onStartStep(focusEntry.step, focusEntry.idx)}
                className="min-h-[44px] px-5 py-2.5 text-sm btn-editorial-primary inline-flex items-center gap-2"
              >
                <span>{focusVisual.ctaLabel}</span>
                <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              </button>
              <span className="text-xs text-[var(--ink-muted)]">
                当前焦点 · 整块专注推进
              </span>
            </div>
          </section>
        ) : (
          <section
            data-flow-step-state="all-done"
            className="p-6 sm:p-8 flex flex-wrap items-center justify-between gap-5"
          >
            <div className="space-y-1.5 max-w-xl">
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--status-success)]">
                <Check className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                <span>今日主线已全部达成</span>
              </div>
              <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                {mainSteps.length > 0
                  ? `已完成今日全部 ${mainSteps.length} 项整块安排，可按需在下方列表中回看，或继续拓展专项。`
                  : '今日排课清单已就绪，可前往复习库清空到期词卡，或进入专项工坊自由拓展。'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (liveDueCount > 0) {
                    onGoMe?.('deck');
                  } else {
                    onGoIelts?.();
                  }
                }}
                className="min-h-[44px] px-4 py-2.5 text-sm btn-editorial-primary inline-flex items-center gap-2"
              >
                <span>
                  {liveDueCount > 0
                    ? `清空到期词卡 (${liveDueCount})`
                    : `进入${activeTrack.navLabelZh}`}
                </span>
                <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onGoFoundation?.()}
                className="min-h-[44px] px-4 py-2.5 text-sm btn-editorial-secondary inline-flex items-center gap-1.5"
              >
                <span>前往英语基础工坊</span>
              </button>
            </div>
          </section>
        )}
      </LiquidMorphBox>

      {/* De-Boxed Hairline Subsequent Agenda List (Zero Card-in-Card Nesting) */}
      {agendaEntries.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[var(--ink-secondary)]">
              {focusEntry
                ? doneStepsCount > 0
                  ? '今日其余安排'
                  : '后续安排'
                : '今日已完成清单'}
            </h2>
            <span className="text-xs text-[var(--ink-muted)] tabular-nums">
              共 {agendaEntries.length} 项
            </span>
          </div>

          <div className="surface-card rounded-2xl divide-y divide-[var(--border-hairline)]">
            {agendaEntries.map(({ step, idx, done }) => {
              const visual = STEP_VISUAL_META[step.module] || STEP_VISUAL_META.fsrs;
              const StepIcon = visual.Icon;
              const cleanTitle = humanizePlannerText(step.title);

              if (done) {
                return (
                  <div
                    key={step.stepId}
                    data-flow-step-state="done"
                    className="p-5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <span className="w-6 h-6 rounded-md bg-[var(--surface-inset)] text-[var(--status-success)] inline-flex items-center justify-center shrink-0">
                        <Check className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                      </span>
                      <span
                        className="text-[15px] font-medium text-[var(--ink-secondary)] truncate"
                        title={cleanTitle}
                      >
                        {cleanTitle}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs text-[var(--ink-muted)] font-mono tabular-nums">
                        {step.estimatedMinutes} 分钟
                      </span>
                      <button
                        type="button"
                        onClick={() => onStartStep(step, idx)}
                        className="min-h-[44px] px-3.5 py-2 rounded-[10px] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] inline-flex items-center gap-1.5 transition-colors"
                      >
                        <span>再练一遍</span>
                        <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={step.stepId}
                  data-flow-step-state="queued"
                  className="p-5 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--ink-muted)] tabular-nums">
                      <span className="font-mono">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <StepIcon className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        <span>{step.badge}</span>
                      </span>
                      {visual.isAiOutput && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-500/[0.08] text-[var(--ai-accent)]">
                          <Sparkles className="w-3 h-3 stroke-[1.75]" aria-hidden="true" />
                          <span>主动输出</span>
                        </span>
                      )}
                    </div>
                    <div className="text-[15.5px] font-semibold text-[var(--ink-primary)]">
                      {cleanTitle}
                    </div>
                    <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                      {humanizePlannerText(step.description)}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs text-[var(--ink-muted)] tabular-nums">
                      {step.estimatedMinutes} 分钟
                    </span>
                    <button
                      type="button"
                      onClick={() => onStartStep(step, idx)}
                      className="min-h-[44px] px-3.5 py-2 rounded-[10px] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] inline-flex items-center gap-1.5 transition-colors"
                    >
                      <span>{visual.ctaLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 72h Day-1 Exploration Strip (placed strictly below primary task stream) */}
      <Suspense fallback={null}>
        <Day1MissionStrip
          profile={profile}
          firstTaskCompleted={doneStepsCount >= 1 || todayCompletedSteps.length >= 1}
          onOpenGuide={() => navigateHash('#/me/guide')}
        />
      </Suspense>

      {/* Optional Non-Intrusive Remediation Slot (Max 1 / <= 5m, ADR-07 with 7-day mute) */}
      {remediationStep && (
        <section
          data-remediation-banner="true"
          className="p-5 sm:px-6 rounded-2xl surface-card flex flex-wrap items-center justify-between gap-4 text-xs"
        >
          <div className="space-y-1 flex-1 min-w-[220px]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium tabular-nums inline-flex items-center gap-1">
                <Stethoscope className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>可选补漏 · {remediationStep.estimatedMinutes} 分钟</span>
              </span>
              <span className="text-sm font-semibold text-[var(--ink-primary)]">
                {remediationStep.title}
              </span>
            </div>
            <div className="text-sm leading-relaxed text-[var(--ink-secondary)]">
              {remediationStep.description}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onDismissRemediation && (
              <button
                type="button"
                onClick={() => onDismissRemediation(remediationStep)}
                className="min-h-[38px] px-3 py-2 rounded-[10px] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-inset)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] font-medium transition"
              >
                暂不需要（7天冷却）
              </button>
            )}
            <button
              type="button"
              onClick={() => onStartStep(remediationStep, mainSteps.length)}
              className="min-h-[38px] px-3.5 py-2 rounded-[10px] border border-[var(--border-strong)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] font-medium inline-flex items-center gap-1.5 transition"
            >
              <span>{remediationStep.module === 'paraphrase' ? '去同义替换网' : '顺手扫雷'}</span>
              <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            </button>
          </div>
        </section>
      )}

      {/* First-Day Tomorrow Preview Banner */}
      {isWithinFirstDayTomorrowPreviewWindow(profile) && (
        <div className="p-4 sm:px-5 rounded-2xl bg-[var(--surface-inset)] text-xs sm:text-sm leading-relaxed text-[var(--ink-secondary)] flex items-center gap-2.5 tabular-nums">
          <Sparkles
            className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0"
            aria-hidden="true"
          />
          <span>
            明日节奏预告：系统已为你锁定每日 {profile?.dailyMinutes || 30} 分钟防碎片计划，预计明日到期复习{' '}
            <strong className="text-[var(--ink-primary)]">
              {tomorrowDueCount ?? liveDueCount}
            </strong>{' '}
            张卡。
          </span>
        </div>
      )}
    </div>
  );
};
