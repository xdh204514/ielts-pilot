import React, { Suspense, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { lazyWithRetry } from '../app/lazyWithRetry';
import {
  AlertCircle,
  BarChart3,
  Brain,
  Flame,
  Image as ImageIcon,
  NotebookPen,
  Play,
  RotateCcw,
} from 'lucide-react';
import type { DeckCardTypeParam, MeSectionId } from '../app/Router';
import {
  db,
  FSRS_MASTERED_STABILITY_DAYS,
  getRecentDayKeys,
  getStudyDayKey,
  hydrateProfileV9Defaults,
} from '../db/db';
import { getCatProfileCefrLabel } from '../engine/catPlacementEngine';
import { CoachReviewPanel } from '../features/coach/CoachReviewPanel';
import type { UserProfileRecord } from '../types/pack';

const FsrsView = lazyWithRetry(() =>
  import('./FsrsView').then((m) => ({ default: m.FsrsView }))
);
const MistakeReflowPanel = lazyWithRetry(() =>
  import('../features/fsrs/MistakeReflowPanel').then((m) => ({ default: m.MistakeReflowPanel }))
);
const TimeMachinePanel = lazyWithRetry(() =>
  import('../features/me/TimeMachinePanel').then((m) => ({ default: m.TimeMachinePanel }))
);
const MonthlyReviewCardModal = lazyWithRetry(() =>
  import('../features/me/MonthlyReviewCardModal').then((m) => ({
    default: m.MonthlyReviewCardModal,
  }))
);
const WritingRevisionDiffGroup = lazyWithRetry(() =>
  import('../features/writing/WritingRevisionDiffGroup').then((m) => ({
    default: m.WritingRevisionDiffGroup,
  }))
);

interface MeHubViewProps {
  section: MeSectionId;
  initialDeckMode?: 'review' | 'deck_list';
  initialDeckCardType?: DeckCardTypeParam;
  onSelectSection: (section: MeSectionId) => void;
  onGoVocabLadder: () => void;
  onOpenClinicAtom?: (atomId: string) => void;
  onOpenParaphraseBank?: () => void;
  onAdvanceFlow?: () => void;
  profile?: UserProfileRecord;
  streakDays: number;
  useSoftKeyboard: boolean;
  onOpenStageZero: (mode: 'guide' | 'cat_quiz') => void;
  onOpenCambridgeModal: () => void;
  onGoAiKeySettings: () => void;
  onPlanUpdated: () => void;
  onNotify: (msg: string) => void;
}

const PROFILE_TABS: Array<{
  id: MeSectionId;
  Icon: React.ComponentType<{ className?: string }>;
  label: string;
}> = [
  { id: 'overview', Icon: BarChart3, label: '能力总览' },
  { id: 'deck', Icon: Brain, label: '复习本' },
  { id: 'mistakes', Icon: AlertCircle, label: '错题本' },
];

const DIM_LABELS: Record<string, string> = {
  vocab: '核心词汇量',
  grammar: '句法与长难句',
  listening: '听力语音辨识',
  logic: '阅读逻辑定位',
};

const LEVEL_NAMES = ['未达 A2', 'CEFR A2', 'CEFR B1', 'CEFR B2', 'CEFR C1'];

export const MeHubView: React.FC<MeHubViewProps> = ({
  section,
  initialDeckMode,
  initialDeckCardType,
  onSelectSection,
  onGoVocabLadder,
  onOpenClinicAtom,
  onOpenParaphraseBank,
  onAdvanceFlow,
  profile,
  streakDays,
  useSoftKeyboard,
  onOpenStageZero,
  onOpenCambridgeModal,
  onGoAiKeySettings,
  onPlanUpdated,
  onNotify,
}) => {
  const recent28Keys = useMemo(() => getRecentDayKeys(28), []);
  const todayKey = getStudyDayKey();
  const [showMonthlyCard, setShowMonthlyCard] = useState(false);
  const hydratedProfile = useMemo(() => hydrateProfileV9Defaults(profile), [profile]);
  const activeTrackId = hydratedProfile.activeTrackId || 'ielts';
  const isPureEnglish = activeTrackId === 'general' || Boolean(profile?.pureEnglishMode);

  const activityRows = useLiveQuery(() => db.dailyActivity.toArray(), []) ?? [];
  const allCards = useLiveQuery(() => db.fsrsCards.toArray(), []) ?? [];
  const mistakeCount =
    useLiveQuery(() => db.mistakeLedger.filter((m) => !m.revokedAt).count(), []) ?? 0;
  const atomRows = useLiveQuery(() => db.atomProgress.toArray(), []) ?? [];
  const screenedKnownCount =
    useLiveQuery(() => db.vocabScreening.where('decision').equals('known').count(), []) ?? 0;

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

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-800 overflow-x-auto">
        <div className="flex items-center gap-1 min-w-max">
          {PROFILE_TABS.map((t) => {
            const active = section === t.id;
            const TabIcon = t.Icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onSelectSection(t.id)}
                className={`px-3.5 py-3 text-sm font-bold flex items-center gap-2 border-b-2 -mb-px transition whitespace-nowrap ${
                  active
                    ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <TabIcon className="w-4 h-4" />
                <span>{t.label}</span>
                {t.id === 'deck' && allCards.length > 0 && (
                  <span className="px-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-mono">
                    {allCards.length}
                  </span>
                )}
                {t.id === 'mistakes' && mistakeCount > 0 && (
                  <span className="px-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-mono">
                    {mistakeCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {section === 'overview' && (
        <div className="space-y-5">
          {/* Top-right Monthly Review Card trigger (V8.2 §9 Phase 3, zero extra tabs) */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs text-slate-500">
              本地学习档案 · 实时统计连击天数、复习进度、专项完成情况与阶段对比记录
            </div>
            <button
              type="button"
              onClick={() => setShowMonthlyCard(true)}
              className="px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-2xs transition"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>生成本月成长复盘卡（支持存图）</span>
            </button>
          </div>

          {/* Core Reservoir Stats (Separate screened_known vs FSRS mastered per ADR-05) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <div className="text-slate-500">连续坚持</div>
              <div className="text-2xl font-extrabold font-mono text-amber-500 flex items-center gap-1 mt-1">
                <Flame className="w-5 h-5" />
                <span>{streakDays} 天</span>
              </div>
            </div>
            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <div className="text-slate-500">已牢记词卡 (≥21天)</div>
              <div className="text-2xl font-extrabold font-mono text-emerald-600 mt-1">
                {masteredFsrsCount}
              </div>
              <div className="text-[11px] text-slate-400">已入库共 {allCards.length} 张</div>
            </div>
            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <div className="text-slate-500">已筛过熟词（独立统计）</div>
              <div className="text-2xl font-extrabold font-mono text-slate-700 dark:text-slate-200 mt-1">
                {screenedKnownCount}
              </div>
              <div className="text-[11px] text-slate-400">不计入复习本牢记数</div>
            </div>
            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <div className="text-slate-500">专项已完成 / 已达标</div>
              <div className="text-2xl font-extrabold font-mono text-indigo-600 mt-1">
                {masteredAtomsCount}
              </div>
            </div>
          </div>

          {/* 4D CAT Profile + 28d Heatmap */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
              <div className="flex items-center justify-between">
                <div className="text-base font-extrabold">四项能力水平评估</div>
                <span
                  data-me-cat-badge={activeTrackId}
                  className="px-2.5 py-1 rounded-full bg-blue-600/10 text-blue-700 dark:text-blue-300 text-xs font-mono font-bold"
                >
                  {activeTrackId !== 'ielts'
                    ? profile?.catProfile
                      ? `CEFR ${getCatProfileCefrLabel(profile.catProfile, isPureEnglish)}`
                      : '未定级'
                    : `估分 ${profile?.catProfile?.estimatedBand || '未定级'}`}
                </span>
              </div>
              {profile?.catProfile ? (
                <div className="grid grid-cols-2 gap-2.5 text-xs">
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
                        className={`p-3 rounded-xl border ${
                          isWeak
                            ? 'border-amber-500/40 bg-amber-500/8'
                            : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950'
                        }`}
                      >
                        <div className="font-bold flex items-center justify-between">
                          <span>{DIM_LABELS[dim]}</span>
                          <span className="font-mono">{isUntested ? '未测' : pct}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {isUntested
                            ? '未测'
                            : `${LEVEL_NAMES[lv] || 'A2'}${isWeak ? ' · 优先补强' : ''}`}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-slate-500">完成 3 分钟四项水平测试后可查看各项评估，并自动把已达标的基础项标为已达标。</p>
              )}

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onOpenStageZero('cat_quiz')}
                  className="px-3.5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  {profile?.catProfile ? <RotateCcw className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{profile?.catProfile ? '重新做水平测试' : '开始 3 分钟测试'}</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenCambridgeModal}
                  className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <NotebookPen className="w-3.5 h-3.5" />
                  <span>录入模考错题</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
              <div className="text-base font-extrabold">近 28 天学习热力图</div>
              <div className="grid grid-cols-7 gap-1.5">
                {recent28Keys.map((dk) => {
                  const score = activityMap.get(dk) || 0;
                  const cls =
                    score >= 25
                      ? 'bg-emerald-600'
                      : score >= 10
                        ? 'bg-emerald-500/75'
                        : score > 0
                          ? 'bg-emerald-400/45'
                          : 'bg-slate-100 dark:bg-slate-800';
                  return (
                    <div
                      key={dk}
                      title={`${dk}: 活跃度 ${score}`}
                      className={`h-8 rounded-lg ${cls} ${dk === todayKey ? 'ring-2 ring-blue-500' : ''}`}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* V8.1 English Time Machine (Strictly housed inside 能力总览, zero extra tabs) */}
          <Suspense fallback={<div className="p-6 text-center text-xs text-slate-500">加载英语时光机...</div>}>
            <TimeMachinePanel profile={profile} onNotify={onNotify} />
          </Suspense>

          <CoachReviewPanel
            onPlanUpdated={onPlanUpdated}
            onGoAiKeySettings={onGoAiKeySettings}
            onNotify={onNotify}
          />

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

      {section === 'deck' && (
        <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">加载复习本...</div>}>
          <FsrsView
            profile={profile}
            initialSubView="review"
            initialDeckMode={initialDeckMode}
            initialTypeFilter={initialDeckCardType}
            useSoftKeyboard={useSoftKeyboard}
            onNotify={onNotify}
            onGoVocabLadder={onGoVocabLadder}
            onAdvanceFlow={onAdvanceFlow}
          />
        </Suspense>
      )}

      {section === 'mistakes' && (
        <div className="space-y-5">
          <Suspense fallback={null}>
            <WritingRevisionDiffGroup />
          </Suspense>
          <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">加载错题本...</div>}>
            <MistakeReflowPanel
              onNotify={onNotify}
              onOpenClinicAtom={onOpenClinicAtom}
              onOpenParaphraseBank={onOpenParaphraseBank}
              onPlanUpdated={onPlanUpdated}
            />
          </Suspense>
        </div>
      )}
    </div>
  );
};
