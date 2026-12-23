import React, { useEffect, useMemo, useRef, useState } from 'react';
import { playPronunciation } from '../engine/audioEngine';
import { playErrorThud, playKeyClick, playSuccessDing } from '../engine/soundEffects';

export interface DualModeSentenceBuilderProps {
  badge?: string;
  zhPrompt: string;
  grammarHint?: string;
  chunks: string[];
  distractorChunks?: string[];
  fullSentence: string;
  defaultTouchMode?: boolean;
  onSolved?: () => void;
}

function deterministicShuffle<T>(items: T[], seedStr: string): T[] {
  const arr = items.map((item, idx) => ({ item, idx }));
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  for (let i = arr.length - 1; i > 0; i--) {
    h ^= i + 97;
    h = Math.imul(h, 16777619);
    const j = Math.abs(h) % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  if (arr.length >= 2 && arr.every((x, i) => x.idx === i)) {
    const tmp = arr[0];
    arr[0] = arr[arr.length - 1];
    arr[arr.length - 1] = tmp;
  }
  return arr.map((x) => x.item);
}

function cleanWordForTyping(raw: string): string {
  return raw.replace(/^[^a-zA-Z0-9']+|[^a-zA-Z0-9']+$/g, '').toLowerCase();
}

export const DualModeSentenceBuilder: React.FC<DualModeSentenceBuilderProps> = ({
  badge = '连词成句实战',
  zhPrompt,
  grammarHint,
  chunks,
  distractorChunks = [],
  fullSentence,
  defaultTouchMode,
  onSolved,
}) => {
  const [inputMode, setInputMode] = useState<'chunks' | 'keyboard'>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('ielts_sentence_mode_v6');
      if (saved === 'chunks' || saved === 'keyboard') return saved;
      if (defaultTouchMode !== undefined) return defaultTouchMode ? 'chunks' : 'keyboard';
      return navigator.maxTouchPoints > 1 ? 'chunks' : 'chunks';
    }
    return 'chunks';
  });

  // Mode A: Touch-friendly Chunk Assembly state
  const [pickedPoolIndices, setPickedPoolIndices] = useState<number[]>([]);
  const [chunkChecked, setChunkChecked] = useState<'ok' | 'err' | null>(null);

  // Mode B: Earthworm whole-sentence word-by-word typing state
  const sentenceWords = useMemo(
    () => fullSentence.trim().split(/\s+/).filter(Boolean),
    [fullSentence]
  );
  const [wordCursor, setWordCursor] = useState(0);
  const [currentTyped, setCurrentTyped] = useState('');
  const [typingWrongFlash, setTypingWrongFlash] = useState(false);
  const [typingCompleted, setTypingCompleted] = useState(false);
  const wordInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setPickedPoolIndices([]);
    setChunkChecked(null);
    setWordCursor(0);
    setCurrentTyped('');
    setTypingCompleted(false);
  }, [fullSentence]);

  const poolBlocks = useMemo(
    () =>
      deterministicShuffle(
        [...chunks, ...distractorChunks].map((text, origIdx) => ({ text, origIdx })),
        fullSentence
      ),
    [chunks, distractorChunks, fullSentence]
  );

  const switchMode = (m: 'chunks' | 'keyboard') => {
    setInputMode(m);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('ielts_sentence_mode_v6', m);
    }
    if (m === 'keyboard') {
      window.setTimeout(() => wordInputRef.current?.focus(), 40);
    }
  };

  // ==================== Mode A Handlers ====================
  const assembledSentence = pickedPoolIndices.map((i) => poolBlocks[i]?.text || '').join(' ');

  const handleCheckChunks = () => {
    if (assembledSentence.trim() === fullSentence.trim()) {
      setChunkChecked('ok');
      playSuccessDing();
      playPronunciation({ text: fullSentence, rate: 0.98, accent: 'en-GB' });
      onSolved?.();
    } else {
      setChunkChecked('err');
      playErrorThud();
    }
  };

  // ==================== Mode B (Earthworm Keystroke) Handlers ====================
  const commitCurrentWord = (rawVal: string) => {
    const targetRaw = sentenceWords[wordCursor];
    if (!targetRaw) return;
    const expectedClean = cleanWordForTyping(targetRaw);
    const userClean = cleanWordForTyping(rawVal);

    if (userClean === expectedClean) {
      playKeyClick();
      const nextIdx = wordCursor + 1;
      setCurrentTyped('');
      if (nextIdx >= sentenceWords.length) {
        setWordCursor(sentenceWords.length);
        setTypingCompleted(true);
        playSuccessDing();
        playPronunciation({ text: fullSentence, rate: 0.98, accent: 'en-GB' });
        onSolved?.();
      } else {
        setWordCursor(nextIdx);
      }
    } else {
      playErrorThud();
      setTypingWrongFlash(true);
      window.setTimeout(() => setTypingWrongFlash(false), 320);
    }
  };

  const handleHintOneWord = () => {
    if (inputMode === 'chunks') {
      // Find next correct chunk
      const currentCorrectPrefixLen = pickedPoolIndices.findIndex(
        (pIdx, slot) => poolBlocks[pIdx]?.text !== chunks[slot]
      );
      const validPicked =
        currentCorrectPrefixLen === -1
          ? pickedPoolIndices
          : pickedPoolIndices.slice(0, currentCorrectPrefixLen);
      if (validPicked.length >= chunks.length) return;
      const neededText = chunks[validPicked.length];
      const nextPoolIdx = poolBlocks.findIndex(
        (b, idx) => !validPicked.includes(idx) && b.text === neededText
      );
      if (nextPoolIdx >= 0) {
        playKeyClick();
        setChunkChecked(null);
        setPickedPoolIndices([...validPicked, nextPoolIdx]);
      }
    } else {
      if (wordCursor >= sentenceWords.length) return;
      commitCurrentWord(sentenceWords[wordCursor]);
      wordInputRef.current?.focus();
    }
  };

  return (
    <div className="p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3.5">
      {/* Header + Dual-Mode Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="px-2.5 py-0.5 rounded-lg bg-blue-600/10 text-blue-700 dark:text-blue-300 text-xs font-extrabold">
          {badge}
        </span>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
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
              🖐️ 语块拼装（触屏友好）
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
              ⌨️ 整句敲击（Earthworm模式）
            </button>
          </div>

          <button
            type="button"
            onClick={() => playPronunciation({ text: fullSentence, rate: 0.96, accent: 'en-GB' })}
            className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 font-bold text-[11px]"
          >
            🔊 听示范
          </button>
        </div>
      </div>

      {/* Chinese Meaning & Grammar Hint */}
      <div className="space-y-1">
        <div className="text-sm font-extrabold text-slate-900 dark:text-white leading-relaxed">
          🇨🇳 {zhPrompt}
        </div>
        {grammarHint && (
          <div className="text-xs text-slate-500 dark:text-slate-400">💡 句法线索：{grammarHint}</div>
        )}
      </div>

      {/* ==================== MODE A: CHUNK-TAP SENTENCE ASSEMBLY ==================== */}
      {inputMode === 'chunks' && (
        <div className="space-y-3">
          {/* Assembly Box */}
          <div
            className={`min-h-[58px] p-3.5 rounded-2xl border-2 bg-slate-50 dark:bg-slate-950 flex flex-wrap items-center gap-2 transition ${
              chunkChecked === 'ok'
                ? 'border-emerald-500 bg-emerald-500/8'
                : chunkChecked === 'err'
                  ? 'border-rose-500/70'
                  : 'border-dashed border-slate-300 dark:border-slate-700'
            }`}
          >
            {pickedPoolIndices.length === 0 ? (
              <span className="text-xs text-slate-400">
                按英文「主谓宾 + 后置修饰」语序依次点击下方语块拼出整句...
              </span>
            ) : (
              pickedPoolIndices.map((pIdx, slotOrder) => (
                <button
                  key={`picked_${pIdx}_${slotOrder}`}
                  type="button"
                  onClick={() => {
                    playKeyClick();
                    setChunkChecked(null);
                    setPickedPoolIndices((prev) => prev.filter((_, idx) => idx !== slotOrder));
                  }}
                  className="px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs sm:text-sm font-serif font-semibold shadow-2xs hover:bg-rose-600 transition"
                  title="点击撤回该语块"
                >
                  {poolBlocks[pIdx]?.text}
                </button>
              ))
            )}
          </div>

          {/* Pool of Shuffled Chunks */}
          <div className="flex flex-wrap gap-2">
            {poolBlocks.map((blk, idx) => {
              const used = pickedPoolIndices.includes(idx);
              return (
                <button
                  key={`${blk.text}_${idx}`}
                  type="button"
                  disabled={used}
                  onClick={() => {
                    playKeyClick();
                    setChunkChecked(null);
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

          <div className="flex items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-2 text-xs">
              <button
                type="button"
                onClick={handleHintOneWord}
                className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 font-semibold text-slate-600 dark:text-slate-300"
              >
                💡 提示下一块
              </button>
              {pickedPoolIndices.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setPickedPoolIndices([]);
                    setChunkChecked(null);
                  }}
                  className="text-slate-400 hover:text-slate-600"
                >
                  清空
                </button>
              )}
            </div>

            <button
              type="button"
              disabled={pickedPoolIndices.length === 0}
              onClick={handleCheckChunks}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-extrabold disabled:opacity-40"
            >
              核对整句语序
            </button>
          </div>

          {chunkChecked === 'ok' && (
            <div className="p-3 rounded-xl bg-emerald-500/12 border border-emerald-500/30 text-xs text-emerald-800 dark:text-emerald-300 font-bold">
              ✅ 整句语序完全正确！{fullSentence}
            </div>
          )}
          {chunkChecked === 'err' && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-700 dark:text-rose-300 space-y-1">
              <div className="font-bold">语序或修饰成分位置有偏差（点击蓝色语块可撤回微调，或点“提示下一块”）：</div>
              <div className="font-serif text-slate-600 dark:text-slate-300">参考标准句：{fullSentence}</div>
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
              typingCompleted
                ? 'border-emerald-500 bg-emerald-500/8'
                : typingWrongFlash
                  ? 'border-rose-500 animate-shake'
                  : 'border-blue-500/50'
            }`}
          >
            {sentenceWords.map((w, idx) => {
              if (idx < wordCursor) {
                return (
                  <span
                    key={idx}
                    className="font-mono text-sm sm:text-base font-bold text-emerald-600 dark:text-emerald-400 border-b-2 border-emerald-500/50 pb-0.5"
                  >
                    {w}
                  </span>
                );
              }
              if (idx === wordCursor && !typingCompleted) {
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
                    placeholder={w[0] + '_'.repeat(Math.max(1, cleanLen - 1))}
                    onChange={(e) => {
                      const v = e.target.value;
                      if (v.endsWith(' ')) {
                        commitCurrentWord(v.trim());
                      } else {
                        setCurrentTyped(v);
                        if (cleanWordForTyping(v) === cleanWordForTyping(w) && idx === sentenceWords.length - 1) {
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
                          handleHintOneWord();
                        } else {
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
            <span>⌨️ 敲完每个词按 [Space 空格] 推进 · [Tab] 重听整句 · [Shift+Tab] 提示当前词</span>
            <button
              type="button"
              onClick={handleHintOneWord}
              disabled={typingCompleted}
              className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold disabled:opacity-35"
            >
              💡 提示当前词
            </button>
          </div>

          {typingCompleted && (
            <div className="p-3 rounded-xl bg-emerald-500/12 border border-emerald-500/30 text-xs text-emerald-800 dark:text-emerald-300 font-bold">
              🎉 整句盲敲通关！{fullSentence}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
