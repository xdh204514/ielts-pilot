import { resolvePackUrl } from '../db/schema';
import { getTrackDescriptor } from '../tracks/registry';
import type { BenchmarkTrackId } from '../types/pack';
import type { V8Manifest } from '../types/v8';

export const DATA_PACK_CACHE_NAME = 'ielts-data-packs-v8-2';

/**
 * Core L2 shared foundation & lookup JSON packs (content-version addressed).
 * Prewarmed sequentially during browser idle time so all 5 L2 studios & word lookup
 * work 100% offline immediately after install — even before visiting each tab.
 */
export const CORE_L2_PACK_REL_PATHS: readonly string[] = [
  'v8/cat_placement.json',
  'v8/l2_grammar_course.json',
  'v8/l2_sound_spelling_course.json',
  'v8/l2_morphology_paraphrase_course.json',
  'v8/clinic_output_cards.json',
  'v8/clinic_spelling_units.json',
  'v8/clinic_phonetics.json',
  'v8/paraphrase_bank.json',
  'v8/general_chunks.json',
  'v8/roots_drills.json',
  'v8/sentence_builder.json',
  'v8/sentences_100.json',
  'v8/immersion_library.json',
  'v8/root_lookup_index.json',
  'v8/word_usage_index.json',
  'lookup_dict.json',
];

export const IELTS_TRACK_PACK_REL_PATHS: readonly string[] = [
  'v8/ielts_drills.json',
  'v8/ielts_listening_course.json',
  'v8/ielts_reading_course.json',
  'v8/ielts_writing_course.json',
  'v8/ielts_speaking_course.json',
  'v8/graded_reading.json',
  'v8/academic_listening.json',
];

export interface PackPrewarmOptions {
  activeTrackId: BenchmarkTrackId;
  manifest: V8Manifest | null;
  cacheName?: string;
  /** Safari / non-requestIdleCallback initial fallback delay (default 1200ms) */
  initialDelayMs?: number;
  /** Inter-pack pacing delay when using setTimeout fallback (default 1200ms) */
  stepDelayMs?: number;
  onPackWarmed?: (url: string, fromCache: boolean) => void;
}

export interface PackPrewarmSummary {
  skippedOffline: boolean;
  cancelled: boolean;
  schedulerUsed: 'requestIdleCallback' | 'setTimeout' | 'none';
  plannedUrls: string[];
  warmedUrls: string[];
  fromCacheUrls: string[];
}

export interface PackPrewarmHandle {
  cancel: () => void;
  done: Promise<PackPrewarmSummary>;
}

type IdleDeadlineLike = {
  readonly didTimeout: boolean;
  timeRemaining: () => number;
};

type IdleGlobal = typeof globalThis & {
  requestIdleCallback?: (
    callback: (deadline: IdleDeadlineLike) => void,
    options?: { timeout?: number }
  ) => number;
  cancelIdleCallback?: (handle: number) => void;
};

const sessionWarmedUrls = new Set<string>();

export function resetPackPrewarmerForTests(): void {
  sessionWarmedUrls.clear();
}

function normalizePackRelPath(rawUrlOrPath: string): string {
  return rawUrlOrPath
    .trim()
    .replace(/\?.*$/, '')
    .replace(/^\.\//, '')
    .replace(/^\/+/, '')
    .replace(/^packs\//, '');
}

function extractManifestContentKey(cleanRelPath: string): string | null {
  if (cleanRelPath === 'v8/manifest.json') return null;
  if (cleanRelPath.startsWith('v8/') && cleanRelPath.endsWith('.json')) {
    return cleanRelPath.slice(3, -5);
  }
  if (cleanRelPath.endsWith('.json') && !cleanRelPath.includes('/')) {
    return cleanRelPath.slice(0, -5);
  }
  return null;
}

function isPackAvailableInManifest(
  relPath: string,
  manifest: V8Manifest | null
): boolean {
  const key = extractManifestContentKey(relPath);
  if (!key) return false;
  if (!manifest?.contentVersions) {
    // Without manifest metadata, only prewarm packs known to exist in Phase 2
    return !key.startsWith('track_');
  }
  return Boolean(manifest.contentVersions[key]);
}

export function buildTrackPackRelPaths(activeTrackId: BenchmarkTrackId): string[] {
  const descriptor = getTrackDescriptor(activeTrackId);
  const primaryRel = normalizePackRelPath(descriptor.packUrl);
  if (descriptor.trackId === 'ielts') {
    return Array.from(new Set([primaryRel, ...IELTS_TRACK_PACK_REL_PATHS].filter(Boolean)));
  }
  return primaryRel ? [primaryRel] : [];
}

/**
 * Builds deduplicated content-version-addressed pack URLs in strict priority order:
 *   1. Active L3 benchmark track pack(s)
 *   2. Shared L2 core foundation & dictionary packs
 */
export function buildPrewarmPackUrls(
  activeTrackId: BenchmarkTrackId,
  manifest: V8Manifest | null
): string[] {
  const orderedRelPaths = [
    ...buildTrackPackRelPaths(activeTrackId),
    ...CORE_L2_PACK_REL_PATHS,
  ];
  const seen = new Set<string>();
  const urls: string[] = [];

  for (const rawRel of orderedRelPaths) {
    const cleanRel = normalizePackRelPath(rawRel);
    if (!cleanRel || !isPackAvailableInManifest(cleanRel, manifest)) continue;
    const resolved = resolvePackUrl(cleanRel, manifest);
    if (!seen.has(resolved)) {
      seen.add(resolved);
      urls.push(resolved);
    }
  }
  return urls;
}

async function prewarmSinglePackUrl(
  url: string,
  cacheName: string,
  signal: AbortSignal
): Promise<'cached' | 'fetched' | 'skipped'> {
  const hasCacheStorage =
    typeof caches !== 'undefined' && typeof caches?.open === 'function';

  if (hasCacheStorage) {
    try {
      const cache = await caches.open(cacheName);
      const existing = await cache.match(url);
      if (existing && existing.status === 200) {
        sessionWarmedUrls.add(url);
        return 'cached';
      }
      const resp = await fetch(url, {
        credentials: 'same-origin',
        signal,
      });
      if (resp.ok && resp.status === 200) {
        await cache.put(url, resp.clone());
        sessionWarmedUrls.add(url);
        return 'fetched';
      }
      return 'skipped';
    } catch {
      return 'skipped';
    }
  }

  if (sessionWarmedUrls.has(url)) {
    return 'cached';
  }

  try {
    const resp = await fetch(url, {
      credentials: 'same-origin',
      signal,
    });
    if (resp.ok) {
      sessionWarmedUrls.add(url);
      return 'fetched';
    }
  } catch {
    // Ignore transient background prewarm failures
  }
  return 'skipped';
}

function isNavigatorOffline(): boolean {
  return typeof navigator !== 'undefined' && navigator.onLine === false;
}

/**
 * Schedules a sequential, low-priority background prewarm of the active track's JSON pack(s)
 * and core L2 JSON packs into CacheStorage / HTTP cache.
 * - Uses `requestIdleCallback` when available, with `setTimeout(..., 1200)` fallback for Safari/WebKit.
 * - Skips gracefully when `navigator.onLine === false`.
 * - Supports deterministic cancellation & AbortController cleanup on unmount/track switch.
 */
export function scheduleIdlePackPrewarm(options: PackPrewarmOptions): PackPrewarmHandle {
  const {
    activeTrackId,
    manifest,
    cacheName = DATA_PACK_CACHE_NAME,
    initialDelayMs = 1200,
    stepDelayMs = 1200,
    onPackWarmed,
  } = options;

  const plannedUrls = buildPrewarmPackUrls(activeTrackId, manifest);

  if (isNavigatorOffline() || plannedUrls.length === 0) {
    return {
      cancel: () => {},
      done: Promise.resolve({
        skippedOffline: isNavigatorOffline(),
        cancelled: false,
        schedulerUsed: 'none',
        plannedUrls,
        warmedUrls: [],
        fromCacheUrls: [],
      }),
    };
  }

  const g = globalThis as IdleGlobal;
  const useRic = typeof g.requestIdleCallback === 'function';
  const schedulerUsed: 'requestIdleCallback' | 'setTimeout' = useRic
    ? 'requestIdleCallback'
    : 'setTimeout';

  let cancelled = false;
  let skippedOffline = false;
  let pendingHandle: ReturnType<typeof setTimeout> | number | null = null;
  const abortController =
    typeof AbortController !== 'undefined' ? new AbortController() : null;
  const warmedUrls: string[] = [];
  const fromCacheUrls: string[] = [];

  const clearScheduled = () => {
    if (pendingHandle === null) return;
    if (useRic && typeof g.cancelIdleCallback === 'function') {
      g.cancelIdleCallback(pendingHandle as number);
    } else {
      clearTimeout(pendingHandle as ReturnType<typeof setTimeout>);
    }
    pendingHandle = null;
  };

  let resolveDone!: (summary: PackPrewarmSummary) => void;
  const done = new Promise<PackPrewarmSummary>((resolve) => {
    resolveDone = resolve;
  });

  const finish = () => {
    clearScheduled();
    resolveDone({
      skippedOffline,
      cancelled,
      schedulerUsed,
      plannedUrls,
      warmedUrls,
      fromCacheUrls,
    });
  };

  let cursor = 0;

  const scheduleNextStep = (isFirst: boolean) => {
    if (cancelled) {
      finish();
      return;
    }
    if (isNavigatorOffline()) {
      skippedOffline = true;
      finish();
      return;
    }
    if (cursor >= plannedUrls.length) {
      finish();
      return;
    }

    const runStep = () => {
      pendingHandle = null;
      if (cancelled) {
        finish();
        return;
      }
      if (isNavigatorOffline()) {
        skippedOffline = true;
        finish();
        return;
      }

      const targetUrl = plannedUrls[cursor++];
      if (!targetUrl) {
        finish();
        return;
      }

      const signal =
        abortController?.signal ?? ({ aborted: false } as AbortSignal);
      void prewarmSinglePackUrl(targetUrl, cacheName, signal).then((outcome) => {
        if (cancelled) {
          finish();
          return;
        }
        if (outcome === 'fetched') {
          warmedUrls.push(targetUrl);
          onPackWarmed?.(targetUrl, false);
        } else if (outcome === 'cached') {
          warmedUrls.push(targetUrl);
          fromCacheUrls.push(targetUrl);
          onPackWarmed?.(targetUrl, true);
        }
        scheduleNextStep(false);
      });
    };

    if (useRic && g.requestIdleCallback) {
      pendingHandle = g.requestIdleCallback(() => runStep(), { timeout: 2500 });
    } else {
      pendingHandle = setTimeout(runStep, isFirst ? initialDelayMs : stepDelayMs);
    }
  };

  scheduleNextStep(true);

  return {
    cancel: () => {
      if (cancelled) return;
      cancelled = true;
      clearScheduled();
      try {
        abortController?.abort();
      } catch {
        // Ignore abort errors
      }
      resolveDone({
        skippedOffline,
        cancelled: true,
        schedulerUsed,
        plannedUrls,
        warmedUrls,
        fromCacheUrls,
      });
    },
    done,
  };
}
