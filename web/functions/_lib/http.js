// Shared HTTP, CORS allowlist, JSON response, and in-memory sliding-window IP rate limiter
// for Cloudflare Pages Functions (/api/v1/**).

const ALLOWED_EXACT_ORIGINS = new Set([
  'https://ielts.204514.xyz',
  'https://tts2.204514.xyz',
  'https://xdh204514.github.io',
]);

const SELF_HOSTNAMES = new Set([
  'ielts.204514.xyz',
  'tts2.204514.xyz',
  'localhost',
  '127.0.0.1',
]);

const CORS_ALLOW_METHODS = 'GET, POST, PUT, DELETE, OPTIONS';
const CORS_ALLOW_HEADERS =
  'Content-Type, Authorization, Range, X-Audio-Duration-Sec, X-Audio-Sha256';
const CORS_EXPOSE_HEADERS =
  'Content-Range, Accept-Ranges, Content-Length, X-AI-Cache, X-AI-Remaining-Heavy, X-AI-Remaining-Light, X-Auth-Refreshed-Token, X-Audio-Sha256, X-Audio-Duration-Sec';

/** @type {Map<string, number[]>} */
const rateLimitBuckets = new Map();

export function resetRateLimitsForTests() {
  rateLimitBuckets.clear();
}

export function isAllowedOrigin(origin) {
  if (!origin || typeof origin !== 'string') return false;
  const clean = origin.trim().replace(/\/+$/, '');
  if (ALLOWED_EXACT_ORIGINS.has(clean)) return true;
  if (/^https:\/\/([a-z0-9-]+\.)?ielts-pilot\.pages\.dev$/i.test(clean)) return true;
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(clean)) return true;
  return false;
}

function isSelfHostname(hostname) {
  if (!hostname || typeof hostname !== 'string') return false;
  const clean = hostname.toLowerCase();
  if (SELF_HOSTNAMES.has(clean)) return true;
  return /^([a-z0-9-]+\.)?ielts-pilot\.pages\.dev$/i.test(clean);
}

function extractOriginFromReferer(referer) {
  if (!referer) return null;
  try {
    return new URL(referer).origin;
  } catch {
    return null;
  }
}

/**
 * Authorizes a request's browser origin/referer/same-origin context.
 * - Any present disallowed Origin or Referer is strictly rejected (403).
 * - When both Origin and Referer are absent, allows self-host requests with
 *   Sec-Fetch-Site: same-origin, an Authorization header (non-CORS PWA/Safari/API calls),
 *   or explicit test opt-in (`env.__ALLOW_NO_ORIGIN_FOR_TESTS === '1'`).
 */
export function authorizeOrigin(request, reqUrl = new URL(request.url), env = undefined) {
  const originHeader = request.headers.get('Origin');
  if (originHeader) {
    if (!isAllowedOrigin(originHeader)) {
      return { allowed: false, corsOrigin: null };
    }
    return { allowed: true, corsOrigin: originHeader.trim().replace(/\/+$/, '') };
  }

  const refererHeader = request.headers.get('Referer');
  if (refererHeader) {
    const refOrigin = extractOriginFromReferer(refererHeader);
    if (refOrigin && isAllowedOrigin(refOrigin)) {
      return { allowed: true, corsOrigin: refOrigin };
    }
    return { allowed: false, corsOrigin: null };
  }

  const isSelfHost = isSelfHostname(reqUrl.hostname);
  if (!isSelfHost) {
    return { allowed: false, corsOrigin: null };
  }

  const secFetchSite = (request.headers.get('Sec-Fetch-Site') || '').toLowerCase();
  if (secFetchSite === 'same-origin') {
    return { allowed: true, corsOrigin: reqUrl.origin };
  }

  if (request.headers.get('Authorization')) {
    return { allowed: true, corsOrigin: reqUrl.origin };
  }

  if (env && env.__ALLOW_NO_ORIGIN_FOR_TESTS === '1') {
    return { allowed: true, corsOrigin: reqUrl.origin };
  }

  return { allowed: false, corsOrigin: null };
}

export function buildCorsHeaders(corsOrigin, extra = {}) {
  const headers = {
    'Access-Control-Allow-Methods': CORS_ALLOW_METHODS,
    'Access-Control-Allow-Headers': CORS_ALLOW_HEADERS,
    'Access-Control-Expose-Headers': CORS_EXPOSE_HEADERS,
    Vary: 'Origin',
  };
  if (corsOrigin) {
    headers['Access-Control-Allow-Origin'] = corsOrigin;
  }
  if (extra && typeof extra === 'object') {
    for (const [k, v] of Object.entries(extra)) {
      if (v !== undefined && v !== null && v !== '') {
        headers[k] = String(v);
      }
    }
  }
  return headers;
}

export function jsonResponse(data, status = 200, corsOrigin = null, extraHeaders = {}) {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...buildCorsHeaders(corsOrigin, extraHeaders),
  };
  return new Response(JSON.stringify(data), { status, headers });
}

export async function handleOptions(context) {
  const reqUrl = new URL(context.request.url);
  const auth = authorizeOrigin(context.request, reqUrl, context.env);
  if (!auth.allowed) {
    return new Response('Forbidden origin', {
      status: 403,
      headers: { Vary: 'Origin' },
    });
  }
  return new Response(null, {
    status: 204,
    headers: buildCorsHeaders(auth.corsOrigin, { 'Access-Control-Max-Age': '86400' }),
  });
}

export function getClientIp(request) {
  const cfIp = request.headers.get('CF-Connecting-IP');
  if (cfIp && cfIp.trim()) return cfIp.trim();
  const forwarded = request.headers.get('X-Forwarded-For');
  if (forwarded) {
    const first = forwarded.split(',')[0].trim();
    if (first) return first;
  }
  return 'anon';
}

/**
 * In-memory sliding-window IP rate limiter.
 * Returns { allowed, remaining, retryAfterSec }.
 */
export function checkIpRateLimit(
  request,
  bucketKey,
  maxRequests,
  windowMs,
  nowMs = Date.now()
) {
  const ip = getClientIp(request);
  const compositeKey = `${bucketKey}:${ip}`;
  const cutoff = nowMs - windowMs;

  if (rateLimitBuckets.size > 4000) {
    for (const [k, stamps] of rateLimitBuckets) {
      const fresh = stamps.filter((ts) => ts > cutoff);
      if (fresh.length === 0) {
        rateLimitBuckets.delete(k);
      } else {
        rateLimitBuckets.set(k, fresh);
      }
    }
  }

  const prev = rateLimitBuckets.get(compositeKey);
  const active = prev ? prev.filter((ts) => ts > cutoff) : [];

  if (active.length >= maxRequests) {
    const oldest = active[0];
    const retryAfterMs = Math.max(1000, oldest + windowMs - nowMs);
    rateLimitBuckets.set(compositeKey, active);
    return {
      allowed: false,
      remaining: 0,
      retryAfterSec: Math.ceil(retryAfterMs / 1000),
    };
  }

  active.push(nowMs);
  rateLimitBuckets.set(compositeKey, active);
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - active.length),
    retryAfterSec: 0,
  };
}

export async function readJsonBody(request, maxBytes = 1024 * 1024) {
  try {
    const buf = await request.arrayBuffer();
    if (buf.byteLength > maxBytes) {
      return {
        ok: false,
        status: 413,
        error: 'PAYLOAD_TOO_LARGE',
        message: 'Request body exceeds allowed size',
      };
    }
    const text = new TextDecoder().decode(buf);
    if (!text.trim()) {
      return {
        ok: false,
        status: 400,
        error: 'INVALID_JSON',
        message: 'Request body must be valid JSON',
      };
    }
    const data = JSON.parse(text);
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return {
        ok: false,
        status: 400,
        error: 'INVALID_JSON',
        message: 'Request body must be a JSON object',
      };
    }
    return { ok: true, data };
  } catch {
    return {
      ok: false,
      status: 400,
      error: 'INVALID_JSON',
      message: 'Malformed JSON body',
    };
  }
}
