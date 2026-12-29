import React, { useEffect, useMemo, useState } from 'react';
import { playDialogueScript, playPronunciation, stopAllAudio } from '../../engine/audioEngine';
import {
  loadLessonAudioSprite,
  playSpriteCueRange,
  stopSpriteAudio,
  type LessonAudioSpriteMeta,
  type SpriteCue,
} from '../../engine/spriteAudio';
import type { DialogueLine } from '../../types/curriculum';

interface DrillAudioBarProps {
  lessonId: string;
  drillIndex: number;
  audioScript?: DialogueLine[];
  speakText?: string;
  primaryLabel?: string;
  allowTranscriptReveal?: boolean;
}

const SPEEDS: Array<0.8 | 1.0 | 1.2> = [0.8, 1.0, 1.2];

export const DrillAudioBar: React.FC<DrillAudioBarProps> = ({
  lessonId,
  drillIndex,
  audioScript,
  speakText,
  primaryLabel = '播放整段录音',
  allowTranscriptReveal = false,
}) => {
  const [spriteMeta, setSpriteMeta] = useState<LessonAudioSpriteMeta | null>(null);
  const [rate, setRate] = useState<0.8 | 1.0 | 1.2>(1.0);
  const [playingAll, setPlayingAll] = useState(false);
  const [activeCueId, setActiveCueId] = useState<string | null>(null);
  const [loopCueId, setLoopCueId] = useState<string | null>(null);
  const [showIntensive, setShowIntensive] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);

  useEffect(() => {
    let alive = true;
    setPlayingAll(false);
    setActiveCueId(null);
    setLoopCueId(null);
    setShowIntensive(false);
    setShowTranscript(false);
    void loadLessonAudioSprite(lessonId).then((meta) => {
      if (alive) setSpriteMeta(meta);
    });
    return () => {
      alive = false;
      stopSpriteAudio();
      stopAllAudio();
    };
  }, [lessonId, drillIndex]);

  useEffect(() => {
    if (!allowTranscriptReveal) {
      setShowIntensive(false);
      setShowTranscript(false);
    }
  }, [allowTranscriptReveal]);

  const drillCues: SpriteCue[] = useMemo(() => {
    if (!spriteMeta) return [];
    return spriteMeta.cues.filter((c) => c.drillIndex === drillIndex);
  }, [spriteMeta, drillIndex]);

  const hasSprite = Boolean(spriteMeta && drillCues.length > 0);

  const handleStop = () => {
    stopSpriteAudio();
    stopAllAudio();
    setPlayingAll(false);
    setActiveCueId(null);
    setLoopCueId(null);
  };

  const handlePlayAll = async (overrideRate?: 0.8 | 1.0 | 1.2) => {
    const playRate = overrideRate ?? rate;
    if (overrideRate) setRate(overrideRate);
    setLoopCueId(null);

    if (hasSprite && spriteMeta) {
      setPlayingAll(true);
      const ok = await playSpriteCueRange({
        meta: spriteMeta,
        cues: drillCues,
        rate: playRate,
        loop: false,
        onActiveCue: setActiveCueId,
        onEnd: () => {
          setPlayingAll(false);
          setActiveCueId(null);
        },
      });
      if (ok) return;
    }

    // Fallback when no pre-generated sprite exists for this lesson
    setPlayingAll(true);
    if (audioScript && audioScript.length > 0) {
      playDialogueScript(audioScript, playRate, () => setPlayingAll(false));
    } else if (speakText) {
      playPronunciation({ text: speakText, rate: playRate, accent: 'en-GB', onEnd: () => setPlayingAll(false) });
    } else {
      setPlayingAll(false);
    }
  };

  const handlePlaySingleCue = async (cue: SpriteCue, loop: boolean) => {
    if (!spriteMeta) return;
    setPlayingAll(false);
    setLoopCueId(loop ? cue.cueId : null);
    const ok = await playSpriteCueRange({
      meta: spriteMeta,
      cues: [cue],
      rate,
      loop,
      onActiveCue: setActiveCueId,
      onEnd: () => {
        setActiveCueId(null);
        setLoopCueId(null);
      },
    });
    if (!ok) {
      playPronunciation({ text: cue.text, rate, accent: 'en-GB' });
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        {playingAll || activeCueId ? (
          <button
            type="button"
            onClick={handleStop}
            className="px-3 py-1.5 rounded-xl bg-rose-600 text-white font-bold"
          >
            ⏹ 停止播放
          </button>
        ) : (
          <button
            type="button"
            onClick={() => void handlePlayAll()}
            className="px-3 py-1.5 rounded-xl bg-blue-600 text-white font-bold"
          >
            ▶ {primaryLabel} ({rate}x)
          </button>
        )}

        <div className="inline-flex items-center rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
          {SPEEDS.map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => {
                setRate(sp);
                if (playingAll) void handlePlayAll(sp);
              }}
              className={`px-2.5 py-1.5 font-bold transition ${
                rate === sp
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {sp}x
            </button>
          ))}
        </div>

        {hasSprite && (
          <>
            {allowTranscriptReveal ? (
              <button
                type="button"
                onClick={() => setShowIntensive((v) => !v)}
                className={`px-2.5 py-1.5 rounded-xl border font-bold transition ${
                  showIntensive
                    ? 'border-indigo-500 bg-indigo-500/12 text-indigo-700 dark:text-indigo-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                🔁 逐句精听 ({drillCues.length} 句)
              </button>
            ) : (
              <span
                data-transcript-locked="true"
                title="完成本题作答结算后解锁逐句精听与录音原文"
                className="px-2.5 py-1.5 rounded-xl border border-dashed border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-400 dark:text-slate-500 select-none"
              >
                🔒 结算后解锁逐句精听与原文
              </span>
            )}
            <span
              className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold text-slate-500 dark:text-slate-400"
              title="本课听力由开源离线音频预生成，零外部接口依赖"
            >
              {drillCues.every((c) => c.audioType === 'human')
                ? drillCues[0]?.clipLabel ||
                  `真人语音（Common Voice CC0${drillCues[0]?.accent ? ` · ${drillCues[0].accent}` : ''}）`
                : spriteMeta?.synthesisLabel || '合成语音（Kokoro）'}
            </span>
          </>
        )}
      </div>

      {/* Ear2Finger / LiTy-inspired sentence-by-sentence intensive listening panel (strictly locked until allowTranscriptReveal) */}
      {hasSprite && allowTranscriptReveal && showIntensive && (
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold text-slate-700 dark:text-slate-200">
              🎧 逐句切分精听（点击单句播放或循环 · 当前语速 {rate}x）
            </span>
            <button
              type="button"
              onClick={() => setShowTranscript((v) => !v)}
              className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 font-semibold text-[11px]"
            >
              {showTranscript ? '🙈 隐藏原文' : '👁 显示原文'}
            </button>
          </div>
          <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
            {drillCues.map((cue, idx) => {
              const isAct = activeCueId === cue.cueId;
              const isLooping = loopCueId === cue.cueId;
              return (
                <div
                  key={cue.cueId}
                  className={`p-2 rounded-lg border flex items-center justify-between gap-2 transition ${
                    isAct
                      ? 'border-blue-500 bg-blue-600/10'
                      : 'border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <span className="font-mono text-[11px] font-bold text-indigo-600 dark:text-indigo-400 mr-2">
                      #{idx + 1} · {cue.speaker}
                    </span>
                    <span className="text-slate-700 dark:text-slate-200 font-serif">
                      {allowTranscriptReveal && showTranscript
                        ? cue.text
                        : `（无字幕第 ${idx + 1} 句 · ${(cue.endSec - cue.startSec).toFixed(1)}s）`}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => void handlePlaySingleCue(cue, false)}
                      className="px-2 py-1 rounded-md bg-blue-600/12 text-blue-700 dark:text-blue-300 font-bold text-[11px]"
                    >
                      ▶ 播放
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        isLooping ? handleStop() : void handlePlaySingleCue(cue, true)
                      }
                      className={`px-2 py-1 rounded-md font-bold text-[11px] ${
                        isLooping
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {isLooping ? '⏹ 停止循环' : '🔁 循环'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
