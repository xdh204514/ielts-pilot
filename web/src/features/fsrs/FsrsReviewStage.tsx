import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Keyboard, PenLine, Volume2 } from 'lucide-react';
import { navigateHash } from '../../app/Router';
import { AntiCheatKeyboard } from '../../components/AntiCheatKeyboard';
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
import {
  formatNextDueLabel,
  type VocabDeckOverview,
} from '../vocab/vocabCatalogHelpers';
import { CARD_TYPE_LABELS } from './FsrsDeckExplorer';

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
    const lead = /^\w/.test(cand) ? '\\b' : '';
    const trail = /\w$/.test(cand) ? '\\b' : '';
    const re = new RegExp(`${lead}${escaped}${trail}`, 'gi');
    out = out.replace(re, '________');
  }
  return out;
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
        className="px-1 rounded bg-blue-600/12 text-blue-700 dark:text-blue-300 font-bold"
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
  const [batchQueueIds, setBatchQueueIds] = useState<string[] | null>(null);
  const [showBatchSummary, setShowBatchSummary] = useState(false);
  const [undoStack, setUndoStack] = useState<FsrsUndoToken[]>([]);
  const [aheadDoneIds, setAheadDoneIds] = useState<string[]>([]);
  const [firstKeyLatencyMs, setFirstKeyLatencyMs] = useState<number | null>(null);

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
    async (ratingNum: 1 | 2 | 3 | 4) => {
      if (!currentCard || !allowedRatings.includes(ratingNum)) return;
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
      if (params.isCorrect) setBatchCorrect((c) => c + 1);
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

  // Desktop Keyboard Shortcuts: Space flips, 1..4 rates, Cmd/Ctrl+Z undoes (ignored inside editable inputs)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const targetEl = (
        e.target instanceof HTMLElement ? e.target : document.activeElement
      ) as HTMLElement | null;
      const tag = targetEl?.tagName?.toUpperCase() || '';
      const isEditableFocus =
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        Boolean(targetEl?.isContentEditable);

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

      if (isEditableFocus || showBatchSummary || !currentCard || isConceptCard) {
        return;
      }

      if (
        (e.key === ' ' || e.code === 'Space') &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !flipped &&
        !isTypingStage
      ) {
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

  return (
    <div className="space-y-4">
      {/* Daily New-Card Quota & Backlog Overload Protection Banner */}
      <div
        data-fsrs-quota-banner="true"
        data-fsrs-backlog-overloaded={isBacklogOverloaded ? 'true' : 'false'}
        className={`px-4 py-2.5 rounded-2xl border text-xs flex flex-wrap items-center justify-between gap-2 ${
          isBacklogOverloaded
            ? 'border-amber-500/40 bg-amber-50/70 dark:bg-amber-950/20 text-amber-900 dark:text-amber-200'
            : 'border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 text-slate-600 dark:text-slate-300'
        }`}
      >
        {isBacklogOverloaded ? (
          <div className="font-semibold">
            ⚠️ 逾期积压 <strong>{deckOverview.dueToday}</strong> 张（超过 {FSRS_BACKLOG_OVERLOAD_THRESHOLD} 张保护线）：今日复习时长已自动扩容，并暂停当日新卡入库建议，请优先消化存量卡片。
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <span>
              📊 今日新卡建议配额：已入库{' '}
              <strong className="font-mono text-slate-900 dark:text-white">
                {todayNewCardsEnrolled} / {effectiveNewCardsQuota}
              </strong>{' '}
              张
            </span>
            {todayNewCardsEnrolled >= effectiveNewCardsQuota && (
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 font-bold text-[11px]">
                今日配额已满 · 建议先巩固到期卡片
              </span>
            )}
          </div>
        )}
        <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-slate-400">
          <Keyboard className="w-3.5 h-3.5" />
          <span>快捷键：Space 翻面 · 1-4 评分 · Cmd/Ctrl+Z 撤销</span>
        </span>
      </div>

      {showBatchSummary ? (
        <div
          data-fsrs-batch-summary="true"
          className="p-6 sm:p-8 rounded-3xl border border-emerald-500/35 bg-emerald-500/8 text-center space-y-4"
        >
          <div className="text-2xl font-extrabold">🎉 本轮复习完成！</div>
          <div className="text-sm text-slate-600 dark:text-slate-300">
            本批共复习 <strong data-fsrs-batch-done="true">{batchDone}</strong> 张，准确提取{' '}
            <strong data-fsrs-batch-correct="true">{batchCorrect}</strong> 张
          </div>
          <div className="flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setBatchDone(0);
                setBatchCorrect(0);
                setBatchQueueIds(null);
                setShowBatchSummary(false);
                onRefreshNowCutoff(Date.now());
              }}
              className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs sm:text-sm font-bold"
            >
              继续下一批
            </button>
            {undoStack.length > 0 && (
              <button
                type="button"
                data-fsrs-undo-btn="true"
                onClick={() => void handleUndo()}
                className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-bold"
              >
                撤销上一张
              </button>
            )}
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
              ? '先去「英语基础 → 词汇与词块工坊」筛选生词加入复习本，或做 1 节拼写与语法纠错练习自动沉淀要点卡。'
              : `下次复习预计在：${formatNextDueLabel(deckOverview.nextDueMs, nowCutoff)}`}
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            {onGoVocabLadder && !isBacklogOverloaded && (
              <button
                type="button"
                onClick={onGoVocabLadder}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold"
              >
                去词汇工坊选词加入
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
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`px-2.5 py-1 rounded-full border font-bold ${
                  currentCard.cardType === 'colloc'
                    ? SEMANTIC_TOKENS.collocation.badgeCls
                    : SEMANTIC_TOKENS.core_word.badgeCls
                }`}
              >
                {CARD_TYPE_LABELS[currentCard.cardType] || '词卡'}
              </span>
              <span data-fsrs-batch-progress="true" className="text-slate-500">
                本批 {batchDone + 1} / {batchDone + activeQueue.length}
                {!isUnexpiredAheadCard && deckOverview.dueToday > batchDone + activeQueue.length
                  ? `（今日共 ${deckOverview.dueToday} 张到期，每批 15 张）`
                  : ''}
                {batchDone > 0 && (
                  <span data-fsrs-live-correct="true" className="ml-1.5 font-mono">
                    · 准确 {batchCorrect}/{batchDone}
                  </span>
                )}
              </span>
              {isTypingStage && effectiveSpellingTier && (
                <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold">
                  {spellingTierLabel(effectiveSpellingTier).badge}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {!flipped && currentCard.cardType === 'colloc' && (
                <button
                  type="button"
                  data-fsrs-colloc-typing-toggle="true"
                  onClick={() => {
                    setCollocTypingMode((prev) => !prev);
                    setTyped('');
                  }}
                  className={`px-2.5 py-1 rounded-lg border text-xs font-bold transition ${
                    collocTypingMode
                      ? 'border-blue-600 bg-blue-600/10 text-blue-700 dark:text-blue-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-blue-500'
                  }`}
                >
                  {collocTypingMode ? '切回脑中回想翻面' : '⌨️ 三阶拼打默写'}
                </button>
              )}
              {undoStack.length > 0 && (
                <button
                  type="button"
                  data-fsrs-undo-btn="true"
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

            {/* V9 True 3-Stage Spelling Stage (L1 Skeleton -> L2 Word-Length Slots -> L3 Blind Typing) */}
            {!flipped && isTypingStage && stageScaffold && (
              <div
                data-fsrs-spelling-stage={stageScaffold.stageCode}
                className="p-3.5 rounded-xl bg-blue-50/65 dark:bg-blue-950/25 border border-blue-500/25 space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <span className="font-extrabold text-blue-700 dark:text-blue-300">
                    {spellingTierLabel(stageScaffold.tier).badge} · 三阶拼写舞台
                  </span>
                  <span
                    data-fsrs-spelling-stage-meta="true"
                    className="font-mono font-semibold text-slate-600 dark:text-slate-300"
                  >
                    {stageScaffold.metaText}
                  </span>
                </div>
                {stageScaffold.slotsText && (
                  <div
                    data-fsrs-spelling-stage-slots="true"
                    className="font-mono text-sm sm:text-base font-bold tracking-wider text-slate-900 dark:text-white select-none"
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
                    className="text-xs font-bold text-amber-700 dark:text-amber-300 underline"
                  >
                    {showSpellHint ? '隐藏首字母应急提示' : 'L3 卡壳？点此查看首字母线索'}
                  </button>
                )}
                {!isTypingStage && currentCard.snapshot.clozePattern && (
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

            {!flipped && showSpellHint && isTypingStage && effectiveSpellingTier === 3 && (
              <div className="px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-500/30 font-mono text-sm tracking-widest text-amber-900 dark:text-amber-200">
                {formatMaskedWordHint(currentCard.snapshot.answers[0])}
              </div>
            )}

            {!flipped && showClozeHint && !isTypingStage && currentCard.snapshot.clozePattern && (
              <div className="px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-500/30 font-mono text-sm text-amber-900 dark:text-amber-200">
                {currentCard.snapshot.clozePattern}
              </div>
            )}
          </div>

          {/* Input / Flip Control */}
          {!flipped ? (
            isTypingStage ? (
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
                data-fsrs-flip-btn="true"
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
                      placeholder={`试着用 "${currentCard.snapshot.word}" 写一句贴合你工作/生活/考试话题的英文例句...`}
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] text-slate-400">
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
                    { r: 1 as const, label: '1 · 忘记 (Again)', cls: 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300' },
                    { r: 2 as const, label: '2 · 模糊 (Hard)', cls: 'border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300' },
                    { r: 3 as const, label: '3 · 记得 (Good)', cls: 'border-blue-500/40 bg-blue-500/10 text-blue-700 dark:text-blue-300' },
                    { r: 4 as const, label: '4 · 秒答 (Easy)', cls: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' },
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
  );
};
