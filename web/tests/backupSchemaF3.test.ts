import { beforeEach, describe, expect, it } from 'vitest';
import {
  addOrGetFsrsCard,
  applyValidatedBackupV8,
  db,
  estimateFullBackupSize,
  exportCompactMigrationCode,
  exportFullBackupFileBlob,
  importProgressFromCodeOrJson,
  parseAndValidateBackupV8,
  recordAtomProgress,
  recordItemOutcome,
  recordVocabScreening,
} from '../src/db/db';

describe('V8 Backup Round-Trip, 10 Corrupted Payloads, Legacy V7 Rejection & Size Guard', () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
  });

  it('round-trips full V8 backup (speakingTakes audio blobs, atomProgress, vocabScreening, fsrsCards) across DB wipe', async () => {
    await db.profile.put({
      id: 'singleton',
      targetLevel: 'mastery_75_plus',
      pureEnglishMode: false,
      dailyMinutes: 60,
      defaultSpeed: 1.2,
      accent: 'en-GB',
      importedPacks: [
        { packId: 'starter_public', packName: 'Starter', version: '8.0.0-abc', importedAt: 1000 },
      ],
      streakDays: 3,
      lastActiveDayKey: '2026-12-24',
      onboardingDone: true,
      onboardingStage: 'done',
      mutedPlanModules: ['fausa', 'speaking'],
      pinnedPlanModule: 'sentence_builder',
      pinnedAtDayKey: '2026-12-27',
    });

    await addOrGetFsrsCard({
      itemId: 'w_1',
      source: '听写错词',
      cardType: 'spell',
      snapshot: {
        word: 'sustainable',
        cardKind: 'listening_spell',
        prompt: 'adj. 可持续的',
        answers: ['sustainable'],
        mySentence: 'Sustainable transport lowers urban pollution.',
      },
    });
    await addOrGetFsrsCard({
      cardId: 'sb_it_patterns_01',
      itemId: 'sb_it_patterns_01',
      source: '微造句 · 形式主语',
      cardType: 'sentence',
      snapshot: {
        word: 'It is worth doing',
        cardKind: 'sentence_build',
        prompt: '在发送重要邮件前，花两分钟核对一遍是值得的。',
        answers: [
          'It is worth spending two minutes checking an important email before sending it.',
        ],
        requiredPatterns: ['\\bit\\s+(?:is|\'s)\\s+(?:well\\s+)?worth\\s+[a-z]+ing\\b', '\\bemail\\b'],
      },
    });
    await recordItemOutcome({
      itemId: 'lis_1',
      module: 'listening',
      chapterId: 'scene_accommodation',
      isCorrect: true,
    });
    await recordAtomProgress({
      atomId: 'atom:clinic:spell_double_consonant',
      domain: 'clinic',
      score: 90,
      markMastered: true,
    });
    await recordVocabScreening('rv_001', 'rehab', 'known');

    const audioBytes = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    const audioBlob = new Blob([audioBytes], { type: 'audio/webm;codecs=opus' });
    await db.audioBlobs.put({
      mediaId: 'take_01',
      blob: audioBlob,
      mimeType: 'audio/webm;codecs=opus',
      byteSize: audioBytes.byteLength,
      uploadStatus: 'local_only',
      createdAt: 1700000090000,
    });
    await db.speakingTakes.put({
      takeId: 'take_01',
      topicId: 'sp_topic_1',
      slotKey: 'part2',
      mediaId: 'take_01',
      hasLocalBlob: true,
      mimeType: 'audio/webm;codecs=opus',
      durationSec: 85,
      recordedAt: 1700000090000,
      updatedAt: 1700000090000,
      pinned: true,
      transcript: 'I visited a quiet public library last month.',
      vadMetrics: {
        totalDurationSec: 85,
        voicedDurationSec: 68,
        voicedRatio: 0.8,
        pauseCountOver350Ms: 6,
        maxPauseMs: 820,
      },
    });

    // 1) Export full backup file
    const exported = await exportFullBackupFileBlob();
    expect(exported.filename).toMatch(/^ielts-pilot-backup-\d{8}\.json$/);
    const backupJson = await exported.blob.text();

    // Sync code omits audio blobs
    const syncCode = await exportCompactMigrationCode();
    expect(syncCode.startsWith('IELTS_PILOT_V8:')).toBe(true);
    const syncPreview = parseAndValidateBackupV8(syncCode);
    expect(syncPreview.audioTakesCount).toBe(0);
    expect(syncPreview.cardsCount).toBe(2);
    expect(syncPreview.atomsCount).toBe(1);
    expect(syncPreview.screeningCount).toBe(1);

    // 2) Wipe DB completely
    await db.delete();
    await db.open();
    expect(await db.fsrsCards.count()).toBe(0);
    expect(await db.speakingTakes.count()).toBe(0);
    expect(await db.atomProgress.count()).toBe(0);

    // 3) Preview & import full backup file
    const preview = parseAndValidateBackupV8(backupJson);
    expect(preview.cardsCount).toBe(2);
    expect(preview.atomsCount).toBe(1);
    expect(preview.takesCount).toBe(1);

    const res = await applyValidatedBackupV8(preview);
    expect(res.cardsRestored).toBe(2);
    expect(res.atomsRestored).toBe(1);
    expect(res.takesRestored).toBe(1);

    // 4) Deep compare restored rows
    const restoredProf = await db.profile.get('singleton');
    expect(restoredProf?.targetLevel).toBe('mastery_75_plus');
    expect(restoredProf?.mutedPlanModules).toEqual(['fausa', 'speaking']);
    expect(restoredProf?.pinnedPlanModule).toBe('sentence_builder');
    expect(restoredProf?.pinnedAtDayKey).toBe('2026-12-27');
    const restoredSbCard = await db.fsrsCards.get('sentence:sb_it_patterns_01');
    expect(restoredSbCard?.snapshot.requiredPatterns).toEqual([
      '\\bit\\s+(?:is|\'s)\\s+(?:well\\s+)?worth\\s+[a-z]+ing\\b',
      '\\bemail\\b',
    ]);
    const restoredAtom = await db.atomProgress.get('atom:clinic:spell_double_consonant');
    expect(restoredAtom?.status).toBe('mastered');
    const restoredScreen = await db.vocabScreening.get('rv_001');
    expect(restoredScreen?.decision).toBe('known');

    const restoredTake = await db.speakingTakes.get('take_01');
    expect(restoredTake?.durationSec).toBe(85);
    expect(restoredTake?.pinned).toBe(true);
    expect(restoredTake?.hasLocalBlob).toBe(true);
    expect(restoredTake?.vadMetrics?.voicedRatio).toBe(0.8);
    const restoredAudio = await db.audioBlobs.get('take_01');
    expect(restoredAudio).toBeDefined();
    const restoredBuf = new Uint8Array(await restoredAudio!.blob.arrayBuffer());
    expect(Array.from(restoredBuf)).toEqual(Array.from(audioBytes));
  });

  it('rejects legacy V7/V5/V32 sync codes and unsupported schemaVersion with clear message while accepting both v8 and v9', async () => {
    await expect(importProgressFromCodeOrJson('IELTS_PILOT_V7:e30=')).rejects.toThrow(/V8/);
    await expect(
      importProgressFromCodeOrJson('IELTS_PILOT_V5:eyJzY2hlbWFWZXJzaW9uIjoiNS4wIn0=')
    ).rejects.toThrow(/V8/);
    await expect(importProgressFromCodeOrJson('IELTS_PILOT_V32:e30=')).rejects.toThrow(/V8/);
    await expect(
      importProgressFromCodeOrJson(
        JSON.stringify({ schemaVersion: 7, exportedAt: 123, fsrsCards: [] })
      )
    ).rejects.toThrow(/schemaVersion/);

    expect(await db.fsrsCards.count()).toBe(0);

    // Both schemaVersion 8 and 9 with open namespaced ErrorTags validate cleanly
    const v8Preview = parseAndValidateBackupV8(
      JSON.stringify({
        schemaVersion: 8,
        exportedAt: 1700000000000,
        fsrsCards: [],
        mistakeLedger: [
          {
            eventId: 'ev_v8_1',
            dayKey: '2026-12-28',
            ts: 1700000000000,
            module: 'listening',
            itemId: 'lis_1',
            target: 'accommodation',
            userInput: 'acommodation',
            errorTags: ['double_consonant', 'core:spelling_geminate'],
            atomIds: [],
            deviceType: 'desktop-kb',
            synced: 0,
          },
        ],
      })
    );
    expect(v8Preview.schemaVersion).toBe(8);

    const v9Preview = parseAndValidateBackupV8(
      JSON.stringify({
        schemaVersion: 9,
        exportedAt: 1700000005000,
        fsrsCards: [],
        mistakeLedger: [
          {
            eventId: 'ev_v9_1',
            dayKey: '2026-12-29',
            ts: 1700000005000,
            trackId: 'cet4',
            module: 'reading',
            itemId: 'cet4_bc_01',
            target: 'sustainable',
            userInput: 'sustain',
            errorTags: ['cet4:banked_pos'],
            atomIds: [],
            deviceType: 'desktop-kb',
            synced: 0,
          },
        ],
      })
    );
    expect(v9Preview.schemaVersion).toBe(9);
  });

  it('cleanly rejects 10 distinct corrupted / malformed inputs without writing partial data', async () => {
    const validBase = {
      schemaVersion: 8,
      exportedAt: 1700000000000,
      fsrsCards: [],
      reviewLogs: [],
      itemProgress: [],
      dailyActivity: [],
      mistakeLedger: [],
      atomProgress: [],
      vocabScreening: [],
      writingDrafts: [],
      speakingSessions: [],
      speakingTakes: [],
      resourceBookmarks: [],
    };

    const tenCorruptedInputs: string[] = [
      '   ',
      '{"schemaVersion": 8, "exportedAt": 170000, "fsrsCards": [{"cardId": "c1"',
      '[{"schemaVersion": 8}]',
      JSON.stringify({ ...validBase, fsrsCards: undefined }),
      JSON.stringify({ ...validBase, exportedAt: 'not-a-timestamp' }),
      JSON.stringify({
        ...validBase,
        fsrsCards: [
          {
            cardId: 'vocab:c1',
            itemId: 'i1',
            source: 's',
            cardType: 'unknown_type',
            snapshot: { word: 'w', cardKind: 'reading_synonym', prompt: 'p', answers: ['a'] },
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
      JSON.stringify({
        ...validBase,
        reviewLogs: [{ eventId: 'e1', cardId: 'c1', rating: 9, clientTs: 1, synced: 0 }],
      }),
      JSON.stringify({
        ...validBase,
        dailyActivity: [
          {
            dayKey: 12345,
            reviewsCount: 1,
            listeningCount: 0,
            readingCount: 0,
            outputCount: 0,
            completedSteps: [],
          },
        ],
      }),
      'IELTS_PILOT_V8:%%%NOT_BASE64%%%',
      JSON.stringify({
        ...validBase,
        atomProgress: [
          {
            atomId: 'atom:clinic:x',
            domain: 'clinic',
            status: 'invalid_status',
            attempts: 1,
            bestAccuracy: 1,
            updatedAt: 1,
          },
        ],
      }),
    ];

    expect(tenCorruptedInputs.length).toBe(10);
    for (const bad of tenCorruptedInputs) {
      await expect(importProgressFromCodeOrJson(bad)).rejects.toThrow();
    }

    expect(await db.fsrsCards.count()).toBe(0);
    expect(await db.reviewLogs.count()).toBe(0);
    expect(await db.atomProgress.count()).toBe(0);
  });

  it('triggers size-limit take selection flow when estimated backup exceeds maxBytes', async () => {
    const bigPayload = new Uint8Array(600 * 1024);
    const bigBlob = new Blob([bigPayload], { type: 'audio/webm' });
    await db.audioBlobs.bulkPut([
      {
        mediaId: 'take_pinned',
        blob: bigBlob,
        mimeType: 'audio/webm',
        byteSize: bigPayload.byteLength,
        uploadStatus: 'local_only',
        createdAt: 1000,
      },
      {
        mediaId: 'take_extra',
        blob: bigBlob,
        mimeType: 'audio/webm',
        byteSize: bigPayload.byteLength,
        uploadStatus: 'local_only',
        createdAt: 2000,
      },
    ]);
    await db.speakingTakes.bulkPut([
      {
        takeId: 'take_pinned',
        topicId: 'sp_1',
        slotKey: 'part2',
        mediaId: 'take_pinned',
        hasLocalBlob: true,
        mimeType: 'audio/webm',
        durationSec: 100,
        recordedAt: 1000,
        updatedAt: 1000,
        pinned: true,
      },
      {
        takeId: 'take_extra',
        topicId: 'sp_1',
        slotKey: 'part2',
        mediaId: 'take_extra',
        hasLocalBlob: true,
        mimeType: 'audio/webm',
        durationSec: 100,
        recordedAt: 2000,
        updatedAt: 2000,
        pinned: false,
      },
    ]);

    const est = await estimateFullBackupSize(1.2 * 1024 * 1024);
    expect(est.exceedsLimit).toBe(true);
    expect(est.candidateTakes.length).toBe(2);

    await expect(exportFullBackupFileBlob({ maxBytes: 1.2 * 1024 * 1024 })).rejects.toThrow(
      /BACKUP_SIZE_EXCEEDED/
    );

    const selective = await exportFullBackupFileBlob({
      selectedTakeIds: new Set(['take_pinned']),
      maxBytes: 1.2 * 1024 * 1024,
    });
    expect(selective.snapshot.speakingTakes.map((t) => t.takeId)).toEqual(['take_pinned']);
  });
});
