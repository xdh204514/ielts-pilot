import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
// @ts-expect-error Cloudflare Pages Function JS module
import { onRequestGet, onRequestOptions, resetRateLimitForTests } from '../functions/api/tts.js';
import { speakViaTts, stopAllAudio } from '../src/engine/audioEngine';
import {
  buildHealthyTtsCandidates,
  isProviderHealthy,
  markProviderFailure,
  markProviderSuccess,
  resetTtsProviderHealthForTests,
} from '../src/engine/ttsProviders';
import { TtsAccentSchema } from '../src/types/pack';

describe('H3 /api/tts Security + V9 Three-Accent CORS-First Offline Cache & Strict Accent Routing', () => {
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
    stopAllAudio();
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

  it('H3: allows whitelisted Origin, caches en-GB / en-US / en-AU distinctly, and serves 2nd identical request from cache', async () => {
    const fakeMp3 = new Uint8Array(512).fill(7);
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(fakeMp3, {
        status: 200,
        headers: { 'Content-Type': 'audio/mpeg' },
      })
    );

    const req1 = new Request('https://ielts.204514.xyz/api/tts?text=urban%20planning&accent=en-US', {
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
    expect(String(fetchSpy.mock.calls[0][0])).toContain('tl=en-US');

    // 2nd request for identical text + en-US hits cache without calling upstream fetch again!
    const req2 = new Request('https://ielts.204514.xyz/api/tts?text=urban%20planning&accent=en-US', {
      headers: {
        Origin: 'http://localhost:5173',
        'CF-Connecting-IP': '203.0.113.10',
      },
    });
    const res2 = await onRequestGet({ request: req2, waitUntil: () => {} });
    expect(res2.status).toBe(200);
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

  it('V9: prioritizes cacheable CORS /api/tts BEFORE opaque streams and enforces strict en-GB | en-US | en-AU mapping', () => {
    expect(TtsAccentSchema.options).toEqual(['en-GB', 'en-US', 'en-AU']);

    const t0 = 1_700_000_000_000;
    const rawEndpointsEnv = './api/tts,https://tts2.204514.xyz/api/tts';

    // 1. en-GB: CORS /api/tts first, then Youdao type=1 (single word); ZERO Youdao type=2 or Baidu US misrouting!
    const gbWord = buildHealthyTtsCandidates('sustainable', 'en-GB', {
      nowMs: t0,
      rawEndpointsEnv,
      sourceMode: 'auto',
    });
    expect(gbWord.map((c) => c.providerId)).toEqual([
      'edge_tts_0:./api/tts',
      'edge_tts_1:https://tts2.204514.xyz/api/tts',
      'youdao',
    ]);
    expect(gbWord[0].corsFetchable).toBe(true);
    expect(gbWord[0].url).toContain('accent=en-GB');
    expect(gbWord[2].corsFetchable).toBe(false);
    expect(gbWord[2].url).toContain('type=1');
    expect(gbWord.some((c) => c.providerId === 'baidu')).toBe(false);

    // 2. en-US: CORS /api/tts first, then strictly Youdao type=2 and Baidu lan=en
    const usWord = buildHealthyTtsCandidates('schedule', 'en-US', {
      nowMs: t0,
      rawEndpointsEnv,
      sourceMode: 'auto',
    });
    expect(usWord.map((c) => c.providerId)).toEqual([
      'edge_tts_0:./api/tts',
      'edge_tts_1:https://tts2.204514.xyz/api/tts',
      'youdao',
      'baidu',
    ]);
    expect(usWord[0].corsFetchable).toBe(true);
    expect(usWord[0].url).toContain('accent=en-US');
    expect(usWord[2].url).toContain('type=2');
    expect(usWord[3].url).toContain('lan=en');

    // 3. en-AU: CORS /api/tts (accent=en-AU) ONLY — never misroutes Youdao/Baidu US/UK voices as Australian!
    const auWord = buildHealthyTtsCandidates('arvo', 'en-AU', {
      nowMs: t0,
      rawEndpointsEnv,
      sourceMode: 'auto',
    });
    expect(auWord.map((c) => c.providerId)).toEqual([
      'edge_tts_0:./api/tts',
      'edge_tts_1:https://tts2.204514.xyz/api/tts',
    ]);
    expect(auWord.every((c) => c.corsFetchable && c.url.includes('accent=en-AU'))).toBe(true);
  });

  it('V9 + H1/H2: trips 10-minute circuit breaker after 2 consecutive failures, honors system_only, and falls back en-AU -> en-GB voice offline', () => {
    const t0 = 1_700_000_000_000;
    const rawEndpointsEnv = './api/tts,https://tts2.204514.xyz/api/tts';

    markProviderFailure('edge_tts_0:./api/tts', t0);
    expect(isProviderHealthy('edge_tts_0:./api/tts', t0 + 1000)).toBe(true);

    markProviderFailure('edge_tts_0:./api/tts', t0 + 2000);
    expect(isProviderHealthy('edge_tts_0:./api/tts', t0 + 5 * 60_000)).toBe(false);

    const usPhraseDuringCooldown = buildHealthyTtsCandidates('sustainable environment', 'en-US', {
      nowMs: t0 + 5 * 60_000,
      rawEndpointsEnv,
      sourceMode: 'auto',
    });
    expect(usPhraseDuringCooldown.map((c) => c.providerId)).toEqual([
      'edge_tts_1:https://tts2.204514.xyz/api/tts',
      'baidu',
    ]);

    expect(isProviderHealthy('edge_tts_0:./api/tts', t0 + 11 * 60_000)).toBe(true);
    markProviderSuccess('edge_tts_0:./api/tts');

    expect(
      buildHealthyTtsCandidates('sustainable', 'en-GB', {
        nowMs: t0,
        sourceMode: 'system_only',
      })
    ).toEqual([]);

    // Verify native Web Speech en-AU voice preference and graceful en-GB fallback when en-AU voice is absent
    const spokenUtterances: Array<{ lang: string; voice?: { name: string; lang: string } }> = [];
    class FakeUtterance {
      public text: string;
      public lang = '';
      public rate = 1;
      public pitch = 1;
      public voice?: { name: string; lang: string };
      public onend: (() => void) | null = null;
      public onerror: (() => void) | null = null;
      constructor(t: string) {
        this.text = t;
      }
    }
    const origUtterance = (globalThis as unknown as { SpeechSynthesisUtterance?: unknown })
      .SpeechSynthesisUtterance;
    const origWindow = (globalThis as unknown as { window?: unknown }).window;
    Object.defineProperty(globalThis, 'SpeechSynthesisUtterance', {
      value: FakeUtterance,
      configurable: true,
      writable: true,
    });

    let availableVoices = [
      { name: 'Samantha US', lang: 'en-US' },
      { name: 'Daniel UK', lang: 'en-GB' },
    ];
    Object.defineProperty(globalThis, 'window', {
      value: {
        setTimeout: globalThis.setTimeout.bind(globalThis),
        clearTimeout: globalThis.clearTimeout.bind(globalThis),
        speechSynthesis: {
          speaking: false,
          pending: false,
          cancel: vi.fn(),
          resume: vi.fn(),
          getVoices: () => availableVoices,
          speak: (u: FakeUtterance) => {
            spokenUtterances.push({ lang: u.lang, voice: u.voice });
            u.onend?.();
          },
        },
      },
      configurable: true,
      writable: true,
    });

    try {
      // Without en-AU system voice installed, en-AU falls back gracefully to en-GB (Daniel UK) instead of en-US!
      speakViaTts('Good afternoon mate', 1.0, 'en-AU');
      expect(spokenUtterances).toHaveLength(1);
      expect(spokenUtterances[0].voice?.name).toBe('Daniel UK');
      expect(spokenUtterances[0].lang).toBe('en-GB');

      // When en-AU voice IS available, picks Karen AU directly
      availableVoices = [
        { name: 'Samantha US', lang: 'en-US' },
        { name: 'Karen AU', lang: 'en-AU' },
        { name: 'Daniel UK', lang: 'en-GB' },
      ];
      speakViaTts('Good afternoon mate', 1.0, 'en-AU');
      expect(spokenUtterances).toHaveLength(2);
      expect(spokenUtterances[1].voice?.name).toBe('Karen AU');
      expect(spokenUtterances[1].lang).toBe('en-AU');
    } finally {
      stopAllAudio();
      Object.defineProperty(globalThis, 'SpeechSynthesisUtterance', {
        value: origUtterance,
        configurable: true,
        writable: true,
      });
      Object.defineProperty(globalThis, 'window', {
        value: origWindow,
        configurable: true,
        writable: true,
      });
    }
  });
});
