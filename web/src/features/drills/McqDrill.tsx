import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, BookOpen, Check, CheckCircle2, ChevronDown, FileText, X } from 'lucide-react';
import { HydraulicCollapse } from '../../components/FluidMotion';
import { LookupText } from '../../components/LookupText';
import { stopAllAudio } from '../../engine/audioEngine';
import { isSafeQuizKeyEvent, matchChoiceKeyIndex } from '../../engine/quizKeyboard';
import { stopSpriteAudio } from '../../engine/spriteAudio';
import { shuffleArray, shuffleOptions } from '../../engine/shuffle';
import { playErrorThud, playKeyClick, playSuccessDing } from '../../engine/soundEffects';
import type { AudioSpriteRef, DrillResult, ScaffoldedDrill } from '../../types/curriculum';
import type { ErrorTag } from '../../types/pack';
import { DrillAudioBar } from './DrillAudioBar';

type McqDrillUnion = Extract<ScaffoldedDrill, { kind: 'mcq_single' | 'mcq_multi' }>;

interface McqDrillProps {
  drill: McqDrillUnion;
  drillIndex: number;
  lessonId: string;
  audioSpriteRef?: AudioSpriteRef;
  attemptNumber?: number;
  isActive?: boolean;
  deboxed?: boolean;
  onResult: (result: DrillResult) => void;
}

const OPTION_KEYS = 'ABCDEFGHIJKL';

export const McqDrill: React.FC<McqDrillProps> = ({
  drill,
  drillIndex,
  lessonId,
  audioSpriteRef,
  attemptNumber = 1,
  isActive = true,
  deboxed = false,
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
        rawIndices: sh.map,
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
  const hasAudio = Boolean(
    (drill.audioScript && drill.audioScript.length > 0) || audioSpriteRef
  );

  const collectDiagnosticTagsForPicks = (): ErrorTag[] => {
    if (drill.kind !== 'mcq_single') return [];
    const tags: ErrorTag[] = [];
    preparedSingle.forEach((q, idx) => {
      const picked = singleChoices[idx];
      if (picked === undefined || picked === q.displayCorrectIndex) return;
      const rawIdx = q.rawIndices[picked];
      const diag = (q.distractorDiagnoses || []).find((d) => d.optionIndex === rawIdx);
      if (diag?.errorTag && !tags.includes(diag.errorTag)) {
        tags.push(diag.errorTag);
      }
    });
    return tags;
  };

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
    const diagnosticErrorTags = collectDiagnosticTagsForPicks();
    if (nextAttempts >= 2) {
      setStatus('revealed');
      onResult({
        correct: false,
        attempts: nextAttempts,
        hintsUsed: 0,
        revealed: true,
        userAnswer,
        ...(diagnosticErrorTags.length > 0 ? { diagnosticErrorTags } : {}),
      });
    } else {
      setStatus('retry');
      onResult({
        correct: false,
        attempts: nextAttempts,
        hintsUsed: 0,
        revealed: false,
        userAnswer,
        ...(diagnosticErrorTags.length > 0 ? { diagnosticErrorTags } : {}),
      });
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
    const diagnosticErrorTags = collectDiagnosticTagsForPicks();
    setAttempts(nextAttempts);
    setStatus('revealed');
    onResult({
      correct: false,
      attempts: nextAttempts,
      hintsUsed: 0,
      revealed: true,
      userAnswer,
      ...(diagnosticErrorTags.length > 0 ? { diagnosticErrorTags } : {}),
    });
  };

  const keyActionRef = useRef<(e: KeyboardEvent) => void>(() => {});
  keyActionRef.current = (e: KeyboardEvent) => {
    if (isFinal) return;
    if (e.key === 'Enter') {
      if (!isSafeQuizKeyEvent(e, { isEnterAction: true })) return;
      if (status === 'retry') {
        e.preventDefault();
        handleRetry();
      } else if (status === 'answering' && canSubmit) {
        e.preventDefault();
        handleSubmit();
      }
      return;
    }
    if (status !== 'answering' || !isSafeQuizKeyEvent(e)) return;
    if (drill.kind === 'mcq_single') {
      const unansweredIdx = preparedSingle.findIndex(
        (_, qIdx) => !singleLockedRight[qIdx] && singleChoices[qIdx] === undefined
      );
      const targetQIdx =
        unansweredIdx >= 0
          ? unansweredIdx
          : preparedSingle.findIndex((_, qIdx) => !singleLockedRight[qIdx]);
      if (targetQIdx < 0) return;
      const optIdx = matchChoiceKeyIndex(e.key, preparedSingle[targetQIdx].displayOptions.length);
      if (optIdx < 0) return;
      e.preventDefault();
      playKeyClick();
      setSingleChoices((prev) => ({ ...prev, [targetQIdx]: optIdx }));
    } else if (preparedMulti) {
      const optIdx = matchChoiceKeyIndex(e.key, preparedMulti.options.length);
      if (optIdx < 0) return;
      e.preventDefault();
      playKeyClick();
      setMultiPicked((prev) => {
        if (prev.includes(optIdx)) return prev.filter((x) => x !== optIdx);
        if (prev.length >= drill.choose) return [...prev.slice(1), optIdx];
        return [...prev, optIdx];
      });
    }
  };

  useEffect(() => {
    if (!isActive || isFinal) return;
    const onKeyDown = (e: KeyboardEvent) => keyActionRef.current(e);
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isActive, isFinal]);

  const outerCls = deboxed
    ? 'space-y-5'
    : 'surface-card rounded-2xl p-5 sm:p-6 space-y-5';

  return (
    <div data-no-context-ai={!isFinal ? 'true' : undefined} className={outerCls}>
      <div className="space-y-3">
        <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
          微练 {drillIndex + 1} · {drill.title}
        </span>
        {hasAudio && (
          <DrillAudioBar
            lessonId={lessonId}
            drillIndex={drillIndex}
            audioSpriteRef={audioSpriteRef}
            audioScript={drill.audioScript}
            primaryLabel="播放多人对话"
            allowTranscriptReveal={isFinal}
          />
        )}
      </div>

      {(!hasAudio || isFinal) && drill.passage && (
        <div className="pb-5 border-b border-[var(--border-hairline)] font-editorial-serif text-[16.5px] sm:text-[17px] leading-[1.75] text-[var(--ink-primary)]">
          <LookupText text={drill.passage} />
        </div>
      )}

      {drill.kind === 'mcq_single' ? (
        <div className="divide-y divide-[var(--border-hairline)]">
          {preparedSingle.map((q, qIdx) => {
            const picked = singleChoices[qIdx];
            const wasRight = singleLockedRight[qIdx];
            const locked = isFinal || status === 'retry' || Boolean(wasRight);

            return (
              <div key={qIdx} className="py-5 first:pt-0 last:pb-0 space-y-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="font-editorial-serif text-[16px] sm:text-[17px] leading-[1.65] text-[var(--ink-primary)]">
                    <span className="font-sans font-mono text-xs font-medium text-[var(--ink-muted)] mr-2">
                      Q{qIdx + 1}.
                    </span>
                    <LookupText text={q.prompt} />
                  </div>
                  {status === 'retry' && (
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-medium shrink-0 ${
                        wasRight ? 'text-[var(--status-success)]' : 'text-[var(--status-danger)]'
                      }`}
                    >
                      {wasRight ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                          <span>已锁定</span>
                        </>
                      ) : (
                        <>
                          <AlertTriangle className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                          <span>有误（暂不揭晓）</span>
                        </>
                      )}
                    </span>
                  )}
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
                      if (isChosen && wasRight) {
                        rowCls =
                          'border-[var(--status-success)]/50 bg-[var(--status-success)]/[0.06] text-[var(--status-success)]';
                      } else if (isChosen) {
                        rowCls =
                          'border-[var(--status-danger)]/50 bg-[var(--status-danger)]/[0.06] text-[var(--status-danger)]';
                      }
                    } else if (isChosen) {
                      rowCls =
                        'border-[var(--brand-text)] bg-[var(--brand-subtle)] text-[var(--ink-primary)]';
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
                        className={`press-soft w-full min-h-[48px] px-4 py-3 rounded-[10px] border text-left flex items-start gap-3 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 ${rowCls}`}
                      >
                        <span
                          className={`mt-0.5 w-6 h-6 rounded-md text-xs font-mono font-medium inline-flex items-center justify-center shrink-0 transition-colors duration-150 ${
                            (isFinal && isRight) || (status === 'retry' && isChosen && wasRight)
                              ? 'bg-[var(--status-success)] text-white'
                              : (isFinal && isChosen && !isRight) || (status === 'retry' && isChosen && !wasRight)
                                ? 'bg-[var(--status-danger)] text-white'
                                : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)]'
                          }`}
                        >
                          {(isFinal && isRight) || (status === 'retry' && isChosen && wasRight) ? (
                            <Check className="w-3.5 h-3.5 stroke-[2]" aria-hidden="true" />
                          ) : (isFinal && isChosen && !isRight) || (status === 'retry' && isChosen && !wasRight) ? (
                            <X className="w-3.5 h-3.5 stroke-[2]" aria-hidden="true" />
                          ) : (
                            OPTION_KEYS[oIdx] || oIdx + 1
                          )}
                        </span>
                        <span className="min-w-0 flex-1 break-words text-[15px] leading-relaxed font-editorial-serif">
                          {opt}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {(() => {
                  const rawPickedIdx = picked !== undefined ? q.rawIndices[picked] : undefined;
                  const matchedDiag =
                    (status === 'retry' || isFinal) &&
                    picked !== undefined &&
                    picked !== q.displayCorrectIndex &&
                    rawPickedIdx !== undefined
                      ? (q.distractorDiagnoses || []).find((d) => d.optionIndex === rawPickedIdx)
                      : undefined;
                  return (
                    <HydraulicCollapse
                      open={Boolean(matchedDiag)}
                      itemKey={`${lessonId}:${drillIndex}:${attemptNumber}:q${qIdx}:diag`}
                    >
                      {matchedDiag && (
                        <div
                          data-mcq-option-diagnosis={qIdx}
                          className="mt-3 border-l-2 border-[var(--status-danger)] pl-4 py-1 space-y-1"
                        >
                          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--status-danger)]">
                            <AlertTriangle className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                            <span>错选干扰项病因诊断</span>
                          </div>
                          <p className="text-sm leading-relaxed text-[var(--ink-primary)] text-pretty">
                            <LookupText text={matchedDiag.diagnosisZh} />
                          </p>
                        </div>
                      )}
                    </HydraulicCollapse>
                  );
                })()}

                <HydraulicCollapse
                  open={isFinal}
                  itemKey={`${lessonId}:${drillIndex}:${attemptNumber}:q${qIdx}:exp`}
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
      ) : (
        preparedMulti && (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="font-editorial-serif text-[16px] sm:text-[17px] leading-[1.65] text-[var(--ink-primary)]">
                <LookupText text={drill.prompt} />
              </div>
              <span className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-xs font-mono font-medium text-[var(--ink-secondary)] shrink-0">
                已选 {multiPicked.length} / {drill.choose} 项
              </span>
            </div>

            <div className="space-y-2">
              {preparedMulti.options.map((opt, oIdx) => {
                const isChosen = multiPicked.includes(oIdx);
                const isRight = preparedMulti.correctSet.has(oIdx);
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
                } else if (status === 'retry' && isChosen) {
                  rowCls =
                    'border-[var(--status-warning)]/50 bg-[var(--status-warning)]/[0.06] text-[var(--status-warning)]';
                } else if (isChosen) {
                  rowCls =
                    'border-[var(--brand-text)] bg-[var(--brand-subtle)] text-[var(--ink-primary)]';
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
                    className={`press-soft w-full min-h-[48px] px-4 py-3 rounded-[10px] border text-left flex items-start gap-3 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 ${rowCls}`}
                  >
                    <span
                      className={`mt-0.5 w-6 h-6 rounded-md text-xs font-mono font-medium inline-flex items-center justify-center shrink-0 transition-colors duration-150 ${
                        isFinal && isRight
                          ? 'bg-[var(--status-success)] text-white'
                          : isFinal && isChosen && !isRight
                            ? 'bg-[var(--status-danger)] text-white'
                            : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)]'
                      }`}
                    >
                      {isFinal && isRight ? (
                        <Check className="w-3.5 h-3.5 stroke-[2]" aria-hidden="true" />
                      ) : isFinal && isChosen && !isRight ? (
                        <X className="w-3.5 h-3.5 stroke-[2]" aria-hidden="true" />
                      ) : (
                        OPTION_KEYS[oIdx] || oIdx + 1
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
              open={status === 'retry'}
              itemKey={`${lessonId}:${drillIndex}:${attemptNumber}:multi_retry`}
            >
              <div className="border-l-2 border-[var(--status-warning)] pl-3.5 py-1 text-sm text-[var(--status-warning)] flex items-start gap-2">
                <AlertTriangle
                  className="w-4 h-4 mt-0.5 shrink-0 stroke-[1.75]"
                  aria-hidden="true"
                />
                <span>
                  多选组合未全对（暂不揭晓正确项），请重听对话排除转折否定干扰项。
                </span>
              </div>
            </HydraulicCollapse>
            <HydraulicCollapse
              open={Boolean(isFinal && drill.explanation)}
              itemKey={`${lessonId}:${drillIndex}:${attemptNumber}:multi_exp`}
            >
              {drill.explanation && (
                <div className="border-l-2 border-[var(--brand-text)] pl-4 py-1 space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand-text)]">
                    <BookOpen className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>证据定位解析</span>
                  </div>
                  <p className="text-sm leading-relaxed text-[var(--ink-secondary)] text-pretty">
                    <LookupText text={drill.explanation} />
                  </p>
                </div>
              )}
            </HydraulicCollapse>
          </div>
        )
      )}

      <HydraulicCollapse
        open={Boolean(isFinal && drill.audioScript)}
        itemKey={`${lessonId}:${drillIndex}:${attemptNumber}:script`}
      >
        {drill.audioScript && (
          <details className="group pt-4 border-t border-[var(--border-hairline)]">
            <summary className="list-none inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer select-none [&::-webkit-details-marker]:hidden">
              <FileText className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>查看对话录音原文（核对转折与同义改写）</span>
              <ChevronDown
                className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-muted)] transition-transform duration-[230ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>
            <div className="mt-3 border-l-2 border-[var(--brand-text)] pl-4 py-1 space-y-2 font-editorial-serif text-[15.5px] leading-[1.7] text-[var(--ink-primary)]">
              {drill.audioScript.map((line, i) => (
                <p key={i}>
                  <strong className="font-sans text-xs font-mono font-semibold text-[var(--ink-secondary)] mr-2">
                    Speaker {line.speaker}:
                  </strong>
                  <LookupText text={line.text} />
                </p>
              ))}
            </div>
          </details>
        )}
      </HydraulicCollapse>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div>
          {attempts >= 1 && !isFinal && (
            <button
              type="button"
              onClick={handleGiveUp}
              className="min-h-[40px] px-2 text-xs font-medium text-[var(--status-danger)] hover:underline"
            >
              放弃并查看解析（排入课末重练）
            </button>
          )}
        </div>
        {status === 'retry' ? (
          <button
            type="button"
            onClick={handleRetry}
            className="min-h-[44px] px-5 py-2 rounded-[10px] border border-[var(--status-warning)]/50 bg-[var(--status-warning)]/[0.08] text-[var(--status-warning)] text-sm font-medium transition active:scale-[0.99]"
          >
            重选错误项（剩 1 次机会）
          </button>
        ) : (
          !isFinal && (
            <button
              type="button"
              disabled={!canSubmit}
              onClick={handleSubmit}
              className="min-h-[44px] px-5 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] disabled:opacity-40 text-white text-sm font-medium transition active:scale-[0.99]"
            >
              {attempts >= 1 ? '提交第二次选择' : '锁定并提交答案'}
            </button>
          )
        )}
      </div>
    </div>
  );
};
