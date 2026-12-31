import React, { useEffect, useMemo, useState } from 'react';
import { ChevronDown, Eye, EyeOff, Headphones, Lock, Play, Repeat, Square } from 'lucide-react';
import { HydraulicCollapse } from '../../components/FluidMotion';
import { playDialogueScript, playPronunciation, stopAllAudio } from '../../engine/audioEngine';
import {
  loadLessonAudioSprite,
  playSpriteCueRange,
  stopSpriteAudio,
  type LessonAudioSpriteMeta,
  type SpriteCue,
} from '../../engine/spriteAudio';
import type { AudioSpriteRef, DialogueLine } from '../../types/curriculum';

export interface DrillAudioBarProps {
  lessonId: string;
  drillIndex: number;
  audioSpriteRef?: AudioSpriteRef;
  audioScript?: DialogueLine[];
  speakText?: string;
  primaryLabel?: string;
  allowTranscriptReveal?: boolean;
}

const SPEEDS: Array<0.8 | 1.0 | 1.2> = [0.8, 1.0, 1.2];

export const DrillAudioBar: React.FC<DrillAudioBarProps> = ({
  lessonId,
  drillIndex,
  audioSpriteRef,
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
  const [activeScriptTurnIdx, setActiveScriptTurnIdx] = useState<number | null>(null);
  const [showIntensive, setShowIntensive] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);

  const targetSpriteLessonId = audioSpriteRef ? audioSpriteRef.lessonId : lessonId;
  const targetSpriteStageId = audioSpriteRef?.stageId;
  const targetCueDrillIndex = audioSpriteRef ? audioSpriteRef.sourceDrillIndex : drillIndex;

  useEffect(() => {
    let alive = true;
    setPlayingAll(false);
    setActiveCueId(null);
    setLoopCueId(null);
    setActiveScriptTurnIdx(null);
    setShowIntensive(false);
    setShowTranscript(false);
    void loadLessonAudioSprite(targetSpriteLessonId, targetSpriteStageId).then((meta) => {
      if (alive) setSpriteMeta(meta);
    });
    return () => {
      alive = false;
      stopSpriteAudio();
      stopAllAudio();
    };
  }, [
    lessonId,
    drillIndex,
    targetSpriteLessonId,
    targetSpriteStageId,
    targetCueDrillIndex,
  ]);

  useEffect(() => {
    if (!allowTranscriptReveal) {
      setShowIntensive(false);
      setShowTranscript(false);
    }
  }, [allowTranscriptReveal]);

  const drillCues: SpriteCue[] = useMemo(() => {
    if (!spriteMeta) return [];
    return spriteMeta.cues.filter((c) => c.drillIndex === targetCueDrillIndex);
  }, [spriteMeta, targetCueDrillIndex]);

  const hasSprite = Boolean(spriteMeta && drillCues.length > 0);
  const hasDialogueScript = Boolean(!hasSprite && audioScript && audioScript.length > 0);

  const handleStop = () => {
    stopSpriteAudio();
    stopAllAudio();
    setPlayingAll(false);
    setActiveCueId(null);
    setLoopCueId(null);
    setActiveScriptTurnIdx(null);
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
      playDialogueScript(audioScript, playRate, {
        onTurnChange: (turnIdx) => setActiveScriptTurnIdx(turnIdx),
        onComplete: () => {
          setPlayingAll(false);
          setActiveScriptTurnIdx(null);
        },
      });
    } else if (speakText) {
      playPronunciation({
        text: speakText,
        rate: playRate,
        accent: 'en-GB',
        onEnd: () => setPlayingAll(false),
      });
    } else {
      setPlayingAll(false);
    }
  };

  const handleReplayScriptTurn = (turnIdx: number) => {
    const line = audioScript?.[turnIdx];
    if (!line) return;
    setPlayingAll(true);
    setActiveScriptTurnIdx(turnIdx);
    playDialogueScript([line], rate, {
      onTurnChange: () => setActiveScriptTurnIdx(turnIdx),
      onComplete: () => {
        setPlayingAll(false);
        setActiveScriptTurnIdx(null);
      },
    });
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
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        {playingAll || activeCueId ? (
          <button
            type="button"
            onClick={handleStop}
            className="min-h-[40px] px-3.5 py-2 rounded-[10px] border border-[var(--status-danger)]/40 bg-[var(--status-danger)]/[0.08] text-[var(--status-danger)] text-[13px] font-medium inline-flex items-center gap-1.5 transition active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
          >
            <Square className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            <span>停止播放</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => void handlePlayAll()}
            className="min-h-[40px] px-3.5 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-[13px] font-medium inline-flex items-center gap-1.5 transition active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
          >
            <Play className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            <span>
              {primaryLabel} ({rate}x)
            </span>
          </button>
        )}

        <div className="inline-flex items-center p-0.5 rounded-[10px] bg-[var(--surface-inset)] border border-[var(--border-hairline)]">
          {SPEEDS.map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => {
                setRate(sp);
                if (playingAll) void handlePlayAll(sp);
              }}
              className={`min-h-[34px] px-2.5 py-1 rounded-[8px] font-mono text-xs font-medium transition ${
                rate === sp
                  ? 'bg-[var(--surface-card)] text-[var(--ink-primary)] shadow-xs'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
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
                className={`min-h-[40px] px-3 py-1.5 rounded-[10px] border text-xs font-medium inline-flex items-center gap-1.5 transition ${
                  showIntensive
                    ? 'border-[var(--brand-text)] bg-[var(--brand-subtle)] text-[var(--brand-text)]'
                    : 'border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-secondary)] hover:bg-[var(--surface-inset)]'
                }`}
              >
                <Repeat className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>逐句精听 ({drillCues.length} 句)</span>
              </button>
            ) : (
              <span
                data-transcript-locked="true"
                title="完成本题作答结算后解锁逐句精听与录音原文"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-muted)] select-none"
              >
                <Lock className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>结算后解锁逐句精听与原文</span>
              </span>
            )}
            <span
              className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-muted)]"
              title="本课听力由开源离线音频预生成，零外部接口依赖"
            >
              {drillCues.every((c) => c.audioType === 'human')
                ? drillCues[0]?.clipLabel ||
                  `真人语音（Common Voice CC0${drillCues[0]?.accent ? ` · ${drillCues[0].accent}` : ''}）`
                : spriteMeta?.synthesisLabel || '合成语音（Kokoro）'}
            </span>
          </>
        )}

        {hasDialogueScript && audioScript && (
          <>
            {activeScriptTurnIdx !== null && (
              <span
                data-dialogue-turn-progress="true"
                className="px-2.5 py-1 rounded-md bg-[var(--brand-subtle)] font-mono text-xs font-medium text-[var(--brand-text)] tabular-nums"
              >
                第 {activeScriptTurnIdx + 1} / {audioScript.length} 句
              </span>
            )}
            {!allowTranscriptReveal && (
              <span
                data-transcript-locked="true"
                title="完成本题作答结算后解锁逐句精听与录音原文"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-muted)] select-none"
              >
                <Lock className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>结算后解锁逐句精听与原文</span>
              </span>
            )}
          </>
        )}
      </div>

      {/* Sprite-less multi-speaker audioScript intensive drawer (unlocked only when allowTranscriptReveal) */}
      {hasDialogueScript && allowTranscriptReveal && audioScript && (
        <details
          data-audio-script-drawer="true"
          className="group pt-3 border-t border-[var(--border-hairline)]"
        >
          <summary className="cursor-pointer list-none inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-primary)] select-none [&::-webkit-details-marker]:hidden">
            <Headphones
              className="w-3.5 h-3.5 stroke-[1.75] text-[var(--brand-text)]"
              aria-hidden="true"
            />
            <span>逐句切分精听与原文（共 {audioScript.length} 句 · 点击单句独立重播）</span>
            <ChevronDown
              className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-muted)] transition-transform duration-[230ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <div className="mt-2.5 divide-y divide-[var(--border-hairline)] max-h-64 overflow-y-auto overscroll-contain pr-1">
            {audioScript.map((line, idx) => {
              const isAct = activeScriptTurnIdx === idx;
              return (
                <div
                  key={`${line.speaker}_${idx}`}
                  className={`py-2.5 px-2 rounded-[8px] flex items-center justify-between gap-3 transition ${
                    isAct ? 'bg-[var(--brand-subtle)]' : ''
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <span className="font-mono text-xs font-medium text-[var(--ink-muted)] mr-2.5">
                      #{idx + 1} · Speaker {line.speaker}
                    </span>
                    <span className="text-[15px] leading-relaxed font-editorial-serif text-[var(--ink-primary)]">
                      {line.text}
                    </span>
                  </div>
                  <button
                    type="button"
                    data-replay-script-turn={idx}
                    onClick={() => handleReplayScriptTurn(idx)}
                    className="min-h-[34px] px-2.5 py-1 rounded-md bg-[var(--surface-inset)] hover:border-[var(--border-strong)] text-[var(--ink-primary)] font-medium text-xs inline-flex items-center gap-1 shrink-0 transition"
                  >
                    <Play className="w-3 h-3 stroke-[1.75]" aria-hidden="true" />
                    <span>单句重播</span>
                  </button>
                </div>
              );
            })}
          </div>
        </details>
      )}

      {/* Sentence-by-sentence intensive listening panel (strictly locked until allowTranscriptReveal) */}
      <HydraulicCollapse
        open={Boolean(hasSprite && allowTranscriptReveal && showIntensive)}
        itemKey={`${lessonId}:${drillIndex}:intensive`}
      >
        <div className="pt-3 border-t border-[var(--border-hairline)] space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-primary)]">
              <Headphones
                className="w-3.5 h-3.5 stroke-[1.75] text-[var(--brand-text)]"
                aria-hidden="true"
              />
              <span>逐句切分精听（点击单句播放或循环 · 当前语速 {rate}x）</span>
            </span>
            <button
              type="button"
              onClick={() => setShowTranscript((v) => !v)}
              className="min-h-[34px] px-2.5 py-1 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)] inline-flex items-center gap-1.5 transition"
            >
              {showTranscript ? (
                <>
                  <EyeOff className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>隐藏原文</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>显示原文</span>
                </>
              )}
            </button>
          </div>
          <div className="divide-y divide-[var(--border-hairline)] max-h-64 overflow-y-auto overscroll-contain pr-1">
            {drillCues.map((cue, idx) => {
              const isAct = activeCueId === cue.cueId;
              const isLooping = loopCueId === cue.cueId;
              return (
                <div
                  key={cue.cueId}
                  className={`py-2.5 px-2 rounded-[8px] flex items-center justify-between gap-3 transition ${
                    isAct ? 'bg-[var(--brand-subtle)]' : ''
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <span className="font-mono text-xs font-medium text-[var(--ink-muted)] mr-2.5">
                      #{idx + 1} · {cue.speaker}
                    </span>
                    {allowTranscriptReveal && showTranscript ? (
                      <span className="text-[15px] leading-relaxed font-editorial-serif text-[var(--ink-primary)]">
                        {cue.text}
                      </span>
                    ) : (
                      <span className="text-xs text-[var(--ink-muted)]">
                        （无字幕第 {idx + 1} 句 · {(cue.endSec - cue.startSec).toFixed(1)}s）
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => void handlePlaySingleCue(cue, false)}
                      className="min-h-[34px] px-2.5 py-1 rounded-md bg-[var(--surface-inset)] hover:border-[var(--border-strong)] text-[var(--ink-primary)] font-medium text-xs inline-flex items-center gap-1 transition"
                    >
                      <Play className="w-3 h-3 stroke-[1.75]" aria-hidden="true" />
                      <span>播放</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        isLooping ? handleStop() : void handlePlaySingleCue(cue, true)
                      }
                      className={`min-h-[34px] px-2.5 py-1 rounded-md font-medium text-xs inline-flex items-center gap-1 transition ${
                        isLooping
                          ? 'bg-[var(--brand-primary)] text-white'
                          : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {isLooping ? (
                        <>
                          <Square className="w-3 h-3 stroke-[1.75]" aria-hidden="true" />
                          <span>停止循环</span>
                        </>
                      ) : (
                        <>
                          <Repeat className="w-3 h-3 stroke-[1.75]" aria-hidden="true" />
                          <span>循环</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </HydraulicCollapse>
    </div>
  );
};
