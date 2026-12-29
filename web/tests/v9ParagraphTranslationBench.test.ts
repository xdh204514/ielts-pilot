// @vitest-environment happy-dom
import fs from 'node:fs';
import path from 'node:path';
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildFlowStepId, db, getStudyDayKey } from '../src/db/db';
import {
  alignLearnerTranslationToSegments,
  computeCetTranslation15PtScore,
  ParagraphTranslationBench,
} from '../src/features/benchmark/ParagraphTranslationBench';
import { aiGateway } from '../src/services/aiGateway';
import {
  V8TrackBenchmarkPackSchema,
  type V8TrackBenchmarkPack,
} from '../src/types/v8';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const PACKS_V8_DIR = path.resolve(__dirname, '../public/packs/v8');

function loadCetPack(name: 'track_cet4.json' | 'track_cet6.json'): V8TrackBenchmarkPack {
  return V8TrackBenchmarkPackSchema.parse(
    JSON.parse(fs.readFileSync(path.join(PACKS_V8_DIR, name), 'utf-8'))
  );
}

function setTextareaValue(el: HTMLTextAreaElement, value: string): void {
  const setter = Object.getOwnPropertyDescriptor(
    window.HTMLTextAreaElement.prototype,
    'value'
  )?.set;
  setter?.call(el, value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

let activeRoot: Root | null = null;
let activeHost: HTMLDivElement | null = null;

async function flushUi(rounds = 5): Promise<void> {
  for (let i = 0; i < rounds; i++) {
    await act(async () => {
      await new Promise((r) => setTimeout(r, 15));
    });
  }
}

async function mount(el: React.ReactElement): Promise<HTMLDivElement> {
  activeHost = document.createElement('div');
  document.body.appendChild(activeHost);
  activeRoot = createRoot(activeHost);
  await act(async () => {
    activeRoot!.render(el);
  });
  await flushUi();
  return activeHost;
}

describe('PR-3.2 — ParagraphTranslationBench (CET-4 / CET-6 Paragraph C-to-E Translation)', () => {
  const cet4Pack = loadCetPack('track_cet4.json');
  const cet6Pack = loadCetPack('track_cet6.json');

  beforeEach(async () => {
    await db.delete();
    await db.open();
  });

  afterEach(async () => {
    if (activeRoot) {
      await act(async () => {
        activeRoot!.unmount();
      });
      activeRoot = null;
    }
    if (activeHost) {
      activeHost.remove();
      activeHost = null;
    }
    vi.restoreAllMocks();
  });

  it('1) defaults vocabularyScaffold to collapsed (false), hides reference translations upfront, and resets scaffold on prompt switch', async () => {
    const prompts = cet4Pack.sections.translation;
    const host = await mount(
      React.createElement(ParagraphTranslationBench, {
        trackId: 'cet4',
        prompts,
        onNotify: () => {},
      })
    );

    expect(host.querySelector('[data-translation-source-zh]')?.textContent).toContain('竹编');
    expect(host.querySelector('[data-vocab-scaffold-panel]')).toBeNull();
    expect(host.querySelector('[data-translation-review]')).toBeNull();
    expect(host.textContent).not.toContain(prompts[0].segments[0].referenceEn);

    // Expand scaffold
    const toggleBtn = host.querySelector(
      '[data-toggle-vocab-scaffold="true"]'
    ) as HTMLButtonElement;
    await act(async () => {
      toggleBtn.click();
    });
    await flushUi(2);
    expect(host.querySelector('[data-vocab-scaffold-panel]')).not.toBeNull();
    expect(host.textContent).toContain(prompts[0].vocabularyScaffold[0].phrase);

    // Switch to Prompt 2 -> vocabularyScaffold MUST reset back to false!
    const prompt2Btn = host.querySelector(
      `[data-translation-prompt-btn="${prompts[1].translationId}"]`
    ) as HTMLButtonElement;
    await act(async () => {
      prompt2Btn.click();
    });
    await flushUi(2);
    expect(host.querySelector('[data-vocab-scaffold-panel]')).toBeNull();
    expect(host.querySelector('[data-translation-source-zh]')?.textContent).toContain('社区食堂');
  });

  it('2) aligns 1:1, split (M > N), and partial (M < N) learner paragraphs and scores all 5 rubric tiers deterministically', () => {
    const prompt = cet4Pack.sections.translation[0];

    // Exact 1:1 high-quality reference paragraph -> Tier 1 (13–15)
    const highAligned = alignLearnerTranslationToSegments(
      prompt.referenceParagraphEn,
      prompt.segments
    );
    expect(highAligned).toHaveLength(prompt.segments.length);
    expect(highAligned.every((s) => s.redlines.length === 0)).toBe(true);
    const highRubric = computeCetTranslation15PtScore({
      rubricId: 'cet4_15pt_v1',
      alignedSegments: highAligned,
    });
    expect(highRubric.score15).toBeGreaterThanOrEqual(13);
    expect(highRubric.tierRange).toBe('13–15');

    // Split 5-sentence input for 4 segments (M > N) -> monotonically merges onto matching segment
    const fiveSentences = [
      prompt.segments[0].referenceEn,
      prompt.segments[1].referenceEn,
      'Nowadays, many young designers blend modern aesthetics into ancient weaving techniques.',
      'This brings exquisite bamboo artworks into urban bookshops and international exhibitions.',
      prompt.segments[3].referenceEn,
    ].join(' ');
    const splitAligned = alignLearnerTranslationToSegments(fiveSentences, prompt.segments);
    expect(splitAligned).toHaveLength(4);
    expect(splitAligned[2].userSegmentEn).toContain('young designers');
    expect(splitAligned[2].userSegmentEn).toContain('urban bookshops');

    // Partial 1-sentence input with double-verb redline -> lower tier (<= 6)
    const weakAligned = alignLearnerTranslationToSegments(
      'Bamboo weaving are have long history in China.',
      prompt.segments
    );
    expect(weakAligned.filter((s) => s.userSegmentEn.length > 0)).toHaveLength(1);
    const weakRubric = computeCetTranslation15PtScore({
      rubricId: 'cet4_15pt_v1',
      alignedSegments: weakAligned,
    });
    expect(weakRubric.score15).toBeLessThanOrEqual(6);
    expect(['4–6', '1–3']).toContain(weakRubric.tierRange);
  });

  it('3) invokes aiGateway.evaluateSentenceOrTranslation, routes CET grammar redlines to mistakeLedger L2 atoms, records outputCount, and enrolls sentence + colloc cards to FSRS', async () => {
    const prompt = cet6Pack.sections.translation[0];
    const evalSpy = vi.spyOn(aiGateway, 'evaluateSentenceOrTranslation');

    const host = await mount(
      React.createElement(ParagraphTranslationBench, {
        trackId: 'cet6',
        prompt,
        onNotify: () => {},
      })
    );

    // Craft a learner paragraph containing a classic Chinese double-predicate redline ("there are many scholars study...")
    const learnerDraft = [
      'In Chinese history, there are many ancient scholars study astronomical calendars carefully.',
      prompt.segments[1].referenceEn,
      'Today researchers are apply digital imaging to protect ancient manuscripts.',
      prompt.segments[prompt.segments.length - 1].referenceEn,
    ].join(' ');

    const textarea = host.querySelector('[data-translation-input="true"]') as HTMLTextAreaElement;
    await act(async () => {
      setTextareaValue(textarea, learnerDraft);
    });

    const submitBtn = host.querySelector(
      '[data-translation-submit="true"]'
    ) as HTMLButtonElement;
    await act(async () => {
      submitBtn.click();
    });
    await flushUi(6);

    // 1. aiGateway.evaluateSentenceOrTranslation invoked with mode: 'cet_paragraph_translation' & trackId: 'cet6'
    expect(evalSpy).toHaveBeenCalledTimes(1);
    expect(evalSpy.mock.calls[0][0]).toMatchObject({
      trackId: 'cet6',
      mode: 'cet_paragraph_translation',
      sourceZh: prompt.sourceParagraphZh,
      userEn: learnerDraft,
    });

    // 2. Renders 15-pt score, sentence-by-sentence alignment cards, and L2 reflow atom chips
    expect(host.querySelector('[data-translation-score15="true"]')?.textContent).toMatch(
      /\d+\s*\/\s*15\s*分/
    );
    expect(host.querySelectorAll('[data-aligned-segment]').length).toBe(prompt.segments.length);
    expect(host.querySelector('[data-translation-reflow-atoms="true"]')?.textContent).toContain(
      'atom:clinic:out_double_verb'
    );

    // 3. Verify examAttempts, dailyActivity.outputCount, flowStep parity, and mistakeLedger
    const attempts = await db.examAttempts.toArray();
    expect(attempts).toHaveLength(1);
    expect(attempts[0].trackId).toBe('cet6');
    expect(attempts[0].skill).toBe('translation');
    expect(attempts[0].maxScore).toBe(15);

    const todayAct = await db.dailyActivity.get(getStudyDayKey());
    expect(todayAct?.outputCount).toBe(1);
    expect(todayAct?.completedSteps).toContain(buildFlowStepId('sentence_builder'));
    expect(todayAct?.completedSteps).toContain(buildFlowStepId('writing'));

    const mistakes = await db.mistakeLedger.toArray();
    expect(mistakes).toHaveLength(1);
    expect(mistakes[0].trackId).toBe('cet6');
    expect(mistakes[0].atomIds).toContain('atom:clinic:out_double_verb');
    expect(mistakes[0].atomIds).toContain('atom:clinic:spine_g10');

    // 4. One-click FSRS enrollment for authentic reference sentence (`cardType: 'sentence'`) + vocabulary chunk (`cardType: 'colloc'`)
    const firstSeg = prompt.segments[0];
    const enrollSentBtn = host.querySelector(
      `[data-enroll-trans-sentence="${firstSeg.segmentId}"]`
    ) as HTMLButtonElement;
    const enrollChunkBtn = host.querySelector(
      '[data-post-enroll-trans-chunk="0"]'
    ) as HTMLButtonElement;

    await act(async () => {
      enrollSentBtn.click();
      enrollChunkBtn.click();
    });
    await flushUi(4);

    const sentenceCards = await db.fsrsCards.where('cardType').equals('sentence').toArray();
    expect(sentenceCards).toHaveLength(1);
    expect(sentenceCards[0].snapshot.prompt).toBe(firstSeg.zh);
    expect(sentenceCards[0].snapshot.answers).toEqual([firstSeg.referenceEn]);

    const collocCards = await db.fsrsCards.where('cardType').equals('colloc').toArray();
    expect(collocCards).toHaveLength(1);
    expect(collocCards[0].snapshot.word).toBe(prompt.vocabularyScaffold[0].phrase);
  });
});
