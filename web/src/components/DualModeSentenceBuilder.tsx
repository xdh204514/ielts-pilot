import React, { useEffect, useMemo, useRef, useState } from 'react';
import { playPronunciation } from '../engine/audioEngine';
import {
  gradeEnglishInput,
  normalizeEnglishAnswerText,
} from '../engine/gradeEnglishInput';
import { shuffleArray } from '../engine/shuffle';
import { playErrorThud, playKeyClick, playSuccessDing } from '../engine/soundEffects';
import { LocalGrammarHintsPanel } from './LocalGrammarHintsPanel';
import { formatDisplaySentence } from '../features/drills/grading';
import type { DrillResult } from '../types/curriculum';
import type { SourceMeta } from '../types/pack';

export interface DualModeSentenceBuilderProps {
  questionId?: string;
  attemptNumber?: number;
  badge?: string;
  zhPrompt: string;
  grammarHint?: string;
  chunks: string[];
  distractorChunks?: string[];
  fullSentence: string;
  pattern?: string;
  length?: number;
  source?: SourceMeta;
  defaultTouchMode?: boolean;
  externalKeyboardDetected?: boolean;
  forceKeyboardOnly?: boolean;
  onResult?: (result: DrillResult) => void;
  /** Legacy callback kept for HundredSentencesView standalone mode */
  onSolved?: () => void;
}

function cleanWordForTyping(raw: string): string {
  return normalizeEnglishAnswerText(raw, {
    mode: 'word_token',
    allowUkUsVariants: false,
    allowHyphenSpaceEquivalence: false,
  });
}

export function detectDefaultSentenceInputMode(defaultTouchMode?: boolean): 'chunks' | 'keyboard' {
  if (defaultTouchMode !== undefined) {
    return defaultTouchMode ? 'chunks' : 'keyboard';
  }
  if (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 1) {
    return 'chunks';
  }
  return 'keyboard';
}

export const DualModeSentenceBuilder: React.FC<DualModeSentenceBuilderProps> = ({
  questionId = 'sb',
  attemptNumber = 1,
  badge = '连词成句实战',
  zhPrompt,
  grammarHint,
  chunks,
  distractorChunks = [],
  fullSentence,
  pattern,
  length,
  source,
  defaultTouchMode,
  externalKeyboardDetected = false,
  forceKeyboardOnly = false,
  onResult,
  onSolved,
}) => {
  const [inputMode, setInputMode] = useState<'chunks' | 'keyboard'>(() => {
    if (forceKeyboardOnly) return 'keyboard';
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('ielts_sentence_mode_v7');
      if (saved === 'chunks' || saved === 'keyboard') return saved;
    }
    return detectDefaultSentenceInputMode(defaultTouchMode);
  });

  const [localAttemptId, setLocalAttemptId] = useState(1);
  const [attemptsCount, setAttemptsCount] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [showGrammarHint, setShowGrammarHint] = useState(false);
  const [showFirstLetterHint, setShowFirstLetterHint] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [completedOk, setCompletedOk] = useState(false);
  const resultReportedRef = useRef(false);

  // Mode A: Chunk assembly
  const [pickedPoolIndices, setPickedPoolIndices] = useState<number[]>([]);
  const [chunkFeedback, setChunkFeedback] = useState<'ok' | 'retry' | 'revealed' | null>(null);

  // Mode B: Earthworm word-by-word typing
  const sentenceWords = useMemo(
    () => fullSentence.trim().split(/\s+/).filter(Boolean),
    [fullSentence]
  );
  const [wordCursor, setWordCursor] = useState(0);
  const [currentTyped, setCurrentTyped] = useState('');
  const [typingWrongFlash, setTypingWrongFlash] = useState(false);
  const wordInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (forceKeyboardOnly) {
      setInputMode('keyboard');
    }
  }, [forceKeyboardOnly]);

  useEffect(() => {
    setPickedPoolIndices([]);
    setChunkFeedback(null);
    setWordCursor(0);
    setCurrentTyped('');
    setAttemptsCount(0);
    setHintsUsed(0);
    setShowGrammarHint(false);
    setShowFirstLetterHint(false);
    setRevealed(false);
    setCompletedOk(false);
    resultReportedRef.current = false;
  }, [fullSentence, attemptNumber]);

  const shuffleSeed = `${questionId}:${fullSentence}:att_${attemptNumber}_${localAttemptId}`;
  const poolBlocks = useMemo(() => {
    const raw = [...chunks, ...distractorChunks].map((text, origIdx) => ({ text, origIdx }));
    return shuffleArray(raw, shuffleSeed).items;
  }, [chunks, distractorChunks, shuffleSeed]);

  // B3/B7: Demo audio is strictly locked until completed OR >= 2 wrong attempts / revealed!
  const canPlayDemoAudio = completedOk || revealed || attemptsCount >= 2;
  const maxAllowedHints = Math.floor(chunks.length / 3);

  const reportAttemptResult = (res: DrillResult, isFinal: boolean) => {
    if (resultReportedRef.current) return;
    if (isFinal) {
      resultReportedRef.current = true;
    }
    onResult?.(res);
    if (isFinal && res.correct && !res.revealed && res.hintsUsed <= maxAllowedHints) {
      onSolved?.();
    }
  };

  const switchMode = (m: 'chunks' | 'keyboard') => {
    if (forceKeyboardOnly && m === 'chunks') return;
    setInputMode(m);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('ielts_sentence_mode_v7', m);
    }
    if (m === 'keyboard') {
      window.setTimeout(() => wordInputRef.current?.focus(), 40);
    }
  };

  const assembledRaw = pickedPoolIndices.map((i) => poolBlocks[i]?.text || '').join(' ');

  const handleCheckChunks = () => {
    if (completedOk || revealed) return;
    const nextAttempts = attemptsCount + 1;
    setAttemptsCount(nextAttempts);

    const isMatch = gradeEnglishInput(assembledRaw, {
      expected: fullSentence,
      mode: 'sentence',
    }).isCorrect;

    if (isMatch) {
      setCompletedOk(true);
      setChunkFeedback('ok');
      playSuccessDing();
      playPronunciation({ text: fullSentence, rate: 0.98, accent: 'en-GB' });
      reportAttemptResult(
        {
          correct: true,
          attempts: nextAttempts,
          hintsUsed,
          revealed: false,
        },
        true
      );
      return;
    }

    playErrorThud();
    if (nextAttempts >= 2) {
      // 2nd wrong submission -> reveal answer and mark unsolved for retry queue (B3)
      setRevealed(true);
      setChunkFeedback('revealed');
      reportAttemptResult(
        {
          correct: false,
          attempts: nextAttempts,
          hintsUsed,
          revealed: true,
        },
        true
      );
    } else {
      // 1st wrong submission -> mark wrong WITHOUT revealing answer
      setChunkFeedback('retry');
      reportAttemptResult(
        {
          correct: false,
          attempts: nextAttempts,
          hintsUsed,
          revealed: false,
        },
        false
      );
    }
  };

  const handleGiveUpReveal = () => {
    if (completedOk || revealed) return;
    const nextAttempts = attemptsCount + 1;
    setAttemptsCount(nextAttempts);
    setRevealed(true);
    setChunkFeedback('revealed');
    reportAttemptResult(
      {
        correct: false,
        attempts: nextAttempts,
        hintsUsed,
        revealed: true,
      },
      true
    );
  };

  const commitCurrentWord = (rawVal: string, viaHint = false) => {
    if (completedOk || revealed) return;
    const targetRaw = sentenceWords[wordCursor];
    if (!targetRaw) return;
    const isWordOk = gradeEnglishInput(rawVal, {
      expected: targetRaw,
      mode: 'word_token',
    }).isCorrect;

    if (isWordOk) {
      playKeyClick();
      const nextIdx = wordCursor + 1;
      setCurrentTyped('');
      if (nextIdx >= sentenceWords.length) {
        const totalAttempts = attemptsCount + 1;
        setAttemptsCount(totalAttempts);
        setWordCursor(sentenceWords.length);
        setCompletedOk(true);
        playSuccessDing();
        playPronunciation({ text: fullSentence, rate: 0.98, accent: 'en-GB' });
        reportAttemptResult(
          {
            correct: true,
            attempts: totalAttempts,
            hintsUsed: viaHint ? hintsUsed + 1 : hintsUsed,
            revealed: false,
          },
          true
        );
      } else {
        setWordCursor(nextIdx);
      }
    } else {
      // B7: Every wrong word attempt in keyboard mode increments `attempts`
      setAttemptsCount((a) => a + 1);
      playErrorThud();
      setTypingWrongFlash(true);
      window.setTimeout(() => setTypingWrongFlash(false), 320);
    }
  };

  const handleHintNext = () => {
    if (completedOk || revealed) return;
    const nextHints = hintsUsed + 1;
    setHintsUsed(nextHints);

    if (inputMode === 'chunks') {
      const mismatchPos = pickedPoolIndices.findIndex(
        (pIdx, slot) =>
          !gradeEnglishInput(poolBlocks[pIdx]?.text || '', {
            expected: chunks[slot] || '',
            mode: 'sentence',
          }).isCorrect
      );
      const validPicked =
        mismatchPos === -1 ? pickedPoolIndices : pickedPoolIndices.slice(0, mismatchPos);
      if (validPicked.length >= chunks.length) return;
      const neededChunk = chunks[validPicked.length] || '';
      const nextPoolIdx = poolBlocks.findIndex(
        (b, idx) =>
          !validPicked.includes(idx) &&
          gradeEnglishInput(b.text, { expected: neededChunk, mode: 'sentence' }).isCorrect
      );
      if (nextPoolIdx >= 0) {
        playKeyClick();
        setChunkFeedback(null);
        setPickedPoolIndices([...validPicked, nextPoolIdx]);
      }
    } else {
      if (wordCursor >= sentenceWords.length) return;
      commitCurrentWord(sentenceWords[wordCursor], true);
      wordInputRef.current?.focus();
    }
  };

  return (
    <div className="p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="px-2.5 py-0.5 rounded-lg bg-blue-600/10 text-blue-700 dark:text-blue-300 text-xs font-extrabold">
            {badge}
          </span>
          {(pattern || length) && (
            <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {pattern ? `${pattern}` : ''}
              {pattern && length ? ' · ' : ''}
              {length ? `${length} 词` : ''}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {!forceKeyboardOnly && (
            <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-0.5">
              <button
                type="button"
                onClick={() => switchMode('chunks')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                  inputMode === 'chunks'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-2xs'
                    : 'text-slate-500'
                }`}
              >
                🖐️ 语块拼装
              </button>
              <button
                type="button"
                onClick={() => switchMode('keyboard')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                  inputMode === 'keyboard'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-2xs'
                    : 'text-slate-500'
                }`}
              >
                ⌨️ 整句盲敲
              </button>
            </div>
          )}

          <button
            type="button"
            disabled={!canPlayDemoAudio}
            onClick={() => {
              if (canPlayDemoAudio) {
                playPronunciation({ text: fullSentence, rate: 0.96, accent: 'en-GB' });
              }
            }}
            title={canPlayDemoAudio ? '播放标准示范句' : '请先独立完成拼句（或提交 2 次后解锁示范音频）'}
            className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 font-bold text-[11px] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {canPlayDemoAudio ? '🔊 听示范' : '🔒 先作答后听示范'}
          </button>
        </div>
      </div>

      {externalKeyboardDetected && inputMode === 'chunks' && !forceKeyboardOnly && (
        <div className="px-3 py-1.5 rounded-xl bg-blue-600/8 border border-blue-500/20 flex items-center justify-between text-[11px] text-blue-700 dark:text-blue-300">
          <span>⌨️ 检测到外接实体键盘，推荐切换至「整句盲敲」强化肌肉记忆</span>
          <button
            type="button"
            onClick={() => switchMode('keyboard')}
            className="font-extrabold underline ml-2"
          >
            立即切换
          </button>
        </div>
      )}

      <div className="space-y-1.5">
        <div className="text-sm font-extrabold text-slate-900 dark:text-white leading-relaxed">
          🇨🇳 {zhPrompt}
        </div>
        {grammarHint && (
          <div className="space-y-1.5">
            {!completedOk && !revealed && (
              <button
                type="button"
                onClick={() => setShowGrammarHint((v) => !v)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:border-blue-400 transition"
              >
                {showGrammarHint ? '🙈 隐藏句法线索' : '💡 查看句法线索'}
              </button>
            )}
            {(showGrammarHint || completedOk || revealed) && (
              <div className="p-2.5 rounded-xl bg-amber-500/8 border border-amber-500/20 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                💡 句法线索：{grammarHint}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ==================== MODE A: CHUNK ASSEMBLY ==================== */}
      {inputMode === 'chunks' && (
        <div className="space-y-3">
          <div
            className={`min-h-[58px] p-3.5 rounded-2xl border-2 bg-slate-50 dark:bg-slate-950 flex flex-wrap items-center gap-2 transition ${
              chunkFeedback === 'ok'
                ? 'border-emerald-500 bg-emerald-500/8'
                : chunkFeedback === 'retry' || chunkFeedback === 'revealed'
                  ? 'border-rose-500/70'
                  : 'border-dashed border-slate-300 dark:border-slate-700'
            }`}
          >
            {pickedPoolIndices.length === 0 ? (
              <span className="text-xs text-slate-400">
                按英文语序依次点击下方语块拼出整句（首字母大写与句末标点将在核对后自动补齐）...
              </span>
            ) : completedOk ? (
              <span className="text-sm sm:text-base font-serif font-bold text-emerald-700 dark:text-emerald-300">
                {formatDisplaySentence(assembledRaw)}
              </span>
            ) : (
              pickedPoolIndices.map((pIdx, slotOrder) => (
                <button
                  key={`picked_${pIdx}_${slotOrder}`}
                  type="button"
                  disabled={completedOk || revealed}
                  onClick={() => {
                    playKeyClick();
                    setChunkFeedback(null);
                    setPickedPoolIndices((prev) => prev.filter((_, idx) => idx !== slotOrder));
                  }}
                  className="px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs sm:text-sm font-serif font-semibold shadow-2xs hover:bg-rose-600 transition"
                >
                  {poolBlocks[pIdx]?.text}
                </button>
              ))
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {poolBlocks.map((blk, idx) => {
              const used = pickedPoolIndices.includes(idx);
              return (
                <button
                  key={`${blk.origIdx}_${idx}`}
                  type="button"
                  disabled={used || completedOk || revealed}
                  onClick={() => {
                    playKeyClick();
                    setChunkFeedback(null);
                    setPickedPoolIndices((prev) => [...prev, idx]);
                  }}
                  className={`px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-serif transition ${
                    used
                      ? 'opacity-25 border-slate-200 dark:border-slate-800 scale-95'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 hover:border-blue-500 font-medium'
                  }`}
                >
                  {blk.text}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-2 text-xs">
              <button
                type="button"
                disabled={completedOk || revealed}
                onClick={handleHintNext}
                className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 font-semibold text-slate-600 dark:text-slate-300 disabled:opacity-35"
              >
                💡 提示下一块 ({hintsUsed}/{maxAllowedHints} 免重练额度)
              </button>
              {pickedPoolIndices.length > 0 && !completedOk && !revealed && (
                <button
                  type="button"
                  onClick={() => {
                    setPickedPoolIndices([]);
                    setChunkFeedback(null);
                    setLocalAttemptId((n) => n + 1);
                  }}
                  className="text-slate-400 hover:text-slate-600"
                >
                  清空重排
                </button>
              )}
              {!completedOk && !revealed && attemptsCount >= 1 && (
                <button
                  type="button"
                  onClick={handleGiveUpReveal}
                  className="text-rose-500 hover:underline font-semibold"
                >
                  查看答案（本课末尾重练）
                </button>
              )}
            </div>

            <button
              type="button"
              disabled={pickedPoolIndices.length === 0 || completedOk || revealed}
              onClick={handleCheckChunks}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-extrabold disabled:opacity-40"
            >
              核对整句语序
            </button>
          </div>

          {chunkFeedback === 'ok' && (
            <div className="p-3 rounded-xl bg-emerald-500/12 border border-emerald-500/30 text-xs text-emerald-800 dark:text-emerald-300 font-bold">
              ✅ 整句语序准确！{formatDisplaySentence(fullSentence)}
              {hintsUsed > maxAllowedHints && (
                <span className="block font-normal text-amber-700 dark:text-amber-300 mt-1">
                  （注：本题使用提示超过 {maxAllowedHints} 次，已自动加入本课末尾无提示巩固队列）
                </span>
              )}
            </div>
          )}
          {chunkFeedback === 'retry' && (
            <div className="p-3 rounded-xl bg-amber-500/12 border border-amber-500/30 text-xs text-amber-900 dark:text-amber-200 font-semibold">
              ⚠️ 语序或干扰词块有误（还剩 1 次独立修正机会，暂不揭晓答案；点击上方蓝色语块可撤回调整）
            </div>
          )}
          {chunkFeedback === 'revealed' && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-700 dark:text-rose-300 space-y-1">
              <div className="font-bold">标准句已揭晓（本题已排入本课末尾重练队列）：</div>
              <div className="font-serif text-slate-800 dark:text-slate-100">
                {formatDisplaySentence(fullSentence)}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== MODE B: EARTHWORM WORD-BY-WORD KEYSTROKE ==================== */}
      {inputMode === 'keyboard' && (
        <div className="space-y-3">
          <div
            onClick={() => wordInputRef.current?.focus()}
            className={`p-4 rounded-2xl border-2 bg-slate-50 dark:bg-slate-950 flex flex-wrap items-baseline gap-x-2.5 gap-y-3 cursor-text ${
              completedOk
                ? 'border-emerald-500 bg-emerald-500/8'
                : typingWrongFlash
                  ? 'border-rose-500 animate-shake'
                  : 'border-blue-500/50'
            }`}
          >
            {sentenceWords.map((w, idx) => {
              if (idx < wordCursor || completedOk) {
                return (
                  <span
                    key={idx}
                    className="font-mono text-sm sm:text-base font-bold text-emerald-600 dark:text-emerald-400 border-b-2 border-emerald-500/50 pb-0.5"
                  >
                    {w}
                  </span>
                );
              }
              if (idx === wordCursor && !completedOk && !revealed) {
                const cleanLen = Math.max(3, cleanWordForTyping(w).length);
                return (
                  <input
                    key={idx}
                    ref={wordInputRef}
                    type="text"
                    value={currentTyped}
                    style={{ width: `${Math.max(4, cleanLen + 1.5)}ch` }}
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    placeholder={
                      !forceKeyboardOnly && showFirstLetterHint
                        ? w[0] + '_'.repeat(Math.max(1, cleanLen - 1))
                        : '_'.repeat(cleanLen)
                    }
                    onChange={(e) => {
                      const v = e.target.value;
                      if (v.endsWith(' ')) {
                        commitCurrentWord(v.trim());
                      } else {
                        setCurrentTyped(v);
                        if (
                          idx === sentenceWords.length - 1 &&
                          gradeEnglishInput(v, { expected: w, mode: 'word_token' }).isCorrect
                        ) {
                          commitCurrentWord(v);
                        }
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        commitCurrentWord(currentTyped);
                      } else if (e.key === 'Tab') {
                        e.preventDefault();
                        if (e.shiftKey) {
                          handleHintNext();
                        } else if (canPlayDemoAudio) {
                          playPronunciation({ text: fullSentence, rate: 0.96, accent: 'en-GB' });
                        }
                      } else if (e.key === 'Backspace' && currentTyped === '' && wordCursor > 0) {
                        e.preventDefault();
                        const prevWord = sentenceWords[wordCursor - 1].replace(/[.,;!?]+$/, '');
                        setWordCursor((c) => c - 1);
                        setCurrentTyped(prevWord);
                      }
                    }}
                    className="font-mono text-sm sm:text-base font-extrabold text-blue-600 dark:text-blue-300 bg-transparent border-b-2 border-blue-600 pb-0.5 focus:outline-none"
                  />
                );
              }
              const maskedLen = Math.max(2, cleanWordForTyping(w).length);
              const trailingPunct = w.match(/[.,;:!?]+$/)?.[0] || '';
              return (
                <span
                  key={idx}
                  className="font-mono text-sm text-slate-300 dark:text-slate-700 border-b-2 border-slate-300 dark:border-slate-700 pb-0.5 select-none"
                >
                  {'_'.repeat(maskedLen)}
                  {trailingPunct}
                </span>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
            <span>⌨️ 敲完每个词按 [Space] 推进 · [Shift+Tab] 提示当前词（失误 {attemptsCount} 次）</span>
            <div className="flex items-center gap-2">
              {!forceKeyboardOnly && !completedOk && !revealed && (
                <button
                  type="button"
                  onClick={() => {
                    setShowFirstLetterHint((v) => !v);
                    wordInputRef.current?.focus();
                  }}
                  className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-semibold"
                >
                  {showFirstLetterHint ? '🙈 隐藏首字母' : '👁️ 显示首字母'}
                </button>
              )}
              {!completedOk && !revealed && (
                <button
                  type="button"
                  onClick={handleGiveUpReveal}
                  className="text-rose-500 hover:underline font-semibold"
                >
                  放弃并看答案
                </button>
              )}
              <button
                type="button"
                onClick={handleHintNext}
                disabled={completedOk || revealed}
                className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold disabled:opacity-35"
              >
                💡 提示当前词 ({hintsUsed}/{maxAllowedHints})
              </button>
            </div>
          </div>

          {attemptsCount > 0 && !completedOk && !revealed && (wordCursor > 0 || currentTyped.trim().length >= 3) && (
            <LocalGrammarHintsPanel
              compact
              buttonLabel="🔍 用本地语法提示检查拼写/形态"
              text={[...sentenceWords.slice(0, wordCursor), currentTyped.trim()].filter(Boolean).join(' ')}
            />
          )}

          {completedOk && (
            <div className="p-3 rounded-xl bg-emerald-500/12 border border-emerald-500/30 text-xs text-emerald-800 dark:text-emerald-300 font-bold">
              🎉 整句盲敲通关！{formatDisplaySentence(fullSentence)}
            </div>
          )}
          {revealed && !completedOk && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-700 dark:text-rose-300">
              标准句已揭晓（已排入本课末尾重练）：<span className="font-serif">{formatDisplaySentence(fullSentence)}</span>
            </div>
          )}
        </div>
      )}
      {source && source.origin === 'tatoeba' && (
        <div className="pt-1 border-t border-slate-100 dark:border-slate-800/80 text-[11px] text-slate-400 flex flex-wrap items-center justify-between gap-2">
          <span>
            来源：Tatoeba {source.id ? `#${source.id.replace(/^tatoeba:/i, '')}` : ''}
            {source.attribution ? `，${source.attribution}` : ''}（CC BY 2.0 FR）
          </span>
          {source.url && (
            <a
              href={source.url}
              target="_blank"
              rel="noreferrer"
              className="underline hover:text-blue-500"
            >
              原始句子链接
            </a>
          )}
        </div>
      )}
    </div>
  );
};
