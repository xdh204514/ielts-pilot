import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  advanceCatSession,
  computeRoadmapFromCatAnswers,
  createInitialCatSession,
  evaluateCatQuestionInput,
  pickCurrentCatQuestion,
} from '../src/engine/catPlacementEngine';
import type { PlacementQuestion } from '../src/types/curriculum';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const manifestPath = path.resolve(__dirname, '../public/packs/v6/manifest.json');
const manifestJson = JSON.parse(fs.readFileSync(manifestPath, 'utf-8')) as {
  placementBank: PlacementQuestion[];
};
const BANK = manifestJson.placementBank;

function runSimulatedCat(
  strategy: (q: PlacementQuestion) => { selectedIndex?: number; typedText?: string }
) {
  let state = createInitialCatSession();
  const pickedIds: string[] = [];
  while (!state.finished) {
    const q = pickCurrentCatQuestion(BANK, state);
    if (!q) break;
    pickedIds.push(q.questionId);
    const input = strategy(q);
    const ok = evaluateCatQuestionInput(q, input);
    state = advanceCatSession(state, q, ok);
  }
  const roadmap = computeRoadmapFromCatAnswers({
    answers: state.answers,
    targetBand: '6.5',
    dailyMinutes: 60,
  });
  return { state, pickedIds, roadmap };
}

describe('B1 CAT placement simulation (proving V6.1 defects before B1 fix)', () => {
  it.fails('Scenario 1: A2/B1 correct, B2/C1 wrong -> must NOT exempt Stage 2 or jump to stage_3+', () => {
    const { roadmap } = runSimulatedCat((q) => {
      const shouldPass = q.tier === 'A2' || q.tier === 'B1';
      if (q.kind === 'choice') {
        const wrongIdx = ((q.correctIndex ?? 0) + 1) % (q.options?.length ?? 4);
        return { selectedIndex: shouldPass ? q.correctIndex : wrongIdx };
      }
      return { typedText: shouldPass ? q.expectedSpellings?.[0] ?? q.speakText ?? '' : 'wrongspell' };
    });

    expect(roadmap.exemptStageIds).not.toContain('stage_2');
    expect(['stage_1', 'stage_2']).toContain(roadmap.entryStageId);
  });

  it.fails('Scenario 2: A2~B2 correct, C1 wrong -> must NOT exempt Stage 3 or Stage 4', () => {
    const { roadmap } = runSimulatedCat((q) => {
      const shouldPass = q.tier !== 'C1';
      if (q.kind === 'choice') {
        const wrongIdx = ((q.correctIndex ?? 0) + 1) % (q.options?.length ?? 4);
        return { selectedIndex: shouldPass ? q.correctIndex : wrongIdx };
      }
      return { typedText: shouldPass ? q.expectedSpellings?.[0] ?? q.speakText ?? '' : 'wrongspell' };
    });

    expect(roadmap.exemptStageIds).not.toContain('stage_3');
    expect(roadmap.exemptStageIds).not.toContain('stage_4');
    expect(['stage_1', 'stage_2', 'stage_3']).toContain(roadmap.entryStageId);
  });

  it.fails(
    'Scenario 3: Blindly picking the longest option (with blank audio spelling) -> must NOT exempt Stage 1 or score B2+ on logic/grammar',
    () => {
      const { roadmap } = runSimulatedCat((q) => {
        if (q.kind === 'choice' && q.options && q.options.length > 0) {
          let bestIdx = 0;
          for (let i = 1; i < q.options.length; i++) {
            if (q.options[i].length > q.options[bestIdx].length) {
              bestIdx = i;
            }
          }
          return { selectedIndex: bestIdx };
        }
        return { typedText: '' };
      });

      expect(roadmap.exemptStageIds).toEqual([]);
      expect(roadmap.radarScores.logic).toBeLessThan(60);
    }
  );

  it.fails('Scenario 4: Two consecutive runs -> must NOT draw the exact same questions', () => {
    const run1 = runSimulatedCat((q) => ({
      selectedIndex: q.kind === 'choice' ? 0 : undefined,
      typedText: '',
    }));
    const run2 = runSimulatedCat((q) => ({
      selectedIndex: q.kind === 'choice' ? 0 : undefined,
      typedText: '',
    }));
    expect(run1.pickedIds).not.toEqual(run2.pickedIds);
  });
});
