import type {
  ArenaJumpModule,
  DrillResult,
  GapWordLimit,
  LessonIndexEntry,
  ScaffoldedDrill,
  StageId,
  StageMeta,
} from '../../types/curriculum';

export const STEP_BIT = {
  1: 1,
  2: 2,
  3: 4,
  4: 8,
} as const;

export const PRE_DRILL_STEPS_MASK = STEP_BIT[1] | STEP_BIT[2] | STEP_BIT[3]; // 7

export function normalizeSentenceForComparison(raw: string): string {
  return (raw || '')
    .trim()
    .replace(/[.?!]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export function formatDisplaySentence(raw: string): string {
  const collapsed = (raw || '').trim().replace(/\s+/g, ' ');
  if (!collapsed) return '';
  const capitalized = collapsed[0].toUpperCase() + collapsed.slice(1);
  return /[.?!]$/.test(capitalized) ? capitalized : `${capitalized}.`;
}

export function checkGapWordLimit(
  wordLimit: GapWordLimit,
  userInput: string
): { withinLimit: boolean; wordCount: number; maxWords: number } {
  const trimmed = (userInput || '').trim();
  if (!trimmed) {
    return { withinLimit: true, wordCount: 0, maxWords: 1 };
  }
  // In IELTS, hyphenated words ("drop-in", "well-known") count as ONE word
  const tokens = trimmed.split(/\s+/).filter(Boolean);
  const wordCount = tokens.length;

  if (wordLimit === 'ONE WORD ONLY') {
    return { withinLimit: wordCount <= 1, wordCount, maxWords: 1 };
  }
  if (wordLimit === 'ONE WORD AND/OR A NUMBER') {
    const nonNumberTokens = tokens.filter((t) => !/^\$?£?€?\d+(?:[.,:/]\d+)*%?$/.test(t));
    const withinLimit = wordCount <= 2 && nonNumberTokens.length <= 1;
    return { withinLimit, wordCount, maxWords: 2 };
  }
  if (wordLimit === 'NO MORE THAN TWO WORDS') {
    return { withinLimit: wordCount <= 2, wordCount, maxWords: 2 };
  }
  return { withinLimit: wordCount <= 3, wordCount, maxWords: 3 };
}

export function maxAllowedHintsForDrill(drill: ScaffoldedDrill): number {
  if (drill.kind === 'dual_mode_sentence_builder') {
    return Math.floor(drill.chunks.length / 3);
  }
  return 0;
}

export function isDrillSolved(drill: ScaffoldedDrill, result: DrillResult): boolean {
  if (result.skipped) return false;
  if (!result.correct || result.revealed) return false;
  if (drill.kind === 'paraphrase_reflex') {
    return result.attempts <= drill.pairs.length + 2;
  }
  return result.hintsUsed <= maxAllowedHintsForDrill(drill);
}

export function estimateShadowDuration(shortSentences: ReadonlyArray<{ en: string }>): {
  wordCount: number;
  targetRecordSec: number;
  minRequiredSec: number;
} {
  const allText = shortSentences.map((s) => s.en).join(' ');
  const words = allText.match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g) || [];
  const wordCount = words.length;
  // Natural speaking pace ~2.5 words/sec; require >= 60% of estimated speaking duration (B3)
  const estNaturalSec = wordCount / 2.5;
  const minRequiredSec = Math.max(1.5, Math.round(estNaturalSec * 0.6 * 10) / 10);
  const targetRecordSec = Math.max(8, Math.min(35, Math.ceil(estNaturalSec * 1.8)));
  return { wordCount, targetRecordSec, minRequiredSec };
}

export function tokenizePassageWords(text: string): string[] {
  return (text || '').trim().split(/\s+/).filter(Boolean);
}

export function findEvidenceTokenIndices(tokens: readonly string[], evidencePhrase: string): number[] {
  const evTokens = tokenizePassageWords(evidencePhrase);
  if (tokens.length === 0 || evTokens.length === 0) return [];
  const clean = (s: string) => s.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, '').toLowerCase();
  const cleanPassage = tokens.map(clean);
  const cleanEv = evTokens.map(clean).filter(Boolean);
  if (cleanEv.length === 0) return [];

  const m = cleanEv.length;
  for (let start = 0; start <= cleanPassage.length - m; start++) {
    let ok = true;
    for (let j = 0; j < m; j++) {
      if (cleanPassage[start + j] !== cleanEv[j]) {
        ok = false;
        break;
      }
    }
    if (ok) {
      return Array.from({ length: m }, (_, j) => start + j);
    }
  }

  // Fallback: match any token whose cleaned form is in cleanEv (>=4 chars)
  const evSet = new Set(cleanEv.filter((w) => w.length >= 4));
  const fallback: number[] = [];
  cleanPassage.forEach((tok, idx) => {
    if (evSet.has(tok)) fallback.push(idx);
  });
  return fallback;
}

export function isEvidenceSelectionMatch(
  selectedIndices: readonly number[],
  targetIndices: readonly number[]
): boolean {
  if (targetIndices.length === 0) return selectedIndices.length > 0;
  if (selectedIndices.length === 0) return false;
  const selSet = new Set(selectedIndices);
  const tgtSet = new Set(targetIndices);
  let inter = 0;
  for (const idx of selSet) {
    if (tgtSet.has(idx)) inter++;
  }
  const union = selSet.size + tgtSet.size - inter;
  const iou = union > 0 ? inter / union : 0;
  // Accept IoU >= 0.35 or covering >= 60% of target tokens without selecting the entire passage (>2.2x target)
  const recall = inter / tgtSet.size;
  return iou >= 0.35 || (recall >= 0.6 && selSet.size <= Math.max(tgtSet.size * 2.2, tgtSet.size + 6));
}

export function isLessonStepUnlocked(
  targetStep: 1 | 2 | 3 | 4,
  stepsDoneMask: number,
  freeNavigation: boolean
): boolean {
  if (freeNavigation || targetStep === 1) return true;
  if (targetStep === 2) return (stepsDoneMask & STEP_BIT[1]) !== 0;
  if (targetStep === 3) return (stepsDoneMask & (STEP_BIT[1] | STEP_BIT[2])) === (STEP_BIT[1] | STEP_BIT[2]);
  return (stepsDoneMask & PRE_DRILL_STEPS_MASK) === PRE_DRILL_STEPS_MASK;
}

export interface LessonStarsComputation {
  stars: 0 | 1 | 2;
  solvedCount: number;
  effectiveTotal: number;
  solvedRatio: number;
}

export function computeLessonStarsFromAttempt(params: {
  stepsDoneMask: number;
  drillEntries: ReadonlyArray<{ drill: ScaffoldedDrill; result?: DrillResult }>;
  retryQueueCleared: boolean;
}): LessonStarsComputation {
  // B4/B5: Must complete Steps 1, 2, 3 before earning any star!
  if ((params.stepsDoneMask & PRE_DRILL_STEPS_MASK) !== PRE_DRILL_STEPS_MASK) {
    return {
      stars: 0,
      solvedCount: 0,
      effectiveTotal: params.drillEntries.length,
      solvedRatio: 0,
    };
  }

  let solvedCount = 0;
  let effectiveTotal = params.drillEntries.length;
  let selfReportDeducted = 0;

  for (const { drill, result } of params.drillEntries) {
    if (!result) continue;
    if (result.skipped === 'no_mic') {
      effectiveTotal = Math.max(0, effectiveTotal - 1);
      continue;
    }
    if (result.skipped === 'self_report') {
      // B3/B5: At most 1 self_report per lesson can be deducted from denominator
      if (selfReportDeducted < 1) {
        selfReportDeducted++;
        effectiveTotal = Math.max(0, effectiveTotal - 1);
      }
      continue;
    }
    if (isDrillSolved(drill, result)) {
      solvedCount++;
    }
  }

  const solvedRatio = effectiveTotal === 0 ? 1 : solvedCount / effectiveTotal;
  let stars: 0 | 1 | 2 = 0;
  if (solvedRatio >= 0.8 - 1e-9 && params.retryQueueCleared) {
    stars = 2;
  } else if (solvedRatio >= 0.5 - 1e-9) {
    stars = 1;
  }

  return {
    stars,
    solvedCount,
    effectiveTotal,
    solvedRatio,
  };
}

export interface CourseUnlockState {
  unlockedStages: Set<StageId>;
  unlockedLessons: Set<string>;
}

export function computeCourseUnlockState(params: {
  stages: readonly StageMeta[];
  lessonIndex: readonly LessonIndexEntry[];
  starsByLesson: ReadonlyMap<string, number>;
  confirmedExemptStages: ReadonlySet<StageId>;
}): CourseUnlockState {
  const sortedStages = [...params.stages].sort((a, b) => a.order - b.order);
  const unlockedStages = new Set<StageId>();
  const unlockedLessons = new Set<string>();

  for (let sIdx = 0; sIdx < sortedStages.length; sIdx++) {
    const st = sortedStages[sIdx];
    let stageUnlocked = sIdx === 0 || params.confirmedExemptStages.has(st.stageId);

    if (!stageUnlocked && sIdx > 0) {
      const prevStage = sortedStages[sIdx - 1];
      if (params.confirmedExemptStages.has(prevStage.stageId)) {
        stageUnlocked = true;
      } else {
        const prevLessons = params.lessonIndex.filter((l) => l.stageId === prevStage.stageId);
        const prevPassed = prevLessons.filter(
          (l) => (params.starsByLesson.get(l.lessonId) || 0) >= 1
        ).length;
        stageUnlocked =
          prevLessons.length > 0 && prevPassed / prevLessons.length >= 0.7 - 1e-9;
      }
    }

    if (!stageUnlocked) continue;
    unlockedStages.add(st.stageId);

    const stageLessons = params.lessonIndex
      .filter((l) => l.stageId === st.stageId)
      .sort((a, b) => a.order - b.order);

    const stageIsExempt = params.confirmedExemptStages.has(st.stageId);
    for (let lIdx = 0; lIdx < stageLessons.length; lIdx++) {
      const les = stageLessons[lIdx];
      if (stageIsExempt || lIdx === 0) {
        unlockedLessons.add(les.lessonId);
      } else {
        const prevLes = stageLessons[lIdx - 1];
        if ((params.starsByLesson.get(prevLes.lessonId) || 0) >= 1) {
          unlockedLessons.add(les.lessonId);
        }
      }
    }
  }

  return { unlockedStages, unlockedLessons };
}

const ALL_ARENA_MODULES: Array<NonNullable<ArenaJumpModule>> = [
  'listening',
  'reading',
  'writing_task1',
  'writing_task2',
  'speaking',
  'paraphrase',
  'sentences100',
  'fsrs_review',
  'cambridge',
];

export function computeUnlockedArenaModules(params: {
  lessonIndex: readonly LessonIndexEntry[];
  starsByLesson: ReadonlyMap<string, number>;
  confirmedExemptStages: ReadonlySet<StageId>;
  showAll?: boolean;
}): Set<NonNullable<ArenaJumpModule>> {
  if (params.showAll) {
    return new Set(ALL_ARENA_MODULES);
  }
  const unlocked = new Set<NonNullable<ArenaJumpModule>>(['fsrs_review']);
  for (const les of params.lessonIndex) {
    if (!les.arenaJumpModule) continue;
    const hasStar = (params.starsByLesson.get(les.lessonId) || 0) >= 1;
    const inExemptStage = params.confirmedExemptStages.has(les.stageId);
    if (hasStar || inExemptStage) {
      unlocked.add(les.arenaJumpModule);
    }
  }
  return unlocked;
}
