import fs from 'node:fs';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { buildPracticeHash, parseHashRoute } from '../src/app/Router';
import { db, generateUuidV7, recordItemOutcome, upsertCorpusPack } from '../src/db/db';
import { pickItems } from '../src/engine/itemPicker';
import {
  buildOrUpdateDailyPlan,
  chooseListeningTagWithRotation,
  summarizeMistakeLedger,
} from '../src/engine/localPlannerL0';
import { CurriculumManifestV6Schema } from '../src/types/curriculum';
import { CorpusPackSchema } from '../src/types/pack';

const PACKS_DIR = path.resolve(__dirname, '../public/packs');

describe('M2 (C1~C7) Learning Closed-Loop, Item Rotation, Mistake Decay, Output Rotation & Hash Router', () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
  });

  it('C2: pickItems prioritizes unseen > mistake >= 2 days > oldest mastered > recent mistake', () => {
    const now = 1_700_000_000_000;
    const pool = [{ itemId: 'mastered_new' }, { itemId: 'mastered_old' }, { itemId: 'err_recent' }, { itemId: 'err_mature' }, { itemId: 'unseen_1' }];
    const map = new Map([
      ['mastered_new', { status: 'mastered' as const, updatedAt: now - 1 * 86400_000 }],
      ['mastered_old', { status: 'mastered' as const, updatedAt: now - 10 * 86400_000 }],
      ['err_recent', { status: 'mistake' as const, updatedAt: now - 6 * 3600_000 }],
      ['err_mature', { status: 'mistake' as const, updatedAt: now - 3 * 86400_000 }],
    ]);

    const picked = pickItems(pool, map, 4, now, 'seed_1');
    expect(picked.map((x) => x.itemId)).toEqual([
      'unseen_1',
      'err_mature',
      'mastered_old',
      'mastered_new',
    ]);
  });

  it('C3: 10 plural errors 29 days ago vs 1 double-consonant error yesterday -> picks double_consonant; deduplicates same-day same-item errors and rotates after 3 days', async () => {
    const now = 1_700_000_000_000;

    // 1) 31-day-old events are completely ignored; 29-day-old 10 events decay below yesterday's 1 event!
    // Wait: 10 * exp(-29/7) = 10 * 0.01587 = 0.1587, while 1 * exp(-1/7) = 0.8668!
    // Also test 30-day-old 10 plural errors (10 * exp(-30/7) = 0.1376) vs yesterday's 1 double_consonant (0.8668)!
    for (let i = 0; i < 10; i++) {
      await db.mistakeLedger.put({
        eventId: `old_${i}`,
        dayKey: '2026-11-01',
        ts: now - 30 * 86400_000 + 1000,
        module: 'listening',
        itemId: `old_item_${i}`, // 10 distinct items 30 days ago
        target: 'books',
        userInput: 'book',
        errorTags: ['plural_omission'],
        deviceType: 'desktop-kb',
        synced: 0,
      });
    }

    // Same item repeated 5 times yesterday only counts ONCE
    for (let r = 0; r < 5; r++) {
      await db.mistakeLedger.put({
        eventId: `yest_${r}`,
        dayKey: '2026-11-30',
        ts: now - 1 * 86400_000,
        module: 'listening',
        itemId: 'same_item_dc',
        target: 'accommodation',
        userInput: 'acommodation',
        errorTags: ['double_consonant'],
        deviceType: 'desktop-kb',
        synced: 0,
      });
    }

    const ledger = await summarizeMistakeLedger(now);
    expect(ledger.counts.double_consonant).toBeCloseTo(Math.exp(-1 / 7), 3);
    expect(ledger.counts.double_consonant).toBeGreaterThan(ledger.counts.plural_omission);

    const picked1 = chooseListeningTagWithRotation({
      availableTags: { plural_trap: 50, double_consonant: 50, academic_core: 50 },
      decayedCounts: ledger.counts,
      recent3DaysTags: [],
      dayKey: '2026-12-01',
    });
    expect(picked1.tag).toBe('double_consonant');

    // After 3 consecutive days of double_consonant, forces switch to 2nd highest!
    const pickedAfter3Days = chooseListeningTagWithRotation({
      availableTags: { plural_trap: 50, double_consonant: 50, academic_core: 50 },
      decayedCounts: ledger.counts,
      recent3DaysTags: ['double_consonant', 'double_consonant', 'double_consonant'],
      dayKey: '2026-12-04',
    });
    expect(pickedAfter3Days.tag).not.toBe('double_consonant');
  });

  it('C1 & C2: 14-day simulation covers >= 20 unique reading passages and >= 4 distinct listening tags, and prioritizes pending exemption quiz', async () => {
    const starterRaw = JSON.parse(fs.readFileSync(path.join(PACKS_DIR, 'starter_public.json'), 'utf-8'));
    const manifestRaw = JSON.parse(fs.readFileSync(path.join(PACKS_DIR, 'v6/manifest.json'), 'utf-8'));
    const starter = CorpusPackSchema.parse(starterRaw);
    const manifest = CurriculumManifestV6Schema.parse(manifestRaw);

    await upsertCorpusPack(starter);

    // First verify pending exemption quiz is dispatched as Main Task #2
    await db.profile.update('singleton', {
      onboardingDone: true,
      roadmap: {
        assessedAt: '2026-12-01T08:00:00Z',
        mode: 'cat_assessed',
        estimatedBand: '5.5-6.5',
        targetBand: '6.5',
        dailyMinutes: 60,
        levels: { vocab: 3, grammar: 3, listening: 3, logic: 3 },
        radarScores: { vocab: 75, grammar: 75, listening: 75, logic: 75 },
        entryStageId: 'stage_3',
        pendingExemptStageIds: ['stage_1', 'stage_2'],
        exemptStageIds: [],
        remainingTotalHours: 140,
        highlightedLessonIds: ['L3.1'],
        weakestDimension: 'logic',
        estimatedWeeksToComplete: 20,
      },
    });

    const exemptPlan = await buildOrUpdateDailyPlan(undefined, {
      now: new Date('2026-12-01T10:00:00+08:00'),
      manifest,
    });
    expect(exemptPlan.playlist[1].module).toBe('exemption_quiz');
    expect(exemptPlan.playlist[1].stageId).toBe('stage_1');
    // Budget check: 60 minutes ±15% -> [51, 69]
    const totalMins60 = exemptPlan.playlist.reduce((s, x) => s + x.estimatedMinutes, 0);
    expect(totalMins60).toBeGreaterThanOrEqual(51);
    expect(totalMins60).toBeLessThanOrEqual(69);

    // Now confirm stage_1 & stage_2 exemptions, set dailyMinutes=90, and simulate 14 days!
    // Across 14 days: 7 days in stage_3 (reading rotation) + 7 days in stage_4 (listening rotation)
    const seenReadingIds = new Set<string>();
    const seenListeningTags = new Set<string>();

    for (let day = 1; day <= 14; day++) {
      const inStage4 = day > 8;
      await db.profile.update('singleton', {
        roadmap: {
          assessedAt: '2026-12-01T08:00:00Z',
          mode: 'cat_assessed',
          estimatedBand: '5.5-6.5',
          targetBand: '6.5',
          dailyMinutes: 90,
          levels: { vocab: 3, grammar: 3, listening: 3, logic: 3 },
          radarScores: { vocab: 75, grammar: 75, listening: 75, logic: 75 },
          entryStageId: inStage4 ? 'stage_4' : 'stage_3',
          pendingExemptStageIds: [],
          exemptStageIds: ['stage_1', 'stage_2'],
          remainingTotalHours: 120,
          highlightedLessonIds: [],
          weakestDimension: inStage4 ? 'listening' : 'logic',
          estimatedWeeksToComplete: 15,
        },
      });

      const simDate = new Date(`2026-12-${String(day + 1).padStart(2, '0')}T10:00:00+08:00`);
      const plan = await buildOrUpdateDailyPlan(undefined, { now: simDate, manifest });

      for (const step of plan.playlist) {
        expect(step.reason).toBeTruthy();
        if (step.module === 'reading' && step.itemIds) {
          for (const id of step.itemIds) {
            seenReadingIds.add(id);
            await recordItemOutcome({
              itemId: id,
              module: 'reading',
              chapterId: step.filterTag || 'tfng',
              isCorrect: true,
            });
          }
        }
        if (step.module === 'listening') {
          if (step.filterTag) seenListeningTags.add(step.filterTag);
          for (const id of step.itemIds || []) {
            await recordItemOutcome({
              itemId: id,
              module: 'listening',
              chapterId: 'scene_accommodation',
              isCorrect: true,
            });
          }
        }
      }

      // Also simulate occasional varied listening mistakes on stage_4 days to exercise tag rotation
      if (inStage4) {
        const rotateErrTags = [
          'plural_omission',
          'double_consonant',
          'slow_reflex',
          'listening_distractor',
          'tfng_overinference',
        ] as const;
        await db.mistakeLedger.put({
          eventId: generateUuidV7(simDate.getTime()),
          dayKey: plan.dayKey,
          ts: simDate.getTime(),
          module: 'listening',
          itemId: `sim_err_${day}`,
          target: 'w',
          userInput: 'x',
          errorTags: [rotateErrTags[day % rotateErrTags.length]],
          deviceType: 'desktop-kb',
          synced: 0,
        });
      }
    }

    expect(seenReadingIds.size).toBeGreaterThanOrEqual(20);
    expect(seenListeningTags.size).toBeGreaterThanOrEqual(4);
  });

  it('C4: Stage 5~6 across 6 consecutive days schedules writing_task1, writing_task2, and speaking at least once each', async () => {
    const manifestRaw = JSON.parse(fs.readFileSync(path.join(PACKS_DIR, 'v6/manifest.json'), 'utf-8'));
    const manifest = CurriculumManifestV6Schema.parse(manifestRaw);

    await db.profile.put({
      id: 'singleton',
      targetPreset: '6.5',
      defaultSpeed: 1.2,
      accent: 'en-GB',
      importedPacks: [],
      streakDays: 0,
      lastActiveDayKey: '2026-12-10',
      onboardingDone: true,
      roadmap: {
        assessedAt: '2026-12-10T08:00:00Z',
        mode: 'cat_assessed',
        estimatedBand: '5.5-6.5',
        targetBand: '7.0',
        dailyMinutes: 90,
        levels: { vocab: 3, grammar: 3, listening: 3, logic: 3 },
        radarScores: { vocab: 75, grammar: 75, listening: 75, logic: 75 },
        entryStageId: 'stage_3',
        pendingExemptStageIds: [],
        exemptStageIds: ['stage_1', 'stage_2'],
        remainingTotalHours: 90,
        highlightedLessonIds: [],
        weakestDimension: 'vocab',
        estimatedWeeksToComplete: 12,
      },
    });

    // Mark stages 3 & 4 completed so current lesson is in stage_5
    for (const l of manifest.lessonIndex) {
      if (l.stageId === 'stage_3' || l.stageId === 'stage_4') {
        await db.lessonProgress.put({
          lessonId: l.lessonId,
          stageId: l.stageId,
          status: 'completed',
          stars: 3,
          completedSteps: 4,
          enrolledVocabCount: 6,
          updatedAt: 1000,
        });
      }
    }

    const seenOutputModes = new Set<string>();
    for (let d = 1; d <= 6; d++) {
      const simNow = new Date(`2026-12-${String(10 + d).padStart(2, '0')}T11:00:00+08:00`);
      const plan = await buildOrUpdateDailyPlan(undefined, { now: simNow, manifest });
      const outStep = plan.playlist.find((s) => s.stepId === 'step_output');
      expect(outStep).toBeDefined();

      if (outStep!.module === 'speaking') {
        seenOutputModes.add('speaking');
        await db.speakingTakes.put({
          takeId: `tk_${d}`,
          topicId: 'sp_01',
          slotKey: 'part2',
          mimeType: 'audio/webm',
          durationSec: 90,
          recordedAt: simNow.getTime(),
        });
      } else {
        const tType = outStep!.filterTag === 'task2' ? 'task2' : 'task1';
        seenOutputModes.add(`writing_${tType}`);
        await db.writingDrafts.put({
          draftId: `dr_${d}`,
          taskType: tType,
          promptTitle: 'Prompt',
          content: 'Essay',
          wordCount: 260,
          updatedAt: simNow.getTime(),
        });
      }
    }

    expect(seenOutputModes.has('writing_task1')).toBe(true);
    expect(seenOutputModes.has('writing_task2')).toBe(true);
    expect(seenOutputModes.has('speaking')).toBe(true);
  });

  it('C7: parses 4+1 domain hash routes, redirects legacy vocab/practice routes, and preserves lessonId', () => {
    expect(parseHashRoute('')).toEqual({ top: 'today' });
    expect(parseHashRoute('#/course')).toEqual({
      top: 'course',
      subTab: 'lessons',
      stageId: undefined,
      lessonId: undefined,
    });
    expect(parseHashRoute('#/course/stage_3/L3.2')).toEqual({
      top: 'course',
      subTab: 'lessons',
      stageId: 'stage_3',
      lessonId: 'L3.2',
    });
    expect(parseHashRoute('#/course/practice')).toEqual({
      top: 'course',
      subTab: 'practice',
    });
    expect(parseHashRoute('#/course/banks')).toEqual({
      top: 'course',
      subTab: 'practice',
    });
    expect(parseHashRoute('#/course/catalog')).toEqual({
      top: 'me',
      section: 'deck',
      deckView: 'catalog',
    });
    expect(parseHashRoute('#/practice/fsrs?lessonId=L1.2&from=course')).toEqual({
      top: 'me',
      section: 'deck',
      deckView: 'review',
      lessonId: 'L1.2',
      from: 'course',
    });
    expect(parseHashRoute('#/explore')).toEqual({ top: 'explore', tab: 'fausa', actId: undefined });
    expect(parseHashRoute('#/explore/vault')).toEqual({
      top: 'explore',
      tab: 'vault',
      actId: undefined,
    });
    expect(parseHashRoute('#/settings/backup')).toEqual({ top: 'settings', tab: 'backup' });
    // Legacy route compatibility redirects
    expect(parseHashRoute('#/me/backup')).toEqual({ top: 'settings', tab: 'backup' });
    expect(parseHashRoute('#/me/catalog')).toEqual({
      top: 'me',
      section: 'deck',
      deckView: 'catalog',
    });
    expect(parseHashRoute('#/explore/catalog')).toEqual({
      top: 'me',
      section: 'deck',
      deckView: 'catalog',
    });
    expect(parseHashRoute('#/explore/overview')).toEqual({ top: 'course', subTab: 'practice' });
    expect(parseHashRoute('#/me/vault')).toEqual({ top: 'explore', tab: 'vault' });

    const hash = buildPracticeHash({
      module: 'reading',
      itemIds: ['r_01', 'r_02'],
      lessonId: 'L3.4',
      from: 'practice',
    });
    expect(hash).toContain('lessonId=L3.4');
    const parsed = parseHashRoute(hash);
    expect(parsed).toEqual({
      top: 'practice',
      module: 'reading',
      itemIds: ['r_01', 'r_02'],
      lessonId: 'L3.4',
      filterTag: undefined,
      from: 'practice',
    });
  });
});
