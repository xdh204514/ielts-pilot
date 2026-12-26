import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  applyRoadmapAndExemptions,
  completeInteractiveLesson,
  db,
  recordFirstDayTrialLesson,
} from '../src/db/db';
import { buildZeroBaseDirectRoadmap } from '../src/engine/catPlacementEngine';
import {
  evaluateFirstDaySuppression,
  pickFirstDayLessonId,
  pickTomorrowNextLessonId,
  resolveEffectiveOnboardingStage,
  selectLiteFirstLessonDrills,
} from '../src/engine/firstDayFlow';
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
    expect(pickTomorrowNextLessonId(manifest, firstLessonId)).toBe('L1.2');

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

    // Step 4: Finishing lite first lesson marks "已体验" (in_progress + trialStar 1★), NOT completed!
    await recordFirstDayTrialLesson(lesson1);
    const trialProg = await db.lessonProgress.get('L1.1');
    expect(trialProg?.status).toBe('in_progress');
    expect(trialProg?.trialCompleted).toBe(true);
    expect(trialProg?.trialStar).toBe(true);
    expect(trialProg?.stars).toBe(1);
    expect(await db.fsrsCards.count()).toBeGreaterThanOrEqual(1);

    // Step 5: Enter Today -> onboardingStage === 'done'
    await db.profile.update('singleton', {
      onboardingStage: 'done',
      onboardingDone: true,
      postOnboardingOpens: 1,
    });
    const doneProf = (await db.profile.get('singleton'))!;
    expect(doneProf.onboardingStage).toBe('done');
    expect(doneProf.onboardingDone).toBe(true);

    // Completing full L1.1 later recalculates stars normally and clears trialStar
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
        profile: { ...prof, onboardingStage: 'placement', firstDayLessonId: 'L1.1' },
        curriculum: manifest,
        onFinishedOnboarding: async () => {},
        onNotify: () => {},
      })
    );
    expect(resultHtml).toContain('你的第一课：L1.1（约 8 分钟）');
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
    expect(completeHtml).toContain('下一课 L1.2');
    expect(completeHtml).not.toMatch(/FSRS|CEFR|arena|3★\s*作业/i);
  });

  it('F-C #4: suppresses iPad install banner and backup reminder before completion, and unlocks install banner only on 2nd open after done', () => {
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

    // Immediately after completion (1st open): install banner STILL suppressed!
    const firstOpenAfterDone = evaluateFirstDaySuppression({
      onboardingStage: 'done',
      onboardingDone: true,
      postOnboardingOpens: 1,
    });
    expect(firstOpenAfterDone.isCompleted).toBe(true);
    expect(firstOpenAfterDone.allowBackupReminder).toBe(true);
    expect(firstOpenAfterDone.allowInstallBanner).toBe(false);

    // 2nd open after completion: install banner allowed!
    const secondOpenAfterDone = evaluateFirstDaySuppression({
      onboardingStage: 'done',
      onboardingDone: true,
      postOnboardingOpens: 2,
    });
    expect(secondOpenAfterDone.allowInstallBanner).toBe(true);
  });

  it('F-C #5: generates standard parseable .ics daily reminder containing RRULE:FREQ=DAILY and site link', () => {
    const ics = buildDailyReminderIcs({
      reminderTime: '20:30',
      dailyMinutes: 30,
      siteUrl: 'https://ielts.204514.xyz/',
      nextLessonId: 'L1.2',
      now: new Date('2026-12-26T10:00:00Z'),
    });

    const parsed = parseIcsBasic(ics);
    expect(parsed.validCalendar).toBe(true);
    expect(parsed.hasEvent).toBe(true);
    expect(parsed.rrule).toBe('FREQ=DAILY');
    expect(parsed.summary).toContain('30 分钟');
    expect(parsed.description).toContain('https://ielts.204514.xyz/');
    expect(parsed.description).toContain('L1.2');
    expect(parsed.dtStart).toMatch(/^\d{8}T203000$/);
  });

  it('picks first non-exempt lesson when placement exempts earlier stages', () => {
    const manifest = readManifest();
    const picked = pickFirstDayLessonId(manifest, {
      entryStageId: 'stage_3',
      exemptStageIds: ['stage_1', 'stage_2'],
    });
    expect(picked).toBe('L3.1');
  });
});
