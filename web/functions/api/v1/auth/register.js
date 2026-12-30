// POST /api/v1/auth/register
// Option 1 zero-dependency auth: account + password (PBKDF2-SHA256) + one-time 12-char recovery code.

import {
  JWT_DEFAULT_TTL_SECONDS,
  constantTimeEqual,
  formatPublicUser,
  generateRecoveryCode,
  hashRecoveryCodePbkdf2,
  hashSecretPbkdf2,
  normalizeRecoveryCode,
  signJwt,
} from '../../../_lib/crypto.js';
import {
  authorizeOrigin,
  checkIpRateLimit,
  handleOptions,
  jsonResponse,
  readJsonBody,
} from '../../../_lib/http.js';

const ACCOUNT_RE = /^[a-z0-9._@+-]{3,80}$/;
const REGISTER_MAX_PER_WINDOW = 8;
const REGISTER_WINDOW_MS = 10 * 60_000;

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
    'auth:register',
    REGISTER_MAX_PER_WINDOW,
    REGISTER_WINDOW_MS
  );
  if (!rate.allowed) {
    return jsonResponse(
      { error: 'RATE_LIMITED', message: 'Too many registration attempts, please retry later' },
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

  // Optional invite code gate
  const configuredInvite =
    typeof env?.INVITE_CODE === 'string' ? env.INVITE_CODE.trim() : '';
  if (configuredInvite.length > 0) {
    const suppliedInvite = typeof body.inviteCode === 'string' ? body.inviteCode.trim() : '';
    if (!suppliedInvite || !constantTimeEqual(suppliedInvite, configuredInvite)) {
      return jsonResponse(
        { error: 'INVITE_CODE_REQUIRED', message: 'Valid invite code is required to register' },
        403,
        originAuth.corsOrigin
      );
    }
  }

  const account = typeof body.account === 'string' ? body.account.trim().toLowerCase() : '';
  if (!ACCOUNT_RE.test(account)) {
    return jsonResponse(
      {
        error: 'INVALID_ACCOUNT',
        message: 'Account must be 3-80 characters (letters, digits, . _ @ + -)',
      },
      400,
      originAuth.corsOrigin
    );
  }

  const password = typeof body.password === 'string' ? body.password : '';
  if (password.length < 8 || password.length > 128) {
    return jsonResponse(
      { error: 'INVALID_PASSWORD', message: 'Password must be 8-128 characters' },
      400,
      originAuth.corsOrigin
    );
  }

  const rawDisplayName = typeof body.displayName === 'string' ? body.displayName.trim() : '';
  const fallbackName = (account.split('@')[0] || account).slice(0, 40);
  const displayName = (rawDisplayName || fallbackName).slice(0, 40);
  if (displayName.length < 1) {
    return jsonResponse(
      { error: 'INVALID_DISPLAY_NAME', message: 'Display name must be 1-40 characters' },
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

  const userId = globalThis.crypto.randomUUID();
  const recoveryCode = generateRecoveryCode();
  const normalizedRecoveryCode = normalizeRecoveryCode(recoveryCode);
  const nowMs = Date.now();

  const [passwordHash, recoveryCodeHash] = await Promise.all([
    hashSecretPbkdf2(password),
    hashRecoveryCodePbkdf2(normalizedRecoveryCode),
  ]);

  try {
    await env.DB.prepare(
      `INSERT INTO users (
        user_id, account, display_name, password_hash, recovery_code_hash,
        token_version, sync_seq, audio_bytes_used, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, 1, 0, 0, ?, ?)`
    )
      .bind(userId, account, displayName, passwordHash, recoveryCodeHash, nowMs, nowMs)
      .run();
  } catch (err) {
    const msg = String(err?.message || err || '');
    if (/UNIQUE|constraint/i.test(msg)) {
      return jsonResponse(
        { error: 'ACCOUNT_EXISTS', message: 'An account with this identifier already exists' },
        409,
        originAuth.corsOrigin
      );
    }
    throw err;
  }

  const token = await signJwt(
    { sub: userId, acc: account, tv: 1 },
    env.JWT_SECRET,
    JWT_DEFAULT_TTL_SECONDS
  );

  const user = formatPublicUser({
    user_id: userId,
    account,
    display_name: displayName,
    sync_seq: 0,
    audio_bytes_used: 0,
    created_at: nowMs,
  });

  return jsonResponse(
    {
      user,
      token,
      recoveryCodeOnce: recoveryCode,
    },
    201,
    originAuth.corsOrigin
  );
}
