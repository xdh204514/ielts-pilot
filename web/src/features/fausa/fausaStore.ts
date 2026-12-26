import type { FausaManifest, FausaProgressState, FausaSearchHit } from './types';

const STORAGE_KEY = 'ielts_pilot_fausa_progress_v1';
const DEFAULT_MEDIA_BASE = 'https://audio.204514.xyz/fausa';
const FALLBACK_EPISODES_URL =
  'https://cdn.jsdelivr.net/gh/shaozhengmao/family-album-usa-studied@main/episodes.json';
const FALLBACK_AUDIO_BASE =
  'https://cdn.jsdelivr.net/gh/shaozhengmao/family-album-usa-studied@main/audio-acts';

let cachedManifest: FausaManifest | null = null;
let inflightManifest: Promise<FausaManifest> | null = null;

export function getFausaMediaBaseUrl(): string {
  const envUrl =
    typeof import.meta !== 'undefined' && import.meta.env?.VITE_FAUSA_BASE_URL
      ? String(import.meta.env.VITE_FAUSA_BASE_URL).trim()
      : '';
  return (envUrl || DEFAULT_MEDIA_BASE).replace(/\/+$/, '');
}

export function buildFausaAudioCandidates(audioFile: string): string[] {
  const cleanFile = audioFile.replace(/^.*[/\\]/, '');
  const primaryBase = getFausaMediaBaseUrl();
  return [`${primaryBase}/audio/${cleanFile}`, `${FALLBACK_AUDIO_BASE}/${cleanFile}`];
}

function normalizeRawManifest(raw: unknown): FausaManifest {
  const doc = raw as {
    version?: string;
    episodes?: Array<{
      id: number;
      title: string;
      titleCn?: string;
      acts: Array<{
        actId?: string;
        actIndex?: number;
        label?: string;
        audioFile?: string;
        audio?: string;
        lines?: Array<{ en?: string; cn?: string; start?: number; end?: number }>;
      }>;
    }>;
  };
  if (!doc || !Array.isArray(doc.episodes) || doc.episodes.length === 0) {
    throw new Error('剧集台词清单格式无效');
  }

  let actCount = 0;
  let lineCount = 0;
  const episodes = doc.episodes.map((ep) => {
    const acts = (ep.acts || []).map((act, idx) => {
      const audioFile = (act.audioFile || act.audio || '').replace(/^.*[/\\]/, '');
      const actId = act.actId || audioFile.replace(/\.mp3$/i, '') || `e${String(ep.id).padStart(2, '0')}_a${idx + 1}`;
      const lines = (act.lines || [])
        .filter((ln) => Boolean(ln?.en && String(ln.en).trim()))
        .map((ln) => ({
          en: String(ln.en || '').trim(),
          cn: String(ln.cn || '').trim(),
          start: Number(ln.start ?? 0),
          end: Number(ln.end ?? 0),
        }));
      actCount += 1;
      lineCount += lines.length;
      return {
        actId,
        actIndex: act.actIndex || idx + 1,
        label: act.label || `Act ${idx + 1}`,
        audioFile,
        lines,
      };
    });
    return {
      id: Number(ep.id),
      title: String(ep.title || '').trim(),
      titleCn: String(ep.titleCn || '').trim(),
      acts,
    };
  });

  return {
    version: doc.version || '1.0.0',
    episodeCount: episodes.length,
    actCount,
    lineCount,
    episodes,
  };
}

export async function loadFausaManifest(): Promise<FausaManifest> {
  if (cachedManifest) return cachedManifest;
  if (inflightManifest) return inflightManifest;

  const urls = [`${getFausaMediaBaseUrl()}/episodes.json`, FALLBACK_EPISODES_URL];

  inflightManifest = (async () => {
    let lastError: unknown = null;
    for (const url of urls) {
      const ac = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = ac ? setTimeout(() => ac.abort(), 9000) : null;
      try {
        const res = await fetch(url, { signal: ac?.signal });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = (await res.json()) as unknown;
        const parsed = normalizeRawManifest(json);
        cachedManifest = parsed;
        return parsed;
      } catch (err) {
        lastError = err;
      } finally {
        if (timer !== null) clearTimeout(timer);
      }
    }
    throw lastError instanceof Error ? lastError : new Error('加载《走遍美国》剧集台词失败');
  })().finally(() => {
    inflightManifest = null;
  });

  return inflightManifest;
}

const DEFAULT_PROGRESS: FausaProgressState = {
  completedActIds: [],
  lastActId: 'e01_a1',
  lastLineIndex: 0,
  subtitleMode: 'bilingual',
  playbackRate: 1.0,
};

let memoryProgressFallback: FausaProgressState = DEFAULT_PROGRESS;

export function readFausaProgress(): FausaProgressState {
  try {
    if (typeof localStorage !== 'undefined' && typeof localStorage.getItem === 'function') {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return memoryProgressFallback;
      const parsed = JSON.parse(raw) as Partial<FausaProgressState>;
      return {
        completedActIds: Array.isArray(parsed.completedActIds) ? parsed.completedActIds : [],
        lastActId:
          typeof parsed.lastActId === 'string' && parsed.lastActId ? parsed.lastActId : 'e01_a1',
        lastLineIndex: typeof parsed.lastLineIndex === 'number' ? parsed.lastLineIndex : 0,
        subtitleMode:
          parsed.subtitleMode === 'en_only' ||
          parsed.subtitleMode === 'cn_only' ||
          parsed.subtitleMode === 'blind'
            ? parsed.subtitleMode
            : 'bilingual',
        playbackRate:
          typeof parsed.playbackRate === 'number' &&
          parsed.playbackRate >= 0.5 &&
          parsed.playbackRate <= 2
            ? parsed.playbackRate
            : 1.0,
      };
    }
  } catch {
    // Fall back to memory state
  }
  return memoryProgressFallback;
}

export function writeFausaProgress(patch: Partial<FausaProgressState>): FausaProgressState {
  const next = { ...readFausaProgress(), ...patch };
  memoryProgressFallback = next;
  try {
    if (typeof localStorage !== 'undefined' && typeof localStorage.setItem === 'function') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    }
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

export function searchFausaLines(
  manifest: FausaManifest,
  rawQuery: string,
  limit = 60
): FausaSearchHit[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];
  const hits: FausaSearchHit[] = [];
  for (const ep of manifest.episodes) {
    for (const act of ep.acts) {
      for (let i = 0; i < act.lines.length; i++) {
        const line = act.lines[i];
        if (line.en.toLowerCase().includes(q) || line.cn.toLowerCase().includes(q)) {
          hits.push({
            episodeId: ep.id,
            episodeTitle: ep.title,
            episodeTitleCn: ep.titleCn,
            actId: act.actId,
            actLabel: act.label,
            lineIndex: i,
            line,
          });
          if (hits.length >= limit) return hits;
        }
      }
    }
  }
  return hits;
}
