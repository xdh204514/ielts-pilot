// @vitest-environment happy-dom
import { Blob as NativeNodeBlob } from 'node:buffer';
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import Dexie from 'dexie';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  addOrGetFsrsCard,
  applyValidatedBackupV8,
  computeRealtimeAtomWeakWeights,
  db,
  enrollUnitToFsrs,
  ensureDefaultProfileV8,
  exportCompactMigrationCode,
  exportFullBackupFileBlob,
  getStudyDayKey,
  parseAndValidateBackupV8,
  recordMistakeEvent,
  recordPracticeActivity,
} from '../src/db/db';
import { gradeFsrsCard, replayCardFromLogs, undoFsrsGrade } from '../src/engine/fsrsScheduler';
import { getTtsSourceMode, setCachedTtsSourceMode } from '../src/engine/ttsProviders';
import { loadFausaProgressFromDb, writeFausaProgress } from '../src/features/fausa/fausaStore';
import { DataBackupPanel } from '../src/features/settings/DataBackupPanel';
import { SpeakingSlotCard } from '../src/features/speaking/SpeakingSlotCard';
import { saveSpeakingTakeWithRetention } from '../src/features/speaking/speakingTimer';
import { FsrsView } from '../src/modules/FsrsView';

async function flushUi(ticks = 6): Promise<void> {
  for (let i = 0; i < ticks; i++) {
    await act(async () => {
      await new Promise((r) => setTimeout(r, 20));
    });
  }
}

describe('PR-1.1 — Dexie version(3) Cloud-Sync Upgrade, localStorage Islands & Lossless Backup Merge', () => {
  let host: HTMLDivElement | null = null;
  let root: Root | null = null;

  beforeEach(async () => {
    (globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
      true;
    // Ensure native V8 Blob is active so fake-indexeddb structuredClone preserves .arrayBuffer()
    globalThis.Blob = NativeNodeBlob as unknown as typeof Blob;
    localStorage.clear();
    setCachedTtsSourceMode('auto');
    await db.delete();
    await db.open();
    host = document.createElement('div');
    document.body.appendChild(host);
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    if (root) {
      await act(async () => {
        root?.unmount();
      });
      root = null;
    }
    host?.remove();
    host = null;
  });

  it('upgrades a real Dexie version(2) IeltsPilotDB_V8 database in-place to version(3), migrating blobs, shards, headwords, blanked sentences, and 3 localStorage islands', async () => {
    await db.close();
    await Dexie.delete('IeltsPilotDB_V8');

    // Construct an authentic pre-V9 (version 2) database and seed legacy records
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

    await legacyV2.table('profile').put({
      id: 'singleton',
      targetLevel: 'ielts_65_70',
      pureEnglishMode: false,
      dailyMinutes: 30,
      defaultSpeed: 1.2,
      accent: 'en-GB',
      importedPacks: [],
      streakDays: 2,
      lastActiveDayKey: '2026-12-20',
    });

    await legacyV2.table('listeningItems').put({
      itemId: 'lis_accom_01',
      module: 'listening',
      chapterId: 'scene_accommodation',
      chapterTitle: '住宿场景',
      word: 'accommodation',
      answers: ['accommodation'],
      pos: 'n.',
      phonetic: '/əˌkɒməˈdeɪʃn/',
      zh: '住宿',
      contextBefore: 'Students should contact the university',
      contextAfter: 'office before Friday.',
      wordLimit: 'ONE WORD ONLY',
      speakText: 'Students should contact the university accommodation office before Friday.',
      tags: ['double_consonant'],
      contentHash: 'h1',
    });

    await legacyV2.table('fsrsCards').bulkPut([
      {
        cardId: 'spell:lis_accom_01',
        itemId: 'lis_accom_01',
        source: '听力拼写场景',
        cardType: 'spell',
        snapshot: {
          word: 'accommodation',
          cardKind: 'listening_spell',
          prompt: '住宿',
          answers: ['accommodation'],
          contextSentence: 'Students should contact the university ________ office before Friday.',
        },
        due: 1_700_000_000_000,
        stability: 3.1,
        difficulty: 5.0,
        elapsed_days: 1,
        scheduled_days: 3,
        learning_steps: 0,
        reps: 1,
        lapses: 0,
        state: 2,
        last_review: 1_699_900_000_000,
      },
      {
        cardId: 'colloc:dictogloss_colloc:threefold_surge',
        itemId: 'dictogloss_colloc:threefold_surge',
        source: '范文复原',
        cardType: 'colloc',
        snapshot: {
          word: 'threefold surge',
          cardKind: 'writing_collocation',
          prompt: '三倍激增',
          answers: ['threefold surge'],
          contextSentence: 'Overall, rail patronage witnessed a ________ over two decades.',
          exampleSentence: 'Overall, rail patronage witnessed a threefold surge over two decades.',
        },
        due: 1_700_000_000_000,
        stability: 2.5,
        difficulty: 5.2,
        elapsed_days: 0,
        scheduled_days: 2,
        learning_steps: 0,
        reps: 1,
        lapses: 0,
        state: 2,
      },
    ]);

    const legacyAudioBytes = new Uint8Array([9, 8, 7, 6, 5, 4]);
    await legacyV2.table('speakingTakes').put({
      takeId: 'take_legacy_v2',
      topicId: 'sp_topic_park',
      slotKey: 'part2',
      blob: new Blob([legacyAudioBytes], { type: 'audio/mp4' }),
      mimeType: 'audio/mp4',
      durationSec: 72,
      recordedAt: 1_700_000_123_000,
      pinned: true,
      transcript: 'I walk through the botanical park every weekend.',
    });

    await legacyV2.table('dailyActivity').put({
      dayKey: '2026-12-20',
      reviewsCount: 12,
      listeningCount: 5,
      readingCount: 2,
      outputCount: 1,
      completedSteps: ['step_fsrs_2026-12-20'],
    });

    // Seed all 3 legacy localStorage islands
    const rawS100 = JSON.stringify({ S001: true, S018: true });
    const rawFausa = JSON.stringify({
      completedActIds: ['e01_a1', 'e02_a3'],
      lastActId: 'e02_a3',
      lastLineIndex: 7,
      subtitleMode: 'en_only',
      playbackRate: 1.25,
    });
    localStorage.setItem('ielts_100_sentences_done_v6', rawS100);
    localStorage.setItem('ielts_pilot_fausa_progress_v1', rawFausa);
    localStorage.setItem('ielts_tts_source_mode', 'system_only');

    legacyV2.close();

    // Open V9 version(3) database -> triggers version(3).upgrade(tx)
    await db.open();
    expect(db.verno).toBe(3);

    // 1) Profile hydrated with persisted UUIDv4 deviceId, userId, dual-axis defaults & migrated prefs
    const prof = await db.profile.get('singleton');
    expect(prof?.userId).toBe('local_default');
    expect(prof?.deviceId).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    );
    expect(prof?.activeTrackId).toBe('ielts');
    expect(prof?.baseCefr).toBe('B1');
    expect(prof?.ttsSourceMode).toBe('system_only');
    expect(getTtsSourceMode()).toBe('system_only');
    expect(prof?.fausaLastActId).toBe('e02_a3');
    expect(prof?.fausaLastLineIndex).toBe(7);
    expect(prof?.fausaSubtitleMode).toBe('en_only');
    expect(prof?.fausaPlaybackRate).toBe(1.25);

    // 2) localStorage active keys removed and preserved under _migrated_v8_backup_<key>
    expect(localStorage.getItem('ielts_100_sentences_done_v6')).toBeNull();
    expect(localStorage.getItem('ielts_pilot_fausa_progress_v1')).toBeNull();
    expect(localStorage.getItem('ielts_tts_source_mode')).toBeNull();
    expect(localStorage.getItem('_migrated_v8_backup_ielts_100_sentences_done_v6')).toBe(rawS100);
    expect(localStorage.getItem('_migrated_v8_backup_ielts_pilot_fausa_progress_v1')).toBe(rawFausa);
    expect(localStorage.getItem('_migrated_v8_backup_ielts_tts_source_mode')).toBe('system_only');

    const s100Rows = await db.itemProgress.where('module').equals('sentences100').toArray();
    expect(s100Rows.map((r) => r.itemId).sort()).toEqual(['sent100:S001', 'sent100:S018']);
    const hydratedFausa = await loadFausaProgressFromDb();
    expect(hydratedFausa.completedActIds.sort()).toEqual(['e01_a1', 'e02_a3']);
    expect(hydratedFausa.subtitleMode).toBe('en_only');

    // Writing FAUSA progress goes directly to Dexie without recreating localStorage key
    writeFausaProgress({ completedActIds: ['e01_a1', 'e02_a3', 'e03_a1'], playbackRate: 1.5 });
    await flushUi(3);
    expect(localStorage.getItem('ielts_pilot_fausa_progress_v1')).toBeNull();
    expect((await db.itemProgress.get('fausa:e03_a1'))?.status).toBe('mastered');

    // 3) fsrsCards headword indexed & historical blanked contextSentence repaired
    const byCompoundHeadword = await db.fsrsCards
      .where('[cardType+headword]')
      .equals(['spell', 'accommodation'])
      .first();
    expect(byCompoundHeadword?.cardId).toBe('spell:lis_accom_01');
    expect(byCompoundHeadword?.snapshot.contextSentence).toBe(
      'Students should contact the university accommodation office before Friday.'
    );
    expect(byCompoundHeadword?.snapshot.frontClozeSentence).toBe(
      'Students should contact the university ________ office before Friday.'
    );

    const repairedDictogloss = await db.fsrsCards.get('colloc:dictogloss_colloc:threefold_surge');
    expect(repairedDictogloss?.snapshot.contextSentence).toBe(
      'Overall, rail patronage witnessed a threefold surge over two decades.'
    );
    expect(repairedDictogloss?.snapshot.frontClozeSentence).toContain('________');

    // 4) Embedded audio blob migrated out of speakingTakes into audioBlobs
    const migratedTake = await db.speakingTakes.get('take_legacy_v2');
    expect(migratedTake).toBeDefined();
    expect('blob' in (migratedTake as unknown as Record<string, unknown>)).toBe(false);
    expect(migratedTake?.mediaId).toBe('take_legacy_v2');
    expect(migratedTake?.hasLocalBlob).toBe(true);
    const migratedAudio = await db.audioBlobs.get('take_legacy_v2');
    expect(migratedAudio?.byteSize).toBe(legacyAudioBytes.byteLength);
    expect(Array.from(new Uint8Array(await migratedAudio!.blob.arrayBuffer()))).toEqual(
      Array.from(legacyAudioBytes)
    );

    // 5) dailyActivity migrated to dailyActivityShards
    const migratedShard = await db.dailyActivityShards.get(['2026-12-20', prof!.deviceId!]);
    expect(migratedShard?.reviewsCount).toBe(12);
    expect(migratedShard?.listeningCount).toBe(5);
  });

  it('Scenario ①: importing exportCompactMigrationCode() NEVER clears or touches local audioBlobs and preserves hasLocalBlob: true (plus supports explicit 2-step replace mode)', async () => {
    await ensureDefaultProfileV8();
    const localPcm = new Uint8Array([42, 43, 44, 45, 99, 100]);
    const savedTake = await saveSpeakingTakeWithRetention({
      topicId: 'sp_topic_library',
      slotKey: 'part2',
      blob: new Blob([localPcm], { type: 'audio/webm;codecs=opus' }),
      mimeType: 'audio/webm;codecs=opus',
      durationSec: 95,
      transcript: 'Initial draft transcript.',
      recordedAt: 1_700_010_000_000,
    });

    // Export compact sync code (no audio blobs) and simulate another device editing transcript + adding a card
    const baseCode = await exportCompactMigrationCode();
    const previewFromOtherDevice = parseAndValidateBackupV8(baseCode);
    expect(previewFromOtherDevice.audioTakesCount).toBe(0);
    previewFromOtherDevice.snapshot.speakingTakes[0] = {
      ...previewFromOtherDevice.snapshot.speakingTakes[0],
      hasLocalBlob: false, // Other device had no local blob
      transcript: 'Polished transcript edited on iPad.',
      updatedAt: savedTake.updatedAt + 5000,
    };

    await applyValidatedBackupV8(previewFromOtherDevice);

    // Local audio binary MUST remain 100% intact and hasLocalBlob MUST remain true!
    const afterMergeTake = await db.speakingTakes.get(savedTake.takeId);
    expect(afterMergeTake?.transcript).toBe('Polished transcript edited on iPad.');
    expect(afterMergeTake?.hasLocalBlob).toBe(true);
    const localAudio = await db.audioBlobs.get(savedTake.mediaId);
    expect(localAudio).toBeDefined();
    expect(Array.from(new Uint8Array(await localAudio!.blob.arrayBuffer()))).toEqual(
      Array.from(localPcm)
    );

    // Verify DataBackupPanel 2-step replace confirmation UI guard
    root = createRoot(host!);
    await act(async () => {
      root!.render(
        React.createElement(DataBackupPanel, {
          onPlanUpdated: () => {},
          onNotify: () => {},
        })
      );
    });
    await flushUi(3);

    const input = host!.querySelector<HTMLInputElement>('input[type="text"]')!;
    const setNativeValue = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value'
    )?.set;
    await act(async () => {
      setNativeValue?.call(input, baseCode);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const previewBtn = Array.from(host!.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('预览恢复')
    )!;
    await act(async () => {
      previewBtn.click();
    });
    await flushUi(2);

    const replaceRadio = host!.querySelector<HTMLInputElement>(
      '[data-restore-mode-option="replace"] input[type="radio"]'
    )!;
    await act(async () => {
      replaceRadio.click();
    });
    await flushUi(2);

    const confirmBtn = host!.querySelector<HTMLButtonElement>('[data-confirm-restore-btn="true"]')!;
    // Step 1 alone MUST keep confirm button disabled until Step 2 checkbox is ticked
    expect(confirmBtn.disabled).toBe(true);

    const step2Checkbox = host!.querySelector<HTMLInputElement>(
      '[data-restore-replace-step2="true"] input[type="checkbox"]'
    )!;
    await act(async () => {
      step2Checkbox.click();
    });
    await flushUi(2);
    expect(confirmBtn.disabled).toBe(false);
  });

  it('Scenario ②: Mac & iPad same-day dailyActivityShards merge losslessly with exact counter sum, zero overwrite, and entity LWW by updatedAt', async () => {
    const todayKey = getStudyDayKey();

    // Device 1: Mac studies on todayKey and updates card_shared at t=1000, card_mac_newer at t=9000
    await db.profile.put({
      id: 'singleton',
      userId: 'local_default',
      deviceId: '11111111-1111-4111-8111-111111111111',
      baseCefr: 'B1',
      activeTrackId: 'ielts',
      enrolledTracks: { ielts: { trackId: 'ielts', targetScoreLabel: '6.5', updatedAt: 1000 } },
      targetLevel: 'ielts_65_70',
      pureEnglishMode: false,
      dailyMinutes: 30,
      defaultSpeed: 1.2,
      accent: 'en-GB',
      importedPacks: [],
      streakDays: 1,
      lastActiveDayKey: todayKey,
      updatedAt: 1000,
    });
    await recordPracticeActivity({
      field: 'reviewsCount',
      delta: 12,
      completedStepId: `step_fsrs_${todayKey}`,
    });
    await recordPracticeActivity({ field: 'listeningCount', delta: 5 });

    const sharedCard = await addOrGetFsrsCard({
      itemId: 'shared_w',
      source: '词汇阶梯',
      cardType: 'vocab',
      snapshot: {
        word: 'mitigate',
        cardKind: 'reading_synonym',
        prompt: 'mitigate',
        answers: ['缓解（旧版备注）'],
      },
    });
    await db.fsrsCards.update(sharedCard.card.cardId, { updatedAt: 1000 });

    const macSyncCode = await exportCompactMigrationCode();

    // Device 2: iPad (distinct deviceId) studies on the SAME dayKey and has newer update on sharedCard (t=5000)
    await db.delete();
    await db.open();
    await db.profile.put({
      id: 'singleton',
      userId: 'local_default',
      deviceId: '22222222-2222-4222-8222-222222222222',
      baseCefr: 'B1',
      activeTrackId: 'ielts',
      enrolledTracks: { ielts: { trackId: 'ielts', targetScoreLabel: '6.5', updatedAt: 2000 } },
      targetLevel: 'ielts_65_70',
      pureEnglishMode: false,
      dailyMinutes: 30,
      defaultSpeed: 1.2,
      accent: 'en-GB',
      importedPacks: [],
      streakDays: 1,
      lastActiveDayKey: todayKey,
      updatedAt: 2000,
    });
    await recordPracticeActivity({
      field: 'reviewsCount',
      delta: 8,
      completedStepId: `step_fsrs_${todayKey}`,
    });
    await recordPracticeActivity({
      field: 'readingCount',
      delta: 3,
      completedStepId: `step_reading_${todayKey}`,
    });
    await recordPracticeActivity({ field: 'outputCount', delta: 1 });

    await db.fsrsCards.put({
      ...sharedCard.card,
      updatedAt: 5000,
      snapshot: {
        ...sharedCard.card.snapshot,
        mySentence: 'Newer sentence written on iPad.',
      },
    });

    // Merge Mac sync code onto iPad
    const macPreview = parseAndValidateBackupV8(macSyncCode);
    await applyValidatedBackupV8(macPreview);

    // Both device shards exist and summary row equals exact sum (12 + 8 = 20)
    const shards = await db.dailyActivityShards.where('dayKey').equals(todayKey).toArray();
    expect(shards).toHaveLength(2);
    const summary = await db.dailyActivity.get(todayKey);
    expect(summary).toEqual({
      dayKey: todayKey,
      reviewsCount: 20,
      listeningCount: 5,
      readingCount: 3,
      outputCount: 1,
      completedSteps: expect.arrayContaining([
        `step_fsrs_${todayKey}`,
        `step_reading_${todayKey}`,
      ]),
    });
    expect(summary?.completedSteps).toHaveLength(2);

    // iPad preserved its own deviceId AND preserved its newer card (updatedAt 5000 > 1000)
    expect((await db.profile.get('singleton'))?.deviceId).toBe(
      '22222222-2222-4222-8222-222222222222'
    );
    expect((await db.fsrsCards.get(sharedCard.card.cardId))?.snapshot.mySentence).toBe(
      'Newer sentence written on iPad.'
    );

    // Re-importing the exact same Mac sync code is 100% idempotent (Math.max per shard, never double-added!)
    await applyValidatedBackupV8(macPreview);
    expect((await db.dailyActivity.get(todayKey))?.reviewsCount).toBe(20);
  });

  it('Scenario ③: undoFsrsGrade soft-revokes reviewLogs & mistakeLedger via revokedAt (zero physical delete), restoring replayCardFromLogs, atom weak weights, and daily activity counts', async () => {
    await ensureDefaultProfileV8();
    const todayKey = getStudyDayKey();

    // 1st prior mistake (below >=2 distinct items reflow gate)
    await recordMistakeEvent({
      module: 'listening',
      itemId: 'item_prior_1',
      target: 'committee',
      userInput: 'comittee',
      errorTags: ['double_consonant'],
      deviceType: 'desktop-kb',
    });
    const weightsBefore = await computeRealtimeAtomWeakWeights();
    expect(weightsBefore[0]?.eligibleForReflow).toBe(false);

    const { card } = await addOrGetFsrsCard({
      itemId: 'item_review_2',
      source: '听力错词',
      cardType: 'spell',
      snapshot: {
        word: 'recommend',
        cardKind: 'listening_spell',
        prompt: 'v. 推荐',
        answers: ['recommend'],
      },
    });
    // Grade once with Good (3) to establish a non-trivial baseline state
    await gradeFsrsCard(card, 3, undefined, { now: new Date(card.due + 1000) });
    await recordPracticeActivity({ field: 'reviewsCount', delta: 1 });
    const baselineCard = (await db.fsrsCards.get(card.cardId))!;
    const baselineLogs = await db.reviewLogs.where('cardId').equals(card.cardId).toArray();
    const baselineReplay = replayCardFromLogs(card, baselineLogs);

    // Now simulate a failed review (mistake + Again=1 + activity increment), then Cmd+Z Undo!
    const mistakeId = await recordMistakeEvent({
      module: 'fsrs',
      itemId: 'item_review_2',
      target: 'recommend',
      userInput: 'recomend',
      errorTags: ['double_consonant'],
      deviceType: 'desktop-kb',
    });
    expect((await computeRealtimeAtomWeakWeights())[0]?.eligibleForReflow).toBe(true);

    const undoToken = await gradeFsrsCard(baselineCard, 1, mistakeId, {
      spellOk: false,
      now: new Date(baselineCard.due + 86_400_000),
    });
    await recordPracticeActivity({ field: 'reviewsCount', delta: 1 });
    expect((await db.dailyActivity.get(todayKey))?.reviewsCount).toBe(2);

    await undoFsrsGrade(undoToken);

    // Tombstone rows MUST still exist in IndexedDB with revokedAt set
    const revokedLog = await db.reviewLogs.get(undoToken.reviewEventId);
    const revokedMistake = await db.mistakeLedger.get(mistakeId);
    expect(revokedLog).toBeDefined();
    expect(typeof revokedLog?.revokedAt).toBe('number');
    expect(revokedMistake).toBeDefined();
    expect(typeof revokedMistake?.revokedAt).toBe('number');

    // replayCardFromLogs & computeRealtimeAtomWeakWeights match pre-grade state identically
    const allLogsAfterUndo = await db.reviewLogs.where('cardId').equals(card.cardId).toArray();
    expect(allLogsAfterUndo).toHaveLength(2);
    const replayedAfterUndo = replayCardFromLogs(card, allLogsAfterUndo);
    expect(replayedAfterUndo.due).toBe(baselineReplay.due);
    expect(replayedAfterUndo.stability).toBe(baselineReplay.stability);
    expect(replayedAfterUndo.reps).toBe(baselineReplay.reps);
    expect(replayedAfterUndo.lapses).toBe(baselineReplay.lapses);

    const weightsAfterUndo = await computeRealtimeAtomWeakWeights();
    expect(weightsAfterUndo).toEqual(weightsBefore);

    // Daily activity shard & summary decremented cleanly back to 1
    expect((await db.dailyActivity.get(todayKey))?.reviewsCount).toBe(1);
  });

  it('Scenario ④: gchunk:* & spell:* cards round-trip through backup/restore with anti-spoiler front masking, full back contextSentence, and working "听例句" button (plus SpeakingSlotCard persists lastReview)', async () => {
    const profile = await ensureDefaultProfileV8();

    // 1) Enroll spell:* card via enrollUnitToFsrs('listening_spell') -> must split contextSentence vs frontClozeSentence
    await db.listeningItems.put({
      itemId: 'lis_env_01',
      module: 'listening',
      chapterId: 'scene_environment',
      chapterTitle: '环境场景',
      word: 'conservation',
      answers: ['conservation'],
      pos: 'n.',
      phonetic: '/ˌkɒnsəˈveɪʃn/',
      zh: '生态保护',
      contextBefore: 'Marine wildlife',
      contextAfter: 'requires long-term international funding.',
      wordLimit: 'ONE WORD ONLY',
      speakText: 'Marine wildlife conservation requires long-term international funding.',
      tags: [],
      contentHash: 'h_env',
    });
    const enrolledSpellCount = await enrollUnitToFsrs('listening_spell', 'scene_environment', 5);
    expect(enrolledSpellCount).toBe(1);

    // 2) Enroll gchunk:* collocation card with inflected phrase
    await addOrGetFsrsCard({
      cardId: 'gchunk_take_for_granted',
      itemId: 'gchunk_take_for_granted',
      source: '高频通用词块',
      cardType: 'colloc',
      dueOffsetMs: -5000,
      snapshot: {
        word: 'take ... for granted',
        cardKind: 'writing_collocation',
        prompt: '认为……理所当然',
        answers: ['take ... for granted', 'take for granted'],
        contextSentence:
          'Many city residents took it for granted that clean tap water would always remain cheap.',
        frontClozeSentence:
          'Many city residents ________ that clean tap water would always remain cheap.',
      },
    });

    // Export full backup, wipe DB completely, and restore
    const { blob } = await exportFullBackupFileBlob();
    const jsonText = await blob.text();
    await db.delete();
    await db.open();

    await applyValidatedBackupV8(parseAndValidateBackupV8(jsonText));

    const restoredSpell = await db.fsrsCards.get('spell:lis_env_01');
    const restoredChunk = await db.fsrsCards.get('colloc:gchunk_take_for_granted');
    expect(restoredSpell?.snapshot.contextSentence).toBe(
      'Marine wildlife conservation requires long-term international funding.'
    );
    expect(restoredSpell?.snapshot.frontClozeSentence).toBe(
      'Marine wildlife ________ requires long-term international funding.'
    );
    expect(restoredChunk?.snapshot.frontClozeSentence).toBe(
      'Many city residents ________ that clean tap water would always remain cheap.'
    );

    // Render FsrsView on gchunk:* first (make spell due in future so gchunk is currentCard)
    await db.fsrsCards.update('spell:lis_env_01', { due: Date.now() + 3_600_000 });
    await db.fsrsCards.update('colloc:gchunk_take_for_granted', { due: Date.now() - 10_000 });

    root = createRoot(host!);
    await act(async () => {
      root!.render(
        React.createElement(FsrsView, {
          profile,
          useSoftKeyboard: false,
          onNotify: () => {},
        })
      );
    });
    await flushUi(6);

    // Front of gchunk:*: masked cloze shown, zero spoiler, no "听例句" before flip
    const chunkFrontCtx = host!.querySelector('[data-fsrs-context-sentence="true"]');
    expect(chunkFrontCtx?.textContent).toContain('________');
    expect(chunkFrontCtx?.textContent?.toLowerCase()).not.toContain('took it for granted');
    expect(host!.querySelector('[data-fsrs-speak-sentence="true"]')).toBeNull();

    // Flip gchunk:*: full contextSentence + "听例句" button unlocked!
    const flipBtn = Array.from(host!.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('翻面核对答案')
    )!;
    await act(async () => {
      flipBtn.click();
    });
    await flushUi(4);

    const chunkBackCtx = host!.querySelector('[data-fsrs-context-sentence="true"]');
    expect(chunkBackCtx?.textContent).toContain('took it for granted');
    expect(chunkBackCtx?.textContent).not.toContain('________');
    expect(host!.querySelector('[data-fsrs-speak-sentence="true"]')).not.toBeNull();

    // Now make spell:lis_env_01 the only due card and mount FsrsView
    await act(async () => {
      root!.unmount();
    });
    await db.fsrsCards.update('colloc:gchunk_take_for_granted', { due: Date.now() + 3_600_000 });
    await db.fsrsCards.update('spell:lis_env_01', { due: Date.now() - 10_000 });

    root = createRoot(host!);
    await act(async () => {
      root!.render(
        React.createElement(FsrsView, {
          profile,
          useSoftKeyboard: false,
          onNotify: () => {},
        })
      );
    });
    await flushUi(6);

    const spellFrontCtx = host!.querySelector('[data-fsrs-context-sentence="true"]');
    expect(spellFrontCtx?.textContent).toContain('________');
    expect(spellFrontCtx?.textContent?.toLowerCase()).not.toContain('conservation');
    expect(host!.querySelector('[data-fsrs-speak-sentence="true"]')).toBeNull();

    const spellInput = host!.querySelector<HTMLInputElement>('input[type="text"]')!;
    const setInputValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
    await act(async () => {
      setInputValue?.call(spellInput, 'conservation');
      spellInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const checkSpellBtn = Array.from(host!.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === '校验'
    )!;
    await act(async () => {
      checkSpellBtn.click();
    });
    await flushUi(4);

    const spellBackCtx = host!.querySelector('[data-fsrs-context-sentence="true"]');
    expect(spellBackCtx?.textContent).toContain('conservation');
    expect(spellBackCtx?.textContent).not.toContain('________');
    expect(host!.querySelector('[data-fsrs-speak-sentence="true"]')).not.toBeNull();

    // Also verify SpeakingSlotCard persists lastReview immediately to db.speakingTakes while preserving vadMetrics
    await act(async () => {
      root!.unmount();
    });
    const take = await saveSpeakingTakeWithRetention({
      topicId: 'sp_slot_test',
      slotKey: 'part2',
      blob: new Blob([new Uint8Array([1, 3, 5, 7])], { type: 'audio/mp4' }),
      mimeType: 'audio/mp4',
      durationSec: 65,
      transcript: 'Public parks help residents relax after intense workdays.',
      vadMetrics: {
        totalDurationSec: 65,
        voicedDurationSec: 52,
        voicedRatio: 0.8,
        pauseCountOver350Ms: 4,
        maxPauseMs: 610,
      },
    });

    root = createRoot(host!);
    await act(async () => {
      root!.render(
        React.createElement(SpeakingSlotCard, {
          slot: {
            key: 'part2',
            label: 'Part 2 独白',
            promptText: 'Describe a park in your city.',
            hint: 'Where and why',
            maxSec: 120,
          },
          takes: [take],
          isRecording: false,
          anySlotRecording: false,
          recSeconds: 0,
          isWarningLast10s: false,
          liveTranscript: '',
          onStartRecord: () => {},
          onStopRecord: () => {},
          onNotify: () => {},
        })
      );
    });
    await flushUi(4);

    const openAiBtn = Array.from(host!.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('文字转写与 AI 口语诊断')
    )!;
    await act(async () => {
      openAiBtn.click();
    });
    await flushUi(2);

    const textareas = host!.querySelectorAll('textarea');
    const dirtyJsonBox = textareas[1]!;
    const setTextareaValue = Object.getOwnPropertyDescriptor(
      HTMLTextAreaElement.prototype,
      'value'
    )?.set;
    const sampleReviewJson = JSON.stringify({
      fluencyAndCoherence: { band: '6.5', comment: '连贯自然', evidence: 'after intense workdays' },
      lexicalResource: { band: '6.5', comment: '用词准确', evidence: 'intense workdays' },
      grammaticalRangeAndAccuracy: { band: '6.5', comment: '句式稳定', evidence: 'help residents relax' },
    });
    await act(async () => {
      setTextareaValue?.call(dirtyJsonBox, sampleReviewJson);
      dirtyJsonBox.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const parseBtn = Array.from(host!.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('解析诊断')
    )!;
    await act(async () => {
      parseBtn.click();
    });
    await flushUi(4);

    const persistedTake = await db.speakingTakes.get(take.takeId);
    expect(persistedTake?.lastReview?.fluencyAndCoherence.band).toBe('6.5');
    expect(persistedTake?.vadMetrics?.pauseCountOver350Ms).toBe(4);
  });
});
