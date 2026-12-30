// @vitest-environment happy-dom
import fs from 'node:fs';
import path from 'node:path';
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { applyCatExemptionsToAtoms, db } from '../src/db/db';
import { buildDirectStartCatProfileV8 } from '../src/engine/catPlacementEngine';
import {
  evaluateFirstDaySuppression,
  getEndOfTomorrowTimestamp,
  isWithinFirstDayTomorrowPreviewWindow,
  resolveEffectiveOnboardingStage,
} from '../src/engine/firstDayFlow';
import { buildDailyReminderIcs, parseIcsBasic } from '../src/engine/icsReminder';
import { markWordLookupUsed } from '../src/engine/wordLookup';
import {
  DAY1_MISSION_DISMISSED_KEY,
  DAY1_MISSION_REPLAY_KEY,
  DAY1_MISSION_UPDATE_EVENT,
  Day1MissionStrip,
  GUIDE_VISITED_STORAGE_KEY,
} from '../src/features/onboarding/Day1MissionStrip';
import { FirstDayExperience } from '../src/features/onboarding/FirstDayExperience';
import type { UserProfileRecord } from '../src/types/pack';
import type { V8Manifest } from '../src/types/v8';

const PACKS_V8_DIR = path.resolve(__dirname, '../public/packs/v8');

function readManifestV8(): V8Manifest {
  return JSON.parse(
    fs.readFileSync(path.join(PACKS_V8_DIR, 'manifest.json'), 'utf-8')
  ) as V8Manifest;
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

async function flushUi(ticks = 4): Promise<void> {
  for (let i = 0; i < ticks; i++) {
    await act(async () => {
      await new Promise((r) => setTimeout(r, 15));
    });
  }
}

describe('V9 4-Step First-Day Experience, Day1MissionStrip, CAT Exemptions, Suppression & .ics', () => {
  let host: HTMLDivElement | null = null;
  let root: Root | null = null;

  beforeEach(async () => {
    (
      globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }
    ).IS_REACT_ACT_ENVIRONMENT = true;
    localStorage.clear();
    sessionStorage.clear();
    await db.delete();
    await db.open();
    host = document.createElement('div');
    document.body.appendChild(host);
  });

  afterEach(async () => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    if (root) {
      await act(async () => {
        root!.unmount();
      });
      root = null;
    }
    if (host) {
      host.remove();
      host = null;
    }
  });

  it('fresh DB V8/V9 flow: welcome -> placement -> CAT exempt_by_cat -> first_try -> done & 24h tomorrow window', async () => {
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
    expect(
      isWithinFirstDayTomorrowPreviewWindow(doneProf, completedAt + 3600_000)
    ).toBe(true);
    expect(
      isWithinFirstDayTomorrowPreviewWindow(
        doneProf,
        completedAt + 25 * 3600_000
      )
    ).toBe(false);
    expect(getEndOfTomorrowTimestamp(completedAt)).toBeGreaterThan(
      completedAt + 24 * 3600_000
    );
  });

  it('renders V9 Welcome (English Pilot + 4 tracks + <details> fine-tuning, no redundant pureEnglish toggle) & Step 4 Completion with zero jargon', async () => {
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
    expect(welcomeHtml).toContain('English Pilot · 领航英语');
    expect(welcomeHtml).toContain('跳过引导');
    expect(welcomeHtml).toContain('雅思实战');
    expect(welcomeHtml).toContain('四级实战');
    expect(welcomeHtml).toContain('六级实战');
    expect(welcomeHtml).toContain('综合实战');
    expect(welcomeHtml).toContain('日常与职场 · 无考期');
    expect(welcomeHtml).toContain('15 分钟');
    expect(welcomeHtml).toContain('30 分钟');
    expect(welcomeHtml).toContain('60 分钟');
    expect(welcomeHtml).toContain('90 分钟');
    expect(welcomeHtml).not.toContain('暂不备考 / 纯英语模式');
    expect(welcomeHtml).not.toContain('data-onboarding-pure-english-toggle');
    expect(welcomeHtml).toContain('data-onboarding-advanced-details="true"');
    expect(welcomeHtml).toContain(
      '微调目标分、考期与提醒时间（可选，已按推荐设好）'
    );
    expect(welcomeHtml).toContain('四标尺共享词库：换考不重背');
    expect(welcomeHtml).toContain('防透题动态抗遗忘：只复快忘的词');
    expect(welcomeHtml).toContain('离线免费可用：登录免 Key 享 AI 考官');
    expect(welcomeHtml).toContain('30 秒了解学习原理');
    expect(welcomeHtml).not.toMatch(/FSRS|CEFR|arena|3★/i);

    // Also verify `general` track Welcome screen contains zero CEFR/FSRS/arena/3★ jargon
    const welcomeGeneralHtml = renderToStaticMarkup(
      React.createElement(FirstDayExperience, {
        profile: {
          ...prof,
          activeTrackId: 'general',
          pureEnglishMode: true,
        },
        manifest,
        onFinishedOnboarding: async () => {},
        onNotify: () => {},
      })
    );
    expect(welcomeGeneralHtml).not.toMatch(/FSRS|CEFR|arena|3★/i);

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
    expect(completeHtml).toContain('以后每天只需这 3 步');
    expect(completeHtml).toContain(
      '1. 先去「复习库」清空到期词卡（3~5 分钟）'
    );
    expect(completeHtml).toContain(
      '2. 在「今天」完成 1 个整块主任务（≥15 分钟）'
    );
    expect(completeHtml).toContain(
      '3. 阅读随时双击查词，练完口语/写作唤起 AI 精批'
    );
    expect(completeHtml).toContain('开启今日学习 →');
    expect(completeHtml).toContain(
      '10 秒登录云账号（开启多端同步与免 Key 官方 AI）'
    );
    expect(completeHtml).toContain('data-onboarding-open-quick-auth="true"');
    expect(completeHtml).toContain('日历提醒 (.ics)');
    expect(completeHtml).not.toMatch(/FSRS|CEFR|arena|3★/i);
  });

  it('Step 2 self-start capsules write baseCefr (A2/B1/B2/C1), dimension levels (1..4), exempt_by_cat atoms, and advance to first_try', async () => {
    const manifest = readManifestV8();
    const expectedTiers = [
      { cefr: 'A2', level: 1, label: '零基础恢复' },
      { cefr: 'B1', level: 2, label: '四级相当基础' },
      { cefr: 'B2', level: 3, label: '六级或雅思 6.0 基础' },
      { cefr: 'C1', level: 4, label: '高阶流利进阶' },
    ] as const;

    root = createRoot(host!);

    for (const tier of expectedTiers) {
      await db.atomProgress.clear();
      const baseProf: UserProfileRecord = {
        ...(await seedFreshProfileV8()),
        onboardingStage: 'placement',
      };
      await db.profile.put(baseProf);

      await act(async () => {
        root!.render(
          React.createElement(FirstDayExperience, {
            profile: baseProf,
            manifest,
            onFinishedOnboarding: async () => {},
            onNotify: () => {},
          })
        );
      });
      await flushUi(2);

      expect(host!.textContent).toContain(
        '开始 3 分钟自适应水平测试（推荐 · 自动免修已掌握基础）'
      );
      expect(host!.textContent).toContain(
        '我清楚自己的基础，选个起点直接开始'
      );

      const selfBtn = host!.querySelector(
        `[data-onboarding-self-start="${tier.cefr}"]`
      ) as HTMLButtonElement | null;
      expect(selfBtn).not.toBeNull();
      expect(selfBtn?.textContent).toContain(tier.label);

      await act(async () => {
        selfBtn!.click();
      });
      await flushUi(3);

      const updated = (await db.profile.get('singleton'))!;
      expect(updated.baseCefr).toBe(tier.cefr);
      expect(updated.onboardingStage).toBe('first_try');
      expect(updated.catProfile?.dimLevels).toEqual({
        vocab: tier.level,
        grammar: tier.level,
        listening: tier.level,
        logic: tier.level,
      });

      if (tier.level >= 3) {
        expect(
          updated.catProfile?.exemptedAtomIds.length
        ).toBeGreaterThan(0);
        const firstExempt = await db.atomProgress.get(
          updated.catProfile!.exemptedAtomIds[0]
        );
        expect(firstExempt?.status).toBe('exempt_by_cat');
      }
    }
  });

  it('Step 3 word screener shows review counter and +1 bounce feedback badge on forgot decision', async () => {
    const manifest = readManifestV8();
    const prof = await seedFreshProfileV8();
    await db.readingVocabItems.bulkPut([
      {
        itemId: 'rv_test_1',
        tier: 'reading_vocab',
        ladderTier: 'rehab',
        chapterId: 'rv_ngsl_a2_01',
        chapterTitle: 'Core A2',
        word: 'maintain',
        phonetic: '/meɪnˈteɪn/',
        pos: 'v.',
        zh: '维持；保持',
        ieltsFocus: false,
        exampleEn: 'Maintain a steady study pace.',
        exampleZh: '保持稳定的学习节奏。',
      },
      {
        itemId: 'rv_test_2',
        tier: 'reading_vocab',
        ladderTier: 'rehab',
        chapterId: 'rv_ngsl_a2_01',
        chapterTitle: 'Core A2',
        word: 'approach',
        phonetic: '/əˈprəʊtʃ/',
        pos: 'n.',
        zh: '方法；途径',
        ieltsFocus: false,
        exampleEn: 'Try a practical approach.',
        exampleZh: '尝试务实的方法。',
      },
      {
        itemId: 'rv_test_3',
        tier: 'reading_vocab',
        ladderTier: 'rehab',
        chapterId: 'rv_ngsl_a2_01',
        chapterTitle: 'Core A2',
        word: 'factor',
        phonetic: '/ˈfæktər/',
        pos: 'n.',
        zh: '因素；要素',
        ieltsFocus: false,
        exampleEn: 'Time is a key factor.',
        exampleZh: '时间是一个关键因素。',
      },
    ]);

    root = createRoot(host!);
    await act(async () => {
      root!.render(
        React.createElement(FirstDayExperience, {
          profile: {
            ...prof,
            onboardingStage: 'first_try',
            firstDayTrialDone: false,
          },
          manifest,
          onFinishedOnboarding: async () => {},
          onNotify: () => {},
        })
      );
    });
    await flushUi(4);

    // Anti-spoiler check: zh meaning must NOT leak before decision
    expect(host!.textContent).toContain('maintain');
    expect(host!.textContent).not.toContain('维持；保持');
    expect(
      host!.querySelector('[data-onboarding-review-counter="true"]')?.textContent
    ).toContain('复习库词卡 0');
    expect(
      host!.querySelector('[data-onboarding-review-plus-one="true"]')
    ).toBeNull();

    const forgotBtn = host!.querySelector(
      '[data-onboarding-word-forgot="true"]'
    ) as HTMLButtonElement;
    await act(async () => {
      forgotBtn.click();
    });
    await flushUi(3);

    expect(
      host!.querySelector('[data-onboarding-review-counter="true"]')?.textContent
    ).toContain('复习库词卡 1');
    const plusOne = host!.querySelector(
      '[data-onboarding-review-plus-one="true"]'
    );
    expect(plusOne).not.toBeNull();
    expect(plusOne?.textContent).toBe('+1');

    // Mark second word known -> undo -> also increments counter and triggers +1 badge
    const knownBtn = host!.querySelector(
      '[data-onboarding-word-known="true"]'
    ) as HTMLButtonElement;
    await act(async () => {
      knownBtn.click();
    });
    await flushUi(2);

    const undoBtn = host!.querySelector(
      '[data-onboarding-undo-known="true"]'
    ) as HTMLButtonElement;
    expect(undoBtn).not.toBeNull();
    await act(async () => {
      undoBtn.click();
    });
    await flushUi(2);

    expect(
      host!.querySelector('[data-onboarding-review-counter="true"]')?.textContent
    ).toContain('复习库词卡 2');
    expect(
      host!.querySelector('[data-onboarding-review-plus-one="true"]')?.textContent
    ).toBe('+1');
  });

  it('Day1MissionStrip enforces 72h gate (zero disturbance for legacy users), auto-checks 3 goals, celebrates 3s, and supports manual dismiss', async () => {
    const baseProf = await seedFreshProfileV8();
    root = createRoot(host!);

    // 1. Legacy user without firstDayCompletedAt -> renders null
    await act(async () => {
      root!.render(
        React.createElement(Day1MissionStrip, {
          profile: { ...baseProf, onboardingDone: true, onboardingStage: 'done' },
          firstTaskCompleted: false,
        })
      );
    });
    await flushUi(2);
    expect(host!.querySelector('[data-day1-mission-strip="true"]')).toBeNull();

    // 2. Older user (>72h since firstDayCompletedAt) -> renders null
    await act(async () => {
      root!.render(
        React.createElement(Day1MissionStrip, {
          profile: {
            ...baseProf,
            onboardingDone: true,
            onboardingStage: 'done',
            firstDayCompletedAt: Date.now() - 73 * 3600_000,
          },
          firstTaskCompleted: false,
        })
      );
    });
    await flushUi(2);
    expect(host!.querySelector('[data-day1-mission-strip="true"]')).toBeNull();

    // 3. Fresh user within 72h -> renders strip and auto-checks all 3 goals
    const freshProf: UserProfileRecord = {
      ...baseProf,
      onboardingDone: true,
      onboardingStage: 'done',
      firstDayCompletedAt: Date.now() - 60_000,
    };
    const onOpenGuide = vi.fn();
    const onOpenQuickAuth = vi.fn();

    await act(async () => {
      root!.render(
        React.createElement(Day1MissionStrip, {
          profile: freshProf,
          firstTaskCompleted: false,
          onOpenGuide,
          onOpenQuickAuth,
        })
      );
    });
    await flushUi(2);

    expect(host!.querySelector('[data-day1-mission-strip="true"]')).not.toBeNull();
    expect(
      host!
        .querySelector('[data-day1-mission-item="first_task"]')
        ?.getAttribute('data-completed')
    ).toBe('false');
    expect(
      host!
        .querySelector('[data-day1-mission-item="word_lookup"]')
        ?.getAttribute('data-completed')
    ).toBe('false');
    expect(
      host!
        .querySelector('[data-day1-mission-item="guide_or_ai"]')
        ?.getAttribute('data-completed')
    ).toBe('false');

    // Quick action buttons on goal #3 fire callbacks
    (
      host!.querySelector('[data-day1-open-guide="true"]') as HTMLButtonElement
    ).click();
    (
      host!.querySelector('[data-day1-open-auth="true"]') as HTMLButtonElement
    ).click();
    expect(onOpenGuide).toHaveBeenCalledTimes(1);
    expect(onOpenQuickAuth).toHaveBeenCalledTimes(1);

    // Trigger word lookup -> goal #2 auto-checks
    await act(async () => {
      markWordLookupUsed();
    });
    expect(
      host!
        .querySelector('[data-day1-mission-item="word_lookup"]')
        ?.getAttribute('data-completed')
    ).toBe('true');

    // Switch to fake timers before completing all 3 goals to verify 3s celebration -> auto-dismiss
    vi.useFakeTimers();

    await act(async () => {
      localStorage.setItem(GUIDE_VISITED_STORAGE_KEY, '1');
      window.dispatchEvent(new CustomEvent(DAY1_MISSION_UPDATE_EVENT));
      root!.render(
        React.createElement(Day1MissionStrip, {
          profile: freshProf,
          firstTaskCompleted: true,
          onOpenGuide,
          onOpenQuickAuth,
        })
      );
    });

    expect(
      host!
        .querySelector('[data-day1-mission-strip="true"]')
        ?.getAttribute('data-day1-mission-celebrating')
    ).toBe('true');

    await act(async () => {
      vi.advanceTimersByTime(3_100);
    });

    expect(localStorage.getItem(DAY1_MISSION_DISMISSED_KEY)).toBe('1');
    expect(host!.querySelector('[data-day1-mission-strip="true"]')).toBeNull();

    vi.useRealTimers();

    // 4. Replay override + manual dismiss button (`×`)
    localStorage.removeItem(DAY1_MISSION_DISMISSED_KEY);
    localStorage.setItem(DAY1_MISSION_REPLAY_KEY, '1');
    localStorage.removeItem(GUIDE_VISITED_STORAGE_KEY);

    await act(async () => {
      window.dispatchEvent(new CustomEvent(DAY1_MISSION_UPDATE_EVENT));
      root!.render(
        React.createElement(Day1MissionStrip, {
          profile: {
            ...baseProf,
            firstDayCompletedAt: Date.now() - 100 * 3600_000,
          },
          firstTaskCompleted: false,
        })
      );
    });
    await flushUi(2);

    const dismissBtn = host!.querySelector(
      '[data-day1-mission-dismiss="true"]'
    ) as HTMLButtonElement | null;
    expect(dismissBtn).not.toBeNull();

    await act(async () => {
      dismissBtn!.click();
    });

    expect(localStorage.getItem(DAY1_MISSION_DISMISSED_KEY)).toBe('1');
    expect(localStorage.getItem(DAY1_MISSION_REPLAY_KEY)).toBeNull();
    expect(host!.querySelector('[data-day1-mission-strip="true"]')).toBeNull();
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
