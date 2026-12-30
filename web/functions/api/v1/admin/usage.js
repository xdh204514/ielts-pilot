// GET /api/v1/admin/usage?month=YYYY-MM
// Admin-only site-wide AI Token & Cost Analytics endpoint (Mode B).

import { ensureAiUsageTokenColumns, isAdminAccount } from '../../../_lib/aiUsageSchema.js';
import { verifyRequestAuth } from '../../../_lib/crypto.js';
import { authorizeOrigin, handleOptions, jsonResponse } from '../../../_lib/http.js';
import { getBeijingMonthPrefix, getBeijingStudyDayKey } from '../../../_lib/studyDay.js';

const DEFAULT_MONTHLY_BUDGET_USD = 90;

function parseNonNegativeFloat(raw, fallback) {
  if (raw === undefined || raw === null || raw === '') return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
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
      { error: auth.error, code: auth.code || auth.error, message: auth.message },
      auth.status,
      originAuth.corsOrigin
    );
  }

  const extraHeaders = auth.refreshedToken
    ? { 'X-Auth-Refreshed-Token': auth.refreshedToken }
    : {};

  if (!isAdminAccount(auth.user.account, env)) {
    return jsonResponse(
      {
        error: 'FORBIDDEN_NOT_ADMIN',
        code: 'FORBIDDEN_NOT_ADMIN',
        message: '当前账号无管理员统计权限',
      },
      403,
      originAuth.corsOrigin,
      extraHeaders
    );
  }

  if (!env?.DB) {
    return jsonResponse(
      { error: 'SERVER_MISCONFIGURED', message: 'DB binding is not configured' },
      500,
      originAuth.corsOrigin,
      extraHeaders
    );
  }

  await ensureAiUsageTokenColumns(env.DB);

  const rawMonth = String(reqUrl.searchParams.get('month') || '').trim();
  const monthKey = /^\d{4}-\d{2}$/.test(rawMonth)
    ? rawMonth
    : getBeijingMonthPrefix(getBeijingStudyDayKey());
  const monthLike = `${monthKey}%`;
  const monthlyBudgetUsd = parseNonNegativeFloat(
    env?.AI_MONTHLY_BUDGET_USD,
    DEFAULT_MONTHLY_BUDGET_USD
  );

  const [usersCountRow, monthSummaryRow, lifetimeSummaryRow, leaderboardRes, dailyRes] =
    await Promise.all([
      env.DB.prepare('SELECT COUNT(*) AS total_users FROM users').first(),
      env.DB.prepare(
        `SELECT
           COUNT(DISTINCT CASE
             WHEN (heavy_count > 0 OR light_count > 0 OR estimated_usd > 0
                   OR (input_text_tokens + input_audio_tokens + output_tokens + thought_tokens) > 0)
             THEN user_id
             ELSE NULL
           END) AS active_ai_users,
           COALESCE(SUM(heavy_count), 0) AS heavy_count,
           COALESCE(SUM(light_count), 0) AS light_count,
           COALESCE(SUM(input_text_tokens), 0) AS input_text_tokens,
           COALESCE(SUM(input_audio_tokens), 0) AS input_audio_tokens,
           COALESCE(SUM(output_tokens), 0) AS output_tokens,
           COALESCE(SUM(thought_tokens), 0) AS thought_tokens,
           ROUND(COALESCE(SUM(estimated_usd), 0), 6) AS estimated_usd
         FROM ai_usage
         WHERE day_key LIKE ?1`
      )
        .bind(monthLike)
        .first(),
      env.DB.prepare(
        `SELECT
           COALESCE(SUM(input_text_tokens + input_audio_tokens + output_tokens + thought_tokens), 0) AS total_tokens,
           ROUND(COALESCE(SUM(estimated_usd), 0), 6) AS estimated_usd
         FROM ai_usage`
      ).first(),
      env.DB.prepare(
        `SELECT
           u.user_id,
           u.account,
           u.display_name,
           u.audio_bytes_used,
           COALESCE(SUM(CASE WHEN a.day_key LIKE ?1 THEN a.heavy_count ELSE 0 END), 0) AS month_heavy_count,
           COALESCE(SUM(CASE WHEN a.day_key LIKE ?1 THEN a.light_count ELSE 0 END), 0) AS month_light_count,
           COALESCE(SUM(CASE WHEN a.day_key LIKE ?1 THEN a.input_text_tokens ELSE 0 END), 0) AS month_input_text_tokens,
           COALESCE(SUM(CASE WHEN a.day_key LIKE ?1 THEN a.input_audio_tokens ELSE 0 END), 0) AS month_input_audio_tokens,
           COALESCE(SUM(CASE WHEN a.day_key LIKE ?1 THEN a.output_tokens ELSE 0 END), 0) AS month_output_tokens,
           COALESCE(SUM(CASE WHEN a.day_key LIKE ?1 THEN a.thought_tokens ELSE 0 END), 0) AS month_thought_tokens,
           ROUND(COALESCE(SUM(CASE WHEN a.day_key LIKE ?1 THEN a.estimated_usd ELSE 0 END), 0), 6) AS month_estimated_usd,
           COALESCE(SUM(a.heavy_count), 0) AS lifetime_heavy_count,
           COALESCE(SUM(a.light_count), 0) AS lifetime_light_count,
           COALESCE(SUM(a.input_text_tokens + a.input_audio_tokens + a.output_tokens + a.thought_tokens), 0) AS lifetime_total_tokens,
           ROUND(COALESCE(SUM(a.estimated_usd), 0), 6) AS lifetime_estimated_usd
         FROM users u
         LEFT JOIN ai_usage a ON a.user_id = u.user_id
         GROUP BY u.user_id
         ORDER BY month_estimated_usd DESC, lifetime_estimated_usd DESC, lifetime_total_tokens DESC, u.created_at ASC
         LIMIT 100`
      )
        .bind(monthLike)
        .all(),
      env.DB.prepare(
        `SELECT
           a.day_key,
           a.user_id,
           u.account,
           u.display_name,
           a.heavy_count,
           a.light_count,
           a.input_text_tokens,
           a.input_audio_tokens,
           a.output_tokens,
           a.thought_tokens,
           a.estimated_usd
         FROM ai_usage a
         JOIN users u ON u.user_id = a.user_id
         WHERE (a.heavy_count > 0 OR a.light_count > 0 OR a.estimated_usd > 0
                OR (a.input_text_tokens + a.input_audio_tokens + a.output_tokens + a.thought_tokens) > 0)
         ORDER BY a.day_key DESC, a.estimated_usd DESC
         LIMIT 40`
      ).all(),
    ]);

  const monthInputTextTokens = toNonNegInt(monthSummaryRow?.input_text_tokens);
  const monthInputAudioTokens = toNonNegInt(monthSummaryRow?.input_audio_tokens);
  const monthOutputTokens = toNonNegInt(monthSummaryRow?.output_tokens);
  const monthThoughtTokens = toNonNegInt(monthSummaryRow?.thought_tokens);
  const monthTotalTokens =
    monthInputTextTokens +
    monthInputAudioTokens +
    monthOutputTokens +
    monthThoughtTokens;

  const summary = {
    totalRegisteredUsers: toNonNegInt(usersCountRow?.total_users),
    activeAiUsersInMonth: toNonNegInt(monthSummaryRow?.active_ai_users),
    monthHeavyCount: toNonNegInt(monthSummaryRow?.heavy_count),
    monthLightCount: toNonNegInt(monthSummaryRow?.light_count),
    monthInputTextTokens,
    monthInputAudioTokens,
    monthOutputTokens,
    monthThoughtTokens,
    monthTotalTokens,
    monthEstimatedUsd: roundUsd(monthSummaryRow?.estimated_usd),
    lifetimeTotalTokens: toNonNegInt(lifetimeSummaryRow?.total_tokens),
    lifetimeEstimatedUsd: roundUsd(lifetimeSummaryRow?.estimated_usd),
  };

  const rawUsers = Array.isArray(leaderboardRes?.results) ? leaderboardRes.results : [];
  const users = rawUsers.map((row) => {
    const mInText = toNonNegInt(row?.month_input_text_tokens);
    const mInAudio = toNonNegInt(row?.month_input_audio_tokens);
    const mOut = toNonNegInt(row?.month_output_tokens);
    const mThought = toNonNegInt(row?.month_thought_tokens);
    return {
      userId: String(row?.user_id || ''),
      account: String(row?.account || ''),
      displayName: String(row?.display_name || row?.account || ''),
      monthHeavyCount: toNonNegInt(row?.month_heavy_count),
      monthLightCount: toNonNegInt(row?.month_light_count),
      monthInputTextTokens: mInText,
      monthInputAudioTokens: mInAudio,
      monthOutputTokens: mOut,
      monthThoughtTokens: mThought,
      monthTotalTokens: mInText + mInAudio + mOut + mThought,
      monthEstimatedUsd: roundUsd(row?.month_estimated_usd),
      lifetimeHeavyCount: toNonNegInt(row?.lifetime_heavy_count),
      lifetimeLightCount: toNonNegInt(row?.lifetime_light_count),
      lifetimeTotalTokens: toNonNegInt(row?.lifetime_total_tokens),
      lifetimeEstimatedUsd: roundUsd(row?.lifetime_estimated_usd),
      audioBytesUsed: toNonNegInt(row?.audio_bytes_used),
    };
  });

  const rawDaily = Array.isArray(dailyRes?.results) ? dailyRes.results : [];
  const recentDaily = rawDaily.map((row) => {
    const inText = toNonNegInt(row?.input_text_tokens);
    const inAudio = toNonNegInt(row?.input_audio_tokens);
    const out = toNonNegInt(row?.output_tokens);
    const thought = toNonNegInt(row?.thought_tokens);
    return {
      dayKey: String(row?.day_key || ''),
      userId: String(row?.user_id || ''),
      account: String(row?.account || ''),
      displayName: String(row?.display_name || row?.account || ''),
      heavyCount: toNonNegInt(row?.heavy_count),
      lightCount: toNonNegInt(row?.light_count),
      inputTextTokens: inText,
      inputAudioTokens: inAudio,
      outputTokens: out,
      thoughtTokens: thought,
      totalTokens: inText + inAudio + out + thought,
      estimatedUsd: roundUsd(row?.estimated_usd),
    };
  });

  return jsonResponse(
    {
      monthKey,
      monthlyBudgetUsd,
      summary,
      users,
      recentDaily,
    },
    200,
    originAuth.corsOrigin,
    extraHeaders
  );
}
