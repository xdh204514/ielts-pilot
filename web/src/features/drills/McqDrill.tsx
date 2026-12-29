import React, { useEffect, useMemo, useState } from 'react';
import { LookupText } from '../../components/LookupText';
import { stopAllAudio } from '../../engine/audioEngine';
import { stopSpriteAudio } from '../../engine/spriteAudio';
import { shuffleArray, shuffleOptions } from '../../engine/shuffle';
import { playErrorThud, playKeyClick, playSuccessDing } from '../../engine/soundEffects';
import type { DrillResult, ScaffoldedDrill } from '../../types/curriculum';
import { DrillAudioBar } from './DrillAudioBar';

type McqDrillUnion = Extract<ScaffoldedDrill, { kind: 'mcq_single' | 'mcq_multi' }>;

interface McqDrillProps {
  drill: McqDrillUnion;
  drillIndex: number;
  lessonId: string;
  attemptNumber?: number;
  onResult: (result: DrillResult) => void;
}

export const McqDrill: React.FC<McqDrillProps> = ({
  drill,
  drillIndex,
  lessonId,
  attemptNumber = 1,
  onResult,
}) => {
  const [singleChoices, setSingleChoices] = useState<Record<number, number>>({});
  const [singleLockedRight, setSingleLockedRight] = useState<Record<number, boolean>>({});
  const [multiPicked, setMultiPicked] = useState<number[]>([]);
  const [attempts, setAttempts] = useState(0);
  const [status, setStatus] = useState<'answering' | 'retry' | 'solved' | 'revealed'>('answering');

  useEffect(() => {
    setSingleChoices({});
    setSingleLockedRight({});
    setMultiPicked([]);
    setAttempts(0);
    setStatus('answering');
    return () => {
      stopSpriteAudio();
      stopAllAudio();
    };
  }, [lessonId, drillIndex, attemptNumber]);

  const preparedSingle = useMemo(() => {
    if (drill.kind !== 'mcq_single') return [];
    return drill.questions.map((q, qIdx) => {
      const sh = shuffleOptions(
        q.options,
        q.correctIndex,
        `${lessonId}:mcq1:${drillIndex}:${qIdx}:att_${attemptNumber}`
      );
      return {
        ...q,
        displayOptions: sh.options,
        displayCorrectIndex: sh.correctIndex,
      };
    });
  }, [drill, lessonId, drillIndex, attemptNumber]);

  const preparedMulti = useMemo(() => {
    if (drill.kind !== 'mcq_multi') return null;
    const correctSet = new Set(drill.correctIndices);
    const tagged = drill.options.map((text, origIdx) => ({
      text,
      isCorrect: correctSet.has(origIdx),
    }));
    const sh = shuffleArray(tagged, `${lessonId}:mcqm:${drillIndex}:att_${attemptNumber}`).items;
    const displayCorrectSet = new Set<number>();
    sh.forEach((item, idx) => {
      if (item.isCorrect) displayCorrectSet.add(idx);
    });
    return {
      options: sh.map((x) => x.text),
      correctSet: displayCorrectSet,
    };
  }, [drill, lessonId, drillIndex, attemptNumber]);

  const isFinal = status === 'solved' || status === 'revealed';
  const hasAudio = Boolean(drill.audioScript && drill.audioScript.length > 0);

  const canSubmit =
    drill.kind === 'mcq_single'
      ? preparedSingle.every((_, idx) => singleChoices[idx] !== undefined)
      : multiPicked.length === drill.choose;

  const handleSubmit = () => {
    if (!canSubmit || isFinal) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    let allOk = true;
    let userAnswer = '';
    if (drill.kind === 'mcq_single') {
      const nextRight: Record<number, boolean> = {};
      userAnswer = preparedSingle
        .map((q, idx) => q.displayOptions[singleChoices[idx]] || '?')
        .join(' | ');
      preparedSingle.forEach((q, idx) => {
        const ok = singleChoices[idx] === q.displayCorrectIndex;
        nextRight[idx] = ok;
        if (!ok) allOk = false;
      });
      setSingleLockedRight(nextRight);
    } else if (preparedMulti) {
      userAnswer = multiPicked.map((idx) => preparedMulti.options[idx] || '?').join(' + ');
      allOk =
        multiPicked.length === drill.choose &&
        multiPicked.every((idx) => preparedMulti.correctSet.has(idx));
    }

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
    if (drill.kind === 'mcq_single') {
      const kept: Record<number, number> = {};
      preparedSingle.forEach((_, idx) => {
        if (singleLockedRight[idx]) kept[idx] = singleChoices[idx];
      });
      setSingleChoices(kept);
    } else {
      setMultiPicked([]);
    }
    setStatus('answering');
  };

  const handleGiveUp = () => {
    if (isFinal) return;
    const nextAttempts = attempts + 1;
    const userAnswer =
      drill.kind === 'mcq_single'
        ? preparedSingle
            .map((q, idx) => q.displayOptions[singleChoices[idx]] || '(放弃未选)')
            .join(' | ')
        : (preparedMulti
            ? multiPicked.map((idx) => preparedMulti.options[idx] || '?').join(' + ')
            : '') || '(放弃未选)';
    setAttempts(nextAttempts);
    setStatus('revealed');
    onResult({ correct: false, attempts: nextAttempts, hintsUsed: 0, revealed: true, userAnswer });
  };

  return (
    <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
      <div className="space-y-2">
        <span className="inline-block px-2.5 py-0.5 rounded-lg bg-blue-600/12 text-blue-700 dark:text-blue-300 text-xs font-extrabold">
          微练 {drillIndex + 1} · {drill.title}
        </span>
        {hasAudio && (
          <DrillAudioBar
            lessonId={lessonId}
            drillIndex={drillIndex}
            audioScript={drill.audioScript}
            primaryLabel="播放多人对话"
            allowTranscriptReveal={isFinal}
          />
        )}
      </div>

      {drill.passage && (
        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-serif text-xs sm:text-sm leading-relaxed">
          {drill.passage}
        </div>
      )}

      {drill.kind === 'mcq_single' ? (
        <div className="space-y-3 text-xs">
          {preparedSingle.map((q, qIdx) => {
            const picked = singleChoices[qIdx];
            const wasRight = singleLockedRight[qIdx];
            const locked = isFinal || status === 'retry' || Boolean(wasRight);

            return (
              <div
                key={qIdx}
                className="p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/60 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-xs sm:text-sm">
                    Q{qIdx + 1}. <LookupText text={q.prompt} />
                  </span>
                  {status === 'retry' && (
                    <span className={`font-extrabold ${wasRight ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {wasRight ? '✓ 已锁定' : '✗ 有误（暂不揭晓）'}
                    </span>
                  )}
                </div>
                <div className="space-y-1.5">
                  {q.displayOptions.map((opt, oIdx) => {
                    const isChosen = picked === oIdx;
                    const isRight = q.displayCorrectIndex === oIdx;
                    let cls = 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900';
                    if (isFinal) {
                      if (isRight) cls = 'border-emerald-500 bg-emerald-500/12 text-emerald-800 dark:text-emerald-300 font-bold';
                      else if (isChosen) cls = 'border-rose-500 bg-rose-500/12 text-rose-700';
                    } else if (status === 'retry') {
                      if (isChosen && wasRight) cls = 'border-emerald-500 bg-emerald-500/12 text-emerald-800 font-bold';
                      else if (isChosen) cls = 'border-rose-500 bg-rose-500/12 text-rose-700 font-bold';
                    } else if (isChosen) {
                      cls = 'border-blue-600 bg-blue-600/10 text-blue-800 dark:text-blue-300 font-bold';
                    }

                    return (
                      <button
                        key={oIdx}
                        type="button"
                        disabled={locked}
                        onClick={() => {
                          if (locked) return;
                          playKeyClick();
                          setSingleChoices((prev) => ({ ...prev, [qIdx]: oIdx }));
                        }}
                        className={`w-full p-2.5 rounded-lg border text-left transition ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {isFinal && (
                  <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-slate-700 dark:text-slate-200 leading-relaxed">
                    💡 <LookupText text={q.explanation} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        preparedMulti && (
          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <div className="font-bold text-xs sm:text-sm"><LookupText text={drill.prompt} /></div>
              <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 font-extrabold shrink-0">
                已选 {multiPicked.length} / {drill.choose} 项
              </span>
            </div>

            <div className="space-y-1.5">
              {preparedMulti.options.map((opt, oIdx) => {
                const isChosen = multiPicked.includes(oIdx);
                const isRight = preparedMulti.correctSet.has(oIdx);
                let cls = 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950';
                if (isFinal) {
                  if (isRight) cls = 'border-emerald-500 bg-emerald-500/12 text-emerald-800 dark:text-emerald-300 font-bold';
                  else if (isChosen) cls = 'border-rose-500 bg-rose-500/12 text-rose-700';
                } else if (status === 'retry' && isChosen) {
                  cls = 'border-amber-500 bg-amber-500/12 text-amber-800 dark:text-amber-300 font-bold';
                } else if (isChosen) {
                  cls = 'border-blue-600 bg-blue-600/10 text-blue-800 dark:text-blue-300 font-bold';
                }

                return (
                  <button
                    key={oIdx}
                    type="button"
                    disabled={isFinal || status === 'retry'}
                    onClick={() => {
                      playKeyClick();
                      setMultiPicked((prev) => {
                        if (prev.includes(oIdx)) return prev.filter((x) => x !== oIdx);
                        if (prev.length >= drill.choose) return [...prev.slice(1), oIdx];
                        return [...prev, oIdx];
                      });
                    }}
                    className={`w-full p-3 rounded-xl border text-left transition ${cls}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {status === 'retry' && (
              <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-700 dark:text-rose-300 font-semibold">
                多选组合未全对（暂不揭晓正确项），请重听对话排除转折否定干扰项！
              </div>
            )}
            {isFinal && drill.explanation && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-slate-700 dark:text-slate-200 leading-relaxed">
                💡 <LookupText text={drill.explanation} />
              </div>
            )}
          </div>
        )
      )}

      {isFinal && drill.audioScript && (
        <details className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs">
          <summary className="font-bold cursor-pointer">📜 查看对话录音原文（核对转折与同义改写）</summary>
          <div className="mt-2 space-y-1 font-serif text-slate-600 dark:text-slate-300">
            {drill.audioScript.map((line, i) => (
              <p key={i}>
                <strong className="font-sans">Speaker {line.speaker}:</strong>{' '}
                <LookupText text={line.text} />
              </p>
            ))}
          </div>
        </details>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div>
          {attempts >= 1 && !isFinal && (
            <button
              type="button"
              onClick={handleGiveUp}
              className="text-xs text-rose-500 hover:underline font-semibold"
            >
              放弃并查看解析（排入课末重练）
            </button>
          )}
        </div>
        {status === 'retry' ? (
          <button
            type="button"
            onClick={handleRetry}
            className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-extrabold"
          >
            重选错误项（剩 1 次机会）
          </button>
        ) : (
          !isFinal && (
            <button
              type="button"
              disabled={!canSubmit}
              onClick={handleSubmit}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-extrabold disabled:opacity-40"
            >
              {attempts >= 1 ? '提交第二次选择' : '锁定并提交答案'}
            </button>
          )
        )}
      </div>
    </div>
  );
};
