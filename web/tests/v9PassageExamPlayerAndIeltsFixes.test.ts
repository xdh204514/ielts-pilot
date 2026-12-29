// @vitest-environment happy-dom
import fs from 'node:fs';
import path from 'node:path';
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { clearV8MemoryCaches, db, upsertCorpusPack } from '../src/db/db';
import { sanitizeSvgMarkup } from '../src/engine/sanitizeSvg';
import {
  classifyTfngMistakeTags,
  evaluatePassageExamSubmission,
  mergeUnifiedReadingPassages,
  PassageExamPlayer,
  preparePassageMcqOptions,
  type PassageExamPassage,
} from '../src/features/reading/PassageExamPlayer';
import { ReadingView, TRAP_LABELS } from '../src/modules/ReadingView';
import { WritingView } from '../src/modules/WritingView';
import { ieltsTrack } from '../src/tracks/ieltsTrack';
import { CorpusPackSchema } from '../src/types/pack';
import { V8GradedReadingPackSchema, V8IeltsDrillsPackSchema } from '../src/types/v8';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const PACKS_DIR = path.resolve(__dirname, '../public/packs');
const V8_DIR = path.join(PACKS_DIR, 'v8');
const SRC_DIR = path.resolve(__dirname, '../src');

function readJsonFile(fullPath: string): unknown {
  return JSON.parse(fs.readFileSync(fullPath, 'utf-8'));
}

function collectSourceFiles(dir: string): string[] {
  const files: string[] = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) files.push(...collectSourceFiles(p));
    else if (/\.(ts|tsx)$/.test(ent.name)) files.push(p);
  }
  return files;
}

async function flushUi(rounds = 6, delayMs = 20): Promise<void> {
  for (let i = 0; i < rounds; i++) {
    await act(async () => {
      await new Promise((r) => setTimeout(r, delayMs));
    });
  }
}

describe('V9 PR-2.3 — Unified 21-Passage PassageExamPlayer, 14 TRAP_LABELS, FALSE vs NG Attribution & Task 1 Anti-Spoiler SVGs', () => {
  let container: HTMLDivElement;
  let root: Root | null = null;

  beforeEach(async () => {
    clearV8MemoryCaches();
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
    vi.unstubAllGlobals();
  });

  it('1) deletes ReadingEnduranceDrill.tsx, keeps zero bare React.lazy / regex lookbehinds, and unifies & grades all 21 passages (6×450w + 15×800w) plus paragraph_matching', async () => {
    // ReadingEnduranceDrill.tsx MUST be deleted
    expect(
      fs.existsSync(path.join(SRC_DIR, 'features/drills/ReadingEnduranceDrill.tsx'))
    ).toBe(false);

    // Guardrail §3: zero bare React.lazy and zero JS regex lookbehinds across web/src
    for (const file of collectSourceFiles(SRC_DIR)) {
      const code = fs.readFileSync(file, 'utf-8');
      if (!file.endsWith('lazyWithRetry.ts')) {
        expect(code).not.toMatch(/\bReact\.lazy\s*\(/);
      }
      expect(code).not.toContain('(?<=');
      expect(code).not.toContain('(?<!');
    }

    const gradedRaw = readJsonFile(path.join(V8_DIR, 'graded_reading.json'));
    const drillsRaw = readJsonFile(path.join(V8_DIR, 'ielts_drills.json'));
    const gradedPack = V8GradedReadingPackSchema.parse(gradedRaw);
    const drillsPack = V8IeltsDrillsPackSchema.parse(drillsRaw);

    const unified = mergeUnifiedReadingPassages(gradedPack, drillsPack);
    const medium450 = unified.filter((p) => p.tier === 'medium_450');
    const full800 = unified.filter((p) => p.tier === 'full_800');

    expect(unified).toHaveLength(21);
    expect(medium450).toHaveLength(6);
    expect(full800).toHaveLength(15);

    // Every single one of the 21 passages MUST score 100% when answered with its exact attemptSeed
    for (const passage of unified) {
      const attemptSeed = `${passage.passageId}:try_1`;
      const perfectAnswers: Record<string, string> = {};

      for (const q of passage.questions) {
        if (
          q.qType === 'mcq' ||
          ((q.qType === 'matching_heading' || q.qType === 'matching_headings') &&
            q.options &&
            q.options.length > 0)
        ) {
          const shuf = preparePassageMcqOptions(q, attemptSeed);
          perfectAnswers[q.questionId] = String(shuf.correctIndex);
        } else {
          perfectAnswers[q.questionId] = q.answer;
        }
      }

      const gradedRes = evaluatePassageExamSubmission({
        passage,
        answers: perfectAnswers,
        attemptSeed,
      });
      expect(gradedRes.correctCount).toBe(passage.questions.length);
      expect(gradedRes.accuracyPct).toBe(100);
    }

    // Also verify Phase 3 CET-4/CET-6 paragraph_matching + gap word-limit enforcement in PassageExamPlayer
    const cetReadySample: PassageExamPassage = {
      ...full800[10],
      passageId: 'cet_ready_sample',
      questions: [
        ...full800[10].questions.slice(0, 2),
        {
          questionId: 'cet_pm_1',
          qType: 'paragraph_matching',
          prompt: 'Which paragraph discusses micro-scale cooling interventions in historic city cores?',
          answer: 'E',
          evidenceParagraph: 'E',
          evidenceQuote: full800[10].paragraphs[0].text.slice(0, 40),
          errorTag: 'reading_anchor_miss',
          explanationZh: '定位 E 段历史街区微改造措施。',
        },
      ],
    };
    const pmEval = evaluatePassageExamSubmission({
      passage: cetReadySample,
      answers: { cet_pm_1: 'e' },
      attemptSeed: 'cet_ready_sample:try_1',
    });
    expect(pmEval.outcomes.find((o) => o.questionId === 'cet_pm_1')?.isCorrect).toBe(true);

    // Mount PassageExamPlayer directly with paragraph_matching schema to verify interactive rendering
    root = createRoot(container);
    await act(async () => {
      root!.render(
        React.createElement(PassageExamPlayer, {
          passage: cetReadySample,
          useSoftKeyboard: false,
          onBack: () => {},
          onNotify: () => {},
        })
      );
    });
    await flushUi(4, 15);
    expect(container.textContent).toContain('段落信息匹配 (A–J)');
    expect(container.textContent).toContain('[E]');

    // Mount ReadingView and verify direct catalog access to all 6 medium + 15 full = 21 passages
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes('graded_reading.json')) {
          return new Response(JSON.stringify(gradedRaw), { status: 200 });
        }
        if (url.includes('ielts_drills.json')) {
          return new Response(JSON.stringify(drillsRaw), { status: 200 });
        }
        return new Response(JSON.stringify({}), { status: 404 });
      })
    );

    await act(async () => {
      root!.render(
        React.createElement(ReadingView, {
          initialTierTab: 'full_800',
          useSoftKeyboard: false,
          onNotify: () => {},
        })
      );
    });
    await flushUi(8, 25);

    expect(container.textContent).toContain('2 阶 · 450 词中篇双题型 (6)');
    expect(container.textContent).toContain('3 阶 · 800 词真题级全篇限时 (15)');

    // Click the 15th full_800 passage (converted sprint passage) -> opens unified PassageExamPlayer
    const passageButtons = Array.from(container.querySelectorAll('button')).filter((b) =>
      b.textContent?.includes('开始限时实战')
    );
    expect(passageButtons).toHaveLength(15);

    await act(async () => {
      passageButtons[14].click();
    });
    await flushUi(8, 25);

    const playerEl = container.querySelector('[data-passage-exam-player="true"]');
    expect(playerEl).not.toBeNull();
    expect(playerEl!.getAttribute('data-submitted')).toBe('false');
  });

  it('2) covers all 14 Reading trapTypes in Chinese TRAP_LABELS and records distinct errorTags for FALSE contradiction vs NOT GIVEN over-inference', async () => {
    const starterPack = CorpusPackSchema.parse(
      readJsonFile(path.join(PACKS_DIR, 'starter_public.json'))
    );
    await upsertCorpusPack(starterPack);

    const distinctTrapTypes = Array.from(
      new Set(starterPack.reading.map((item) => item.trapType))
    ).sort();
    expect(distinctTrapTypes).toHaveLength(14);

    // Every one of the 14 trapTypes MUST have a clear Chinese label in TRAP_LABELS (zero snake_case fallback)
    for (const trap of distinctTrapTypes) {
      const label = TRAP_LABELS[trap];
      expect(label, `Missing TRAP_LABELS entry for ${trap}`).toBeDefined();
      expect(label).not.toContain('_');
      expect(/[\u4e00-\u9fff]/.test(label)).toBe(true);
    }

    // Verify ieltsTrack maps `ielts:tfng_false_contradiction` cleanly and distinctly from `tfng_overinference`
    const falseAtoms = ieltsTrack.mapErrorToFoundationAtoms('ielts:tfng_false_contradiction');
    const ngAtoms = ieltsTrack.mapErrorToFoundationAtoms('tfng_overinference');
    expect(falseAtoms.length).toBeGreaterThan(0);
    expect(falseAtoms).not.toEqual(ngAtoms);

    // Pick one FALSE contradiction item (e.g. polarity_contradiction) & one NOT GIVEN item (e.g. cause_unmentioned)
    const falseItem = starterPack.reading.find(
      (r) => r.answer === 'FALSE' && r.trapType === 'polarity_contradiction'
    )!;
    const ngItem = starterPack.reading.find(
      (r) => r.answer === 'NOT GIVEN' && r.trapType === 'cause_unmentioned'
    )!;
    expect(falseItem).toBeDefined();
    expect(ngItem).toBeDefined();

    expect(
      classifyTfngMistakeTags({
        expectedAnswer: falseItem.answer,
        userChoice: 'TRUE',
        trapType: falseItem.trapType,
      })
    ).toContain('ielts:tfng_false_contradiction');
    expect(
      classifyTfngMistakeTags({
        expectedAnswer: falseItem.answer,
        userChoice: 'NOT GIVEN',
        trapType: falseItem.trapType,
      })
    ).not.toContain('tfng_overinference');

    expect(
      classifyTfngMistakeTags({
        expectedAnswer: ngItem.answer,
        userChoice: 'FALSE',
        trapType: ngItem.trapType,
      })
    ).toEqual(['tfng_overinference']);

    // End-to-end DOM check in ReadingView: answer FALSE item wrongly, then NOT GIVEN item wrongly
    const gradedRaw = readJsonFile(path.join(V8_DIR, 'graded_reading.json'));
    const drillsRaw = readJsonFile(path.join(V8_DIR, 'ielts_drills.json'));
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes('graded_reading.json')) {
          return new Response(JSON.stringify(gradedRaw), { status: 200 });
        }
        if (url.includes('ielts_drills.json')) {
          return new Response(JSON.stringify(drillsRaw), { status: 200 });
        }
        return new Response(JSON.stringify({}), { status: 404 });
      })
    );

    root = createRoot(container);
    await act(async () => {
      root!.render(
        React.createElement(ReadingView, {
          initialItemIds: [falseItem.itemId, ngItem.itemId],
          useSoftKeyboard: false,
          onNotify: () => {},
        })
      );
    });
    await flushUi(8, 25);

    // Answer item 1 (expected FALSE) with TRUE
    const trueBtn1 = Array.from(container.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'TRUE'
    )!;
    await act(async () => {
      trueBtn1.click();
    });
    await flushUi(6, 20);

    // Advance to item 2 (expected NOT GIVEN) and answer with FALSE
    const nextBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('继续下一篇')
    )!;
    await act(async () => {
      nextBtn.click();
    });
    await flushUi(4, 20);

    const falseBtn2 = Array.from(container.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'FALSE'
    )!;
    await act(async () => {
      falseBtn2.click();
    });
    await flushUi(6, 20);

    const ledgerRows = await db.mistakeLedger.toArray();
    const falseMistake = ledgerRows.find((m) => m.itemId === falseItem.itemId)!;
    const ngMistake = ledgerRows.find((m) => m.itemId === ngItem.itemId)!;
    expect(falseMistake).toBeDefined();
    expect(ngMistake).toBeDefined();

    expect(falseMistake.errorTags).toContain('ielts:tfng_false_contradiction');
    expect(falseMistake.errorTags).not.toContain('tfng_overinference');
    expect(falseMistake.atomIds).toEqual(expect.arrayContaining(falseAtoms));

    expect(ngMistake.errorTags).toContain('tfng_overinference');
    expect(ngMistake.errorTags).not.toContain('ielts:tfng_false_contradiction');
  });

  it('3) upgrades all 7 Task 1 prompts (incl. 0007 Portside Harbour map) to sanitized anti-spoiler SVGs & defaults WritingView collocations to collapsed with reset on prompt switch', async () => {
    const starterPack = CorpusPackSchema.parse(
      readJsonFile(path.join(PACKS_DIR, 'starter_public.json'))
    );
    const task1Prompts = starterPack.writing.filter((w) => w.taskType === 'task1');
    expect(task1Prompts).toHaveLength(7);

    for (const p of task1Prompts) {
      expect(p.visualKind, `${p.itemId} must be svg`).toBe('svg');
      expect(p.visualData.trim().startsWith('<svg')).toBe(true);
      const sanitized = sanitizeSvgMarkup(p.visualData);
      expect(sanitized.startsWith('<svg')).toBe(true);
      expect(sanitized.length).toBeGreaterThan(200);
      expect(sanitized).not.toMatch(/<script|<foreignObject|<iframe|onload=/i);
    }

    // Specifically inspect 0007 Portside Harbour 1995 vs Present Day transformation map SVG
    const harbourMap = task1Prompts.find((w) => w.itemId === 'starter:write:0007')!;
    expect(harbourMap).toBeDefined();
    expect(harbourMap.visualKind).toBe('svg');
    expect(harbourMap.visualData).toContain('1995 Layout');
    expect(harbourMap.visualData).toContain('Present Layout');
    expect(harbourMap.visualData).toContain('Maritime Museum');
    expect(harbourMap.visualData).toContain('Passenger Tramway');

    // Mount WritingView and verify "本题高分搭配" defaults to collapsed (false) and resets on prompt switch
    await upsertCorpusPack(starterPack);

    root = createRoot(container);
    await act(async () => {
      root!.render(
        React.createElement(WritingView, {
          initialTaskType: 'task1',
          initialMode: 'desk',
          onNotify: () => {},
        })
      );
    });
    await flushUi(8, 25);

    const prompt1FirstColloc = task1Prompts[0].collocations[0].phrase;
    const prompt2FirstColloc = task1Prompts[1].collocations[0].phrase;

    const getToggleBtn = () =>
      container.querySelector<HTMLButtonElement>('[data-writing-collocations-toggle="true"]');

    // 1. Default state MUST be collapsed (`aria-expanded="false"`), hiding collocation phrases (Guardrails §1.1)
    expect(getToggleBtn()).not.toBeNull();
    expect(getToggleBtn()!.getAttribute('aria-expanded')).toBe('false');
    expect(container.textContent).not.toContain(prompt1FirstColloc);

    // 2. User explicitly clicks to opt-in expand -> collocations become visible
    await act(async () => {
      getToggleBtn()!.click();
    });
    await flushUi(2);
    expect(getToggleBtn()!.getAttribute('aria-expanded')).toBe('true');
    expect(container.textContent).toContain(prompt1FirstColloc);

    // 3. Switch to Prompt #2 -> `showCollocations` MUST reset to `false` (collapsed)!
    const prompt2Pill = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('题 2 ·')
    )!;
    expect(prompt2Pill).toBeDefined();

    await act(async () => {
      prompt2Pill.click();
    });
    await flushUi(4);

    expect(getToggleBtn()!.getAttribute('aria-expanded')).toBe('false');
    expect(container.textContent).not.toContain(prompt2FirstColloc);
  });
});
