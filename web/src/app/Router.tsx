import { useEffect, useState } from 'react';
import type { StageId } from '../types/curriculum';

export type MeSectionId =
  | 'overview'
  | 'catalog'
  | 'mistakes'
  | 'vault'
  | 'coach'
  | 'settings'
  | 'about';
export type PracticeModuleId =
  | 'fsrs'
  | 'listening'
  | 'reading'
  | 'writing'
  | 'speaking'
  | 'paraphrase'
  | 'sentences100';

export type AppRoute =
  | { top: 'today' }
  | {
      top: 'course';
      stageId?: StageId;
      lessonId?: string;
      extraTab?: 'fausa';
      actId?: string;
    }
  | { top: 'me'; section: MeSectionId }
  | {
      top: 'practice';
      module: PracticeModuleId;
      itemIds?: string[];
      lessonId?: string;
      filterTag?: string;
      subView?: 'review' | 'catalog' | 'collocations' | 'mistakes';
      from?: 'today' | 'course' | 'me';
    };

const VALID_STAGES = new Set<string>([
  'stage_1',
  'stage_2',
  'stage_3',
  'stage_4',
  'stage_5',
  'stage_6',
]);
const VALID_ME_SECTIONS = new Set<MeSectionId>([
  'overview',
  'catalog',
  'mistakes',
  'vault',
  'coach',
  'settings',
  'about',
]);
const VALID_PRACTICE_MODULES = new Set<PracticeModuleId>([
  'fsrs',
  'listening',
  'reading',
  'writing',
  'speaking',
  'paraphrase',
  'sentences100',
]);

export function parseHashRoute(rawHash: string): AppRoute {
  const cleaned = (rawHash || '').replace(/^#\/?/, '').trim();
  if (!cleaned) return { top: 'today' };

  const [pathPart, queryPart = ''] = cleaned.split('?');
  const segs = pathPart.split('/').filter(Boolean);
  const head = segs[0];

  if (head === 'course') {
    if (segs[1] === 'fausa') {
      const actId = segs[2] ? decodeURIComponent(segs[2]) : undefined;
      return { top: 'course', extraTab: 'fausa', actId };
    }
    const stageId = segs[1] && VALID_STAGES.has(segs[1]) ? (segs[1] as StageId) : undefined;
    const lessonId = segs[2] ? decodeURIComponent(segs[2]) : undefined;
    return { top: 'course', stageId, lessonId };
  }

  if (head === 'me') {
    const sec: MeSectionId =
      segs[1] && VALID_ME_SECTIONS.has(segs[1] as MeSectionId)
        ? (segs[1] as MeSectionId)
        : segs[1] === 'deck'
          ? 'catalog'
          : segs[1] === 'backup'
            ? 'coach'
            : 'overview';
    return { top: 'me', section: sec };
  }

  if (head === 'practice' && segs[1] && VALID_PRACTICE_MODULES.has(segs[1] as PracticeModuleId)) {
    const params = new URLSearchParams(queryPart);
    const idsRaw = params.get('ids');
    const itemIds = idsRaw
      ? idsRaw
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : undefined;
    const lessonId = params.get('lessonId') || undefined;
    const filterTag = params.get('tag') || undefined;
    const subRaw = params.get('sub');
    const subView =
      subRaw === 'catalog' || subRaw === 'collocations' || subRaw === 'mistakes' || subRaw === 'review'
        ? subRaw
        : undefined;
    const fromRaw = params.get('from');
    const from = fromRaw === 'course' || fromRaw === 'me' || fromRaw === 'today' ? fromRaw : undefined;

    return {
      top: 'practice',
      module: segs[1] as PracticeModuleId,
      itemIds,
      lessonId,
      filterTag,
      subView,
      from,
    };
  }

  return { top: 'today' };
}

export function buildPracticeHash(params: {
  module: PracticeModuleId;
  itemIds?: string[];
  lessonId?: string;
  filterTag?: string;
  subView?: 'review' | 'catalog' | 'collocations' | 'mistakes';
  from?: 'today' | 'course' | 'me';
}): string {
  const qs = new URLSearchParams();
  if (params.itemIds && params.itemIds.length > 0) qs.set('ids', params.itemIds.join(','));
  if (params.lessonId) qs.set('lessonId', params.lessonId);
  if (params.filterTag) qs.set('tag', params.filterTag);
  if (params.subView) qs.set('sub', params.subView);
  if (params.from) qs.set('from', params.from);
  const qStr = qs.toString();
  return `#/practice/${params.module}${qStr ? `?${qStr}` : ''}`;
}

export function navigateHash(nextHash: string): void {
  if (typeof window === 'undefined') return;
  const normalized = nextHash.startsWith('#') ? nextHash : `#/${nextHash.replace(/^\/+/, '')}`;
  if (window.location.hash !== normalized) {
    window.location.hash = normalized;
  }
}

export function useHashRoute(): AppRoute {
  const [route, setRoute] = useState<AppRoute>(() =>
    typeof window !== 'undefined' ? parseHashRoute(window.location.hash) : { top: 'today' }
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!window.location.hash) {
      window.history.replaceState(null, '', '#/today');
    }
    const onHashChange = () => {
      setRoute(parseHashRoute(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  return route;
}
