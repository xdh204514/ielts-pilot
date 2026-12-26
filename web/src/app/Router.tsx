import { useEffect, useState } from 'react';
import type { StageId } from '../types/curriculum';

export type CourseSubTabId = 'lessons' | 'practice';
export type ExploreTabId = 'fausa' | 'vault';
export type MeSectionId = 'overview' | 'mistakes' | 'deck';
export type DeckViewId = 'review' | 'catalog';
export type SettingsTabId = 'preferences' | 'backup' | 'ai_keys' | 'about';

export type PracticeModuleId =
  | 'fsrs'
  | 'listening'
  | 'reading'
  | 'writing'
  | 'speaking'
  | 'paraphrase'
  | 'sentences100';

export type PracticeOriginId = 'today' | 'course' | 'practice' | 'me';

export type AppRoute =
  | { top: 'today' }
  | { top: 'course'; subTab: CourseSubTabId; stageId?: StageId; lessonId?: string }
  | { top: 'explore'; tab: ExploreTabId; actId?: string }
  | {
      top: 'me';
      section: MeSectionId;
      deckView?: DeckViewId;
      lessonId?: string;
      from?: PracticeOriginId;
    }
  | { top: 'settings'; tab: SettingsTabId }
  | {
      top: 'practice';
      module: Exclude<PracticeModuleId, 'fsrs'>;
      itemIds?: string[];
      lessonId?: string;
      filterTag?: string;
      writingMode?: 'desk' | 'dictogloss';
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

function parsePracticeOrigin(raw: string | null): PracticeOriginId | undefined {
  if (raw === 'banks' || raw === 'practice') return 'practice';
  if (raw === 'course' || raw === 'me' || raw === 'today') return raw;
  return undefined;
}

export function buildDeckHash(params?: {
  view?: DeckViewId;
  lessonId?: string;
  from?: PracticeOriginId;
}): string {
  const qs = new URLSearchParams();
  if (params?.view) qs.set('view', params.view);
  if (params?.lessonId) qs.set('lessonId', params.lessonId);
  if (params?.from) qs.set('from', params.from);
  const qStr = qs.toString();
  return `#/me/deck${qStr ? `?${qStr}` : ''}`;
}

export function parseHashRoute(rawHash: string): AppRoute {
  const cleaned = (rawHash || '').replace(/^#\/?/, '').trim();
  if (!cleaned) return { top: 'today' };

  const [pathPart, queryPart = ''] = cleaned.split('?');
  const segs = pathPart.split('/').filter(Boolean);
  const head = segs[0];
  const params = new URLSearchParams(queryPart);

  if (head === 'course') {
    if (segs[1] === 'fausa') {
      const actId = segs[2] ? decodeURIComponent(segs[2]) : undefined;
      return { top: 'explore', tab: 'fausa', actId };
    }
    if (segs[1] === 'practice' || segs[1] === 'banks') {
      return { top: 'course', subTab: 'practice' };
    }
    if (segs[1] === 'catalog') {
      return { top: 'me', section: 'deck', deckView: 'catalog' };
    }
    const stageId = segs[1] && VALID_STAGES.has(segs[1]) ? (segs[1] as StageId) : undefined;
    const lessonId = segs[2] ? decodeURIComponent(segs[2]) : undefined;
    return { top: 'course', subTab: 'lessons', stageId, lessonId };
  }

  if (head === 'explore') {
    if (segs[1] === 'overview') {
      return { top: 'course', subTab: 'practice' };
    }
    if (segs[1] === 'catalog') {
      return { top: 'me', section: 'deck', deckView: 'catalog' };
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
    if (sub === 'catalog') return { top: 'me', section: 'deck', deckView: 'catalog' };
    if (sub === 'vault') return { top: 'explore', tab: 'vault' };
    if (sub === 'settings') return { top: 'settings', tab: 'preferences' };
    if (sub === 'backup') return { top: 'settings', tab: 'backup' };
    if (sub === 'about') return { top: 'settings', tab: 'about' };
    if (sub === 'coach') return { top: 'me', section: 'overview' };

    const sec: MeSectionId =
      sub && VALID_ME_SECTIONS.has(sub as MeSectionId) ? (sub as MeSectionId) : 'overview';
    if (sec === 'deck') {
      const viewRaw = params.get('view');
      const deckView: DeckViewId = viewRaw === 'catalog' ? 'catalog' : 'review';
      const lessonId = params.get('lessonId') || undefined;
      const from = parsePracticeOrigin(params.get('from'));
      return { top: 'me', section: 'deck', deckView, lessonId, from };
    }
    return { top: 'me', section: sec };
  }

  if (head === 'practice' && segs[1] && VALID_PRACTICE_MODULES.has(segs[1] as PracticeModuleId)) {
    const mod = segs[1] as PracticeModuleId;
    const lessonId = params.get('lessonId') || undefined;
    const from = parsePracticeOrigin(params.get('from'));

    // Redirect #/practice/fsrs to unified Me -> Vocab Hub (#/me/deck?view=review|catalog), preserving lessonId & from
    if (mod === 'fsrs') {
      const subRaw = params.get('sub') || params.get('subView') || params.get('view');
      if (subRaw === 'mistakes') {
        return { top: 'me', section: 'mistakes' };
      }
      const deckView: DeckViewId =
        subRaw === 'catalog' || subRaw === 'collocations' ? 'catalog' : 'review';
      return { top: 'me', section: 'deck', deckView, lessonId, from };
    }

    const idsRaw = params.get('ids');
    const itemIds = idsRaw
      ? idsRaw
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : undefined;
    const filterTag = params.get('tag') || undefined;
    const modeRaw = params.get('mode');
    const writingMode: 'desk' | 'dictogloss' | undefined =
      mod === 'writing' && (modeRaw === 'desk' || modeRaw === 'dictogloss') ? modeRaw : undefined;

    return {
      top: 'practice',
      module: mod,
      itemIds,
      lessonId,
      filterTag,
      writingMode,
      from,
    };
  }

  return { top: 'today' };
}

export function canonicalHashForLegacyRoute(rawHash: string): string | null {
  const cleaned = (rawHash || '').replace(/^#\/?/, '').trim();
  if (!cleaned) return null;
  const [pathPart] = cleaned.split('?');
  const segs = pathPart.split('/').filter(Boolean);
  const head = segs[0];
  const sub = segs[1];

  if (head === 'course' && sub === 'banks') return '#/course/practice';
  if (head === 'explore' && sub === 'overview') return '#/course/practice';
  if (
    (head === 'course' && sub === 'catalog') ||
    (head === 'explore' && sub === 'catalog') ||
    (head === 'me' && sub === 'catalog')
  ) {
    return buildDeckHash({ view: 'catalog' });
  }
  if (head === 'practice' && sub === 'fsrs') {
    const parsed = parseHashRoute(rawHash);
    if (parsed.top === 'me' && parsed.section === 'mistakes') return '#/me/mistakes';
    if (parsed.top === 'me' && parsed.section === 'deck') {
      return buildDeckHash({
        view: parsed.deckView || 'review',
        lessonId: parsed.lessonId,
        from: parsed.from,
      });
    }
  }
  return null;
}

export function buildPracticeHash(params: {
  module: PracticeModuleId;
  itemIds?: string[];
  lessonId?: string;
  filterTag?: string;
  writingMode?: 'desk' | 'dictogloss';
  subView?: 'review' | 'catalog' | 'collocations' | 'mistakes';
  from?: PracticeOriginId;
}): string {
  const normFrom: PracticeOriginId | undefined = params.from;

  if (params.module === 'fsrs') {
    if (params.subView === 'mistakes') return '#/me/mistakes';
    return buildDeckHash({
      view:
        params.subView === 'catalog' || params.subView === 'collocations' ? 'catalog' : 'review',
      lessonId: params.lessonId,
      from: normFrom,
    });
  }

  const qs = new URLSearchParams();
  if (params.itemIds && params.itemIds.length > 0) qs.set('ids', params.itemIds.join(','));
  if (params.lessonId) qs.set('lessonId', params.lessonId);
  if (params.filterTag) qs.set('tag', params.filterTag);
  if (params.module === 'writing' && params.writingMode) qs.set('mode', params.writingMode);
  if (normFrom) qs.set('from', normFrom);
  const qStr = qs.toString();
  return `#/practice/${params.module}${qStr ? `?${qStr}` : ''}`;
}

export function navigateHash(nextHash: string): void {
  if (typeof window === 'undefined') return;
  const normalized = nextHash.startsWith('#') ? nextHash : `#/${nextHash.replace(/^\/+/, '')}`;
  const canonical = canonicalHashForLegacyRoute(normalized) || normalized;
  if (window.location.hash !== canonical) {
    window.location.hash = canonical;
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
    } else {
      const canonical = canonicalHashForLegacyRoute(window.location.hash);
      if (canonical && canonical !== window.location.hash) {
        window.history.replaceState(null, '', canonical);
      }
    }
    const onHashChange = () => {
      const canonical = canonicalHashForLegacyRoute(window.location.hash);
      if (canonical && canonical !== window.location.hash) {
        window.history.replaceState(null, '', canonical);
      }
      setRoute(parseHashRoute(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  return route;
}
