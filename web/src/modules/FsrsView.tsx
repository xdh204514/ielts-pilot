import React, { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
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

  return (
    <div className="space-y-5">
      {/* Reservoir Summary & Separate Statistics (screened_known vs FSRS mastered per ADR-05) */}
      <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm">
          <div>
            <div className="text-slate-500 text-xs">今日到期</div>
            <div className="text-xl font-extrabold font-mono text-blue-600 dark:text-blue-400">
              {deckOverview.dueToday}
            </div>
          </div>
          <div>
            <div className="text-slate-500 text-xs">复习本总数</div>
            <div className="text-xl font-extrabold font-mono">{deckOverview.total}</div>
          </div>
          <div>
            <div className="text-slate-500 text-xs">间隔稳固掌握 (≥21d)</div>
            <div className="text-xl font-extrabold font-mono text-emerald-600 dark:text-emerald-400">
              {deckOverview.mastered}
            </div>
          </div>
          <div>
            <div className="text-slate-500 text-xs">已筛过熟词（独立统计）</div>
            <div className="text-xl font-extrabold font-mono text-slate-600 dark:text-slate-300">
              {screenedKnownCount}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => setMode('review')}
              className={`px-3 py-1.5 rounded-lg transition ${
                mode === 'review' ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs' : 'text-slate-500'
              }`}
            >
              到期复习 ({deckOverview.dueToday})
            </button>
            <button
              type="button"
              onClick={() => setMode('deck_list')}
              className={`px-3 py-1.5 rounded-lg transition ${
                mode === 'deck_list' ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs' : 'text-slate-500'
              }`}
            >
              已入库检索 ({deckOverview.total})
            </button>
          </div>
          {onGoVocabLadder && !isBacklogOverloaded && (
            <button
              type="button"
              onClick={onGoVocabLadder}
              className="px-3.5 py-2 rounded-xl bg-blue-600/10 hover:bg-blue-600/15 text-blue-700 dark:text-blue-300 text-xs font-bold transition"
            >
              去「词汇工坊」挑词加入 →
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
          onNotify={onNotify}
        />
      )}
    </div>
  );
};
