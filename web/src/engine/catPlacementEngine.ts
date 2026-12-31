import type {
  ArenaJumpModule,
  AssessmentDimension,
  CefrLevelNum,
  CefrTier,
  EstimatedBandV7,
  PlacementQuestion,
  QuestionCefrTier,
} from '../types/curriculum';
import type { CatProfileV8, V8ClinicAtomRegistryEntry } from '../types/v8';
import { createSeededRng, shuffleOptions } from './shuffle';
import { isAnswerAccepted } from './spellDiff';

export const TIER_ORDER: QuestionCefrTier[] = ['A2', 'B1', 'B2', 'C1'];
export const DIMENSIONS: AssessmentDimension[] = ['vocab', 'grammar', 'listening', 'logic'];
export const PURE_ENGLISH_DIMENSIONS: AssessmentDimension[] = ['vocab', 'grammar', 'listening'];

const LEVEL_TO_TIER: Record<CefrLevelNum, CefrTier> = {
  0: 'Pre-A2',
  1: 'A2',
  2: 'B1',
  3: 'B2',
  4: 'C1',
};

const TIER_DIFFICULTY: Record<CefrTier, number> = {
  'Pre-A2': 0,
  A2: 1,
  B1: 2,
  B2: 3,
  C1: 4,
};

function resolveActiveDimensions(
  activeDimensions?: readonly AssessmentDimension[],
  stateDimensions?: readonly AssessmentDimension[]
): AssessmentDimension[] {
  const candidate = activeDimensions ?? stateDimensions;
  return candidate && candidate.length > 0 ? [...candidate] : DIMENSIONS;
}

export function cefrLevelToTier(level: CefrLevelNum): CefrTier {
  return LEVEL_TO_TIER[level] ?? 'Pre-A2';
}

export function getTestedDimensions(
  catProfile: Pick<CatProfileV8, 'untestedDimensions'>,
  pureEnglishMode = false
): AssessmentDimension[] {
  const untested = new Set<AssessmentDimension>(catProfile.untestedDimensions ?? []);
  if (pureEnglishMode) untested.add('logic');
  const tested = DIMENSIONS.filter((d) => !untested.has(d));
  return tested.length > 0 ? tested : DIMENSIONS;
}

export function getCatProfileCefrLabel(
  catProfile: CatProfileV8,
  pureEnglishMode = false
): CefrTier {
  const dims = getTestedDimensions(catProfile, pureEnglishMode);
  const avg = dims.reduce((sum, d) => sum + (catProfile.dimLevels[d] ?? 0), 0) / dims.length;
  const rounded = Math.min(4, Math.max(0, Math.round(avg))) as CefrLevelNum;
  return cefrLevelToTier(rounded);
}

export const CAT_UNSURE_OPTION_LABEL = '不确定 / 没听清';

export const DIMENSION_LABELS: Record<AssessmentDimension, string> = {
  vocab: '词汇阶梯与词义辨识',
  grammar: '长难句主干拆解力',
  listening: '听力辨音与拼写底子',
  logic: '语篇衔接与论证逻辑',
};

export const DIMENSION_TO_ARENA_MODULES: Record<
  AssessmentDimension,
  Array<NonNullable<ArenaJumpModule>>
> = {
  listening: ['listening'],
  vocab: ['fsrs_review', 'paraphrase'],
  grammar: ['sentences100'],
  logic: ['reading'],
};

const LEVEL_TO_BAND: Record<CefrLevelNum, EstimatedBandV7> = {
  0: '<4.0',
  1: '4.0',
  2: '4.5-5.0',
  3: '5.5-6.5',
  4: '7.0+',
};

const NON_EXEMPT_ATOM_GROUPS = new Set<V8ClinicAtomRegistryEntry['group']>([
  'root_family',
  'output_redline',
  'ielts_strategy_course',
]);

let autoSeedSeq = 1;

export interface CatAnswerRecord {
  questionId: string;
  dimension: AssessmentDimension;
  tier: QuestionCefrTier;
  isCorrect: boolean;
  isUnsure: boolean;
  diagnosticTag: string;
}

export interface CatSessionState {
  sessionSeed: number;
  dimIdx: number;
  dimStepCount: number; // min 3, max 4 per dimension
  currentTierIdx: number; // index in TIER_ORDER; starts at 1 ('B1')
  lastAttemptTierIdx: number | null;
  lastAttemptOutcome: boolean | null;
  sameTierStreak: number;
  usedQuestionIds: string[];
  answers: CatAnswerRecord[];
  finished: boolean;
  activeDimensions?: AssessmentDimension[];
}

export interface CatSessionProgress {
  current: number;
  minTotal: number;
  maxTotal: number;
  totalLabel: string;
  percent: number;
  dimNumber: number;
  dimTotal: number;
}

export function getCatSessionProgress(
  state: CatSessionState,
  activeDimensions?: AssessmentDimension[]
): CatSessionProgress {
  const answered = state.answers.length;
  const dims = resolveActiveDimensions(activeDimensions, state.activeDimensions);
  const dimTotal = dims.length;
  if (state.finished) {
    const total = Math.max(1, answered);
    return {
      current: answered,
      minTotal: total,
      maxTotal: total,
      totalLabel: String(total),
      percent: 100,
      dimNumber: dimTotal,
      dimTotal,
    };
  }
  const current = answered + 1;
  // Each dimension asks 3..4 questions; once dimStepCount === 3 without finishing early, 1 more question is guaranteed.
  const curDimMinRem = Math.max(1, 3 - state.dimStepCount);
  const curDimMaxRem = Math.max(1, 4 - state.dimStepCount);
  const futureDims = Math.max(0, dimTotal - 1 - state.dimIdx);
  const minTotal = answered + curDimMinRem + futureDims * 3;
  const maxTotal = answered + curDimMaxRem + futureDims * 4;
  const totalLabel = minTotal === maxTotal ? String(minTotal) : `${minTotal}~${maxTotal}`;
  const percent = Math.min(99, Math.max(6, Math.round((answered / Math.max(1, minTotal)) * 100)));
  return {
    current,
    minTotal,
    maxTotal,
    totalLabel,
    percent,
    dimNumber: Math.min(dimTotal, state.dimIdx + 1),
    dimTotal,
  };
}

export function createInitialCatSession(
  seed?: number,
  activeDimensions?: AssessmentDimension[]
): CatSessionState {
  const resolvedSeed =
    typeof seed === 'number'
      ? seed
      : Date.now() * 97 + (autoSeedSeq++ % 9973) + Math.floor(Math.random() * 100000);
  return {
    sessionSeed: resolvedSeed,
    dimIdx: 0,
    dimStepCount: 0,
    currentTierIdx: 1, // Start at B1
    lastAttemptTierIdx: null,
    lastAttemptOutcome: null,
    sameTierStreak: 0,
    usedQuestionIds: [],
    answers: [],
    finished: false,
    ...(activeDimensions && activeDimensions.length > 0
      ? { activeDimensions: [...activeDimensions] }
      : {}),
  };
}

export function pickCurrentCatQuestion(
  bank: PlacementQuestion[],
  state: CatSessionState,
  activeDimensions?: AssessmentDimension[]
): PlacementQuestion | null {
  const dims = resolveActiveDimensions(activeDimensions, state.activeDimensions);
  if (state.finished || state.dimIdx >= dims.length) return null;
  const dim = dims[state.dimIdx];
  const targetTier = TIER_ORDER[state.currentTierIdx];
  const used = new Set(state.usedQuestionIds);
  const rng = createSeededRng(`${state.sessionSeed}:pick:${state.dimIdx}:${state.dimStepCount}`);

  const exactPool = bank.filter(
    (q) => q.dimension === dim && q.tier === targetTier && !used.has(q.questionId)
  );
  if (exactPool.length > 0) {
    return exactPool[Math.floor(rng() * exactPool.length)];
  }

  // Fallback to closest available tier in this dimension
  for (let delta = 1; delta <= 3; delta++) {
    for (const idx of [state.currentTierIdx - delta, state.currentTierIdx + delta]) {
      if (idx >= 0 && idx < TIER_ORDER.length) {
        const altPool = bank.filter(
          (q) => q.dimension === dim && q.tier === TIER_ORDER[idx] && !used.has(q.questionId)
        );
        if (altPool.length > 0) {
          return altPool[Math.floor(rng() * altPool.length)];
        }
      }
    }
  }
  return null;
}

export interface PreparedCatChoices {
  /** Shuffled real options followed by the fixed final CAT_UNSURE_OPTION_LABEL */
  displayOptions: string[];
  /** Index of the correct option inside `displayOptions` */
  correctDisplayIndex: number;
  /** Index of CAT_UNSURE_OPTION_LABEL inside `displayOptions` (always last) */
  unsureDisplayIndex: number;
}

export function prepareCatChoiceOptions(
  question: PlacementQuestion,
  sessionSeed: number
): PreparedCatChoices {
  const rawOptions = (question.options || []).filter((o) => o.trim() !== CAT_UNSURE_OPTION_LABEL);
  const rawCorrect = question.correctIndex ?? 0;
  const shuffled = shuffleOptions(rawOptions, rawCorrect, `${question.questionId}:${sessionSeed}`);
  const displayOptions = [...shuffled.options, CAT_UNSURE_OPTION_LABEL];
  return {
    displayOptions,
    correctDisplayIndex: shuffled.correctIndex,
    unsureDisplayIndex: displayOptions.length - 1,
  };
}

export function evaluateCatQuestionInput(
  question: PlacementQuestion,
  input: { selectedIndex?: number; typedText?: string; isUnsureClick?: boolean },
  sessionSeed?: number
): { isCorrect: boolean; isUnsure: boolean } {
  if (input.isUnsureClick) {
    return { isCorrect: false, isUnsure: true };
  }

  if (question.kind === 'choice') {
    if (typeof input.selectedIndex !== 'number' || input.selectedIndex < 0) {
      return { isCorrect: false, isUnsure: true };
    }
    if (typeof sessionSeed === 'number') {
      const prep = prepareCatChoiceOptions(question, sessionSeed);
      if (input.selectedIndex === prep.unsureDisplayIndex) {
        return { isCorrect: false, isUnsure: true };
      }
      return {
        isCorrect: input.selectedIndex === prep.correctDisplayIndex,
        isUnsure: false,
      };
    }
    const rawOpts = question.options || [];
    if (input.selectedIndex >= rawOpts.length) {
      return { isCorrect: false, isUnsure: true };
    }
    return {
      isCorrect: input.selectedIndex === question.correctIndex,
      isUnsure: false,
    };
  }

  const typed = (input.typedText || '').trim();
  if (!typed) {
    return { isCorrect: false, isUnsure: true };
  }
  const expected =
    question.expectedSpellings && question.expectedSpellings.length > 0
      ? question.expectedSpellings
      : question.speakText
        ? [question.speakText]
        : [];
  return {
    isCorrect: isAnswerAccepted(expected, typed),
    isUnsure: false,
  };
}

export function advanceCatSession(
  state: CatSessionState,
  question: PlacementQuestion,
  isCorrect: boolean,
  isUnsure = false,
  activeDimensions?: AssessmentDimension[]
): CatSessionState {
  const dims = resolveActiveDimensions(activeDimensions, state.activeDimensions);
  const tierIdx = TIER_ORDER.indexOf(question.tier);
  const nextAnswers: CatAnswerRecord[] = [
    ...state.answers,
    {
      questionId: question.questionId,
      dimension: question.dimension,
      tier: question.tier,
      isCorrect,
      isUnsure,
      diagnosticTag: question.diagnosticTag,
    },
  ];
  const nextUsed = [...state.usedQuestionIds, question.questionId];
  const nextDimStepCount = state.dimStepCount + 1;

  const nextSameTierStreak =
    state.lastAttemptTierIdx === tierIdx && state.lastAttemptOutcome === isCorrect
      ? state.sameTierStreak + 1
      : 1;

  // Minimum 3 questions, maximum 4 questions per dimension.
  // Can finish early at 3 questions if user hit or missed the same tier twice consecutively (e.g. A2✗->A2✗).
  const shouldMoveNextDim =
    nextDimStepCount >= 4 || (nextDimStepCount >= 3 && nextSameTierStreak >= 2);

  if (shouldMoveNextDim) {
    const nextDimIdx = state.dimIdx + 1;
    return {
      sessionSeed: state.sessionSeed,
      dimIdx: nextDimIdx,
      dimStepCount: 0,
      currentTierIdx: 1, // Reset to B1 for next dimension
      lastAttemptTierIdx: null,
      lastAttemptOutcome: null,
      sameTierStreak: 0,
      usedQuestionIds: nextUsed,
      answers: nextAnswers,
      finished: nextDimIdx >= dims.length,
      ...(state.activeDimensions ? { activeDimensions: state.activeDimensions } : {}),
    };
  }

  const nextTierIdx = isCorrect
    ? Math.min(TIER_ORDER.length - 1, state.currentTierIdx + 1)
    : Math.max(0, state.currentTierIdx - 1);

  return {
    ...state,
    dimStepCount: nextDimStepCount,
    currentTierIdx: nextTierIdx,
    lastAttemptTierIdx: tierIdx,
    lastAttemptOutcome: isCorrect,
    sameTierStreak: nextSameTierStreak,
    usedQuestionIds: nextUsed,
    answers: nextAnswers,
  };
}

/**
 * V9 PR-1.3 Difficulty-Weighted Monotonic Ability Score (1PL Rasch MAP with max-correct ceiling):
 * - Item difficulties d in {1 (A2), 2 (B1), 3 (B2), 4 (C1)} weight harder tiers higher and penalize
 *   harder misses far less than basic misses.
 * - Provably strictly monotonic both on fixed items (any wrong -> correct flip increases score)
 *   and across adaptive CAT trajectories (early slip recovery B1✗->A2✓->B1✓->B2✓ converges cleanly above A2).
 */
export function estimateDimensionWeightedScore(dimAnswers: CatAnswerRecord[]): number {
  if (dimAnswers.length === 0) return 0;
  let correctCount = 0;
  let maxCorrectTier = 0;
  for (const row of dimAnswers) {
    if (row.isCorrect) {
      correctCount += 1;
      const d = TIER_DIFFICULTY[row.tier] ?? 1;
      if (d > maxCorrectTier) maxCorrectTier = d;
    }
  }
  if (correctCount === 0) return 0;

  const alpha = 1.6;
  const mu0 = 0.8;
  const lambda = 0.45;
  let lo = -2.0;
  let hi = 6.0;
  for (let iter = 0; iter < 40; iter++) {
    const mid = 0.5 * (lo + hi);
    let lhs = lambda * (mid - mu0);
    for (const row of dimAnswers) {
      const d = TIER_DIFFICULTY[row.tier] ?? 1;
      lhs += 1 / (1 + Math.exp(-alpha * (mid - d)));
    }
    if (lhs < correctCount) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  const theta = Math.max(0, 0.5 * (lo + hi));
  return Math.min(4.0, Math.min(theta, maxCorrectTier + 0.45));
}

export function estimateDimensionLevel(dimAnswers: CatAnswerRecord[]): CefrLevelNum {
  const score = estimateDimensionWeightedScore(dimAnswers);
  if (score <= 0) return 0;
  let maxCorrectTier = 0;
  for (const row of dimAnswers) {
    if (row.isCorrect) {
      const d = TIER_DIFFICULTY[row.tier] ?? 1;
      if (d > maxCorrectTier) maxCorrectTier = d;
    }
  }
  const rawLevel: CefrLevelNum =
    score >= 3.55 ? 4 : score >= 2.75 ? 3 : score >= 1.85 ? 2 : score >= 0.95 ? 1 : 0;
  return Math.min(rawLevel, maxCorrectTier) as CefrLevelNum;
}

export function computeCatProfileV8(params: {
  answers: CatAnswerRecord[];
  clinicAtomRegistry?: readonly V8ClinicAtomRegistryEntry[];
  activeDimensions?: AssessmentDimension[];
}): CatProfileV8 {
  let testedDims: AssessmentDimension[];
  if (params.activeDimensions && params.activeDimensions.length > 0) {
    testedDims = [...params.activeDimensions];
  } else if (params.answers.length > 0) {
    const present = DIMENSIONS.filter((d) => params.answers.some((a) => a.dimension === d));
    testedDims = present.length > 0 ? present : [...DIMENSIONS];
  } else {
    testedDims = [...DIMENSIONS];
  }

  const testedSet = new Set<AssessmentDimension>(testedDims);
  const untestedDimensions = DIMENSIONS.filter((d) => !testedSet.has(d));

  const dimLevels = { vocab: 0, grammar: 0, listening: 0, logic: 0 } as Record<
    AssessmentDimension,
    CefrLevelNum
  >;
  const dimScores = { vocab: 0, grammar: 0, listening: 0, logic: 0 } as Record<
    AssessmentDimension,
    number
  >;

  for (const dim of testedDims) {
    const dimAns = params.answers.filter((a) => a.dimension === dim);
    const weightedScore = estimateDimensionWeightedScore(dimAns);
    const lvl = estimateDimensionLevel(dimAns);
    dimLevels[dim] = lvl;
    dimScores[dim] = Math.min(100, Math.max(15, Math.round(15 + (weightedScore / 4.0) * 85)));
  }

  const avgTestedLevel =
    testedDims.reduce((sum, dim) => sum + dimLevels[dim], 0) / Math.max(1, testedDims.length);
  const roundedLevel = Math.min(4, Math.max(0, Math.round(avgTestedLevel))) as CefrLevelNum;
  const weakestDimension = pickWeakestDimension(dimLevels, params.answers, testedDims);
  const estimatedBand = LEVEL_TO_BAND[roundedLevel];

  const exemptedAtomIds: string[] = [];
  for (const entry of params.clinicAtomRegistry || []) {
    if (entry.atomId.startsWith('atom:ielts:')) continue;
    if (NON_EXEMPT_ATOM_GROUPS.has(entry.group)) continue;
    if (!entry.catExemptDim || !entry.catExemptMinCefr) continue;
    if (!testedSet.has(entry.catExemptDim)) continue;
    if ((dimLevels[entry.catExemptDim] ?? 0) >= entry.catExemptMinCefr) {
      exemptedAtomIds.push(entry.atomId);
    }
  }

  return {
    assessedAt: Date.now(),
    mode: 'cat_assessed',
    dimLevels,
    dimScores,
    estimatedBand,
    weakestDimension,
    exemptedAtomIds,
    untestedDimensions,
  };
}

export function buildDirectStartCatProfileV8(): CatProfileV8 {
  return {
    assessedAt: Date.now(),
    mode: 'direct_start',
    dimLevels: { vocab: 1, grammar: 1, listening: 1, logic: 1 },
    dimScores: { vocab: 35, grammar: 35, listening: 35, logic: 35 },
    estimatedBand: '4.0',
    weakestDimension: 'vocab',
    exemptedAtomIds: [],
    untestedDimensions: [],
  };
}

export function pickWeakestDimension(
  levels: Record<AssessmentDimension, CefrLevelNum>,
  answers: CatAnswerRecord[],
  activeDimensions?: AssessmentDimension[]
): AssessmentDimension {
  const dims = resolveActiveDimensions(activeDimensions);
  const stats = dims.map((dim, orderIdx) => {
    const rows = answers.filter((a) => a.dimension === dim);
    const wrongRows = rows.filter((r) => !r.isCorrect);
    let minMissedTierIdx = Number.POSITIVE_INFINITY;
    for (const r of wrongRows) {
      const idx = TIER_ORDER.indexOf(r.tier);
      if (idx >= 0 && idx < minMissedTierIdx) {
        minMissedTierIdx = idx;
      }
    }
    const unsureCount = rows.filter((r) => r.isUnsure).length;
    return {
      dim,
      level: levels[dim],
      wrongCount: wrongRows.length,
      minMissedTierIdx,
      unsureCount,
      orderIdx,
    };
  });

  stats.sort((a, b) => {
    if (a.level !== b.level) return a.level - b.level;
    // Tie-breaker 1: More wrong answers -> weaker
    if (a.wrongCount !== b.wrongCount) return b.wrongCount - a.wrongCount;
    // Tie-breaker 2: Lower missed tier -> weaker
    if (a.minMissedTierIdx !== b.minMissedTierIdx) return a.minMissedTierIdx - b.minMissedTierIdx;
    // Tie-breaker 3: More "unsure" selections -> weaker
    if (a.unsureCount !== b.unsureCount) return b.unsureCount - a.unsureCount;
    return a.orderIdx - b.orderIdx;
  });

  return stats[0].dim;
}
