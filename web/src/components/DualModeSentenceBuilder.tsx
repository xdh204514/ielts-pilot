import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Blocks,
  CheckCircle2,
  Eye,
  EyeOff,
  Keyboard,
  Lightbulb,
  Lock,
  Volume2,
} from 'lucide-react';
import { HydraulicCollapse } from './FluidMotion';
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
  deboxed?: boolean;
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
  deboxed = false,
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
  }, [questionId, fullSentence, attemptNumber]);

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

  const outerCls = deboxed
    ? 'space-y-5'
    : 'p-5 sm:p-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] shadow-[var(--shadow-card)] space-y-5';

  return (
    <div
      data-no-context-ai={!completedOk && !revealed ? 'true' : undefined}
      className={outerCls}
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
            {badge}
          </span>
          {(pattern || length) && (
            <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-muted)] tabular-nums">
              {pattern ? `${pattern}` : ''}
              {pattern && length ? ' · ' : ''}
              {length ? `${length} 词` : ''}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {!forceKeyboardOnly && (
            <div className="inline-flex rounded-[10px] bg-[var(--surface-inset)] p-1">
              <button
                type="button"
                onClick={() => switchMode('chunks')}
                className={`min-h-[34px] px-3 py-1 rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition ${
                  inputMode === 'chunks'
                    ? 'bg-[var(--surface-card)] text-[var(--ink-primary)] shadow-2xs'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <Blocks className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>语块拼装</span>
              </button>
              <button
                type="button"
                onClick={() => switchMode('keyboard')}
                className={`min-h-[34px] px-3 py-1 rounded-md text-xs font-medium inline-flex items-center gap-1.5 transition ${
                  inputMode === 'keyboard'
                    ? 'bg-[var(--surface-card)] text-[var(--ink-primary)] shadow-2xs'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <Keyboard className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>整句盲敲</span>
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
            className="min-h-[38px] px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] font-medium text-xs text-[var(--ink-secondary)] inline-flex items-center gap-1.5 disabled:opacity-45 disabled:cursor-not-allowed transition"
          >
            {canPlayDemoAudio ? (
              <>
                <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>听示范</span>
              </>
            ) : (
              <>
                <Lock className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>先作答后听示范</span>
              </>
            )}
          </button>
        </div>
      </div>

      {externalKeyboardDetected && inputMode === 'chunks' && !forceKeyboardOnly && (
        <div className="px-3.5 py-2 rounded-[10px] bg-[var(--surface-inset)] flex items-center justify-between gap-2 text-xs text-[var(--ink-secondary)]">
          <span className="inline-flex items-center gap-1.5">
            <Keyboard className="w-3.5 h-3.5 stroke-[1.75] shrink-0" aria-hidden="true" />
            <span>检测到外接实体键盘，推荐切换至「整句盲敲」强化肌肉记忆</span>
          </span>
          <button
            type="button"
            onClick={() => switchMode('keyboard')}
            className="font-medium text-[var(--brand-text)] hover:underline shrink-0"
          >
            立即切换
          </button>
        </div>
      )}

      <div className="space-y-2.5">
        <div className="text-[15.5px] sm:text-[16px] font-medium text-[var(--ink-primary)] leading-[1.65]">
          {zhPrompt}
        </div>
        {grammarHint && (
          <div className="space-y-2">
            {!completedOk && !revealed && (
              <button
                type="button"
                onClick={() => setShowGrammarHint((v) => !v)}
                className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-inset)] hover:border-[var(--border-strong)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition"
              >
                {showGrammarHint ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>隐藏句法线索</span>
                  </>
                ) : (
                  <>
                    <Lightbulb className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>查看句法线索</span>
                  </>
                )}
              </button>
            )}
            <HydraulicCollapse
              open={showGrammarHint || completedOk || revealed}
              itemKey={`${fullSentence}:ghint`}
            >
              <div className="border-l-2 border-[var(--border-strong)] pl-3.5 py-1 text-sm text-[var(--ink-secondary)] leading-relaxed flex items-start gap-2">
                <Lightbulb className="w-4 h-4 stroke-[1.75] shrink-0 mt-0.5 text-[var(--ink-secondary)]" aria-hidden="true" />
                <span>句法线索：{grammarHint}</span>
              </div>
            </HydraulicCollapse>
          </div>
        )}
      </div>

      {/* ==================== MODE A: CHUNK ASSEMBLY ==================== */}
      {inputMode === 'chunks' && (
        <div className="space-y-4">
          <div
            className={`min-h-[64px] p-4 rounded-[10px] border bg-[var(--surface-inset)] flex flex-wrap items-center gap-2 transition ${
              chunkFeedback === 'ok'
                ? 'border-[var(--status-success)]'
                : chunkFeedback === 'retry' || chunkFeedback === 'revealed'
                  ? 'border-[var(--status-danger)]'
                  : 'border-dashed border-[var(--border-strong)]'
            }`}
          >
            {pickedPoolIndices.length === 0 ? (
              <span className="text-sm text-[var(--ink-muted)]">
                按英文语序依次点击下方语块拼出整句（首字母大写与句末标点将在核对后自动补齐）...
              </span>
            ) : completedOk ? (
              <span className="font-editorial-serif text-[17px] leading-[1.7] font-medium text-[var(--status-success)]">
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
                  className="min-h-[44px] px-3.5 py-2 rounded-[10px] bg-[var(--brand-subtle)] border border-[var(--brand-text)] text-[var(--ink-primary)] font-editorial-serif text-[15.5px] font-medium hover:border-[var(--status-danger)] hover:text-[var(--status-danger)] transition-[opacity,transform,border-color,color] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] starting:opacity-0 starting:scale-95"
                >
                  {poolBlocks[pIdx]?.text}
                </button>
              ))
            )}
          </div>

          <div className="flex flex-wrap gap-2.5">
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
                  className={`min-h-[44px] px-3.5 py-2 rounded-[10px] border font-editorial-serif text-[15.5px] transition active:scale-[0.99] ${
                    used
                      ? 'opacity-30 border-[var(--border-hairline)] bg-[var(--surface-inset)] text-[var(--ink-muted)]'
                      : 'border-[var(--border-strong)] bg-[var(--surface-card)] hover:border-[var(--brand-text)] text-[var(--ink-primary)] font-medium'
                  }`}
                >
                  {blk.text}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <button
                type="button"
                disabled={completedOk || revealed}
                onClick={handleHintNext}
                className="min-h-[38px] px-3 py-1.5 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] font-medium text-[var(--ink-secondary)] inline-flex items-center gap-1.5 disabled:opacity-40 transition"
              >
                <Lightbulb className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>提示下一块 ({hintsUsed}/{maxAllowedHints} 免重练额度)</span>
              </button>
              {pickedPoolIndices.length > 0 && !completedOk && !revealed && (
                <button
                  type="button"
                  onClick={() => {
                    setPickedPoolIndices([]);
                    setChunkFeedback(null);
                    setLocalAttemptId((n) => n + 1);
                  }}
                  className="min-h-[38px] px-2 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] font-medium transition"
                >
                  清空重排
                </button>
              )}
              {!completedOk && !revealed && attemptsCount >= 1 && (
                <button
                  type="button"
                  onClick={handleGiveUpReveal}
                  className="min-h-[38px] px-1 text-[var(--status-danger)] hover:underline font-medium"
                >
                  查看答案（本课末尾重练）
                </button>
              )}
            </div>

            <button
              type="button"
              disabled={pickedPoolIndices.length === 0 || completedOk || revealed}
              onClick={handleCheckChunks}
              className="min-h-[44px] px-5 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium disabled:opacity-45 transition"
            >
              核对整句语序
            </button>
          </div>

          <HydraulicCollapse open={chunkFeedback === 'ok'} itemKey={`${fullSentence}:ok`}>
            <div className="border-l-2 border-[var(--status-success)] pl-4 py-1 text-sm space-y-1">
              <div className="font-medium text-[var(--status-success)] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 stroke-[1.75] shrink-0" aria-hidden="true" />
                <span>整句语序准确！</span>
              </div>
              <div className="font-editorial-serif text-[16px] text-[var(--ink-primary)]">
                {formatDisplaySentence(fullSentence)}
              </div>
              {hintsUsed > maxAllowedHints && (
                <div className="text-xs text-[var(--status-warning)]">
                  注：本题使用提示超过 {maxAllowedHints} 次，已自动加入本课末尾无提示巩固队列
                </div>
              )}
            </div>
          </HydraulicCollapse>
          <HydraulicCollapse open={chunkFeedback === 'retry'} itemKey={`${fullSentence}:retry`}>
            <div className="border-l-2 border-[var(--status-warning)] pl-3.5 py-1 text-sm text-[var(--status-warning)] font-medium flex items-start gap-2 leading-relaxed">
              <AlertTriangle className="w-4 h-4 stroke-[1.75] shrink-0 mt-0.5" aria-hidden="true" />
              <span>语序或干扰词块有误（还剩 1 次独立修正机会，暂不揭晓答案；点击上方已选语块可撤回调整）</span>
            </div>
          </HydraulicCollapse>
          <HydraulicCollapse open={chunkFeedback === 'revealed'} itemKey={`${fullSentence}:rev`}>
            <div className="border-l-2 border-[var(--status-danger)] pl-4 py-1 text-sm space-y-1">
              <div className="font-medium text-[var(--status-danger)]">
                标准句已揭晓（本题已排入本课末尾重练队列）：
              </div>
              <div className="font-editorial-serif text-[16px] text-[var(--ink-primary)]">
                {formatDisplaySentence(fullSentence)}
              </div>
            </div>
          </HydraulicCollapse>
        </div>
      )}

      {/* ==================== MODE B: EARTHWORM WORD-BY-WORD KEYSTROKE ==================== */}
      {inputMode === 'keyboard' && (
        <div className="space-y-4">
          <div
            onClick={() => wordInputRef.current?.focus()}
            className={`p-4 sm:p-5 rounded-[10px] border bg-[var(--surface-inset)] flex flex-wrap items-baseline gap-x-2.5 gap-y-3.5 cursor-text transition ${
              completedOk
                ? 'border-[var(--status-success)]'
                : typingWrongFlash
                  ? 'border-[var(--status-danger)] animate-shake'
                  : 'border-[var(--border-strong)] focus-within:border-[var(--brand-text)]'
            }`}
          >
            {sentenceWords.map((w, idx) => {
              if (idx < wordCursor || completedOk) {
                return (
                  <span
                    key={idx}
                    className="font-editorial-serif text-[17px] font-medium text-[var(--status-success)] border-b border-[var(--status-success)] pb-0.5"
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
                    aria-label={`输入第 ${idx + 1} 个英文单词（共 ${sentenceWords.length} 词）`}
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
                      } else if (e.altKey && (e.code === 'KeyH' || e.key.toLowerCase() === 'h')) {
                        e.preventDefault();
                        handleHintNext();
                      } else if (
                        e.altKey &&
                        (e.code === 'KeyP' || e.key.toLowerCase() === 'p') &&
                        canPlayDemoAudio
                      ) {
                        e.preventDefault();
                        playPronunciation({ text: fullSentence, rate: 0.96, accent: 'en-GB' });
                      } else if (e.key === 'Backspace' && currentTyped === '' && wordCursor > 0) {
                        e.preventDefault();
                        const prevWord = sentenceWords[wordCursor - 1].replace(/[.,;!?]+$/, '');
                        setWordCursor((c) => c - 1);
                        setCurrentTyped(prevWord);
                      }
                    }}
                    className="font-editorial-serif text-[17px] font-medium text-[var(--ink-primary)] bg-transparent border-b-2 border-[var(--brand-text)] pb-0.5 placeholder:font-mono placeholder:text-sm placeholder:text-[var(--ink-muted)] focus:outline-none"
                  />
                );
              }
              const maskedLen = Math.max(2, cleanWordForTyping(w).length);
              const trailingPunct = w.match(/[.,;:!?]+$/)?.[0] || '';
              return (
                <span
                  key={idx}
                  className="font-mono text-sm text-[var(--ink-muted)] border-b border-[var(--border-strong)] pb-0.5 select-none"
                >
                  {'_'.repeat(maskedLen)}
                  {trailingPunct}
                </span>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs text-[var(--ink-muted)]">
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Keyboard className="w-3.5 h-3.5 stroke-[1.75] shrink-0" aria-hidden="true" />
              <span>
                敲完每个词按 [Space] 推进 · [Alt+H] 提示当前词
                {canPlayDemoAudio ? ' · [Alt+P] 听示范' : ''}（失误 {attemptsCount} 次）
              </span>
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {!forceKeyboardOnly && !completedOk && !revealed && (
                <button
                  type="button"
                  onClick={() => {
                    setShowFirstLetterHint((v) => !v);
                    wordInputRef.current?.focus();
                  }}
                  className="min-h-[38px] px-3 py-1.5 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium inline-flex items-center gap-1.5 transition"
                >
                  {showFirstLetterHint ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                      <span>隐藏首字母</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                      <span>显示首字母</span>
                    </>
                  )}
                </button>
              )}
              {!completedOk && !revealed && (
                <button
                  type="button"
                  onClick={handleGiveUpReveal}
                  className="min-h-[38px] px-1.5 text-[var(--status-danger)] hover:underline font-medium"
                >
                  放弃并看答案
                </button>
              )}
              <button
                type="button"
                onClick={handleHintNext}
                disabled={completedOk || revealed}
                className="min-h-[38px] px-3 py-1.5 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium inline-flex items-center gap-1.5 disabled:opacity-40 transition"
              >
                <Lightbulb className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>提示当前词 ({hintsUsed}/{maxAllowedHints})</span>
              </button>
            </div>
          </div>

          {attemptsCount > 0 && !completedOk && !revealed && (wordCursor > 0 || currentTyped.trim().length >= 3) && (
            <LocalGrammarHintsPanel
              compact
              buttonLabel="用本地语法提示检查拼写/形态"
              text={[...sentenceWords.slice(0, wordCursor), currentTyped.trim()].filter(Boolean).join(' ')}
            />
          )}

          {completedOk && (
            <div className="border-l-2 border-[var(--status-success)] pl-4 py-1 text-sm space-y-1">
              <div className="font-medium text-[var(--status-success)] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 stroke-[1.75] shrink-0" aria-hidden="true" />
                <span>整句盲敲通关！</span>
              </div>
              <div className="font-editorial-serif text-[16px] text-[var(--ink-primary)]">
                {formatDisplaySentence(fullSentence)}
              </div>
            </div>
          )}
          {revealed && !completedOk && (
            <div className="border-l-2 border-[var(--status-danger)] pl-4 py-1 text-sm space-y-1">
              <div className="font-medium text-[var(--status-danger)]">
                标准句已揭晓（已排入本课末尾重练）：
              </div>
              <div className="font-editorial-serif text-[16px] text-[var(--ink-primary)]">
                {formatDisplaySentence(fullSentence)}
              </div>
            </div>
          )}
        </div>
      )}
      {source && source.origin === 'tatoeba' && (
        <div className="pt-3 border-t border-[var(--border-hairline)] text-xs text-[var(--ink-muted)] flex flex-wrap items-center justify-between gap-2">
          <span>
            来源：Tatoeba {source.id ? `#${source.id.replace(/^tatoeba:/i, '')}` : ''}
            {source.attribution ? `，${source.attribution}` : ''}（CC BY 2.0 FR）
          </span>
          {source.url && (
            <a
              href={source.url}
              target="_blank"
              rel="noreferrer"
              className="underline hover:text-[var(--brand-text)]"
            >
              原始句子链接
            </a>
          )}
        </div>
      )}
    </div>
  );
};
