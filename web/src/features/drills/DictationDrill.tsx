import React, { useEffect, useState } from 'react';
import { LookupText } from '../../components/LookupText';
import { gradeEnglishInput } from '../../engine/gradeEnglishInput';
import { playErrorThud, playSuccessDing } from '../../engine/soundEffects';
import { DrillAudioBar } from './DrillAudioBar';
import type { DrillComponentProps } from './types';

export const DictationDrill: React.FC<DrillComponentProps<'sentence_dictation'>> = ({
  drill,
  drillIndex,
  lessonId,
  attemptNumber = 1,
  onResult,
}) => {
  const [inputs, setInputs] = useState<Record<number, string>>({});
  const [attempts, setAttempts] = useState(0);
  const [checkedStatus, setCheckedStatus] = useState<'idle' | 'retry' | 'solved' | 'revealed'>('idle');
  const [slotResults, setSlotResults] = useState<Record<number, boolean>>({});
  const [showPhoneticTip, setShowPhoneticTip] = useState(false);

  useEffect(() => {
    setInputs({});
    setAttempts(0);
    setCheckedStatus('idle');
    setSlotResults({});
    setShowPhoneticTip(false);
  }, [lessonId, drillIndex, attemptNumber]);

  const chunks = drill.template.split(/(\[\d+\])/g);
  const slotCnt = drill.expectedWords.length;
  const allFilled = Array.from({ length: slotCnt }).every((_, i) => Boolean(inputs[i]?.trim()));
  const locked = checkedStatus === 'solved' || checkedStatus === 'revealed';

  const handleCheck = () => {
    if (locked || !allFilled) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    const perSlot: Record<number, boolean> = {};
    let allOk = true;
    drill.expectedWords.forEach((exp, i) => {
      const ok = gradeEnglishInput(inputs[i] || '', exp).isCorrect;
      perSlot[i] = ok;
      if (!ok) allOk = false;
    });
    setSlotResults(perSlot);

    const userAnswer = Array.from({ length: slotCnt })
      .map((_, i) => (inputs[i] || '').trim() || '(未填)')
      .join(' / ');

    if (allOk) {
      playSuccessDing();
      setCheckedStatus('solved');
      onResult({ correct: true, attempts: nextAttempts, hintsUsed: 0, revealed: false, userAnswer });
      return;
    }

    playErrorThud();
    if (nextAttempts >= 2) {
      setCheckedStatus('revealed');
      onResult({ correct: false, attempts: nextAttempts, hintsUsed: 0, revealed: true, userAnswer });
    } else {
      setCheckedStatus('retry');
      onResult({ correct: false, attempts: nextAttempts, hintsUsed: 0, revealed: false, userAnswer });
    }
  };

  const handleGiveUp = () => {
    if (locked) return;
    const nextAttempts = attempts + 1;
    const userAnswer = Array.from({ length: slotCnt })
      .map((_, i) => (inputs[i] || '').trim() || '(放弃未填)')
      .join(' / ');
    setAttempts(nextAttempts);
    setCheckedStatus('revealed');
    onResult({ correct: false, attempts: nextAttempts, hintsUsed: 0, revealed: true, userAnswer });
  };

  return (
    <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3.5">
      <div className="space-y-2">
        <span className="inline-block px-2.5 py-0.5 rounded-lg bg-indigo-600/12 text-indigo-700 dark:text-indigo-300 text-xs font-extrabold">
          微练 {drillIndex + 1} · 连读语流逐句精听挖空
        </span>
        <DrillAudioBar
          lessonId={lessonId}
          drillIndex={drillIndex}
          speakText={drill.speakText}
          primaryLabel="播放精听语流"
          allowTranscriptReveal={locked}
        />
      </div>

      {drill.phoneticTip && (
        <div className="space-y-1.5">
          {!locked && (
            <button
              type="button"
              onClick={() => setShowPhoneticTip((v) => !v)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:border-amber-400 transition"
            >
              {showPhoneticTip ? '🙈 隐藏听辨要点' : '👂 查看听辨要点'}
            </button>
          )}
          {(showPhoneticTip || locked) && (
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-900 dark:text-amber-200">
              👂 <strong>听辨要点：</strong>
              {drill.phoneticTip}
            </div>
          )}
        </div>
      )}

      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-serif leading-[2.3]">
        {chunks.map((c, idx) => {
          const m = c.match(/^\[(\d+)\]$/);
          if (!m) return <LookupText key={idx} text={c} />;
          const sIdx = Number(m[1]);
          const val = inputs[sIdx] || '';
          const evaluated = checkedStatus !== 'idle';
          const slotOk = slotResults[sIdx];
          return (
            <input
              key={idx}
              type="text"
              value={val}
              disabled={locked}
              onChange={(e) => {
                if (locked) return;
                if (checkedStatus === 'retry') setCheckedStatus('idle');
                setInputs((prev) => ({ ...prev, [sIdx]: e.target.value }));
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && allFilled && !locked) {
                  handleCheck();
                }
              }}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
              placeholder={`第${sIdx + 1}空`}
              className={`mx-1 px-2.5 py-0.5 rounded-lg border-2 font-mono text-base w-32 focus:outline-none ${
                !evaluated
                  ? 'border-blue-500/50 bg-white dark:bg-slate-900'
                  : slotOk
                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-bold'
                    : 'border-rose-500 bg-rose-500/10 text-rose-600'
              }`}
            />
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-2">
        <div>
          {attempts >= 1 && !locked && (
            <button
              type="button"
              onClick={handleGiveUp}
              className="text-xs text-rose-500 hover:underline font-semibold"
            >
              放弃并查看标准答案（排入课末重练）
            </button>
          )}
        </div>
        <button
          type="button"
          disabled={!allFilled || locked}
          onClick={handleCheck}
          className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-extrabold disabled:opacity-40"
        >
          {attempts >= 1 && !locked ? '第二次核对答案' : '核对精听答案'}
        </button>
      </div>

      {checkedStatus === 'retry' && (
        <div className="p-3 rounded-xl bg-amber-500/12 border border-amber-500/30 text-xs text-amber-900 dark:text-amber-200 font-semibold">
          ⚠️ 标红空格拼写或词尾有误，请重听音频修正（还剩 1 次独立提交机会，暂不揭晓答案）
        </div>
      )}

      {checkedStatus === 'solved' && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs space-y-1">
          <div className="font-extrabold text-emerald-700 dark:text-emerald-300">
            ✅ 连贯语流精听全对！
          </div>
          <div className="font-serif text-slate-600 dark:text-slate-300">
            原文：<LookupText text={drill.speakText} />
          </div>
        </div>
      )}

      {checkedStatus === 'revealed' && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs space-y-1">
          <div className="font-extrabold text-rose-700 dark:text-rose-300">
            💡 标准填词（本题已排入本课末尾重练队列）：<LookupText text={drill.expectedWords.join(' / ')} />
          </div>
          <div className="font-serif text-slate-600 dark:text-slate-300">
            原文：<LookupText text={drill.speakText} />
          </div>
        </div>
      )}
    </div>
  );
};
