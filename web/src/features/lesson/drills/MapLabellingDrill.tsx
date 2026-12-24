import React, { useEffect, useState } from 'react';
import { playDialogueScript, stopAllAudio } from '../../../engine/audioEngine';
import { playErrorThud, playKeyClick, playSuccessDing } from '../../../engine/soundEffects';
import type { DrillComponentProps } from './types';

export const MapLabellingDrill: React.FC<DrillComponentProps<'map_labelling'>> = ({
  drill,
  drillIndex,
  lessonId,
  attemptNumber = 1,
  onResult,
}) => {
  const [activeQIdx, setActiveQIdx] = useState(0);
  const [draftAnswers, setDraftAnswers] = useState<Record<number, string>>({});
  const [lockedRight, setLockedRight] = useState<Record<number, boolean>>({});
  const [attempts, setAttempts] = useState(0);
  const [status, setStatus] = useState<'answering' | 'retry' | 'solved' | 'revealed'>('answering');
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setActiveQIdx(0);
    setDraftAnswers({});
    setLockedRight({});
    setAttempts(0);
    setStatus('answering');
    setPlaying(false);
    return () => stopAllAudio();
  }, [lessonId, drillIndex, attemptNumber]);

  const isFinal = status === 'solved' || status === 'revealed';
  const allFilled = drill.questions.every((_, idx) => Boolean(draftAnswers[idx]));

  const handlePlayAudio = (rate: number) => {
    setPlaying(true);
    playDialogueScript(drill.audioScript, rate, () => setPlaying(false));
  };

  const handleSelectSlot = (letter: string) => {
    if (isFinal || status === 'retry') return;
    if (lockedRight[activeQIdx]) return;
    playKeyClick();
    const next = { ...draftAnswers, [activeQIdx]: letter };
    setDraftAnswers(next);
    // Auto-advance to next unanswered unlocked question
    const nextIdx = drill.questions.findIndex(
      (_, i) => i > activeQIdx && !lockedRight[i] && !next[i]
    );
    if (nextIdx !== -1) {
      setActiveQIdx(nextIdx);
    }
  };

  const handleSubmit = () => {
    if (!allFilled || isFinal) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    const nextRight: Record<number, boolean> = {};
    let allOk = true;
    drill.questions.forEach((q, idx) => {
      const ok = (draftAnswers[idx] || '').toUpperCase() === q.answerLetter.toUpperCase();
      nextRight[idx] = ok;
      if (!ok) allOk = false;
    });
    setLockedRight(nextRight);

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

  const handleRetryWrong = () => {
    if (status !== 'retry') return;
    const kept: Record<number, string> = {};
    let firstWrong = -1;
    drill.questions.forEach((_, idx) => {
      if (lockedRight[idx]) {
        kept[idx] = draftAnswers[idx];
      } else if (firstWrong === -1) {
        firstWrong = idx;
      }
    });
    setDraftAnswers(kept);
    if (firstWrong !== -1) setActiveQIdx(firstWrong);
    setStatus('answering');
  };

  const handleGiveUp = () => {
    if (isFinal) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    setStatus('revealed');
    onResult({ correct: false, attempts: nextAttempts, hintsUsed: 0, revealed: true });
  };

  const cellMap = new Map<string, { type: 'landmark' | 'slot'; label: string }>();
  for (const lm of drill.grid.landmarks) {
    cellMap.set(`${lm.x},${lm.y}`, { type: 'landmark', label: lm.label });
  }
  for (const sl of drill.slots) {
    cellMap.set(`${sl.x},${sl.y}`, { type: 'slot', label: sl.letter });
  }

  return (
    <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="px-2.5 py-0.5 rounded-lg bg-indigo-600/12 text-indigo-700 dark:text-indigo-300 text-xs font-extrabold">
          微练 {drillIndex + 1} · {drill.title}
        </span>
        <div className="flex items-center gap-1.5 text-xs">
          <button
            type="button"
            onClick={() => handlePlayAudio(1.0)}
            className="px-3 py-1.5 rounded-xl bg-blue-600 text-white font-bold"
          >
            {playing ? '🔊 播放中...' : '▶ 播放导览录音 (1.0x)'}
          </button>
          <button
            type="button"
            onClick={() => handlePlayAudio(1.2)}
            className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 font-bold"
          >
            1.2x
          </button>
        </div>
      </div>

      {/* Original Interactive Map Grid (all slot touch targets >= 48px >= 44pt) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-7 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-400">
            <span>🧭 北 (North ↑) · 原创平面示意图</span>
            <span>先点右侧待标地点，再点图中字母槽位</span>
          </div>
          <div
            className="grid gap-1.5"
            style={{
              gridTemplateColumns: `repeat(${drill.grid.cols}, minmax(0, 1fr))`,
            }}
          >
            {Array.from({ length: drill.grid.rows * drill.grid.cols }, (_, cellIdx) => {
              const x = cellIdx % drill.grid.cols;
              const y = Math.floor(cellIdx / drill.grid.cols);
              const entry = cellMap.get(`${x},${y}`);

              if (!entry) {
                return (
                  <div
                    key={cellIdx}
                    className="min-h-[48px] rounded-lg border border-dashed border-slate-200/70 dark:border-slate-800/70 bg-slate-100/40 dark:bg-slate-900/30 flex items-center justify-center text-[10px] text-slate-300 dark:text-slate-700"
                  >
                    ·
                  </div>
                );
              }

              if (entry.type === 'landmark') {
                return (
                  <div
                    key={cellIdx}
                    className="min-h-[48px] p-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-200/80 dark:bg-slate-800 text-center flex items-center justify-center text-[11px] font-extrabold leading-tight"
                  >
                    🏛️ {entry.label}
                  </div>
                );
              }

              const assignedQIndices = drill.questions
                .map((_, qi) => (draftAnswers[qi] === entry.label ? qi : -1))
                .filter((qi) => qi !== -1);
              const isPickedForActive = draftAnswers[activeQIdx] === entry.label;

              return (
                <button
                  key={cellIdx}
                  type="button"
                  disabled={isFinal || status === 'retry'}
                  onClick={() => handleSelectSlot(entry.label)}
                  className={`min-h-[48px] min-w-[44px] p-1.5 rounded-xl border-2 font-extrabold transition flex flex-col items-center justify-center ${
                    isPickedForActive
                      ? 'border-blue-600 bg-blue-600 text-white shadow-xs'
                      : assignedQIndices.length > 0
                        ? 'border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
                        : 'border-amber-500/60 bg-amber-500/10 text-amber-800 dark:text-amber-300 hover:border-blue-500'
                  }`}
                >
                  <span className="text-sm font-mono">[{entry.label}]</span>
                  {assignedQIndices.length > 0 && (
                    <span className="text-[10px]">
                      Q{assignedQIndices.map((i) => i + 1).join(',')}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Questions list */}
        <div className="lg:col-span-5 space-y-2 text-xs">
          <div className="text-[11px] font-bold text-slate-500">
            点选下方题目，再点击左侧地图中的字母槽位（如 [A] ~ [{drill.slots[drill.slots.length - 1]?.letter}]）：
          </div>
          {drill.questions.map((q, qIdx) => {
            const chosen = draftAnswers[qIdx];
            const isAct = activeQIdx === qIdx && !isFinal && status !== 'retry';
            const wasRight = lockedRight[qIdx];

            return (
              <div
                key={q.place}
                className={`p-3 rounded-xl border transition space-y-1.5 ${
                  isAct
                    ? 'border-2 border-blue-600 bg-blue-600/8'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950'
                }`}
              >
                <button
                  type="button"
                  disabled={isFinal || status === 'retry' || Boolean(wasRight)}
                  onClick={() => setActiveQIdx(qIdx)}
                  className="w-full flex items-center justify-between gap-2 text-left"
                >
                  <span className="font-extrabold">
                    Q{qIdx + 1}. {q.place}
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-lg font-mono font-extrabold ${
                      isFinal
                        ? chosen === q.answerLetter
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-rose-500/15 text-rose-600'
                        : status === 'retry'
                          ? wasRight
                            ? 'bg-emerald-500/15 text-emerald-700'
                            : 'bg-rose-500/15 text-rose-600'
                          : chosen
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                    }`}
                  >
                    {chosen ? `[${chosen}]` : '待选'}
                    {isFinal && chosen !== q.answerLetter ? ` → 正解 [${q.answerLetter}]` : ''}
                  </span>
                </button>
                {isFinal && q.explanation && (
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed pt-1 border-t border-slate-200/70 dark:border-slate-800">
                    💡 {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {isFinal && (
        <details className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs">
          <summary className="font-bold cursor-pointer">📜 查看本段地图导览原文脚本</summary>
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
              放弃并查看方位解析（排入课末重练）
            </button>
          )}
        </div>
        {status === 'retry' ? (
          <button
            type="button"
            onClick={handleRetryWrong}
            className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-extrabold"
          >
            重标错误地点（暂不揭晓答案 · 剩 1 次机会）
          </button>
        ) : (
          !isFinal && (
            <button
              type="button"
              disabled={!allFilled}
              onClick={handleSubmit}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-extrabold disabled:opacity-40"
            >
              {attempts >= 1 ? '提交第二次地图标注' : '锁定并核对地图方位'}
            </button>
          )
        )}
      </div>
    </div>
  );
};
