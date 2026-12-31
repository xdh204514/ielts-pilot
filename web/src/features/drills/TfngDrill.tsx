import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  Compass,
  EyeOff,
  FileText,
  Search,
  X,
} from 'lucide-react';
import { HydraulicCollapse } from '../../components/FluidMotion';
import { LookupText } from '../../components/LookupText';
import { isSafeQuizKeyEvent } from '../../engine/quizKeyboard';
import { playErrorThud, playKeyClick, playSuccessDing } from '../../engine/soundEffects';
import {
  extractSentenceContainingWord,
  inferLookupSourceLabelFromContext,
  openGlobalWordLookup,
} from '../../engine/wordLookup';
import {
  findEvidenceTokenIndices,
  isEvidenceSelectionMatch,
  tokenizePassageWords,
} from './grading';
import type { DrillComponentProps } from './types';

function makeRange(a: number, b: number): number[] {
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  return Array.from({ length: hi - lo + 1 }, (_, idx) => lo + idx);
}

type TfngChoiceValue = 'TRUE' | 'FALSE' | 'NOT GIVEN' | 'YES' | 'NO';

const TFNG_OPTIONS: ReadonlyArray<{ value: TfngChoiceValue; keycap: string }> = [
  { value: 'TRUE', keycap: 'T' },
  { value: 'FALSE', keycap: 'F' },
  { value: 'NOT GIVEN', keycap: 'NG' },
];

const YNNG_OPTIONS: ReadonlyArray<{ value: TfngChoiceValue; keycap: string }> = [
  { value: 'YES', keycap: 'Y' },
  { value: 'NO', keycap: 'N' },
  { value: 'NOT GIVEN', keycap: 'NG' },
];

export const TfngDrill: React.FC<DrillComponentProps<'tfng_guided'>> = ({
  drill,
  drillIndex,
  lessonId,
  attemptNumber = 1,
  isActive = true,
  deboxed = false,
  onResult,
}) => {
  const tokens = useMemo(() => tokenizePassageWords(drill.passageSnippet), [drill.passageSnippet]);
  const targetIndices = useMemo(
    () => findEvidenceTokenIndices(tokens, drill.evidencePhrase),
    [tokens, drill.evidencePhrase]
  );

  // Two-click start->end OR pointer drag selection
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [anchorClickIdx, setAnchorClickIdx] = useState<number | null>(null);
  const dragStartRef = useRef<number | null>(null);
  const isDraggingRef = useRef(false);

  const [evidenceLocked, setEvidenceLocked] = useState(false);
  const [evidenceMisses, setEvidenceMisses] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [evidenceWarn, setEvidenceWarn] = useState<string | null>(null);

  const [choice, setChoice] = useState<TfngChoiceValue | null>(null);
  const [judgeAttempts, setJudgeAttempts] = useState(0);
  const [judgeStatus, setJudgeStatus] = useState<'idle' | 'retry' | 'solved' | 'revealed'>('idle');
  const [showStep1Hint, setShowStep1Hint] = useState(false);

  const isYnng = drill.mode === 'YNNG' || drill.answer === 'YES' || drill.answer === 'NO';
  const polarityOptions = isYnng ? YNNG_OPTIONS : TFNG_OPTIONS;

  useEffect(() => {
    setSelectedIndices([]);
    setAnchorClickIdx(null);
    setEvidenceLocked(false);
    setEvidenceMisses(0);
    setHintsUsed(0);
    setEvidenceWarn(null);
    setChoice(null);
    setJudgeAttempts(0);
    setJudgeStatus('idle');
    setShowStep1Hint(false);
  }, [lessonId, drillIndex, attemptNumber]);

  const handleTapWord = (idx: number) => {
    if (evidenceLocked) return;
    playKeyClick();
    setEvidenceWarn(null);
    if (anchorClickIdx === null) {
      setAnchorClickIdx(idx);
      setSelectedIndices([idx]);
    } else {
      setSelectedIndices(makeRange(anchorClickIdx, idx));
      setAnchorClickIdx(null);
    }
  };

  const handleConfirmEvidence = () => {
    if (evidenceLocked || selectedIndices.length === 0) return;
    if (isEvidenceSelectionMatch(selectedIndices, targetIndices)) {
      playSuccessDing();
      setEvidenceLocked(true);
      setEvidenceWarn(null);
      return;
    }

    playErrorThud();
    const nextMisses = evidenceMisses + 1;
    setEvidenceMisses(nextMisses);
    if (nextMisses >= 2) {
      setSelectedIndices(targetIndices);
      setEvidenceLocked(true);
      setHintsUsed((h) => h + 1);
      setEvidenceWarn('系统已为你高亮核心证据句（记使用提示 1 次，本课末尾将无提示重练一次）');
    } else {
      setEvidenceWarn('尚未覆盖与题干对应的核心证据句，请参考定位线索重新划选（还剩 1 次自主定位机会）');
    }
  };

  const isJudgeFinal = judgeStatus === 'solved' || judgeStatus === 'revealed';

  const handleSubmitTfng = (picked: TfngChoiceValue) => {
    if (!evidenceLocked || isJudgeFinal || judgeStatus === 'retry') return;
    setChoice(picked);
    const nextAttempts = judgeAttempts + 1;
    setJudgeAttempts(nextAttempts);

    if (picked === drill.answer) {
      playSuccessDing();
      setJudgeStatus('solved');
      onResult({
        correct: true,
        attempts: nextAttempts,
        hintsUsed,
        revealed: false,
      });
      return;
    }

    playErrorThud();
    if (nextAttempts >= 2) {
      setJudgeStatus('revealed');
      onResult({
        correct: false,
        attempts: nextAttempts,
        hintsUsed,
        revealed: true,
      });
    } else {
      setJudgeStatus('retry');
      onResult({
        correct: false,
        attempts: nextAttempts,
        hintsUsed,
        revealed: false,
      });
    }
  };

  const handleGiveUp = () => {
    if (isJudgeFinal) return;
    const nextAttempts = judgeAttempts + 1;
    setJudgeAttempts(nextAttempts);
    setJudgeStatus('revealed');
    onResult({
      correct: false,
      attempts: nextAttempts,
      hintsUsed,
      revealed: true,
    });
  };

  const selectedSet = useMemo(() => new Set(selectedIndices), [selectedIndices]);
  const targetSet = useMemo(() => new Set(targetIndices), [targetIndices]);

  const openTokenLookup = (tok: string, el: HTMLElement) => {
    openGlobalWordLookup(tok, el.getBoundingClientRect(), {
      contextSentence: extractSentenceContainingWord(drill.passageSnippet, tok),
      sourceLabel: inferLookupSourceLabelFromContext(el),
      forbidContextAi: !isJudgeFinal,
    });
  };

  const keyActionRef = useRef<(e: KeyboardEvent) => void>(() => {});
  keyActionRef.current = (e: KeyboardEvent) => {
    if (isJudgeFinal) return;
    if (e.key === 'Enter') {
      if (!isSafeQuizKeyEvent(e, { isEnterAction: true })) return;
      if (!evidenceLocked && selectedIndices.length > 0) {
        e.preventDefault();
        handleConfirmEvidence();
      } else if (evidenceLocked && judgeStatus === 'retry') {
        e.preventDefault();
        setChoice(null);
        setJudgeStatus('idle');
        setShowStep1Hint(false);
      }
      return;
    }
    if (!evidenceLocked || judgeStatus !== 'idle' || !isSafeQuizKeyEvent(e)) return;
    const upper = e.key.toUpperCase();
    let optIdx = -1;
    if (upper === '1' || upper === 'T' || upper === 'Y') optIdx = 0;
    else if (upper === '2' || upper === 'F' || upper === 'N') optIdx = 1;
    else if (upper === '3' || upper === 'G') optIdx = 2;
    const picked = optIdx >= 0 ? polarityOptions[optIdx]?.value : undefined;
    if (picked) {
      e.preventDefault();
      handleSubmitTfng(picked);
    }
  };

  useEffect(() => {
    if (!isActive || isJudgeFinal) return;
    const onKeyDown = (e: KeyboardEvent) => keyActionRef.current(e);
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isActive, isJudgeFinal]);

  const outerCls = deboxed
    ? 'space-y-5'
    : 'surface-card rounded-2xl p-5 sm:p-6 space-y-5';

  return (
    <div data-no-context-ai={!isJudgeFinal ? 'true' : undefined} className={outerCls}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
          微练 {drillIndex + 1} · {isYnng ? 'YNNG 观点极性两步法（YES / NO / NOT GIVEN）' : '真题两步法（1. 自主划选证据句 / 2. 逻辑极性判断）'}
        </span>
        {!evidenceLocked && (
          <span className="text-xs text-[var(--ink-muted)]">
            点首词再点尾词（或按住拖选）划出证据
          </span>
        )}
      </div>

      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-muted)]">
          <FileText className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
          <span>题干陈述</span>
        </div>
        <p className="font-editorial-serif text-[16px] sm:text-[17px] leading-[1.65] text-[var(--ink-primary)]">
          <LookupText text={drill.statement} />
        </p>
      </div>

      {drill.step1Hint && (
        <div className="space-y-2">
          {!evidenceLocked && (
            <button
              type="button"
              onClick={() => setShowStep1Hint((v) => !v)}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)] transition"
            >
              {showStep1Hint ? (
                <>
                  <EyeOff className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>隐藏定位线索</span>
                </>
              ) : (
                <>
                  <Compass className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>查看定位线索</span>
                </>
              )}
            </button>
          )}
          <HydraulicCollapse
            open={showStep1Hint || evidenceLocked}
            itemKey={`${lessonId}:${drillIndex}:${attemptNumber}:hint`}
          >
            <div className="border-l-2 border-[var(--brand-text)] pl-4 py-1 text-sm text-[var(--ink-secondary)] leading-relaxed">
              <strong className="font-semibold text-[var(--ink-primary)]">定位线索：</strong>
              {drill.step1Hint}
            </div>
          </HydraulicCollapse>
        </div>
      )}

      {/* Tokenized Evidence Highlighter (Pointer Drag + Touch Move + 2-Click Start/End) */}
      <div
        onPointerMove={(e) => {
          if (evidenceLocked || !isDraggingRef.current || dragStartRef.current === null) return;
          const el = document.elementFromPoint(e.clientX, e.clientY);
          const rawIdx = el?.getAttribute?.('data-token-idx');
          if (rawIdx !== null && rawIdx !== undefined) {
            const hovered = Number(rawIdx);
            if (hovered !== dragStartRef.current) {
              setAnchorClickIdx(null);
              setSelectedIndices(makeRange(dragStartRef.current, hovered));
            }
          }
        }}
        onPointerUp={() => {
          isDraggingRef.current = false;
          dragStartRef.current = null;
        }}
        onPointerLeave={() => {
          isDraggingRef.current = false;
          dragStartRef.current = null;
        }}
        style={{ touchAction: evidenceLocked ? 'auto' : 'none' }}
        className="p-4 sm:p-5 rounded-[10px] bg-[var(--surface-inset)]/60 font-editorial-serif text-[16.5px] sm:text-[17px] leading-[1.85] text-[var(--ink-primary)] select-none flex flex-wrap gap-x-1.5 gap-y-1"
      >
        {tokens.map((tok, idx) => {
          const isSel = selectedSet.has(idx);
          const isAnchorStart = anchorClickIdx === idx;
          const showTarget = evidenceLocked && targetSet.has(idx);
          return (
            <span
              key={`${tok}_${idx}`}
              role="button"
              tabIndex={0}
              aria-pressed={evidenceLocked ? showTarget : isSel || isAnchorStart}
              data-token-idx={idx}
              data-read-token={idx}
              onDoubleClick={(e) => {
                e.stopPropagation();
                openTokenLookup(tok, e.currentTarget);
              }}
              onPointerDown={() => {
                if (evidenceLocked) return;
                isDraggingRef.current = true;
                dragStartRef.current = idx;
              }}
              onPointerEnter={() => {
                if (evidenceLocked || !isDraggingRef.current || dragStartRef.current === null) {
                  return;
                }
                if (dragStartRef.current !== idx) {
                  setAnchorClickIdx(null);
                  setSelectedIndices(makeRange(dragStartRef.current, idx));
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  if (evidenceLocked) {
                    openTokenLookup(tok, e.currentTarget);
                  } else {
                    handleTapWord(idx);
                  }
                }
              }}
              onClick={(e) => {
                if (evidenceLocked) {
                  e.stopPropagation();
                  openTokenLookup(tok, e.currentTarget);
                  return;
                }
                handleTapWord(idx);
              }}
              className={`px-1 py-0.5 rounded-md cursor-pointer transition ${
                showTarget
                  ? 'bg-[var(--status-success)]/20 text-[var(--ink-primary)] font-semibold'
                  : isAnchorStart
                    ? 'bg-[var(--brand-primary)] text-white font-medium ring-2 ring-[var(--brand-text)]/40'
                    : isSel
                      ? 'bg-[var(--brand-subtle)] ring-1 ring-[var(--brand-text)]/40 text-[var(--ink-primary)] font-medium'
                      : 'hover:bg-[var(--surface-inset)]'
              }`}
            >
              {tok}
            </span>
          );
        })}
      </div>

      <HydraulicCollapse
        open={Boolean(evidenceWarn)}
        itemKey={`${lessonId}:${drillIndex}:${attemptNumber}:warn`}
      >
        {evidenceWarn && (
          <div className="border-l-2 border-[var(--status-warning)] pl-3.5 py-1 text-sm text-[var(--status-warning)] flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0 stroke-[1.75]" aria-hidden="true" />
            <span>{evidenceWarn}</span>
          </div>
        )}
      </HydraulicCollapse>

      {!evidenceLocked ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={selectedIndices.length === 0}
            onClick={() => {
              setSelectedIndices([]);
              setAnchorClickIdx(null);
            }}
            className="min-h-[40px] px-2 text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)] font-medium disabled:opacity-40"
          >
            清除划选
          </button>
          <button
            type="button"
            disabled={selectedIndices.length === 0}
            onClick={handleConfirmEvidence}
            className="min-h-[44px] px-5 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] disabled:opacity-40 text-white text-sm font-medium inline-flex items-center gap-2 transition active:scale-[0.99]"
          >
            <Search className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
            <span>第一步：确认锁定原文证据句 ({selectedIndices.length} 词)</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {polarityOptions.map(({ value: opt, keycap }) => {
              const chosen = choice === opt;
              const isAns = drill.answer === opt;
              let rowCls =
                'border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)]/60 text-[var(--ink-primary)]';

              if (isJudgeFinal) {
                if (isAns) {
                  rowCls =
                    'border-[var(--status-success)]/50 bg-[var(--status-success)]/[0.06] text-[var(--status-success)]';
                } else if (chosen) {
                  rowCls =
                    'border-[var(--status-danger)]/50 bg-[var(--status-danger)]/[0.06] text-[var(--status-danger)]';
                }
              } else if (judgeStatus === 'retry' && chosen) {
                rowCls =
                  'border-[var(--status-danger)]/50 bg-[var(--status-danger)]/[0.06] text-[var(--status-danger)]';
              } else if (chosen) {
                rowCls =
                  'border-[var(--brand-text)] bg-[var(--brand-subtle)] text-[var(--ink-primary)]';
              }

              return (
                <button
                  key={opt}
                  type="button"
                  disabled={isJudgeFinal || judgeStatus === 'retry'}
                  onClick={() => handleSubmitTfng(opt)}
                  className={`press-soft min-h-[48px] px-4 py-3 rounded-[10px] border text-left flex items-center gap-3 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 ${rowCls}`}
                >
                  <span
                    className={`px-1.5 min-w-6 h-6 rounded-md text-xs font-mono font-medium inline-flex items-center justify-center shrink-0 transition-colors duration-150 ${
                      isJudgeFinal && isAns
                        ? 'bg-[var(--status-success)] text-white'
                        : (isJudgeFinal && chosen && !isAns) || (judgeStatus === 'retry' && chosen)
                          ? 'bg-[var(--status-danger)] text-white'
                          : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)]'
                    }`}
                  >
                    {isJudgeFinal && isAns ? (
                      <Check className="w-3.5 h-3.5 stroke-[2]" aria-hidden="true" />
                    ) : (isJudgeFinal && chosen && !isAns) || (judgeStatus === 'retry' && chosen) ? (
                      <X className="w-3.5 h-3.5 stroke-[2]" aria-hidden="true" />
                    ) : (
                      keycap
                    )}
                  </span>
                  <span className="text-[15px] font-editorial-serif font-medium">{opt}</span>
                </button>
              );
            })}
          </div>

          <HydraulicCollapse
            open={judgeStatus === 'retry'}
            itemKey={`${lessonId}:${drillIndex}:${attemptNumber}:jretry`}
          >
            <div className="border-l-2 border-[var(--status-warning)] pl-3.5 py-1.5 flex flex-wrap items-center justify-between gap-3 text-sm text-[var(--status-warning)]">
              <div className="flex items-start gap-2">
                <AlertTriangle
                  className="w-4 h-4 mt-0.5 shrink-0 stroke-[1.75]"
                  aria-hidden="true"
                />
                <span>
                  逻辑极性判断有误（暂不揭晓答案，请重新比对证据句与题干是“直接矛盾”还是“未提及”）
                </span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleGiveUp}
                  className="min-h-[38px] px-2 text-xs text-[var(--status-danger)] hover:underline font-medium"
                >
                  查看解析
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setChoice(null);
                    setJudgeStatus('idle');
                    setShowStep1Hint(false);
                  }}
                  className="min-h-[40px] px-4 py-1.5 rounded-[10px] border border-[var(--status-warning)]/50 bg-[var(--status-warning)]/[0.08] text-[var(--status-warning)] text-xs font-medium transition"
                >
                  重判一次
                </button>
              </div>
            </div>
          </HydraulicCollapse>

          <HydraulicCollapse
            open={isJudgeFinal}
            itemKey={`${lessonId}:${drillIndex}:${attemptNumber}:jfinal`}
          >
            <div
              className={`border-l-2 pl-4 py-1 space-y-1 ${
                judgeStatus === 'solved'
                  ? 'border-[var(--status-success)]'
                  : 'border-[var(--brand-text)]'
              }`}
            >
              <div
                className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                  judgeStatus === 'solved'
                    ? 'text-[var(--status-success)]'
                    : 'text-[var(--brand-text)]'
                }`}
              >
                {judgeStatus === 'solved' ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                    <span>逻辑零脑补 · 正确答案：{drill.answer}</span>
                  </>
                ) : (
                  <>
                    <BookOpen className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                    <span>正确答案是 {drill.answer}（已排入课末重练）</span>
                  </>
                )}
              </div>
              <p className="text-sm leading-relaxed text-[var(--ink-secondary)] text-pretty">
                <LookupText text={drill.explanation} />
              </p>
            </div>
          </HydraulicCollapse>
        </div>
      )}
    </div>
  );
};
