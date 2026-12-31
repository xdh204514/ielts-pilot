import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  aggregateDailyActivityForDay,
  db,
  ensureDefaultProfileV8,
  getStudyDayKey,
  hydrateProfileV9Defaults,
} from '../src/db/db';
import { replayCardFromLogs } from '../src/engine/fsrsScheduler';
import { saveSpeakingTakeWithRetention } from '../src/features/speaking/speakingTimer';
import {
  CLOUD_AUTH_STORAGE_KEY,
  getCloudAuthToken,
  loginCloudAccount,
  logoutCloudAccount,
  registerCloudAccount,
  setSyncFetchImpl,
} from '../src/sync/authClient';
import { fetchRemoteAudioBlob, uploadPendingAudioBlobs } from '../src/sync/mediaSync';
import {
  claimAndInitialSync,
  flushPendingOutboxWrites,
  installSyncOutboxHooks,
  resetSyncEngineForTests,
  SYNC_CORE_TABLES,
  syncNow,
} from '../src/sync/syncEngine';
import type { FsrsCardRecord, ReviewLogRecord, SpeakingTakeRecord } from '../src/types/pack';
import {
  createMockCloudflareEnv,
  createMockV1Fetch,
  type MockCloudflareEnv,
} from './helpers/mockCloudflareEnv';
// @ts-expect-error Cloudflare Pages Function JS module
import { resetRateLimitsForTests } from '../functions/_lib/http.js';
// @ts-expect-error Cloudflare Pages Function JS module
import { normalizeR2Range, onRequestGet as mediaOnRequestGet } from '../functions/api/v1/media/[mediaId].js';

interface DeviceSnapshot {
  localStorageRaw: string | null;
  tables: Record<string, unknown[]>;
}

const SNAPSHOT_TABLES = [
  'profile',
  'fsrsCards',
  'reviewLogs',
  'vocabScreening',
  'dailyActivityShards',
  'dailyActivity',
  'itemProgress',
  'atomProgress',
  'mistakeLedger',
  'writingDrafts',
  'speakingTakes',
  'audioBlobs',
  'examAttempts',
  'timeMachineSnapshots',
  'byocDocuments',
  'syncOutbox',
  'studyPlans',
] as const;

async function captureDeviceState(): Promise<DeviceSnapshot> {
  await flushPendingOutboxWrites();
  const tables: Record<string, unknown[]> = {};
  for (const name of SNAPSHOT_TABLES) {
    tables[name] = await (db[name] as { toArray: () => Promise<unknown[]> }).toArray();
  }
  return {
    localStorageRaw: localStorage.getItem(CLOUD_AUTH_STORAGE_KEY),
    tables,
  };
}

async function restoreDeviceState(snap: DeviceSnapshot): Promise<void> {
  resetSyncEngineForTests();
  localStorage.clear();
  if (snap.localStorageRaw) {
    localStorage.setItem(CLOUD_AUTH_STORAGE_KEY, snap.localStorageRaw);
  }
  await db.delete();
  await db.open();
  for (const name of SNAPSHOT_TABLES) {
    const rows = snap.tables[name] || [];
    if (rows.length > 0) {
      await (db[name] as { bulkPut: (r: unknown[]) => Promise<unknown> }).bulkPut(rows);
    }
  }
  installSyncOutboxHooks();
}

function makeSampleCard(cardId: string, updatedAt: number): FsrsCardRecord {
  return {
    cardId,
    itemId: 'item_mitigate',
    headword: 'mitigate',
    source: 'core_vocab',
    cardType: 'vocab',
    snapshot: {
      word: 'mitigate',
      cardKind: 'reading_synonym',
      prompt: 'mitigate',
      answers: ['缓解，减轻'],
      zhHint: '缓解，减轻',
      pos: 'v.',
    },
    due: updatedAt,
    stability: 0,
    difficulty: 0,
    elapsed_days: 0,
    scheduled_days: 0,
    learning_steps: 0,
    reps: 0,
    lapses: 0,
    state: 0,
    updatedAt,
  };
}

describe('PR-4.1 — Cloud Sync Convergence (Mac ⇄ iPad Offline Edits, Cmd+Z Revoke, Shards, Idempotency & R2 Audio Roaming)', () => {
  let env: MockCloudflareEnv;
  let apiFetch: typeof fetch;

  beforeEach(async () => {
    resetSyncEngineForTests();
    resetRateLimitsForTests();
    localStorage.clear();
    await db.delete();
    await db.open();

    env = createMockCloudflareEnv({ INVITE_CODE: '' });
    apiFetch = createMockV1Fetch(env, { origin: 'https://ielts.204514.xyz' });
    setSyncFetchImpl(apiFetch);
  });

  afterEach(() => {
    resetSyncEngineForTests();
    logoutCloudAccount();
    setSyncFetchImpl(null);
    resetRateLimitsForTests();
    env.DB.close();
  });

  it('1) keeps syncOutbox strictly dormant when logged out and blocks excluded local/static tables', async () => {
    installSyncOutboxHooks();
    const prof = await ensureDefaultProfileV8();
    await db.fsrsCards.put(makeSampleCard('vocab:item_offline', 1_700_000_000_000));
    await db.studyPlans.put({
      dayKey: getStudyDayKey(),
      source: 'L0_LOCAL',
      version: 1,
      headline: 'Local Plan',
      summary: 'Excluded from cloud sync',
      dueLockedCount: 0,
      newCardsQuota: 5,
      playlist: [],
      updatedAt: Date.now(),
    });
    await flushPendingOutboxWrites();

    // Logged out -> 0 rows ever written to syncOutbox
    expect(await db.syncOutbox.count()).toBe(0);
    expect(SYNC_CORE_TABLES).toHaveLength(12);

    // Server explicitly rejects disallowed tables (studyPlans, resourceBookmarks, speakingSessions, listeningItems)
    const reg = await registerCloudAccount({
      account: 'whitelist_check',
      password: 'Password123!',
    });
    for (const badTable of ['studyPlans', 'resourceBookmarks', 'speakingSessions', 'listeningItems']) {
      const resp = await apiFetch('https://ielts.204514.xyz/api/v1/sync/push', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${reg.token}`,
        },
        body: JSON.stringify({
          deviceId: prof.deviceId,
          mutations: [
            {
              mutationId: `bad-${badTable}`,
              entityTable: badTable,
              entityKey: 'k1',
              op: 'upsert',
              payload: { id: 'k1' },
              updatedAt: Date.now(),
            },
          ],
        }),
      });
      expect(resp.status).toBe(400);
    }
  });

  it('2) enforces idempotent push (last_mutation_id) and in-place overwrite (10 essay edits = 1 D1 row)', async () => {
    const reg = await registerCloudAccount({
      account: 'essay_editor',
      password: 'Password123!',
    });

    const basePayload = {
      draftId: 'draft_t2_01',
      taskType: 'task2',
      promptTitle: 'Urban Transport',
      content: 'First version',
      wordCount: 2,
      updatedAt: 1_700_000_010_000,
    };

    // Edit same essay 10 times -> always 1 row in sync_entities!
    for (let i = 1; i <= 10; i++) {
      const resp = await apiFetch('https://ielts.204514.xyz/api/v1/sync/push', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${reg.token}`,
        },
        body: JSON.stringify({
          deviceId: 'mac-dev',
          mutations: [
            {
              mutationId: `edit-seq-${i}`,
              entityTable: 'writingDrafts',
              entityKey: 'draft_t2_01',
              op: 'upsert',
              payload: {
                ...basePayload,
                content: `Revision #${i}`,
                updatedAt: 1_700_000_010_000 + i * 1000,
              },
              updatedAt: 1_700_000_010_000 + i * 1000,
            },
          ],
        }),
      });
      expect(resp.status).toBe(200);
    }

    const rowCount = env.DB.raw
      .prepare(
        `SELECT COUNT(*) AS cnt, server_seq FROM sync_entities WHERE user_id = ? AND entity_table = 'writingDrafts'`
      )
      .get(reg.user.userId) as { cnt: number; server_seq: number };
    expect(rowCount.cnt).toBe(1);
    expect(rowCount.server_seq).toBe(10);

    // Retry identical mutationId (`edit-seq-10`) -> skipped_idempotent, serverSeq unchanged!
    const retryResp = await apiFetch('https://ielts.204514.xyz/api/v1/sync/push', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${reg.token}`,
      },
      body: JSON.stringify({
        deviceId: 'mac-dev',
        mutations: [
          {
            mutationId: 'edit-seq-10',
            entityTable: 'writingDrafts',
            entityKey: 'draft_t2_01',
            op: 'upsert',
            payload: { ...basePayload, content: 'Revision #10', updatedAt: 1_700_000_020_000 },
            updatedAt: 1_700_000_020_000,
          },
        ],
      }),
    });
    const retryJson = (await retryResp.json()) as {
      accepted: number;
      skipped: number;
      serverSeq: number;
      results: Array<{ status: string }>;
    };
    expect(retryJson.accepted).toBe(0);
    expect(retryJson.skipped).toBe(1);
    expect(retryJson.serverSeq).toBe(10);
    expect(retryJson.results[0].status).toBe('skipped_idempotent');
  });

  it('3) converges Mac ⇄ iPad lossless claim, offline out-of-order FSRS reviews, Cmd+Z soft-revoke & daily activity shards', async () => {
    const dayKey = '2026-12-30';
    const cardId = 'vocab:mitigate_v9';
    const t0 = 1_798_500_000_000;

    // --- Device A (Mac): starts offline with pre-existing local history ---
    const macProfile = hydrateProfileV9Defaults({
      deviceId: 'device-mac-01',
      streakDays: 5,
      importedPacks: [
        { packId: 'starter_public', packName: 'Starter', version: '9.0.0', importedAt: t0 },
      ],
      updatedAt: t0,
    });
    await db.profile.put(macProfile);
    await db.fsrsCards.put(makeSampleCard(cardId, t0));
    await db.dailyActivityShards.put({
      dayKey,
      deviceId: 'device-mac-01',
      reviewsCount: 4,
      listeningCount: 2,
      readingCount: 0,
      outputCount: 0,
      completedSteps: ['step_mac_vocab'],
      updatedAt: t0 + 1000,
    });
    await db.dailyActivity.put(
      aggregateDailyActivityForDay(dayKey, await db.dailyActivityShards.toArray())
    );
    // Also add excluded studyPlans row to verify it never gets pushed
    await db.studyPlans.put({
      dayKey,
      source: 'L0_LOCAL',
      version: 1,
      headline: 'Local Plan',
      summary: 'Excluded from cloud sync',
      dueLockedCount: 0,
      newCardsQuota: 5,
      playlist: [],
      updatedAt: t0,
    });

    // Mac registers and claims local history losslessly
    await registerCloudAccount({
      account: 'dual_device_user',
      displayName: 'Dual Learner',
      password: 'Password123!',
    });
    const macClaim = await claimAndInitialSync({ skipMediaSync: true });
    expect(macClaim.accepted).toBeGreaterThanOrEqual(3);

    // Confirm studyPlans was NOT pushed to D1
    const pushedStudyPlans = env.DB.raw
      .prepare(`SELECT COUNT(*) AS cnt FROM sync_entities WHERE entity_table = 'studyPlans'`)
      .get() as { cnt: number };
    expect(pushedStudyPlans.cnt).toBe(0);

    let macSnap = await captureDeviceState();

    // --- Device B (iPad): starts with its own pre-existing local writingDraft & shard before login ---
    resetSyncEngineForTests();
    localStorage.clear();
    await db.delete();
    await db.open();
    const ipadProfile = hydrateProfileV9Defaults({
      deviceId: 'device-ipad-02',
      streakDays: 3,
      importedPacks: [
        { packId: 'starter_public', packName: 'Starter', version: '9.0.0', importedAt: t0 + 500 },
      ],
      updatedAt: t0 - 1000, // older profile than Mac
    });
    await db.profile.put(ipadProfile);
    await db.writingDrafts.put({
      draftId: 'ipad_draft_1',
      taskType: 'task2',
      promptTitle: 'Remote Work',
      content: 'Remote work improves flexibility.',
      wordCount: 4,
      updatedAt: t0 + 2000,
    });
    await db.dailyActivityShards.put({
      dayKey,
      deviceId: 'device-ipad-02',
      reviewsCount: 3,
      listeningCount: 0,
      readingCount: 5,
      outputCount: 1,
      completedSteps: ['step_ipad_reading'],
      updatedAt: t0 + 2000,
    });

    // iPad logs in & claims -> lossless 2-way merge!
    await loginCloudAccount({ account: 'dual_device_user', password: 'Password123!' });
    await claimAndInitialSync({ skipMediaSync: true });

    // iPad keeps its own deviceId & has Mac's card + both shards summed in dailyActivity!
    const ipadProfAfterClaim = await db.profile.get('singleton');
    expect(ipadProfAfterClaim?.deviceId).toBe('device-ipad-02');
    expect(ipadProfAfterClaim?.streakDays).toBe(5);
    expect(await db.fsrsCards.get(cardId)).toBeTruthy();
    const ipadDailyAfterClaim = await db.dailyActivity.get(dayKey);
    expect(ipadDailyAfterClaim?.reviewsCount).toBe(7); // 4 (Mac) + 3 (iPad)
    expect(ipadDailyAfterClaim?.listeningCount).toBe(2);
    expect(ipadDailyAfterClaim?.readingCount).toBe(5);
    expect(new Set(ipadDailyAfterClaim?.completedSteps)).toEqual(
      new Set(['step_mac_vocab', 'step_ipad_reading'])
    );

    // --- OFFLINE OUT-OF-ORDER REVIEWS + CMD+Z SOFT-REVOKE ---
    // While offline, iPad reviews `cardId` at t0 + 10_000 (Good=3)
    const logIpad1: ReviewLogRecord = {
      eventId: 'evt_ipad_review_1',
      cardId,
      rating: 3,
      clientTs: t0 + 10_000,
      synced: 0,
    };
    await db.reviewLogs.put(logIpad1);
    const ipadCardNow = (await db.fsrsCards.get(cardId))!;
    await db.fsrsCards.put({
      ...replayCardFromLogs(ipadCardNow, [logIpad1]),
      updatedAt: t0 + 10_000,
    });
    let ipadSnap = await captureDeviceState();

    // Switch to Mac (still offline!): Mac reviews SAME card at EARLIER ts t0 + 5_000 (Good=3),
    // PLUS a second mistake review at t0 + 15_000 (Again=1) that Mac then Cmd+Z soft-revokes!
    await restoreDeviceState(macSnap);
    const logMac1: ReviewLogRecord = {
      eventId: 'evt_mac_review_1',
      cardId,
      rating: 3,
      clientTs: t0 + 5_000,
      synced: 0,
    };
    const logMac2: ReviewLogRecord = {
      eventId: 'evt_mac_review_2_revoked',
      cardId,
      rating: 1,
      clientTs: t0 + 15_000,
      synced: 0,
    };
    await db.reviewLogs.put(logMac1);
    await db.reviewLogs.put(logMac2);
    await db.mistakeLedger.put({
      eventId: 'mistake_mac_revoked',
      dayKey,
      ts: t0 + 15_000,
      module: 'fsrs',
      itemId: 'item_mitigate',
      target: 'mitigate',
      userInput: 'mitgate',
      errorTags: ['vowel_order'],
      atomIds: [],
      deviceType: 'desktop-kb',
      synced: 0,
    });
    // Cmd+Z soft-revoke on Mac
    const revokeTs = t0 + 16_000;
    await db.reviewLogs.update('evt_mac_review_2_revoked', { revokedAt: revokeTs });
    await db.mistakeLedger.update('mistake_mac_revoked', { revokedAt: revokeTs });
    const macCardNow = (await db.fsrsCards.get(cardId))!;
    await db.fsrsCards.put({
      ...replayCardFromLogs(macCardNow, [logMac1, { ...logMac2, revokedAt: revokeTs }]),
      updatedAt: revokeTs,
    });

    // Mac comes online and syncs first
    await syncNow({ skipMediaSync: true });
    macSnap = await captureDeviceState();

    // iPad comes online and syncs -> pulls Mac's earlier review + revoked review & mistake + pushes iPad's review
    await restoreDeviceState(ipadSnap);
    await syncNow({ skipMediaSync: true });
    ipadSnap = await captureDeviceState();

    // Mac syncs again to pull iPad's review
    await restoreDeviceState(macSnap);
    await syncNow({ skipMediaSync: true });
    macSnap = await captureDeviceState();

    // Compare Mac vs iPad final converged state!
    const macFinalCard = (macSnap.tables.fsrsCards as FsrsCardRecord[]).find(
      (c) => c.cardId === cardId
    )!;
    const ipadFinalCard = (ipadSnap.tables.fsrsCards as FsrsCardRecord[]).find(
      (c) => c.cardId === cardId
    )!;

    expect(macFinalCard.reps).toBe(2); // logMac1 (t0+5000) + logIpad1 (t0+10000); logMac2 revoked!
    expect(macFinalCard.lapses).toBe(0);
    expect(ipadFinalCard.reps).toBe(macFinalCard.reps);
    expect(ipadFinalCard.lapses).toBe(macFinalCard.lapses);
    expect(ipadFinalCard.due).toBe(macFinalCard.due);
    expect(ipadFinalCard.stability).toBeCloseTo(macFinalCard.stability, 6);
    expect(ipadFinalCard.difficulty).toBeCloseTo(macFinalCard.difficulty, 6);

    // Tombstone preserved on both devices
    const ipadRevokedLog = (ipadSnap.tables.reviewLogs as ReviewLogRecord[]).find(
      (l) => l.eventId === 'evt_mac_review_2_revoked'
    );
    expect(ipadRevokedLog?.revokedAt).toBe(revokeTs);
    const ipadRevokedMistake = (
      ipadSnap.tables.mistakeLedger as Array<{ eventId: string; revokedAt?: number }>
    ).find((m) => m.eventId === 'mistake_mac_revoked');
    expect(ipadRevokedMistake?.revokedAt).toBe(revokeTs);

    // iPad's draft also landed on Mac
    expect(
      (macSnap.tables.writingDrafts as Array<{ draftId: string }>).some(
        (d) => d.draftId === 'ipad_draft_1'
      )
    ).toBe(true);
  });

  it('4) roams speaking recordings via R2 with Range 206 streaming and strict cross-user path isolation', async () => {
    const regA = await registerCloudAccount({
      account: 'speaker_a',
      password: 'Password123!',
    });
    installSyncOutboxHooks();

    const mediaId = 'take_r2_roam_001';
    const rawAudioBytes = new Uint8Array(64);
    for (let i = 0; i < rawAudioBytes.length; i++) rawAudioBytes[i] = (i * 7) % 256;
    const blob = new Blob([rawAudioBytes], { type: 'audio/webm' });

    const take: SpeakingTakeRecord = {
      takeId: mediaId,
      trackId: 'ielts',
      topicId: 'topic_hometown',
      slotKey: 'p2_main',
      mediaId,
      hasLocalBlob: true,
      mimeType: 'audio/webm',
      durationSec: 42,
      recordedAt: 1_798_600_000_000,
      updatedAt: 1_798_600_000_000,
      pinned: true,
    };
    await db.audioBlobs.put({
      mediaId,
      blob,
      mimeType: 'audio/webm',
      byteSize: blob.size,
      uploadStatus: 'local_only',
      createdAt: take.recordedAt,
    });
    await db.speakingTakes.put(take);

    // Upload pending audio from Mac -> R2 key users/{userId}/audio/{mediaId}
    const uploadRes = await uploadPendingAudioBlobs();
    expect(uploadRes.uploaded).toBe(1);
    expect(uploadRes.failed).toBe(0);

    const expectedR2Key = `users/${regA.user.userId}/audio/${mediaId}`;
    expect(env.USER_AUDIO_BUCKET.store.has(expectedR2Key)).toBe(true);
    const updatedTake = await db.speakingTakes.get(mediaId);
    expect(updatedTake?.remoteAudioKey).toBe(expectedR2Key);

    // Verify HTTP 206 Partial Content Range streaming (iPad Safari compatible)
    const tokenA = getCloudAuthToken()!;
    const rangeResp = await apiFetch(`https://ielts.204514.xyz/api/v1/media/${mediaId}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${tokenA}`,
        Range: 'bytes=0-15',
      },
    });
    expect(rangeResp.status).toBe(206);
    expect(rangeResp.headers.get('Content-Range')).toBe('bytes 0-15/64');
    expect(rangeResp.headers.get('Accept-Ranges')).toBe('bytes');
    const sliceBytes = new Uint8Array(await rangeResp.arrayBuffer());
    expect(sliceBytes).toEqual(rawAudioBytes.slice(0, 16));

    // Simulate iPad (same account, empty local audioBlobs) -> pulls metadata & downloads audio on demand
    await db.audioBlobs.clear();
    await db.speakingTakes.update(mediaId, { hasLocalBlob: false });
    const roamedBlob = await fetchRemoteAudioBlob(mediaId);
    expect(roamedBlob).not.toBeNull();
    expect(roamedBlob!.size).toBe(64);
    expect(new Uint8Array(await roamedBlob!.arrayBuffer())).toEqual(rawAudioBytes);
    expect((await db.speakingTakes.get(mediaId))?.hasLocalBlob).toBe(true);

    // Cross-user isolation: User B cannot read User A's mediaId (different R2 prefix -> 404)
    logoutCloudAccount();
    const regB = await registerCloudAccount({
      account: 'speaker_b',
      password: 'Password123!',
    });
    const hijackResp = await apiFetch(`https://ielts.204514.xyz/api/v1/media/${mediaId}`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${regB.token}` },
    });
    expect(hijackResp.status).toBe(404);
  });

  it('5) auto-uploads daily speaking takes to R2 via syncNow/saveSpeakingTakeWithRetention and deletes pruned R2 orphans', async () => {
    const reg = await registerCloudAccount({
      account: 'daily_speaker',
      password: 'Password123!',
    });
    installSyncOutboxHooks();

    // Save 3 takes with keepLatest=2: #1 gets auto-pinned, #2 is unpinned, #3 is unpinned.
    // Then saving #4 with keepLatest=2 prunes #2 (not #1 because pinned!) and MUST delete #2 from R2!
    const mkBlob = (fill: number) => new Blob([new Uint8Array(32).fill(fill)], { type: 'audio/webm' });

    const t1 = await saveSpeakingTakeWithRetention({
      topicId: 'topic_daily_r2',
      slotKey: 'p2',
      blob: mkBlob(1),
      mimeType: 'audio/webm',
      durationSec: 12,
      keepLatest: 2,
      recordedAt: 1_798_800_001_000,
    });
    const t2 = await saveSpeakingTakeWithRetention({
      topicId: 'topic_daily_r2',
      slotKey: 'p2',
      blob: mkBlob(2),
      mimeType: 'audio/webm',
      durationSec: 14,
      keepLatest: 2,
      recordedAt: 1_798_800_002_000,
    });
    const t3 = await saveSpeakingTakeWithRetention({
      topicId: 'topic_daily_r2',
      slotKey: 'p2',
      blob: mkBlob(3),
      mimeType: 'audio/webm',
      durationSec: 16,
      keepLatest: 2,
      recordedAt: 1_798_800_003_000,
    });

    // Wait for background uploads or invoke syncNow() (which now includes media upload by default!)
    const waitForCondition = async (
      predicate: () => boolean | Promise<boolean>,
      timeoutMs = 2500,
      intervalMs = 15
    ): Promise<void> => {
      const deadline = Date.now() + timeoutMs;
      while (Date.now() < deadline) {
        if (await predicate()) return;
        await new Promise((r) => setTimeout(r, intervalMs));
      }
    };

    const key1 = `users/${reg.user.userId}/audio/${t1.mediaId}`;
    const key2 = `users/${reg.user.userId}/audio/${t2.mediaId}`;
    const key3 = `users/${reg.user.userId}/audio/${t3.mediaId}`;
    await syncNow();
    await waitForCondition(
      async () =>
        env.USER_AUDIO_BUCKET.store.has(key1) &&
        env.USER_AUDIO_BUCKET.store.has(key2) &&
        env.USER_AUDIO_BUCKET.store.has(key3) &&
        (await db.speakingTakes.get(t2.takeId))?.remoteAudioKey === key2
    );

    expect(env.USER_AUDIO_BUCKET.store.has(key1)).toBe(true);
    expect(env.USER_AUDIO_BUCKET.store.has(key2)).toBe(true);
    expect(env.USER_AUDIO_BUCKET.store.has(key3)).toBe(true);
    expect((await db.speakingTakes.get(t2.takeId))?.remoteAudioKey).toBe(key2);

    // Save #4 -> prunes unpinned #2 locally AND fires DELETE /api/v1/media/:t2 to reclaim R2 orphan!
    const t4 = await saveSpeakingTakeWithRetention({
      topicId: 'topic_daily_r2',
      slotKey: 'p2',
      blob: mkBlob(4),
      mimeType: 'audio/webm',
      durationSec: 18,
      keepLatest: 2,
      recordedAt: 1_798_800_004_000,
    });
    const key4 = `users/${reg.user.userId}/audio/${t4.mediaId}`;
    await waitForCondition(
      () =>
        !env.USER_AUDIO_BUCKET.store.has(key2) &&
        env.USER_AUDIO_BUCKET.store.has(key1) &&
        env.USER_AUDIO_BUCKET.store.has(key3) &&
        env.USER_AUDIO_BUCKET.store.has(key4)
    );

    expect(env.USER_AUDIO_BUCKET.store.has(key2)).toBe(false); // R2 orphan reclaimed!
    expect(env.USER_AUDIO_BUCKET.store.has(key1)).toBe(true); // Pinned baseline preserved
    expect(env.USER_AUDIO_BUCKET.store.has(key3)).toBe(true);
    expect(env.USER_AUDIO_BUCKET.store.has(key4)).toBe(true); // Newly recorded take auto-uploaded!

    const userRow = env.DB.raw
      .prepare('SELECT audio_bytes_used FROM users WHERE user_id = ?')
      .get(reg.user.userId) as { audio_bytes_used: number };
    expect(userRow.audio_bytes_used).toBe(96); // 3 * 32 bytes, NOT 4 * 32!
  });

  it('6) normalizes all official Cloudflare R2 Range shapes and maps thrown R2 range errors to 416', async () => {
    // Official R2Range shapes: { offset, length }, { offset, end }, { offset }, { suffix }
    expect(normalizeR2Range({ offset: 0, length: 16 }, 64)).toEqual({
      unsatisfiable: false,
      offset: 0,
      length: 16,
      end: 15,
    });
    expect(normalizeR2Range({ offset: 10, end: 19 }, 64)).toEqual({
      unsatisfiable: false,
      offset: 10,
      length: 10,
      end: 19,
    });
    expect(normalizeR2Range({ offset: 50 }, 64)).toEqual({
      unsatisfiable: false,
      offset: 50,
      length: 14,
      end: 63,
    });
    expect(normalizeR2Range({ suffix: 10 }, 64)).toEqual({
      unsatisfiable: false,
      offset: 54,
      length: 10,
      end: 63,
    });
    expect(normalizeR2Range({ offset: 100 }, 64)).toEqual({ unsatisfiable: true });

    // Real Cloudflare R2 throws an error when Range is unsatisfiable -> handler must catch & return 416!
    const reg = await registerCloudAccount({
      account: 'r2_throw_tester',
      password: 'Password123!',
    });
    const throwingR2 = {
      async get() {
        throw new Error('The requested range is not satisfiable');
      },
      async head() {
        return { size: 64 };
      },
    };
    const fakeReq = new Request('https://ielts.204514.xyz/api/v1/media/take_range_err', {
      method: 'GET',
      headers: {
        Origin: 'https://ielts.204514.xyz',
        Authorization: `Bearer ${reg.token}`,
        Range: 'bytes=9999-10000',
      },
    });
    const resp = await mediaOnRequestGet({
      request: fakeReq,
      env: { ...env, USER_AUDIO_BUCKET: throwingR2 },
      params: { mediaId: 'take_range_err' },
    });
    expect(resp.status).toBe(416);
    expect(resp.headers.get('Content-Range')).toBe('bytes */64');
  });

  it('7) blocks cross-account local history contamination when switching cloud accounts in the same browser', async () => {
    const t0 = 1_798_900_000_000;
    await db.profile.put(
      hydrateProfileV9Defaults({
        deviceId: 'shared-mac-browser',
        importedPacks: [
          { packId: 'starter_public', packName: 'Starter', version: '9.1.1', importedAt: t0 },
        ],
        updatedAt: t0,
      })
    );
    await db.fsrsCards.put(makeSampleCard('vocab:user_a_secret_card', t0));
    await db.writingDrafts.put({
      draftId: 'user_a_private_essay',
      taskType: 'task2',
      promptTitle: 'User A Essay',
      content: 'This belongs strictly to User A.',
      wordCount: 6,
      updatedAt: t0,
    });

    // User A logs in & claims local history
    const regA = await registerCloudAccount({
      account: 'account_alpha',
      password: 'Password123!',
    });
    await claimAndInitialSync({ skipMediaSync: true });
    expect((await db.profile.get('singleton'))?.userId).toBe(regA.user.userId);

    // User A logs out -> offline-first keeps User A's local data on disk
    logoutCloudAccount();
    expect(await db.fsrsCards.get('vocab:user_a_secret_card')).toBeTruthy();

    // User B registers & logs in on the SAME browser -> MUST NOT push User A's records into User B!
    const regB = await registerCloudAccount({
      account: 'account_beta',
      password: 'Password123!',
    });
    const claimB = await claimAndInitialSync({ skipMediaSync: true });
    expect(claimB.switchedAccountCleared).toBe(true);
    expect(claimB.pushed).toBe(0);

    // D1 for User B MUST contain 0 records from User A!
    const userBRows = env.DB.raw
      .prepare('SELECT COUNT(*) AS cnt FROM sync_entities WHERE user_id = ?')
      .get(regB.user.userId) as { cnt: number };
    expect(userBRows.cnt).toBe(0);

    // Local Dexie now cleanly belongs to User B (User A's card/draft cleared; deviceId & importedPacks preserved!)
    expect(await db.fsrsCards.get('vocab:user_a_secret_card')).toBeUndefined();
    expect(await db.writingDrafts.get('user_a_private_essay')).toBeUndefined();
    const profB = await db.profile.get('singleton');
    expect(profB?.userId).toBe(regB.user.userId);
    expect(profB?.deviceId).toBe('shared-mac-browser');
    expect(profB?.importedPacks).toHaveLength(1);
  });
});
