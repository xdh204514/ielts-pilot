import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  db,
  enrollClinicRuleCards,
  serializeEmptyFsrsCard,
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
import type { FsrsCardRecord } from '../src/types/pack';
import type { V8ClinicSpellingPack, V8FoundationSpinePack, V8IeltsGuidesPack } from '../src/types/v8';

const PACKS_V8_DIR = path.resolve(__dirname, '../public/packs/v8');

function readV8Json<T>(file: string): T {
  return JSON.parse(fs.readFileSync(path.join(PACKS_V8_DIR, file), 'utf-8')) as T;
}

describe('V8 Concept Cards (rule / root FSRS integration, auto-grading, mixed batch cap & 180 guide L-LEN/L-POS)', () => {
  beforeEach(async () => {
    await db.fsrsCards.clear();
    await db.reviewLogs.clear();
    await db.mistakeLedger.clear();
    await db.profile.clear();
  });

  it('enrolls clinic consolidation rule: cards into FSRS and deduplicates on repeat completion', async () => {
    const clinicPack = readV8Json<V8ClinicSpellingPack>('clinic_spelling_units.json');
    const unit = clinicPack.units[0];
    expect(unit.consolidationRules.length).toBeGreaterThanOrEqual(1);

    const firstAdded = await enrollClinicRuleCards({
      atomId: unit.atomId,
      badgeTitle: unit.title,
      rules: unit.consolidationRules,
    });
    expect(firstAdded).toBe(unit.consolidationRules.length);

    const cards = await db.fsrsCards.toArray();
    expect(cards).toHaveLength(unit.consolidationRules.length);
    for (const rule of unit.consolidationRules) {
      const rec = cards.find((c) => c.cardId === `rule:${unit.atomId}:${rule.ruleIdx}`);
      expect(rec).toBeDefined();
      expect(rec?.cardType).toBe('rule');
      expect(rec?.snapshot.cardKind).toBe('rule');
      expect(rec?.snapshot.headline).toBe(rule.headline);
      expect(rec?.snapshot.question).toBe(rule.question);
      expect(rec?.snapshot.options).toEqual(rule.options);
      expect(isConceptFsrsCard(rec!)).toBe(true);
    }

    const repeatAdded = await enrollClinicRuleCards({
      atomId: unit.atomId,
      badgeTitle: unit.title,
      rules: unit.consolidationRules,
    });
    expect(repeatAdded).toBe(0);
    expect(await db.fsrsCards.count()).toBe(unit.consolidationRules.length);
  });

  it('caps concept cards (rule + root) to <= 4 per 15-card mixed FSRS batch', () => {
    const now = 1_700_000_000_000;
    const dueCards: FsrsCardRecord[] = [];

    for (let i = 0; i < 6; i++) {
      dueCards.push(
        serializeEmptyFsrsCard({
          cardId: `rule:atom_clinic_${i}:r1`,
          itemId: `atom_clinic_${i}:r1`,
          source: '语法诊所',
          cardType: 'rule',
          snapshot: {
            word: `Rule ${i}`,
            cardKind: 'rule',
            prompt: `Question ${i}?`,
            answers: ['A'],
            options: ['A', 'B', 'C'],
            correctIndex: 0,
            why: 'Because A.',
          },
          now: new Date(now - 10_000 + i),
        })
      );
      dueCards.push(
        serializeEmptyFsrsCard({
          cardId: `root:fam_${i}`,
          itemId: `fam_${i}`,
          source: '词根工坊',
          cardType: 'root',
          snapshot: {
            word: `Root ${i}`,
            cardKind: 'root',
            prompt: `Root Question ${i}?`,
            answers: ['A'],
            options: ['A', 'B', 'C'],
            correctIndex: 0,
            why: 'Because root.',
          },
          now: new Date(now - 8_000 + i),
        })
      );
    }

    for (let j = 0; j < 20; j++) {
      dueCards.push(
        serializeEmptyFsrsCard({
          cardId: `vocab:w_${j}`,
          itemId: `w_${j}`,
          source: '词汇阶梯',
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

    const onlyConcepts = dueCards.filter(isConceptFsrsCard);
    const conceptOnlyBatch = buildMixedFsrsBatchQueue(onlyConcepts, 15, MAX_CONCEPT_CARDS_PER_BATCH);
    expect(conceptOnlyBatch).toHaveLength(4);

    const overview = computeVocabDeckOverview(dueCards, now);
    expect(overview.conceptCount).toBe(12);
    expect(overview.dueConceptToday).toBe(12);
  });

  it('auto-grades wrong answers strictly as Again (1) and caps all correct concept answers at Good (3) (never Easy 4), with zero self-rating buttons', () => {
    expect(computeConceptAutoRating(false, 800)).toBe(1);
    expect(computeConceptAutoRating(false, 12_000)).toBe(1);
    expect(computeConceptAutoRating(true, 3_200)).toBe(3);
    expect(computeConceptAutoRating(true, 5_000)).toBe(3);
    expect(computeConceptAutoRating(true, 9_400)).toBe(3);

    const clinicPack = readV8Json<V8ClinicSpellingPack>('clinic_spelling_units.json');
    const rule = clinicPack.units[0].consolidationRules[0];
    const card = serializeEmptyFsrsCard({
      cardId: `rule:${clinicPack.units[0].atomId}:r1`,
      itemId: `${clinicPack.units[0].atomId}:r1`,
      source: '语法诊所',
      cardType: 'rule',
      snapshot: {
        word: rule.headline,
        cardKind: 'rule',
        headline: rule.headline,
        prompt: rule.question,
        question: rule.question,
        options: rule.options,
        correctIndex: rule.correctIndex,
        why: rule.why,
        answers: [rule.options[rule.correctIndex]],
      },
    });

    const html = renderToStaticMarkup(
      React.createElement(ConceptCardReviewStage, {
        card,
        onCommitGrade: async () => {},
      })
    );
    expect(html).toContain(rule.headline);
    expect(html).not.toContain('忘了重来');
    expect(html).not.toContain('有点吃力');
    expect(html).not.toContain('记得良好');
    expect(html).not.toContain('瞬间秒答');
  });

  it('guarantees consecutive reviews always produce a different option order', async () => {
    const clinicPack = readV8Json<V8ClinicSpellingPack>('clinic_spelling_units.json');
    const rule = clinicPack.units[0].consolidationRules[0];

    let card = serializeEmptyFsrsCard({
      cardId: `rule:${clinicPack.units[0].atomId}:r1`,
      itemId: `${clinicPack.units[0].atomId}:r1`,
      source: '语法诊所',
      cardType: 'rule',
      snapshot: {
        word: rule.headline,
        cardKind: 'rule',
        headline: rule.headline,
        prompt: rule.question,
        question: rule.question,
        options: rule.options,
        correctIndex: rule.correctIndex,
        why: rule.why,
        answers: [rule.options[rule.correctIndex]],
      },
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
      expect(shuffled.options[shuffled.correctIndex]).toBe(rule.options[rule.correctIndex]);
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
  });

  it('verifies all 183 V8 guide slides (144 exam in ielts_guides.json + 39 cleaned foundation in foundation_spine.json) pass L-LEN and L-POS option balance checks', () => {
    const guidesPack = readV8Json<V8IeltsGuidesPack>('ielts_guides.json');
    const spinePack = readV8Json<V8FoundationSpinePack>('foundation_spine.json');
    expect(guidesPack.foundationGrammarGuides).toHaveLength(0);
    expect(spinePack.cards).toHaveLength(39);
    const allSlides = [
      ...guidesPack.skillGuides.listening,
      ...guidesPack.skillGuides.reading,
      ...guidesPack.skillGuides.writing,
      ...guidesPack.skillGuides.speaking,
      ...spinePack.cards,
    ];
    expect(allSlides).toHaveLength(183);

    let longestIsAnswer = 0;
    const posCounts = [0, 0, 0];

    for (const g of allSlides) {
      const qc = g.quickCheck;
      expect(qc).toBeDefined();
      const opts = qc!.options;
      const cIdx = qc!.correctIndex;
      expect(opts.length).toBeGreaterThanOrEqual(3);
      posCounts[cIdx] = (posCounts[cIdx] || 0) + 1;

      const lengths = opts.map((o: string) => o.trim().length);
      const maxLen = Math.max(...lengths);
      if (lengths[cIdx] === maxLen && lengths.filter((l: number) => l === maxLen).length === 1) {
        longestIsAnswer += 1;
      }
    }

    expect(longestIsAnswer / allSlides.length).toBeLessThanOrEqual(0.43);
    for (const count of posCounts) {
      expect(count / allSlides.length).toBeLessThanOrEqual(0.42);
    }
  });
});
