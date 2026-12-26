import { FSRS_MASTERED_STABILITY_DAYS } from '../../db/db';
import { isConceptFsrsCard } from '../../engine/fsrsScheduler';
import type { StageId } from '../../types/curriculum';
import type { FsrsCardRecord } from '../../types/pack';

export type VocabCategoryTier = 'reading_vocab' | 'listening_spell' | 'collocation' | 'concept';
export type VocabStatusKind = 'unenrolled' | 'learning' | 'mastered';
export type VocabStatusFilter = 'all' | VocabStatusKind;
export type VocabStageFilter = 'all' | StageId;

export interface VocabDeckOverview {
  total: number;
  conceptCount: number;
  dueToday: number;
  dueConceptToday: number;
  mastered: number;
  newCount: number;
  nextDueMs: number | null;
}

export function computeVocabDeckOverview(
  cards: readonly FsrsCardRecord[],
  nowCutoff: number
): VocabDeckOverview {
  let conceptCount = 0;
  let dueToday = 0;
  let dueConceptToday = 0;
  let mastered = 0;
  let newCount = 0;
  let nextDueMs: number | null = null;

  for (const card of cards) {
    const isConcept = isConceptFsrsCard(card);
    if (isConcept) conceptCount++;

    if (card.due <= nowCutoff) {
      dueToday++;
      if (isConcept) dueConceptToday++;
    } else if (nextDueMs === null || card.due < nextDueMs) {
      nextDueMs = card.due;
    }

    if (card.reps === 0 || card.state === 0) {
      newCount++;
    } else if (card.stability >= FSRS_MASTERED_STABILITY_DAYS) {
      mastered++;
    }
  }

  return {
    total: cards.length,
    conceptCount,
    dueToday,
    dueConceptToday,
    mastered,
    newCount,
    nextDueMs,
  };
}

export function classifyVocabRowStatus(card: FsrsCardRecord | undefined): VocabStatusKind {
  if (!card) return 'unenrolled';
  if (card.reps > 0 && card.stability >= FSRS_MASTERED_STABILITY_DAYS) {
    return 'mastered';
  }
  return 'learning';
}

export function formatNextDueLabel(nextDueMs: number | null, nowMs: number = Date.now()): string {
  if (nextDueMs === null) {
    return '暂无待排期卡片';
  }
  const diffMs = nextDueMs - nowMs;
  if (diffMs <= 60 * 1000) {
    return '即将到期（1 分钟内）';
  }
  if (diffMs < 60 * 60 * 1000) {
    return `${Math.ceil(diffMs / (60 * 1000))} 分钟后`;
  }

  const dueDate = new Date(nextDueMs);
  const nowDate = new Date(nowMs);
  const hh = String(dueDate.getHours()).padStart(2, '0');
  const mm = String(dueDate.getMinutes()).padStart(2, '0');

  const isSameDay =
    dueDate.getFullYear() === nowDate.getFullYear() &&
    dueDate.getMonth() === nowDate.getMonth() &&
    dueDate.getDate() === nowDate.getDate();
  if (isSameDay) {
    return `今天 ${hh}:${mm}`;
  }

  const tomorrow = new Date(nowDate);
  tomorrow.setDate(nowDate.getDate() + 1);
  const isTomorrow =
    dueDate.getFullYear() === tomorrow.getFullYear() &&
    dueDate.getMonth() === tomorrow.getMonth() &&
    dueDate.getDate() === tomorrow.getDate();
  if (isTomorrow) {
    return `明天 ${hh}:${mm}`;
  }

  const month = String(dueDate.getMonth() + 1).padStart(2, '0');
  const day = String(dueDate.getDate()).padStart(2, '0');
  return `${month}-${day} ${hh}:${mm}`;
}

export function collocationChapterMatchesStage(
  chapterId: string,
  stageFilter: VocabStageFilter
): boolean {
  if (stageFilter === 'all') return true;
  if (chapterId === 'wcolloc_d01') {
    return stageFilter === 'stage_5';
  }
  return stageFilter === 'stage_5' || stageFilter === 'stage_6';
}
