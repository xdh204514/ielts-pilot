import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
// @ts-expect-error Cloudflare Pages Function JS module
import { onRequestGet, onRequestOptions, resetRateLimitForTests } from '../functions/api/tts.js';
import {
  buildHealthyTtsCandidates,
  isProviderHealthy,
  markProviderFailure,
  markProviderSuccess,
  resetTtsProviderHealthForTests,
} from '../src/engine/ttsProviders';

describe('H3 /api/tts Origin Allowlist, Cache Hit & Per-IP Rate Limit + H1/H2 Circuit Breaker', () => {
  const memoryCache = new Map<string, Response>();

  beforeEach(() => {
    resetRateLimitForTests();
    resetTtsProviderHealthForTests();
    memoryCache.clear();
    (globalThis as unknown as { caches: unknown }).caches = {
      default: {
        match: async (req: Request) => {
          const hit = memoryCache.get(req.url);
          return hit ? hit.clone() : undefined;
        },
        put: async (req: Request, resp: Response) => {
          memoryCache.set(req.url, resp.clone());
        },
      },
    };
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('H3: rejects unauthenticated / non-allowlisted Origin requests with 403', async () => {
    const evilReq = new Request('https://ielts.204514.xyz/api/tts?text=hello&accent=en-GB', {
      headers: { Origin: 'https://evil-scraper.example.com' },
    });
    const res1 = await onRequestGet({ request: evilReq, waitUntil: () => {} });
    expect(res1.status).toBe(403);

    const noOriginCurl = new Request('https://ielts.204514.xyz/api/tts?text=hello&accent=en-GB');
    const res2 = await onRequestGet({ request: noOriginCurl, waitUntil: () => {} });
    expect(res2.status).toBe(403);

    const evilPreflight = new Request('https://ielts.204514.xyz/api/tts', {
      method: 'OPTIONS',
      headers: { Origin: 'https://evil-scraper.example.com' },
    });
    const res3 = await onRequestOptions({ request: evilPreflight });
    expect(res3.status).toBe(403);
  });

  it('H3: allows whitelisted Origin, echoes Access-Control-Allow-Origin, and serves 2nd identical request from cache', async () => {
    const fakeMp3 = new Uint8Array(512).fill(7);
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(fakeMp3, {
        status: 200,
        headers: { 'Content-Type': 'audio/mpeg' },
      })
    );

    const req1 = new Request('https://ielts.204514.xyz/api/tts?text=urban%20planning&accent=en-GB', {
      headers: {
        Origin: 'https://xdh204514.github.io',
        'CF-Connecting-IP': '203.0.113.10',
      },
    });
    const res1 = await onRequestGet({ request: req1, waitUntil: () => {} });
    expect(res1.status).toBe(200);
    expect(res1.headers.get('Access-Control-Allow-Origin')).toBe('https://xdh204514.github.io');
    expect(res1.headers.get('X-TTS-Cache')).toBe('MISS');
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    // 2nd request for identical text from localhost hits cache without calling upstream fetch again!
    const req2 = new Request('https://ielts.204514.xyz/api/tts?text=urban%20planning&accent=en-GB', {
      headers: {
        Origin: 'http://localhost:5173',
        'CF-Connecting-IP': '203.0.113.10',
      },
    });
    const res2 = await onRequestGet({ request: req2, waitUntil: () => {} });
    expect(res2.status).toBe(200);
    expect(res2.headers.get('Access-Control-Allow-Origin')).toBe('http://localhost:5173');
    expect(res2.headers.get('X-TTS-Cache')).toBe('HIT');
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it('H3: rate-limits abusive IP exceeding 60 requests per minute with 429', async () => {
    const fakeMp3 = new Uint8Array(512).fill(9);
    vi.spyOn(globalThis, 'fetch').mockImplementation(
      async () => new Response(fakeMp3, { status: 200, headers: { 'Content-Type': 'audio/mpeg' } })
    );

    for (let i = 0; i < 60; i++) {
      const req = new Request(`https://ielts.204514.xyz/api/tts?text=word_${i}`, {
        headers: {
          Origin: 'https://ielts.204514.xyz',
          'CF-Connecting-IP': '198.51.100.77',
        },
      });
      const r = await onRequestGet({ request: req, waitUntil: () => {} });
      expect(r.status).toBe(200);
    }

    const req61 = new Request('https://ielts.204514.xyz/api/tts?text=word_61', {
      headers: {
        Origin: 'https://ielts.204514.xyz',
        'CF-Connecting-IP': '198.51.100.77',
      },
    });
    const res61 = await onRequestGet({ request: req61, waitUntil: () => {} });
    expect(res61.status).toBe(429);
  });

  it('H1 & H2: trips 10-minute circuit breaker after 2 consecutive failures and honors system_only mode', () => {
    const t0 = 1_700_000_000_000;
    const initialWord = buildHealthyTtsCandidates('sustainable', 'en-GB', {
      nowMs: t0,
      rawEndpointsEnv: './api/tts,https://tts2.204514.xyz/api/tts',
      sourceMode: 'auto',
    });
    expect(initialWord.map((c) => c.providerId)).toEqual([
      'youdao',
      'baidu',
      'edge_tts_0:./api/tts',
      'edge_tts_1:https://tts2.204514.xyz/api/tts',
    ]);

    // 1st failure on edge_tts_0 -> still healthy
    markProviderFailure('edge_tts_0:./api/tts', t0);
    expect(isProviderHealthy('edge_tts_0:./api/tts', t0 + 1000)).toBe(true);

    // 2nd failure -> unhealthy for 10 minutes!
    markProviderFailure('edge_tts_0:./api/tts', t0 + 2000);
    expect(isProviderHealthy('edge_tts_0:./api/tts', t0 + 5 * 60_000)).toBe(false);

    const duringCooldown = buildHealthyTtsCandidates('sustainable environment', 'en-GB', {
      nowMs: t0 + 5 * 60_000,
      rawEndpointsEnv: './api/tts,https://tts2.204514.xyz/api/tts',
      sourceMode: 'auto',
    });
    expect(duringCooldown.map((c) => c.providerId)).toEqual([
      'baidu',
      'edge_tts_1:https://tts2.204514.xyz/api/tts',
    ]);

    // Recovers after 10 minutes
    expect(isProviderHealthy('edge_tts_0:./api/tts', t0 + 11 * 60_000)).toBe(true);
    markProviderSuccess('edge_tts_0:./api/tts');

    // System-only mode returns 0 external candidates
    expect(
      buildHealthyTtsCandidates('sustainable', 'en-GB', {
        nowMs: t0,
        sourceMode: 'system_only',
      })
    ).toEqual([]);
  });
});
