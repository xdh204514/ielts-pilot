import React, { useEffect, useMemo, useState } from 'react';
import { LookupText } from '../../../components/LookupText';
import { playPronunciation } from '../../../engine/audioEngine';
import { shuffleArray } from '../../../engine/shuffle';
import { playErrorThud, playKeyClick, playSuccessDing } from '../../../engine/soundEffects';
import type { DrillComponentProps } from './types';

export const CausalChainDrill: React.FC<DrillComponentProps<'causal_chain_builder'>> = ({
  drill,
  drillIndex,
  lessonId,
  attemptNumber = 1,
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

  return (
    <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="px-2.5 py-0.5 rounded-lg bg-purple-600/10 text-purple-700 dark:text-purple-300 text-xs font-extrabold">
          微练 {drillIndex + 1} · 搭梯子因果链造句（{drill.theme}）
        </span>
        <button
          type="button"
          disabled={!canPlayDemo}
          onClick={() => {
            if (canPlayDemo) {
              playPronunciation({ text: drill.fullModelSentence, rate: 1.0, accent: 'en-GB' });
            }
          }}
          className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-bold disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {canPlayDemo ? '🔊 听高分示范句' : '🔒 先作答后听示范'}
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        {drill.zhChain.map((node, idx) => (
          <React.Fragment key={node}>
            <span className="px-3 py-1.5 rounded-xl bg-blue-600/8 border border-blue-500/20 font-bold text-slate-700 dark:text-slate-200">
              {idx + 1}. {node}
            </span>
            {idx < drill.zhChain.length - 1 && <span className="text-blue-500 font-extrabold">➔</span>}
          </React.Fragment>
        ))}
      </div>

      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-serif leading-loose">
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
              className={`mx-1 px-3 py-0.5 rounded-xl border-2 font-mono text-xs sm:text-sm font-bold transition ${
                !val
                  ? 'border-dashed border-blue-400 text-blue-500 bg-blue-500/5'
                  : evaluated
                    ? isSlotOk
                      ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : 'border-rose-500 bg-rose-500/15 text-rose-600'
                    : 'border-blue-600 bg-blue-600 text-white'
              }`}
            >
              {val || `空位 ${slotIdx + 1}`}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-bold text-slate-400">点选词块填入：</span>
        {shuffledWordBank.map((w, idx) => (
          <button
            key={`${w}_${idx}`}
            type="button"
            disabled={isLocked}
            onClick={() => handlePickBankWord(w)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-blue-500 text-xs font-mono font-bold disabled:opacity-40"
          >
            {w}
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between gap-2">
        <div>
          {attempts >= 1 && !isLocked && (
            <button
              type="button"
              onClick={handleGiveUp}
              className="text-xs text-rose-500 hover:underline font-semibold"
            >
              放弃并查看高分示范句（排入课末重练）
            </button>
          )}
        </div>
        <button
          type="button"
          disabled={!allFilled || isLocked}
          onClick={handleCheck}
          className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-extrabold disabled:opacity-40"
        >
          {attempts >= 1 && !isLocked ? '第二次检验造句逻辑' : '检验造句逻辑'}
        </button>
      </div>

      {status === 'retry' && (
        <div className="p-3 rounded-xl bg-amber-500/12 border border-amber-500/30 text-xs text-amber-900 dark:text-amber-200 font-semibold">
          ⚠️ 标红空位的因果词伙或语法搭配不匹配，请点击标红词块替换重试（暂不揭晓示范句）
        </div>
      )}

      {isLocked && (
        <div
          className={`p-3.5 rounded-xl border text-xs space-y-1 ${
            status === 'solved'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-800 dark:text-rose-200'
          }`}
        >
          <div className="font-extrabold">
            {status === 'solved'
              ? '✅ 高分因果推进句组装完成！'
              : '💡 标准高分示范句揭晓（已排入课末重练）：'}
          </div>
          <div className="font-serif text-sm text-slate-800 dark:text-slate-100">
            <LookupText text={drill.fullModelSentence} />
          </div>
        </div>
      )}
    </div>
  );
};
