import Dexie from 'dexie';
import type { CefrLevelNum, AssessmentDimension, ExternalResourcePack } from '../types/curriculum';
import type {
  BenchmarkTrackId,
  ErrorTag,
  ItemProgressRecord,
  MistakeEventRecord,
  PlaylistStep,
} from '../types/pack';
import type {
  AtomDomain,
  AtomProgressRecord,
  AtomStatus,
  V8ClinicAtomRegistryEntry,
  VocabScreeningRecord,
} from '../types/v8';
import {
  resolveLegacyLessonToUnitId,
  resolveUnitToAtomId,
  V10_CAT_EXEMPT_RULES,
} from '../engine/courseCatalogResolver';
import { advanceSpellingRamp } from '../engine/spellingRamp';
import { computeStreakDays, getStudyDayKey } from '../engine/streak';
import {
  aggregateDailyActivityForDay,
  db,
  generateUuidV7,
  hydrateProfileV9Defaults,
  nextMonotonicTimestamp,
} from './schema';

const SEVEN_DAYS_MS = 7 * 24 * 3600 * 1000;
const FOURTEEN_DAYS_MS = 14 * 24 * 3600 * 1000;

/** Dedicated non-root reflow target for `synonym_paraphrase` (ADR-07: NEVER routes to root families) */
export const PARAPHRASE_BANK_REFLOW_ATOM_ID = 'atom:vocab:paraphrase_bank';

const buildErrorTagMap = (): Partial<Record<ErrorTag, string[]>> => {
  const m: Record<string, string[]> = {
    plural_omission: ['atom:clinic:spell_plurals', 'atom:clinic:spelling_sp04'],
    double_consonant: ['atom:clinic:spell_double_consonant', 'atom:clinic:spelling_sp01'],
    silent_letter: ['atom:clinic:spell_silent_suffixes', 'atom:clinic:spelling_sp03'],
    vowel_order: ['atom:clinic:spell_silent_suffixes'],
    listening_wordlimit: ['atom:clinic:spell_numbers_currency'],
    listening_distractor: ['atom:clinic:phonetics_l1_1'],
    tfng_overinference: ['atom:clinic:out_discourse_logic', 'atom:clinic:grammar_g08'],
    absolute_modifier: ['atom:clinic:out_discourse_logic', 'atom:clinic:grammar_g13'],
    subject_reversal: ['atom:syntax:s100_l1', 'atom:clinic:grammar_g01'],
    reading_anchor_miss: ['atom:syntax:s100_l2', 'atom:clinic:grammar_g03'],
    synonym_paraphrase: [PARAPHRASE_BANK_REFLOW_ATOM_ID],
  };
  const p2 = (n: number) => (n < 10 ? `0${n}` : `${n}`);
  for (let i = 1; i <= 14; i++) m[`core:grammar_g${p2(i)}`] = [`atom:clinic:grammar_g${p2(i)}`];
  for (let i = 1; i <= 6; i++) m[`core:phonetics_p${p2(i)}`] = [`atom:clinic:phonetics_p${p2(i)}`];
  for (let i = 1; i <= 4; i++) m[`core:spelling_sp${p2(i)}`] = [`atom:clinic:spelling_sp${p2(i)}`];
  for (const kv of 'double_verb:01|articles_uncountable:02|sv_agreement:03|verb_valency:04|tense_boundary:05|passive_voice:06|non_finite:07|comma_splice:08|relative_clause:09|noun_clause:10|adverbial_clause:11|comparison:12|modality_subjunctive:13|inversion_emphasis:14'.split(
    '|'
  )) {
    const [tag, code] = kv.split(':');
    m[`core:${tag}`] = [`atom:clinic:grammar_g${code}`];
  }
  return m as Partial<Record<ErrorTag, string[]>>;
};

/** High-confidence ErrorTag -> Reflow Target AtomId allowlist (ADR-07) */
export const ERROR_TAG_TO_ATOM_IDS: Partial<Record<ErrorTag, string[]>> = buildErrorTagMap();

const ATOM_STATUS_RANK: Readonly<Record<AtomStatus, number>> = {
  not_started: 0,
  in_progress: 1,
  exempt_by_cat: 2,
  mastered: 3,
};

const RANK_TO_ATOM_STATUS: readonly AtomStatus[] = [
  'not_started',
  'in_progress',
  'exempt_by_cat',
  'mastered',
];

export function firstUnfinishedStage(mask?: number | null): 1 | 2 | 3 | 4 {
  const m = (mask ?? 0) & 15;
  return (m & 1) === 0 ? 1 : (m & 2) === 0 ? 2 : (m & 4) === 0 ? 3 : 4;
}

export function mergeAtomProgress(
  existing: AtomProgressRecord | undefined | null,
  incoming: AtomProgressRecord
): { record: AtomProgressRecord; shouldWrite: boolean; newlyMastered: boolean } {
  const incMask = typeof incoming.completedStagesMask === 'number' ? incoming.completedStagesMask & 15 : 0;
  const incTs = incoming.updatedAt ?? incoming.lastPracticedAt ?? 0;
  if (!existing) {
    const hasMask = incMask > 0 || incoming.completedStagesMask !== undefined;
    const status: AtomStatus = incMask === 15 ? 'mastered' : incoming.status;
    const record: AtomProgressRecord = {
      ...incoming,
      status,
      masteryScore: Math.min(100, Math.max(0, incoming.masteryScore ?? 0, status === 'mastered' ? 85 : 0)),
      ...(hasMask ? { completedStagesMask: incMask, lastStageIndex: firstUnfinishedStage(incMask) } : {}),
      updatedAt: incTs,
    };
    return { record, shouldWrite: true, newlyMastered: status === 'mastered' };
  }
  const exMask = typeof existing.completedStagesMask === 'number' ? existing.completedStagesMask & 15 : 0;
  const mergedMask = (exMask | incMask) & 15;
  const hasMask =
    mergedMask > 0 || existing.completedStagesMask !== undefined || incoming.completedStagesMask !== undefined;
  const mergedStatus: AtomStatus =
    mergedMask === 15
      ? 'mastered'
      : RANK_TO_ATOM_STATUS[Math.max(ATOM_STATUS_RANK[existing.status] ?? 0, ATOM_STATUS_RANK[incoming.status] ?? 0)];
  const exScore = existing.masteryScore ?? 0;
  const mergedScore = Math.min(100, Math.max(exScore, incoming.masteryScore ?? 0, mergedStatus === 'mastered' ? 85 : 0));
  const exAttempts = existing.attempts ?? 0;
  const mergedAttempts = Math.max(exAttempts, incoming.attempts ?? 0);
  const exTs = existing.updatedAt ?? existing.lastPracticedAt ?? 0;
  const shouldWrite =
    incTs > exTs ||
    mergedMask !== exMask ||
    (hasMask && existing.completedStagesMask === undefined) ||
    mergedStatus !== existing.status ||
    mergedScore > exScore ||
    mergedAttempts > exAttempts;
  const base = incTs >= exTs ? { ...existing, ...incoming } : { ...incoming, ...existing };
  const lastStageIndex = hasMask ? firstUnfinishedStage(mergedMask) : base.lastStageIndex;
  return {
    record: {
      ...base,
      atomId: existing.atomId,
      domain: base.domain || existing.domain,
      status: mergedStatus,
      masteryScore: mergedScore,
      attempts: mergedAttempts,
      lastPracticedAt: Math.max(existing.lastPracticedAt ?? 0, incoming.lastPracticedAt ?? 0),
      ...(hasMask ? { completedStagesMask: mergedMask } : {}),
      ...(lastStageIndex !== undefined ? { lastStageIndex } : {}),
      updatedAt: Math.max(exTs, incTs),
    },
    shouldWrite,
    newlyMastered: existing.status !== 'mastered' && mergedStatus === 'mastered',
  };
}

// ==================== Atom Progress & CAT Exemptions ====================
export async function recordAtomProgress(params: {
  atomId: string;
  domain: AtomDomain;
  score: number; // 0..100
  markMastered?: boolean;
  applyCooldownDays?: number;
}): Promise<AtomProgressRecord> {
  const now = Date.now();
  const prev = await db.atomProgress.get(params.atomId);
  const clampedScore = Math.max(0, Math.min(100, Math.round(params.score)));
  const isMastered = params.markMastered ?? clampedScore >= 80;
  const nextStatus: AtomStatus =
    isMastered || prev?.status === 'mastered'
      ? 'mastered'
      : prev?.status === 'exempt_by_cat'
        ? 'exempt_by_cat'
        : 'in_progress';
  const nextMask = isMastered
    ? ((prev?.completedStagesMask ?? 0) | 0b1111) & 0b1111
    : prev?.completedStagesMask;
  const nextLastStage = isMastered
    ? 4
    : nextMask !== undefined
      ? firstUnfinishedStage(nextMask)
      : prev?.lastStageIndex;

  const next: AtomProgressRecord = {
    ...prev,
    atomId: params.atomId,
    domain: params.domain,
    status: nextStatus,
    masteryScore: Math.max(prev?.masteryScore || 0, clampedScore, nextStatus === 'mastered' ? 85 : 0),
    attempts: (prev?.attempts || 0) + 1,
    lastPracticedAt: now,
    cooldownUntil:
      params.applyCooldownDays && params.applyCooldownDays > 0
        ? now + params.applyCooldownDays * 24 * 3600 * 1000
        : isMastered
          ? now + SEVEN_DAYS_MS
          : prev?.cooldownUntil,
    ...(nextMask !== undefined ? { completedStagesMask: nextMask } : {}),
    ...(nextLastStage !== undefined ? { lastStageIndex: nextLastStage } : {}),
    updatedAt: nextMonotonicTimestamp(prev?.updatedAt, now),
  };
  await db.atomProgress.put(next);
  return next;
}

export async function recordMasteryStagePassed(params: {
  atomId: string;
  domain?: AtomDomain;
  stageIndex: 1 | 2 | 3 | 4;
  scorePct: number;
}): Promise<{ record: AtomProgressRecord; newlyMastered: boolean }> {
  const now = Date.now();
  const prev = await db.atomProgress.get(params.atomId);
  const bit = 1 << (params.stageIndex - 1);
  const newMask = ((prev?.completedStagesMask ?? 0) | bit) & 0b1111;
  const lastStageIndex = firstUnfinishedStage(newMask);
  const clampedScore = Math.max(0, Math.min(100, Math.round(params.scorePct)));
  const newlyMastered = prev?.status !== 'mastered' && newMask === 0b1111;
  const nextStatus: AtomStatus =
    newMask === 0b1111 || prev?.status === 'mastered'
      ? 'mastered'
      : prev?.status === 'exempt_by_cat'
        ? 'exempt_by_cat'
        : 'in_progress';

  const next: AtomProgressRecord = {
    ...prev,
    atomId: params.atomId,
    domain: prev?.domain || params.domain || 'clinic',
    status: nextStatus,
    masteryScore: Math.max(
      prev?.masteryScore || 0,
      clampedScore,
      nextStatus === 'mastered' ? 85 : 0
    ),
    attempts: (prev?.attempts || 0) + 1,
    lastPracticedAt: now,
    cooldownUntil: newlyMastered ? now + SEVEN_DAYS_MS : prev?.cooldownUntil,
    completedStagesMask: newMask,
    lastStageIndex,
    updatedAt: nextMonotonicTimestamp(prev?.updatedAt, now),
  };
  await db.atomProgress.put(next);
  return { record: next, newlyMastered };
}

type V10MasteryPackKeyLocal =
  | 'l2_grammar_course'
  | 'l2_sound_spelling_course'
  | 'l2_morphology_paraphrase_course'
  | 'ielts_listening_course'
  | 'ielts_reading_course'
  | 'ielts_writing_course'
  | 'ielts_speaking_course';

function inferV10PackKeyFromUnitId(unitId: string): V10MasteryPackKeyLocal | null {
  const u = unitId.trim().toUpperCase();
  if (/^G\d+$/.test(u)) return 'l2_grammar_course';
  if (/^(?:P|SP)\d+$/.test(u)) return 'l2_sound_spelling_course';
  if (/^(?:M|PM)\d+$/.test(u)) return 'l2_morphology_paraphrase_course';
  if (/^IL\d+$/.test(u)) return 'ielts_listening_course';
  if (/^IR\d+$/.test(u)) return 'ielts_reading_course';
  if (/^IW\d+$/.test(u)) return 'ielts_writing_course';
  if (/^IS\d+$/.test(u)) return 'ielts_speaking_course';
  return null;
}

type CanonicalV10AtomTarget =
  | { kind: 'root'; rootSlug: string; packKey: 'l2_morphology_paraphrase_course' }
  | { kind: 'unit'; unitId: string; packKey: V10MasteryPackKeyLocal };

function resolveCanonicalV10AtomTargetSync(atomId: string): CanonicalV10AtomTarget | null {
  const clean = atomId.trim().toLowerCase();
  if (!clean) return null;
  const rootMatch = /^atom:root:([a-z0-9_-]+)$/.exec(clean);
  if (rootMatch) {
    return {
      kind: 'root',
      rootSlug: rootMatch[1],
      packKey: 'l2_morphology_paraphrase_course',
    };
  }
  const unitId = resolveLegacyLessonToUnitId(clean);
  if (!unitId || resolveUnitToAtomId(unitId) !== clean) {
    return null;
  }
  const packKey = inferV10PackKeyFromUnitId(unitId);
  if (!packKey) return null;
  return { kind: 'unit', unitId, packKey };
}

const inflightMasteryEnrollments = new Map<string, Promise<boolean>>();

/**
 * Idempotent, non-blocking FSRS rule/root variant enrollment hook (`P0-04` Item 4).
 * Synchronously rejects non-V10 or legacy `atomId`s with zero network/import overhead,
 * and dynamically imports `./masteryCourseLoader` only for canonical V10 unit/root atoms.
 */
export function ensureMasteryRuleVariantsForAtom(atomId: string): Promise<boolean> {
  const cleanAtomId = (atomId || '').trim();
  const target = resolveCanonicalV10AtomTargetSync(cleanAtomId);
  if (!target) return Promise.resolve(false);

  if (
    import.meta.env.MODE === 'test' &&
    typeof globalThis.fetch === 'function' &&
    !('mock' in (globalThis.fetch as object)) &&
    ('__isOfflineTestFetchStub' in (globalThis.fetch as object) ||
      (typeof window !== 'undefined' &&
        window.location?.origin === 'http://localhost:3000'))
  ) {
    return Promise.resolve(false);
  }

  const canonicalKey = cleanAtomId.toLowerCase();
  const existingTask = inflightMasteryEnrollments.get(canonicalKey);
  if (existingTask) return existingTask;

  const task = Dexie.ignoreTransaction(async (): Promise<boolean> => {
    try {
      const [{ loadV10MasteryPack }, { enrollMasteryRuleVariants }] = await Promise.all([
        import('./masteryCourseLoader'),
        import('./fsrsStore'),
      ]);

      const pack = await loadV10MasteryPack(target.packKey).catch(() => null);
      if (!pack) return false;

      if (target.kind === 'root') {
        const fam = pack.rootFamilies?.find(
          (f) =>
            f.atomId.toLowerCase() === canonicalKey ||
            f.rootId.toLowerCase() === target.rootSlug
        );
        if (!fam?.fsrsDeposit) return false;
        await enrollMasteryRuleVariants({
          atomId: fam.atomId,
          badgeTitle: `${fam.root} (${fam.coreMeaningZh})`,
          deposits: [fam.fsrsDeposit],
        });
        return true;
      }

      const unit = pack.units.find(
        (u) => u.atomId.toLowerCase() === canonicalKey || u.unitId === target.unitId
      );
      if (!unit?.stage4Transfer?.fsrsDeposits?.length) return false;

      await enrollMasteryRuleVariants({
        atomId: unit.atomId,
        badgeTitle: unit.titleZh,
        deposits: unit.stage4Transfer.fsrsDeposits,
      });
      return true;
    } catch {
      return false;
    } finally {
      inflightMasteryEnrollments.delete(canonicalKey);
    }
  });

  inflightMasteryEnrollments.set(canonicalKey, task);
  return task;
}

export async function setAtomCooldown(atomId: string, domain: AtomDomain = 'clinic', days = 7): Promise<void> {
  const now = Date.now();
  const prev = await db.atomProgress.get(atomId);
  const next: AtomProgressRecord = {
    ...prev,
    atomId,
    domain: prev?.domain || domain,
    status: prev?.status || 'not_started',
    masteryScore: prev?.masteryScore || 0,
    attempts: prev?.attempts || 0,
    lastPracticedAt: prev?.lastPracticedAt || now,
    cooldownUntil: now + days * 24 * 3600 * 1000,
    updatedAt: nextMonotonicTimestamp(prev?.updatedAt, now),
  };
  await db.atomProgress.put(next);
}

function resolveEntryExemptRule(entry: V8ClinicAtomRegistryEntry) {
  if (entry.atomId.startsWith('atom:ielts:') || entry.group === 'ielts_strategy_course') return null;
  const u = resolveLegacyLessonToUnitId(entry.atomId);
  const fb = u && resolveUnitToAtomId(u) === entry.atomId ? V10_CAT_EXEMPT_RULES[u] : undefined;
  const dim = entry.catExemptDim ?? fb?.dim;
  const minCefr = entry.catExemptMinCefr ?? fb?.minCefr;
  return dim && minCefr ? { dim, minCefr } : null;
}

export async function applyCatExemptionsToAtoms(
  dimLevels: Record<AssessmentDimension, CefrLevelNum>,
  registry: readonly V8ClinicAtomRegistryEntry[]
): Promise<string[]> {
  const now = Date.now();
  const matched = registry.filter((entry) => {
    const rule = resolveEntryExemptRule(entry);
    return Boolean(rule && (dimLevels[rule.dim] ?? 0) >= rule.minCefr);
  });
  if (matched.length === 0) return [];

  const exemptedIds: string[] = [];
  await db.transaction('rw', [db.atomProgress], async () => {
    const prevRows = await db.atomProgress.bulkGet(matched.map((e) => e.atomId));
    const toWrite: AtomProgressRecord[] = [];
    for (let i = 0; i < matched.length; i++) {
      const entry = matched[i];
      const prev = prevRows[i];
      exemptedIds.push(entry.atomId);
      if (prev && prev.status === 'mastered') {
        continue;
      }
      toWrite.push({
        ...prev,
        atomId: entry.atomId,
        domain: entry.domain,
        status: 'exempt_by_cat',
        masteryScore: Math.max(prev?.masteryScore || 0, 85),
        attempts: prev?.attempts || 0,
        lastPracticedAt: prev?.lastPracticedAt || now,
        cooldownUntil: prev?.cooldownUntil,
        updatedAt: nextMonotonicTimestamp(prev?.updatedAt, now),
      });
    }
    if (toWrite.length > 0) {
      await db.atomProgress.bulkPut(toWrite);
    }
  });

  return exemptedIds;
}

export async function reconcileCatExemptionsWithRegistry(
  dimLevels: Record<AssessmentDimension, CefrLevelNum>,
  registry: readonly V8ClinicAtomRegistryEntry[]
): Promise<string[]> {
  const candidates = registry.filter((entry) => {
    const rule = resolveEntryExemptRule(entry);
    return Boolean(rule && (dimLevels[rule.dim] ?? 0) < rule.minCefr);
  });
  if (candidates.length === 0) return [];

  const downgradedIds: string[] = [];
  await db.transaction('rw', [db.atomProgress], async () => {
    const prevRows = await db.atomProgress.bulkGet(candidates.map((e) => e.atomId));
    const toWrite: AtomProgressRecord[] = [];
    for (let i = 0; i < candidates.length; i++) {
      const entry = candidates[i];
      const prev = prevRows[i];
      if (!prev || prev.status !== 'exempt_by_cat') continue;
      const hasMask = ((prev.completedStagesMask ?? 0) & 15) > 0;
      toWrite.push({
        ...prev,
        status: hasMask ? 'in_progress' : 'not_started',
        masteryScore: hasMask ? Math.min(prev.masteryScore, 75) : 0,
        updatedAt: nextMonotonicTimestamp(prev.updatedAt),
      });
      downgradedIds.push(entry.atomId);
    }
    if (toWrite.length > 0) {
      await db.atomProgress.bulkPut(toWrite);
    }
  });

  return downgradedIds;
}

// ==================== 30s Quick Vocab Screening (ADR-05) ====================
export async function maybeAutoCompleteZeroDueFsrsStep(nowMs: number = Date.now()): Promise<boolean> {
  const todayKey = getStudyDayKey(new Date(nowMs));
  const fsrsStepId = buildFlowStepId('fsrs', todayKey);
  const existingDaily = await db.dailyActivity.get(todayKey);
  if (
    existingDaily &&
    isFlowStepCompleted({ stepId: fsrsStepId, module: 'fsrs' }, existingDaily.completedSteps)
  ) {
    return false;
  }

  const dueCards = await db.fsrsCards.where('due').belowOrEqual(nowMs).toArray();
  const hasPreExistingDue = dueCards.some(
    (c) => c.reps > 0 || !c.updatedAt || getStudyDayKey(new Date(c.updatedAt)) !== todayKey
  );
  if (hasPreExistingDue) return false;

  const [screenRows, allCards] = await Promise.all([
    db.vocabScreening.toArray(),
    db.fsrsCards.toArray(),
  ]);
  const distinctItems = new Set<string>();
  for (const r of screenRows) {
    if (getStudyDayKey(new Date(r.updatedAt)) === todayKey) {
      distinctItems.add(r.itemId);
    }
  }
  for (const c of allCards) {
    if (
      c.reps === 0 &&
      (c.cardType === 'vocab' || c.cardType === 'spell' || c.cardType === 'colloc') &&
      c.updatedAt &&
      getStudyDayKey(new Date(c.updatedAt)) === todayKey
    ) {
      distinctItems.add(c.itemId);
    }
  }

  if (distinctItems.size >= 10) {
    await markFlowStepDone(fsrsStepId);
    return true;
  }
  return false;
}

export async function recordVocabScreening(
  itemId: string,
  tier: 'rehab' | 'core' | 'mastery',
  decision: 'known' | 'forgot'
): Promise<VocabScreeningRecord> {
  const prev = await db.vocabScreening.get(itemId);
  const rec: VocabScreeningRecord = {
    itemId,
    tier,
    decision,
    updatedAt: nextMonotonicTimestamp(prev?.updatedAt),
  };
  await db.vocabScreening.put(rec);
  try {
    await maybeAutoCompleteZeroDueFsrsStep();
  } catch {
    // Non-blocking daily checkoff
  }
  return rec;
}

export async function undoVocabScreeningKnown(
  itemId: string,
  tier: 'rehab' | 'core' | 'mastery' = 'rehab'
): Promise<VocabScreeningRecord> {
  return await recordVocabScreening(itemId, tier, 'forgot');
}

// ==================== Real-time Mistake Decay Aggregation (ADR-07) ====================
export interface AtomWeakSignal {
  atomId: string;
  targetRoute: 'clinic' | 'paraphrase';
  decayedWeight: number;
  distinctDays: number;
  distinctItems: number;
  eligibleForReflow: boolean;
  inCooldown: boolean;
  cooldownUntil?: number;
  matchedErrorTags: ErrorTag[];
}

/**
 * Computes 7-day exponential decay weights over the last 14 days directly from
 * `mistakeLedger(*atomIds)` — zero redundant `diagnosticWeakWeight` persisted column.
 * Reflow gate (ADR-07):
 *   (a) >= 2 distinct dayKeys OR >= 2 distinct itemIds
 *   (b) Σ exp(-ageDays / 7) >= 1.8
 *   (c) not inside 7-day cooldown
 *   (d) `synonym_paraphrase` routes strictly to `paraphrase_bank` (never root families);
 *       Harper writing grammar hints are strictly excluded from automatic reflow.
 */
export async function computeRealtimeAtomWeakWeights(
  nowMs: number = Date.now()
): Promise<AtomWeakSignal[]> {
  const cutoff = nowMs - FOURTEEN_DAYS_MS;
  const [recentEvents, progressRows] = await Promise.all([
    db.mistakeLedger.where('ts').aboveOrEqual(cutoff).toArray(),
    db.atomProgress.toArray(),
  ]);

  const cooldownMap = new Map<string, number>();
  const masteredSinceMap = new Map<string, number>();
  for (const p of progressRows) {
    if (p.cooldownUntil && p.cooldownUntil > nowMs) {
      cooldownMap.set(p.atomId, p.cooldownUntil);
    }
    if (p.status === 'mastered' && p.lastPracticedAt > 0) {
      masteredSinceMap.set(p.atomId, p.lastPracticedAt);
    }
  }

  const acc = new Map<
    string,
    { weight: number; days: Set<string>; items: Set<string>; dedup: Set<string>; tags: Set<ErrorTag> }
  >();

  for (const ev of recentEvents) {
    if (ev.revokedAt) continue;
    // ADR-07 hard guard: writing/Harper hints never auto-inject into remediation queue
    if (ev.module === 'writing') continue;
    const candidateAtoms = new Set<string>(ev.atomIds || []);
    if (candidateAtoms.size === 0 && ev.errorTags?.includes('synonym_paraphrase')) {
      candidateAtoms.add(PARAPHRASE_BANK_REFLOW_ATOM_ID);
    }
    if (candidateAtoms.size === 0) continue;

    const ageDays = Math.max(0, (nowMs - ev.ts) / (24 * 3600 * 1000));
    const w = Math.exp(-ageDays / 7);
    const dk = ev.dayKey || getStudyDayKey(new Date(ev.ts));

    for (const atomId of candidateAtoms) {
      const masteredAt = masteredSinceMap.get(atomId);
      if (masteredAt !== undefined && ev.ts <= masteredAt) {
        continue;
      }
      let bucket = acc.get(atomId);
      if (!bucket) {
        bucket = { weight: 0, days: new Set(), items: new Set(), dedup: new Set(), tags: new Set() };
        acc.set(atomId, bucket);
      }
      const dedupKey = `${dk}:${ev.itemId}`;
      if (bucket.dedup.has(dedupKey)) continue;
      bucket.dedup.add(dedupKey);
      bucket.weight += w;
      bucket.days.add(dk);
      bucket.items.add(ev.itemId);
      for (const t of ev.errorTags || []) bucket.tags.add(t);
    }
  }

  const signals: AtomWeakSignal[] = [];
  for (const [atomId, b] of acc.entries()) {
    const cooldownUntil = cooldownMap.get(atomId);
    const inCooldown = cooldownUntil !== undefined;
    const meetsBreadth = b.days.size >= 2 || b.items.size >= 2;
    const meetsWeight = b.weight >= 1.8;
    signals.push({
      atomId,
      targetRoute: atomId === PARAPHRASE_BANK_REFLOW_ATOM_ID ? 'paraphrase' : 'clinic',
      decayedWeight: Math.round(b.weight * 100) / 100,
      distinctDays: b.days.size,
      distinctItems: b.items.size,
      inCooldown,
      cooldownUntil,
      eligibleForReflow: !inCooldown && meetsBreadth && meetsWeight,
      matchedErrorTags: Array.from(b.tags),
    });
  }

  return signals.sort((a, b) => b.decayedWeight - a.decayedWeight);
}

// ==================== Daily Activity, Item Outcomes & Mistakes ====================
export async function refreshCachedProfileStreak(now: Date = new Date()): Promise<number> {
  const rows = await db.dailyActivity.toArray();
  const streak = computeStreakDays(rows, now);
  const prof = await db.profile.get('singleton');
  if (prof) {
    await db.profile.update('singleton', {
      streakDays: streak,
      lastActiveDayKey: getStudyDayKey(now),
      updatedAt: nextMonotonicTimestamp(prof.updatedAt),
    });
  }
  return streak;
}

async function resolveDeviceIdInTx(): Promise<string> {
  const cur = await db.profile.get('singleton');
  if (cur?.deviceId) return cur.deviceId;
  const hydrated = hydrateProfileV9Defaults(cur);
  await db.profile.put(hydrated);
  return hydrated.deviceId!;
}

export async function recordPracticeActivity(params: {
  field: 'reviewsCount' | 'listeningCount' | 'readingCount' | 'outputCount';
  delta?: number;
  completedStepId?: string;
}): Promise<void> {
  const dayKey = getStudyDayKey();
  const delta = params.delta ?? 1;
  await db.transaction(
    'rw',
    [db.profile, db.dailyActivity, db.dailyActivityShards],
    async () => {
      const deviceId = await resolveDeviceIdInTx();
      const existingShard = (await db.dailyActivityShards.get([dayKey, deviceId])) || {
        dayKey,
        deviceId,
        reviewsCount: 0,
        listeningCount: 0,
        readingCount: 0,
        outputCount: 0,
        completedSteps: [],
        updatedAt: 0,
      };
      existingShard[params.field] = Math.max(0, (existingShard[params.field] || 0) + delta);
      if (params.completedStepId && !existingShard.completedSteps.includes(params.completedStepId)) {
        existingShard.completedSteps = [...existingShard.completedSteps, params.completedStepId];
      }
      existingShard.updatedAt = nextMonotonicTimestamp(existingShard.updatedAt || undefined);
      await db.dailyActivityShards.put(existingShard);

      const allShardsForDay = await db.dailyActivityShards.where('dayKey').equals(dayKey).toArray();
      const summary = aggregateDailyActivityForDay(dayKey, allShardsForDay);
      await db.dailyActivity.put(summary);
    }
  );
  await refreshCachedProfileStreak();
}

const MODULE_FLOW_STEP_PREFIXES: Record<PlaylistStep['module'], readonly string[]> = {
  fsrs: ['step_fsrs'],
  vocab_screener: ['step_vocab_screener', 'step_vocab_screen'],
  clinic: ['step_clinic'],
  sentences100: ['step_sentences100'],
  sentence_builder: ['step_sentence_builder'],
  immersion_library: ['step_immersion_library'],
  fausa: ['step_fausa'],
  listening: ['step_listening', 'step_ielts_listen'],
  reading: ['step_reading', 'step_ielts_read'],
  writing: ['step_writing', 'step_ielts_write'],
  speaking: ['step_speaking', 'step_ielts_speak'],
  paraphrase: ['step_paraphrase', 'step_remediation'],
};

export function buildFlowStepId(
  module: PlaylistStep['module'],
  dayKey: string = getStudyDayKey(),
  atomIdOrOptions?:
    | string
    | {
        atomId?: string;
        stageIndex?: 1 | 2 | 3 | 4;
        isRemediation?: boolean;
        remediationCardId?: string;
      }
): string {
  const opts =
    typeof atomIdOrOptions === 'string' ? { atomId: atomIdOrOptions } : atomIdOrOptions;
  if (opts?.isRemediation) {
    if (opts.remediationCardId) {
      return `step_remediation_fsrs_${opts.remediationCardId}_${dayKey}`;
    }
    return `step_remediation_${dayKey}`;
  }
  if (module === 'clinic' && opts?.atomId) {
    if (opts.stageIndex) {
      return `step_clinic_${opts.atomId}_s${opts.stageIndex}_${dayKey}`;
    }
    return `step_clinic_${opts.atomId}_${dayKey}`;
  }
  return `step_${module}_${dayKey}`;
}

function parseStageScopedClinicStepId(
  stepId: string
): { atomId: string; stageIndex: 1 | 2 | 3 | 4; dayKey: string } | null {
  const m = /^step_clinic_(.+)_s([1-4])_(\d{4}-\d{2}-\d{2})$/.exec(stepId);
  if (!m) return null;
  return {
    atomId: m[1],
    stageIndex: Number(m[2]) as 1 | 2 | 3 | 4,
    dayKey: m[3],
  };
}

function extractClinicAtomIdFromStepId(stepId: string): string | undefined {
  const stageScoped = parseStageScopedClinicStepId(stepId);
  if (stageScoped) return stageScoped.atomId;
  const m = /^step_clinic_(.+)_\d{4}-\d{2}-\d{2}$/.exec(stepId);
  return m ? m[1] : undefined;
}

export function isFlowStepCompleted(
  step: Pick<PlaylistStep, 'stepId' | 'module'> & { atomId?: string; isRemediation?: boolean },
  completedSteps: readonly string[]
): boolean {
  if (completedSteps.length === 0) return false;
  if (completedSteps.includes(step.stepId)) return true;

  if (step.isRemediation || step.stepId.startsWith('step_remediation_')) {
    if (step.atomId) {
      const canonicalAtomId = resolveUnitToAtomId(resolveLegacyLessonToUnitId(step.atomId));
      return completedSteps.some(
        (doneId) =>
          doneId.startsWith(`step_clinic_${step.atomId}_`) ||
          doneId === `step_clinic_${step.atomId}` ||
          (canonicalAtomId
            ? doneId.startsWith(`step_clinic_${canonicalAtomId}_`) ||
              doneId === `step_clinic_${canonicalAtomId}`
            : false)
      );
    }
    return false;
  }

  if (step.module === 'clinic') {
    const stageScoped = parseStageScopedClinicStepId(step.stepId);
    if (stageScoped) {
      const rawAtomId = step.atomId || stageScoped.atomId;
      const canonicalAtomId =
        resolveUnitToAtomId(resolveLegacyLessonToUnitId(rawAtomId)) || stageScoped.atomId;
      return completedSteps.some(
        (doneId) =>
          doneId === step.stepId ||
          doneId === `step_clinic_${canonicalAtomId}_s${stageScoped.stageIndex}_${stageScoped.dayKey}` ||
          doneId === `step_clinic_${rawAtomId}` ||
          doneId === `step_clinic_${rawAtomId}_${stageScoped.dayKey}` ||
          doneId === `step_clinic_${canonicalAtomId}` ||
          doneId === `step_clinic_${canonicalAtomId}_${stageScoped.dayKey}`
      );
    }
    const targetAtomId = step.atomId || extractClinicAtomIdFromStepId(step.stepId);
    if (targetAtomId) {
      const canonicalAtomId = resolveUnitToAtomId(resolveLegacyLessonToUnitId(targetAtomId));
      return completedSteps.some(
        (doneId) =>
          doneId === `step_clinic_${targetAtomId}` ||
          doneId.startsWith(`step_clinic_${targetAtomId}_`) ||
          (canonicalAtomId
            ? doneId === `step_clinic_${canonicalAtomId}` ||
              doneId === `step_clinic_${canonicalAtomId}_${step.stepId.slice(-10)}`
            : false)
      );
    }
    return completedSteps.some(
      (doneId) => doneId === 'step_clinic' || /^step_clinic_\d{4}-\d{2}-\d{2}$/.test(doneId)
    );
  }

  const prefixes = MODULE_FLOW_STEP_PREFIXES[step.module] || [`step_${step.module}`];
  return completedSteps.some((doneId) =>
    prefixes.some((prefix) => doneId === prefix || doneId.startsWith(`${prefix}_`))
  );
}

export async function markFlowStepDone(stepId: string): Promise<void> {
  const dayKey = getStudyDayKey();
  await db.transaction(
    'rw',
    [db.profile, db.dailyActivity, db.dailyActivityShards],
    async () => {
      const deviceId = await resolveDeviceIdInTx();
      const existingShard = (await db.dailyActivityShards.get([dayKey, deviceId])) || {
        dayKey,
        deviceId,
        reviewsCount: 0,
        listeningCount: 0,
        readingCount: 0,
        outputCount: 0,
        completedSteps: [],
        updatedAt: 0,
      };
      if (!existingShard.completedSteps.includes(stepId)) {
        existingShard.completedSteps = [...existingShard.completedSteps, stepId];
        existingShard.updatedAt = nextMonotonicTimestamp(existingShard.updatedAt || undefined);
        await db.dailyActivityShards.put(existingShard);
      }
      const allShardsForDay = await db.dailyActivityShards.where('dayKey').equals(dayKey).toArray();
      const summary = aggregateDailyActivityForDay(dayKey, allShardsForDay);
      await db.dailyActivity.put(summary);
    }
  );
  await refreshCachedProfileStreak();
}

export async function recordItemOutcome(params: {
  itemId: string;
  module: ItemProgressRecord['module'];
  chapterId: string;
  isCorrect: boolean;
  latencyMs?: number;
  lessonId?: string; // accepted & ignored cleanly for drill callbacks
}): Promise<ItemProgressRecord> {
  const prev = await db.itemProgress.get(params.itemId);
  const ramp =
    params.module === 'listening'
      ? advanceSpellingRamp(
          { tier: prev?.spellingTier || 1, consecutiveCorrect: prev?.spellingStreak || 0 },
          params.isCorrect
        )
      : undefined;

  const nextStatus: ItemProgressRecord['status'] = params.isCorrect
    ? 'mastered'
    : (params.module === 'sentence_builder' || params.module === 'phonetics') &&
        prev?.status === 'mastered'
      ? 'mastered'
      : 'mistake';

  const next: ItemProgressRecord = {
    itemId: params.itemId,
    module: params.module,
    chapterId: params.chapterId,
    status: nextStatus,
    attempts: (prev?.attempts || 0) + 1,
    correctCount: (prev?.correctCount || 0) + (params.isCorrect ? 1 : 0),
    bestLatencyMs:
      params.isCorrect && params.latencyMs !== undefined
        ? prev?.bestLatencyMs !== undefined
          ? Math.min(prev.bestLatencyMs, params.latencyMs)
          : params.latencyMs
        : prev?.bestLatencyMs,
    spellingTier: ramp?.tier ?? prev?.spellingTier,
    spellingStreak: ramp?.consecutiveCorrect ?? prev?.spellingStreak,
    updatedAt: nextMonotonicTimestamp(prev?.updatedAt),
  };
  await db.itemProgress.put(next);
  return next;
}

type ErrorTagAtomMapper = (errorTag: string, trackId?: BenchmarkTrackId) => string[];
let customErrorTagMapper: ErrorTagAtomMapper | null = null;

export function registerErrorTagAtomMapper(fn: ErrorTagAtomMapper): void {
  customErrorTagMapper = fn;
}

export async function recordMistakeEvent(params: {
  trackId?: BenchmarkTrackId;
  module: MistakeEventRecord['module'];
  itemId: string;
  target: string;
  userInput: string;
  errorTags: ErrorTag[];
  atomIds?: string[];
  deviceType: 'desktop-kb' | 'touch-pad';
}): Promise<string> {
  const mappedAtoms = new Set<string>(params.atomIds || []);
  for (const tag of params.errorTags) {
    const targets = ERROR_TAG_TO_ATOM_IDS[tag];
    if (targets) {
      for (const a of targets) mappedAtoms.add(a);
    }
    if (customErrorTagMapper) {
      for (const a of customErrorTagMapper(tag, params.trackId)) {
        mappedAtoms.add(a);
      }
    }
  }

  const rec: MistakeEventRecord = {
    eventId: generateUuidV7(),
    dayKey: getStudyDayKey(),
    ts: Date.now(),
    ...(params.trackId ? { trackId: params.trackId } : {}),
    module: params.module,
    itemId: params.itemId,
    target: params.target,
    userInput: params.userInput,
    errorTags: params.errorTags,
    atomIds: Array.from(mappedAtoms),
    deviceType: params.deviceType,
    synced: 0,
  };
  await db.mistakeLedger.add(rec);
  return rec.eventId;
}

// ==================== Legacy Personal Bookmark One-Click Export ====================
export async function exportExternalResourcePack(
  packTitle = '我的 IELTS Pilot 旧版书签备份'
): Promise<ExternalResourcePack> {
  const rows = await db.resourceBookmarks.toArray();
  return {
    packType: 'ielts_pilot_resource_bookmarks_v1',
    packTitle,
    exportedAt: new Date().toISOString(),
    bookmarks: rows,
  };
}
