import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  advanceCatSession,
  applyExemptionQuizOutcome,
  CAT_UNSURE_OPTION_LABEL,
  computeRoadmapFromCatAnswers,
  createInitialCatSession,
  DIMENSIONS,
  estimateDimensionLevel,
  evaluateCatQuestionInput,
  pickCurrentCatQuestion,
  pickWeakestDimension,
  prepareCatChoiceOptions,
  type CatAnswerRecord,
} from '../src/engine/catPlacementEngine';
import type { CurriculumManifestV6, PlacementQuestion } from '../src/types/curriculum';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const manifestPath = path.resolve(__dirname, '../public/packs/v6/manifest.json');
const MANIFEST = JSON.parse(fs.readFileSync(manifestPath, 'utf-8')) as CurriculumManifestV6;
const BANK = MANIFEST.placementBank;

function runSimulatedCat(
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
  const roadmap = computeRoadmapFromCatAnswers({
    answers: state.answers,
    targetBand: '6.5',
    dailyMinutes: 60,
    stages: MANIFEST.stages,
    ledger: MANIFEST.studyHoursLedger,
    lessonIndex: MANIFEST.lessonIndex,
  });
  return { state, pickedIds, roadmap };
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

describe('B1 Staircase Non-Compensatory CAT Placement Engine (All 9 Required Scenarios)', () => {
  it('1. A2/B1 all correct, B2/C1 all wrong -> all dims B1 (level 2), max pending exempt stage_1, entry <= stage_2', () => {
    const { roadmap } = runSimulatedCat(answerMatchingTiers(new Set(['A2', 'B1'])), 101);
    expect(roadmap.levels).toEqual({ vocab: 2, grammar: 2, listening: 2, logic: 2 });
    expect(roadmap.estimatedBand).toBe('4.5-5.0');
    expect(roadmap.exemptStageIds).toEqual([]);
    expect(roadmap.pendingExemptStageIds).toEqual(['stage_1']);
    expect(roadmap.entryStageId).toBe('stage_2');
  });

  it('2. A2~B2 all correct, C1 all wrong -> all dims B2 (level 3), pending exempt stage_1..2, entry = stage_3', () => {
    const { roadmap } = runSimulatedCat(answerMatchingTiers(new Set(['A2', 'B1', 'B2'])), 202);
    expect(roadmap.levels).toEqual({ vocab: 3, grammar: 3, listening: 3, logic: 3 });
    expect(roadmap.estimatedBand).toBe('5.5-6.5');
    expect(roadmap.exemptStageIds).toEqual([]);
    expect(roadmap.pendingExemptStageIds).toEqual(['stage_1', 'stage_2']);
    expect(roadmap.entryStageId).toBe('stage_3');
  });

  it('3. All correct (B1✓ -> B2✓ -> C1✓ -> C1✓) -> all dims C1 (level 4, not stuck at B1!), entry = stage_3', () => {
    const { roadmap } = runSimulatedCat(answerMatchingTiers(new Set(['A2', 'B1', 'B2', 'C1'])), 303);
    expect(roadmap.levels).toEqual({ vocab: 4, grammar: 4, listening: 4, logic: 4 });
    expect(roadmap.estimatedBand).toBe('7.0+');
    expect(roadmap.pendingExemptStageIds).toEqual(['stage_1', 'stage_2']);
    expect(roadmap.entryStageId).toBe('stage_3');
  });

  it('4. B1✓ -> B2✓ -> C1✗ -> B2✗ -> certified as B1 (level 2), because B2 is 1-for-2 (not ok > bad)', () => {
    const synthetic: CatAnswerRecord[] = [
      { questionId: 'q1', dimension: 'grammar', tier: 'B1', isCorrect: true, isUnsure: false, diagnosticTag: 'L2.1' },
      { questionId: 'q2', dimension: 'grammar', tier: 'B2', isCorrect: true, isUnsure: false, diagnosticTag: 'L2.4' },
      { questionId: 'q3', dimension: 'grammar', tier: 'C1', isCorrect: false, isUnsure: false, diagnosticTag: 'L2.6' },
      { questionId: 'q4', dimension: 'grammar', tier: 'B2', isCorrect: false, isUnsure: false, diagnosticTag: 'L2.5' },
    ];
    expect(estimateDimensionLevel(synthetic)).toBe(2);
  });

  it('5. Monte Carlo (1,000 seeds): always picking the longest shuffled option -> single-dim >=B2 <= 10%, Stage 2 exempt <= 3%', () => {
    const totalSeeds = 1000;
    const dimB2OrHigher: Record<string, number> = { vocab: 0, grammar: 0, listening: 0, logic: 0 };
    let stage2ExemptCandidates = 0;

    for (let seed = 1; seed <= totalSeeds; seed++) {
      const { roadmap } = runSimulatedCat((q, s) => {
        if (q.kind === 'choice') {
          const prep = prepareCatChoiceOptions(q, s);
          // Pick longest option among displayOptions (excluding or including unsure label, which is only 7 chars)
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
        if (roadmap.levels[dim] >= 3) {
          dimB2OrHigher[dim]++;
        }
      }
      if (roadmap.pendingExemptStageIds.includes('stage_2')) {
        stage2ExemptCandidates++;
      }
    }

    for (const dim of DIMENSIONS) {
      expect(dimB2OrHigher[dim] / totalSeeds).toBeLessThanOrEqual(0.1);
    }
    expect(stage2ExemptCandidates / totalSeeds).toBeLessThanOrEqual(0.03);
  });

  it('6. Always choosing "不确定 / 没听清" and blank audio_spell -> all dims level 0 (<4.0), entry = stage_1', () => {
    const { roadmap } = runSimulatedCat((q, s) => {
      if (q.kind === 'choice') {
        const prep = prepareCatChoiceOptions(q, s);
        return { selectedIndex: prep.unsureDisplayIndex };
      }
      return { typedText: '' };
    }, 606);

    expect(roadmap.levels).toEqual({ vocab: 0, grammar: 0, listening: 0, logic: 0 });
    expect(roadmap.estimatedBand).toBe('<4.0');
    expect(roadmap.entryStageId).toBe('stage_1');
    expect(roadmap.pendingExemptStageIds).toEqual([]);
  });

  it('7. Two consecutive assessments draw distinct question sets', () => {
    const r1 = runSimulatedCat(answerMatchingTiers(new Set(['A2'])), 11111);
    const r2 = runSimulatedCat(answerMatchingTiers(new Set(['A2'])), 22222);
    expect(r1.pickedIds).not.toEqual(r2.pickedIds);
  });

  it('8. Equal dimension levels break ties by wrong count -> lowest missed tier -> unsure count (not always vocab)', () => {
    const levels = { vocab: 2, grammar: 2, listening: 2, logic: 2 } as const;
    // Case A: logic has more wrong answers (2 vs 1)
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

    // Case B: equal wrong count (1 each), but listening missed a lower tier (B1 vs B2)
    const ansLowerTierMiss: CatAnswerRecord[] = [
      { questionId: 'v1', dimension: 'vocab', tier: 'B2', isCorrect: false, isUnsure: false, diagnosticTag: 'L3.1' },
      { questionId: 'g1', dimension: 'grammar', tier: 'B2', isCorrect: false, isUnsure: false, diagnosticTag: 'L2.4' },
      { questionId: 'l1', dimension: 'listening', tier: 'B1', isCorrect: false, isUnsure: false, diagnosticTag: 'L2.7' },
      { questionId: 'r1', dimension: 'logic', tier: 'B2', isCorrect: false, isUnsure: false, diagnosticTag: 'L3.5' },
    ];
    expect(pickWeakestDimension(levels, ansLowerTierMiss)).toBe('listening');

    // Case C: equal wrong count & equal missed tier, but grammar used "unsure"
    const ansUnsureTie: CatAnswerRecord[] = [
      { questionId: 'v1', dimension: 'vocab', tier: 'B2', isCorrect: false, isUnsure: false, diagnosticTag: 'L3.1' },
      { questionId: 'g1', dimension: 'grammar', tier: 'B2', isCorrect: false, isUnsure: true, diagnosticTag: 'L2.4' },
      { questionId: 'l1', dimension: 'listening', tier: 'B2', isCorrect: false, isUnsure: false, diagnosticTag: 'L4.1' },
      { questionId: 'r1', dimension: 'logic', tier: 'B2', isCorrect: false, isUnsure: false, diagnosticTag: 'L3.5' },
    ];
    expect(pickWeakestDimension(levels, ansUnsureTie)).toBe('grammar');
  });

  it('9. Exemption Verification Quiz threshold: 79% revokes exemption, 80% confirms exemption', () => {
    const { roadmap } = runSimulatedCat(answerMatchingTiers(new Set(['A2', 'B1', 'B2'])), 909);
    expect(roadmap.pendingExemptStageIds).toEqual(['stage_1', 'stage_2']);

    // 79% on stage_1 -> revokes stage_1 (and dependent stage_2), recommends starting at stage_1
    const failed79 = applyExemptionQuizOutcome({
      roadmap,
      stageId: 'stage_1',
      correctCount: 79,
      totalCount: 100,
      stages: MANIFEST.stages,
      ledger: MANIFEST.studyHoursLedger,
    });
    expect(failed79.passed).toBe(false);
    expect(failed79.updatedRoadmap.exemptStageIds).toEqual([]);
    expect(failed79.updatedRoadmap.pendingExemptStageIds).toEqual([]);
    expect(failed79.updatedRoadmap.entryStageId).toBe('stage_1');

    // 80% on stage_1 -> promotes stage_1 into confirmed exemptStageIds
    const passed80 = applyExemptionQuizOutcome({
      roadmap,
      stageId: 'stage_1',
      correctCount: 8,
      totalCount: 10,
      stages: MANIFEST.stages,
      ledger: MANIFEST.studyHoursLedger,
    });
    expect(passed80.passed).toBe(true);
    expect(passed80.updatedRoadmap.exemptStageIds).toEqual(['stage_1']);
    expect(passed80.updatedRoadmap.pendingExemptStageIds).toEqual(['stage_2']);
  });
});
