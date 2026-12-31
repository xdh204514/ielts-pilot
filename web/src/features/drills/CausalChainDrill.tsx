import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, ArrowRight, CheckCircle2, Lightbulb, Lock, Volume2 } from 'lucide-react';
import { HydraulicCollapse } from '../../components/FluidMotion';
import { LookupText } from '../../components/LookupText';
import { playPronunciation } from '../../engine/audioEngine';
import { shuffleArray } from '../../engine/shuffle';
import { playErrorThud, playKeyClick, playSuccessDing } from '../../engine/soundEffects';
import type { DrillComponentProps } from './types';

export const CausalChainDrill: React.FC<DrillComponentProps<'causal_chain_builder'>> = ({
  drill,
  drillIndex,
  lessonId,
  attemptNumber = 1,
  deboxed = false,
  onResult,
}) => {
  const [filledSlots, setFilledSlots] = useState<Record<number, string>>({});
  const [attempts, setAttempts] = useState(0);
  const [status, setStatus] = useState<'idle' | 'retry' | 'solved' | 'revealed'>('idle');

  useEffect(() => {
    setFilledSlots({});
    setAttempts(0);
    setStatus('idle');
  }, [lessonId, drillIndex, attemptNumber]);

  const slotCount = drill.expectedSlots.length;
  const allFilled = Array.from({ length: slotCount }).every((_, i) => Boolean(filledSlots[i]));
  const templateChunks = drill.sentenceTemplate.split(/(\[\d+\])/g);
  const isLocked = status === 'solved' || status === 'revealed';
  // B3 #4: Demo audio strictly locked until solved or revealed!
  const canPlayDemo = isLocked;

  const shuffledWordBank = useMemo(
    () =>
      shuffleArray(drill.wordBank, `${lessonId}:chain:${drillIndex}:att_${attemptNumber}`).items,
    [drill.wordBank, lessonId, drillIndex, attemptNumber]
  );

  const handlePickBankWord = (word: string) => {
    if (isLocked) return;
    playKeyClick();
    if (status === 'retry') setStatus('idle');
    for (let i = 0; i < slotCount; i++) {
      if (!filledSlots[i]) {
        setFilledSlots((prev) => ({ ...prev, [i]: word }));
        return;
      }
    }
    setFilledSlots((prev) => ({ ...prev, [slotCount - 1]: word }));
  };

  const handleCheck = () => {
    if (isLocked || !allFilled) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    const allRight = drill.expectedSlots.every((exp, i) => filledSlots[i] === exp);

    if (allRight) {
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
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
          微练 {drillIndex + 1} · {drill.skillLabel || '因果逻辑链'}（{drill.theme}）
        </span>
        <button
          type="button"
          disabled={!canPlayDemo}
          onClick={() => {
            if (canPlayDemo) {
              playPronunciation({ text: drill.fullModelSentence, rate: 1.0, accent: 'en-GB' });
            }
          }}
          className="min-h-[38px] px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)] inline-flex items-center gap-1.5 disabled:opacity-45 disabled:cursor-not-allowed transition"
        >
          {canPlayDemo ? (
            <>
              <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>听高分示范句</span>
            </>
          ) : (
            <>
              <Lock className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>先作答后听示范</span>
            </>
          )}
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-sm">
        {drill.zhChain.map((node, idx) => (
          <React.Fragment key={node}>
            <span className="px-3 py-1.5 rounded-md bg-[var(--surface-inset)] font-medium text-[var(--ink-primary)]">
              {idx + 1}. {node}
            </span>
            {idx < drill.zhChain.length - 1 && (
              <ArrowRight className="w-4 h-4 stroke-[1.75] text-[var(--ink-muted)] shrink-0" aria-hidden="true" />
            )}
          </React.Fragment>
        ))}
      </div>

      <div className="pt-3 border-t border-[var(--border-hairline)] font-editorial-serif text-[17px] leading-[2.35] text-[var(--ink-primary)]">
        {templateChunks.map((chunk, i) => {
          const m = chunk.match(/^\[(\d+)\]$/);
          if (!m) return <LookupText key={i} text={chunk} />;
          const slotIdx = Number(m[1]);
          const val = filledSlots[slotIdx];
          const evaluated = status !== 'idle';
          const isSlotOk = val === drill.expectedSlots[slotIdx];
          return (
            <button
              key={i}
              type="button"
              disabled={isLocked}
              onClick={() => {
                if (isLocked) return;
                if (status === 'retry') setStatus('idle');
                setFilledSlots((prev) => {
                  const copy = { ...prev };
                  delete copy[slotIdx];
                  return copy;
                });
              }}
              className={`mx-1.5 px-3.5 py-1 min-h-[42px] rounded-[10px] border font-editorial-serif text-[15.5px] font-medium align-baseline transition ${
                !val
                  ? 'border-dashed border-[var(--border-strong)] text-[var(--ink-muted)] bg-[var(--surface-inset)] font-sans text-xs'
                  : evaluated
                    ? isSlotOk
                      ? 'border-[var(--status-success)] bg-[var(--surface-inset)] text-[var(--status-success)]'
                      : 'border-[var(--status-danger)] bg-[var(--surface-inset)] text-[var(--status-danger)]'
                    : 'border-[var(--brand-text)] bg-[var(--brand-subtle)] text-[var(--ink-primary)]'
              }`}
            >
              {val || `空位 ${slotIdx + 1}`}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <span className="text-xs font-medium text-[var(--ink-muted)]">点选词块填入：</span>
        {shuffledWordBank.map((w, idx) => (
          <button
            key={`${w}_${idx}`}
            type="button"
            disabled={isLocked}
            onClick={() => handlePickBankWord(w)}
            className="min-h-[42px] px-3.5 py-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] hover:border-[var(--brand-text)] hover:bg-[var(--brand-subtle)] font-editorial-serif text-[15.5px] font-medium text-[var(--ink-primary)] disabled:opacity-40 transition active:scale-[0.99]"
          >
            {w}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div>
          {attempts >= 1 && !isLocked && (
            <button
              type="button"
              onClick={handleGiveUp}
              className="min-h-[40px] px-1 text-xs text-[var(--status-danger)] hover:underline font-medium"
            >
              放弃并查看高分示范句（排入课末重练）
            </button>
          )}
        </div>
        <button
          type="button"
          disabled={!allFilled || isLocked}
          onClick={handleCheck}
          className="min-h-[44px] px-5 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium disabled:opacity-45 transition"
        >
          {attempts >= 1 && !isLocked ? '第二次检验造句逻辑' : '检验造句逻辑'}
        </button>
      </div>

      <HydraulicCollapse
        open={status === 'retry'}
        itemKey={`${lessonId}:${drillIndex}:${attemptNumber}:retry`}
      >
        <div className="border-l-2 border-[var(--status-warning)] pl-3.5 py-1 text-sm text-[var(--status-warning)] font-medium flex items-start gap-2 leading-relaxed">
          <AlertTriangle className="w-4 h-4 stroke-[1.75] shrink-0 mt-0.5" aria-hidden="true" />
          <span>标红空位的因果搭配或语法不匹配，请点击标红词块替换重试（暂不揭晓示范句）</span>
        </div>
      </HydraulicCollapse>

      <HydraulicCollapse
        open={isLocked}
        itemKey={`${lessonId}:${drillIndex}:${attemptNumber}:final`}
      >
        <div
          className={`border-l-2 pl-4 py-1 space-y-1.5 ${
            status === 'solved'
              ? 'border-[var(--status-success)]'
              : 'border-[var(--status-danger)]'
          }`}
        >
          <div
            className={`text-sm font-medium flex items-center gap-1.5 ${
              status === 'solved' ? 'text-[var(--status-success)]' : 'text-[var(--status-danger)]'
            }`}
          >
            {status === 'solved' ? (
              <>
                <CheckCircle2 className="w-4 h-4 stroke-[1.75] shrink-0" aria-hidden="true" />
                <span>高分因果推进句组装完成！</span>
              </>
            ) : (
              <>
                <Lightbulb className="w-4 h-4 stroke-[1.75] shrink-0" aria-hidden="true" />
                <span>标准高分示范句揭晓（已排入课末重练）：</span>
              </>
            )}
          </div>
          <div className="font-editorial-serif text-[16px] leading-relaxed text-[var(--ink-primary)]">
            <LookupText text={drill.fullModelSentence} />
          </div>
        </div>
      </HydraulicCollapse>
    </div>
  );
};
