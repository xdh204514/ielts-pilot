import type {
  ArenaJumpModule,
  AssessmentDimension,
  CefrLevelNum,
  CefrTier,
  EstimatedBandV7,
  LessonIndexEntry,
  PersonalizedStudyRoadmap,
  PlacementQuestion,
  ScaffoldedDrill,
  StageId,
  StageMeta,
  StagePackV6,
  StudyHoursLedger,
} from '../types/curriculum';
import type { CatProfileV8, V8ClinicAtomRegistryEntry } from '../types/v8';
import { createSeededRng, shuffleOptions } from './shuffle';
import { isAnswerAccepted } from './spellDiff';

export const TIER_ORDER: CefrTier[] = ['A2', 'B1', 'B2', 'C1'];
export const DIMENSIONS: AssessmentDimension[] = ['vocab', 'grammar', 'listening', 'logic'];
export const PURE_ENGLISH_DIMENSIONS: AssessmentDimension[] = ['vocab', 'grammar', 'listening'];
const STAGE_ORDER: StageId[] = ['stage_1', 'stage_2', 'stage_3', 'stage_4', 'stage_5', 'stage_6'];

function resolveActiveDimensions(
  activeDimensions?: readonly AssessmentDimension[],
  stateDimensions?: readonly AssessmentDimension[]
): AssessmentDimension[] {
  const candidate = activeDimensions ?? stateDimensions;
  return candidate && candidate.length > 0 ? [...candidate] : DIMENSIONS;
}

export function cefrLevelToTier(level: CefrLevelNum): CefrTier {
  const idx = Math.min(TIER_ORDER.length - 1, Math.max(0, level - 1));
  return TIER_ORDER[idx];
}

export function getCatProfileCefrLabel(
  catProfile: CatProfileV8,
  pureEnglishMode = false
): CefrTier {
  const dims = pureEnglishMode ? PURE_ENGLISH_DIMENSIONS : DIMENSIONS;
  const avg = dims.reduce((sum, d) => sum + (catProfile.dimLevels[d] ?? 0), 0) / dims.length;
  const rounded = Math.min(4, Math.max(0, Math.round(avg))) as CefrLevelNum;
  return cefrLevelToTier(rounded);
}

export const CAT_UNSURE_OPTION_LABEL = '不确定 / 没听清';

export const DIMENSION_LABELS: Record<AssessmentDimension, string> = {
  vocab: '词汇阶梯与词义辨识',
  grammar: '长难句主干拆解力',
  listening: '听力辨音与拼写底子',
  logic: '阅读防脑补与写作逻辑',
};

// Weakest dimension -> target arena modules mapping for highlightedLessonIds (V7 B1)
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

// Minimum cumulative correct answers at `targetLevel` OR HIGHER required to certify `targetLevel`
const MIN_CORRECT_CUM: Record<CefrLevelNum, number> = {
  0: 0,
  1: 1,
  2: 1,
  3: 2,
  4: 2,
};

let autoSeedSeq = 1;

export interface CatAnswerRecord {
  questionId: string;
  dimension: AssessmentDimension;
  tier: CefrTier;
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
  // Can finish early at 3 questions if user hit or missed the same tier twice consecutively (e.g. A2✗->A2✗ or C1✓->C1✓).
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

export function estimateDimensionLevel(dimAnswers: CatAnswerRecord[]): CefrLevelNum {
  let level: CefrLevelNum = 0;
  for (let i = 0; i < TIER_ORDER.length; i++) {
    const tier = TIER_ORDER[i];
    const rows = dimAnswers.filter((a) => a.tier === tier);
    if (rows.length === 0) continue; // Tier not visited: neither certifies nor blocks
    const ok = rows.filter((r) => r.isCorrect).length;
    const bad = rows.length - ok;
    const target = (i + 1) as CefrLevelNum;
    const okCum = dimAnswers.filter(
      (r) => r.isCorrect && TIER_ORDER.indexOf(r.tier) >= i
    ).length;

    if (ok > bad && okCum >= MIN_CORRECT_CUM[target]) {
      level = target;
    } else {
      break;
    }
  }
  return level;
}

export function computeCatProfileV8(params: {
  answers: CatAnswerRecord[];
  clinicAtomRegistry?: readonly V8ClinicAtomRegistryEntry[];
  activeDimensions?: AssessmentDimension[];
}): CatProfileV8 {
  const activeDims = resolveActiveDimensions(params.activeDimensions);
  const activeSet = new Set<AssessmentDimension>(activeDims);
  const dimLevels = {} as Record<AssessmentDimension, CefrLevelNum>;
  const dimScores = {} as Record<AssessmentDimension, number>;

  for (const dim of activeDims) {
    const dimAns = params.answers.filter((a) => a.dimension === dim);
    const lvl = estimateDimensionLevel(dimAns);
    dimLevels[dim] = lvl;
    const baseScore = lvl * 22 + 12;
    const okRate = dimAns.length > 0 ? dimAns.filter((x) => x.isCorrect).length / dimAns.length : 0;
    dimScores[dim] = Math.min(100, Math.max(15, Math.round(baseScore + okRate * 12)));
  }

  const avgActiveLevel =
    activeDims.reduce((sum, dim) => sum + dimLevels[dim], 0) / activeDims.length;
  const fallbackLevel = Math.min(4, Math.max(0, Math.round(avgActiveLevel))) as CefrLevelNum;
  const avgActiveScore =
    activeDims.reduce((sum, dim) => sum + dimScores[dim], 0) / activeDims.length;
  const fallbackScore = Math.min(100, Math.max(15, Math.round(avgActiveScore)));

  for (const dim of DIMENSIONS) {
    if (!activeSet.has(dim)) {
      dimLevels[dim] = fallbackLevel;
      dimScores[dim] = fallbackScore;
    }
  }

  const weakestDimension = pickWeakestDimension(dimLevels, params.answers, activeDims);
  const roundedLevel = fallbackLevel;
  const estimatedBand = LEVEL_TO_BAND[roundedLevel];

  const exemptedAtomIds: string[] = [];
  for (const entry of params.clinicAtomRegistry || []) {
    if (!entry.catExemptDim || !entry.catExemptMinCefr) continue;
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

export function computeRemainingHoursFromManifest(params: {
  confirmedExemptStageIds: StageId[];
  stages?: StageMeta[];
  ledger?: StudyHoursLedger;
}): number {
  const exemptSet = new Set<StageId>(params.confirmedExemptStageIds);
  const fsrsHours = params.ledger?.fsrsAndMockHours ?? 49;

  if (params.stages && params.stages.length > 0) {
    let stageSum = 0;
    for (const st of params.stages) {
      if (exemptSet.has(st.stageId)) continue;
      stageSum += (st.coreHours ?? 0) + (st.practiceHours ?? 0);
    }
    return Math.max(20, Math.round(stageSum + fsrsHours));
  }

  // Default fallback matching 6-stage manifest totals
  const defaultStageHours: Record<StageId, number> = {
    stage_1: 16,
    stage_2: 24,
    stage_3: 25,
    stage_4: 17,
    stage_5: 25,
    stage_6: 24,
  };
  let sum = fsrsHours;
  for (const sid of STAGE_ORDER) {
    if (!exemptSet.has(sid)) sum += defaultStageHours[sid];
  }
  return sum;
}

export function selectHighlightedLessonsForWeakDimension(params: {
  entryStageId: StageId;
  weakestDimension: AssessmentDimension;
  lessonIndex?: LessonIndexEntry[];
}): string[] {
  const targetModules = new Set(DIMENSION_TO_ARENA_MODULES[params.weakestDimension]);
  if (params.lessonIndex && params.lessonIndex.length > 0) {
    const inEntryStage = params.lessonIndex.filter(
      (l) => l.stageId === params.entryStageId && l.arenaJumpModule && targetModules.has(l.arenaJumpModule)
    );
    if (inEntryStage.length > 0) {
      return inEntryStage.slice(0, 4).map((l) => l.lessonId);
    }
    const acrossAll = params.lessonIndex.filter(
      (l) => l.arenaJumpModule && targetModules.has(l.arenaJumpModule)
    );
    if (acrossAll.length > 0) {
      return acrossAll.slice(0, 4).map((l) => l.lessonId);
    }
  }

  const fallbackByStage: Record<StageId, Record<AssessmentDimension, string[]>> = {
    stage_1: {
      vocab: ['L1.2', 'L1.3'],
      grammar: ['L1.4', 'L1.5'],
      listening: ['L1.1', 'L1.7'],
      logic: ['L1.6', 'L1.8'],
    },
    stage_2: {
      vocab: ['L2.7', 'L2.8'],
      grammar: ['L2.1', 'L2.3'],
      listening: ['L2.7', 'L2.12'],
      logic: ['L2.3', 'L2.6'],
    },
    stage_3: {
      vocab: ['L3.1', 'L3.8'],
      grammar: ['L3.2', 'L3.11'],
      listening: ['L3.1', 'L3.3'],
      logic: ['L3.4', 'L3.5'],
    },
    stage_4: {
      vocab: ['L4.3'],
      grammar: ['L4.7'],
      listening: ['L4.1', 'L4.4'],
      logic: ['L4.6'],
    },
    stage_5: {
      vocab: ['L5.12'],
      grammar: ['L5.2'],
      listening: ['L5.1'],
      logic: ['L5.7', 'L5.8'],
    },
    stage_6: {
      vocab: ['L6.2'],
      grammar: ['L6.7'],
      listening: ['L6.5'],
      logic: ['L6.6'],
    },
  };
  return fallbackByStage[params.entryStageId][params.weakestDimension];
}

/**
 * Returns the active unconfirmed entry stage for daily planning & soft-unlocking (B1/B6/C1):
 * Pending exemptions do NOT skip stages until confirmed by passing the Exemption Verification Quiz!
 */
export function getActiveEntryStageId(roadmap?: PersonalizedStudyRoadmap): StageId {
  if (!roadmap) return 'stage_1';
  const confirmed = new Set<StageId>(roadmap.exemptStageIds || []);
  if (confirmed.has('stage_1') && confirmed.has('stage_2')) return 'stage_3';
  if (confirmed.has('stage_1')) return 'stage_2';
  return 'stage_1';
}

export function computeRoadmapFromCatAnswers(params: {
  answers: CatAnswerRecord[];
  targetBand: PersonalizedStudyRoadmap['targetBand'];
  dailyMinutes: PersonalizedStudyRoadmap['dailyMinutes'];
  stages?: StageMeta[];
  ledger?: StudyHoursLedger;
  lessonIndex?: LessonIndexEntry[];
}): PersonalizedStudyRoadmap {
  const levels: Record<AssessmentDimension, CefrLevelNum> = {
    vocab: estimateDimensionLevel(params.answers.filter((a) => a.dimension === 'vocab')),
    grammar: estimateDimensionLevel(params.answers.filter((a) => a.dimension === 'grammar')),
    listening: estimateDimensionLevel(params.answers.filter((a) => a.dimension === 'listening')),
    logic: estimateDimensionLevel(params.answers.filter((a) => a.dimension === 'logic')),
  };

  const radarScores: Record<AssessmentDimension, number> = {
    vocab: levels.vocab * 25,
    grammar: levels.grammar * 25,
    listening: levels.listening * 25,
    logic: levels.logic * 25,
  };

  // Non-compensatory summary level (floor of average level across 4 dimensions)
  const overallLevel = Math.floor(
    (levels.vocab + levels.grammar + levels.listening + levels.logic) / 4
  ) as CefrLevelNum;
  const estimatedBand = LEVEL_TO_BAND[overallLevel];

  // Non-compensatory pending exemption rules (B1):
  // - Stage 1 exempt candidate: vocab >= B1 (2) && grammar >= B1 (2) && listening >= B1 (2)
  // - Stage 2 exempt candidate: Stage 1 eligible && grammar >= B2 (3) && listening >= B2 (3)
  // - Stage 3+ can NEVER be exempted by CAT (max entryStageId === 'stage_3').
  const pendingExemptStageIds: StageId[] = [];
  const canExemptStage1 =
    levels.vocab >= 2 && levels.grammar >= 2 && levels.listening >= 2;
  if (canExemptStage1) {
    pendingExemptStageIds.push('stage_1');
    const canExemptStage2 = levels.grammar >= 3 && levels.listening >= 3;
    if (canExemptStage2) {
      pendingExemptStageIds.push('stage_2');
    }
  }

  const entryStageId: StageId = pendingExemptStageIds.includes('stage_2')
    ? 'stage_3'
    : pendingExemptStageIds.includes('stage_1')
      ? 'stage_2'
      : 'stage_1';

  const exemptStageIds: StageId[] = []; // Confirmed only after passing Exemption Verification Quiz (>=80%)
  const remainingTotalHours = computeRemainingHoursFromManifest({
    confirmedExemptStageIds: exemptStageIds,
    stages: params.stages,
    ledger: params.ledger,
  });

  const weakestDimension = pickWeakestDimension(levels, params.answers);
  const highlightedLessonIds = selectHighlightedLessonsForWeakDimension({
    entryStageId,
    weakestDimension,
    lessonIndex: params.lessonIndex,
  });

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
    levels,
    radarScores,
    entryStageId,
    pendingExemptStageIds,
    exemptStageIds,
    remainingTotalHours,
    highlightedLessonIds,
    weakestDimension,
    estimatedWeeksToComplete,
  };
}

export interface ExemptionQuizQuestionItem {
  lessonId: string;
  lessonTitle: string;
  drillIndex: number;
  drill: ScaffoldedDrill;
}

export function buildExemptionQuizItems(
  stagePack: StagePackV6,
  seed: number | string = Date.now()
): ExemptionQuizQuestionItem[] {
  const items: ExemptionQuizQuestionItem[] = [];
  for (const lesson of stagePack.lessons) {
    if (!lesson.scaffoldedDrills || lesson.scaffoldedDrills.length === 0) continue;
    const rng = createSeededRng(`${seed}:exempt:${lesson.lessonId}`);
    const idx = Math.floor(rng() * lesson.scaffoldedDrills.length);
    items.push({
      lessonId: lesson.lessonId,
      lessonTitle: lesson.title,
      drillIndex: idx,
      drill: lesson.scaffoldedDrills[idx],
    });
  }
  return items;
}

export function applyExemptionQuizOutcome(params: {
  roadmap: PersonalizedStudyRoadmap;
  stageId: StageId;
  correctCount: number;
  totalCount: number;
  stages?: StageMeta[];
  ledger?: StudyHoursLedger;
}): {
  passed: boolean;
  accuracy: number;
  message: string;
  updatedRoadmap: PersonalizedStudyRoadmap;
} {
  const accuracy = params.totalCount > 0 ? params.correctCount / params.totalCount : 0;
  const passed = accuracy >= 0.8 - 1e-9;

  let nextPending = [...(params.roadmap.pendingExemptStageIds || [])];
  let nextConfirmed = [...(params.roadmap.exemptStageIds || [])];

  if (passed) {
    nextPending = nextPending.filter((s) => s !== params.stageId);
    if (!nextConfirmed.includes(params.stageId)) {
      nextConfirmed.push(params.stageId);
    }
  } else {
    // Failing stage_1 also revokes pending stage_2 so stages stay contiguous
    if (params.stageId === 'stage_1') {
      nextPending = [];
    } else {
      nextPending = nextPending.filter((s) => s !== params.stageId);
    }
  }

  const allPlannedExempt = new Set<StageId>([...nextConfirmed, ...nextPending]);
  const nextEntryStageId: StageId =
    allPlannedExempt.has('stage_1') && allPlannedExempt.has('stage_2')
      ? 'stage_3'
      : allPlannedExempt.has('stage_1')
        ? 'stage_2'
        : 'stage_1';

  const remainingTotalHours = computeRemainingHoursFromManifest({
    confirmedExemptStageIds: nextConfirmed,
    stages: params.stages,
    ledger: params.ledger,
  });

  const weeklyHours = (params.roadmap.dailyMinutes / 60) * 7;
  const targetStretchMultiplier =
    params.roadmap.targetBand === '7.5' ? 1.25 : params.roadmap.targetBand === '7.0' ? 1.12 : 1.0;
  const estimatedWeeksToComplete = Math.max(
    4,
    Math.ceil((remainingTotalHours / Math.max(3.5, weeklyHours)) * targetStretchMultiplier)
  );

  const stageNum = params.stageId.replace('stage_', '');
  const message = passed
    ? `免修验证通过（正确率 ${Math.round(accuracy * 100)}% ≥ 80%），第 ${stageNum} 阶免修已正式生效！`
    : `免修验证未达 80%（当前 ${Math.round(accuracy * 100)}%），已取消免修，建议从第 ${stageNum} 阶开始扎实推进。`;

  return {
    passed,
    accuracy,
    message,
    updatedRoadmap: {
      ...params.roadmap,
      entryStageId: nextEntryStageId,
      pendingExemptStageIds: nextPending,
      exemptStageIds: nextConfirmed,
      remainingTotalHours,
      estimatedWeeksToComplete,
    },
  };
}

export function buildZeroBaseDirectRoadmap(params: {
  targetBand: PersonalizedStudyRoadmap['targetBand'];
  dailyMinutes: PersonalizedStudyRoadmap['dailyMinutes'];
  stages?: StageMeta[];
  ledger?: StudyHoursLedger;
}): PersonalizedStudyRoadmap {
  const remainingTotalHours = computeRemainingHoursFromManifest({
    confirmedExemptStageIds: [],
    stages: params.stages,
    ledger: params.ledger,
  });
  const weeklyHours = (params.dailyMinutes / 60) * 7;
  const estimatedWeeksToComplete = Math.max(8, Math.ceil(remainingTotalHours / Math.max(3.5, weeklyHours)));
  return {
    assessedAt: new Date().toISOString(),
    mode: 'zero_base_direct',
    estimatedBand: '<4.0',
    targetBand: params.targetBand,
    dailyMinutes: params.dailyMinutes,
    levels: {
      vocab: 0,
      grammar: 0,
      listening: 0,
      logic: 0,
    },
    radarScores: {
      vocab: 0,
      grammar: 0,
      listening: 0,
      logic: 0,
    },
    entryStageId: 'stage_1',
    pendingExemptStageIds: [],
    exemptStageIds: [],
    remainingTotalHours,
    highlightedLessonIds: ['L1.1', 'L1.2', 'L1.4'],
    weakestDimension: 'vocab',
    estimatedWeeksToComplete,
  };
}
