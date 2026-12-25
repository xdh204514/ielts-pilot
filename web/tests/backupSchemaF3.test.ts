import { beforeEach, describe, expect, it } from 'vitest';
import {
  addOrGetFsrsCard,
  applyValidatedBackupV7,
  db,
  estimateFullBackupSize,
  exportCompactMigrationCode,
  exportFullBackupFileBlob,
  importProgressFromCodeOrJson,
  recordItemOutcome,
} from '../src/db/db';
import { parseAndValidateBackupV7 } from '../src/db/backupSchema';

describe('F3 V7 Backup Round-Trip, 10 Corrupted Payloads, Legacy Rejection & 50MB Size Guard', () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
  });

  it('round-trips full backup (including speakingTakes audio blobs, lessonProgress, lessonAttempts, fsrsCards) across DB wipe', async () => {
    await db.profile.put({
      id: 'singleton',
      targetPreset: '7.0+',
      defaultSpeed: 1.2,
      accent: 'en-GB',
      importedPacks: [{ packId: 'starter_public', packName: 'Starter', version: '7.0.0-abc', importedAt: 1000 }],
      streakDays: 3,
      lastActiveDayKey: '2026-12-24',
      onboardingDone: true,
    });

    await addOrGetFsrsCard({
      itemId: 'w_1',
      source: '主线课 L1.1',
      snapshot: {
        word: 'sustainable',
        cardKind: 'listening_spell',
        prompt: 'adj. 可持续的',
        answers: ['sustainable'],
      },
    });
    await recordItemOutcome({
      itemId: 'lis_1',
      module: 'listening',
      chapterId: 'scene_accommodation',
      isCorrect: true,
      lessonId: 'L1.1',
    });
    await db.lessonProgress.put({
      lessonId: 'L1.1',
      stageId: 'stage_1',
      arenaJumpModule: 'listening',
      status: 'completed',
      stars: 2,
      stepsDone: 15,
      bestSolvedRatio: 0.9,
      completedSteps: 4,
      enrolledVocabCount: 6,
      completedAt: 1700000000000,
      updatedAt: 1700000000000,
    });
    await db.lessonAttempts.put({
      attemptId: 'att_1',
      lessonId: 'L1.1',
      startedAt: 1700000000000,
      finishedAt: 1700000050000,
      drillResults: [
        { drillIndex: 0, kind: 'svo_spotter', correct: true, attempts: 1, hintsUsed: 0, revealed: false, solved: true },
      ],
      earnedStars: 2,
    });

    const audioBytes = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    await db.speakingTakes.put({
      takeId: 'take_01',
      topicId: 'sp_topic_1',
      slotKey: 'part2',
      lessonId: 'L1.1',
      blob: new Blob([audioBytes], { type: 'audio/webm;codecs=opus' }),
      mimeType: 'audio/webm;codecs=opus',
      durationSec: 85,
      recordedAt: 1700000090000,
      pinned: true,
      transcript: 'I visited a quiet public library last month.',
    });

    // 1) Export full backup file
    const exported = await exportFullBackupFileBlob();
    expect(exported.filename).toMatch(/^ielts-pilot-backup-\d{8}\.json$/);
    const backupJson = await exported.blob.text();

    // Also verify sync code omits audio takes
    const syncCode = await exportCompactMigrationCode();
    expect(syncCode.startsWith('IELTS_PILOT_V7:')).toBe(true);
    const syncPreview = parseAndValidateBackupV7(syncCode);
    expect(syncPreview.takesCount).toBe(0);
    expect(syncPreview.cardsCount).toBe(1);

    // 2) Wipe database completely
    await db.delete();
    await db.open();
    expect(await db.fsrsCards.count()).toBe(0);
    expect(await db.speakingTakes.count()).toBe(0);

    // 3) Preview & import full backup file
    const preview = parseAndValidateBackupV7(backupJson);
    expect(preview.cardsCount).toBe(1);
    expect(preview.lessonsCount).toBe(1);
    expect(preview.takesCount).toBe(1);

    const res = await applyValidatedBackupV7(preview);
    expect(res.cardsRestored).toBe(1);
    expect(res.lessonsRestored).toBe(1);
    expect(res.takesRestored).toBe(1);

    // 4) Deep compare restored rows
    const restoredProf = await db.profile.get('singleton');
    expect(restoredProf?.targetPreset).toBe('7.0+');
    const restoredLesson = await db.lessonProgress.get('L1.1');
    expect(restoredLesson?.stars).toBe(2);
    expect(await db.lessonAttempts.count()).toBe(1);

    const restoredTake = await db.speakingTakes.get('take_01');
    expect(restoredTake?.durationSec).toBe(85);
    expect(restoredTake?.pinned).toBe(true);
    expect(restoredTake?.transcript).toContain('public library');
    const restoredBuf = new Uint8Array(await restoredTake!.blob!.arrayBuffer());
    expect(Array.from(restoredBuf)).toEqual(Array.from(audioBytes));
  });

  it('rejects legacy V5/V4/V32 sync codes and schemaVersion != 7 with clear message and zero DB writes', async () => {
    await expect(importProgressFromCodeOrJson('IELTS_PILOT_V5:eyJzY2hlbWFWZXJzaW9uIjoiNS4wIn0=')).rejects.toThrow(
      '该备份来自旧版本，V7 不再支持'
    );
    await expect(importProgressFromCodeOrJson('IELTS_PILOT_V32:e30=')).rejects.toThrow(
      '该备份来自旧版本，V7 不再支持'
    );
    await expect(
      importProgressFromCodeOrJson(JSON.stringify({ schemaVersion: '5.0', exportedAt: 123, fsrsCards: [] }))
    ).rejects.toThrow('该备份来自旧版本，V7 不再支持');

    expect(await db.fsrsCards.count()).toBe(0);
  });

  it('cleanly rejects 10 distinct corrupted / malformed inputs without writing partial data', async () => {
    const validBase = {
      schemaVersion: 7,
      format: 'sync_code',
      exportedAt: 1700000000000,
      fsrsCards: [],
      reviewLogs: [],
      itemProgress: [],
      dailyActivity: [],
      mistakeLedger: [],
      writingDrafts: [],
      studyPlans: [],
    };

    const tenCorruptedInputs: string[] = [
      // 1. Empty string
      '   ',
      // 2. Truncated JSON mid-field
      '{"schemaVersion": 7, "exportedAt": 170000, "fsrsCards": [{"cardId": "c1"',
      // 3. Root is array instead of object
      '[{"schemaVersion": 7}]',
      // 4. Missing required table fsrsCards
      JSON.stringify({ ...validBase, fsrsCards: undefined }),
      // 5. Wrong type on exportedAt (string instead of number)
      JSON.stringify({ ...validBase, exportedAt: 'not-a-timestamp' }),
      // 6. Invalid cardKind enum inside fsrsCards
      JSON.stringify({
        ...validBase,
        fsrsCards: [
          {
            cardId: 'c1',
            itemId: 'i1',
            source: 's',
            snapshot: { word: 'w', cardKind: 'unknown_kind', prompt: 'p', answers: ['a'] },
            due: 1,
            stability: 1,
            difficulty: 1,
            elapsed_days: 0,
            scheduled_days: 0,
            learning_steps: 0,
            reps: 0,
            lapses: 0,
            state: 0,
          },
        ],
      }),
      // 7. Invalid reviewLog rating (9 instead of 1|2|3|4)
      JSON.stringify({
        ...validBase,
        reviewLogs: [{ eventId: 'e1', cardId: 'c1', rating: 9, clientTs: 1, synced: 0 }],
      }),
      // 8. Malformed dailyActivity dayKey format
      JSON.stringify({
        ...validBase,
        dailyActivity: [
          { dayKey: '12/24/2026', reviewsCount: 1, listeningCount: 0, readingCount: 0, outputCount: 0, completedSteps: [] },
        ],
      }),
      // 9. Corrupted Base64 after IELTS_PILOT_V7: prefix
      'IELTS_PILOT_V7:%%%NOT_BASE64%%%',
      // 10. LessonProgress stars out of range (5 stars)
      JSON.stringify({
        ...validBase,
        lessonProgress: [
          {
            lessonId: 'L1.1',
            stageId: 'stage_1',
            status: 'completed',
            stars: 5,
            completedSteps: 4,
            enrolledVocabCount: 5,
            updatedAt: 1,
          },
        ],
      }),
    ];

    expect(tenCorruptedInputs.length).toBe(10);
    for (const bad of tenCorruptedInputs) {
      await expect(importProgressFromCodeOrJson(bad)).rejects.toThrow();
    }

    // Verify ZERO partial writes occurred
    expect(await db.fsrsCards.count()).toBe(0);
    expect(await db.reviewLogs.count()).toBe(0);
    expect(await db.lessonProgress.count()).toBe(0);
  });

  it('triggers size-limit take selection flow when estimated backup exceeds maxBytes', async () => {
    const bigPayload = new Uint8Array(600 * 1024); // 600 KB
    await db.speakingTakes.bulkPut([
      {
        takeId: 'take_pinned',
        topicId: 'sp_1',
        slotKey: 'part2',
        blob: new Blob([bigPayload], { type: 'audio/webm' }),
        mimeType: 'audio/webm',
        durationSec: 100,
        recordedAt: 1000,
        pinned: true,
      },
      {
        takeId: 'take_extra',
        topicId: 'sp_1',
        slotKey: 'part2',
        blob: new Blob([bigPayload], { type: 'audio/webm' }),
        mimeType: 'audio/webm',
        durationSec: 100,
        recordedAt: 2000,
        pinned: false,
      },
    ]);

    // Set maxBytes to 1.2 MB so 2 x ~820KB base64 exceeds limit
    const est = await estimateFullBackupSize(1.2 * 1024 * 1024);
    expect(est.exceedsLimit).toBe(true);
    expect(est.candidateTakes.length).toBe(2);

    // Unfiltered export above maxBytes throws BACKUP_SIZE_EXCEEDED
    await expect(exportFullBackupFileBlob({ maxBytes: 1.2 * 1024 * 1024 })).rejects.toThrow(
      /BACKUP_SIZE_EXCEEDED/
    );

    // Selecting only the pinned take succeeds cleanly!
    const selective = await exportFullBackupFileBlob({
      selectedTakeIds: new Set(['take_pinned']),
      maxBytes: 1.2 * 1024 * 1024,
    });
    expect(selective.snapshot.speakingTakes.map((t) => t.takeId)).toEqual(['take_pinned']);
  });
});
