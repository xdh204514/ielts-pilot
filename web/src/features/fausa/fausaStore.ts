import {
  buildFlowStepId,
  db,
  ensureDefaultProfileV8,
  migrateLocalStorageIslandsToDexie,
  nextMonotonicTimestamp,
  recordPracticeActivity,
} from '../../db/db';
import type { ItemProgressRecord } from '../../types/pack';
import type { FausaManifest, FausaProgressState, FausaSearchHit } from './types';

export const FAUSA_TOTAL_ACTS = 78;

const LEGACY_STORAGE_KEY = 'ielts_pilot_fausa_progress_v1';
const DEFAULT_MEDIA_BASE = 'https://audio.204514.xyz/fausa';
const FALLBACK_EPISODES_URL =
  'https://cdn.jsdelivr.net/gh/shaozhengmao/family-album-usa-studied@main/episodes.json';
const FALLBACK_AUDIO_BASE =
  'https://cdn.jsdelivr.net/gh/shaozhengmao/family-album-usa-studied@main/audio-acts';

let cachedManifest: FausaManifest | null = null;
let inflightManifest: Promise<FausaManifest> | null = null;
const inflightActCompletions = new Map<
  string,
  Promise<{ state: FausaProgressState; newlyCompleted: boolean }>
>();

export function getCachedFausaTotalActs(): number {
  return cachedManifest?.actCount || FAUSA_TOTAL_ACTS;
}

export function resetFausaStoreForTests(): void {
  cachedManifest = null;
  inflightManifest = null;
  inflightActCompletions.clear();
  memoryProgressFallback = {
    completedActIds: [],
    lastActId: 'e01_a1',
    lastLineIndex: 0,
    subtitleMode: 'bilingual',
    playbackRate: 1.0,
  };
}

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

let memoryProgressFallback: FausaProgressState = { ...DEFAULT_PROGRESS };

function sanitizeFausaProgress(parsed: Partial<FausaProgressState>): FausaProgressState {
  return {
    completedActIds: Array.isArray(parsed.completedActIds)
      ? Array.from(new Set(parsed.completedActIds.filter((x): x is string => typeof x === 'string' && Boolean(x.trim()))))
      : [],
    lastActId:
      typeof parsed.lastActId === 'string' && parsed.lastActId ? parsed.lastActId : 'e01_a1',
    lastLineIndex:
      typeof parsed.lastLineIndex === 'number' && parsed.lastLineIndex >= 0
        ? Math.floor(parsed.lastLineIndex)
        : 0,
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

export async function loadFausaProgressFromDb(): Promise<FausaProgressState> {
  try {
    await migrateLocalStorageIslandsToDexie();
    const [prof, actRows] = await Promise.all([
      db.profile.get('singleton'),
      db.itemProgress.where('module').equals('fausa').toArray(),
    ]);
    const completedActIds = actRows
      .filter((r) => r.status === 'mastered')
      .map((r) => r.itemId.replace(/^fausa:/, ''))
      .filter(Boolean);

    const hydrated = sanitizeFausaProgress({
      completedActIds,
      lastActId: prof?.fausaLastActId || memoryProgressFallback.lastActId,
      lastLineIndex: prof?.fausaLastLineIndex ?? memoryProgressFallback.lastLineIndex,
      subtitleMode: prof?.fausaSubtitleMode || memoryProgressFallback.subtitleMode,
      playbackRate: prof?.fausaPlaybackRate ?? memoryProgressFallback.playbackRate,
    });
    memoryProgressFallback = hydrated;
    return hydrated;
  } catch {
    return memoryProgressFallback;
  }
}

async function persistFausaPatchToDb(
  next: FausaProgressState,
  patch: Partial<FausaProgressState>
): Promise<void> {
  try {
    const prof = await ensureDefaultProfileV8();
    const nowTs = nextMonotonicTimestamp(prof.updatedAt);

    await db.transaction('rw', [db.profile, db.itemProgress], async () => {
      if (
        patch.lastActId !== undefined ||
        patch.lastLineIndex !== undefined ||
        patch.subtitleMode !== undefined ||
        patch.playbackRate !== undefined
      ) {
        await db.profile.update('singleton', {
          fausaLastActId: next.lastActId,
          fausaLastLineIndex: next.lastLineIndex,
          fausaSubtitleMode: next.subtitleMode,
          fausaPlaybackRate: next.playbackRate,
          updatedAt: nowTs,
        });
      }

      if (patch.completedActIds !== undefined) {
        const existingRows = await db.itemProgress.where('module').equals('fausa').toArray();
        const existingByAct = new Map(
          existingRows.map((r) => [r.itemId.replace(/^fausa:/, ''), r])
        );
        const wantedActs = new Set(next.completedActIds);

        const toDeleteIds = existingRows
          .filter((r) => !wantedActs.has(r.itemId.replace(/^fausa:/, '')))
          .map((r) => r.itemId);
        if (toDeleteIds.length > 0) {
          await db.itemProgress.bulkDelete(toDeleteIds);
        }

        const toPut: ItemProgressRecord[] = [];
        for (const actId of wantedActs) {
          const prev = existingByAct.get(actId);
          if (!prev || prev.status !== 'mastered') {
            toPut.push({
              itemId: `fausa:${actId}`,
              module: 'fausa',
              chapterId: actId.split('_')[0] || 'fausa',
              status: 'mastered',
              attempts: Math.max(1, prev?.attempts || 1),
              correctCount: Math.max(1, prev?.correctCount || 1),
              updatedAt: nextMonotonicTimestamp(prev?.updatedAt, nowTs),
            });
          }
        }
        if (toPut.length > 0) {
          await db.itemProgress.bulkPut(toPut);
        }
      }
    });
  } catch {
    // Ignore persistence errors in restricted test/storage environments
  }
}

export function readFausaProgress(): FausaProgressState {
  try {
    if (typeof localStorage !== 'undefined' && typeof localStorage.getItem === 'function') {
      const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (legacyRaw) {
        const parsed = JSON.parse(legacyRaw) as Partial<FausaProgressState>;
        memoryProgressFallback = sanitizeFausaProgress(parsed);
        void migrateLocalStorageIslandsToDexie().catch(() => {});
      }
    }
  } catch {
    // Fall back to memory state
  }
  return memoryProgressFallback;
}

export function writeFausaProgress(patch: Partial<FausaProgressState>): FausaProgressState {
  const next = sanitizeFausaProgress({ ...readFausaProgress(), ...patch });
  memoryProgressFallback = next;
  void persistFausaPatchToDb(next, patch);
  return next;
}

/**
 * Idempotently marks or unmarks a FAUSA act in `db.itemProgress(module: 'fausa')` AND,
 * whenever transitioning to `completed === true` from an unmastered state, automatically records
 * `recordPracticeActivity({ field: 'listeningCount', delta: 1, completedStepId: buildFlowStepId('fausa') })`
 * into `dailyActivityShards`.
 */
export async function setFausaActCompleted(
  rawActId: string,
  completed: boolean
): Promise<{ state: FausaProgressState; newlyCompleted: boolean }> {
  const cleanActId = rawActId.replace(/^fausa:/, '').trim();
  if (!cleanActId) {
    return { state: readFausaProgress(), newlyCompleted: false };
  }

  const inflightKey = `${cleanActId}:${completed ? '1' : '0'}`;
  const existingInflight = inflightActCompletions.get(inflightKey);
  if (existingInflight) return existingInflight;

  const task = (async () => {
    const itemId = `fausa:${cleanActId}`;
    const currentMem = readFausaProgress();
    const nextIds = completed
      ? Array.from(new Set([...currentMem.completedActIds, cleanActId]))
      : currentMem.completedActIds.filter((id) => id !== cleanActId);
    const nextState = sanitizeFausaProgress({
      ...currentMem,
      completedActIds: nextIds,
    });
    memoryProgressFallback = nextState;

    let newlyCompleted = false;
    try {
      const prof = await ensureDefaultProfileV8();
      const nowTs = nextMonotonicTimestamp(prof.updatedAt);
      const prevRow = await db.itemProgress.get(itemId);
      const wasMastered = prevRow?.status === 'mastered';

      if (completed) {
        if (!wasMastered) {
          newlyCompleted = true;
          await db.itemProgress.put({
            itemId,
            module: 'fausa',
            chapterId: cleanActId.split('_')[0] || 'fausa',
            status: 'mastered',
            attempts: Math.max(1, (prevRow?.attempts || 0) + 1),
            correctCount: Math.max(1, (prevRow?.correctCount || 0) + 1),
            updatedAt: nextMonotonicTimestamp(prevRow?.updatedAt, nowTs),
          });
          await recordPracticeActivity({
            field: 'listeningCount',
            delta: 1,
            completedStepId: buildFlowStepId('fausa'),
          });
        }
      } else if (prevRow) {
        await db.itemProgress.delete(itemId);
      }
    } catch {
      // Isolated storage resilience (Guardrails §2.4)
    }

    return { state: nextState, newlyCompleted };
  })().finally(() => {
    inflightActCompletions.delete(inflightKey);
  });

  inflightActCompletions.set(inflightKey, task);
  return task;
}

export async function completeFausaAct(
  actId: string
): Promise<{ state: FausaProgressState; newlyCompleted: boolean }> {
  return setFausaActCompleted(actId, true);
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
