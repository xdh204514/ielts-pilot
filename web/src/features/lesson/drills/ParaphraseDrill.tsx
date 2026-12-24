import React, { useEffect, useMemo, useState } from 'react';
import { playPronunciation } from '../../../engine/audioEngine';
import { shuffleArray } from '../../../engine/shuffle';
import { playErrorThud, playKeyClick, playSuccessDing } from '../../../engine/soundEffects';
import type { DrillComponentProps } from './types';

export const ParaphraseDrill: React.FC<DrillComponentProps<'paraphrase_reflex'>> = ({
  drill,
  drillIndex,
  lessonId,
  attemptNumber = 1,
  onResult,
}) => {
  const [selectedStemIdx, setSelectedStemIdx] = useState<number | null>(null);
  const [matchedSet, setMatchedSet] = useState<Record<number, boolean>>({});
  const [wrongRightIdx, setWrongRightIdx] = useState<number | null>(null);
  const [attempts, setAttempts] = useState(0);

  useEffect(() => {
    setSelectedStemIdx(null);
    setMatchedSet({});
    setWrongRightIdx(null);
    setAttempts(0);
  }, [lessonId, drillIndex, attemptNumber]);

  const rightOrder = useMemo(() => {
    const items = drill.pairs.map((p, origIdx) => ({ p, origIdx }));
    return shuffleArray(items, `${lessonId}:para:${drillIndex}:att_${attemptNumber}`).items;
  }, [drill.pairs, lessonId, drillIndex, attemptNumber]);

  const maxAllowedAttempts = drill.pairs.length + 2;
  const allMatched = drill.pairs.every((_, i) => matchedSet[i]);
  const cleanTitle = (drill.title || '核心英英同义改写快反配对').replace(/538\s*\/\s*179\s*/g, '');

  return (
    <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="px-2.5 py-0.5 rounded-lg bg-amber-500/12 text-amber-700 dark:text-amber-300 text-xs font-extrabold">
          微练 {drillIndex + 1} · {cleanTitle}
        </span>
        <span className="text-[11px] font-semibold text-slate-400">
          配对尝试 {attempts} / {maxAllowedAttempts} 次内达标
          {allMatched && (
            <strong
              className={`ml-2 ${
                attempts <= maxAllowedAttempts
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-amber-600 dark:text-amber-400'
              }`}
            >
              {attempts <= maxAllowedAttempts ? '✓ 精准秒配' : '⚠️ 错配偏多，已排入课末重练'}
            </strong>
          )}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 text-xs">
        <div className="space-y-2">
          <div className="text-[11px] font-bold text-slate-400">1. 点选题干表达</div>
          {drill.pairs.map((p, idx) => {
            const done = Boolean(matchedSet[idx]);
            const active = selectedStemIdx === idx;
            return (
              <button
                key={`${p.stem}_${idx}`}
                type="button"
                disabled={done}
                onClick={() => {
                  playKeyClick();
                  setSelectedStemIdx(idx);
                  playPronunciation({ text: p.stem, rate: 1.0, accent: 'en-GB' });
                }}
                className={`w-full p-3 rounded-xl border text-left font-serif transition ${
                  done
                    ? 'border-emerald-500/30 bg-emerald-500/8 text-emerald-700 dark:text-emerald-400 opacity-65'
                    : active
                      ? 'border-2 border-blue-600 bg-blue-600/10 text-blue-700 dark:text-blue-300 font-extrabold'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 hover:border-blue-500 font-semibold'
                }`}
              >
                <div>{p.stem}</div>
                {done && <div className="text-[10px] font-sans mt-0.5">{p.zh}</div>}
              </button>
            );
          })}
        </div>

        <div className="space-y-2">
          <div className="text-[11px] font-bold text-slate-400">2. 点选原文 / 音频同义改写</div>
          {rightOrder.map(({ p, origIdx }) => {
            const done = Boolean(matchedSet[origIdx]);
            const wrong = wrongRightIdx === origIdx;
            return (
              <button
                key={`${p.paraphrase}_${origIdx}`}
                type="button"
                disabled={done}
                onClick={() => {
                  if (selectedStemIdx === null || done) return;
                  const nextAttempts = attempts + 1;
                  setAttempts(nextAttempts);

                  if (selectedStemIdx === origIdx) {
                    playSuccessDing();
                    const nextMatched = { ...matchedSet, [origIdx]: true };
                    setMatchedSet(nextMatched);
                    setSelectedStemIdx(null);
                    const finished = drill.pairs.every((_, i) => nextMatched[i]);
                    onResult({
                      correct: finished,
                      attempts: nextAttempts,
                      hintsUsed: 0,
                      revealed: false,
                    });
                  } else {
                    playErrorThud();
                    setWrongRightIdx(origIdx);
                    onResult({
                      correct: false,
                      attempts: nextAttempts,
                      hintsUsed: 0,
                      revealed: false,
                    });
                    window.setTimeout(() => setWrongRightIdx(null), 320);
                  }
                }}
                className={`w-full p-3 rounded-xl border text-left font-serif transition ${
                  done
                    ? 'border-emerald-500/30 bg-emerald-500/8 text-emerald-700 dark:text-emerald-400 opacity-65'
                    : wrong
                      ? 'border-rose-500 bg-rose-500/12 animate-shake'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 hover:border-indigo-500 font-semibold'
                }`}
              >
                <div>{p.paraphrase}</div>
                {done && <div className="text-[10px] font-sans mt-0.5">✓ {p.ruleType}</div>}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
