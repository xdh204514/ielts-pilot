import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Eye, Mic, Volume2 } from 'lucide-react';
import { lazyWithRetry } from '../../app/lazyWithRetry';
import { navigateHash } from '../../app/Router';
import { LookupText } from '../../components/LookupText';
import { Tooltip } from '../../components/Tooltip';
import { registerAudioStopHook, stopAllAudio } from '../../engine/audioEngine';
import { loadMediaAsset, type LoadedMediaAsset } from '../../engine/mediaAssetLoader';
import { FamilyAlbumTransportBar, formatFausaTime } from './FamilyAlbumTransportBar';
import { buildFausaAudioCandidates, setFausaActCompleted } from './fausaStore';
import type { FausaAct, FausaEpisode, FausaSubtitleMode } from './types';

const InlineShadowRecorder = lazyWithRetry(() => import('../../components/InlineShadowRecorder'));

interface FamilyAlbumStageProps {
  episode: FausaEpisode;
  act: FausaAct;
  initialLineIndex?: number;
  jumpNonce?: number;
  isCompleted: boolean;
  subtitleMode: FausaSubtitleMode;
  playbackRate: number;
  hasPrevAct: boolean;
  hasNextAct: boolean;
  onToggleCompleted: () => void;
  onSubtitleModeChange: (mode: FausaSubtitleMode) => void;
  onPlaybackRateChange: (rate: number) => void;
  onActiveLineChange?: (lineIdx: number) => void;
  onFallbackToArticles?: () => void;
  onPrevAct: () => void;
  onNextAct: () => void;
}

export const FamilyAlbumStage: React.FC<FamilyAlbumStageProps> = ({
  episode,
  act,
  initialLineIndex = 0,
  jumpNonce = 0,
  isCompleted,
  subtitleMode,
  playbackRate,
  hasPrevAct,
  hasNextAct,
  onToggleCompleted,
  onSubtitleModeChange,
  onPlaybackRateChange,
  onActiveLineChange,
  onFallbackToArticles,
  onPrevAct,
  onNextAct,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lineRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const singleSegmentEndRef = useRef<number | null>(null);
  const loadedAssetRef = useRef<LoadedMediaAsset | null>(null);

  const [candidateIdx, setCandidateIdx] = useState(0);
  const [resolvedBlobSrc, setResolvedBlobSrc] = useState<string | null>(null);
  const [offlineUncached, setOfflineUncached] = useState(false);
  const [networkRetryTick, setNetworkRetryTick] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [activeLineIdx, setActiveLineIdx] = useState<number>(initialLineIndex);
  const [shadowLineIdx, setShadowLineIdx] = useState<number | null>(null);
  const [loopSingleLine, setLoopSingleLine] = useState(false);
  const [autoFollow, setAutoFollow] = useState(true);
  const [peekedLines, setPeekedLines] = useState<Record<number, boolean>>({});
  const [audioError, setAudioError] = useState<string | null>(null);

  const candidates = useMemo(() => buildFausaAudioCandidates(act.audioFile), [act.audioFile]);
  const fallbackDirectSrc = candidates[Math.min(candidateIdx, candidates.length - 1)] || '';
  const audioSrc = offlineUncached ? undefined : resolvedBlobSrc ?? fallbackDirectSrc;

  const handleFallbackToBuiltInArticles = useCallback(() => {
    stopAllAudio();
    navigateHash('#/foundation/immersion?sub=articles');
    onFallbackToArticles?.();
  }, [onFallbackToArticles]);

  const handleStageToggleCompleted = useCallback(() => {
    const nextCompleted = !isCompleted;
    void setFausaActCompleted(act.actId, nextCompleted);
    onToggleCompleted();
  }, [act.actId, isCompleted, onToggleCompleted]);

  useEffect(() => {
    const onOnline = () => setNetworkRetryTick((n) => n + 1);
    const onOffline = () => {
      if (!loadedAssetRef.current?.isObjectUrl) {
        setNetworkRetryTick((n) => n + 1);
      }
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Safari-safe full-200 CacheStorage -> Blob -> ObjectURL media loading (eliminates iPad 206 Range failure)
  useEffect(() => {
    let alive = true;
    const ac = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const prevAsset = loadedAssetRef.current;
    loadedAssetRef.current = null;
    prevAsset?.release();
    setResolvedBlobSrc(null);
    setOfflineUncached(false);

    void loadMediaAsset(candidates, { signal: ac?.signal })
      .then((asset) => {
        if (!alive) {
          asset.release();
          return;
        }
        loadedAssetRef.current = asset;
        if (asset.offlineUncached) {
          setOfflineUncached(true);
          setResolvedBlobSrc('');
          setPlaying(false);
          return;
        }
        setOfflineUncached(false);
        setResolvedBlobSrc(asset.src);
      })
      .catch(() => {
        if (!alive) return;
        if (typeof navigator !== 'undefined' && navigator.onLine === false) {
          setOfflineUncached(true);
          setResolvedBlobSrc('');
        }
      });

    return () => {
      alive = false;
      try {
        ac?.abort();
      } catch {
        // Ignore abort errors
      }
      const current = loadedAssetRef.current;
      loadedAssetRef.current = null;
      current?.release();
    };
  }, [act.actId, candidates, networkRetryTick]);

  useEffect(() => {
    return registerAudioStopHook(() => {
      if (audioRef.current && !audioRef.current.paused) {
        audioRef.current.pause();
      }
    });
  }, []);

  useEffect(() => {
    singleSegmentEndRef.current = null;
    setShadowLineIdx(null);
    setCandidateIdx(0);
    setPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setPeekedLines({});
    setAudioError(null);
    setActiveLineIdx(Math.max(0, Math.min(initialLineIndex, act.lines.length - 1)));
  }, [act.actId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.defaultPlaybackRate = playbackRate;
    el.playbackRate = playbackRate;
  }, [playbackRate, audioSrc]);

  const playFromTime = useCallback(
    (targetSec?: number, segmentEndSec: number | null = null) => {
      const el = audioRef.current;
      if (!el) return;
      stopAllAudio();
      singleSegmentEndRef.current = segmentEndSec;
      setAudioError(null);
      el.defaultPlaybackRate = playbackRate;
      el.playbackRate = playbackRate;
      if (typeof targetSec === 'number' && Number.isFinite(targetSec)) {
        try {
          el.currentTime = Math.max(0, targetSec);
        } catch {
          // Wait for metadata if needed
        }
      }
      void el.play().catch(() => setPlaying(false));
    },
    [playbackRate]
  );

  const playSingleSegment = useCallback(
    (startSec: number, endSec: number) => {
      const targetEnd = endSec > startSec ? endSec : null;
      playFromTime(Math.max(0, startSec - 0.04), targetEnd);
    },
    [playFromTime]
  );

  const checkSingleSegmentStop = useCallback((el: HTMLAudioElement, t: number): boolean => {
    const segEnd = singleSegmentEndRef.current;
    if (segEnd !== null && t >= segEnd + 0.06) {
      singleSegmentEndRef.current = null;
      if (!el.paused) {
        el.pause();
      }
      setPlaying(false);
      return true;
    }
    return false;
  }, []);

  useEffect(() => {
    if (jumpNonce <= 0) return;
    const idx = Math.max(0, Math.min(initialLineIndex, act.lines.length - 1));
    setActiveLineIdx(idx);
    const target = act.lines[idx];
    if (target) {
      window.setTimeout(() => {
        lineRefs.current[idx]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        playFromTime(Math.max(0, target.start - 0.04));
      }, 90);
    }
  }, [jumpNonce]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      const el = audioRef.current;
      if (!el || el.paused) return;
      const t = el.currentTime;
      setCurrentTime(t);

      // Precise single-segment playback stops cleanly at ln.end + 0.06s
      if (checkSingleSegmentStop(el, t)) {
        return;
      }

      // Single-line lock while shadowing is open: never auto-advance or unmount InlineShadowRecorder
      if (shadowLineIdx !== null) {
        return;
      }

      if (loopSingleLine && act.lines[activeLineIdx]) {
        const cur = act.lines[activeLineIdx];
        if (cur.end > cur.start && t >= cur.end + 0.06) {
          el.currentTime = Math.max(0, cur.start - 0.04);
          return;
        }
      }

      let hit = -1;
      for (let i = 0; i < act.lines.length; i++) {
        const ln = act.lines[i];
        const nextStart = i + 1 < act.lines.length ? act.lines[i + 1].start : Infinity;
        if (t >= ln.start - 0.08 && t < Math.max(ln.end + 0.25, nextStart - 0.05)) {
          hit = i;
        }
      }
      if (hit >= 0 && hit !== activeLineIdx) {
        setActiveLineIdx(hit);
        onActiveLineChange?.(hit);
        if (autoFollow) {
          lineRefs.current[hit]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }
    }, 110);
    return () => window.clearInterval(timer);
  }, [
    playing,
    loopSingleLine,
    activeLineIdx,
    act.lines,
    autoFollow,
    onActiveLineChange,
    shadowLineIdx,
    checkSingleSegmentStop,
  ]);

  const jumpToLine = (idx: number) => {
    const safeIdx = Math.max(0, Math.min(idx, act.lines.length - 1));
    const ln = act.lines[safeIdx];
    if (!ln) return;
    if (shadowLineIdx !== null && shadowLineIdx !== safeIdx) {
      singleSegmentEndRef.current = null;
      setShadowLineIdx(null);
    }
    setActiveLineIdx(safeIdx);
    onActiveLineChange?.(safeIdx);
    if (shadowLineIdx === safeIdx) {
      playSingleSegment(ln.start, ln.end);
      return;
    }
    playFromTime(Math.max(0, ln.start - 0.04));
  };

  return (
    <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs flex flex-col overflow-hidden">
      <audio
        ref={audioRef}
        src={audioSrc}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onLoadedMetadata={(e) => {
          setDuration(e.currentTarget.duration || 0);
          e.currentTarget.playbackRate = playbackRate;
        }}
        onTimeUpdate={(e) => {
          const el = e.currentTarget;
          const t = el.currentTime;
          setCurrentTime(t);
          checkSingleSegmentStop(el, t);
        }}
        onEnded={() => {
          singleSegmentEndRef.current = null;
          if (shadowLineIdx !== null) {
            setPlaying(false);
            return;
          }
          if (loopSingleLine && act.lines[activeLineIdx]) {
            playFromTime(Math.max(0, act.lines[activeLineIdx].start - 0.04));
            return;
          }
          setPlaying(false);
          if (!isCompleted) handleStageToggleCompleted();
        }}
        onError={() => {
          if (typeof navigator !== 'undefined' && navigator.onLine === false) {
            setPlaying(false);
            setOfflineUncached(true);
            setAudioError('当前处于离线状态且本幕音频未缓存');
            return;
          }
          if (!resolvedBlobSrc && candidateIdx + 1 < candidates.length) {
            setCandidateIdx((c) => c + 1);
          } else {
            setPlaying(false);
            setAudioError('当前音频加载失败，请检查网络连接后点击播放重试');
          }
        }}
      />

      <FamilyAlbumTransportBar
        episode={episode}
        act={act}
        playing={playing}
        currentTime={currentTime}
        duration={duration}
        activeLineIdx={activeLineIdx}
        loopSingleLine={loopSingleLine}
        autoFollow={autoFollow}
        isCompleted={isCompleted}
        subtitleMode={subtitleMode}
        playbackRate={playbackRate}
        audioError={audioError}
        offlineUncached={offlineUncached}
        onFallbackToArticles={handleFallbackToBuiltInArticles}
        onToggleCompleted={handleStageToggleCompleted}
        onTogglePlayPause={() => {
          const el = audioRef.current;
          if (!el) return;
          if (!el.paused) el.pause();
          else playFromTime();
        }}
        onPrevLine={() => jumpToLine(activeLineIdx - 1)}
        onNextLine={() => jumpToLine(activeLineIdx + 1)}
        onSeekTime={(nextT) => {
          setCurrentTime(nextT);
          if (audioRef.current) audioRef.current.currentTime = nextT;
        }}
        onToggleLoopLine={() => setLoopSingleLine((v) => !v)}
        onToggleAutoFollow={() => setAutoFollow((v) => !v)}
        onSubtitleModeChange={onSubtitleModeChange}
        onPlaybackRateChange={onPlaybackRateChange}
      />

      <div className="divide-y divide-slate-100 dark:divide-slate-800/80 max-h-[calc(100vh-19rem)] min-h-[420px] overflow-y-auto">
        {act.lines.map((ln, idx) => {
          const isCurrent = idx === activeLineIdx;
          const isShadowingLine = shadowLineIdx === idx;
          const peeked = Boolean(peekedLines[idx]);
          const hideEn = subtitleMode === 'cn_only' && !peeked;
          const hideCn = subtitleMode === 'en_only' && !peeked;
          const blindBlur = subtitleMode === 'blind' && !peeked;

          return (
            <div
              key={`${act.actId}_${idx}`}
              ref={(el) => {
                lineRefs.current[idx] = el;
              }}
              data-fausa-line={idx}
              className={`px-4 sm:px-5 py-3.5 transition ${
                isCurrent || isShadowingLine
                  ? 'bg-indigo-50/80 dark:bg-indigo-950/35 border-l-4 border-l-indigo-600'
                  : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/35'
              }`}
            >
              <div className="flex items-start gap-3">
                <Tooltip side="right" content={`点读第 ${idx + 1} 句（${formatFausaTime(ln.start)}）`}>
                  <button
                    type="button"
                    onClick={() => jumpToLine(idx)}
                    className={`mt-0.5 px-2 py-1 rounded-lg font-mono text-[11px] font-bold inline-flex items-center gap-1 shrink-0 transition ${
                      isCurrent
                        ? 'bg-indigo-600 text-white shadow-2xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-indigo-600'
                    }`}
                  >
                    <Volume2 className="w-3 h-3" />
                    <span>{formatFausaTime(ln.start)}</span>
                  </button>
                </Tooltip>

                <div
                  className={`flex-1 min-w-0 space-y-1 transition ${
                    blindBlur ? 'blur-[5px] hover:blur-none select-none' : ''
                  }`}
                >
                  {!hideEn ? (
                    <div
                      className={`text-[15px] sm:text-base font-serif leading-relaxed ${
                        isCurrent
                          ? 'font-bold text-slate-950 dark:text-white'
                          : 'text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      <LookupText text={ln.en} />
                    </div>
                  ) : (
                    <div className="text-xs italic text-slate-400">
                      （英文已隐藏 · 看着下方中文尝试口头说出英文，点右侧眼睛核对）
                    </div>
                  )}

                  {!hideCn && ln.cn && (
                    <div className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                      {ln.cn}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {(isCurrent || isShadowingLine) && (
                    <button
                      type="button"
                      data-fausa-shadow-toggle={idx}
                      onClick={() => {
                        if (isShadowingLine) {
                          singleSegmentEndRef.current = null;
                          setShadowLineIdx(null);
                        } else {
                          singleSegmentEndRef.current = null;
                          if (audioRef.current && !audioRef.current.paused) {
                            audioRef.current.pause();
                          }
                          setShadowLineIdx(idx);
                        }
                      }}
                      className={`mt-0.5 px-2.5 py-1 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 transition ${
                        isShadowingLine
                          ? 'bg-indigo-600 text-white shadow-2xs'
                          : 'bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300 hover:border-indigo-500'
                      }`}
                    >
                      <Mic className="w-3 h-3" />
                      <span>{isShadowingLine ? '收起跟读' : '🎙️ 跟读本句'}</span>
                    </button>
                  )}

                  {subtitleMode !== 'bilingual' && (
                    <Tooltip side="top" content={peeked ? '恢复隐藏' : '临时查看本句完整双语'}>
                      <button
                        type="button"
                        onClick={() => setPeekedLines((p) => ({ ...p, [idx]: !p[idx] }))}
                        className={`mt-0.5 p-1.5 rounded-lg text-xs transition ${
                          peeked
                            ? 'bg-indigo-600/12 text-indigo-600 dark:text-indigo-400'
                            : 'text-slate-400 hover:text-slate-600'
                        }`}
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </Tooltip>
                  )}
                </div>
              </div>

              {isShadowingLine && (
                <div className="mt-3 sm:pl-14" data-fausa-shadow-panel={idx}>
                  <Suspense
                    fallback={
                      <div className="px-3 py-2 text-xs text-slate-400">正在加载跟读录音器...</div>
                    }
                  >
                    <InlineShadowRecorder
                      itemKey={`fausa:${act.actId}:${idx}`}
                      referenceText={ln.en}
                      onPlayReference={() => playSingleSegment(ln.start, ln.end)}
                      onClose={() => {
                        singleSegmentEndRef.current = null;
                        setShadowLineIdx(null);
                      }}
                    />
                  </Suspense>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="px-4 sm:px-5 py-3 bg-slate-50/70 dark:bg-slate-950/50 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between text-xs font-bold">
        <button
          type="button"
          disabled={!hasPrevAct}
          onClick={onPrevAct}
          className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 inline-flex items-center gap-1.5 disabled:opacity-35"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>上一幕</span>
        </button>
        <span className="text-slate-400 hidden sm:inline">
          提示：点击台词中任意英文单词可即点即查并加入背词复习库
        </span>
        <button
          type="button"
          disabled={!hasNextAct}
          onClick={onNextAct}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white inline-flex items-center gap-1.5 disabled:opacity-35 transition"
        >
          <span>下一幕</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
