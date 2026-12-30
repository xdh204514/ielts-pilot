import React, { Suspense, useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  AlertCircle,
  BookMarked,
  Layers,
  Plus,
  Sparkles,
} from 'lucide-react';
import { lazyWithRetry } from '../app/lazyWithRetry';
import {
  buildReviewHash,
  navigateHash,
  type DeckCardTypeParam,
  type ReviewSectionId,
} from '../app/Router';
import { db, hydrateProfileV9Defaults } from '../db/db';
import type { BenchmarkTrackId, UserProfileRecord } from '../types/pack';

// Secondary lazy chunks strictly via lazyWithRetry() (Guardrails §3.1 & V9 Spec §6.1 #2)
const FsrsView = lazyWithRetry(() =>
  import('./FsrsView').then((m) => ({ default: m.FsrsView }))
);
const MistakeReflowPanel = lazyWithRetry(() =>
  import('../features/fsrs/MistakeReflowPanel').then((m) => ({ default: m.MistakeReflowPanel }))
);
const WritingRevisionDiffGroup = lazyWithRetry(() =>
  import('../features/writing/WritingRevisionDiffGroup').then((m) => ({
    default: m.WritingRevisionDiffGroup,
  }))
);
const ExamReflowModal = lazyWithRetry(() =>
  import('../components/ExamReflowModal').then((m) => ({ default: m.ExamReflowModal }))
);

export interface ReviewHubViewProps {
  section: ReviewSectionId;
  initialCardType?: DeckCardTypeParam;
  action?: 'import';
  activeTrackId?: BenchmarkTrackId;
  liveDueCount?: number;
  profile?: UserProfileRecord;
  useSoftKeyboard?: boolean;
  onSelectSection?: (section: ReviewSectionId) => void;
  onClearAction?: () => void;
  onOpenCambridgeModal?: () => void;
  onGoVocabLadder?: () => void;
  onOpenClinicAtom?: (atomId: string) => void;
  onOpenParaphraseBank?: () => void;
  onAdvanceFlow?: () => void;
  onPlanUpdated?: () => void;
  onNotify?: (msg: string) => void;
}

const REVIEW_TABS: ReadonlyArray<{
  id: ReviewSectionId;
  Icon: React.ComponentType<{ className?: string }>;
  label: string;
}> = [
  { id: 'due', Icon: Layers, label: '到期复习' },
  { id: 'cards', Icon: BookMarked, label: '词卡与护照' },
  { id: 'mistakes', Icon: AlertCircle, label: '错题与回流' },
];

const NOOP = () => {};

export const ReviewHubView: React.FC<ReviewHubViewProps> = ({
  section,
  initialCardType,
  action,
  activeTrackId,
  liveDueCount,
  profile,
  useSoftKeyboard = false,
  onSelectSection,
  onClearAction,
  onOpenCambridgeModal,
  onGoVocabLadder,
  onOpenClinicAtom,
  onOpenParaphraseBank,
  onAdvanceFlow,
  onPlanUpdated,
  onNotify = NOOP,
}) => {
  const [localReflowOpen, setLocalReflowOpen] = useState(false);

  const hydratedProfile = hydrateProfileV9Defaults(profile);
  const resolvedTrackId: BenchmarkTrackId =
    activeTrackId || hydratedProfile.activeTrackId || 'ielts';

  const allCardsCount = useLiveQuery(() => db.fsrsCards.count(), []) ?? 0;
  const queriedDueCount =
    useLiveQuery(
      async () =>
        liveDueCount !== undefined
          ? liveDueCount
          : await db.fsrsCards.where('due').belowOrEqual(Date.now()).count(),
      [liveDueCount, allCardsCount]
    ) ?? 0;
  const dueCount = liveDueCount ?? queriedDueCount;

  const mistakeCount =
    useLiveQuery(() => db.mistakeLedger.filter((m) => !m.revokedAt).count(), []) ?? 0;

  const handleOpenReflowModal = () => {
    if (onOpenCambridgeModal) {
      onOpenCambridgeModal();
    } else {
      setLocalReflowOpen(true);
    }
  };

  // Support `#/review/mistakes?action=import` deep-link auto-opening the exam reflow modal
  useEffect(() => {
    if (section === 'mistakes' && action === 'import') {
      if (onOpenCambridgeModal) {
        onOpenCambridgeModal();
      } else {
        setLocalReflowOpen(true);
      }
      onClearAction?.();
    }
  }, [action, onClearAction, onOpenCambridgeModal, section]);

  const handleSelectTab = (next: ReviewSectionId) => {
    if (onSelectSection) {
      onSelectSection(next);
    } else {
      navigateHash(buildReviewHash(next));
    }
  };

  return (
    <div className="space-y-5" data-review-hub-section={section}>
      <div className="border-b border-slate-200 dark:border-slate-800 overflow-x-auto">
        <div className="flex items-center gap-1 min-w-max" role="tablist" aria-label="复习库分区">
          {REVIEW_TABS.map((t) => {
            const active = section === t.id;
            const TabIcon = t.Icon;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-review-subtab={t.id}
                onClick={() => handleSelectTab(t.id)}
                className={`px-3.5 py-3 text-sm font-bold flex items-center gap-2 border-b-2 -mb-px transition whitespace-nowrap ${
                  active
                    ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <TabIcon className="w-4 h-4 stroke-[1.85]" />
                <span>{t.label}</span>
                {t.id === 'due' && dueCount > 0 && (
                  <span
                    data-review-tab-due-badge="true"
                    className="px-1.5 py-0.5 rounded-full bg-blue-600 text-white text-xs leading-none font-bold tabular-nums"
                  >
                    {dueCount > 99 ? '99+' : dueCount}
                  </span>
                )}
                {t.id === 'cards' && (
                  <span
                    data-review-tab-cards-count="true"
                    className="px-1.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs leading-none font-semibold tabular-nums"
                  >
                    {allCardsCount}
                  </span>
                )}
                {t.id === 'mistakes' && (
                  <span
                    data-review-tab-mistakes-count="true"
                    className="px-1.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs leading-none font-semibold tabular-nums"
                  >
                    {mistakeCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {section === 'due' && (
        <Suspense
          fallback={
            <div className="p-8 text-center text-sm text-slate-500">加载到期复习舞台...</div>
          }
        >
          <FsrsView
            key="review-due"
            profile={profile}
            initialSubView="review"
            initialDeckMode="review"
            initialTypeFilter={initialCardType}
            useSoftKeyboard={useSoftKeyboard}
            onNotify={onNotify}
            onGoVocabLadder={onGoVocabLadder}
            onAdvanceFlow={onAdvanceFlow}
          />
        </Suspense>
      )}

      {section === 'cards' && (
        <Suspense
          fallback={
            <div className="p-8 text-center text-sm text-slate-500">加载词卡与护照检索...</div>
          }
        >
          <FsrsView
            key="review-cards"
            profile={profile}
            initialSubView="review"
            initialDeckMode="deck_list"
            initialTypeFilter={initialCardType}
            useSoftKeyboard={useSoftKeyboard}
            onNotify={onNotify}
            onGoVocabLadder={onGoVocabLadder}
            onAdvanceFlow={onAdvanceFlow}
          />
        </Suspense>
      )}

      {section === 'mistakes' && (
        <div className="space-y-5">
          {/* Authoritative entry card for Mock Exam Mistake Entry & AI Batch Note Splitting (§1.3 & §3.3 #6) */}
          <div className="p-5 rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] shadow-[var(--shadow-card)] flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <div className="text-base font-bold text-slate-900 dark:text-slate-100">
                线下套卷与模考错题回流工作台
              </div>
              <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">
                粘贴整段错题笔记或生词句即可自动拆解为防透题抗遗忘词卡，并将高频薄弱考点回流至对应基础工坊。
              </p>
            </div>
            <button
              type="button"
              data-review-open-exam-reflow="true"
              onClick={handleOpenReflowModal}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold inline-flex items-center gap-2 shadow-2xs transition shrink-0"
            >
              <Plus className="w-4 h-4 stroke-[1.85]" />
              <Sparkles className="w-4 h-4 stroke-[1.85]" />
              <span>+ 录入错题 / AI 批量拆卡</span>
            </button>
          </div>

          <Suspense fallback={null}>
            <WritingRevisionDiffGroup />
          </Suspense>

          <Suspense
            fallback={
              <div className="p-8 text-center text-sm text-slate-500">加载错题雷达与回流清单...</div>
            }
          >
            <MistakeReflowPanel
              onNotify={onNotify}
              onOpenClinicAtom={onOpenClinicAtom}
              onOpenParaphraseBank={onOpenParaphraseBank}
              onPlanUpdated={onPlanUpdated}
            />
          </Suspense>

          {!onOpenCambridgeModal && localReflowOpen && (
            <Suspense fallback={null}>
              <ExamReflowModal
                open={localReflowOpen}
                activeTrackId={resolvedTrackId}
                onClose={() => setLocalReflowOpen(false)}
                onSuccess={(msg) => {
                  onNotify(msg);
                  onPlanUpdated?.();
                }}
              />
            </Suspense>
          )}
        </div>
      )}
    </div>
  );
};
