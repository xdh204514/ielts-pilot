import React, { useEffect, useRef, useState } from 'react';
import { Mic, Play, RotateCcw, Square, Volume2, X } from 'lucide-react';
import { registerAudioStopHook, stopAllAudio } from '../engine/audioEngine';
import {
  DEFAULT_MAX_RECORD_SECONDS,
  useAudioRecorder,
  type RecordedAudioResult,
} from '../engine/useAudioRecorder';
import { lookupWordSyllables } from '../engine/wordLookup';

export interface InlineShadowRecorderProps {
  /** Unique key per line/sentence; changing it immediately resets & releases temporary audio resources. */
  itemKey: string;
  /** Reference English sentence used to extract offline dictionary stress targets (`lookupWordSyllables`). */
  referenceText: string;
  /** Optional contextual focus cue (e.g., `核心骨架：...`). */
  focusTip?: string;
  /** Synchronous reference audio playback callback (must stay synchronous for iOS Safari gesture rules). */
  onPlayReference: () => void;
  /** Non-blocking callback fired once a recording finishes. */
  onRecorded?: (result: RecordedAudioResult) => void;
  /** Optional close handler when embedded in a collapsible/toggleable panel. */
  onClose?: () => void;
  /** Maximum recording seconds before auto-stop (default 20s). */
  maxSeconds?: number;
}

const FUNCTION_STOPWORDS = new Set([
  'that', 'this', 'with', 'from', 'have', 'been', 'were', 'will', 'would', 'could', 'should',
  'they', 'them', 'their', 'there', 'these', 'those', 'what', 'when', 'where', 'which', 'while',
  'your', 'ours', 'hers', 'into', 'onto', 'over', 'under', 'then', 'than', 'very', 'just', 'also',
  'some', 'more', 'most', 'only', 'such', 'does', 'dont', 'didnt', 'cant', 'wont', 'about',
  'after', 'before', 'because', 'through', 'between', 'without', 'around', 'really', 'going',
]);

/**
 * Extracts 2~3 multi-syllable content word stress breakdowns (e.g. `rec·om·MEND`, `sug·GEST`)
 * from the cached offline dictionary via `lookupWordSyllables()`.
 */
export async function extractStressTargets(
  referenceText: string,
  maxTargets = 3
): Promise<string[]> {
  const rawMatches = referenceText.match(/[A-Za-z]+/g) || [];
  if (rawMatches.length === 0) return [];

  const seen = new Set<string>();
  const primary: Array<{ word: string; order: number }> = [];
  const secondary: Array<{ word: string; order: number }> = [];

  rawMatches.forEach((token, idx) => {
    const lower = token.toLowerCase();
    if (lower.length < 4 || seen.has(lower)) return;
    seen.add(lower);
    if (FUNCTION_STOPWORDS.has(lower)) {
      secondary.push({ word: lower, order: idx });
    } else {
      primary.push({ word: lower, order: idx });
    }
  });

  const resolveBatch = async (
    items: Array<{ word: string; order: number }>
  ): Promise<Array<{ syllables: string; order: number; parts: number; len: number }>> => {
    const lookedUp = await Promise.all(
      items.map(async (item) => {
        const syllables = await lookupWordSyllables(item.word);
        if (!syllables || !syllables.includes('·')) return null;
        return {
          syllables,
          order: item.order,
          parts: syllables.split('·').length,
          len: item.word.length,
        };
      })
    );
    return lookedUp.filter(
      (x): x is { syllables: string; order: number; parts: number; len: number } => x !== null
    );
  };

  let hits = await resolveBatch(primary);
  if (hits.length < 2 && secondary.length > 0) {
    const fallbackHits = await resolveBatch(secondary);
    hits = [...hits, ...fallbackHits];
  }

  if (hits.length === 0) return [];

  const ranked = [...hits]
    .sort((a, b) => b.parts - a.parts || b.len - a.len || a.order - b.order);

  const uniqueBySyllables: typeof ranked = [];
  const seenSyllables = new Set<string>();
  for (const item of ranked) {
    const key = item.syllables.toLowerCase();
    if (seenSyllables.has(key)) continue;
    seenSyllables.add(key);
    uniqueBySyllables.push(item);
    if (uniqueBySyllables.length >= maxTargets) break;
  }

  return uniqueBySyllables.sort((a, b) => a.order - b.order).map((h) => h.syllables);
}

/**
 * Pure in-memory, Safari-safe single-sentence shadow recorder.
 * - Minimal 3-step UX: 1) 🔊 听原声  2) 🎙️ 开始跟读 / ⏹ 停止（x s）  3) Side-by-side 🔊 再听原声 + ▶️ 听我的跟读
 * - ZERO async `onEnded` chained `play()` calls (100% synchronous user-gesture playback for iOS Safari).
 * - Never writes to `speakingTakes` or IndexedDB.
 */
export const InlineShadowRecorder: React.FC<InlineShadowRecorderProps> = ({
  itemKey,
  referenceText,
  focusTip,
  onPlayReference,
  onRecorded,
  onClose,
  maxSeconds = DEFAULT_MAX_RECORD_SECONDS,
}) => {
  const playbackAudioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlayingTake, setIsPlayingTake] = useState(false);
  const [stressTargets, setStressTargets] = useState<string[]>([]);

  const {
    isSupported,
    isRecording,
    elapsedSeconds,
    audioUrl,
    durationSeconds,
    degradedMessage,
    startRecording,
    stopRecording,
  } = useAudioRecorder({
    itemKey,
    maxSeconds,
    onRecorded,
  });

  // Register local playback element with global stopAllAudio() to guarantee zero crosstalk
  useEffect(() => {
    return registerAudioStopHook(() => {
      const el = playbackAudioRef.current;
      if (el && !el.paused) {
        try {
          el.pause();
        } catch {
          // Ignore pause error
        }
      }
      setIsPlayingTake(false);
    });
  }, []);

  // Reset local playback state whenever itemKey or audioUrl changes
  useEffect(() => {
    const el = playbackAudioRef.current;
    if (el && !el.paused) {
      try {
        el.pause();
      } catch {
        // Ignore
      }
    }
    setIsPlayingTake(false);
  }, [itemKey, audioUrl]);

  // Asynchronously extract 2~3 real multi-syllable stress targets from the offline dictionary
  useEffect(() => {
    let alive = true;
    setStressTargets([]);
    if (!referenceText.trim()) return;
    void extractStressTargets(referenceText, 3)
      .then((targets) => {
        if (alive) setStressTargets(targets);
      })
      .catch(() => {
        // Non-critical enrichment
      });
    return () => {
      alive = false;
    };
  }, [referenceText]);

  const stopTakePlayback = () => {
    const el = playbackAudioRef.current;
    if (el && !el.paused) {
      try {
        el.pause();
      } catch {
        // Ignore
      }
    }
    setIsPlayingTake(false);
  };

  // Synchronous user-gesture handler for reference audio (iOS Safari safe)
  const handlePlayReference = () => {
    stopTakePlayback();
    onPlayReference();
  };

  // Synchronous user-gesture handler for recorded audio playback (iOS Safari safe, zero async chain)
  const handleTogglePlayTake = () => {
    const el = playbackAudioRef.current;
    if (!el || !audioUrl) return;
    if (!el.paused) {
      el.pause();
      setIsPlayingTake(false);
      return;
    }
    stopAllAudio();
    try {
      el.currentTime = 0;
    } catch {
      // Ignore seek error before metadata
    }
    setIsPlayingTake(true);
    const playPromise = el.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      void playPromise.catch(() => {
        setIsPlayingTake(false);
      });
    }
  };

  const handleStartRecording = () => {
    stopTakePlayback();
    void startRecording();
  };

  const hasRecording = Boolean(audioUrl && !isRecording);

  return (
    <div
      data-inline-shadow-recorder="true"
      data-shadow-item-key={itemKey}
      className="rounded-xl border border-indigo-200/80 dark:border-indigo-800/70 bg-indigo-50/55 dark:bg-indigo-950/30 px-3.5 py-3 space-y-2.5 text-xs"
    >
      {/* Hidden in-DOM audio element keeps play() 100% synchronous inside click gesture on iOS Safari */}
      {audioUrl && (
        <audio
          ref={playbackAudioRef}
          src={audioUrl}
          preload="auto"
          playsInline
          onEnded={() => setIsPlayingTake(false)}
          onPause={() => setIsPlayingTake(false)}
          onError={() => setIsPlayingTake(false)}
          className="hidden"
        />
      )}

      {/* Row 1: Action controls (3-step minimal flow) */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {!hasRecording ? (
            <>
              <button
                type="button"
                data-shadow-btn="play-ref"
                onClick={handlePlayReference}
                disabled={isRecording}
                className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-indigo-500 text-slate-800 dark:text-slate-100 font-bold inline-flex items-center gap-1.5 disabled:opacity-45 transition"
              >
                <Volume2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                <span>🔊 听原声</span>
              </button>

              {isSupported && !isRecording && (
                <button
                  type="button"
                  data-shadow-btn="start-record"
                  onClick={handleStartRecording}
                  className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold inline-flex items-center gap-1.5 shadow-2xs transition"
                >
                  <Mic className="w-3.5 h-3.5" />
                  <span>🎙️ 开始跟读</span>
                </button>
              )}

              {isRecording && (
                <button
                  type="button"
                  data-shadow-btn="stop-record"
                  onClick={stopRecording}
                  className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-bold inline-flex items-center gap-1.5 shadow-2xs animate-pulse"
                >
                  <Square className="w-3 h-3 fill-current" />
                  <span>⏹ 停止（{elapsedSeconds} s）</span>
                </button>
              )}
            </>
          ) : (
            <>
              {/* Step 3: Side-by-side adjacent buttons for 100% synchronous user-gesture A/B comparison */}
              <div className="inline-flex flex-wrap items-center gap-1.5" data-shadow-compare-pair="true">
                <button
                  type="button"
                  data-shadow-btn="replay-ref"
                  onClick={handlePlayReference}
                  className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-indigo-300 dark:border-indigo-700 hover:border-indigo-500 text-indigo-900 dark:text-indigo-100 font-bold inline-flex items-center gap-1.5 transition"
                >
                  <Volume2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  <span>🔊 再听原声</span>
                </button>

                <button
                  type="button"
                  data-shadow-btn="play-take"
                  onClick={handleTogglePlayTake}
                  className={`px-3 py-1.5 rounded-lg font-bold inline-flex items-center gap-1.5 shadow-2xs transition ${
                    isPlayingTake
                      ? 'bg-emerald-700 text-white'
                      : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  }`}
                >
                  {isPlayingTake ? (
                    <>
                      <Square className="w-3 h-3 fill-current" />
                      <span>⏹ 停止回放</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>▶️ 听我的跟读</span>
                    </>
                  )}
                </button>
              </div>

              <button
                type="button"
                data-shadow-btn="rerecord"
                onClick={handleStartRecording}
                className="px-2.5 py-1.5 rounded-lg bg-white/90 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-rose-400 text-slate-600 dark:text-slate-300 font-bold inline-flex items-center gap-1 transition"
              >
                <RotateCcw className="w-3 h-3" />
                <span>重录</span>
              </button>

              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                {durationSeconds.toFixed(1)}s · 仅内存临时对比
              </span>
            </>
          )}
        </div>

        {onClose && (
          <button
            type="button"
            data-shadow-btn="close"
            onClick={onClose}
            aria-label="收起跟读录音"
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-white/70 dark:hover:bg-slate-800 transition"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Graceful degradation message when mic is unavailable or denied */}
      {degradedMessage && (
        <div
          data-shadow-degraded="true"
          className="px-2.5 py-1.5 rounded-lg bg-amber-500/12 border border-amber-500/25 text-amber-900 dark:text-amber-200 text-[11px] font-medium"
        >
          {degradedMessage}
        </div>
      )}

      {/* Row 2: Real data-driven 1-line self-check focus */}
      <div
        data-shadow-focus-line="true"
        className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed"
      >
        <span className="font-bold text-indigo-700 dark:text-indigo-300 shrink-0">🎯 回听自检：</span>
        {focusTip && (
          <span className="px-1.5 py-0.5 rounded bg-white/85 dark:bg-slate-900/80 border border-indigo-200/70 dark:border-indigo-800 font-mono text-indigo-800 dark:text-indigo-200">
            {focusTip}
          </span>
        )}
        {stressTargets.length > 0 ? (
          <span className="inline-flex flex-wrap items-center gap-1">
            <span className="text-slate-500 dark:text-slate-400">本句重音靶子：</span>
            {stressTargets.map((syl) => (
              <span
                key={syl}
                data-shadow-stress-target="true"
                className="px-1.5 py-0.5 rounded bg-indigo-600/10 dark:bg-indigo-400/15 text-indigo-800 dark:text-indigo-200 font-mono font-bold"
              >
                {syl}
              </span>
            ))}
          </span>
        ) : !focusTip ? (
          <span>对照原声的连读、重音落点与句尾语调</span>
        ) : null}
      </div>
    </div>
  );
};

export default InlineShadowRecorder;
