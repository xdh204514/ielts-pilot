import React, { useEffect, useState } from 'react';
import { playDialogueScript, stopAllAudio } from '../../../engine/audioEngine';
import { playErrorThud, playSuccessDing } from '../../../engine/soundEffects';
import { isAnswerAccepted } from '../../../engine/spellDiff';
import { checkGapWordLimit } from '../grading';
import type { DrillComponentProps } from './types';

const VARIANT_LABELS: Record<string, string> = {
  summary: '摘要原词填空 (Summary)',
  sentence: '句子原词填空',
  note: '笔记提纲填空 (Note)',
  table: '表格结构化填空 (Table)',
  flowchart: '工序流程图填空 (Flowchart)',
};

export const GapCompletionDrill: React.FC<DrillComponentProps<'gap_completion'>> = ({
  drill,
  drillIndex,
  lessonId,
  attemptNumber = 1,
  onResult,
}) => {
  const [inputs, setInputs] = useState<string[]>(() => drill.answers.map(() => ''));
  const [lockedRight, setLockedRight] = useState<Record<number, boolean>>({});
  const [overLimitSlots, setOverLimitSlots] = useState<Record<number, boolean>>({});
  const [attempts, setAttempts] = useState(0);
  const [status, setStatus] = useState<'answering' | 'retry' | 'solved' | 'revealed'>('answering');
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setInputs(drill.answers.map(() => ''));
    setLockedRight({});
    setOverLimitSlots({});
    setAttempts(0);
    setStatus('answering');
    setPlaying(false);
    return () => stopAllAudio();
  }, [lessonId, drillIndex, attemptNumber, drill.answers]);

  const isFinal = status === 'solved' || status === 'revealed';
  const allNonEmpty = inputs.every((val, idx) => Boolean(lockedRight[idx] || val.trim()));

  const handlePlayAudio = (rate: number) => {
    if (!drill.audioScript) return;
    setPlaying(true);
    playDialogueScript(drill.audioScript, rate, () => setPlaying(false));
  };

  const handleSubmit = () => {
    if (!allNonEmpty || isFinal) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    const nextRight: Record<number, boolean> = {};
    const nextOver: Record<number, boolean> = {};
    let allOk = true;

    drill.answers.forEach((acceptedList, idx) => {
      const val = inputs[idx] || '';
      const limitCheck = checkGapWordLimit(drill.wordLimit, val);
      if (!limitCheck.withinLimit) {
        nextOver[idx] = true;
        nextRight[idx] = false;
        allOk = false;
        return;
      }
      const ok = isAnswerAccepted(acceptedList, val);
      nextRight[idx] = ok;
      if (!ok) allOk = false;
    });

    setLockedRight(nextRight);
    setOverLimitSlots(nextOver);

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

  const handleRetry = () => {
    if (status !== 'retry') return;
    setInputs((prev) => prev.map((v, idx) => (lockedRight[idx] ? v : '')));
    setOverLimitSlots({});
    setStatus('answering');
  };

  const handleGiveUp = () => {
    if (isFinal) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    setStatus('revealed');
    onResult({ correct: false, attempts: nextAttempts, hintsUsed: 0, revealed: true });
  };

  // Render template lines with inline input boxes for [0], [1], ...
  const renderTemplateWithGaps = () => {
    const lines = drill.template.split('\n');
    return lines.map((line, lIdx) => {
      const parts = line.split(/(\[\d+\])/g);
      return (
        <div key={lIdx} className="leading-loose">
          {parts.map((part, pIdx) => {
            const m = part.match(/^\[(\d+)\]$/);
            if (!m) return <span key={pIdx}>{part}</span>;
            const slotIdx = Number(m[1]);
            const locked = isFinal || status === 'retry' || Boolean(lockedRight[slotIdx]);
            const wasRight = lockedRight[slotIdx];
            const overLim = overLimitSlots[slotIdx];

            let borderCls = 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900';
            if (isFinal || status === 'retry') {
              borderCls = wasRight
                ? 'border-emerald-500 bg-emerald-500/12 text-emerald-800 dark:text-emerald-300 font-extrabold'
                : 'border-rose-500 bg-rose-500/12 text-rose-700 font-bold';
            }

            return (
              <span key={pIdx} className="inline-flex items-center gap-1 mx-1 align-middle">
                <span className="text-[10px] font-mono font-bold text-slate-400">({slotIdx + 1})</span>
                <input
                  type="text"
                  value={inputs[slotIdx] || ''}
                  disabled={locked}
                  spellCheck={false}
                  autoCorrect="off"
                  autoCapitalize="off"
                  placeholder={`空 ${slotIdx + 1}`}
                  onChange={(e) => {
                    const val = e.target.value;
                    setInputs((prev) => prev.map((x, i) => (i === slotIdx ? val : x)));
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && allNonEmpty && status === 'answering') {
                      handleSubmit();
                    }
                  }}
                  className={`w-36 sm:w-44 px-2.5 py-1 rounded-lg border font-mono text-base focus:outline-none focus:border-blue-600 ${borderCls}`}
                />
                {overLim && (
                  <span className="text-[11px] font-extrabold text-rose-600">
                    ⚠️ 超字数在考试中零分
                  </span>
                )}
                {isFinal && !wasRight && (
                  <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-mono text-xs font-extrabold">
                    → {drill.answers[slotIdx]?.[0]}
                  </span>
                )}
              </span>
            );
          })}
        </div>
      );
    });
  };

  return (
    <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-lg bg-emerald-600/12 text-emerald-700 dark:text-emerald-300 text-xs font-extrabold">
            微练 {drillIndex + 1} · {drill.title || VARIANT_LABELS[drill.variant]}
          </span>
          <span className="px-2.5 py-0.5 rounded-lg bg-rose-500/12 text-rose-700 dark:text-rose-300 font-mono text-xs font-extrabold">
            字数红线: {drill.wordLimit}
          </span>
        </div>

        {drill.source === 'listening' && drill.audioScript && (
          <div className="flex items-center gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => handlePlayAudio(1.0)}
              className="px-3 py-1.5 rounded-xl bg-blue-600 text-white font-bold"
            >
              {playing ? '🔊 播放中...' : '▶ 播放录音 (1.0x)'}
            </button>
            <button
              type="button"
              onClick={() => handlePlayAudio(1.2)}
              className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 font-bold"
            >
              1.2x
            </button>
          </div>
        )}
      </div>

      {drill.source === 'reading' && drill.passage && (
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-serif text-xs sm:text-sm leading-relaxed">
          {drill.passage}
        </div>
      )}

      <div className="p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 font-serif text-xs sm:text-sm space-y-2">
        {renderTemplateWithGaps()}
      </div>

      {Object.values(overLimitSlots).some(Boolean) && (
        <div className="p-3 rounded-xl bg-rose-500/12 border border-rose-500/30 text-xs text-rose-700 dark:text-rose-300 font-bold">
          🚨 检测到超字数答案：超字数在考试中零分！本题严格要求 <code>{drill.wordLimit}</code>。
        </div>
      )}

      {isFinal && drill.explanation && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
          💡 {drill.explanation}
        </div>
      )}

      {isFinal && drill.audioScript && (
        <details className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs">
          <summary className="font-bold cursor-pointer">📜 查看本段听力录音原文</summary>
          <div className="mt-2 space-y-1 font-serif text-slate-600 dark:text-slate-300">
            {drill.audioScript.map((line, i) => (
              <p key={i}>
                <strong className="font-sans">Speaker {line.speaker}:</strong> {line.text}
              </p>
            ))}
          </div>
        </details>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div>
          {attempts >= 1 && !isFinal && (
            <button
              type="button"
              onClick={handleGiveUp}
              className="text-xs text-rose-500 hover:underline font-semibold"
            >
              放弃并揭晓原词答案（排入课末重练）
            </button>
          )}
        </div>
        {status === 'retry' ? (
          <button
            type="button"
            onClick={handleRetry}
            className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-extrabold"
          >
            重填错误空位（暂不揭晓答案 · 剩 1 次机会）
          </button>
        ) : (
          !isFinal && (
            <button
              type="button"
              disabled={!allNonEmpty}
              onClick={handleSubmit}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-extrabold disabled:opacity-40"
            >
              {attempts >= 1 ? '提交第二次填写' : '核对字数与拼写'}
            </button>
          )
        )}
      </div>
    </div>
  );
};
