import React, { useEffect, useMemo, useRef, useState } from 'react';
import { LookupText } from '../../../components/LookupText';
import { playErrorThud, playKeyClick, playSuccessDing } from '../../../engine/soundEffects';
import { openGlobalWordLookup } from '../../../engine/wordLookup';
import {
  findEvidenceTokenIndices,
  isEvidenceSelectionMatch,
  tokenizePassageWords,
} from '../grading';
import type { DrillComponentProps } from './types';

function makeRange(a: number, b: number): number[] {
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  return Array.from({ length: hi - lo + 1 }, (_, idx) => lo + idx);
}

export const TfngDrill: React.FC<DrillComponentProps<'tfng_guided'>> = ({
  drill,
  drillIndex,
  lessonId,
  attemptNumber = 1,
  onResult,
}) => {
  const tokens = useMemo(() => tokenizePassageWords(drill.passageSnippet), [drill.passageSnippet]);
  const targetIndices = useMemo(
    () => findEvidenceTokenIndices(tokens, drill.evidencePhrase),
    [tokens, drill.evidencePhrase]
  );

  // Two-click start->end OR pointer drag selection (B3 #5 & G4)
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [anchorClickIdx, setAnchorClickIdx] = useState<number | null>(null);
  const dragStartRef = useRef<number | null>(null);
  const isDraggingRef = useRef(false);

  const [evidenceLocked, setEvidenceLocked] = useState(false);
  const [evidenceMisses, setEvidenceMisses] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [evidenceWarn, setEvidenceWarn] = useState<string | null>(null);

  const [choice, setChoice] = useState<'TRUE' | 'FALSE' | 'NOT GIVEN' | null>(null);
  const [judgeAttempts, setJudgeAttempts] = useState(0);
  const [judgeStatus, setJudgeStatus] = useState<'idle' | 'retry' | 'solved' | 'revealed'>('idle');
  const [showStep1Hint, setShowStep1Hint] = useState(false);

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
      // B3 #5: After 2 failed evidence selections, system highlights evidence and increments hintsUsed + 1
      setSelectedIndices(targetIndices);
      setEvidenceLocked(true);
      setHintsUsed((h) => h + 1);
      setEvidenceWarn('系统已为你高亮核心证据句（记使用提示 1 次，本课末尾将无提示重练一次）');
    } else {
      setEvidenceWarn('尚未覆盖与题干对应的核心证据句，请参考定位线索重新划选（还剩 1 次自主定位机会）');
    }
  };

  const isJudgeFinal = judgeStatus === 'solved' || judgeStatus === 'revealed';

  const handleSubmitTfng = (picked: 'TRUE' | 'FALSE' | 'NOT GIVEN') => {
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

  return (
    <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="px-2.5 py-0.5 rounded-lg bg-emerald-600/10 text-emerald-700 dark:text-emerald-400 text-xs font-extrabold">
          微练 {drillIndex + 1} · 真题两步法（1. 自主划选证据句 ➔ 2. 逻辑极性判断）
        </span>
        {!evidenceLocked && (
          <span className="text-[11px] text-slate-400">
            点首词再点尾词（或按住拖选）划出证据
          </span>
        )}
      </div>

      <div className="p-3.5 rounded-xl border border-blue-500/25 bg-blue-600/5 text-xs sm:text-sm font-bold">
        📝 题干陈述：<LookupText text={drill.statement} />
      </div>

      {drill.step1Hint && (
        <div className="space-y-1.5">
          {!evidenceLocked && (
            <button
              type="button"
              onClick={() => setShowStep1Hint((v) => !v)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:border-amber-400 transition"
            >
              {showStep1Hint ? '🙈 隐藏定位线索' : '🧭 查看定位线索'}
            </button>
          )}
          {(showStep1Hint || evidenceLocked) && (
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-900 dark:text-amber-200">
              🧭 <strong>定位线索：</strong>
              {drill.step1Hint}
            </div>
          )}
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
        className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm font-serif leading-loose select-none flex flex-wrap gap-x-1.5 gap-y-1"
      >
        {tokens.map((tok, idx) => {
          const isSel = selectedSet.has(idx);
          const isAnchorStart = anchorClickIdx === idx;
          const showTarget = evidenceLocked && targetSet.has(idx);
          return (
            <span
              key={`${tok}_${idx}`}
              data-token-idx={idx}
              data-read-token={idx}
              onDoubleClick={(e) => {
                e.stopPropagation();
                openGlobalWordLookup(tok, e.currentTarget.getBoundingClientRect());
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
              onClick={(e) => {
                if (evidenceLocked) {
                  e.stopPropagation();
                  openGlobalWordLookup(tok, e.currentTarget.getBoundingClientRect());
                  return;
                }
                handleTapWord(idx);
              }}
              className={`px-1 py-0.5 rounded-md cursor-pointer transition ${
                showTarget
                  ? 'bg-emerald-400/35 dark:bg-emerald-500/30 text-slate-900 dark:text-emerald-100 font-bold'
                  : isAnchorStart
                    ? 'bg-blue-600 text-white font-bold ring-2 ring-blue-400'
                    : isSel
                      ? 'bg-amber-300/75 dark:bg-amber-400/35 text-slate-900 dark:text-amber-100 font-semibold'
                      : 'hover:bg-slate-200/70 dark:hover:bg-slate-800'
              }`}
            >
              {tok}
            </span>
          );
        })}
      </div>

      {evidenceWarn && (
        <div className="p-2.5 rounded-xl bg-amber-500/12 border border-amber-500/30 text-xs text-amber-900 dark:text-amber-200 font-semibold">
          💡 {evidenceWarn}
        </div>
      )}

      {!evidenceLocked ? (
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={selectedIndices.length === 0}
            onClick={() => {
              setSelectedIndices([]);
              setAnchorClickIdx(null);
            }}
            className="text-xs text-slate-400 hover:text-slate-600 font-semibold disabled:opacity-35"
          >
            清除划选
          </button>
          <button
            type="button"
            disabled={selectedIndices.length === 0}
            onClick={handleConfirmEvidence}
            className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-extrabold shadow-xs disabled:opacity-40"
          >
            🔍 第一步：确认锁定原文证据句 ({selectedIndices.length} 词)
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-2">
            {(['TRUE', 'FALSE', 'NOT GIVEN'] as const).map((opt) => {
              const chosen = choice === opt;
              const isAns = drill.answer === opt;
              let cls = 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900';

              if (isJudgeFinal) {
                if (isAns) {
                  cls = 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300';
                } else if (chosen) {
                  cls = 'border-rose-500 bg-rose-500/15 text-rose-600';
                }
              } else if (judgeStatus === 'retry' && chosen) {
                cls = 'border-rose-500 bg-rose-500/15 text-rose-600';
              }

              return (
                <button
                  key={opt}
                  type="button"
                  disabled={isJudgeFinal || judgeStatus === 'retry'}
                  onClick={() => handleSubmitTfng(opt)}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-extrabold transition ${cls}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {judgeStatus === 'retry' && (
            <div className="p-3 rounded-xl bg-amber-500/12 border border-amber-500/30 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-900 dark:text-amber-200">
              <span>⚠️ 逻辑极性判断有误（暂不揭晓答案，请重新比对证据句与题干是“直接矛盾”还是“未提及”）</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleGiveUp}
                  className="text-rose-600 hover:underline font-semibold"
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
                  className="px-3 py-1 rounded-lg bg-amber-500 text-slate-950 font-extrabold"
                >
                  重判一次
                </button>
              </div>
            </div>
          )}

          {isJudgeFinal && (
            <div
              className={`p-3.5 rounded-xl border text-xs leading-relaxed ${
                judgeStatus === 'solved'
                  ? 'bg-emerald-500/10 border-emerald-500/25'
                  : 'bg-rose-500/10 border-rose-500/25'
              }`}
            >
              <strong>
                {judgeStatus === 'solved'
                  ? `🎯 逻辑零脑补！正确答案：${drill.answer}`
                  : `💡 正确答案是 ${drill.answer}（已排入课末重练）：`}
              </strong>{' '}
              <LookupText text={drill.explanation} />
            </div>
          )}
        </div>
      )}
    </div>
  );
};
