// POST /api/v1/auth/login
// Verifies PBKDF2-SHA256 password hash and issues a 30-day HS256 JWT.

import {
  JWT_DEFAULT_TTL_SECONDS,
  formatPublicUser,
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

const LOGIN_MAX_PER_WINDOW = 12;
const LOGIN_WINDOW_MS = 10 * 60_000;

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

  const rate = checkIpRateLimit(request, 'auth:login', LOGIN_MAX_PER_WINDOW, LOGIN_WINDOW_MS);
  if (!rate.allowed) {
    return jsonResponse(
      { error: 'RATE_LIMITED', message: 'Too many login attempts, please retry later' },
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
  const password = typeof body.password === 'string' ? body.password : '';
  if (!account || !password) {
    return jsonResponse(
      { error: 'INVALID_INPUT', message: 'Account and password are required' },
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
    `SELECT user_id, account, display_name, password_hash, token_version,
            sync_seq, audio_bytes_used, created_at
     FROM users WHERE account = ?`
  )
    .bind(account)
    .first();

  if (!row) {
    return jsonResponse(
      { error: 'INVALID_CREDENTIALS', message: 'Invalid account or password' },
      401,
      originAuth.corsOrigin
    );
  }

  const passwordValid = await verifySecretPbkdf2(password, row.password_hash);
  if (!passwordValid) {
    return jsonResponse(
      { error: 'INVALID_CREDENTIALS', message: 'Invalid account or password' },
      401,
      originAuth.corsOrigin
    );
  }

  const token = await signJwt(
    {
      sub: row.user_id,
      acc: row.account,
      tv: Number(row.token_version),
    },
    env.JWT_SECRET,
    JWT_DEFAULT_TTL_SECONDS
  );

  return jsonResponse(
    {
      user: formatPublicUser(row),
      token,
    },
    200,
    originAuth.corsOrigin
  );
}
