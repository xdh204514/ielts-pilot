// @vitest-environment happy-dom
import { Blob as NativeNodeBlob } from 'node:buffer';
import Dexie from 'dexie';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  applyValidatedBackupV8,
  db,
  ensureDefaultProfileV8,
  exportFullBackupFileBlob,
  hydrateProfileV9Defaults,
  parseAndValidateBackupV8,
} from '../src/db/db';
import { resolveEffectiveOnboardingStage } from '../src/engine/firstDayFlow';
import {
  aiGateway,
  BACKEND_AI_HEAVY_TIMEOUT_MS,
  BACKEND_AI_LIGHT_TIMEOUT_MS,
  createBackendApiTransport,
  resetAiGatewayTransport,
  setAiGatewayTransport,
} from '../src/services/aiGateway';
import {
  getCloudAuthSession,
  isCloudLoggedIn,
  loginCloudAccount,
  logoutCloudAccount,
  registerCloudAccount,
  setSyncFetchImpl,
} from '../src/sync/authClient';
import { fetchRemoteAudioBlob, uploadPendingAudioBlobs } from '../src/sync/mediaSync';
import {
  applyRemoteChangesLocally,
  claimAndInitialSync,
  flushPendingOutboxWrites,
  installSyncOutboxHooks,
  resetSyncEngineForTests,
  syncNow,
  type PullChangeItem,
} from '../src/sync/syncEngine';
import type { FsrsCardRecord, SpeakingTakeRecord } from '../src/types/pack';
import {
  createMockCloudflareEnv,
  createMockV1Fetch,
  type MockCloudflareEnv,
} from './helpers/mockCloudflareEnv';
// @ts-expect-error Cloudflare Pages Function JS module
import { resetRateLimitsForTests } from '../functions/_lib/http.js';

function makeSampleCard(cardId: string, updatedAt: number): FsrsCardRecord {
  return {
    cardId,
    itemId: `item_${cardId}`,
    headword: 'resilient',
    source: 'core_vocab',
    cardType: 'vocab',
    snapshot: {
      word: 'resilient',
      cardKind: 'reading_synonym',
      prompt: 'resilient',
      answers: ['有韧性的'],
      zhHint: '有韧性的',
      pos: 'adj.',
    },
    due: updatedAt,
    stability: 2.5,
    difficulty: 5.0,
    elapsed_days: 1,
    scheduled_days: 3,
    learning_steps: 0,
    reps: 1,
    lapses: 0,
    state: 2,
    last_review: updatedAt,
    updatedAt,
  };
}

describe('V9 Red-Team Regression Suite — Client Cloud Sync, Dexie v3 Onboarding, Transaction Outbox & AiGateway', () => {
  let env: MockCloudflareEnv;
  let apiFetch: typeof fetch;

  beforeEach(async () => {
    globalThis.Blob = NativeNodeBlob as unknown as typeof Blob;
    resetSyncEngineForTests();
    resetAiGatewayTransport();
    resetRateLimitsForTests();
    localStorage.clear();
    sessionStorage.clear();
    await db.delete();
    await db.open();

    env = createMockCloudflareEnv({ INVITE_CODE: '' });
    apiFetch = createMockV1Fetch(env, { origin: 'https://ielts.204514.xyz' });
    setSyncFetchImpl(apiFetch);
  });

  afterEach(() => {
    resetSyncEngineForTests();
    resetAiGatewayTransport();
    logoutCloudAccount();
    setSyncFetchImpl(null);
    resetRateLimitsForTests();
    vi.restoreAllMocks();
    env.DB.close();
  });

  it('1a) prevents cross-account data & R2 voice leaks when syncNow() or uploadPendingAudioBlobs() fires before claimAndInitialSync(), and chains claimAndInitialSync after inflight syncNow', async () => {
    const t0 = 1_799_000_000_000;

    // User A registers, claims local profile, then writes unsynced outbox data + local_only voice blob
    const regA = await registerCloudAccount({
      account: 'user_alpha_leak_guard',
      password: 'Password123!',
    });
    await claimAndInitialSync({ skipMediaSync: true });
    expect((await db.profile.get('singleton'))?.userId).toBe(regA.user.userId);

    // User A creates an unsynced writing draft (lands in syncOutbox) + an unuploaded voice recording
    await db.writingDrafts.put({
      draftId: 'alpha_secret_outbox_draft',
      taskType: 'task2',
      promptTitle: 'Alpha Secret',
      content: 'Must never leak into Beta cloud account.',
      wordCount: 7,
      updatedAt: t0 + 1000,
    });
    const alphaMediaId = 'take_alpha_private_voice';
    const alphaBlob = new Blob([new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8])], { type: 'audio/webm' });
    await db.audioBlobs.put({
      mediaId: alphaMediaId,
      blob: alphaBlob,
      mimeType: 'audio/webm',
      byteSize: alphaBlob.size,
      uploadStatus: 'local_only',
      createdAt: t0 + 1000,
    });
    const alphaTake: SpeakingTakeRecord = {
      takeId: alphaMediaId,
      topicId: 'topic_private',
      slotKey: 'p2',
      mediaId: alphaMediaId,
      hasLocalBlob: true,
      mimeType: 'audio/webm',
      durationSec: 15,
      recordedAt: t0 + 1000,
      updatedAt: t0 + 1000,
    };
    await db.speakingTakes.put(alphaTake);
    await flushPendingOutboxWrites();
    expect(await db.syncOutbox.count()).toBeGreaterThan(0);

    // User A logs out; User B registers/logs in on the SAME browser
    logoutCloudAccount();
    const regB = await registerCloudAccount({
      account: 'user_beta_clean',
      password: 'Password123!',
    });

    // BEFORE claimAndInitialSync() runs:
    // (1) Background audio upload fires -> MUST abort with 0 uploads!
    const prematureUpload = await uploadPendingAudioBlobs({ skipPushAfterUpload: true });
    expect(prematureUpload.uploaded).toBe(0);
    expect(
      env.USER_AUDIO_BUCKET.store.has(`users/${regB.user.userId}/audio/${alphaMediaId}`)
    ).toBe(false);

    // (2) Background syncNow() fires AND claimAndInitialSync() is invoked concurrently while syncNow is inflight!
    const inflightPlainSync = syncNow({ skipMediaSync: true });
    const chainedClaim = claimAndInitialSync({ skipMediaSync: true });
    const [syncRes, claimRes] = await Promise.all([inflightPlainSync, chainedClaim]);

    expect(syncRes.switchedAccountCleared).toBe(true);
    expect(syncRes.pushed).toBe(0);
    // Chained claimAndInitialSync ran after syncNow wiped User A's data (only User B's fresh profile singleton exists)
    expect(claimRes.pushed).toBe(1);

    // Verify ZERO records from User A leaked into User B's D1 or R2!
    const userBLeakedDrafts = env.DB.raw
      .prepare(
        `SELECT COUNT(*) AS cnt FROM sync_entities WHERE user_id = ? AND entity_table != 'profile'`
      )
      .get(regB.user.userId) as { cnt: number };
    expect(userBLeakedDrafts.cnt).toBe(0);
    expect(await db.writingDrafts.get('alpha_secret_outbox_draft')).toBeUndefined();
    expect(await db.audioBlobs.get(alphaMediaId)).toBeUndefined();
    expect(await db.syncOutbox.count()).toBe(0);
    expect((await db.profile.get('singleton'))?.userId).toBe(regB.user.userId);
  });

  it('1b) preserves local userId binding across applyValidatedBackupV8 (replace & merge) and leaves zero stray delete rows in syncOutbox on replace', async () => {
    const t0 = 1_799_100_000_000;

    // Craft a backup JSON snapshot whose embedded profile has a foreign userId
    await db.profile.put(
      hydrateProfileV9Defaults({
        userId: 'usr_foreign_backup_owner',
        deviceId: 'dev_foreign',
        dailyMinutes: 60,
        updatedAt: t0 + 50_000,
      })
    );
    await db.fsrsCards.put(makeSampleCard('vocab:from_backup', t0 + 10_000));
    const { blob: foreignBackupBlob } = await exportFullBackupFileBlob();
    const foreignBackupJson = await foreignBackupBlob.text();
    const preview = parseAndValidateBackupV8(foreignBackupJson);

    // Case A: Unclaimed local device ('local_default') -> foreign userId MUST NOT poison profile.userId
    await db.delete();
    await db.open();
    await ensureDefaultProfileV8();
    await applyValidatedBackupV8(preview, { mode: 'merge' });
    expect((await db.profile.get('singleton'))?.userId).toBe('local_default');

    await applyValidatedBackupV8(preview, { mode: 'replace' });
    expect((await db.profile.get('singleton'))?.userId).toBe('local_default');

    // Case B: Logged out, but local DB is already bound to 'usr_local_owner' -> preserve 'usr_local_owner'
    const curProf = (await db.profile.get('singleton'))!;
    await db.profile.put({ ...curProf, userId: 'usr_local_owner', updatedAt: t0 });
    await applyValidatedBackupV8(preview, { mode: 'merge' });
    expect((await db.profile.get('singleton'))?.userId).toBe('usr_local_owner');

    // Case C: Logged in as cloud account -> preserve session.user.userId AND leave 0 delete tombstones on replace!
    const reg = await registerCloudAccount({
      account: 'backup_owner_active',
      password: 'Password123!',
    });
    await claimAndInitialSync({ skipMediaSync: true });
    installSyncOutboxHooks();
    await db.fsrsCards.put(makeSampleCard('vocab:pre_replace_card', t0 + 20_000));
    await flushPendingOutboxWrites();

    await applyValidatedBackupV8(preview, { mode: 'replace' });
    await flushPendingOutboxWrites();

    expect((await db.profile.get('singleton'))?.userId).toBe(reg.user.userId);
    const outboxAfterReplace = await db.syncOutbox.toArray();
    expect(outboxAfterReplace.filter((r) => r.op === 'delete')).toHaveLength(0);
    expect(outboxAfterReplace).toHaveLength(0);

    // Merge mode while logged in also preserves session.user.userId
    await db.profile.update('singleton', { updatedAt: t0 });
    await applyValidatedBackupV8(preview, { mode: 'merge' });
    expect((await db.profile.get('singleton'))?.userId).toBe(reg.user.userId);
  });

  it('2) upgrades legacy V8 Dexie v2 profile (onboardingStage: undefined + existing cards/progress) to v3 without resetting to welcome', async () => {
    // Direct hydrateProfileV9Defaults contract check
    const blankHydrated = hydrateProfileV9Defaults({});
    expect(blankHydrated.onboardingStage).toBeUndefined();
    expect(resolveEffectiveOnboardingStage(blankHydrated, true)).toBe('done');
    expect(resolveEffectiveOnboardingStage(blankHydrated, false)).toBe('welcome');
    expect(hydrateProfileV9Defaults({ onboardingDone: true }).onboardingStage).toBe('done');

    // Authentic Dexie version(2) -> version(3) migration with returning V8 learner data
    await db.close();
    await Dexie.delete('IeltsPilotDB_V8');

    const legacyV2 = new Dexie('IeltsPilotDB_V8');
    legacyV2.version(1).stores({
      profile: 'id',
      chapterMeta: 'chapterId, tier',
      listeningItems: 'itemId, chapterId, *tags',
      readingVocabItems: 'itemId, chapterId, word',
      collocationItems: 'itemId, chapterId',
      readingItems: 'itemId, answer, trapType, *tags',
      writingItems: 'itemId, taskType, topicTag, *tags',
      speakingItems: 'itemId, *tags',
      fsrsCards: 'cardId, [cardType+itemId], cardType, due, state, source',
      reviewLogs: 'eventId, cardId, clientTs, synced',
      itemProgress: 'itemId, module, chapterId, status, updatedAt',
      dailyActivity: 'dayKey',
      mistakeLedger: 'eventId, dayKey, ts, module, itemId, *errorTags, *atomIds, synced',
      atomProgress: 'atomId, domain, status, lastPracticedAt',
      vocabScreening: 'itemId, tier, decision, updatedAt',
      writingDrafts: 'draftId, taskType, updatedAt',
      speakingSessions: 'sessionId, updatedAt',
      speakingTakes: 'takeId, topicId, slotKey, recordedAt',
      studyPlans: 'dayKey, source',
      resourceBookmarks: 'bookmarkId, skillTag, consumed, cleanUrl',
    });
    legacyV2.version(2).stores({
      timeMachineSnapshots: 'snapshotId, mode, promptId, createdAt',
    });
    await legacyV2.open();

    // Legacy V8 profile had NO onboardingStage and NO onboardingDone, plus existing FSRS cards
    await legacyV2.table('profile').put({
      id: 'singleton',
      targetLevel: 'ielts_65_70',
      pureEnglishMode: false,
      dailyMinutes: 30,
      defaultSpeed: 1.2,
      accent: 'en-GB',
      importedPacks: [],
      streakDays: 6,
      lastActiveDayKey: '2026-12-20',
    });
    await legacyV2.table('fsrsCards').put(makeSampleCard('vocab:legacy_v8_card', 1_700_000_000_000));
    legacyV2.close();

    await db.open();
    expect(db.verno).toBe(3);

    const upgradedProf = await db.profile.get('singleton');
    expect(upgradedProf?.onboardingStage).toBe('done');
    expect(upgradedProf?.onboardingDone).toBe(true);
    expect(resolveEffectiveOnboardingStage(upgradedProf, false)).toBe('done');
  });

  it('3) uses transaction-scoped outbox suppression so concurrent user writes during applyRemoteChangesLocally still land in syncOutbox', async () => {
    await registerCloudAccount({
      account: 'concurrent_writer',
      password: 'Password123!',
    });
    await claimAndInitialSync({ skipMediaSync: true });
    await db.syncOutbox.clear();

    const t0 = 1_799_200_000_000;
    const remoteChanges: PullChangeItem[] = Array.from({ length: 15 }, (_, idx) => ({
      entityTable: 'fsrsCards',
      entityKey: `vocab:remote_pull_${idx}`,
      op: 'upsert',
      payload: makeSampleCard(`vocab:remote_pull_${idx}`, t0 + idx),
      updatedAt: t0 + idx,
      serverSeq: idx + 1,
      lastMutationId: `remote_mut_${idx}`,
      sourceDeviceId: 'other-device',
    }));

    // Launch applyRemoteChangesLocally and concurrently write a user draft in a separate transaction
    const applyPromise = applyRemoteChangesLocally(remoteChanges);
    const userWritePromise = Dexie.ignoreTransaction(() =>
      db.writingDrafts.put({
        draftId: 'concurrent_user_draft_1',
        taskType: 'task2',
        promptTitle: 'Concurrent User Edit',
        content: 'Written while remote pull transaction was active.',
        wordCount: 7,
        updatedAt: t0 + 5000,
      })
    );

    await Promise.all([applyPromise, userWritePromise]);
    await flushPendingOutboxWrites();

    const outboxRows = await db.syncOutbox.toArray();
    // Remote fsrsCards MUST NOT echo back into syncOutbox, while concurrent user draft MUST be captured!
    expect(outboxRows.filter((r) => r.entityTable === 'fsrsCards')).toHaveLength(0);
    expect(
      outboxRows.some(
        (r) =>
          r.entityTable === 'writingDrafts' &&
          r.entityKey === 'concurrent_user_draft_1' &&
          r.op === 'upsert'
      )
    ).toBe(true);
  });

  it('4) stamps delete tombstones to beat server updatedAt, auto-bumps updatedAt on timestamp-less .update(), enforces strict streakDays LWW, and isolates malformed remote rows', async () => {
    const reg = await registerCloudAccount({
      account: 'tombstone_lww_tester',
      password: 'Password123!',
    });
    await claimAndInitialSync({ skipMediaSync: true });

    // (a) Delete tombstone updatedAt beats server row even when deleted row had a future-skewed updatedAt
    const futureTs = Date.now() + 120_000;
    await db.writingDrafts.put({
      draftId: 'draft_future_skewed',
      taskType: 'task2',
      promptTitle: 'Future Skewed Draft',
      content: 'Created on a device whose clock was 2 minutes ahead.',
      wordCount: 10,
      updatedAt: futureTs,
    });
    await syncNow({ skipMediaSync: true });

    // Now delete it locally -> delete tombstone MUST get updatedAt > futureTs so server accepts delete!
    await db.writingDrafts.delete('draft_future_skewed');
    const delSync = await syncNow({ skipMediaSync: true });
    expect(delSync.accepted).toBe(1);
    const serverDeletedRow = env.DB.raw
      .prepare(
        `SELECT op, updated_at FROM sync_entities WHERE user_id = ? AND entity_table = 'writingDrafts' AND entity_key = 'draft_future_skewed'`
      )
      .get(reg.user.userId) as { op: string; updated_at: number };
    expect(serverDeletedRow.op).toBe('delete');
    expect(serverDeletedRow.updated_at).toBeGreaterThan(futureTs);

    // (b) Timestamp-less db.profile.update('singleton', { dailyMinutes: 60 }) auto-bumps updatedAt!
    const profBefore = (await db.profile.get('singleton'))!;
    const prevProfTs = profBefore.updatedAt ?? 0;
    await db.profile.update('singleton', { dailyMinutes: 60 });
    await flushPendingOutboxWrites();

    const profAfter = (await db.profile.get('singleton'))!;
    expect(profAfter.dailyMinutes).toBe(60);
    expect(profAfter.updatedAt).toBeGreaterThan(prevProfTs);

    const updSync = await syncNow({ skipMediaSync: true });
    expect(updSync.accepted).toBeGreaterThanOrEqual(1);

    // (c) Strict streakDays LWW (no buggy Math.max resurrecting broken streaks) + conditional delete + malformed row isolation
    const curTs = (await db.profile.get('singleton'))!.updatedAt!;
    await db.profile.update('singleton', { streakDays: 12, updatedAt: curTs + 1000 });
    await db.writingDrafts.put({
      draftId: 'draft_newer_local',
      taskType: 'task1',
      promptTitle: 'Keep Me',
      content: 'Newer local edit.',
      wordCount: 3,
      updatedAt: curTs + 10_000,
    });

    const mixedBatch: PullChangeItem[] = [
      // Malformed fsrsCards row (null snapshot) -> MUST be skipped without aborting transaction!
      {
        entityTable: 'fsrsCards',
        entityKey: 'vocab:corrupted_null_snapshot',
        op: 'upsert',
        payload: { cardId: 'vocab:corrupted_null_snapshot', itemId: 'bad', snapshot: null },
        updatedAt: curTs + 20_000,
        serverSeq: 101,
        lastMutationId: 'm_bad_1',
        sourceDeviceId: 'bad-dev',
      },
      // Malformed writingDrafts row (invalid taskType) -> MUST be skipped!
      {
        entityTable: 'writingDrafts',
        entityKey: 'draft_invalid_schema',
        op: 'upsert',
        payload: { draftId: 'draft_invalid_schema', taskType: 'INVALID_TYPE', wordCount: -99 },
        updatedAt: curTs + 20_000,
        serverSeq: 102,
        lastMutationId: 'm_bad_2',
        sourceDeviceId: 'bad-dev',
      },
      // Stale remote delete (updatedAt < local draft_newer_local.updatedAt) -> MUST NOT delete local row!
      {
        entityTable: 'writingDrafts',
        entityKey: 'draft_newer_local',
        op: 'delete',
        payload: {},
        updatedAt: curTs + 5_000,
        serverSeq: 103,
        lastMutationId: 'm_stale_del',
        sourceDeviceId: 'other-dev',
      },
      // Newer remote profile where streak reset to 1 -> MUST update streakDays to 1 (no Math.max keeping 12!)
      {
        entityTable: 'profile',
        entityKey: 'singleton',
        op: 'upsert',
        payload: hydrateProfileV9Defaults({
          userId: reg.user.userId,
          streakDays: 1,
          updatedAt: curTs + 15_000,
        }),
        updatedAt: curTs + 15_000,
        serverSeq: 104,
        lastMutationId: 'm_prof_reset',
        sourceDeviceId: 'other-dev',
      },
      // Valid sibling fsrsCard in the same batch -> MUST succeed!
      {
        entityTable: 'fsrsCards',
        entityKey: 'vocab:valid_sibling',
        op: 'upsert',
        payload: makeSampleCard('vocab:valid_sibling', curTs + 20_000),
        updatedAt: curTs + 20_000,
        serverSeq: 105,
        lastMutationId: 'm_good_card',
        sourceDeviceId: 'other-dev',
      },
    ];

    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    await applyRemoteChangesLocally(mixedBatch);
    warnSpy.mockRestore();

    expect(await db.fsrsCards.get('vocab:corrupted_null_snapshot')).toBeUndefined();
    expect(await db.writingDrafts.get('draft_invalid_schema')).toBeUndefined();
    expect(await db.fsrsCards.get('vocab:valid_sibling')).toBeTruthy();
    expect(await db.writingDrafts.get('draft_newer_local')).toBeTruthy();
    expect((await db.profile.get('singleton'))?.streakDays).toBe(1);

    // Older remote profile with higher streakDays (99) MUST NOT overwrite newer local streakDays (1)
    await applyRemoteChangesLocally([
      {
        entityTable: 'profile',
        entityKey: 'singleton',
        op: 'upsert',
        payload: hydrateProfileV9Defaults({
          userId: reg.user.userId,
          streakDays: 99,
          updatedAt: curTs + 2_000,
        }),
        updatedAt: curTs + 2_000,
        serverSeq: 106,
        lastMutationId: 'm_prof_old_high_streak',
        sourceDeviceId: 'old-ipad',
      },
    ]);
    expect((await db.profile.get('singleton'))?.streakDays).toBe(1);
  });

  it('4b) preserves pending outbox delete tombstones during claimAndInitialSync before clearing preExistingSeqs', async () => {
    const t0 = 1_799_300_000_000;
    const reg = await registerCloudAccount({
      account: 'claim_delete_preserver',
      password: 'Password123!',
    });
    await claimAndInitialSync({ skipMediaSync: true });

    // Seed a card on server first
    await db.fsrsCards.put(makeSampleCard('vocab:to_delete_before_reclaim', t0));
    await syncNow({ skipMediaSync: true });

    // Delete the card locally (enqueues op: 'delete' in syncOutbox) and force a re-claim!
    await db.fsrsCards.delete('vocab:to_delete_before_reclaim');
    await flushPendingOutboxWrites();
    expect((await db.syncOutbox.toArray()).some((r) => r.op === 'delete')).toBe(true);

    await claimAndInitialSync({ skipMediaSync: true });

    // Card MUST remain deleted both locally and on D1 (not resurrected by pullAllRemoteChanges(0)!)
    expect(await db.fsrsCards.get('vocab:to_delete_before_reclaim')).toBeUndefined();
    const d1Row = env.DB.raw
      .prepare(
        `SELECT op FROM sync_entities WHERE user_id = ? AND entity_table = 'fsrsCards' AND entity_key = 'vocab:to_delete_before_reclaim'`
      )
      .get(reg.user.userId) as { op: string };
    expect(d1Row.op).toBe('delete');
  });

  it('5) guards mediaSync against 200 text/html, auto-logs out on 401 TOKEN_REVOKED across sync & AI gateway, enforces timeouts, and retries speaking-eval with local audioBlob on 404 MEDIA_NOT_FOUND', async () => {
    expect(BACKEND_AI_LIGHT_TIMEOUT_MS).toBe(12_000);
    expect(BACKEND_AI_HEAVY_TIMEOUT_MS).toBe(35_000);

    await registerCloudAccount({
      account: 'media_and_gateway_user',
      password: 'Password123!',
    });
    await claimAndInitialSync({ skipMediaSync: true });

    // (a) mediaSync rejects HTTP 200 text/html (SPA fallback) without poisoning db.audioBlobs
    const badHtmlMediaId = 'take_spa_html_fallback';
    await db.speakingTakes.put({
      takeId: badHtmlMediaId,
      topicId: 'topic_html',
      slotKey: 'p1',
      mediaId: badHtmlMediaId,
      hasLocalBlob: false,
      mimeType: 'audio/webm',
      durationSec: 10,
      recordedAt: Date.now(),
      updatedAt: Date.now(),
    });

    const htmlBlob = await fetchRemoteAudioBlob(badHtmlMediaId, {
      fetchImpl: async () =>
        new Response('<!doctype html><html><body>SPA Fallback</body></html>', {
          status: 200,
          headers: { 'Content-Type': 'text/html; charset=utf-8' },
        }),
    });
    expect(htmlBlob).toBeNull();
    expect(await db.audioBlobs.get(badHtmlMediaId)).toBeUndefined();
    expect((await db.speakingTakes.get(badHtmlMediaId))?.hasLocalBlob).toBe(false);

    // Valid audio/webm content-type succeeds
    const goodAudioMediaId = 'take_real_audio_01';
    const validBlob = await fetchRemoteAudioBlob(goodAudioMediaId, {
      fetchImpl: async () =>
        new Response(new Uint8Array([0x1a, 0x45, 0xdf, 0xa3]), {
          status: 200,
          headers: { 'Content-Type': 'audio/webm' },
        }),
    });
    expect(validBlob).not.toBeNull();
    expect(validBlob?.size).toBe(4);
    expect(await db.audioBlobs.get(goodAudioMediaId)).toBeTruthy();

    // (b) 401 TOKEN_REVOKED in cloudAuthedFetch triggers logoutCloudAccount() automatically
    expect(isCloudLoggedIn()).toBe(true);
    await expect(
      syncNow({
        skipMediaSync: true,
        fetchImpl: async () =>
          new Response(
            JSON.stringify({
              error: 'TOKEN_REVOKED',
              code: 'TOKEN_REVOKED',
              message: 'Session token has been revoked',
            }),
            { status: 401, headers: { 'Content-Type': 'application/json' } }
          ),
      })
    ).rejects.toThrow();
    expect(isCloudLoggedIn()).toBe(false);
    expect(getCloudAuthSession()).toBeNull();

    // Re-login to test 401 TOKEN_REVOKED inside BackendApiTransport.postJson
    await loginCloudAccount({
      account: 'media_and_gateway_user',
      password: 'Password123!',
    });
    expect(isCloudLoggedIn()).toBe(true);

    const revokedAiTransport = createBackendApiTransport({
      baseUrl: 'https://ielts.204514.xyz',
      getAuthToken: () => getCloudAuthSession()?.token ?? null,
      fallbackToLocalOnOffline: false,
      fetchImpl: (async () =>
        new Response(
          JSON.stringify({
            error: 'AUTH_REQUIRED',
            code: 'TOKEN_REVOKED',
            message: 'Session token has been revoked',
          }),
          { status: 401, headers: { 'Content-Type': 'application/json' } }
        )) as unknown as typeof fetch,
    });
    await expect(
      revokedAiTransport.askContextualTutor!({
        trackId: 'ielts',
        scene: 'ielts_review',
        baseCefr: 'B1',
        questionStem: 'Q1',
        officialExplanation: 'Exp',
        userFollowupQuestion: 'Why?',
      })
    ).rejects.toThrow(/TOKEN_REVOKED/);
    expect(isCloudLoggedIn()).toBe(false);

    // (c) AbortController timeout aborts hung requests
    let observedAbortSignal = false;
    const timeoutTransport = createBackendApiTransport({
      baseUrl: 'https://ielts.204514.xyz',
      getAuthToken: () => 'tok_test',
      lightTimeoutMs: 25,
      fallbackToLocalOnOffline: false,
      fetchImpl: (async (_input: RequestInfo | URL, init?: RequestInit) =>
        await new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            observedAbortSignal = true;
            reject(new DOMException('The operation was aborted.', 'AbortError'));
          });
        })) as unknown as typeof fetch,
    });
    await expect(
      timeoutTransport.explainWordInContext!({
        word: 'resilient',
        sentence: 'A resilient supply chain.',
        baseCefr: 'B2',
      })
    ).rejects.toThrow(/aborted/i);
    expect(observedAbortSignal).toBe(true);

    // (d) evaluateSpeaking retries once with inline audioBase64 when mediaId returns 404 MEDIA_NOT_FOUND
    const speakingPayloads: Array<Record<string, unknown>> = [];
    const retrySpeakingTransport = createBackendApiTransport({
      baseUrl: 'https://ielts.204514.xyz',
      getAuthToken: () => 'tok_valid',
      fallbackToLocalOnOffline: true,
      fetchImpl: (async (_input: RequestInfo | URL, init?: RequestInit) => {
        const body = JSON.parse(String(init?.body || '{}')) as Record<string, unknown>;
        speakingPayloads.push(body);
        if (speakingPayloads.length === 1) {
          expect(body.mediaId).toBe('take_missing_in_r2');
          expect(body.audioBase64).toBeUndefined();
          return new Response(
            JSON.stringify({
              error: 'MEDIA_NOT_FOUND',
              fallbackToLocal: true,
              message: 'Audio recording not found in cloud storage',
            }),
            { status: 404, headers: { 'Content-Type': 'application/json' } }
          );
        }
        expect(body.mediaId).toBeUndefined();
        expect(typeof body.audioBase64).toBe('string');
        expect((body.audioBase64 as string).length).toBeGreaterThan(0);
        return new Response(
          JSON.stringify({
            trackId: 'ielts',
            overallScoreLabel: 'Band 6.5',
            vadMetrics: {
              totalDurationSec: 30,
              voicedDurationSec: 24,
              voicedRatio: 0.8,
              pauseCountOver350Ms: 2,
              maxPauseMs: 420,
            },
            silenceBlocked: false,
            verbatimTranscript: 'I commute by subway every weekday morning.',
            feedbackZh: 'R2 404 后自动使用本地录音内联重试成功',
            upgradedExpressions: [{ phrase: 'commute by subway', zh: '乘地铁通勤' }],
            clinicAtomIds: [],
            sourceLabel: '自有云端多模态网关',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }) as unknown as typeof fetch,
    });
    setAiGatewayTransport(retrySpeakingTransport);

    const localAudio = new Blob([new Uint8Array([0x1a, 0x45, 0xdf, 0xa3, 0x99, 0x88])], {
      type: 'audio/webm',
    });
    const speakingRes = await aiGateway.evaluateSpeaking({
      trackId: 'ielts',
      partLabel: 'Part 1',
      promptText: 'How do you travel to work or school?',
      vadMetrics: {
        totalDurationSec: 30,
        voicedDurationSec: 24,
        voicedRatio: 0.8,
        pauseCountOver350Ms: 2,
        maxPauseMs: 420,
      },
      mediaId: 'take_missing_in_r2',
      remoteAudioKey: 'users/u1/audio/take_missing_in_r2',
      audioBlob: localAudio,
    });

    expect(speakingPayloads).toHaveLength(2);
    expect(speakingRes.overallScoreLabel).toBe('Band 6.5');
    expect(speakingRes.sourceLabel).toBe('自有云端多模态网关');
    expect(speakingRes.verbatimTranscript).toContain('subway');
  });
});
