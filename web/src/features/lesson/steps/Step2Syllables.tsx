import React, { useEffect, useMemo, useRef, useState } from 'react';
import { LookupText } from '../../../components/LookupText';
import { playPronunciation, stopAllAudio } from '../../../engine/audioEngine';
import { shuffleArray } from '../../../engine/shuffle';
import { playErrorThud, playKeyClick, playSuccessDing } from '../../../engine/soundEffects';
import type { InteractiveLesson, SyllableVocabDrill } from '../../../types/curriculum';

interface QueueEntry {
  vocab: SyllableVocabDrill;
  pass: number;
}

interface Step2SyllablesProps {
  lesson: InteractiveLesson;
  attemptSeed: string;
  isStepAlreadyDone: boolean;
  onBackStep1: () => void;
  onStepComplete: () => void;
  onNotify: (msg: string) => void;
}

export const Step2Syllables: React.FC<Step2SyllablesProps> = ({
  lesson,
  attemptSeed,
  isStepAlreadyDone,
  onBackStep1,
  onStepComplete,
  onNotify,
}) => {
  const [queue, setQueue] = useState<QueueEntry[]>(() =>
    lesson.vocabDrills.map((vocab) => ({ vocab, pass: 1 }))
  );
  const [cursor, setCursor] = useState(0);
  const [pickedBlockIndices, setPickedBlockIndices] = useState<number[]>([]);
  const [currentHints, setCurrentHints] = useState(0);
  const [completedKeys, setCompletedKeys] = useState<Record<string, boolean>>({});
  const [showMorphemeTip, setShowMorphemeTip] = useState(false);

  useEffect(() => {
    const initial = lesson.vocabDrills.map((vocab) => ({ vocab, pass: 1 }));
    setQueue(initial);
    setCursor(0);
    setPickedBlockIndices([]);
    setCurrentHints(0);
    setCompletedKeys({});
    setShowMorphemeTip(false);
  }, [lesson.lessonId, lesson.vocabDrills]);

  const currentEntry = queue[cursor] || queue[0];
  const currentVocab = currentEntry?.vocab;
  const entryKey = currentEntry ? `${currentEntry.vocab.word}_${currentEntry.pass}_${cursor}` : '';

  const shuffledSyllables = useMemo(() => {
    if (!currentVocab) return [];
    const base = currentVocab.syllables.map((syl, origIdx) => ({ syl, origIdx }));
    const sh = shuffleArray(
      base,
      `${lesson.lessonId}:syl:${currentVocab.word}:p${currentEntry?.pass || 1}:${attemptSeed}`
    ).items;
    if (sh.length >= 2 && sh.every((x, i) => x.origIdx === i)) {
      return [sh[sh.length - 1], ...sh.slice(1, sh.length - 1), sh[0]];
    }
    return sh;
  }, [lesson.lessonId, currentVocab, currentEntry?.pass, attemptSeed]);

  const nextBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    setShowMorphemeTip(false);
    if (cursor > 0 && currentVocab) {
      playPronunciation({ text: currentVocab.word, wordOnly: currentVocab.word, rate: 0.96 });
    }
    return () => stopAllAudio();
  }, [cursor, currentVocab]);

  if (!currentVocab) return null;

  const assembledSyllables = pickedBlockIndices.map((bIdx) => shuffledSyllables[bIdx]?.syl || '');
  const isCurrentWordComplete =
    Boolean(completedKeys[entryKey]) ||
    (assembledSyllables.length === currentVocab.syllables.length &&
      assembledSyllables.join('').toLowerCase() ===
        currentVocab.word.toLowerCase().replace(/-/g, '').replace(/'/g, ''));

  const finishCurrentWord = (hintsForThisWord: number) => {
    playSuccessDing();
    playPronunciation({ text: currentVocab.word, wordOnly: currentVocab.word, rate: 1.0 });
    setCompletedKeys((prev) => ({ ...prev, [entryKey]: true }));
    window.setTimeout(() => nextBtnRef.current?.focus(), 60);

    // B4: Words using hints on > 50% of syllables are re-queued at the end of Step 2!
    if (hintsForThisWord > currentVocab.syllables.length / 2) {
      setQueue((prev) => [...prev, { vocab: currentVocab, pass: (currentEntry?.pass || 1) + 1 }]);
      onNotify(`「${currentVocab.word}」使用音节提示超过一半，已自动排入本步末尾无提示巩固一次`);
    }
  };

  const handleTapSyllableBlock = (shuffledIdx: number, viaHint = false) => {
    if (pickedBlockIndices.includes(shuffledIdx)) return;
    const expectedNextPos = pickedBlockIndices.length;
    const tappedText = shuffledSyllables[shuffledIdx].syl.toLowerCase();
    const expectedText = currentVocab.syllables[expectedNextPos]?.toLowerCase();

    if (tappedText === expectedText) {
      playKeyClick();
      const nextHints = viaHint ? currentHints + 1 : currentHints;
      if (viaHint) setCurrentHints(nextHints);
      const nextPicked = [...pickedBlockIndices, shuffledIdx];
      setPickedBlockIndices(nextPicked);
      if (nextPicked.length === currentVocab.syllables.length) {
        finishCurrentWord(nextHints);
      }
    } else {
      playErrorThud();
    }
  };

  const handleHintNextSyllable = () => {
    const nextPos = pickedBlockIndices.length;
    if (nextPos >= currentVocab.syllables.length) return;
    const expected = currentVocab.syllables[nextPos].toLowerCase();
    const foundIdx = shuffledSyllables.findIndex(
      (b, idx) => !pickedBlockIndices.includes(idx) && b.syl.toLowerCase() === expected
    );
    if (foundIdx >= 0) {
      handleTapSyllableBlock(foundIdx, true);
    }
  };

  const handleAdvanceNext = () => {
    if (!isCurrentWordComplete && !isStepAlreadyDone) {
      playErrorThud();
      onNotify(`请先拼完当前单词「${currentVocab.zh}」再继续`);
      return;
    }
    if (cursor + 1 < queue.length) {
      playKeyClick();
      setCursor((c) => c + 1);
      setPickedBlockIndices([]);
      setCurrentHints(0);
      return;
    }
    if (!isStepAlreadyDone) {
      // Verify all entries in queue completed
      const unspelledIdx = queue.findIndex(
        (e, idx) => !completedKeys[`${e.vocab.word}_${e.pass}_${idx}`] && idx !== cursor
      );
      if (unspelledIdx >= 0) {
        playErrorThud();
        setCursor(unspelledIdx);
        setPickedBlockIndices([]);
        setCurrentHints(0);
        onNotify(`请先完成第 ${unspelledIdx + 1} 个单词的音节拼装`);
        return;
      }
    }
    playSuccessDing();
    onStepComplete();
  };

  return (
    <div className="p-5 sm:p-7 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-xs font-extrabold text-blue-600 dark:text-blue-400">
            🧩 第 2 步 · 音节积木破词（{cursor + 1} / {queue.length}
            {currentEntry.pass > 1 ? ' · 无提示复现' : ''}）
          </span>
          <p className="text-[11px] text-slate-500 mt-0.5">
            按发音顺序点选音节拼出单词（若提示超过一半音节，本步末尾会自动重测一次）
          </p>
        </div>
        <div className="flex flex-wrap gap-1">
          {queue.map((entry, idx) => {
            const k = `${entry.vocab.word}_${entry.pass}_${idx}`;
            return (
              <button
                key={k}
                type="button"
                onClick={() => {
                  setCursor(idx);
                  setPickedBlockIndices([]);
                  setCurrentHints(0);
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold transition ${
                  idx === cursor
                    ? 'bg-blue-600 text-white'
                    : completedKeys[k]
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                }`}
              >
                {entry.pass > 1 ? `↻${idx + 1}` : idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-5 sm:p-6 rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950 text-center space-y-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                playPronunciation({
                  text: currentVocab.word,
                  wordOnly: currentVocab.word,
                  rate: 0.92,
                })
              }
              className="px-3.5 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-extrabold shadow-xs"
            >
              🔊 听发音 {currentVocab.phonetic}
            </button>
            <button
              type="button"
              onClick={handleHintNextSyllable}
              disabled={isCurrentWordComplete}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold disabled:opacity-35"
            >
              💡 提示下一块音节 ({currentHints}/{Math.floor(currentVocab.syllables.length / 2)})
            </button>
          </div>
          <div className="text-base sm:text-lg font-extrabold pt-1">
            <span className="font-mono text-blue-600 dark:text-blue-400 mr-1.5">
              {currentVocab.pos}
            </span>
            {currentVocab.zh}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 py-2">
          {currentVocab.syllables.map((targetSyl, sIdx) => {
            const filled = isCurrentWordComplete ? targetSyl : assembledSyllables[sIdx];
            return (
              <React.Fragment key={`${currentVocab.word}_slot_${sIdx}`}>
                <div
                  className={`min-w-[64px] px-4 py-2.5 rounded-2xl border-2 font-mono text-base sm:text-lg font-extrabold transition ${
                    filled
                      ? isCurrentWordComplete
                        ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : 'border-blue-600 bg-blue-600/10 text-blue-700 dark:text-blue-300'
                      : 'border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-300'
                  }`}
                >
                  {filled || '___'}
                </div>
                {sIdx < currentVocab.syllables.length - 1 && (
                  <span className="text-slate-400 font-extrabold">·</span>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {!isCurrentWordComplete ? (
          <div
            data-no-lookup="true"
            className="flex flex-wrap items-center justify-center gap-2.5 pt-1"
          >
            {shuffledSyllables.map((blk, bIdx) => {
              const used = pickedBlockIndices.includes(bIdx);
              return (
                <button
                  key={`${blk.syl}_${bIdx}`}
                  type="button"
                  disabled={used}
                  onClick={() => handleTapSyllableBlock(bIdx)}
                  className={`px-5 py-2.5 rounded-2xl border-2 font-mono text-base font-extrabold transition ${
                    used
                      ? 'opacity-25 border-slate-200 dark:border-slate-800 scale-95'
                      : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-blue-600 hover:-translate-y-0.5 shadow-xs'
                  }`}
                >
                  {blk.syl}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="p-3.5 rounded-2xl bg-emerald-500/12 border border-emerald-500/30 text-xs sm:text-sm space-y-1 max-w-xl mx-auto">
            <div className="font-extrabold text-emerald-700 dark:text-emerald-300">
              🎉 音节拼装成功：{currentVocab.syllables.join(' · ')} ➔{' '}
              <LookupText text={currentVocab.word} />
            </div>
            {currentVocab.morphemeTip && (
              <div className="text-slate-700 dark:text-slate-200 leading-relaxed">
                🧬 <strong>词根词缀助记：</strong>
                <LookupText text={currentVocab.morphemeTip} />
              </div>
            )}
          </div>
        )}

        {!isCurrentWordComplete && currentVocab.morphemeTip && (
          <div className="space-y-1.5 max-w-lg mx-auto">
            <button
              type="button"
              onClick={() => setShowMorphemeTip((v) => !v)}
              className="px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:border-blue-400 transition"
            >
              {showMorphemeTip ? '🙈 隐藏词根助记' : '🧬 查看词根助记线索'}
            </button>
            {showMorphemeTip && (
              <div className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                🧬 助记线索：{currentVocab.morphemeTip}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            if (cursor > 0) {
              setCursor((c) => c - 1);
              setPickedBlockIndices([]);
              setCurrentHints(0);
            } else {
              onBackStep1();
            }
          }}
          className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold"
        >
          ← {cursor > 0 ? '上一个词' : '回看教案卡'}
        </button>

        <button
          ref={nextBtnRef}
          type="button"
          onClick={handleAdvanceNext}
          className={`px-5 py-2.5 rounded-xl text-white text-xs font-extrabold shadow-xs transition ${
            cursor + 1 < queue.length ? 'bg-blue-600' : 'bg-emerald-600'
          } ${isCurrentWordComplete ? 'ring-2 ring-blue-400/60' : 'opacity-80'}`}
        >
          {cursor + 1 < queue.length
            ? `下一个词 (${cursor + 1}/${queue.length}) →`
            : `全部拼完！进入第 3 步：主干微阅读 →`}
        </button>
      </div>
    </div>
  );
};
