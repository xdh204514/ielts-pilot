// @vitest-environment happy-dom
import fs from 'node:fs';
import path from 'node:path';
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  buildFlowStepId,
  db,
  getStudyDayKey,
  PARAPHRASE_BANK_REFLOW_ATOM_ID,
} from '../src/db/db';
import { BankedClozePlayer } from '../src/features/benchmark/BankedClozePlayer';
import { ParagraphMatchingPlayer } from '../src/features/benchmark/ParagraphMatchingPlayer';
import {
  V8TrackBenchmarkPackSchema,
  type V8TrackBenchmarkPack,
} from '../src/types/v8';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const PACKS_V8_DIR = path.resolve(__dirname, '../public/packs/v8');

function loadTrackPackFromDisk(name: 'track_cet4.json' | 'track_cet6.json'): V8TrackBenchmarkPack {
  return V8TrackBenchmarkPackSchema.parse(
    JSON.parse(fs.readFileSync(path.join(PACKS_V8_DIR, name), 'utf-8'))
  );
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

describe('PR-3.2 — BankedClozePlayer (15-Choose-10) & ParagraphMatchingPlayer (Dual-Column A–J/K)', () => {
  const cet4Pack = loadTrackPackFromDisk('track_cet4.json');
  const cet6Pack = loadTrackPackFromDisk('track_cet6.json');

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
  });

  it('1) BankedClozePlayer defaults POS & slot hints to collapsed (false), hides distractor spoilers, and resets hints on passage switch', async () => {
    const host = await mount(
      React.createElement(BankedClozePlayer, {
        trackId: 'cet4',
        passages: cet4Pack.sections.bankedCloze,
        onNotify: () => {},
      })
    );

    // Zero upfront spoilers on mount
    expect(host.querySelector('[data-bank-pos]')).toBeNull();
    expect(host.querySelector('[data-bank-morph-hint]')).toBeNull();
    expect(host.querySelector('[data-active-slot-hint]')).toBeNull();
    expect(host.querySelector('[data-cloze-postmortem]')).toBeNull();
    expect(host.querySelector('[data-cloze-progress]')?.textContent).toContain('0 / 10');

    // User opts in to both scaffolds
    const toggleBankPosBtn = host.querySelector(
      '[data-toggle-bank-pos-hints="true"]'
    ) as HTMLButtonElement;
    const toggleSlotHintBtn = host.querySelector(
      '[data-toggle-slot-syntax-hint="true"]'
    ) as HTMLButtonElement;
    await act(async () => {
      toggleBankPosBtn.click();
      toggleSlotHintBtn.click();
    });
    await flushUi(2);

    expect(host.querySelectorAll('[data-bank-pos]').length).toBe(15);
    expect(host.querySelector('[data-active-slot-hint]')).not.toBeNull();
    // Distractor label "（干扰项）" MUST NEVER leak before submission even when POS hints are expanded!
    expect(host.textContent).not.toContain('干扰项');

    // Switch to Passage 2 -> BOTH hint toggles MUST reset strictly to false!
    const passage2Btn = host.querySelector(
      `[data-banked-cloze-passage-btn="${cet4Pack.sections.bankedCloze[1].passageId}"]`
    ) as HTMLButtonElement;
    expect(passage2Btn).not.toBeNull();
    await act(async () => {
      passage2Btn.click();
    });
    await flushUi(2);

    expect(host.getAttribute('data-passage-id') || host.firstElementChild?.getAttribute('data-passage-id')).toBe(
      cet4Pack.sections.bankedCloze[1].passageId
    );
    expect(host.querySelector('[data-bank-pos]')).toBeNull();
    expect(host.querySelector('[data-active-slot-hint]')).toBeNull();
  });

  it('2) BankedClozePlayer handles click-to-fill, greys out selected bank words, grades submission, routes errors to mistakeLedger, and enrolls missed words to FSRS', async () => {
    const passage = cet4Pack.sections.bankedCloze[0];
    const notifications: string[] = [];
    const host = await mount(
      React.createElement(BankedClozePlayer, {
        trackId: 'cet4',
        passage,
        onNotify: (m) => notifications.push(m),
      })
    );

    // Fill blanks 1..8 with exact right letters, blank 9 with wrong distractor 'K', leave blank 10 wrong ('L')
    for (let i = 0; i < 8; i++) {
      const b = passage.blanks[i];
      const bankBtn = host.querySelector(
        `[data-bank-word="${b.answerLetter}"]`
      ) as HTMLButtonElement;
      await act(async () => {
        bankBtn.click();
      });
    }

    // Verify progress 8 / 10 and assigned bank words are marked selected/greyed-out with #blankNumber
    expect(host.querySelector('[data-cloze-progress]')?.textContent).toContain('8 / 10');
    const firstAnsLetter = passage.blanks[0].answerLetter;
    const firstBankBtn = host.querySelector(
      `[data-bank-word="${firstAnsLetter}"]`
    ) as HTMLButtonElement;
    expect(firstBankBtn.getAttribute('data-bank-selected')).toBe('true');
    expect(firstBankBtn.getAttribute('data-assigned-blank')).toBe('1');
    expect(firstBankBtn.className).toContain('opacity-50');

    // Test clear-on-second-click for filled blank [1], then re-fill it
    const blank1Btn = host.querySelector('[data-cloze-blank="1"]') as HTMLButtonElement;
    await act(async () => {
      blank1Btn.click(); // Focuses blank 1
    });
    await act(async () => {
      blank1Btn.click(); // Clears blank 1
    });
    expect(firstBankBtn.getAttribute('data-bank-selected')).toBe('false');
    expect(host.querySelector('[data-cloze-progress]')?.textContent).toContain('7 / 10');

    await act(async () => {
      firstBankBtn.click(); // Re-fills blank 1 and advances activeBlank to blank 9
    });
    expect(host.querySelector('[data-cloze-progress]')?.textContent).toContain('8 / 10');

    // Fill blank 9 with distractor 'K', blank 10 with distractor 'L'
    await act(async () => {
      (host.querySelector('[data-bank-word="K"]') as HTMLButtonElement).click();
    });
    await act(async () => {
      (host.querySelector('[data-bank-word="L"]') as HTMLButtonElement).click();
    });
    expect(host.querySelector('[data-cloze-progress]')?.textContent).toContain('10 / 10');

    // Submit
    const submitBtn = host.querySelector('[data-banked-cloze-submit="true"]') as HTMLButtonElement;
    await act(async () => {
      submitBtn.click();
    });
    await flushUi(5);

    // Post-mortem review rendered with 8 / 10 score
    const postmortem = host.querySelector('[data-cloze-postmortem="true"]');
    expect(postmortem).not.toBeNull();
    expect(postmortem?.textContent).toContain('8 / 10');
    expect(notifications.some((n) => n.includes('8 / 10'))).toBe(true);

    // Persistence assertions: examAttempts + dailyActivity.readingCount + mistakeLedger cross-track atoms
    const attempts = await db.examAttempts.toArray();
    expect(attempts).toHaveLength(1);
    expect(attempts[0].trackId).toBe('cet4');
    expect(attempts[0].skill).toBe('reading');
    expect(attempts[0].score).toBe(8);
    expect(attempts[0].maxScore).toBe(10);

    const todayAct = await db.dailyActivity.get(getStudyDayKey());
    expect(todayAct?.readingCount).toBe(1);
    expect(todayAct?.completedSteps).toContain(buildFlowStepId('reading'));

    const mistakes = await db.mistakeLedger.toArray();
    expect(mistakes).toHaveLength(2);
    for (const m of mistakes) {
      expect(m.trackId).toBe('cet4');
      expect(m.module).toBe('reading');
      expect(m.atomIds.length).toBeGreaterThan(0);
    }

    // 1-click batch FSRS enrollment for the 2 missed words
    const enrollMissedBtn = host.querySelector(
      '[data-enroll-missed-cloze="true"]'
    ) as HTMLButtonElement;
    expect(enrollMissedBtn).not.toBeNull();
    await act(async () => {
      enrollMissedBtn.click();
    });
    await flushUi(4);

    const cards = await db.fsrsCards.where('cardType').equals('vocab').toArray();
    expect(cards).toHaveLength(2);
    const enrolledWords = cards.map((c) => c.snapshot.word).sort();
    expect(enrolledWords).toEqual(
      [passage.blanks[8].answerWord, passage.blanks[9].answerWord].sort()
    );
  });

  it('3) ParagraphMatchingPlayer renders dual-column A–K paragraphs, enforces zero upfront spoilers, supports 1-click evidenceQuote highlight check, and routes CET-6 errors to mistakeLedger', async () => {
    const passage = cet6Pack.sections.paragraphMatching[0];
    const host = await mount(
      React.createElement(ParagraphMatchingPlayer, {
        trackId: 'cet6',
        passages: cet6Pack.sections.paragraphMatching,
        onNotify: () => {},
      })
    );

    const leftCol = host.querySelector('[data-matching-paragraphs-col="true"]')!;
    const rightCol = host.querySelector('[data-matching-statements-col="true"]')!;
    expect(leftCol).not.toBeNull();
    expect(rightCol).not.toBeNull();
    expect(leftCol.querySelectorAll('[data-matching-para]').length).toBe(
      passage.paragraphs.length
    );
    expect(rightCol.querySelectorAll('[data-matching-statement]').length).toBe(10);

    // Zero upfront spoilers before submission
    expect(host.querySelector('[data-highlighted-evidence="true"]')).toBeNull();
    expect(host.querySelector('[data-highlight-evidence-btn]')).toBeNull();
    expect(rightCol.textContent).not.toContain(passage.statements[0].paraphraseNoteZh);
    expect(rightCol.textContent).not.toContain(passage.statements[0].explanationZh);

    // Answer statements 1..9 right, statement 10 wrong
    for (let i = 0; i < 9; i++) {
      const st = passage.statements[i];
      const choiceBtn = host.querySelector(
        `[data-matching-choice="${st.statementNumber}:${st.answerParagraph}"]`
      ) as HTMLButtonElement;
      await act(async () => {
        choiceBtn.click();
      });
    }
    const st10 = passage.statements[9];
    const wrongPara = st10.answerParagraph === 'A' ? 'B' : 'A';
    await act(async () => {
      (
        host.querySelector(
          `[data-matching-choice="${st10.statementNumber}:${wrongPara}"]`
        ) as HTMLButtonElement
      ).click();
    });
    expect(host.querySelector('[data-matching-progress]')?.textContent).toContain('10 / 10');

    // Submit
    await act(async () => {
      (host.querySelector('[data-matching-submit="true"]') as HTMLButtonElement).click();
    });
    await flushUi(5);

    expect(rightCol.textContent).toContain('9 / 10');
    expect(rightCol.textContent).toContain(passage.statements[0].paraphraseNoteZh);

    // Before clicking 1-click evidence button, no paragraph quote is highlighted yet
    expect(host.querySelector('[data-highlighted-evidence="true"]')).toBeNull();

    // Click statement #1's "证据句一键高亮核对" button
    const st1 = passage.statements[0];
    const highlightBtn = host.querySelector(
      `[data-highlight-evidence-btn="${st1.statementId}"]`
    ) as HTMLButtonElement;
    expect(highlightBtn).not.toBeNull();
    await act(async () => {
      highlightBtn.click();
    });
    await flushUi(2);

    const targetParaEl = leftCol.querySelector(
      `[data-matching-para="${st1.answerParagraph}"]`
    ) as HTMLElement;
    expect(targetParaEl.getAttribute('data-highlighted-paragraph')).toBe('true');
    const markEl = targetParaEl.querySelector('mark[data-highlighted-evidence="true"]');
    expect(markEl).not.toBeNull();
    expect(markEl?.textContent).toContain(st1.evidenceQuote.slice(0, 24));

    // Switch passage -> resets highlight & submission state
    if (cet6Pack.sections.paragraphMatching.length > 1) {
      const nextBtn = host.querySelector(
        `[data-matching-passage-btn="${cet6Pack.sections.paragraphMatching[1].passageId}"]`
      ) as HTMLButtonElement;
      await act(async () => {
        nextBtn.click();
      });
      await flushUi(2);
      expect(host.querySelector('[data-highlighted-evidence="true"]')).toBeNull();
      expect(host.querySelector('[data-highlight-evidence-btn]')).toBeNull();
    }

    // Verify mistakeLedger cross-track atom mapping for the 1 wrong CET-6 matching statement
    const mistakes = await db.mistakeLedger.toArray();
    expect(mistakes).toHaveLength(1);
    expect(mistakes[0].trackId).toBe('cet6');
    expect(mistakes[0].itemId).toBe(st10.statementId);
    expect(mistakes[0].atomIds).toContain(PARAPHRASE_BANK_REFLOW_ATOM_ID);
  });
});
