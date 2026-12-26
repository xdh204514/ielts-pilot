import fs from 'node:fs';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { db, evaluateStar3 } from '../src/db/db';
import {
  enrollMissedDictoglossCollocations,
  evaluateDictoglossSubmission,
  formatDictoglossBlankHint,
  gradeDictoglossBlank,
} from '../src/engine/dictoglossEngine';
import {
  canSettleRevisionLoop,
  computeWordDiffSegments,
  createManualUpgradeCandidate,
  extractRevisionCandidates,
  getWritingRevisionPairs,
  recheckRevisedSentence,
  settleWritingRevisionLoop,
} from '../src/engine/writingRevisionLoop';
import { StagePackV6Schema } from '../src/types/curriculum';
import { CorpusPackSchema, type WritingModelParagraph } from '../src/types/pack';

const PACKS_DIR = path.resolve(__dirname, '../public/packs');
const REVIEW_SUMMARY_PATH = path.resolve(
  __dirname,
  '../../scripts/resources/review/v77_writing_dictogloss/summary.json'
);

describe('F-B Writing Dictogloss Reconstruction (B1) & Revision Loop (B2)', () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
  });

  it('B1 #1: grades blanks leniently (case/whitespace insensitive, 1-letter typo accepted with yellow closeSpelling flag)', () => {
    expect(formatDictoglossBlankHint('whereas')).toBe('w______ (1)');
    expect(formatDictoglossBlankHint('as a result')).toBe('a_ a r_____ (3)');

    // Exact match ignoring case & leading/trailing spaces
    const exact = gradeDictoglossBlank('whereas', '  WHEREAS  ');
    expect(exact.accepted).toBe(true);
    expect(exact.exact).toBe(true);
    expect(exact.closeSpelling).toBe(false);

    // 1-letter spelling error -> accepted + closeSpelling ("拼写接近")
    const close = gradeDictoglossBlank('consequently', 'consequantly');
    expect(close.accepted).toBe(true);
    expect(close.exact).toBe(false);
    expect(close.closeSpelling).toBe(true);
    expect(close.distance).toBe(1);

    // >= 2-letter error -> rejected
    const wrong = gradeDictoglossBlank('consequently', 'conseqentlyy');
    expect(wrong.accepted).toBe(false);
    expect(wrong.closeSpelling).toBe(false);
    expect(wrong.distance).toBeGreaterThanOrEqual(2);

    // Tense / inflectional changes MUST be rejected even at distance 1
    expect(gradeDictoglossBlank('rose sharply', 'rise sharply').accepted).toBe(false);
    expect(gradeDictoglossBlank('used widely', 'use widely').accepted).toBe(false);
    expect(gradeDictoglossBlank('grew steadily', 'grow steadily').accepted).toBe(false);
    expect(gradeDictoglossBlank('rates', 'rate').accepted).toBe(false);

    // Digit differences MUST be rejected even at distance 1
    expect(gradeDictoglossBlank('19 percentage points', '18 percentage points').accepted).toBe(false);
    expect(gradeDictoglossBlank('2024', '2020').accepted).toBe(false);
  });

  it('B1 #2: enrolls missed collocation blanks into FSRS with cardType="collocation" and model context sentence', async () => {
    const text =
      'Overall, rail patronage witnessed a threefold surge over two decades. However, private car travel declined steadily.';
    const c1 = 'threefold surge';
    const c2 = 'However';
    const para: WritingModelParagraph = {
      paraId: 'test#p1',
      role: 'overview',
      zhSummary: '总体来看，铁路客流在二十年间经历了三倍激增；然而私家车出行稳步下降。',
      text,
      blanks: [
        {
          start: text.indexOf(c1),
          end: text.indexOf(c1) + c1.length,
          answer: c1,
          kind: 'collocation',
          zh: '三倍激增',
        },
        {
          start: text.indexOf(c2),
          end: text.indexOf(c2) + c2.length,
          answer: c2,
          kind: 'cohesion',
          zh: '然而',
        },
      ],
    };

    // Student misses the collocation blank (#1) and gets the cohesion blank (#2) right
    const rep = evaluateDictoglossSubmission(para, ['', 'however']);
    expect(rep.cohesionAccuracy).toBe(1);
    expect(rep.collocationAccuracy).toBe(0);
    expect(rep.missedCollocations).toHaveLength(1);
    expect(rep.missedCollocations[0].answer).toBe('threefold surge');
    expect(rep.missedCollocations[0].fullSentence).toBe(
      'Overall, rail patronage witnessed a threefold surge over two decades.'
    );

    const cards = await enrollMissedDictoglossCollocations({
      missed: rep.missedCollocations,
      sourceTitle: '英国通勤方式演变',
      lessonId: 'L5.2',
    });
    expect(cards).toHaveLength(1);

    const stored = await db.fsrsCards.get(cards[0].cardId);
    expect(stored).toBeDefined();
    expect(stored?.cardType).toBe('collocation');
    expect(stored?.snapshot.cardKind).toBe('writing_collocation');
    expect(stored?.snapshot.answers).toEqual(['threefold surge']);
    expect(stored?.snapshot.contextSentence).toContain('________');
    expect(stored?.snapshot.exampleSentence).toBe(
      'Overall, rail patronage witnessed a threefold surge over two decades.'
    );
  });

  it('B2 #3 & #4: blocks settlement until all flagged sentences are revised, and enforces "保留原句" max 1 time', async () => {
    const buggyDraft = [
      'governments should invest in public railways across major metropolitan corridors.',
      'Public transport reduces pollution, and pollution harms residents, so pollution must be tackled because pollution damages urban health.',
      'Many commuters still rely on cars in rural towns.\n',
      'Rural residents need flexible road networks for emergency healthcare and daily freight deliveries.',
    ].join(' ');

    const candidates = extractRevisionCandidates({
      essayText: buggyDraft,
      minWords: 40,
      maxWords: 300,
    });
    expect(candidates.length).toBeGreaterThanOrEqual(2);
    // Highest severity must be grammar ('governments' lowercase sentence start) > repetition ('pollution')
    expect(candidates[0].issueTags[0]).toBe('grammar');

    // Cannot settle before editing & checking
    expect(canSettleRevisionLoop(candidates).ok).toBe(false);
    await expect(
      settleWritingRevisionLoop({
        promptId: 'starter:write:0008',
        taskType: 'task2',
        promptTitle: '铁路与公路预算',
        v1Content: buggyDraft,
        items: candidates,
      })
    ).rejects.toThrow();

    // Marking 2 sentences as keptOriginal MUST fail ("保留原句"最多只能用 1 次)
    const twoKept = candidates.map((c, idx) =>
      idx < 2 ? { ...c, keptOriginal: true, keepReason: '保留句式节奏' } : c
    );
    const twoKeptGate = canSettleRevisionLoop(twoKept);
    expect(twoKeptGate.ok).toBe(false);
    expect(twoKeptGate.reason).toContain('最多只能使用 1 句');
  });

  it('B2 #5: re-checks revised sentences and saves both draft_v1 and draft_v2 for side-by-side diff comparison', async () => {
    const v1Text = [
      'governments should invest heavily in inter-city railways across dense urban corridors.',
      'this investment lowers carbon emissions and relieves severe highway congestion.\n',
      'Rural towns still depend on road networks for door-to-door freight and emergency ambulances.',
    ].join(' ');

    const candidates = extractRevisionCandidates({
      essayText: v1Text,
      minWords: 20,
      maxWords: 300,
    });
    expect(candidates.length).toBeGreaterThanOrEqual(2);

    // Fix sentence 0 (capitalize Governments) & keep at most 1 other sentence or fix all
    const updatedItems = candidates.map((cand, idx) => {
      if (idx === 0) {
        const fixed =
          'Governments should invest heavily in inter-city railways across dense urban corridors.';
        return recheckRevisedSentence({ candidate: cand, nextText: fixed }).updated;
      }
      if (idx === 1 && candidates.length >= 2) {
        // Test using the single allowed "保留原句" slot on 1 sentence
        return { ...cand, keptOriginal: true, keepReason: '测试保留原句额度（1/1）' };
      }
      const fixedCohesion = `However, ${cand.before.charAt(0).toLowerCase()}${cand.before.slice(1)}`;
      return recheckRevisedSentence({ candidate: cand, nextText: fixedCohesion }).updated;
    });

    expect(updatedItems[0].resolved).toBe(true);
    expect(canSettleRevisionLoop(updatedItems).ok).toBe(true);

    const settled = await settleWritingRevisionLoop({
      promptId: 'starter:write:0008',
      taskType: 'task2',
      promptTitle: '铁路与公路预算',
      v1Content: v1Text,
      items: updatedItems,
    });

    expect(settled.draftV1.revision).toBe(1);
    expect(settled.draftV2.revision).toBe(2);
    expect(settled.draftV2.parentDraftId).toBe(settled.draftV1.draftId);
    expect(settled.draftV1.content).toContain('governments should');
    expect(settled.draftV2.content).toContain('Governments should');

    const allStored = await db.writingDrafts.toArray();
    const pairs = getWritingRevisionPairs(allStored);
    expect(pairs).toHaveLength(1);
    expect(pairs[0].v1.draftId).toBe(settled.draftV1.draftId);
    expect(pairs[0].v2.draftId).toBe(settled.draftV2.draftId);

    const diffSegs = computeWordDiffSegments(pairs[0].v1.content, pairs[0].v2.content);
    expect(diffSegs.some((s) => s.type === 'removed' && s.text.includes('governments'))).toBe(true);
    expect(diffSegs.some((s) => s.type === 'added' && s.text.includes('Governments'))).toBe(true);

    // Submitting a second revision loop for the same prompt creates sequenced IDs without overwriting r1!
    const settled2 = await settleWritingRevisionLoop({
      promptId: 'starter:write:0008',
      taskType: 'task2',
      promptTitle: '铁路与公路预算',
      v1Content: v1Text,
      items: updatedItems,
    });
    expect(settled2.draftV1.draftId).not.toBe(settled.draftV1.draftId);
    expect(settled2.draftV2.draftId).not.toBe(settled.draftV2.draftId);
    expect(getWritingRevisionPairs(await db.writingDrafts.toArray())).toHaveLength(2);

    // Zero flagged sentences -> cannot settle until user self-picks 1 sentence and revises it
    expect(canSettleRevisionLoop([]).ok).toBe(false);
    const manual = createManualUpgradeCandidate(v1Text, 0)!;
    expect(canSettleRevisionLoop([manual]).ok).toBe(false);
    const manualKept = { ...manual, keptOriginal: true, keepReason: '不想改' };
    expect(canSettleRevisionLoop([manualKept]).ok).toBe(false);
    const manualFixed = recheckRevisedSentence({
      candidate: manual,
      nextText: 'National governments ought to channel funds into inter-city rail corridors.',
    }).updated;
    expect(canSettleRevisionLoop([manualFixed]).ok).toBe(true);

    // Stage 6 writing lesson (L6.7) does NOT require revision === 2 for 3★, unlike Stage 5
    await db.lessonProgress.put({
      lessonId: 'L6.7',
      stageId: 'stage_6',
      arenaJumpModule: 'writing_task2',
      status: 'completed',
      stars: 2,
      completedSteps: 4,
      enrolledVocabCount: 0,
      updatedAt: Date.now(),
    });
    await db.writingDrafts.put({
      draftId: 'starter:write:0008:L6.7',
      promptId: 'starter:write:0008',
      taskType: 'task2',
      lessonId: 'L6.7',
      promptTitle: 'Mock',
      content: 'word '.repeat(260).trim(),
      wordCount: 260,
      selfCheckPassed: true,
      updatedAt: Date.now(),
    });
    expect(await evaluateStar3('L6.7')).toBe(true);
  });

  it('verifies starter_public.json modelParagraphs, §9 review logs, and §9.5 Stage 5 drill non-regression', () => {
    const rawStarter = JSON.parse(
      fs.readFileSync(path.join(PACKS_DIR, 'starter_public.json'), 'utf-8')
    );
    const starter = CorpusPackSchema.parse(rawStarter);
    expect(starter.writing).toHaveLength(14);

    // Every approved prompt must match the §9 review summary
    expect(fs.existsSync(REVIEW_SUMMARY_PATH)).toBe(true);
    const reviewSummary = JSON.parse(fs.readFileSync(REVIEW_SUMMARY_PATH, 'utf-8')) as {
      approvedPromptsCount: number;
      skippedPrompts: string[];
      harperTotalErrors: number;
    };
    expect(reviewSummary.harperTotalErrors).toBe(0);

    const skippedSet = new Set(reviewSummary.skippedPrompts);
    for (const w of starter.writing) {
      if (skippedSet.has(w.itemId)) {
        expect(w.modelParagraphs).toHaveLength(0);
        continue;
      }
      expect(w.modelParagraphs.length).toBeGreaterThanOrEqual(4);
      for (const mp of w.modelParagraphs) {
        expect(mp.blanks.length).toBeGreaterThanOrEqual(8);
        expect(mp.blanks.length).toBeLessThanOrEqual(12);
        let prevEnd = 0;
        for (const b of mp.blanks) {
          expect(b.start).toBeGreaterThanOrEqual(prevEnd);
          expect(mp.text.slice(b.start, b.end)).toBe(b.answer);
          prevEnd = b.end;
        }
      }
    }

    // §9.5 Non-regression: Stage 5 lessons each have >= 7 drills (old = 6) including 1 dictogloss drill
    const rawStage5 = JSON.parse(
      fs.readFileSync(path.join(PACKS_DIR, 'v6/stage_5.json'), 'utf-8')
    );
    const stage5 = StagePackV6Schema.parse(rawStage5);
    expect(stage5.lessons).toHaveLength(12);
    for (const lesson of stage5.lessons) {
      expect(lesson.scaffoldedDrills.length).toBeGreaterThanOrEqual(7);
      const dictoDrills = lesson.scaffoldedDrills.filter((d) => d.kind === 'dictogloss');
      expect(dictoDrills).toHaveLength(1);
    }
  });
});
