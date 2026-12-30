import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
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
import { AiEngineBadge } from '../components/AiEngineBadge';
import {
  db,
  FSRS_MASTERED_STABILITY_DAYS,
  getRecentDayKeys,
  getStudyDayKey,
  hydrateProfileV9Defaults,
} from '../db/db';
import { getCatProfileCefrLabel } from '../engine/catPlacementEngine';
import type { ThemeMode } from '../engine/theme';
import { CoachReviewPanel } from '../features/coach/CoachReviewPanel';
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
  Icon: React.ComponentType<{ className?: string }>;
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
    () => atomRows.filter((a) => a.status === 'mastered' || a.status === 'exempt_by_cat').length,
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

  const resolvedSoundOn = soundOn ?? profile?.soundEnabled !== false;
  const resolvedOnThemeModeChange = onThemeModeChange ?? NOOP;
  const resolvedOnToggleSound =
    onToggleSound ??
    (() => {
      void db.profile.update('singleton', { soundEnabled: !resolvedSoundOn });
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

  const showAccountBackupDot = !aiStatus.isCloudLoggedIn && backupOverdue;

  return (
    <div className="space-y-6" data-me-hub-tab={activeTab}>
      {/* Top 4-Tab Bar (§2.1: zero promo banner, lucide linear icons w-4 h-4 stroke-[1.85], zero system Emoji) */}
      <div className="border-b border-[var(--border-hairline)] overflow-x-auto">
        <div className="flex items-center gap-1 min-w-max" role="tablist" aria-label="我的分区导航">
          {ME_TABS.map((t) => {
            const active = activeTab === t.id;
            const TabIcon = t.Icon;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-me-tab={t.id}
                onClick={() => handleSelectTab(t.id)}
                className={`px-3.5 py-3 text-sm font-bold flex items-center gap-2 border-b-2 -mb-px transition whitespace-nowrap ${
                  active
                    ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <TabIcon className="w-4 h-4 stroke-[1.85] shrink-0" />
                <span>{t.label}</span>
                {t.id === 'account' && showAccountBackupDot && (
                  <span
                    data-me-account-amber-dot="true"
                    title="纯离线模式已超过 14 天未导出备份，建议备份或登录云同步"
                    className="w-2 h-2 rounded-full bg-amber-500 shrink-0"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab 1 · 成长总览 (#/me/overview, §2.1 Tab 1) */}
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
                    className="w-4 h-4 stroke-[1.85] text-blue-600 dark:text-blue-400 shrink-0"
                    aria-hidden="true"
                  />
                  <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                    双轴能力护照与水平评估
                  </h2>
                </div>
                <p className="text-sm leading-6 text-slate-600 dark:text-slate-300 font-medium tabular-nums">
                  通用底座 {baseCefr} × {activeTrack.navLabelZh}（目标{' '}
                  {activeTrack.formatTargetScore(targetScore)}）
                </p>
              </div>
              <span
                data-me-cat-badge={activeTrackId}
                className="px-3 py-1 rounded-full bg-blue-600/10 text-blue-700 dark:text-blue-300 text-xs font-mono font-bold tabular-nums shrink-0"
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
                      className={`p-3.5 rounded-xl ${
                        isWeak
                          ? 'border border-amber-500/40 bg-amber-500/8'
                          : 'bg-[var(--surface-inset)]'
                      }`}
                    >
                      <div className="font-semibold text-slate-800 dark:text-slate-100 flex items-center justify-between gap-2">
                        <span>{DIM_LABELS[dim]}</span>
                        <span className="font-mono text-xs font-bold tabular-nums">
                          {isUntested ? '未测' : pct}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {isUntested
                          ? '未测'
                          : `${LEVEL_NAMES[lv] || 'A2'}${isWeak ? ' · 优先补强' : ''}`}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm leading-6 text-slate-500 dark:text-slate-400">
                完成 3 分钟自适应水平测试后可查看各项能力定位，并自动把已掌握的基础单元标记为免修达标。
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                data-me-cat-primary-btn="true"
                onClick={() => onOpenStageZero('cat_quiz')}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 shadow-2xs transition"
              >
                {profile?.catProfile ? (
                  <RotateCcw className="w-4 h-4 stroke-[1.85]" />
                ) : (
                  <Play className="w-4 h-4 stroke-[1.85]" />
                )}
                <span>3 分钟水平测试 / 重新校准</span>
              </button>
              <button
                type="button"
                data-me-monthly-card-btn="true"
                onClick={() => setShowMonthlyCard(true)}
                className="px-3.5 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-card)] hover:border-blue-500/50 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition"
              >
                <ImageIcon className="w-4 h-4 stroke-[1.85]" />
                <span>生成本月复盘存图卡</span>
              </button>
            </div>
          </section>

          {/* 2. 4 Core Accumulation Stat Cards (L1 surface cards, tabular-nums, ADR-05 isolated counts) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 text-sm">
            <div className="p-4 sm:p-5 rounded-2xl surface-card space-y-1">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                连续坚持天数
              </div>
              <div className="text-2xl font-extrabold font-mono tabular-nums text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                <Flame className="w-5 h-5 stroke-[1.85] shrink-0" />
                <span>{streakDays} 天</span>
              </div>
            </div>
            <div className="p-4 sm:p-5 rounded-2xl surface-card space-y-1">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                已牢记词卡 (≥21天)
              </div>
              <div className="text-2xl font-extrabold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                {masteredFsrsCount}
              </div>
              <div className="text-xs text-slate-400 tabular-nums">
                已入库共 {allCards.length} 张
              </div>
            </div>
            <div className="p-4 sm:p-5 rounded-2xl surface-card space-y-1">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                已筛过熟词（独立统计）
              </div>
              <div className="text-2xl font-extrabold font-mono tabular-nums text-slate-800 dark:text-slate-100">
                {screenedKnownCount}
              </div>
              <div className="text-xs text-slate-400">不计入复习库牢记数</div>
            </div>
            <div className="p-4 sm:p-5 rounded-2xl surface-card space-y-1">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                专项已完成 / 已达标
              </div>
              <div className="text-2xl font-extrabold font-mono tabular-nums text-blue-600 dark:text-blue-400">
                {masteredAtomsCount}
              </div>
            </div>
          </div>

          {/* 3. 28-Day Study Heatmap */}
          <section className="p-5 sm:p-6 rounded-2xl surface-card space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Calendar
                  className="w-4 h-4 stroke-[1.85] text-emerald-600 dark:text-emerald-400 shrink-0"
                  aria-hidden="true"
                />
                <span>近 28 天学习热力图</span>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                悬停格子查看当日综合活跃度
              </span>
            </div>
            <div className="grid grid-cols-7 sm:grid-cols-14 gap-1.5">
              {recent28Keys.map((dk) => {
                const score = activityMap.get(dk) || 0;
                const cls =
                  score >= 25
                    ? 'bg-emerald-600'
                    : score >= 10
                      ? 'bg-emerald-500/75'
                      : score > 0
                        ? 'bg-emerald-400/45'
                        : 'bg-[var(--surface-inset)]';
                return (
                  <div
                    key={dk}
                    title={`${dk}: 活跃度 ${score}`}
                    className={`h-8 rounded-lg ${cls} ${dk === todayKey ? 'ring-2 ring-blue-500' : ''}`}
                  />
                );
              })}
            </div>
          </section>

          {/* 4. English Time Machine */}
          <Suspense
            fallback={
              <div className="p-6 text-center text-sm text-slate-500">加载英语时光机...</div>
            }
          >
            <TimeMachinePanel profile={profile} onNotify={onNotify} />
          </Suspense>

          {/* 5. 30-Day Mistake Decay Radar & Local Plan Refresh */}
          <CoachReviewPanel onPlanUpdated={onPlanUpdated} onNotify={onNotify} />

          {showMonthlyCard && (
            <Suspense fallback={null}>
              <MonthlyReviewCardModal
                profile={profile}
                streakDays={streakDays}
                onClose={() => setShowMonthlyCard(false)}
                onNotify={onNotify}
              />
            </Suspense>
          )}
        </div>
      )}

      {/* Tab 2 · 云端与 AI (#/me/account, §2.1 Tab 2) */}
      {activeTab === 'account' && (
        <div className="max-w-3xl xl:max-w-4xl space-y-5">
          {/* ① Main Stage: Official Cloud Account & Multimodal AI Matrix (expanded by default) */}
          <Suspense
            fallback={
              <div className="p-8 rounded-2xl surface-card text-center text-sm text-slate-500">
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
            <summary className="list-none px-5 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3 text-sm font-bold text-slate-800 dark:text-slate-100 select-none [&::-webkit-details-marker]:hidden">
              <span className="inline-flex items-center gap-2 min-w-0">
                <KeyRound
                  className="w-4 h-4 stroke-[1.85] text-indigo-600 dark:text-indigo-400 shrink-0"
                  aria-hidden="true"
                />
                <span>自定义个人模型密钥（BYOK / 本地 Ollama · 高级可选）</span>
              </span>
              <span className="inline-flex items-center gap-2.5 shrink-0">
                <AiEngineBadge status={aiStatus} compact />
                <ChevronDown
                  className="w-4 h-4 stroke-[1.85] text-slate-400 transition-transform group-open:rotate-180 shrink-0"
                  aria-hidden="true"
                />
              </span>
            </summary>
            <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-2 border-t border-[var(--border-hairline)]">
              <Suspense
                fallback={
                  <div className="py-6 text-center text-sm text-slate-500">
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
            <summary className="list-none px-5 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3 text-sm font-bold text-slate-800 dark:text-slate-100 select-none [&::-webkit-details-marker]:hidden">
              <span className="inline-flex items-center gap-2 min-w-0">
                <HardDriveDownload
                  className="w-4 h-4 stroke-[1.85] text-blue-600 dark:text-blue-400 shrink-0"
                  aria-hidden="true"
                />
                <span>本地离线备份、轻量同步码与扩展题包导入</span>
                {showAccountBackupDot && (
                  <span
                    title="已超过 14 天未导出本地离线备份"
                    className="px-2 py-0.5 rounded-full bg-amber-500/12 text-amber-700 dark:text-amber-300 text-xs font-semibold"
                  >
                    建议备份
                  </span>
                )}
              </span>
              <ChevronDown
                className="w-4 h-4 stroke-[1.85] text-slate-400 transition-transform group-open:rotate-180 shrink-0"
                aria-hidden="true"
              />
            </summary>
            <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-2 border-t border-[var(--border-hairline)]">
              <Suspense
                fallback={
                  <div className="py-6 text-center text-sm text-slate-500">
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

      {/* Tab 3 · 学习设置 (#/me/preferences, §2.1 Tab 3) */}
      {activeTab === 'preferences' && (
        <Suspense
          fallback={
            <div className="p-8 text-center text-sm text-slate-500">正在加载学习设置...</div>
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

      {/* Tab 4 · 上手指南 (#/me/guide, §2.1 Tab 4) */}
      {activeTab === 'guide' && (
        <Suspense
          fallback={
            <div className="p-8 text-center text-sm text-slate-500">正在加载上手指南...</div>
          }
        >
          <SystemGuideAboutPanel section={guideSection} onNotify={onNotify} />
        </Suspense>
      )}
    </div>
  );
};
