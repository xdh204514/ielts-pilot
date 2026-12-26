import { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/db';
import type {
  ArenaJumpModule,
  CurriculumManifestV6,
  LessonIndexEntry,
  LessonProgressRecord,
} from '../../types/curriculum';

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
