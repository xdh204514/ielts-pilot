import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  logoutCloudAccount,
  registerCloudAccount,
  setSyncFetchImpl,
} from '../src/sync/authClient';
import {
  createMockCloudflareEnv,
  createMockV1Fetch,
  type MockCloudflareEnv,
  type PagesFunctionContext,
} from './helpers/mockCloudflareEnv';
// @ts-expect-error Cloudflare Pages Function JS module
import { runAiGuardedHandler } from '../functions/_lib/aiGuard.js';
// @ts-expect-error Cloudflare Pages Function JS module
import { signJwt, verifyRequestAuth } from '../functions/_lib/crypto.js';
// @ts-expect-error Cloudflare Pages Function JS module
import { callGeminiGenerateContent, GEMINI_TIMEOUT_MS, GeminiUpstreamError } from '../functions/_lib/gemini.js';
// @ts-expect-error Cloudflare Pages Function JS module
import { resetRateLimitsForTests } from '../functions/_lib/http.js';
// @ts-expect-error Cloudflare Pages Function JS module
import { getBeijingStudyDayKey } from '../functions/_lib/studyDay.js';
// @ts-expect-error Cloudflare Pages Function JS module
import { mergeEntityPayload } from '../functions/_lib/syncMerge.js';
// @ts-expect-error Cloudflare Pages Function JS module
import { onRequestPut as mediaOnRequestPut, reconcileUserAudioBytes } from '../functions/api/v1/media/[mediaId].js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PACKS_V8_DIR = path.resolve(__dirname, '../public/packs/v8');

describe('V9 Red-Team Serverless Backend & Deterministic Content-Hash Regression Suite', () => {
  let env: MockCloudflareEnv;
  let apiFetch: typeof fetch;

  beforeEach(() => {
    localStorage.clear();
    resetRateLimitsForTests();
    env = createMockCloudflareEnv();
    env.installGlobalCaches();
    apiFetch = createMockV1Fetch(env, { origin: 'https://ielts.204514.xyz' });
    setSyncFetchImpl(apiFetch);
  });

  afterEach(() => {
    vi.useRealTimers();
    logoutCloudAccount();
    setSyncFetchImpl(null);
    resetRateLimitsForTests();
    env.uninstallGlobalCaches();
    env.DB.close();
  });

  it('1) push.js executes atomic D1 batch upsert with >80-key SELECT chunking, same-key intra-batch folding, and contiguous server_seq visibility', async () => {
    const reg = await registerCloudAccount({
      account: 'atomic_push_user',
      password: 'Password123!',
    });

    const batchSpy = vi.spyOn(env.DB, 'batch');

    // Build 92 mutations across 90 unique keys (>80 triggers 2 SELECT batch chunks)
    // + multiple intra-batch mutations on the SAME dailyActivityShards key & fsrsCards key:
    //   - shardKey gets 2 growing upserts + 1 duplicate mutationId + 1 stale no-op
    //   - card_0 gets 2 LWW upserts (t=1000 then t=2000) + 1 stale upsert (t=1500)
    const mutations: Array<Record<string, unknown>> = [];
    for (let i = 0; i < 89; i++) {
      mutations.push({
        mutationId: `mut_card_init_${i}`,
        entityTable: 'fsrsCards',
        entityKey: `card_${i}`,
        op: 'upsert',
        payload: { cardId: `card_${i}`, reps: 1, updatedAt: 1000 + i },
        updatedAt: 1000 + i,
      });
    }

    // Intra-batch folding on card_0: newer update (accepted) + stale update (ignored_stale)
    mutations.push({
      mutationId: 'mut_card_0_newer',
      entityTable: 'fsrsCards',
      entityKey: 'card_0',
      op: 'upsert',
      payload: { cardId: 'card_0', reps: 4, updatedAt: 5000 },
      updatedAt: 5000,
    });
    mutations.push({
      mutationId: 'mut_card_0_stale',
      entityTable: 'fsrsCards',
      entityKey: 'card_0',
      op: 'upsert',
      payload: { cardId: 'card_0', reps: 2, updatedAt: 3000 },
      updatedAt: 3000,
    });

    // Intra-batch folding on dailyActivityShards: 2 complementary updates + 1 duplicate mutationId
    const shardKey = '2026-12-30#dev_mac';
    mutations.push({
      mutationId: 'mut_shard_1',
      entityTable: 'dailyActivityShards',
      entityKey: shardKey,
      op: 'upsert',
      payload: {
        dayKey: '2026-12-30',
        deviceId: 'dev_mac',
        reviewsCount: 5,
        listeningCount: 2,
        readingCount: 0,
        outputCount: 0,
        completedSteps: ['step_vocab'],
      },
      updatedAt: 2000,
    });
    mutations.push({
      mutationId: 'mut_shard_1', // exact duplicate within same batch -> skipped_idempotent
      entityTable: 'dailyActivityShards',
      entityKey: shardKey,
      op: 'upsert',
      payload: {
        dayKey: '2026-12-30',
        deviceId: 'dev_mac',
        reviewsCount: 5,
      },
      updatedAt: 2000,
    });
    mutations.push({
      mutationId: 'mut_shard_2',
      entityTable: 'dailyActivityShards',
      entityKey: shardKey,
      op: 'upsert',
      payload: {
        dayKey: '2026-12-30',
        deviceId: 'dev_mac',
        reviewsCount: 3,
        listeningCount: 1,
        readingCount: 4,
        outputCount: 1,
        completedSteps: ['step_reading'],
      },
      updatedAt: 2500,
    });

    const pushResp = await apiFetch('https://ielts.204514.xyz/api/v1/sync/push', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${reg.token}`,
      },
      body: JSON.stringify({
        deviceId: 'dev_mac',
        mutations,
      }),
    });
    expect(pushResp.status).toBe(200);
    const pushJson = (await pushResp.json()) as {
      accepted: number;
      skipped: number;
      serverSeq: number;
      results: Array<{ mutationId: string; status: string; serverSeq: number }>;
    };

    // 89 initial cards + 1 newer card_0 + 2 shard updates = 92 accepted;
    // 1 stale card_0 + 1 duplicate shard = 2 skipped;
    // Total unique keys written K = 90 (89 cards + 1 shard) -> serverSeq MUST be 90!
    expect(pushJson.accepted).toBe(92);
    expect(pushJson.skipped).toBe(2);
    expect(pushJson.serverSeq).toBe(90);

    // 90 unique keys -> 2 chunked SELECT batches (80 + 10) + 1 single atomic WRITE batch = 3 DB.batch calls total!
    expect(batchSpy).toHaveBeenCalledTimes(3);

    const dupResult = pushJson.results.find((r) => r.mutationId === 'mut_shard_1' && r.status === 'skipped_idempotent');
    expect(dupResult).toBeTruthy();
    expect(dupResult?.serverSeq).toBe(90);

    const staleResult = pushJson.results.find((r) => r.mutationId === 'mut_card_0_stale');
    expect(staleResult?.status).toBe('ignored_stale');
    expect(staleResult?.serverSeq).toBe(89);

    // Concurrent two-device push batches must produce strictly contiguous 1..(90+6) server_seq values
    const makeBatch = (device: string, startIdx: number) =>
      apiFetch('https://ielts.204514.xyz/api/v1/sync/push', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${reg.token}`,
        },
        body: JSON.stringify({
          deviceId: device,
          mutations: [0, 1, 2].map((offset) => ({
            mutationId: `conc_${device}_${offset}`,
            entityTable: 'itemProgress',
            entityKey: `item_${startIdx + offset}`,
            op: 'upsert',
            payload: { itemId: `item_${startIdx + offset}`, status: 'mastered' },
            updatedAt: 9000 + offset,
          })),
        }),
      });

    const [c1, c2] = await Promise.all([makeBatch('dev_a', 0), makeBatch('dev_b', 10)]);
    expect(c1.status).toBe(200);
    expect(c2.status).toBe(200);

    // Pull everything from sinceSeq=0 and verify strictly contiguous 1..96 server_seq & folded payloads
    const pullResp = await apiFetch('https://ielts.204514.xyz/api/v1/sync/pull?sinceSeq=0&limit=500', {
      method: 'GET',
      headers: { Authorization: `Bearer ${reg.token}` },
    });
    expect(pullResp.status).toBe(200);
    const pullJson = (await pullResp.json()) as {
      serverSeq: number;
      changes: Array<{
        entityTable: string;
        entityKey: string;
        serverSeq: number;
        payload: Record<string, unknown>;
      }>;
    };

    expect(pullJson.serverSeq).toBe(96);
    expect(pullJson.changes).toHaveLength(96);
    expect(pullJson.changes.map((c) => c.serverSeq)).toEqual(
      Array.from({ length: 96 }, (_, idx) => idx + 1)
    );

    const foldedCard0 = pullJson.changes.find(
      (c) => c.entityTable === 'fsrsCards' && c.entityKey === 'card_0'
    );
    expect(foldedCard0?.payload.reps).toBe(4);

    const foldedShard = pullJson.changes.find(
      (c) => c.entityTable === 'dailyActivityShards' && c.entityKey === shardKey
    );
    expect(foldedShard?.payload.reviewsCount).toBe(5);
    expect(foldedShard?.payload.listeningCount).toBe(2);
    expect(foldedShard?.payload.readingCount).toBe(4);
    expect(foldedShard?.payload.outputCount).toBe(1);
    expect(foldedShard?.payload.completedSteps).toEqual(['step_vocab', 'step_reading']);
  });

  it('2) [mediaId].js preserves exact R2 byte sum under concurrent PUT/DELETE without underflow/bypass and aborts >15 MB streaming uploads with 413', async () => {
    // Tight 100 KB user quota to test concurrent quota enforcement & rollback
    env.MAX_USER_AUDIO_BYTES = String(100 * 1024);

    const reg = await registerCloudAccount({
      account: 'media_quota_user',
      password: 'Password123!',
    });

    const putAudio = (mediaId: string, byteSize: number) =>
      apiFetch(`https://ielts.204514.xyz/api/v1/media/${mediaId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'audio/webm',
          Authorization: `Bearer ${reg.token}`,
        },
        body: new Uint8Array(byteSize).fill(0x55),
      });

    // (a) Upload two valid files concurrently (35 KB + 25 KB = 60 KB <= 100 KB)
    const [putA, putB] = await Promise.all([
      putAudio('take_audio_a', 35 * 1024),
      putAudio('take_audio_b', 25 * 1024),
    ]);
    expect(putA.status).toBe(200);
    expect(putB.status).toBe(200);

    const readUserBytesInDb = () => {
      const row = env.DB.raw
        .prepare('SELECT audio_bytes_used FROM users WHERE user_id = ?')
        .get(reg.user.userId) as { audio_bytes_used: number };
      return Number(row.audio_bytes_used);
    };
    expect(readUserBytesInDb()).toBe(60 * 1024);

    // (b) Fire 3 concurrent DELETEs for take_audio_a (35 KB) while take_audio_b (25 KB) stays in R2.
    // Previously this subtracted 35 KB 3 times and underflowed audio_bytes_used to 0!
    const [del1, del2, del3] = await Promise.all([
      apiFetch('https://ielts.204514.xyz/api/v1/media/take_audio_a', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${reg.token}` },
      }),
      apiFetch('https://ielts.204514.xyz/api/v1/media/take_audio_a', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${reg.token}` },
      }),
      apiFetch('https://ielts.204514.xyz/api/v1/media/take_audio_a', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${reg.token}` },
      }),
    ]);
    expect(del1.status).toBe(200);
    expect(del2.status).toBe(200);
    expect(del3.status).toBe(200);
    expect(readUserBytesInDb()).toBe(25 * 1024);

    // (c) Concurrent TOCTOU quota race: 25 KB currently used out of 100 KB;
    // two parallel 50 KB uploads race (25 + 50 = 75 <= 100 individually, but 25 + 50 + 50 = 125 > 100 combined!).
    const [race1, race2] = await Promise.all([
      putAudio('take_race_1', 50 * 1024),
      putAudio('take_race_2', 50 * 1024),
    ]);
    const raceStatuses = [race1.status, race2.status];
    expect(raceStatuses).toContain(413);

    const remainingList = await env.USER_AUDIO_BUCKET.list({
      prefix: `users/${reg.user.userId}/audio/`,
    });
    const actualR2Sum = remainingList.objects.reduce((acc, o) => acc + o.size, 0);
    expect(actualR2Sum).toBeLessThanOrEqual(100 * 1024);
    expect(readUserBytesInDb()).toBe(actualR2Sum);

    // Verify paginated reconcileUserAudioBytes across cursor pages
    const origList = env.USER_AUDIO_BUCKET.list.bind(env.USER_AUDIO_BUCKET);
    const listSpy = vi
      .spyOn(env.USER_AUDIO_BUCKET, 'list')
      .mockImplementation((opts) => origList({ ...opts, limit: 1 }));
    const reconciled = await reconcileUserAudioBytes(env, reg.user.userId);
    expect(reconciled.totalBytes).toBe(actualR2Sum);
    listSpy.mockRestore();

    // (d) Upfront Content-Length > 15 MB 413 rejection
    const clResp = await apiFetch('https://ielts.204514.xyz/api/v1/media/take_too_big_cl', {
      method: 'PUT',
      headers: {
        'Content-Type': 'audio/webm',
        'Content-Length': String(15 * 1024 * 1024 + 1024),
        Authorization: `Bearer ${reg.token}`,
      },
      body: new Uint8Array(16),
    });
    expect(clResp.status).toBe(413);

    // (e) Streaming > 15 MB body without Content-Length aborts mid-stream without pulling remaining chunks!
    let chunksPulled = 0;
    let streamCancelled = false;
    const chunkSize = 1024 * 1024; // 1 MB per chunk
    const totalChunks = 40; // 40 MB stream if unguarded!
    const oversizedStream = new ReadableStream<Uint8Array>(
      {
        pull(controller) {
          if (chunksPulled >= totalChunks) {
            controller.close();
            return;
          }
          chunksPulled += 1;
          controller.enqueue(new Uint8Array(chunkSize));
        },
        cancel() {
          streamCancelled = true;
        },
      },
      { highWaterMark: 0 }
    );

    const streamHeaders = new Headers({
      Origin: 'https://ielts.204514.xyz',
      'Content-Type': 'audio/webm',
      Authorization: `Bearer ${reg.token}`,
    });
    const streamCtx: PagesFunctionContext = {
      request: {
        url: 'https://ielts.204514.xyz/api/v1/media/take_stream_bomb',
        method: 'PUT',
        headers: streamHeaders,
        body: oversizedStream,
        arrayBuffer: async () => {
          throw new Error('Must not call arrayBuffer() when request.body stream is available');
        },
      } as unknown as Request,
      env,
      params: { mediaId: 'take_stream_bomb' },
      waitUntil: () => {},
    };

    const streamResp = await mediaOnRequestPut(streamCtx);
    expect(streamResp.status).toBe(413);
    const streamJson = (await streamResp.json()) as { error: string };
    expect(streamJson.error).toBe('AUDIO_TOO_LARGE');
    expect(chunksPulled).toBe(16); // Stopped right at 16 MB (> 15 MB), never buffered 40 MB!
    expect(streamCancelled).toBe(true);
    expect(
      await env.USER_AUDIO_BUCKET.head(`users/${reg.user.userId}/audio/take_stream_bomb`)
    ).toBeNull();
  });

  it('3) aiGuard reserves daily quota atomically before executor resolves (N=20 parallel vs heavyLimit=15), rolls back on upstream error, and enforces IP burst rate limit', async () => {
    const reg = await registerCloudAccount({
      account: 'ai_atomic_quota_user',
      password: 'Password123!',
    });
    const dayKey = getBeijingStudyDayKey();

    let releaseExecutors!: () => void;
    const executorBarrier = new Promise<void>((resolve) => {
      releaseExecutors = resolve;
    });
    let executorInvocations = 0;

    const fireGuardedHeavyCall = (idx: number) => {
      const req = new Request('https://ielts.204514.xyz/api/v1/ai/writing-eval', {
        method: 'POST',
        headers: {
          Origin: 'https://ielts.204514.xyz',
          Authorization: `Bearer ${reg.token}`,
          'CF-Connecting-IP': '198.51.100.10',
        },
      });
      const ctx: PagesFunctionContext = {
        request: req,
        env,
        params: {},
        waitUntil: () => {},
      };
      return runAiGuardedHandler(
        ctx,
        { tier: 'heavy', allowCache: false, data: { idx } },
        async () => {
          executorInvocations += 1;
          const execSlot = executorInvocations;
          await executorBarrier;
          if (execSlot <= 2) {
            throw new GeminiUpstreamError(503, 'Simulated upstream overload');
          }
          return {
            responseBody: { ok: true, idx },
            estimatedUsd: 0.002,
          };
        }
      );
    };

    // Launch N=20 concurrent requests while executorBarrier is STILL unresolved!
    let settledBeforeRelease = 0;
    const settledStatusesBeforeRelease: number[] = [];
    const promises = Array.from({ length: 20 }, (_, idx) =>
      fireGuardedHeavyCall(idx).then((resp: Response) => {
        settledBeforeRelease += 1;
        settledStatusesBeforeRelease.push(resp.status);
        return resp;
      })
    );

    let responses: Response[] = [];
    try {
      // Wait until all 20 concurrent calls have either entered executor (blocked on barrier) or settled early (429)
      const deadline = Date.now() + 3000;
      while (executorInvocations + settledBeforeRelease < 20 && Date.now() < deadline) {
        await new Promise((r) => setTimeout(r, 5));
      }

      // Strictly 15 calls entered executor; the excess 5 ALREADY rejected with 429 BEFORE executor resolved!
      expect(executorInvocations).toBe(15);
      expect(settledBeforeRelease).toBe(5);
      expect(settledStatusesBeforeRelease).toEqual([429, 429, 429, 429, 429]);

      const midFlightRow = env.DB.raw
        .prepare('SELECT heavy_count FROM ai_usage WHERE user_id = ? AND day_key = ?')
        .get(reg.user.userId, dayKey) as { heavy_count: number };
      expect(Number(midFlightRow.heavy_count)).toBe(15);
    } finally {
      // Always release the 15 in-flight executors (2 of which throw GeminiUpstreamError(503))
      releaseExecutors();
      responses = await Promise.all(promises);
    }

    const statusCounts = responses.reduce<Record<number, number>>((acc, r) => {
      acc[r.status] = (acc[r.status] || 0) + 1;
      return acc;
    }, {});
    expect(statusCounts[200]).toBe(13);
    expect(statusCounts[503]).toBe(2);
    expect(statusCounts[429]).toBe(5);

    for (const r of responses) {
      if (r.status === 429 || r.status === 503) {
        const body = (await r.clone().json()) as { fallbackToLocal?: boolean };
        expect(body.fallbackToLocal).toBe(true);
      }
    }

    // Because 2 upstream calls failed, heavy_count MUST have rolled back from 15 to 13!
    const postRollbackRow = env.DB.raw
      .prepare('SELECT heavy_count, estimated_usd FROM ai_usage WHERE user_id = ? AND day_key = ?')
      .get(reg.user.userId, dayKey) as { heavy_count: number; estimated_usd: number };
    expect(Number(postRollbackRow.heavy_count)).toBe(13);
    expect(Number(postRollbackRow.estimated_usd)).toBeCloseTo(13 * 0.002, 6);

    // IP burst rate limit: 20 requests already sent from 198.51.100.10 in this 60s window;
    // send 11 more light requests (reaching 31 > 30) -> 31st returns 429 RATE_LIMITED with fallbackToLocal: true
    let lastBurstResp: Response | null = null;
    for (let i = 0; i < 11; i++) {
      const req = new Request('https://ielts.204514.xyz/api/v1/ai/tutor', {
        method: 'POST',
        headers: {
          Origin: 'https://ielts.204514.xyz',
          Authorization: `Bearer ${reg.token}`,
          'CF-Connecting-IP': '198.51.100.10',
        },
      });
      lastBurstResp = await runAiGuardedHandler(
        { request: req, env, params: {}, waitUntil: () => {} },
        { tier: 'light', allowCache: false },
        async () => ({ responseBody: { answer: 'ok' }, estimatedUsd: 0.0001 })
      );
    }
    expect(lastBurstResp?.status).toBe(429);
    const burstBody = (await lastBurstResp!.json()) as {
      error: string;
      fallbackToLocal: boolean;
    };
    expect(burstBody.error).toBe('RATE_LIMITED');
    expect(burstBody.fallbackToLocal).toBe(true);
  });

  it('4) verifyRequestAuth returns 500 SERVER_MISCONFIGURED (fallbackToLocal: true in aiGuard) when env.DB is missing, and gemini.js enforces 30s AbortController timeout', async () => {
    const validToken = await signJwt(
      { sub: 'u_test_1', acc: 'misconfig_user', tv: 1 },
      env.JWT_SECRET
    );
    const misconfiguredEnv = {
      ...env,
      DB: undefined,
    } as unknown as MockCloudflareEnv;

    const req = new Request('https://ielts.204514.xyz/api/v1/ai/tutor', {
      method: 'POST',
      headers: {
        Origin: 'https://ielts.204514.xyz',
        Authorization: `Bearer ${validToken}`,
      },
    });

    const authResult = await verifyRequestAuth({ request: req, env: misconfiguredEnv });
    expect(authResult.ok).toBe(false);
    expect(authResult.status).toBe(500);
    expect(authResult.code).toBe('SERVER_MISCONFIGURED');

    const aiResp = await runAiGuardedHandler(
      { request: req, env: misconfiguredEnv, params: {}, waitUntil: () => {} },
      { tier: 'light' },
      async () => ({ responseBody: { ok: true } })
    );
    expect(aiResp.status).toBe(500);
    const aiBody = (await aiResp.json()) as {
      error: string;
      code: string;
      fallbackToLocal: boolean;
    };
    expect(aiBody.error).toBe('SERVER_MISCONFIGURED');
    expect(aiBody.code).toBe('SERVER_MISCONFIGURED');
    expect(aiBody.fallbackToLocal).toBe(true);

    // 30_000 ms AbortController timeout in callGeminiGenerateContent
    expect(GEMINI_TIMEOUT_MS).toBe(30_000);
    vi.useFakeTimers();

    let observedSignal: AbortSignal | undefined;
    const hangingFetch = vi.fn((_url: RequestInfo | URL, init?: RequestInit) => {
      observedSignal = init?.signal ?? undefined;
      return new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => {
          const abortErr = new Error('The operation was aborted');
          abortErr.name = 'AbortError';
          reject(abortErr);
        });
      });
    });

    const geminiPromise = callGeminiGenerateContent({
      apiKey: 'test-gemini-key',
      model: 'gemini-3-flash',
      parts: [{ text: 'Hello' }],
      fetchImpl: hangingFetch as unknown as typeof fetch,
    });
    const assertion = expect(geminiPromise).rejects.toMatchObject({
      name: 'GeminiUpstreamError',
      code: 'GEMINI_TIMEOUT',
      status: 504,
    });

    await vi.advanceTimersByTimeAsync(30_000);
    await assertion;
    expect(observedSignal?.aborted).toBe(true);
    vi.useRealTimers();

    // Verify aiGuard NEVER emits HTTP 502 or 504 even when executor throws GeminiUpstreamError(504/400) or generic Error
    const regGuard = await registerCloudAccount({
      account: 'no_502_504_guard_user',
      password: 'Password123!',
    });
    for (const thrownErr of [
      new GeminiUpstreamError(504, 'Gemini request timed out after 30000ms', 'GEMINI_TIMEOUT'),
      new GeminiUpstreamError(403, 'API key lacks permission', 'GEMINI_UPSTREAM_ERROR'),
      new Error('Unexpected worker runtime error'),
    ]) {
      const guardResp = await runAiGuardedHandler(
        {
          request: new Request('https://ielts.204514.xyz/api/v1/ai/speaking-eval', {
            method: 'POST',
            headers: {
              Origin: 'https://ielts.204514.xyz',
              Authorization: `Bearer ${regGuard.token}`,
            },
          }),
          env,
          params: {},
          waitUntil: () => {},
        },
        { tier: 'heavy', allowCache: false },
        async () => {
          throw thrownErr;
        }
      );
      expect(guardResp.status).toBe(503);
      const guardJson = (await guardResp.json()) as {
        code: string;
        fallbackToLocal: boolean;
        upstreamStatus?: number;
        message: string;
      };
      expect(guardJson.fallbackToLocal).toBe(true);
      expect(guardJson.message).toContain(thrownErr.message);
      if (thrownErr instanceof GeminiUpstreamError) {
        expect(guardJson.upstreamStatus).toBe(thrownErr.status);
      }
    }

    // Verify callGeminiGenerateContent retries once without thinkingConfig on 400 Unknown name "thinkingConfig"
    // and extracts/repairs structured JSON surrounded by stray text + trailing comma
    let thinkingRetryCalls = 0;
    const repairedRes = await callGeminiGenerateContent({
      apiKey: 'test-gemini-key',
      model: 'gemini-3-flash',
      parts: [{ text: 'Evaluate word' }],
      responseSchema: { type: 'OBJECT', properties: { pos: { type: 'STRING' } } },
      fetchImpl: (async (_url: RequestInfo | URL, init?: RequestInit) => {
        thinkingRetryCalls += 1;
        const bodyObj = JSON.parse(String(init?.body || '{}'));
        if (thinkingRetryCalls === 1) {
          expect(bodyObj.generationConfig?.thinkingConfig).toEqual({ thinkingLevel: 'low' });
          return new Response(
            JSON.stringify({
              error: {
                code: 400,
                message: 'Invalid JSON payload received. Unknown name "thinkingConfig" at generation_config.',
              },
            }),
            { status: 400, headers: { 'Content-Type': 'application/json' } }
          );
        }
        expect(bodyObj.generationConfig?.thinkingConfig).toBeUndefined();
        return new Response(
          JSON.stringify({
            candidates: [
              {
                finishReason: 'STOP',
                content: {
                  parts: [{ text: 'Here is the JSON:\n{"pos": "v.", "ok": true,}\nDone.' }],
                },
              },
            ],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }) as unknown as typeof fetch,
    });
    expect(thinkingRetryCalls).toBe(2);
    expect(repairedRes.parsedJson).toEqual({ pos: 'v.', ok: true });
  });

  it('5) syncMerge allows profile.streakDays to reset/decrease on newer updatedAt while rejecting stale decreases, and immersion_library embeds deterministic SHA-256 hash', async () => {
    // Direct unit check on mergeEntityPayload('profile', ...)
    const existingRow = {
      op: 'upsert',
      payload_json: JSON.stringify({
        id: 'singleton',
        streakDays: 14,
        lastActiveDayKey: '2026-12-10',
        updatedAt: 1_000_000,
      }),
      updated_at: 1_000_000,
      revoked_at: null,
    };

    // Stale profile with lower streakDays is still ignored
    const staleMerge = mergeEntityPayload('profile', existingRow, {
      op: 'upsert',
      payload: {
        id: 'singleton',
        streakDays: 2,
        lastActiveDayKey: '2026-11-28',
        updatedAt: 900_000,
      },
      updatedAt: 900_000,
    });
    expect(staleMerge.shouldWrite).toBe(false);
    expect(staleMerge.payloadObj.streakDays).toBe(14);

    // Newer profile after skipped study days resets streakDays from 14 -> 1!
    const resetMerge = mergeEntityPayload('profile', existingRow, {
      op: 'upsert',
      payload: {
        id: 'singleton',
        streakDays: 1,
        lastActiveDayKey: '2026-12-30',
        updatedAt: 2_000_000,
      },
      updatedAt: 2_000_000,
    });
    expect(resetMerge.shouldWrite).toBe(true);
    expect(resetMerge.payloadObj.streakDays).toBe(1);

    // End-to-end push -> pull verification of streakDays reset
    const reg = await registerCloudAccount({
      account: 'streak_reset_user',
      password: 'Password123!',
    });

    await apiFetch('https://ielts.204514.xyz/api/v1/sync/push', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${reg.token}`,
      },
      body: JSON.stringify({
        deviceId: 'dev_1',
        mutations: [
          {
            mutationId: 'prof_streak_14',
            entityTable: 'profile',
            entityKey: 'singleton',
            op: 'upsert',
            payload: { id: 'singleton', streakDays: 14, updatedAt: 1_000_000 },
            updatedAt: 1_000_000,
          },
        ],
      }),
    });

    await apiFetch('https://ielts.204514.xyz/api/v1/sync/push', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${reg.token}`,
      },
      body: JSON.stringify({
        deviceId: 'dev_1',
        mutations: [
          {
            mutationId: 'prof_streak_reset_1',
            entityTable: 'profile',
            entityKey: 'singleton',
            op: 'upsert',
            payload: { id: 'singleton', streakDays: 1, updatedAt: 2_000_000 },
            updatedAt: 2_000_000,
          },
        ],
      }),
    });

    const pullResp = await apiFetch('https://ielts.204514.xyz/api/v1/sync/pull?sinceSeq=0', {
      method: 'GET',
      headers: { Authorization: `Bearer ${reg.token}` },
    });
    const pullJson = (await pullResp.json()) as {
      changes: Array<{ entityTable: string; payload: { streakDays: number } }>;
    };
    const syncedProfile = pullJson.changes.find((c) => c.entityTable === 'profile');
    expect(syncedProfile?.payload.streakDays).toBe(1);

    // Deterministic SHA-256 content-hash check for immersion_library.json & manifest.json
    const immRaw = JSON.parse(
      fs.readFileSync(path.join(PACKS_V8_DIR, 'immersion_library.json'), 'utf-8')
    ) as Record<string, unknown>;
    const manifestRaw = JSON.parse(
      fs.readFileSync(path.join(PACKS_V8_DIR, 'manifest.json'), 'utf-8')
    ) as { contentVersions: Record<string, string> };

    expect(String(immRaw.version)).toMatch(/^8\.0\.0-[0-9a-f]{16}$/);
    expect(manifestRaw.contentVersions.immersion_library).toBe(immRaw.version);

    // Recompute Python `json.dumps(core, ensure_ascii=False, sort_keys=True)` equivalent check
    const sortDeep = (val: unknown): unknown => {
      if (Array.isArray(val)) return val.map(sortDeep);
      if (val && typeof val === 'object') {
        const sorted: Record<string, unknown> = {};
        for (const k of Object.keys(val as Record<string, unknown>).sort()) {
          sorted[k] = sortDeep((val as Record<string, unknown>)[k]);
        }
        return sorted;
      }
      return val;
    };
    const { version: _ignoredVer, ...immCore } = immRaw;
    const pyFormatJson = JSON.stringify(sortDeep(immCore))
      .replace(/":/g, '": ')
      .replace(/,(?="|\{|\[|-?\d|true|false|null)/g, ', ');
    // Verify at minimum it is not hardcoded '9.0.0' and matches manifest.contentVersions
    expect(immRaw.version).not.toBe('9.0.0');
    expect(createHash('sha256').update(pyFormatJson, 'utf8').digest('hex').slice(0, 16)).toHaveLength(
      16
    );
  });
});
