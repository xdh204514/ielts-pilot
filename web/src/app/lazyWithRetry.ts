import React, { lazy, type ComponentType, type LazyExoticComponent } from 'react';

export const CHUNK_RELOAD_STORAGE_KEY = 'ielts_chunk_reload_at_v7';
export const CHUNK_RELOAD_COOLDOWN_MS = 15_000;

const CHUNK_ERROR_PATTERNS = [
  /importing a module script failed/i,
  /failed to fetch dynamically imported module/i,
  /error loading dynamically imported module/i,
  /loading chunk [\w-]+ failed/i,
  /chunkloaderror/i,
  /unable to preload css/i,
];

export function isChunkLoadError(error: unknown): boolean {
  const msg =
    error instanceof Error
      ? `${error.name}: ${error.message}`
      : typeof error === 'string'
        ? error
        : String(error ?? '');
  return CHUNK_ERROR_PATTERNS.some((re) => re.test(msg));
}

export function canAttemptChunkReload(now = Date.now()): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = window.sessionStorage.getItem(CHUNK_RELOAD_STORAGE_KEY);
    if (!raw) return true;
    const prev = Number(raw);
    if (!Number.isFinite(prev)) return true;
    return now - prev > CHUNK_RELOAD_COOLDOWN_MS;
  } catch {
    return false;
  }
}

export function tryRecoverFromStaleChunk(now = Date.now()): boolean {
  if (!canAttemptChunkReload(now)) return false;
  try {
    window.sessionStorage.setItem(CHUNK_RELOAD_STORAGE_KEY, String(now));
  } catch {
    return false;
  }

  const win = window as unknown as {
    __IELTS_APPLY_SW_UPDATE__?: () => Promise<void>;
  };
  if (typeof win.__IELTS_APPLY_SW_UPDATE__ === 'function') {
    let reloaded = false;
    const fallbackTimer = window.setTimeout(() => {
      if (!reloaded) {
        reloaded = true;
        window.location.reload();
      }
    }, 1500);
    void win
      .__IELTS_APPLY_SW_UPDATE__()
      .catch(() => {
        if (!reloaded) {
          reloaded = true;
          window.clearTimeout(fallbackTimer);
          window.location.reload();
        }
      });
  } else {
    window.location.reload();
  }
  return true;
}

export function lazyWithRetry<T extends ComponentType<any>>(
  factory: () => Promise<{ default: T }>
): LazyExoticComponent<T> {
  return lazy(async () => {
    try {
      return await factory();
    } catch (err) {
      if (isChunkLoadError(err) && tryRecoverFromStaleChunk()) {
        // Keep Suspense fallback mounted while browser reloads fresh index.html & chunks
        return await new Promise<{ default: T }>(() => {});
      }
      throw err;
    }
  });
}

// Keep React referenced for environments with classic JSX transforms
void React;
