import { afterEach, describe, expect, it, vi } from 'vitest';
// @ts-expect-error Cloudflare Pages Function JS module
import { callGeminiGenerateContent, GeminiUpstreamError } from '../functions/_lib/gemini.js';
// @ts-expect-error Cloudflare Worker JS module
import geminiUsProxyWorker, { GeminiUsEgressDO } from '../../workers/gemini-us-proxy/src/index.js';

function createInMemoryDoNamespace(
  regionHandler: (
    regionHint: string,
    url: string,
    init: RequestInit
  ) => Promise<Response> | Response
) {
  const observedHints: string[] = [];
  const observedObjectNames: string[] = [];

  return {
    observedHints,
    observedObjectNames,
    namespace: {
      idFromName(name: string) {
        observedObjectNames.push(name);
        return { name };
      },
      get(id: { name: string }, opts?: { locationHint?: string }) {
        const hint = opts?.locationHint || 'unknown';
        observedHints.push(hint);
        const doInstance = new GeminiUsEgressDO(
          { id },
          {
            UPSTREAM_FETCH_IMPL: (url: string, init: RequestInit) =>
              regionHandler(hint, url, init),
          }
        );
        return {
          fetch: (req: Request) => doInstance.fetch(req),
        };
      },
    },
  };
}

describe('V9.4.1 Gemini US-West (wnam) Durable Object Regional Egress Proxy', () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('reproduces HKG HTTP 400 location block without proxy and resolves it via GEMINI_US_PROXY wnam Durable Object while stripping client IP headers', async () => {
    // 1. Tight reproduction of user symptom when direct edge fetch runs in HKG
    globalThis.fetch = vi.fn(async () => {
      return new Response(
        JSON.stringify({
          error: {
            code: 400,
            message: 'User location is not supported for the API use.',
            status: 'FAILED_PRECONDITION',
          },
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }) as unknown as typeof fetch;

    await expect(
      callGeminiGenerateContent({
        apiKey: 'test-key-redacted',
        model: 'gemini-3-flash',
        parts: [{ text: 'Evaluate pronunciation' }],
        env: {},
      })
    ).rejects.toMatchObject({
      name: 'GeminiUpstreamError',
      code: 'GEMINI_UPSTREAM_ERROR',
      status: 400,
      message: 'User location is not supported for the API use.',
    });

    // 2. Wire GEMINI_US_PROXY Service Binding -> GeminiUsEgressDO pinned to wnam
    const capturedHeaderMap: Record<string, string> = {};
    let capturedUrl = '';

    const { namespace, observedHints } = createInMemoryDoNamespace((hint, url, init) => {
      capturedUrl = url;
      const hdrs = new Headers(init.headers);
      hdrs.forEach((v, k) => {
        capturedHeaderMap[k.toLowerCase()] = v;
      });
      if (hint !== 'wnam') {
        return new Response(
          JSON.stringify({ error: { message: 'User location is not supported for the API use.' } }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }
      return new Response(
        JSON.stringify({
          candidates: [
            {
              finishReason: 'STOP',
              content: { parts: [{ text: '{"verdict":"ok"}' }] },
            },
          ],
          usageMetadata: {
            promptTokenCount: 25,
            candidatesTokenCount: 8,
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    });

    const proxyEnv = { GEMINI_US_EGRESS: namespace };
    const serviceBinding = {
      fetch: (req: Request) => {
        // Simulate Cloudflare adding client geo/IP headers at HKG edge ingress
        const incomingWithClientIp = new Request(req, {
          headers: {
            ...Object.fromEntries(req.headers.entries()),
            'CF-Connecting-IP': '203.198.10.25',
            'X-Forwarded-For': '203.198.10.25',
            'True-Client-IP': '203.198.10.25',
            'X-Real-IP': '203.198.10.25',
          },
        });
        return geminiUsProxyWorker.fetch(incomingWithClientIp, proxyEnv);
      },
    };

    const res = await callGeminiGenerateContent({
      apiKey: 'test-key-redacted',
      model: 'gemini-3-flash',
      parts: [{ text: 'Evaluate pronunciation' }],
      responseSchema: { type: 'OBJECT', properties: { verdict: { type: 'STRING' } } },
      env: { GEMINI_US_PROXY: serviceBinding },
    });

    expect(res.parsedJson).toEqual({ verdict: 'ok' });
    expect(observedHints).toEqual(['wnam']);
    expect(capturedUrl).toContain(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash:generateContent?key=test-key-redacted'
    );
    expect(capturedHeaderMap['cf-connecting-ip']).toBeUndefined();
    expect(capturedHeaderMap['x-forwarded-for']).toBeUndefined();
    expect(capturedHeaderMap['true-client-ip']).toBeUndefined();
    expect(capturedHeaderMap['x-real-ip']).toBeUndefined();
    expect(capturedHeaderMap['content-type']).toBe('application/json');
  });

  it('self-heals by failing over from wnam to enam if wnam ever returns User location is not supported', async () => {
    const { namespace, observedHints } = createInMemoryDoNamespace((hint) => {
      if (hint === 'wnam') {
        return new Response(
          JSON.stringify({
            error: {
              code: 400,
              message: 'User location is not supported for the API use.',
            },
          }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }
      return new Response(
        JSON.stringify({
          candidates: [
            {
              finishReason: 'STOP',
              content: { parts: [{ text: 'Failover succeeded from US-East' }] },
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    });

    const proxyEnv = { GEMINI_US_EGRESS: namespace };
    const directResp = await geminiUsProxyWorker.fetch(
      new Request(
        'https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash:generateContent?key=test',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'hi' }] }] }),
        }
      ),
      proxyEnv
    );

    expect(directResp.status).toBe(200);
    expect(directResp.headers.get('X-Gemini-Egress-Region')).toBe('enam');
    expect(observedHints).toEqual(['wnam', 'enam']);
  });

  it('enforces strict host/path allowlist and optional X-Gemini-Proxy-Secret on the proxy Worker', async () => {
    const { namespace } = createInMemoryDoNamespace(() => new Response('{}', { status: 200 }));
    const proxyEnv = { GEMINI_US_EGRESS: namespace };

    // Reject arbitrary SSRF host
    const badHostResp = await geminiUsProxyWorker.fetch(
      new Request('https://evil.example.com/v1beta/models/gemini-3-flash:generateContent', {
        method: 'POST',
        body: '{}',
      }),
      proxyEnv
    );
    expect(badHostResp.status).toBe(403);

    // Reject arbitrary path on Google host
    const badPathResp = await geminiUsProxyWorker.fetch(
      new Request('https://generativelanguage.googleapis.com/v1beta/files', {
        method: 'POST',
        body: '{}',
      }),
      proxyEnv
    );
    expect(badPathResp.status).toBe(403);

    // Enforce GEMINI_PROXY_SECRET when configured alongside custom GEMINI_API_BASE
    const secretEnv = {
      GEMINI_US_EGRESS: namespace,
      GEMINI_PROXY_SECRET: 'top-secret-proxy-token',
    };
    const unauthorizedResp = await geminiUsProxyWorker.fetch(
      new Request('https://proxy.example.workers.dev/v1beta/models/gemini-3-flash:generateContent', {
        method: 'POST',
        body: '{}',
      }),
      secretEnv
    );
    expect(unauthorizedResp.status).toBe(401);

    // Authorized custom GEMINI_API_BASE + GEMINI_PROXY_SECRET round-trip
    globalThis.fetch = vi.fn((url: RequestInfo | URL, init?: RequestInit) =>
      geminiUsProxyWorker.fetch(new Request(url, init), secretEnv)
    ) as unknown as typeof fetch;

    const customBaseNamespace = createInMemoryDoNamespace(() => {
      return new Response(
        JSON.stringify({
          candidates: [
            {
              finishReason: 'STOP',
              content: { parts: [{ text: 'Custom gateway ok' }] },
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    });
    secretEnv.GEMINI_US_EGRESS = customBaseNamespace.namespace;

    const okRes = await callGeminiGenerateContent({
      apiKey: 'test-key',
      model: 'gemini-3-flash',
      parts: [{ text: 'ping' }],
      env: {
        GEMINI_API_BASE: 'https://proxy.example.workers.dev/v1beta/models',
        GEMINI_PROXY_SECRET: 'top-secret-proxy-token',
      },
    });
    expect(okRes.text).toBe('Custom gateway ok');
    expect(GeminiUpstreamError).toBeDefined();
  });
});
