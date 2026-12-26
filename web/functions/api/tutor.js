// Cloudflare Pages Edge Function: POST /api/tutor
// Zero-cost grounded IELTS zero-base slide tutor endpoint.
// Supports:
//  1) env.SILICONFLOW_API_KEY -> strictly allowlisted 0-cost free models ONLY (never paid Pro/* models!)
//  2) env.AI (Cloudflare Workers AI free daily 10,000 neurons binding)
// Hardened with Origin/Referer allowlist + 15 req/min/IP sliding-window rate limit + strict context grounding.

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

// Strictly free (0 RMB / M tokens) models ONLY — zero billing risk!
const ZHIPU_FREE_MODELS = [
  'glm-4.7-flash',
  'glm-4-flash',
];

const SILICONFLOW_FREE_MODELS = [
  'Qwen/Qwen2.5-7B-Instruct',
  'THUDM/glm-4-9b-chat',
];

const RATE_WINDOW_MS = 60_000;
const MAX_REQ_PER_IP_PER_MINUTE = 15;
const ipBuckets = new Map();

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
    if (!isAllowedOrigin(originHeader)) return { allowed: false, corsOrigin: null };
    return { allowed: true, corsOrigin: originHeader.trim().replace(/\/+$/, '') };
  }
  const refOrigin = extractOriginFromReferer(request.headers.get('Referer'));
  if (refOrigin && isAllowedOrigin(refOrigin)) {
    return { allowed: true, corsOrigin: refOrigin };
  }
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
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    Vary: 'Origin',
  };
  if (corsOrigin) headers['Access-Control-Allow-Origin'] = corsOrigin;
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
  if (cur.count >= MAX_REQ_PER_IP_PER_MINUTE) return false;
  cur.count += 1;
  return true;
}

export async function onRequestOptions(context) {
  const reqUrl = new URL(context.request.url);
  const auth = authorizeRequest(context.request, reqUrl);
  if (!auth.allowed) return new Response('Forbidden origin', { status: 403 });
  return new Response(null, { status: 204, headers: buildCorsHeaders(auth.corsOrigin) });
}

export async function onRequestPost(context) {
  const reqUrl = new URL(context.request.url);
  const auth = authorizeRequest(context.request, reqUrl);
  if (!auth.allowed) {
    return new Response(JSON.stringify({ error: 'Forbidden origin' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json', Vary: 'Origin' },
    });
  }

  const corsHeaders = {
    ...buildCorsHeaders(auth.corsOrigin),
    'Content-Type': 'application/json; charset=utf-8',
  };

  if (!checkRateLimit(context.request)) {
    return new Response(
      JSON.stringify({ error: '提问过于频繁，请稍等 1 分钟后再试' }),
      { status: 429, headers: { ...corsHeaders, 'Retry-After': '60' } }
    );
  }

  let body;
  try {
    body = await context.request.json();
  } catch {
    return new Response(JSON.stringify({ error: '请求格式错误' }), {
      status: 400,
      headers: corsHeaders,
    });
  }

  const question = String(body?.question || '').trim().slice(0, 260);
  const slideContext = String(body?.slideContext || '').trim().slice(0, 2400);
  if (!question || !slideContext) {
    return new Response(JSON.stringify({ error: '缺少问题或教案上下文' }), {
      status: 400,
      headers: corsHeaders,
    });
  }

  const systemPrompt = [
    '你是一位极度耐心、擅长给英语零基础小白讲课的雅思辅导助教。',
    '请严格只依据下方提供的【本卡标准讲义】回答学员的追问，绝对禁止编造讲义之外的语音或语法规则！',
    '回答铁律：',
    '1. 禁用生硬语言学术语，必须用大白话和生活比喻解释；',
    '2. 举英文小例子只能用初一难度基础词，且每个英文词旁边必须括注中文意思；',
    '3. 控制在 180 字以内，分 2~3 行清爽作答，直接切入问题，不要客套寒暄。',
    '',
    '【本卡标准讲义】',
    slideContext,
  ].join('\n');

  const env = context.env || {};
  const zhipuKey = typeof env.ZHIPU_API_KEY === 'string' ? env.ZHIPU_API_KEY.trim() : '';
  const sfKey = typeof env.SILICONFLOW_API_KEY === 'string' ? env.SILICONFLOW_API_KEY.trim() : '';

  // 1. Free Zhipu GLM-4.7-Flash / GLM-4-Flash tier (forwarded server-side to avoid browser CORS; strictly 0-cost allowlist)
  if (zhipuKey) {
    for (const model of ZHIPU_FREE_MODELS) {
      try {
        const resp = await fetch('https://open.bigmodel.cn/api/paas/v4/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${zhipuKey}`,
          },
          body: JSON.stringify({
            model,
            temperature: 0.25,
            max_tokens: 420,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: question },
            ],
          }),
        });
        if (!resp.ok) continue;
        const json = await resp.json();
        const answer = (json?.choices?.[0]?.message?.content || '').trim();
        if (answer) {
          return new Response(JSON.stringify({ answer, model }), {
            status: 200,
            headers: corsHeaders,
          });
        }
      } catch {
        // Failover to next free model
      }
    }
  }

  // 2. Free SiliconFlow models (with automatic failover between free models)
  if (sfKey) {
    for (const model of SILICONFLOW_FREE_MODELS) {
      try {
        const resp = await fetch('https://api.siliconflow.cn/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${sfKey}`,
          },
          body: JSON.stringify({
            model,
            temperature: 0.25,
            max_tokens: 420,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: question },
            ],
          }),
        });
        if (!resp.ok) continue;
        const json = await resp.json();
        const answer = (json?.choices?.[0]?.message?.content || '').trim();
        if (answer) {
          return new Response(JSON.stringify({ answer, model }), {
            status: 200,
            headers: corsHeaders,
          });
        }
      } catch {
        // Failover to next free model
      }
    }
  }

  // 2. Cloudflare Workers AI built-in free binding (if bound as `AI` in Cloudflare Pages settings)
  if (env.AI && typeof env.AI.run === 'function') {
    try {
      const cfRes = await env.AI.run('@cf/qwen/qwen1.5-7b-chat-awq', {
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: question },
        ],
        max_tokens: 420,
      });
      const answer = String(cfRes?.response || '').trim();
      if (answer) {
        return new Response(
          JSON.stringify({ answer, model: 'cf-workers-ai' }),
          { status: 200, headers: corsHeaders }
        );
      }
    } catch {
      // Ignore and return unconfigured hint
    }
  }

  return new Response(
    JSON.stringify({
      error: 'NOT_CONFIGURED',
      message: '云端免费助教密钥尚未绑定，可使用一键复制提问或在设置填入个人免费硅基流动 Key',
    }),
    { status: 503, headers: corsHeaders }
  );
}
