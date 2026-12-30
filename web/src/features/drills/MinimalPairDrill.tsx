import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, EyeOff, Headphones, Volume2 } from 'lucide-react';
import { playPronunciation, stopAllAudio } from '../../engine/audioEngine';
import {
  loadLessonAudioSprite,
  playSpriteCueRange,
  stopSpriteAudio,
  type LessonAudioSpriteMeta,
} from '../../engine/spriteAudio';
import { playErrorThud, playKeyClick, playSuccessDing } from '../../engine/soundEffects';
import type { DrillComponentProps } from './types';

export const MinimalPairDrill: React.FC<DrillComponentProps<'minimal_pair'>> = ({
  drill,
  drillIndex,
  lessonId,
  spriteStageId,
  attemptNumber = 1,
  onResult,
}) => {
  const [spriteMeta, setSpriteMeta] = useState<LessonAudioSpriteMeta | null>(null);
  const [picks, setPicks] = useState<Record<number, 0 | 1>>({});
  const [lockedRight, setLockedRight] = useState<Record<number, boolean>>({});
  const [attempts, setAttempts] = useState(0);
  const [status, setStatus] = useState<'answering' | 'retry' | 'solved' | 'revealed'>('answering');
  const [showTip, setShowTip] = useState(false);

  useEffect(() => {
    let alive = true;
    setPicks({});
    setLockedRight({});
    setAttempts(0);
    setStatus('answering');
    setShowTip(false);
    void loadLessonAudioSprite(lessonId, spriteStageId).then((m) => {
      if (alive) setSpriteMeta(m);
    });
    return () => {
      alive = false;
      stopSpriteAudio();
      stopAllAudio();
    };
  }, [lessonId, spriteStageId, drillIndex, attemptNumber]);

  const isFinal = status === 'solved' || status === 'revealed';
  const allPicked = drill.items.every((_, idx) => picks[idx] !== undefined);

  const playTargetWord = async (itemIdx: number, overrideWord?: string) => {
    const it = drill.items[itemIdx];
    if (!it) return;
    const targetWord = overrideWord ?? (it.targetSide === 0 ? it.wordA : it.wordB);

    if (!overrideWord && spriteMeta) {
      const cue = spriteMeta.cues.find(
        (c) => c.drillIndex === drillIndex && c.turnIndex === itemIdx
      );
      if (cue) {
        const ok = await playSpriteCueRange({
          meta: spriteMeta,
          cues: [cue],
          rate: 1.0,
          loop: false,
        });
        if (ok) return;
      }
    }
    playPronunciation({ text: targetWord, rate: 0.96, accent: 'en-GB' });
  };

  const handleSubmit = () => {
    if (!allPicked || isFinal) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    const nextRight: Record<number, boolean> = {};
    let allOk = true;
    drill.items.forEach((it, idx) => {
      const ok = picks[idx] === it.targetSide;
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

  const handleRetry = () => {
    if (status !== 'retry') return;
    const kept: Record<number, 0 | 1> = {};
    drill.items.forEach((_, idx) => {
      if (lockedRight[idx] && picks[idx] !== undefined) kept[idx] = picks[idx];
    });
    setPicks(kept);
    setStatus('answering');
  };

  const handleGiveUp = () => {
    if (isFinal) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    setStatus('revealed');
    onResult({ correct: false, attempts: nextAttempts, hintsUsed: 0, revealed: true });
  };

  const audioBadge =
    drill.audioType === 'human'
      ? '真人语音（Common Voice CC0）'
      : '合成语音（Kokoro）';

  return (
    <div className="surface-card rounded-2xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
            微练 {drillIndex + 1} · {drill.title}
          </span>
          <span className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] font-mono text-xs font-medium text-[var(--ink-secondary)]">
            {drill.contrastLabel}
          </span>
        </div>
        <span className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-muted)]">
          {audioBadge}
        </span>
      </div>

      {drill.tip && (
        <div className="space-y-2">
          {!isFinal && (
            <button
              type="button"
              onClick={() => setShowTip((v) => !v)}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)] transition"
            >
              {showTip ? (
                <>
                  <EyeOff className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>隐藏辨音要领</span>
                </>
              ) : (
                <>
                  <Headphones className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>查看辨音要领</span>
                </>
              )}
            </button>
          )}
          {(showTip || isFinal) && (
            <div className="border-l-2 border-[var(--brand-text)] pl-4 py-1 text-sm text-[var(--ink-secondary)] leading-relaxed">
              <strong className="font-semibold text-[var(--ink-primary)]">辨音要领：</strong>
              {drill.tip}
            </div>
          )}
        </div>
      )}

      <div className="divide-y divide-[var(--border-hairline)]">
        {drill.items.map((it, idx) => {
          const picked = picks[idx];
          const wasRight = lockedRight[idx];
          const locked = isFinal || status === 'retry' || Boolean(wasRight);

          return (
            <div
              key={`${it.wordA}_${it.wordB}_${idx}`}
              className="py-4 first:pt-0 last:pb-0 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-medium text-[var(--ink-muted)]">
                    #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => void playTargetWord(idx)}
                    className="min-h-[40px] px-3.5 py-1.5 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] text-xs font-medium inline-flex items-center gap-1.5 transition active:scale-[0.99]"
                  >
                    <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>听音辨词</span>
                  </button>
                  {isFinal && (
                    <button
                      type="button"
                      onClick={() =>
                        void playTargetWord(idx, it.targetSide === 0 ? it.wordB : it.wordA)
                      }
                      className="min-h-[36px] px-3 py-1 rounded-[10px] bg-[var(--surface-inset)] hover:opacity-85 text-xs font-medium text-[var(--ink-secondary)] inline-flex items-center gap-1.5 transition"
                    >
                      <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                      <span>对比读另一词</span>
                    </button>
                  )}
                </div>
                {status === 'retry' && (
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-medium ${
                      wasRight ? 'text-[var(--status-success)]' : 'text-[var(--status-danger)]'
                    }`}
                  >
                    {wasRight ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        <span>已锁定</span>
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        <span>再听一次</span>
                      </>
                    )}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {([0, 1] as const).map((side) => {
                  const word = side === 0 ? it.wordA : it.wordB;
                  const ipa = side === 0 ? it.ipaA : it.ipaB;
                  const zh = side === 0 ? it.zhA : it.zhB;
                  const isChosen = picked === side;
                  const isRightSide = it.targetSide === side;

                  let rowCls =
                    'border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)]/60 text-[var(--ink-primary)]';
                  if (isFinal) {
                    if (isRightSide) {
                      rowCls =
                        'border-[var(--status-success)]/50 bg-[var(--status-success)]/[0.06] text-[var(--status-success)]';
                    } else if (isChosen) {
                      rowCls =
                        'border-[var(--status-danger)]/50 bg-[var(--status-danger)]/[0.06] text-[var(--status-danger)]';
                    }
                  } else if (status === 'retry' && isChosen) {
                    rowCls = wasRight
                      ? 'border-[var(--status-success)]/50 bg-[var(--status-success)]/[0.06] text-[var(--status-success)]'
                      : 'border-[var(--status-danger)]/50 bg-[var(--status-danger)]/[0.06] text-[var(--status-danger)]';
                  } else if (isChosen) {
                    rowCls =
                      'border-[var(--brand-text)] bg-[var(--brand-subtle)] text-[var(--ink-primary)]';
                  }

                  return (
                    <button
                      key={side}
                      type="button"
                      disabled={locked}
                      onClick={() => {
                        if (locked) return;
                        playKeyClick();
                        setPicks((prev) => ({ ...prev, [idx]: side }));
                      }}
                      className={`min-h-[56px] px-4 py-3 rounded-[10px] border text-left flex items-start gap-3 transition active:scale-[0.995] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 ${rowCls}`}
                    >
                      <span className="mt-0.5 w-6 h-6 rounded-md bg-[var(--surface-inset)] text-xs font-mono font-medium text-[var(--ink-secondary)] inline-flex items-center justify-center shrink-0">
                        {side === 0 ? 'A' : 'B'}
                      </span>
                      <div className="space-y-0.5">
                        <div className="font-editorial-serif text-[17px] font-semibold leading-snug">
                          {word}
                        </div>
                        <div className="font-mono text-xs text-[var(--ink-muted)]">{ipa}</div>
                        {isFinal && zh && (
                          <div className="text-xs text-[var(--ink-secondary)] pt-0.5">{zh}</div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div>
          {attempts >= 1 && !isFinal && (
            <button
              type="button"
              onClick={handleGiveUp}
              className="min-h-[40px] px-2 text-xs text-[var(--status-danger)] hover:underline font-medium"
            >
              放弃并查看答案（排入课末重练）
            </button>
          )}
        </div>
        {status === 'retry' ? (
          <button
            type="button"
            onClick={handleRetry}
            className="min-h-[44px] px-5 py-2 rounded-[10px] border border-[var(--status-warning)]/50 bg-[var(--status-warning)]/[0.08] text-[var(--status-warning)] text-sm font-medium transition active:scale-[0.99]"
          >
            重选错误组（剩 1 次机会）
          </button>
        ) : (
          !isFinal && (
            <button
              type="button"
              disabled={!allPicked}
              onClick={handleSubmit}
              className="min-h-[44px] px-5 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] disabled:opacity-40 text-white text-sm font-medium transition active:scale-[0.99]"
            >
              {attempts >= 1 ? '提交第二次辨音' : '核对最小对立词辨音'}
            </button>
          )
        )}
      </div>
    </div>
  );
};
