// Cloudflare Pages Edge Function: GET /api/tts?text=...&accent=en-GB|en-US|en-AU
// H3 Hardened: Origin/Referer allowlist + echoed CORS + caches.default + per-IP sliding-window rate limit.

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

const BROWSER_UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

const RATE_WINDOW_MS = 60_000;
const MAX_REQ_PER_IP_PER_MINUTE = 60;
const ipBuckets = new Map();

export function resetRateLimitForTests() {
  ipBuckets.clear();
}

export function isAllowedOrigin(origin) {
  if (!origin || typeof origin !== 'string') return false;
  const clean = origin.trim().replace(/\/+$/, '');
  if (ALLOWED_EXACT_ORIGINS.has(clean)) return true;
  if (/^https:\/\/([a-z0-9-]+\.)?ielts-pilot\.pages\.dev$/i.test(clean)) return true;
  if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(clean)) return true;
  return false;
}

function extractOriginFromReferer(referer) {
  if (!referer) return null;
  try {
    return new URL(referer).origin;
  } catch {
    return null;
  }
}

function authorizeRequest(request, reqUrl) {
  const originHeader = request.headers.get('Origin');
  if (originHeader) {
    if (!isAllowedOrigin(originHeader)) {
      return { allowed: false, corsOrigin: null };
    }
    return { allowed: true, corsOrigin: originHeader.trim().replace(/\/+$/, '') };
  }

  const refOrigin = extractOriginFromReferer(request.headers.get('Referer'));
  if (refOrigin && isAllowedOrigin(refOrigin)) {
    return { allowed: true, corsOrigin: refOrigin };
  }

  // Same-origin fetch with `<meta name="referrer" content="no-referrer">` sends Sec-Fetch-Site: same-origin
  const secFetchSite = (request.headers.get('Sec-Fetch-Site') || '').toLowerCase();
  const isSelfHost =
    SELF_HOSTNAMES.has(reqUrl.hostname) ||
    /^([a-z0-9-]+\.)?ielts-pilot\.pages\.dev$/i.test(reqUrl.hostname);
  if (secFetchSite === 'same-origin' && isSelfHost) {
    return { allowed: true, corsOrigin: reqUrl.origin };
  }

  return { allowed: false, corsOrigin: null };
}

function buildCorsHeaders(corsOrigin) {
  const headers = {
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    Vary: 'Origin',
  };
  if (corsOrigin) {
    headers['Access-Control-Allow-Origin'] = corsOrigin;
  }
  return headers;
}

function checkRateLimit(request, nowMs = Date.now()) {
  const ip =
    request.headers.get('CF-Connecting-IP') ||
    (request.headers.get('X-Forwarded-For') || '').split(',')[0].trim() ||
    'anon';

  if (ipBuckets.size > 2000) {
    for (const [k, v] of ipBuckets) {
      if (nowMs - v.windowStart >= RATE_WINDOW_MS) ipBuckets.delete(k);
    }
  }

  const cur = ipBuckets.get(ip);
  if (!cur || nowMs - cur.windowStart >= RATE_WINDOW_MS) {
    ipBuckets.set(ip, { windowStart: nowMs, count: 1 });
    return true;
  }
  if (cur.count >= MAX_REQ_PER_IP_PER_MINUTE) {
    return false;
  }
  cur.count += 1;
  return true;
}

export async function onRequestOptions(context) {
  const reqUrl = new URL(context.request.url);
  const auth = authorizeRequest(context.request, reqUrl);
  if (!auth.allowed) {
    return new Response('Forbidden origin', { status: 403 });
  }
  return new Response(null, {
    status: 204,
    headers: buildCorsHeaders(auth.corsOrigin),
  });
}

export async function onRequestGet(context) {
  const reqUrl = new URL(context.request.url);
  const auth = authorizeRequest(context.request, reqUrl);
  if (!auth.allowed) {
    return new Response('Forbidden origin', {
      status: 403,
      headers: { Vary: 'Origin' },
    });
  }

  const corsHeaders = buildCorsHeaders(auth.corsOrigin);

  if (!checkRateLimit(context.request)) {
    return new Response('Too Many Requests', {
      status: 429,
      headers: {
        ...corsHeaders,
        'Retry-After': '60',
      },
    });
  }

  const rawText = (reqUrl.searchParams.get('text') || '').replace(/\s+/g, ' ').trim();
  const rawAccent = reqUrl.searchParams.get('accent');
  const accent =
    rawAccent === 'en-AU' ? 'en-AU' : rawAccent === 'en-US' ? 'en-US' : 'en-GB';

  if (!rawText) {
    return new Response('Missing text', { status: 400, headers: corsHeaders });
  }

  const text = rawText.slice(0, 320);
  const cacheKeyUrl = new URL('https://tts-cache.internal/api/tts');
  cacheKeyUrl.searchParams.set('text', text);
  cacheKeyUrl.searchParams.set('accent', accent);
  const cacheKey = new Request(cacheKeyUrl.toString(), { method: 'GET' });

  const cache = typeof caches !== 'undefined' && caches.default ? caches.default : null;
  if (cache) {
    const cached = await cache.match(cacheKey);
    if (cached) {
      const buf = await cached.arrayBuffer();
      return new Response(buf, {
        status: 200,
        headers: {
          ...corsHeaders,
          'Content-Type': 'audio/mpeg',
          'Cache-Control': 'public, max-age=31536000, immutable',
          'X-TTS-Cache': 'HIT',
        },
      });
    }
  }

  const tl = accent === 'en-AU' ? 'en-AU' : accent === 'en-US' ? 'en-US' : 'en-GB';
  const lan = accent === 'en-GB' ? 'uk' : 'en';

  const upstreams = [
    `https://translate.googleapis.com/translate_tts?client=gtx&ie=UTF-8&tl=${tl}&q=${encodeURIComponent(text)}`,
    `https://fanyi.baidu.com/gettts?lan=${lan}&text=${encodeURIComponent(text)}&spd=4&source=web`,
  ];

  for (const upstream of upstreams) {
    try {
      const resp = await fetch(upstream, {
        headers: {
          'User-Agent': BROWSER_UA,
          Accept: 'audio/mpeg,audio/*;q=0.9,*/*;q=0.5',
        },
      });
      if (!resp.ok) continue;
      const ct = (resp.headers.get('content-type') || '').toLowerCase();
      const buf = await resp.arrayBuffer();
      if (buf.byteLength > 256 && (ct.includes('audio') || ct.includes('octet-stream'))) {
        if (cache) {
          const toCache = new Response(buf.slice(0), {
            status: 200,
            headers: {
              'Content-Type': 'audio/mpeg',
              'Cache-Control': 'public, max-age=31536000, immutable',
            },
          });
          if (typeof context.waitUntil === 'function') {
            context.waitUntil(cache.put(cacheKey, toCache));
          } else {
            await cache.put(cacheKey, toCache);
          }
        }
        return new Response(buf, {
          status: 200,
          headers: {
            ...corsHeaders,
            'Content-Type': 'audio/mpeg',
            'Cache-Control': 'public, max-age=31536000, immutable',
            'X-TTS-Cache': 'MISS',
          },
        });
      }
    } catch {
      // Try next upstream
    }
  }

  return new Response('TTS upstream unavailable', { status: 502, headers: corsHeaders });
}
