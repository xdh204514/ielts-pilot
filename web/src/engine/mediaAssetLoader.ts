/**
 * Safari-Safe MediaAssetLoader (V9 PR-2.3).
 *
 * Why this exists:
 * iPad / macOS Safari `<audio>` elements issue `Range: bytes=0-1` requests that return
 * `206 Partial Content`. Standard Service Worker `CacheFirst` (`statuses: [200]`) refuses
 * to cache `206` responses, leaving audio broken when the user later goes offline.
 *
 * Solution:
 *   1. Explicitly check `CacheStorage` (`ielts-r2-cors-audio-v7`) for an existing full `200` Response.
 *   2. When uncached and online, perform a full `fetch(url, { mode: 'cors', credentials: 'omit' })`
 *      (without `Range` headers -> full `200 OK`), store `resp.clone()` into `CacheStorage`,
 *      convert to `Blob`, and create a `blob:` URL via `URL.createObjectURL(blob)`.
 *   3. On cleanup/switch, defer `URL.revokeObjectURL` via `setTimeout` so Safari WebKit's media
 *      pipeline finishes detaching cleanly without throwing `MEDIA_ERR_SRC_NOT_SUPPORTED`.
 *   4. Fall back cleanly to direct URL when online if `CacheStorage` or CORS fetch is unavailable,
 *      and flag `offlineUncached: true` immediately when offline and not yet cached.
 */

export const FAUSA_AUDIO_CACHE_NAME = 'ielts-r2-cors-audio-v7';
export const DEFAULT_SAFARI_REVOKE_DELAY_MS = 1500;

export interface MediaAssetLoadOptions {
  cacheName?: string;
  signal?: AbortSignal;
  /** Safari-safe delay before revoking ObjectURL after release() (default 1500ms) */
  revokeDelayMs?: number;
}

export interface LoadedMediaAsset {
  src: string;
  resolvedUrl: string;
  sourceKind: 'cache-blob' | 'network-blob' | 'direct-fallback' | 'offline-uncached';
  fromCache: boolean;
  isObjectUrl: boolean;
  offlineUncached: boolean;
  release: () => void;
}

function isNavigatorOffline(): boolean {
  return typeof navigator !== 'undefined' && navigator.onLine === false;
}

async function openAudioCacheSafe(cacheName: string): Promise<Cache | null> {
  try {
    if (typeof caches !== 'undefined' && typeof caches?.open === 'function') {
      return await caches.open(cacheName);
    }
  } catch {
    // CacheStorage unavailable (e.g. insecure origin or private mode restriction)
  }
  return null;
}

function buildBlobObjectUrlAsset(
  blob: Blob,
  resolvedUrl: string,
  fromCache: boolean,
  revokeDelayMs: number
): LoadedMediaAsset {
  const canCreateObjectUrl =
    typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function';
  if (!canCreateObjectUrl) {
    return {
      src: resolvedUrl,
      resolvedUrl,
      sourceKind: 'direct-fallback',
      fromCache,
      isObjectUrl: false,
      offlineUncached: false,
      release: () => {},
    };
  }

  const objectUrl = URL.createObjectURL(blob);
  let released = false;

  const release = () => {
    if (released) return;
    released = true;
    const revokeNow = () => {
      try {
        if (typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
          URL.revokeObjectURL(objectUrl);
        }
      } catch {
        // Ignore revoke errors
      }
    };
    if (revokeDelayMs <= 0) {
      revokeNow();
    } else {
      setTimeout(revokeNow, revokeDelayMs);
    }
  };

  return {
    src: objectUrl,
    resolvedUrl,
    sourceKind: fromCache ? 'cache-blob' : 'network-blob',
    fromCache,
    isObjectUrl: true,
    offlineUncached: false,
    release,
  };
}

export async function isMediaAssetCached(
  candidates: readonly string[],
  cacheName = FAUSA_AUDIO_CACHE_NAME
): Promise<boolean> {
  const cache = await openAudioCacheSafe(cacheName);
  if (!cache) return false;
  for (const rawUrl of candidates) {
    const url = rawUrl?.trim();
    if (!url) continue;
    try {
      const hit = await cache.match(url);
      if (hit && hit.status === 200) return true;
    } catch {
      // Ignore single-entry match errors
    }
  }
  return false;
}

export async function loadMediaAsset(
  candidates: readonly string[],
  options: MediaAssetLoadOptions = {}
): Promise<LoadedMediaAsset> {
  const {
    cacheName = FAUSA_AUDIO_CACHE_NAME,
    signal,
    revokeDelayMs = DEFAULT_SAFARI_REVOKE_DELAY_MS,
  } = options;

  const cleanCandidates = candidates.map((u) => (u || '').trim()).filter(Boolean);
  const primaryFallback = cleanCandidates[0] || '';

  if (cleanCandidates.length === 0) {
    return {
      src: '',
      resolvedUrl: '',
      sourceKind: 'direct-fallback',
      fromCache: false,
      isObjectUrl: false,
      offlineUncached: false,
      release: () => {},
    };
  }

  // 1. Check CacheStorage first (serves full offline playback with zero network Range requests!)
  const cache = await openAudioCacheSafe(cacheName);
  if (cache) {
    for (const url of cleanCandidates) {
      if (signal?.aborted) break;
      try {
        const hit = await cache.match(url);
        if (hit && hit.status === 200) {
          const blob = await hit.clone().blob();
          if (blob.size > 0) {
            return buildBlobObjectUrlAsset(blob, url, true, revokeDelayMs);
          }
        }
      } catch {
        // Continue to next candidate or network fetch
      }
    }
  }

  // 2. If offline and not in CacheStorage, surface offline-uncached state immediately
  if (isNavigatorOffline()) {
    return {
      src: '',
      resolvedUrl: primaryFallback,
      sourceKind: 'offline-uncached',
      fromCache: false,
      isObjectUrl: false,
      offlineUncached: true,
      release: () => {},
    };
  }

  // 3. Fetch full 200 response via CORS, persist into CacheStorage, and wrap in Blob ObjectURL
  if (typeof fetch === 'function') {
    for (const url of cleanCandidates) {
      if (signal?.aborted) break;
      try {
        const resp = await fetch(url, {
          mode: 'cors',
          credentials: 'omit',
          signal,
        });
        if (!resp.ok || resp.status !== 200) {
          continue;
        }
        if (cache) {
          try {
            await cache.put(url, resp.clone());
          } catch {
            // Quota exceeded or restricted cache put; still play from fetched blob
          }
        }
        const blob = await resp.blob();
        if (blob.size > 0) {
          return buildBlobObjectUrlAsset(blob, url, false, revokeDelayMs);
        }
      } catch {
        if (signal?.aborted) break;
        // Try next candidate mirror or fall back cleanly below
      }
    }
  }

  if (isNavigatorOffline()) {
    return {
      src: '',
      resolvedUrl: primaryFallback,
      sourceKind: 'offline-uncached',
      fromCache: false,
      isObjectUrl: false,
      offlineUncached: true,
      release: () => {},
    };
  }

  // 4. Clean fallback to direct URL when CacheStorage or CORS fetch is unavailable
  return {
    src: primaryFallback,
    resolvedUrl: primaryFallback,
    sourceKind: 'direct-fallback',
    fromCache: false,
    isObjectUrl: false,
    offlineUncached: false,
    release: () => {},
  };
}
