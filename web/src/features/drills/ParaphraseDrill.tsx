import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Check } from 'lucide-react';
import { playPronunciation } from '../../engine/audioEngine';
import { shuffleArray } from '../../engine/shuffle';
import { playErrorThud, playKeyClick, playSuccessDing } from '../../engine/soundEffects';
import type { DrillComponentProps } from './types';

export const ParaphraseDrill: React.FC<DrillComponentProps<'paraphrase_reflex'>> = ({
  drill,
  drillIndex,
  lessonId,
  attemptNumber = 1,
  deboxed = false,
  onResult,
}) => {
  const [selectedStemIdx, setSelectedStemIdx] = useState<number | null>(null);
  const [matchedSet, setMatchedSet] = useState<Record<number, boolean>>({});
  const [wrongRightIdx, setWrongRightIdx] = useState<number | null>(null);
  const [attempts, setAttempts] = useState(0);

  useEffect(() => {
    setSelectedStemIdx(null);
    setMatchedSet({});
    setWrongRightIdx(null);
    setAttempts(0);
  }, [lessonId, drillIndex, attemptNumber]);

  const rightOrder = useMemo(() => {
    const items = drill.pairs.map((p, origIdx) => ({ p, origIdx }));
    return shuffleArray(items, `${lessonId}:para:${drillIndex}:att_${attemptNumber}`).items;
  }, [drill.pairs, lessonId, drillIndex, attemptNumber]);

  const maxAllowedAttempts = drill.pairs.length + 2;
  const allMatched = drill.pairs.every((_, i) => matchedSet[i]);
  const cleanTitle = drill.title || '核心英英同义改写快反配对';

  const outerCls = deboxed
    ? 'space-y-5'
    : 'p-5 sm:p-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] shadow-[var(--shadow-card)] space-y-5';

  return (
    <div data-no-context-ai={!allMatched ? 'true' : undefined} className={outerCls}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
          微练 {drillIndex + 1} · {cleanTitle}
        </span>
        <span className="text-xs font-medium text-[var(--ink-muted)] tabular-nums inline-flex flex-wrap items-center gap-2">
          <span>
            配对尝试 {attempts} / {maxAllowedAttempts} 次内达标
          </span>
          {allMatched && (
            <span
              className={`inline-flex items-center gap-1 font-medium ${
                attempts <= maxAllowedAttempts
                  ? 'text-[var(--status-success)]'
                  : 'text-[var(--status-warning)]'
              }`}
            >
              {attempts <= maxAllowedAttempts ? (
                <>
                  <Check className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>精准秒配</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>错配偏多，已排入课末重练</span>
                </>
              )}
            </span>
          )}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[var(--border-hairline)]">
        <div className="space-y-2.5">
          <div className="text-xs font-medium text-[var(--ink-muted)]">1. 点选题干表达</div>
          {drill.pairs.map((p, idx) => {
            const done = Boolean(matchedSet[idx]);
            const active = selectedStemIdx === idx;
            return (
              <button
                key={`${p.stem}_${idx}`}
                type="button"
                disabled={done}
                onClick={() => {
                  playKeyClick();
                  setSelectedStemIdx(idx);
                  playPronunciation({ text: p.stem, rate: 1.0, accent: 'en-GB' });
                }}
                className={`press-soft w-full min-h-[46px] px-4 py-2.5 rounded-[10px] border text-left transition-colors duration-150 ${
                  done
                    ? 'border-[var(--border-hairline)] bg-[var(--surface-inset)] text-[var(--status-success)] opacity-75'
                    : active
                      ? 'border-[var(--brand-text)] bg-[var(--brand-subtle)] text-[var(--ink-primary)] font-medium'
                      : 'border-[var(--border-strong)] bg-[var(--surface-card)] hover:border-[var(--brand-text)] text-[var(--ink-primary)]'
                }`}
              >
                <div className="font-editorial-serif text-[16px] leading-snug">{p.stem}</div>
                {done && <div className="text-xs font-sans text-[var(--ink-secondary)] mt-1">{p.zh}</div>}
              </button>
            );
          })}
        </div>

        <div className="space-y-2.5">
          <div className="text-xs font-medium text-[var(--ink-muted)]">2. 点选原文 / 音频同义改写</div>
          {rightOrder.map(({ p, origIdx }) => {
            const done = Boolean(matchedSet[origIdx]);
            const wrong = wrongRightIdx === origIdx;
            return (
              <button
                key={`${p.paraphrase}_${origIdx}`}
                type="button"
                disabled={done}
                onClick={() => {
                  if (selectedStemIdx === null || done) return;
                  const nextAttempts = attempts + 1;
                  setAttempts(nextAttempts);

                  if (selectedStemIdx === origIdx) {
                    playSuccessDing();
                    const nextMatched = { ...matchedSet, [origIdx]: true };
                    setMatchedSet(nextMatched);
                    setSelectedStemIdx(null);
                    const finished = drill.pairs.every((_, i) => nextMatched[i]);
                    onResult({
                      correct: finished,
                      attempts: nextAttempts,
                      hintsUsed: 0,
                      revealed: false,
                    });
                  } else {
                    playErrorThud();
                    setWrongRightIdx(origIdx);
                    onResult({
                      correct: false,
                      attempts: nextAttempts,
                      hintsUsed: 0,
                      revealed: false,
                    });
                    window.setTimeout(() => setWrongRightIdx(null), 320);
                  }
                }}
                className={`press-soft w-full min-h-[46px] px-4 py-2.5 rounded-[10px] border text-left transition-colors duration-150 ${
                  done
                    ? 'border-[var(--border-hairline)] bg-[var(--surface-inset)] text-[var(--status-success)] opacity-75'
                    : wrong
                      ? 'border-[var(--status-danger)] bg-[var(--surface-inset)] text-[var(--status-danger)] animate-shake'
                      : 'border-[var(--border-strong)] bg-[var(--surface-card)] hover:border-[var(--brand-text)] text-[var(--ink-primary)]'
                }`}
              >
                <div className="font-editorial-serif text-[16px] leading-snug">{p.paraphrase}</div>
                {done && (
                  <div className="text-xs font-sans text-[var(--ink-secondary)] mt-1 inline-flex items-center gap-1">
                    <Check className="w-3.5 h-3.5 stroke-[1.75] text-[var(--status-success)]" aria-hidden="true" />
                    <span>{p.ruleType}</span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
