import type {
  AssessmentDimension,
  CefrTier,
  PersonalizedStudyRoadmap,
  PlacementQuestion,
  StageId,
} from '../types/curriculum';
import { isAnswerAccepted } from './spellDiff';

const TIER_ORDER: CefrTier[] = ['A2', 'B1', 'B2', 'C1'];
const DIMENSIONS: AssessmentDimension[] = ['vocab', 'grammar', 'listening', 'logic'];

export const DIMENSION_LABELS: Record<AssessmentDimension, string> = {
  vocab: '词汇阶梯与词义辨识',
  grammar: '长难句主干拆解力',
  listening: '听力辨音与拼写底子',
  logic: '阅读防脑补与写作逻辑',
};

const TIER_POINTS: Record<CefrTier, number> = {
  A2: 32,
  B1: 56,
  B2: 80,
  C1: 100,
};

export interface CatAnswerRecord {
  questionId: string;
  dimension: AssessmentDimension;
  tier: CefrTier;
  isCorrect: boolean;
  diagnosticTag: string;
}

export interface CatSessionState {
  dimIdx: number;
  dimStepCount: number; // max 3 per dimension (early-stops at 2 if 2 consecutive misses at A2/B1)
  currentTierIdx: number; // index in TIER_ORDER; starts at 1 ('B1')
  consecutiveLowMisses: number;
  usedQuestionIds: string[];
  answers: CatAnswerRecord[];
  finished: boolean;
}

export function createInitialCatSession(): CatSessionState {
  return {
    dimIdx: 0,
    dimStepCount: 0,
    currentTierIdx: 1, // Start gently at B1 (CET-4 baseline)
    consecutiveLowMisses: 0,
    usedQuestionIds: [],
    answers: [],
    finished: false,
  };
}

export function pickCurrentCatQuestion(
  bank: PlacementQuestion[],
  state: CatSessionState
): PlacementQuestion | null {
  if (state.finished || state.dimIdx >= DIMENSIONS.length) return null;
  const dim = DIMENSIONS[state.dimIdx];
  const targetTier = TIER_ORDER[state.currentTierIdx];
  const used = new Set(state.usedQuestionIds);

  const exact = bank.find((q) => q.dimension === dim && q.tier === targetTier && !used.has(q.questionId));
  if (exact) return exact;

  // Fallback to closest available tier in this dimension
  for (let delta = 1; delta <= 3; delta++) {
    for (const idx of [state.currentTierIdx - delta, state.currentTierIdx + delta]) {
      if (idx >= 0 && idx < TIER_ORDER.length) {
        const alt = bank.find(
          (q) => q.dimension === dim && q.tier === TIER_ORDER[idx] && !used.has(q.questionId)
        );
        if (alt) return alt;
      }
    }
  }
  return null;
}

export function evaluateCatQuestionInput(
  question: PlacementQuestion,
  input: { selectedIndex?: number; typedText?: string }
): boolean {
  if (question.kind === 'choice') {
    return typeof input.selectedIndex === 'number' && input.selectedIndex === question.correctIndex;
  }
  const typed = (input.typedText || '').trim();
  if (!typed) return false;
  const expected = question.expectedSpellings && question.expectedSpellings.length > 0 ? question.expectedSpellings : [];
  return isAnswerAccepted(expected, typed);
}

export function advanceCatSession(
  state: CatSessionState,
  question: PlacementQuestion,
  isCorrect: boolean
): CatSessionState {
  const nextAnswers: CatAnswerRecord[] = [
    ...state.answers,
    {
      questionId: question.questionId,
      dimension: question.dimension,
      tier: question.tier,
      isCorrect,
      diagnosticTag: question.diagnosticTag,
    },
  ];
  const nextUsed = [...state.usedQuestionIds, question.questionId];

  const isLowTier = state.currentTierIdx <= 1; // A2 or B1
  const nextConsecutiveLowMisses = !isCorrect && isLowTier ? state.consecutiveLowMisses + 1 : 0;
  const nextDimStepCount = state.dimStepCount + 1;

  // Anti-frustration shield: if user misses 2 low-tier questions in a row, gently finish this dimension early
  const shouldMoveNextDim = nextDimStepCount >= 3 || nextConsecutiveLowMisses >= 2;

  if (shouldMoveNextDim) {
    const nextDimIdx = state.dimIdx + 1;
    return {
      dimIdx: nextDimIdx,
      dimStepCount: 0,
      currentTierIdx: 1, // Reset to B1 for the next dimension
      consecutiveLowMisses: 0,
      usedQuestionIds: nextUsed,
      answers: nextAnswers,
      finished: nextDimIdx >= DIMENSIONS.length,
    };
  }

  const nextTierIdx = isCorrect
    ? Math.min(TIER_ORDER.length - 1, state.currentTierIdx + 1)
    : Math.max(0, state.currentTierIdx - 1);

  return {
    ...state,
    dimStepCount: nextDimStepCount,
    currentTierIdx: nextTierIdx,
    consecutiveLowMisses: nextConsecutiveLowMisses,
    usedQuestionIds: nextUsed,
    answers: nextAnswers,
  };
}

export function computeRoadmapFromCatAnswers(params: {
  answers: CatAnswerRecord[];
  targetBand: PersonalizedStudyRoadmap['targetBand'];
  dailyMinutes: PersonalizedStudyRoadmap['dailyMinutes'];
}): PersonalizedStudyRoadmap {
  const radarScores: Record<AssessmentDimension, number> = {
    vocab: 30,
    grammar: 30,
    listening: 30,
    logic: 30,
  };

  for (const dim of DIMENSIONS) {
    const dimAns = params.answers.filter((a) => a.dimension === dim);
    if (dimAns.length === 0) {
      radarScores[dim] = 35;
      continue;
    }
    // Highest tier answered correctly + partial credit for attempts
    let earned = 0;
    let maxPossible = 0;
    for (const a of dimAns) {
      const w = TIER_POINTS[a.tier];
      maxPossible += w;
      if (a.isCorrect) {
        earned += w;
      } else if (a.tier === 'C1') {
        // Reaching C1 means user already cleared B1 and B2!
        earned += 48;
      } else if (a.tier === 'B2') {
        earned += 26;
      }
    }
    const rawPct = Math.round((earned / Math.max(1, maxPossible)) * 100);
    radarScores[dim] = Math.max(18, Math.min(98, rawPct));
  }

  const avgScore =
    (radarScores.vocab + radarScores.grammar + radarScores.listening + radarScores.logic) / 4;

  let estimatedBand: PersonalizedStudyRoadmap['estimatedBand'] = '<4.5';
  let entryStageId: StageId = 'stage_1';
  let exemptStageIds: StageId[] = [];
  let remainingTotalHours = 180; // Realistic CEFR Guided Learning Hours (core lessons + deliberate practice + FSRS)

  if (avgScore >= 78) {
    estimatedBand = '6.5+';
    entryStageId = 'stage_5';
    exemptStageIds = ['stage_1', 'stage_2', 'stage_3', 'stage_4'];
    remainingTotalHours = 65; // Output mastery + timed mock sprints
  } else if (avgScore >= 60) {
    estimatedBand = '6.0';
    entryStageId = 'stage_3';
    exemptStageIds = ['stage_1', 'stage_2'];
    remainingTotalHours = 120; // Stages 3, 4, 5, 6 + 538/179 + full skills
  } else if (avgScore >= 40) {
    estimatedBand = '5.0-5.5';
    entryStageId = 'stage_2';
    exemptStageIds = ['stage_1'];
    remainingTotalHours = 155; // Stages 2..6 + 100 sentences + corpus
  } else {
    estimatedBand = '<4.5';
    entryStageId = 'stage_1';
    exemptStageIds = [];
    remainingTotalHours = 180;
  }

  // Highlighted specific lessons from missed diagnostic tags
  const highlightedSet = new Set<string>();
  for (const a of params.answers) {
    if (!a.isCorrect && a.diagnosticTag) {
      highlightedSet.add(a.diagnosticTag);
    }
  }
  const highlightedLessonIds = Array.from(highlightedSet).slice(0, 6);

  // Weakest dimension for targeted daily add-on patching
  let weakestDimension: AssessmentDimension = 'vocab';
  let minVal = Infinity;
  for (const dim of DIMENSIONS) {
    if (radarScores[dim] < minVal) {
      minVal = radarScores[dim];
      weakestDimension = dim;
    }
  }

  const weeklyHours = (params.dailyMinutes / 60) * 7;
  const targetStretchMultiplier =
    params.targetBand === '7.5' ? 1.25 : params.targetBand === '7.0' ? 1.12 : 1.0;
  const estimatedWeeksToComplete = Math.max(
    4,
    Math.ceil((remainingTotalHours / Math.max(3.5, weeklyHours)) * targetStretchMultiplier)
  );

  return {
    assessedAt: new Date().toISOString(),
    mode: 'cat_assessed',
    estimatedBand,
    targetBand: params.targetBand,
    dailyMinutes: params.dailyMinutes,
    radarScores,
    entryStageId,
    exemptStageIds,
    highlightedLessonIds,
    weakestDimension,
    estimatedWeeksToComplete,
  };
}

export function buildZeroBaseDirectRoadmap(params: {
  targetBand: PersonalizedStudyRoadmap['targetBand'];
  dailyMinutes: PersonalizedStudyRoadmap['dailyMinutes'];
}): PersonalizedStudyRoadmap {
  const weeklyHours = (params.dailyMinutes / 60) * 7;
  const estimatedWeeksToComplete = Math.max(8, Math.ceil(180 / Math.max(3.5, weeklyHours)));
  return {
    assessedAt: new Date().toISOString(),
    mode: 'zero_base_direct',
    estimatedBand: '<4.5',
    targetBand: params.targetBand,
    dailyMinutes: params.dailyMinutes,
    radarScores: {
      vocab: 25,
      grammar: 25,
      listening: 25,
      logic: 25,
    },
    entryStageId: 'stage_1',
    exemptStageIds: [],
    highlightedLessonIds: ['L1.1', 'L1.2', 'L1.4'],
    weakestDimension: 'vocab',
    estimatedWeeksToComplete,
  };
}
