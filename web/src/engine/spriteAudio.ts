/**
 * Pre-generated static MP3 Audio Sprite Engine (V7.1 §2 Stage 4 / §4 / §5.4).
 *
 * - Fetches `audio/<stageId>/<lessonId>.json` + `.mp3` via CacheFirst-compatible fetch -> Blob -> ObjectURL
 *   so iPad Safari & offline PWA play sprites cleanly with zero Range-request failures.
 * - Slices exact sentence cues `[startSec, endSec]` for Ear2Finger/LiTy-inspired intensive listening:
 *   0.8x / 1.0x / 1.2x speed, single-sentence loop, and show/hide transcript.
 */

import { registerAudioStopHook, stopAllAudio } from './audioEngine';

export interface SpriteCue {
  cueId: string;
  drillIndex: number;
  drillKind: string;
  turnIndex: number;
  speaker: string;
  voice: string;
  text: string;
  startSec: number;
  endSec: number;
  audioType?: 'synthetic' | 'human';
  accent?: string;
  clipLabel?: string;
}

export interface LessonAudioSpriteMeta {
  lessonId: string;
  stageId: string;
  audioFile: string;
  audioUrl: string;
  format: string;
  durationSec: number;
  audioType: 'synthetic' | 'human';
  synthesisLabel?: string;
  voicesUsed?: string[];
  cues: SpriteCue[];
}

const metaCache = new Map<string, Promise<LessonAudioSpriteMeta | null>>();
const blobUrlCache = new Map<string, Promise<string | null>>();

let spriteAudioEl: HTMLAudioElement | null = null;
let spriteSeq = 0;
let rafId: number | null = null;

function resolveBaseUrl(relPath: string): string {
  const base = (import.meta.env.BASE_URL || './').replace(/\/+$/, '');
  const cleanRel = relPath.replace(/^\/+/, '');
  return `${base}/${cleanRel}`;
}

export function inferStageIdFromLessonId(lessonId: string): string | null {
  const m = lessonId.match(/^L(\d+)\./i);
  if (!m) return null;
  return `stage_${m[1]}`;
}

export function loadLessonAudioSprite(
  lessonId: string,
  stageId?: string
): Promise<LessonAudioSpriteMeta | null> {
  const resolvedStage = stageId || inferStageIdFromLessonId(lessonId);
  if (!resolvedStage || typeof fetch === 'undefined') return Promise.resolve(null);
  const key = `${resolvedStage}/${lessonId}`;
  const cached = metaCache.get(key);
  if (cached) return cached;

  const p = (async (): Promise<LessonAudioSpriteMeta | null> => {
    try {
      const url = resolveBaseUrl(`audio/${resolvedStage}/${lessonId}.json`);
      const resp = await fetch(url);
      if (!resp.ok) return null;
      const contentType = resp.headers.get('content-type') || '';
      if (!contentType.includes('json')) {
        // Avoid SPA fallback HTML being parsed as JSON
        const txt = await resp.text();
        if (!txt.trim().startsWith('{')) return null;
        return JSON.parse(txt) as LessonAudioSpriteMeta;
      }
      return (await resp.json()) as LessonAudioSpriteMeta;
    } catch {
      return null;
    }
  })();

  metaCache.set(key, p);
  return p;
}

async function getSpriteBlobUrl(audioUrlRel: string): Promise<string | null> {
  const cached = blobUrlCache.get(audioUrlRel);
  if (cached) return cached;

  const p = (async (): Promise<string | null> => {
    try {
      const url = resolveBaseUrl(audioUrlRel);
      const resp = await fetch(url);
      if (!resp.ok) return null;
      const blob = await resp.blob();
      if (blob.size < 256) return null;
      return URL.createObjectURL(blob);
    } catch {
      return null;
    }
  })();

  blobUrlCache.set(audioUrlRel, p);
  return p;
}

function getSpriteAudio(): HTMLAudioElement {
  if (!spriteAudioEl) {
    spriteAudioEl = new Audio();
    spriteAudioEl.preload = 'auto';
  }
  return spriteAudioEl;
}

export function stopSpriteAudio(): void {
  spriteSeq++;
  if (rafId !== null && typeof cancelAnimationFrame !== 'undefined') {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
  if (spriteAudioEl) {
    spriteAudioEl.onended = null;
    spriteAudioEl.onerror = null;
    spriteAudioEl.pause();
  }
}

registerAudioStopHook(stopSpriteAudio);

export async function playSpriteCueRange(params: {
  meta: LessonAudioSpriteMeta;
  cues: SpriteCue[];
  rate: number;
  loop?: boolean;
  onActiveCue?: (cueId: string | null) => void;
  onEnd?: () => void;
}): Promise<boolean> {
  const { meta, cues, rate, loop = false, onActiveCue, onEnd } = params;
  if (cues.length === 0) return false;

  stopAllAudio();
  stopSpriteAudio();
  const mySeq = spriteSeq;

  const blobUrl = await getSpriteBlobUrl(meta.audioUrl);
  if (mySeq !== spriteSeq) return true;
  if (!blobUrl) return false;

  const audio = getSpriteAudio();
  const startSec = cues[0].startSec;
  const endSec = cues[cues.length - 1].endSec;

  if (audio.src !== blobUrl) {
    audio.src = blobUrl;
    await new Promise<void>((resolve) => {
      if (audio.readyState >= 1) {
        resolve();
        return;
      }
      const done = () => {
        audio.removeEventListener('loadedmetadata', done);
        audio.removeEventListener('error', done);
        resolve();
      };
      audio.addEventListener('loadedmetadata', done, { once: true });
      audio.addEventListener('error', done, { once: true });
    });
  }
  if (mySeq !== spriteSeq) return true;

  audio.preservesPitch = true;
  audio.playbackRate = rate;
  audio.currentTime = Math.max(0, startSec - 0.02);

  const watchBoundary = () => {
    if (mySeq !== spriteSeq) return;
    const t = audio.currentTime;
    const active = cues.find((c) => t >= c.startSec - 0.05 && t <= c.endSec + 0.08);
    onActiveCue?.(active ? active.cueId : null);

    if (t >= endSec + 0.04 || audio.ended) {
      if (loop) {
        audio.currentTime = Math.max(0, startSec - 0.02);
        void audio.play();
      } else {
        audio.pause();
        onActiveCue?.(null);
        onEnd?.();
        return;
      }
    }
    rafId = requestAnimationFrame(watchBoundary);
  };

  audio.onended = () => {
    if (mySeq !== spriteSeq) return;
    if (loop) {
      audio.currentTime = Math.max(0, startSec - 0.02);
      void audio.play();
    } else {
      onActiveCue?.(null);
      onEnd?.();
    }
  };

  try {
    await audio.play();
    rafId = requestAnimationFrame(watchBoundary);
    return true;
  } catch {
    onActiveCue?.(null);
    return false;
  }
}

export function clearSpriteCachesForTest(): void {
  stopSpriteAudio();
  metaCache.clear();
  blobUrlCache.clear();
}
