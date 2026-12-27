import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  advanceCatSession,
  CAT_UNSURE_OPTION_LABEL,
  computeCatProfileV8,
  createInitialCatSession,
  DIMENSIONS,
  estimateDimensionLevel,
  evaluateCatQuestionInput,
  getCatProfileCefrLabel,
  getCatSessionProgress,
  pickCurrentCatQuestion,
  pickWeakestDimension,
  prepareCatChoiceOptions,
  PURE_ENGLISH_DIMENSIONS,
  type CatAnswerRecord,
} from '../src/engine/catPlacementEngine';
import type { PlacementQuestion } from '../src/types/curriculum';
import type { V8CatPlacementPack, V8Manifest } from '../src/types/v8';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CAT_PACK = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, '../public/packs/v8/cat_placement.json'), 'utf-8')
) as V8CatPlacementPack;
const MANIFEST = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, '../public/packs/v8/manifest.json'), 'utf-8')
) as V8Manifest;
const BANK = CAT_PACK.questions;

function runSimulatedCatV8(
  strategy: (
    q: PlacementQuestion,
    sessionSeed: number
  ) => { selectedIndex?: number; typedText?: string; isUnsureClick?: boolean },
  seed?: number
) {
  let state = createInitialCatSession(seed);
  const pickedIds: string[] = [];
  while (!state.finished) {
    const q = pickCurrentCatQuestion(BANK, state);
    if (!q) break;
    pickedIds.push(q.questionId);
    const input = strategy(q, state.sessionSeed);
    const { isCorrect, isUnsure } = evaluateCatQuestionInput(q, input, state.sessionSeed);
    state = advanceCatSession(state, q, isCorrect, isUnsure);
  }
  const catProfile = computeCatProfileV8({
    answers: state.answers,
    clinicAtomRegistry: MANIFEST.clinicAtomRegistry,
  });
  return { state, pickedIds, catProfile };
}

function answerMatchingTiers(
  allowedTiers: Set<string>
): (q: PlacementQuestion, seed: number) => { selectedIndex?: number; typedText?: string } {
  return (q, seed) => {
    const shouldPass = allowedTiers.has(q.tier);
    if (q.kind === 'choice') {
      const prep = prepareCatChoiceOptions(q, seed);
      if (shouldPass) {
        return { selectedIndex: prep.correctDisplayIndex };
      }
      const wrongIdx = (prep.correctDisplayIndex + 1) % (prep.displayOptions.length - 1);
      return { selectedIndex: wrongIdx };
    }
    return {
      typedText: shouldPass ? q.expectedSpellings?.[0] ?? q.speakText ?? '' : 'wrongspelling',
    };
  };
}

describe('V8 Staircase Non-Compensatory CAT Placement Engine (48 Questions & Atom Exemptions)', () => {
  it('1. A2/B1 all correct, B2/C1 all wrong -> all dims B1 (level 2), estimatedBand 4.5-5.0, no B2 exemptions', () => {
    const { catProfile } = runSimulatedCatV8(answerMatchingTiers(new Set(['A2', 'B1'])), 101);
    expect(catProfile.dimLevels).toEqual({ vocab: 2, grammar: 2, listening: 2, logic: 2 });
    expect(catProfile.estimatedBand).toBe('4.5-5.0');
    expect(catProfile.exemptedAtomIds).toEqual([]);
  });

  it('2. A2~B2 all correct, C1 all wrong -> all dims B2 (level 3), estimatedBand 5.5-6.5, exempts B2-threshold clinic atoms', () => {
    const { catProfile } = runSimulatedCatV8(answerMatchingTiers(new Set(['A2', 'B1', 'B2'])), 202);
    expect(catProfile.dimLevels).toEqual({ vocab: 3, grammar: 3, listening: 3, logic: 3 });
    expect(catProfile.estimatedBand).toBe('5.5-6.5');
    expect(catProfile.exemptedAtomIds.length).toBeGreaterThan(0);
    expect(catProfile.exemptedAtomIds).toContain('atom:clinic:spell_double_consonant');
  });

  it('3. All correct (B1✓ -> B2✓ -> C1✓ -> C1✓) -> all dims C1 (level 4), estimatedBand 7.0+', () => {
    const { catProfile } = runSimulatedCatV8(
      answerMatchingTiers(new Set(['A2', 'B1', 'B2', 'C1'])),
      303
    );
    expect(catProfile.dimLevels).toEqual({ vocab: 4, grammar: 4, listening: 4, logic: 4 });
    expect(catProfile.estimatedBand).toBe('7.0+');
    expect(catProfile.exemptedAtomIds.length).toBeGreaterThan(0);
  });

  it('4. B1✓ -> B2✓ -> C1✗ -> B2✗ -> certified as B1 (level 2), because B2 is 1-for-2', () => {
    const synthetic: CatAnswerRecord[] = [
      { questionId: 'q1', dimension: 'grammar', tier: 'B1', isCorrect: true, isUnsure: false, diagnosticTag: 'L2.1' },
      { questionId: 'q2', dimension: 'grammar', tier: 'B2', isCorrect: true, isUnsure: false, diagnosticTag: 'L2.4' },
      { questionId: 'q3', dimension: 'grammar', tier: 'C1', isCorrect: false, isUnsure: false, diagnosticTag: 'L2.6' },
      { questionId: 'q4', dimension: 'grammar', tier: 'B2', isCorrect: false, isUnsure: false, diagnosticTag: 'L2.5' },
    ];
    expect(estimateDimensionLevel(synthetic)).toBe(2);
  });

  it('5. Monte Carlo (1,000 seeds): always picking longest option -> single-dim >=B2 <= 10%', () => {
    const totalSeeds = 1000;
    const dimB2OrHigher: Record<string, number> = { vocab: 0, grammar: 0, listening: 0, logic: 0 };

    for (let seed = 1; seed <= totalSeeds; seed++) {
      const { catProfile } = runSimulatedCatV8((q, s) => {
        if (q.kind === 'choice') {
          const prep = prepareCatChoiceOptions(q, s);
          let bestIdx = 0;
          for (let i = 1; i < prep.displayOptions.length; i++) {
            if (prep.displayOptions[i] === CAT_UNSURE_OPTION_LABEL) continue;
            if (prep.displayOptions[i].length > prep.displayOptions[bestIdx].length) {
              bestIdx = i;
            }
          }
          return { selectedIndex: bestIdx };
        }
        return { typedText: '' };
      }, seed * 7919);

      for (const dim of DIMENSIONS) {
        if (catProfile.dimLevels[dim] >= 3) {
          dimB2OrHigher[dim]++;
        }
      }
    }

    for (const dim of DIMENSIONS) {
      expect(dimB2OrHigher[dim] / totalSeeds).toBeLessThanOrEqual(0.1);
    }
  });

  it('6. Always choosing "不确定 / 没听清" -> all dims level 0 (<4.0), zero exemptions', () => {
    const { catProfile } = runSimulatedCatV8((q, s) => {
      if (q.kind === 'choice') {
        const prep = prepareCatChoiceOptions(q, s);
        return { selectedIndex: prep.unsureDisplayIndex };
      }
      return { typedText: '' };
    }, 606);

    expect(catProfile.dimLevels).toEqual({ vocab: 0, grammar: 0, listening: 0, logic: 0 });
    expect(catProfile.estimatedBand).toBe('<4.0');
    expect(catProfile.exemptedAtomIds).toEqual([]);
  });

  it('7. Two consecutive assessments draw distinct question sets', () => {
    const r1 = runSimulatedCatV8(answerMatchingTiers(new Set(['A2'])), 11111);
    const r2 = runSimulatedCatV8(answerMatchingTiers(new Set(['A2'])), 22222);
    expect(r1.pickedIds).not.toEqual(r2.pickedIds);
  });

  it('8. Equal dimension levels break ties by wrong count -> lowest missed tier -> unsure count', () => {
    const levels = { vocab: 2, grammar: 2, listening: 2, logic: 2 } as const;
    const ansMoreWrong: CatAnswerRecord[] = [
      { questionId: 'v1', dimension: 'vocab', tier: 'B1', isCorrect: true, isUnsure: false, diagnosticTag: 'L1.2' },
      { questionId: 'v2', dimension: 'vocab', tier: 'B2', isCorrect: false, isUnsure: false, diagnosticTag: 'L3.1' },
      { questionId: 'g1', dimension: 'grammar', tier: 'B1', isCorrect: true, isUnsure: false, diagnosticTag: 'L2.1' },
      { questionId: 'g2', dimension: 'grammar', tier: 'B2', isCorrect: false, isUnsure: false, diagnosticTag: 'L2.4' },
      { questionId: 'l1', dimension: 'listening', tier: 'B1', isCorrect: true, isUnsure: false, diagnosticTag: 'L2.7' },
      { questionId: 'l2', dimension: 'listening', tier: 'B2', isCorrect: false, isUnsure: false, diagnosticTag: 'L4.1' },
      { questionId: 'r1', dimension: 'logic', tier: 'B1', isCorrect: true, isUnsure: false, diagnosticTag: 'L3.4' },
      { questionId: 'r2', dimension: 'logic', tier: 'B2', isCorrect: false, isUnsure: false, diagnosticTag: 'L3.5' },
      { questionId: 'r3', dimension: 'logic', tier: 'B2', isCorrect: false, isUnsure: false, diagnosticTag: 'L5.7' },
    ];
    expect(pickWeakestDimension(levels, ansMoreWrong)).toBe('logic');

    const ansLowerTierMiss: CatAnswerRecord[] = [
      { questionId: 'v1', dimension: 'vocab', tier: 'B2', isCorrect: false, isUnsure: false, diagnosticTag: 'L3.1' },
      { questionId: 'g1', dimension: 'grammar', tier: 'B2', isCorrect: false, isUnsure: false, diagnosticTag: 'L2.4' },
      { questionId: 'l1', dimension: 'listening', tier: 'B1', isCorrect: false, isUnsure: false, diagnosticTag: 'L2.7' },
      { questionId: 'r1', dimension: 'logic', tier: 'B2', isCorrect: false, isUnsure: false, diagnosticTag: 'L3.5' },
    ];
    expect(pickWeakestDimension(levels, ansLowerTierMiss)).toBe('listening');

    const ansUnsureTie: CatAnswerRecord[] = [
      { questionId: 'v1', dimension: 'vocab', tier: 'B2', isCorrect: false, isUnsure: false, diagnosticTag: 'L3.1' },
      { questionId: 'g1', dimension: 'grammar', tier: 'B2', isCorrect: false, isUnsure: true, diagnosticTag: 'L2.4' },
      { questionId: 'l1', dimension: 'listening', tier: 'B2', isCorrect: false, isUnsure: false, diagnosticTag: 'L4.1' },
      { questionId: 'r1', dimension: 'logic', tier: 'B2', isCorrect: false, isUnsure: false, diagnosticTag: 'L3.5' },
    ];
    expect(pickWeakestDimension(levels, ansUnsureTie)).toBe('grammar');
  });

  it('9. Pure English 3D CAT skips logic, keeps DIMENSIONS intact, fills logic with 3-dim rounded mean, and outputs CEFR tier', () => {
    expect(DIMENSIONS).toEqual(['vocab', 'grammar', 'listening', 'logic']);

    let state = createInitialCatSession(909, PURE_ENGLISH_DIMENSIONS);
    const initialProgress = getCatSessionProgress(state);
    expect(initialProgress.dimTotal).toBe(3);
    expect(initialProgress.minTotal).toBe(9);
    expect(initialProgress.maxTotal).toBe(12);

    const askedDimensions = new Set<string>();
    while (!state.finished) {
      const q = pickCurrentCatQuestion(BANK, state);
      if (!q) break;
      askedDimensions.add(q.dimension);
      // vocab -> C1 (4), grammar -> B1 (2), listening -> B2 (3) => mean = 3 (B2)
      const passSet =
        q.dimension === 'vocab'
          ? new Set(['A2', 'B1', 'B2', 'C1'])
          : q.dimension === 'listening'
            ? new Set(['A2', 'B1', 'B2'])
            : new Set(['A2', 'B1']);
      const input = answerMatchingTiers(passSet)(q, state.sessionSeed);
      const { isCorrect, isUnsure } = evaluateCatQuestionInput(q, input, state.sessionSeed);
      state = advanceCatSession(state, q, isCorrect, isUnsure);
    }

    expect(askedDimensions.has('logic')).toBe(false);
    expect(askedDimensions).toEqual(new Set(['vocab', 'grammar', 'listening']));

    const catProfile = computeCatProfileV8({
      answers: state.answers,
      clinicAtomRegistry: MANIFEST.clinicAtomRegistry,
      activeDimensions: PURE_ENGLISH_DIMENSIONS,
    });
    expect(catProfile.dimLevels.vocab).toBe(4);
    expect(catProfile.dimLevels.grammar).toBe(2);
    expect(catProfile.dimLevels.listening).toBe(3);
    expect(catProfile.dimLevels.logic).toBe(Math.round((4 + 2 + 3) / 3));
    expect(catProfile.weakestDimension).toBe('grammar');
    expect(getCatProfileCefrLabel(catProfile, true)).toBe('B2');
  });
});
