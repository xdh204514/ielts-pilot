import React, { useEffect, useState } from 'react';
import { AlertTriangle, Check, CheckCircle2, Lightbulb } from 'lucide-react';
import { HydraulicCollapse } from '../../components/FluidMotion';
import { LookupText } from '../../components/LookupText';
import { playErrorThud, playKeyClick, playSuccessDing } from '../../engine/soundEffects';
import type { DrillComponentProps } from './types';

export const SvoSpotterDrill: React.FC<DrillComponentProps<'svo_spotter'>> = ({
  drill,
  drillIndex,
  lessonId,
  attemptNumber = 1,
  deboxed = false,
  onResult,
}) => {
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [attempts, setAttempts] = useState(0);
  const [status, setStatus] = useState<'idle' | 'retry' | 'solved' | 'revealed'>('idle');

  useEffect(() => {
    setPickedIndices([]);
    setAttempts(0);
    setStatus('idle');
  }, [lessonId, drillIndex, attemptNumber]);

  const targetSet = new Set(drill.targetIndices);
  const isLocked = status === 'solved' || status === 'revealed';

  const handleCheck = () => {
    if (isLocked || pickedIndices.length === 0) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    const isExact =
      pickedIndices.length === drill.targetIndices.length &&
      pickedIndices.every((idx) => targetSet.has(idx));

    if (isExact) {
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

  const handleGiveUp = () => {
    if (isLocked) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    setStatus('revealed');
    onResult({ correct: false, attempts: nextAttempts, hintsUsed: 0, revealed: true });
  };

  const outerCls = deboxed
    ? 'space-y-5'
    : 'p-5 sm:p-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] shadow-[var(--shadow-card)] space-y-5';

  return (
    <div data-no-context-ai={!isLocked ? 'true' : undefined} className={outerCls}>
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
          微练 {drillIndex + 1} · 句子主干点选
        </span>
        {status === 'solved' && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--status-success)]">
            <Check className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            <span>已过关</span>
          </span>
        )}
      </div>

      <div className="text-[15px] sm:text-[16px] font-medium text-[var(--ink-primary)] leading-relaxed">
        {drill.prompt}
      </div>

      <div className="pt-3 border-t border-[var(--border-hairline)] flex flex-wrap gap-2.5">
        {drill.tokens.map((tok, idx) => {
          const picked = pickedIndices.includes(idx);
          const isTarget = targetSet.has(idx);
          let cls =
            'border-[var(--border-strong)] bg-[var(--surface-card)] hover:border-[var(--brand-text)] text-[var(--ink-primary)]';

          if (isLocked) {
            if (isTarget) {
              cls =
                'border-[var(--status-success)] bg-[var(--surface-inset)] text-[var(--status-success)] font-medium';
            } else if (picked) {
              cls =
                'border-[var(--status-danger)] bg-[var(--surface-inset)] text-[var(--status-danger)] line-through';
            }
          } else if (status === 'retry') {
            // 1st wrong submission: mark wrongly picked non-target tokens, NEVER leak unpicked target tokens
            if (picked && !isTarget) {
              cls = 'border-[var(--status-danger)] bg-[var(--surface-inset)] text-[var(--status-danger)] line-through';
            } else if (picked) {
              cls = 'border-[var(--brand-text)] bg-[var(--brand-subtle)] text-[var(--ink-primary)] font-medium';
            }
          } else if (picked) {
            cls = 'border-[var(--brand-text)] bg-[var(--brand-subtle)] text-[var(--ink-primary)] font-medium';
          }

          return (
            <button
              key={`${tok}_${idx}`}
              type="button"
              disabled={isLocked}
              onClick={() => {
                if (isLocked) return;
                playKeyClick();
                if (status === 'retry') setStatus('idle');
                setPickedIndices((prev) =>
                  prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]
                );
              }}
              className={`min-h-[42px] px-3.5 py-2 rounded-[10px] border font-editorial-serif text-[15.5px] transition active:scale-[0.99] ${cls}`}
            >
              {tok}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-3">
          {!isLocked && (
            <button
              type="button"
              onClick={() => {
                setPickedIndices([]);
                if (status === 'retry') setStatus('idle');
              }}
              className="min-h-[40px] px-2 text-xs text-[var(--ink-muted)] hover:text-[var(--ink-primary)] font-medium transition"
            >
              清空重选
            </button>
          )}
          {attempts >= 1 && !isLocked && (
            <button
              type="button"
              onClick={handleGiveUp}
              className="min-h-[40px] px-1 text-xs text-[var(--status-danger)] hover:underline font-medium"
            >
              查看主干解析（排入课末重练）
            </button>
          )}
        </div>

        <button
          type="button"
          disabled={pickedIndices.length === 0 || isLocked}
          onClick={handleCheck}
          className="min-h-[44px] px-5 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium disabled:opacity-45 transition"
        >
          {attempts >= 1 && !isLocked ? '第二次核对主干' : '核对主干'}
        </button>
      </div>

      <HydraulicCollapse
        open={status === 'retry'}
        itemKey={`${lessonId}:${drillIndex}:${attemptNumber}:retry`}
      >
        <div className="border-l-2 border-[var(--status-warning)] pl-3.5 py-1 text-sm text-[var(--status-warning)] font-medium flex items-start gap-2 leading-relaxed">
          <AlertTriangle className="w-4 h-4 stroke-[1.75] shrink-0 mt-0.5" aria-hidden="true" />
          <span>存在多选修饰词或漏选核心主干成分，请调整后再次核对（还剩 1 次机会，暂不揭晓答案）</span>
        </div>
      </HydraulicCollapse>

      <HydraulicCollapse
        open={isLocked}
        itemKey={`${lessonId}:${drillIndex}:${attemptNumber}:final`}
      >
        <div
          className={`border-l-2 pl-4 py-1 text-sm leading-relaxed flex items-start gap-2 ${
            status === 'solved'
              ? 'border-[var(--status-success)] text-[var(--ink-secondary)]'
              : 'border-[var(--status-danger)] text-[var(--ink-secondary)]'
          }`}
        >
          {status === 'solved' ? (
            <CheckCircle2 className="w-4 h-4 stroke-[1.75] shrink-0 mt-0.5 text-[var(--status-success)]" aria-hidden="true" />
          ) : (
            <Lightbulb className="w-4 h-4 stroke-[1.75] shrink-0 mt-0.5 text-[var(--status-danger)]" aria-hidden="true" />
          )}
          <div>
            <span
              className={`font-medium mr-1.5 ${
                status === 'solved' ? 'text-[var(--status-success)]' : 'text-[var(--status-danger)]'
              }`}
            >
              {status === 'solved' ? '一眼命中脊椎骨：' : '主干揭晓（已排入课末重练）：'}
            </span>
            <span className="font-editorial-serif text-[16px] text-[var(--ink-primary)]">
              <LookupText text={drill.explanation} />
            </span>
          </div>
        </div>
      </HydraulicCollapse>
    </div>
  );
};
