// @vitest-environment happy-dom
import fs from 'node:fs';
import path from 'node:path';
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { db, PARAPHRASE_BANK_REFLOW_ATOM_ID } from '../src/db/db';
import {
  evaluateGradedReadingSubmission,
  GradedReadingPlayer,
  prepareGradedMcqOptions,
} from '../src/features/reading/GradedReadingPlayer';
import { V8GradedReadingPackSchema } from '../src/types/v8';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const PACKS_V8_DIR = path.resolve(__dirname, '../public/packs/v8');

async function flushUi(rounds = 5): Promise<void> {
  for (let i = 0; i < rounds; i++) {
    await act(async () => {
      await new Promise((r) => setTimeout(r, 20));
    });
  }
}

describe('V8.1 Block B — Graded Academic Reading Pack (6x450w + 4x800w) & GradedReadingPlayer', () => {
  let container: HTMLDivElement | null = null;
  let root: Root | null = null;

  beforeEach(async () => {
    await db.delete();
    await db.open();
  });

  afterEach(async () => {
    if (root) {
      await act(async () => {
        root?.unmount();
      });
      root = null;
    }
    if (container) {
      container.remove();
      container = null;
    }
  });

  it('validates v8/graded_reading.json schema (6x450w + 4x800w = 10 passages), verbatim evidence quotes & shared-seed grading', () => {
    const raw = JSON.parse(fs.readFileSync(path.join(PACKS_V8_DIR, 'graded_reading.json'), 'utf-8'));
    const pack = V8GradedReadingPackSchema.parse(raw);

    expect(pack.totalPassages).toBe(10);
    expect(pack.mediumCount).toBe(6);
    expect(pack.fullCount).toBe(4);

    for (const p of pack.passages) {
      const paraMap = new Map(p.paragraphs.map((pa) => [pa.label, pa.text]));
      const seed = `${p.passageId}:try_1`;
      const perfectAnswers: Record<string, string> = {};

      for (const q of p.questions) {
        const paraText = paraMap.get(q.evidenceParagraph) || '';
        expect(paraText).toContain(q.evidenceQuote);

        if (q.qType === 'mcq') {
          const shuf = prepareGradedMcqOptions(q, seed);
          perfectAnswers[q.questionId] = String(shuf.correctIndex);
        } else {
          perfectAnswers[q.questionId] = q.answer;
        }
      }

      // Selecting every correct displayed option with the SAME attemptSeed MUST score 100% (Guardrails §1.4)
      const res = evaluateGradedReadingSubmission({
        passage: p,
        answers: perfectAnswers,
        attemptSeed: seed,
      });
      expect(res.correctCount).toBe(p.questions.length);
      expect(res.accuracyPct).toBe(100);
    }
  });

  it('GradedReadingPlayer hides answers & tutor drawer before submit, reveals post-submit, and logs ADR-07 mistakeLedger events', async () => {
    const pack = V8GradedReadingPackSchema.parse(
      JSON.parse(fs.readFileSync(path.join(PACKS_V8_DIR, 'graded_reading.json'), 'utf-8'))
    );
    const fullPassage = pack.passages.find((p) => p.tier === 'full_800')!;
    expect(fullPassage).toBeDefined();

    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);

    await act(async () => {
      root!.render(
        React.createElement(GradedReadingPlayer, {
          passage: fullPassage,
          useSoftKeyboard: false,
          onBack: () => {},
          onNotify: () => {},
        })
      );
    });
    await flushUi();

    // Anti-spoiler BEFORE submission: zero explanations, zero tutor drawer, clear x/y progress
    expect(container.textContent).toContain(`进度 0 / ${fullPassage.questions.length}`);
    expect(container.textContent).not.toContain('标准答案：');
    expect(container.querySelector('[data-contextual-tutor]')).toBeNull();

    // Submit without answering (triggers wrong outcomes + ADR-07 mistakeLedger writes)
    const submitBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('交卷批改')
    )!;
    expect(submitBtn).toBeDefined();

    await act(async () => {
      submitBtn.click();
    });
    await flushUi(8);

    // Post-submit reveals answers, evidence highlight, and controlled ContextualTutorDrawer
    expect(container.textContent).toContain('交卷成绩：');
    expect(container.textContent).toContain('标准答案：');
    expect(container.querySelector('mark')).not.toBeNull();
    expect(container.querySelector('[data-contextual-tutor="ielts_review"]')).not.toBeNull();

    // Verify ADR-07 mistakeLedger recorded mistakes & mapped synonym_paraphrase to paraphrase_bank
    const mistakes = await db.mistakeLedger.toArray();
    expect(mistakes.length).toBe(fullPassage.questions.length);
    const synMistake = mistakes.find((m) => m.errorTags.includes('synonym_paraphrase'));
    if (synMistake) {
      expect(synMistake.atomIds).toContain(PARAPHRASE_BANK_REFLOW_ATOM_ID);
      expect(synMistake.atomIds.some((id) => id.startsWith('atom:root:'))).toBe(false);
    }
  });
});
