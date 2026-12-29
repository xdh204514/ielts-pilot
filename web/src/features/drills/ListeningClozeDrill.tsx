import React, { useEffect, useState } from 'react';
import { LookupText } from '../../components/LookupText';
import { gradeEnglishInput } from '../../engine/gradeEnglishInput';
import { playErrorThud, playSuccessDing } from '../../engine/soundEffects';
import {
  computePureCharDiff,
  type PureSpellDiffResult,
} from '../../engine/spellDiff';
import { DrillAudioBar } from './DrillAudioBar';
import type { DrillComponentProps } from './types';

export const ListeningClozeDrill: React.FC<DrillComponentProps<'guided_listening_cloze'>> = ({
  drill,
  drillIndex,
  lessonId,
  attemptNumber = 1,
  onResult,
}) => {
  const [input, setInput] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [status, setStatus] = useState<'idle' | 'retry' | 'solved' | 'revealed'>('idle');
  const [diff, setDiff] = useState<PureSpellDiffResult | null>(null);
  const [showGrammarTip, setShowGrammarTip] = useState(false);

  useEffect(() => {
    setInput('');
    setAttempts(0);
    setStatus('idle');
    setDiff(null);
    setShowGrammarTip(false);
  }, [lessonId, drillIndex, attemptNumber]);

  const isLocked = status === 'solved' || status === 'revealed';

  const handleCheck = () => {
    if (isLocked || !input.trim()) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    const userAnswer = input.trim() || '(未填)';
    const ok = gradeEnglishInput(input, { acceptedAnswers: drill.answers }).isCorrect;
    if (ok) {
      playSuccessDing();
      setStatus('solved');
      onResult({ correct: true, attempts: nextAttempts, hintsUsed: 0, revealed: false, userAnswer });
      return;
    }

    playErrorThud();
    if (nextAttempts >= 2) {
      setDiff(computePureCharDiff(drill.answers[0], input));
      setStatus('revealed');
      onResult({ correct: false, attempts: nextAttempts, hintsUsed: 0, revealed: true, userAnswer });
    } else {
      setStatus('retry');
      onResult({ correct: false, attempts: nextAttempts, hintsUsed: 0, revealed: false, userAnswer });
    }
  };

  const handleGiveUp = () => {
    if (isLocked) return;
    const nextAttempts = attempts + 1;
    const userAnswer = input.trim() || '(放弃未填)';
    setAttempts(nextAttempts);
    setDiff(computePureCharDiff(drill.answers[0], input));
    setStatus('revealed');
    onResult({ correct: false, attempts: nextAttempts, hintsUsed: 0, revealed: true, userAnswer });
  };

  return (
    <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3.5">
      <div className="space-y-2">
        <span className="inline-block px-2.5 py-0.5 rounded-lg bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 text-xs font-extrabold">
          微练 {drillIndex + 1} · 语法预判 + 语境听写
        </span>
        <DrillAudioBar
          lessonId={lessonId}
          drillIndex={drillIndex}
          speakText={drill.speakText}
          primaryLabel="播放语境听写"
          allowTranscriptReveal={isLocked}
        />
      </div>

      {drill.grammarTip && (
        <div className="space-y-1.5">
          {!isLocked && (
            <button
              type="button"
              onClick={() => setShowGrammarTip((v) => !v)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:border-amber-400 transition"
            >
              {showGrammarTip ? '🙈 隐藏审题预判' : '🧭 查看审题预判提示'}
            </button>
          )}
          {(showGrammarTip || isLocked) && (
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-900 dark:text-amber-200">
              🧭 <strong>考场先审题预判：</strong>
              {drill.grammarTip}
            </div>
          )}
        </div>
      )}

      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-serif leading-loose flex flex-wrap items-center gap-2">
        <span><LookupText text={drill.contextBefore} /></span>
        <input
          type="text"
          value={input}
          disabled={isLocked}
          onChange={(e) => {
            if (isLocked) return;
            setInput(e.target.value);
            if (status === 'retry') setStatus('idle');
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && input.trim() && !isLocked) {
              handleCheck();
            }
          }}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder="听音填入答案词..."
          className={`px-3 py-1 rounded-xl border-2 font-mono text-base w-44 focus:outline-none ${
            status === 'solved'
              ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-bold'
              : status === 'retry' || status === 'revealed'
                ? 'border-rose-500 bg-rose-500/10 text-rose-600'
                : 'border-blue-500/50 bg-white dark:bg-slate-900 focus:border-blue-600'
          }`}
        />
        <span><LookupText text={drill.contextAfter} /></span>
      </div>

      <div className="flex items-center justify-between gap-2">
        <div>
          {attempts >= 1 && !isLocked && (
            <button
              type="button"
              onClick={handleGiveUp}
              className="text-xs text-rose-500 hover:underline font-semibold"
            >
              放弃并查看答案（排入课末重练）
            </button>
          )}
        </div>
        <button
          type="button"
          disabled={!input.trim() || isLocked}
          onClick={handleCheck}
          className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-extrabold disabled:opacity-40"
        >
          {attempts >= 1 && !isLocked ? '第二次核对拼写' : '核对拼写'}
        </button>
      </div>

      {status === 'retry' && (
        <div className="p-3 rounded-xl bg-amber-500/12 border border-amber-500/30 text-xs text-amber-900 dark:text-amber-200 font-semibold">
          ⚠️ 拼写或单复数词尾有误，请结合审题语法线索重听再试一次（暂不揭晓答案）
        </div>
      )}

      {status === 'solved' && (
        <div className="p-3.5 rounded-xl border bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-300 text-xs font-extrabold">
          ✅ 拼写完全准确！标准答案：<LookupText text={drill.answers[0]} />
        </div>
      )}

      {status === 'revealed' && (
        <div className="p-3.5 rounded-xl border bg-rose-500/10 border-rose-500/30 text-rose-800 dark:text-rose-200 text-xs space-y-1.5">
          <div className="font-extrabold">
            💡 标准拼写揭晓（已排入课末重练）：<LookupText text={drill.answers[0]} />
          </div>
          {diff && (
            <div className="font-mono text-sm tracking-wide">
              {diff.segments.map((op, i) => (
                <span
                  key={i}
                  className={
                    op.type === 'eq'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : op.type === 'missing'
                        ? 'px-0.5 underline decoration-2 text-amber-600 dark:text-amber-300 font-extrabold'
                        : 'line-through text-rose-500'
                  }
                >
                  {op.type === 'missing' ? `[漏:${op.ch}]` : op.ch}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
