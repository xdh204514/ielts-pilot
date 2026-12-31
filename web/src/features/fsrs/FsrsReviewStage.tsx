import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FileText,
  GitBranch,
  Keyboard,
  Layers,
  Lightbulb,
  MessageSquare,
  PenLine,
  RotateCcw,
  Scissors,
  Volume2,
} from 'lucide-react';
import { buildMeHash, navigateHash } from '../../app/Router';
import { AntiCheatKeyboard } from '../../components/AntiCheatKeyboard';
import { HydraulicCollapse } from '../../components/FluidMotion';
import { LocalGrammarHintsPanel } from '../../components/LocalGrammarHintsPanel';
import {
  buildFlowStepId,
  db,
  getStudyDayKey,
  markFlowStepDone,
  recordMistakeEvent,
  recordPracticeActivity,
  updateCardMySentence,
} from '../../db/db';
import { playPronunciation } from '../../engine/audioEngine';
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
} from '../../engine/fsrsScheduler';
import { FSRS_BACKLOG_OVERLOAD_THRESHOLD } from '../../engine/localPlannerL0';
import { SEMANTIC_TOKENS } from '../../engine/semanticTokens';
import { evaluateSentenceBuilderInput } from '../../engine/sentenceBuilderEngine';
import { playErrorThud, playKeyClick, playMilestoneChord, playSuccessDing } from '../../engine/soundEffects';
import { computePureCharDiff, isAnswerAccepted, type PureSpellDiffResult } from '../../engine/spellDiff';
import {
  buildSpellingStageScaffold,
  formatMaskedWordHint,
  resolveCardSpellingStage,
  spellingTierLabel,
} from '../../engine/spellingRamp';
import { lookupRootInfo, lookupWordSyllables } from '../../engine/wordLookup';
import type { CardKind, FsrsCardRecord, UserProfileRecord } from '../../types/pack';
import type { RootLookupEntry } from '../../types/v8';
import { ConceptCardReviewStage } from '../vocab/ConceptCardReviewStage';
import { TactileCardDeck, type DeckPushSignal } from './TactileCardDeck';
import {
  formatNextDueLabel,
  type VocabDeckOverview,
} from '../vocab/vocabCatalogHelpers';
import {
  CARD_TYPE_LABELS,
  resolveDeckCardSemanticToken,
} from './FsrsDeckExplorer';
import { maskAnswerInContextSentence } from '../../engine/clozeMask';

export { maskAnswerInContextSentence };

export function canPlayFsrsFrontAudio(params: {
  flipped: boolean;
  isEnglishPromptCard: boolean;
  cardKind: CardKind;
}): boolean {
  if (params.flipped) return true;
  return params.isEnglishPromptCard || params.cardKind === 'listening_spell';
}

function renderHighlightedWordInSentence(sentence: string, targetWord?: string): React.ReactNode {
  const clean = (targetWord || '').replace(/^\([^)]+\)\s*/, '').trim();
  if (!clean || clean.length < 2) return sentence;
  const escaped = clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const lead = /^\w/.test(clean) ? '\\b' : '';
  const trail = /\w$/.test(clean) ? '\\b' : '';
  const re = new RegExp(`(${lead}${escaped}${trail})`, 'gi');
  const parts = sentence.split(re);
  if (parts.length <= 1) return sentence;
  return parts.map((part, idx) =>
    part.toLowerCase() === clean.toLowerCase() ? (
      <mark
        key={`${part}_${idx}`}
        className="px-1 rounded-sm bg-[var(--brand-subtle)] text-[var(--brand-text)] font-semibold"
      >
        {part}
      </mark>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  );
}

export interface FsrsReviewStageProps {
  profile?: UserProfileRecord;
  allCards?: FsrsCardRecord[];
  deckOverview: VocabDeckOverview;
  nowCutoff: number;
  onRefreshNowCutoff: (ts: number) => void;
  useSoftKeyboard: boolean;
  onNotify: (msg: string) => void;
  onGoVocabLadder?: () => void;
  onAdvanceFlow?: () => void;
}

export const FsrsReviewStage: React.FC<FsrsReviewStageProps> = ({
  profile,
  allCards,
  deckOverview,
  nowCutoff,
  onRefreshNowCutoff,
  useSoftKeyboard,
  onNotify,
  onGoVocabLadder,
  onAdvanceFlow,
}) => {
  const [practiceAhead, setPracticeAhead] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [typed, setTyped] = useState('');
  const [collocTypingMode, setCollocTypingMode] = useState(false);
  const [frontSyllableCount, setFrontSyllableCount] = useState<number | null>(null);
  const [showSpellHint, setShowSpellHint] = useState(false);
  const [showClozeHint, setShowClozeHint] = useState(false);
  const [liveRootInfo, setLiveRootInfo] = useState<RootLookupEntry | null>(null);
  const [liveSyllables, setLiveSyllables] = useState<string | null>(null);
  const [showMySentenceEditor, setShowMySentenceEditor] = useState(false);
  const [mySentenceDraft, setMySentenceDraft] = useState('');
  const [savingMySentence, setSavingMySentence] = useState(false);
  const [spellOk, setSpellOk] = useState(true);
  const [shakeError, setShakeError] = useState(false);
  const [diffResult, setDiffResult] = useState<PureSpellDiffResult | null>(null);
  const [pendingMistakeId, setPendingMistakeId] = useState<string | undefined>(undefined);
  const [batchDone, setBatchDone] = useState(0);
  const [batchCorrect, setBatchCorrect] = useState(0);
  const [batchMissedIds, setBatchMissedIds] = useState<string[]>([]);
  const [batchQueueIds, setBatchQueueIds] = useState<string[] | null>(null);
  const [showBatchSummary, setShowBatchSummary] = useState(false);
  const [undoStack, setUndoStack] = useState<FsrsUndoToken[]>([]);
  const [aheadDoneIds, setAheadDoneIds] = useState<string[]>([]);
  const [firstKeyLatencyMs, setFirstKeyLatencyMs] = useState<number | null>(null);
  const [deckPush, setDeckPush] = useState<DeckPushSignal | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const cardShownAtRef = useRef<number>(Date.now());
  const firstKeyAtRef = useRef<number | null>(null);

  const todayKey = useMemo(() => getStudyDayKey(), []);
  const todayPlan = useLiveQuery(() => db.studyPlans.get(todayKey), [todayKey]);

  const todayNewCardsEnrolled = useMemo(() => {
    if (!allCards) return 0;
    return allCards.filter((c) => {
      const ts = c.updatedAt ?? 0;
      return c.reps === 0 && ts > 0 && getStudyDayKey(new Date(ts)) === todayKey;
    }).length;
  }, [allCards, todayKey]);

  const isBacklogOverloaded =
    deckOverview.dueToday > FSRS_BACKLOG_OVERLOAD_THRESHOLD ||
    (todayPlan !== undefined && todayPlan.newCardsQuota === 0 && deckOverview.dueToday > 0);
  const effectiveNewCardsQuota = isBacklogOverloaded ? 0 : (todayPlan?.newCardsQuota ?? 12);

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
      allCards === undefined ||
      dueCards.length > 0 ||
      practiceAhead ||
      showBatchSummary
    ) {
      return;
    }
    void markFlowStepDone(buildFlowStepId('fsrs')).catch(() => {});
  }, [allCards, dueCards.length, practiceAhead, showBatchSummary]);

  // Generate frozen batch queue once per batch (Guardrails §2.3)
  useEffect(() => {
    if (!allCards || showBatchSummary) return;
    if (batchQueueIds !== null) return;
    if (dueCards.length > 0) {
      const mixed = buildMixedFsrsBatchQueue(dueCards, 15, MAX_CONCEPT_CARDS_PER_BATCH);
      setBatchQueueIds(mixed.map((c) => c.cardId));
      return;
    }
    if (practiceAhead && allCards.length > 0) {
      const doneSet = new Set(aheadDoneIds);
      const candidates = allCards.filter((c) => !doneSet.has(c.cardId));
      if (candidates.length > 0) {
        const mixed = buildMixedFsrsBatchQueue(candidates, 10, MAX_CONCEPT_CARDS_PER_BATCH);
        setBatchQueueIds(mixed.map((c) => c.cardId));
      } else {
        setAheadDoneIds([]);
        const mixed = buildMixedFsrsBatchQueue(allCards, 10, MAX_CONCEPT_CARDS_PER_BATCH);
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
  const isTypedCollocCard = Boolean(
    currentCard && !isConceptCard && currentCard.cardType === 'colloc' && collocTypingMode
  );
  const isTypingStage = isSpellCard || isTypedCollocCard;

  const isEnglishPromptCard = Boolean(
    currentCard &&
      !isConceptCard &&
      !isTypingStage &&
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
    () =>
      getAllowedFsrsRatings({
        spellOk,
        firstKeyLatencyMs,
        isConceptCard,
      }),
    [firstKeyLatencyMs, isConceptCard, spellOk]
  );

  const effectiveSpellingTier = useMemo(
    () => (currentCard && isTypingStage ? resolveCardSpellingStage(currentCard) : null),
    [currentCard, isTypingStage]
  );

  const stageScaffold = useMemo(() => {
    if (!currentCard || !isTypingStage || !effectiveSpellingTier) return null;
    const target = currentCard.snapshot.answers[0] || currentCard.snapshot.word || '';
    return buildSpellingStageScaffold(target, effectiveSpellingTier, frontSyllableCount);
  }, [currentCard, effectiveSpellingTier, frontSyllableCount, isTypingStage]);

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
    setCollocTypingMode(false);
    setFrontSyllableCount(null);
    setLiveRootInfo(null);
    setLiveSyllables(null);
    setShowMySentenceEditor(false);
    setMySentenceDraft(currentCard?.snapshot.mySentence || '');
    setSavingMySentence(false);
  }, [currentCard?.cardId]);

  // L1 syllable COUNT lookup ONLY (never stores or renders spelled syllables before flip!)
  useEffect(() => {
    if (flipped || !currentCard || !isTypingStage || effectiveSpellingTier !== 1) {
      setFrontSyllableCount(null);
      return;
    }
    if (currentCard.snapshot.syllables && currentCard.snapshot.syllables.length > 1) {
      setFrontSyllableCount(currentCard.snapshot.syllables.length);
      return;
    }
    const targetWord = (currentCard.snapshot.answers[0] || currentCard.snapshot.word || '').trim();
    if (!targetWord || targetWord.includes(' ')) {
      setFrontSyllableCount(null);
      return;
    }
    let alive = true;
    void lookupWordSyllables(targetWord).then((syl) => {
      if (!alive) return;
      const count = syl ? syl.split('·').filter(Boolean).length : null;
      setFrontSyllableCount(count && count > 1 ? count : null);
    });
    return () => {
      alive = false;
    };
  }, [currentCard?.cardId, effectiveSpellingTier, flipped, isTypingStage]);

  // Hydrate root & syllable strings STRICTLY AFTER flip (`flipped === true` per ADR-06 / Guardrails §1.1)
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
    if (!currentCard || isConceptCard || flipped || showBatchSummary) {
      return;
    }
    cardShownAtRef.current = Date.now();
    firstKeyAtRef.current = null;
    setFirstKeyLatencyMs(null);
    if (isTypingStage) {
      if (currentCard.snapshot.cardKind === 'listening_spell') {
        speakCurrent();
      }
      if (!useSoftKeyboard) {
        window.setTimeout(() => inputRef.current?.focus(), 30);
      }
    }
  }, [currentCard?.cardId, flipped, isConceptCard, isTypingStage, showBatchSummary, speakCurrent, useSoftKeyboard]);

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
    if (isTypingStage || requiresMandatoryTyping(currentCard.snapshot.cardKind)) return;
    playKeyClick();
    speakCurrent();
    setSpellOk(true);
    setFirstKeyLatencyMs(null);
    setDiffResult(null);
    setPendingMistakeId(undefined);
    setFlipped(true);
  }, [currentCard, flipped, isTypingStage, speakCurrent]);

  const handleGrade = useCallback(
    async (ratingNum: 1 | 2 | 3 | 4, opts?: { fromSwipe?: boolean }) => {
      if (!currentCard || !allowedRatings.includes(ratingNum)) return;
      if (!opts?.fromSwipe) {
        setDeckPush((prev) => ({ dir: ratingNum === 1 ? -1 : 1, nonce: (prev?.nonce ?? 0) + 1 }));
      }
      playKeyClick();
      const willCountCorrect = ratingNum >= 3 && spellOk;
      const token = await gradeFsrsCard(currentCard, ratingNum, pendingMistakeId, {
        spellOk,
        firstKeyLatencyMs,
        isPracticeAhead: isUnexpiredAheadCard,
        typedPractice: isTypingStage,
        countedAsCorrect: willCountCorrect,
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
      if (willCountCorrect) setBatchCorrect((c) => c + 1);
      if (ratingNum === 1) {
        setBatchMissedIds((prev) =>
          prev.includes(currentCard.cardId) ? prev : [...prev, currentCard.cardId]
        );
      }
      setFlipped(false);
      setTyped('');
      setDiffResult(null);
      setPendingMistakeId(undefined);
      onRefreshNowCutoff(Date.now());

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
      isTypingStage,
      isUnexpiredAheadCard,
      onRefreshNowCutoff,
      pendingMistakeId,
      spellOk,
    ]
  );

  const handleCommitConceptGrade = useCallback(
    async (params: {
      ratingNum: 1 | 3;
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
        countedAsCorrect: params.isCorrect,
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
      if (params.isCorrect) {
        setBatchCorrect((c) => c + 1);
      } else {
        setBatchMissedIds((prev) =>
          prev.includes(currentCard.cardId) ? prev : [...prev, currentCard.cardId]
        );
      }
      onRefreshNowCutoff(Date.now());

      const remainingAfter = activeQueue.length - 1;
      if (nextBatchDone >= 15 || remainingAfter <= 0) {
        playMilestoneChord();
        setBatchDone(nextBatchDone);
        setShowBatchSummary(true);
      } else {
        setBatchDone(nextBatchDone);
      }
    },
    [activeQueue.length, batchDone, currentCard, isUnexpiredAheadCard, onRefreshNowCutoff, useSoftKeyboard]
  );

  const handleUndo = useCallback(async () => {
    const last = undoStack[undoStack.length - 1];
    if (!last) return;
    await undoFsrsGrade(last);
    if (last.practiceOnly) {
      setAheadDoneIds((prev) => prev.filter((id) => id !== last.previousCard.cardId));
    }
    if (last.countedAsCorrect) {
      setBatchCorrect((c) => Math.max(0, c - 1));
    }
    setBatchMissedIds((prev) => prev.filter((id) => id !== last.previousCard.cardId));
    setBatchQueueIds((prev) => [last.previousCard.cardId, ...(prev || [])]);
    setUndoStack((prev) => prev.slice(0, -1));
    setBatchDone((n) => Math.max(0, n - 1));
    setShowBatchSummary(false);
    setFlipped(false);
    setTyped('');
    setDiffResult(null);
    onRefreshNowCutoff(Date.now());
    onNotify('已撤销上一张卡片评分');
  }, [onNotify, onRefreshNowCutoff, undoStack]);

  // Desktop Keyboard Shortcuts: Space/Enter flips, 1..4 rates, Cmd/Ctrl+Z undoes (ignored inside editable inputs & dialogs)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.isComposing) return;
      if (
        typeof document !== 'undefined' &&
        document.querySelector(
          '[role="dialog"], [data-word-lookup-card="true"], [data-quick-cloud-auth-sheet="true"], [data-header-track-popover="true"], details.details-popover[open]'
        )
      ) {
        return;
      }

      const rawTargetEl = e.target instanceof HTMLElement ? e.target : null;
      const activeEl =
        typeof document !== 'undefined' && document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      const focusNode = rawTargetEl ?? activeEl;
      const tag = focusNode?.tagName?.toUpperCase() || '';
      const isEditableFocus =
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        Boolean(focusNode?.isContentEditable) ||
        Boolean(activeEl?.isContentEditable) ||
        Boolean(activeEl?.closest('input, textarea, select'));

      if (
        (e.metaKey || e.ctrlKey) &&
        !e.shiftKey &&
        !e.altKey &&
        e.key.toLowerCase() === 'z'
      ) {
        if (!isEditableFocus && undoStack.length > 0) {
          e.preventDefault();
          void handleUndo();
        }
        return;
      }

      if (e.repeat || isEditableFocus || showBatchSummary || !currentCard || isConceptCard) {
        return;
      }

      if (
        (e.key === ' ' || e.code === 'Space' || e.key === 'Enter') &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !flipped &&
        !isTypingStage
      ) {
        const nonFlipInteractiveSelector =
          'button:not(:disabled):not([data-fsrs-flip-btn]):not([data-fsrs-sb-flip-btn]), a[href], summary, [role="tab"], [role="button"]';
        if (
          activeEl?.closest(nonFlipInteractiveSelector) ||
          rawTargetEl?.closest(nonFlipInteractiveSelector)
        ) {
          return;
        }
        e.preventDefault();
        handleFlipRecall();
        return;
      }

      if (
        flipped &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        (e.key === '1' || e.key === '2' || e.key === '3' || e.key === '4')
      ) {
        const rating = Number(e.key) as 1 | 2 | 3 | 4;
        if (allowedRatings.includes(rating)) {
          e.preventDefault();
          void handleGrade(rating);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    allowedRatings,
    currentCard,
    flipped,
    handleFlipRecall,
    handleGrade,
    handleUndo,
    isConceptCard,
    isTypingStage,
    showBatchSummary,
    undoStack.length,
  ]);

  const gradePreviews = currentCard && flipped ? previewCardGrades(currentCard) : null;
  const currentSemanticToken = currentCard
    ? resolveDeckCardSemanticToken(currentCard)
    : SEMANTIC_TOKENS.core_word;
  const hasCjkPrompt = Boolean(
    currentCard && /[\u4e00-\u9fff]/.test(currentCard.snapshot.prompt)
  );

  const remainingDueCount = dueCards.length;
  const handleReturnToToday = useCallback(() => {
    if (onAdvanceFlow) {
      onAdvanceFlow();
    } else {
      navigateHash('#/today');
    }
  }, [onAdvanceFlow]);
  const allDueClearedAndClean =
    !practiceAhead && remainingDueCount === 0 && batchMissedIds.length === 0;

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Daily New-Card Quota & Backlog Overload Protection Banner */}
      <div
        data-fsrs-quota-banner="true"
        data-fsrs-backlog-overloaded={isBacklogOverloaded ? 'true' : 'false'}
        className={`text-xs flex flex-wrap items-center justify-between gap-2 ${
          isBacklogOverloaded
            ? 'px-4 py-3 rounded-2xl border border-[var(--status-warning)]/40 bg-[var(--status-warning)]/[0.06] text-[var(--ink-primary)]'
            : 'px-1 py-0.5 text-[var(--ink-secondary)]'
        }`}
      >
        {isBacklogOverloaded ? (
          <div className="inline-flex items-start gap-2 font-medium leading-relaxed">
            <AlertTriangle
              className="w-4 h-4 stroke-[1.75] text-[var(--status-warning)] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <span>
              逾期积压 <strong className="font-semibold">{deckOverview.dueToday}</strong> 张（超过{' '}
              {FSRS_BACKLOG_OVERLOAD_THRESHOLD} 张保护线）：今日复习时长已自动扩容，并暂停当日新卡入库建议，请优先消化存量卡片。
            </span>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5">
              <Layers
                className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-muted)] shrink-0"
                aria-hidden="true"
              />
              <span>
                今日新卡建议配额：已入库{' '}
                <strong className="font-mono font-semibold text-[var(--ink-primary)] tabular-nums">
                  {todayNewCardsEnrolled} / {effectiveNewCardsQuota}
                </strong>{' '}
                张
              </span>
            </span>
            {todayNewCardsEnrolled >= effectiveNewCardsQuota && (
              <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium text-xs">
                今日配额已满 · 建议先巩固到期卡片
              </span>
            )}
          </div>
        )}
        <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-[var(--ink-muted)]">
          <Keyboard className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
          <span>Space / Enter 翻面 · 1-4 评分 · Cmd/Ctrl+Z 撤销</span>
        </span>
      </div>

      {showBatchSummary ? (
        <div
          data-fsrs-batch-summary="true"
          className="rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] p-6 sm:p-9 text-center space-y-4"
        >
          <CheckCircle2
            className="w-7 h-7 stroke-[1.75] text-[var(--status-success)] mx-auto"
            aria-hidden="true"
          />
          <div className="text-xl sm:text-2xl font-semibold text-[var(--ink-primary)]">
            {allDueClearedAndClean ? '今日到期词卡已全部清空' : '本轮复习完成'}
          </div>
          <div className="text-sm text-[var(--ink-secondary)]">
            本批共复习{' '}
            <strong
              data-fsrs-batch-done="true"
              className="font-semibold text-[var(--ink-primary)] tabular-nums"
            >
              {batchDone}
            </strong>{' '}
            张，准确提取{' '}
            <strong
              data-fsrs-batch-correct="true"
              className="font-semibold text-[var(--ink-primary)] tabular-nums"
            >
              {batchCorrect}
            </strong>{' '}
            张
          </div>
          <div className="flex flex-wrap justify-center gap-2.5 pt-1">
            {batchMissedIds.length > 0 && (
              <button
                type="button"
                data-fsrs-retry-missed="true"
                onClick={() => {
                  const retryIds = batchMissedIds.filter((id) => cardsById.has(id));
                  setBatchDone(0);
                  setBatchCorrect(0);
                  setBatchMissedIds([]);
                  setBatchQueueIds(retryIds.length > 0 ? retryIds : null);
                  setShowBatchSummary(false);
                  onRefreshNowCutoff(Date.now());
                }}
                className="min-h-[46px] px-5 py-2.5 text-sm btn-editorial-primary inline-flex items-center gap-2"
              >
                <span>立即重练本批答错的 {batchMissedIds.length} 张卡</span>
                <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              </button>
            )}

            {allDueClearedAndClean ? (
              <>
                <button
                  type="button"
                  onClick={handleReturnToToday}
                  className="min-h-[46px] px-5 py-2.5 text-sm btn-editorial-primary inline-flex items-center gap-2"
                >
                  <span>返回今日计划</span>
                  <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                </button>
                {deckOverview.total > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      const doneSet = new Set(aheadDoneIds);
                      const hasRemaining = (allCards || []).some((c) => !doneSet.has(c.cardId));
                      if (!hasRemaining) setAheadDoneIds([]);
                      setBatchDone(0);
                      setBatchCorrect(0);
                      setBatchMissedIds([]);
                      setPracticeAhead(true);
                      setBatchQueueIds(null);
                      setShowBatchSummary(false);
                      onRefreshNowCutoff(Date.now());
                    }}
                    className="min-h-[46px] px-4 py-2.5 text-sm btn-editorial-secondary"
                  >
                    提前加练 10 张
                  </button>
                )}
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setBatchDone(0);
                    setBatchCorrect(0);
                    setBatchMissedIds([]);
                    setBatchQueueIds(null);
                    setShowBatchSummary(false);
                    onRefreshNowCutoff(Date.now());
                  }}
                  className={`min-h-[46px] px-5 py-2.5 text-sm ${
                    batchMissedIds.length > 0
                      ? 'btn-editorial-secondary'
                      : 'btn-editorial-primary'
                  }`}
                >
                  继续下一批
                </button>
                <button
                  type="button"
                  onClick={handleReturnToToday}
                  className="min-h-[46px] px-5 py-2.5 text-sm btn-editorial-secondary"
                >
                  返回今日计划
                </button>
              </>
            )}

            {undoStack.length > 0 && (
              <button
                type="button"
                data-fsrs-undo-btn="true"
                onClick={() => void handleUndo()}
                className="min-h-[46px] px-4 py-2.5 text-sm btn-editorial-secondary inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                <span>撤销上一张</span>
              </button>
            )}
          </div>
        </div>
      ) : !currentCard ? (
        <div className="rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] p-6 sm:p-9 text-center space-y-3">
          {deckOverview.total === 0 ? (
            <BookOpen
              className="w-7 h-7 stroke-[1.75] text-[var(--ink-muted)] mx-auto"
              aria-hidden="true"
            />
          ) : (
            <CheckCircle2
              className="w-7 h-7 stroke-[1.75] text-[var(--status-success)] mx-auto"
              aria-hidden="true"
            />
          )}
          <div className="text-base sm:text-lg font-semibold text-[var(--ink-primary)]">
            {deckOverview.total === 0
              ? '你的复习本还是空的'
              : '今日到期卡片已全部清空'}
          </div>
          <p className="text-sm text-[var(--ink-secondary)] max-w-md mx-auto leading-relaxed">
            {deckOverview.total === 0
              ? '先去「英语基础 → 词汇与词块工坊」筛选生词加入复习本，或做 1 节拼写与语法纠错练习自动沉淀要点卡。'
              : `下次复习预计在：${formatNextDueLabel(deckOverview.nextDueMs, nowCutoff)}`}
          </p>
          <div className="flex flex-wrap justify-center gap-2.5 pt-2">
            {deckOverview.total > 0 ? (
              <>
                <button
                  type="button"
                  onClick={handleReturnToToday}
                  className="min-h-[44px] px-5 py-2.5 text-sm btn-editorial-primary inline-flex items-center gap-2"
                >
                  <span>前往今日主线计划</span>
                  <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const doneSet = new Set(aheadDoneIds);
                    const hasRemaining = (allCards || []).some((c) => !doneSet.has(c.cardId));
                    if (!hasRemaining) {
                      setAheadDoneIds([]);
                    }
                    setBatchDone(0);
                    setBatchCorrect(0);
                    setBatchMissedIds([]);
                    setPracticeAhead(true);
                    setBatchQueueIds(null);
                  }}
                  className="min-h-[44px] px-4 py-2 text-sm btn-editorial-secondary"
                >
                  提前加练 10 张（不改原复习期）
                </button>
                {onGoVocabLadder && !isBacklogOverloaded && (
                  <button
                    type="button"
                    onClick={onGoVocabLadder}
                    className="min-h-[44px] px-4 py-2 text-sm btn-editorial-secondary"
                  >
                    去词汇工坊选词加入
                  </button>
                )}
              </>
            ) : (
              !isBacklogOverloaded && (
                <button
                  type="button"
                  onClick={() =>
                    onGoVocabLadder ? onGoVocabLadder() : navigateHash('#/foundation/vocab')
                  }
                  className="min-h-[44px] px-5 py-2.5 text-sm btn-editorial-primary inline-flex items-center gap-2"
                >
                  <span>去词汇工坊选词加入</span>
                  <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                </button>
              )
            )}
          </div>
        </div>
      ) : isConceptCard ? (
        <ConceptCardReviewStage
          card={currentCard}
          accent={profile?.accent || 'en-GB'}
          isPracticeAhead={isUnexpiredAheadCard}
          practiceAheadRound={
            isUnexpiredAheadCard
              ? aheadDoneIds.filter((id) => id === currentCard.cardId).length + 1
              : 0
          }
          remainingCount={activeQueue.length}
          onCommitGrade={handleCommitConceptGrade}
        />
      ) : (
        <TactileCardDeck
          cardKey={`${currentCard.cardId}:${batchDone}`}
          remainingCount={activeQueue.length}
          revealed={flipped}
          allowLeft={allowedRatings.includes(1)}
          allowRight={allowedRatings.includes(3)}
          onSwipeCommit={(grade) => void handleGrade(grade, { fromSwipe: true })}
          pushSignal={deckPush}
          cardClassName="rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] p-6 sm:p-9 space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${currentSemanticToken.dotCls}`}
                  aria-hidden="true"
                />
                <span>{CARD_TYPE_LABELS[currentCard.cardType] || currentSemanticToken.label}</span>
              </span>
              <span
                data-fsrs-batch-progress="true"
                className="text-xs text-[var(--ink-muted)] tabular-nums"
              >
                本批 {batchDone + 1} / {batchDone + activeQueue.length}
                {!isUnexpiredAheadCard && deckOverview.dueToday > batchDone + activeQueue.length
                  ? `（今日共 ${deckOverview.dueToday} 张到期，每批 15 张）`
                  : ''}
                {batchDone > 0 && (
                  <span
                    data-fsrs-live-correct="true"
                    className="ml-1.5 font-mono text-[var(--ink-secondary)]"
                  >
                    · 准确 {batchCorrect}/{batchDone}
                  </span>
                )}
              </span>
              {isTypingStage && effectiveSpellingTier && (
                <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
                  {spellingTierLabel(effectiveSpellingTier).badge}
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {!flipped && currentCard.cardType === 'colloc' && (
                <button
                  type="button"
                  data-fsrs-colloc-typing-toggle="true"
                  onClick={() => {
                    setCollocTypingMode((prev) => !prev);
                    setTyped('');
                  }}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[10px] border text-xs font-medium transition ${
                    collocTypingMode
                      ? 'border-[var(--brand-text)] bg-[var(--brand-subtle)] text-[var(--brand-text)]'
                      : 'border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-inset)]'
                  }`}
                >
                  <Keyboard className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>{collocTypingMode ? '切回脑中回想翻面' : '三阶拼打默写'}</span>
                </button>
              )}
              {undoStack.length > 0 && (
                <button
                  type="button"
                  data-fsrs-undo-btn="true"
                  onClick={() => void handleUndo()}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)] transition"
                >
                  <RotateCcw className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>撤销上一张</span>
                </button>
              )}
              {showFrontSpeakButton && (
                <button
                  type="button"
                  data-fsrs-speak-btn="true"
                  onClick={speakCurrent}
                  className="px-3 py-1.5 rounded-[10px] bg-[var(--surface-inset)] hover:bg-[var(--brand-subtle)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--brand-text)] inline-flex items-center gap-1.5 transition"
                >
                  <Volume2 className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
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
          <div data-no-lookup={!flipped ? 'true' : undefined} className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div
                className={
                  hasCjkPrompt
                    ? 'text-2xl sm:text-[28px] font-semibold tracking-tight text-[var(--ink-primary)] leading-snug'
                    : 'font-editorial-serif text-3xl sm:text-[34px] font-semibold tracking-tight text-[var(--ink-primary)] leading-tight'
                }
              >
                {currentCard.snapshot.prompt}
              </div>
              {!flipped && (
                <span className="text-xs font-medium text-[var(--ink-muted)]">
                  {isEnglishPromptCard
                    ? '看英文与例句，在脑中回想中文意思'
                    : isTypingStage
                      ? '按当前拼写阶梯提示，凭记忆拼出完整英文'
                      : isSentenceBuildCard
                        ? '看中文意图主动造句或口头回译，翻面对照双版参考自评'
                        : '看中文提示，在脑中回想英文表达'}
                </span>
              )}
            </div>

            {/* Context sentence: masked until flip unless E->C card */}
            {(currentCard.snapshot.contextSentence || currentCard.snapshot.frontClozeSentence) &&
              !isSentenceBuildCard && (
                <div
                  data-fsrs-context-sentence="true"
                  className="border-l-2 border-[var(--border-strong)] pl-4 py-0.5 flex items-start justify-between gap-3"
                >
                  <div className="font-editorial-serif italic text-[17px] leading-relaxed text-[var(--ink-secondary)] min-w-0">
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
                        className="px-2.5 py-1.5 rounded-[10px] bg-[var(--surface-inset)] hover:bg-[var(--brand-subtle)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--brand-text)] inline-flex items-center gap-1 shrink-0 transition"
                      >
                        <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        <span>听例句</span>
                      </button>
                    )}
                </div>
              )}

            {/* V9 True 3-Stage Spelling Stage (L1 Skeleton -> L2 Word-Length Slots -> L3 Blind Typing) */}
            {!flipped && isTypingStage && stageScaffold && (
              <div
                data-fsrs-spelling-stage={stageScaffold.stageCode}
                className="px-4 py-3 rounded-[10px] bg-[var(--surface-inset)] space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-[var(--ink-secondary)]">
                    {spellingTierLabel(stageScaffold.tier).badge} · 三阶拼写舞台
                  </span>
                  <span
                    data-fsrs-spelling-stage-meta="true"
                    className="font-mono font-medium text-[var(--ink-muted)] tabular-nums"
                  >
                    {stageScaffold.metaText}
                  </span>
                </div>
                {stageScaffold.slotsText && (
                  <div
                    data-fsrs-spelling-stage-slots="true"
                    className="font-mono text-sm sm:text-base font-semibold tracking-wider text-[var(--ink-primary)] select-none"
                  >
                    {stageScaffold.slotsText}
                  </div>
                )}
              </div>
            )}

            {/* Opt-in emergency hint (default hidden, resets per card) */}
            {!flipped && ((isTypingStage && effectiveSpellingTier === 3) || (!isTypingStage && currentCard.snapshot.clozePattern)) && (
              <div className="flex flex-wrap items-center gap-2">
                {isTypingStage && effectiveSpellingTier === 3 && (
                  <button
                    type="button"
                    onClick={() => setShowSpellHint((v) => !v)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--brand-text)] underline underline-offset-4 transition"
                  >
                    <Lightbulb className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>{showSpellHint ? '隐藏首字母应急提示' : 'L3 卡壳？点此查看首字母线索'}</span>
                  </button>
                )}
                {!isTypingStage && currentCard.snapshot.clozePattern && (
                  <button
                    type="button"
                    onClick={() => setShowClozeHint((v) => !v)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--brand-text)] underline underline-offset-4 transition"
                  >
                    <Lightbulb className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>{showClozeHint ? '隐藏首字母线索' : '需要首字母线索？点此查看'}</span>
                  </button>
                )}
              </div>
            )}

            {!flipped && showSpellHint && isTypingStage && effectiveSpellingTier === 3 && (
              <div className="border-l-2 border-[var(--brand-text)]/40 pl-3.5 py-1 font-mono text-sm tracking-widest text-[var(--ink-primary)]">
                {formatMaskedWordHint(currentCard.snapshot.answers[0])}
              </div>
            )}

            {!flipped && showClozeHint && !isTypingStage && currentCard.snapshot.clozePattern && (
              <div className="border-l-2 border-[var(--brand-text)]/40 pl-3.5 py-1 font-mono text-sm text-[var(--ink-primary)]">
                {currentCard.snapshot.clozePattern}
              </div>
            )}
          </div>

          {/* Input / Flip Control */}
          {!flipped ? (
            isTypingStage ? (
              <div className="pt-2 border-t border-[var(--border-hairline)] space-y-3">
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
                    className={`flex-1 min-h-[46px] px-4 py-2.5 rounded-[10px] border bg-[var(--surface-card)] font-mono text-base text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]/40 focus:border-[var(--brand-primary)] ${
                      shakeError
                        ? 'border-[var(--status-danger)] animate-shake'
                        : 'border-[var(--border-strong)]'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => void handleCheckSpelling()}
                    className="min-h-[46px] px-5 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium transition"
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
              <div
                className="pt-2 border-t border-[var(--border-hairline)] space-y-3"
                data-fsrs-sentence-build-front="true"
              >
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
                  className="w-full px-4 py-3 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] font-editorial-serif text-base text-[var(--ink-primary)] placeholder:font-sans placeholder:text-sm placeholder:text-[var(--ink-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]/40 focus:border-[var(--brand-primary)]"
                />
                <button
                  type="button"
                  data-fsrs-sb-flip-btn="true"
                  onClick={handleFlipRecall}
                  className="w-full min-h-[46px] px-5 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium transition"
                >
                  翻面对照双版参考句并自评
                </button>
              </div>
            ) : (
              <div className="pt-2 border-t border-[var(--border-hairline)]">
                <button
                  type="button"
                  data-fsrs-flip-btn="true"
                  onClick={handleFlipRecall}
                  className="w-full min-h-[46px] px-5 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium transition"
                >
                  先在脑中提取，点此翻面核对答案
                </button>
              </div>
            )
          ) : null}

          {/* Back Face (Post-Reveal Only: Answer + Root Breakdown + Word Passport Encounters) */}
          <HydraulicCollapse open={flipped} itemKey={`${currentCard.cardId}:back`}>
            <div className="space-y-5 pt-6 border-t border-[var(--border-hairline)]">
              {isSentenceBuildCard ? (
                <div data-fsrs-sentence-build-back="true" className="space-y-4">
                  {typed.trim() && (
                    <div className="border-l-2 border-[var(--brand-text)]/40 pl-3.5 space-y-1.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                      <div className="text-xs font-medium text-[var(--ink-muted)]">你的回译练习</div>
                      <div className="font-editorial-serif text-[17px] text-[var(--ink-primary)]">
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
                          const statusColor =
                            evalRes.tier === 'hit'
                              ? 'text-[var(--status-success)]'
                              : evalRes.tier === 'partial'
                                ? 'text-[var(--status-warning)]'
                                : 'text-[var(--ink-secondary)]';
                          return (
                            <div data-fsrs-sb-eval="true" className="pt-1 text-xs space-y-0.5">
                              <div className={`font-semibold ${statusColor}`}>
                                骨架提示：{evalRes.label}（仅供参考，不限制下方自评）
                              </div>
                              <div className="text-[var(--ink-secondary)]">{evalRes.summary}</div>
                            </div>
                          );
                        })()}
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="border-l-2 border-[var(--brand-text)]/50 pl-3.5 space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--ink-primary)]">
                          <MessageSquare
                            className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-muted)]"
                            aria-hidden="true"
                          />
                          <span>日常自然版 (Natural)</span>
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
                          className="px-2.5 py-1 rounded-[10px] bg-[var(--surface-inset)] hover:bg-[var(--brand-subtle)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--brand-text)] inline-flex items-center gap-1 transition"
                        >
                          <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                          <span>朗读</span>
                        </button>
                      </div>
                      <div className="font-editorial-serif italic text-[17px] leading-relaxed text-[var(--ink-secondary)]">
                        {currentCard.snapshot.answers[0]}
                      </div>
                    </div>

                    {currentCard.snapshot.answers[1] && (
                      <div className="border-l-2 border-[var(--border-strong)] pl-3.5 space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--ink-primary)]">
                            <FileText
                              className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-muted)]"
                              aria-hidden="true"
                            />
                            <span>正式书面版 (Formal)</span>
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
                            className="px-2.5 py-1 rounded-[10px] bg-[var(--surface-inset)] hover:bg-[var(--brand-subtle)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--brand-text)] inline-flex items-center gap-1 transition"
                          >
                            <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                            <span>朗读</span>
                          </button>
                        </div>
                        <div className="font-editorial-serif italic text-[17px] leading-relaxed text-[var(--ink-secondary)]">
                          {currentCard.snapshot.answers[1]}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="text-xs text-[var(--ink-secondary)]">
                    <span className="font-medium text-[var(--ink-muted)]">核心骨架：</span>
                    <span className="font-mono font-semibold text-[var(--ink-primary)]">
                      {currentCard.snapshot.word}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <span className="font-editorial-serif text-3xl sm:text-[34px] font-semibold tracking-tight text-[var(--ink-primary)]">
                      {currentCard.snapshot.answers[0]}
                    </span>
                    {currentCard.snapshot.pos && (
                      <span className="text-xs px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-muted)] font-medium">
                        {currentCard.snapshot.pos}
                      </span>
                    )}
                    {liveSyllables && (
                      <span
                        data-fsrs-syllables-back="true"
                        title="按音节拆分记忆拼写（大写表示主重读音节）"
                        className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-mono font-medium"
                      >
                        <Scissors className="w-3 h-3 stroke-[1.75]" aria-hidden="true" />
                        <span>{liveSyllables}</span>
                      </span>
                    )}
                  </div>
                  {currentCard.snapshot.phonetic && (
                    <div className="text-xs font-mono text-[var(--ink-muted)]">
                      {currentCard.snapshot.phonetic}
                    </div>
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
                    className="border-l-2 border-[var(--brand-text)]/40 pl-3.5 text-[15px] sm:text-[15.5px] leading-[1.68] text-[var(--ink-secondary)] font-medium"
                  >
                    {extraMeaning}
                  </div>
                );
              })()}

              {diffResult && !spellOk && (
                <div className="border-l-2 border-[var(--status-danger)] pl-3.5 py-0.5 text-sm leading-relaxed text-[var(--status-danger)]">
                  拼写差异：你输入了 <span className="font-mono font-semibold">{typed || '(空)'}</span>，标准拼写为{' '}
                  <span className="font-mono font-semibold">{currentCard.snapshot.answers[0]}</span>
                </div>
              )}

              {/* Root breakdown strictly AFTER flip (ADR-06 / Guardrails §1.1) */}
              {(currentCard.snapshot.rootFormula || liveRootInfo) && (
                <div
                  data-fsrs-root-back="true"
                  className="border-l-2 border-[var(--brand-text)]/40 pl-3.5 text-sm leading-relaxed text-[var(--ink-secondary)] space-y-1"
                >
                  <div className="inline-flex items-center gap-1.5 font-medium text-[var(--ink-primary)]">
                    <GitBranch
                      className="w-3.5 h-3.5 stroke-[1.75] text-[var(--brand-text)] shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      词根拆解：
                      {liveRootInfo
                        ? `${liveRootInfo.root}（${liveRootInfo.meaningZh}）· ${liveRootInfo.formula}`
                        : currentCard.snapshot.rootFormula}
                    </span>
                  </div>
                  {((liveRootInfo?.siblings && liveRootInfo.siblings.length > 0) ||
                    (currentCard.snapshot.rootSiblings &&
                      currentCard.snapshot.rootSiblings.length > 0)) && (
                    <div className="text-xs text-[var(--ink-muted)]">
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
                className="pt-4 border-t border-[var(--border-hairline)] text-xs space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-medium text-[var(--ink-primary)] flex items-center gap-1.5">
                    <BookOpen
                      className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-muted)]"
                      aria-hidden="true"
                    />
                    <span>例句记录</span>
                    {currentCard.snapshot.encounters && currentCard.snapshot.encounters.length > 0 && (
                      <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-muted)] font-mono text-xs tabular-nums">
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
                    className="px-2.5 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium inline-flex items-center gap-1.5 transition"
                  >
                    <PenLine className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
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
                  <div className="divide-y divide-[var(--border-hairline)]">
                    {currentCard.snapshot.encounters.map((enc, idx) => (
                      <div
                        key={`${enc.addedAt}_${idx}`}
                        className="py-2 first:pt-0 last:pb-0 leading-relaxed flex flex-wrap items-baseline gap-2"
                      >
                        <span className="inline-block px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-muted)] font-medium text-xs shrink-0">
                          {enc.sourceLabel}
                        </span>
                        <span className="font-editorial-serif italic text-[16px] text-[var(--ink-secondary)]">
                          {enc.sentence}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-xs text-[var(--ink-muted)]">
                    在阅读、听力、词根或导入的文章里查词/收词时，会自动把原句存到这里（最多保留最近 5 条）。
                  </div>
                )}

                {currentCard.snapshot.mySentence && !showMySentenceEditor && (
                  <div
                    data-fsrs-my-sentence="true"
                    className="border-l-2 border-[var(--brand-text)]/40 pl-3.5 space-y-1"
                  >
                    <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)]">
                      <PenLine className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                      <span>我的自造例句</span>
                    </div>
                    <div className="font-editorial-serif italic text-[17px] leading-relaxed text-[var(--ink-secondary)]">
                      {currentCard.snapshot.mySentence}
                    </div>
                  </div>
                )}

                {showMySentenceEditor && (
                  <div
                    data-fsrs-my-sentence-editor="true"
                    className="pt-2 space-y-2.5"
                  >
                    <textarea
                      rows={2}
                      value={mySentenceDraft}
                      onChange={(e) => setMySentenceDraft(e.target.value)}
                      placeholder={`试着用 "${currentCard.snapshot.word}" 写一句贴合你工作/生活/考试话题的英文例句...`}
                      className="w-full p-3 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] font-editorial-serif text-base text-[var(--ink-primary)] placeholder:font-sans placeholder:text-xs placeholder:text-[var(--ink-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]/40 focus:border-[var(--brand-primary)]"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs text-[var(--ink-muted)]">
                        可选自造句会随本地备份完整导出，翻面前绝不剧透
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
                        className="px-3.5 py-1.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs font-medium transition disabled:opacity-40"
                      >
                        {savingMySentence ? '保存中...' : '保存我的例句'}
                      </button>
                    </div>
                    <LocalGrammarHintsPanel
                      key={`review_harper_${currentCard.cardId}`}
                      text={mySentenceDraft}
                      compact
                      buttonLabel="Harper 检查我的造句"
                    />
                  </div>
                )}
              </div>

              {/* Calm Monochrome Recall 4-Button Grid (§1.3) */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                {(
                  [
                    { r: 1 as const, label: '忘记 (Again)' },
                    { r: 2 as const, label: '模糊 (Hard)' },
                    { r: 3 as const, label: '记得 (Good)' },
                    { r: 4 as const, label: '秒答 (Easy)' },
                  ]
                ).map((btn) => {
                  const allowed = allowedRatings.includes(btn.r);
                  const hint = gradePreviews?.find((g) => g.ratingNum === btn.r)?.intervalText || '';
                  return (
                    <button
                      key={btn.r}
                      type="button"
                      data-fsrs-grade-btn={btn.r}
                      disabled={!allowed}
                      onClick={() => void handleGrade(btn.r)}
                      className="min-h-[52px] px-2 py-2 rounded-[10px] bg-[var(--surface-card)] border border-[var(--border-strong)] hover:border-[var(--brand-text)] hover:bg-[var(--surface-inset)] flex flex-col items-center justify-center gap-0.5 transition disabled:opacity-35"
                    >
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-primary)]">
                        <kbd className="px-1.5 py-0.5 rounded-md bg-[var(--surface-inset)] font-mono text-xs text-[var(--ink-muted)] tabular-nums">
                          {btn.r}
                        </kbd>
                        <span>{btn.label}</span>
                      </span>
                      {hint && (
                        <span className="tabular-nums font-mono text-xs text-[var(--ink-muted)]">
                          {hint}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              <div className="flex justify-center pt-0.5">
                <button
                  type="button"
                  data-fsrs-curve-link="true"
                  onClick={() => navigateHash(buildMeHash('guide', { section: 'fsrs' }))}
                  className="inline-flex items-center gap-1 text-xs text-[var(--ink-muted)] hover:text-[var(--brand-text)] transition"
                >
                  <span>这些复习间隔是怎么算出来的？查看 FSRS 遗忘曲线原理</span>
                  <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                </button>
              </div>
            </div>
          </HydraulicCollapse>
        </TactileCardDeck>
      )}
    </div>
  );
};
