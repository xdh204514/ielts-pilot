import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { AntiCheatKeyboard } from '../components/AntiCheatKeyboard';
import { Tooltip } from '../components/Tooltip';
import {
  addOrGetFsrsCard,
  buildClozePattern,
  db,
  enrollUnitToFsrs,
  evaluateStar3,
  recordMistakeEvent,
  recordPracticeActivity,
} from '../db/db';
import { playPronunciation } from '../engine/audioEngine';
import {
  getAllowedFsrsRatings,
  gradeFsrsCard,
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
import type { UserProfileRecord } from '../types/pack';

interface FsrsViewProps {
  profile?: UserProfileRecord;
  initialSubView?: 'review' | 'catalog' | 'collocations' | 'mistakes';
  embeddedMode?: boolean;
  activeLessonId?: string;
  useSoftKeyboard: boolean;
  onNotify: (msg: string) => void;
  onAdvanceFlow?: () => void;
}

export const FsrsView: React.FC<FsrsViewProps> = ({
  profile,
  initialSubView = 'review',
  embeddedMode = false,
  activeLessonId,
  useSoftKeyboard,
  onNotify,
  onAdvanceFlow,
}) => {
  const [subTab, setSubTab] = useState<'review' | 'catalog' | 'mistakes'>(
    initialSubView === 'collocations' ? 'catalog' : initialSubView
  );
  const [catalogTier, setCatalogTier] = useState<'reading_vocab' | 'listening_spell' | 'collocation'>(
    initialSubView === 'collocations' ? 'collocation' : 'reading_vocab'
  );
  const [selectedUnitId, setSelectedUnitId] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (initialSubView === 'collocations') {
      setSubTab('catalog');
      setCatalogTier('collocation');
    } else if (initialSubView === 'catalog') {
      setSubTab('catalog');
      setCatalogTier('reading_vocab');
    } else if (initialSubView === 'mistakes') {
      setSubTab('mistakes');
    } else if (initialSubView === 'review') {
      setSubTab('review');
    }
  }, [initialSubView]);

  const allCards = useLiveQuery(() => db.fsrsCards.orderBy('due').toArray(), []);
  const chapters = useLiveQuery(() => db.chapterMeta.toArray(), []);
  const mistakes = useLiveQuery(() => db.mistakeLedger.orderBy('ts').reverse().limit(100).toArray(), []);
  const lexCounts = useLiveQuery(async () => {
    const [reading, listening, collocation] = await Promise.all([
      db.readingVocabItems.count(),
      db.listeningItems.count(),
      db.collocationItems.count(),
    ]);
    return { reading, listening, collocation, total: reading + listening + collocation };
  }, []);

  // Review state
  const [nowCutoff, setNowCutoff] = useState(() => Date.now());
  const [practiceAhead, setPracticeAhead] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [typed, setTyped] = useState('');
  const [spellOk, setSpellOk] = useState(true);
  const [shakeError, setShakeError] = useState(false);
  const [diffResult, setDiffResult] = useState<PureSpellDiffResult | null>(null);
  const [pendingMistakeId, setPendingMistakeId] = useState<string | undefined>(undefined);
  const [batchDone, setBatchDone] = useState(0);
  const [batchCorrect, setBatchCorrect] = useState(0);
  const [showBatchSummary, setShowBatchSummary] = useState(false);
  const [undoStack, setUndoStack] = useState<FsrsUndoToken[]>([]);
  const [aheadDoneIds, setAheadDoneIds] = useState<string[]>([]);
  const [firstKeyLatencyMs, setFirstKeyLatencyMs] = useState<number | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const cardShownAtRef = useRef<number>(Date.now());
  const firstKeyAtRef = useRef<number | null>(null);

  const enrolledItemIds = useMemo(() => new Set((allCards || []).map((c) => c.itemId)), [allCards]);

  const tierChapters = useMemo(
    () => (chapters || []).filter((c) => c.tier === catalogTier),
    [catalogTier, chapters]
  );

  const activeUnitId = selectedUnitId && tierChapters.some((c) => c.chapterId === selectedUnitId)
    ? selectedUnitId
    : tierChapters[0]?.chapterId || '';

  const catalogRows = useLiveQuery(async () => {
    const q = searchQuery.trim().toLowerCase();
    if (catalogTier === 'reading_vocab') {
      if (q) {
        const all = await db.readingVocabItems.toArray();
        return all
          .filter((x) => x.word.toLowerCase().includes(q) || x.zh.includes(q))
          .slice(0, 80)
          .map((x) => ({
            itemId: x.itemId,
            head: x.word,
            phonetic: x.phonetic,
            pos: x.pos,
            zh: x.zh,
            badge: x.ieltsFocus ? '学术聚焦词' : x.cefr || x.chapterTitle.split('·')[0],
          }));
      }
      if (!activeUnitId) return [];
      const unitItems = await db.readingVocabItems.where('chapterId').equals(activeUnitId).toArray();
      return unitItems.map((x) => ({
        itemId: x.itemId,
        head: x.word,
        phonetic: x.phonetic,
        pos: x.pos,
        zh: x.zh,
        badge: x.ieltsFocus ? '学术聚焦词' : x.cefr || '',
      }));
    }

    if (catalogTier === 'collocation') {
      const list = q
        ? (await db.collocationItems.toArray()).filter(
            (x) => x.phrase.toLowerCase().includes(q) || x.zh.includes(q)
          )
        : activeUnitId
          ? await db.collocationItems.where('chapterId').equals(activeUnitId).toArray()
          : [];
      return list.slice(0, 80).map((x) => ({
        itemId: x.itemId,
        head: x.phrase,
        phonetic: '',
        pos: '词伙',
        zh: x.zh,
        badge: x.chapterTitle,
      }));
    }

    // listening_spell
    const list = q
      ? (await db.listeningItems.toArray()).filter(
          (x) => x.word.toLowerCase().includes(q) || x.zh.includes(q)
        )
      : activeUnitId
        ? await db.listeningItems.where('chapterId').equals(activeUnitId).toArray()
        : [];
    return list.slice(0, 80).map((x) => ({
      itemId: x.itemId,
      head: x.word,
      phonetic: x.phonetic,
      pos: x.pos,
      zh: x.zh,
      badge: x.contextBefore ? '含语境填空' : '',
    }));
  }, [catalogTier, activeUnitId, searchQuery]);

  const activeQueue = useMemo(() => {
    if (!allCards) return [];
    const due = allCards.filter((c) => c.due <= nowCutoff);
    if (due.length > 0) return due;
    if (!practiceAhead) return [];
    const doneSet = new Set(aheadDoneIds);
    return allCards.filter((c) => !doneSet.has(c.cardId)).slice(0, 15);
  }, [aheadDoneIds, allCards, nowCutoff, practiceAhead]);

  const currentCard = activeQueue[0] ?? null;
  const isSpellCard = currentCard ? requiresMandatoryTyping(currentCard.snapshot.cardKind) : false;
  const isUnexpiredAheadCard = Boolean(currentCard && practiceAhead && currentCard.due > nowCutoff);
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
    if (subTab !== 'review' || !currentCard || flipped || showBatchSummary) return;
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
  }, [currentCard?.cardId, flipped, showBatchSummary, speakCurrent, subTab, useSoftKeyboard]);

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
    // B8: Mandatory-typing cards (listening_spell / sentence_build) cannot bypass typing via flip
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
        void evaluateStar3(activeLessonId);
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
      if (ratingNum >= 3 && spellOk) setBatchCorrect((c) => c + 1);
      setFlipped(false);
      setTyped('');
      setDiffResult(null);
      setPendingMistakeId(undefined);
      setNowCutoff(Date.now());

      if (nextBatchDone >= 15) {
        playMilestoneChord();
        setBatchDone(15);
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
      firstKeyLatencyMs,
      isUnexpiredAheadCard,
      pendingMistakeId,
      spellOk,
    ]
  );

  const handleUndo = useCallback(async () => {
    const last = undoStack[undoStack.length - 1];
    if (!last) return;
    await undoFsrsGrade(last);
    if (last.practiceOnly) {
      setAheadDoneIds((prev) => prev.filter((id) => id !== last.previousCard.cardId));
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
  }, [onNotify, undoStack]);

  useEffect(() => {
    if (subTab !== 'review' || showBatchSummary) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        if (undoStack.length > 0) {
          e.preventDefault();
          void handleUndo();
        }
        return;
      }
      if (!currentCard) return;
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
  }, [currentCard, flipped, handleFlipRecall, handleGrade, handleUndo, isSpellCard, showBatchSummary, spellOk, subTab, undoStack.length]);

  const handleEnrollUnit = async (chapterId: string) => {
    const added = await enrollUnitToFsrs(catalogTier, chapterId, 20);
    if (added > 0) {
      playSuccessDing();
      setNowCutoff(Date.now());
      onNotify(`已从该单元抽取 ${added} 个新词加入今日复习队列！`);
    } else {
      onNotify('该单元词汇已全部在你的复习库中');
    }
  };

  const handleEnrollSingleRow = async (row: {
    itemId: string;
    head: string;
    phonetic: string;
    pos: string;
    zh: string;
  }) => {
    const isSpell = catalogTier === 'listening_spell';
    const isColloc = catalogTier === 'collocation';
    await addOrGetFsrsCard({
      itemId: row.itemId,
      source: isSpell ? '听力必拼词库' : isColloc ? '高分母题词伙' : '阅读核心词库',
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
    onNotify(`已将「${row.head}」加入复习队列`);
  };

  return (
    <div className="space-y-4 animate-fade-up">
      {/* Sub-Navigation Segmented Bar (hidden when embedded directly in MeHubView tabs) */}
      {!embeddedMode && (
        <div className="flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-2">
          <div className="flex flex-wrap gap-1 text-xs sm:text-sm">
            <button
              type="button"
              onClick={() => setSubTab('review')}
              className={`px-3.5 py-2 rounded-xl font-bold transition ${
                subTab === 'review' ? 'bg-blue-600 text-white' : 'hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              今日待复习 ({activeQueue.length})
            </button>
            <button
              type="button"
              onClick={() => setSubTab('catalog')}
              className={`px-3.5 py-2 rounded-xl font-bold transition ${
                subTab === 'catalog' ? 'bg-blue-600 text-white' : 'hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              分仓词库 ({lexCounts?.total ?? '…'})
            </button>
            <button
              type="button"
              onClick={() => setSubTab('mistakes')}
              className={`px-3.5 py-2 rounded-xl font-bold transition ${
                subTab === 'mistakes' ? 'bg-blue-600 text-white' : 'hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              顽固错题本 ({mistakes?.length || 0})
            </button>
          </div>

          <div className="px-2 text-xs sm:text-sm text-slate-500">
            个人复习库总计：<strong className="text-slate-900 dark:text-white">{allCards?.length || 0}</strong> 张卡片
          </div>
        </div>
      )}

      {/* ==================== SUB-VIEW 1: FLASHCARD REVIEW ==================== */}
      {subTab === 'review' && (
        <>
          {showBatchSummary ? (
            <div className="rounded-3xl border border-emerald-500/40 bg-white dark:bg-slate-900 p-8 text-center space-y-4 shadow-sm animate-fade-up">
              <div className="text-4xl">🏆</div>
              <div className="text-xl font-extrabold">太棒了！已完成本组 15 张记忆微批次！</div>
              <div className="flex justify-center gap-6 text-xs">
                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 min-w-[110px]">
                  <div className="text-slate-500">一次顺利提取</div>
                  <div className="text-xl font-extrabold text-emerald-600 mt-0.5">{batchCorrect} / 15</div>
                </div>
                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 min-w-[110px]">
                  <div className="text-slate-500">剩余到期卡片</div>
                  <div className="text-xl font-extrabold text-blue-600 mt-0.5">{activeQueue.length} 张</div>
                </div>
              </div>
              <div className="flex flex-wrap justify-center gap-3 pt-2 text-xs">
                {activeQueue.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setBatchDone(0);
                      setBatchCorrect(0);
                      setShowBatchSummary(false);
                    }}
                    className="px-5 py-2.5 rounded-2xl bg-blue-600 text-white font-bold"
                  >
                    继续下一组 ({Math.min(15, activeQueue.length)} 张)
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSubTab('catalog')}
                  className="px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 font-semibold"
                >
                  去词库挑新单元加词
                </button>
                {onAdvanceFlow && (
                  <button
                    type="button"
                    onClick={onAdvanceFlow}
                    className="px-5 py-2.5 rounded-2xl bg-emerald-600 text-white font-bold"
                  >
                    进入第 2 节听力盲打 →
                  </button>
                )}
              </div>
            </div>
          ) : !currentCard ? (
            <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center space-y-4">
              <div className="text-4xl">✨</div>
              <div className="text-lg font-extrabold">今日待复习卡片已全部清空！</div>
              <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                记忆引擎已为你将 {allCards?.length || 0} 张卡片排入最佳复习时间点。你可以从「分仓词库」挑选一个新单元加入学习，或继续下一科训练。
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-1 text-xs">
                <button
                  type="button"
                  onClick={() => setSubTab('catalog')}
                  className="px-5 py-2.5 rounded-2xl bg-blue-600 text-white font-bold"
                >
                  📚 从分仓词库添加新单元
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPracticeAhead(true);
                    setNowCutoff(Date.now() + 365 * 24 * 3600 * 1000);
                  }}
                  className="px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 font-semibold"
                >
                  🔄 提前巩固 15 张
                </button>
                {onAdvanceFlow && (
                  <button
                    type="button"
                    onClick={onAdvanceFlow}
                    className="px-5 py-2.5 rounded-2xl bg-emerald-600 text-white font-bold"
                  >
                    进入下一节训练 →
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Micro-batch progress pill bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  disabled={undoStack.length === 0}
                  onClick={() => void handleUndo()}
                  className={`px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-medium ${
                    undoStack.length === 0 ? 'opacity-40 cursor-not-allowed' : 'hover:bg-slate-100 dark:hover:bg-slate-800'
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

              {/* Flashcard Stage */}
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
                    {currentCard.snapshot.cardKind === 'listening_spell' && (() => {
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
                      {currentCard.snapshot.contextSentence}
                    </div>
                  )}

                  {!isSpellCard && currentCard.snapshot.clozePattern && !flipped && (
                    <div className="text-sm sm:text-base font-mono text-blue-600 dark:text-blue-400 pt-1">
                      提示：{currentCard.snapshot.clozePattern}
                    </div>
                  )}

                  {isSpellCard && !flipped && (
                    <div className="pt-2 space-y-2.5">
                      {currentCard.snapshot.cardKind === 'listening_spell' && (() => {
                        const ramp = normalizeSpellingRamp({
                          tier: currentCard.spellingTier,
                          consecutiveCorrect: currentCard.spellingStreak,
                        });
                        if (ramp.tier === 1) {
                          return (
                            <div className="inline-block px-4 py-2 rounded-xl bg-indigo-500/10 border border-indigo-500/25">
                              <div className="text-[11px] font-bold text-indigo-700 dark:text-indigo-300">
                                1档跟打模式（对照字母敲写，连续 2 次全对升至 2 档遮盖默写）
                              </div>
                              <div className="font-mono text-xl font-extrabold tracking-widest text-indigo-900 dark:text-indigo-200 mt-0.5">
                                {currentCard.snapshot.word}
                              </div>
                            </div>
                          );
                        }
                        if (ramp.tier === 2) {
                          return (
                            <div className="inline-block px-4 py-1.5 rounded-xl bg-blue-500/10 border border-blue-500/25 text-xs">
                              <span className="text-blue-700 dark:text-blue-300 font-bold mr-2">
                                2档遮盖提示（{currentCard.snapshot.word.length} 字母）：
                              </span>
                              <span className="font-mono text-base font-extrabold tracking-widest">
                                {formatMaskedWordHint(currentCard.snapshot.word)}
                              </span>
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
                          <span className="text-xs font-mono text-slate-500 ml-1">{currentCard.snapshot.phonetic}</span>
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

              {/* Bottom 2-Stage Controls */}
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
                  {(!spellOk || (firstKeyLatencyMs !== null && firstKeyLatencyMs > 8000) || isUnexpiredAheadCard) && (
                    <div className="text-[11px] text-center text-slate-500">
                      {!spellOk
                        ? '⚠️ 本题拼写有误，为防止虚假熟练度，仅开放「忘了重来」或「有点吃力」'
                        : firstKeyLatencyMs !== null && firstKeyLatencyMs > 8000
                          ? '⏱️ 首键反应超过 8 秒，最高可评为「记得良好」'
                          : ''}
                      {isUnexpiredAheadCard ? ' · 当前为提前练习（不改动正式到期记忆曲线）' : ''}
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
                            {isUnexpiredAheadCard ? '练习不改期' : opt.intervalText} {isRec && isAllowed ? '· 推荐' : ''}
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
            </div>
          )}
        </>
      )}

      {/* ==================== SUB-VIEW 2: 3-TIER VOCABULARY EXPLORER ==================== */}
      {subTab === 'catalog' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-wrap items-center justify-between gap-3">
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
                📖 学术阅读词 ({lexCounts?.reading ?? '…'} · 免盲打速认)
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
                🎧 听力拼写核心词 ({lexCounts?.listening ?? '…'})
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
                ✍️ 说写话题词伙 ({lexCounts?.collocation ?? '…'})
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

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left Unit / Chapter Directory */}
            <div className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-1.5 max-h-[560px] overflow-y-auto">
              <div className="px-2 py-1 text-xs font-bold text-slate-500">
                单元目录（共 {tierChapters.length} 个单元）
              </div>
              {tierChapters.map((ch) => {
                const active = ch.chapterId === activeUnitId && !searchQuery.trim();
                return (
                  <div
                    key={ch.chapterId}
                    className={`p-3 rounded-xl border text-xs transition flex items-center justify-between gap-2 ${
                      active
                        ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40'
                        : 'border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <Tooltip side="right" content={`${ch.title}（共 ${ch.itemCount} 个词条）`}>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setSelectedUnitId(ch.chapterId);
                        }}
                        className="text-left flex-1 min-w-0"
                      >
                        <div className="font-bold line-clamp-2 leading-snug">{ch.title}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">{ch.itemCount} 词条</div>
                      </button>
                    </Tooltip>
                    <Tooltip side="top" content="从本单元抽取前 20 个未学新词加入今日复习卡片">
                      <button
                        type="button"
                        onClick={() => void handleEnrollUnit(ch.chapterId)}
                        className="px-2.5 py-1 rounded-lg bg-blue-600/10 hover:bg-blue-600 text-blue-600 hover:text-white font-bold shrink-0 transition"
                      >
                        + 加 20 词
                      </button>
                    </Tooltip>
                  </div>
                );
              })}
            </div>

            {/* Right Word List */}
            <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 max-h-[560px] overflow-y-auto">
              <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-200 dark:border-slate-800">
                <span className="font-bold">
                  {searchQuery.trim()
                    ? `搜索「${searchQuery}」匹配结果 (${catalogRows?.length || 0})`
                    : tierChapters.find((c) => c.chapterId === activeUnitId)?.title || '词汇列表'}
                </span>
                {!searchQuery.trim() && activeUnitId && (
                  <button
                    type="button"
                    onClick={() => void handleEnrollUnit(activeUnitId)}
                    className="px-3 py-1.5 rounded-xl bg-blue-600 text-white font-bold"
                  >
                    + 将本单元前 20 个未学词加入今日复习
                  </button>
                )}
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {(catalogRows || []).map((row) => {
                  const inDeck = enrolledItemIds.has(row.itemId);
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
                          {row.phonetic && <span className="text-slate-400 font-mono text-xs">{row.phonetic}</span>}
                          {row.badge && (
                            <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 text-[11px] font-semibold">
                              {row.badge}
                            </span>
                          )}
                        </div>
                        <Tooltip
                          side="top"
                          maxWidthClass="max-w-md"
                          content={`${row.head}${row.phonetic ? ` ${row.phonetic}` : ''} — ${row.zh}`}
                        >
                          <div className="text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed cursor-default">
                            {row.zh}
                          </div>
                        </Tooltip>
                      </div>

                      <button
                        type="button"
                        disabled={inDeck}
                        onClick={() => void handleEnrollSingleRow(row)}
                        className={`px-2.5 py-1 rounded-lg font-semibold shrink-0 ${
                          inDeck
                            ? 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                            : 'border border-blue-600/40 text-blue-600 dark:text-blue-400 hover:bg-blue-600 hover:text-white transition'
                        }`}
                      >
                        {inDeck ? '✓ 已在队列' : '+ 加入复习'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== SUB-VIEW 3: MISTAKE NOTEBOOK ==================== */}
      {subTab === 'mistakes' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
          <div className="text-sm font-bold">最近错题记录（自动纳入复习计划重点巩固）</div>
          {!mistakes || mistakes.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-500">
              目前还没有错题记录，去听力盲打或阅读双栏练几道题吧！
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
      )}
    </div>
  );
};
