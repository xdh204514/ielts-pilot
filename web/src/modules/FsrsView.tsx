import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowLeft, Check, Star } from 'lucide-react';
import { lazyWithRetry } from '../app/lazyWithRetry';
import type { DeckViewId } from '../app/Router';
import { AntiCheatKeyboard } from '../components/AntiCheatKeyboard';
import { Tooltip } from '../components/Tooltip';
import {
  addOrGetFsrsCard,
  buildClozePattern,
  cardBelongsToLesson,
  db,
  enrollLessonVocabDrills,
  enrollUnitToFsrs,
  evaluateStar3,
  FSRS_MASTERED_STABILITY_DAYS,
  isListeningLexicalWordItem,
  loadCurriculumManifestV6,
  loadStagePackV6,
  recordMistakeEvent,
  recordPracticeActivity,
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
import { playErrorThud, playKeyClick, playMilestoneChord, playSuccessDing } from '../engine/soundEffects';
import { computePureCharDiff, isAnswerAccepted, type PureSpellDiffResult } from '../engine/spellDiff';
import {
  formatMaskedWordHint,
  normalizeSpellingRamp,
  spellingTierLabel,
} from '../engine/spellingRamp';
import { ConceptCardReviewStage } from '../features/vocab/ConceptCardReviewStage';

const ConceptCatalogPanel = lazyWithRetry(() =>
  import('../features/vocab/ConceptCatalogPanel').then((m) => ({
    default: m.ConceptCatalogPanel,
  }))
);
import {
  classifyVocabRowStatus,
  collocationChapterMatchesStage,
  computeVocabDeckOverview,
  formatNextDueLabel,
  type VocabCategoryTier,
  type VocabStageFilter,
  type VocabStatusFilter,
  type VocabStatusKind,
} from '../features/vocab/vocabCatalogHelpers';
import type { StageId } from '../types/curriculum';
import type { FsrsCardRecord, UserProfileRecord } from '../types/pack';

interface FsrsViewProps {
  profile?: UserProfileRecord;
  initialSubView?: 'review' | 'catalog' | 'collocations' | 'mistakes';
  embeddedMode?: boolean;
  activeLessonId?: string;
  useSoftKeyboard: boolean;
  onNotify: (msg: string) => void;
  onDeckViewChange?: (view: DeckViewId) => void;
  onClearLessonFilter?: () => void;
  onBackToCourse?: () => void;
  onAdvanceFlow?: () => void;
}

interface CatalogDisplayRow {
  itemId: string;
  head: string;
  phonetic: string;
  pos: string;
  zh: string;
  badge: string;
  lessonTag?: string;
}

const STAGE_OPTIONS: Array<{ value: VocabStageFilter; label: string }> = [
  { value: 'all', label: '全部阶段' },
  { value: 'stage_1', label: '第 1 阶' },
  { value: 'stage_2', label: '第 2 阶' },
  { value: 'stage_3', label: '第 3 阶' },
  { value: 'stage_4', label: '第 4 阶' },
  { value: 'stage_5', label: '第 5 阶' },
  { value: 'stage_6', label: '第 6 阶' },
];

const STATUS_OPTIONS: Array<{ value: VocabStatusFilter; label: string }> = [
  { value: 'all', label: '全部状态' },
  { value: 'unenrolled', label: '未加入' },
  { value: 'learning', label: '学习中' },
  { value: 'mastered', label: '已掌握' },
];

const STATUS_BADGES: Record<VocabStatusKind, { label: string; cls: string }> = {
  unenrolled: {
    label: '未加入',
    cls: 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400',
  },
  learning: {
    label: '学习中',
    cls: 'bg-blue-600/10 text-blue-700 dark:text-blue-300',
  },
  mastered: {
    label: '已掌握',
    cls: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300',
  },
};

function maskAnswerInContextSentence(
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

export const FsrsView: React.FC<FsrsViewProps> = ({
  profile,
  initialSubView = 'review',
  activeLessonId,
  useSoftKeyboard,
  onNotify,
  onDeckViewChange,
  onClearLessonFilter,
  onBackToCourse,
  onAdvanceFlow,
}) => {
  const isMistakesOnly = initialSubView === 'mistakes';

  const [subTab, setSubTab] = useState<DeckViewId>(
    initialSubView === 'catalog' || initialSubView === 'collocations' ? 'catalog' : 'review'
  );
  const [catalogTier, setCatalogTier] = useState<VocabCategoryTier>(
    initialSubView === 'collocations' ? 'collocation' : 'reading_vocab'
  );
  const [selectedUnitId, setSelectedUnitId] = useState<string>('');
  const [stageFilter, setStageFilter] = useState<VocabStageFilter>('all');
  const [statusFilter, setStatusFilter] = useState<VocabStatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [stageWordToLesson, setStageWordToLesson] = useState<Map<string, string> | null>(null);
  const [conceptTotalCount, setConceptTotalCount] = useState<number>(180);

  useEffect(() => {
    let mounted = true;
    void loadCurriculumManifestV6()
      .then((m) => {
        if (!mounted) return;
        const count = m.lessonIndex.reduce((sum, l) => sum + l.slideHeadlines.length, 0);
        if (count > 0) setConceptTotalCount(count);
      })
      .catch(() => {
        // Fallback to 180 when manifest isn't fetched in isolated unit test
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (initialSubView === 'collocations') {
      setSubTab('catalog');
      setCatalogTier('collocation');
    } else if (initialSubView === 'catalog') {
      setSubTab('catalog');
    } else if (initialSubView === 'review') {
      setSubTab('review');
    }
  }, [initialSubView]);

  const switchSegment = useCallback(
    (next: DeckViewId) => {
      setSubTab(next);
      onDeckViewChange?.(next);
    },
    [onDeckViewChange]
  );

  // Load stage lesson vocab mapping when user filters by a specific stage
  useEffect(() => {
    if (stageFilter === 'all') {
      setStageWordToLesson(null);
      return;
    }
    let mounted = true;
    void loadStagePackV6(stageFilter).then((pack) => {
      if (!mounted) return;
      const map = new Map<string, string>();
      for (const les of pack.lessons) {
        for (const v of les.vocabDrills) {
          const key = v.word.trim().toLowerCase();
          if (!map.has(key)) map.set(key, les.lessonId);
        }
      }
      setStageWordToLesson(map);
    });
    return () => {
      mounted = false;
    };
  }, [stageFilter]);

  // Ensure lesson vocab cards exist if user enters fsrs_review homework for activeLessonId
  useEffect(() => {
    if (!activeLessonId) return;
    const match = /^L([1-6])\./.exec(activeLessonId);
    if (!match) return;
    const sid = `stage_${match[1]}` as StageId;
    void (async () => {
      const existing = await db.fsrsCards.toArray();
      if (existing.some((c) => !isConceptFsrsCard(c) && cardBelongsToLesson(c, activeLessonId))) return;
      try {
        const pack = await loadStagePackV6(sid);
        const lesson = pack.lessons.find((l) => l.lessonId === activeLessonId);
        if (lesson) {
          await enrollLessonVocabDrills(lesson);
        }
      } catch {
        // Ignore stage load error
      }
    })();
  }, [activeLessonId]);

  const allCards = useLiveQuery(() => db.fsrsCards.orderBy('due').toArray(), []);
  const chapters = useLiveQuery(() => db.chapterMeta.toArray(), []);
  const mistakes = useLiveQuery(
    () => (isMistakesOnly ? db.mistakeLedger.orderBy('ts').reverse().limit(100).toArray() : []),
    [isMistakesOnly]
  );

  const lessonGoodCardIds = useLiveQuery(async () => {
    if (!activeLessonId) return new Set<string>();
    const logs = await db.reviewLogs.where('lessonId').equals(activeLessonId).toArray();
    return new Set(
      logs.filter((l) => !l.practiceOnly && l.rating >= 3).map((l) => l.cardId)
    );
  }, [activeLessonId]);

  const lexData = useLiveQuery(async () => {
    const [readingCount, listeningAll, collocationCount] = await Promise.all([
      db.readingVocabItems.count(),
      db.listeningItems.toArray(),
      db.collocationItems.count(),
    ]);
    const listeningWords = listeningAll.filter(isListeningLexicalWordItem);
    const listeningByChapter = new Map<string, number>();
    for (const item of listeningWords) {
      listeningByChapter.set(item.chapterId, (listeningByChapter.get(item.chapterId) || 0) + 1);
    }
    return {
      reading: readingCount,
      listening: listeningWords.length,
      collocation: collocationCount,
      total: readingCount + listeningWords.length + collocationCount,
      listeningByChapter,
    };
  }, []);

  // Review state
  const [nowCutoff, setNowCutoff] = useState(() => Date.now());
  const [practiceAhead, setPracticeAhead] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [typed, setTyped] = useState('');
  const [showSpellHint, setShowSpellHint] = useState(false);
  const [showClozeHint, setShowClozeHint] = useState(false);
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

  const cardLookup = useMemo(() => {
    const byItemId = new Map<string, FsrsCardRecord>();
    const byWordLower = new Map<string, FsrsCardRecord>();
    for (const c of allCards || []) {
      byItemId.set(c.itemId, c);
      byWordLower.set(c.snapshot.word.trim().toLowerCase(), c);
    }
    return { byItemId, byWordLower };
  }, [allCards]);

  const deckOverview = useMemo(
    () => computeVocabDeckOverview(allCards || [], nowCutoff),
    [allCards, nowCutoff]
  );

  const tierChapters = useMemo(() => {
    const list = [...(chapters || [])]
      .filter((c) => c.tier === catalogTier)
      .sort((a, b) => {
        if (a.title.startsWith('Unit') && b.title.startsWith('Unit')) {
          return a.title.localeCompare(b.title, 'en', { numeric: true });
        }
        return a.chapterId.localeCompare(b.chapterId, 'en', { numeric: true });
      });
    if (catalogTier !== 'listening_spell' || !lexData) return list;
    return list
      .map((c) => ({
        ...c,
        itemCount: lexData.listeningByChapter.get(c.chapterId) ?? 0,
      }))
      .filter((c) => c.itemCount > 0);
  }, [catalogTier, chapters, lexData]);

  const activeUnitId =
    selectedUnitId === '__ALL__'
      ? '__ALL__'
      : selectedUnitId && tierChapters.some((c) => c.chapterId === selectedUnitId)
        ? selectedUnitId
        : tierChapters[0]?.chapterId || '';

  const rawCatalogRows = useLiveQuery(async (): Promise<CatalogDisplayRow[]> => {
    if (isMistakesOnly || subTab !== 'catalog' || catalogTier === 'concept') return [];
    const q = searchQuery.trim().toLowerCase();
    const fetchAllUnits = Boolean(q) || stageFilter !== 'all' || activeUnitId === '__ALL__';

    if (catalogTier === 'reading_vocab') {
      const items = fetchAllUnits
        ? await db.readingVocabItems.toArray()
        : activeUnitId
          ? await db.readingVocabItems.where('chapterId').equals(activeUnitId).toArray()
          : [];
      return items
        .filter((x) => !q || x.word.toLowerCase().includes(q) || x.zh.includes(q))
        .map((x) => ({
          itemId: x.itemId,
          head: x.word,
          phonetic: x.phonetic,
          pos: x.pos,
          zh: x.zh,
          badge: x.ieltsFocus ? '学术高频' : x.cefr || '',
        }));
    }

    if (catalogTier === 'collocation') {
      const items = fetchAllUnits
        ? await db.collocationItems.toArray()
        : activeUnitId
          ? await db.collocationItems.where('chapterId').equals(activeUnitId).toArray()
          : [];
      return items
        .filter((x) => collocationChapterMatchesStage(x.chapterId, stageFilter))
        .filter((x) => !q || x.phrase.toLowerCase().includes(q) || x.zh.includes(q))
        .map((x) => ({
          itemId: x.itemId,
          head: x.phrase,
          phonetic: '',
          pos: '词伙',
          zh: x.zh,
          badge: x.chapterTitle.split('（')[0],
        }));
    }

    // listening_spell (lexical words only)
    const items = fetchAllUnits
      ? await db.listeningItems.toArray()
      : activeUnitId
        ? await db.listeningItems.where('chapterId').equals(activeUnitId).toArray()
        : [];
    return items
      .filter(isListeningLexicalWordItem)
      .filter((x) => !q || x.word.toLowerCase().includes(q) || x.zh.includes(q))
      .map((x) => ({
        itemId: x.itemId,
        head: x.word,
        phonetic: x.phonetic,
        pos: x.pos,
        zh: x.zh,
        badge: x.contextBefore ? '含语境' : '',
      }));
  }, [activeUnitId, catalogTier, isMistakesOnly, searchQuery, stageFilter, subTab]);

  const filteredCatalogRows = useMemo(() => {
    const base = rawCatalogRows || [];
    const out: Array<CatalogDisplayRow & { status: VocabStatusKind }> = [];

    for (const row of base) {
      const cleanHead = row.head.split(' / ')[0].replace(/^\([^)]+\)\s*/, '').trim().toLowerCase();
      if (stageFilter !== 'all' && catalogTier !== 'collocation') {
        if (!stageWordToLesson || !stageWordToLesson.has(cleanHead)) continue;
      }
      const lessonTag = stageWordToLesson?.get(cleanHead);
      const matchedCard =
        cardLookup.byItemId.get(row.itemId) || cardLookup.byWordLower.get(cleanHead);
      const status = classifyVocabRowStatus(matchedCard);
      if (statusFilter !== 'all' && status !== statusFilter) continue;

      out.push({ ...row, lessonTag, status });
      if (out.length >= 120) break;
    }
    return out;
  }, [cardLookup, catalogTier, rawCatalogRows, stageFilter, stageWordToLesson, statusFilter]);

  const lessonCards = useMemo(() => {
    if (!activeLessonId || !allCards) return [];
    return allCards.filter((c) => !isConceptFsrsCard(c) && cardBelongsToLesson(c, activeLessonId));
  }, [activeLessonId, allCards]);

  const dueCards = useMemo(() => {
    if (!allCards) return [];
    return allCards.filter((c) => c.due <= nowCutoff);
  }, [allCards, nowCutoff]);

  const cardsById = useMemo(() => {
    const map = new Map<string, FsrsCardRecord>();
    for (const c of allCards || []) map.set(c.cardId, c);
    return map;
  }, [allCards]);

  // Reset frozen batch queue when switching modes or lesson filters
  useEffect(() => {
    setBatchQueueIds(null);
  }, [activeLessonId, practiceAhead]);

  // Build the mixed batch queue ONCE at batch start; never re-sort on every answer
  useEffect(() => {
    if (activeLessonId || showBatchSummary || !allCards) return;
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
  }, [activeLessonId, aheadDoneIds, allCards, batchQueueIds, dueCards, practiceAhead, showBatchSummary]);

  const activeQueue = useMemo(() => {
    if (!allCards) return [];
    if (activeLessonId) {
      const goodIds = lessonGoodCardIds || new Set<string>();
      return lessonCards.filter((c) => !goodIds.has(c.cardId));
    }
    if (!batchQueueIds) return [];
    return batchQueueIds
      .map((id) => cardsById.get(id))
      .filter((c): c is FsrsCardRecord => Boolean(c));
  }, [activeLessonId, allCards, batchQueueIds, cardsById, lessonCards, lessonGoodCardIds]);

  useEffect(() => {
    if (activeLessonId && lessonCards.length > 0 && activeQueue.length === 0) {
      void evaluateStar3(activeLessonId);
    }
  }, [activeLessonId, activeQueue.length, lessonCards.length]);

  const currentCard = activeQueue[0] ?? null;
  const isConceptCard = currentCard ? isConceptFsrsCard(currentCard) : false;
  const isSpellCard = currentCard && !isConceptCard ? requiresMandatoryTyping(currentCard.snapshot.cardKind) : false;
  const isUnexpiredAheadCard = Boolean(
    !activeLessonId && currentCard && practiceAhead && currentCard.due > nowCutoff
  );
  const allowedRatings = useMemo(
    () => getAllowedFsrsRatings({ spellOk, firstKeyLatencyMs }),
    [firstKeyLatencyMs, spellOk]
  );

  const speakCurrent = useCallback(() => {
    if (!currentCard) return;
    playPronunciation({
      text: currentCard.snapshot.word,
      audioUrl: currentCard.snapshot.audioUrl,
      rate: 1.0,
      accent: profile?.accent || 'en-GB',
    });
  }, [currentCard, profile?.accent]);

  useEffect(() => {
    setShowSpellHint(false);
    setShowClozeHint(false);
  }, [currentCard?.cardId]);

  useEffect(() => {
    if (isMistakesOnly || subTab !== 'review' || !currentCard || isConceptCard || flipped || showBatchSummary) return;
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
    },
    [currentCard?.cardId, flipped, isConceptCard, isMistakesOnly, showBatchSummary, speakCurrent, subTab, useSoftKeyboard]
  );

  const handleCheckSpelling = useCallback(async () => {
    if (!currentCard || flipped) return;
    const latency =
      firstKeyAtRef.current !== null ? firstKeyAtRef.current - cardShownAtRef.current : null;
    setFirstKeyLatencyMs(latency);
    const normalizeSentence = (s: string) =>
      s
        .trim()
        .replace(/[.?!]+$/, '')
        .replace(/\s+/g, ' ')
        .toLowerCase();
    const ok =
      currentCard.snapshot.cardKind === 'sentence_build'
        ? currentCard.snapshot.answers.some((a) => normalizeSentence(a) === normalizeSentence(typed))
        : isAnswerAccepted(currentCard.snapshot.answers, typed);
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
      if (!currentCard) return;
      if (!allowedRatings.includes(ratingNum)) return;
      playKeyClick();
      const token = await gradeFsrsCard(currentCard, ratingNum, pendingMistakeId, {
        spellOk,
        firstKeyLatencyMs,
        isPracticeAhead: isUnexpiredAheadCard,
        lessonId: activeLessonId,
      });
      if (activeLessonId) {
        const star3Lit = await evaluateStar3(activeLessonId);
        if (star3Lit) {
          playMilestoneChord();
          onNotify(`🎉 ${activeLessonId} 本课词汇作业已全部达标，点亮第 3★！`);
        }
      }
      if (isUnexpiredAheadCard) {
        setAheadDoneIds((prev) => [...prev, currentCard.cardId]);
      }
      const nextBatchDone = batchDone + 1;
      await recordPracticeActivity({
        field: 'reviewsCount',
        delta: 1,
        completedStepId: nextBatchDone >= 10 || activeQueue.length <= 1 ? 'step_fsrs' : undefined,
      });

      setUndoStack((prev) => [...prev, token]);
      if (!activeLessonId) {
        setBatchQueueIds((prev) => (prev ? prev.slice(1) : prev));
      }
      if (ratingNum >= 3 && spellOk) setBatchCorrect((c) => c + 1);
      setFlipped(false);
      setTyped('');
      setDiffResult(null);
      setPendingMistakeId(undefined);
      setNowCutoff(Date.now());

      const remainingAfter = activeQueue.length - 1;
      const shouldFinishBatch = !activeLessonId && (nextBatchDone >= 15 || remainingAfter <= 0);
      if (shouldFinishBatch) {
        playMilestoneChord();
        setBatchDone(nextBatchDone);
        setShowBatchSummary(true);
      } else {
        setBatchDone(nextBatchDone);
      }
    },
    [
      activeLessonId,
      activeQueue.length,
      allowedRatings,
      batchDone,
      currentCard,
      dueCards.length,
      firstKeyLatencyMs,
      isUnexpiredAheadCard,
      onNotify,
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
        completedStepId: nextBatchDone >= 10 || activeQueue.length <= 1 ? 'step_fsrs' : undefined,
      });

      // Concept cards intentionally do NOT enter the undo stack
      if (!activeLessonId) {
        setBatchQueueIds((prev) => (prev ? prev.slice(1) : prev));
      }
      if (params.isCorrect) setBatchCorrect((c) => c + 1);
      setNowCutoff(Date.now());

      const remainingAfter = activeQueue.length - 1;
      const shouldFinishBatch = !activeLessonId && (nextBatchDone >= 15 || remainingAfter <= 0);
      if (shouldFinishBatch) {
        playMilestoneChord();
        setBatchDone(nextBatchDone);
        setShowBatchSummary(true);
      } else {
        setBatchDone(nextBatchDone);
      }
    },
    [
      activeLessonId,
      activeQueue.length,
      batchDone,
      currentCard,
      isUnexpiredAheadCard,
      useSoftKeyboard,
    ]
  );

  const handleUndo = useCallback(async () => {
    const last = undoStack[undoStack.length - 1];
    if (!last) return;
    await undoFsrsGrade(last);
    if (last.practiceOnly) {
      setAheadDoneIds((prev) => prev.filter((id) => id !== last.previousCard.cardId));
    }
    if (!activeLessonId) {
      setBatchQueueIds((prev) =>
        prev
          ? [last.previousCard.cardId, ...prev.filter((id) => id !== last.previousCard.cardId)]
          : [last.previousCard.cardId]
      );
    }
    setUndoStack((prev) => prev.slice(0, -1));
    setBatchDone((d) => Math.max(0, d - 1));
    setShowBatchSummary(false);
    setFlipped(false);
    setTyped('');
    setDiffResult(null);
    setPendingMistakeId(undefined);
    setNowCutoff(Date.now());
    onNotify('已退回上一张卡片');
  }, [activeLessonId, onNotify, undoStack]);

  useEffect(() => {
    if (isMistakesOnly || subTab !== 'review' || showBatchSummary) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        if (undoStack.length > 0) {
          e.preventDefault();
          void handleUndo();
        }
        return;
      }
      if (!currentCard || isConceptCard) return;
      const activeTag = (document.activeElement?.tagName || '').toUpperCase();
      if (!flipped) {
        if (!isSpellCard && e.code === 'Space' && activeTag !== 'INPUT' && activeTag !== 'TEXTAREA') {
          e.preventDefault();
          handleFlipRecall();
        }
      } else {
        if (['1', '2', '3', '4'].includes(e.key)) {
          e.preventDefault();
          void handleGrade(Number(e.key) as 1 | 2 | 3 | 4);
        } else if (e.code === 'Space') {
          e.preventDefault();
          void handleGrade(spellOk ? 3 : 1);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    currentCard,
    flipped,
    handleFlipRecall,
    handleGrade,
    handleUndo,
    isConceptCard,
    isMistakesOnly,
    isSpellCard,
    showBatchSummary,
    spellOk,
    subTab,
    undoStack.length,
  ]);

  const handleEnrollUnit = async (chapterId: string) => {
    if (!chapterId || chapterId === '__ALL__' || catalogTier === 'concept') return;
    const added = await enrollUnitToFsrs(catalogTier, chapterId, 20);
    if (added > 0) {
      playSuccessDing();
      setNowCutoff(Date.now());
      onNotify(`已从该单元将 ${added} 个新词加入复习卡组`);
    } else {
      onNotify('该单元词汇已全部在卡组中');
    }
  };

  const handleEnrollSingleRow = async (row: CatalogDisplayRow) => {
    const isSpell = catalogTier === 'listening_spell';
    const isColloc = catalogTier === 'collocation';
    await addOrGetFsrsCard({
      itemId: row.itemId,
      source: isSpell ? '词库 · 听力拼写词' : isColloc ? '词库 · 写作口语词伙' : '词库 · 阅读学术词',
      snapshot: {
        word: row.head.split(' / ')[0].replace(/^\([^)]+\)\s*/, ''),
        cardKind: isSpell ? 'listening_spell' : isColloc ? 'writing_collocation' : 'reading_synonym',
        prompt: isSpell ? `${row.pos} ${row.zh.split('（')[0]}` : isColloc ? row.zh : row.head,
        answers: isSpell || isColloc ? [row.head.split(' / ')[0]] : [row.zh],
        phonetic: row.phonetic,
        pos: row.pos,
        clozePattern: isColloc ? buildClozePattern(row.head) : undefined,
        detail: `${row.head} — ${row.zh}`,
      },
    });
    playSuccessDing();
    setNowCutoff(Date.now());
    onNotify(`已将「${row.head}」加入复习卡组`);
  };

  // Dedicated Mistake Notebook Mode (rendered under MeHubView -> 错题本)
  if (isMistakesOnly) {
    return (
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
        <div className="text-sm font-bold">最近错题记录（自动纳入复习计划重点巩固）</div>
        {!mistakes || mistakes.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-500">
            目前还没有错题记录，去听力精听或阅读定位练几道题吧！
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            {mistakes.map((m) => (
              <div key={m.eventId} className="py-3 flex flex-wrap items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => playPronunciation({ text: m.target })}
                      className="font-mono font-bold text-sm text-slate-900 dark:text-white hover:text-blue-600"
                    >
                      🔊 {m.target}
                    </button>
                    <span className="text-red-500 line-through font-mono">{m.userInput || '(未填)'}</span>
                  </div>
                  <div className="text-slate-400">{m.dayKey}</div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {m.itemId.startsWith('concept:') && m.errorTags.length === 0 && (
                    <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 font-semibold">
                      课程要点误选
                    </span>
                  )}
                  {m.errorTags.map((t) => (
                    <span
                      key={t}
                      className="px-2.5 py-0.5 rounded-full bg-red-500/10 text-red-600 dark:text-red-400 font-semibold"
                    >
                      {t === 'plural_omission'
                        ? '漏复数词尾'
                        : t === 'double_consonant'
                          ? '双写字母失误'
                          : t === 'tfng_overinference'
                            ? '阅读过度脑补'
                            : t === 'slow_reflex'
                              ? '听写反应偏慢'
                              : '拼写/定位偏差'}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fade-up">
      {/* Top Overview + Always-Visible [复习 / 全部词] Segmented Switcher (fixes P2 embedded dead-end!) */}
      <div className="p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
        <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 gap-1 text-xs sm:text-sm">
          <button
            type="button"
            onClick={() => switchSegment('review')}
            className={`px-4 py-2 rounded-lg font-bold transition inline-flex items-center gap-1.5 ${
              subTab === 'review'
                ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-2xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span>复习</span>
            <span className="px-1.5 py-0.5 rounded-full bg-blue-600/10 text-blue-600 dark:text-blue-400 font-mono text-xs">
              {activeLessonId ? activeQueue.length : deckOverview.dueToday}
            </span>
          </button>

          <button
            type="button"
            onClick={() => switchSegment('catalog')}
            className={`px-4 py-2 rounded-lg font-bold transition inline-flex items-center gap-1.5 ${
              subTab === 'catalog'
                ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-2xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <span>全部词</span>
            <span className="px-1.5 py-0.5 rounded-full bg-slate-200/80 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-mono text-xs">
              {lexData?.total ?? '…'}
            </span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs text-slate-600 dark:text-slate-300">
          <span>
            卡组 <strong className="font-mono text-slate-900 dark:text-white">{deckOverview.total}</strong> 张
          </span>
          <span className="text-slate-300 dark:text-slate-700">·</span>
          <span>
            今日到期{' '}
            <strong className="font-mono text-blue-600 dark:text-blue-400">{deckOverview.dueToday}</strong> 张
          </span>
          <span className="text-slate-300 dark:text-slate-700">·</span>
          <Tooltip side="bottom" content={`复习稳定间隔 ≥ ${FSRS_MASTERED_STABILITY_DAYS} 天的卡片计为已掌握`}>
            <span className="cursor-default">
              已掌握{' '}
              <strong className="font-mono text-emerald-600 dark:text-emerald-400">
                {deckOverview.mastered}
              </strong>{' '}
              张
            </span>
          </Tooltip>
          <span className="text-slate-300 dark:text-slate-700">·</span>
          <span>
            新词 <strong className="font-mono text-amber-600 dark:text-amber-400">{deckOverview.newCount}</strong> 张
          </span>
          <span className="text-slate-300 dark:text-slate-700">·</span>
          <span>
            概念卡{' '}
            <strong className="font-mono text-indigo-600 dark:text-indigo-400">
              {deckOverview.conceptCount}
            </strong>{' '}
            张
          </span>
        </div>
      </div>

      {/* Lesson-Filtered Homework Banner (when reviewing a specific fsrs_review lesson like L1.2 / L1.6) */}
      {subTab === 'review' && activeLessonId && (
        <div className="p-3.5 rounded-2xl border border-amber-500/35 bg-amber-500/10 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="font-bold text-amber-900 dark:text-amber-200 inline-flex items-center gap-1.5">
            <Star className="w-4 h-4 fill-amber-500 text-amber-500 shrink-0" />
            <span>
              本课作业模式：仅复习 {activeLessonId} 的词汇（共 {lessonCards.length} 张 · 剩余{' '}
              {activeQueue.length} 张待评良好及以上）
            </span>
          </div>
          <div className="flex items-center gap-2">
            {onBackToCourse && (
              <button
                type="button"
                onClick={onBackToCourse}
                className="px-3 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold inline-flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>返回课程地图</span>
              </button>
            )}
            {onClearLessonFilter && (
              <button
                type="button"
                onClick={onClearLessonFilter}
                className="px-3 py-1 rounded-lg text-slate-600 dark:text-slate-300 hover:underline font-semibold"
              >
                查看全部复习
              </button>
            )}
          </div>
        </div>
      )}

      {/* ==================== SEGMENT 1: REVIEW ==================== */}
      {subTab === 'review' && (
        <>
          {showBatchSummary ? (
            <div className="rounded-3xl border border-emerald-500/40 bg-white dark:bg-slate-900 p-8 text-center space-y-4 shadow-2xs animate-fade-up">
              <div className="text-4xl">🏆</div>
              <div className="text-xl font-extrabold">已完成本批 {batchDone || 15} 张复习卡片！</div>
              <div className="flex justify-center gap-6 text-xs">
                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 min-w-[110px]">
                  <div className="text-slate-500">一次顺利提取</div>
                  <div className="text-xl font-extrabold text-emerald-600 mt-0.5">
                    {batchCorrect} / {batchDone || 15}
                  </div>
                </div>
                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 min-w-[110px]">
                  <div className="text-slate-500">剩余到期卡片</div>
                  <div className="text-xl font-extrabold text-blue-600 mt-0.5">{dueCards.length} 张</div>
                </div>
              </div>
              <div className="flex flex-wrap justify-center gap-3 pt-2 text-xs">
                {(dueCards.length > 0 || activeQueue.length > 0) && (
                  <button
                    type="button"
                    onClick={() => {
                      setBatchDone(0);
                      setBatchCorrect(0);
                      setBatchQueueIds(null);
                      setShowBatchSummary(false);
                    }}
                    className="px-5 py-2.5 rounded-2xl bg-blue-600 text-white font-bold"
                  >
                    继续
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => switchSegment('catalog')}
                  className="px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 font-semibold"
                >
                  去「全部词」挑新词
                </button>
                {onAdvanceFlow && (
                  <button
                    type="button"
                    onClick={onAdvanceFlow}
                    className="px-5 py-2.5 rounded-2xl bg-emerald-600 text-white font-bold"
                  >
                    进入下一项今日任务 →
                  </button>
                )}
              </div>
            </div>
          ) : !currentCard ? (
            activeLessonId ? (
              <div className="rounded-3xl border border-emerald-500/35 bg-white dark:bg-slate-900 p-8 text-center space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                  <Check className="w-6 h-6" />
                </div>
                <div className="text-lg font-extrabold">
                  {activeLessonId} 本课词汇作业已全部完成！
                </div>
                <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
                  本课 {lessonCards.length} 张卡片均已达标（若该课已获 2★，第 3★ 已自动点亮）。
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-1 text-xs">
                  {onBackToCourse && (
                    <button
                      type="button"
                      onClick={onBackToCourse}
                      className="px-5 py-2.5 rounded-2xl bg-blue-600 text-white font-bold"
                    >
                      返回课程地图
                    </button>
                  )}
                  {onClearLessonFilter && (
                    <button
                      type="button"
                      onClick={onClearLessonFilter}
                      className="px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 font-semibold"
                    >
                      查看全部待复习卡片
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center space-y-4">
                <div className="text-4xl">✨</div>
                <div className="text-lg font-extrabold">今日到期卡片已全部清空</div>
                <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
                  下次到期时间：
                  <strong className="text-slate-800 dark:text-slate-200 ml-1">
                    {formatNextDueLabel(deckOverview.nextDueMs)}
                  </strong>
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-1 text-xs">
                  {deckOverview.total > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setAheadDoneIds([]);
                        setBatchDone(0);
                        setBatchQueueIds(null);
                        setBatchCorrect(0);
                        setPracticeAhead(true);
                        setNowCutoff(Date.now());
                      }}
                      className="px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 font-semibold hover:border-blue-500 transition"
                    >
                      提前练习 10 张
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => switchSegment('catalog')}
                    className="px-5 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition"
                  >
                    去「全部词」挑新词
                  </button>
                  {onAdvanceFlow && (
                    <button
                      type="button"
                      onClick={onAdvanceFlow}
                      className="px-5 py-2.5 rounded-2xl bg-emerald-600 text-white font-bold"
                    >
                      进入下一项今日任务 →
                    </button>
                  )}
                </div>
              </div>
            )
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  disabled={undoStack.length === 0}
                  onClick={() => void handleUndo()}
                  className={`px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-medium ${
                    undoStack.length === 0
                      ? 'opacity-40 cursor-not-allowed'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  ↩️ 撤销上一张 (⌘Z)
                </button>

                <div className="flex items-center gap-2">
                  <div className="flex gap-1">
                    {Array.from({ length: 15 }).map((_, i) => (
                      <span
                        key={i}
                        className={`w-2 h-2 rounded-full transition ${
                          i < batchDone ? 'bg-blue-600' : 'bg-slate-200 dark:bg-slate-800'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="font-mono font-bold">{batchDone}/15</span>
                </div>
              </div>

              {isConceptCard ? (
                <ConceptCardReviewStage
                  card={currentCard}
                  accent={profile?.accent || 'en-GB'}
                  isPracticeAhead={isUnexpiredAheadCard}
                  onCommitGrade={handleCommitConceptGrade}
                />
              ) : (
                <>
                  <div
                    className={`rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-5 shadow-xs ${
                      shakeError ? 'animate-shake border-red-400' : ''
                    }`}
                  >
                <div className="flex items-center justify-between text-xs gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 font-semibold text-slate-600 dark:text-slate-300">
                      {currentCard.source}
                    </span>
                    {currentCard.snapshot.cardKind === 'listening_spell' &&
                      (() => {
                        const ramp = normalizeSpellingRamp({
                          tier: currentCard.spellingTier,
                          consecutiveCorrect: currentCard.spellingStreak,
                        });
                        const meta = spellingTierLabel(ramp.tier);
                        return (
                          <span
                            className="px-2.5 py-1 rounded-full bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 font-bold"
                            title={meta.desc}
                          >
                            {meta.badge}
                            {ramp.tier < 3 ? ` (${ramp.consecutiveCorrect}/2)` : ''}
                          </span>
                        );
                      })()}
                  </div>
                  <button
                    type="button"
                    onClick={speakCurrent}
                    className="px-3.5 py-1 rounded-full border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold"
                  >
                    🔊 朗读发音
                  </button>
                </div>

                <div className="py-4 text-center space-y-3">
                  <div className="text-xl sm:text-3xl font-extrabold tracking-tight">
                    {currentCard.snapshot.prompt}
                  </div>

                  {currentCard.snapshot.phonetic && !isSpellCard && (
                    <div className="text-sm font-mono text-slate-400">{currentCard.snapshot.phonetic}</div>
                  )}

                  {currentCard.snapshot.contextSentence && (
                    <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-mono bg-slate-50 dark:bg-slate-950 rounded-2xl p-3.5 max-w-xl mx-auto border border-slate-200/80 dark:border-slate-800">
                      {!flipped &&
                      (isSpellCard || currentCard.snapshot.cardKind === 'writing_collocation')
                        ? maskAnswerInContextSentence(
                            currentCard.snapshot.contextSentence,
                            currentCard.snapshot.answers,
                            currentCard.snapshot.word
                          )
                        : currentCard.snapshot.contextSentence}
                    </div>
                  )}

                  {!isSpellCard && currentCard.snapshot.clozePattern && !flipped && (
                    <div className="pt-1 space-y-1.5">
                      <button
                        type="button"
                        onClick={() => setShowClozeHint((v) => !v)}
                        className="px-3 py-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-blue-400 transition"
                      >
                        {showClozeHint ? '🙈 隐藏填空提示' : '💡 查看填空提示'}
                      </button>
                      {showClozeHint && (
                        <div className="text-sm sm:text-base font-mono text-blue-600 dark:text-blue-400">
                          提示：{currentCard.snapshot.clozePattern}
                        </div>
                      )}
                    </div>
                  )}

                  {isSpellCard && !flipped && (
                    <div className="pt-2 space-y-2.5">
                      {currentCard.snapshot.cardKind === 'listening_spell' &&
                        (() => {
                          const ramp = normalizeSpellingRamp({
                            tier: currentCard.spellingTier,
                            consecutiveCorrect: currentCard.spellingStreak,
                          });
                          if (ramp.tier === 1) {
                            return (
                              <div className="space-y-2">
                                <div className="flex flex-wrap items-center justify-center gap-2">
                                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                                    1档建形 · 默认隐藏拼写，先听音尝试（连续 2 次全对升至 2 档）
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => setShowSpellHint((v) => !v)}
                                    className="px-2.5 py-1 rounded-lg border border-indigo-500/35 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 text-[11px] font-bold hover:bg-indigo-500/15 transition"
                                  >
                                    {showSpellHint ? '🙈 隐藏拼写' : '👁️ 显示拼写（跟打辅助）'}
                                  </button>
                                </div>
                                {showSpellHint && (
                                  <div className="inline-block px-4 py-2 rounded-xl bg-indigo-500/10 border border-indigo-500/25">
                                    <div className="font-mono text-xl font-extrabold tracking-widest text-indigo-900 dark:text-indigo-200">
                                      {currentCard.snapshot.word}
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          }
                          if (ramp.tier === 2) {
                            return (
                              <div className="space-y-1.5">
                                <button
                                  type="button"
                                  onClick={() => setShowSpellHint((v) => !v)}
                                  className="px-2.5 py-1 rounded-lg border border-blue-500/35 bg-blue-500/10 text-blue-700 dark:text-blue-300 text-[11px] font-bold hover:bg-blue-500/15 transition"
                                >
                                  {showSpellHint
                                    ? '🙈 隐藏首字母提示'
                                    : `💡 显示首字母与词长提示（${currentCard.snapshot.word.length} 字母）`}
                                </button>
                                {showSpellHint && (
                                  <div>
                                    <div className="inline-block px-4 py-1.5 rounded-xl bg-blue-500/10 border border-blue-500/25 text-xs">
                                      <span className="text-blue-700 dark:text-blue-300 font-bold mr-2">
                                        2档遮盖提示（{currentCard.snapshot.word.length} 字母）：
                                      </span>
                                      <span className="font-mono text-base font-extrabold tracking-widest">
                                        {formatMaskedWordHint(currentCard.snapshot.word)}
                                      </span>
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          }
                          return null;
                        })()}
                      {!useSoftKeyboard ? (
                        <div className="max-w-md mx-auto">
                          <input
                            ref={inputRef}
                            type="text"
                            value={typed}
                            spellCheck={false}
                            autoComplete="off"
                            autoCorrect="off"
                            autoCapitalize="off"
                            placeholder="听音敲出英文拼写，按 Enter 核对..."
                            onChange={(e) => {
                              playKeyClick();
                              if (firstKeyAtRef.current === null && e.target.value.trim()) {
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
                            className="w-full text-center text-xl font-mono py-3 px-4 rounded-2xl border-2 border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:border-blue-600"
                          />
                        </div>
                      ) : (
                        <div className="space-y-3 text-left">
                          <div className="max-w-md mx-auto min-h-[48px] px-4 py-2.5 rounded-2xl border-2 border-blue-600 bg-slate-50 dark:bg-slate-950 flex items-center justify-center text-xl font-mono font-bold tracking-wider">
                            {typed || (
                              <span className="text-xs font-normal tracking-normal text-slate-400">
                                使用下方键盘拼写单词...
                              </span>
                            )}
                          </div>
                          <AntiCheatKeyboard
                            onChar={(ch) => {
                              if (firstKeyAtRef.current === null) {
                                firstKeyAtRef.current = Date.now();
                              }
                              setTyped((prev) => prev + ch);
                            }}
                            onBackspace={() => setTyped((prev) => prev.slice(0, -1))}
                            onReplayAudio={speakCurrent}
                            onSubmit={() => void handleCheckSpelling()}
                            submitLabel="⏎ 核对"
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {flipped && (
                    <div className="mt-5 pt-5 border-t border-slate-200 dark:border-slate-800 text-left max-w-xl mx-auto space-y-2.5 animate-fade-up">
                      {isSpellCard && (
                        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-mono leading-relaxed">
                          {spellOk ? (
                            <span className="text-emerald-600 dark:text-emerald-400 font-bold text-sm">
                              ✅ &quot;{typed.trim()}&quot; 拼写完全正确！
                            </span>
                          ) : (
                            <div className="space-y-1">
                              <div className="text-sm">
                                拼写核对：
                                {diffResult?.segments.map((seg, idx) => {
                                  if (seg.type === 'eq') {
                                    return (
                                      <span key={idx} className="text-emerald-600 dark:text-emerald-400">
                                        {seg.ch}
                                      </span>
                                    );
                                  }
                                  if (seg.type === 'missing') {
                                    return (
                                      <span
                                        key={idx}
                                        className="px-1 mx-0.5 rounded bg-red-500/15 text-red-600 dark:text-red-400 underline font-extrabold"
                                      >
                                        [漏:{seg.ch}]
                                      </span>
                                    );
                                  }
                                  return (
                                    <span
                                      key={idx}
                                      className="px-0.5 mx-0.5 rounded bg-amber-500/20 text-amber-700 dark:text-amber-400 line-through"
                                    >
                                      {seg.ch}
                                    </span>
                                  );
                                })}
                              </div>
                              <div className="text-red-600 dark:text-red-400">
                                易错点：{diffResult?.reasons.join(' · ')}
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      <div className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400">
                        {currentCard.snapshot.answers.join(' / ')}{' '}
                        {currentCard.snapshot.phonetic && (
                          <span className="text-xs font-mono text-slate-500 ml-1">
                            {currentCard.snapshot.phonetic}
                          </span>
                        )}
                      </div>

                      {currentCard.snapshot.syllables && currentCard.snapshot.syllables.length > 1 && (
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-blue-600/8 border border-blue-500/20 font-mono text-xs font-bold text-blue-700 dark:text-blue-300">
                          🧩 音节拆解：{currentCard.snapshot.syllables.join(' · ')}
                        </div>
                      )}

                      {currentCard.snapshot.detail && (
                        <div className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                          {currentCard.snapshot.detail}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {!flipped ? (
                !(isSpellCard && useSoftKeyboard) && (
                  <button
                    type="button"
                    onClick={() => (isSpellCard ? void handleCheckSpelling() : handleFlipRecall())}
                    className="w-full py-4 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-xs transition"
                  >
                    {isSpellCard ? '核对拼写 (Enter)' : '显示答案 (Space)'}
                  </button>
                )
              ) : (
                <div className="space-y-2">
                  {(!spellOk ||
                    (firstKeyLatencyMs !== null && firstKeyLatencyMs > 8000) ||
                    isUnexpiredAheadCard) && (
                    <div className="text-[11px] text-center text-slate-500">
                      {!spellOk
                        ? '⚠️ 本题拼写有误，仅开放「忘了重来」或「有点吃力」'
                        : firstKeyLatencyMs !== null && firstKeyLatencyMs > 8000
                          ? '⏱️ 首键反应超过 8 秒，最高可评为「记得良好」'
                          : ''}
                      {isUnexpiredAheadCard ? ' · 当前为提前练习（不改动正式到期排期）' : ''}
                    </div>
                  )}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {previewCardGrades(currentCard).map((opt) => {
                      const isAllowed = allowedRatings.includes(opt.ratingNum);
                      const isRec = opt.ratingNum === (spellOk ? 3 : 1);
                      const colorCls =
                        opt.ratingNum === 1
                          ? 'text-red-600 dark:text-red-400'
                          : opt.ratingNum === 2
                            ? 'text-amber-600 dark:text-amber-400'
                            : opt.ratingNum === 3
                              ? 'text-blue-600 dark:text-blue-400'
                              : 'text-emerald-600 dark:text-emerald-400';
                      return (
                        <button
                          key={opt.ratingNum}
                          type="button"
                          disabled={!isAllowed}
                          onClick={() => void handleGrade(opt.ratingNum)}
                          className={`p-3.5 rounded-2xl bg-white dark:bg-slate-900 flex flex-col items-center gap-1 text-xs transition ${
                            !isAllowed
                              ? 'border border-slate-200 dark:border-slate-800 opacity-35 cursor-not-allowed'
                              : isRec
                                ? 'border-2 border-blue-600 bg-blue-50/50 dark:bg-blue-950/30'
                                : 'border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          <span className="font-mono text-slate-500">
                            {isUnexpiredAheadCard ? '练习不改期' : opt.intervalText}{' '}
                            {isRec && isAllowed ? '· 推荐' : ''}
                          </span>
                          <span className={`font-bold text-sm ${colorCls}`}>
                            [{opt.keyHint}] {opt.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
                </>
              )}
            </div>
          )}
        </>
      )}

      {/* ==================== SEGMENT 2: ALL WORDS (全部词) ==================== */}
      {subTab === 'catalog' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setCatalogTier('reading_vocab');
                    setSelectedUnitId('');
                  }}
                  className={`px-3.5 py-2 rounded-xl font-bold transition ${
                    catalogTier === 'reading_vocab'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  阅读学术词 ({lexData?.reading ?? '…'})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCatalogTier('listening_spell');
                    setSelectedUnitId('');
                  }}
                  className={`px-3.5 py-2 rounded-xl font-bold transition ${
                    catalogTier === 'listening_spell'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  听力拼写词 ({lexData?.listening ?? '…'})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCatalogTier('collocation');
                    setSelectedUnitId('');
                  }}
                  className={`px-3.5 py-2 rounded-xl font-bold transition ${
                    catalogTier === 'collocation'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  写作口语词伙 ({lexData?.collocation ?? '…'})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCatalogTier('concept');
                    setSelectedUnitId('');
                  }}
                  className={`px-3.5 py-2 rounded-xl font-bold transition ${
                    catalogTier === 'concept'
                      ? 'bg-violet-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  课程要点 ({conceptTotalCount})
                </button>
              </div>

              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="🔍 搜索英文单词、词伙或中文释义..."
                className="w-full sm:w-64 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
              />
            </div>

            {/* Filters: By Stage (Course) & By Status */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2.5 text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-slate-500 font-semibold mr-1">阶段：</span>
                {STAGE_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setStageFilter(opt.value)}
                    className={`px-2.5 py-1 rounded-lg font-bold transition ${
                      stageFilter === opt.value
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-slate-500 font-semibold mr-1">状态：</span>
                {STATUS_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setStatusFilter(opt.value)}
                    className={`px-2.5 py-1 rounded-lg font-bold transition ${
                      statusFilter === opt.value
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {catalogTier === 'concept' ? (
            <Suspense
              fallback={
                <div className="p-10 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center text-xs text-slate-400">
                  正在加载课程要点目录...
                </div>
              }
            >
              <ConceptCatalogPanel
                allCards={allCards || []}
                stageFilter={stageFilter}
                statusFilter={statusFilter}
                searchQuery={searchQuery}
                accent={profile?.accent || 'en-GB'}
                onEnrolledChange={() => setNowCutoff(Date.now())}
                onNotify={onNotify}
              />
            </Suspense>
          ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left Unit Directory */}
            <div className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-1.5 max-h-[560px] overflow-y-auto">
              <div className="px-2 py-1 text-xs font-bold text-slate-500 flex items-center justify-between">
                <span>按单元筛选（共 {tierChapters.length} 个单元）</span>
                {selectedUnitId === '__ALL__' ? (
                  <span className="text-blue-600 dark:text-blue-400">全部单元</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSelectedUnitId('__ALL__')}
                    className="text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    查看全部
                  </button>
                )}
              </div>

              {tierChapters.map((ch) => {
                const active =
                  ch.chapterId === activeUnitId &&
                  !searchQuery.trim() &&
                  stageFilter === 'all';
                return (
                  <div
                    key={ch.chapterId}
                    className={`p-3 rounded-xl border text-xs transition flex items-center justify-between gap-2 ${
                      active
                        ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40'
                        : 'border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <Tooltip side="right" content={`${ch.title}（共 ${ch.itemCount} 词）`}>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setStageFilter('all');
                          setSelectedUnitId(ch.chapterId);
                        }}
                        className="text-left flex-1 min-w-0"
                      >
                        <div className="font-bold line-clamp-2 leading-snug">{ch.title}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">{ch.itemCount} 词</div>
                      </button>
                    </Tooltip>
                    <Tooltip side="top" content="本单元前 20 个新词加入复习">
                      <button
                        type="button"
                        onClick={() => void handleEnrollUnit(ch.chapterId)}
                        className="px-2.5 py-1 rounded-lg bg-blue-600/10 hover:bg-blue-600 text-blue-600 hover:text-white font-bold shrink-0 transition"
                      >
                        +20 词
                      </button>
                    </Tooltip>
                  </div>
                );
              })}
            </div>

            {/* Right Word List */}
            <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 max-h-[560px] overflow-y-auto">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs pb-2 border-b border-slate-200 dark:border-slate-800">
                <span className="font-bold">
                  {searchQuery.trim()
                    ? `搜索「${searchQuery}」（${filteredCatalogRows.length} 条）`
                    : stageFilter !== 'all'
                      ? `${STAGE_OPTIONS.find((s) => s.value === stageFilter)?.label || ''}对应课程词汇（${filteredCatalogRows.length} 条）`
                      : activeUnitId === '__ALL__'
                        ? `全部单元（展示前 ${filteredCatalogRows.length} 条）`
                        : tierChapters.find((c) => c.chapterId === activeUnitId)?.title || '词表'}
                </span>
                {!searchQuery.trim() && stageFilter === 'all' && activeUnitId && activeUnitId !== '__ALL__' && (
                  <button
                    type="button"
                    onClick={() => void handleEnrollUnit(activeUnitId)}
                    className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition"
                  >
                    本单元前 20 个新词加入复习
                  </button>
                )}
              </div>

              {filteredCatalogRows.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-500">
                  {stageFilter !== 'all' &&
                  catalogTier === 'collocation' &&
                  stageFilter !== 'stage_5' &&
                  stageFilter !== 'stage_6'
                    ? '写作口语词伙对应第 5、6 阶输出课程，请切换至第 5 阶或第 6 阶，或选择阅读学术词 / 听力拼写词查看本阶词汇。'
                    : '当前筛选条件下暂无匹配词条'}
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {filteredCatalogRows.map((row) => {
                    const inDeck = row.status !== 'unenrolled';
                    const statusBadge = STATUS_BADGES[row.status];
                    return (
                      <div
                        key={row.itemId}
                        className="py-2.5 px-2.5 -mx-2.5 rounded-xl hover:bg-slate-50/90 dark:hover:bg-slate-800/40 flex items-center justify-between gap-3 text-xs sm:text-sm transition"
                      >
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <Tooltip side="top" content={`点击朗读「${row.head.split(' / ')[0]}」发音`}>
                              <button
                                type="button"
                                onClick={() =>
                                  playPronunciation({
                                    text: row.head.split(' / ')[0],
                                    accent: profile?.accent || 'en-GB',
                                  })
                                }
                                className="text-sm sm:text-base font-bold font-mono hover:text-blue-600 dark:hover:text-blue-400 text-left transition-colors"
                              >
                                🔊 {row.head}
                              </button>
                            </Tooltip>
                            {row.phonetic && (
                              <span className="text-slate-400 font-mono text-xs">{row.phonetic}</span>
                            )}
                            <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${statusBadge.cls}`}>
                              {statusBadge.label}
                            </span>
                            {row.lessonTag && (
                              <span className="px-2 py-0.5 rounded-full bg-blue-600/10 text-blue-700 dark:text-blue-300 font-mono text-[11px] font-bold">
                                {row.lessonTag}
                              </span>
                            )}
                            {row.badge && (
                              <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 text-[11px] font-semibold">
                                {row.badge}
                              </span>
                            )}
                          </div>
                          <div className="text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                            {row.pos && row.pos !== '词伙' ? `${row.pos} ` : ''}
                            {row.zh}
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={inDeck}
                          onClick={() => void handleEnrollSingleRow(row)}
                          className={`px-2.5 py-1 rounded-lg font-semibold shrink-0 text-xs ${
                            inDeck
                              ? 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                              : 'border border-blue-600/40 text-blue-600 dark:text-blue-400 hover:bg-blue-600 hover:text-white transition'
                          }`}
                        >
                          {inDeck ? '✓ 已在卡组' : '+ 加入复习'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
          )}
        </div>
      )}
    </div>
  );
};
