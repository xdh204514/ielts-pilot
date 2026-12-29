import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  advanceCatSession,
  CAT_UNSURE_OPTION_LABEL,
  cefrLevelToTier,
  computeCatProfileV8,
  createInitialCatSession,
  DIMENSIONS,
  estimateDimensionLevel,
  estimateDimensionWeightedScore,
  evaluateCatQuestionInput,
  getCatProfileCefrLabel,
  getCatSessionProgress,
  pickCurrentCatQuestion,
  pickWeakestDimension,
  prepareCatChoiceOptions,
  PURE_ENGLISH_DIMENSIONS,
  TIER_ORDER,
  type CatAnswerRecord,
} from '../src/engine/catPlacementEngine';
import type { PlacementQuestion, QuestionCefrTier } from '../src/types/curriculum';
import type { V8CatPlacementPack, V8Manifest } from '../src/types/v8';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, '../public');
const CAT_PACK = JSON.parse(
  fs.readFileSync(path.join(PUBLIC_DIR, 'packs/v8/cat_placement.json'), 'utf-8')
) as V8CatPlacementPack;
const MANIFEST = JSON.parse(
  fs.readFileSync(path.join(PUBLIC_DIR, 'packs/v8/manifest.json'), 'utf-8')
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

function makeRecord(tier: QuestionCefrTier, isCorrect: boolean, idx = 0): CatAnswerRecord {
  return {
    questionId: `q_${tier}_${idx}`,
    dimension: 'grammar',
    tier,
    isCorrect,
    isUnsure: false,
    diagnosticTag: 'L2.1',
  };
}

function simulateSingleDimAdaptiveRecords(stepOutcomes: boolean[]): CatAnswerRecord[] {
  let tierIdx = 1; // Starts at B1
  let lastTier: number | null = null;
  let lastOutcome: boolean | null = null;
  let streak = 0;
  const out: CatAnswerRecord[] = [];

  for (let step = 0; step < stepOutcomes.length; step++) {
    const ok = stepOutcomes[step];
    const tier = TIER_ORDER[tierIdx];
    out.push(makeRecord(tier, ok, step));
    streak = lastTier === tierIdx && lastOutcome === ok ? streak + 1 : 1;
    if (step + 1 >= 4 || (step + 1 >= 3 && streak >= 2)) {
      break;
    }
    lastTier = tierIdx;
    lastOutcome = ok;
    tierIdx = ok ? Math.min(TIER_ORDER.length - 1, tierIdx + 1) : Math.max(0, tierIdx - 1);
  }
  return out;
}

describe('V9 PR-1.3 CAT v2 Monotonic Placement Engine, Pre-A2 Tier, Untested Dimensions & Narrowed Exemptions', () => {
  it('1. A2/B1 all correct, B2/C1 all wrong -> all dims B1 (level 2), estimatedBand 4.5-5.0, no B2 exemptions', () => {
    const { catProfile } = runSimulatedCatV8(answerMatchingTiers(new Set(['A2', 'B1'])), 101);
    expect(catProfile.dimLevels).toEqual({ vocab: 2, grammar: 2, listening: 2, logic: 2 });
    expect(catProfile.estimatedBand).toBe('4.5-5.0');
    expect(catProfile.exemptedAtomIds).toEqual([]);
    expect(catProfile.untestedDimensions).toEqual([]);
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
      makeRecord('B1', true, 1),
      makeRecord('B2', true, 2),
      makeRecord('C1', false, 3),
      makeRecord('B2', false, 4),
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

  it('6. Always choosing "不确定 / 没听清" -> all dims level 0 (Pre-A2, <4.0), zero exemptions', () => {
    expect(cefrLevelToTier(0)).toBe('Pre-A2');
    expect(cefrLevelToTier(1)).toBe('A2');
    expect(cefrLevelToTier(2)).toBe('B1');
    expect(cefrLevelToTier(3)).toBe('B2');
    expect(cefrLevelToTier(4)).toBe('C1');

    const { catProfile } = runSimulatedCatV8((q, s) => {
      if (q.kind === 'choice') {
        const prep = prepareCatChoiceOptions(q, s);
        return { selectedIndex: prep.unsureDisplayIndex };
      }
      return { typedText: '' };
    }, 606);

    expect(catProfile.dimLevels).toEqual({ vocab: 0, grammar: 0, listening: 0, logic: 0 });
    expect(catProfile.estimatedBand).toBe('<4.0');
    expect(getCatProfileCefrLabel(catProfile)).toBe('Pre-A2');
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

  it('9. Pure English 3D CAT skips logic, records untestedDimensions: ["logic"], NEVER fabricates logic numbers, and computes overall mean only over tested dimensions', () => {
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
      // vocab -> C1 (4), grammar -> B1 (2), listening -> B2 (3) => tested mean = 3 (B2)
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
    expect(catProfile.untestedDimensions).toEqual(['logic']);
    expect(catProfile.dimLevels.vocab).toBe(4);
    expect(catProfile.dimLevels.grammar).toBe(2);
    expect(catProfile.dimLevels.listening).toBe(3);
    // Untested dimension must NOT fabricate the 3-dim mean (3); it stays 0 and is excluded via untestedDimensions
    expect(catProfile.dimLevels.logic).toBe(0);
    expect(catProfile.dimScores.logic).toBe(0);
    expect(catProfile.weakestDimension).toBe('grammar');
    expect(catProfile.estimatedBand).toBe('5.5-6.5');
    expect(getCatProfileCefrLabel(catProfile)).toBe('B2');
    expect(getCatProfileCefrLabel(catProfile, true)).toBe('B2');
  });

  it('10. Early slip recovery B1✗ -> A2✓ -> B1✓ -> B2✓ converges above A2 (B1, level 2) instead of locking at A2', () => {
    const slipRecovery: CatAnswerRecord[] = [
      makeRecord('B1', false, 1),
      makeRecord('A2', true, 2),
      makeRecord('B1', true, 3),
      makeRecord('B2', true, 4),
    ];
    const level = estimateDimensionLevel(slipRecovery);
    expect(level).toBeGreaterThan(1);
    expect(cefrLevelToTier(level)).toBe('B1');

    // Pure A2 ceiling check: even 8 consecutive A2✓ answers without higher tiers stays A2 (level 1)
    const onlyA2 = Array.from({ length: 8 }, (_, i) => makeRecord('A2', true, i));
    expect(estimateDimensionLevel(onlyA2)).toBe(1);
  });

  it('11. Strict monotonicity holds across all 16x16 adaptive CAT trajectories and fixed-item wrong subsets', () => {
    // (a) Exhaustive adaptive step-vector monotonicity: if u_i >= v_i for all steps, score(u) >= score(v) & level(u) >= level(v)
    for (let uMask = 0; uMask < 16; uMask++) {
      const uVec = [0, 1, 2, 3].map((bit) => Boolean((uMask >> bit) & 1));
      const uRecs = simulateSingleDimAdaptiveRecords(uVec);
      const uScore = estimateDimensionWeightedScore(uRecs);
      const uLevel = estimateDimensionLevel(uRecs);

      for (let vMask = 0; vMask < 16; vMask++) {
        const vVec = [0, 1, 2, 3].map((bit) => Boolean((vMask >> bit) & 1));
        const dominates = [0, 1, 2, 3].every((i) => Number(uVec[i]) >= Number(vVec[i]));
        if (!dominates) continue;

        const vRecs = simulateSingleDimAdaptiveRecords(vVec);
        const vScore = estimateDimensionWeightedScore(vRecs);
        const vLevel = estimateDimensionLevel(vRecs);

        expect(uScore).toBeGreaterThanOrEqual(vScore - 1e-9);
        expect(uLevel).toBeGreaterThanOrEqual(vLevel);
      }
    }

    // (b) Fixed-item subset-wrong monotonicity across 120 multi-tier combinations
    const sampleTiers: QuestionCefrTier[][] = [
      ['B1', 'A2', 'B1', 'B2'],
      ['B1', 'B2', 'C1', 'C1'],
      ['A2', 'B1', 'B2', 'C1'],
      ['B1', 'B2', 'B1', 'A2'],
    ];
    for (const tiers of sampleTiers) {
      for (let hiMask = 0; hiMask < 16; hiMask++) {
        const hiRecs = tiers.map((t, i) => makeRecord(t, Boolean((hiMask >> i) & 1), i));
        const hiScore = estimateDimensionWeightedScore(hiRecs);
        const hiLevel = estimateDimensionLevel(hiRecs);

        for (let loMask = 0; loMask < 16; loMask++) {
          if ((loMask & ~hiMask) !== 0) continue; // loMask must be a subset of hiMask's correct answers
          const loRecs = tiers.map((t, i) => makeRecord(t, Boolean((loMask >> i) & 1), i));
          expect(hiScore).toBeGreaterThanOrEqual(estimateDimensionWeightedScore(loRecs) - 1e-9);
          expect(hiLevel).toBeGreaterThanOrEqual(estimateDimensionLevel(loRecs));
        }
      }
    }
  });

  it('12. Narrowed CAT exemptions: ALL 45 root_family and ALL 5 output_redline atoms have zero direct CAT auto-exemption', () => {
    const rootAtoms = MANIFEST.clinicAtomRegistry.filter((a) => a.group === 'root_family');
    const outputAtoms = MANIFEST.clinicAtomRegistry.filter((a) => a.group === 'output_redline');
    expect(rootAtoms).toHaveLength(45);
    expect(outputAtoms).toHaveLength(5);

    for (const entry of [...rootAtoms, ...outputAtoms]) {
      expect(entry.catExemptDim).toBeUndefined();
      expect(entry.catExemptMinCefr).toBeUndefined();
    }

    const { catProfile } = runSimulatedCatV8(
      answerMatchingTiers(new Set(['A2', 'B1', 'B2', 'C1'])),
      4040
    );
    const forbiddenIds = new Set([...rootAtoms, ...outputAtoms].map((a) => a.atomId));
    for (const exId of catProfile.exemptedAtomIds) {
      expect(forbiddenIds.has(exId)).toBe(false);
    }
  });

  it('13. sessionSeed shuffle & grading parity holds 100% across all choice questions, and all 12 listening items carry real audio sprite cues', () => {
    const choiceQs = BANK.filter((q) => q.kind === 'choice');
    expect(choiceQs.length).toBe(42);
    for (const seed of [1, 42, 2026, 999983]) {
      for (const q of choiceQs) {
        const prep = prepareCatChoiceOptions(q, seed);
        expect(
          evaluateCatQuestionInput(q, { selectedIndex: prep.correctDisplayIndex }, seed)
        ).toEqual({ isCorrect: true, isUnsure: false });

        const wrongIdx = (prep.correctDisplayIndex + 1) % (prep.displayOptions.length - 1);
        expect(evaluateCatQuestionInput(q, { selectedIndex: wrongIdx }, seed)).toEqual({
          isCorrect: false,
          isUnsure: false,
        });

        expect(
          evaluateCatQuestionInput(q, { selectedIndex: prep.unsureDisplayIndex }, seed)
        ).toEqual({ isCorrect: false, isUnsure: true });
      }
    }

    const listeningQs = BANK.filter((q) => q.dimension === 'listening');
    expect(listeningQs).toHaveLength(12);
    for (const q of listeningQs) {
      expect((q.speakText || '').split(/\s+/).length).toBeGreaterThanOrEqual(8);
      expect(q.audioSprite).toBeTruthy();
      expect(q.audioSprite!.cueIds.length).toBeGreaterThanOrEqual(1);
      expect(q.audioSprite!.endSec).toBeGreaterThan(q.audioSprite!.startSec);
      const mp3Abs = path.join(PUBLIC_DIR, q.audioSprite!.audioUrl);
      expect(fs.existsSync(mp3Abs)).toBe(true);
    }
  });
});
