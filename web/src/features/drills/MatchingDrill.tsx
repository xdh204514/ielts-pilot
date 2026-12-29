import React, { useEffect, useMemo, useState } from 'react';
import { LookupText } from '../../components/LookupText';
import { stopAllAudio } from '../../engine/audioEngine';
import { stopSpriteAudio } from '../../engine/spriteAudio';
import { shuffleArray } from '../../engine/shuffle';
import { playErrorThud, playKeyClick, playSuccessDing } from '../../engine/soundEffects';
import type { DrillResult, ScaffoldedDrill } from '../../types/curriculum';
import { DrillAudioBar } from './DrillAudioBar';

type MatchingDrillUnion = Extract<ScaffoldedDrill, { kind: 'matching' | 'matching_headings' }>;

interface MatchingDrillProps {
  drill: MatchingDrillUnion;
  drillIndex: number;
  lessonId: string;
  attemptNumber?: number;
  onResult: (result: DrillResult) => void;
}

const LETTERS = 'ABCDEFGHIJKL';

export const MatchingDrill: React.FC<MatchingDrillProps> = ({
  drill,
  drillIndex,
  lessonId,
  attemptNumber = 1,
  onResult,
}) => {
  const [activeItemIdx, setActiveItemIdx] = useState(0);
  const [draftPicks, setDraftPicks] = useState<Record<number, number>>({});
  const [lockedRight, setLockedRight] = useState<Record<number, boolean>>({});
  const [attempts, setAttempts] = useState(0);
  const [status, setStatus] = useState<'answering' | 'retry' | 'solved' | 'revealed'>('answering');

  useEffect(() => {
    setActiveItemIdx(0);
    setDraftPicks({});
    setLockedRight({});
    setAttempts(0);
    setStatus('answering');
    return () => {
      stopSpriteAudio();
      stopAllAudio();
    };
  }, [lessonId, drillIndex, attemptNumber]);

  const shuffledPool = useMemo(() => {
    const tagged = drill.options.map((text, origOptIdx) => ({ text, origOptIdx }));
    const sh = shuffleArray(tagged, `${lessonId}:match:${drillIndex}:att_${attemptNumber}`).items;
    const origToDisplay = new Map<number, number>();
    sh.forEach((entry, dispIdx) => origToDisplay.set(entry.origOptIdx, dispIdx));
    return {
      displayOptions: sh.map((x) => x.text),
      expectedDisplayAnswers: drill.answer.map((origIdx) => origToDisplay.get(origIdx) ?? 0),
    };
  }, [drill.options, drill.answer, lessonId, drillIndex, attemptNumber]);

  const isFinal = status === 'solved' || status === 'revealed';
  const allPicked = drill.items.every((_, idx) => draftPicks[idx] !== undefined);
  const hasAudio = Boolean(drill.kind === 'matching' && drill.audioScript?.length);

  const handlePickOption = (dispOptIdx: number) => {
    if (isFinal || status === 'retry' || lockedRight[activeItemIdx]) return;
    playKeyClick();
    const next = { ...draftPicks, [activeItemIdx]: dispOptIdx };
    setDraftPicks(next);
    const nextUnfilled = drill.items.findIndex(
      (_, i) => i > activeItemIdx && !lockedRight[i] && next[i] === undefined
    );
    if (nextUnfilled !== -1) setActiveItemIdx(nextUnfilled);
  };

  const handleSubmit = () => {
    if (!allPicked || isFinal) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    const nextRight: Record<number, boolean> = {};
    let allOk = true;
    drill.items.forEach((_, idx) => {
      const ok = draftPicks[idx] === shuffledPool.expectedDisplayAnswers[idx];
      nextRight[idx] = ok;
      if (!ok) allOk = false;
    });
    setLockedRight(nextRight);
    const userAnswer = drill.items
      .map(
        (it, idx) =>
          `${it} -> ${draftPicks[idx] !== undefined ? shuffledPool.displayOptions[draftPicks[idx]] : '?'}`
      )
      .join(' | ');

    if (allOk) {
      playSuccessDing();
      setStatus('solved');
      onResult({ correct: true, attempts: nextAttempts, hintsUsed: 0, revealed: false, userAnswer });
      return;
    }

    playErrorThud();
    if (nextAttempts >= 2) {
      setStatus('revealed');
      onResult({ correct: false, attempts: nextAttempts, hintsUsed: 0, revealed: true, userAnswer });
    } else {
      setStatus('retry');
      onResult({ correct: false, attempts: nextAttempts, hintsUsed: 0, revealed: false, userAnswer });
    }
  };

  const handleRetry = () => {
    if (status !== 'retry') return;
    const kept: Record<number, number> = {};
    let firstWrong = -1;
    drill.items.forEach((_, idx) => {
      if (lockedRight[idx]) kept[idx] = draftPicks[idx];
      else if (firstWrong === -1) firstWrong = idx;
    });
    setDraftPicks(kept);
    if (firstWrong !== -1) setActiveItemIdx(firstWrong);
    setStatus('answering');
  };

  const handleGiveUp = () => {
    if (isFinal) return;
    const nextAttempts = attempts + 1;
    const userAnswer = drill.items
      .map(
        (it, idx) =>
          `${it} -> ${draftPicks[idx] !== undefined ? shuffledPool.displayOptions[draftPicks[idx]] : '(放弃未配)'}`
      )
      .join(' | ');
    setAttempts(nextAttempts);
    setStatus('revealed');
    onResult({ correct: false, attempts: nextAttempts, hintsUsed: 0, revealed: true, userAnswer });
  };

  return (
    <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
      <div className="space-y-2">
        <span className="inline-block px-2.5 py-0.5 rounded-lg bg-purple-600/12 text-purple-700 dark:text-purple-300 text-xs font-extrabold">
          微练 {drillIndex + 1} · {drill.title}
        </span>
        {hasAudio && drill.kind === 'matching' && (
          <DrillAudioBar
            lessonId={lessonId}
            drillIndex={drillIndex}
            audioScript={drill.audioScript}
            primaryLabel="播放讨论录音"
            allowTranscriptReveal={isFinal}
          />
        )}
      </div>

      {drill.paragraphs && drill.paragraphs.length > 0 && (
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2.5 font-serif text-xs sm:text-sm leading-relaxed">
          {drill.paragraphs.map((p) => (
            <p key={p.label}>
              <strong className="inline-block px-1.5 py-0.2 mr-2 rounded bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-sans text-xs">
                [{p.label}]
              </strong>
              <LookupText text={p.text} />
            </p>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 text-xs items-start">
        {/* Left: Items to match */}
        <div className="md:col-span-5 space-y-2">
          <div className="text-[11px] font-bold text-slate-500">1. 点选待配对题项：</div>
          {drill.items.map((itemText, idx) => {
            const pickedDisp = draftPicks[idx];
            const expDisp = shuffledPool.expectedDisplayAnswers[idx];
            const wasRight = lockedRight[idx];
            const isAct = activeItemIdx === idx && !isFinal && status !== 'retry';

            return (
              <button
                key={idx}
                type="button"
                disabled={isFinal || status === 'retry' || Boolean(wasRight)}
                onClick={() => setActiveItemIdx(idx)}
                className={`w-full p-3 rounded-xl border text-left flex items-center justify-between gap-2 transition ${
                  isAct
                    ? 'border-2 border-blue-600 bg-blue-600/10 font-extrabold'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 font-semibold'
                }`}
              >
                <span>
                  Q{idx + 1}. {itemText}
                </span>
                <span
                  className={`px-2 py-0.5 rounded font-mono font-extrabold shrink-0 ${
                    isFinal
                      ? pickedDisp === expDisp
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : 'bg-rose-500/15 text-rose-600'
                      : status === 'retry'
                        ? wasRight
                          ? 'bg-emerald-500/15 text-emerald-700'
                          : 'bg-rose-500/15 text-rose-600'
                        : pickedDisp !== undefined
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                  }`}
                >
                  {pickedDisp !== undefined ? LETTERS[pickedDisp] : '?'}
                  {isFinal && pickedDisp !== expDisp ? ` → ${LETTERS[expDisp]}` : ''}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right: Option box A-G */}
        <div className="md:col-span-7 space-y-2">
          <div className="text-[11px] font-bold text-slate-500">
            2. 为当前激活的 Q{activeItemIdx + 1} 点选对应选项：
          </div>
          {shuffledPool.displayOptions.map((optText, dispIdx) => {
            const pickedForActive = draftPicks[activeItemIdx] === dispIdx;
            return (
              <button
                key={dispIdx}
                type="button"
                disabled={isFinal || status === 'retry'}
                onClick={() => handlePickOption(dispIdx)}
                className={`w-full p-3 rounded-xl border text-left transition ${
                  pickedForActive
                    ? 'border-blue-600 bg-blue-600/10 text-blue-800 dark:text-blue-300 font-bold'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-500'
                }`}
              >
                <strong className="font-mono mr-2 text-blue-600 dark:text-blue-400">
                  [{LETTERS[dispIdx]}]
                </strong>
                {optText}
              </button>
            );
          })}
        </div>
      </div>

      {isFinal && drill.explanation && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
          💡 <LookupText text={drill.explanation} />
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div>
          {attempts >= 1 && !isFinal && (
            <button
              type="button"
              onClick={handleGiveUp}
              className="text-xs text-rose-500 hover:underline font-semibold"
            >
              放弃并查看配对解析（排入课末重练）
            </button>
          )}
        </div>
        {status === 'retry' ? (
          <button
            type="button"
            onClick={handleRetry}
            className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-extrabold"
          >
            重配错误项（暂不揭晓答案 · 剩 1 次机会）
          </button>
        ) : (
          !isFinal && (
            <button
              type="button"
              disabled={!allPicked}
              onClick={handleSubmit}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-extrabold disabled:opacity-40"
            >
              {attempts >= 1 ? '提交第二次配对' : '锁定并核对配对'}
            </button>
          )
        )}
      </div>
    </div>
  );
};
