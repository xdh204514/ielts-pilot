import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { AntiCheatKeyboard } from '../components/AntiCheatKeyboard';
import { db, recordMistakeEvent } from '../db/db';
import { playPronunciation } from '../engine/audioEngine';
import { gradeFsrsCard, previewCardGrades, undoFsrsGrade, type FsrsUndoToken } from '../engine/fsrsScheduler';
import { computePureCharDiff, isAnswerAccepted, type PureSpellDiffResult } from '../engine/spellDiff';
import type { UserProfileRecord } from '../types/pack';

interface FsrsViewProps {
  profile?: UserProfileRecord;
  useSoftKeyboard: boolean;
  onNotify: (msg: string) => void;
  onAdvanceFlow?: () => void;
}

export const FsrsView: React.FC<FsrsViewProps> = ({ profile, useSoftKeyboard, onNotify, onAdvanceFlow }) => {
  const allCards = useLiveQuery(() => db.fsrsCards.orderBy('due').toArray(), []);
  const [nowCutoff, setNowCutoff] = useState(() => Date.now());
  const [practiceAhead, setPracticeAhead] = useState(false);

  const [flipped, setFlipped] = useState(false);
  const [typed, setTyped] = useState('');
  const [spellOk, setSpellOk] = useState(true);
  const [diffResult, setDiffResult] = useState<PureSpellDiffResult | null>(null);
  const [pendingMistakeId, setPendingMistakeId] = useState<string | undefined>(undefined);
  const [batchDone, setBatchDone] = useState(0);
  const [undoStack, setUndoStack] = useState<FsrsUndoToken[]>([]);

  const inputRef = useRef<HTMLInputElement | null>(null);

  const activeQueue = useMemo(() => {
    if (!allCards) return [];
    const due = allCards.filter((c) => c.due <= nowCutoff);
    if (due.length > 0) return due;
    return practiceAhead ? allCards.slice(0, 15) : [];
  }, [allCards, nowCutoff, practiceAhead]);

  const currentCard = activeQueue[0] ?? null;
  const isSpellCard = currentCard?.snapshot.cardKind === 'listening_spell';

  const speakCurrent = useCallback(() => {
    if (!currentCard) return;
    playPronunciation({
      text: currentCard.snapshot.word,
      audioUrl: currentCard.snapshot.audioUrl,
      rate: 1.0,
      accent: profile?.accent || 'en-GB',
    });
  }, [currentCard, profile?.accent]);

  // Auto-play audio & auto-focus desktop input whenever a new listening spelling card enters stage
  useEffect(() => {
    if (!currentCard || flipped) return;
    if (currentCard.snapshot.cardKind === 'listening_spell') {
      speakCurrent();
      if (!useSoftKeyboard) {
        window.setTimeout(() => inputRef.current?.focus(), 30);
      }
    }
  }, [currentCard?.cardId, flipped, speakCurrent, useSoftKeyboard]);

  const handleCheckSpelling = useCallback(async () => {
    if (!currentCard || flipped) return;
    speakCurrent();
    const ok = isAnswerAccepted(currentCard.snapshot.answers, typed);
    if (ok) {
      setSpellOk(true);
      setDiffResult(null);
      setPendingMistakeId(undefined);
    } else {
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
    }
    setFlipped(true);
  }, [currentCard, flipped, speakCurrent, typed, useSoftKeyboard]);

  const handleFlipRecall = useCallback(() => {
    if (!currentCard || flipped) return;
    speakCurrent();
    setSpellOk(true);
    setDiffResult(null);
    setPendingMistakeId(undefined);
    setFlipped(true);
  }, [currentCard, flipped, speakCurrent]);

  const handleGrade = useCallback(
    async (ratingNum: 1 | 2 | 3 | 4) => {
      if (!currentCard) return;
      const token = await gradeFsrsCard(currentCard, ratingNum, pendingMistakeId);
      setUndoStack((prev) => [...prev, token]);
      setBatchDone((d) => (d >= 15 ? 1 : d + 1));
      setFlipped(false);
      setTyped('');
      setDiffResult(null);
      setPendingMistakeId(undefined);
      setNowCutoff(Date.now());
    },
    [currentCard, pendingMistakeId]
  );

  const handleUndo = useCallback(async () => {
    const last = undoStack[undoStack.length - 1];
    if (!last) return;
    await undoFsrsGrade(last);
    setUndoStack((prev) => prev.slice(0, -1));
    setBatchDone((d) => Math.max(0, d - 1));
    setFlipped(false);
    setTyped('');
    setDiffResult(null);
    setPendingMistakeId(undefined);
    setNowCutoff(Date.now());
    onNotify('↩️ 已撤销上一张卡片评分，并同步回滚错因统计！');
  }, [onNotify, undoStack]);

  // Global keyboard shortcuts: Cmd/Ctrl+Z undo, Space flip, 1-4 / Space grade
  useEffect(() => {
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
  }, [currentCard, flipped, handleFlipRecall, handleGrade, handleUndo, isSpellCard, spellOk, undoStack.length]);

  if (!allCards) {
    return <div className="p-8 text-center text-xs text-slate-500">正在加载 FSRS 记忆库...</div>;
  }

  if (!currentCard) {
    return (
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center space-y-4">
        <div className="text-3xl">🎉</div>
        <div className="text-base font-bold">当前到期记忆卡已全部清零！（共管理 {allCards.length} 张自包含卡片）</div>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
          FSRS 算法已将你的复习卡片排入未来最佳遗忘临界点。你可以直接进入下一节听力/阅读训练，或提前巩固一轮卡片。
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-1 text-xs">
          {undoStack.length > 0 && (
            <button
              type="button"
              onClick={() => void handleUndo()}
              className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 font-semibold"
            >
              ↩️ 撤销上一张 (⌘Z)
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setPracticeAhead(true);
              setNowCutoff(Date.now() + 365 * 24 * 3600 * 1000);
            }}
            className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold"
          >
            🔄 提前抽查 15 张记忆卡
          </button>
          {onAdvanceFlow && (
            <button
              type="button"
              onClick={onAdvanceFlow}
              className="px-5 py-2.5 rounded-xl bg-blue-600 text-white font-bold"
            >
              进入心流下一节 →
            </button>
          )}
        </div>
      </div>
    );
  }

  const gradeOptions = previewCardGrades(currentCard);
  const recommendedRating = spellOk ? 3 : 1;

  return (
    <div className="space-y-4">
      {/* Top micro-batch bar & Cmd+Z Undo */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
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
          <span className="text-slate-500 dark:text-slate-400">待复习队列: {activeQueue.length} 张</span>
        </div>
        <div className="text-slate-500 dark:text-slate-400">
          微批次闯关进度：<strong className="text-slate-900 dark:text-slate-100">{batchDone} / 15</strong>
        </div>
      </div>

      {currentCard.errataUpdated && (
        <div className="rounded-xl border border-amber-500/50 bg-amber-500/10 px-4 py-2 text-xs text-amber-800 dark:text-amber-300">
          ⚠️ <strong>题包勘误提醒</strong>：新版题包已修正本题标准答案，你的历史记忆熟练度已无损保留。
        </div>
      )}

      {/* Main Flashcard */}
      <div className="rounded-2xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4 shadow-xs">
        <div className="flex items-center justify-between text-xs">
          <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 font-semibold">
            {currentCard.source}
          </span>
          <button
            type="button"
            onClick={speakCurrent}
            className="px-3 py-1 rounded-full border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium"
          >
            🔊 播放发音
          </button>
        </div>

        <div className="py-3 text-center space-y-2.5">
          <div className="text-lg sm:text-2xl font-bold">{currentCard.snapshot.prompt}</div>

          {currentCard.snapshot.contextSentence && (
            <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-mono bg-slate-50 dark:bg-slate-950 rounded-xl p-3 max-w-xl mx-auto border border-slate-200/80 dark:border-slate-800">
              {currentCard.snapshot.contextSentence}
            </div>
          )}

          {!isSpellCard && currentCard.snapshot.clozePattern && !flipped && (
            <div className="text-sm font-mono text-blue-600 dark:text-blue-400 pt-1">
              首字母线索：{currentCard.snapshot.clozePattern}
            </div>
          )}

          {/* Front Input for 1~2 Word Listening Spelling Cards */}
          {isSpellCard && !flipped && (
            <div className="pt-2">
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
                    placeholder="直接盲打敲出 1~2 词拼写，按 Enter 翻面校验..."
                    onChange={(e) => setTyped(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        void handleCheckSpelling();
                      }
                    }}
                    className="w-full text-center text-lg sm:text-xl font-mono py-2.5 px-4 rounded-xl border-2 border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 focus:outline-none focus:border-blue-600"
                  />
                </div>
              ) : (
                <div className="space-y-3 text-left">
                  <div className="max-w-md mx-auto min-h-[46px] px-4 py-2 rounded-xl border-2 border-blue-600 bg-slate-50 dark:bg-slate-950 flex items-center justify-center text-lg font-mono font-bold tracking-wider">
                    {typed || (
                      <span className="text-xs font-normal tracking-normal text-slate-400">
                        请用下方防作弊软键盘敲出拼写...
                      </span>
                    )}
                  </div>
                  <AntiCheatKeyboard
                    onChar={(ch) => setTyped((prev) => prev + ch)}
                    onBackspace={() => setTyped((prev) => prev.slice(0, -1))}
                    onReplayAudio={speakCurrent}
                    onSubmit={() => void handleCheckSpelling()}
                    submitLabel="⏎ 核对"
                  />
                </div>
              )}
            </div>
          )}

          {/* Back Answer & Character Diff */}
          {flipped && (
            <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 text-left max-w-xl mx-auto space-y-2.5">
              {isSpellCard && (
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs font-mono leading-relaxed">
                  {spellOk ? (
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                      ✅ &quot;{typed.trim()}&quot; 拼写完全正确！
                    </span>
                  ) : (
                    <div className="space-y-1">
                      <div>
                        你的输入比对：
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
                        错因诊断：{diffResult?.reasons.join(' · ')}（已自动高亮推荐「忘了重来」，若属合理同义词仍可点选「记得良好」）
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="text-base sm:text-lg font-bold text-emerald-600 dark:text-emerald-400">
                标准答案：{currentCard.snapshot.answers.join(' / ')}{' '}
                {currentCard.snapshot.phonetic && (
                  <span className="text-xs font-mono text-slate-500">{currentCard.snapshot.phonetic}</span>
                )}
              </div>

              {currentCard.snapshot.detail && (
                <div className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {currentCard.snapshot.detail}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Two-Stage Bottom Action / Grading Bar */}
      {!flipped ? (
        !(isSpellCard && useSoftKeyboard) && (
          <button
            type="button"
            onClick={() => (isSpellCard ? void handleCheckSpelling() : handleFlipRecall())}
            className="w-full py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold shadow-xs transition"
          >
            {isSpellCard ? '⏎ 核对拼写并翻开背面 (Enter)' : '👀 我已在脑中提取答案 · 显示背面 (Space)'}
          </button>
        )
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {gradeOptions.map((opt) => {
            const isRec = opt.ratingNum === recommendedRating;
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
                onClick={() => void handleGrade(opt.ratingNum)}
                className={`p-3 rounded-xl bg-white dark:bg-slate-900 flex flex-col items-center gap-1 text-xs transition ${
                  isRec
                    ? 'border-2 border-blue-600 bg-blue-50/50 dark:bg-blue-950/30'
                    : 'border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <span className="font-mono text-slate-500 dark:text-slate-400">
                  {opt.intervalText} {isRec ? '· 推荐(Space)' : ''}
                </span>
                <span className={`font-bold ${colorCls}`}>
                  [{opt.keyHint}] {opt.label}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
