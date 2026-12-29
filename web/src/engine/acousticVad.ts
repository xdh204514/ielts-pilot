import type { LocalAcousticVadMetrics } from '../types/v8';
export type { LocalAcousticVadMetrics };

export const DEFAULT_VAD_RMS_THRESHOLD = 0.015;
export const DEFAULT_VAD_FRAME_MS = 50;
export const VAD_PAUSE_THRESHOLD_MS = 350;

export function computeTimeDomainRms(samples: Float32Array | Uint8Array): number {
  const len = samples.length;
  if (len === 0) return 0;
  let sumSq = 0;
  if (samples instanceof Float32Array) {
    for (let i = 0; i < len; i++) sumSq += samples[i] * samples[i];
  } else {
    for (let i = 0; i < len; i++) {
      const s = (samples[i] - 128) / 128;
      sumSq += s * s;
    }
  }
  return Math.sqrt(sumSq / len);
}

export function computeVadFromRmsFrames(
  rmsFrames: ArrayLike<number>,
  frameDurationMs: number,
  threshold: number = DEFAULT_VAD_RMS_THRESHOLD
): LocalAcousticVadMetrics {
  const count = rmsFrames.length;
  if (count === 0 || frameDurationMs <= 0) {
    return { totalDurationSec: 0, voicedDurationSec: 0, voicedRatio: 0, pauseCountOver350Ms: 0, maxPauseMs: 0 };
  }
  let voicedFrames = 0, silenceFrames = 0, pauseCountOver350Ms = 0, maxPauseMs = 0;
  const flushSilence = () => {
    if (silenceFrames <= 0) return;
    const pauseMs = Math.round(silenceFrames * frameDurationMs);
    if (pauseMs > maxPauseMs) maxPauseMs = pauseMs;
    if (pauseMs > VAD_PAUSE_THRESHOLD_MS) pauseCountOver350Ms += 1;
    silenceFrames = 0;
  };
  for (let i = 0; i < count; i++) {
    if (rmsFrames[i] >= threshold) { flushSilence(); voicedFrames += 1; }
    else silenceFrames += 1;
  }
  flushSilence();
  const totalMs = count * frameDurationMs;
  const voicedMs = voicedFrames * frameDurationMs;
  return {
    totalDurationSec: Math.round((totalMs / 1000) * 100) / 100,
    voicedDurationSec: Math.round((voicedMs / 1000) * 100) / 100,
    voicedRatio: Math.min(1, Math.max(0, Math.round((voicedMs / totalMs) * 10000) / 10000)),
    pauseCountOver350Ms,
    maxPauseMs,
  };
}

export interface LiveAcousticVadSession {
  finalize: (fallbackDurationSec?: number) => LocalAcousticVadMetrics;
  dispose: () => void;
}

export function createLiveAcousticVad(
  stream: MediaStream,
  options?: { frameDurationMs?: number; threshold?: number }
): LiveAcousticVadSession {
  const frameMs = options?.frameDurationMs ?? DEFAULT_VAD_FRAME_MS;
  const threshold = options?.threshold ?? DEFAULT_VAD_RMS_THRESHOLD;
  const g = globalThis as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext };
  const AudioCtx = g.AudioContext || g.webkitAudioContext;
  const empty = (sec = 0): LocalAcousticVadMetrics => ({
    totalDurationSec: Math.max(0, Math.round(sec * 100) / 100),
    voicedDurationSec: 0, voicedRatio: 0, pauseCountOver350Ms: 0, maxPauseMs: 0,
  });
  if (!AudioCtx) return { finalize: empty, dispose: () => {} };

  const frames: number[] = [];
  let disposed = false;
  let ctx: AudioContext | null = null;
  let source: MediaStreamAudioSourceNode | null = null;
  let analyser: AnalyserNode | null = null;
  let timer: ReturnType<typeof setInterval> | null = null;
  let sampleOnce = () => {};
  try {
    ctx = new AudioCtx();
    if (ctx.state === 'suspended' && typeof ctx.resume === 'function') void ctx.resume().catch(() => {});
    source = ctx.createMediaStreamSource(stream);
    analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    source.connect(analyser);
    const fBuf = typeof analyser.getFloatTimeDomainData === 'function' ? new Float32Array(1024) : null;
    const bBuf = !fBuf ? new Uint8Array(1024) : null;
    sampleOnce = () => {
      if (disposed || !analyser) return;
      if (fBuf) { analyser.getFloatTimeDomainData(fBuf); frames.push(computeTimeDomainRms(fBuf)); }
      else if (bBuf) { analyser.getByteTimeDomainData(bBuf); frames.push(computeTimeDomainRms(bBuf)); }
    };
    timer = setInterval(sampleOnce, frameMs);
  } catch { /* degrade cleanly */ }
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    if (timer !== null) clearInterval(timer);
    try { source?.disconnect(); analyser?.disconnect(); } catch {}
    if (ctx && ctx.state !== 'closed') void ctx.close().catch(() => {});
    source = null; analyser = null; ctx = null;
  };
  return {
    finalize: (fallbackSec = 0) => {
      if (!disposed && frames.length === 0) sampleOnce();
      dispose();
      return frames.length > 0 ? computeVadFromRmsFrames(frames, frameMs, threshold) : empty(fallbackSec);
    },
    dispose,
  };
}
