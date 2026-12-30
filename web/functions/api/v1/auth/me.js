// GET /api/v1/auth/me
// Returns authenticated user info, R2 audio quota, today's AI quota, admin flag,
// and personal today/month/lifetime AI token & cost breakdown.

import { ensureAiUsageTokenColumns, isAdminAccount } from '../../../_lib/aiUsageSchema.js';
import { formatPublicUser, verifyRequestAuth } from '../../../_lib/crypto.js';
import { authorizeOrigin, handleOptions, jsonResponse } from '../../../_lib/http.js';
import { getBeijingMonthPrefix, getBeijingStudyDayKey } from '../../../_lib/studyDay.js';

const DEFAULT_HEAVY_LIMIT = 15;
const DEFAULT_LIGHT_LIMIT = 80;
const DEFAULT_AUDIO_QUOTA = 262_144_000;

function parsePositiveInt(raw, fallback) {
  const n = Number.parseInt(String(raw ?? ''), 10);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

function toNonNegInt(raw) {
  const n = Number(raw || 0);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.max(0, Math.round(n));
}

function roundUsd(raw) {
  const n = Number(raw || 0);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.round(n * 1_000_000) / 1_000_000;
}

function formatUsageBucket(row) {
  const heavyCount = toNonNegInt(row?.heavy_count);
  const lightCount = toNonNegInt(row?.light_count);
  const inputTextTokens = toNonNegInt(row?.input_text_tokens);
  const inputAudioTokens = toNonNegInt(row?.input_audio_tokens);
  const outputTokens = toNonNegInt(row?.output_tokens);
  const thoughtTokens = toNonNegInt(row?.thought_tokens);
  const totalTokens =
    inputTextTokens + inputAudioTokens + outputTokens + thoughtTokens;
  const estimatedUsd = roundUsd(row?.estimated_usd);
  return {
    heavyCount,
    lightCount,
    inputTextTokens,
    inputAudioTokens,
    outputTokens,
    thoughtTokens,
    totalTokens,
    estimatedUsd,
  };
}

export { handleOptions as onRequestOptions };

export async function onRequestGet(context) {
  const { request, env } = context;
  const reqUrl = new URL(request.url);
  const originAuth = authorizeOrigin(request, reqUrl, env);
  if (!originAuth.allowed) {
    return jsonResponse(
      { error: 'FORBIDDEN_ORIGIN', message: 'Origin is not allowed' },
      403,
      null
    );
  }

  const auth = await verifyRequestAuth(context);
  if (!auth.ok) {
    return jsonResponse(
      { error: auth.error, message: auth.message },
      auth.status,
      originAuth.corsOrigin
    );
  }

  await ensureAiUsageTokenColumns(env.DB);

  const todayKey = getBeijingStudyDayKey();
  const monthPrefix = getBeijingMonthPrefix(todayKey);

  const [usageRow, monthRow, lifetimeRow] = await Promise.all([
    env.DB.prepare(
      `SELECT
         heavy_count,
         light_count,
         estimated_usd,
         input_text_tokens,
         input_audio_tokens,
         output_tokens,
         thought_tokens
       FROM ai_usage
       WHERE user_id = ? AND day_key = ?`
    )
      .bind(auth.user.user_id, todayKey)
      .first(),
    env.DB.prepare(
      `SELECT
         COALESCE(SUM(heavy_count), 0) AS heavy_count,
         COALESCE(SUM(light_count), 0) AS light_count,
         ROUND(COALESCE(SUM(estimated_usd), 0), 6) AS estimated_usd,
         COALESCE(SUM(input_text_tokens), 0) AS input_text_tokens,
         COALESCE(SUM(input_audio_tokens), 0) AS input_audio_tokens,
         COALESCE(SUM(output_tokens), 0) AS output_tokens,
         COALESCE(SUM(thought_tokens), 0) AS thought_tokens
       FROM ai_usage
       WHERE user_id = ? AND day_key LIKE ?`
    )
      .bind(auth.user.user_id, `${monthPrefix}%`)
      .first(),
    env.DB.prepare(
      `SELECT
         COALESCE(SUM(heavy_count), 0) AS heavy_count,
         COALESCE(SUM(light_count), 0) AS light_count,
         ROUND(COALESCE(SUM(estimated_usd), 0), 6) AS estimated_usd,
         COALESCE(SUM(input_text_tokens), 0) AS input_text_tokens,
         COALESCE(SUM(input_audio_tokens), 0) AS input_audio_tokens,
         COALESCE(SUM(output_tokens), 0) AS output_tokens,
         COALESCE(SUM(thought_tokens), 0) AS thought_tokens
       FROM ai_usage
       WHERE user_id = ?`
    )
      .bind(auth.user.user_id)
      .first(),
  ]);

  const heavyLimit = parsePositiveInt(env?.AI_DAILY_HEAVY_LIMIT, DEFAULT_HEAVY_LIMIT);
  const lightLimit = parsePositiveInt(env?.AI_DAILY_LIGHT_LIMIT, DEFAULT_LIGHT_LIMIT);
  const audioBytesQuota = Math.max(
    1,
    parsePositiveInt(env?.MAX_USER_AUDIO_BYTES, DEFAULT_AUDIO_QUOTA)
  );

  const todayStats = formatUsageBucket(usageRow);
  const monthStats = formatUsageBucket(monthRow);
  const lifetimeStats = formatUsageBucket(lifetimeRow);

  const heavyUsed = todayStats.heavyCount;
  const lightUsed = todayStats.lightCount;

  const extraHeaders = auth.refreshedToken
    ? { 'X-Auth-Refreshed-Token': auth.refreshedToken }
    : {};

  return jsonResponse(
    {
      user: formatPublicUser(auth.user),
      audioBytesQuota,
      aiQuota: {
        dayKey: todayKey,
        heavyUsed,
        heavyLimit,
        heavyRemaining: Math.max(0, heavyLimit - heavyUsed),
        lightUsed,
        lightLimit,
        lightRemaining: Math.max(0, lightLimit - lightUsed),
      },
      isAdmin: isAdminAccount(auth.user.account, env),
      aiUsageStats: {
        today: todayStats,
        month: {
          monthKey: monthPrefix,
          ...monthStats,
        },
        lifetime: lifetimeStats,
      },
    },
    200,
    originAuth.corsOrigin,
    extraHeaders
  );
}
