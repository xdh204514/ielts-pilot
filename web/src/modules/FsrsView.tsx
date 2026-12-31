import React, { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowRight } from 'lucide-react';
import { db } from '../db/db';
import { FSRS_BACKLOG_OVERLOAD_THRESHOLD } from '../engine/localPlannerL0';
import {
  CARD_TYPE_LABELS,
  FsrsDeckExplorer,
} from '../features/fsrs/FsrsDeckExplorer';
import {
  canPlayFsrsFrontAudio,
  FsrsReviewStage,
  maskAnswerInContextSentence,
} from '../features/fsrs/FsrsReviewStage';
import { MistakeReflowPanel } from '../features/fsrs/MistakeReflowPanel';
import {
  computeVocabDeckOverview,
  type DeckCardTypeFilter,
} from '../features/vocab/vocabCatalogHelpers';
import type { UserProfileRecord } from '../types/pack';

export { CARD_TYPE_LABELS, canPlayFsrsFrontAudio, maskAnswerInContextSentence };

export interface FsrsViewProps {
  profile?: UserProfileRecord;
  initialSubView?: 'review' | 'mistakes';
  initialDeckMode?: 'review' | 'deck_list';
  initialTypeFilter?: DeckCardTypeFilter;
  useSoftKeyboard: boolean;
  onNotify: (msg: string) => void;
  onGoVocabLadder?: () => void;
  onOpenClinicAtom?: (atomId: string) => void;
  onOpenParaphraseBank?: () => void;
  onPlanUpdated?: () => void;
  onAdvanceFlow?: () => void;
}

/**
 * V9 Modular FSRS Deck Shell:
 * - Split cleanly across `FsrsReviewStage`, `FsrsDeckExplorer`, and `MistakeReflowPanel`.
 * - Active review prompt enforces `data-no-lookup={!flipped ? 'true' : undefined}` anti-spoiler isolation.
 */
export const FsrsView: React.FC<FsrsViewProps> = ({
  profile,
  initialSubView = 'review',
  initialDeckMode,
  initialTypeFilter,
  useSoftKeyboard,
  onNotify,
  onGoVocabLadder,
  onOpenClinicAtom,
  onOpenParaphraseBank,
  onPlanUpdated,
  onAdvanceFlow,
}) => {
  const isMistakesOnly = initialSubView === 'mistakes';
  const [mode, setMode] = useState<'review' | 'deck_list'>(initialDeckMode || 'review');
  const [nowCutoff, setNowCutoff] = useState(() => Date.now());

  useEffect(() => {
    if (initialDeckMode) setMode(initialDeckMode);
  }, [initialDeckMode]);

  const allCards = useLiveQuery(
    async () => (isMistakesOnly ? [] : await db.fsrsCards.orderBy('due').toArray()),
    [isMistakesOnly]
  );
  const screenedKnownCount =
    useLiveQuery(
      async () =>
        isMistakesOnly ? 0 : await db.vocabScreening.where('decision').equals('known').count(),
      [isMistakesOnly]
    ) ?? 0;

  const deckOverview = useMemo(
    () => computeVocabDeckOverview(allCards || [], nowCutoff),
    [allCards, nowCutoff]
  );

  if (isMistakesOnly) {
    return (
      <MistakeReflowPanel
        onNotify={onNotify}
        onOpenClinicAtom={onOpenClinicAtom}
        onOpenParaphraseBank={onOpenParaphraseBank}
        onPlanUpdated={onPlanUpdated}
      />
    );
  }

  const isBacklogOverloaded = deckOverview.dueToday > FSRS_BACKLOG_OVERLOAD_THRESHOLD;

  const isManagedByHub = initialDeckMode !== undefined;

  return (
    <div className="space-y-5">
      {/* Reservoir Summary & Separate Statistics (screened_known vs FSRS mastered per ADR-05) */}
      <div className="pb-3 border-b border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-5 sm:gap-7 text-xs sm:text-sm">
          <div>
            <div className="text-[var(--ink-muted)] text-xs font-medium">今日到期</div>
            <div className="mt-0.5 text-xl font-bold font-mono tabular-nums text-[var(--brand-text)]">
              {deckOverview.dueToday}
            </div>
          </div>
          <div>
            <div className="text-[var(--ink-muted)] text-xs font-medium">复习本总数</div>
            <div className="mt-0.5 text-xl font-bold font-mono tabular-nums text-[var(--ink-primary)]">
              {deckOverview.total}
            </div>
          </div>
          <div>
            <div className="text-[var(--ink-muted)] text-xs font-medium">间隔稳固掌握 (≥21d)</div>
            <div className="mt-0.5 text-xl font-bold font-mono tabular-nums text-[var(--ink-primary)]">
              {deckOverview.mastered}
            </div>
          </div>
          <div>
            <div className="text-[var(--ink-muted)] text-xs font-medium">已筛过熟词（独立统计）</div>
            <div className="mt-0.5 text-xl font-bold font-mono tabular-nums text-[var(--ink-secondary)]">
              {screenedKnownCount}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isManagedByHub && (
            <div className="inline-flex rounded-xl bg-[var(--surface-inset)] p-1 gap-1 text-xs font-medium">
              <button
                type="button"
                onClick={() => setMode('review')}
                className={`px-3 py-1.5 rounded-[10px] transition ${
                  mode === 'review'
                    ? 'bg-[var(--surface-card)] text-[var(--brand-text)] shadow-2xs'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                到期复习 ({deckOverview.dueToday})
              </button>
              <button
                type="button"
                onClick={() => setMode('deck_list')}
                className={`px-3 py-1.5 rounded-[10px] transition ${
                  mode === 'deck_list'
                    ? 'bg-[var(--surface-card)] text-[var(--brand-text)] shadow-2xs'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                已入库检索 ({deckOverview.total})
              </button>
            </div>
          )}
          {onGoVocabLadder && !isBacklogOverloaded && (
            <button
              type="button"
              onClick={onGoVocabLadder}
              className="min-h-[40px] px-3.5 py-2 rounded-[10px] border border-[var(--border-strong)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
            >
              <span>去「词汇工坊」挑词加入</span>
              <ArrowRight className="w-3.5 h-3.5 stroke-[1.75] shrink-0" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {mode === 'review' ? (
        <FsrsReviewStage
          profile={profile}
          allCards={allCards}
          deckOverview={deckOverview}
          nowCutoff={nowCutoff}
          onRefreshNowCutoff={setNowCutoff}
          useSoftKeyboard={useSoftKeyboard}
          onNotify={onNotify}
          onGoVocabLadder={onGoVocabLadder}
          onAdvanceFlow={onAdvanceFlow}
        />
      ) : (
        <FsrsDeckExplorer
          allCards={allCards || []}
          nowCutoff={nowCutoff}
          initialTypeFilter={initialTypeFilter}
          onGoVocabLadder={onGoVocabLadder}
          onNotify={onNotify}
        />
      )}
    </div>
  );
};
