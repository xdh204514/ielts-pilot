import React, { useEffect, useState } from 'react';
import { LookupText } from '../../../components/LookupText';
import { playErrorThud, playKeyClick, playSuccessDing } from '../../../engine/soundEffects';
import type { DrillComponentProps } from './types';

export const SvoSpotterDrill: React.FC<DrillComponentProps<'svo_spotter'>> = ({
  drill,
  drillIndex,
  lessonId,
  attemptNumber = 1,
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

  return (
    <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="px-2.5 py-0.5 rounded-lg bg-blue-600/10 text-blue-600 dark:text-blue-400 text-xs font-extrabold">
          微练 {drillIndex + 1} · 句子主干点选
        </span>
        {status === 'solved' && (
          <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">✓ 已过关</span>
        )}
      </div>

      <div className="text-xs sm:text-sm font-bold">{drill.prompt}</div>

      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 flex flex-wrap gap-2">
        {drill.tokens.map((tok, idx) => {
          const picked = pickedIndices.includes(idx);
          const isTarget = targetSet.has(idx);
          let cls =
            'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100';

          if (isLocked) {
            if (isTarget) {
              cls =
                'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 font-extrabold';
            } else if (picked) {
              cls =
                'border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300 line-through';
            }
          } else if (status === 'retry') {
            // 1st wrong submission: mark wrongly picked non-target tokens, NEVER leak unpicked target tokens
            if (picked && !isTarget) {
              cls = 'border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300 line-through';
            } else if (picked) {
              cls = 'border-blue-600 bg-blue-600 text-white font-bold shadow-xs';
            }
          } else if (picked) {
            cls = 'border-blue-600 bg-blue-600 text-white font-bold shadow-xs';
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
              className={`px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-serif transition ${cls}`}
            >
              {tok}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          {!isLocked && (
            <button
              type="button"
              onClick={() => {
                setPickedIndices([]);
                if (status === 'retry') setStatus('idle');
              }}
              className="text-xs text-slate-400 hover:text-slate-600 font-semibold"
            >
              清空重选
            </button>
          )}
          {attempts >= 1 && !isLocked && (
            <button
              type="button"
              onClick={handleGiveUp}
              className="text-xs text-rose-500 hover:underline font-semibold"
            >
              查看主干解析（排入课末重练）
            </button>
          )}
        </div>

        <button
          type="button"
          disabled={pickedIndices.length === 0 || isLocked}
          onClick={handleCheck}
          className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-extrabold disabled:opacity-40"
        >
          {attempts >= 1 && !isLocked ? '第二次核对主干' : '核对主干'}
        </button>
      </div>

      {status === 'retry' && (
        <div className="p-3 rounded-xl bg-amber-500/12 border border-amber-500/30 text-xs text-amber-900 dark:text-amber-200 font-semibold">
          ⚠️ 存在多选修饰词或漏选核心主干成分，请调整后再次核对（还剩 1 次机会，暂不揭晓答案）
        </div>
      )}

      {isLocked && (
        <div
          className={`p-3.5 rounded-xl border text-xs leading-relaxed ${
            status === 'solved'
              ? 'bg-emerald-500/10 border-emerald-500/25 text-slate-700 dark:text-slate-200'
              : 'bg-rose-500/10 border-rose-500/25 text-slate-700 dark:text-slate-200'
          }`}
        >
          <strong>{status === 'solved' ? '🎯 一眼命中脊椎骨！' : '💡 主干揭晓（已排入课末重练）：'}</strong>{' '}
          <LookupText text={drill.explanation} />
        </div>
      )}
    </div>
  );
};
