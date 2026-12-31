import React, { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, ChevronDown, Compass, FileText, MapPin } from 'lucide-react';
import { HydraulicCollapse } from '../../components/FluidMotion';
import { LookupText } from '../../components/LookupText';
import { stopAllAudio } from '../../engine/audioEngine';
import { stopSpriteAudio } from '../../engine/spriteAudio';
import { playErrorThud, playKeyClick, playSuccessDing } from '../../engine/soundEffects';
import { DrillAudioBar } from './DrillAudioBar';
import type { DrillComponentProps } from './types';

export const MapLabellingDrill: React.FC<DrillComponentProps<'map_labelling'>> = ({
  drill,
  drillIndex,
  lessonId,
  audioSpriteRef,
  attemptNumber = 1,
  deboxed = false,
  onResult,
}) => {
  const [activeQIdx, setActiveQIdx] = useState(0);
  const [draftAnswers, setDraftAnswers] = useState<Record<number, string>>({});
  const [lockedRight, setLockedRight] = useState<Record<number, boolean>>({});
  const [attempts, setAttempts] = useState(0);
  const [status, setStatus] = useState<'answering' | 'retry' | 'solved' | 'revealed'>('answering');

  useEffect(() => {
    setActiveQIdx(0);
    setDraftAnswers({});
    setLockedRight({});
    setAttempts(0);
    setStatus('answering');
    return () => {
      stopSpriteAudio();
      stopAllAudio();
    };
  }, [lessonId, drillIndex, attemptNumber]);

  const isFinal = status === 'solved' || status === 'revealed';
  const allFilled = drill.questions.every((_, idx) => Boolean(draftAnswers[idx]));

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
    const userAnswer = drill.questions
      .map((q, idx) => `${q.place}: ${draftAnswers[idx] || '?'}`)
      .join(' | ');

    if (allOk) {
      playSuccessDing();
      setStatus('solved');
      onResult({ correct: true, attempts: nextAttempts, hintsUsed: 0, revealed: false, userAnswer });
      return;
    }

    playErrorThud();
    if (nextAttempts >= 2) {
      setStatus('revealed');
      onResult({ correct: false, attempts: nextAttempts, hintsUsed: 0, revealed: true, userAnswer });
    } else {
      setStatus('retry');
      onResult({ correct: false, attempts: nextAttempts, hintsUsed: 0, revealed: false, userAnswer });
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
    const userAnswer = drill.questions
      .map((q, idx) => `${q.place}: ${draftAnswers[idx] || '(放弃未选)'}`)
      .join(' | ');
    setAttempts(nextAttempts);
    setStatus('revealed');
    onResult({ correct: false, attempts: nextAttempts, hintsUsed: 0, revealed: true, userAnswer });
  };

  const cellMap = new Map<string, { type: 'landmark' | 'slot'; label: string }>();
  for (const lm of drill.grid.landmarks) {
    cellMap.set(`${lm.x},${lm.y}`, { type: 'landmark', label: lm.label });
  }
  for (const sl of drill.slots) {
    cellMap.set(`${sl.x},${sl.y}`, { type: 'slot', label: sl.letter });
  }

  const outerCls = deboxed
    ? 'space-y-5'
    : 'surface-card rounded-2xl p-5 sm:p-6 space-y-5';

  return (
    <div data-no-context-ai={!isFinal ? 'true' : undefined} className={outerCls}>
      <div className="space-y-3">
        <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
          微练 {drillIndex + 1} · {drill.title}
        </span>
        <DrillAudioBar
          lessonId={lessonId}
          drillIndex={drillIndex}
          audioSpriteRef={audioSpriteRef}
          audioScript={drill.audioScript}
          primaryLabel="播放导览录音"
          allowTranscriptReveal={isFinal}
        />
      </div>

      {/* Interactive Map Grid (all slot touch targets >= 52px >= 44pt) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 p-4 rounded-[10px] bg-[var(--surface-inset)]/60 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[var(--ink-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>北 (North) · 原创平面示意图</span>
            </span>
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
                    className="min-h-[52px] rounded-md border border-dashed border-[var(--border-hairline)] flex items-center justify-center text-xs text-[var(--ink-muted)]/40"
                  >
                    ·
                  </div>
                );
              }

              if (entry.type === 'landmark') {
                return (
                  <div
                    key={cellIdx}
                    title={entry.label}
                    className="min-h-[52px] min-w-0 overflow-hidden px-2 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] text-center flex items-center justify-center gap-1 text-xs font-medium text-[var(--ink-secondary)] leading-tight"
                  >
                    <MapPin
                      className="w-3.5 h-3.5 shrink-0 stroke-[1.75] text-[var(--ink-muted)]"
                      aria-hidden="true"
                    />
                    <span title={entry.label} className="min-w-0 line-clamp-2 break-words">
                      {entry.label}
                    </span>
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
                  className={`min-h-[52px] min-w-[44px] p-1.5 rounded-[10px] border font-medium transition flex flex-col items-center justify-center gap-0.5 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${
                    isPickedForActive
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white shadow-xs'
                      : assignedQIndices.length > 0
                        ? 'border-[var(--brand-text)] bg-[var(--brand-subtle)] text-[var(--brand-text)]'
                        : 'border-[var(--border-strong)] bg-[var(--surface-card)] text-[var(--ink-primary)] hover:border-[var(--brand-text)] hover:bg-[var(--brand-subtle)]/50'
                  }`}
                >
                  <span className="text-sm font-mono font-semibold">[{entry.label}]</span>
                  {assignedQIndices.length > 0 && (
                    <span className="text-xs font-mono">
                      Q{assignedQIndices.map((i) => i + 1).join(',')}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Questions list */}
        <div className="lg:col-span-5 space-y-2.5">
          <div className="text-xs font-medium text-[var(--ink-muted)]">
            点选下方题目，再点击左侧地图中的字母槽位（如 [A] ~ [{drill.slots[drill.slots.length - 1]?.letter}]）：
          </div>
          {drill.questions.map((q, qIdx) => {
            const chosen = draftAnswers[qIdx];
            const isAct = activeQIdx === qIdx && !isFinal && status !== 'retry';
            const wasRight = lockedRight[qIdx];

            let badgeCls = 'bg-[var(--surface-inset)] text-[var(--ink-muted)]';
            if (isFinal) {
              badgeCls =
                chosen === q.answerLetter
                  ? 'bg-[var(--status-success)]/[0.12] text-[var(--status-success)]'
                  : 'bg-[var(--status-danger)]/[0.12] text-[var(--status-danger)]';
            } else if (status === 'retry') {
              badgeCls = wasRight
                ? 'bg-[var(--status-success)]/[0.12] text-[var(--status-success)]'
                : 'bg-[var(--status-danger)]/[0.12] text-[var(--status-danger)]';
            } else if (chosen) {
              badgeCls = 'bg-[var(--brand-primary)] text-white';
            }

            return (
              <div
                key={q.place}
                className={`p-3.5 rounded-[10px] border transition space-y-2 ${
                  isAct
                    ? 'border-[var(--brand-text)] bg-[var(--brand-subtle)]'
                    : 'border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)]/50'
                }`}
              >
                <button
                  type="button"
                  disabled={isFinal || status === 'retry' || Boolean(wasRight)}
                  onClick={() => setActiveQIdx(qIdx)}
                  className="w-full min-h-[44px] min-w-0 overflow-hidden flex items-center justify-between gap-3 text-left"
                >
                  <span
                    title={`Q${qIdx + 1}. ${q.place}`}
                    className="min-w-0 flex-1 text-[15px] leading-snug line-clamp-2 break-words"
                  >
                    <span className="font-mono text-xs font-medium text-[var(--ink-muted)] mr-2">
                      Q{qIdx + 1}.
                    </span>
                    <span className="font-editorial-serif font-medium text-[var(--ink-primary)]">
                      {q.place}
                    </span>
                  </span>
                  <span
                    className={`px-2.5 py-1 rounded-md font-mono text-xs font-medium inline-flex items-center gap-1 shrink-0 ${badgeCls}`}
                  >
                    <span>{chosen ? `[${chosen}]` : '待选'}</span>
                    {isFinal && chosen !== q.answerLetter && (
                      <>
                        <ArrowRight className="w-3 h-3 stroke-[1.75]" aria-hidden="true" />
                        <span>正解 [{q.answerLetter}]</span>
                      </>
                    )}
                  </span>
                </button>
                <HydraulicCollapse
                  open={Boolean(isFinal && q.explanation)}
                  itemKey={`${lessonId}:${drillIndex}:${attemptNumber}:q${qIdx}:exp`}
                >
                  {q.explanation && (
                    <div className="border-l-2 border-[var(--brand-text)] pl-3 py-0.5 space-y-0.5">
                      <div className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-text)]">
                        <BookOpen className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        <span>方位解析</span>
                      </div>
                      <p className="text-sm text-[var(--ink-secondary)] leading-relaxed text-pretty">
                        <LookupText text={q.explanation} />
                      </p>
                    </div>
                  )}
                </HydraulicCollapse>
              </div>
            );
          })}
        </div>
      </div>

      <HydraulicCollapse
        open={isFinal}
        itemKey={`${lessonId}:${drillIndex}:${attemptNumber}:script`}
      >
        <details className="group pt-4 border-t border-[var(--border-hairline)]">
          <summary className="list-none inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer select-none [&::-webkit-details-marker]:hidden">
            <FileText className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            <span>查看本段地图导览原文脚本</span>
            <ChevronDown
              className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-muted)] transition-transform duration-[230ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <div className="mt-3 border-l-2 border-[var(--brand-text)] pl-4 py-1 space-y-2 font-editorial-serif text-[15.5px] leading-[1.7] text-[var(--ink-primary)]">
            {drill.audioScript.map((line, i) => (
              <p key={i}>
                <strong className="font-sans text-xs font-mono font-semibold text-[var(--ink-secondary)] mr-2">
                  Speaker {line.speaker}:
                </strong>
                <LookupText text={line.text} />
              </p>
            ))}
          </div>
        </details>
      </HydraulicCollapse>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div>
          {attempts >= 1 && !isFinal && (
            <button
              type="button"
              onClick={handleGiveUp}
              className="min-h-[40px] px-2 text-xs text-[var(--status-danger)] hover:underline font-medium"
            >
              放弃并查看方位解析（排入课末重练）
            </button>
          )}
        </div>
        {status === 'retry' ? (
          <button
            type="button"
            onClick={handleRetryWrong}
            className="min-h-[44px] px-5 py-2 rounded-[10px] border border-[var(--status-warning)]/50 bg-[var(--status-warning)]/[0.08] text-[var(--status-warning)] text-sm font-medium transition active:scale-[0.99]"
          >
            重标错误地点（暂不揭晓答案 · 剩 1 次机会）
          </button>
        ) : (
          !isFinal && (
            <button
              type="button"
              disabled={!allFilled}
              onClick={handleSubmit}
              className="min-h-[44px] px-5 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] disabled:opacity-40 text-white text-sm font-medium transition active:scale-[0.99]"
            >
              {attempts >= 1 ? '提交第二次地图标注' : '锁定并核对地图方位'}
            </button>
          )
        )}
      </div>
    </div>
  );
};
