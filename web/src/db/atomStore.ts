import type { CefrLevelNum, AssessmentDimension, ExternalResourceBookmark, ExternalResourcePack } from '../types/curriculum';
import { ExternalResourcePackSchema } from '../types/curriculum';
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
import { extractAndRepairJson } from '../engine/parseDirtyAiJson';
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

/** High-confidence ErrorTag -> Reflow Target AtomId allowlist (ADR-07: excludes Harper & routes synonym_paraphrase ONLY to paraphrase_bank) */
export const ERROR_TAG_TO_ATOM_IDS: Partial<Record<ErrorTag, string[]>> = {
  plural_omission: ['atom:clinic:spell_plurals'],
  double_consonant: ['atom:clinic:spell_double_consonant'],
  silent_letter: ['atom:clinic:spell_silent_suffixes'],
  vowel_order: ['atom:clinic:spell_silent_suffixes'],
  listening_wordlimit: ['atom:clinic:spell_numbers_currency'],
  listening_distractor: ['atom:clinic:phonetics_l1_1'],
  tfng_overinference: ['atom:clinic:out_discourse_logic'],
  absolute_modifier: ['atom:clinic:out_discourse_logic'],
  subject_reversal: ['atom:syntax:s100_l1'],
  reading_anchor_miss: ['atom:syntax:s100_l2'],
  synonym_paraphrase: [PARAPHRASE_BANK_REFLOW_ATOM_ID],
};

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
  const nextStatus: AtomStatus = isMastered
    ? 'mastered'
    : prev?.status === 'mastered'
      ? 'mastered'
      : 'in_progress';

  const next: AtomProgressRecord = {
    atomId: params.atomId,
    domain: params.domain,
    status: nextStatus,
    masteryScore: Math.max(prev?.masteryScore || 0, clampedScore),
    attempts: (prev?.attempts || 0) + 1,
    lastPracticedAt: now,
    cooldownUntil:
      params.applyCooldownDays && params.applyCooldownDays > 0
        ? now + params.applyCooldownDays * 24 * 3600 * 1000
        : isMastered
          ? now + SEVEN_DAYS_MS
          : prev?.cooldownUntil,
    updatedAt: nextMonotonicTimestamp(prev?.updatedAt, now),
  };
  await db.atomProgress.put(next);
  return next;
}

export async function setAtomCooldown(atomId: string, domain: AtomDomain = 'clinic', days = 7): Promise<void> {
  const now = Date.now();
  const prev = await db.atomProgress.get(atomId);
  const next: AtomProgressRecord = {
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

/**
 * 4D CAT Direct Exemption (ADR-10 / §3.3):
 * Marks clinic atoms whose target CEFR threshold is cleared by CAT as `exempt_by_cat`
 * without downgrading already `mastered` atoms.
 */
export async function applyCatExemptionsToAtoms(
  dimLevels: Record<AssessmentDimension, CefrLevelNum>,
  registry: readonly V8ClinicAtomRegistryEntry[]
): Promise<string[]> {
  const now = Date.now();
  const exemptedIds: string[] = [];

  await db.transaction('rw', [db.atomProgress], async () => {
    for (const entry of registry) {
      if (!entry.catExemptDim || !entry.catExemptMinCefr) continue;
      const achieved = dimLevels[entry.catExemptDim] ?? 0;
      if (achieved < entry.catExemptMinCefr) continue;

      const prev = await db.atomProgress.get(entry.atomId);
      if (prev && prev.status === 'mastered') {
        exemptedIds.push(entry.atomId);
        continue;
      }
      await db.atomProgress.put({
        atomId: entry.atomId,
        domain: entry.domain,
        status: 'exempt_by_cat',
        masteryScore: Math.max(prev?.masteryScore || 0, 85),
        attempts: prev?.attempts || 0,
        lastPracticedAt: prev?.lastPracticedAt || now,
        cooldownUntil: prev?.cooldownUntil,
        updatedAt: nextMonotonicTimestamp(prev?.updatedAt, now),
      });
      exemptedIds.push(entry.atomId);
    }
  });

  return exemptedIds;
}

/**
 * V8.4a Startup CAT Exemption Reconciliation (§2.2):
 * Downgrades stale `exempt_by_cat` records back to `not_started` when the user's
 * CAT dimension level no longer clears the updated `catExemptMinCefr` threshold
 * (e.g. listening B2=3 when phonetics threshold raised to C1=4).
 * Strictly NEVER overwrites `mastered` or `in_progress`.
 */
export async function reconcileCatExemptionsWithRegistry(
  dimLevels: Record<AssessmentDimension, CefrLevelNum>,
  registry: readonly V8ClinicAtomRegistryEntry[]
): Promise<string[]> {
  const downgradedIds: string[] = [];

  await db.transaction('rw', [db.atomProgress], async () => {
    for (const entry of registry) {
      if (!entry.catExemptDim || !entry.catExemptMinCefr) continue;
      const achieved = dimLevels[entry.catExemptDim] ?? 0;
      if (achieved >= entry.catExemptMinCefr) continue;

      const prev = await db.atomProgress.get(entry.atomId);
      if (!prev || prev.status !== 'exempt_by_cat') continue;

      await db.atomProgress.put({
        ...prev,
        status: 'not_started',
        masteryScore: 0,
        updatedAt: nextMonotonicTimestamp(prev.updatedAt),
      });
      downgradedIds.push(entry.atomId);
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
  atomIdOrOptions?: string | { atomId?: string; isRemediation?: boolean }
): string {
  const opts =
    typeof atomIdOrOptions === 'string' ? { atomId: atomIdOrOptions } : atomIdOrOptions;
  if (opts?.isRemediation) {
    return `step_remediation_${dayKey}`;
  }
  if (module === 'clinic' && opts?.atomId) {
    return `step_clinic_${opts.atomId}_${dayKey}`;
  }
  return `step_${module}_${dayKey}`;
}

function extractClinicAtomIdFromStepId(stepId: string): string | undefined {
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
      return completedSteps.some(
        (doneId) =>
          doneId.startsWith(`step_clinic_${step.atomId}_`) ||
          doneId === `step_clinic_${step.atomId}`
      );
    }
    return false;
  }

  if (step.module === 'clinic') {
    const targetAtomId = step.atomId || extractClinicAtomIdFromStepId(step.stepId);
    if (targetAtomId) {
      return completedSteps.some(
        (doneId) =>
          doneId === `step_clinic_${targetAtomId}` ||
          doneId.startsWith(`step_clinic_${targetAtomId}_`)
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

// ==================== Personal Bookmark Vault ====================
export async function addOrUpdateResourceBookmark(
  bookmark: Omit<ExternalResourceBookmark, 'bookmarkId' | 'createdAt'> & {
    bookmarkId?: string;
    createdAt?: string;
  }
): Promise<ExternalResourceBookmark> {
  const full: ExternalResourceBookmark = {
    ...bookmark,
    bookmarkId: bookmark.bookmarkId || `bm_${generateUuidV7()}`,
    createdAt: bookmark.createdAt || new Date().toISOString(),
  };
  await db.resourceBookmarks.put(full);
  return full;
}

export async function exportExternalResourcePack(
  packTitle = '我的 IELTS Pilot 精选资料单'
): Promise<ExternalResourcePack> {
  const rows = await db.resourceBookmarks.toArray();
  return {
    packType: 'ielts_pilot_resource_bookmarks_v1',
    packTitle,
    exportedAt: new Date().toISOString(),
    bookmarks: rows,
  };
}

export async function importExternalResourcePackFromRawText(
  rawText: string
): Promise<{ addedCount: number; updatedCount: number }> {
  const parsed = ExternalResourcePackSchema.parse(extractAndRepairJson(rawText));
  let addedCount = 0;
  let updatedCount = 0;

  await db.transaction('rw', [db.resourceBookmarks], async () => {
    const existing = await db.resourceBookmarks.toArray();
    const byUrl = new Map(existing.map((b) => [b.cleanUrl, b]));

    for (const incoming of parsed.bookmarks) {
      const hit = byUrl.get(incoming.cleanUrl);
      if (hit) {
        updatedCount++;
        await db.resourceBookmarks.put({
          ...hit,
          title: incoming.title || hit.title,
          takeawayNote: incoming.takeawayNote || hit.takeawayNote,
          consumed: hit.consumed || incoming.consumed,
        });
      } else {
        addedCount++;
        await db.resourceBookmarks.put(incoming);
      }
    }
  });

  return { addedCount, updatedCount };
}
