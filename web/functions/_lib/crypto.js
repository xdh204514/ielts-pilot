// Pure WebCrypto helpers (PBKDF2-SHA256, recovery codes, HS256 JWT, SHA-256).
// Zero Node-only imports so this runs identically on Cloudflare Workers and Node 22+.

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

export const PBKDF2_PASSWORD_ITERATIONS = 60_000;
export const PBKDF2_RECOVERY_ITERATIONS = 10_000;
// Backward-compatible export alias (kept <= 60k so register/recover stay well within Cloudflare Free 10ms CPU limit)
export const PBKDF2_ITERATIONS = PBKDF2_PASSWORD_ITERATIONS;
export const PBKDF2_SALT_BYTES = 16;
export const PBKDF2_HASH_BYTES = 32;
export const JWT_DEFAULT_TTL_SECONDS = 30 * 86400;
export const JWT_REFRESH_THRESHOLD_SECONDS = 7 * 86400;
export const RECOVERY_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 32 unambiguous chars

function toUint8Array(input) {
  if (input instanceof Uint8Array) return input;
  if (input instanceof ArrayBuffer) return new Uint8Array(input);
  if (ArrayBuffer.isView(input)) {
    return new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
  }
  return textEncoder.encode(String(input ?? ''));
}

export function toBase64Url(input) {
  const bytes = toUint8Array(input);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export function fromBase64Url(str) {
  if (typeof str !== 'string') {
    throw new Error('Invalid base64url input');
  }
  const normalized = str.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (normalized.length % 4)) % 4;
  const padded = normalized + '='.repeat(padLen);
  const binary = atob(padded);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

export function constantTimeEqual(a, b) {
  const aBytes = toUint8Array(a);
  const bBytes = toUint8Array(b);
  const maxLen = Math.max(aBytes.length, bBytes.length);
  let diff = aBytes.length ^ bBytes.length;
  for (let i = 0; i < maxLen; i++) {
    const av = i < aBytes.length ? aBytes[i] : 0;
    const bv = i < bBytes.length ? bBytes[i] : 0;
    diff |= av ^ bv;
  }
  return diff === 0;
}

async function derivePbkdf2(secret, saltBytes, iterations, keyBytes) {
  const baseKey = await globalThis.crypto.subtle.importKey(
    'raw',
    textEncoder.encode(String(secret)),
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );
  const bits = await globalThis.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes,
      iterations,
      hash: 'SHA-256',
    },
    baseKey,
    keyBytes * 8
  );
  return new Uint8Array(bits);
}

export async function hashSecretPbkdf2(secret, iterations = PBKDF2_PASSWORD_ITERATIONS) {
  const safeIterations =
    Number.isInteger(iterations) && iterations >= 10_000 && iterations <= 500_000
      ? iterations
      : PBKDF2_PASSWORD_ITERATIONS;
  const salt = new Uint8Array(PBKDF2_SALT_BYTES);
  globalThis.crypto.getRandomValues(salt);
  const derived = await derivePbkdf2(secret, salt, safeIterations, PBKDF2_HASH_BYTES);
  return `pbkdf2_sha256$${safeIterations}$${toBase64Url(salt)}$${toBase64Url(derived)}`;
}

/**
 * 12-char CSPRNG recovery codes drawn from 32 unambiguous symbols carry 32^12 = 2^60 bits of pure entropy.
 * Using 10,000 PBKDF2 iterations keeps register (70k total) & recover-password (80k total) safely under
 * Cloudflare Workers Free tier's 10ms CPU budget while remaining 100% compatible with verifySecretPbkdf2.
 */
export async function hashRecoveryCodePbkdf2(normalizedCode) {
  return hashSecretPbkdf2(normalizedCode, PBKDF2_RECOVERY_ITERATIONS);
}

export async function verifySecretPbkdf2(secret, storedHash) {
  if (typeof secret !== 'string' || typeof storedHash !== 'string') return false;
  const parts = storedHash.split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2_sha256') return false;
  const iterations = Number.parseInt(parts[1], 10);
  if (!Number.isInteger(iterations) || iterations < 10_000 || iterations > 500_000) {
    return false;
  }
  try {
    const salt = fromBase64Url(parts[2]);
    const expected = fromBase64Url(parts[3]);
    if (salt.length < 8 || expected.length < 16) return false;
    const derived = await derivePbkdf2(secret, salt, iterations, expected.length);
    return constantTimeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function generateRecoveryCode() {
  const bytes = new Uint8Array(12);
  globalThis.crypto.getRandomValues(bytes);
  let raw = '';
  for (let i = 0; i < 12; i++) {
    raw += RECOVERY_ALPHABET[bytes[i] & 31];
  }
  return `${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}`;
}

export function normalizeRecoveryCode(raw) {
  return String(raw ?? '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
}

async function importHmacKey(secret) {
  return globalThis.crypto.subtle.importKey(
    'raw',
    textEncoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
}

export async function signJwt(
  payload,
  secret,
  ttlSec = JWT_DEFAULT_TTL_SECONDS,
  nowSec = Math.floor(Date.now() / 1000)
) {
  if (!secret || typeof secret !== 'string') {
    throw new Error('JWT secret is required');
  }
  const header = { alg: 'HS256', typ: 'JWT' };
  const body = {
    ...payload,
    iat: nowSec,
    exp: nowSec + ttlSec,
  };
  const encodedHeader = toBase64Url(JSON.stringify(header));
  const encodedPayload = toBase64Url(JSON.stringify(body));
  const signingInput = `${encodedHeader}.${encodedPayload}`;

  const key = await importHmacKey(secret);
  const signature = new Uint8Array(
    await globalThis.crypto.subtle.sign('HMAC', key, textEncoder.encode(signingInput))
  );
  return `${signingInput}.${toBase64Url(signature)}`;
}

export async function verifyJwt(token, secret, nowSec = Math.floor(Date.now() / 1000)) {
  if (!secret || typeof secret !== 'string') {
    return { valid: false, reason: 'MISSING_SECRET' };
  }
  if (!token || typeof token !== 'string') {
    return { valid: false, reason: 'INVALID_FORMAT' };
  }
  const parts = token.split('.');
  if (parts.length !== 3) {
    return { valid: false, reason: 'INVALID_FORMAT' };
  }

  let header;
  let payload;
  let providedSig;
  try {
    header = JSON.parse(textDecoder.decode(fromBase64Url(parts[0])));
    payload = JSON.parse(textDecoder.decode(fromBase64Url(parts[1])));
    providedSig = fromBase64Url(parts[2]);
  } catch {
    return { valid: false, reason: 'INVALID_FORMAT' };
  }

  if (!header || header.alg !== 'HS256' || !payload || typeof payload !== 'object') {
    return { valid: false, reason: 'INVALID_FORMAT' };
  }

  const key = await importHmacKey(secret);
  const signingInput = `${parts[0]}.${parts[1]}`;
  const expectedSig = new Uint8Array(
    await globalThis.crypto.subtle.sign('HMAC', key, textEncoder.encode(signingInput))
  );

  if (!constantTimeEqual(providedSig, expectedSig)) {
    return { valid: false, reason: 'INVALID_SIGNATURE' };
  }

  if (typeof payload.exp !== 'number' || !Number.isFinite(payload.exp) || payload.exp <= nowSec) {
    return { valid: false, reason: 'TOKEN_EXPIRED' };
  }
  if (typeof payload.nbf === 'number' && Number.isFinite(payload.nbf) && payload.nbf > nowSec) {
    return { valid: false, reason: 'TOKEN_NOT_ACTIVE' };
  }

  return { valid: true, payload };
}

export async function verifyRequestAuth(context, nowSec = Math.floor(Date.now() / 1000)) {
  const { request, env } = context;
  if (!env?.JWT_SECRET || !env?.DB) {
    return {
      ok: false,
      status: 500,
      error: 'SERVER_MISCONFIGURED',
      code: 'SERVER_MISCONFIGURED',
      message: !env?.JWT_SECRET
        ? 'JWT_SECRET is not configured'
        : 'DB binding is not configured',
    };
  }

  const authHeader = request.headers.get('Authorization') || '';
  const match = /^Bearer\s+(.+)$/i.exec(authHeader.trim());
  if (!match) {
    return {
      ok: false,
      status: 401,
      error: 'UNAUTHORIZED',
      code: 'UNAUTHORIZED',
      message: 'Missing Bearer authorization token',
    };
  }

  const verified = await verifyJwt(match[1].trim(), env.JWT_SECRET, nowSec);
  if (!verified.valid) {
    return {
      ok: false,
      status: 401,
      error: verified.reason === 'TOKEN_EXPIRED' ? 'TOKEN_EXPIRED' : 'INVALID_TOKEN',
      message:
        verified.reason === 'TOKEN_EXPIRED' ? 'Session token has expired' : 'Invalid session token',
    };
  }

  const { payload } = verified;
  if (typeof payload.sub !== 'string' || !payload.sub || typeof payload.tv !== 'number') {
    return {
      ok: false,
      status: 401,
      error: 'INVALID_TOKEN',
      message: 'Malformed JWT claims',
    };
  }

  const user = await env.DB.prepare(
    'SELECT user_id, account, display_name, token_version, sync_seq, audio_bytes_used, created_at FROM users WHERE user_id = ?'
  )
    .bind(payload.sub)
    .first();

  if (!user || Number(user.token_version) !== Number(payload.tv)) {
    return {
      ok: false,
      status: 401,
      error: 'TOKEN_REVOKED',
      message: 'Session token has been revoked',
    };
  }

  let refreshedToken = null;
  if (payload.exp - nowSec < JWT_REFRESH_THRESHOLD_SECONDS) {
    refreshedToken = await signJwt(
      {
        sub: user.user_id,
        acc: user.account,
        tv: Number(user.token_version),
      },
      env.JWT_SECRET,
      JWT_DEFAULT_TTL_SECONDS,
      nowSec
    );
  }

  return {
    ok: true,
    user,
    payload,
    refreshedToken,
  };
}

export async function sha256Hex(bufferOrString) {
  const bytes = toUint8Array(bufferOrString);
  const digest = new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256', bytes));
  let hex = '';
  for (let i = 0; i < digest.length; i++) {
    hex += digest[i].toString(16).padStart(2, '0');
  }
  return hex;
}

export function formatPublicUser(row) {
  return {
    userId: row.user_id,
    account: row.account,
    displayName: row.display_name,
    tokenVersion: Number(row.token_version ?? 1),
    syncSeq: Number(row.sync_seq || 0),
    audioBytesUsed: Number(row.audio_bytes_used || 0),
    createdAt: Number(row.created_at || 0),
  };
}
