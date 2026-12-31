import { useEffect, useState } from 'react';
import {
  normalizeCanonicalUnitId,
  resolveAtomRouteTarget,
  resolveLegacyLessonToUnitId,
  type MasteryStageIndex,
} from '../engine/courseCatalogResolver';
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
export type ReviewSectionId = 'due' | 'cards' | 'mistakes';
export type MeTabId = 'overview' | 'account' | 'preferences' | 'guide';
export type MeAccountFocusId = 'backup' | 'byok';
/** Transitional aliases retained for PR-2 -> PR-3 smooth migration */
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

export type PracticeOriginId = 'today' | 'foundation' | 'ielts' | 'benchmark' | 'review' | 'me';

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
      unit?: string;
      stage?: MasteryStageIndex;
      ptab?: PhoneticsSubTabId;
      actId?: string;
      from?: PracticeOriginId;
    }
  | {
      top: 'benchmark';
      trackId: BenchmarkTrackId;
      skill: BenchmarkSkillTabId;
      drillId?: string;
      unit?: string;
      stage?: MasteryStageIndex;
    }
  | {
      top: 'review';
      section: ReviewSectionId;
      from?: PracticeOriginId;
      cardType?: DeckCardTypeParam;
      action?: 'import';
    }
  | {
      top: 'me';
      tab: MeTabId;
      focus?: MeAccountFocusId;
      section?: string;
    }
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
const VALID_REVIEW_SECTIONS = new Set<ReviewSectionId>(['due', 'cards', 'mistakes']);
const VALID_ME_TABS = new Set<MeTabId>(['overview', 'account', 'preferences', 'guide']);
const VALID_ME_ACCOUNT_FOCUSES = new Set<MeAccountFocusId>(['backup', 'byok']);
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
    raw === 'review' ||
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

function isV10CourseAtomId(atomId?: string | null): boolean {
  const a = (atomId || '').trim();
  return (
    a.startsWith('atom:root:') ||
    /^atom:(?:ielts:(?:listening_il|reading_ir|writing_iw|speaking_is)|clinic:(?:grammar_g|phonetics_p|spelling_sp)|vocab:(?:morph_m|para_pm))\d\d$/i.test(
      a
    )
  );
}

function parseMasteryStage(raw?: string | number | null): MasteryStageIndex | undefined {
  const n = raw == null || raw === '' ? 0 : +raw;
  return n === 1 || n === 2 || n === 3 || n === 4 ? n : undefined;
}

function normalizeExplicitUnitParam(raw?: string | null): string | undefined {
  const s = (raw || '').trim();
  if (!s) return undefined;
  return normalizeCanonicalUnitId(s) || (s.startsWith('root:') ? s : s);
}

export function buildBenchmarkHash(
  trackId: BenchmarkTrackId,
  skill: BenchmarkSkillTabId = 'overview',
  params?: { drillId?: string; unit?: string; stage?: number }
): string {
  const qs = new URLSearchParams();
  if (params?.drillId) qs.set('drillId', params.drillId);
  const unit = normalizeExplicitUnitParam(params?.unit);
  if (unit) qs.set('unit', unit);
  const stage = parseMasteryStage(params?.stage);
  if (stage) qs.set('stage', String(stage));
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

export function buildReviewHash(
  section: ReviewSectionId = 'due',
  params?: {
    from?: PracticeOriginId;
    cardType?: DeckCardTypeParam;
    action?: 'import';
  }
): string {
  const qs = new URLSearchParams();
  if (params?.from) qs.set('from', params.from);
  if (params?.cardType) qs.set('type', params.cardType);
  if (params?.action) qs.set('action', params.action);
  const qStr = qs.toString();
  return `#/review/${section}${qStr ? `?${qStr}` : ''}`;
}

export function buildMeHash(
  tab: MeTabId = 'overview',
  params?: {
    focus?: MeAccountFocusId;
    section?: string;
  }
): string {
  const qs = new URLSearchParams();
  if (params?.focus) qs.set('focus', params.focus);
  if (params?.section) qs.set('section', params.section);
  const qStr = qs.toString();
  return `#/me/${tab}${qStr ? `?${qStr}` : ''}`;
}

export function buildDeckHash(params?: {
  from?: PracticeOriginId;
  mode?: 'review' | 'deck_list';
  cardType?: DeckCardTypeParam;
}): string {
  if (params?.mode === 'deck_list') {
    return buildReviewHash('cards', {
      from: params.from,
      cardType: params.cardType,
    });
  }
  return buildReviewHash('due', {
    from: params?.from,
    cardType: params?.cardType,
  });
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
    unit?: string;
    stage?: number;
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
  const unit = normalizeExplicitUnitParam(params?.unit);
  if (unit) qs.set('unit', unit);
  const stage = parseMasteryStage(params?.stage);
  if (stage) qs.set('stage', String(stage));
  if (resolved.ptab) qs.set('ptab', resolved.ptab);
  if (params?.from) qs.set('from', params.from);
  const qStr = qs.toString();
  return `${pathBase}${qStr ? `?${qStr}` : ''}`;
}

export const buildFoundationStudioHash = buildFoundationCourseHash;

export interface BuildClinicHashOptions {
  from?: PracticeOriginId;
  ieltsSkill?: IeltsSkillTabId;
  stage?: number;
}

export function buildClinicHash(
  atomId: string,
  fromOrOpts?: PracticeOriginId | BuildClinicHashOptions,
  ieltsSkillArg?: IeltsSkillTabId
): string {
  const opts: BuildClinicHashOptions =
    typeof fromOrOpts === 'string'
      ? { from: fromOrOpts, ieltsSkill: ieltsSkillArg }
      : fromOrOpts || { ieltsSkill: ieltsSkillArg };
  const { from, ieltsSkill, stage } = opts;

  // V10 course & root atoms route directly to their Unified Studio or IELTS Strategy Course `?unit=...` hash
  if (atomId === 'atom:vocab:paraphrase_bank') {
    return buildFoundationCourseHash('vocab', { sub: 'paraphrase', from });
  }
  if (isV10CourseAtomId(atomId)) {
    const target = resolveAtomRouteTarget(atomId, parseMasteryStage(stage));
    if (target) {
      return from && target.hash.startsWith('#/foundation/')
        ? `${target.hash}&from=${from}`
        : target.hash;
    }
  }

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
    return buildFoundationCourseHash('grammar', { sub: 'spine', lesson, stage, from });
  }
  // Phonetics clinic atoms (`atom:clinic:phonetics_*`) live in Sound & Spelling Studio
  if (atomId === 'atom:clinic:phonetics_l1_1') {
    return buildFoundationCourseHash('sound_spelling', {
      sub: 'connected',
      ptab: 'connected',
      stage,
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
  const parsedStage = parseMasteryStage(stage);
  if (parsedStage) qs.set('stage', String(parsedStage));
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

function makeReviewRoute(
  section: ReviewSectionId,
  opts?: {
    from?: PracticeOriginId;
    cardType?: DeckCardTypeParam;
    action?: 'import';
  }
): Extract<AppRoute, { top: 'review' }> {
  return {
    top: 'review',
    section,
    ...(opts?.from ? { from: opts.from } : {}),
    ...(opts?.cardType ? { cardType: opts.cardType } : {}),
    ...(opts?.action ? { action: opts.action } : {}),
  };
}

function makeMeRoute(
  tab: MeTabId,
  opts?: {
    focus?: MeAccountFocusId;
    section?: string;
  }
): Extract<AppRoute, { top: 'me' }> {
  return {
    top: 'me',
    tab,
    ...(opts?.focus ? { focus: opts.focus } : {}),
    ...(opts?.section ? { section: opts.section } : {}),
  };
}

function parseCardTypeParam(params: URLSearchParams): DeckCardTypeParam | undefined {
  const typeRaw = params.get('type') as DeckCardTypeParam | null;
  return typeRaw && VALID_DECK_CARD_TYPES.has(typeRaw) ? typeRaw : undefined;
}

function parseReviewActionParam(params: URLSearchParams): 'import' | undefined {
  return params.get('action') === 'import' ? 'import' : undefined;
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
    const explicitUnit = normalizeExplicitUnitParam(params.get('unit'));
    const stage = parseMasteryStage(params.get('stage'));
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
        const unit =
          explicitUnit ||
          (resolved.lesson ? resolveLegacyLessonToUnitId(resolved.lesson) : undefined);
        return {
          top: 'foundation',
          tab: resolved.tab,
          studio: resolved.studio,
          course: resolved.studio,
          sub: resolved.sub,
          ...(resolved.lesson ? { lesson: resolved.lesson } : {}),
          ...(unit ? { unit } : {}),
          ...(stage ? { stage } : {}),
          ...(resolved.ptab ? { ptab: resolved.ptab } : {}),
          actId: resolved.actId,
          ...(from ? { from } : {}),
        };
      }
    }

    const fallbackUnit =
      explicitUnit || (lesson ? resolveLegacyLessonToUnitId(lesson) : undefined);
    // Bare #/foundation -> 5-Studio Foundation Hub Lobby
    return {
      top: 'foundation',
      tab: 'vocab',
      studio: undefined,
      course: undefined,
      sub,
      ...(lesson ? { lesson } : {}),
      ...(fallbackUnit ? { unit: fallbackUnit } : {}),
      ...(stage ? { stage } : {}),
      ...(ptab ? { ptab } : {}),
      actId: undefined,
      ...(from ? { from } : {}),
    };
  }

  if (head === 'benchmark' || head === 'ielts') {
    const isBench = head === 'benchmark';
    const trackId: BenchmarkTrackId =
      isBench && isValidBenchmarkTrackId(segs[1]) ? segs[1] : 'ielts';
    const skSeg = isBench ? segs[2] : segs[1];
    const validSet = isBench ? VALID_BENCHMARK_SKILLS : VALID_IELTS_SKILLS;
    const skill: BenchmarkSkillTabId =
      skSeg && validSet.has(skSeg as never) ? (skSeg as BenchmarkSkillTabId) : 'overview';
    const drillId = params.get('drillId') || undefined;
    const unit =
      normalizeExplicitUnitParam(params.get('unit')) ||
      (params.get('lesson') ? resolveLegacyLessonToUnitId(params.get('lesson')) : undefined);
    const stage = parseMasteryStage(params.get('stage'));
    return {
      top: 'benchmark',
      trackId,
      skill,
      drillId,
      ...(unit ? { unit } : {}),
      ...(stage ? { stage } : {}),
    };
  }

  if (head === 'review') {
    const section: ReviewSectionId =
      segs[1] && VALID_REVIEW_SECTIONS.has(segs[1] as ReviewSectionId)
        ? (segs[1] as ReviewSectionId)
        : 'due';
    const from = parseOrigin(params.get('from'));
    if (section === 'mistakes') {
      return makeReviewRoute('mistakes', {
        from,
        action: parseReviewActionParam(params),
      });
    }
    return makeReviewRoute(section, {
      from,
      cardType: parseCardTypeParam(params),
    });
  }

  if (head === 'me') {
    const from = parseOrigin(params.get('from'));
    // Legacy V8/V9.0-9.2 `#/me/deck` lossless migration to Review Hub (`due` vs `cards`)
    if (segs[1] === 'deck') {
      const targetSection: ReviewSectionId =
        params.get('mode') === 'deck_list' ? 'cards' : 'due';
      return makeReviewRoute(targetSection, {
        from,
        cardType: parseCardTypeParam(params),
      });
    }
    // Legacy `#/me/mistakes` lossless migration to `#/review/mistakes`
    if (segs[1] === 'mistakes') {
      return makeReviewRoute('mistakes', {
        from,
        action: parseReviewActionParam(params),
      });
    }
    const tab: MeTabId =
      segs[1] && VALID_ME_TABS.has(segs[1] as MeTabId)
        ? (segs[1] as MeTabId)
        : 'overview';
    const focusRaw = params.get('focus');
    const focus: MeAccountFocusId | undefined =
      tab === 'account' &&
      focusRaw &&
      VALID_ME_ACCOUNT_FOCUSES.has(focusRaw as MeAccountFocusId)
        ? (focusRaw as MeAccountFocusId)
        : undefined;
    const section =
      tab === 'preferences' || tab === 'guide'
        ? params.get('section') || undefined
        : undefined;
    return makeMeRoute(tab, { focus, section });
  }

  // Legacy `#/settings/*` lossless migration into V9 `top: 'me'` tabs
  if (head === 'settings') {
    const legacyTab: SettingsTabId =
      segs[1] && VALID_SETTINGS_TABS.has(segs[1] as SettingsTabId)
        ? (segs[1] as SettingsTabId)
        : 'preferences';
    const section = params.get('section') || undefined;
    if (legacyTab === 'backup') {
      return makeMeRoute('account', { focus: 'backup' });
    }
    if (legacyTab === 'ai_keys') {
      return makeMeRoute('account', { focus: 'byok' });
    }
    if (legacyTab === 'about') {
      return makeMeRoute('guide', { section });
    }
    return makeMeRoute('preferences', { section });
  }

  if (head === 'clinic' && segs[1]) {
    const decodedAtomId = decodeURIComponent(segs[1]);
    const from = parseOrigin(params.get('from'));
    const stage = parseMasteryStage(params.get('stage'));
    const skillRaw = params.get('skill');
    const ieltsSkill: IeltsSkillTabId | undefined =
      skillRaw && VALID_IELTS_SKILLS.has(skillRaw as IeltsSkillTabId)
        ? (skillRaw as IeltsSkillTabId)
        : undefined;

    if (isV10CourseAtomId(decodedAtomId) || decodedAtomId === 'atom:vocab:paraphrase_bank') {
      return parseHashRoute(buildClinicHash(decodedAtomId, { from, stage }));
    }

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
      const unit = lesson ? resolveLegacyLessonToUnitId(lesson) : undefined;
      return {
        top: 'foundation',
        tab: 'clinic',
        studio: 'grammar',
        course: 'grammar',
        sub: 'spine',
        ...(lesson ? { lesson } : {}),
        ...(unit ? { unit } : {}),
        ...(stage ? { stage } : {}),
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
        ...(stage ? { stage } : {}),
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
      return makeReviewRoute('due', {
        from,
        cardType: parseCardTypeParam(params),
      });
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

export function normalizeAppHash(rawHash: string): string {
  const trimmed = (rawHash || '').trim();
  if (!trimmed || trimmed === '#' || trimmed === '#/') {
    return '#/today';
  }
  const withHash = trimmed.startsWith('#')
    ? trimmed.startsWith('#/')
      ? trimmed
      : `#/${trimmed.slice(1).replace(/^\/+/, '')}`
    : `#/${trimmed.replace(/^\/+/, '')}`;

  const cleaned = withHash.replace(/^#\/?/, '').trim();
  if (!cleaned) return '#/today';

  const [pathPart] = cleaned.split('?');
  const segs = pathPart.split('/').filter(Boolean);
  const head = segs[0];

  if (head === 'today') {
    return '#/today';
  }

  if (head === 'foundation') {
    if (!segs[1]) return withHash;
    if (isLegacyFoundationHash(withHash)) {
      const [, qRaw = ''] = cleaned.split('?');
      const rawParams = new URLSearchParams(qRaw);
      const hasExplicitUnit = Boolean(rawParams.get('unit'));
      const parsed = parseHashRoute(withHash);
      if (parsed.top === 'foundation' && parsed.studio) {
        return buildFoundationCourseHash(parsed.studio, {
          sub: parsed.sub,
          lesson: parsed.lesson,
          unit: hasExplicitUnit ? parsed.unit : undefined,
          stage: parsed.stage,
          ptab: parsed.ptab,
          actId: parsed.actId,
          from: parsed.from,
        });
      }
      return '#/foundation';
    }
    return withHash;
  }

  if (isLegacyIeltsHash(withHash)) {
    const parsed = parseHashRoute(withHash);
    if (parsed.top === 'benchmark') {
      return buildBenchmarkHash(parsed.trackId, parsed.skill, {
        drillId: parsed.drillId,
        unit: parsed.unit,
        stage: parsed.stage,
      });
    }
  }

  if (head === 'benchmark') {
    if (
      isValidBenchmarkTrackId(segs[1]) &&
      segs[2] &&
      VALID_BENCHMARK_SKILLS.has(segs[2] as BenchmarkSkillTabId)
    ) {
      return withHash;
    }
    const parsed = parseHashRoute(withHash);
    if (parsed.top === 'benchmark') {
      return buildBenchmarkHash(parsed.trackId, parsed.skill, {
        drillId: parsed.drillId,
        unit: parsed.unit,
        stage: parsed.stage,
      });
    }
  }

  if (head === 'review' || head === 'me' || head === 'settings') {
    const parsed = parseHashRoute(withHash);
    if (parsed.top === 'review') {
      return buildReviewHash(parsed.section, {
        from: parsed.from,
        cardType: parsed.cardType,
        action: parsed.action,
      });
    }
    if (parsed.top === 'me') {
      return buildMeHash(parsed.tab, {
        focus: parsed.focus,
        section: parsed.section,
      });
    }
  }

  if (head === 'clinic' && segs[1]) {
    const decodedAtomId = decodeURIComponent(segs[1]);
    if (isV10CourseAtomId(decodedAtomId) || decodedAtomId === 'atom:vocab:paraphrase_bank') {
      const [, qRaw = ''] = cleaned.split('?');
      const rawParams = new URLSearchParams(qRaw);
      const from = parseOrigin(rawParams.get('from'));
      const stage = parseMasteryStage(rawParams.get('stage'));
      return buildClinicHash(decodedAtomId, { from, stage });
    }
    return withHash;
  }

  if (head === 'practice' && segs[1] && VALID_PRACTICE_MODULES.has(segs[1] as PracticeModuleId)) {
    if (segs[1] === 'fsrs') {
      const parsed = parseHashRoute(withHash);
      if (parsed.top === 'review') {
        return buildReviewHash(parsed.section, {
          from: parsed.from,
          cardType: parsed.cardType,
        });
      }
    }
    return withHash;
  }

  return '#/today';
}

/* ------------------------------------------------------------------ */
/* V10.1 direction-aware top-level stage transitions                    */
/* ------------------------------------------------------------------ */

export type RouteTransitionKind = 'forward' | 'back' | 'depth-in' | 'depth-out' | 'none';

const TOP_SLOT_ORDER: Readonly<Record<string, number>> = {
  today: 0,
  foundation: 1,
  benchmark: 2,
  ielts: 2,
  review: 3,
  me: 4,
};

/** 0 = slot root, 1 = foundation studio/course drill-down, 2 = immersive practice/clinic. */
export function getRouteDepth(route: AppRoute): number {
  if (route.top === 'practice' || route.top === 'clinic') return 2;
  if (route.top === 'foundation' && (route.studio || route.course)) return 1;
  return 0;
}

export function getRouteSlotIndex(route: AppRoute): number {
  if (route.top === 'practice' || route.top === 'clinic') {
    return TOP_SLOT_ORDER[route.from || (route.top === 'clinic' ? 'foundation' : 'today')] ?? 0;
  }
  return TOP_SLOT_ORDER[route.top] ?? 0;
}

/** Stable key that only changes on slot / depth / studio boundaries (in-page params never re-animate). */
export function getRouteTransitionKey(route: AppRoute): string {
  const studio = route.top === 'foundation' ? route.studio || route.course || '' : '';
  const leaf = route.top === 'practice' ? route.module : route.top === 'clinic' ? route.atomId : '';
  return `${route.top}:${getRouteDepth(route)}:${studio}:${leaf}`;
}

export function resolveRouteTransition(prev: AppRoute | null, next: AppRoute): RouteTransitionKind {
  if (!prev) return 'none';
  if (getRouteTransitionKey(prev) === getRouteTransitionKey(next)) return 'none';
  const dPrev = getRouteDepth(prev);
  const dNext = getRouteDepth(next);
  if (dNext > dPrev) return 'depth-in';
  if (dNext < dPrev) return 'depth-out';
  const sPrev = getRouteSlotIndex(prev);
  const sNext = getRouteSlotIndex(next);
  if (sNext > sPrev) return 'forward';
  if (sNext < sPrev) return 'back';
  return 'depth-in';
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
