import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  buildConceptSnapshotFromSlide,
  db,
  enrollLessonConceptCards,
  enrollStageConceptCards,
  serializeEmptyFsrsCard,
  syncStagePackErrata,
} from '../src/db/db';
import {
  buildMixedFsrsBatchQueue,
  computeConceptAutoRating,
  gradeFsrsCard,
  isConceptFsrsCard,
  MAX_CONCEPT_CARDS_PER_BATCH,
  shuffleConceptOptionsForReview,
} from '../src/engine/fsrsScheduler';
import { ConceptCardReviewStage } from '../src/features/vocab/ConceptCardReviewStage';
import { computeVocabDeckOverview } from '../src/features/vocab/vocabCatalogHelpers';
import type { StagePackV6 } from '../src/types/curriculum';
import type { FsrsCardRecord } from '../src/types/pack';

const PACKS_V6_DIR = path.resolve(__dirname, '../public/packs/v6');

function readStagePack(stageNum: number): StagePackV6 {
  return JSON.parse(
    fs.readFileSync(path.join(PACKS_V6_DIR, `stage_${stageNum}.json`), 'utf-8')
  ) as StagePackV6;
}

describe('F-A Course Concept Cards (FSRS integration, auto-grading, mixed batch cap)', () => {
  beforeEach(async () => {
    await db.fsrsCards.clear();
    await db.reviewLogs.clear();
    await db.mistakeLedger.clear();
    await db.profile.clear();
  });

  it('auto-enrolls 3 concept cards after Step 1 completes and skips duplicates on repeat study', async () => {
    const stage1 = readStagePack(1);
    const lesson1 = stage1.lessons[0];
    expect(lesson1.slides).toHaveLength(3);

    const firstAdded = await enrollLessonConceptCards(lesson1);
    expect(firstAdded).toBe(3);

    const cards = await db.fsrsCards.toArray();
    expect(cards).toHaveLength(3);
    for (const slide of lesson1.slides) {
      const rec = cards.find((c) => c.cardId === `concept:${slide.slideId}`);
      expect(rec).toBeDefined();
      expect(rec?.cardType).toBe('concept');
      expect(rec?.lessonId).toBe(lesson1.lessonId);
      expect(rec?.snapshot.cardKind).toBe('concept');
      expect(rec?.snapshot.headline).toBe(slide.headline);
      expect(rec?.snapshot.question).toBe(slide.quickCheck?.question);
      expect(rec?.snapshot.options).toEqual(slide.quickCheck?.options);
      expect(rec?.snapshot.exampleSentence).toBe(slide.visualExample?.sentence);
    }

    // Repeating Step 1 must skip existing cards without creating duplicates
    const repeatAdded = await enrollLessonConceptCards(lesson1);
    expect(repeatAdded).toBe(0);
    expect(await db.fsrsCards.count()).toBe(3);
  });

  it('does NOT auto-enroll exempt stages, while allowing manual stage bulk enrollment', async () => {
    await db.profile.put({
      id: 'singleton',
      targetPreset: '6.5',
      defaultSpeed: 1.0,
      accent: 'en-GB',
      importedPacks: [],
      streakDays: 0,
      lastActiveDayKey: '2026-12-26',
      roadmap: {
        assessedAt: new Date().toISOString(),
        mode: 'cat_assessed',
        estimatedBand: '5.5-6.5',
        targetBand: '6.5',
        dailyMinutes: 60,
        levels: { vocab: 3, grammar: 3, listening: 3, logic: 3 },
        radarScores: { vocab: 70, grammar: 75, listening: 70, logic: 72 },
        entryStageId: 'stage_3',
        pendingExemptStageIds: [],
        exemptStageIds: ['stage_1', 'stage_2'],
        remainingTotalHours: 60,
        highlightedLessonIds: [],
        weakestDimension: 'vocab',
        estimatedWeeksToComplete: 9,
      },
    });

    const stage1 = readStagePack(1);
    const stage3 = readStagePack(3);

    // Exempt stage_1 does not auto-enroll
    const autoExempt = await enrollLessonConceptCards(stage1.lessons[0]);
    expect(autoExempt).toBe(0);
    expect(await db.fsrsCards.count()).toBe(0);

    // Non-exempt stage_3 auto-enrolls normally
    const autoNonExempt = await enrollLessonConceptCards(stage3.lessons[0]);
    expect(autoNonExempt).toBe(3);

    // Manual "把本阶要点加入复习" enrolls all stage_1 concept cards even when exempt
    const manualStageAdded = await enrollStageConceptCards(stage1);
    expect(manualStageAdded).toBe(stage1.lessons.length * 3);
  });

  it('caps concept cards to <= 4 per 15-card mixed FSRS batch', () => {
    const now = 1_700_000_000_000;
    const dueCards: FsrsCardRecord[] = [];

    for (let i = 0; i < 12; i++) {
      dueCards.push(
        serializeEmptyFsrsCard({
          cardId: `concept:L1.${i}_s1`,
          itemId: `concept:L1.${i}_s1`,
          source: '课程要点',
          cardType: 'concept',
          lessonId: 'L1.1',
          snapshot: {
            word: `Headline ${i}`,
            cardKind: 'concept',
            prompt: `Question ${i}?`,
            answers: ['A'],
            options: ['A', 'B', 'C'],
            correctIndex: 0,
            why: 'Because A.',
          },
          now: new Date(now - 10_000 + i),
        })
      );
    }

    for (let j = 0; j < 20; j++) {
      dueCards.push(
        serializeEmptyFsrsCard({
          cardId: `vocab:w_${j}`,
          itemId: `w_${j}`,
          source: '词库',
          cardType: 'vocab',
          snapshot: {
            word: `word_${j}`,
            cardKind: 'reading_synonym',
            prompt: `word_${j}`,
            answers: [`释义_${j}`],
          },
          now: new Date(now - 5_000 + j),
        })
      );
    }

    const batch = buildMixedFsrsBatchQueue(dueCards, 15, MAX_CONCEPT_CARDS_PER_BATCH);
    expect(batch).toHaveLength(15);
    const conceptInBatch = batch.filter(isConceptFsrsCard);
    expect(conceptInBatch.length).toBeLessThanOrEqual(4);
    expect(conceptInBatch.length).toBe(4);

    // Even when ONLY 10 concept cards are due and 0 vocab cards exist, a single batch never exceeds 4
    const onlyConcepts = dueCards.filter(isConceptFsrsCard);
    const conceptOnlyBatch = buildMixedFsrsBatchQueue(onlyConcepts, 15, MAX_CONCEPT_CARDS_PER_BATCH);
    expect(conceptOnlyBatch).toHaveLength(4);

    const overview = computeVocabDeckOverview(dueCards, now);
    expect(overview.conceptCount).toBe(12);
    expect(overview.dueConceptToday).toBe(12);
  });

  it('auto-grades wrong answers strictly as Again (1), fast correct (<5s) as Easy (4), normal correct as Good (3), with zero self-rating buttons', () => {
    expect(computeConceptAutoRating(false, 800)).toBe(1);
    expect(computeConceptAutoRating(false, 12_000)).toBe(1);
    expect(computeConceptAutoRating(true, 3_200)).toBe(4);
    expect(computeConceptAutoRating(true, 5_000)).toBe(3);
    expect(computeConceptAutoRating(true, 9_400)).toBe(3);

    const stage1 = readStagePack(1);
    const snap = buildConceptSnapshotFromSlide(stage1.lessons[0], stage1.lessons[0].slides[0])!;
    const card = serializeEmptyFsrsCard({
      cardId: 'concept:L1.1_s1',
      itemId: 'concept:L1.1_s1',
      source: '课程要点',
      cardType: 'concept',
      lessonId: 'L1.1',
      snapshot: snap,
    });

    const html = renderToStaticMarkup(
      React.createElement(ConceptCardReviewStage, {
        card,
        onCommitGrade: async () => {},
      })
    );
    expect(html).toContain(snap.headline!);
    expect(html).not.toContain('忘了重来');
    expect(html).not.toContain('有点吃力');
    expect(html).not.toContain('记得良好');
    expect(html).not.toContain('瞬间秒答');
  });

  it('guarantees consecutive reviews always produce a different option order and F1 errata preserves scheduling', async () => {
    const stage1 = readStagePack(1);
    const lesson = stage1.lessons[0];
    const slide = lesson.slides[0];
    const snap = buildConceptSnapshotFromSlide(lesson, slide)!;

    let card = serializeEmptyFsrsCard({
      cardId: `concept:${slide.slideId}`,
      itemId: `concept:${slide.slideId}`,
      source: '课程要点',
      cardType: 'concept',
      lessonId: lesson.lessonId,
      snapshot: snap,
      now: new Date(1_700_000_000_000),
    });
    await db.fsrsCards.put(card);

    let prevOrder: string[] | undefined = card.lastOptionOrder;
    for (let round = 0; round < 12; round++) {
      const seed = `${card.cardId}:rep_${card.reps}:lapses_${card.lapses}:due_${card.due}`;
      const shuffled = shuffleConceptOptionsForReview(
        card.snapshot.options!,
        card.snapshot.correctIndex!,
        seed,
        prevOrder
      );
      // Must preserve the exact correct answer text after shuffling
      expect(shuffled.options[shuffled.correctIndex]).toBe(
        slide.quickCheck!.options[slide.quickCheck!.correctIndex]
      );
      if (prevOrder) {
        expect(shuffled.options).not.toEqual(prevOrder);
      }

      await gradeFsrsCard(card, round % 3 === 0 ? 1 : 3, undefined, {
        lastOptionOrder: shuffled.options,
        now: new Date(card.due + 60_000),
      });
      card = (await db.fsrsCards.get(card.cardId))!;
      prevOrder = card.lastOptionOrder;
    }

    // F1 errata sync updates snapshot without altering FSRS scheduling fields
    const scheduledBefore = {
      due: card.due,
      stability: card.stability,
      reps: card.reps,
      lapses: card.lapses,
    };
    const mutatedPack: StagePackV6 = JSON.parse(JSON.stringify(stage1));
    mutatedPack.lessons[0].slides[0].quickCheck!.why = '勘误更新后的解析说明';
    const syncedCount = await syncStagePackErrata(mutatedPack);
    expect(syncedCount).toBeGreaterThanOrEqual(1);

    const afterErrata = (await db.fsrsCards.get(card.cardId))!;
    expect(afterErrata.snapshot.why).toBe('勘误更新后的解析说明');
    expect(afterErrata.due).toBe(scheduledBefore.due);
    expect(afterErrata.stability).toBe(scheduledBefore.stability);
    expect(afterErrata.reps).toBe(scheduledBefore.reps);
    expect(afterErrata.lapses).toBe(scheduledBefore.lapses);
  });

  it('verifies all 180 concept cards across Stages 1-6 pass L-LEN and L-POS option balance checks', () => {
    let totalConceptSlides = 0;
    let longestIsAnswer = 0;
    const posCounts = [0, 0, 0];

    for (let s = 1; s <= 6; s++) {
      const pack = readStagePack(s);
      for (const lesson of pack.lessons) {
        for (const slide of lesson.slides) {
          const snap = buildConceptSnapshotFromSlide(lesson, slide);
          expect(snap).not.toBeNull();
          const opts = snap!.options!;
          const cIdx = snap!.correctIndex!;
          expect(opts.length).toBeGreaterThanOrEqual(3);
          totalConceptSlides += 1;
          posCounts[cIdx] = (posCounts[cIdx] || 0) + 1;

          const lengths = opts.map((o) => o.trim().length);
          const maxLen = Math.max(...lengths);
          if (
            lengths[cIdx] === maxLen &&
            lengths.filter((l) => l === maxLen).length === 1
          ) {
            longestIsAnswer += 1;
          }
        }
      }
    }

    expect(totalConceptSlides).toBe(180);
    // L-LEN: unique-longest option is the correct answer <= 43%
    expect(longestIsAnswer / totalConceptSlides).toBeLessThanOrEqual(0.43);
    // L-POS: no single option index exceeds 42%
    for (const count of posCounts) {
      expect(count / totalConceptSlides).toBeLessThanOrEqual(0.42);
    }
  });
});
