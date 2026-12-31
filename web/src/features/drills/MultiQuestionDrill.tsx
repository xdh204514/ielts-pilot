import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, BookOpen, Check, CheckCircle2, X } from 'lucide-react';
import { HydraulicCollapse } from '../../components/FluidMotion';
import { LookupText } from '../../components/LookupText';
import { shuffleOptions } from '../../engine/shuffle';
import { playErrorThud, playKeyClick, playSuccessDing } from '../../engine/soundEffects';
import type { DrillComponentProps } from './types';

function detectPolarityMode(opts: readonly string[]): 'TFNG' | 'YNNG' | null {
  if (opts.length !== 3) return null;
  const u0 = opts[0].toUpperCase();
  const u1 = opts[1].toUpperCase();
  const u2 = opts[2].toUpperCase();
  if (u0 === 'TRUE' && u1 === 'FALSE' && u2 === 'NOT GIVEN') return 'TFNG';
  if (u0 === 'YES' && u1 === 'NO' && u2 === 'NOT GIVEN') return 'YNNG';
  return null;
}

const OPTION_KEYS = 'ABCDEFGHIJKL';
const TFNG_KEYS = ['T', 'F', 'NG'];
const YNNG_KEYS = ['Y', 'N', 'NG'];

export const MultiQuestionDrill: React.FC<DrillComponentProps<'multi_question_passage'>> = ({
  drill,
  drillIndex,
  lessonId,
  attemptNumber = 1,
  deboxed = false,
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
      if (detectPolarityMode(q.options)) {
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

  const passageWordCount = useMemo(
    () =>
      drill.paragraphs
        .map((p) => p.text)
        .join(' ')
        .trim()
        .split(/\s+/)
        .filter(Boolean).length,
    [drill.paragraphs]
  );
  const isSplitDesk = passageWordCount > 180;

  const passageBlock = (
    <div
      className={`${
        isSplitDesk ? '' : 'pb-5 border-b border-[var(--border-hairline)]'
      } space-y-3.5 font-editorial-serif text-[16.5px] sm:text-[17px] leading-[1.75] text-[var(--ink-primary)]`}
    >
      {drill.paragraphs.map((para) => (
        <p key={para.label}>
          <strong className="inline-flex items-center justify-center px-1.5 py-0.5 mr-2 rounded-md bg-[var(--surface-inset)] font-sans font-mono text-xs font-medium text-[var(--ink-secondary)] align-baseline">
            {para.label}
          </strong>
          <LookupText text={para.text} />
        </p>
      ))}
    </div>
  );

  const questionsBlock = (
    <div className="space-y-5">
      <div className="divide-y divide-[var(--border-hairline)]">
        {preparedQuestions.map((q, qIdx) => {
          const picked = draftChoices[q.qId];
          const isQuestionLocked =
            isFinal || status === 'retry' || Boolean(lockedRight[q.qId]);
          const qWasRight = lockedRight[q.qId];
          const polarityMode = detectPolarityMode(q.displayOptions);

          return (
            <div key={q.qId} className="py-5 first:pt-0 last:pb-0 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
                  Q{qIdx + 1} · {q.qTypeLabel}
                </span>
                {status === 'retry' && (
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-medium ${
                      qWasRight ? 'text-[var(--status-success)]' : 'text-[var(--status-danger)]'
                    }`}
                  >
                    {qWasRight ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        <span>本小题正确已锁定</span>
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        <span>本小题有误（暂不揭晓正确项）</span>
                      </>
                    )}
                  </span>
                )}
              </div>

              <div className="font-editorial-serif text-[16px] sm:text-[17px] leading-[1.65] text-[var(--ink-primary)]">
                <LookupText text={q.prompt} />
              </div>

              <div className="space-y-2">
                {q.displayOptions.map((opt, oIdx) => {
                  const isChosen = picked === oIdx;
                  const isRight = q.displayCorrectIndex === oIdx;
                  let rowCls =
                    'border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)]/60 text-[var(--ink-primary)]';

                  if (isFinal) {
                    if (isRight) {
                      rowCls =
                        'border-[var(--status-success)]/50 bg-[var(--status-success)]/[0.06] text-[var(--status-success)]';
                    } else if (isChosen) {
                      rowCls =
                        'border-[var(--status-danger)]/50 bg-[var(--status-danger)]/[0.06] text-[var(--status-danger)]';
                    }
                  } else if (status === 'retry') {
                    if (isChosen && qWasRight) {
                      rowCls =
                        'border-[var(--status-success)]/50 bg-[var(--status-success)]/[0.06] text-[var(--status-success)]';
                    } else if (isChosen && !qWasRight) {
                      rowCls =
                        'border-[var(--status-danger)]/50 bg-[var(--status-danger)]/[0.06] text-[var(--status-danger)]';
                    }
                  } else if (isChosen) {
                    rowCls =
                      'border-[var(--brand-text)] bg-[var(--brand-subtle)] text-[var(--ink-primary)]';
                  }

                  const keycap =
                    polarityMode === 'TFNG'
                      ? TFNG_KEYS[oIdx] || String(oIdx + 1)
                      : polarityMode === 'YNNG'
                        ? YNNG_KEYS[oIdx] || String(oIdx + 1)
                        : OPTION_KEYS[oIdx] || String(oIdx + 1);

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
                      className={`press-soft w-full min-h-[46px] px-4 py-3 rounded-[10px] border text-left flex items-start gap-3 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 ${rowCls}`}
                    >
                      <span
                        className={`mt-0.5 px-1.5 min-w-6 h-6 rounded-md text-xs font-mono font-medium inline-flex items-center justify-center shrink-0 transition-colors duration-150 ${
                          (isFinal && isRight) || (status === 'retry' && isChosen && qWasRight)
                            ? 'bg-[var(--status-success)] text-white'
                            : (isFinal && isChosen && !isRight) || (status === 'retry' && isChosen && !qWasRight)
                              ? 'bg-[var(--status-danger)] text-white'
                              : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)]'
                        }`}
                      >
                        {(isFinal && isRight) || (status === 'retry' && isChosen && qWasRight) ? (
                          <Check className="w-3.5 h-3.5 stroke-[2]" aria-hidden="true" />
                        ) : (isFinal && isChosen && !isRight) || (status === 'retry' && isChosen && !qWasRight) ? (
                          <X className="w-3.5 h-3.5 stroke-[2]" aria-hidden="true" />
                        ) : (
                          keycap
                        )}
                      </span>
                      <span className="min-w-0 flex-1 break-words text-[15px] leading-relaxed font-editorial-serif">
                        {opt}
                      </span>
                    </button>
                  );
                })}
              </div>

              <HydraulicCollapse
                open={isFinal}
                itemKey={`${lessonId}:${drillIndex}:${attemptNumber}:${q.qId}:exp`}
              >
                <div className="mt-3 border-l-2 border-[var(--brand-text)] pl-4 py-1 space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand-text)]">
                    <BookOpen className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>证据定位解析</span>
                  </div>
                  <p className="text-sm leading-relaxed text-[var(--ink-secondary)] text-pretty">
                    <LookupText text={q.explanation} />
                  </p>
                </div>
              </HydraulicCollapse>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div>
          {attempts >= 1 && !isFinal && (
            <button
              type="button"
              onClick={handleGiveUp}
              className="min-h-[40px] px-2 text-xs text-[var(--status-danger)] hover:underline font-medium"
            >
              放弃并查看解析（排入课末重练）
            </button>
          )}
        </div>

        {status === 'retry' ? (
          <button
            type="button"
            onClick={handleRetryWrong}
            className="min-h-[44px] px-5 py-2 rounded-[10px] border border-[var(--status-warning)]/50 bg-[var(--status-warning)]/[0.08] text-[var(--status-warning)] text-sm font-medium transition active:scale-[0.99]"
          >
            重选错误小题（剩余 1 次机会）
          </button>
        ) : (
          !isFinal && (
            <button
              type="button"
              disabled={!allSelected}
              onClick={handleSubmit}
              className="min-h-[44px] px-5 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] disabled:opacity-40 text-white text-sm font-medium transition active:scale-[0.99]"
            >
              {attempts >= 1 ? '提交第二次作答' : '锁定并核对本组阅读'}
            </button>
          )
        )}
      </div>
    </div>
  );

  const outerCls = deboxed
    ? 'space-y-5'
    : 'surface-card rounded-2xl p-5 sm:p-6 space-y-5';

  return (
    <div data-no-context-ai={!isFinal ? 'true' : undefined} className={outerCls}>
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
          微练 {drillIndex + 1} · 多段混合题型平行阅读（{drill.title}）
        </span>
      </div>

      {isSplitDesk ? (
        <div
          data-multi-question-split-desk="true"
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
        >
          <div className="lg:col-span-7 lg:max-h-[72dvh] lg:overflow-y-auto overscroll-contain lg:pr-2">
            {passageBlock}
          </div>
          <div className="lg:col-span-5 lg:max-h-[72dvh] lg:overflow-y-auto overscroll-contain lg:pl-1">
            {questionsBlock}
          </div>
        </div>
      ) : (
        <>
          {passageBlock}
          {questionsBlock}
        </>
      )}
    </div>
  );
};
