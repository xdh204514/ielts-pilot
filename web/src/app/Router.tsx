import { useEffect, useState } from 'react';
import type { StageId } from '../types/curriculum';

export type CourseSubTabId = 'lessons' | 'banks' | 'catalog';
export type ExploreTabId = 'fausa' | 'vault';
export type MeSectionId = 'overview' | 'mistakes' | 'deck';
export type SettingsTabId = 'preferences' | 'backup' | 'ai_keys' | 'about';

export type PracticeModuleId =
  | 'fsrs'
  | 'listening'
  | 'reading'
  | 'writing'
  | 'speaking'
  | 'paraphrase'
  | 'sentences100';

export type PracticeOriginId = 'today' | 'course' | 'banks' | 'me';

export type AppRoute =
  | { top: 'today' }
  | { top: 'course'; subTab: CourseSubTabId; stageId?: StageId; lessonId?: string }
  | { top: 'explore'; tab: ExploreTabId; actId?: string }
  | { top: 'me'; section: MeSectionId }
  | { top: 'settings'; tab: SettingsTabId }
  | {
      top: 'practice';
      module: PracticeModuleId;
      itemIds?: string[];
      lessonId?: string;
      filterTag?: string;
      subView?: 'review' | 'catalog' | 'collocations' | 'mistakes';
      from?: PracticeOriginId;
    };

const VALID_STAGES = new Set<string>([
  'stage_1',
  'stage_2',
  'stage_3',
  'stage_4',
  'stage_5',
  'stage_6',
]);
const VALID_EXPLORE_TABS = new Set<ExploreTabId>(['fausa', 'vault']);
const VALID_ME_SECTIONS = new Set<MeSectionId>(['overview', 'mistakes', 'deck']);
const VALID_SETTINGS_TABS = new Set<SettingsTabId>(['preferences', 'backup', 'ai_keys', 'about']);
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
    // Legacy compatibility: #/course/fausa/... lives under External Extensions (#/explore/fausa)
    if (segs[1] === 'fausa') {
      const actId = segs[2] ? decodeURIComponent(segs[2]) : undefined;
      return { top: 'explore', tab: 'fausa', actId };
    }
    if (segs[1] === 'banks') {
      return { top: 'course', subTab: 'banks' };
    }
    if (segs[1] === 'catalog') {
      return { top: 'course', subTab: 'catalog' };
    }
    const stageId = segs[1] && VALID_STAGES.has(segs[1]) ? (segs[1] as StageId) : undefined;
    const lessonId = segs[2] ? decodeURIComponent(segs[2]) : undefined;
    return { top: 'course', subTab: 'lessons', stageId, lessonId };
  }

  if (head === 'explore') {
    // Legacy compatibility redirects after moving self-authored IELTS banks back into #/course
    if (segs[1] === 'overview') {
      return { top: 'course', subTab: 'banks' };
    }
    if (segs[1] === 'catalog') {
      return { top: 'course', subTab: 'catalog' };
    }
    const tab: ExploreTabId =
      segs[1] && VALID_EXPLORE_TABS.has(segs[1] as ExploreTabId)
        ? (segs[1] as ExploreTabId)
        : 'fausa';
    const actId = tab === 'fausa' && segs[2] ? decodeURIComponent(segs[2]) : undefined;
    return { top: 'explore', tab, actId };
  }

  if (head === 'settings') {
    const tab: SettingsTabId =
      segs[1] && VALID_SETTINGS_TABS.has(segs[1] as SettingsTabId)
        ? (segs[1] as SettingsTabId)
        : 'preferences';
    return { top: 'settings', tab };
  }

  if (head === 'me') {
    const sub = segs[1];
    // Legacy compatibility redirects into their clean homes
    if (sub === 'catalog') return { top: 'course', subTab: 'catalog' };
    if (sub === 'vault') return { top: 'explore', tab: 'vault' };
    if (sub === 'settings') return { top: 'settings', tab: 'preferences' };
    if (sub === 'backup') return { top: 'settings', tab: 'backup' };
    if (sub === 'about') return { top: 'settings', tab: 'about' };
    if (sub === 'coach') return { top: 'me', section: 'overview' };

    const sec: MeSectionId =
      sub && VALID_ME_SECTIONS.has(sub as MeSectionId) ? (sub as MeSectionId) : 'overview';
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
      subRaw === 'catalog' ||
      subRaw === 'collocations' ||
      subRaw === 'mistakes' ||
      subRaw === 'review'
        ? subRaw
        : undefined;
    const fromRaw = params.get('from');
    const from: PracticeOriginId | undefined =
      fromRaw === 'explore' || fromRaw === 'banks'
        ? 'banks'
        : fromRaw === 'course' || fromRaw === 'me' || fromRaw === 'today'
          ? fromRaw
          : undefined;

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
  from?: PracticeOriginId;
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
