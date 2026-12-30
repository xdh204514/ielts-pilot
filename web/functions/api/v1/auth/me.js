// GET /api/v1/auth/me
// Returns authenticated user info, R2 audio quota, and today's Beijing-study-day AI quota.

import { formatPublicUser, verifyRequestAuth } from '../../../_lib/crypto.js';
import { authorizeOrigin, handleOptions, jsonResponse } from '../../../_lib/http.js';
import { getBeijingStudyDayKey } from '../../../_lib/studyDay.js';

const DEFAULT_HEAVY_LIMIT = 15;
const DEFAULT_LIGHT_LIMIT = 80;
const DEFAULT_AUDIO_QUOTA = 262_144_000;

function parsePositiveInt(raw, fallback) {
  const n = Number.parseInt(String(raw ?? ''), 10);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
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

  const todayKey = getBeijingStudyDayKey();
  const usageRow = await env.DB.prepare(
    'SELECT heavy_count, light_count, estimated_usd FROM ai_usage WHERE user_id = ? AND day_key = ?'
  )
    .bind(auth.user.user_id, todayKey)
    .first();

  const heavyLimit = parsePositiveInt(env?.AI_DAILY_HEAVY_LIMIT, DEFAULT_HEAVY_LIMIT);
  const lightLimit = parsePositiveInt(env?.AI_DAILY_LIGHT_LIMIT, DEFAULT_LIGHT_LIMIT);
  const audioBytesQuota = Math.max(
    1,
    parsePositiveInt(env?.MAX_USER_AUDIO_BYTES, DEFAULT_AUDIO_QUOTA)
  );

  const heavyUsed = Math.max(0, Number(usageRow?.heavy_count || 0));
  const lightUsed = Math.max(0, Number(usageRow?.light_count || 0));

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
    },
    200,
    originAuth.corsOrigin,
    extraHeaders
  );
}
