import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/db';
import type {
  ArenaJumpModule,
  CurriculumManifestV6,
  LessonIndexEntry,
  LessonProgressRecord,
  ParaphraseBankV6,
  StageId,
} from '../../types/curriculum';
import type { ItemProgressRecord, ListeningItem } from '../../types/pack';

export interface PendingHomeworkEntry {
  lesson: LessonIndexEntry;
  module: NonNullable<ArenaJumpModule>;
  updatedAt: number;
}

export interface PracticeLessonLinkage {
  lessonCount: number;
  stageNumbers: number[];
  lessonIds: string[];
  label: string;
}

const STAGE1_LISTENING_SCENES = ['scene_accommodation', 'scene_travel_transport'] as const;
const STAGE2_LISTENING_SCENES = [
  'scene_leisure_community',
  'scene_employment',
  'scene_campus_research',
  'scene_health_psychology',
] as const;
const STAGE4_LISTENING_SCENES = [
  'scene_environment_wildlife',
  'scene_history_architecture',
  'scene_science_technology',
  'scene_business_economics',
] as const;

export function buildValidParaphraseBatchIds(bank: ParaphraseBankV6): Set<string> {
  const valid = new Set<string>();
  for (const unit of bank.units) {
    const batchCount = Math.ceil(unit.pairs.length / 5);
    for (let page = 0; page < batchCount; page++) {
      valid.add(`para_batch:${unit.unitId}:${page}`);
    }
  }
  return valid;
}

export function countCompletedParaphraseBatches(
  progressRows: readonly Pick<ItemProgressRecord, 'itemId' | 'module' | 'attempts'>[],
  validBatchIds?: ReadonlySet<string>
): number {
  const done = new Set<string>();
  for (const row of progressRows) {
    if (row.module !== 'paraphrase' || row.attempts <= 0) continue;
    if (!row.itemId.startsWith('para_batch:')) continue;
    if (validBatchIds && !validBatchIds.has(row.itemId)) continue;
    done.add(row.itemId);
  }
  return done.size;
}

export function getUnlockedListeningSceneIds(unlockedStages: ReadonlySet<StageId>): Set<string> {
  const scenes = new Set<string>(STAGE1_LISTENING_SCENES);
  if (
    unlockedStages.has('stage_2') ||
    unlockedStages.has('stage_3') ||
    unlockedStages.has('stage_4') ||
    unlockedStages.has('stage_5') ||
    unlockedStages.has('stage_6')
  ) {
    for (const s of STAGE2_LISTENING_SCENES) scenes.add(s);
  }
  if (
    unlockedStages.has('stage_4') ||
    unlockedStages.has('stage_5') ||
    unlockedStages.has('stage_6')
  ) {
    for (const s of STAGE4_LISTENING_SCENES) scenes.add(s);
  }
  return scenes;
}

export function computeUnlockedListeningProgress(params: {
  listeningItems: readonly Pick<ListeningItem, 'itemId' | 'chapterId'>[];
  progressRows: readonly Pick<ItemProgressRecord, 'itemId' | 'module' | 'attempts'>[];
  unlockedStages: ReadonlySet<StageId>;
}): { done: number; total: number; unlockedSceneCount: number } {
  const unlockedScenes = getUnlockedListeningSceneIds(params.unlockedStages);
  const unlockedItemIds = new Set<string>();
  for (const item of params.listeningItems) {
    const cid = item.chapterId || 'scene_accommodation';
    if (unlockedScenes.has(cid)) {
      unlockedItemIds.add(item.itemId);
    }
  }

  let done = 0;
  const counted = new Set<string>();
  for (const row of params.progressRows) {
    if (row.module !== 'listening' || row.attempts <= 0) continue;
    if (unlockedItemIds.has(row.itemId) && !counted.has(row.itemId)) {
      counted.add(row.itemId);
      done++;
    }
  }

  return {
    done,
    total: unlockedItemIds.size,
    unlockedSceneCount: unlockedScenes.size,
  };
}

export function computePendingHomework(
  lessonIndex: readonly LessonIndexEntry[],
  progressRows: readonly LessonProgressRecord[]
): PendingHomeworkEntry[] {
  const lessonById = new Map<string, LessonIndexEntry>(lessonIndex.map((l) => [l.lessonId, l]));
  return [...progressRows]
    .filter((r) => r.status === 'completed' && r.stars === 2)
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .map((r) => {
      const meta = lessonById.get(r.lessonId);
      const mod = r.arenaJumpModule ?? meta?.arenaJumpModule;
      if (!meta || !mod) return null;
      return {
        lesson: meta,
        module: mod,
        updatedAt: r.updatedAt,
      };
    })
    .filter((x): x is PendingHomeworkEntry => Boolean(x));
}

export function computePracticeLessonLinkage(
  lessonIndex: readonly LessonIndexEntry[],
  arenaModule: NonNullable<ArenaJumpModule>
): PracticeLessonLinkage {
  const matched = lessonIndex.filter((l) => l.arenaJumpModule === arenaModule);
  const stageSet = new Set<number>();
  for (const les of matched) {
    const num = Number(les.stageId.replace('stage_', ''));
    if (Number.isFinite(num) && num > 0) stageSet.add(num);
  }
  const stageNumbers = [...stageSet].sort((a, b) => a - b);
  const lessonIds = matched.map((l) => l.lessonId);
  const label =
    matched.length === 0
      ? '自由专项练习'
      : `第 ${stageNumbers.join('、')} 阶共 ${matched.length} 课的作业`;

  return {
    lessonCount: matched.length,
    stageNumbers,
    lessonIds,
    label,
  };
}

export function usePendingHomework(curriculum: CurriculumManifestV6 | null) {
  const progressRows = useLiveQuery(() => db.lessonProgress.toArray(), []) ?? [];

  const pendingHomework = useMemo(
    () => (curriculum ? computePendingHomework(curriculum.lessonIndex, progressRows) : []),
    [curriculum, progressRows]
  );

  const pendingByModule = useMemo(() => {
    const map = new Map<NonNullable<ArenaJumpModule>, PendingHomeworkEntry[]>();
    for (const item of pendingHomework) {
      const arr = map.get(item.module) ?? [];
      arr.push(item);
      map.set(item.module, arr);
    }
    return map;
  }, [pendingHomework]);

  return {
    progressRows,
    pendingHomework,
    pendingByModule,
  };
}
