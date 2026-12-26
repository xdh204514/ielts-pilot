import React, { useEffect, useState } from 'react';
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
    <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-lg bg-violet-600/12 text-violet-700 dark:text-violet-300 text-xs font-extrabold">
            微练 {drillIndex + 1} · {drill.title}
          </span>
          <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold text-slate-500">
            {drill.contrastLabel}
          </span>
        </div>
        <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold text-slate-500">
          {audioBadge}
        </span>
      </div>

      {drill.tip && (
        <div className="space-y-1.5">
          {!isFinal && (
            <button
              type="button"
              onClick={() => setShowTip((v) => !v)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:border-amber-400 transition"
            >
              {showTip ? '🙈 隐藏辨音要领' : '👂 查看辨音要领'}
            </button>
          )}
          {(showTip || isFinal) && (
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-900 dark:text-amber-200">
              👂 <strong>辨音要领：</strong>
              {drill.tip}
            </div>
          )}
        </div>
      )}

      <div className="space-y-2.5 text-xs">
        {drill.items.map((it, idx) => {
          const picked = picks[idx];
          const wasRight = lockedRight[idx];
          const locked = isFinal || status === 'retry' || Boolean(wasRight);

          return (
            <div
              key={`${it.wordA}_${it.wordB}_${idx}`}
              className="p-3.5 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/60 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-extrabold text-slate-400">#{idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => void playTargetWord(idx)}
                    className="px-3 py-1.5 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700 transition"
                  >
                    🔊 听音辨词
                  </button>
                  {isFinal && (
                    <button
                      type="button"
                      onClick={() =>
                        void playTargetWord(idx, it.targetSide === 0 ? it.wordB : it.wordA)
                      }
                      className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-[11px] font-semibold"
                    >
                      对比读另一词
                    </button>
                  )}
                </div>
                {status === 'retry' && (
                  <span className={`font-extrabold ${wasRight ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {wasRight ? '✓ 已锁定' : '✗ 再听一次'}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {([0, 1] as const).map((side) => {
                  const word = side === 0 ? it.wordA : it.wordB;
                  const ipa = side === 0 ? it.ipaA : it.ipaB;
                  const zh = side === 0 ? it.zhA : it.zhB;
                  const isChosen = picked === side;
                  const isRightSide = it.targetSide === side;

                  let cls =
                    'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-500';
                  if (isFinal) {
                    if (isRightSide) {
                      cls =
                        'border-emerald-500 bg-emerald-500/12 text-emerald-800 dark:text-emerald-300 font-bold';
                    } else if (isChosen) {
                      cls = 'border-rose-500 bg-rose-500/12 text-rose-700';
                    }
                  } else if (status === 'retry' && isChosen) {
                    cls = wasRight
                      ? 'border-emerald-500 bg-emerald-500/12 text-emerald-800 font-bold'
                      : 'border-rose-500 bg-rose-500/12 text-rose-700 font-bold';
                  } else if (isChosen) {
                    cls = 'border-2 border-blue-600 bg-blue-600/10 text-blue-800 dark:text-blue-300 font-bold';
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
                      className={`p-3 rounded-xl border text-left transition space-y-0.5 ${cls}`}
                    >
                      <div className="text-sm font-extrabold">{word}</div>
                      <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        {ipa}
                      </div>
                      {isFinal && zh && (
                        <div className="text-[11px] text-slate-600 dark:text-slate-300">{zh}</div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div>
          {attempts >= 1 && !isFinal && (
            <button
              type="button"
              onClick={handleGiveUp}
              className="text-xs text-rose-500 hover:underline font-semibold"
            >
              放弃并查看答案（排入课末重练）
            </button>
          )}
        </div>
        {status === 'retry' ? (
          <button
            type="button"
            onClick={handleRetry}
            className="px-4 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-extrabold"
          >
            重选错误组（剩 1 次机会）
          </button>
        ) : (
          !isFinal && (
            <button
              type="button"
              disabled={!allPicked}
              onClick={handleSubmit}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-extrabold disabled:opacity-40"
            >
              {attempts >= 1 ? '提交第二次辨音' : '核对最小对立词辨音'}
            </button>
          )
        )}
      </div>
    </div>
  );
};
