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

export interface AnalyzeAudioBlobVadOptions {
  frameDurationMs?: number;
  threshold?: number;
  fallbackMetrics?: LocalAcousticVadMetrics | null;
  fallbackDurationSec?: number;
}

function computeVadFromPcmChannel(
  samples: Float32Array,
  sampleRate: number,
  frameMs: number,
  threshold: number
): LocalAcousticVadMetrics {
  if (samples.length === 0 || sampleRate <= 0) {
    return {
      totalDurationSec: 0,
      voicedDurationSec: 0,
      voicedRatio: 0,
      pauseCountOver350Ms: 0,
      maxPauseMs: 0,
    };
  }
  const frameSamples = Math.max(1, Math.round((sampleRate * frameMs) / 1000));
  const rmsFrames: number[] = [];
  for (let offset = 0; offset < samples.length; offset += frameSamples) {
    const end = Math.min(samples.length, offset + frameSamples);
    rmsFrames.push(computeTimeDomainRms(samples.subarray(offset, end)));
  }
  const actualFrameMs = (frameSamples / sampleRate) * 1000;
  return computeVadFromRmsFrames(rmsFrames, actualFrameMs, threshold);
}

function tryDecodeRiffWavMono(buf: ArrayBuffer): { samples: Float32Array; sampleRate: number } | null {
  if (buf.byteLength < 44) return null;
  const view = new DataView(buf);
  const readTag = (off: number) =>
    String.fromCharCode(
      view.getUint8(off),
      view.getUint8(off + 1),
      view.getUint8(off + 2),
      view.getUint8(off + 3)
    );
  if (readTag(0) !== 'RIFF' || readTag(8) !== 'WAVE') return null;

  let audioFormat = 1;
  let numChannels = 1;
  let sampleRate = 16000;
  let bitsPerSample = 16;
  let dataOffset = -1;
  let dataLength = 0;

  let pos = 12;
  while (pos + 8 <= buf.byteLength) {
    const chunkId = readTag(pos);
    const chunkSize = view.getUint32(pos + 4, true);
    const chunkDataStart = pos + 8;
    if (chunkId === 'fmt ' && chunkSize >= 16 && chunkDataStart + 16 <= buf.byteLength) {
      audioFormat = view.getUint16(chunkDataStart, true);
      numChannels = Math.max(1, view.getUint16(chunkDataStart + 2, true));
      sampleRate = view.getUint32(chunkDataStart + 4, true);
      bitsPerSample = view.getUint16(chunkDataStart + 14, true);
    } else if (chunkId === 'data') {
      dataOffset = chunkDataStart;
      dataLength = Math.min(chunkSize, buf.byteLength - chunkDataStart);
      break;
    }
    pos = chunkDataStart + chunkSize + (chunkSize % 2);
  }

  if (dataOffset < 0 || dataLength <= 0 || sampleRate <= 0) return null;
  const bytesPerSample = Math.max(1, bitsPerSample >> 3);
  const blockAlign = numChannels * bytesPerSample;
  const frameCount = Math.floor(dataLength / blockAlign);
  if (frameCount <= 0) return null;

  const out = new Float32Array(frameCount);
  for (let i = 0; i < frameCount; i++) {
    const base = dataOffset + i * blockAlign;
    let sum = 0;
    for (let ch = 0; ch < numChannels; ch++) {
      const sOff = base + ch * bytesPerSample;
      if (audioFormat === 3 && bitsPerSample === 32) {
        sum += view.getFloat32(sOff, true);
      } else if (bitsPerSample === 16) {
        sum += view.getInt16(sOff, true) / 32768;
      } else if (bitsPerSample === 8) {
        sum += (view.getUint8(sOff) - 128) / 128;
      }
    }
    out[i] = sum / numChannels;
  }
  return { samples: out, sampleRate };
}

/**
 * Decodes an audio `Blob` offline via WebAudio `decodeAudioData` (or pure-JS RIFF/WAV
 * fallback in headless environments) and computes `LocalAcousticVadMetrics` (`P0-10`).
 */
export async function analyzeAudioBlobVad(
  blob: Blob | null | undefined,
  options?: AnalyzeAudioBlobVadOptions
): Promise<LocalAcousticVadMetrics> {
  const frameMs = options?.frameDurationMs ?? DEFAULT_VAD_FRAME_MS;
  const threshold = options?.threshold ?? DEFAULT_VAD_RMS_THRESHOLD;
  const fallbackSec = Math.max(0, Math.round((options?.fallbackDurationSec ?? 0) * 100) / 100);
  const emptyMetrics = (sec = 0): LocalAcousticVadMetrics => ({
    totalDurationSec: sec,
    voicedDurationSec: 0,
    voicedRatio: 0,
    pauseCountOver350Ms: 0,
    maxPauseMs: 0,
  });

  if (!blob || blob.size === 0) {
    return emptyMetrics(0);
  }

  let buf: ArrayBuffer | null = null;
  try {
    buf =
      typeof blob.arrayBuffer === 'function'
        ? await blob.arrayBuffer()
        : await new Response(blob).arrayBuffer();
  } catch {
    buf = null;
  }

  if (buf && buf.byteLength > 0) {
    const wavDecoded = tryDecodeRiffWavMono(buf);
    if (wavDecoded) {
      return computeVadFromPcmChannel(wavDecoded.samples, wavDecoded.sampleRate, frameMs, threshold);
    }

    const g = globalThis as unknown as {
      AudioContext?: typeof AudioContext;
      webkitAudioContext?: typeof AudioContext;
    };
    const AudioCtx = g.AudioContext || g.webkitAudioContext;
    if (AudioCtx) {
      let ctx: AudioContext | null = null;
      try {
        ctx = new AudioCtx();
        const audioBuffer = await ctx.decodeAudioData(buf.slice(0));
        if (audioBuffer && audioBuffer.length > 0 && audioBuffer.numberOfChannels > 0) {
          const channel0 = audioBuffer.getChannelData(0);
          return computeVadFromPcmChannel(channel0, audioBuffer.sampleRate, frameMs, threshold);
        }
      } catch {
        // Degrade to live stream fallbackMetrics if codec cannot be decoded offline
      } finally {
        if (ctx && ctx.state !== 'closed') {
          void ctx.close().catch(() => {});
        }
      }
    }
  }

  if (options?.fallbackMetrics && options.fallbackMetrics.totalDurationSec > 0) {
    return options.fallbackMetrics;
  }

  return emptyMetrics(fallbackSec);
}
