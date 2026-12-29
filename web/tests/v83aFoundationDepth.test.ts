// @vitest-environment happy-dom
import fs from 'node:fs';
import path from 'node:path';
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { clearV8MemoryCaches, db, recordItemOutcome } from '../src/db/db';
import {
  evaluateSentenceBuilderInput,
  groupFoundationGuidesByLesson,
} from '../src/engine/sentenceBuilderEngine';
import { GrammarSpinePanel } from '../src/features/foundation/GrammarSpinePanel';
import { SentenceBuilderView } from '../src/features/foundation/SentenceBuilderView';
import {
  V8FoundationSpinePackSchema,
  V8IeltsGuidesPackSchema,
  V8SentenceBuilderPackSchema,
  type V8FoundationSpinePack,
  type V8IeltsGuidesPack,
  type V8SentenceBuilderPack,
} from '../src/types/v8';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const V8_DIR = path.resolve(__dirname, '../public/packs/v8');

function readPack<T>(file: string): T {
  return JSON.parse(fs.readFileSync(path.join(V8_DIR, file), 'utf-8')) as T;
}

async function flushUi(rounds = 5): Promise<void> {
  for (let i = 0; i < rounds; i++) {
    await act(async () => {
      await new Promise((r) => setTimeout(r, 15));
    });
  }
}

describe('V8.3a — Foundation Grammar Spine & 60-Sentence Micro Builder', () => {
  let container: HTMLDivElement;
  let root: Root | null = null;

  beforeEach(async () => {
    await db.atomProgress.clear();
    await db.itemProgress.clear();
    await db.fsrsCards.clear();
    await db.dailyActivity.clear();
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

  it('validates split foundation_spine.json (39 foundation cards: 3 phonetics + 36 syntax_spine, zero L1.2/L1.3/L2.7-L2.9) and empty ielts_guides.foundationGrammarGuides', () => {
    const spinePack: V8FoundationSpinePack = V8FoundationSpinePackSchema.parse(readPack('foundation_spine.json'));
    const guidesPack: V8IeltsGuidesPack = V8IeltsGuidesPackSchema.parse(readPack('ielts_guides.json'));
    expect(guidesPack.foundationGrammarGuides).toHaveLength(0);
    const fg = spinePack.cards;
    expect(fg).toHaveLength(39);
    expect(fg.some((c) => ['L1.2', 'L1.3', 'L2.7', 'L2.8', 'L2.9'].includes(c.sourceLessonId))).toBe(false);

    const phoneticsLectures = groupFoundationGuidesByLesson(fg, 'phonetics');
    expect(phoneticsLectures).toHaveLength(1);
    expect(phoneticsLectures[0].lessonId).toBe('L1.1');
    expect(phoneticsLectures[0].cards).toHaveLength(3);

    const spineLectures = groupFoundationGuidesByLesson(fg, 'syntax_spine');
    expect(spineLectures).toHaveLength(12);
    expect(spineLectures.map((l) => l.lessonId)).toEqual([
      'L1.4',
      'L1.5',
      'L1.6',
      'L2.1',
      'L2.2',
      'L2.3',
      'L2.4',
      'L2.5',
      'L2.6',
      'G10',
      'G11',
      'G12',
    ]);
    expect(spineLectures.every((l) => l.cards.length === 3)).toBe(true);
  });

  it('validates sentence_builder.json (80 items, 8x10) and self-matches every item in local JS evaluator', () => {
    const pack: V8SentenceBuilderPack = V8SentenceBuilderPackSchema.parse(
      readPack('sentence_builder.json')
    );
    expect(pack.totalGroups).toBe(8);
    expect(pack.totalItems).toBe(80);
    expect(pack.groups).toHaveLength(8);
    expect(pack.items).toHaveLength(80);

    for (const item of pack.items) {
      const natRes = evaluateSentenceBuilderInput(item.naturalRef, item);
      const frmRes = evaluateSentenceBuilderInput(item.formalRef, item);
      expect(natRes.tier).toBe('hit');
      expect(frmRes.tier).toBe('hit');
      expect(natRes.matchedCount + frmRes.matchedCount).toBeGreaterThanOrEqual(
        item.requiredPatterns.length
      );
    }

    // Synonym/paraphrase flexibility + Chinglish guard + partial/review tiers
    const item01 = pack.items.find((i) => i.itemId === 'sb_core_verbs_01')!;
    expect(
      evaluateSentenceBuilderInput('Our release date relies on the test results.', item01).tier
    ).toBe('hit');
    expect(evaluateSentenceBuilderInput('Our launch date is next Friday.', item01).tier).toBe(
      'partial'
    );
    expect(evaluateSentenceBuilderInput('Hello world.', item01).tier).toBe('review');
    expect(evaluateSentenceBuilderInput('   ', item01).tier).toBe('review');

    // Anti-Chinglish guard: "Although ..., but ..." must NOT hit core skeleton!
    const althoughItem = pack.items.find((i) => i.itemId === 'sb_contrast_logic_01')!;
    const badRes = evaluateSentenceBuilderInput(
      'Although this apartment is small, but it is close to the subway station.',
      althoughItem
    );
    expect(badRes.coreSkeletonMatched).toBe(false);
    expect(badRes.tier).toBe('partial');

    // P0-3 Anti-word-soup guard: concatenating hintKeywords or ultra-short fragments must NEVER get 'hit'
    const soupRes = evaluateSentenceBuilderInput(item01.hintKeywords.join(' '), item01);
    expect(soupRes.tier).toBe('partial');
    const shortRes = evaluateSentenceBuilderInput('Date depends on results.', item01);
    expect(shortRes.tier).toBe('partial');
    for (const item of pack.items) {
      expect(evaluateSentenceBuilderInput(item.hintKeywords.join(' '), item).tier).not.toBe('hit');
    }
  });

  it('P2-10: recordItemOutcome preserves mastered status for sentence_builder on partial retry', async () => {
    const first = await recordItemOutcome({
      itemId: 'sb:sb_core_verbs_01',
      module: 'sentence_builder',
      chapterId: 'sb_core_verbs',
      isCorrect: true,
    });
    expect(first.status).toBe('mastered');

    const retryPartial = await recordItemOutcome({
      itemId: 'sb:sb_core_verbs_01',
      module: 'sentence_builder',
      chapterId: 'sb_core_verbs',
      isCorrect: false,
    });
    expect(retryPartial.status).toBe('mastered');
    expect(retryPartial.attempts).toBe(2);
  });

  it('P1-8: GrammarSpinePanel auto-expands Lecture 1 when completedLecturesCount === 0', async () => {
    const spinePack = V8FoundationSpinePackSchema.parse(readPack('foundation_spine.json'));
    root = createRoot(container);
    await act(async () => {
      root!.render(
        React.createElement(GrammarSpinePanel, {
          mode: 'syntax_spine',
          initialCards: spinePack.cards,
        })
      );
    });
    await flushUi(5);
    expect(container.querySelector('[data-spine-visual-example]')).not.toBeNull();
    expect(container.textContent).toContain('第 1 讲 · L1.4');
  });

  it('SentenceBuilderView enforces strict anti-spoiler defaults, reset on switch, post-submit tutor & FSRS enrollment', async () => {
    const pack = V8SentenceBuilderPackSchema.parse(readPack('sentence_builder.json'));
    const firstItem = pack.items[0];
    const onNotify = vi.fn();

    root = createRoot(container);
    await act(async () => {
      root!.render(
        React.createElement(SentenceBuilderView, {
          initialPack: pack,
          onNotify,
        })
      );
    });
    await flushUi();

    // Default state: zhPrompt & progress x/y visible; hints, skeleton, dual refs, pitfall & tutor STRICTLY hidden!
    expect(container.textContent).toContain(firstItem.zhPrompt);
    expect(container.textContent).toContain('第 1 / 10 题');
    expect(container.querySelector('[data-sb-hint-box]')).toBeNull();
    expect(container.querySelector('[data-sb-reveal-panel]')).toBeNull();
    expect(container.querySelector('[data-sb-tutor]')).toBeNull();
    expect(container.textContent).not.toContain(firstItem.naturalRef);
    expect(container.textContent).not.toContain(firstItem.formalRef);
    expect(container.textContent).not.toContain(firstItem.keySkeleton);

    // Open opt-in hint -> shows keywords/skeleton, still hides dual refs!
    const hintBtn = container.querySelector('[data-sb-hint-toggle]') as HTMLButtonElement;
    expect(hintBtn).toBeTruthy();
    await act(async () => {
      hintBtn.click();
    });
    expect(container.querySelector('[data-sb-hint-box]')).not.toBeNull();
    expect(container.textContent).toContain(firstItem.keySkeleton);
    expect(container.textContent).not.toContain(firstItem.naturalRef);

    // Switching to Q2 MUST reset hint back to hidden!
    const nextBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('下一题')
    ) as HTMLButtonElement;
    await act(async () => {
      nextBtn.click();
    });
    await flushUi(2);
    expect(container.textContent).toContain('第 2 / 10 题');
    expect(container.querySelector('[data-sb-hint-box]')).toBeNull();

    // Go back to Q1, type answer and submit
    const prevBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('上一题')
    ) as HTMLButtonElement;
    await act(async () => {
      prevBtn.click();
    });
    await flushUi(2);

    const textarea = container.querySelector('[data-sb-input]') as HTMLTextAreaElement;
    const setter = Object.getOwnPropertyDescriptor(
      window.HTMLTextAreaElement.prototype,
      'value'
    )?.set;
    await act(async () => {
      setter?.call(textarea, 'Our final launch date depends on the test results.');
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const submitBtn = container.querySelector('[data-sb-submit-btn]') as HTMLButtonElement;
    await act(async () => {
      submitBtn.click();
    });
    await flushUi(4);

    // Reveal panel + feedback + dual refs + pitfall + Controlled Tutor now visible
    expect(container.querySelector('[data-sb-reveal-panel]')).not.toBeNull();
    expect(container.textContent).toContain('核心骨架命中');
    expect(container.textContent).toContain(firstItem.naturalRef);
    expect(container.textContent).toContain(firstItem.formalRef);
    expect(container.textContent).toContain(firstItem.pitfallTip);
    expect(container.querySelector('[data-sb-tutor]')).not.toBeNull();

    // itemProgress persisted under module: 'sentence_builder'
    const prog = await db.itemProgress.get(`sb:${firstItem.itemId}`);
    expect(prog?.module).toBe('sentence_builder');
    expect(prog?.status).toBe('mastered');

    // Enroll into FSRS sentence deck (`cardType: 'sentence'`)
    const enrollBtn = container.querySelector('[data-sb-enroll-fsrs]') as HTMLButtonElement;
    await act(async () => {
      enrollBtn.click();
    });
    await flushUi(3);
    const fsrsCard = await db.fsrsCards.get(`sentence:${firstItem.itemId}`);
    expect(fsrsCard?.cardType).toBe('sentence');
    expect(fsrsCard?.snapshot.prompt).toBe(firstItem.zhPrompt);
    expect(fsrsCard?.snapshot.answers).toEqual([firstItem.naturalRef, firstItem.formalRef]);
  });

  it('GrammarSpinePanel hides quickCheck explanation by default, resets on card switch, and marks atomProgress mastered after 3 cards', async () => {
    const spinePack = V8FoundationSpinePackSchema.parse(readPack('foundation_spine.json'));
    const onNotify = vi.fn();

    root = createRoot(container);
    await act(async () => {
      root!.render(
        React.createElement(GrammarSpinePanel, {
          mode: 'syntax_spine',
          initialCards: spinePack.cards,
          initialLessonId: 'L1.4',
          onNotify,
        })
      );
    });
    await flushUi();

    // QuickCheck explanation strictly hidden before choosing
    expect(container.querySelector('[data-spine-quickcheck-why]')).toBeNull();

    const l14Cards = spinePack.cards
      .filter((c) => c.sourceLessonId === 'L1.4')
      .sort((a, b) => a.order - b.order);

    const answerCurrentCardCorrectly = async (cardIndex: number) => {
      const qc = l14Cards[cardIndex].quickCheck!;
      const expectedText = qc.options[qc.correctIndex];
      const qcBox = container.querySelector('[data-spine-quickcheck]')!;
      const btns = Array.from(qcBox.querySelectorAll('button')) as HTMLButtonElement[];
      const rightBtn =
        btns.find((b) => (b.textContent || '').replace(/^[A-D]\.\s*/, '').trim() === expectedText) ||
        btns[0];
      await act(async () => {
        rightBtn.click();
      });
      await flushUi(2);
    };

    // Card 1 -> answer -> explanation appears
    await answerCurrentCardCorrectly(0);
    expect(container.querySelector('[data-spine-quickcheck-why]')).not.toBeNull();

    // Switch to Card 2 -> explanation MUST reset to hidden
    const nextCardBtn = () =>
      Array.from(container.querySelectorAll('button')).find((b) =>
        b.textContent?.includes('下一卡')
      ) as HTMLButtonElement;
    await act(async () => {
      nextCardBtn().click();
    });
    await flushUi(2);
    expect(container.querySelector('[data-spine-quickcheck-why]')).toBeNull();

    // Answer Card 2 & Card 3 accurately (>= 80%) -> atom:clinic:spine_l1_4 marked mastered
    await answerCurrentCardCorrectly(1);
    await act(async () => {
      nextCardBtn().click();
    });
    await flushUi(2);
    expect(container.querySelector('[data-spine-quickcheck-why]')).toBeNull();
    await answerCurrentCardCorrectly(2);
    await flushUi(3);

    const atom = await db.atomProgress.get('atom:clinic:spine_l1_4');
    expect(atom?.domain).toBe('clinic');
    expect(atom?.status).toBe('mastered');
  });
});
