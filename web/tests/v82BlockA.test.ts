// @vitest-environment happy-dom
import fs from 'node:fs';
import path from 'node:path';
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  addOrGetFsrsCard,
  appendWordEncounter,
  applyValidatedBackupV8,
  clearV8MemoryCaches,
  db,
  exportProgressSnapshotV8,
  parseAndValidateBackupV8,
  recordWordEncounterByWord,
  updateCardMySentence,
} from '../src/db/db';
import {
  analyzeByocCorpus,
  buildByocDictoglossParagraph,
  cleanByocRawText,
  sliceByocChunks,
} from '../src/engine/byocEngine';
import { evaluateDictoglossSubmission } from '../src/engine/dictoglossEngine';
import {
  buildMonthlyReviewSummary,
  renderMonthlyReviewCardSvg,
  triggerDelayedBlobDownload,
} from '../src/engine/monthlyReviewCard';
import {
  extractSentenceContainingWord,
  inferLookupSourceLabelFromContext,
  injectLookupDictForTests,
  injectRootLookupIndexForTests,
  type LookupDictPack,
} from '../src/engine/wordLookup';
import { ByocStudioView } from '../src/features/foundation/ByocStudioView';
import { FsrsView } from '../src/modules/FsrsView';
import { V8ClinicPhoneticsPackSchema, type V8RootLookupIndex } from '../src/types/v8';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const MOCK_DICT: LookupDictPack = {
  version: 'test-v82',
  entries: {
    inspect: { p: '/ɪnˈspekt/', s: 'in·SPECT', pos: 'v.', zh: '检查；视察', cefr: 'B2' },
    hypothesis: { p: '/haɪˈpɒθəsɪs/', s: 'hy·POTH·e·sis', pos: 'n.', zh: '假设；假说', cefr: 'C1' },
    substantial: { p: '/səbˈstænʃəl/', s: 'sub·STAN·tial', pos: 'adj.', zh: '大量的；实质性的', cefr: 'B2' },
    consequently: { p: '/ˈkɒnsɪkwəntli/', s: 'CON·se·quent·ly', pos: 'adv.', zh: '因此；结果', cefr: 'B2' },
    obscure: { p: '/əbˈskjʊə/', s: 'ob·SCURE', pos: 'v.', zh: '使模糊；遮蔽', cefr: 'C1' },
    empirical: { p: '/ɪmˈpɪrɪkəl/', s: 'em·PIR·i·cal', pos: 'adj.', zh: '实证的；经验的', cefr: 'C1' },
    reconstruct: { p: '/ˌriːkənˈstrʌkt/', s: 're·con·STRUCT', pos: 'v.', zh: '重建；复原', cefr: 'C1' },
  },
  inflections: {
    hypotheses: ['hypothesis', '名词复数'],
    inspected: ['inspect', '过去式'],
  },
};

const MOCK_ROOT_INDEX: V8RootLookupIndex = {
  packId: 'test_roots',
  version: 'v8.0-test',
  families: {
    spect: { root: 'spect', meaningZh: '看', siblings: ['inspect', 'respect', 'prospect'] },
    struct: { root: 'struct', meaningZh: '建造', siblings: ['reconstruct', 'structure', 'construct'] },
  },
  entries: {
    inspect: ['spect', 'in- + spect'],
    reconstruct: ['struct', 're- + con- + struct'],
  },
};

let activeRoot: Root | null = null;
let activeContainer: HTMLDivElement | null = null;

async function flushUi(rounds = 6): Promise<void> {
  for (let i = 0; i < rounds; i++) {
    await act(async () => {
      await new Promise((r) => setTimeout(r, 20));
    });
  }
}

async function mountComponent(el: React.ReactElement): Promise<HTMLDivElement> {
  activeContainer = document.createElement('div');
  document.body.appendChild(activeContainer);
  activeRoot = createRoot(activeContainer);
  await act(async () => {
    activeRoot!.render(el);
  });
  await flushUi();
  return activeContainer;
}

function findButtonByText(container: HTMLElement, re: RegExp): HTMLButtonElement | undefined {
  return Array.from(container.querySelectorAll('button')).find((b) =>
    re.test(b.textContent || '')
  );
}

beforeEach(async () => {
  await db.fsrsCards.clear();
  await db.reviewLogs.clear();
  await db.vocabScreening.clear();
  await db.dailyActivity.clear();
  await db.atomProgress.clear();
  await db.timeMachineSnapshots.clear();
  clearV8MemoryCaches();
  injectLookupDictForTests(MOCK_DICT);
  injectRootLookupIndexForTests(MOCK_ROOT_INDEX);
});

afterEach(async () => {
  if (activeRoot) {
    await act(async () => {
      activeRoot!.unmount();
    });
    activeRoot = null;
  }
  if (activeContainer) {
    activeContainer.remove();
    activeContainer = null;
  }
  injectLookupDictForTests(null);
  injectRootLookupIndexForTests(null);
  vi.restoreAllMocks();
});

describe('V8.2 A1: Multi-Context Word Passport, mySentence & Backup', () => {
  it('deduplicates encounters, enforces max 5 cap, and unifies cross-module vocab headwords without touching root cards', async () => {
    await addOrGetFsrsCard({
      itemId: 'spect',
      source: '词根工坊',
      cardType: 'root',
      snapshot: {
        word: 'inspect',
        cardKind: 'root',
        prompt: 'spect',
        answers: ['看'],
      },
    });

    const first = await addOrGetFsrsCard({
      itemId: 'ngsl_inspect',
      source: '词汇阶梯',
      cardType: 'vocab',
      snapshot: {
        word: 'inspect',
        cardKind: 'reading_synonym',
        prompt: '检查',
        answers: ['inspect'],
      },
      encounter: { sourceLabel: '词汇阶梯', sentence: 'Engineers inspect the bridge every spring.' },
    });
    expect(first.created).toBe(true);

    const second = await addOrGetFsrsCard({
      itemId: 'byoc_vocab:inspect',
      source: 'BYOC 个人语料',
      cardType: 'vocab',
      snapshot: {
        word: 'inspect',
        cardKind: 'reading_synonym',
        prompt: '检查',
        answers: ['inspect'],
      },
      encounter: { sourceLabel: 'BYOC 个人语料', sentence: 'New contributors inspect these concise records.' },
    });
    expect(second.created).toBe(false);
    expect(second.card.cardId).toBe(first.card.cardId);

    const dup = await recordWordEncounterByWord('inspect', {
      sourceLabel: '阅读工坊',
      sentence: 'New contributors inspect these concise records.',
    });
    expect(dup.appended).toBe(false);
    expect(dup.card?.snapshot.encounters?.length).toBe(2);

    for (let i = 1; i <= 5; i++) {
      await appendWordEncounter(first.card.cardId, {
        sourceLabel: `阅读 #${i}`,
        sentence: `Sample context sentence number ${i} to inspect carefully.`,
      });
    }
    const finalCard = await db.fsrsCards.get(first.card.cardId);
    expect(finalCard?.snapshot.encounters?.length).toBe(5);
    expect(finalCard?.snapshot.encounters?.[0].sourceLabel).toBe('阅读 #1');
    expect(finalCard?.snapshot.encounters?.[4].sourceLabel).toBe('阅读 #5');

    const rootCard = await db.fsrsCards.get('root:spect');
    expect(rootCard?.snapshot.encounters).toBeUndefined();

    await updateCardMySentence(first.card.cardId, 'Auditors inspect safety logs before launch.');
    const exported = await exportProgressSnapshotV8();
    await db.fsrsCards.clear();
    const preview = parseAndValidateBackupV8(JSON.stringify(exported));
    await applyValidatedBackupV8(preview);
    const restored = await db.fsrsCards.get(first.card.cardId);
    expect(restored?.snapshot.encounters?.length).toBe(5);
    expect(restored?.snapshot.mySentence).toBe('Auditors inspect safety logs before launch.');
  });

  it('extracts clean surrounding sentence and infers module source label', () => {
    const block = 'First short line. Urban planners inspect walkable streets regularly! Third sentence here.';
    expect(extractSentenceContainingWord(block, 'inspect')).toBe(
      'Urban planners inspect walkable streets regularly!'
    );
    expect(extractSentenceContainingWord('A ________ sentence with inspect.', 'inspect')).toBeUndefined();
    expect(inferLookupSourceLabelFromContext(null, '#/ielts/reading')).toBe('阅读工坊');
    expect(inferLookupSourceLabelFromContext(null, '#/foundation/immersion')).toBe('真实语境输入');
  });

  it('FsrsView hides Word Passport & mySentence strictly BEFORE flip and reveals them AFTER flip', async () => {
    const res = await addOrGetFsrsCard({
      itemId: 'passport_test_1',
      source: '词汇阶梯',
      cardType: 'vocab',
      snapshot: {
        word: 'inspect',
        cardKind: 'reading_synonym',
        prompt: 'inspect — 回想中文释义',
        answers: ['inspect'],
        zhHint: '检查；视察',
        mySentence: 'We inspect the pipeline every Friday.',
      },
      encounter: {
        sourceLabel: 'BYOC 个人语料',
        sentence: 'Inspect the logs before deploying.',
      },
      dueOffsetMs: -60_000,
    });
    expect(res.created).toBe(true);

    const container = await mountComponent(
      React.createElement(FsrsView, {
        useSoftKeyboard: false,
        onNotify: vi.fn(),
      })
    );

    // Strictly hidden before flip!
    expect(container.querySelector('[data-fsrs-word-passport="true"]')).toBeNull();
    expect(container.querySelector('[data-fsrs-my-sentence="true"]')).toBeNull();

    const flipBtn = findButtonByText(container, /显示释义与发音|翻面/);
    expect(flipBtn).toBeTruthy();
    await act(async () => {
      flipBtn!.click();
    });
    await flushUi();

    expect(container.querySelector('[data-fsrs-word-passport="true"]')).not.toBeNull();
    expect(container.textContent).toContain('Inspect the logs before deploying.');
    expect(container.textContent).toContain('We inspect the pipeline every Friday.');

    const editBtn = findButtonByText(container, /编辑我的例句/);
    expect(editBtn).toBeTruthy();
    await act(async () => {
      editBtn!.click();
    });
    await flushUi();

    expect(container.querySelector('[data-fsrs-my-sentence-editor="true"]')).not.toBeNull();
    expect(container.textContent).toContain('Harper 检查我的造句');
  });
});

describe('V8.2 A2: BYOC Offline Corpus Workbench', () => {
  it('cleans SRT/WebVTT timestamps, handles 10,000+ word input via chunking smoothly, and builds Dictogloss', () => {
    const srt = `WEBVTT\n\n1\n00:00:01.000 --> 00:00:04.000\nAlthough teams inspect empirical records, substantial ambiguity remains.\n\n2\n00:00:05.000 --> 00:00:08.000\nConsequently, they reconstruct each hypothesis carefully.`;
    const cleaned = cleanByocRawText(srt);
    expect(cleaned.wasSubtitleCleaned).toBe(true);
    expect(cleaned.text).not.toContain('-->');

    const baseSent =
      'Although researchers inspect empirical hypotheses carefully, substantial obstacles consequently obscure immediate consensus. ';
    const hugeText = baseSent.repeat(850); // ~10,200 words
    const t0 = performance.now();
    const chunks = sliceByocChunks(hugeText);
    const analysis = analyzeByocCorpus({
      rawText: hugeText,
      dict: MOCK_DICT,
      rootIndex: MOCK_ROOT_INDEX,
      knownWords: new Set(['teams']),
      enrolledWords: new Set(),
      chunkIndex: 0,
    });
    const elapsedMs = performance.now() - t0;

    expect(chunks.length).toBeGreaterThan(1);
    expect(analysis.totalChunks).toBe(chunks.length);
    expect(analysis.unknownWords.some((w) => w.headword === 'hypothesis')).toBe(true);
    expect(analysis.rootWords.some((w) => w.headword === 'inspect')).toBe(true);
    expect(elapsedMs).toBeLessThan(800);

    const dg = buildByocDictoglossParagraph({
      sentences: analysis.sentences.slice(0, 2),
      dict: MOCK_DICT,
      maxBlanks: 4,
    });
    expect(dg).not.toBeNull();
    expect(dg!.blanks.length).toBeGreaterThanOrEqual(2);
    const answers = dg!.blanks.map((b) => b.answer);
    const report = evaluateDictoglossSubmission(dg!, answers);
    expect(report.acceptedCount).toBe(report.totalBlanks);
  });

  it('distinguishes Original Corpus vs AI Expansion and forbids ContextualTutorDrawer during Dictogloss answering', async () => {
    const container = await mountComponent(
      React.createElement(ByocStudioView, { onNotify: vi.fn() })
    );

    expect(container.querySelector('[data-byoc-origin-badge="original"]')).not.toBeNull();
    expect(container.querySelector('[data-byoc-origin-badge="ai"]')).not.toBeNull();

    const sampleBtn = findButtonByText(container, /填入技术文章示例/);
    expect(sampleBtn).toBeTruthy();
    await act(async () => {
      sampleBtn!.click();
    });
    await flushUi();

    const syntaxTab = findButtonByText(container, /长难句拆解（/);
    expect(syntaxTab).toBeTruthy();
    await act(async () => {
      syntaxTab!.click();
    });
    await flushUi();
    expect(container.querySelector('[data-contextual-tutor="byoc_syntax"]')).not.toBeNull();

    const dgBtn = findButtonByText(container, /一键生成 Dictogloss 挖空练/);
    expect(dgBtn).toBeTruthy();
    await act(async () => {
      dgBtn!.click();
    });
    await flushUi();

    expect(container.querySelector('[data-byoc-dictogloss="true"]')).not.toBeNull();
    expect(container.querySelector('[data-contextual-tutor="byoc_syntax"]')).toBeNull();
    expect(container.querySelector('[data-byoc-dictogloss-original="true"]')).toBeNull();

    const submitBtn = findButtonByText(container, /提交核对挖空答案/);
    expect(submitBtn).toBeTruthy();
    await act(async () => {
      submitBtn!.click();
    });
    await flushUi();
    expect(container.querySelector('[data-contextual-tutor="byoc_syntax"]')).not.toBeNull();
  });
});

describe('V8.2 A3: Monthly Growth Review Card & Safari Delayed Revoke', () => {
  it('separates FSRS mastered vs screened_known, computes Time Machine delta, and renders valid SVG', () => {
    const summary = buildMonthlyReviewSummary({
      yearMonth: '2026-12',
      streakDays: 14,
      activityRows: [
        { dayKey: '2026-12-10', reviewsCount: 30, listeningCount: 12, readingCount: 2, outputCount: 1, completedSteps: [] },
        { dayKey: '2026-12-20', reviewsCount: 45, listeningCount: 8, readingCount: 3, outputCount: 2, completedSteps: [] },
        { dayKey: '2026-11-30', reviewsCount: 99, listeningCount: 99, readingCount: 9, outputCount: 9, completedSteps: [] },
      ],
      fsrsCards: [
        {
          cardId: 'vocab:a',
          itemId: 'a',
          source: 'ngsl',
          cardType: 'vocab',
          snapshot: {
            word: 'a',
            cardKind: 'reading_synonym',
            prompt: 'a',
            answers: ['a'],
            encounters: [{ sourceLabel: 'BYOC', sentence: 'A sample sentence.', addedAt: 1 }],
            mySentence: 'My sentence.',
          },
          due: 0,
          stability: 30,
          difficulty: 5,
          elapsed_days: 5,
          scheduled_days: 30,
          learning_steps: 0,
          reps: 4,
          lapses: 0,
          state: 2,
        },
      ],
      atomRows: [
        { atomId: 'atom:clinic:spell_plurals', domain: 'clinic', status: 'mastered', masteryScore: 95, attempts: 1, lastPracticedAt: 1 },
        { atomId: 'atom:clinic:spell_dates_days', domain: 'clinic', status: 'exempt_by_cat', masteryScore: 85, attempts: 0, lastPracticedAt: 1 },
      ],
      screenedKnownCount: 120,
      timeMachineSnapshots: [
        {
          snapshotId: 'tm1',
          mode: 'writing',
          promptId: 'p1',
          promptTitle: 'T1',
          createdAt: Date.UTC(2026, 11, 1),
          durationSec: 600,
          rawText: 'day1',
          metrics: {
            wordCount: 120, uniqueWords: 70, ttr: 0.58, rootTtr: 6.4, sentenceCount: 7,
            avgSentenceLength: 17, b2c1WordCount: 12, b2c1Ratio: 0.1, targetCollocHits: 2,
            matchedCollocs: [], wpm: null, fillerTotal: 0, fillerRatePer100Words: 0,
          },
        },
        {
          snapshotId: 'tm2',
          mode: 'writing',
          promptId: 'p1',
          promptTitle: 'T1',
          createdAt: Date.UTC(2026, 11, 27),
          durationSec: 600,
          rawText: 'day27',
          metrics: {
            wordCount: 160, uniqueWords: 105, ttr: 0.66, rootTtr: 8.3, sentenceCount: 8,
            avgSentenceLength: 20, b2c1WordCount: 32, b2c1Ratio: 0.2, targetCollocHits: 6,
            matchedCollocs: [], wpm: null, fillerTotal: 0, fillerRatePer100Words: 0,
          },
        },
      ],
      now: new Date(Date.UTC(2026, 11, 27)),
    });

    expect(summary.activeDaysInMonth).toBe(2);
    expect(summary.monthlyReviews).toBe(75);
    expect(summary.masteredFsrsCount).toBe(1);
    expect(summary.screenedKnownCount).toBe(120);
    expect(summary.passportEncountersTotal).toBe(1);
    expect(summary.mySentencesCount).toBe(1);
    expect(summary.timeMachine.b2c1DeltaPct).toBe(10);
    expect(summary.timeMachine.collocDelta).toBe(4);

    const svg = renderMonthlyReviewCardSvg(summary);
    expect(svg.startsWith('<svg')).toBe(true);
    expect(svg).toContain('2026 年 12 月');
    expect(svg).toContain('+10%');
    expect(svg).toContain('初筛秒认跳过（独立口径）');
  });

  it('delays URL.revokeObjectURL by 1000ms for Safari compatibility', () => {
    vi.useFakeTimers();
    const createSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock-card');
    const revokeSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});

    triggerDelayedBlobDownload(new Blob(['ok'], { type: 'image/png' }), 'card.png');
    expect(createSpy).toHaveBeenCalledTimes(1);
    expect(revokeSpy).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1000);
    expect(revokeSpy).toHaveBeenCalledWith('blob:mock-card');
    vi.useRealTimers();
  });
});

describe('V8.2 A4: Phonetics Clinic Pack Schema & Integrity', () => {
  it('validates generated web/public/packs/v8/clinic_phonetics.json (14 groups + 8 syllable/stress cards)', () => {
    const packPath = path.resolve(process.cwd(), 'public/packs/v8/clinic_phonetics.json');
    expect(fs.existsSync(packPath)).toBe(true);
    const raw = JSON.parse(fs.readFileSync(packPath, 'utf-8'));
    const parsed = V8ClinicPhoneticsPackSchema.parse(raw);
    expect(parsed.totalGroups).toBe(14);
    expect(parsed.groups.length).toBe(14);
    expect(parsed.totalStressCards).toBe(8);
    expect(parsed.stressCards.length).toBe(8);
    expect(parsed.atomId).toBe('atom:clinic:phonetics_minimal_pairs');
  });
});
