import React, { Suspense, useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  AlertCircle,
  BookMarked,
  Layers,
  Plus,
} from 'lucide-react';
import { lazyWithRetry } from '../app/lazyWithRetry';
import { FluidGliderTrack, FluidStage } from '../components/FluidMotion';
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
  Icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;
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
    <div className="space-y-6" data-review-hub-section={section}>
      {/* Open Editorial Header & Monochrome Segmented Sub-Tabs */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--ink-primary)]">
            复习库
          </h1>
          <p className="text-sm text-[var(--ink-secondary)]">
            动态抗遗忘队列、词卡护照与错题拆卡回流
          </p>
        </div>

        <div className="overflow-x-auto">
          <FluidGliderTrack
            activeKey={section}
            variant="pill"
            className="inline-flex items-center gap-1 rounded-xl bg-[var(--surface-inset)] p-1 min-w-max"
            role="tablist"
            aria-label="复习库分区"
          >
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
                  data-fluid-active={active ? 'true' : undefined}
                  onClick={() => handleSelectTab(t.id)}
                  className={`relative z-10 min-h-[38px] px-3.5 py-1.5 rounded-[10px] text-[13.5px] font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap active:scale-[0.985] ${
                    active
                      ? 'text-[var(--brand-text)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <TabIcon className="w-4 h-4 stroke-[1.75] shrink-0" aria-hidden="true" />
                  <span>{t.label}</span>
                  {t.id === 'due' && dueCount > 0 && (
                    <span
                      data-review-tab-due-badge="true"
                      className="px-1.5 py-0.5 rounded-md bg-[var(--brand-primary)] text-white text-xs leading-none font-medium tabular-nums"
                    >
                      {dueCount > 99 ? '99+' : dueCount}
                    </span>
                  )}
                  {t.id === 'cards' && (
                    <span
                      data-review-tab-cards-count="true"
                      className="px-1.5 py-0.5 rounded-md bg-zinc-900/[0.06] dark:bg-zinc-100/[0.08] text-[var(--ink-secondary)] text-xs leading-none font-medium tabular-nums"
                    >
                      {allCardsCount}
                    </span>
                  )}
                  {t.id === 'mistakes' && (
                    <span
                      data-review-tab-mistakes-count="true"
                      className="px-1.5 py-0.5 rounded-md bg-zinc-900/[0.06] dark:bg-zinc-100/[0.08] text-[var(--ink-secondary)] text-xs leading-none font-medium tabular-nums"
                    >
                      {mistakeCount}
                    </span>
                  )}
                </button>
              );
            })}
          </FluidGliderTrack>
        </div>
      </header>

      <FluidStage target="hub" stageKey={section}>
      {section === 'due' && (
        <Suspense
          fallback={
            <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
              加载到期复习舞台...
            </div>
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
            <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
              加载词卡与护照检索...
            </div>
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
          {/* Authoritative entry card for Mock Exam Mistake Entry & AI Batch Note Splitting */}
          <div className="p-5 sm:p-6 rounded-2xl surface-card flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <h2 className="text-base font-semibold text-[var(--ink-primary)]">
                线下套卷与模考错题回流工作台
              </h2>
              <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                粘贴整段错题笔记或生词句即可自动拆解为防透题抗遗忘词卡，并将高频薄弱考点回流至对应基础工坊。
              </p>
            </div>
            <button
              type="button"
              data-review-open-exam-reflow="true"
              onClick={handleOpenReflowModal}
              className="min-h-[44px] px-4 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium inline-flex items-center gap-2 active:scale-[0.99] transition shrink-0"
            >
              <Plus className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              <span>录入错题 / AI 批量拆卡</span>
            </button>
          </div>

          <Suspense fallback={null}>
            <WritingRevisionDiffGroup />
          </Suspense>

          <Suspense
            fallback={
              <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
                加载错题雷达与回流清单...
              </div>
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
      </FluidStage>
    </div>
  );
};
