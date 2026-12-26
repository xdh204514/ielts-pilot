// @vitest-environment happy-dom
import fs from 'node:fs';
import path from 'node:path';
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { db } from '../src/db/db';
import { AtomUnitPlayer } from '../src/features/foundation/AtomUnitPlayer';
import { QuickVocabScreener } from '../src/features/foundation/QuickVocabScreener';
import { RootsWorkshopView } from '../src/features/foundation/RootsWorkshopView';
import { HundredSentencesView } from '../src/modules/HundredSentencesView';
import type {
  V8ClinicOutputCardsPack,
  V8RootsDrillsPack,
  V8Sentences100Pack,
} from '../src/types/v8';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const PACKS_V8_DIR = path.resolve(__dirname, '../public/packs/v8');

function readV8<T>(file: string): T {
  return JSON.parse(fs.readFileSync(path.join(PACKS_V8_DIR, file), 'utf-8')) as T;
}

async function flushUi(rounds = 6): Promise<void> {
  for (let i = 0; i < rounds; i++) {
    await act(async () => {
      await new Promise((r) => setTimeout(r, 20));
    });
  }
}

describe('V8.0 M4: QuickVocabScreener, AtomUnitPlayer, RootsWorkshop & Sentences Controlled Tutor', () => {
  let container: HTMLDivElement;
  let root: Root | null = null;

  beforeEach(async () => {
    await db.delete();
    await db.open();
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

  it('QuickVocabScreener hides Chinese before action, flashes previous word on Known, supports Z-undo into FSRS, and keeps screened_known separate from mastered', async () => {
    await db.chapterMeta.put({
      chapterId: 'rv_ngsl_a2_01',
      tier: 'reading_vocab',
      ladderTier: 'rehab',
      title: 'Unit 01 · 日常复健',
      subtitle: 'NGSL A2',
      itemCount: 3,
    });
    await db.readingVocabItems.bulkPut([
      {
        itemId: 'rv_s1',
        tier: 'reading_vocab',
        chapterId: 'rv_ngsl_a2_01',
        chapterTitle: 'Unit 01 · 日常复健',
        word: 'allocate',
        phonetic: '/ˈæləkeɪt/',
        pos: 'v.',
        zh: '分配；拨出',
        exampleEn: 'The council will allocate funds for new buses.',
        ieltsFocus: false,
      },
      {
        itemId: 'rv_s2',
        tier: 'reading_vocab',
        chapterId: 'rv_ngsl_a2_01',
        chapterTitle: 'Unit 01 · 日常复健',
        word: 'decline',
        phonetic: '/dɪˈklaɪn/',
        pos: 'v./n.',
        zh: '下降；谢绝',
        exampleEn: 'Coal consumption began to decline.',
        ieltsFocus: false,
      },
      {
        itemId: 'rv_s3',
        tier: 'reading_vocab',
        chapterId: 'rv_ngsl_a2_01',
        chapterTitle: 'Unit 01 · 日常复健',
        word: 'sustain',
        phonetic: '/səˈsteɪn/',
        pos: 'v.',
        zh: '维持；支撑',
        ieltsFocus: false,
      },
    ]);

    root = createRoot(container);
    await act(async () => {
      root!.render(
        React.createElement(QuickVocabScreener, {
          tier: 'rehab',
          initialChapterId: 'rv_ngsl_a2_01',
          chunkSize: 40,
          onNotify: () => {},
        })
      );
    });
    await flushUi(6);

    // Anti-spoiler: English word & chunk denominator (1 / 3) shown, Chinese strictly hidden!
    expect(container.textContent).toContain('allocate');
    expect(container.textContent).toContain('1 / 3');
    expect(container.textContent).not.toContain('2,953');
    expect(container.textContent).not.toContain('分配；拨出');

    // Click "秒认跳过" -> marks vocabScreening known, keeps FSRS mastered=0, flashes prev Chinese!
    const knownBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('秒认跳过')
    );
    expect(knownBtn).toBeTruthy();
    await act(async () => {
      knownBtn!.click();
    });
    await flushUi(4);

    expect((await db.vocabScreening.get('rv_s1'))?.decision).toBe('known');
    expect(await db.fsrsCards.count()).toBe(0);
    expect(container.querySelector('[data-screener-known-stat]')?.textContent).toContain('1');
    expect(container.querySelector('[data-screener-mastered-stat]')?.textContent).toContain('0');
    const flashBar = container.querySelector('[data-screener-prev-flash]');
    expect(flashBar?.textContent).toContain('allocate');
    expect(flashBar?.textContent).toContain('分配；拨出');

    // Press Z key -> undoes Known and enrolls word 1 directly into FSRS!
    await act(async () => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'z' }));
    });
    await flushUi(4);

    expect((await db.vocabScreening.get('rv_s1'))?.decision).toBe('forgot');
    expect(await db.fsrsCards.get('vocab:rv_s1')).toBeDefined();

    // Now on word 2 ("decline"), click "不认识 / 模糊" -> reveals Chinese & enrolls to FSRS
    expect(container.textContent).toContain('decline');
    expect(container.textContent).not.toContain('下降；谢绝');
    const forgotBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('不认识 / 模糊')
    );
    await act(async () => {
      forgotBtn!.click();
    });
    await flushUi(4);

    expect(container.querySelector('[data-screener-forgot-reveal]')?.textContent).toContain('下降；谢绝');
    expect(await db.fsrsCards.get('vocab:rv_s2')).toBeDefined();
  });

  it('AtomUnitPlayer enforces 3-step closed loop, Card 1 50-verb drawer, CAT-exempt non-presolve, anti-spoiler hint reset, wrong-only tutor gate & Step 3 rule: FSRS enrollment', async () => {
    const clinicPack = readV8<V8ClinicOutputCardsPack>('clinic_output_cards.json');
    const card1 = clinicPack.cards.find((c) => c.atomId === 'atom:clinic:out_tense_passive')!;

    // Pre-mark atom as exempt_by_cat to verify revisit mode NEVER pre-solves!
    await db.atomProgress.put({
      atomId: card1.atomId,
      domain: 'clinic',
      status: 'exempt_by_cat',
      masteryScore: 85,
      attempts: 0,
      lastPracticedAt: Date.now(),
    });

    root = createRoot(container);
    await act(async () => {
      root!.render(
        React.createElement(AtomUnitPlayer, {
          atomId: card1.atomId,
          initialOutputCard: card1,
          onExit: () => {},
          onNotify: () => {},
        })
      );
    });
    await flushUi(5);

    // Step 1: shows ❌ vs ✅ diagram + Card 1 collapsible 50-verb table
    expect(container.textContent).toContain(card1.diagram.headline);
    expect(container.textContent).toContain('CAT 已免修');
    expect(container.querySelector('[data-irregular-verb-table]')).toBeNull();

    const verbToggle = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('50 个高频不规则动词表')
    );
    expect(verbToggle).toBeTruthy();
    await act(async () => {
      verbToggle!.click();
    });
    const verbRows = container.querySelectorAll('[data-irregular-verb-table] tbody tr');
    expect(verbRows.length).toBe(50);

    // Enter Step 2 (7 targeted items, NEVER pre-solved!)
    const startStep2 = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('进入 7 题靶向排雷')
    );
    expect(startStep2).toBeTruthy();
    await act(async () => {
      startStep2!.click();
    });
    await flushUi(3);

    expect(container.textContent).toContain('第 1 / 7 题');
    // Hint MUST be hidden by default, and tutor MUST NOT exist while solving!
    expect(container.querySelector('[data-clinic-hint]')).toBeNull();
    expect(container.querySelector('[data-clinic-wrong-tutor]')).toBeNull();
    expect(container.textContent).not.toContain('排雷成功');

    // Toggle hint open
    const hintBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('需要排查线索')
    );
    expect(hintBtn).toBeTruthy();
    await act(async () => {
      hintBtn!.click();
    });
    expect(container.querySelector('[data-clinic-hint]')).not.toBeNull();

    // Pick a WRONG option on Q1 (exact match after stripping "A. ")
    const stripLabel = (txt?: string | null) => (txt || '').trim().replace(/^[ABC]\.\s*/, '');
    const q1CorrectText = card1.questions[0].options[card1.questions[0].correctIndex];
    const optButtons = Array.from(container.querySelectorAll('button')).filter((b) =>
      /^[ABC]\./.test(b.textContent?.trim() || '')
    );
    expect(optButtons).toHaveLength(3);
    const wrongBtn = optButtons.find((b) => stripLabel(b.textContent) !== q1CorrectText)!;
    expect(wrongBtn).toBeTruthy();

    await act(async () => {
      wrongBtn.click();
    });
    await flushUi(3);

    // Wrong reveal MUST mount the controlled ContextualTutorDrawer!
    expect(container.querySelector('[data-clinic-wrong-tutor]')).not.toBeNull();

    // Advance through all remaining 6 questions, verifying hint resets to hidden & tutor unmounts on Q2!
    for (let qIdx = 1; qIdx < 7; qIdx++) {
      const nextBtn = Array.from(container.querySelectorAll('button')).find((b) =>
        b.textContent?.includes('下一题')
      );
      expect(nextBtn).toBeTruthy();
      await act(async () => {
        nextBtn!.click();
      });
      await flushUi(2);

      if (qIdx === 1) {
        expect(container.textContent).toContain('第 2 / 7 题');
        expect(container.querySelector('[data-clinic-hint]')).toBeNull();
        expect(container.querySelector('[data-clinic-wrong-tutor]')).toBeNull();
      }

      // Pick the exact correct answer on Q2..Q7
      const curCorrect = card1.questions[qIdx].options[card1.questions[qIdx].correctIndex];
      const btns = Array.from(container.querySelectorAll('button')).filter((b) =>
        /^[ABC]\./.test(b.textContent?.trim() || '')
      );
      const rightBtn = btns.find((b) => stripLabel(b.textContent) === curCorrect)!;
      expect(rightBtn).toBeTruthy();
      await act(async () => {
        rightBtn.click();
      });
      await flushUi(2);
      // Correct reveal MUST NOT mount wrong-only tutor!
      expect(container.querySelector('[data-clinic-wrong-tutor]')).toBeNull();
    }

    // Finish Step 2 -> Step 3 settlement & mandatory `rule:` FSRS enrollment!
    const finishBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('完成诊所并沉淀规则卡')
    );
    expect(finishBtn).toBeTruthy();
    await act(async () => {
      finishBtn!.click();
    });
    await flushUi(5);

    expect(container.querySelector('[data-clinic-settlement]')).not.toBeNull();
    const prog = await db.atomProgress.get(card1.atomId);
    expect(prog?.status).toBe('mastered');
    expect(prog?.cooldownUntil).toBeGreaterThan(Date.now());

    const rule1 = await db.fsrsCards.get(`rule:${card1.atomId}:1`);
    const rule2 = await db.fsrsCards.get(`rule:${card1.atomId}:2`);
    expect(rule1?.cardType).toBe('rule');
    expect(rule2?.cardType).toBe('rule');
  });

  it('RootsWorkshopView renders 45 families, hides hints by default, and enrolls root: card cleanly', async () => {
    const rootsPack = readV8<V8RootsDrillsPack>('roots_drills.json');

    root = createRoot(container);
    await act(async () => {
      root!.render(
        React.createElement(RootsWorkshopView, {
          initialPack: rootsPack,
          onNotify: () => {},
        })
      );
    });
    await flushUi(4);

    expect(container.textContent).toContain('45 大家族');
    expect(container.textContent).toContain('第 1 / 2 题');
    expect(container.textContent).not.toContain(rootsPack.families[0].drills[0].hint!);

    const enrollBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('加入 FSRS 词根巩固卡')
    );
    expect(enrollBtn).toBeTruthy();
    await act(async () => {
      enrollBtn!.click();
    });
    await flushUi(3);

    const rootCard = await db.fsrsCards.get(`root:${rootsPack.families[0].rootId}`);
    expect(rootCard?.cardType).toBe('root');
  });

  it('HundredSentencesView mounts Controlled Tutor Node ② ONLY when breakdown is revealed (unmounts during masked builder)', async () => {
    const sentPack = readV8<V8Sentences100Pack>('sentences_100.json');
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        new Response(JSON.stringify(sentPack), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      )
    );

    root = createRoot(container);
    await act(async () => {
      root!.render(
        React.createElement(HundredSentencesView, {
          onNotify: () => {},
        })
      );
    });
    await flushUi(6);

    // Revealed breakdown mode -> Tutor Node ② is mounted
    expect(container.querySelector('[data-sentences-tutor="true"]')).not.toBeNull();

    // Open masked back-translation builder -> Tutor MUST unmount!
    const maskBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('遮住原句')
    );
    expect(maskBtn).toBeTruthy();
    await act(async () => {
      maskBtn!.click();
    });
    await flushUi(3);

    expect(container.querySelector('[data-sentences-tutor="true"]')).toBeNull();
    vi.unstubAllGlobals();
  });
});
