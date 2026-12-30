// Zero-dependency Cloudflare Worker + SQLite Durable Object regional egress proxy for Gemini REST API.
// Ensures outbound requests to `https://generativelanguage.googleapis.com/v1beta/models/*` always egress
// from supported US/EU Cloudflare data centers (`wnam` primary -> `enam` -> `weur` self-healing failover),
// stripping client IP headers (`CF-Connecting-IP`, `X-Forwarded-For`, `True-Client-IP`, `X-Real-IP`).

export const ALLOWED_GEMINI_HOST = 'generativelanguage.googleapis.com';
export const ALLOWED_GEMINI_PATH_PREFIX = '/v1beta/models/';
export const EGRESS_REGION_CHAIN = ['wnam', 'enam', 'weur'];
export const SHARDS_PER_REGION = 8;

function jsonError(status, code, message) {
  return new Response(
    JSON.stringify({
      error: code,
      code,
      message,
    }),
    {
      status,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    }
  );
}

function timingSafeEqualStr(a, b) {
  const strA = String(a || '');
  const strB = String(b || '');
  if (strA.length === 0 || strA.length !== strB.length) return false;
  let diff = 0;
  for (let i = 0; i < strA.length; i += 1) {
    diff |= strA.charCodeAt(i) ^ strB.charCodeAt(i);
  }
  return diff === 0;
}

export function isUnsupportedLocationBody(status, bodyText) {
  if (status !== 400 && status !== 403) return false;
  return /User location is not supported/i.test(String(bodyText || ''));
}

function resolveUpstreamGeminiUrl(rawUrl) {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return null;
  }

  if (!parsed.pathname.startsWith(ALLOWED_GEMINI_PATH_PREFIX)) {
    return null;
  }

  // Direct Service Binding URL (`https://generativelanguage.googleapis.com/v1beta/models/...`)
  if (parsed.hostname === ALLOWED_GEMINI_HOST) {
    if (parsed.protocol !== 'https:') return null;
    return parsed.toString();
  }

  return null;
}

function pickShardIndex(seedText) {
  let hash = 2166136261;
  const s = String(seedText || '');
  for (let i = 0; i < s.length; i += 1) {
    hash ^= s.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) % SHARDS_PER_REGION;
}

/**
 * Durable Object instantiated with `{ locationHint: 'wnam' | 'enam' | 'weur' }`.
 * All `fetch()` calls inside this class originate physically from the hinted datacenter.
 */
export class GeminiUsEgressDO {
  /**
   * @param {any} state
   * @param {Record<string, any>} env
   */
  constructor(state, env) {
    this.state = state;
    this.env = env;
  }

  /**
   * @param {Request} request
   */
  async fetch(request) {
    const reqUrl = new URL(request.url);
    if (request.method === 'GET' && reqUrl.pathname === '/__egress_health') {
      return new Response(
        JSON.stringify({
          ok: true,
          colo: request.cf?.colo || 'do-pinned',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json; charset=utf-8' } }
      );
    }

    const upstreamUrl = resolveUpstreamGeminiUrl(request.url);
    if (!upstreamUrl || request.method !== 'POST') {
      return jsonError(403, 'FORBIDDEN_TARGET', 'Only POST to Gemini v1beta models is permitted');
    }

    const fetcher =
      typeof this.env?.UPSTREAM_FETCH_IMPL === 'function'
        ? this.env.UPSTREAM_FETCH_IMPL
        : globalThis.fetch;

    const bodyBuffer = await request.arrayBuffer();

    // Build sterile outbound headers so client IP headers (CF-Connecting-IP / X-Forwarded-For) never leak upstream
    const cleanHeaders = new Headers();
    cleanHeaders.set('Content-Type', request.headers.get('Content-Type') || 'application/json');
    const accept = request.headers.get('Accept');
    if (accept) {
      cleanHeaders.set('Accept', accept);
    }

    const upstreamResp = await fetcher(upstreamUrl, {
      method: 'POST',
      headers: cleanHeaders,
      body: bodyBuffer,
    });

    const respHeaders = new Headers();
    const ct = upstreamResp.headers.get('Content-Type');
    if (ct) respHeaders.set('Content-Type', ct);

    return new Response(upstreamResp.body, {
      status: upstreamResp.status,
      headers: respHeaders,
    });
  }
}

export default {
  /**
   * @param {Request} request
   * @param {Record<string, any>} env
   */
  async fetch(request, env) {
    // Optional shared secret defense-in-depth if GEMINI_PROXY_SECRET is configured
    const requiredSecret =
      typeof env?.GEMINI_PROXY_SECRET === 'string' ? env.GEMINI_PROXY_SECRET.trim() : '';
    if (requiredSecret) {
      const provided = request.headers.get('X-Gemini-Proxy-Secret') || '';
      if (!timingSafeEqualStr(provided, requiredSecret)) {
        return jsonError(401, 'UNAUTHORIZED_PROXY', 'Invalid X-Gemini-Proxy-Secret');
      }
    }

    let reqUrl;
    try {
      reqUrl = new URL(request.url);
    } catch {
      return jsonError(400, 'BAD_URL', 'Malformed request URL');
    }

    if (!env?.GEMINI_US_EGRESS) {
      return jsonError(500, 'DO_BINDING_MISSING', 'GEMINI_US_EGRESS Durable Object binding is missing');
    }

    if (request.method === 'GET' && reqUrl.pathname === '/__egress_health') {
      const id = env.GEMINI_US_EGRESS.idFromName('gemini-egress-wnam-0');
      const stub = env.GEMINI_US_EGRESS.get(id, { locationHint: 'wnam' });
      return stub.fetch(new Request('https://generativelanguage.googleapis.com/__egress_health'));
    }

    if (request.method !== 'POST') {
      return jsonError(405, 'METHOD_NOT_ALLOWED', 'Only POST is supported');
    }

    // Support both direct Service Binding (`https://generativelanguage.googleapis.com/v1beta/models/...`)
    // and custom proxy origin (`https://<proxy-host>/v1beta/models/...` when GEMINI_PROXY_SECRET is used)
    if (!reqUrl.pathname.startsWith(ALLOWED_GEMINI_PATH_PREFIX)) {
      return jsonError(403, 'FORBIDDEN_PATH', 'Path must start with /v1beta/models/');
    }
    if (reqUrl.hostname !== ALLOWED_GEMINI_HOST && !requiredSecret) {
      return jsonError(403, 'FORBIDDEN_HOST', 'Target host must be generativelanguage.googleapis.com');
    }

    const canonicalTargetUrl = `https://${ALLOWED_GEMINI_HOST}${reqUrl.pathname}${reqUrl.search}`;
    const bodyBuffer = await request.arrayBuffer();
    const contentType = request.headers.get('Content-Type') || 'application/json';
    const shardIdx = pickShardIndex(`${reqUrl.pathname}:${bodyBuffer.byteLength}:${Date.now() & 7}`);

    let lastResp = null;
    let lastBodyText = '';
    let lastRegion = EGRESS_REGION_CHAIN[0];

    for (const regionHint of EGRESS_REGION_CHAIN) {
      lastRegion = regionHint;
      const objectName = `gemini-egress-${regionHint}-${shardIdx}`;
      const id = env.GEMINI_US_EGRESS.idFromName(objectName);
      const stub = env.GEMINI_US_EGRESS.get(id, { locationHint: regionHint });

      const doReq = new Request(canonicalTargetUrl, {
        method: 'POST',
        headers: { 'Content-Type': contentType },
        body: bodyBuffer.slice(0),
      });

      const resp = await stub.fetch(doReq);

      if (resp.status === 400 || resp.status === 403) {
        const text = await resp.text();
        if (isUnsupportedLocationBody(resp.status, text)) {
          lastResp = resp;
          lastBodyText = text;
          continue;
        }
        const outHeaders = new Headers(resp.headers);
        outHeaders.set('X-Gemini-Egress-Region', regionHint);
        return new Response(text, { status: resp.status, headers: outHeaders });
      }

      const outHeaders = new Headers(resp.headers);
      outHeaders.set('X-Gemini-Egress-Region', regionHint);
      return new Response(resp.body, { status: resp.status, headers: outHeaders });
    }

    const failHeaders = new Headers(lastResp?.headers || { 'Content-Type': 'application/json' });
    failHeaders.set('X-Gemini-Egress-Region', lastRegion);
    return new Response(lastBodyText, {
      status: lastResp?.status || 400,
      headers: failHeaders,
    });
  },
};
