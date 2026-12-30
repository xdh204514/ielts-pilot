import React, { useEffect, useRef, useState } from 'react';
import { Mic, Play, RotateCcw, Square, Target, Volume2, X } from 'lucide-react';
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
 * - Minimal 3-step UX: 1) 听原声  2) 开始跟读 / 停止（x s）  3) Side-by-side 再听原声 + 听我的跟读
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
      className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-inset)] px-4 py-3.5 space-y-3 text-xs"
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
                className="min-h-[42px] px-3.5 py-2 rounded-[10px] bg-[var(--surface-card)] border border-[var(--border-strong)] hover:border-[var(--brand-text)] text-[var(--ink-primary)] font-medium inline-flex items-center gap-1.5 disabled:opacity-45 transition"
              >
                <Volume2 className="w-4 h-4 stroke-[1.75] text-[var(--ink-secondary)]" aria-hidden="true" />
                <span>听原声</span>
              </button>

              {isSupported && !isRecording && (
                <button
                  type="button"
                  data-shadow-btn="start-record"
                  onClick={handleStartRecording}
                  className="min-h-[42px] px-3.5 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium inline-flex items-center gap-1.5 transition"
                >
                  <Mic className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                  <span>开始跟读</span>
                </button>
              )}

              {isRecording && (
                <button
                  type="button"
                  data-shadow-btn="stop-record"
                  onClick={stopRecording}
                  className="min-h-[42px] px-3.5 py-2 rounded-[10px] bg-[var(--status-danger)] text-white font-medium inline-flex items-center gap-1.5 animate-pulse"
                >
                  <Square className="w-3.5 h-3.5 stroke-[1.75] fill-current" aria-hidden="true" />
                  <span>停止（{elapsedSeconds} s）</span>
                </button>
              )}
            </>
          ) : (
            <>
              {/* Step 3: Side-by-side adjacent buttons for 100% synchronous user-gesture A/B comparison */}
              <div className="inline-flex flex-wrap items-center gap-2" data-shadow-compare-pair="true">
                <button
                  type="button"
                  data-shadow-btn="replay-ref"
                  onClick={handlePlayReference}
                  className="min-h-[42px] px-3.5 py-2 rounded-[10px] bg-[var(--surface-card)] border border-[var(--border-strong)] hover:border-[var(--brand-text)] text-[var(--ink-primary)] font-medium inline-flex items-center gap-1.5 transition"
                >
                  <Volume2 className="w-4 h-4 stroke-[1.75] text-[var(--ink-secondary)]" aria-hidden="true" />
                  <span>再听原声</span>
                </button>

                <button
                  type="button"
                  data-shadow-btn="play-take"
                  onClick={handleTogglePlayTake}
                  className="min-h-[42px] px-3.5 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium inline-flex items-center gap-1.5 transition"
                >
                  {isPlayingTake ? (
                    <>
                      <Square className="w-3.5 h-3.5 stroke-[1.75] fill-current" aria-hidden="true" />
                      <span>停止回放</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 stroke-[1.75] fill-current" aria-hidden="true" />
                      <span>听我的跟读</span>
                    </>
                  )}
                </button>
              </div>

              <button
                type="button"
                data-shadow-btn="rerecord"
                onClick={handleStartRecording}
                className="min-h-[42px] px-3 py-2 rounded-[10px] bg-[var(--surface-card)] border border-[var(--border-strong)] hover:border-[var(--brand-text)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] font-medium inline-flex items-center gap-1.5 transition"
              >
                <RotateCcw className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>重录</span>
              </button>

              <span className="text-xs font-mono text-[var(--ink-muted)] tabular-nums">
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
            title="收起跟读录音"
            className="p-1.5 rounded-md text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-card)] transition"
          >
            <X className="w-4 h-4 stroke-[1.75]" />
          </button>
        )}
      </div>

      {/* Graceful degradation message when mic is unavailable or denied */}
      {degradedMessage && (
        <div
          data-shadow-degraded="true"
          className="border-l-2 border-[var(--status-warning)] pl-3 py-0.5 text-[var(--status-warning)] text-xs font-medium"
        >
          {degradedMessage}
        </div>
      )}

      {/* Row 2: Real data-driven 1-line self-check focus */}
      <div
        data-shadow-focus-line="true"
        className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-[var(--ink-secondary)] leading-relaxed"
      >
        <span className="font-medium text-[var(--ink-primary)] shrink-0 inline-flex items-center gap-1">
          <Target className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-secondary)]" aria-hidden="true" />
          <span>回听自检：</span>
        </span>
        {focusTip && (
          <span className="px-2 py-0.5 rounded-md bg-[var(--surface-card)] border border-[var(--border-hairline)] font-mono text-[var(--ink-primary)]">
            {focusTip}
          </span>
        )}
        {stressTargets.length > 0 ? (
          <span className="inline-flex flex-wrap items-center gap-1.5">
            <span className="text-[var(--ink-muted)]">本句重音靶子：</span>
            {stressTargets.map((syl) => (
              <span
                key={syl}
                data-shadow-stress-target="true"
                className="px-2 py-0.5 rounded-md bg-[var(--surface-card)] border border-[var(--border-hairline)] text-[var(--ink-primary)] font-mono font-medium"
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
