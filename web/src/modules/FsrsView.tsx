import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Check, ChevronDown, ChevronUp, PenLine, Volume2 } from 'lucide-react';
import { navigateHash } from '../app/Router';
import { AntiCheatKeyboard } from '../components/AntiCheatKeyboard';
import { LocalGrammarHintsPanel } from '../components/LocalGrammarHintsPanel';
import {
  buildFlowStepId,
  computeRealtimeAtomWeakWeights,
  db,
  loadV8Manifest,
  markFlowStepDone,
  PARAPHRASE_BANK_REFLOW_ATOM_ID,
  recordMistakeEvent,
  recordPracticeActivity,
  setAtomCooldown,
  updateCardMySentence,
  type AtomWeakSignal,
} from '../db/db';
import { playPronunciation } from '../engine/audioEngine';
import {
  buildMixedFsrsBatchQueue,
  getAllowedFsrsRatings,
  gradeFsrsCard,
  isConceptFsrsCard,
  MAX_CONCEPT_CARDS_PER_BATCH,
  previewCardGrades,
  requiresMandatoryTyping,
  undoFsrsGrade,
  type FsrsUndoToken,
} from '../engine/fsrsScheduler';
import {
  formatUnifiedTopicLabel,
  SEMANTIC_TOKENS,
  UNIFIED_TOPIC_LIST,
} from '../engine/semanticTokens';
import { lookupRootInfo, lookupWordSyllables } from '../engine/wordLookup';
import type { RootLookupEntry } from '../types/v8';
import { playErrorThud, playKeyClick, playMilestoneChord, playSuccessDing } from '../engine/soundEffects';
import { evaluateSentenceBuilderInput } from '../engine/sentenceBuilderEngine';
import { computePureCharDiff, isAnswerAccepted, type PureSpellDiffResult } from '../engine/spellDiff';
import {
  formatMaskedWordHint,
  normalizeSpellingRamp,
  spellingTierLabel,
} from '../engine/spellingRamp';
import { ConceptCardReviewStage } from '../features/vocab/ConceptCardReviewStage';
import {
  classifyVocabRowStatus,
  computeVocabDeckOverview,
  formatNextDueLabel,
  type DeckCardTypeFilter,
} from '../features/vocab/vocabCatalogHelpers';
import type { CardKind, FsrsCardRecord, UserProfileRecord } from '../types/pack';
import type { FsrsCardTypeV8 } from '../types/v8';

interface FsrsViewProps {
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

const CARD_TYPE_LABELS: Record<FsrsCardTypeV8, string> = {
  vocab: '核心词',
  spell: '听力拼写',
  colloc: '固定搭配',
  root: '词根家族',
  rule: '语法与拼写要点',
  sentence: '长难句',
};

export function canPlayFsrsFrontAudio(params: {
  flipped: boolean;
  isEnglishPromptCard: boolean;
  cardKind: CardKind;
}): boolean {
  if (params.flipped) return true;
  return params.isEnglishPromptCard || params.cardKind === 'listening_spell';
}

export function maskAnswerInContextSentence(
  sentence: string,
  answers: readonly string[],
  fallbackWord?: string
): string {
  const candidates = [...answers, ...(fallbackWord ? [fallbackWord] : [])]
    .map((s) => s.replace(/^\([^)]+\)\s*/, '').trim())
    .filter((s) => s.length >= 2)
    .sort((a, b) => b.length - a.length);
  if (candidates.length === 0) return sentence;
  let out = sentence;
  for (const cand of candidates) {
    const escaped = cand.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`\\b${escaped}\\b`, 'gi');
    out = out.replace(re, '________');
  }
  return out;
}

function renderHighlightedWordInSentence(sentence: string, targetWord?: string): React.ReactNode {
  const clean = (targetWord || '').replace(/^\([^)]+\)\s*/, '').trim();
  if (!clean || clean.length < 2) return sentence;
  const escaped = clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`(\\b${escaped}\\b)`, 'gi');
  const parts = sentence.split(re);
  if (parts.length <= 1) return sentence;
  return parts.map((part, idx) =>
    part.toLowerCase() === clean.toLowerCase() ? (
      <mark
        key={`${part}_${idx}`}
        className="px-1 rounded bg-blue-600/12 text-blue-700 dark:text-blue-300 font-bold"
      >
        {part}
      </mark>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

/**
 * V8.0 FSRS Deck Reservoir (ADR-08 / ADR-09):
 * - Strictly manages ONLY enrolled FSRS cards (review queue, mastery stats, topic/type search).
 * - Unenrolled full vocabulary catalogs live exclusively in `英语基础 → 词汇阶梯`.
 * - `cardType: 'root' | 'rule'` directly reuses `ConceptCardReviewStage`.
 * - Anti-spoiler: hints, cloze patterns, and root breakdown stay hidden until user toggle or `flipped === true`.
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
  const [typeFilter, setTypeFilter] = useState<DeckCardTypeFilter>(initialTypeFilter || 'all');

  useEffect(() => {
    if (initialDeckMode) setMode(initialDeckMode);
  }, [initialDeckMode]);

  useEffect(() => {
    if (initialTypeFilter) setTypeFilter(initialTypeFilter);
  }, [initialTypeFilter]);
  const [topicFilter, setTopicFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [atomTitles, setAtomTitles] = useState<Record<string, string>>({});
  const [reflowRefreshTick, setReflowRefreshTick] = useState(0);

  const allCards = useLiveQuery(() => db.fsrsCards.orderBy('due').toArray(), []);
  const screenedKnownCount =
    useLiveQuery(() => db.vocabScreening.where('decision').equals('known').count(), []) ?? 0;
  const mistakes = useLiveQuery(
    () =>
      isMistakesOnly
        ? db.mistakeLedger
            .orderBy('ts')
            .reverse()
            .filter((m) => !m.revokedAt)
            .limit(100)
            .toArray()
        : [],
    [isMistakesOnly]
  );
  const weakSignals = useLiveQuery<AtomWeakSignal[]>(
    () => (isMistakesOnly ? computeRealtimeAtomWeakWeights() : []),
    [isMistakesOnly, mistakes?.length, reflowRefreshTick]
  );

  useEffect(() => {
    if (!isMistakesOnly) return;
    let alive = true;
    void loadV8Manifest()
      .then((m) => {
        if (!alive) return;
        const map: Record<string, string> = {};
        for (const entry of m.clinicAtomRegistry || []) {
          map[entry.atomId] = entry.title;
        }
        map[PARAPHRASE_BANK_REFLOW_ATOM_ID] = '336 组英英同义替换网（阅读/听力改写）';
        setAtomTitles(map);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [isMistakesOnly]);

  // Review session state
  const [nowCutoff, setNowCutoff] = useState(() => Date.now());
  const [practiceAhead, setPracticeAhead] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [typed, setTyped] = useState('');
  const [showSpellHint, setShowSpellHint] = useState(false);
  const [showClozeHint, setShowClozeHint] = useState(false);
  const [liveRootInfo, setLiveRootInfo] = useState<RootLookupEntry | null>(null);
  const [liveSyllables, setLiveSyllables] = useState<string | null>(null);
  const [showMySentenceEditor, setShowMySentenceEditor] = useState(false);
  const [mySentenceDraft, setMySentenceDraft] = useState('');
  const [savingMySentence, setSavingMySentence] = useState(false);
  const [expandedDeckCardId, setExpandedDeckCardId] = useState<string | null>(null);
  const [deckSentenceDraft, setDeckSentenceDraft] = useState('');
  const [savingDeckSentence, setSavingDeckSentence] = useState(false);
  const [spellOk, setSpellOk] = useState(true);
  const [shakeError, setShakeError] = useState(false);
  const [diffResult, setDiffResult] = useState<PureSpellDiffResult | null>(null);
  const [pendingMistakeId, setPendingMistakeId] = useState<string | undefined>(undefined);
  const [batchDone, setBatchDone] = useState(0);
  const [batchCorrect, setBatchCorrect] = useState(0);
  const [batchQueueIds, setBatchQueueIds] = useState<string[] | null>(null);
  const [showBatchSummary, setShowBatchSummary] = useState(false);
  const [undoStack, setUndoStack] = useState<FsrsUndoToken[]>([]);
  const [aheadDoneIds, setAheadDoneIds] = useState<string[]>([]);
  const [firstKeyLatencyMs, setFirstKeyLatencyMs] = useState<number | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const cardShownAtRef = useRef<number>(Date.now());
  const firstKeyAtRef = useRef<number | null>(null);

  const deckOverview = useMemo(
    () => computeVocabDeckOverview(allCards || [], nowCutoff),
    [allCards, nowCutoff]
  );

  const dueCards = useMemo(
    () => (allCards || []).filter((c) => c.due <= nowCutoff),
    [allCards, nowCutoff]
  );

  const cardsById = useMemo(() => {
    const m = new Map<string, FsrsCardRecord>();
    for (const c of allCards || []) m.set(c.cardId, c);
    return m;
  }, [allCards]);

  useEffect(() => {
    setBatchQueueIds(null);
  }, [practiceAhead]);

  useEffect(() => {
    if (
      isMistakesOnly ||
      mode !== 'review' ||
      allCards === undefined ||
      dueCards.length > 0 ||
      practiceAhead ||
      showBatchSummary
    ) {
      return;
    }
    void markFlowStepDone(buildFlowStepId('fsrs')).catch(() => {});
  }, [allCards, dueCards.length, isMistakesOnly, mode, practiceAhead, showBatchSummary]);

  // Generate frozen batch queue once per batch (Guardrails §2.3)
  useEffect(() => {
    if (!allCards || showBatchSummary) return;
    if (batchQueueIds !== null) return;
    if (dueCards.length > 0) {
      const mixed = buildMixedFsrsBatchQueue(dueCards, 15, MAX_CONCEPT_CARDS_PER_BATCH);
      setBatchQueueIds(mixed.map((c) => c.cardId));
      return;
    }
    if (practiceAhead) {
      const doneSet = new Set(aheadDoneIds);
      const candidates = allCards.filter((c) => !doneSet.has(c.cardId));
      if (candidates.length > 0) {
        const mixed = buildMixedFsrsBatchQueue(candidates, 10, MAX_CONCEPT_CARDS_PER_BATCH);
        setBatchQueueIds(mixed.map((c) => c.cardId));
      }
    }
  }, [aheadDoneIds, allCards, batchQueueIds, dueCards, practiceAhead, showBatchSummary]);

  const activeQueue = useMemo(() => {
    if (!batchQueueIds) return [];
    return batchQueueIds
      .map((id) => cardsById.get(id))
      .filter((c): c is FsrsCardRecord => Boolean(c));
  }, [batchQueueIds, cardsById]);

  const currentCard = activeQueue[0] ?? null;
  const isConceptCard = currentCard ? isConceptFsrsCard(currentCard) : false;
  const isSentenceBuildCard = Boolean(
    currentCard && !isConceptCard && currentCard.snapshot.cardKind === 'sentence_build'
  );
  const isSpellCard =
    currentCard && !isConceptCard ? requiresMandatoryTyping(currentCard.snapshot.cardKind) : false;
  const isEnglishPromptCard = Boolean(
    currentCard &&
      !isConceptCard &&
      !isSpellCard &&
      currentCard.cardType === 'vocab' &&
      currentCard.snapshot.prompt.trim().toLowerCase() ===
        currentCard.snapshot.word.trim().toLowerCase()
  );
  const showFrontSpeakButton = currentCard
    ? canPlayFsrsFrontAudio({
        flipped,
        isEnglishPromptCard,
        cardKind: currentCard.snapshot.cardKind,
      })
    : false;
  const isUnexpiredAheadCard = Boolean(currentCard && practiceAhead && currentCard.due > nowCutoff);

  const allowedRatings = useMemo(
    () => getAllowedFsrsRatings({ spellOk, firstKeyLatencyMs }),
    [firstKeyLatencyMs, spellOk]
  );

  const speakCurrent = useCallback(() => {
    if (!currentCard) return;
    const textToSpeak =
      currentCard.snapshot.cardKind === 'sentence_build'
        ? currentCard.snapshot.answers[0] || currentCard.snapshot.word
        : currentCard.snapshot.word;
    playPronunciation({
      text: textToSpeak,
      audioUrl: currentCard.snapshot.audioUrl,
      rate: 1.0,
      accent: profile?.accent || 'en-GB',
    });
  }, [currentCard, profile?.accent]);

  const speakContextSentence = useCallback(() => {
    const sentence = currentCard?.snapshot.contextSentence?.trim();
    if (!sentence || sentence.includes('________')) return;
    playPronunciation({
      text: sentence,
      rate: 1.0,
      accent: profile?.accent || 'en-GB',
    });
  }, [currentCard?.snapshot.contextSentence, profile?.accent]);

  // Anti-spoiler reset on card change (Guardrails §1.1)
  useEffect(() => {
    setShowSpellHint(false);
    setShowClozeHint(false);
    setLiveRootInfo(null);
    setLiveSyllables(null);
    setShowMySentenceEditor(false);
    setMySentenceDraft(currentCard?.snapshot.mySentence || '');
    setSavingMySentence(false);
  }, [currentCard?.cardId]);

  // Hydrate root & syllable scaffolds STRICTLY AFTER flip (`flipped === true` per ADR-06 / Guardrails §1.1)
  useEffect(() => {
    if (!flipped || !currentCard || isConceptCard) {
      setLiveRootInfo(null);
      setLiveSyllables(null);
      return;
    }
    let alive = true;
    const targetWord = currentCard.snapshot.word || currentCard.snapshot.answers[0] || '';
    void lookupRootInfo(targetWord).then((info) => {
      if (alive) setLiveRootInfo(info ?? null);
    });
    const presetSyl =
      currentCard.snapshot.syllables && currentCard.snapshot.syllables.length > 1
        ? currentCard.snapshot.syllables.join('·')
        : null;
    if (presetSyl) {
      setLiveSyllables(presetSyl);
    } else {
      void lookupWordSyllables(targetWord).then((syl) => {
        if (alive) setLiveSyllables(syl);
      });
    }
    return () => {
      alive = false;
    };
  }, [flipped, currentCard?.cardId, isConceptCard]);

  useEffect(() => {
    if (isMistakesOnly || mode !== 'review' || !currentCard || isConceptCard || flipped || showBatchSummary) {
      return;
    }
    cardShownAtRef.current = Date.now();
    firstKeyAtRef.current = null;
    setFirstKeyLatencyMs(null);
    if (requiresMandatoryTyping(currentCard.snapshot.cardKind)) {
      if (currentCard.snapshot.cardKind === 'listening_spell') {
        speakCurrent();
      }
      if (!useSoftKeyboard) {
        window.setTimeout(() => inputRef.current?.focus(), 30);
      }
    }
  }, [currentCard?.cardId, flipped, isConceptCard, isMistakesOnly, mode, showBatchSummary, speakCurrent, useSoftKeyboard]);

  const handleCheckSpelling = useCallback(async () => {
    if (!currentCard || flipped) return;
    const latency =
      firstKeyAtRef.current !== null ? firstKeyAtRef.current - cardShownAtRef.current : null;
    setFirstKeyLatencyMs(latency);
    const ok = isAnswerAccepted(currentCard.snapshot.answers, typed);

    if (ok) {
      playSuccessDing();
      speakCurrent();
      setSpellOk(true);
      setDiffResult(null);
      setPendingMistakeId(undefined);
      setFlipped(true);
    } else {
      playErrorThud();
      setShakeError(true);
      window.setTimeout(() => setShakeError(false), 360);
      speakCurrent();
      setSpellOk(false);
      const diff = computePureCharDiff(currentCard.snapshot.answers[0], typed);
      setDiffResult(diff);
      const mId = await recordMistakeEvent({
        module: 'fsrs',
        itemId: currentCard.itemId,
        target: currentCard.snapshot.answers[0],
        userInput: typed,
        errorTags: diff.errorTags,
        deviceType: useSoftKeyboard ? 'touch-pad' : 'desktop-kb',
      });
      setPendingMistakeId(mId);
      setFlipped(true);
    }
  }, [currentCard, flipped, speakCurrent, typed, useSoftKeyboard]);

  const handleFlipRecall = useCallback(() => {
    if (!currentCard || flipped) return;
    if (requiresMandatoryTyping(currentCard.snapshot.cardKind)) return;
    playKeyClick();
    speakCurrent();
    setSpellOk(true);
    setFirstKeyLatencyMs(null);
    setDiffResult(null);
    setPendingMistakeId(undefined);
    setFlipped(true);
  }, [currentCard, flipped, speakCurrent]);

  const handleGrade = useCallback(
    async (ratingNum: 1 | 2 | 3 | 4) => {
      if (!currentCard || !allowedRatings.includes(ratingNum)) return;
      playKeyClick();
      const token = await gradeFsrsCard(currentCard, ratingNum, pendingMistakeId, {
        spellOk,
        firstKeyLatencyMs,
        isPracticeAhead: isUnexpiredAheadCard,
      });
      if (isUnexpiredAheadCard) {
        setAheadDoneIds((prev) => [...prev, currentCard.cardId]);
      }
      const nextBatchDone = batchDone + 1;
      await recordPracticeActivity({
        field: 'reviewsCount',
        delta: 1,
        completedStepId:
          nextBatchDone >= 10 || activeQueue.length <= 1 ? buildFlowStepId('fsrs') : undefined,
      });

      setUndoStack((prev) => [...prev, token]);
      setBatchQueueIds((prev) => (prev ? prev.slice(1) : prev));
      if (ratingNum >= 3 && spellOk) setBatchCorrect((c) => c + 1);
      setFlipped(false);
      setTyped('');
      setDiffResult(null);
      setPendingMistakeId(undefined);
      setNowCutoff(Date.now());

      const remainingAfter = activeQueue.length - 1;
      if (nextBatchDone >= 15 || remainingAfter <= 0) {
        playMilestoneChord();
        setBatchDone(nextBatchDone);
        setShowBatchSummary(true);
      } else {
        setBatchDone(nextBatchDone);
      }
    },
    [
      activeQueue.length,
      allowedRatings,
      batchDone,
      currentCard,
      firstKeyLatencyMs,
      isUnexpiredAheadCard,
      pendingMistakeId,
      spellOk,
    ]
  );

  const handleCommitConceptGrade = useCallback(
    async (params: {
      ratingNum: 1 | 3 | 4;
      isCorrect: boolean;
      elapsedMs: number;
      shownOptions: string[];
      pickedOptionText: string;
    }) => {
      if (!currentCard) return;
      let mistakeId: string | undefined;
      if (!params.isCorrect) {
        mistakeId = await recordMistakeEvent({
          module: 'fsrs',
          itemId: currentCard.itemId,
          target: currentCard.snapshot.headline || currentCard.snapshot.word,
          userInput: params.pickedOptionText,
          errorTags: [],
          atomIds: currentCard.snapshot.atomId ? [currentCard.snapshot.atomId] : [],
          deviceType: useSoftKeyboard ? 'touch-pad' : 'desktop-kb',
        });
      }
      await gradeFsrsCard(currentCard, params.ratingNum, mistakeId, {
        spellOk: true,
        isPracticeAhead: isUnexpiredAheadCard,
        lastOptionOrder: params.shownOptions,
      });
      if (isUnexpiredAheadCard) {
        setAheadDoneIds((prev) => [...prev, currentCard.cardId]);
      }
      const nextBatchDone = batchDone + 1;
      await recordPracticeActivity({
        field: 'reviewsCount',
        delta: 1,
        completedStepId:
          nextBatchDone >= 10 || activeQueue.length <= 1 ? buildFlowStepId('fsrs') : undefined,
      });

      // Concept cards never enter undoStack (Guardrails §2.3)
      setBatchQueueIds((prev) => (prev ? prev.slice(1) : prev));
      if (params.isCorrect) setBatchCorrect((c) => c + 1);
      setNowCutoff(Date.now());

      const remainingAfter = activeQueue.length - 1;
      if (nextBatchDone >= 15 || remainingAfter <= 0) {
        playMilestoneChord();
        setBatchDone(nextBatchDone);
        setShowBatchSummary(true);
      } else {
        setBatchDone(nextBatchDone);
      }
    },
    [activeQueue.length, batchDone, currentCard, isUnexpiredAheadCard, useSoftKeyboard]
  );

  const handleUndo = useCallback(async () => {
    const last = undoStack[undoStack.length - 1];
    if (!last) return;
    await undoFsrsGrade(last);
    if (last.practiceOnly) {
      setAheadDoneIds((prev) => prev.filter((id) => id !== last.previousCard.cardId));
    }
    setBatchQueueIds((prev) => [last.previousCard.cardId, ...(prev || [])]);
    setUndoStack((prev) => prev.slice(0, -1));
    setBatchDone((n) => Math.max(0, n - 1));
    setFlipped(false);
    setTyped('');
    setDiffResult(null);
    setNowCutoff(Date.now());
    onNotify('已撤销上一张卡片评分');
  }, [onNotify, undoStack]);

  // Mistakes Ledger Mode
  if (isMistakesOnly) {
    const activeSignals = weakSignals || [];
    const handleMuteSignal = async (sig: AtomWeakSignal) => {
      await setAtomCooldown(sig.atomId, sig.targetRoute === 'paraphrase' ? 'vocab' : 'clinic', 7);
      setReflowRefreshTick((t) => t + 1);
      onPlanUpdated?.();
      onNotify('已暂停该项错题提醒 7 天');
    };
    const handleJumpSignal = (sig: AtomWeakSignal) => {
      if (sig.targetRoute === 'paraphrase') {
        onOpenParaphraseBank?.();
      } else {
        onOpenClinicAtom?.(sig.atomId);
      }
    };

    return (
      <div className="space-y-5">
        {/* ADR-07 Real-Time High-SNR Mistake Reflow Diagnostics */}
        <div
          data-reflow-diagnostics="true"
          className="p-4 sm:p-5 rounded-2xl border border-amber-500/30 bg-amber-50/40 dark:bg-amber-950/15 space-y-3 text-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                🩺 近期常错重点推荐（近 14 天统计）
              </h2>
              <p className="text-slate-600 dark:text-slate-300 mt-0.5">
                触发条件：7 天衰减权 ≥ 1.8 且跨 ≥ 2 天或 ≥ 2 题 · 每日最多推送 1 条 · 完成后或静音进入 7 天冷却 ·{' '}
                <strong>Harper 写作语法提示绝不自动插队</strong>
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-900 border border-amber-500/30 font-mono font-bold text-amber-800 dark:text-amber-300">
              待补漏 {activeSignals.filter((s) => s.eligibleForReflow).length} 项
            </span>
          </div>

          {activeSignals.length === 0 ? (
            <div className="p-3 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 text-slate-500">
              近 14 天暂无高频重复出错项（偶尔错一次不会打扰你）。
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {activeSignals.map((sig) => {
                const remainDays =
                  sig.inCooldown && sig.cooldownUntil
                    ? Math.max(1, Math.ceil((sig.cooldownUntil - Date.now()) / (24 * 3600 * 1000)))
                    : 0;
                const title =
                  atomTitles[sig.atomId] ||
                  (sig.targetRoute === 'paraphrase'
                    ? '336 组英英同义替换网（专治 synonym_paraphrase）'
                    : sig.atomId);
                return (
                  <div
                    key={sig.atomId}
                    className={`p-3.5 rounded-xl border bg-white dark:bg-slate-900 flex flex-col justify-between gap-2.5 ${
                      sig.eligibleForReflow
                        ? 'border-amber-500/50'
                        : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-extrabold text-slate-900 dark:text-white">{title}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                            sig.eligibleForReflow
                              ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                              : sig.inCooldown
                                ? 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                                : 'bg-blue-500/10 text-blue-700 dark:text-blue-300'
                          }`}
                        >
                          {sig.eligibleForReflow
                            ? '建议重点复习'
                            : sig.inCooldown
                              ? `冷却中 · 剩 ${remainDays} 天`
                              : '观察中（未达阈值）'}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono">
                        衰减权 {sig.decayedWeight.toFixed(2)} / 1.80 · 跨 {sig.distinctDays} 天 · 涉 {sig.distinctItems} 题 ·{' '}
                        {sig.targetRoute === 'paraphrase' ? '去向：同义替换库' : '去向：对应专项练习'}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleJumpSignal(sig)}
                        className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold"
                      >
                        {sig.targetRoute === 'paraphrase' ? '前往同义替换库 →' : '打开对应专项练习 →'}
                      </button>
                      {!sig.inCooldown && (
                        <button
                          type="button"
                          onClick={() => void handleMuteSignal(sig)}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-amber-500 font-semibold"
                        >
                          暂不需要（7天冷却）
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold">错题记录（近 100 条）</h2>
            <p className="text-xs text-slate-500">
              系统会自动归纳近期反复出错的类型，帮你直达对应的专项练习或同义替换库。
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500">共 {(mistakes || []).length} 条</span>
        </div>

        {(mistakes || []).length === 0 ? (
          <div className="p-8 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-xs sm:text-sm text-slate-500">
            目前暂无错题记录。做完听力听写、阅读练习或拼写专项后，错题会自动记到这里。
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {(mistakes || []).map((m) => (
              <div
                key={m.eventId}
                className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-1.5 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-slate-900 dark:text-white">{m.target}</span>
                  <span className="text-[11px] text-slate-400">{m.dayKey} · {m.module}</span>
                </div>
                <div className="text-rose-600 dark:text-rose-400">
                  作答：<span className="font-mono">{m.userInput || '(留空)'}</span>
                </div>
                {m.errorTags.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {m.errorTags.map((t) => (
                      <span
                        key={t}
                        className="px-2 py-0.5 rounded-full bg-amber-500/12 text-amber-800 dark:text-amber-300 font-mono text-[10px]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  const filteredDeckCards = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return (allCards || [])
      .filter((c) => typeFilter === 'all' || c.cardType === typeFilter)
      .filter((c) => topicFilter === 'all' || c.snapshot.topicTag === topicFilter)
      .filter((c) => {
        if (!q) return true;
        return (
          c.snapshot.word.toLowerCase().includes(q) ||
          c.snapshot.prompt.toLowerCase().includes(q) ||
          (c.snapshot.answers[0] || '').toLowerCase().includes(q) ||
          (c.snapshot.zhHint || '').toLowerCase().includes(q) ||
          (c.snapshot.detail || '').toLowerCase().includes(q) ||
          (c.snapshot.topicTag || '').toLowerCase().includes(q)
        );
      })
      .slice(0, 120);
  }, [allCards, searchQuery, topicFilter, typeFilter]);

  const gradePreviews = currentCard && flipped ? previewCardGrades(currentCard) : null;
  const spellTier = currentCard
    ? normalizeSpellingRamp({
        tier: currentCard.spellingTier,
        consecutiveCorrect: currentCard.spellingStreak,
      })
    : null;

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
          {onGoVocabLadder && (
            <button
              type="button"
              onClick={onGoVocabLadder}
              className="px-3.5 py-2 rounded-xl bg-blue-600/10 hover:bg-blue-600/15 text-blue-700 dark:text-blue-300 text-xs font-bold transition"
            >
              去「分级词库」挑词加入 →
            </button>
          )}
        </div>
      </div>

      {/* Mode A: FSRS Active Review */}
      {mode === 'review' && (
        <div className="space-y-4">
          {showBatchSummary ? (
            <div className="p-6 sm:p-8 rounded-3xl border border-emerald-500/35 bg-emerald-500/8 text-center space-y-4">
              <div className="text-2xl font-extrabold">🎉 本轮复习完成！</div>
              <div className="text-sm text-slate-600 dark:text-slate-300">
                本批共复习 <strong>{batchDone}</strong> 张，准确提取 <strong>{batchCorrect}</strong> 张
              </div>
              <div className="flex flex-wrap justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setBatchDone(0);
                    setBatchCorrect(0);
                    setBatchQueueIds(null);
                    setShowBatchSummary(false);
                    setNowCutoff(Date.now());
                  }}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs sm:text-sm font-bold"
                >
                  继续下一批
                </button>
                {onAdvanceFlow && (
                  <button
                    type="button"
                    onClick={onAdvanceFlow}
                    className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-bold"
                  >
                    返回今日计划
                  </button>
                )}
              </div>
            </div>
          ) : !currentCard ? (
            <div className="p-8 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center space-y-3">
              <div className="text-3xl">{deckOverview.total === 0 ? '🌱' : '✅'}</div>
              <div className="text-base font-extrabold">
                {deckOverview.total === 0
                  ? '你的复习本还是空的'
                  : '今日到期卡片已全部清空！'}
              </div>
              <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
                {deckOverview.total === 0
                  ? '先去「英语基础 → 分级词库」筛选生词加入复习本，或做 1 节拼写与表达纠错练习自动保存要点卡。'
                  : `下次复习预计在：${formatNextDueLabel(deckOverview.nextDueMs, nowCutoff)}`}
              </p>
              <div className="flex flex-wrap justify-center gap-2 pt-2">
                {onGoVocabLadder && (
                  <button
                    type="button"
                    onClick={onGoVocabLadder}
                    className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold"
                  >
                    去分级词库选词加入
                  </button>
                )}
                {deckOverview.total > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setPracticeAhead(true);
                      setBatchQueueIds(null);
                    }}
                    className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold"
                  >
                    提前加练 10 张（不改原复习期）
                  </button>
                )}
              </div>
            </div>
          ) : isConceptCard ? (
            <ConceptCardReviewStage
              card={currentCard}
              accent={profile?.accent || 'en-GB'}
              isPracticeAhead={isUnexpiredAheadCard}
              onCommitGrade={handleCommitConceptGrade}
            />
          ) : (
            <div className="rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-5 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-1 rounded-full border font-bold ${
                      currentCard.cardType === 'colloc'
                        ? SEMANTIC_TOKENS.collocation.badgeCls
                        : SEMANTIC_TOKENS.core_word.badgeCls
                    }`}
                  >
                    {CARD_TYPE_LABELS[currentCard.cardType] || '词卡'}
                  </span>
                  <span className="text-slate-500">
                    本批 {batchDone + 1} / {batchDone + activeQueue.length}
                    {!isUnexpiredAheadCard && deckOverview.dueToday > batchDone + activeQueue.length
                      ? `（今日共 ${deckOverview.dueToday} 张到期，每批 15 张）`
                      : ''}
                  </span>
                  {isSpellCard && spellTier && (
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold">
                      {spellingTierLabel(spellTier.tier).badge}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {undoStack.length > 0 && (
                    <button
                      type="button"
                      onClick={() => void handleUndo()}
                      className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold hover:border-blue-500"
                    >
                      撤销上一张
                    </button>
                  )}
                  {showFrontSpeakButton && (
                    <button
                      type="button"
                      data-fsrs-speak-btn="true"
                      onClick={speakCurrent}
                      className="px-3 py-1 rounded-lg bg-blue-600/10 hover:bg-blue-600/15 text-blue-700 dark:text-blue-300 font-bold inline-flex items-center gap-1 transition"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>
                        {currentCard.cardType === 'colloc' || currentCard.cardType === 'sentence'
                          ? '读表达'
                          : '读单词'}
                      </span>
                    </button>
                  )}
                </div>
              </div>

              {/* Prompt Front Face (Strictly Anti-Spoiler!) */}
              <div data-no-lookup={!flipped ? 'true' : undefined} className="space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                    {currentCard.snapshot.prompt}
                  </div>
                  {!flipped && (
                    <span className="text-[11px] font-semibold text-slate-400">
                      {isEnglishPromptCard
                        ? '看英文与例句，在脑中回想中文意思'
                        : isSpellCard
                          ? '听发音或看中文，凭记忆拼出英文'
                          : isSentenceBuildCard
                            ? '看中文意图主动造句或口头回译，翻面对照双版参考自评'
                            : '看中文提示，在脑中回想英文表达'}
                    </span>
                  )}
                </div>

                {/* Context sentence: hidden before flip for sentence_build (no "________." box); E->C shows highlighted sentence; C->E/spelling prefers explicit frontClozeSentence or masks until flip */}
                {(currentCard.snapshot.contextSentence || currentCard.snapshot.frontClozeSentence) &&
                  !isSentenceBuildCard && (
                  <div
                    data-fsrs-context-sentence="true"
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 flex items-start justify-between gap-3"
                  >
                    <div className="font-serif text-sm text-slate-700 dark:text-slate-200 leading-relaxed min-w-0">
                      {flipped || isEnglishPromptCard
                        ? renderHighlightedWordInSentence(
                            currentCard.snapshot.contextSentence ||
                              currentCard.snapshot.frontClozeSentence ||
                              '',
                            currentCard.snapshot.word
                          )
                        : currentCard.snapshot.frontClozeSentence
                          ? currentCard.snapshot.frontClozeSentence
                          : maskAnswerInContextSentence(
                              currentCard.snapshot.contextSentence || '',
                              currentCard.snapshot.answers,
                              currentCard.snapshot.word
                            )}
                    </div>
                    {(flipped || isEnglishPromptCard) &&
                      currentCard.snapshot.contextSentence &&
                      !currentCard.snapshot.contextSentence.includes('________') && (
                        <button
                          type="button"
                          data-fsrs-speak-sentence="true"
                          onClick={speakContextSentence}
                          className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-blue-500 text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 inline-flex items-center gap-1 shrink-0 transition"
                        >
                          <Volume2 className="w-3 h-3" />
                          <span>听例句</span>
                        </button>
                      )}
                  </div>
                )}

                {/* Opt-in spelling/cloze scaffold (default hidden, resets per card) */}
                {!flipped && (isSpellCard || currentCard.snapshot.clozePattern) && (
                  <div className="flex flex-wrap items-center gap-2">
                    {isSpellCard && (
                      <button
                        type="button"
                        onClick={() => setShowSpellHint((v) => !v)}
                        className="text-xs font-bold text-amber-700 dark:text-amber-300 underline"
                      >
                        {showSpellHint ? '隐藏拼写提示' : '需要字母骨架提示？点此查看'}
                      </button>
                    )}
                    {!isSpellCard && currentCard.snapshot.clozePattern && (
                      <button
                        type="button"
                        onClick={() => setShowClozeHint((v) => !v)}
                        className="text-xs font-bold text-amber-700 dark:text-amber-300 underline"
                      >
                        {showClozeHint ? '隐藏首字母线索' : '需要首字母线索？点此查看'}
                      </button>
                    )}
                  </div>
                )}

                {!flipped && showSpellHint && isSpellCard && spellTier && (
                  <div className="px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-500/30 font-mono text-sm tracking-widest text-amber-900 dark:text-amber-200">
                    {formatMaskedWordHint(currentCard.snapshot.answers[0])}
                  </div>
                )}

                {!flipped && showClozeHint && currentCard.snapshot.clozePattern && (
                  <div className="px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-500/30 font-mono text-sm text-amber-900 dark:text-amber-200">
                    {currentCard.snapshot.clozePattern}
                  </div>
                )}
              </div>

              {/* Input / Flip Control */}
              {!flipped ? (
                isSpellCard ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <input
                        ref={inputRef}
                        type="text"
                        value={typed}
                        readOnly={useSoftKeyboard}
                        onChange={(e) => {
                          if (firstKeyAtRef.current === null && e.target.value.length > 0) {
                            firstKeyAtRef.current = Date.now();
                          }
                          setTyped(e.target.value);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            void handleCheckSpelling();
                          }
                        }}
                        placeholder="凭记忆输入完整拼写（回车校验）..."
                        className={`flex-1 px-4 py-3 rounded-xl border bg-slate-50 dark:bg-slate-950 font-mono text-base ${
                          shakeError ? 'border-rose-500 animate-shake' : 'border-slate-300 dark:border-slate-700'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => void handleCheckSpelling()}
                        className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-extrabold"
                      >
                        校验
                      </button>
                    </div>
                    {useSoftKeyboard && (
                      <AntiCheatKeyboard
                        onChar={(k) => {
                          if (firstKeyAtRef.current === null) firstKeyAtRef.current = Date.now();
                          setTyped((prev) => prev + k);
                        }}
                        onBackspace={() => setTyped((prev) => prev.slice(0, -1))}
                        onSubmit={() => void handleCheckSpelling()}
                        onReplayAudio={speakCurrent}
                      />
                    )}
                  </div>
                ) : isSentenceBuildCard ? (
                  <div className="space-y-3" data-fsrs-sentence-build-front="true">
                    <textarea
                      rows={2}
                      data-fsrs-sb-optional-input="true"
                      value={typed}
                      onChange={(e) => setTyped(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleFlipRecall();
                        }
                      }}
                      placeholder="可选练习：试着输入你的英文造句（回车直接翻面核对，也可留空在脑中回译后自评）..."
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-serif text-sm sm:text-base text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      type="button"
                      data-fsrs-sb-flip-btn="true"
                      onClick={handleFlipRecall}
                      className="w-full py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm transition"
                    >
                      翻面对照双版参考句并自评
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleFlipRecall}
                    className="w-full py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm transition"
                  >
                    先在脑中提取，点此翻面核对答案
                  </button>
                )
              ) : (
                /* Back Face (Post-Reveal Only: Answer + Root Breakdown + Word Passport Encounters) */
                <div className="space-y-4 pt-2 border-t border-slate-200 dark:border-slate-800 animate-fade-up">
                  {isSentenceBuildCard ? (
                    <div data-fsrs-sentence-build-back="true" className="space-y-3">
                      {typed.trim() && (
                        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs space-y-1.5">
                          <div className="font-bold text-slate-500">你的回译练习：</div>
                          <div className="font-serif text-sm text-slate-900 dark:text-white">
                            {typed.trim()}
                          </div>
                          {currentCard.snapshot.requiredPatterns &&
                            currentCard.snapshot.requiredPatterns.length > 0 &&
                            (() => {
                              const evalRes = evaluateSentenceBuilderInput(typed, {
                                requiredPatterns: currentCard.snapshot.requiredPatterns!,
                                naturalRef: currentCard.snapshot.answers[0] || '',
                                formalRef:
                                  currentCard.snapshot.answers[1] ||
                                  currentCard.snapshot.answers[0] ||
                                  '',
                                keySkeleton: currentCard.snapshot.word,
                              });
                              const toneCls =
                                evalRes.tier === 'hit'
                                  ? 'bg-emerald-500/12 text-emerald-800 dark:text-emerald-200 border-emerald-500/30'
                                  : evalRes.tier === 'partial'
                                    ? 'bg-amber-500/12 text-amber-800 dark:text-amber-200 border-amber-500/30'
                                    : 'bg-slate-200/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700';
                              return (
                                <div
                                  data-fsrs-sb-eval="true"
                                  className={`p-2.5 rounded-lg border text-xs space-y-0.5 ${toneCls}`}
                                >
                                  <div className="font-extrabold">
                                    骨架提示：{evalRes.label}（仅供参考，不限制下方自评）
                                  </div>
                                  <div className="opacity-90">{evalRes.summary}</div>
                                </div>
                              );
                            })()}
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        <div className="p-3.5 rounded-xl border border-blue-500/25 bg-blue-50/45 dark:bg-blue-950/20 space-y-1.5">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-extrabold text-blue-800 dark:text-blue-200">
                              💬 日常自然版 (Natural)
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                playPronunciation({
                                  text: currentCard.snapshot.answers[0] || '',
                                  rate: 0.96,
                                  accent: profile?.accent || 'en-GB',
                                })
                              }
                              className="px-2 py-0.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-bold inline-flex items-center gap-1"
                            >
                              <Volume2 className="w-3 h-3 text-blue-600" />
                              <span>朗读</span>
                            </button>
                          </div>
                          <div className="font-serif text-base font-bold text-slate-900 dark:text-white leading-relaxed">
                            {currentCard.snapshot.answers[0]}
                          </div>
                        </div>

                        {currentCard.snapshot.answers[1] && (
                          <div className="p-3.5 rounded-xl border border-indigo-500/25 bg-indigo-50/45 dark:bg-indigo-950/20 space-y-1.5">
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="font-extrabold text-indigo-800 dark:text-indigo-200">
                                📝 正式书面版 (Formal)
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  playPronunciation({
                                    text: currentCard.snapshot.answers[1] || '',
                                    rate: 0.94,
                                    accent: profile?.accent || 'en-GB',
                                  })
                                }
                                className="px-2 py-0.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-bold inline-flex items-center gap-1"
                              >
                                <Volume2 className="w-3 h-3 text-indigo-600" />
                                <span>朗读</span>
                              </button>
                            </div>
                            <div className="font-serif text-base font-bold text-slate-900 dark:text-white leading-relaxed">
                              {currentCard.snapshot.answers[1]}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="text-xs text-slate-600 dark:text-slate-300">
                        <span className="font-bold">核心骨架：</span>
                        <span className="font-mono font-bold text-slate-900 dark:text-white">
                          {currentCard.snapshot.word}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-baseline gap-2.5">
                      <span className="text-2xl font-extrabold font-serif text-slate-900 dark:text-white">
                        {currentCard.snapshot.answers[0]}
                      </span>
                      {currentCard.snapshot.phonetic && (
                        <span className="text-sm font-mono text-slate-500">
                          {currentCard.snapshot.phonetic}
                        </span>
                      )}
                      {liveSyllables && (
                        <span
                          data-fsrs-syllables-back="true"
                          title="按音节拆分记忆拼写（大写表示主重读音节）"
                          className="text-xs px-2 py-0.5 rounded-md bg-violet-500/10 border border-violet-500/25 text-violet-700 dark:text-violet-300 font-mono font-bold"
                        >
                          ✂️ {liveSyllables}
                        </span>
                      )}
                      {currentCard.snapshot.pos && (
                        <span className="text-xs px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          {currentCard.snapshot.pos}
                        </span>
                      )}
                    </div>
                  )}

                  {(() => {
                    const primary = (currentCard.snapshot.answers[0] || '').trim();
                    const extraMeaning = (
                      currentCard.snapshot.zhHint ||
                      currentCard.snapshot.detail ||
                      ''
                    ).trim();
                    if (!extraMeaning || extraMeaning.toLowerCase() === primary.toLowerCase()) {
                      return null;
                    }
                    return (
                      <div
                        data-fsrs-back-meaning="true"
                        className="text-sm font-semibold text-slate-700 dark:text-slate-200"
                      >
                        {extraMeaning}
                      </div>
                    );
                  })()}

                  {diffResult && !spellOk && (
                    <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-700 dark:text-rose-300">
                      拼写差异：你输入了 <span className="font-mono font-bold">{typed || '(空)'}</span>，标准拼写为{' '}
                      <span className="font-mono font-bold">{currentCard.snapshot.answers[0]}</span>
                    </div>
                  )}

                  {/* Root breakdown strictly AFTER flip (ADR-06 / Guardrails §1.1) */}
                  {(currentCard.snapshot.rootFormula || liveRootInfo) && (
                    <div
                      data-fsrs-root-back="true"
                      className="p-3 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-500/25 text-xs space-y-1"
                    >
                      <div className="font-extrabold text-indigo-700 dark:text-indigo-300">
                        🧬 词根拆解：
                        {liveRootInfo
                          ? `${liveRootInfo.root}（${liveRootInfo.meaningZh}）· ${liveRootInfo.formula}`
                          : currentCard.snapshot.rootFormula}
                      </div>
                      {((liveRootInfo?.siblings && liveRootInfo.siblings.length > 0) ||
                        (currentCard.snapshot.rootSiblings &&
                          currentCard.snapshot.rootSiblings.length > 0)) && (
                        <div className="text-slate-600 dark:text-slate-300">
                          同根高频词：
                          {(liveRootInfo?.siblings && liveRootInfo.siblings.length > 0
                            ? liveRootInfo.siblings
                            : currentCard.snapshot.rootSiblings || []
                          ).join(' · ')}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Multi-context Word Passport encounters + optional mySentence (strictly post-flip) */}
                  <div
                    data-fsrs-word-passport="true"
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                        <span>📖 例句记录</span>
                        {currentCard.snapshot.encounters && currentCard.snapshot.encounters.length > 0 && (
                          <span className="px-1.5 py-0.5 rounded bg-blue-600/10 text-blue-700 dark:text-blue-300 font-mono text-[10px]">
                            {currentCard.snapshot.encounters.length} / 5 语境
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (!showMySentenceEditor) {
                            setMySentenceDraft(currentCard.snapshot.mySentence || '');
                          }
                          setShowMySentenceEditor((v) => !v);
                        }}
                        className="px-2.5 py-1 rounded-lg border border-blue-500/35 bg-blue-500/8 text-blue-700 dark:text-blue-300 font-bold inline-flex items-center gap-1 hover:bg-blue-500/15 transition"
                      >
                        <PenLine className="w-3 h-3" />
                        <span>
                          {showMySentenceEditor
                            ? '收起造句区'
                            : currentCard.snapshot.mySentence
                              ? '编辑我的例句'
                              : '顺手造一句'}
                        </span>
                      </button>
                    </div>

                    {currentCard.snapshot.encounters && currentCard.snapshot.encounters.length > 0 ? (
                      <div className="space-y-1.5">
                        {currentCard.snapshot.encounters.map((enc, idx) => (
                          <div
                            key={`${enc.addedAt}_${idx}`}
                            className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-200 leading-relaxed"
                          >
                            <span className="inline-block px-1.5 py-0.5 mr-1.5 rounded bg-blue-600/10 text-blue-700 dark:text-blue-300 font-semibold text-[10px]">
                              {enc.sourceLabel}
                            </span>
                            <span>{enc.sentence}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-[11px] text-slate-500">
                        在阅读、听力、词根或导入的文章里查词/收词时，会自动把原句存到这里（最多保留最近 5 条）。
                      </div>
                    )}

                    {currentCard.snapshot.mySentence && !showMySentenceEditor && (
                      <div
                        data-fsrs-my-sentence="true"
                        className="p-2.5 rounded-lg bg-emerald-500/8 border border-emerald-500/25 text-slate-700 dark:text-slate-200 space-y-1"
                      >
                        <div className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                          ✍️ 我的自造例句
                        </div>
                        <div className="leading-relaxed">{currentCard.snapshot.mySentence}</div>
                      </div>
                    )}

                    {showMySentenceEditor && (
                      <div
                        data-fsrs-my-sentence-editor="true"
                        className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-blue-500/30 space-y-2.5"
                      >
                        <textarea
                          rows={2}
                          value={mySentenceDraft}
                          onChange={(e) => setMySentenceDraft(e.target.value)}
                          placeholder={`试着用 "${currentCard.snapshot.word}" 写一句贴合你工作/生活/雅思话题的英文例句...`}
                          className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                        />
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] text-slate-400">
                            可选自造句会随 V8 备份完整导出，翻面前绝不剧透
                          </span>
                          <button
                            type="button"
                            disabled={savingMySentence}
                            onClick={async () => {
                              setSavingMySentence(true);
                              try {
                                await updateCardMySentence(currentCard.cardId, mySentenceDraft);
                                onNotify(
                                  mySentenceDraft.trim()
                                    ? `已保存「${currentCard.snapshot.word}」的自造例句！`
                                    : '已清空该词的自造例句。'
                                );
                                setShowMySentenceEditor(false);
                              } finally {
                                setSavingMySentence(false);
                              }
                            }}
                            className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold disabled:opacity-40"
                          >
                            {savingMySentence ? '保存中...' : '保存我的例句'}
                          </button>
                        </div>
                        <LocalGrammarHintsPanel
                          key={`review_harper_${currentCard.cardId}`}
                          text={mySentenceDraft}
                          compact
                          buttonLabel="🔍 Harper 检查我的造句"
                        />
                      </div>
                    )}
                  </div>

                  {/* FSRS Grade Buttons */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                    {(
                      [
                        { r: 1 as const, label: '忘记 (Again)', cls: 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300' },
                        { r: 2 as const, label: '模糊 (Hard)', cls: 'border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300' },
                        { r: 3 as const, label: '记得 (Good)', cls: 'border-blue-500/40 bg-blue-500/10 text-blue-700 dark:text-blue-300' },
                        { r: 4 as const, label: '秒答 (Easy)', cls: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' },
                      ]
                    ).map((btn) => {
                      const allowed = allowedRatings.includes(btn.r);
                      const hint = gradePreviews?.find((g) => g.ratingNum === btn.r)?.intervalText || '';
                      return (
                        <button
                          key={btn.r}
                          type="button"
                          disabled={!allowed}
                          onClick={() => void handleGrade(btn.r)}
                          className={`p-3 rounded-xl border text-xs font-extrabold transition disabled:opacity-30 ${btn.cls}`}
                        >
                          <div>{btn.label}</div>
                          {hint && <div className="text-[10px] font-mono opacity-80 mt-0.5">{hint}</div>}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex justify-center pt-0.5">
                    <button
                      type="button"
                      data-fsrs-curve-link="true"
                      onClick={() => navigateHash('#/settings/about?section=fsrs')}
                      className="text-[11px] text-slate-400 hover:text-blue-600 dark:text-slate-500 dark:hover:text-blue-400 transition"
                    >
                      这些复习间隔是怎么算出来的？查看 FSRS 遗忘曲线原理 →
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Mode B: Enrolled Deck Search & Mastery Browser (NO unenrolled total catalog!) */}
      {mode === 'deck_list' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5 text-xs">
              {(['all', 'vocab', 'spell', 'colloc', 'root', 'rule', 'sentence'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTypeFilter(t)}
                  className={`px-3 py-1.5 rounded-xl font-bold transition ${
                    typeFilter === t
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {t === 'all' ? '全部已入库' : CARD_TYPE_LABELS[t]}
                </button>
              ))}
            </div>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索已入库卡片、中文或主题..."
              className="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs w-full sm:w-64"
            />
          </div>

          {/* Unified 9-Value topicTag Filter Strip for Enrolled Reservoir */}
          <div data-deck-topic-filter="true" className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-slate-500 font-bold mr-0.5">主题：</span>
            <button
              type="button"
              onClick={() => setTopicFilter('all')}
              className={`px-2.5 py-1 rounded-full font-bold transition ${
                topicFilter === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              全部主题
            </button>
            {UNIFIED_TOPIC_LIST.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setTopicFilter(tag)}
                className={`px-2.5 py-1 rounded-full font-bold transition ${
                  topicFilter === tag
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {formatUnifiedTopicLabel(tag)}
              </button>
            ))}
          </div>

          {filteredDeckCards.length === 0 ? (
            <div className="p-8 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-xs text-slate-500">
              当前筛选下没有已收录卡片。去「英语基础 → 分级词库」挑选并加入复习本。
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {filteredDeckCards.map((c) => {
                const st = classifyVocabRowStatus(c);
                const isExpanded = expandedDeckCardId === c.cardId;
                const encounterCount = c.snapshot.encounters?.length || 0;
                return (
                  <div
                    key={c.cardId}
                    className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2.5 text-xs"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-extrabold text-sm text-slate-900 dark:text-white truncate">
                            {c.snapshot.word}
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-500">
                            {CARD_TYPE_LABELS[c.cardType]}
                          </span>
                          {c.snapshot.topicTag && (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-[10px] font-semibold">
                              {formatUnifiedTopicLabel(c.snapshot.topicTag)}
                            </span>
                          )}
                          {encounterCount > 0 && (
                            <span className="px-1.5 py-0.5 rounded bg-blue-600/10 text-blue-700 dark:text-blue-300 text-[10px] font-semibold">
                              🛂 {encounterCount} 语境
                            </span>
                          )}
                          {c.snapshot.mySentence && (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-600/10 text-emerald-700 dark:text-emerald-300 text-[10px] font-semibold">
                              ✍️ 已造句
                            </span>
                          )}
                        </div>
                        <div className="text-slate-600 dark:text-slate-300 line-clamp-1">
                          {c.snapshot.prompt.trim().toLowerCase() === c.snapshot.word.trim().toLowerCase()
                            ? c.snapshot.zhHint || c.snapshot.answers[0] || c.snapshot.detail || c.snapshot.prompt
                            : c.snapshot.prompt}
                        </div>
                      </div>
                      <div className="shrink-0 text-right space-y-1">
                        <span
                          className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            st === 'mastered'
                              ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                              : 'bg-blue-600/10 text-blue-700 dark:text-blue-300'
                          }`}
                        >
                          {st === 'mastered' && <Check className="w-3 h-3" />}
                          {st === 'mastered'
                            ? `已稳固 (${Math.round(c.stability)}d)`
                            : `复习中 (S=${Math.round(c.stability)}d)`}
                        </span>
                        <div className="text-[10px] text-slate-400">
                          {c.due <= nowCutoff ? '今日到期' : formatNextDueLabel(c.due, nowCutoff)}
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          if (isExpanded) {
                            setExpandedDeckCardId(null);
                          } else {
                            setExpandedDeckCardId(c.cardId);
                            setDeckSentenceDraft(c.snapshot.mySentence || '');
                          }
                        }}
                        className="text-[11px] font-bold text-blue-600 dark:text-blue-400 inline-flex items-center gap-1 hover:underline"
                      >
                        <span>{isExpanded ? '收起例句记录' : '例句记录 / 造句'}</span>
                        {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      </button>
                    </div>

                    {isExpanded && (
                      <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 space-y-2.5">
                        {c.snapshot.encounters && c.snapshot.encounters.length > 0 ? (
                          <div className="space-y-1">
                            <div className="font-bold text-slate-600 dark:text-slate-300 text-[11px]">
                              🛂 偶遇语境（{c.snapshot.encounters.length} / 5）
                            </div>
                            {c.snapshot.encounters.map((enc, idx) => (
                              <div
                                key={`${enc.addedAt}_${idx}`}
                                className="p-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 text-[11px] text-slate-700 dark:text-slate-200"
                              >
                                <span className="font-semibold text-blue-600 dark:text-blue-400">
                                  [{enc.sourceLabel}]
                                </span>{' '}
                                {enc.sentence}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-[11px] text-slate-400">
                            暂无跨模块偶遇原句记录。
                          </div>
                        )}

                        <div className="space-y-2">
                          <div className="font-bold text-slate-600 dark:text-slate-300 text-[11px]">
                            ✍️ 顺手造一句（可选）
                          </div>
                          <textarea
                            rows={2}
                            value={deckSentenceDraft}
                            onChange={(e) => setDeckSentenceDraft(e.target.value)}
                            placeholder={`用 "${c.snapshot.word}" 写一句你自己的英文例句...`}
                            className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                          />
                          <div className="flex justify-end">
                            <button
                              type="button"
                              disabled={savingDeckSentence}
                              onClick={async () => {
                                setSavingDeckSentence(true);
                                try {
                                  await updateCardMySentence(c.cardId, deckSentenceDraft);
                                  onNotify(`已更新「${c.snapshot.word}」的自造例句`);
                                } finally {
                                  setSavingDeckSentence(false);
                                }
                              }}
                              className="px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] disabled:opacity-40"
                            >
                              {savingDeckSentence ? '保存中...' : '保存例句'}
                            </button>
                          </div>
                          <LocalGrammarHintsPanel
                            key={`deck_harper_${c.cardId}`}
                            text={deckSentenceDraft}
                            compact
                            buttonLabel="🔍 Harper 检查我的造句"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
