import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Calendar,
  ChevronDown,
  Cloud,
  Compass,
  Flame,
  HardDriveDownload,
  Image as ImageIcon,
  KeyRound,
  Play,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import { lazyWithRetry } from '../app/lazyWithRetry';
import {
  buildMeHash,
  navigateHash,
  type DeckCardTypeParam,
  type MeAccountFocusId,
  type MeSectionId,
  type MeTabId,
} from '../app/Router';
import { LiquidMorphBox, OpticalClipTabs, useLazyModalMount } from '../components/FluidMotion';
import { AiEngineBadge } from '../components/AiEngineBadge';
import {
  db,
  FSRS_MASTERED_STABILITY_DAYS,
  getRecentDayKeys,
  getStudyDayKey,
  hydrateProfileV9Defaults,
  nextMonotonicTimestamp,
} from '../db/db';
import { getCatProfileCefrLabel } from '../engine/catPlacementEngine';
import type { ThemeMode } from '../engine/theme';
import { useAiCapabilityStatus } from '../hooks/useAiCapabilityStatus';
import { DEFAULT_TRACK_TARGET_SCORES, getTrackDescriptor } from '../tracks/registry';
import type { UserProfileRecord } from '../types/pack';

// All sub-panels strictly use lazyWithRetry() (Guardrails §3.1)
const AccountSyncPanel = lazyWithRetry(() =>
  import('../features/settings/AccountSyncPanel').then((m) => ({
    default: m.AccountSyncPanel,
  }))
);
const AiKeyVaultPanel = lazyWithRetry(() =>
  import('../features/settings/AiKeyVaultPanel').then((m) => ({
    default: m.AiKeyVaultPanel,
  }))
);
const DataBackupPanel = lazyWithRetry(() =>
  import('../features/settings/DataBackupPanel').then((m) => ({
    default: m.DataBackupPanel,
  }))
);
const SystemSettingsView = lazyWithRetry(() =>
  import('../features/settings/SystemSettingsView').then((m) => ({
    default: m.SystemSettingsView,
  }))
);
const SystemGuideAboutPanel = lazyWithRetry(() =>
  import('../features/settings/SystemGuideAboutPanel').then((m) => ({
    default: m.SystemGuideAboutPanel,
  }))
);
const TimeMachinePanel = lazyWithRetry(() =>
  import('../features/me/TimeMachinePanel').then((m) => ({
    default: m.TimeMachinePanel,
  }))
);
const MonthlyReviewCardModal = lazyWithRetry(() =>
  import('../features/me/MonthlyReviewCardModal').then((m) => ({
    default: m.MonthlyReviewCardModal,
  }))
);
const CoachReviewPanel = lazyWithRetry(() =>
  import('../features/coach/CoachReviewPanel').then((m) => ({
    default: m.CoachReviewPanel,
  }))
);

export interface MeHubViewProps {
  tab?: MeTabId;
  /** Legacy transitional prop retained for 100% unit-test backward compatibility */
  section?: MeSectionId | MeTabId;
  focus?: MeAccountFocusId;
  guideSection?: string;
  onSelectTab?: (tab: MeTabId) => void;
  /** Legacy optional props & callbacks retained for zero-friction compatibility */
  initialDeckMode?: 'review' | 'deck_list';
  initialDeckCardType?: DeckCardTypeParam;
  onSelectSection?: (section: MeSectionId) => void;
  onGoVocabLadder?: () => void;
  onOpenClinicAtom?: (atomId: string) => void;
  onOpenParaphraseBank?: () => void;
  onAdvanceFlow?: () => void;
  onOpenCambridgeModal?: () => void;
  onGoAiKeySettings?: () => void;
  profile?: UserProfileRecord;
  streakDays: number;
  themeMode?: ThemeMode;
  onThemeModeChange?: (mode: ThemeMode) => void;
  soundOn?: boolean;
  onToggleSound?: () => void;
  useSoftKeyboard?: boolean;
  onToggleSoftKeyboard?: () => void;
  backupOverdue?: boolean;
  onOpenStageZero: (mode: 'guide' | 'cat_quiz') => void;
  onPlanUpdated: () => void;
  onNotify: (msg: string) => void;
}

const ME_TABS: ReadonlyArray<{
  id: MeTabId;
  Icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;
  label: string;
}> = [
  { id: 'overview', Icon: BarChart3, label: '成长总览' },
  { id: 'account', Icon: Cloud, label: '云端与 AI' },
  { id: 'preferences', Icon: SlidersHorizontal, label: '学习设置' },
  { id: 'guide', Icon: BookOpen, label: '上手指南' },
];

const DIM_LABELS: Readonly<Record<string, string>> = {
  vocab: '核心词汇量',
  grammar: '句法与长难句',
  listening: '听力语音辨识',
  logic: '阅读逻辑定位',
};

const LEVEL_NAMES = ['未达 A2', 'CEFR A2', 'CEFR B1', 'CEFR B2', 'CEFR C1'] as const;

const NOOP = () => {};

export const MeHubView: React.FC<MeHubViewProps> = ({
  tab,
  section,
  focus,
  guideSection,
  onSelectTab,
  onSelectSection,
  profile,
  streakDays,
  themeMode = 'system',
  onThemeModeChange,
  soundOn,
  onToggleSound,
  useSoftKeyboard = false,
  onToggleSoftKeyboard,
  backupOverdue = false,
  onOpenStageZero,
  onPlanUpdated,
  onNotify,
}) => {
  const activeTab: MeTabId =
    tab ??
    (section === 'account' || section === 'preferences' || section === 'guide'
      ? section
      : 'overview');

  const aiStatus = useAiCapabilityStatus();
  const recent28Keys = useMemo(() => getRecentDayKeys(28), []);
  const todayKey = getStudyDayKey();
  const [showMonthlyCard, setShowMonthlyCard] = useState(false);
  const monthlyCardMounted = useLazyModalMount(showMonthlyCard);

  const byokDetailsRef = useRef<HTMLDetailsElement | null>(null);
  const backupDetailsRef = useRef<HTMLDetailsElement | null>(null);
  const [byokOpen, setByokOpen] = useState<boolean>(() => focus === 'byok');
  const [backupOpen, setBackupOpen] = useState<boolean>(
    () => !aiStatus.isCloudLoggedIn || focus === 'backup'
  );

  useEffect(() => {
    if (focus === 'byok') {
      setByokOpen(true);
    }
  }, [focus]);

  useEffect(() => {
    setBackupOpen(!aiStatus.isCloudLoggedIn || focus === 'backup');
  }, [aiStatus.isCloudLoggedIn, focus]);

  useEffect(() => {
    if (activeTab !== 'account') return;
    if (focus === 'byok' && byokOpen) {
      byokDetailsRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
    } else if (focus === 'backup' && backupOpen) {
      backupDetailsRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
    }
  }, [activeTab, focus, byokOpen, backupOpen]);

  const hydratedProfile = useMemo(() => hydrateProfileV9Defaults(profile), [profile]);
  const activeTrackId = hydratedProfile.activeTrackId || 'ielts';
  const activeTrack = useMemo(() => getTrackDescriptor(activeTrackId), [activeTrackId]);
  const baseCefr = hydratedProfile.baseCefr || 'B1';
  const targetScore =
    hydratedProfile.enrolledTracks?.[activeTrackId]?.targetScoreLabel ||
    DEFAULT_TRACK_TARGET_SCORES[activeTrackId];
  const isPureEnglish = activeTrackId === 'general' || Boolean(profile?.pureEnglishMode);

  const isOverview = activeTab === 'overview';
  const activityRows =
    useLiveQuery(() => (isOverview ? db.dailyActivity.toArray() : []), [isOverview]) ?? [];
  const allCards =
    useLiveQuery(() => (isOverview ? db.fsrsCards.toArray() : []), [isOverview]) ?? [];
  const atomRows =
    useLiveQuery(() => (isOverview ? db.atomProgress.toArray() : []), [isOverview]) ?? [];
  const screenedKnownCount =
    useLiveQuery(
      () => (isOverview ? db.vocabScreening.where('decision').equals('known').count() : 0),
      [isOverview]
    ) ?? 0;

  const masteredFsrsCount = useMemo(
    () => allCards.filter((c) => c.reps > 0 && c.stability >= FSRS_MASTERED_STABILITY_DAYS).length,
    [allCards]
  );

  const masteredAtomsCount = useMemo(
    () =>
      atomRows.filter(
        (a) =>
          !a.atomId.startsWith('atom:ielts:') &&
          (a.status === 'mastered' || a.status === 'exempt_by_cat')
      ).length,
    [atomRows]
  );

  const activityMap = useMemo(() => {
    const m = new Map<string, number>();
    for (const row of activityRows) {
      const score =
        (row.reviewsCount || 0) +
        (row.listeningCount || 0) +
        (row.readingCount || 0) * 3 +
        (row.outputCount || 0) * 10;
      m.set(row.dayKey, score);
    }
    return m;
  }, [activityRows]);

  const activeDays28 = useMemo(
    () => recent28Keys.filter((dk) => (activityMap.get(dk) || 0) > 0).length,
    [activityMap, recent28Keys]
  );

  const resolvedSoundOn = soundOn ?? profile?.soundEnabled !== false;
  const resolvedOnThemeModeChange = onThemeModeChange ?? NOOP;
  const resolvedOnToggleSound =
    onToggleSound ??
    (() => {
      const next = !resolvedSoundOn;
      void db.profile.update('singleton', {
        soundEnabled: next,
        updatedAt: nextMonotonicTimestamp(profile?.updatedAt),
      });
      onNotify(next ? '已开启交互音效' : '已关闭交互音效');
    });
  const resolvedOnToggleSoftKeyboard = onToggleSoftKeyboard ?? NOOP;

  const handleSelectTab = (nextTab: MeTabId) => {
    if (onSelectTab) {
      onSelectTab(nextTab);
      return;
    }
    if (nextTab === 'overview' && onSelectSection) {
      onSelectSection('overview');
    }
    navigateHash(buildMeHash(nextTab));
  };

  const prevTabIdxRef = useRef(-1);
  const tabDirRef = useRef<1 | -1 | 0>(0);
  const ME_TAB_ORDER: readonly MeTabId[] = ['overview', 'account', 'preferences', 'guide'];
  const currentTabIdx = ME_TAB_ORDER.indexOf(activeTab);
  if (prevTabIdxRef.current !== currentTabIdx) {
    tabDirRef.current =
      prevTabIdxRef.current < 0 ? 0 : currentTabIdx > prevTabIdxRef.current ? 1 : -1;
    prevTabIdxRef.current = currentTabIdx;
  }
  const tabDir = tabDirRef.current;

  const showAccountBackupDot = !aiStatus.isCloudLoggedIn && backupOverdue;

  return (
    <div className="space-y-6" data-me-hub-tab={activeTab}>
      {/* Open Editorial Header & Monochrome Segmented 4-Tab Bar */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--ink-primary)]">
            我的
          </h1>
          <p className="text-sm text-[var(--ink-secondary)]">
            能力护照、云同步与学习偏好
          </p>
        </div>

        <div className="overflow-x-auto">
          <OpticalClipTabs
            items={ME_TABS.map((t) => {
              const TabIcon = t.Icon;
              return {
                id: t.id,
                label: t.label,
                icon: <TabIcon className="w-4 h-4 stroke-[1.75] shrink-0" aria-hidden="true" />,
                className: 'whitespace-nowrap',
                dataAttrs: { 'data-me-tab': t.id },
                suffix: ({ mirror }: { mirror: boolean; active: boolean }) =>
                  t.id === 'account' && showAccountBackupDot ? (
                    <span
                      {...(mirror
                        ? {}
                        : {
                            'data-me-account-amber-dot': 'true',
                            title: '纯离线模式已超过 14 天未导出备份，建议备份或登录云同步',
                          })}
                      className="w-1.5 h-1.5 rounded-full bg-[var(--status-warning)] shrink-0"
                    />
                  ) : null,
              };
            })}
            value={activeTab}
            onChange={(id) => handleSelectTab(id as MeTabId)}
            variant="elevated-card"
            ariaLabel="我的分区导航"
          />
        </div>
      </header>

      <LiquidMorphBox stageKey={activeTab} direction={tabDir}>
        <div className="space-y-6">

      {/* Tab 1 · 成长总览 (#/me/overview) */}
      {activeTab === 'overview' && (
        <div className="space-y-5">
          {/* 1. Dual-Axis Capability Passport Card */}
          <section
            data-me-passport-card="true"
            className="rounded-2xl surface-card p-5 sm:p-6 space-y-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Compass
                    className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0"
                    aria-hidden="true"
                  />
                  <h2 className="text-base sm:text-lg font-semibold text-[var(--ink-primary)]">
                    双轴能力护照与水平评估
                  </h2>
                </div>
                <p className="text-sm leading-relaxed text-[var(--ink-secondary)] font-medium tabular-nums">
                  通用底座 {baseCefr} × {activeTrack.navLabelZh}（目标{' '}
                  {activeTrack.formatTargetScore(targetScore)}）
                </p>
              </div>
              <span
                data-me-cat-badge={activeTrackId}
                className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-[var(--ink-primary)] text-xs font-mono font-medium tabular-nums shrink-0"
              >
                {activeTrackId !== 'ielts'
                  ? profile?.catProfile
                    ? `CEFR ${getCatProfileCefrLabel(profile.catProfile, isPureEnglish)}`
                    : '未定级'
                  : `估分 ${profile?.catProfile?.estimatedBand || '未定级'}`}
              </span>
            </div>

            {profile?.catProfile ? (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
                {(['vocab', 'grammar', 'listening', 'logic'] as const).map((dim) => {
                  const isUntested = Boolean(
                    profile.catProfile!.untestedDimensions?.includes(dim)
                  );
                  const lv = profile.catProfile!.dimLevels[dim] ?? 0;
                  const pct = profile.catProfile!.dimScores[dim] ?? 0;
                  const isWeak = !isUntested && profile.catProfile!.weakestDimension === dim;
                  return (
                    <div
                      key={dim}
                      data-me-cat-dim={dim}
                      className={`p-3.5 rounded-[10px] bg-[var(--surface-inset)] ${
                        isWeak ? 'border-l-2 border-[var(--brand-primary)]' : ''
                      }`}
                    >
                      <div className="font-medium text-[var(--ink-primary)] flex items-center justify-between gap-2">
                        <span>{DIM_LABELS[dim]}</span>
                        <span className="font-mono text-xs font-semibold tabular-nums text-[var(--ink-secondary)]">
                          {isUntested ? '未测' : pct}
                        </span>
                      </div>
                      <div className="text-xs text-[var(--ink-muted)] mt-1">
                        {isUntested
                          ? '未测'
                          : `${LEVEL_NAMES[lv] || 'A2'}${isWeak ? ' · 优先补强' : ''}`}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                完成 3 分钟自适应水平测试后可查看各项能力定位，并自动把已掌握的基础单元标记为免修达标。
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                data-me-cat-primary-btn="true"
                onClick={() => onOpenStageZero('cat_quiz')}
                className="min-h-[42px] px-4 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 active:scale-[0.99] transition"
              >
                {profile?.catProfile ? (
                  <RotateCcw className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                ) : (
                  <Play className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                )}
                <span>3 分钟水平测试 / 重新校准</span>
              </button>
              <button
                type="button"
                data-me-monthly-card-btn="true"
                onClick={() => setShowMonthlyCard(true)}
                className="min-h-[42px] px-3.5 py-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 active:scale-[0.99] transition"
              >
                <ImageIcon className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                <span>生成本月复盘存图卡</span>
              </button>
            </div>
          </section>

          {/* 2. 4 Core Accumulation Stat Cards (Monochrome Editorial Authority, ADR-05 isolated counts) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 text-sm">
            <div className="p-4 sm:p-5 rounded-2xl surface-card space-y-1.5">
              <div className="text-xs font-medium text-[var(--ink-muted)]">
                连续坚持天数
              </div>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--ink-primary)] flex items-center gap-1.5">
                <Flame
                  className="w-4 h-4 stroke-[1.75] text-[var(--ink-muted)] shrink-0"
                  aria-hidden="true"
                />
                <span>{streakDays} 天</span>
              </div>
            </div>
            <div className="p-4 sm:p-5 rounded-2xl surface-card space-y-1.5">
              <div className="text-xs font-medium text-[var(--ink-muted)]">
                已牢记词卡 (≥21天)
              </div>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--ink-primary)]">
                {masteredFsrsCount}
              </div>
              <div className="text-xs text-[var(--ink-muted)] tabular-nums">
                已入库共 {allCards.length} 张
              </div>
            </div>
            <div className="p-4 sm:p-5 rounded-2xl surface-card space-y-1.5">
              <div className="text-xs font-medium text-[var(--ink-muted)]">
                已筛过熟词（独立统计）
              </div>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--ink-primary)]">
                {screenedKnownCount}
              </div>
              <div className="text-xs text-[var(--ink-muted)]">不计入复习库牢记数</div>
            </div>
            <div className="p-4 sm:p-5 rounded-2xl surface-card space-y-1.5">
              <div className="text-xs font-medium text-[var(--ink-muted)]">
                专项已完成 / 已达标
              </div>
              <div className="text-2xl font-bold font-mono tabular-nums text-[var(--ink-primary)]">
                {masteredAtomsCount}
              </div>
            </div>
          </div>

          {/* 3. 28-Day Study Heatmap (Monochrome Oxford Ink Scale) */}
          <section className="p-5 sm:p-6 rounded-2xl surface-card space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[var(--ink-primary)] flex items-center gap-2">
                <Calendar
                  className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0"
                  aria-hidden="true"
                />
                <span>近 28 天学习热力图</span>
              </h2>
              <span className="text-xs text-[var(--ink-muted)] tabular-nums">
                近 28 天已点亮 {activeDays28} 天 · 色深代表当日综合投入
              </span>
            </div>
            <div className="grid grid-cols-7 sm:grid-cols-14 gap-1.5">
              {recent28Keys.map((dk) => {
                const score = activityMap.get(dk) || 0;
                const cls =
                  score >= 25
                    ? 'bg-[var(--brand-primary)]'
                    : score >= 10
                      ? 'bg-[var(--brand-primary)]/70'
                      : score > 0
                        ? 'bg-[var(--brand-primary)]/35'
                        : 'bg-[var(--surface-inset)]';
                return (
                  <div
                    key={dk}
                    title={`${dk}: 活跃度 ${score}`}
                    className={`h-8 rounded-md ${cls} ${
                      dk === todayKey
                        ? 'ring-2 ring-[var(--brand-primary)] ring-offset-1 ring-offset-[var(--surface-card)]'
                        : ''
                    }`}
                  />
                );
              })}
            </div>
            {activeDays28 === 0 && (
              <div className="pt-2 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-[var(--ink-secondary)]">
                <span>
                  完成任意 15 分钟今日专注学习块、复习到期词卡或通关一阶课程，即可点亮第一格成长足迹。
                </span>
                <button
                  type="button"
                  data-me-start-first-study-btn="true"
                  onClick={() => navigateHash('#/today')}
                  className="min-h-[40px] px-3.5 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs font-medium inline-flex items-center gap-1.5 shrink-0 transition-colors"
                >
                  <span>去开启今日第 1 项学习</span>
                  <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                </button>
              </div>
            )}
          </section>

          {/* 4. English Time Machine */}
          <Suspense
            fallback={
              <div className="p-6 text-center text-sm text-[var(--ink-muted)]">
                加载英语时光机...
              </div>
            }
          >
            <TimeMachinePanel profile={profile} onNotify={onNotify} />
          </Suspense>

          {/* 5. 30-Day Mistake Decay Radar & Local Plan Refresh */}
          <Suspense
            fallback={
              <div className="p-6 text-center text-sm text-[var(--ink-muted)]">
                加载薄弱考点雷达...
              </div>
            }
          >
            <CoachReviewPanel onPlanUpdated={onPlanUpdated} onNotify={onNotify} />
          </Suspense>

          {monthlyCardMounted && (
            <Suspense fallback={null}>
              <MonthlyReviewCardModal
                open={showMonthlyCard}
                profile={profile}
                streakDays={streakDays}
                onClose={() => setShowMonthlyCard(false)}
                onNotify={onNotify}
              />
            </Suspense>
          )}
        </div>
      )}

      {/* Tab 2 · 云端与 AI (#/me/account) */}
      {activeTab === 'account' && (
        <div className="max-w-3xl xl:max-w-4xl space-y-5">
          {/* ① Main Stage: Official Cloud Account & Multimodal AI Matrix (expanded by default) */}
          <Suspense
            fallback={
              <div className="p-8 rounded-2xl surface-card text-center text-sm text-[var(--ink-muted)]">
                正在加载官方云账号与多模态 AI 面板...
              </div>
            }
          >
            <AccountSyncPanel onPlanUpdated={onPlanUpdated} onNotify={onNotify} />
          </Suspense>

          {/* ② Advanced Collapsible A: Personal BYOK / Local Ollama Vault */}
          <details
            ref={byokDetailsRef}
            data-me-account-details="byok"
            open={byokOpen}
            onToggle={(e) => setByokOpen(e.currentTarget.open)}
            className="group rounded-2xl surface-card scroll-mt-6"
          >
            <summary className="list-none px-5 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3 text-sm font-semibold text-[var(--ink-primary)] select-none [&::-webkit-details-marker]:hidden">
              <span className="inline-flex items-center gap-2 min-w-0">
                <KeyRound
                  className="w-4 h-4 stroke-[1.75] text-[var(--ai-accent)] shrink-0"
                  aria-hidden="true"
                />
                <span>自定义个人模型密钥（BYOK / 本地 Ollama · 高级可选）</span>
              </span>
              <span className="inline-flex items-center gap-2.5 shrink-0">
                <AiEngineBadge status={aiStatus} compact />
                <ChevronDown
                  className="w-4 h-4 stroke-[1.75] text-[var(--ink-muted)] transition-transform duration-[230ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-open:rotate-180 shrink-0"
                  aria-hidden="true"
                />
              </span>
            </summary>
            <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-2 border-t border-[var(--border-hairline)]">
              <Suspense
                fallback={
                  <div className="py-6 text-center text-sm text-[var(--ink-muted)]">
                    正在加载个人密钥保险箱...
                  </div>
                }
              >
                <AiKeyVaultPanel embedded onNotify={onNotify} />
              </Suspense>
            </div>
          </details>

          {/* ③ Advanced Collapsible B: Local Offline Backup, Compact Sync Code & Pack Import */}
          <details
            ref={backupDetailsRef}
            data-me-account-details="backup"
            open={backupOpen}
            onToggle={(e) => setBackupOpen(e.currentTarget.open)}
            className="group rounded-2xl surface-card scroll-mt-6"
          >
            <summary className="list-none px-5 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3 text-sm font-semibold text-[var(--ink-primary)] select-none [&::-webkit-details-marker]:hidden">
              <span className="inline-flex items-center gap-2 min-w-0">
                <HardDriveDownload
                  className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0"
                  aria-hidden="true"
                />
                <span>本地离线备份、轻量同步码与扩展题包导入</span>
                {showAccountBackupDot && (
                  <span
                    title="已超过 14 天未导出本地离线备份"
                    className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--status-warning)] text-xs font-medium"
                  >
                    建议备份
                  </span>
                )}
              </span>
              <ChevronDown
                className="w-4 h-4 stroke-[1.75] text-[var(--ink-muted)] transition-transform group-open:rotate-180 shrink-0"
                aria-hidden="true"
              />
            </summary>
            <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-2 border-t border-[var(--border-hairline)]">
              <Suspense
                fallback={
                  <div className="py-6 text-center text-sm text-[var(--ink-muted)]">
                    正在加载离线备份与恢复面板...
                  </div>
                }
              >
                <DataBackupPanel embedded onPlanUpdated={onPlanUpdated} onNotify={onNotify} />
              </Suspense>
            </div>
          </details>
        </div>
      )}

      {/* Tab 3 · 学习设置 (#/me/preferences) */}
      {activeTab === 'preferences' && (
        <Suspense
          fallback={
            <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
              正在加载学习设置...
            </div>
          }
        >
          <SystemSettingsView
            embeddedPreferencesOnly
            tab="preferences"
            section={guideSection}
            profile={profile}
            themeMode={themeMode}
            onThemeModeChange={resolvedOnThemeModeChange}
            soundOn={resolvedSoundOn}
            useSoftKeyboard={useSoftKeyboard}
            backupOverdue={backupOverdue}
            onToggleSound={resolvedOnToggleSound}
            onToggleSoftKeyboard={resolvedOnToggleSoftKeyboard}
            onPlanUpdated={onPlanUpdated}
            onNotify={onNotify}
          />
        </Suspense>
      )}

      {/* Tab 4 · 上手指南 (#/me/guide) */}
      {activeTab === 'guide' && (
        <Suspense
          fallback={
            <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
              正在加载上手指南...
            </div>
          }
        >
          <SystemGuideAboutPanel section={guideSection} onNotify={onNotify} />
        </Suspense>
      )}
        </div>
      </LiquidMorphBox>
    </div>
  );
};
