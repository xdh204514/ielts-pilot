import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  GitBranch,
  RotateCcw,
  Scissors,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { HydraulicCollapse, LiquidMorphBox } from '../../components/FluidMotion';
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
    <div className="max-w-3xl mx-auto space-y-4">
      {/* Header & Separate Progress Metrics (ADR-05: screened_known != FSRS mastered!) */}
      <div className="p-4 sm:p-5 rounded-2xl surface-card flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="font-semibold text-base text-[var(--ink-primary)] flex items-center gap-2">
            <Sparkles
              className="w-4 h-4 stroke-[1.75] text-[var(--ink-secondary)] shrink-0"
              aria-hidden="true"
            />
            <span>快速筛词</span>
          </div>
          <div className="text-xs text-[var(--ink-secondary)]">
            只看英文判断：认识直接跳过，不熟自动加入复习本
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span
            data-screener-known-stat="true"
            className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium font-mono tabular-nums"
          >
            已筛过熟词 {totalScreenedKnown}
          </span>
          <span
            data-screener-mastered-stat="true"
            className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium font-mono tabular-nums"
          >
            已牢记 {masteredFsrsCount}
          </span>
          {onExit && (
            <button
              type="button"
              onClick={onExit}
              className="min-h-[36px] px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] font-medium transition"
            >
              返回词表
            </button>
          )}
        </div>
      </div>

      {/* Chunk Selector (Strictly 30~50 word chunks; zero 2,953 denominator) */}
      {chapters.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-medium text-[var(--ink-secondary)]">当前筛选组：</span>
          <select
            aria-label="选择筛选词组"
            value={selectedChapterId}
            onChange={(e) => {
              lastLoadedChapterRef.current = '';
              setSelectedChapterId(e.target.value);
            }}
            className="min-h-[38px] px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] text-xs font-medium text-[var(--ink-primary)] focus:border-[var(--brand-text)] focus:outline-none"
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
          className="px-4 py-3 rounded-2xl surface-card border-l-2 border-l-[var(--status-warning)] flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm animate-fade-up"
        >
          <div className="text-[var(--ink-secondary)]">
            上词校验：
            <strong className="font-editorial-serif font-semibold text-base text-[var(--ink-primary)] mx-1">
              {flashPrev.item.word}
            </strong>
            — <span>{flashPrev.item.pos} {flashPrev.item.zh}</span>
          </div>
          {flashPrev.undone ? (
            <span className="inline-flex items-center gap-1 font-medium text-xs text-[var(--status-success)]">
              <Check className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>已撤回并加入复习库</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => void handleUndoPrevKnown()}
              className="min-h-[36px] px-3 py-1.5 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-inset)] hover:bg-[var(--surface-card)] text-[var(--ink-primary)] text-xs font-medium inline-flex items-center gap-1.5 transition"
            >
              <RotateCcw className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>记错了，撤回入库</span>
              <span className="px-1.5 py-0.5 rounded-md bg-[var(--surface-card)] font-mono text-xs text-[var(--ink-secondary)]">
                Z
              </span>
            </button>
          )}
        </div>
      )}

      {/* Active Screening Card */}
      {sessionQueue.length === 0 ? (
        <div className="p-8 rounded-2xl surface-card text-center text-sm text-[var(--ink-muted)]">
          正在加载当前层词组...
        </div>
      ) : isFinished ? (
        <div className="p-6 sm:p-8 rounded-2xl surface-card text-center space-y-5">
          <div className="space-y-2">
            <CheckCircle2
              className="w-7 h-7 stroke-[1.75] text-[var(--status-success)] mx-auto"
              aria-hidden="true"
            />
            <div className="text-lg font-semibold text-[var(--ink-primary)]">
              本组 {sessionQueue.length} 词筛选完成
            </div>
          </div>
          <div className="flex flex-wrap justify-center gap-2.5 text-xs">
            <span className="px-3 py-1.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium font-mono tabular-nums">
              认识跳过：{sessionKnown} 词
            </span>
            <span className="px-3 py-1.5 rounded-md bg-[var(--brand-subtle)] text-[var(--brand-text)] font-medium font-mono tabular-nums">
              加入复习本：{sessionForgot} 词
            </span>
          </div>
          <div className="flex flex-wrap justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => rebuildQueue(chapterItems, false)}
              className="min-h-[44px] px-4 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium active:scale-[0.99] transition"
            >
              继续筛下一批
            </button>
            <button
              type="button"
              onClick={() => rebuildQueue(chapterItems, true)}
              className="min-h-[44px] px-4 py-2 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] text-sm font-medium active:scale-[0.99] transition"
            >
              重新复筛本组
            </button>
          </div>
        </div>
      ) : (
        currentItem && (
          <div className="p-6 sm:p-8 rounded-2xl surface-card space-y-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
                <span className="font-mono tabular-nums font-medium text-[var(--ink-secondary)]">
                  本组进度 {idx + 1} / {sessionQueue.length}
                </span>
                <span className="font-mono tabular-nums">
                  认识 {sessionKnown} · 待复习 {sessionForgot}
                </span>
              </div>

              <div className="h-1.5 rounded-full bg-[var(--surface-inset)] overflow-hidden">
                <div
                  className="h-full bg-[var(--brand-primary)] transition-[width] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{ width: `${Math.round(((idx + 1) / sessionQueue.length) * 100)}%` }}
                />
              </div>
            </div>

            {/* Word Front (Chinese strictly hidden before action!) */}
            <LiquidMorphBox
              stageKey={`${selectedChapterId}:${currentItem.itemId}`}
              direction={1}
              clipExit
              innerClassName="space-y-6"
            >
            <div
              data-screener-card-front="true"
              data-no-lookup={!revealedForgot ? 'true' : undefined}
              className="text-center space-y-3 py-4"
            >
              <div className="text-[28px] sm:text-[34px] leading-[1.2] font-semibold font-editorial-serif tracking-tight text-[var(--ink-primary)]">
                {currentItem.word}
              </div>
              <div className="flex items-center justify-center gap-2.5 text-sm text-[var(--ink-muted)] font-mono">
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
                  className="min-h-[36px] px-3 py-1.5 rounded-[10px] bg-[var(--surface-inset)] hover:border-[var(--border-strong)] border border-transparent text-[var(--ink-primary)] font-sans text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                >
                  <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>听发音</span>
                </button>
              </div>
            </div>

            {!revealedForgot && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => void handleMarkForgot()}
                  className="min-h-[48px] px-4 py-3 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] font-medium text-[15px] inline-flex items-center justify-between gap-2 active:scale-[0.99] transition-colors"
                >
                  <span className="inline-flex items-center gap-2">
                    <X
                      className="w-4 h-4 stroke-[1.75] text-[var(--status-danger)]"
                      aria-hidden="true"
                    />
                    <span>不认识 / 模糊</span>
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] font-mono text-xs text-[var(--ink-secondary)]">
                    ←
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleMarkKnown()}
                  className="min-h-[48px] px-4 py-3 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium text-[15px] inline-flex items-center justify-between gap-2 active:scale-[0.99] transition-colors"
                >
                  <span className="inline-flex items-center gap-2">
                    <Check className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                    <span>认识，跳过</span>
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-white/15 font-mono text-xs text-white">
                    →
                  </span>
                </button>
              </div>
            )}

            <HydraulicCollapse
              open={revealedForgot}
              itemKey={`${currentItem.itemId}:forgot`}
            >
              <div
                data-screener-forgot-reveal="true"
                className="space-y-4 pt-5 border-t border-[var(--border-hairline)]"
              >
                <div className="flex flex-wrap items-center gap-2.5 text-base font-semibold text-[var(--ink-primary)]">
                  <span>
                    <span className="font-mono text-sm text-[var(--brand-text)] mr-2">
                      {currentItem.pos}
                    </span>
                    {currentItem.zh}
                  </span>
                  {revealedSyllables && (
                    <span
                      data-screener-syllables="true"
                      className="text-xs px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-mono font-medium inline-flex items-center gap-1"
                    >
                      <Scissors className="w-3 h-3 stroke-[1.75]" aria-hidden="true" />
                      <span>{revealedSyllables}</span>
                    </span>
                  )}
                </div>
                {currentItem.exampleEn && (
                  <div className="border-l-2 border-[var(--brand-primary)] pl-3.5 space-y-1">
                    <div className="font-editorial-serif italic text-[16px] leading-[1.65] text-[var(--ink-primary)]">
                      {currentItem.exampleEn}
                    </div>
                    {currentItem.exampleZh && (
                      <div className="text-sm text-[var(--ink-secondary)]">
                        {currentItem.exampleZh}
                      </div>
                    )}
                  </div>
                )}
                {revealedRoot && (
                  <div className="border-l-2 border-[var(--border-strong)] pl-3.5 py-0.5 flex items-start gap-2 text-sm text-[var(--ink-secondary)]">
                    <GitBranch
                      className="w-4 h-4 stroke-[1.75] text-[var(--ink-muted)] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <span>词根拆解：</span>
                      <strong className="font-editorial-serif font-semibold text-[var(--ink-primary)]">
                        {revealedRoot.root}
                      </strong>
                      <span>（{revealedRoot.meaningZh}）· </span>
                      <span className="font-mono text-xs text-[var(--ink-primary)]">
                        {revealedRoot.formula}
                      </span>
                    </div>
                  </div>
                )}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--status-success)]">
                    <Check className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>已自动加入复习本</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleNextAfterForgot()}
                    className="min-h-[44px] px-5 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium inline-flex items-center gap-1.5 active:scale-[0.99] transition-colors"
                  >
                    <span>下一个 (Enter)</span>
                    <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </HydraulicCollapse>
            </LiquidMorphBox>
          </div>
        )
      )}
    </div>
  );
};
