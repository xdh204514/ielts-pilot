import React, { useEffect, useMemo, useState } from 'react';
import { LookupText } from '../../../components/LookupText';
import { shuffleOptions } from '../../../engine/shuffle';
import { playErrorThud, playKeyClick, playSuccessDing } from '../../../engine/soundEffects';
import type { DrillComponentProps } from './types';

function isTfngOptions(opts: readonly string[]): boolean {
  return (
    opts.length === 3 &&
    opts[0].toUpperCase() === 'TRUE' &&
    opts[1].toUpperCase() === 'FALSE' &&
    opts[2].toUpperCase() === 'NOT GIVEN'
  );
}

export const MultiQuestionDrill: React.FC<DrillComponentProps<'multi_question_passage'>> = ({
  drill,
  drillIndex,
  lessonId,
  attemptNumber = 1,
  onResult,
}) => {
  const [draftChoices, setDraftChoices] = useState<Record<string, number>>({});
  const [lockedRight, setLockedRight] = useState<Record<string, boolean>>({});
  const [attempts, setAttempts] = useState(0);
  const [status, setStatus] = useState<'answering' | 'retry' | 'solved' | 'revealed'>('answering');

  useEffect(() => {
    setDraftChoices({});
    setLockedRight({});
    setAttempts(0);
    setStatus('answering');
  }, [lessonId, drillIndex, attemptNumber]);

  const preparedQuestions = useMemo(() => {
    return drill.questions.map((q) => {
      if (isTfngOptions(q.options)) {
        return {
          ...q,
          displayOptions: q.options,
          displayCorrectIndex: q.correctIndex,
        };
      }
      const sh = shuffleOptions(
        q.options,
        q.correctIndex,
        `${lessonId}:mq:${drillIndex}:${q.qId}:att_${attemptNumber}`
      );
      return {
        ...q,
        displayOptions: sh.options,
        displayCorrectIndex: sh.correctIndex,
      };
    });
  }, [drill.questions, lessonId, drillIndex, attemptNumber]);

  const allSelected = preparedQuestions.every((q) => draftChoices[q.qId] !== undefined);
  const isFinal = status === 'solved' || status === 'revealed';

  const handleSubmit = () => {
    if (!allSelected || isFinal) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    const nextRight: Record<string, boolean> = {};
    let allOk = true;
    for (const q of preparedQuestions) {
      const ok = draftChoices[q.qId] === q.displayCorrectIndex;
      nextRight[q.qId] = ok;
      if (!ok) allOk = false;
    }
    setLockedRight(nextRight);

    if (allOk) {
      playSuccessDing();
      setStatus('solved');
      onResult({ correct: true, attempts: nextAttempts, hintsUsed: 0, revealed: false });
      return;
    }

    playErrorThud();
    if (nextAttempts >= 2) {
      setStatus('revealed');
      onResult({ correct: false, attempts: nextAttempts, hintsUsed: 0, revealed: true });
    } else {
      setStatus('retry');
      onResult({ correct: false, attempts: nextAttempts, hintsUsed: 0, revealed: false });
    }
  };

  const handleRetryWrong = () => {
    if (status !== 'retry') return;
    const kept: Record<string, number> = {};
    for (const q of preparedQuestions) {
      if (lockedRight[q.qId]) {
        kept[q.qId] = draftChoices[q.qId];
      }
    }
    setDraftChoices(kept);
    setStatus('answering');
  };

  const handleGiveUp = () => {
    if (isFinal) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    setStatus('revealed');
    onResult({ correct: false, attempts: nextAttempts, hintsUsed: 0, revealed: true });
  };

  return (
    <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span className="px-2.5 py-0.5 rounded-lg bg-emerald-600/12 text-emerald-700 dark:text-emerald-300 text-xs font-extrabold">
          微练 {drillIndex + 1} · 多段混合题型平行阅读（{drill.title}）
        </span>
      </div>

      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3 font-serif text-xs sm:text-sm leading-relaxed">
        {drill.paragraphs.map((para) => (
          <p key={para.label}>
            <strong className="inline-block px-1.5 py-0.2 mr-2 rounded bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-sans text-xs">
              [{para.label}]
            </strong>
            <LookupText text={para.text} />
          </p>
        ))}
      </div>

      <div className="space-y-3">
        {preparedQuestions.map((q, qIdx) => {
          const picked = draftChoices[q.qId];
          const isQuestionLocked =
            isFinal || status === 'retry' || Boolean(lockedRight[q.qId]);
          const qWasRight = lockedRight[q.qId];

          return (
            <div
              key={q.qId}
              className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/60 space-y-2.5 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="px-2 py-0.5 rounded bg-blue-600/10 text-blue-600 dark:text-blue-400 font-bold text-[11px]">
                  Q{qIdx + 1} · {q.qTypeLabel}
                </span>
                {status === 'retry' && (
                  <span
                    className={`font-extrabold text-[11px] ${
                      qWasRight ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {qWasRight ? '✓ 本小题正确已锁定' : '✗ 本小题有误（暂不揭晓正确项）'}
                  </span>
                )}
              </div>
              <div className="font-bold text-xs sm:text-sm"><LookupText text={q.prompt} /></div>

              <div className="space-y-1.5">
                {q.displayOptions.map((opt, oIdx) => {
                  const isChosen = picked === oIdx;
                  const isRight = q.displayCorrectIndex === oIdx;
                  let cls = 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900';

                  if (isFinal) {
                    if (isRight) {
                      cls =
                        'border-emerald-500 bg-emerald-500/12 text-emerald-800 dark:text-emerald-300 font-bold';
                    } else if (isChosen) {
                      cls = 'border-rose-500 bg-rose-500/12 text-rose-700';
                    }
                  } else if (status === 'retry') {
                    if (isChosen && qWasRight) {
                      cls =
                        'border-emerald-500 bg-emerald-500/12 text-emerald-800 dark:text-emerald-300 font-bold';
                    } else if (isChosen && !qWasRight) {
                      cls = 'border-rose-500 bg-rose-500/12 text-rose-700 font-bold';
                    }
                  } else if (isChosen) {
                    cls =
                      'border-blue-600 bg-blue-600/10 text-blue-800 dark:text-blue-300 font-bold';
                  }

                  return (
                    <button
                      key={`${q.qId}_${oIdx}`}
                      type="button"
                      disabled={isQuestionLocked}
                      onClick={() => {
                        if (isQuestionLocked) return;
                        playKeyClick();
                        setDraftChoices((prev) => ({ ...prev, [q.qId]: oIdx }));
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
            onClick={handleRetryWrong}
            className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-extrabold"
          >
            重选错误小题（剩余 1 次机会）
          </button>
        ) : (
          !isFinal && (
            <button
              type="button"
              disabled={!allSelected}
              onClick={handleSubmit}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-extrabold disabled:opacity-40"
            >
              {attempts >= 1 ? '提交第二次作答' : '锁定并核对本组阅读'}
            </button>
          )
        )}
      </div>
    </div>
  );
};
