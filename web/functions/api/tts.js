// Cloudflare Pages Edge Function: GET /api/tts?text=...&accent=en-GB|en-AU
// Zero-cost edge neural MP3 proxy & cache so long sentences play reliably
// across China & overseas even inside WebViews without OS speechSynthesis voices.

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

const BROWSER_UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function onRequestGet(context) {
  const reqUrl = new URL(context.request.url);
  const rawText = (reqUrl.searchParams.get('text') || '').replace(/\s+/g, ' ').trim();
  const accent = reqUrl.searchParams.get('accent') === 'en-AU' ? 'en-AU' : 'en-GB';

  if (!rawText) {
    return new Response('Missing text', { status: 400, headers: CORS_HEADERS });
  }

  const text = rawText.slice(0, 320);
  const cacheKeyUrl = new URL(reqUrl.origin + '/api/tts');
  cacheKeyUrl.searchParams.set('text', text);
  cacheKeyUrl.searchParams.set('accent', accent);
  const cacheKey = new Request(cacheKeyUrl.toString(), { method: 'GET' });

  const cache = caches.default;
  const cached = await cache.match(cacheKey);
  if (cached) {
    return cached;
  }

  const tl = accent === 'en-AU' ? 'en-AU' : 'en-GB';
  const lan = accent === 'en-AU' ? 'en' : 'uk';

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
        const out = new Response(buf, {
          status: 200,
          headers: {
            ...CORS_HEADERS,
            'Content-Type': 'audio/mpeg',
            'Cache-Control': 'public, max-age=31536000, immutable',
          },
        });
        context.waitUntil(cache.put(cacheKey, out.clone()));
        return out;
      }
    } catch {
      // Try next upstream
    }
  }

  return new Response('TTS upstream unavailable', { status: 502, headers: CORS_HEADERS });
}
