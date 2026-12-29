// @vitest-environment happy-dom
import fs from 'node:fs';
import path from 'node:path';
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  addOrGetFsrsCard,
  db,
  getStudyDayKey,
  serializeEmptyFsrsCard,
  upsertCorpusPack,
} from '../src/db/db';
import {
  buildOrUpdateDailyPlan,
  FSRS_BACKLOG_OVERLOAD_THRESHOLD,
} from '../src/engine/localPlannerL0';
import {
  buildSpellingStageScaffold,
  resolveCardSpellingStage,
} from '../src/engine/spellingRamp';
import { injectLookupDictForTests } from '../src/engine/wordLookup';
import { FsrsView } from '../src/modules/FsrsView';
import { CorpusPackSchema, type FsrsCardRecord } from '../src/types/pack';
import { V8ManifestSchema } from '../src/types/v8';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const PACKS_DIR = path.resolve(process.cwd(), 'public/packs');

async function flushUi(cycles = 5): Promise<void> {
  for (let i = 0; i < cycles; i++) {
    await act(async () => {
      await new Promise((r) => setTimeout(r, 15));
    });
  }
}

describe('V9 PR-2.2 — FSRS 3-Stage Spelling Stage, Shortcuts, Deck Pagination & Backlog Quota', () => {
  let host: HTMLDivElement | null = null;
  let root: Root | null = null;

  beforeEach(async () => {
    await db.delete();
    await db.open();
    host = document.createElement('div');
    document.body.appendChild(host);
  });

  afterEach(async () => {
    injectLookupDictForTests(null);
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

  it('1) renders True 3-Stage Spelling Stage (L1 skeleton -> L2 length slots -> L3 pure blind typing) with zero full-word spoiler on spell & typed colloc cards', async () => {
    // Pure unit checks on scaffold generator
    const l1 = buildSpellingStageScaffold('accommodation', 1, 5);
    expect(l1.stageCode).toBe('L1');
    expect(l1.slotsText).toBe('a _ _ _ _ _ _ _ _ _ _ _ n');
    expect(l1.metaText).toContain('13 字母');
    expect(l1.metaText).toContain('5 音节');
    expect(l1.slotsText.toLowerCase()).not.toContain('accommodation');

    const l2 = buildSpellingStageScaffold('accommodation', 2, 5);
    expect(l2.stageCode).toBe('L2');
    expect(l2.slotsText).toBe('_ _ _ _ _ _ _ _ _ _ _ _ _');
    expect(l2.slotsText).not.toMatch(/[a-z]/i);

    const l3 = buildSpellingStageScaffold('accommodation', 3, 5);
    expect(l3.stageCode).toBe('L3');
    expect(l3.slotsText).toBe('');

    // Relearning / lapsed state always drops back to L1
    expect(
      resolveCardSpellingStage({
        spellingTier: 3,
        stability: 18,
        reps: 5,
        lapses: 1,
        state: 3,
      })
    ).toBe(1);

    injectLookupDictForTests({
      version: 'test-v9-syl',
      entries: {
        accommodation: {
          p: '/əˌkɒməˈdeɪʃn/',
          s: 'ac·com·mo·DA·tion',
          pos: 'n.',
          zh: '住宿',
          cefr: 'B1',
        },
      },
      inflections: {},
    });

    // Mount L1 spell card
    await addOrGetFsrsCard({
      itemId: 'lis_accom_l1',
      source: '听力词汇',
      cardType: 'spell',
      dueOffsetMs: -5_000,
      snapshot: {
        word: 'accommodation',
        cardKind: 'listening_spell',
        prompt: 'n. 住宿',
        answers: ['accommodation'],
      },
    });

    root = createRoot(host!);
    await act(async () => {
      root!.render(
        React.createElement(FsrsView, {
          useSoftKeyboard: false,
          onNotify: () => {},
        })
      );
    });
    await flushUi(5);

    const stageL1 = host!.querySelector('[data-fsrs-spelling-stage="L1"]');
    expect(stageL1).not.toBeNull();
    expect(host!.querySelector('[data-fsrs-spelling-stage-slots="true"]')?.textContent).toBe(
      'a _ _ _ _ _ _ _ _ _ _ _ n'
    );
    expect(host!.querySelector('[data-fsrs-spelling-stage-meta="true"]')?.textContent).toContain(
      '13 字母 · 5 音节'
    );
    // Strictly ZERO full-word or spelled-syllable spoiler before flip!
    expect(host!.textContent?.toLowerCase()).not.toContain('accommodation');
    expect(host!.textContent).not.toContain('ac·com·mo·DA·tion');

    // Upgrade card in DB to L2 and remount
    await act(async () => {
      root!.unmount();
    });
    await db.fsrsCards.update('spell:lis_accom_l1', {
      spellingTier: 2,
      stability: 6,
      reps: 2,
    });
    root = createRoot(host!);
    await act(async () => {
      root!.render(
        React.createElement(FsrsView, {
          useSoftKeyboard: false,
          onNotify: () => {},
        })
      );
    });
    await flushUi(4);

    expect(host!.querySelector('[data-fsrs-spelling-stage="L2"]')).not.toBeNull();
    expect(host!.querySelector('[data-fsrs-spelling-stage-slots="true"]')?.textContent).toBe(
      '_ _ _ _ _ _ _ _ _ _ _ _ _'
    );

    // Upgrade card in DB to L3 and remount -> full blind typing (zero underscore slots!)
    await act(async () => {
      root!.unmount();
    });
    await db.fsrsCards.update('spell:lis_accom_l1', {
      spellingTier: 3,
      stability: 22,
      reps: 5,
    });
    root = createRoot(host!);
    await act(async () => {
      root!.render(
        React.createElement(FsrsView, {
          useSoftKeyboard: false,
          onNotify: () => {},
        })
      );
    });
    await flushUi(4);

    expect(host!.querySelector('[data-fsrs-spelling-stage="L3"]')).not.toBeNull();
    expect(host!.querySelector('[data-fsrs-spelling-stage-slots="true"]')).toBeNull();

    // Test opt-in typed colloc 3-stage mode
    await act(async () => {
      root!.unmount();
    });
    await db.fsrsCards.clear();
    await addOrGetFsrsCard({
      itemId: 'colloc_curb_1',
      source: '学术词伙',
      cardType: 'colloc',
      dueOffsetMs: -5_000,
      snapshot: {
        word: 'curb emissions',
        cardKind: 'writing_collocation',
        prompt: '遏制排放',
        answers: ['curb emissions'],
      },
    });
    root = createRoot(host!);
    await act(async () => {
      root!.render(
        React.createElement(FsrsView, {
          useSoftKeyboard: false,
          onNotify: () => {},
        })
      );
    });
    await flushUi(4);

    // Default colloc front has recall flip button + typing toggle
    expect(host!.querySelector('[data-fsrs-flip-btn="true"]')).not.toBeNull();
    const typingToggle = host!.querySelector(
      '[data-fsrs-colloc-typing-toggle="true"]'
    ) as HTMLButtonElement;
    expect(typingToggle).not.toBeNull();
    await act(async () => {
      typingToggle.click();
    });
    await flushUi(3);

    expect(host!.querySelector('[data-fsrs-spelling-stage="L1"]')).not.toBeNull();
    expect(host!.querySelector('[data-fsrs-spelling-stage-slots="true"]')?.textContent).toBe(
      'c _ _ b   e _ _ _ _ _ _ _ s'
    );
  });

  it('2) supports Space flip, 1..4 grade shortcuts (ignored inside inputs), and Cmd/Ctrl+Z undo synchronously decrementing batchCorrect', async () => {
    await db.profile.put({
      id: 'singleton',
      deviceId: 'dev_test_kb',
      targetLevel: 'ielts_65_70',
      pureEnglishMode: false,
      dailyMinutes: 30,
      accent: 'en-GB',
      defaultSpeed: 1.0,
      onboardingDone: true,
      onboardingStage: 'done',
      streakDays: 0,
      lastActiveDayKey: '',
      importedPacks: [],
    });

    await addOrGetFsrsCard({
      itemId: 'kb_word_1',
      source: 'Unit 1',
      cardType: 'vocab',
      dueOffsetMs: -10_000,
      snapshot: {
        word: 'resilient',
        cardKind: 'reading_synonym',
        prompt: 'resilient',
        answers: ['有韧性的'],
        zhHint: '有韧性的',
      },
    });
    await addOrGetFsrsCard({
      itemId: 'kb_word_2',
      source: 'Unit 1',
      cardType: 'vocab',
      dueOffsetMs: -5_000,
      snapshot: {
        word: 'mitigate',
        cardKind: 'reading_synonym',
        prompt: 'mitigate',
        answers: ['缓解，减轻'],
        zhHint: '缓解，减轻',
      },
    });

    root = createRoot(host!);
    await act(async () => {
      root!.render(
        React.createElement(FsrsView, {
          useSoftKeyboard: false,
          onNotify: () => {},
        })
      );
    });
    await flushUi(5);

    // Space inside an <input> MUST NOT flip the card
    const dummyInput = document.createElement('input');
    document.body.appendChild(dummyInput);
    dummyInput.focus();
    await act(async () => {
      dummyInput.dispatchEvent(
        new KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true })
      );
    });
    await flushUi(2);
    expect(host!.querySelector('[data-fsrs-grade-btn="3"]')).toBeNull();
    dummyInput.blur();
    dummyInput.remove();

    // Space outside editable inputs flips the card
    await act(async () => {
      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true })
      );
    });
    await flushUi(3);
    expect(host!.querySelector('[data-fsrs-grade-btn="3"]')).not.toBeNull();

    // Key '3' (Good) grades card 1 -> batchDone = 1, batchCorrect = 1
    await act(async () => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: '3', bubbles: true }));
    });
    await flushUi(5);
    expect(host!.querySelector('[data-fsrs-live-correct="true"]')?.textContent).toContain(
      '准确 1/1'
    );

    // Flip card 2 with Space and grade '4' (Easy) -> batch completes with batchDone=2, batchCorrect=2
    await act(async () => {
      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true })
      );
    });
    await flushUi(3);
    await act(async () => {
      window.dispatchEvent(new KeyboardEvent('keydown', { key: '4', bubbles: true }));
    });
    await flushUi(5);

    expect(host!.querySelector('[data-fsrs-batch-summary="true"]')).not.toBeNull();
    expect(host!.querySelector('[data-fsrs-batch-done="true"]')?.textContent).toBe('2');
    expect(host!.querySelector('[data-fsrs-batch-correct="true"]')?.textContent).toBe('2');

    // Cmd+Z undoes card 2 -> closes summary AND synchronously decrements batchCorrect 2 -> 1!
    await act(async () => {
      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'z', metaKey: true, bubbles: true })
      );
    });
    await flushUi(5);

    expect(host!.querySelector('[data-fsrs-batch-summary="true"]')).toBeNull();
    expect(host!.querySelector('[data-fsrs-live-correct="true"]')?.textContent).toContain(
      '准确 1/1'
    );

    // Ctrl+Z undoes card 1 -> batchDone = 0, batchCorrect = 0
    await act(async () => {
      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, bubbles: true })
      );
    });
    await flushUi(5);
    expect(host!.querySelector('[data-fsrs-live-correct="true"]')).toBeNull();
    const activeLogs = (await db.reviewLogs.toArray()).filter((l) => !l.revokedAt);
    expect(activeLogs).toHaveLength(0);
  });

  it('3) paginates FsrsDeckExplorer so 1,050 enrolled cards render 40 DOM cards initially and load +40 on demand', async () => {
    const now = Date.now();
    const bulkCards: FsrsCardRecord[] = Array.from({ length: 1050 }, (_, idx) =>
      serializeEmptyFsrsCard({
        cardId: `vocab:bulk_${idx}`,
        itemId: `bulk_${idx}`,
        source: '分级词库',
        cardType: 'vocab',
        snapshot: {
          word: `word_${String(idx).padStart(4, '0')}`,
          cardKind: 'reading_synonym',
          prompt: `word_${String(idx).padStart(4, '0')}`,
          answers: [`释义_${idx}`],
          zhHint: `释义_${idx}`,
        },
        now: new Date(now + idx * 1000),
      })
    );
    await db.fsrsCards.bulkPut(bulkCards);

    root = createRoot(host!);
    await act(async () => {
      root!.render(
        React.createElement(FsrsView, {
          initialDeckMode: 'deck_list',
          useSoftKeyboard: false,
          onNotify: () => {},
        })
      );
    });
    await flushUi(6);

    expect(host!.querySelectorAll('[data-deck-card-row]')).toHaveLength(40);
    expect(host!.querySelector('[data-deck-pagination="true"]')?.textContent).toContain(
      '40 / 1050'
    );

    const loadMoreBtn = host!.querySelector('[data-deck-load-more="true"]') as HTMLButtonElement;
    expect(loadMoreBtn).not.toBeNull();
    await act(async () => {
      loadMoreBtn.click();
    });
    await flushUi(3);

    expect(host!.querySelectorAll('[data-deck-card-row]')).toHaveLength(80);
    expect(host!.querySelector('[data-deck-pagination="true"]')?.textContent).toContain(
      '80 / 1050'
    );
  });

  it('4) consumes StudyPlanRecord.newCardsQuota and automatically expands review minutes + pauses new-card recommendations when dueCount > 80', async () => {
    const starter = CorpusPackSchema.parse(
      JSON.parse(fs.readFileSync(path.join(PACKS_DIR, 'starter_public.json'), 'utf-8'))
    );
    const manifest = V8ManifestSchema.parse(
      JSON.parse(fs.readFileSync(path.join(PACKS_DIR, 'v8/manifest.json'), 'utf-8'))
    );
    await upsertCorpusPack(starter);

    await db.profile.put({
      id: 'singleton',
      deviceId: 'dev_overload',
      targetLevel: 'ielts_65_70',
      pureEnglishMode: false,
      activeTrackId: 'ielts',
      dailyMinutes: 30,
      accent: 'en-GB',
      defaultSpeed: 1.0,
      onboardingDone: true,
      onboardingStage: 'done',
      streakDays: 0,
      lastActiveDayKey: '',
      importedPacks: [],
    });

    const now = Date.now();
    const overdueCount = FSRS_BACKLOG_OVERLOAD_THRESHOLD + 6; // 86 > 80
    const overdueCards: FsrsCardRecord[] = Array.from({ length: overdueCount }, (_, idx) =>
      serializeEmptyFsrsCard({
        cardId: `vocab:overdue_${idx}`,
        itemId: `overdue_${idx}`,
        source: '分级词库',
        cardType: 'vocab',
        snapshot: {
          word: `overdue_${idx}`,
          cardKind: 'reading_synonym',
          prompt: `overdue_${idx}`,
          answers: [`逾期_${idx}`],
        },
        now: new Date(now - 60_000 - idx * 100),
      })
    );
    await db.fsrsCards.bulkPut(overdueCards);

    const todayKey = getStudyDayKey();
    const plan = await buildOrUpdateDailyPlan(undefined, {
      manifest,
      dayKey: todayKey,
      forceRebuild: true,
    });
    expect(plan.newCardsQuota).toBe(0);
    expect(plan.playlist[0].module).toBe('fsrs');
    expect(plan.playlist[0].estimatedMinutes).toBeGreaterThan(8);
    expect(plan.playlist.some((s) => s.module === 'vocab_screener')).toBe(false);

    root = createRoot(host!);
    await act(async () => {
      root!.render(
        React.createElement(FsrsView, {
          useSoftKeyboard: false,
          onGoVocabLadder: () => {},
          onNotify: () => {},
        })
      );
    });
    await flushUi(6);

    const quotaBanner = host!.querySelector('[data-fsrs-quota-banner="true"]');
    expect(quotaBanner?.getAttribute('data-fsrs-backlog-overloaded')).toBe('true');
    expect(quotaBanner?.textContent).toContain('暂停当日新卡入库建议');
    // Header "去「词汇工坊」挑词加入" CTA is paused when dueCount > 80
    expect(host!.textContent).not.toContain('挑词加入');
  });
});
