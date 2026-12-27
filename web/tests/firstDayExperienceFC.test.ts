import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it } from 'vitest';
import { applyCatExemptionsToAtoms, db } from '../src/db/db';
import { buildDirectStartCatProfileV8 } from '../src/engine/catPlacementEngine';
import {
  evaluateFirstDaySuppression,
  getEndOfTomorrowTimestamp,
  isWithinFirstDayTomorrowPreviewWindow,
  resolveEffectiveOnboardingStage,
} from '../src/engine/firstDayFlow';
import { buildDailyReminderIcs, parseIcsBasic } from '../src/engine/icsReminder';
import { FirstDayExperience } from '../src/features/onboarding/FirstDayExperience';
import type { UserProfileRecord } from '../src/types/pack';
import type { V8Manifest } from '../src/types/v8';

const PACKS_V8_DIR = path.resolve(__dirname, '../public/packs/v8');

function readManifestV8(): V8Manifest {
  return JSON.parse(fs.readFileSync(path.join(PACKS_V8_DIR, 'manifest.json'), 'utf-8')) as V8Manifest;
}

async function seedFreshProfileV8(): Promise<UserProfileRecord> {
  const prof: UserProfileRecord = {
    id: 'singleton',
    targetLevel: 'ielts_65_70',
    pureEnglishMode: false,
    dailyMinutes: 30,
    defaultSpeed: 1.2,
    accent: 'en-GB',
    importedPacks: [],
    streakDays: 0,
    lastActiveDayKey: '2026-12-26',
    onboardingStage: 'welcome',
    onboardingDone: false,
    reminderTime: '20:00',
    postOnboardingOpens: 0,
  };
  await db.profile.put(prof);
  return prof;
}

describe('V8 <= 8-Minute First-Day Experience, CAT Atom Exemptions, Suppression & .ics', () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
  });

  it('fresh DB V8 flow: welcome -> placement -> CAT exempt_by_cat -> first_try -> done & 24h tomorrow window', async () => {
    const manifest = readManifestV8();
    const prof = await seedFreshProfileV8();

    expect(resolveEffectiveOnboardingStage(prof)).toBe('welcome');

    await db.profile.update('singleton', {
      targetLevel: 'rehab_55',
      dailyMinutes: 30,
      reminderTime: '20:30',
      onboardingStage: 'placement',
    });

    const directCat = buildDirectStartCatProfileV8();
    expect(directCat.mode).toBe('direct_start');
    expect(directCat.exemptedAtomIds).toEqual([]);

    // Applying B2-level CAT exemptions writes exempt_by_cat to atomProgress
    const exempted = await applyCatExemptionsToAtoms(
      { vocab: 3, grammar: 3, listening: 3, logic: 3 },
      manifest.clinicAtomRegistry
    );
    expect(exempted.length).toBeGreaterThan(0);
    const atomRec = await db.atomProgress.get(exempted[0]);
    expect(atomRec?.status).toBe('exempt_by_cat');

    const completedAt = Date.now();
    await db.profile.update('singleton', {
      onboardingStage: 'done',
      onboardingDone: true,
      postOnboardingOpens: 0,
      firstDayTrialDone: true,
      firstDayCompletedAt: completedAt,
    });
    const doneProf = (await db.profile.get('singleton'))!;
    expect(doneProf.onboardingStage).toBe('done');
    expect(isWithinFirstDayTomorrowPreviewWindow(doneProf, completedAt + 3600_000)).toBe(true);
    expect(isWithinFirstDayTomorrowPreviewWindow(doneProf, completedAt + 25 * 3600_000)).toBe(false);
    expect(getEndOfTomorrowTimestamp(completedAt)).toBeGreaterThan(completedAt + 24 * 3600_000);
  });

  it('renders V8 Welcome (3-way target + pureEnglishMode + 15/30/60/90) and Completion screens with zero jargon', async () => {
    const manifest = readManifestV8();
    const prof = await seedFreshProfileV8();

    const welcomeHtml = renderToStaticMarkup(
      React.createElement(FirstDayExperience, {
        profile: prof,
        manifest,
        onFinishedOnboarding: async () => {},
        onNotify: () => {},
      })
    );
    expect(welcomeHtml).toContain('15 分钟');
    expect(welcomeHtml).toContain('30 分钟');
    expect(welcomeHtml).toContain('60 分钟');
    expect(welcomeHtml).toContain('90 分钟');
    expect(welcomeHtml).toContain('暂不备考 / 纯英语模式');
    expect(welcomeHtml).toContain('跳过引导');
    expect(welcomeHtml).toContain('FSRS 动态遗忘曲线：只复快忘的词');
    expect(welcomeHtml).toContain('防透题主动回忆：真记住不假会');
    expect(welcomeHtml).toContain('纯本地离线零付费：进度录音全归你');
    expect(welcomeHtml).toContain('30 秒了解学习原理');
    expect(welcomeHtml).not.toMatch(/CEFR|arena|3★/i);

    const completeHtml = renderToStaticMarkup(
      React.createElement(FirstDayExperience, {
        profile: {
          ...prof,
          onboardingStage: 'first_try',
          firstDayTrialDone: true,
        },
        manifest,
        onFinishedOnboarding: async () => {},
        onNotify: () => {},
      })
    );
    expect(completeHtml).toContain('日历提醒 (.ics)');
    expect(completeHtml).not.toMatch(/FSRS|CEFR|arena|3★/i);
  });

  it('suppresses iPad install banner before completion & on opens=0, unlocks at opens>=1', () => {
    for (const st of ['welcome', 'placement', 'first_try'] as const) {
      const sup = evaluateFirstDaySuppression({
        onboardingStage: st,
        onboardingDone: false,
        postOnboardingOpens: 0,
      });
      expect(sup.isCompleted).toBe(false);
      expect(sup.allowInstallBanner).toBe(false);
      expect(sup.allowBackupReminder).toBe(false);
    }

    const sameSessionAfterDone = evaluateFirstDaySuppression({
      onboardingStage: 'done',
      onboardingDone: true,
      postOnboardingOpens: 0,
    });
    expect(sameSessionAfterDone.isCompleted).toBe(true);
    expect(sameSessionAfterDone.allowBackupReminder).toBe(true);
    expect(sameSessionAfterDone.allowInstallBanner).toBe(false);

    const nextSessionAfterDone = evaluateFirstDaySuppression({
      onboardingStage: 'done',
      onboardingDone: true,
      postOnboardingOpens: 1,
    });
    expect(nextSessionAfterDone.allowInstallBanner).toBe(true);
  });

  it('generates RFC 5545 75-octet-folded .ics daily reminder containing RRULE:FREQ=DAILY and site link', () => {
    const ics = buildDailyReminderIcs({
      reminderTime: '20:30',
      dailyMinutes: 30,
      siteUrl: 'https://ielts.204514.xyz/',
      nextLessonId: '今日计划',
      now: new Date('2026-12-26T10:00:00Z'),
    });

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
    expect(parsed.dtStart).toMatch(/^\d{8}T203000$/);
  });
});
