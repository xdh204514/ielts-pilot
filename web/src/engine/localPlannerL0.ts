import {
  buildFlowStepId,
  computeRealtimeAtomWeakWeights,
  db,
  firstUnfinishedStage,
  getStudyDayKey,
  hydrateProfileV9Defaults,
  loadV8Manifest,
  PARAPHRASE_BANK_REFLOW_ATOM_ID,
} from '../db/db';
import {
  resolveAtomRouteTarget,
  resolveLegacyLessonToUnitId,
  resolveUnitToAtomId,
} from './courseCatalogResolver';
import { getTrackDescriptor } from '../tracks/registry';
import {
  PLAN_FOUNDATION_MODULE_IDS,
  PLAN_IELTS_MODULE_IDS,
  type AiCoachPlanResponse,
  type BenchmarkTrackId,
  type ErrorTag,
  type LegacyErrorTag,
  type PlanConfigurableModuleId,
  type PlaylistStep,
  type StudyPlanRecord,
  type UserProfileRecord,
} from '../types/pack';
import type { AssessmentDimension } from '../types/curriculum';
import type { AtomProgressRecord, DailyMinutesV8, TargetLevelV8, V8Manifest } from '../types/v8';
import {
  ERROR_TAG_TO_LISTENING_TAGS,
  ERROR_TAG_TO_READING_TRAPS,
  pickItems,
} from './itemPicker';

export const LISTEN_TAG_LABELS: Record<string, string> = {
  plural: '名词复数变形与尾音辨析',
  plural_trap: '名词复数变形与尾音辨析',
  double_consonant: '双写辅音与易拼错陷阱词',
  silent_letter: '不发音字母拼写陷阱',
  able_ible: '-able / -ible 形容词后缀辨析',
  ance_ence: '-ance / -ence 名词后缀辨析',
  ei_ie: 'ei / ie 元音组合拼写',
  numbers: '数字与计量听写快反',
  dates: '日期序数与月份格式',
  days_months: '星期与月份首字母大写拼写',
  letter_spelling: '姓名、街道与邮编字母拼读',
  currency_time: '货币金额与时间格式听写',
  context_cloze: '微语境单复数与冠词预判填空',
  scene_accommodation: '租房与住宿场景核心词',
  scene_travel_transport: '旅游与交通出行场景词',
  scene_leisure_community: '文体场馆与社区活动场景词',
  scene_employment: '求职与志愿服务场景词',
  scene_campus_research: '校园学习与学术研究场景词',
  scene_health_psychology: '医疗健康与心理营养场景词',
  scene_environment_wildlife: '自然生态与环境保护场景词',
  scene_history_architecture: '历史考古与建筑文化场景词',
  scene_science_technology: '科学技术与工程材料场景词',
  scene_business_economics: '商业经济与市场管理场景词',
};

export const READING_TRAP_LABELS: Record<string, string> = {
  comparative_unmentioned: '比较关系未提及（NOT GIVEN 陷阱）',
  comparative_contradiction: '比较级方向反转（FALSE 陷阱）',
  polarity_contradiction: '反义冲突与逻辑极性反转',
  absolute_modifier: '绝对化限定词边界辨析',
  synonym_paraphrase: '高密度学术同义改写定位',
  cause_unmentioned: '强加因果关系（未提及陷阱）',
  consequence_unmentioned: '结果外推过度脑补辨析',
  detail_unmentioned: '局部细节未提及边界判断',
  mechanism_contradiction: '运作机制与原文冲突辨析',
  purpose_unmentioned: '主观目的未提及（防过度推理）',
  reaction_unmentioned: '人物/公众态度未提及辨析',
  scope_unmentioned: '范围偷换与以偏概全陷阱',
  subject_reversal: '动作主客体颠倒辨析',
  trend_contradiction: '增减趋势方向反转辨析',
};

export function humanizePlannerText(text: string): string {
  if (!text) return '';
  let out = text;
  for (const [k, label] of Object.entries(LISTEN_TAG_LABELS)) {
    out = out
      .replaceAll(`『${k}』`, `「${label}」`)
      .replaceAll(`「${k}」`, `「${label}」`)
      .replaceAll(k, label);
  }
  for (const [k, label] of Object.entries(READING_TRAP_LABELS)) {
    out = out
      .replaceAll(`『${k}』`, `「${label}」`)
      .replaceAll(`「${k}」`, `「${label}」`)
      .replaceAll(k, label);
  }
  return out;
}

export async function getAvailableTagInventory() {
  const [listenItems, readItems] = await Promise.all([
    db.listeningItems.toArray(),
    db.readingItems.toArray(),
  ]);

  const listenTagCounts: Record<string, number> = {};
  for (const item of listenItems) {
    for (const tag of item.tags) {
      listenTagCounts[tag] = (listenTagCounts[tag] || 0) + 1;
    }
  }

  const readTrapCounts: Record<string, number> = {};
  for (const item of readItems) {
    readTrapCounts[item.trapType] = (readTrapCounts[item.trapType] || 0) + 1;
  }

  return { listenTagCounts, readTrapCounts, listenItems, readItems };
}

/**
 * Exponential Mistake Decay over last 30 days (`Weight = exp(-ageDays / 7)`).
 */
export async function summarizeMistakeLedger(nowMs: number = Date.now()) {
  const mistakes = await db.mistakeLedger.toArray();
  const counts: Record<LegacyErrorTag, number> & Record<string, number> = {
    plural_omission: 0,
    double_consonant: 0,
    silent_letter: 0,
    vowel_order: 0,
    slow_reflex: 0,
    listening_distractor: 0,
    listening_wordlimit: 0,
    tfng_overinference: 0,
    absolute_modifier: 0,
    subject_reversal: 0,
    reading_anchor_miss: 0,
    synonym_paraphrase: 0,
  };

  const seenSameDayItemTag = new Set<string>();
  let recentEvents = 0;

  for (const m of mistakes) {
    if (m.revokedAt) continue;
    const ageDays = Math.max(0, (nowMs - m.ts) / (24 * 3600 * 1000));
    if (ageDays > 30) continue;
    recentEvents++;
    const weight = Math.exp(-ageDays / 7);
    const dayKey = m.dayKey || getStudyDayKey(new Date(m.ts));

    for (const tag of m.errorTags) {
      const dedupKey = `${dayKey}:${m.itemId}:${tag}`;
      if (seenSameDayItemTag.has(dedupKey)) continue;
      seenSameDayItemTag.add(dedupKey);
      counts[tag] = (counts[tag] || 0) + weight;
    }
  }

  return { totalEvents: recentEvents, counts };
}

function dayIndexFromKey(dayKey: string): number {
  const ms = Date.parse(`${dayKey}T00:00:00Z`);
  if (!Number.isFinite(ms)) return 0;
  return Math.floor(ms / (24 * 3600 * 1000));
}

const IELTS_MODULE_SET = new Set<PlanConfigurableModuleId>(PLAN_IELTS_MODULE_IDS);

const DEFAULT_LISTEN_TAG_ROTATION = [
  'plural',
  'double_consonant',
  'numbers',
  'silent_letter',
] as const;

const DEFAULT_READING_TRAP_ROTATION = [
  'comparative_unmentioned',
  'absolute_modifier',
  'subject_reversal',
  'synonym_paraphrase',
] as const;

export type ThirtyMinTrackSlot = 'foundation' | 'ielts';

/**
 * V8.0 §6.4 Anti-Fragmentation Cross-Day Rotation for 30m Working-Adult Track:
 *   - pureEnglishMode === true -> 100% foundation / immersion rotation (6-slot cycle)
 *   - rehab_55                 -> 4 days foundation : 1 day IELTS light check (cycle 5)
 *   - ielts_65_70              -> 2 days foundation : 3 days IELTS 4-skill rotation (cycle 5)
 *   - mastery_75_plus          -> 1 day foundation : 4 days IELTS deep practice (cycle 5)
 */
export function resolveThirtyMinRotationSlot(params: {
  dayKey: string;
  targetLevel: TargetLevelV8;
  pureEnglishMode: boolean;
  startDayKey?: string;
}): { slot: ThirtyMinTrackSlot; subIndex: number } {
  const rawDayIdx = dayIndexFromKey(params.dayKey);
  const startIdx = params.startDayKey ? dayIndexFromKey(params.startDayKey) : null;
  const dayIdx =
    startIdx !== null && rawDayIdx >= startIdx ? rawDayIdx - startIdx : Math.abs(rawDayIdx);
  const foundationSlotCount = PLAN_FOUNDATION_MODULE_IDS.length;
  const ieltsSlotCount = PLAN_IELTS_MODULE_IDS.length;
  if (params.pureEnglishMode) {
    return { slot: 'foundation', subIndex: dayIdx % foundationSlotCount };
  }
  const mod5 = dayIdx % 5;
  const cycleIdx = Math.floor(dayIdx / 5);
  if (params.targetLevel === 'rehab_55') {
    const ieltsDaysPerCycle = 1;
    const offsetInIeltsDays = mod5 - 4;
    return mod5 < 4
      ? { slot: 'foundation', subIndex: (cycleIdx * 4 + mod5) % foundationSlotCount }
      : {
          slot: 'ielts',
          subIndex: (cycleIdx * ieltsDaysPerCycle + offsetInIeltsDays) % ieltsSlotCount,
        };
  }
  if (params.targetLevel === 'mastery_75_plus') {
    const ieltsDaysPerCycle = 4;
    const offsetInIeltsDays = mod5 - 1;
    return mod5 === 0
      ? { slot: 'foundation', subIndex: cycleIdx % foundationSlotCount }
      : {
          slot: 'ielts',
          subIndex: (cycleIdx * ieltsDaysPerCycle + offsetInIeltsDays) % ieltsSlotCount,
        };
  }
  // Default ielts_65_70: 2 days foundation : 3 days IELTS
  const ieltsDaysPerCycle = 3;
  const offsetInIeltsDays = mod5 - 2;
  return mod5 < 2
    ? { slot: 'foundation', subIndex: (cycleIdx * 2 + mod5) % foundationSlotCount }
    : {
        slot: 'ielts',
        subIndex: (cycleIdx * ieltsDaysPerCycle + offsetInIeltsDays) % ieltsSlotCount,
      };
}

export const FSRS_BACKLOG_OVERLOAD_THRESHOLD = 80;

export const IELTS_ONLY_SPELLING_ATOMS = new Set<string>([
  'atom:clinic:spell_numbers_currency',
  'atom:clinic:spell_dates_days',
  'atom:clinic:spell_letters_postcodes',
]);

export type FoundationClinicAtomGroup =
  | 'phonetics_clinic'
  | 'syntax_tree'
  | 'output_redline'
  | 'spelling_redline'
  | 'l2_grammar_course'
  | 'l2_phonetics_course'
  | 'l2_spelling_course'
  | 'l2_morphology_course'
  | 'l2_paraphrase_course';

export interface NextFoundationClinicChoice {
  atomId: string;
  title: string;
  group: FoundationClinicAtomGroup;
}

export function resolveCanonicalFourStageAtomId(atomId?: string | null): string | undefined {
  if (
    !atomId ||
    atomId === 'atom:clinic:phonetics_minimal_pairs' ||
    atomId.startsWith('atom:root:') ||
    atomId.startsWith('atom:syntax:')
  ) {
    return undefined;
  }
  const unitId = resolveLegacyLessonToUnitId(atomId);
  return unitId ? resolveUnitToAtomId(unitId) : undefined;
}

/**
 * V8.4a / V10 Interleaved Foundation Clinic Scheduler (§2.2 & V10 §3.4):
 * 0) Priority 0: half-finished L2 4-stage mastery unit (`0 < (completedStagesMask & 0b1111) < 0b1111`);
 * 1) Up to 2 foundational starters: L1.1 phonetics (if pureEnglish/rehab/listening < C1) + spine_l1_4;
 * 2) Interleaved loop: alternates 1 syntax/grammar lecture <-> 1 practical clinic (redlines + general spelling + minimal pairs + V10 L2 units);
 * 3) IELTS Section 1 spelling formats ONLY when `!pureEnglishMode` and main queues are cleared;
 * 4) Fallback: least-recently-practiced practical L2 atom.
 */
export function pickNextFoundationClinicStep(
  manifest: V8Manifest | null,
  atomProgressRows: readonly AtomProgressRecord[],
  options: {
    pureEnglishMode: boolean;
    activeTrackId?: BenchmarkTrackId;
    targetLevel: TargetLevelV8;
    catProfile?: UserProfileRecord['catProfile'];
  }
): NextFoundationClinicChoice {
  const progressById = new Map(atomProgressRows.map((a) => [a.atomId, a]));
  const statusMap = new Map(atomProgressRows.map((a) => [a.atomId, a.status]));
  const lastPracticedMap = new Map(atomProgressRows.map((a) => [a.atomId, a.lastPracticedAt || 0]));
  const isOpen = (atomId: string) => {
    const st = statusMap.get(atomId);
    if (st === 'mastered' || st === 'exempt_by_cat') return false;
    const canonical = resolveCanonicalFourStageAtomId(atomId);
    if (canonical && canonical !== atomId && !canonical.startsWith('atom:ielts:')) {
      const cst = statusMap.get(canonical);
      if (cst === 'mastered' || cst === 'exempt_by_cat') return false;
    }
    return true;
  };

  const isIeltsTrack =
    (options.activeTrackId || (options.pureEnglishMode ? 'general' : 'ielts')) === 'ielts';

  const clinicAtoms = (manifest?.clinicAtomRegistry || []).filter(
    (a) =>
      a.domain === 'clinic' &&
      !a.atomId.startsWith('atom:ielts:') &&
      a.group !== 'ielts_strategy_course'
  );
  const byId = new Map(clinicAtoms.map((a) => [a.atomId, a]));

  // Tier 0 (V10 §3.4 P0-02 / P2-01): Prioritize half-finished L2 4-stage units (`0 < mask < 0b1111`)
  const halfFinished = clinicAtoms.filter((a) => {
    if ((options.pureEnglishMode || !isIeltsTrack) && IELTS_ONLY_SPELLING_ATOMS.has(a.atomId)) {
      return false;
    }
    const st = statusMap.get(a.atomId);
    if (st === 'mastered' || st === 'exempt_by_cat') return false;
    const mask = (progressById.get(a.atomId)?.completedStagesMask ?? 0) & 0b1111;
    return mask > 0 && mask < 0b1111;
  });
  if (halfFinished.length > 0) {
    const picked = [...halfFinished].sort(
      (a, b) => (lastPracticedMap.get(b.atomId) || 0) - (lastPracticedMap.get(a.atomId) || 0)
    )[0];
    return {
      atomId: picked.atomId,
      title: picked.title,
      group: picked.group as FoundationClinicAtomGroup,
    };
  }

  // Tier 1: Foundation starters (phonetics L1.1 / P04 -> spine L1.4 / G01)
  const needsPhoneticsStarter =
    options.pureEnglishMode ||
    options.targetLevel === 'rehab_55' ||
    (options.catProfile?.dimLevels.listening ?? 0) < 4;
  const phoneticsL1 =
    byId.get('atom:clinic:phonetics_l1_1') ||
    clinicAtoms.find((a) => a.group === 'l2_phonetics_course');
  if (needsPhoneticsStarter && phoneticsL1 && isOpen(phoneticsL1.atomId)) {
    return {
      atomId: phoneticsL1.atomId,
      title: phoneticsL1.title,
      group: (phoneticsL1.group as FoundationClinicAtomGroup) || 'phonetics_clinic',
    };
  }

  const spineL1_4 =
    byId.get('atom:clinic:spine_l1_4') ||
    clinicAtoms.find((a) => a.group === 'l2_grammar_course');
  const grammarBelowB2 = (options.catProfile?.dimLevels.grammar ?? 0) < 3;
  if (grammarBelowB2 && spineL1_4 && isOpen(spineL1_4.atomId)) {
    return {
      atomId: spineL1_4.atomId,
      title: spineL1_4.title,
      group: (spineL1_4.group as FoundationClinicAtomGroup) || 'syntax_tree',
    };
  }

  // Tier 2: Interleaved main loop (syntax/grammar spine <-> practical clinic / spelling / phonetics)
  const allSpine = clinicAtoms.filter(
    (a) =>
      a.atomId.startsWith('atom:clinic:spine_') ||
      a.group === 'l2_grammar_course'
  );
  const openSpine = allSpine.filter((a) => isOpen(a.atomId));

  const allOutputRedlines = clinicAtoms.filter((a) => a.group === 'output_redline');
  const allGeneralSpelling = clinicAtoms.filter(
    (a) =>
      (a.group === 'spelling_redline' && !IELTS_ONLY_SPELLING_ATOMS.has(a.atomId)) ||
      a.group === 'l2_spelling_course' ||
      a.group === 'l2_phonetics_course'
  );
  const minimalPairsAtom = byId.get('atom:clinic:phonetics_minimal_pairs');
  const allPractical = [
    ...allOutputRedlines,
    ...allGeneralSpelling,
    ...(minimalPairsAtom ? [minimalPairsAtom] : []),
  ];
  const openPractical = allPractical.filter((a) => isOpen(a.atomId));

  if (openSpine.length > 0 || openPractical.length > 0) {
    const masteredSpineCount = allSpine.filter((a) => !isOpen(a.atomId)).length;
    const masteredPracticalCount = allPractical.filter((a) => !isOpen(a.atomId)).length;

    // Parity & self-balancing alternation: after spine_l1_4 (masteredSpine=1, masteredPractical=0), pick practical next
    const preferPractical =
      masteredSpineCount > masteredPracticalCount ||
      (masteredSpineCount === masteredPracticalCount &&
        (masteredSpineCount + masteredPracticalCount) % 2 === 1);

    if (preferPractical && openPractical.length > 0) {
      const picked = openPractical[0];
      return {
        atomId: picked.atomId,
        title: picked.title,
        group: picked.group as FoundationClinicAtomGroup,
      };
    }
    if (openSpine.length > 0) {
      const picked = openSpine[0];
      return {
        atomId: picked.atomId,
        title: picked.title,
        group: (picked.group as FoundationClinicAtomGroup) || 'syntax_tree',
      };
    }
    if (openPractical.length > 0) {
      const picked = openPractical[0];
      return {
        atomId: picked.atomId,
        title: picked.title,
        group: picked.group as FoundationClinicAtomGroup,
      };
    }
  }

  // Tier 3: IELTS-only Section 1 spelling formats (blocked on non-IELTS tracks and in pureEnglishMode)
  if (!options.pureEnglishMode && isIeltsTrack) {
    const openIeltsSpelling = clinicAtoms.find(
      (a) => IELTS_ONLY_SPELLING_ATOMS.has(a.atomId) && isOpen(a.atomId)
    );
    if (openIeltsSpelling) {
      return {
        atomId: openIeltsSpelling.atomId,
        title: openIeltsSpelling.title,
        group: 'spelling_redline',
      };
    }
  }

  // Tier 4: Fallback to least-recently-practiced practical redline or general spelling atom
  const fallbackPool = [...allOutputRedlines, ...allGeneralSpelling, ...allSpine];
  if (fallbackPool.length > 0) {
    const oldest = [...fallbackPool].sort(
      (a, b) => (lastPracticedMap.get(a.atomId) || 0) - (lastPracticedMap.get(b.atomId) || 0)
    )[0];
    return {
      atomId: oldest.atomId,
      title: oldest.title,
      group: oldest.group as FoundationClinicAtomGroup,
    };
  }

  return {
    atomId: 'atom:clinic:spell_double_consonant',
    title: '高频双写辅音：拉丁前缀同化 vs CVC 词尾双写',
    group: 'spelling_redline',
  };
}

export interface BuildDailyPlanOptions {
  manifest?: V8Manifest | null;
  dayKey?: string;
  /** Defaults to true: locks main steps & L1 source for an already-generated dayKey snapshot */
  preserveTodaySnapshot?: boolean;
  /** Explicit user action ("重新生成今日清单") to rebuild today's snapshot from scratch */
  forceRebuild?: boolean;
}

export async function buildOrUpdateDailyPlan(
  aiOverride?: {
    source: 'L1_API' | 'L1_CLIPBOARD';
    payload: AiCoachPlanResponse;
  },
  options?: BuildDailyPlanOptions
): Promise<StudyPlanRecord> {
  const dayKey = options?.dayKey || getStudyDayKey();
  const shouldPreserveSnapshot =
    (options?.preserveTodaySnapshot ?? true) && !options?.forceRebuild && !aiOverride;

  const [
    existingPlan,
    profile,
    dueCards,
    inventory,
    ledger,
    itemProgressRows,
    atomProgressRows,
    weakSignals,
  ] = await Promise.all([
    db.studyPlans.get(dayKey),
    db.profile.get('singleton'),
    db.fsrsCards.where('due').belowOrEqual(Date.now()).toArray(),
    getAvailableTagInventory(),
    summarizeMistakeLedger(),
    db.itemProgress.toArray(),
    db.atomProgress.toArray(),
    computeRealtimeAtomWeakWeights(),
  ]);

  let manifest: V8Manifest | null = options?.manifest ?? null;
  if (!manifest) {
    try {
      manifest = await loadV8Manifest();
    } catch {
      manifest = null;
    }
  }

  const hydratedProfile = hydrateProfileV9Defaults(profile);
  const activeTrackId: BenchmarkTrackId =
    hydratedProfile.activeTrackId || (profile?.pureEnglishMode ? 'general' : 'ielts');
  const activeTrack = getTrackDescriptor(activeTrackId);
  const targetLevel: TargetLevelV8 = hydratedProfile.targetLevel || 'ielts_65_70';
  const pureEnglishMode = activeTrackId === 'general' || Boolean(profile?.pureEnglishMode);
  const dailyMinutes: DailyMinutesV8 = hydratedProfile.dailyMinutes || 30;

  const nextClinic = pickNextFoundationClinicStep(manifest, atomProgressRows, {
    pureEnglishMode,
    activeTrackId,
    targetLevel,
    catProfile: profile?.catProfile,
  });
  const topRemediation = weakSignals.find((s) => s.eligibleForReflow);
  const topRemMeta = topRemediation
    ? manifest?.clinicAtomRegistry.find((a) => a.atomId === topRemediation.atomId)
    : undefined;

  const dueCount = dueCards.length;
  const isBacklogOverloaded = dueCount > FSRS_BACKLOG_OVERLOAD_THRESHOLD;
  const baseNewCardsQuota =
    aiOverride?.payload.newCardsQuota ?? (targetLevel === 'rehab_55' ? 12 : 10);
  const newCardsQuota = isBacklogOverloaded ? 0 : baseNewCardsQuota;
  const normalFsrsMinutes = dailyMinutes <= 30 ? 8 : 15;
  const fsrsMinutes = isBacklogOverloaded
    ? dailyMinutes === 15
      ? 12
      : dailyMinutes === 30
        ? 15
        : 25
    : normalFsrsMinutes;

  const atomProgressMap = new Map(atomProgressRows.map((a) => [a.atomId, a]));
  const nowCheckMs = Date.now();

  const hydrateStageAwareClinicStep = (s: PlaylistStep): PlaylistStep => {
    if (s.module !== 'clinic' || s.isRemediation || !s.atomId) return s;
    const isDirectV10FourStageAtom =
      /^atom:(?:clinic:(?:grammar_g|phonetics_p|spelling_sp)|vocab:(?:morph_m|para_pm))\d\d$/i.test(
        s.atomId
      );
    const canonicalAtomId = resolveCanonicalFourStageAtomId(s.atomId);
    if (!canonicalAtomId) return s;
    const mask =
      ((atomProgressMap.get(canonicalAtomId)?.completedStagesMask ??
        atomProgressMap.get(s.atomId)?.completedStagesMask ??
        0) &
        0b1111);
    if (!isDirectV10FourStageAtom && !(mask > 0 && mask < 0b1111)) {
      return s;
    }
    const stageIdx = firstUnfinishedStage(mask);
    const target = resolveAtomRouteTarget(canonicalAtomId, stageIdx);
    const targetHash = target
      ? target.hash.startsWith('#/foundation/')
        ? `${target.hash}&from=today`
        : target.hash
      : undefined;
    const baseBadge = s.badge.replace(/\s*·\s*Stage\s*[1-4]\s*\/\s*4（约\s*6\s*分钟）/g, '');
    return {
      ...s,
      stepId: buildFlowStepId('clinic', dayKey, {
        atomId: canonicalAtomId,
        stageIndex: stageIdx,
      }),
      stageIndex: stageIdx,
      targetHash,
      badge: `${baseBadge} · Stage ${stageIdx} / 4（约 6 分钟）`,
    };
  };

  const buildFsrsConceptRemediationStep = (): PlaylistStep | null => {
    const candidate = dueCards
      .filter((c) => {
        const route = c.snapshot?.remediationRoute;
        if (!route?.targetHash) return false;
        if (
          pureEnglishMode &&
          (route.targetHash.includes('/benchmark/ielts/') ||
            Boolean(route.atomId?.startsWith('atom:ielts:')))
        ) {
          return false;
        }
        const wrongSignal = Math.max(
          c.lapses ?? 0,
          c.consecutiveWrongCount ?? 0,
          c.totalWrongCount ?? 0
        );
        if (wrongSignal < 2) return false;
        if (route.atomId) {
          const cooldownUntil = atomProgressMap.get(route.atomId)?.cooldownUntil ?? 0;
          if (cooldownUntil > nowCheckMs) return false;
        }
        return true;
      })
      .sort(
        (a, b) =>
          Math.max(b.lapses ?? 0, b.consecutiveWrongCount ?? 0, b.totalWrongCount ?? 0) -
          Math.max(a.lapses ?? 0, a.consecutiveWrongCount ?? 0, a.totalWrongCount ?? 0)
      )[0];

    if (!candidate || !candidate.snapshot.remediationRoute) return null;
    const route = candidate.snapshot.remediationRoute;
    const wrongSignal = Math.max(
      candidate.lapses ?? 0,
      candidate.consecutiveWrongCount ?? 0,
      candidate.totalWrongCount ?? 0
    );
    const stageNo = route.stageIndex ?? 2;
    return {
      stepId: buildFlowStepId('clinic', dayKey, {
        atomId: route.atomId,
        isRemediation: true,
        remediationCardId: candidate.cardId,
      }),
      module: 'clinic',
      badge: '概念回炉 · 5 分钟',
      title: route.labelZh || `概念切片回炉：${route.unitId} Stage ${stageNo} / 4`,
      description: `到期复习卡「${candidate.snapshot.word}」累计答错 ${wrongSignal} 次，建议先花 5 分钟回看 ${route.unitId} 第 ${stageNo} 阶机制切片再继续刷卡。`,
      targetCount: 1,
      atomId: route.atomId,
      stageIndex: stageNo,
      targetHash: route.targetHash,
      estimatedMinutes: 5,
      isRemediation: true,
    };
  };

  const buildRemediationStep = (): PlaylistStep | null => {
    const fsrsRem = buildFsrsConceptRemediationStep();
    if (!topRemediation) return fsrsRem;
    if (topRemediation.atomId === PARAPHRASE_BANK_REFLOW_ATOM_ID) {
      return {
        stepId: buildFlowStepId('paraphrase', dayKey, { isRemediation: true }),
        module: 'paraphrase',
        badge: '精准补漏 · 5 分钟',
        title: '高频同义改写补漏：336 组英英同义替换网',
        description: `近 14 天在 ${topRemediation.distinctItems} 处命中同义替换失分（衰减权 ${topRemediation.decayedWeight}），直奔同义替换网快反补漏（完成后 7 天冷却）。`,
        targetCount: 5,
        atomId: PARAPHRASE_BANK_REFLOW_ATOM_ID,
        estimatedMinutes: 5,
        isRemediation: true,
      };
    }
    if (topRemMeta) {
      const isSyntaxAtom = topRemediation.atomId.startsWith('atom:syntax:');
      const remTarget = !isSyntaxAtom ? resolveAtomRouteTarget(topRemediation.atomId, 2) : null;
      return {
        stepId: buildFlowStepId(isSyntaxAtom ? 'sentences100' : 'clinic', dayKey, {
          atomId: topRemediation.atomId,
          isRemediation: true,
        }),
        module: isSyntaxAtom ? 'sentences100' : 'clinic',
        badge: '精准补漏 · 5 分钟',
        title: isSyntaxAtom
          ? `长难句结构补漏：${topRemMeta.title}`
          : `高频错因补漏：${topRemMeta.title}`,
        description: `近 14 天在 ${topRemediation.distinctItems} 处命中（衰减权 ${topRemediation.decayedWeight}），花 5 分钟顺手扫雷（完成后 7 天冷却）。`,
        targetCount: isSyntaxAtom ? 3 : 6,
        filterTag: isSyntaxAtom ? topRemediation.atomId : undefined,
        atomId: topRemediation.atomId,
        ...(remTarget ? { stageIndex: 2 as const, targetHash: remTarget.hash } : {}),
        estimatedMinutes: 5,
        isRemediation: true,
      };
    }
    return fsrsRem;
  };

  // V9 Daily Snapshot Lock: preserve existing main steps (atomId / itemIds) & L1 source mid-day!
  if (shouldPreserveSnapshot && existingPlan) {
    const effectiveLockedQuota = isBacklogOverloaded ? 0 : existingPlan.newCardsQuota;
    const lockedMainSteps = existingPlan.playlist
      .filter((s) => !s.isRemediation)
      .map((s) =>
        s.module === 'fsrs'
          ? {
              ...s,
              title: isBacklogOverloaded
                ? `优先消化积压复习卡（共 ${dueCount} 张到期 · 暂停新卡建议）`
                : dueCount > 0
                  ? `复习今日到期的 ${dueCount} 张卡片`
                  : `复习本巩固（今日没有积压，建议新卡配额 ${effectiveLockedQuota} 张）`,
              description: isBacklogOverloaded
                ? `当前待复习积压 ${dueCount} 张（超过 ${FSRS_BACKLOG_OVERLOAD_THRESHOLD} 张保护线），已自动扩容复习时长至 ${fsrsMinutes} 分钟并暂停今日新词入库建议。`
                : s.description,
              targetCount: Math.max(dueCount, 10),
              estimatedMinutes: fsrsMinutes,
            }
          : hydrateStageAwareClinicStep(s)
      );
    const liveRemStep = buildRemediationStep();
    const preservedRecord: StudyPlanRecord = {
      ...existingPlan,
      dueLockedCount: dueCount,
      newCardsQuota: effectiveLockedQuota,
      playlist: liveRemStep ? [...lockedMainSteps, liveRemStep] : lockedMainSteps,
      updatedAt: Date.now(),
    };
    await db.studyPlans.put(preservedRecord);
    return preservedRecord;
  }

  const rawDayIdx = dayIndexFromKey(dayKey);
  const dayIdx = Math.abs(rawDayIdx);
  const startDayKey = profile?.firstDayCompletedAt
    ? getStudyDayKey(new Date(profile.firstDayCompletedAt))
    : undefined;
  const startIdx = startDayKey ? dayIndexFromKey(startDayKey) : null;
  const relativeDayIdx = startIdx !== null && rawDayIdx >= startIdx ? rawDayIdx - startIdx : null;
  const effectiveDayIdx = relativeDayIdx ?? dayIdx;

  // Pick targeted listening & reading items for IELTS blocks (rotate cleanly when mistakeLedger is empty)
  const topListenErr = (['plural_omission', 'double_consonant', 'listening_wordlimit'] as ErrorTag[]).sort(
    (a, b) => (ledger.counts[b] || 0) - (ledger.counts[a] || 0)
  )[0];
  const hasListenMistakeData = (ledger.counts[topListenErr] || 0) > 0;
  const fallbackListenTag =
    DEFAULT_LISTEN_TAG_ROTATION[dayIdx % DEFAULT_LISTEN_TAG_ROTATION.length];
  const preferredListenTag =
    aiOverride?.payload.focusListeningTag ||
    (hasListenMistakeData ? ERROR_TAG_TO_LISTENING_TAGS[topListenErr]?.[0] : undefined) ||
    fallbackListenTag;

  const nowMs = Date.now();
  const progressMap = new Map(itemProgressRows.map((r) => [r.itemId, r]));

  const listenPool = inventory.listenTagCounts[preferredListenTag]
    ? inventory.listenItems.filter((item) => item.tags.includes(preferredListenTag))
    : inventory.listenItems;
  const pickedListen = pickItems(
    listenPool.length > 0 ? listenPool : inventory.listenItems,
    progressMap,
    dailyMinutes >= 60 ? 18 : 14,
    nowMs,
    `${dayKey}:listen`
  );

  const topReadErr = (
    [
      'tfng_overinference',
      'absolute_modifier',
      'subject_reversal',
      'reading_anchor_miss',
      'synonym_paraphrase',
    ] as ErrorTag[]
  ).sort((a, b) => (ledger.counts[b] || 0) - (ledger.counts[a] || 0))[0];
  const hasReadMistakeData = (ledger.counts[topReadErr] || 0) > 0;
  const fallbackReadTrap =
    DEFAULT_READING_TRAP_ROTATION[dayIdx % DEFAULT_READING_TRAP_ROTATION.length];
  const preferredReadTrap =
    aiOverride?.payload.focusReadingTrap ||
    (hasReadMistakeData ? ERROR_TAG_TO_READING_TRAPS[topReadErr]?.[0] : undefined) ||
    fallbackReadTrap;
  const readPool = inventory.readTrapCounts[preferredReadTrap]
    ? inventory.readItems.filter((item) => item.trapType === preferredReadTrap)
    : inventory.readItems;
  const pickedRead = pickItems(
    readPool.length > 0 ? readPool : inventory.readItems,
    progressMap,
    dailyMinutes >= 60 ? 4 : 3,
    nowMs,
    `${dayKey}:read`
  );

  // V8.3 / V8.4c progress signals for sentence_builder & immersion_library (zero hardcoded 60 denominator)
  const sbMasteredCount = itemProgressRows.filter(
    (r) => r.module === 'sentence_builder' && r.status === 'mastered'
  ).length;
  const rawSbItemsStat = manifest?.stats?.sentenceBuilderItems;
  const sbTotalItems =
    typeof rawSbItemsStat === 'number' && rawSbItemsStat > 0 ? rawSbItemsStat : 80;
  const rawSbGroupsStat = manifest?.stats?.sentenceBuilderGroups;
  const sbTotalGroups =
    typeof rawSbGroupsStat === 'number' && rawSbGroupsStat > 0
      ? rawSbGroupsStat
      : Math.max(1, Math.ceil(sbTotalItems / 10));
  const sbNextGroupIdx = Math.min(sbTotalGroups, Math.floor(sbMasteredCount / 10) + 1);
  const immersionMasteredCount = itemProgressRows.filter(
    (r) => r.module === 'immersion_library' && r.status === 'mastered'
  ).length;
  const immersionCefrLabel =
    targetLevel === 'rehab_55'
      ? 'A2–B1'
      : targetLevel === 'mastery_75_plus'
        ? 'B2–C1'
        : 'B1–B2';

  // User content-pool preferences: mute + optional pinned main focus (FSRS Step 1 is never mutable)
  const mutedSet = new Set<PlanConfigurableModuleId>(profile?.mutedPlanModules || []);
  const activeFoundationPool = PLAN_FOUNDATION_MODULE_IDS.filter((m) => !mutedSet.has(m));
  const activeIeltsPool = pureEnglishMode
    ? []
    : PLAN_IELTS_MODULE_IDS.filter((m) => !mutedSet.has(m));

  const fallbackPool: readonly PlanConfigurableModuleId[] =
    activeFoundationPool.length > 0
      ? activeFoundationPool
      : activeIeltsPool.length > 0
        ? activeIeltsPool
        : PLAN_FOUNDATION_MODULE_IDS;

  const effectiveFoundationPool: readonly PlanConfigurableModuleId[] =
    activeFoundationPool.length > 0 ? activeFoundationPool : fallbackPool;
  const effectiveIeltsPool: readonly PlanConfigurableModuleId[] = pureEnglishMode
    ? effectiveFoundationPool
    : activeIeltsPool.length > 0
      ? activeIeltsPool
      : effectiveFoundationPool;

  const rawPinned = profile?.pinnedPlanModule;
  const activePinnedModule: PlanConfigurableModuleId | undefined =
    rawPinned &&
    !mutedSet.has(rawPinned) &&
    !(pureEnglishMode && IELTS_MODULE_SET.has(rawPinned))
      ? rawPinned
      : undefined;
  const pinnedStartIdx = profile?.pinnedAtDayKey
    ? Math.abs(dayIndexFromKey(profile.pinnedAtDayKey))
    : 0;
  const usePinnedToday =
    Boolean(activePinnedModule) && Math.abs(dayIdx - pinnedStartIdx) % 2 === 0;

  const catProfile = profile?.catProfile;
  const isHighVocabCat = (catProfile?.dimLevels.vocab ?? 0) >= 3;
  const isCatA2 = Boolean(
    catProfile?.mode === 'cat_assessed' &&
      (catProfile.estimatedBand === '<4.0' ||
        catProfile.estimatedBand === '4.0' ||
        Math.round(
          (catProfile.dimLevels.vocab +
            catProfile.dimLevels.grammar +
            catProfile.dimLevels.listening) /
            3
        ) <= 1)
  );
  const isEarlyRehab = targetLevel === 'rehab_55' || isCatA2;
  const isEarlyRehabFirstTwoDays =
    relativeDayIdx !== null && relativeDayIdx < 2 && isEarlyRehab;

  // Simple 1-time first-week weakestDimension boost when mistakeLedger is still empty
  const weakBoostModule: PlanConfigurableModuleId | undefined = (() => {
    if (ledger.totalEvents > 0) return undefined;
    if (catProfile?.mode !== 'cat_assessed') return undefined;
    if (relativeDayIdx === null || relativeDayIdx < 0 || relativeDayIdx >= 7) return undefined;
    const boostDay = isEarlyRehab ? 2 : 0;
    if (relativeDayIdx !== boostDay) return undefined;
    const dimToModule: Record<AssessmentDimension, PlanConfigurableModuleId> = {
      vocab: 'vocab_screener',
      grammar: 'clinic',
      listening: pureEnglishMode ? 'fausa' : 'listening',
      logic: pureEnglishMode ? 'sentences100' : 'reading',
    };
    const candidate = dimToModule[catProfile.weakestDimension];
    if (!candidate || mutedSet.has(candidate)) return undefined;
    if (pureEnglishMode && IELTS_MODULE_SET.has(candidate)) return undefined;
    return candidate;
  })();

  const makeStepForModule = (mod: PlanConfigurableModuleId, mins: number): PlaylistStep => {
    const withPinnedBadge = (badge: string) =>
      activePinnedModule === mod ? `${badge} · 本周主攻` : badge;

    switch (mod) {
      case 'vocab_screener':
        return {
          stepId: buildFlowStepId('vocab_screener', dayKey),
          module: 'vocab_screener',
          badge: withPinnedBadge(
            isHighVocabCat ? '英语基础 · 高阶搭配与同义替换' : '英语基础 · 分级词库'
          ),
          title: isHighVocabCat
            ? '高阶词库推进（核心短语搭配 + 英英同义替换）'
            : targetLevel === 'rehab_55'
              ? '快速筛词（40 词快速跳过熟词、留下不熟词）'
              : '分级词库核心推进（快速筛词 + 短语搭配）',
          description: isBacklogOverloaded
            ? `当前待复习积压 ${dueCount} 张（> ${FSRS_BACKLOG_OVERLOAD_THRESHOLD} 张），今日已暂停新卡入库建议，仅建议快筛标记熟词不新增卡片。`
            : isHighVocabCat
              ? `词汇摸底已达 B2+，跳过基础词，优先推进高阶词表、核心短语搭配与同义替换辨析（今日新卡建议配额 ${newCardsQuota} 张）。`
              : `认识的词直接跳过不占复习配额，不熟的词加入复习本按遗忘曲线排期（今日新卡建议配额 ${newCardsQuota} 张）。`,
          targetCount: isHighVocabCat ? 30 : 40,
          estimatedMinutes: mins,
        };
      case 'clinic': {
        const isPhoneticsL1 =
          nextClinic.atomId === 'atom:clinic:phonetics_l1_1' ||
          nextClinic.group === 'l2_phonetics_course';
        const isMinimalPairs = nextClinic.atomId === 'atom:clinic:phonetics_minimal_pairs';
        const isSpine =
          nextClinic.atomId.startsWith('atom:clinic:spine_') ||
          nextClinic.group === 'syntax_tree' ||
          nextClinic.group === 'l2_grammar_course';
        const isMorphOrPara =
          nextClinic.group === 'l2_morphology_course' ||
          nextClinic.group === 'l2_paraphrase_course';
        const badgeLabel = isPhoneticsL1
          ? '英语基础 · 真实语流微课'
          : isMinimalPairs
            ? '英语基础 · 易混音辨听'
            : isSpine
              ? '英语基础 · 语法骨架微课'
              : isMorphOrPara
                ? '英语基础 · 构词与改写母课'
                : nextClinic.group === 'output_redline'
                  ? '英语基础 · 中式表达纠错'
                  : '英语基础 · 高频拼写规律';
        const stepTitle = isPhoneticsL1
          ? `语流微课：${nextClinic.title}`
          : isMinimalPairs
            ? `辨音专练：${nextClinic.title}`
            : isSpine
              ? `骨架微课：${nextClinic.title}`
              : `专项练习：${nextClinic.title}`;
        const stepDesc = isPhoneticsL1
          ? '按四阶渐进掌握真实语流连读弱读规律与听辨自测，完课自动沉淀巩固卡。'
          : isMinimalPairs
            ? '完成 10 组高频易混音辨听练习（共 14 组达标），打通元音/辅音听觉区分。'
            : isSpine
              ? '按四阶闭环精学句子骨架机制与错因诊断训练，完课自动沉淀三变式巩固卡至复习本。'
              : '先看要点机制切片 + 针对性阶梯练习题，完课自动保存要点巩固卡到复习本。';
        const targetCount =
          nextClinic.atomId === 'atom:clinic:phonetics_l1_1'
            ? 3
            : isMinimalPairs
              ? 10
              : nextClinic.atomId.startsWith('atom:clinic:spine_')
                ? 3
                : nextClinic.group === 'output_redline'
                  ? 7
                  : 8;
        return hydrateStageAwareClinicStep({
          stepId: buildFlowStepId('clinic', dayKey, nextClinic.atomId),
          module: 'clinic',
          badge: withPinnedBadge(badgeLabel),
          title: stepTitle,
          description: stepDesc,
          targetCount,
          atomId: nextClinic.atomId,
          estimatedMinutes: mins,
        });
      }
      case 'sentences100':
        return {
          stepId: buildFlowStepId('sentences100', dayKey),
          module: 'sentences100',
          badge: withPinnedBadge('英语基础 · 100 句长难句拆解'),
          title: '长难句拆解与遮原句回译（5 句精练）',
          description: '先划主干、剥离介词括号，再遮住原句汉译英回译巩固动词结构。',
          targetCount: 5,
          estimatedMinutes: mins,
        };
      case 'sentence_builder':
        return {
          stepId: buildFlowStepId('sentence_builder', dayKey),
          module: 'sentence_builder',
          badge: withPinnedBadge('英语基础 · 核心微造句'),
          title:
            sbMasteredCount > 0
              ? `核心微造句第 ${sbNextGroupIdx} 组 · 10 句主动造句（已练成 ${sbMasteredCount} 句 / 共 ${sbTotalItems} 句）`
              : `核心微造句第 ${sbNextGroupIdx} 组 · 10 句主动造句`,
          description: '看中文语境自己写出完整英文句，对照核心动词与句型支架修正表达，强化主动输出。',
          targetCount: 10,
          estimatedMinutes: mins,
        };
      case 'immersion_library':
        return {
          stepId: buildFlowStepId('immersion_library', dayKey),
          module: 'immersion_library',
          badge: withPinnedBadge('英语基础 · 精选精读库'),
          title:
            immersionMasteredCount > 0
              ? `推荐 ${immersionCefrLabel} 短文精听精读（已精读 ${immersionMasteredCount} 篇）`
              : `推荐 ${immersionCefrLabel} 短文精听精读（1 篇入库精读）`,
          description: `按当前目标档位推荐 ${immersionCefrLabel} 难度真实短文，边听边读点词查义并一键收入复习本。`,
          targetCount: 1,
          estimatedMinutes: mins,
        };
      case 'fausa':
        return {
          stepId: buildFlowStepId('fausa', dayKey),
          module: 'fausa',
          badge: withPinnedBadge('英语基础 · 真实语境输入'),
          title: '《走遍美国》情景剧场精听与跟读（1 幕）',
          description: '在真实生活对话中吸收连读弱读与高频地道口语表达。',
          targetCount: 1,
          estimatedMinutes: mins,
        };
      case 'listening': {
        const skillLabel =
          activeTrack.skills.find((s) => s.skillId === 'listening')?.labelZh || '听力';
        return {
          stepId: buildFlowStepId('listening', dayKey),
          module: 'listening',
          badge: withPinnedBadge(`${activeTrack.navLabelZh} · ${skillLabel}`),
          title:
            activeTrackId === 'general'
              ? '多场景生活与会议精听抓取'
              : `语境听写练习（${LISTEN_TAG_LABELS[preferredListenTag] || '高频必拼词'}）`,
          description:
            activeTrackId === 'general'
              ? '在真实对话与汇报语流中训练核心信息捕捉与弱读辨听。'
              : activeTrackId === 'cet4' || activeTrackId === 'cet6'
                ? '结合语境精听与核心高频词辨析，稳拿新闻/长对话/篇章关键事实分。'
                : '三档进阶听写 + 真题型练习，稳稳拿住单复数与双写等易错分。',
          targetCount: pickedListen.length || 14,
          filterTag: preferredListenTag,
          itemIds: activeTrackId === 'ielts' ? pickedListen.map((i) => i.itemId) : [],
          estimatedMinutes: mins,
        };
      }
      case 'reading': {
        const skillLabel =
          activeTrack.skills.find((s) => s.skillId === 'reading')?.labelZh || '阅读';
        return {
          stepId: buildFlowStepId('reading', dayKey),
          module: 'reading',
          badge: withPinnedBadge(`${activeTrack.navLabelZh} · ${skillLabel}`),
          title:
            activeTrackId === 'cet4' || activeTrackId === 'cet6'
              ? `长篇定位与仔细阅读证据句实战（${pickedRead.length || 3} 篇）`
              : activeTrackId === 'general'
                ? `纪实短文证据定位与深度理解（${pickedRead.length || 3} 篇）`
                : `证据句定位与 TFNG 实战（${pickedRead.length || 3} 篇）`,
          description:
            activeTrackId === 'ielts'
              ? '先点原文证据句再判 TRUE/FALSE/NOT GIVEN，杜绝脑补丢分。'
              : '先定位原文关键证据句与同义改写锚点，再核对题目逻辑边界。',
          targetCount: pickedRead.length || 3,
          filterTag: preferredReadTrap,
          itemIds: activeTrackId === 'ielts' ? pickedRead.map((i) => i.itemId) : [],
          estimatedMinutes: mins,
        };
      }
      case 'writing': {
        const skillLabel =
          activeTrack.skills.find((s) => s.skillId === 'writing')?.labelZh || '写作';
        const mode: 'task1' | 'task2' =
          aiOverride?.payload.recommendedOutputMode === 'writing_task2'
            ? 'task2'
            : aiOverride?.payload.recommendedOutputMode === 'writing_task1'
              ? 'task1'
              : dayIdx % 2 === 0
                ? 'task1'
                : 'task2';
        return {
          stepId: buildFlowStepId('writing', dayKey),
          module: 'writing',
          badge: withPinnedBadge(`${activeTrack.navLabelZh} · ${skillLabel}`),
          title:
            activeTrackId === 'general'
              ? '职场沟通与结构化表达写作 + 逐句修改'
              : activeTrackId === 'cet4'
                ? '四级应用文/提纲作文精练 + 逐句改写闭环'
                : activeTrackId === 'cet6'
                  ? '六级议论/哲理评论写作 + 逐句改写闭环'
                  : mode === 'task2'
                    ? '大作文范文挖空复原 + 初稿修改对比'
                    : '小作文 Overview 精练 + 本地检查',
          description: '本地语法检查 + 逐句修改对比，写了就改才提分。',
          targetCount: 1,
          filterTag: mode,
          estimatedMinutes: mins,
        };
      }
      case 'speaking': {
        const skillLabel =
          activeTrack.skills.find((s) => s.skillId === 'speaking')?.labelZh || '口语';
        return {
          stepId: buildFlowStepId('speaking', dayKey),
          module: 'speaking',
          badge: withPinnedBadge(`${activeTrack.navLabelZh} · ${skillLabel}`),
          title:
            activeTrackId === 'general'
              ? '2 分钟观点汇报与情景沟通录音自检'
              : activeTrackId === 'cet4' || activeTrackId === 'cet6'
                ? '主题陈述与问答录音连贯度检查'
                : 'Part 1~3 录音连贯表达与语速停顿检查',
          description: '完成 1 组主题录音并回听检查时态准确度与真实发声停顿指标。',
          targetCount: 1,
          estimatedMinutes: mins,
        };
      }
    }
  };

  const playlist: PlaylistStep[] = [];

  // Step 1: Always FSRS memory review (locked due queue, auto-expands when dueCount > 80)
  playlist.push({
    stepId: buildFlowStepId('fsrs', dayKey),
    module: 'fsrs',
    badge: isBacklogOverloaded ? '记忆复习 · 积压扩容' : '记忆复习',
    title: isBacklogOverloaded
      ? `优先消化积压复习卡（共 ${dueCount} 张到期 · 暂停新卡建议）`
      : dueCount > 0
        ? `复习今日到期的 ${dueCount} 张卡片`
        : `复习本巩固（今日没有积压，建议新卡配额 ${newCardsQuota} 张）`,
    description: isBacklogOverloaded
      ? `当前待复习积压 ${dueCount} 张（超过 ${FSRS_BACKLOG_OVERLOAD_THRESHOLD} 张保护线），系统已自动扩容复习时长至 ${fsrsMinutes} 分钟并暂停今日新卡入库建议。`
      : `按遗忘曲线优先复习今日到期的单词、短语搭配与语法要点卡（今日新卡建议配额 ${newCardsQuota} 张）。`,
    targetCount: Math.max(dueCount, 10),
    estimatedMinutes: fsrsMinutes,
  });

  const usedModules = new Set<PlanConfigurableModuleId>();
  const pickFromPool = (
    pool: readonly PlanConfigurableModuleId[],
    index: number,
    exclude: ReadonlySet<PlanConfigurableModuleId>
  ): PlanConfigurableModuleId | undefined => {
    if (pool.length === 0) return undefined;
    const len = pool.length;
    for (let offset = 0; offset < len; offset++) {
      const candidate = pool[(index + offset) % len];
      if (!exclude.has(candidate)) return candidate;
    }
    return undefined;
  };

  const extendLastMainStep = (extraMins: number) => {
    if (playlist.length > 1) {
      playlist[playlist.length - 1] = {
        ...playlist[playlist.length - 1],
        estimatedMinutes: playlist[playlist.length - 1].estimatedMinutes + extraMins,
      };
    }
  };

  const pushMainStep = (mod: PlanConfigurableModuleId, mins: number) => {
    if (usedModules.has(mod)) {
      extendLastMainStep(mins);
      return;
    }
    usedModules.add(mod);
    playlist.push(makeStepForModule(mod, mins));
  };

  // Strict §6.4 Anti-Fragmentation Block Assembly
  const rotationTargetLevel: TargetLevelV8 = isEarlyRehabFirstTwoDays ? 'rehab_55' : targetLevel;
  const rotation = resolveThirtyMinRotationSlot({
    dayKey,
    targetLevel: rotationTargetLevel,
    pureEnglishMode,
    startDayKey,
  });

  // Day 0 guard for rehab_55 / CAT A2: never schedule writing or sentences100 on Day 0 when alternatives exist
  const guardDay0Pool = (
    pool: readonly PlanConfigurableModuleId[]
  ): readonly PlanConfigurableModuleId[] => {
    if (!isEarlyRehabFirstTwoDays || relativeDayIdx !== 0) return pool;
    const safe = pool.filter((m) => m !== 'writing' && m !== 'sentences100');
    return safe.length > 0 ? safe : pool;
  };

  // Independent staggered indices for 60m / 90m tracks (breaks gcd(6, 4)=2 fixed-pairing deadlock)
  const foundationCycleSpan = Math.max(1, effectiveFoundationPool.length);
  const foundationDayIdx = effectiveDayIdx;
  const ieltsStaggerShift = Math.floor(effectiveDayIdx / foundationCycleSpan);
  const ielts60Idx = effectiveDayIdx + ieltsStaggerShift;
  const ielts90Idx = effectiveDayIdx * 2 + ieltsStaggerShift;

  const priorityModule = usePinnedToday ? activePinnedModule : weakBoostModule;
  const rawSafeFoundation = guardDay0Pool(effectiveFoundationPool);
  const nonVocabFoundation = rawSafeFoundation.filter((m) => m !== 'vocab_screener');
  const safeFoundationPool =
    isBacklogOverloaded &&
    activePinnedModule !== 'vocab_screener' &&
    nonVocabFoundation.length > 0
      ? nonVocabFoundation
      : rawSafeFoundation;
  const safeIeltsPool = guardDay0Pool(effectiveIeltsPool);

  if (dailyMinutes === 15) {
    // 15m minimal keep-alive: 8m FSRS + 7m screener/clinic (or pinned/boosted focus)
    if (priorityModule) {
      pushMainStep(priorityModule, 7);
    } else {
      const keepAlivePool = (['vocab_screener', 'clinic'] as const).filter(
        (m) => !mutedSet.has(m)
      );
      const pool15 = keepAlivePool.length > 0 ? keepAlivePool : safeFoundationPool;
      pushMainStep(pool15[rotation.subIndex % pool15.length], 7);
    }
  } else if (dailyMinutes === 30) {
    // 30m flagship working-adult track: 8~10m FSRS + ONE solid 20m cognitive block (cross-day rotation!)
    if (priorityModule) {
      pushMainStep(priorityModule, 20);
    } else {
      const pool30 = rotation.slot === 'foundation' ? safeFoundationPool : safeIeltsPool;
      pushMainStep(pool30[rotation.subIndex % pool30.length], 20);
    }
  } else if (dailyMinutes === 60) {
    // 60m standard dual-track: 15m FSRS + 20m Foundation + 25m IELTS (or Immersion in pureEnglishMode)
    const pureSecondIdx = foundationDayIdx + 2 + ieltsStaggerShift;
    if (priorityModule) {
      if (pureEnglishMode) {
        pushMainStep(priorityModule, 20);
        const second = pickFromPool(safeFoundationPool, pureSecondIdx, usedModules);
        if (second) pushMainStep(second, 25);
        else extendLastMainStep(25);
      } else if (IELTS_MODULE_SET.has(priorityModule)) {
        const first = pickFromPool(
          safeFoundationPool,
          foundationDayIdx,
          new Set<PlanConfigurableModuleId>([priorityModule])
        );
        if (first) pushMainStep(first, 20);
        pushMainStep(priorityModule, first ? 25 : 45);
      } else {
        pushMainStep(priorityModule, 20);
        const second = pickFromPool(safeIeltsPool, ielts60Idx, usedModules);
        if (second) pushMainStep(second, 25);
        else extendLastMainStep(25);
      }
    } else {
      const first = pickFromPool(safeFoundationPool, foundationDayIdx, usedModules);
      if (first) pushMainStep(first, 20);
      const secondPool = pureEnglishMode ? safeFoundationPool : safeIeltsPool;
      const secondIdx = pureEnglishMode ? pureSecondIdx : ielts60Idx;
      const second = pickFromPool(secondPool, secondIdx, usedModules);
      if (second) pushMainStep(second, 25);
      else extendLastMainStep(25);
    }
  } else {
    // 90m sprint track: 15m FSRS + 15m Foundation/Remediation + 60m Dual IELTS/Immersion
    const pureSecondIdx = foundationDayIdx + 2 + ieltsStaggerShift;
    const pureThirdIdx = foundationDayIdx + 4 + ieltsStaggerShift;
    if (priorityModule) {
      if (pureEnglishMode) {
        const first = pickFromPool(
          safeFoundationPool,
          foundationDayIdx,
          new Set<PlanConfigurableModuleId>([priorityModule])
        );
        if (first) pushMainStep(first, 15);
        pushMainStep(priorityModule, first ? 30 : 45);
        const third = pickFromPool(safeFoundationPool, pureThirdIdx, usedModules);
        if (third) pushMainStep(third, 30);
        else extendLastMainStep(30);
      } else if (IELTS_MODULE_SET.has(priorityModule)) {
        const first = pickFromPool(
          safeFoundationPool,
          foundationDayIdx,
          new Set<PlanConfigurableModuleId>([priorityModule])
        );
        if (first) pushMainStep(first, 15);
        pushMainStep(priorityModule, first ? 30 : 45);
        const third = pickFromPool(safeIeltsPool, ielts90Idx + 1, usedModules);
        if (third) pushMainStep(third, 30);
        else extendLastMainStep(30);
      } else {
        pushMainStep(priorityModule, 15);
        const second = pickFromPool(safeIeltsPool, ielts90Idx, usedModules);
        if (second) pushMainStep(second, 30);
        else extendLastMainStep(30);
        const third = pickFromPool(safeIeltsPool, ielts90Idx + 1, usedModules);
        if (third) pushMainStep(third, 30);
        else extendLastMainStep(30);
      }
    } else {
      const first = pickFromPool(safeFoundationPool, foundationDayIdx, usedModules);
      if (first) pushMainStep(first, 15);
      if (pureEnglishMode) {
        const second = pickFromPool(safeFoundationPool, pureSecondIdx, usedModules);
        if (second) pushMainStep(second, 30);
        else extendLastMainStep(30);
        const third = pickFromPool(safeFoundationPool, pureThirdIdx, usedModules);
        if (third) pushMainStep(third, 30);
        else extendLastMainStep(30);
      } else {
        const second = pickFromPool(safeIeltsPool, ielts90Idx, usedModules);
        if (second) pushMainStep(second, 30);
        else extendLastMainStep(30);
        const third = pickFromPool(safeIeltsPool, ielts90Idx + 1, usedModules);
        if (third) pushMainStep(third, 30);
        else extendLastMainStep(30);
      }
    }
  }

  // Optional non-intrusive <=5m remediation chip (max 1/day, never crowds out the 20m main block on 30m track)
  const remediationStep = buildRemediationStep();
  if (remediationStep) {
    playlist.push(remediationStep);
  }

  const targetTitleMap: Record<TargetLevelV8, string> = {
    rehab_55: '英语基础恢复档',
    ielts_65_70: '雅思 6.5~7.0 目标档',
    mastery_75_plus: '7.5+ 高分与原版精通档',
  };

  const enrolledScore = hydratedProfile.enrolledTracks?.[activeTrackId]?.targetScoreLabel;
  const trackHeaderLabel =
    activeTrackId === 'ielts'
      ? targetTitleMap[targetLevel]
      : `${activeTrack.navLabelZh}（${activeTrack.formatTargetScore(
          enrolledScore || (activeTrackId === 'general' ? hydratedProfile.baseCefr || 'B2' : '425')
        )}）`;

  const primaryMainStep = playlist.find((s) => s.module !== 'fsrs' && !s.isRemediation);
  const actualThirtyMinSlotLabel =
    primaryMainStep && IELTS_MODULE_SET.has(primaryMainStep.module as PlanConfigurableModuleId)
      ? activeTrack.navLabelZh
      : '英语基础';

  const headline =
    aiOverride?.payload.encouragementHeadline ||
    (activeTrackId === 'general' || pureEnglishMode
      ? `${trackHeaderLabel} · 今日 ${dailyMinutes} 分钟专注基础提升与真实输入`
      : dailyMinutes === 30
        ? `${trackHeaderLabel} · 30 分钟整块推进（今日轮换：${actualThirtyMinSlotLabel}）`
        : `${trackHeaderLabel} · 今日 ${dailyMinutes} 分钟基础 × ${activeTrack.navLabelZh}双推进`);

  const summary =
    aiOverride?.payload.encouragementSummary ||
    (dailyMinutes === 30
      ? '每次保持 15 分钟以上整块学习：先清理今日到期复习卡，再专注完成 1 项 20 分钟核心练习，不拆成碎片任务。'
      : '保持 75% 以上真实听读与表达练习，每完成一节专项练习都会自动保存 1~2 张巩固卡到复习本。');

  const record: StudyPlanRecord = {
    dayKey,
    source: aiOverride?.source || 'L0_LOCAL',
    version: Date.now(),
    headline,
    summary,
    dueLockedCount: dueCount,
    newCardsQuota,
    playlist,
    updatedAt: Date.now(),
  };

  await db.studyPlans.put(record);
  return record;
}
