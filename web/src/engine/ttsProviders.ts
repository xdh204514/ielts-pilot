// H1 & H2: Multi-Provider TTS Abstraction with 2-Strike 10-Minute Circuit Breaker & System-Only Mode

export type TtsSourceMode = 'auto' | 'system_only';
export type TtsAccent = 'en-GB' | 'en-US' | 'en-AU';

export interface TtsCandidateSource {
  providerId: string;
  url: string;
  corsFetchable: boolean;
}

interface ProviderHealthRecord {
  consecutiveFailures: number;
  cooldownUntil: number;
}

const FAILURE_THRESHOLD = 2;
const COOLDOWN_MS = 10 * 60 * 1000; // 10 minutes (H1 #3)

const healthMap = new Map<string, ProviderHealthRecord>();

let cachedTtsSourceMode: TtsSourceMode = 'auto';
let ttsModePersister: ((mode: TtsSourceMode) => Promise<void>) | null = null;
let legacyTtsModeMigrator: (() => Promise<void>) | null = null;

export function resetTtsProviderHealthForTests(): void {
  healthMap.clear();
}

export function setCachedTtsSourceMode(mode: TtsSourceMode): void {
  cachedTtsSourceMode = mode === 'system_only' ? 'system_only' : 'auto';
}

export function registerTtsModePersister(
  persister: (mode: TtsSourceMode) => Promise<void>,
  migrator?: () => Promise<void>
): void {
  ttsModePersister = persister;
  if (migrator) {
    legacyTtsModeMigrator = migrator;
  }
}

export function getTtsSourceMode(): TtsSourceMode {
  try {
    if (typeof localStorage !== 'undefined' && typeof localStorage.getItem === 'function') {
      const legacySaved = localStorage.getItem('ielts_tts_source_mode');
      if (legacySaved === 'system_only' || legacySaved === 'auto') {
        cachedTtsSourceMode = legacySaved;
        if (legacyTtsModeMigrator) {
          void legacyTtsModeMigrator().catch(() => {});
        }
      }
    }
  } catch {
    // Ignore storage restriction
  }
  return cachedTtsSourceMode;
}

export async function setTtsSourceMode(mode: TtsSourceMode): Promise<void> {
  setCachedTtsSourceMode(mode);
  if (ttsModePersister) {
    await ttsModePersister(cachedTtsSourceMode);
  }
}

export function isProviderHealthy(providerId: string, nowMs: number = Date.now()): boolean {
  const rec = healthMap.get(providerId);
  if (!rec) return true;
  if (rec.cooldownUntil > nowMs) return false;
  return true;
}

export function markProviderSuccess(providerId: string): void {
  healthMap.set(providerId, { consecutiveFailures: 0, cooldownUntil: 0 });
}

export function markProviderFailure(providerId: string, nowMs: number = Date.now()): void {
  const prev = healthMap.get(providerId) ?? { consecutiveFailures: 0, cooldownUntil: 0 };
  const nextFailures = prev.consecutiveFailures + 1;
  const cooldownUntil = nextFailures >= FAILURE_THRESHOLD ? nowMs + COOLDOWN_MS : 0;
  healthMap.set(providerId, {
    consecutiveFailures: nextFailures,
    cooldownUntil,
  });
}

export function resolveDefaultEdgeApiOrigin(hostnameOverride?: string): string {
  const host =
    hostnameOverride ??
    (typeof window !== 'undefined' && window.location?.hostname ? window.location.hostname : '');
  if (host && host.toLowerCase().endsWith('github.io')) {
    return 'https://ielts.204514.xyz';
  }
  return '.';
}

export function getConfiguredTtsEndpoints(rawEnv?: string): string[] {
  const defaultEndpoint = `${resolveDefaultEdgeApiOrigin()}/api/tts`;
  const envStr =
    rawEnv ??
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_TTS_ENDPOINTS
      ? String(import.meta.env.VITE_TTS_ENDPOINTS)
      : defaultEndpoint);

  return envStr
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * V9 CORS-First & Strict Three-Accent Playback Chain:
 *  1. Cacheable CORS `/api/tts` endpoints FIRST (`corsFetchable: true`) for all accents (`en-GB` / `en-US` / `en-AU`)
 *     so Workbox `CacheFirst` caches played TTS audio for genuine offline replay!
 *  2. Strict opaque fallbacks (never cached by SW):
 *     - `'en-GB'`: Youdao `type=1` (single word) — never misroutes US/Baidu voices as UK!
 *     - `'en-US'`: Youdao `type=2` (single word) -> Baidu `lan=en`
 *     - `'en-AU'`: zero US/UK opaque misrouting (falls through directly to native Web Speech `en-AU` -> `en-GB` voice)
 */
export function buildHealthyTtsCandidates(
  chunk: string,
  accent: TtsAccent,
  options?: {
    nowMs?: number;
    rawEndpointsEnv?: string;
    sourceMode?: TtsSourceMode;
  }
): TtsCandidateSource[] {
  const mode = options?.sourceMode ?? getTtsSourceMode();
  if (mode === 'system_only') {
    return [];
  }

  const nowMs = options?.nowMs ?? Date.now();
  const encoded = encodeURIComponent(chunk);
  const isSingleWord = !/\s/.test(chunk) && /^[a-zA-Z][a-zA-Z'-]{0,34}$/.test(chunk);

  const candidates: TtsCandidateSource[] = [];

  // 1. Cacheable CORS /api/tts endpoints FIRST (offline Workbox CacheFirst!)
  const endpoints = getConfiguredTtsEndpoints(options?.rawEndpointsEnv);
  endpoints.forEach((ep, idx) => {
    const providerId = `edge_tts_${idx}:${ep}`;
    if (!isProviderHealthy(providerId, nowMs)) return;
    const sep = ep.includes('?') ? '&' : '?';
    candidates.push({
      providerId,
      url: `${ep}${sep}text=${encoded}&accent=${accent}`,
      corsFetchable: true, // Supports CORS + SW CacheFirst via fetch -> blob -> objectURL (G5)
    });
  });

  // 2. Strict accent-accurate opaque fallbacks
  if (accent === 'en-GB') {
    if (isSingleWord && isProviderHealthy('youdao', nowMs)) {
      candidates.push({
        providerId: 'youdao',
        url: `https://dict.youdao.com/dictvoice?audio=${encoded}&type=1`,
        corsFetchable: false, // Opaque response: NEVER cache in Service Worker (G5)
      });
    }
  } else if (accent === 'en-US') {
    if (isSingleWord && isProviderHealthy('youdao', nowMs)) {
      candidates.push({
        providerId: 'youdao',
        url: `https://dict.youdao.com/dictvoice?audio=${encoded}&type=2`,
        corsFetchable: false, // Opaque response: NEVER cache in Service Worker (G5)
      });
    }
    if (isProviderHealthy('baidu', nowMs)) {
      candidates.push({
        providerId: 'baidu',
        url: `https://fanyi.baidu.com/gettts?lan=en&text=${encoded}&spd=4&source=web`,
        corsFetchable: false, // Opaque response: NEVER cache in Service Worker (G5)
      });
    }
  }

  return candidates;
}
