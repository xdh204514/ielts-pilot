import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  applyRoadmapAndExemptions,
  completeInteractiveLesson,
  db,
  enrollLessonConceptCards,
  migrateLegacyOnboardingProfileIfNeeded,
  recordFirstDayTrialLesson,
} from '../src/db/db';
import { buildZeroBaseDirectRoadmap } from '../src/engine/catPlacementEngine';
import {
  evaluateFirstDaySuppression,
  getEndOfTomorrowTimestamp,
  isWithinFirstDayTomorrowPreviewWindow,
  pickFirstDayLessonId,
  pickTomorrowNextLessonId,
  resolveEffectiveOnboardingStage,
  selectLiteFirstLessonDrills,
} from '../src/engine/firstDayFlow';
import { resolveNextMainLesson } from '../src/engine/localPlannerL0';
import { buildDailyReminderIcs, parseIcsBasic } from '../src/engine/icsReminder';
import { FirstDayExperience } from '../src/features/onboarding/FirstDayExperience';
import type { CurriculumManifestV6, StagePackV6 } from '../src/types/curriculum';
import type { UserProfileRecord } from '../src/types/pack';

const PACKS_V6_DIR = path.resolve(__dirname, '../public/packs/v6');

function readManifest(): CurriculumManifestV6 {
  return JSON.parse(
    fs.readFileSync(path.join(PACKS_V6_DIR, 'manifest.json'), 'utf-8')
  ) as CurriculumManifestV6;
}

function readStagePack(stageNum: number): StagePackV6 {
  return JSON.parse(
    fs.readFileSync(path.join(PACKS_V6_DIR, `stage_${stageNum}.json`), 'utf-8')
  ) as StagePackV6;
}

async function seedFreshProfile(): Promise<UserProfileRecord> {
  const prof: UserProfileRecord = {
    id: 'singleton',
    targetPreset: '6.5',
    defaultSpeed: 1.2,
    accent: 'en-GB',
    importedPacks: [],
    streakDays: 0,
    lastActiveDayKey: '2026-12-26',
    onboardingStage: 'welcome',
    onboardingDone: false,
    dailyGoalMinutes: 30,
    reminderTime: '20:00',
    postOnboardingOpens: 0,
  };
  await db.profile.put(prof);
  return prof;
}

describe('F-C First-Day Experience ("第一次成功", Breakpoint Resume, Suppression & .ics)', () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
  });

  it('F-C #1 & #3: fresh DB full flow (skip placement -> L1.1 lite lesson -> trial 1★ -> done) and normal full completion recalculates stars', async () => {
    const manifest = readManifest();
    const stage1 = readStagePack(1);
    const prof = await seedFreshProfile();

    // Step 1: Welcome -> placement
    expect(resolveEffectiveOnboardingStage(prof)).toBe('welcome');
    await db.profile.update('singleton', {
      dailyGoalMinutes: 15,
      reminderTime: '20:30',
      onboardingStage: 'placement',
    });

    // Step 2: Skip placement -> first lesson MUST be L1.1
    const zeroRoadmap = buildZeroBaseDirectRoadmap({
      targetBand: '6.5',
      dailyMinutes: 30,
      stages: manifest.stages,
      ledger: manifest.studyHoursLedger,
    });
    await applyRoadmapAndExemptions(zeroRoadmap, { preserveOnboardingStage: true });
    const firstLessonId = pickFirstDayLessonId(manifest, zeroRoadmap);
    expect(firstLessonId).toBe('L1.1');

    await db.profile.update('singleton', { firstDayLessonId: firstLessonId });
    const atResult = (await db.profile.get('singleton'))!;
    expect(atResult.onboardingStage).toBe('placement');
    expect(atResult.firstDayLessonId).toBe('L1.1');

    // Step 3: Lite first lesson selects slides[0] + 3 drills strictly ordered: choice -> sentence_builder -> dictation
    await db.profile.update('singleton', { onboardingStage: 'first_lesson' });
    const lesson1 = stage1.lessons.find((l) => l.lessonId === 'L1.1')!;
    const litePlan = selectLiteFirstLessonDrills(lesson1);
    expect(litePlan.slide.slideId).toBe(lesson1.slides[0].slideId);
    expect(litePlan.drills).toHaveLength(3);
    expect(litePlan.drills.map((d) => d.slot)).toEqual([
      'choice',
      'sentence_builder',
      'dictation',
    ]);

    // Step 4: Finishing lite first lesson marks ONLY trialCompleted/trialStar (stars=0, stepsDone=0), NOT completed!
    await recordFirstDayTrialLesson(lesson1);
    const trialProg = await db.lessonProgress.get('L1.1');
    expect(trialProg?.status).toBe('in_progress');
    expect(trialProg?.trialCompleted).toBe(true);
    expect(trialProg?.trialStar).toBe(true);
    expect(trialProg?.stars).toBe(0);
    expect(trialProg?.stepsDone).toBe(0);
    expect(trialProg?.completedSteps).toBe(0);
    const cardsAfterTrial = await db.fsrsCards.toArray();
    expect(cardsAfterTrial.length).toBeGreaterThanOrEqual(1);

    // Calling trial again deduplicates vocab by word (0 new duplicates)
    const repeatTrial = await recordFirstDayTrialLesson(lesson1);
    expect(repeatTrial.enrolledCardsCount).toBe(0);

    // Planner & tomorrow preview MUST keep L1.1 as next main lesson after trial (since status !== 'completed')
    const lpRowsAfterTrial = await db.lessonProgress.toArray();
    const resolvedAfterTrial = resolveNextMainLesson({
      lessonIndex: manifest.lessonIndex,
      lessonProgressRows: lpRowsAfterTrial,
      roadmap: zeroRoadmap,
    });
    expect(resolvedAfterTrial.nextMainLesson?.lessonId).toBe('L1.1');
    expect(
      pickTomorrowNextLessonId(manifest, 'L1.1', lpRowsAfterTrial, zeroRoadmap)
    ).toBe('L1.1');

    // Opening full L1.1 and finishing Step 1 enrolls all 3 concept cards cleanly
    await enrollLessonConceptCards(lesson1);
    const l11Concepts = (await db.fsrsCards.toArray()).filter(
      (c) => c.cardType === 'concept' && c.lessonId === 'L1.1'
    );
    expect(l11Concepts).toHaveLength(3);

    // Step 5: Enter Today -> onboardingStage === 'done', postOnboardingOpens: 0, firstDayCompletedAt set
    const completedAt = Date.now();
    await db.profile.update('singleton', {
      onboardingStage: 'done',
      onboardingDone: true,
      postOnboardingOpens: 0,
      firstDayCompletedAt: completedAt,
    });
    const doneProf = (await db.profile.get('singleton'))!;
    expect(doneProf.onboardingStage).toBe('done');
    expect(doneProf.onboardingDone).toBe(true);
    expect(isWithinFirstDayTomorrowPreviewWindow(doneProf, completedAt + 3600_000)).toBe(true);
    expect(
      isWithinFirstDayTomorrowPreviewWindow(doneProf, completedAt + 25 * 3600_000)
    ).toBe(false);
    expect(getEndOfTomorrowTimestamp(completedAt)).toBeGreaterThan(completedAt + 24 * 3600_000);

    // Completing full L1.1 later recalculates stars normally and clears trialStar, advancing next lesson to L1.2
    await completeInteractiveLesson(lesson1, {
      attemptId: 'full_l11',
      startedAt: Date.now() - 120_000,
      finishedAt: Date.now(),
      stepsDoneMask: 15,
      earnedStars: 2,
      solvedRatio: 0.9,
      solvedSentenceIndices: [3],
      drillResults: [],
    });
    const fullProg = await db.lessonProgress.get('L1.1');
    expect(fullProg?.status).toBe('completed');
    expect(fullProg?.stars).toBe(2);
    expect(fullProg?.trialStar).toBe(false);
    expect(
      pickTomorrowNextLessonId(manifest, 'L1.1', await db.lessonProgress.toArray(), zeroRoadmap)
    ).toBe('L1.2');
  });

  it('F-C #2: resumes from exact breakpoint after mid-flow reload (placement, result, first_lesson, completion)', async () => {
    const manifest = readManifest();
    const prof = await seedFreshProfile();

    // Welcome screen renders without jargon
    const welcomeHtml = renderToStaticMarkup(
      React.createElement(FirstDayExperience, {
        profile: prof,
        curriculum: manifest,
        onFinishedOnboarding: async () => {},
        onNotify: () => {},
      })
    );
    expect(welcomeHtml).toContain('15 分钟');
    expect(welcomeHtml).toContain('30 分钟');
    expect(welcomeHtml).toContain('60 分钟');
    expect(welcomeHtml).toContain('跳过引导');
    expect(welcomeHtml).not.toMatch(/FSRS|CEFR|arena|3★\s*作业/i);

    // Simulated reload at Result breakpoint (`onboardingStage: 'placement'` + `firstDayLessonId: 'L1.1'`)
    const resultHtml = renderToStaticMarkup(
      React.createElement(FirstDayExperience, {
        profile: {
          ...prof,
          onboardingStage: 'placement',
          firstDayLessonId: 'L1.1',
          roadmap: {
            ...buildZeroBaseDirectRoadmap({
              targetBand: '6.5',
              dailyMinutes: 30,
              stages: manifest.stages,
              ledger: manifest.studyHoursLedger,
            }),
            mode: 'cat_assessed',
          },
        },
        curriculum: manifest,
        onFinishedOnboarding: async () => {},
        onNotify: () => {},
      })
    );
    expect(resultHtml).toContain('你的第一课：L1.1（约 8 分钟）');
    expect(resultHtml).not.toContain('已跳过');
    expect(resultHtml).not.toContain('跳过已掌握');
    expect(resultHtml).not.toMatch(/FSRS|CEFR|arena|3★\s*作业/i);

    // Simulated reload at Completion breakpoint (`onboardingStage: 'first_lesson'` + `firstDayTrialDone: true`)
    const completeHtml = renderToStaticMarkup(
      React.createElement(FirstDayExperience, {
        profile: {
          ...prof,
          onboardingStage: 'first_lesson',
          firstDayLessonId: 'L1.1',
          firstDayTrialDone: true,
        },
        curriculum: manifest,
        onFinishedOnboarding: async () => {},
        onNotify: () => {},
      })
    );
    expect(completeHtml).toContain('体验 1★');
    expect(completeHtml).toContain('加到日历提醒');
    expect(completeHtml).toContain('下一课 L1.1');
    expect(completeHtml).not.toMatch(/FSRS|CEFR|arena|3★\s*作业/i);
  });

  it('F-C #4: suppresses iPad install banner before completion & on 1st post-onboarding session (opens=0), unlocks at opens>=1, and migrates legacy profiles', async () => {
    // Before completion (welcome, placement, first_lesson): both strictly suppressed
    for (const st of ['welcome', 'placement', 'first_lesson'] as const) {
      const sup = evaluateFirstDaySuppression({
        onboardingStage: st,
        onboardingDone: false,
        postOnboardingOpens: 0,
      });
      expect(sup.isCompleted).toBe(false);
      expect(sup.allowInstallBanner).toBe(false);
      expect(sup.allowBackupReminder).toBe(false);
    }

    // Same session immediately after finishing/skipping (postOnboardingOpens === 0): install banner STILL suppressed!
    const sameSessionAfterDone = evaluateFirstDaySuppression({
      onboardingStage: 'done',
      onboardingDone: true,
      postOnboardingOpens: 0,
    });
    expect(sameSessionAfterDone.isCompleted).toBe(true);
    expect(sameSessionAfterDone.allowBackupReminder).toBe(true);
    expect(sameSessionAfterDone.allowInstallBanner).toBe(false);

    // Next session (postOnboardingOpens incremented to 1): install banner allowed!
    const nextSessionAfterDone = evaluateFirstDaySuppression({
      onboardingStage: 'done',
      onboardingDone: true,
      postOnboardingOpens: 1,
    });
    expect(nextSessionAfterDone.allowInstallBanner).toBe(true);

    // Legacy user without postOnboardingOpens/onboardingStage but with existing lessonProgress -> migrated to done & opens=1
    await db.profile.put({
      id: 'singleton',
      targetPreset: '6.5',
      defaultSpeed: 1.2,
      accent: 'en-GB',
      importedPacks: [],
      streakDays: 3,
      lastActiveDayKey: '2026-12-25',
    });
    await db.lessonProgress.put({
      lessonId: 'L1.1',
      stageId: 'stage_1',
      status: 'completed',
      stars: 2,
      completedSteps: 4,
      enrolledVocabCount: 5,
      updatedAt: Date.now(),
    });
    const migrated = await migrateLegacyOnboardingProfileIfNeeded();
    expect(migrated).toBe(true);
    const legacyProf = (await db.profile.get('singleton'))!;
    expect(legacyProf.onboardingStage).toBe('done');
    expect(legacyProf.postOnboardingOpens).toBe(1);
    expect(evaluateFirstDaySuppression(legacyProf).allowInstallBanner).toBe(true);
  });

  it('F-C #5: generates RFC 5545 75-octet-folded .ics daily reminder containing RRULE:FREQ=DAILY and site link', () => {
    const ics = buildDailyReminderIcs({
      reminderTime: '20:30',
      dailyMinutes: 30,
      siteUrl: 'https://ielts.204514.xyz/',
      nextLessonId: 'L1.1',
      now: new Date('2026-12-26T10:00:00Z'),
    });

    // Every physical line MUST be <= 75 UTF-8 octets per RFC 5545
    const encoder = new TextEncoder();
    for (const rawLine of ics.split('\r\n')) {
      expect(encoder.encode(rawLine).length).toBeLessThanOrEqual(75);
    }

    const parsed = parseIcsBasic(ics);
    expect(parsed.validCalendar).toBe(true);
    expect(parsed.hasEvent).toBe(true);
    expect(parsed.rrule).toBe('FREQ=DAILY');
    expect(parsed.summary).toContain('30 分钟');
    expect(parsed.description).toContain('https://ielts.204514.xyz/');
    expect(parsed.description).toContain('L1.1');
    expect(parsed.dtStart).toMatch(/^\d{8}T203000$/);
  });

  it('picks first lesson consistent with planner effectiveEntryStage (respecting pendingExemptStageIds)', () => {
    const manifest = readManifest();
    // When stage_1 & stage_2 are confirmed exempt -> L3.1
    const confirmedPicked = pickFirstDayLessonId(manifest, {
      entryStageId: 'stage_3',
      exemptStageIds: ['stage_1', 'stage_2'],
      pendingExemptStageIds: [],
    });
    expect(confirmedPicked).toBe('L3.1');

    // When stage_1 & stage_2 are still PENDING exemption quiz -> effectiveEntryStage is stage_1 -> L1.1!
    const pendingPicked = pickFirstDayLessonId(manifest, {
      entryStageId: 'stage_3',
      exemptStageIds: [],
      pendingExemptStageIds: ['stage_2', 'stage_1'],
    });
    expect(pendingPicked).toBe('L1.1');
  });
});
