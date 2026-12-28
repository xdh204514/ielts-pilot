import { useEffect, useState } from 'react';

export type FoundationTabId = 'vocab' | 'clinic' | 'immersion';
export type FoundationCourseId =
  | 'vocab_ladder'
  | 'roots_workshop'
  | 'collocations'
  | 'phonetics'
  | 'spelling'
  | 'spine'
  | 'redlines'
  | 'builder'
  | 's100'
  | 'fausa'
  | 'byoc'
  | 'vault';
export type PhoneticsSubTabId = 'pairs' | 'stress' | 'connected';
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
  | {
      top: 'foundation';
      tab: FoundationTabId;
      course?: FoundationCourseId;
      sub?: string;
      lesson?: string;
      ptab?: PhoneticsSubTabId;
      actId?: string;
      from?: PracticeOriginId;
    }
  | { top: 'ielts'; skill: IeltsSkillTabId; drillId?: string }
  | {
      top: 'me';
      section: MeSectionId;
      from?: PracticeOriginId;
      deckMode?: 'review' | 'deck_list';
      cardType?: DeckCardTypeParam;
    }
  | { top: 'settings'; tab: SettingsTabId; section?: string }
  | {
      top: 'clinic';
      atomId: string;
      from?: PracticeOriginId;
      ieltsSkill?: IeltsSkillTabId;
    }
  | {
      top: 'practice';
      module: Exclude<PracticeModuleId, 'fsrs'>;
      itemIds?: string[];
      filterTag?: string;
      writingMode?: 'desk' | 'dictogloss';
      from?: PracticeOriginId;
    };

const VALID_FOUNDATION_TABS = new Set<FoundationTabId>(['vocab', 'clinic', 'immersion']);
const VALID_FOUNDATION_COURSES = new Set<FoundationCourseId>([
  'vocab_ladder',
  'roots_workshop',
  'collocations',
  'phonetics',
  'spelling',
  'spine',
  'redlines',
  'builder',
  's100',
  'fausa',
  'byoc',
  'vault',
]);
const COURSE_TO_LEGACY_TAB: Record<FoundationCourseId, FoundationTabId> = {
  vocab_ladder: 'vocab',
  roots_workshop: 'vocab',
  collocations: 'vocab',
  phonetics: 'clinic',
  spelling: 'clinic',
  spine: 'clinic',
  redlines: 'clinic',
  builder: 'clinic',
  s100: 'clinic',
  fausa: 'immersion',
  byoc: 'immersion',
  vault: 'immersion',
};
const VALID_PHONETICS_TABS = new Set<PhoneticsSubTabId>(['pairs', 'stress', 'connected']);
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

export function spineAtomIdToLessonId(atomId: string): string | undefined {
  if (!atomId.startsWith('atom:clinic:spine_')) return undefined;
  const raw = atomId.slice('atom:clinic:spine_'.length).trim();
  if (!raw) return undefined;
  const mStage = /^l(\d+)_(\d+)$/i.exec(raw);
  if (mStage) return `L${mStage[1]}.${mStage[2]}`;
  return raw.toUpperCase();
}

export function buildFoundationCourseHash(
  course: FoundationCourseId,
  params?: {
    sub?: string;
    lesson?: string;
    ptab?: PhoneticsSubTabId;
    actId?: string;
    from?: PracticeOriginId;
  }
): string {
  const pathBase =
    course === 'fausa' && params?.actId
      ? `#/foundation/fausa/${encodeURIComponent(params.actId)}`
      : `#/foundation/${course}`;
  const qs = new URLSearchParams();
  if (params?.sub) qs.set('sub', params.sub);
  if (params?.lesson) qs.set('lesson', params.lesson);
  if (params?.ptab) qs.set('ptab', params.ptab);
  if (params?.from) qs.set('from', params.from);
  const qStr = qs.toString();
  return `${pathBase}${qStr ? `?${qStr}` : ''}`;
}

export function buildClinicHash(
  atomId: string,
  from?: PracticeOriginId,
  ieltsSkill?: IeltsSkillTabId
): string {
  // Syntax atoms (`atom:syntax:s100_l1..l6`) live in HundredSentencesView, never AtomUnitPlayer
  if (atomId.startsWith('atom:syntax:')) {
    return buildPracticeHash({
      module: 'sentences100',
      filterTag: atomId,
      from,
    });
  }
  // Syntax spine micro-courses (`atom:clinic:spine_*`) live in Foundation spine studio
  if (atomId.startsWith('atom:clinic:spine_')) {
    const lesson = spineAtomIdToLessonId(atomId);
    return buildFoundationCourseHash('spine', { lesson, from });
  }
  // Phonetics clinic atoms (`atom:clinic:phonetics_*`) live in Foundation phonetics studio
  if (atomId === 'atom:clinic:phonetics_l1_1') {
    return buildFoundationCourseHash('phonetics', { ptab: 'connected', from });
  }
  if (atomId === 'atom:clinic:phonetics_minimal_pairs' || atomId.startsWith('atom:clinic:phonetics_')) {
    return buildFoundationCourseHash('phonetics', { ptab: 'pairs', from });
  }
  const qs = new URLSearchParams();
  if (from) qs.set('from', from);
  if (ieltsSkill && VALID_IELTS_SKILLS.has(ieltsSkill)) qs.set('skill', ieltsSkill);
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
    const sub = params.get('sub') || undefined;
    const lesson = params.get('lesson') || undefined;
    const ptabRaw = params.get('ptab');
    const ptab: PhoneticsSubTabId | undefined =
      ptabRaw && VALID_PHONETICS_TABS.has(ptabRaw as PhoneticsSubTabId)
        ? (ptabRaw as PhoneticsSubTabId)
        : undefined;
    const from = parseOrigin(params.get('from'));

    // Canonical V8.4a direct studio route: #/foundation/<courseId>
    if (segs[1] && VALID_FOUNDATION_COURSES.has(segs[1] as FoundationCourseId)) {
      const course = segs[1] as FoundationCourseId;
      const tab = COURSE_TO_LEGACY_TAB[course];
      const actId = course === 'fausa' && segs[2] ? decodeURIComponent(segs[2]) : undefined;
      return {
        top: 'foundation',
        tab,
        course,
        sub,
        ...(lesson ? { lesson } : {}),
        ...(ptab ? { ptab } : {}),
        actId,
        ...(from ? { from } : {}),
      };
    }

    // Legacy #/foundation/<tab>?sub=... deep-link compatibility mapping
    if (segs[1] && VALID_FOUNDATION_TABS.has(segs[1] as FoundationTabId)) {
      const tab = segs[1] as FoundationTabId;
      let course: FoundationCourseId;
      if (tab === 'vocab') {
        if (sub === 'roots') course = 'roots_workshop';
        else if (sub === 'collocations' || sub === 'paraphrase') course = 'collocations';
        else course = 'vocab_ladder';
      } else if (tab === 'clinic') {
        if (sub === 'phonetics') course = 'phonetics';
        else if (sub === 'spelling') course = 'spelling';
        else if (sub === 'spine') course = 'spine';
        else if (sub === 'builder') course = 'builder';
        else if (sub === 'sentences100') course = 's100';
        else course = 'redlines';
      } else {
        if (sub === 'byoc') course = 'byoc';
        else if (sub === 'vault') course = 'vault';
        else course = 'fausa';
      }
      const actId = tab === 'immersion' && segs[2] ? decodeURIComponent(segs[2]) : undefined;
      return {
        top: 'foundation',
        tab,
        course,
        sub,
        ...(lesson ? { lesson } : {}),
        ...(ptab ? { ptab } : {}),
        actId,
        ...(from ? { from } : {}),
      };
    }

    // Bare #/foundation -> 4-group course shelf lobby (course: undefined)
    return {
      top: 'foundation',
      tab: 'vocab',
      course: undefined,
      sub,
      ...(lesson ? { lesson } : {}),
      ...(ptab ? { ptab } : {}),
      actId: undefined,
      ...(from ? { from } : {}),
    };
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
    const skillRaw = params.get('skill');
    const ieltsSkill: IeltsSkillTabId | undefined =
      skillRaw && VALID_IELTS_SKILLS.has(skillRaw as IeltsSkillTabId)
        ? (skillRaw as IeltsSkillTabId)
        : undefined;
    if (decodedAtomId.startsWith('atom:syntax:')) {
      return {
        top: 'practice',
        module: 'sentences100',
        filterTag: decodedAtomId,
        from,
      };
    }
    if (decodedAtomId.startsWith('atom:clinic:spine_')) {
      const lesson = spineAtomIdToLessonId(decodedAtomId);
      return {
        top: 'foundation',
        tab: 'clinic',
        course: 'spine',
        sub: undefined,
        ...(lesson ? { lesson } : {}),
        actId: undefined,
        ...(from ? { from } : {}),
      };
    }
    if (decodedAtomId === 'atom:clinic:phonetics_l1_1') {
      return {
        top: 'foundation',
        tab: 'clinic',
        course: 'phonetics',
        sub: undefined,
        ptab: 'connected',
        actId: undefined,
        ...(from ? { from } : {}),
      };
    }
    if (decodedAtomId.startsWith('atom:clinic:phonetics_')) {
      return {
        top: 'foundation',
        tab: 'clinic',
        course: 'phonetics',
        sub: undefined,
        ptab: 'pairs',
        actId: undefined,
        ...(from ? { from } : {}),
      };
    }
    return {
      top: 'clinic',
      atomId: decodedAtomId,
      from,
      ...(ieltsSkill ? { ieltsSkill } : {}),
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
