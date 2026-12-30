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

  let container: HTMLDivElement;
  let root: Root | null = null;

  beforeEach(async () => {
    await db.itemProgress.clear();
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

  it('enforces anti-spoiler hidden defaults & resets for zhTranslation and quickCheck across card switches, and writes guide mastery', async () => {
    const onJumpToLessonDrills = vi.fn();
    const onNotify = vi.fn();

    root = createRoot(container);
    await act(async () => {
      root!.render(
        React.createElement(IeltsStrategyCoursePanel, {
          skill: 'reading',
          guides: guidesPack.skillGuides.reading,
          drills: drillsPack.drills.reading,
          onJumpToLessonDrills,
          onNotify,
        })
      );
    });
    await flushUi();

    // Default card 1/3: zhTranslation and quickCheck.why MUST be hidden!
    expect(container.querySelector('[data-strategy-card-progress]')?.textContent).toBe('1 / 3');
    expect(container.querySelector('[data-strategy-zh-content]')).toBeNull();
    expect(container.querySelector('[data-strategy-quickcheck-why]')).toBeNull();

    // Reveal zhTranslation + answer quickCheck
    const zhToggle = container.querySelector('[data-strategy-zh-toggle]') as HTMLButtonElement;
    expect(zhToggle).not.toBeNull();
    await act(async () => {
      zhToggle.click();
    });
    expect(container.querySelector('[data-strategy-zh-content]')).not.toBeNull();

    const l31Cards = guidesPack.skillGuides.reading
      .filter((c) => c.sourceLessonId === 'L3.1')
      .sort((a, b) => a.order - b.order);
    const pickCorrectStrategyOpt = async (cardIndex: number) => {
      const qc = l31Cards[cardIndex].quickCheck!;
      const expected = qc.options[qc.correctIndex];
      const btns = Array.from(
        container.querySelectorAll('[data-strategy-quickcheck] button[data-strategy-quickcheck-opt]')
      ) as HTMLButtonElement[];
      const hit =
        btns.find((b) => (b.textContent || '').replace(/^[A-D]\.\s*/, '').trim() === expected) ||
        btns[0];
      await act(async () => {
        hit.click();
      });
    };

    await pickCorrectStrategyOpt(0);
    expect(container.querySelector('[data-strategy-quickcheck-why]')).not.toBeNull();

    // Switch to card 2/3 -> BOTH zhTranslation and quickCheck.why MUST strictly reset!
    const card2Btn = container.querySelector('[data-strategy-card-tab="1"]') as HTMLButtonElement;
    await act(async () => {
      card2Btn.click();
    });
    expect(container.querySelector('[data-strategy-card-progress]')?.textContent).toBe('2 / 3');
    expect(container.querySelector('[data-strategy-zh-content]')).toBeNull();
    expect(container.querySelector('[data-strategy-quickcheck-why]')).toBeNull();

    // Complete cards 2 & 3 accurately to clear the >=80% mastery gate -> persists module:'guide' in db.itemProgress
    await pickCorrectStrategyOpt(1);
    const card3Btn = container.querySelector('[data-strategy-card-tab="2"]') as HTMLButtonElement;
    await act(async () => {
      card3Btn.click();
    });
    await pickCorrectStrategyOpt(2);
    await flushUi();

    const rec = await db.itemProgress.get('L3.1');
    expect(rec?.module).toBe('guide');
    expect(rec?.status).toBe('mastered');
    expect(container.querySelector('[data-strategy-progress-badge]')?.textContent).toContain(
      '已学 1 / 13 讲'
    );
  });

  it('jumps directly from Strategy Course lecture to its matching drills in IeltsHubView and filters drills cleanly', async () => {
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
    await flushUi(10);

    // Select L3.4 in Strategy Course
    const l34Btn = container.querySelector(
      '[data-strategy-lecture-btn="L3.4"]'
    ) as HTMLButtonElement;
    expect(l34Btn).not.toBeNull();
    await act(async () => {
      l34Btn.click();
    });
    await flushUi();

    // Click "趁热练本讲配套题（4 题）→"
    const jumpDrillsBtn = container.querySelector(
      '[data-strategy-jump-drills="L3.4"]'
    ) as HTMLButtonElement;
    expect(jumpDrillsBtn).not.toBeNull();
    expect(jumpDrillsBtn.textContent).toContain('4 题');

    await act(async () => {
      jumpDrillsBtn.click();
    });
    await flushUi();

    // Verify we landed in Drills mode filtered to L3.4 and positioned on L3.4's first drill
    expect(container.querySelector('[data-ielts-drills-bank="reading"]')).not.toBeNull();
    expect(container.querySelector('[data-drill-lesson-banner="L3.4"]')).not.toBeNull();
    expect(container.querySelector('[data-active-drill-lesson="L3.4"]')).not.toBeNull();
    const dirItems = container.querySelectorAll('[data-drill-dir-item]');
    expect(dirItems.length).toBe(4);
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
