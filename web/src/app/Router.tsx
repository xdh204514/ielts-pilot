import { useEffect, useState } from 'react';
import { isValidBenchmarkTrackId, type SkillSlotId } from '../tracks/registry';
import type { BenchmarkTrackId } from '../types/pack';

export type FoundationTabId = 'vocab' | 'clinic' | 'immersion';

/**
 * V9 Canonical L2 5 Unified Studios (§2.3.1):
 *   1. `vocab`          -> 词汇与词块工坊 (`VocabStudioView`)
 *   2. `sound_spelling` -> 语音与拼写工坊 (`SoundSpellingStudioView`)
 *   3. `grammar`        -> 语法骨架与纠错工坊 (`GrammarStudioView`)
 *   4. `sentences`      -> 句子工坊 (`SentenceStudioView`)
 *   5. `immersion`      -> 分级精读与视听馆 (`ImmersionStudioView`)
 */
export type FoundationStudioId =
  | 'vocab'
  | 'sound_spelling'
  | 'grammar'
  | 'sentences'
  | 'immersion';

export type LegacyFoundationCourseId =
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

export type FoundationCourseId = FoundationStudioId | LegacyFoundationCourseId;

export type PhoneticsSubTabId = 'pairs' | 'stress' | 'connected';
export type IeltsSkillTabId = 'overview' | 'listening' | 'reading' | 'writing' | 'speaking';
export type BenchmarkSkillTabId = 'overview' | SkillSlotId;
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

export type PracticeOriginId = 'today' | 'foundation' | 'ielts' | 'benchmark' | 'me';

export type DeckCardTypeParam = 'all' | 'vocab' | 'spell' | 'colloc' | 'root' | 'rule' | 'sentence';

export type AppRoute =
  | { top: 'today' }
  | {
      top: 'foundation';
      tab: FoundationTabId;
      studio?: FoundationStudioId;
      course?: FoundationStudioId;
      sub?: string;
      lesson?: string;
      ptab?: PhoneticsSubTabId;
      actId?: string;
      from?: PracticeOriginId;
    }
  | {
      top: 'benchmark';
      trackId: BenchmarkTrackId;
      skill: BenchmarkSkillTabId;
      drillId?: string;
    }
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
      trackId?: BenchmarkTrackId;
    }
  | {
      top: 'practice';
      module: Exclude<PracticeModuleId, 'fsrs'>;
      itemIds?: string[];
      filterTag?: string;
      writingMode?: 'desk' | 'dictogloss';
      from?: PracticeOriginId;
    };

export const VALID_FOUNDATION_STUDIO_LIST: readonly FoundationStudioId[] = [
  'vocab',
  'sound_spelling',
  'grammar',
  'sentences',
  'immersion',
] as const;

const VALID_FOUNDATION_STUDIOS = new Set<FoundationStudioId>(VALID_FOUNDATION_STUDIO_LIST);
const VALID_LEGACY_FOUNDATION_COURSES = new Set<LegacyFoundationCourseId>([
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
const STUDIO_TO_LEGACY_TAB: Record<FoundationStudioId, FoundationTabId> = {
  vocab: 'vocab',
  sound_spelling: 'clinic',
  grammar: 'clinic',
  sentences: 'clinic',
  immersion: 'immersion',
};
const VALID_PHONETICS_TABS = new Set<PhoneticsSubTabId>(['pairs', 'stress', 'connected']);
const VALID_IELTS_SKILLS = new Set<IeltsSkillTabId>([
  'overview',
  'listening',
  'reading',
  'writing',
  'speaking',
]);
const VALID_BENCHMARK_SKILLS = new Set<BenchmarkSkillTabId>([
  'overview',
  'listening',
  'reading',
  'writing',
  'translation',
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

export function isFoundationStudioId(val?: string | null): val is FoundationStudioId {
  return Boolean(val && VALID_FOUNDATION_STUDIOS.has(val as FoundationStudioId));
}

function parseOrigin(raw: string | null): PracticeOriginId | undefined {
  if (
    raw === 'today' ||
    raw === 'foundation' ||
    raw === 'ielts' ||
    raw === 'benchmark' ||
    raw === 'me'
  ) {
    return raw;
  }
  return undefined;
}

export interface ResolvedFoundationStudioTarget {
  studio: FoundationStudioId;
  tab: FoundationTabId;
  sub?: string;
  lesson?: string;
  ptab?: PhoneticsSubTabId;
  actId?: string;
}

/**
 * Resolves any V9 5-studio ID, V8.4a 12-course ID, or V8.0 `#/foundation/:tab?sub=...` deep-link
 * into the canonical 5-studio target (`vocab | sound_spelling | grammar | sentences | immersion`).
 */
export function resolveFoundationStudioTarget(params: {
  segment?: string;
  extraSeg?: string;
  sub?: string;
  lesson?: string;
  ptab?: PhoneticsSubTabId;
  actId?: string;
}): ResolvedFoundationStudioTarget | null {
  const seg = (params.segment || '').trim();
  if (!seg) return null;
  const sub = params.sub;
  const lesson = params.lesson;
  const ptab = params.ptab;
  const extraActId = params.actId || (params.extraSeg ? decodeURIComponent(params.extraSeg) : undefined);

  // 1. Canonical 5 Studio segments (with legacy `#/foundation/vocab|immersion?sub=...` normalization)
  if (seg === 'vocab') {
    const mappedSub = sub === 'collocations' ? 'chunks' : sub;
    return {
      studio: 'vocab',
      tab: 'vocab',
      sub: mappedSub,
      lesson,
      ptab,
    };
  }
  if (seg === 'sound_spelling') {
    const mappedSub =
      sub || (ptab === 'connected' ? 'connected' : ptab ? 'phonetics' : undefined);
    return {
      studio: 'sound_spelling',
      tab: 'clinic',
      sub: mappedSub,
      lesson,
      ptab,
    };
  }
  if (seg === 'grammar') {
    const mappedSub = sub === 'redlines' ? 'checkpoints' : sub;
    return {
      studio: 'grammar',
      tab: 'clinic',
      sub: mappedSub,
      lesson,
    };
  }
  if (seg === 'sentences') {
    const mappedSub = sub === 'sentences100' ? 's100' : sub;
    return {
      studio: 'sentences',
      tab: 'clinic',
      sub: mappedSub,
      lesson,
    };
  }
  if (seg === 'immersion') {
    const mappedSub =
      sub === 'vault'
        ? 'articles'
        : sub || (extraActId ? 'fausa' : undefined);
    return {
      studio: 'immersion',
      tab: 'immersion',
      sub: mappedSub,
      actId: extraActId,
    };
  }

  // 2. Legacy `#/foundation/clinic?sub=...` deep-links
  if (seg === 'clinic') {
    if (sub === 'phonetics') {
      return {
        studio: 'sound_spelling',
        tab: 'clinic',
        sub: ptab === 'connected' ? 'connected' : 'phonetics',
        ptab,
      };
    }
    if (sub === 'spelling') {
      return {
        studio: 'sound_spelling',
        tab: 'clinic',
        sub: 'spelling',
      };
    }
    if (sub === 'spine') {
      return {
        studio: 'grammar',
        tab: 'clinic',
        sub: 'spine',
        lesson,
      };
    }
    if (sub === 'builder') {
      return {
        studio: 'sentences',
        tab: 'clinic',
        sub: 'builder',
      };
    }
    if (sub === 'sentences100' || sub === 's100') {
      return {
        studio: 'sentences',
        tab: 'clinic',
        sub: 's100',
        lesson,
      };
    }
    // Bare `#/foundation/clinic` or `?sub=redlines` -> Grammar Studio post-lecture checkpoints
    return {
      studio: 'grammar',
      tab: 'clinic',
      sub: 'checkpoints',
      lesson,
    };
  }

  // 3. All 12 legacy V8.4a `#/foundation/<courseId>` hashes
  if (VALID_LEGACY_FOUNDATION_COURSES.has(seg as LegacyFoundationCourseId)) {
    const legacy = seg as LegacyFoundationCourseId;
    switch (legacy) {
      case 'vocab_ladder':
        return {
          studio: 'vocab',
          tab: 'vocab',
          sub: sub === 'screener' ? 'screener' : 'ladder',
        };
      case 'collocations':
        return {
          studio: 'vocab',
          tab: 'vocab',
          sub: sub === 'paraphrase' ? 'paraphrase' : 'chunks',
        };
      case 'roots_workshop':
        return {
          studio: 'vocab',
          tab: 'vocab',
          sub: 'roots',
        };
      case 'phonetics':
        return {
          studio: 'sound_spelling',
          tab: 'clinic',
          sub: ptab === 'connected' ? 'connected' : 'phonetics',
          ptab,
        };
      case 'spelling':
        return {
          studio: 'sound_spelling',
          tab: 'clinic',
          sub: 'spelling',
        };
      case 'spine':
        return {
          studio: 'grammar',
          tab: 'clinic',
          sub: sub || 'spine',
          lesson,
        };
      case 'redlines':
        return {
          studio: 'grammar',
          tab: 'clinic',
          sub: 'checkpoints',
        };
      case 'builder':
        return {
          studio: 'sentences',
          tab: 'clinic',
          sub: 'builder',
        };
      case 's100':
        return {
          studio: 'sentences',
          tab: 'clinic',
          sub: 's100',
          lesson,
        };
      case 'fausa':
        return {
          studio: 'immersion',
          tab: 'immersion',
          sub: 'fausa',
          actId: extraActId,
        };
      case 'byoc':
        return {
          studio: 'immersion',
          tab: 'immersion',
          sub: sub || 'byoc',
        };
      case 'vault':
        return {
          studio: 'immersion',
          tab: 'immersion',
          sub: 'articles',
        };
    }
  }

  return null;
}

export function buildBenchmarkHash(
  trackId: BenchmarkTrackId,
  skill: BenchmarkSkillTabId = 'overview',
  params?: { drillId?: string }
): string {
  const qs = new URLSearchParams();
  if (params?.drillId) qs.set('drillId', params.drillId);
  const qStr = qs.toString();
  return `#/benchmark/${trackId}/${skill}${qStr ? `?${qStr}` : ''}`;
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
  const resolved = resolveFoundationStudioTarget({
    segment: course,
    sub: params?.sub,
    lesson: params?.lesson,
    ptab: params?.ptab,
    actId: params?.actId,
  }) || {
    studio: 'vocab' as FoundationStudioId,
    tab: STUDIO_TO_LEGACY_TAB.vocab,
    sub: params?.sub,
    lesson: params?.lesson,
    ptab: params?.ptab,
    actId: params?.actId,
  };

  const pathBase =
    resolved.studio === 'immersion' && resolved.actId
      ? `#/foundation/immersion/${encodeURIComponent(resolved.actId)}`
      : `#/foundation/${resolved.studio}`;

  const qs = new URLSearchParams();
  if (resolved.sub) qs.set('sub', resolved.sub);
  if (resolved.lesson) qs.set('lesson', resolved.lesson);
  if (resolved.ptab) qs.set('ptab', resolved.ptab);
  if (params?.from) qs.set('from', params.from);
  const qStr = qs.toString();
  return `${pathBase}${qStr ? `?${qStr}` : ''}`;
}

export const buildFoundationStudioHash = buildFoundationCourseHash;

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
  // Syntax spine micro-courses (`atom:clinic:spine_*`) live in Grammar Studio
  if (atomId.startsWith('atom:clinic:spine_')) {
    const lesson = spineAtomIdToLessonId(atomId);
    return buildFoundationCourseHash('grammar', { sub: 'spine', lesson, from });
  }
  // Phonetics clinic atoms (`atom:clinic:phonetics_*`) live in Sound & Spelling Studio
  if (atomId === 'atom:clinic:phonetics_l1_1') {
    return buildFoundationCourseHash('sound_spelling', {
      sub: 'connected',
      ptab: 'connected',
      from,
    });
  }
  if (
    atomId === 'atom:clinic:phonetics_minimal_pairs' ||
    atomId.startsWith('atom:clinic:phonetics_')
  ) {
    return buildFoundationCourseHash('sound_spelling', {
      sub: 'phonetics',
      ptab: 'pairs',
      from,
    });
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

    if (segs[1]) {
      const resolved = resolveFoundationStudioTarget({
        segment: segs[1],
        extraSeg: segs[2],
        sub,
        lesson,
        ptab,
      });
      if (resolved) {
        return {
          top: 'foundation',
          tab: resolved.tab,
          studio: resolved.studio,
          course: resolved.studio,
          sub: resolved.sub,
          ...(resolved.lesson ? { lesson: resolved.lesson } : {}),
          ...(resolved.ptab ? { ptab: resolved.ptab } : {}),
          actId: resolved.actId,
          ...(from ? { from } : {}),
        };
      }
    }

    // Bare #/foundation -> 5-Studio Foundation Hub Lobby
    return {
      top: 'foundation',
      tab: 'vocab',
      studio: undefined,
      course: undefined,
      sub,
      ...(lesson ? { lesson } : {}),
      ...(ptab ? { ptab } : {}),
      actId: undefined,
      ...(from ? { from } : {}),
    };
  }

  if (head === 'benchmark') {
    const trackId: BenchmarkTrackId = isValidBenchmarkTrackId(segs[1]) ? segs[1] : 'ielts';
    const skill: BenchmarkSkillTabId =
      segs[2] && VALID_BENCHMARK_SKILLS.has(segs[2] as BenchmarkSkillTabId)
        ? (segs[2] as BenchmarkSkillTabId)
        : 'overview';
    const drillId = params.get('drillId') || undefined;
    return { top: 'benchmark', trackId, skill, drillId };
  }

  // Seamless V8 -> V9 legacy `#/ielts/:skill` mapping to canonical `#/benchmark/ielts/:skill`
  if (head === 'ielts') {
    const skill: BenchmarkSkillTabId =
      segs[1] && VALID_IELTS_SKILLS.has(segs[1] as IeltsSkillTabId)
        ? (segs[1] as IeltsSkillTabId)
        : 'overview';
    const drillId = params.get('drillId') || undefined;
    return { top: 'benchmark', trackId: 'ielts', skill, drillId };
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
        studio: 'grammar',
        course: 'grammar',
        sub: 'spine',
        ...(lesson ? { lesson } : {}),
        actId: undefined,
        ...(from ? { from } : {}),
      };
    }
    if (decodedAtomId === 'atom:clinic:phonetics_l1_1') {
      return {
        top: 'foundation',
        tab: 'clinic',
        studio: 'sound_spelling',
        course: 'sound_spelling',
        sub: 'connected',
        ptab: 'connected',
        actId: undefined,
        ...(from ? { from } : {}),
      };
    }
    if (decodedAtomId.startsWith('atom:clinic:phonetics_')) {
      return {
        top: 'foundation',
        tab: 'clinic',
        studio: 'sound_spelling',
        course: 'sound_spelling',
        sub: 'phonetics',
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

function isLegacyIeltsHash(rawHash: string): boolean {
  return /^#\/?ielts(?:\/|\?|$)/i.test((rawHash || '').trim());
}

function isLegacyFoundationHash(rawHash: string): boolean {
  const cleaned = (rawHash || '').replace(/^#\/?/, '').trim();
  if (!cleaned.startsWith('foundation/')) return false;
  const [pathPart, queryPart = ''] = cleaned.split('?');
  const segs = pathPart.split('/').filter(Boolean);
  const seg1 = segs[1] || '';
  if (!seg1) return false;
  if (!isFoundationStudioId(seg1)) return true;
  const params = new URLSearchParams(queryPart);
  const sub = params.get('sub');
  return (
    sub === 'collocations' ||
    sub === 'redlines' ||
    sub === 'sentences100' ||
    sub === 'vault'
  );
}

function normalizeAppHash(rawHash: string): string {
  const withHash = rawHash.startsWith('#') ? rawHash : `#/${rawHash.replace(/^\/+/, '')}`;
  if (isLegacyIeltsHash(withHash)) {
    const parsed = parseHashRoute(withHash);
    if (parsed.top === 'benchmark') {
      return buildBenchmarkHash(parsed.trackId, parsed.skill, { drillId: parsed.drillId });
    }
  }
  if (isLegacyFoundationHash(withHash)) {
    const parsed = parseHashRoute(withHash);
    if (parsed.top === 'foundation' && parsed.studio) {
      return buildFoundationCourseHash(parsed.studio, {
        sub: parsed.sub,
        lesson: parsed.lesson,
        ptab: parsed.ptab,
        actId: parsed.actId,
        from: parsed.from,
      });
    }
  }
  return withHash;
}

export function navigateHash(nextHash: string): void {
  if (typeof window === 'undefined') return;
  const normalized = normalizeAppHash(nextHash);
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
    const syncAndNormalizeHash = () => {
      if (!window.location.hash) {
        window.history.replaceState(null, '', '#/today');
      } else {
        const normalized = normalizeAppHash(window.location.hash);
        if (normalized !== window.location.hash) {
          window.history.replaceState(null, '', normalized);
        }
      }
      setRoute(parseHashRoute(window.location.hash));
    };
    syncAndNormalizeHash();
    window.addEventListener('hashchange', syncAndNormalizeHash);
    return () => window.removeEventListener('hashchange', syncAndNormalizeHash);
  }, []);

  return route;
}
