// POST /api/v1/auth/recover-password
// Verifies 12-char recovery code, resets password, increments token_version to revoke old JWTs,
// and rotates a fresh one-time recovery code.

import {
  JWT_DEFAULT_TTL_SECONDS,
  formatPublicUser,
  generateRecoveryCode,
  hashRecoveryCodePbkdf2,
  hashSecretPbkdf2,
  normalizeRecoveryCode,
  signJwt,
  verifySecretPbkdf2,
} from '../../../_lib/crypto.js';
import {
  authorizeOrigin,
  checkIpRateLimit,
  handleOptions,
  jsonResponse,
  readJsonBody,
} from '../../../_lib/http.js';

const RECOVER_MAX_PER_WINDOW = 8;
const RECOVER_WINDOW_MS = 10 * 60_000;

export { handleOptions as onRequestOptions };

export async function onRequestPost(context) {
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

  const rate = checkIpRateLimit(
    request,
    'auth:recover',
    RECOVER_MAX_PER_WINDOW,
    RECOVER_WINDOW_MS
  );
  if (!rate.allowed) {
    return jsonResponse(
      { error: 'RATE_LIMITED', message: 'Too many recovery attempts, please retry later' },
      429,
      originAuth.corsOrigin,
      { 'Retry-After': String(rate.retryAfterSec) }
    );
  }

  const parsed = await readJsonBody(request, 64 * 1024);
  if (!parsed.ok) {
    return jsonResponse(
      { error: parsed.error, message: parsed.message },
      parsed.status,
      originAuth.corsOrigin
    );
  }
  const body = parsed.data;

  const account = typeof body.account === 'string' ? body.account.trim().toLowerCase() : '';
  const normalizedCode = normalizeRecoveryCode(body.recoveryCode);
  const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';

  if (!account || normalizedCode.length < 8) {
    return jsonResponse(
      { error: 'INVALID_INPUT', message: 'Account and recovery code are required' },
      400,
      originAuth.corsOrigin
    );
  }

  if (newPassword.length < 8 || newPassword.length > 128) {
    return jsonResponse(
      { error: 'INVALID_PASSWORD', message: 'New password must be 8-128 characters' },
      400,
      originAuth.corsOrigin
    );
  }

  if (!env?.JWT_SECRET || !env?.DB) {
    return jsonResponse(
      { error: 'SERVER_MISCONFIGURED', message: 'Auth storage or JWT secret is not configured' },
      500,
      originAuth.corsOrigin
    );
  }

  const row = await env.DB.prepare(
    `SELECT user_id, account, display_name, recovery_code_hash, token_version,
            sync_seq, audio_bytes_used, created_at
     FROM users WHERE account = ?`
  )
    .bind(account)
    .first();

  if (!row) {
    return jsonResponse(
      { error: 'INVALID_RECOVERY_CODE', message: 'Account or recovery code is invalid' },
      401,
      originAuth.corsOrigin
    );
  }

  const codeValid = await verifySecretPbkdf2(normalizedCode, row.recovery_code_hash);
  if (!codeValid) {
    return jsonResponse(
      { error: 'INVALID_RECOVERY_CODE', message: 'Account or recovery code is invalid' },
      401,
      originAuth.corsOrigin
    );
  }

  const newRecoveryCode = generateRecoveryCode();
  const normalizedNewCode = normalizeRecoveryCode(newRecoveryCode);
  const nowMs = Date.now();

  const [newPasswordHash, newRecoveryCodeHash] = await Promise.all([
    hashSecretPbkdf2(newPassword),
    hashRecoveryCodePbkdf2(normalizedNewCode),
  ]);

  const updated = await env.DB.prepare(
    `UPDATE users
     SET password_hash = ?,
         recovery_code_hash = ?,
         token_version = token_version + 1,
         updated_at = ?
     WHERE user_id = ?
     RETURNING user_id, account, display_name, token_version, sync_seq, audio_bytes_used, created_at`
  )
    .bind(newPasswordHash, newRecoveryCodeHash, nowMs, row.user_id)
    .first();

  const nextTokenVersion = Number(updated?.token_version ?? Number(row.token_version) + 1);
  const token = await signJwt(
    {
      sub: row.user_id,
      acc: row.account,
      tv: nextTokenVersion,
    },
    env.JWT_SECRET,
    JWT_DEFAULT_TTL_SECONDS
  );

  return jsonResponse(
    {
      user: formatPublicUser(updated || row),
      token,
      recoveryCodeOnce: newRecoveryCode,
    },
    200,
    originAuth.corsOrigin
  );
}
