import type {
  V10CourseCatalogIndex,
  V10CoursePackKey,
  V10MasteryCoursePack,
} from '../types/v10MasterySchema';
import {
  fetchJsonPack,
  loadV8Manifest,
  registerV8CacheClearHook,
} from './schema';

const masteryPackCache = new Map<V10CoursePackKey, Promise<V10MasteryCoursePack>>();
let catalogIndexCache: Promise<V10CourseCatalogIndex> | null = null;

registerV8CacheClearHook(() => {
  masteryPackCache.clear();
  catalogIndexCache = null;
});

/**
 * Dynamically loads and validates one of the 7 V10 `*_course.json` packs.
 * IMPORTANT (`P0-01`): NEVER re-export this module from `web/src/db/db.ts`!
 */
export async function loadV10MasteryPack(
  packKey: V10CoursePackKey
): Promise<V10MasteryCoursePack> {
  const cached = masteryPackCache.get(packKey);
  if (cached) return cached;

  const task = (async () => {
    await loadV8Manifest().catch(() => null);
    const [raw, { parseV10MasteryCoursePack }] = await Promise.all([
      fetchJsonPack(`v8/${packKey}.json`),
      import('../types/v10MasterySchema'),
    ]);
    return parseV10MasteryCoursePack(raw);
  })();

  masteryPackCache.set(packKey, task);
  task.catch(() => {
    if (masteryPackCache.get(packKey) === task) {
      masteryPackCache.delete(packKey);
    }
  });
  return task;
}

/**
 * Dynamically loads and validates `v8/course_catalog_index.json` (`<= 30 KB` raw).
 */
export async function loadV10CourseCatalogIndex(): Promise<V10CourseCatalogIndex> {
  if (catalogIndexCache) return catalogIndexCache;

  const task = (async () => {
    await loadV8Manifest().catch(() => null);
    const [raw, { parseV10CourseCatalogIndex }] = await Promise.all([
      fetchJsonPack('v8/course_catalog_index.json'),
      import('../types/v10MasterySchema'),
    ]);
    return parseV10CourseCatalogIndex(raw);
  })();

  catalogIndexCache = task;
  task.catch(() => {
    if (catalogIndexCache === task) {
      catalogIndexCache = null;
    }
  });
  return task;
}
