import { useEffect, useState } from 'react';

export type FoundationTabId = 'vocab' | 'clinic' | 'immersion';
export type IeltsSkillTabId = 'overview' | 'listening' | 'reading' | 'writing' | 'speaking';
export type MeSectionId = 'overview' | 'deck' | 'mistakes';
export type SettingsTabId = 'preferences' | 'backup' | 'ai_keys' | 'about';

export type PracticeModuleId =
  | 'fsrs'
  | 'listening'
  | 'reading'
  | 'writing'
  | 'speaking'
  | 'paraphrase'
  | 'sentences100';

export type PracticeOriginId = 'today' | 'foundation' | 'ielts' | 'me';

/**
 * V8.0 Clean Break Routes (ADR-01 / ADR-03 / §3.1):
 *   - `#/today`
 *   - `#/foundation/:tab`    (vocab | clinic | immersion)
 *   - `#/ielts/:skill`       (overview | listening | reading | writing | speaking)
 *   - `#/me/:section`        (overview | deck | mistakes)
 *   - `#/settings/:tab`      (preferences | backup | ai_keys | about)
 *   - `#/practice/:module`   (full-screen practice runner)
 *   - `#/clinic/:atomId`     (full-screen AtomUnitPlayer)
 * Zero V6/V7 legacy hash compatibility baggage.
 */
export type DeckCardTypeParam = 'all' | 'vocab' | 'spell' | 'colloc' | 'root' | 'rule' | 'sentence';

export type AppRoute =
  | { top: 'today' }
  | { top: 'foundation'; tab: FoundationTabId; sub?: string; actId?: string }
  | { top: 'ielts'; skill: IeltsSkillTabId; drillId?: string }
  | {
      top: 'me';
      section: MeSectionId;
      from?: PracticeOriginId;
      deckMode?: 'review' | 'deck_list';
      cardType?: DeckCardTypeParam;
    }
  | { top: 'settings'; tab: SettingsTabId; section?: string }
  | { top: 'clinic'; atomId: string; from?: PracticeOriginId }
  | {
      top: 'practice';
      module: Exclude<PracticeModuleId, 'fsrs'>;
      itemIds?: string[];
      filterTag?: string;
      writingMode?: 'desk' | 'dictogloss';
      from?: PracticeOriginId;
    };

const VALID_FOUNDATION_TABS = new Set<FoundationTabId>(['vocab', 'clinic', 'immersion']);
const VALID_IELTS_SKILLS = new Set<IeltsSkillTabId>([
  'overview',
  'listening',
  'reading',
  'writing',
  'speaking',
]);
const VALID_ME_SECTIONS = new Set<MeSectionId>(['overview', 'deck', 'mistakes']);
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

function parseOrigin(raw: string | null): PracticeOriginId | undefined {
  if (raw === 'today' || raw === 'foundation' || raw === 'ielts' || raw === 'me') return raw;
  return undefined;
}

const VALID_DECK_CARD_TYPES = new Set<DeckCardTypeParam>([
  'all',
  'vocab',
  'spell',
  'colloc',
  'root',
  'rule',
  'sentence',
]);

export function buildDeckHash(params?: {
  from?: PracticeOriginId;
  mode?: 'review' | 'deck_list';
  cardType?: DeckCardTypeParam;
}): string {
  const qs = new URLSearchParams();
  if (params?.from) qs.set('from', params.from);
  if (params?.mode) qs.set('mode', params.mode);
  if (params?.cardType) qs.set('type', params.cardType);
  const qStr = qs.toString();
  return `#/me/deck${qStr ? `?${qStr}` : ''}`;
}

export function buildClinicHash(atomId: string, from?: PracticeOriginId): string {
  // Syntax atoms (`atom:syntax:s100_l1..l6`) live in HundredSentencesView, never AtomUnitPlayer
  if (atomId.startsWith('atom:syntax:')) {
    return buildPracticeHash({
      module: 'sentences100',
      filterTag: atomId,
      from,
    });
  }
  // Phonetics clinic atoms (`atom:clinic:phonetics_*`) live in PhoneticsClinicPanel, never AtomUnitPlayer
  if (atomId.startsWith('atom:clinic:phonetics_')) {
    return '#/foundation/clinic?sub=phonetics';
  }
  const qs = new URLSearchParams();
  if (from) qs.set('from', from);
  const qStr = qs.toString();
  return `#/clinic/${encodeURIComponent(atomId)}${qStr ? `?${qStr}` : ''}`;
}

export function buildPracticeHash(params: {
  module: PracticeModuleId;
  itemIds?: string[];
  filterTag?: string;
  writingMode?: 'desk' | 'dictogloss';
  from?: PracticeOriginId;
}): string {
  if (params.module === 'fsrs') {
    return buildDeckHash({ from: params.from });
  }
  const qs = new URLSearchParams();
  if (params.itemIds && params.itemIds.length > 0) qs.set('ids', params.itemIds.join(','));
  if (params.filterTag) qs.set('tag', params.filterTag);
  if (params.module === 'writing' && params.writingMode) qs.set('mode', params.writingMode);
  if (params.from) qs.set('from', params.from);
  const qStr = qs.toString();
  return `#/practice/${params.module}${qStr ? `?${qStr}` : ''}`;
}

export function parseHashRoute(rawHash: string): AppRoute {
  const cleaned = (rawHash || '').replace(/^#\/?/, '').trim();
  if (!cleaned) return { top: 'today' };

  const [pathPart, queryPart = ''] = cleaned.split('?');
  const segs = pathPart.split('/').filter(Boolean);
  const head = segs[0];
  const params = new URLSearchParams(queryPart);

  if (head === 'today') {
    return { top: 'today' };
  }

  if (head === 'foundation') {
    const tab: FoundationTabId =
      segs[1] && VALID_FOUNDATION_TABS.has(segs[1] as FoundationTabId)
        ? (segs[1] as FoundationTabId)
        : 'vocab';
    const sub = params.get('sub') || undefined;
    const actId = tab === 'immersion' && segs[2] ? decodeURIComponent(segs[2]) : undefined;
    return { top: 'foundation', tab, sub, actId };
  }

  if (head === 'ielts') {
    const skill: IeltsSkillTabId =
      segs[1] && VALID_IELTS_SKILLS.has(segs[1] as IeltsSkillTabId)
        ? (segs[1] as IeltsSkillTabId)
        : 'overview';
    const drillId = params.get('drillId') || undefined;
    return { top: 'ielts', skill, drillId };
  }

  if (head === 'me') {
    const section: MeSectionId =
      segs[1] && VALID_ME_SECTIONS.has(segs[1] as MeSectionId)
        ? (segs[1] as MeSectionId)
        : 'overview';
    const modeRaw = params.get('mode');
    const deckMode: 'review' | 'deck_list' | undefined =
      section === 'deck' && (modeRaw === 'review' || modeRaw === 'deck_list')
        ? modeRaw
        : undefined;
    const typeRaw = params.get('type') as DeckCardTypeParam | null;
    const cardType: DeckCardTypeParam | undefined =
      section === 'deck' && typeRaw && VALID_DECK_CARD_TYPES.has(typeRaw) ? typeRaw : undefined;
    return { top: 'me', section, from: parseOrigin(params.get('from')), deckMode, cardType };
  }

  if (head === 'settings') {
    const tab: SettingsTabId =
      segs[1] && VALID_SETTINGS_TABS.has(segs[1] as SettingsTabId)
        ? (segs[1] as SettingsTabId)
        : 'preferences';
    const section = params.get('section') || undefined;
    return section ? { top: 'settings', tab, section } : { top: 'settings', tab };
  }

  if (head === 'clinic' && segs[1]) {
    const decodedAtomId = decodeURIComponent(segs[1]);
    const from = parseOrigin(params.get('from'));
    if (decodedAtomId.startsWith('atom:syntax:')) {
      return {
        top: 'practice',
        module: 'sentences100',
        filterTag: decodedAtomId,
        from,
      };
    }
    if (decodedAtomId.startsWith('atom:clinic:phonetics_')) {
      return {
        top: 'foundation',
        tab: 'clinic',
        sub: 'phonetics',
      };
    }
    return {
      top: 'clinic',
      atomId: decodedAtomId,
      from,
    };
  }

  if (head === 'practice' && segs[1] && VALID_PRACTICE_MODULES.has(segs[1] as PracticeModuleId)) {
    const mod = segs[1] as PracticeModuleId;
    const from = parseOrigin(params.get('from'));
    if (mod === 'fsrs') {
      return { top: 'me', section: 'deck', from };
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
    return { top: 'practice', module: mod, itemIds, filterTag, writingMode, from };
  }

  return { top: 'today' };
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
