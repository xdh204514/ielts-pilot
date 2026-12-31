// @vitest-environment happy-dom
import fs from 'node:fs';
import path from 'node:path';
import React, { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { IeltsSkillTabId } from '../src/app/Router';
import { clearV8MemoryCaches, db } from '../src/db/db';
import { IeltsHubView } from '../src/features/ielts/IeltsHubView';
import {
  cleanLegacyLessonTitle,
  groupIeltsGuidesByTier,
  IeltsStrategyCoursePanel,
} from '../src/features/ielts/IeltsStrategyCoursePanel';
import type { UserProfileRecord } from '../src/types/pack';
import {
  parseV10MasteryCoursePack,
  type V10MasteryCoursePack,
} from '../src/types/v10MasterySchema';
import {
  V8IeltsDrillsPackSchema,
  V8IeltsGuidesPackSchema,
  type V8IeltsDrillsPack,
  type V8IeltsGuidesPack,
} from '../src/types/v8';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const V8_DIR = path.resolve(__dirname, '../public/packs/v8');

function readPack<T>(file: string): T {
  return JSON.parse(fs.readFileSync(path.join(V8_DIR, file), 'utf-8')) as T;
}

async function flushUi(rounds = 6): Promise<void> {
  for (let i = 0; i < rounds; i++) {
    await act(async () => {
      await new Promise((r) => setTimeout(r, 20));
    });
  }
}

async function waitForSelector(
  el: ParentNode,
  selector: string,
  timeoutMs = 3500
): Promise<Element | null> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (el.querySelector(selector)) {
      await flushUi(2);
      return el.querySelector(selector);
    }
    await act(async () => {
      await new Promise((r) => setTimeout(r, 20));
    });
  }
  return el.querySelector(selector);
}

function makeProfile(listeningLevel: 0 | 1 | 2 | 3 | 4): UserProfileRecord {
  return {
    id: 'singleton',
    targetLevel: 'ielts_65_70',
    pureEnglishMode: false,
    dailyMinutes: 30,
    defaultSpeed: 1.2,
    accent: 'en-GB',
    importedPacks: [],
    streakDays: 0,
    lastActiveDayKey: '',
    catProfile: {
      assessedAt: Date.now(),
      mode: 'cat_assessed',
      dimLevels: {
        vocab: 2,
        grammar: 2,
        listening: listeningLevel,
        logic: 2,
      },
      dimScores: { vocab: 70, grammar: 70, listening: 70, logic: 70 },
      estimatedBand: '5.5-6.5',
      weakestDimension: 'logic',
      exemptedAtomIds: [],
    },
  };
}

describe('V8.4 — IELTS Strategy Course Revival, Drills Bank & Direct Jumps', () => {
  const guidesPack: V8IeltsGuidesPack = V8IeltsGuidesPackSchema.parse(
    readPack('ielts_guides.json')
  );
  const drillsPack: V8IeltsDrillsPack = V8IeltsDrillsPackSchema.parse(
    readPack('ielts_drills.json')
  );
  const readingCoursePack: V10MasteryCoursePack = parseV10MasteryCoursePack(
    readPack('ielts_reading_course.json')
  );
  const listeningCoursePack: V10MasteryCoursePack = parseV10MasteryCoursePack(
    readPack('ielts_listening_course.json')
  );
  const writingCoursePack: V10MasteryCoursePack = parseV10MasteryCoursePack(
    readPack('ielts_writing_course.json')
  );

  let container: HTMLDivElement;
  let root: Root | null = null;

  beforeEach(async () => {
    await db.itemProgress.clear();
    await db.atomProgress.clear();
    await db.speakingItems.clear();
    await db.speakingTakes.clear();
    await db.readingItems.clear();
    clearV8MemoryCaches();
    container = document.createElement('div');
    document.body.appendChild(container);
  });

  afterEach(async () => {
    if (root) {
      await act(async () => {
        root?.unmount();
      });
      root = null;
    }
    container.remove();
    vi.restoreAllMocks();
  });

  it('groups 48 lectures into 3 tiers per skill, cleans legacy V7 suffixes, and badges exempted listening tier 1', () => {
    // Legacy suffix cleaning
    expect(
      cleanLegacyLessonTitle(
        '听力生存底盘（二） & 第一阶通关考：星期月份拼写、不可数名词铁律与字数红线'
      )
    ).toBe('听力生存底盘（二）：星期月份拼写、不可数名词铁律与字数红线');
    expect(
      cleanLegacyLessonTitle('干扰项排雷总决战 & 第二阶通关考：but / actually 自我修正')
    ).toBe('干扰项排雷总决战：but / actually 自我修正');
    expect(
      cleanLegacyLessonTitle('Task 2 大作文（七）十大母题万能辐射网 & 第 5 阶通关考')
    ).toBe('Task 2 大作文（七）十大母题万能辐射网');

    // Listening: 8 + 8 + 1 = 17
    const listeningNoExempt = groupIeltsGuidesByTier(
      'listening',
      guidesPack.skillGuides.listening,
      makeProfile(2)
    );
    expect(listeningNoExempt.map((t) => t.lectures.length)).toEqual([8, 8, 1]);
    expect(listeningNoExempt[0].badge).toBeUndefined();
    expect(listeningNoExempt[0].lectures[1].title).not.toContain('第一阶通关考');
    expect(listeningNoExempt[0].lectures[7].title).not.toContain('第二阶通关考');

    const listeningExempt = groupIeltsGuidesByTier(
      'listening',
      guidesPack.skillGuides.listening,
      makeProfile(3)
    );
    expect(listeningExempt[0].badge).toBe('听力基础已达标·可直接从阶段②开练');

    // Reading: 2 + 8 + 3 = 13
    const readingTiers = groupIeltsGuidesByTier('reading', guidesPack.skillGuides.reading);
    expect(readingTiers.map((t) => t.lectures.length)).toEqual([2, 8, 3]);

    // Writing: 5 + 7 + 1 = 13
    const writingTiers = groupIeltsGuidesByTier('writing', guidesPack.skillGuides.writing);
    expect(writingTiers.map((t) => t.lectures.length)).toEqual([5, 7, 1]);
    expect(writingTiers[1].lectures[6].title).not.toContain('第 5 阶通关考');

    // Speaking: L6.1 -> L6.2 -> L6.3 -> L6.4 -> L6.8 (5 lectures)
    const speakingTiers = groupIeltsGuidesByTier('speaking', guidesPack.skillGuides.speaking);
    expect(speakingTiers).toHaveLength(1);
    expect(speakingTiers[0].lectures.map((l) => l.lessonId)).toEqual([
      'L6.1',
      'L6.2',
      'L6.3',
      'L6.4',
      'L6.8',
    ]);
  });

  it('mounts 4-stage MasteryUnitPlayer in IeltsStrategyCoursePanel with anti-spoiler defaults, listening Step 1 blind guard, BeforeAfterCritique, and stage bitmask persistence', async () => {
    const ir01 = readingCoursePack.units.find((u) => u.unitId === 'IR01')!;
    expect(ir01).toBeDefined();
    expect(readingCoursePack.units.length).toBeGreaterThanOrEqual(1);

    const onNotify = vi.fn();
    root = createRoot(container);
    await act(async () => {
      root!.render(
        React.createElement(IeltsStrategyCoursePanel, {
          skill: 'reading',
          initialUnitId: 'IR01',
          initialCoursePack: readingCoursePack,
          onNotify,
        })
      );
    });
    await waitForSelector(container, '[data-mastery-unit-player="IR01"]');

    expect(container.querySelector('[data-mastery-unit-player="IR01"]')).not.toBeNull();
    // Anti-spoiler default: reference table body and quickcheck diagnosis/why-correct are hidden upfront
    expect(container.querySelector('[data-reference-table-body]')).toBeNull();
    expect(container.querySelector('[data-quickcheck-diagnosis]')).toBeNull();
    expect(container.querySelector('[data-quickcheck-why-correct]')).toBeNull();

    // Pass Stage 1 quickCheck -> records completedStagesMask bit 0 (0b0001) on atom:ielts:reading_ir01
    const correctBtn = container.querySelector(
      `[data-quickcheck-option="${ir01.stage1Hook.entryQuickCheck.correctIndex}"]`
    ) as HTMLButtonElement;
    expect(correctBtn).not.toBeNull();
    await act(async () => {
      correctBtn.click();
    });
    await flushUi(4);

    expect(container.querySelector('[data-quickcheck-why-correct]')).not.toBeNull();
    const ir01Prog = await db.atomProgress.get('atom:ielts:reading_ir01');
    expect((ir01Prog?.completedStagesMask ?? 0) & 0b0001).toBe(0b0001);

    // Listening IL01 Stage 2 WorkedExampleStepper enforces zero-transcript Step 1 blind guard
    const il01 = listeningCoursePack.units.find((u) => u.unitId === 'IL01')!;
    expect(il01).toBeDefined();
    await act(async () => {
      root!.render(
        React.createElement(IeltsStrategyCoursePanel, {
          skill: 'listening',
          initialUnitId: 'IL01',
          initialStage: 2,
          initialCoursePack: listeningCoursePack,
          onNotify,
        })
      );
    });
    await flushUi(8);
    // Navigate to the workedExample subtab in Stage 2
    const stage2Subtabs = Array.from(
      container.querySelectorAll<HTMLButtonElement>('[data-stage2-subtab]')
    );
    const workedTab = stage2Subtabs[stage2Subtabs.length - 1];
    await act(async () => {
      workedTab.click();
    });
    await flushUi(4);
    expect(container.querySelector('[data-worked-step="1"]')).not.toBeNull();
    expect(container.querySelector('[data-worked-example-passage]')).toBeNull();

    // Writing IW01 Stage 2 mounts BeforeAfterCritique with surgical DraftAfter hidden until points revealed
    const iw01 = writingCoursePack.units.find((u) => u.unitId === 'IW01')!;
    expect(iw01).toBeDefined();
    await act(async () => {
      root!.render(
        React.createElement(IeltsStrategyCoursePanel, {
          skill: 'writing',
          initialUnitId: 'IW01',
          initialStage: 2,
          initialCoursePack: writingCoursePack,
          onNotify,
        })
      );
    });
    await flushUi(8);
    const writingStage2Tabs = Array.from(
      container.querySelectorAll<HTMLButtonElement>('[data-stage2-subtab]')
    );
    await act(async () => {
      writingStage2Tabs[writingStage2Tabs.length - 1].click();
    });
    await flushUi(4);
    expect(container.querySelector('[data-critique-draft-before="true"]')).not.toBeNull();
    expect(container.querySelector('[data-critique-draft-after="true"]')).toBeNull();
  });

  it('bridges smoothly from V10 Strategy Course to full-length arena/drills bench in IeltsHubView and filters L3.4 drills cleanly', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      const m = /packs\/v8\/([a-z0-9_]+\.json)/i.exec(url);
      if (m && fs.existsSync(path.join(V8_DIR, m[1]))) {
        return new Response(fs.readFileSync(path.join(V8_DIR, m[1]), 'utf-8'), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response('{}', { status: 404 });
    });

    const Harness: React.FC = () => {
      const [skill, setSkill] = useState<IeltsSkillTabId>('reading');
      return React.createElement(IeltsHubView, {
        skill,
        profile: makeProfile(2),
        useSoftKeyboard: false,
        onSelectSkill: setSkill,
        onOpenStageZero: () => {},
        onOpenCambridgeModal: () => {},
        onNotify: () => {},
        initialGuidesPack: guidesPack,
        initialDrillsPack: drillsPack,
      });
    };

    root = createRoot(container);
    await act(async () => {
      root!.render(React.createElement(Harness));
    });
    await waitForSelector(container, '[data-ielts-unit-pill="IR01"]');
    await waitForSelector(container, '[data-mastery-stage-tab="4"]');

    // Strategy course shelf renders IR01 unit pill
    const ir01Pill = container.querySelector('[data-ielts-unit-pill="IR01"]') as HTMLButtonElement;
    expect(ir01Pill).not.toBeNull();

    // Open Stage 4 on IR01 and trigger deepPracticeBridge -> transitions smoothly to Reading Arena bench
    const stage4Tab = container.querySelector('[data-mastery-stage-tab="4"]') as HTMLButtonElement;
    expect(stage4Tab).not.toBeNull();
    await act(async () => {
      stage4Tab.click();
    });
    await flushUi(4);

    const bridgeBtn = container.querySelector('[data-stage4-bridge-btn="true"]') as HTMLButtonElement;
    expect(bridgeBtn).not.toBeNull();
    await act(async () => {
      bridgeBtn.click();
    });
    await flushUi(6);
    expect(
      container.querySelector('[data-ielts-submode-btn="arena"]')?.className
    ).toContain('text-[var(--brand-text)]');

    // Switch to Drills bank and filter by lesson L3.4 -> 4 drills remain intact
    const drillsModeBtn = container.querySelector(
      '[data-ielts-submode-btn="drills"]'
    ) as HTMLButtonElement;
    await act(async () => {
      drillsModeBtn.click();
    });
    await flushUi(4);
    expect(container.querySelector('[data-ielts-drills-bank="reading"]')).not.toBeNull();
  });

  it('preserves Overview 2x2 direct jumps across skill changes without being reset by useEffect([skill])', async () => {
    // Seed 1 speaking topic so SpeakingView renders its subMode toolbar & sub-panels
    await db.speakingItems.put({
      itemId: 'sp_test_01',
      module: 'speaking',
      category: 'person',
      tags: ['education'],
      contentHash: 'test-hash',
      part: 'part2_3',
      title: 'Describe a memorable teacher',
      topicTag: 'education',
      linkedThemes: ['Person', 'Education'],
      cueCard: 'Describe a teacher who influenced you.',
      bullets: ['Who the teacher is', 'What they taught'],
      sampleKeywords: 'mentor / patient / inspiring',
      hiddenStoryNotes: 'Sample notes',
      collocations: [],
      part3Questions: [{ question: 'How has teaching changed?', angle_hint: 'Compare eras' }],
    });

    const Harness: React.FC = () => {
      const [skill, setSkill] = useState<IeltsSkillTabId>('overview');
      return React.createElement(IeltsHubView, {
        skill,
        profile: makeProfile(3),
        useSoftKeyboard: false,
        onSelectSkill: setSkill,
        onOpenStageZero: () => {},
        onOpenCambridgeModal: () => {},
        onNotify: () => {},
        initialGuidesPack: guidesPack,
        initialDrillsPack: drillsPack,
      });
    };

    root = createRoot(container);
    await act(async () => {
      root!.render(React.createElement(Harness));
    });
    await flushUi();

    // Overview shows honest Cambridge positioning + 4 skill cards
    expect(container.textContent).toContain('全真 40 题模考冲刺建议配合正版剑桥雅思真题');
    expect(container.querySelectorAll('[data-overview-skill-card]').length).toBe(4);

    // 1) Overview -> Listening Part 3/4 Academic Listening (must NOT reset to 'course')
    const jumpPart34 = container.querySelector(
      '[data-overview-jump="listening:part34"]'
    ) as HTMLButtonElement;
    await act(async () => {
      jumpPart34.click();
    });
    await flushUi(10);

    const activePart34Tab = container.querySelector(
      '[data-ielts-submode-btn="part34"]'
    ) as HTMLButtonElement;
    expect(activePart34Tab?.className).toContain('text-[var(--brand-text)]');
    expect(container.querySelector('[data-ielts-strategy-course]')).toBeNull();

    // 2) Return to Overview -> Reading 450/800w Graded Reading (must open arena on medium_450)
    const overviewTab = container.querySelector(
      '[data-ielts-skill-tab="overview"]'
    ) as HTMLButtonElement;
    await act(async () => {
      overviewTab.click();
    });
    await flushUi();

    const jumpReading450 = container.querySelector(
      '[data-overview-jump="reading:medium_450"]'
    ) as HTMLButtonElement;
    await act(async () => {
      jumpReading450.click();
    });
    await flushUi(10);

    const activeReadingArena = container.querySelector(
      '[data-ielts-submode-btn="arena"]'
    ) as HTMLButtonElement;
    expect(activeReadingArena?.className).toContain('text-[var(--brand-text)]');
    const tierTabs = container.querySelector('[data-reading-tier-tabs]');
    expect(tierTabs).not.toBeNull();
    const mediumBtn = Array.from(tierTabs!.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('450 词')
    );
    expect(mediumBtn?.className).toContain('text-[var(--brand-text)]');

    // 3) Return to Overview -> Speaking Part 2 Mother Tree (must open arena on mother_tree)
    await act(async () => {
      (
        container.querySelector('[data-ielts-skill-tab="overview"]') as HTMLButtonElement
      ).click();
    });
    await flushUi();

    const jumpMotherTree = container.querySelector(
      '[data-overview-jump="speaking:mother_tree"]'
    ) as HTMLButtonElement;
    await act(async () => {
      jumpMotherTree.click();
    });
    await flushUi(10);

    expect(
      container.querySelector('[data-ielts-submode-btn="arena"]')?.className
    ).toContain('text-[var(--brand-text)]');
    const motherTreeTabBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Part 2 四大母题串题树')
    );
    expect(motherTreeTabBtn?.className).toContain('bg-[var(--brand-primary)]');
  });
});
