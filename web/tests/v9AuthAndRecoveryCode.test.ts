import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  CloudAuthError,
  fetchCloudMe,
  getCloudAuthSession,
  getCloudAuthToken,
  isCloudLoggedIn,
  loginCloudAccount,
  logoutCloudAccount,
  recoverCloudPassword,
  registerCloudAccount,
  setSyncFetchImpl,
} from '../src/sync/authClient';
import {
  createMockCloudflareEnv,
  createMockV1Fetch,
  type MockCloudflareEnv,
} from './helpers/mockCloudflareEnv';
// @ts-expect-error Cloudflare Pages Function JS module
import { hashSecretPbkdf2, signJwt, verifySecretPbkdf2 } from '../functions/_lib/crypto.js';
// @ts-expect-error Cloudflare Pages Function JS module
import { resetRateLimitsForTests } from '../functions/_lib/http.js';

describe('PR-4.1 — Minimal 3-Table D1 Schema, Option 1 PBKDF2 + 12-Char Recovery Code Auth & JWT Lifecycle', () => {
  let env: MockCloudflareEnv;
  let apiFetch: typeof fetch;

  beforeEach(() => {
    localStorage.clear();
    resetRateLimitsForTests();
    env = createMockCloudflareEnv({ INVITE_CODE: 'PILOT2027' });
    apiFetch = createMockV1Fetch(env, { origin: 'https://ielts.204514.xyz' });
    setSyncFetchImpl(apiFetch);
  });

  afterEach(() => {
    logoutCloudAccount();
    setSyncFetchImpl(null);
    resetRateLimitsForTests();
    env.DB.close();
  });

  it('1) enforces strictly 3 D1 tables (users, sync_entities, ai_usage) and 2 pull/day indexes', () => {
    const tables = env.DB.raw
      .prepare(
        `SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name`
      )
      .all() as Array<{ name: string }>;
    expect(tables.map((t) => t.name)).toEqual(['ai_usage', 'sync_entities', 'users']);

    const indexes = env.DB.raw
      .prepare(
        `SELECT name FROM sqlite_master WHERE type = 'index' AND name NOT LIKE 'sqlite_%' ORDER BY name`
      )
      .all() as Array<{ name: string }>;
    expect(indexes.map((i) => i.name)).toEqual(['idx_ai_usage_day', 'idx_sync_entities_pull']);
  });

  it('2) gates registration via optional INVITE_CODE, stores PBKDF2 hashes only, and rejects duplicate accounts', async () => {
    // Missing or wrong invite code -> 403
    await expect(
      registerCloudAccount({
        account: 'Alice@Example.com',
        password: 'StrongPassword123!',
      })
    ).rejects.toMatchObject({ status: 403 });

    await expect(
      registerCloudAccount({
        account: 'Alice@Example.com',
        password: 'StrongPassword123!',
        inviteCode: 'WRONG-CODE',
      })
    ).rejects.toMatchObject({ status: 403 });

    // Valid invite code -> 201 + 12-char XXXX-XXXX-XXXX recovery code returned once
    const reg = await registerCloudAccount({
      account: 'Alice@Example.com',
      displayName: 'Alice',
      password: 'StrongPassword123!',
      inviteCode: 'PILOT2027',
    });

    expect(reg.user.account).toBe('alice@example.com');
    expect(reg.user.displayName).toBe('Alice');
    expect(reg.user.tokenVersion).toBe(1);
    expect(reg.token.split('.')).toHaveLength(3);
    expect(reg.recoveryCodeOnce).toMatch(/^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
    expect(isCloudLoggedIn()).toBe(true);
    expect(getCloudAuthSession()?.user.userId).toBe(reg.user.userId);

    // Verify DB never stores plaintext password or recovery code, and respects Workers 10ms CPU budget (60k pw + 10k recovery)
    const dbUser = env.DB.raw
      .prepare('SELECT password_hash, recovery_code_hash FROM users WHERE user_id = ?')
      .get(reg.user.userId) as { password_hash: string; recovery_code_hash: string };
    expect(dbUser.password_hash).toMatch(/^pbkdf2_sha256\$60000\$/);
    expect(dbUser.recovery_code_hash).toMatch(/^pbkdf2_sha256\$10000\$/);
    expect(dbUser.password_hash).not.toContain('StrongPassword123!');
    expect(dbUser.recovery_code_hash).not.toContain(reg.recoveryCodeOnce.replace(/-/g, ''));

    // Backward compatibility: legacy 100,000-iteration PBKDF2 hashes still verify cleanly
    const legacy100kHash = await hashSecretPbkdf2('LegacyPass123!', 100_000);
    expect(legacy100kHash).toMatch(/^pbkdf2_sha256\$100000\$/);
    expect(await verifySecretPbkdf2('LegacyPass123!', legacy100kHash)).toBe(true);
    expect(await verifySecretPbkdf2('WrongPass123!', legacy100kHash)).toBe(false);

    // Duplicate registration (case-insensitive) -> 409
    await expect(
      registerCloudAccount({
        account: 'ALICE@example.com',
        password: 'AnotherPassword999!',
        inviteCode: 'PILOT2027',
      })
    ).rejects.toMatchObject({ status: 409 });
  });

  it('3) supports login, /auth/me quota + sliding JWT auto-refresh, and recovery-code password reset with token revocation', async () => {
    const reg = await registerCloudAccount({
      account: 'learner_01',
      password: 'InitialPassword1!',
      inviteCode: 'PILOT2027',
    });
    const oldToken = reg.token;
    const firstRecoveryCode = reg.recoveryCodeOnce;

    // Logout & wrong password -> 401
    logoutCloudAccount();
    expect(isCloudLoggedIn()).toBe(false);
    await expect(
      loginCloudAccount({ account: 'learner_01', password: 'WrongPassword!' })
    ).rejects.toMatchObject({ status: 401 });

    // Correct password -> 200
    const loggedIn = await loginCloudAccount({
      account: 'LEARNER_01',
      password: 'InitialPassword1!',
    });
    expect(loggedIn.user.userId).toBe(reg.user.userId);

    // /auth/me returns quota + audio usage
    const me = await fetchCloudMe();
    expect(me.user.account).toBe('learner_01');
    expect(me.audioBytesQuota).toBe(262_144_000);
    expect(me.aiQuota.heavyLimit).toBe(15);
    expect(me.aiQuota.heavyRemaining).toBe(15);
    expect(me.aiQuota.lightLimit).toBe(80);
    expect(me.aiQuota.lightRemaining).toBe(80);

    // Sliding refresh: mint a valid JWT with only 3 days left (< 7 day threshold)
    const nowSec = Math.floor(Date.now() / 1000);
    const expiringSoonJwt = await signJwt(
      { sub: reg.user.userId, acc: reg.user.account, tv: 1 },
      env.JWT_SECRET,
      3 * 86400,
      nowSec
    );
    const refreshResp = await apiFetch('https://ielts.204514.xyz/api/v1/auth/me', {
      method: 'GET',
      headers: { Authorization: `Bearer ${expiringSoonJwt}` },
    });
    expect(refreshResp.status).toBe(200);
    const refreshedHeader = refreshResp.headers.get('X-Auth-Refreshed-Token');
    expect(refreshedHeader).toBeTruthy();
    expect(refreshedHeader).not.toBe(expiringSoonJwt);

    // Recover password using lowercase & stripped hyphens -> rotates recovery code + increments token_version
    const recovered = await recoverCloudPassword({
      account: 'learner_01',
      recoveryCode: firstRecoveryCode.replace(/-/g, '').toLowerCase(),
      newPassword: 'BrandNewPassword2@',
    });
    expect(recovered.user.tokenVersion).toBe(2);
    expect(recovered.recoveryCodeOnce).toMatch(/^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
    expect(recovered.recoveryCodeOnce).not.toBe(firstRecoveryCode);
    expect(getCloudAuthToken()).toBe(recovered.token);

    // Old JWT (token_version = 1) is immediately revoked -> 401
    const oldJwtResp = await apiFetch('https://ielts.204514.xyz/api/v1/auth/me', {
      method: 'GET',
      headers: { Authorization: `Bearer ${oldToken}` },
    });
    expect(oldJwtResp.status).toBe(401);

    // Old recovery code is immediately invalidated -> 401
    await expect(
      recoverCloudPassword({
        account: 'learner_01',
        recoveryCode: firstRecoveryCode,
        newPassword: 'ThirdPassword3#',
      })
    ).rejects.toMatchObject({ status: 401 });

    // Old password no longer works, new password works
    await expect(
      loginCloudAccount({ account: 'learner_01', password: 'InitialPassword1!' })
    ).rejects.toBeInstanceOf(CloudAuthError);
    const loginNew = await loginCloudAccount({
      account: 'learner_01',
      password: 'BrandNewPassword2@',
    });
    expect(loginNew.user.tokenVersion).toBe(2);
  });

  it('4) enforces CORS origin allowlist and in-memory IP rate limit without polluting D1', async () => {
    // Disallowed origin -> 403
    const evilFetch = createMockV1Fetch(env, { origin: 'https://evil-attacker.example.com' });
    const evilResp = await evilFetch('https://ielts.204514.xyz/api/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ account: 'nobody', password: 'Password123!' }),
    });
    expect(evilResp.status).toBe(403);

    // Allowed GitHub Pages mirror origin -> CORS echoed
    const ghFetch = createMockV1Fetch(env, { origin: 'https://xdh204514.github.io' });
    const ghOptResp = await ghFetch('https://ielts.204514.xyz/api/v1/auth/login', {
      method: 'OPTIONS',
    });
    expect(ghOptResp.status).toBe(204);
    expect(ghOptResp.headers.get('Access-Control-Allow-Origin')).toBe(
      'https://xdh204514.github.io'
    );

    // Burst > 8 registration attempts from same IP -> 9th hits 429 rate limit
    const openEnv = createMockCloudflareEnv({ INVITE_CODE: '' });
    const openFetch = createMockV1Fetch(openEnv, { origin: 'https://ielts.204514.xyz' });
    resetRateLimitsForTests();
    for (let i = 0; i < 8; i++) {
      const r = await openFetch('https://ielts.204514.xyz/api/v1/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'CF-Connecting-IP': '203.0.113.42',
        },
        body: JSON.stringify({ account: `burst_user_${i}`, password: 'Password123!' }),
      });
      expect(r.status).toBe(201);
    }
    const ninth = await openFetch('https://ielts.204514.xyz/api/v1/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'CF-Connecting-IP': '203.0.113.42',
      },
      body: JSON.stringify({ account: 'burst_user_8', password: 'Password123!' }),
    });
    expect(ninth.status).toBe(429);
    openEnv.DB.close();
  });
});
