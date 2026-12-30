// 4-Stage Dual-Switch Anti-Abuse Guard for Cloudflare Pages Functions (/api/v1/ai/*):
// Stage 0: CORS origin allowlist (403)
// Stage 1: Switch 1 — Hard JWT Auth (401 with fallbackToLocal: true)
// Stage 2: Global Monthly $90 Soft Circuit Breaker (503 with fallbackToLocal: true)
// Stage 3: caches.default Edge Cache Lookup (0 quota deduction on HIT)
// Stage 4: Switch 2 — Per-User Daily Quota in D1 ai_usage (429 with fallbackToLocal: true)

import { sha256Hex, verifyRequestAuth } from './crypto.js';
import { DEFAULT_HEAVY_MODEL, DEFAULT_LIGHT_MODEL, GeminiUpstreamError } from './gemini.js';
import { authorizeOrigin, jsonResponse } from './http.js';
import { getBeijingMonthPrefix, getBeijingStudyDayKey } from './studyDay.js';

const DEFAULT_DAILY_HEAVY_LIMIT = 15;
const DEFAULT_DAILY_LIGHT_LIMIT = 80;
const DEFAULT_MONTHLY_BUDGET_USD = 90;

function parseNonNegativeInt(raw, fallback) {
  if (raw === undefined || raw === null || raw === '') return fallback;
  const parsed = Number.parseInt(String(raw), 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

function parseNonNegativeFloat(raw, fallback) {
  if (raw === undefined || raw === null || raw === '') return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

function roundUsd(value) {
  if (!Number.isFinite(value) || value < 0) return 0;
  return Math.round(value * 1_000_000) / 1_000_000;
}

function getEdgeCache() {
  if (typeof globalThis.caches !== 'undefined' && globalThis.caches && globalThis.caches.default) {
    return globalThis.caches.default;
  }
  return null;
}

async function readUserDailyUsage(db, userId, dayKey) {
  const row = await db
    .prepare('SELECT heavy_count, light_count, estimated_usd FROM ai_usage WHERE user_id = ? AND day_key = ?')
    .bind(userId, dayKey)
    .first();
  return {
    heavyUsed: Number(row?.heavy_count || 0),
    lightUsed: Number(row?.light_count || 0),
    estimatedUsd: Number(row?.estimated_usd || 0),
  };
}

function buildQuotaHeaders({ heavyRemaining, lightRemaining, cacheStatus, refreshedToken }) {
  const headers = {
    'X-AI-Remaining-Heavy': String(Math.max(0, heavyRemaining)),
    'X-AI-Remaining-Light': String(Math.max(0, lightRemaining)),
  };
  if (cacheStatus) {
    headers['X-AI-Cache'] = cacheStatus;
  }
  if (refreshedToken) {
    headers['X-Auth-Refreshed-Token'] = refreshedToken;
  }
  return headers;
}

/**
 * Runs the 4-stage dual-switch anti-abuse guard around an AI route executor.
 *
 * `optionsOrResolver` may be:
 * - A static options object: `{ tier, cacheKeyInput?, cacheTtlSec?, allowCache?, data? }`
 * - An async/sync resolver `({ request, env, auth, corsOrigin, dayKey }) => options | Response`
 *   that runs AFTER Stage 0 (CORS) and Stage 1 (JWT Auth) so body validation and deterministic
 *   early-return guards (such as local VAD silence blocking) never bypass auth and never burn quota.
 *   Returning `{ earlyResponseBody }` skips Stage 2-4 & Gemini with 0 quota deduction.
 *
 * @param {object} context
 * @param {object | Function} optionsOrResolver
 * @param {Function} executor
 */
export async function runAiGuardedHandler(context, optionsOrResolver, executor) {
  const { request, env } = context;
  const reqUrl = new URL(request.url);

  // Stage 0: CORS origin allowlist
  const originAuth = authorizeOrigin(request, reqUrl, env);
  if (!originAuth.allowed) {
    return jsonResponse(
      {
        error: 'FORBIDDEN_ORIGIN',
        fallbackToLocal: true,
        message: 'Origin is not allowed',
      },
      403,
      null
    );
  }
  const { corsOrigin } = originAuth;

  // Stage 1: Switch 1 — Hard JWT Auth
  const auth = await verifyRequestAuth(context);
  if (!auth.ok) {
    const status = auth.status === 500 ? 500 : 401;
    return jsonResponse(
      {
        error: 'AUTH_REQUIRED',
        code: auth.error,
        fallbackToLocal: true,
        message: auth.message,
      },
      status,
      corsOrigin
    );
  }

  if (!env?.DB) {
    return jsonResponse(
      {
        error: 'SERVER_MISCONFIGURED',
        fallbackToLocal: true,
        message: 'DB binding is not configured',
      },
      500,
      corsOrigin
    );
  }

  const dayKey = getBeijingStudyDayKey();
  const monthPrefix = getBeijingMonthPrefix(dayKey);
  const heavyLimit = parseNonNegativeInt(env.AI_DAILY_HEAVY_LIMIT, DEFAULT_DAILY_HEAVY_LIMIT);
  const lightLimit = parseNonNegativeInt(env.AI_DAILY_LIGHT_LIMIT, DEFAULT_DAILY_LIGHT_LIMIT);
  const budgetUsd = parseNonNegativeFloat(env.AI_MONTHLY_BUDGET_USD, DEFAULT_MONTHLY_BUDGET_USD);
  const refreshedToken = auth.refreshedToken || null;

  // Optional post-auth request parser / deterministic early-return resolver
  let options = optionsOrResolver;
  if (typeof optionsOrResolver === 'function') {
    options = await optionsOrResolver({
      request,
      env,
      auth,
      corsOrigin,
      dayKey,
    });
    if (options instanceof Response) {
      return options;
    }
  }

  if (!options || typeof options !== 'object') {
    return jsonResponse(
      {
        error: 'INVALID_GUARD_OPTIONS',
        fallbackToLocal: true,
        message: 'AI guard options are missing',
      },
      500,
      corsOrigin
    );
  }

  // Deterministic pre-Gemini early result (e.g. speaking VAD silence block): 0 quota deduction
  if (options.earlyResponseBody !== undefined) {
    const usage = await readUserDailyUsage(env.DB, auth.user.user_id, dayKey);
    return jsonResponse(
      options.earlyResponseBody,
      200,
      corsOrigin,
      buildQuotaHeaders({
        heavyRemaining: heavyLimit - usage.heavyUsed,
        lightRemaining: lightLimit - usage.lightUsed,
        cacheStatus: 'BYPASS',
        refreshedToken,
      })
    );
  }

  const tier = options.tier === 'heavy' ? 'heavy' : 'light';
  const allowCache = Boolean(options.allowCache);
  const cacheTtlSec = parseNonNegativeInt(options.cacheTtlSec, 86400) || 86400;

  // Stage 2: Global Monthly $90 Soft Circuit Breaker
  const monthlyRow = await env.DB.prepare(
    'SELECT COALESCE(SUM(estimated_usd), 0) AS total_usd FROM ai_usage WHERE day_key LIKE ?'
  )
    .bind(`${monthPrefix}%`)
    .first();
  const totalUsd = roundUsd(Number(monthlyRow?.total_usd || 0));

  if (totalUsd >= budgetUsd) {
    return jsonResponse(
      {
        error: 'MONTHLY_BUDGET_EXCEEDED',
        fallbackToLocal: true,
        monthlySpentUsd: totalUsd,
        budgetUsd,
        message: '本月全局 AI 额度已触发保护熔断，已自动回退本地/个人密钥模式',
      },
      503,
      corsOrigin,
      refreshedToken ? { 'X-Auth-Refreshed-Token': refreshedToken } : {}
    );
  }

  // Stage 3: caches.default Edge Cache Lookup — 0 quota deduction on HIT
  const edgeCache = getEdgeCache();
  let cacheKey = null;
  if (allowCache && options.cacheKeyInput !== undefined && edgeCache) {
    const cacheHash = await sha256Hex(JSON.stringify(options.cacheKeyInput));
    cacheKey = new Request(`https://ai-cache.internal/v1/${cacheHash}`, { method: 'GET' });
    try {
      const cachedResp = await edgeCache.match(cacheKey);
      if (cachedResp) {
        const cachedData = await cachedResp.json();
        const usage = await readUserDailyUsage(env.DB, auth.user.user_id, dayKey);
        const bodyOut =
          cachedData && typeof cachedData === 'object' && !Array.isArray(cachedData)
            ? { ...cachedData, cached: true }
            : cachedData;

        return jsonResponse(
          bodyOut,
          200,
          corsOrigin,
          buildQuotaHeaders({
            heavyRemaining: heavyLimit - usage.heavyUsed,
            lightRemaining: lightLimit - usage.lightUsed,
            cacheStatus: 'HIT',
            refreshedToken,
          })
        );
      }
    } catch {
      // Cache read failure falls through cleanly to live execution
    }
  }

  // Stage 4: Switch 2 — Per-User Daily Quota in ai_usage
  const usage = await readUserDailyUsage(env.DB, auth.user.user_id, dayKey);

  if (tier === 'heavy' && usage.heavyUsed >= heavyLimit) {
    return jsonResponse(
      {
        error: 'DAILY_QUOTA_EXCEEDED',
        fallbackToLocal: true,
        tier: 'heavy',
        used: usage.heavyUsed,
        limit: heavyLimit,
        dayKey,
        message: '今日重度 AI 诊断配额已用完，已自动回退本地模式',
      },
      429,
      corsOrigin,
      buildQuotaHeaders({
        heavyRemaining: 0,
        lightRemaining: lightLimit - usage.lightUsed,
        cacheStatus: 'BYPASS',
        refreshedToken,
      })
    );
  }

  if (tier === 'light' && usage.lightUsed >= lightLimit) {
    return jsonResponse(
      {
        error: 'DAILY_QUOTA_EXCEEDED',
        fallbackToLocal: true,
        tier: 'light',
        used: usage.lightUsed,
        limit: lightLimit,
        dayKey,
        message: '今日轻量 AI 助教配额已用完，已自动回退本地模式',
      },
      429,
      corsOrigin,
      buildQuotaHeaders({
        heavyRemaining: heavyLimit - usage.heavyUsed,
        lightRemaining: 0,
        cacheStatus: 'BYPASS',
        refreshedToken,
      })
    );
  }

  // API Key Check
  const apiKey = typeof env.GEMINI_API_KEY === 'string' ? env.GEMINI_API_KEY.trim() : '';
  if (!apiKey) {
    return jsonResponse(
      {
        error: 'AI_NOT_CONFIGURED',
        fallbackToLocal: true,
        message: '服务端 GEMINI_API_KEY 尚未配置',
      },
      503,
      corsOrigin,
      refreshedToken ? { 'X-Auth-Refreshed-Token': refreshedToken } : {}
    );
  }

  const model =
    tier === 'heavy'
      ? (typeof env.GEMINI_HEAVY_MODEL === 'string' && env.GEMINI_HEAVY_MODEL.trim()) ||
        DEFAULT_HEAVY_MODEL
      : (typeof env.GEMINI_LIGHT_MODEL === 'string' && env.GEMINI_LIGHT_MODEL.trim()) ||
        DEFAULT_LIGHT_MODEL;

  let execResult;
  try {
    execResult = await executor({
      auth,
      env,
      apiKey,
      model,
      dayKey,
      data: options.data,
      corsOrigin,
    });
  } catch (err) {
    if (err instanceof GeminiUpstreamError) {
      const httpStatus = err.status === 503 ? 503 : 502;
      return jsonResponse(
        {
          error: err.code || 'GEMINI_UPSTREAM_ERROR',
          fallbackToLocal: true,
          upstreamStatus: err.status,
          message: err.message,
        },
        httpStatus,
        corsOrigin,
        refreshedToken ? { 'X-Auth-Refreshed-Token': refreshedToken } : {}
      );
    }
    return jsonResponse(
      {
        error: 'AI_GATEWAY_ERROR',
        fallbackToLocal: true,
        message: err instanceof Error ? err.message : 'AI gateway execution failed',
      },
      502,
      corsOrigin,
      refreshedToken ? { 'X-Auth-Refreshed-Token': refreshedToken } : {}
    );
  }

  const responseBody = execResult?.responseBody ?? {};
  const skipQuotaCharge = Boolean(execResult?.skipQuotaCharge);
  const estimatedUsd = roundUsd(Number(execResult?.estimatedUsd || 0));

  let heavyUsedAfter = usage.heavyUsed;
  let lightUsedAfter = usage.lightUsed;

  if (!skipQuotaCharge) {
    const addHeavy = tier === 'heavy' ? 1 : 0;
    const addLight = tier === 'light' ? 1 : 0;
    const nowMs = Date.now();

    await env.DB.prepare(
      `INSERT INTO ai_usage (user_id, day_key, heavy_count, light_count, estimated_usd, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(user_id, day_key) DO UPDATE SET
         heavy_count = heavy_count + excluded.heavy_count,
         light_count = light_count + excluded.light_count,
         estimated_usd = estimated_usd + excluded.estimated_usd,
         updated_at = excluded.updated_at`
    )
      .bind(auth.user.user_id, dayKey, addHeavy, addLight, estimatedUsd, nowMs)
      .run();

    heavyUsedAfter += addHeavy;
    lightUsedAfter += addLight;
  }

  if (allowCache && cacheKey && edgeCache && !skipQuotaCharge) {
    const cacheableResp = new Response(JSON.stringify(responseBody), {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': `public, max-age=${cacheTtlSec}`,
      },
    });
    try {
      const putPromise = edgeCache.put(cacheKey, cacheableResp);
      if (typeof context.waitUntil === 'function') {
        context.waitUntil(putPromise);
      }
      await putPromise;
    } catch {
      // Cache write failure is non-fatal
    }
  }

  return jsonResponse(
    responseBody,
    200,
    corsOrigin,
    buildQuotaHeaders({
      heavyRemaining: heavyLimit - heavyUsedAfter,
      lightRemaining: lightLimit - lightUsedAfter,
      cacheStatus: allowCache && cacheKey ? 'MISS' : 'BYPASS',
      refreshedToken,
    })
  );
}
