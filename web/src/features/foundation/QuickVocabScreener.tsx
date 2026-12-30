import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Check, RotateCcw, Sparkles, Volume2, X } from 'lucide-react';
import {
  addOrGetFsrsCard,
  db,
  getStudyDayKey,
  markFlowStepDone,
  recordPracticeActivity,
  recordVocabScreening,
  undoVocabScreeningKnown,
} from '../../db/db';
import { playPronunciation } from '../../engine/audioEngine';
import { playKeyClick, playMilestoneChord, playSuccessDing } from '../../engine/soundEffects';
import { lookupRootInfo, lookupWordSyllables } from '../../engine/wordLookup';
import type { ReadingVocabItem } from '../../types/pack';
import type { RootLookupEntry } from '../../types/v8';

export interface QuickVocabScreenerProps {
  tier?: 'rehab' | 'core' | 'mastery';
  initialChapterId?: string;
  chunkSize?: number;
  accent?: 'en-GB' | 'en-US' | 'en-AU';
  onNotify: (msg: string) => void;
  onExit?: () => void;
}

/**
 * V8.0 30-Second Quick Vocab Screener (ADR-05 / §5.1):
 * - Scoped strictly to 30~50 word unit chunks (zero giant `0 / 2,953` denominator).
 * - Anti-spoiler: English word + IPA + play button ONLY before action; Chinese strictly hidden.
 * - Clicking "秒认跳过" (ArrowRight) marks `vocabScreening.decision = 'known'` (separate from FSRS mastered!),
 *   advances immediately, and flashes the PREVIOUS word's brief Chinese meaning for 1.5s with a 1-tap `Z` undo button
 *   that reverts it to `forgot` and enrolls it straight into FSRS (`vocab:<itemId>`).
 * - Clicking "不认识 / 模糊" (ArrowLeft) reveals Chinese + example + root breakdown and enrolls into FSRS.
 */
export const QuickVocabScreener: React.FC<QuickVocabScreenerProps> = ({
  tier = 'rehab',
  initialChapterId,
  chunkSize = 40,
  accent = 'en-GB',
  onNotify,
  onExit,
}) => {
  const chapters =
    useLiveQuery(
      () =>
        db.chapterMeta
          .where('tier')
          .equals('reading_vocab')
          .toArray()
          .then((rows) =>
            rows
              .filter((c) => (c.ladderTier || 'rehab') === tier)
              .sort((a, b) => a.title.localeCompare(b.title, 'en', { numeric: true }))
          ),
      [tier]
    ) ?? [];

  const [selectedChapterId, setSelectedChapterId] = useState<string>(initialChapterId || '');
  useEffect(() => {
    if (initialChapterId) {
      setSelectedChapterId(initialChapterId);
    } else if (chapters.length > 0 && !chapters.some((c) => c.chapterId === selectedChapterId)) {
      setSelectedChapterId(chapters[0].chapterId);
    }
  }, [chapters, initialChapterId, selectedChapterId]);

  const chapterItems =
    useLiveQuery(
      () =>
        selectedChapterId
          ? db.readingVocabItems.where('chapterId').equals(selectedChapterId).toArray()
          : Promise.resolve([] as ReadingVocabItem[]),
      [selectedChapterId]
    ) ?? [];

  const screeningRows = useLiveQuery(() => db.vocabScreening.toArray(), []) ?? [];
  const masteredFsrsCount =
    useLiveQuery(
      () =>
        db.fsrsCards
          .where('cardType')
          .equals('vocab')
          .filter((c) => c.stability >= 21)
          .count(),
      []
    ) ?? 0;

  const screenedMap = useMemo(
    () => new Map(screeningRows.map((r) => [r.itemId, r])),
    [screeningRows]
  );

  // Freeze chunk items for the active session so screening rows don't cause items to jump mid-batch
  const [sessionQueue, setSessionQueue] = useState<ReadingVocabItem[]>([]);
  const [idx, setIdx] = useState(0);
  const [revealedForgot, setRevealedForgot] = useState(false);
  const [revealedRoot, setRevealedRoot] = useState<RootLookupEntry | null>(null);
  const [revealedSyllables, setRevealedSyllables] = useState<string | null>(null);
  const [sessionKnown, setSessionKnown] = useState(0);
  const [sessionForgot, setSessionForgot] = useState(0);
  const [flashPrev, setFlashPrev] = useState<{ item: ReadingVocabItem; undone: boolean } | null>(null);
  const flashTimerRef = useRef<number | null>(null);

  const rebuildQueue = useCallback(
    (items: ReadingVocabItem[], forceResetAll = false) => {
      const unscreened = forceResetAll
        ? items
        : items.filter((it) => !screenedMap.has(it.itemId));
      const pool = unscreened.length > 0 ? unscreened : items;
      setSessionQueue(pool.slice(0, Math.min(chunkSize, pool.length)));
      setIdx(0);
      setRevealedForgot(false);
      setRevealedRoot(null);
      setRevealedSyllables(null);
      setSessionKnown(0);
      setSessionForgot(0);
      setFlashPrev(null);
    },
    [chunkSize, screenedMap]
  );

  const lastLoadedChapterRef = useRef<string>('');
  useEffect(() => {
    if (!selectedChapterId || chapterItems.length === 0) return;
    if (lastLoadedChapterRef.current !== selectedChapterId) {
      lastLoadedChapterRef.current = selectedChapterId;
      rebuildQueue(chapterItems, false);
    }
  }, [chapterItems, rebuildQueue, selectedChapterId]);

  useEffect(() => {
    return () => {
      if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
    };
  }, []);

  const currentItem = sessionQueue[idx] ?? null;
  const isFinished = sessionQueue.length > 0 && idx >= sessionQueue.length;
  const totalScreenedKnown = useMemo(
    () => screeningRows.filter((r) => r.decision === 'known').length,
    [screeningRows]
  );

  const enrollWordToFsrs = useCallback(async (item: ReadingVocabItem, reasonSource: string) => {
    const rootInfo = await lookupRootInfo(item.word);
    await addOrGetFsrsCard({
      itemId: item.itemId,
      source: reasonSource,
      cardType: 'vocab',
      snapshot: {
        word: item.word,
        cardKind: 'reading_synonym',
        prompt: item.word,
        answers: [item.zh],
        phonetic: item.phonetic,
        pos: item.pos,
        zhHint: item.zh,
        contextSentence: item.exampleEn || undefined,
        detail: item.exampleZh || `${item.pos} ${item.zh}`,
        rootFormula: rootInfo
          ? `${rootInfo.root}（${rootInfo.meaningZh}）· ${rootInfo.formula}`
          : undefined,
        rootSiblings: rootInfo?.siblings,
      },
      encounter: item.exampleEn
        ? { sourceLabel: '分级词库 · 快速筛词', sentence: item.exampleEn }
        : undefined,
    });
    return rootInfo ?? null;
  }, []);

  const handleMarkKnown = useCallback(async () => {
    if (!currentItem || revealedForgot) return;
    playKeyClick();
    await recordVocabScreening(currentItem.itemId, tier, 'known');
    setSessionKnown((v) => v + 1);

    // Flash previous word's brief Chinese meaning for 1.5s with instant Z undo!
    if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
    setFlashPrev({ item: currentItem, undone: false });
    flashTimerRef.current = window.setTimeout(() => {
      setFlashPrev((cur) => (cur && cur.item.itemId === currentItem.itemId ? null : cur));
    }, 1500);

    const nextIdx = idx + 1;
    setIdx(nextIdx);
    if (nextIdx >= sessionQueue.length) {
      playMilestoneChord();
      await recordPracticeActivity({ field: 'reviewsCount', delta: 1 });
      await markFlowStepDone(`step_vocab_screener_${getStudyDayKey()}`);
    }
  }, [currentItem, idx, revealedForgot, sessionQueue.length, tier]);

  const handleMarkForgot = useCallback(async () => {
    if (!currentItem || revealedForgot) return;
    playKeyClick();
    await recordVocabScreening(currentItem.itemId, tier, 'forgot');
    const [rootInfo, syl] = await Promise.all([
      enrollWordToFsrs(currentItem, `快速筛词 · ${currentItem.chapterTitle}`),
      lookupWordSyllables(currentItem.word),
    ]);
    setRevealedRoot(rootInfo);
    setRevealedSyllables(syl);
    setRevealedForgot(true);
    setSessionForgot((v) => v + 1);
  }, [currentItem, enrollWordToFsrs, revealedForgot, tier]);

  const handleNextAfterForgot = useCallback(async () => {
    setRevealedForgot(false);
    setRevealedRoot(null);
    setRevealedSyllables(null);
    const nextIdx = idx + 1;
    setIdx(nextIdx);
    if (nextIdx >= sessionQueue.length) {
      playMilestoneChord();
      await recordPracticeActivity({ field: 'reviewsCount', delta: 1 });
      await markFlowStepDone(`step_vocab_screener_${getStudyDayKey()}`);
    }
  }, [idx, sessionQueue.length]);

  const handleUndoPrevKnown = useCallback(async () => {
    if (!flashPrev || flashPrev.undone) return;
    const target = flashPrev.item;
    if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
    await undoVocabScreeningKnown(target.itemId, tier);
    await enrollWordToFsrs(target, `快速筛词撤回 · ${target.chapterTitle}`);
    setFlashPrev({ item: target, undone: true });
    setSessionKnown((v) => Math.max(0, v - 1));
    setSessionForgot((v) => v + 1);
    playSuccessDing();
    onNotify(`已撤回「${target.word}」（${target.zh}）并加入复习本！`);
    flashTimerRef.current = window.setTimeout(() => setFlashPrev(null), 1600);
  }, [enrollWordToFsrs, flashPrev, onNotify, tier]);

  // Keyboard shortcuts: ArrowLeft = Forgot, ArrowRight = Known, Z = Undo previous Known, Enter/Space = Next after reveal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName?.toUpperCase();
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'z' || e.key === 'Z') {
        if (flashPrev && !flashPrev.undone) {
          e.preventDefault();
          void handleUndoPrevKnown();
        }
        return;
      }
      if (isFinished || !currentItem) return;
      if (revealedForgot) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
          e.preventDefault();
          void handleNextAfterForgot();
        }
        return;
      }
      if (e.key === 'ArrowLeft' || e.key === '1') {
        e.preventDefault();
        void handleMarkForgot();
      } else if (e.key === 'ArrowRight' || e.key === '2') {
        e.preventDefault();
        void handleMarkKnown();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    currentItem,
    flashPrev,
    handleMarkForgot,
    handleMarkKnown,
    handleNextAfterForgot,
    handleUndoPrevKnown,
    isFinished,
    revealedForgot,
  ]);

  return (
    <div className="space-y-4">
      {/* Header & Separate Progress Metrics (ADR-05: screened_known != FSRS mastered!) */}
      <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="space-y-1">
          <div className="font-extrabold text-sm flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-blue-600" />
            <span>快速筛词</span>
          </div>
          <div className="text-slate-500">
            只看英文判断：认识直接跳过，不熟的自动加入复习本（快捷键：← 不熟 · → 认识 · Z 撤回）
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span
            data-screener-known-stat="true"
            className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold"
          >
            已筛过熟词 {totalScreenedKnown}
          </span>
          <span
            data-screener-mastered-stat="true"
            className="px-2.5 py-1 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 font-bold"
          >
            已牢记 {masteredFsrsCount}
          </span>
          {onExit && (
            <button
              type="button"
              onClick={onExit}
              className="px-3 py-1 rounded-xl border border-slate-200 dark:border-slate-700 font-bold hover:border-blue-500"
            >
              返回词表
            </button>
          )}
        </div>
      </div>

      {/* Chunk Selector (Strictly 30~50 word chunks; zero 2,953 denominator) */}
      {chapters.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-bold text-slate-500">当前筛选组：</span>
          <select
            aria-label="选择筛选词组"
            value={selectedChapterId}
            onChange={(e) => {
              lastLoadedChapterRef.current = '';
              setSelectedChapterId(e.target.value);
            }}
            className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-semibold"
          >
            {chapters.map((c) => (
              <option key={c.chapterId} value={c.chapterId}>
                {c.title}（{c.itemCount} 词）
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Non-blocking 1.5s previous-word Chinese flash + instant Z Undo bar */}
      {flashPrev && (
        <div
          data-screener-prev-flash="true"
          className="px-4 py-2.5 rounded-2xl border border-amber-500/35 bg-amber-50/90 dark:bg-amber-950/30 flex flex-wrap items-center justify-between gap-2 text-xs animate-fade-up"
        >
          <div className="text-amber-900 dark:text-amber-200">
            上词校验：<strong className="font-mono">{flashPrev.item.word}</strong> —{' '}
            <span>{flashPrev.item.pos} {flashPrev.item.zh}</span>
          </div>
          {flashPrev.undone ? (
            <span className="font-bold text-emerald-700 dark:text-emerald-300">✓ 已撤回并加入复习库</span>
          ) : (
            <button
              type="button"
              onClick={() => void handleUndoPrevKnown()}
              className="px-3 py-1 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-extrabold inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>记错了，撤回入库 (Z)</span>
            </button>
          )}
        </div>
      )}

      {/* Active Screening Card */}
      {sessionQueue.length === 0 ? (
        <div className="p-8 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-xs text-slate-500">
          正在加载当前层词组...
        </div>
      ) : isFinished ? (
        <div className="p-6 sm:p-8 rounded-3xl border border-emerald-500/30 bg-white dark:bg-slate-900 text-center space-y-4">
          <div className="text-lg font-extrabold text-emerald-700 dark:text-emerald-300">
            🎉 本组 {sessionQueue.length} 词筛选完成！
          </div>
          <div className="flex flex-wrap justify-center gap-3 text-xs">
            <span className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 font-bold">
              认识跳过：{sessionKnown} 词
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-blue-600/12 text-blue-700 dark:text-blue-300 font-bold">
              加入复习本：{sessionForgot} 词
            </span>
          </div>
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => rebuildQueue(chapterItems, false)}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-extrabold"
            >
              继续筛下一批
            </button>
            <button
              type="button"
              onClick={() => rebuildQueue(chapterItems, true)}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold"
            >
              重新复筛本组
            </button>
          </div>
        </div>
      ) : (
        currentItem && (
          <div className="p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs space-y-6">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="font-mono font-bold">
                本组进度 {idx + 1} / {sessionQueue.length}
              </span>
              <span className="font-mono">
                认识 {sessionKnown} · 待复习 {sessionForgot}
              </span>
            </div>

            <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-blue-600 transition-all"
                style={{ width: `${Math.round(((idx + 1) / sessionQueue.length) * 100)}%` }}
              />
            </div>

            {/* Word Front (Chinese strictly hidden before action!) */}
            <div
              data-screener-card-front="true"
              data-no-lookup={!revealedForgot ? 'true' : undefined}
              className="text-center space-y-2 py-3"
            >
              <div className="text-3xl sm:text-4xl font-extrabold font-serif tracking-tight text-slate-900 dark:text-white">
                {currentItem.word}
              </div>
              <div className="flex items-center justify-center gap-2.5 text-sm text-slate-500 font-mono">
                {currentItem.phonetic && <span>{currentItem.phonetic}</span>}
                <button
                  type="button"
                  onClick={() =>
                    playPronunciation({
                      text: currentItem.word,
                      wordOnly: currentItem.word,
                      rate: 1.0,
                      accent,
                    })
                  }
                  className="px-2.5 py-1 rounded-lg bg-blue-600/10 text-blue-700 dark:text-blue-300 text-xs font-bold inline-flex items-center gap-1"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>听发音</span>
                </button>
              </div>
            </div>

            {!revealedForgot ? (
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => void handleMarkForgot()}
                  className="py-3.5 px-4 rounded-2xl border-2 border-rose-500/40 bg-rose-500/8 hover:bg-rose-500/15 text-rose-700 dark:text-rose-300 font-extrabold text-sm inline-flex items-center justify-center gap-2 transition"
                >
                  <X className="w-4 h-4" />
                  <span>不认识 / 模糊 (←)</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleMarkKnown()}
                  className="py-3.5 px-4 rounded-2xl border-2 border-emerald-500/45 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm inline-flex items-center justify-center gap-2 transition"
                >
                  <Check className="w-4 h-4" />
                  <span>认识，跳过 (→)</span>
                </button>
              </div>
            ) : (
              <div
                data-screener-forgot-reveal="true"
                className="space-y-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 animate-fade-up"
              >
                <div className="flex flex-wrap items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
                  <span>
                    <span className="font-mono text-blue-600 dark:text-blue-400 mr-2">
                      {currentItem.pos}
                    </span>
                    {currentItem.zh}
                  </span>
                  {revealedSyllables && (
                    <span
                      data-screener-syllables="true"
                      className="text-xs px-2 py-0.5 rounded-md bg-violet-500/10 border border-violet-500/25 text-violet-700 dark:text-violet-300 font-mono font-bold"
                    >
                      ✂️ {revealedSyllables}
                    </span>
                  )}
                </div>
                {currentItem.exampleEn && (
                  <div className="text-xs text-slate-600 dark:text-slate-300 space-y-0.5">
                    <div className="font-serif italic">{currentItem.exampleEn}</div>
                    {currentItem.exampleZh && <div className="text-slate-500">{currentItem.exampleZh}</div>}
                  </div>
                )}
                {revealedRoot && (
                  <div className="px-3 py-2 rounded-xl bg-indigo-500/10 border border-indigo-500/25 text-xs text-indigo-800 dark:text-indigo-200">
                    🧬 词根拆解：<strong>{revealedRoot.root}</strong>（{revealedRoot.meaningZh}）·{' '}
                    <span className="font-mono">{revealedRoot.formula}</span>
                  </div>
                )}
                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs font-bold text-blue-600 dark:text-blue-400">
                    ✓ 已自动加入复习本
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleNextAfterForgot()}
                    className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold"
                  >
                    下一个 (Enter) →
                  </button>
                </div>
              </div>
            )}
          </div>
        )
      )}
    </div>
  );
};
