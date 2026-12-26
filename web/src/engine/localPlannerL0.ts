import { db, getStudyDayKey, loadCurriculumManifestV6 } from '../db/db';
import type {
  ArenaJumpModule,
  CurriculumManifestV6,
  LessonIndexEntry,
  StageId,
} from '../types/curriculum';
import type {
  AiCoachPlanResponse,
  ErrorTag,
  ItemProgressRecord,
  PlaylistStep,
  StudyPlanRecord,
} from '../types/pack';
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
    out = out.replaceAll(`『${k}』`, `「${label}」`).replaceAll(`「${k}」`, `「${label}」`).replaceAll(k, label);
  }
  for (const [k, label] of Object.entries(READING_TRAP_LABELS)) {
    out = out.replaceAll(`『${k}』`, `「${label}」`).replaceAll(`「${k}」`, `「${label}」`).replaceAll(k, label);
  }
  return out;
}

const ARENA_HOMEWORK_TITLES: Record<NonNullable<ArenaJumpModule>, string> = {
  listening: '听力专项盲打达标（≥15 词且正确率 ≥80%）',
  reading: '阅读真题证据句定位（≥2 篇定位与判断全对）',
  writing_task1: '小作文图表写作达标（≥150 词并完成二稿改写闭环）',
  writing_task2: '大作文论证写作达标（≥250 词并完成二稿改写闭环）',
  speaking: '口语三段连贯录音（每段达 ≥60% 建议时长）',
  paraphrase: '同义替换快反单元（单组正确率 ≥80%）',
  sentences100: '百句长难句拆解回译（累计 ≥5 句回译通关）',
  fsrs_review: '本课核心词汇卡片全部复习达良好及以上',
  cambridge: '全真限时套题模考错题回流',
};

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
 * C3: Exponential Mistake Decay over last 30 days
 * - Weight = exp(-ageDays / 7)
 * - Events older than 30 days are ignored
 * - Multiple errors on the same item + same dayKey + same tag count only ONCE
 */
export async function summarizeMistakeLedger(nowMs: number = Date.now()) {
  const mistakes = await db.mistakeLedger.toArray();
  const counts: Record<ErrorTag, number> = {
    plural_omission: 0,
    double_consonant: 0,
    vowel_order: 0,
    slow_reflex: 0,
    listening_distractor: 0,
    listening_wordlimit: 0,
    tfng_overinference: 0,
    reading_anchor_miss: 0,
  };

  const seenSameDayItemTag = new Set<string>();
  let recentEvents = 0;

  for (const m of mistakes) {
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

export function chooseListeningTagWithRotation(params: {
  availableTags: Record<string, number>;
  decayedCounts: Record<ErrorTag, number>;
  weakestDimension?: string;
  recent3DaysTags: readonly string[];
  aiPreferredTag?: string;
  dayKey: string;
}): { tag: string; reason: string } {
  const validTags = Object.entries(params.availableTags)
    .filter(([, cnt]) => cnt > 0)
    .map(([t]) => t)
    .sort();

  if (validTags.length === 0) {
    return { tag: 'plural_trap', reason: '夯实高频听力核心词拼写与单复数预判' };
  }

  const scores = new Map<string, { score: number; topErrTag?: ErrorTag }>();
  for (const t of validTags) scores.set(t, { score: 0.1 });

  for (const [errTag, w] of Object.entries(params.decayedCounts) as Array<[ErrorTag, number]>) {
    if (w <= 0) continue;
    const mappedList = ERROR_TAG_TO_LISTENING_TAGS[errTag] || [];
    mappedList.forEach((mapped, mIdx) => {
      if (!scores.has(mapped)) return;
      const cur = scores.get(mapped)!;
      const mult = mIdx === 0 ? 1.0 : 0.45;
      const nextScore = cur.score + w * mult;
      scores.set(mapped, {
        score: nextScore,
        topErrTag: !cur.topErrTag || w > (params.decayedCounts[cur.topErrTag] || 0) ? errTag : cur.topErrTag,
      });
    });
  }

  if (params.weakestDimension === 'listening' && scores.has('double_consonant')) {
    const cur = scores.get('double_consonant')!;
    scores.set('double_consonant', { ...cur, score: cur.score + 0.35 });
  }
  if (params.aiPreferredTag && scores.has(params.aiPreferredTag)) {
    const cur = scores.get(params.aiPreferredTag)!;
    scores.set(params.aiPreferredTag, { ...cur, score: cur.score + 1.5 });
  }

  // Day-seeded small tie-breaker so zero-mistake days rotate across all available tags!
  validTags.forEach((t, idx) => {
    const dayOffset =
      (params.dayKey.split('-').reduce((s, part) => s + Number(part), 0) + idx) % validTags.length;
    const cur = scores.get(t)!;
    scores.set(t, { ...cur, score: cur.score + dayOffset * 0.01 });
  });

  const ranked = [...scores.entries()].sort((a, b) => b[1].score - a[1].score);
  let chosen = ranked[0][0];
  let chosenMeta = ranked[0][1];

  // C3: If the top tag was already picked for 3 consecutive days, force switch to 2nd highest!
  if (
    ranked.length >= 2 &&
    params.recent3DaysTags.length >= 3 &&
    params.recent3DaysTags.slice(0, 3).every((t) => t === chosen)
  ) {
    chosen = ranked[1][0];
    chosenMeta = ranked[1][1];
    return {
      tag: chosen,
      reason: `连续 3 天强化同一考点后自动轮换至「${LISTEN_TAG_LABELS[chosen] || chosen}」，保持全场景听觉敏锐度`,
    };
  }

  if (chosenMeta.topErrTag && params.decayedCounts[chosenMeta.topErrTag] >= 0.5) {
    return {
      tag: chosen,
      reason: `针对近 30 天高频失误（权重 ${(params.decayedCounts[chosenMeta.topErrTag]).toFixed(1)}）定向强化`,
    };
  }

  return {
    tag: chosen,
    reason: `按薄弱维度与题库轮换策略派发「${LISTEN_TAG_LABELS[chosen] || chosen}」`,
  };
}

export function chooseReadingTrapWeighted(params: {
  availableTraps: Record<string, number>;
  decayedCounts: Record<ErrorTag, number>;
  weakestDimension?: string;
  aiPreferredTrap?: string;
  dayKey: string;
}): { trap: string; reason: string } {
  const validTraps = Object.entries(params.availableTraps)
    .filter(([, cnt]) => cnt > 0)
    .map(([t]) => t)
    .sort();

  if (validTraps.length === 0) {
    return { trap: 'synonym_paraphrase', reason: '训练学术阅读证据句定位与同义改写' };
  }

  const scores = new Map<string, number>();
  validTraps.forEach((t, idx) => {
    const dayRotate =
      (params.dayKey.split('-').reduce((s, part) => s * 31 + Number(part), 0) + idx) %
      validTraps.length;
    scores.set(t, 0.2 + dayRotate * 0.15);
  });

  for (const [errTag, w] of Object.entries(params.decayedCounts) as Array<[ErrorTag, number]>) {
    if (w <= 0) continue;
    for (const trap of ERROR_TAG_TO_READING_TRAPS[errTag] || []) {
      if (scores.has(trap)) {
        scores.set(trap, (scores.get(trap) || 0) + w);
      }
    }
  }

  if (params.weakestDimension === 'logic' && scores.has('comparative_unmentioned')) {
    scores.set('comparative_unmentioned', (scores.get('comparative_unmentioned') || 0) + 0.3);
  }
  if (params.aiPreferredTrap && scores.has(params.aiPreferredTrap)) {
    scores.set(params.aiPreferredTrap, (scores.get(params.aiPreferredTrap) || 0) + 1.5);
  }

  const ranked = [...scores.entries()].sort((a, b) => b[1] - a[1]);
  const chosen = ranked[0][0];
  const reason =
    params.decayedCounts.tfng_overinference >= 0.5
      ? `近期在 TFNG 过度推理上累计失误（衰减权重 ${params.decayedCounts.tfng_overinference.toFixed(1)}），优先加练零脑补定位`
      : `覆盖全部阅读题库篇目，轮换攻克「${READING_TRAP_LABELS[chosen] || chosen}」`;
  return { trap: chosen, reason };
}

/**
 * C4: Least-recently-completed output task selection across writing_task1, writing_task2, speaking
 */
export function chooseLeastRecentOutputMode(params: {
  allowedModes: ReadonlyArray<'writing_task1' | 'writing_task2' | 'speaking'>;
  lastTask1At: number;
  lastTask2At: number;
  lastSpeakingAt: number;
  existingTodayChoice?: 'writing_task1' | 'writing_task2' | 'speaking';
  aiOverrideChoice?: 'writing_task1' | 'writing_task2' | 'speaking';
}): 'writing_task1' | 'writing_task2' | 'speaking' {
  const allowed = params.allowedModes.length > 0 ? params.allowedModes : (['writing_task1', 'writing_task2', 'speaking'] as const);
  if (params.aiOverrideChoice && allowed.includes(params.aiOverrideChoice)) {
    return params.aiOverrideChoice;
  }
  if (params.existingTodayChoice && allowed.includes(params.existingTodayChoice)) {
    return params.existingTodayChoice;
  }

  const lastAtMap: Record<'writing_task1' | 'writing_task2' | 'speaking', number> = {
    writing_task1: params.lastTask1At,
    writing_task2: params.lastTask2At,
    speaking: params.lastSpeakingAt,
  };

  const sorted = [...allowed].sort((a, b) => lastAtMap[a] - lastAtMap[b]);
  return sorted[0];
}

async function tryGetManifest(explicit?: CurriculumManifestV6): Promise<CurriculumManifestV6 | null> {
  if (explicit) return explicit;
  try {
    return await loadCurriculumManifestV6();
  } catch {
    return null;
  }
}

export const STAGE_ORDER: StageId[] = [
  'stage_1',
  'stage_2',
  'stage_3',
  'stage_4',
  'stage_5',
  'stage_6',
];

export function resolveEffectiveEntryStage(
  roadmap?: { entryStageId?: StageId; pendingExemptStageIds?: StageId[] } | null
): StageId {
  const pendingExempt = roadmap?.pendingExemptStageIds || [];
  if (pendingExempt.length > 0) {
    return [...pendingExempt].sort(
      (a, b) => STAGE_ORDER.indexOf(a) - STAGE_ORDER.indexOf(b)
    )[0];
  }
  return roadmap?.entryStageId || 'stage_1';
}

export function resolveNextMainLesson(params: {
  lessonIndex: readonly LessonIndexEntry[];
  lessonProgressRows: readonly { lessonId: string; status: 'completed' | 'in_progress' }[];
  roadmap?: {
    entryStageId?: StageId;
    exemptStageIds?: StageId[];
    pendingExemptStageIds?: StageId[];
  } | null;
}): {
  effectiveEntryStage: StageId;
  inProgressLesson: LessonIndexEntry | undefined;
  nextMainLesson: LessonIndexEntry | undefined;
} {
  const confirmedExempt = new Set<StageId>(params.roadmap?.exemptStageIds || []);
  const effectiveEntryStage = resolveEffectiveEntryStage(params.roadmap);
  const entryOrderIdx = STAGE_ORDER.indexOf(effectiveEntryStage);
  const lpMap = new Map(params.lessonProgressRows.map((r) => [r.lessonId, r]));
  const sortedIndex = [...params.lessonIndex].sort((a, b) => a.order - b.order);

  const inProgressLesson = sortedIndex.find((l) => {
    if (confirmedExempt.has(l.stageId)) return false;
    if (STAGE_ORDER.indexOf(l.stageId) < entryOrderIdx) return false;
    const p = lpMap.get(l.lessonId);
    return p?.status === 'in_progress';
  });

  const nextMainLesson =
    inProgressLesson ??
    sortedIndex.find((l) => {
      if (confirmedExempt.has(l.stageId)) return false;
      if (STAGE_ORDER.indexOf(l.stageId) < entryOrderIdx) return false;
      return lpMap.get(l.lessonId)?.status !== 'completed';
    });

  return { effectiveEntryStage, inProgressLesson, nextMainLesson };
}

export async function buildOrUpdateDailyPlan(
  aiOverride?: {
    source: 'L1_API' | 'L1_CLIPBOARD';
    payload: AiCoachPlanResponse;
  },
  options?: {
    now?: Date;
    manifest?: CurriculumManifestV6;
  }
): Promise<StudyPlanRecord> {
  const now = options?.now ?? new Date();
  const nowMs = now.getTime();
  const dayKey = getStudyDayKey(now);

  const [
    profile,
    dueCards,
    inventory,
    ledger,
    existingPlan,
    allPlans,
    lessonProgressRows,
    itemProgressRows,
    writingDrafts,
    speakingTakes,
    manifest,
  ] = await Promise.all([
    db.profile.get('singleton'),
    db.fsrsCards.where('due').belowOrEqual(nowMs).toArray(),
    getAvailableTagInventory(),
    summarizeMistakeLedger(nowMs),
    db.studyPlans.get(dayKey),
    db.studyPlans.toArray(),
    db.lessonProgress.toArray(),
    db.itemProgress.toArray(),
    db.writingDrafts.toArray(),
    db.speakingTakes.toArray(),
    tryGetManifest(options?.manifest),
  ]);

  const dailyMinutes = profile?.roadmap?.dailyMinutes ?? 60;
  const dueLockedCount = dueCards.length;
  const defaultNewByBand =
    profile?.targetPreset === '6.0' ? 5 : profile?.targetPreset === '7.0+' ? 10 : 8;
  const requestedNew = aiOverride ? aiOverride.payload.newCardsQuota : defaultNewByBand;
  const newCardsQuota =
    dueLockedCount > 45 ? 0 : Math.max(0, Math.min(10, Math.round(requestedNew)));

  const progressMap = new Map<string, ItemProgressRecord>();
  for (const r of itemProgressRows) progressMap.set(r.itemId, r);

  // Recent 3 days listening tags (excluding today) for C3 forced rotation
  const priorPlans = allPlans
    .filter((p) => p.dayKey < dayKey)
    .sort((a, b) => (b.dayKey > a.dayKey ? 1 : -1))
    .slice(0, 3);
  const recent3DaysTags = priorPlans
    .map((p) => p.playlist.find((s) => s.module === 'listening' && !s.lessonId)?.filterTag || '')
    .filter(Boolean);

  const listenChoice = chooseListeningTagWithRotation({
    availableTags: inventory.listenTagCounts,
    decayedCounts: ledger.counts,
    weakestDimension: profile?.roadmap?.weakestDimension,
    recent3DaysTags,
    aiPreferredTag: aiOverride?.payload.focusListeningTag,
    dayKey,
  });

  const readChoice = chooseReadingTrapWeighted({
    availableTraps: inventory.readTrapCounts,
    decayedCounts: ledger.counts,
    weakestDimension: profile?.roadmap?.weakestDimension,
    aiPreferredTrap: aiOverride?.payload.focusReadingTrap,
    dayKey,
  });

  // Determine current stage & main lesson from lessonProgress + roadmap (C1)
  const pendingExempt = profile?.roadmap?.pendingExemptStageIds || [];
  const lessonIndex: LessonIndexEntry[] = manifest?.lessonIndex
    ? [...manifest.lessonIndex].sort((a, b) => a.order - b.order)
    : [];
  const { effectiveEntryStage, inProgressLesson, nextMainLesson } = resolveNextMainLesson({
    lessonIndex,
    lessonProgressRows,
    roadmap: profile?.roadmap,
  });

  const activeStageId: StageId = nextMainLesson?.stageId ?? effectiveEntryStage;

  // Recent 2★ (< 3★) lesson needing 3★ homework attribution (C1 #3 & B5)
  const recentTwoStarProg = [...lessonProgressRows]
    .filter((r) => r.status === 'completed' && r.stars === 2)
    .sort((a, b) => b.updatedAt - a.updatedAt)[0];
  const twoStarLessonMeta = recentTwoStarProg
    ? lessonIndex.find((l) => l.lessonId === recentTwoStarProg.lessonId)
    : undefined;
  const twoStarArenaMod =
    recentTwoStarProg?.arenaJumpModule ?? twoStarLessonMeta?.arenaJumpModule ?? null;

  const playlist: PlaylistStep[] = [];

  // ==================== 1. FSRS Due Review ====================
  const dueConceptCount = dueCards.filter(
    (c) => c.cardType === 'concept' || c.snapshot.cardKind === 'concept'
  ).length;
  const fsrsMinutes = Math.min(
    Math.round(dailyMinutes * 0.25),
    Math.max(5, Math.ceil(Math.max(8, dueLockedCount) * 0.35))
  );
  const conceptPart = dueConceptCount > 0 ? `（含 ${dueConceptCount} 个要点）` : '';
  playlist.push({
    stepId: 'step_fsrs',
    module: 'fsrs',
    badge: '1 · 记忆唤醒',
    title: `复习 ${dueLockedCount} 张卡${conceptPart}${
      newCardsQuota > 0 ? ` · 新卡配额 ${newCardsQuota}` : ' · 防雪崩暂停新卡'
    }`,
    description: '词汇拼写盲敲与课程要点快问快答混合提取，自动重排遗忘间隔',
    reason:
      dueLockedCount > 45
        ? `当前到期卡片 ${dueLockedCount} 张（>45），已自动暂停新卡以保护复习节奏`
        : `优先清空今日 ${dueLockedCount} 张到期记忆卡片，锁住前期学习成果`,
    targetCount: Math.max(5, dueLockedCount),
    estimatedMinutes: fsrsMinutes,
  });

  // ==================== 2. Main Curriculum Lesson OR Pending Exemption Quiz ====================
  const mainLessonMinutes = dailyMinutes === 30 ? 25 - fsrsMinutes + 5 : 25;
  if (pendingExempt.length > 0) {
    const firstPendingStage = [...pendingExempt].sort(
      (a, b) => STAGE_ORDER.indexOf(a) - STAGE_ORDER.indexOf(b)
    )[0];
    const stNum = firstPendingStage.replace('stage_', '');
    playlist.push({
      stepId: `step_exempt_${firstPendingStage}`,
      module: 'exemption_quiz',
      stageId: firstPendingStage,
      badge: '2 · 免修验证小测',
      title: `第 ${stNum} 阶免修资格实战抽检（每课随机 1 题 · ≥80% 正式免修）`,
      description: '通过独立抽检确认无基础语法或听写盲区后，正式跳过本阶直达后续主线',
      reason: `定级测评推荐免修第 ${stNum} 阶，完成本次抽检即可正式生效`,
      targetCount: 1,
      estimatedMinutes: Math.max(15, mainLessonMinutes),
    });
  } else if (nextMainLesson) {
    const isResuming = Boolean(inProgressLesson && inProgressLesson.lessonId === nextMainLesson.lessonId);
    playlist.push({
      stepId: `lesson_${nextMainLesson.lessonId}`,
      module: 'lesson',
      stageId: nextMainLesson.stageId,
      lessonId: nextMainLesson.lessonId,
      badge: isResuming ? '2 · 继续主线课' : '2 · 今日主线课',
      title: `${nextMainLesson.lessonId} ${nextMainLesson.title}`,
      description: nextMainLesson.subtitle,
      reason: isResuming
        ? `继续上次未学完的 ${nextMainLesson.lessonId} 步骤进度`
        : `按六阶路线推进当前第一节未达 1★ 的主线课`,
      targetCount: 1,
      estimatedMinutes: Math.max(20, mainLessonMinutes),
    });
  } else {
    // Fallback when manifest isn't loaded or all 60 lessons completed: pick unseen listening items
    const lisPool = inventory.listenItems.filter((x) => x.tags.includes(listenChoice.tag));
    const pickedLis = pickItems(
      lisPool.length > 0 ? lisPool : inventory.listenItems,
      progressMap,
      15,
      nowMs,
      `${dayKey}:lis_fallback`
    );
    playlist.push({
      stepId: 'step_listening_core',
      module: 'listening',
      badge: '2 · 听写巩固',
      title: `${LISTEN_TAG_LABELS[listenChoice.tag] || '核心听写训练'} (15 词)`,
      description: '原速盲打与首键反应测速，拼错即刻原音纠偏',
      reason: listenChoice.reason,
      targetCount: 15,
      filterTag: listenChoice.tag,
      itemIds: pickedLis.map((x) => x.itemId),
      estimatedMinutes: Math.max(18, mainLessonMinutes),
    });
  }

  // Helper to build a Reading step with C2 pickItems across all passages (preferring weighted trap first!)
  const buildReadingStep = (stepId: string, badge: string, minutes: number, lessonId?: string): PlaylistStep => {
    const trapPool = inventory.readItems.filter((p) => p.trapType === readChoice.trap);
    const otherPool = inventory.readItems.filter((p) => p.trapType !== readChoice.trap);
    const pickedPrimary = pickItems(trapPool, progressMap, 2, nowMs, `${dayKey}:read_p:${stepId}`);
    const pickedIds = new Set(pickedPrimary.map((x) => x.itemId));
    const remainingPool = [...trapPool, ...otherPool].filter((x) => !pickedIds.has(x.itemId));
    const pickedRest = pickItems(
      remainingPool,
      progressMap,
      Math.max(1, 3 - pickedPrimary.length),
      nowMs,
      `${dayKey}:read_r:${stepId}`
    );
    const finalItems = [...pickedPrimary, ...pickedRest];

    return {
      stepId,
      module: 'reading',
      lessonId,
      badge,
      title: `学术阅读证据定位与 ${READING_TRAP_LABELS[readChoice.trap] || '真伪判断'} (${Math.max(2, finalItems.length)} 篇)`,
      description: '先划选原文证据句再判逻辑极性，优先抽取未做过与隔天错题篇目',
      reason: lessonId
        ? `归属 ${lessonId} 的三星课后实操（达标自动点亮第 3 颗星）`
        : readChoice.reason,
      targetCount: Math.max(2, finalItems.length),
      filterTag: readChoice.trap,
      itemIds: finalItems.map((x) => x.itemId),
      estimatedMinutes: minutes,
    };
  };

  // Helper to build a Listening step with C2 pickItems
  const buildListeningStep = (stepId: string, badge: string, minutes: number, lessonId?: string): PlaylistStep => {
    const tagPool = inventory.listenItems.filter((x) => x.tags.includes(listenChoice.tag));
    const picked = pickItems(
      tagPool.length >= 5 ? tagPool : inventory.listenItems,
      progressMap,
      15,
      nowMs,
      `${dayKey}:lis:${stepId}`
    );
    return {
      stepId,
      module: 'listening',
      lessonId,
      badge,
      title: `${LISTEN_TAG_LABELS[listenChoice.tag] || '真题语境精听盲打'} (15 词)`,
      description: '逐词听音盲打，优先覆盖未练新词与距今 ≥2 天的历史错词',
      reason: lessonId
        ? `归属 ${lessonId} 的三星课后实操（≥15 词且正确率 ≥80% 自动点亮 3★）`
        : listenChoice.reason,
      targetCount: 15,
      filterTag: listenChoice.tag,
      itemIds: picked.map((x) => x.itemId),
      estimatedMinutes: minutes,
    };
  };

  // ==================== 3. 60+ Min Tier: Recent 2★ Lesson Homework (or Stage Practice) ====================
  if (dailyMinutes >= 60) {
    const step3Minutes = 25;
    if (recentTwoStarProg && twoStarArenaMod && twoStarArenaMod !== 'cambridge') {
      const lid = recentTwoStarProg.lessonId;
      if (twoStarArenaMod === 'listening') {
        playlist.push(buildListeningStep(`hw_${lid}`, `3 · ${lid} 三星作业`, step3Minutes, lid));
      } else if (twoStarArenaMod === 'reading') {
        playlist.push(buildReadingStep(`hw_${lid}`, `3 · ${lid} 三星作业`, step3Minutes, lid));
      } else {
        const mappedMod: PlaylistStep['module'] =
          twoStarArenaMod === 'fsrs_review'
            ? 'fsrs'
            : twoStarArenaMod === 'writing_task1' || twoStarArenaMod === 'writing_task2'
              ? 'writing'
              : twoStarArenaMod;
        playlist.push({
          stepId: `hw_${lid}`,
          module: mappedMod,
          lessonId: lid,
          filterTag:
            twoStarArenaMod === 'writing_task2'
              ? 'task2'
              : twoStarArenaMod === 'writing_task1'
                ? 'task1'
                : undefined,
          badge: `3 · ${lid} 三星作业`,
          title: `${lid} 课后巩固：${ARENA_HOMEWORK_TITLES[twoStarArenaMod]}`,
          description: twoStarLessonMeta?.star3Homework || '完成归属本课的专项训练，系统自动核验点亮 3★',
          reason: `${lid} 已获 2★，完成本次归属练习即可自动升级为 3★ 能运用`,
          targetCount: 1,
          estimatedMinutes: step3Minutes,
        });
      }
    } else if (activeStageId === 'stage_1' || activeStageId === 'stage_2' || activeStageId === 'stage_4') {
      playlist.push(buildListeningStep('step_listening', '3 · 阶段专项精听', step3Minutes));
    } else {
      playlist.push(buildReadingStep('step_reading', '3 · 阶段专项阅读', step3Minutes));
    }
  }

  // ==================== 4. 90+ Min Tier: Stage-Specific Deliberate Practice & Output Rotation (C1 & C4) ====================
  if (dailyMinutes >= 90) {
    const usedSoFar = playlist.reduce((s, x) => s + x.estimatedMinutes, 0);
    const remainingBudget = Math.max(20, dailyMinutes - usedSoFar);

    if (activeStageId === 'stage_1' || activeStageId === 'stage_2') {
      // C1 Table: Stages 1~2 dispatch Listening + 100 Sentences (NEVER Task 2 or Speaking Part 2/3!)
      const hasListening = playlist.some((s) => s.module === 'listening');
      if (!hasListening) {
        const half = Math.floor(remainingBudget / 2);
        playlist.push(buildListeningStep('step_stage_listening', '4 · 基础听写强化', half));
        playlist.push({
          stepId: 'step_stage_s100',
          module: 'sentences100',
          badge: '5 · 百句主干拆解',
          title: '百句长难句主干透视与双模回译 (5 句)',
          description: '把复合句缩成主谓宾核心骨架，再用语块或键盘回译造句',
          reason: '第 1~2 阶聚焦词句筑基，暂不派发大作文与长独白，集中打通句法地基',
          targetCount: 5,
          estimatedMinutes: remainingBudget - half,
        });
      } else {
        playlist.push({
          stepId: 'step_stage_s100',
          module: 'sentences100',
          badge: '4 · 百句主干拆解',
          title: '百句长难句主干透视与双模回译 (5 句)',
          description: '把复合句缩成主谓宾核心骨架，再用语块或键盘回译造句',
          reason: '第 1~2 阶聚焦词句筑基，集中攻克复合句结构与听写反应',
          targetCount: 5,
          estimatedMinutes: remainingBudget,
        });
      }
    } else if (activeStageId === 'stage_3') {
      const hasReading = playlist.some((s) => s.module === 'reading');
      const half = Math.floor(remainingBudget / 2);
      if (!hasReading) {
        playlist.push(buildReadingStep('step_stage_reading', '4 · 阅读定位轮换', half));
        playlist.push({
          stepId: 'step_stage_para',
          module: 'paraphrase',
          badge: '5 · 同义替换快反',
          title: '学术阅读英英同义替换快反配对 (1 单元)',
          description: '训练题干与原文高频词性转换、上下义与反义否定快反',
          reason: '第 3 阶专项突破阅读平行定位与英英同义改写敏感度',
          targetCount: 1,
          estimatedMinutes: remainingBudget - half,
        });
      } else {
        playlist.push({
          stepId: 'step_stage_para',
          module: 'paraphrase',
          badge: '4 · 同义替换快反',
          title: '学术阅读英英同义替换快反配对 (1 单元)',
          description: '训练题干与原文高频词性转换、上下义与反义否定快反',
          reason: '第 3 阶专项突破阅读同义改写识别速度',
          targetCount: 1,
          estimatedMinutes: remainingBudget,
        });
      }
    } else if (activeStageId === 'stage_4') {
      const hasListening = playlist.some((s) => s.module === 'listening');
      if (!hasListening) {
        playlist.push(buildListeningStep('step_stage4_listening', '4 · 听力进阶突破', remainingBudget));
      } else {
        playlist.push(buildReadingStep('step_stage4_reading', '4 · 阅读保持手感', remainingBudget));
      }
    } else {
      // Stages 5 & 6: Least-Recently-Completed Output Rotation across writing_task1, writing_task2, speaking (C4)
      const lastTask1At = writingDrafts
        .filter((d) => d.taskType === 'task1')
        .reduce((mx, d) => Math.max(mx, d.updatedAt), 0);
      const lastTask2At = writingDrafts
        .filter((d) => d.taskType === 'task2')
        .reduce((mx, d) => Math.max(mx, d.updatedAt), 0);
      const lastSpeakingAt = speakingTakes
        .filter((t) => !t.topicId.includes('#d'))
        .reduce((mx, t) => Math.max(mx, t.recordedAt), 0);

      const prevOutputStep = existingPlan?.playlist.find((s) => s.stepId === 'step_output');
      const existingTodayChoice: 'writing_task1' | 'writing_task2' | 'speaking' | undefined =
        prevOutputStep?.module === 'speaking'
          ? 'speaking'
          : prevOutputStep?.module === 'writing'
            ? prevOutputStep.filterTag === 'task2'
              ? 'writing_task2'
              : 'writing_task1'
            : undefined;

      const allowedModes: Array<'writing_task1' | 'writing_task2' | 'speaking'> =
        activeStageId === 'stage_5'
          ? ['writing_task1', 'writing_task2', 'speaking']
          : ['writing_task1', 'writing_task2', 'speaking'];

      const outputMode = chooseLeastRecentOutputMode({
        allowedModes,
        lastTask1At,
        lastTask2At,
        lastSpeakingAt,
        existingTodayChoice,
        aiOverrideChoice: aiOverride?.payload.recommendedOutputMode,
      });

      const needExtraReading =
        activeStageId === 'stage_6' && !playlist.some((s) => s.module === 'reading');
      const outMinutes = needExtraReading ? Math.floor(remainingBudget * 0.55) : remainingBudget;

      if (needExtraReading) {
        playlist.push(
          buildReadingStep('step_stage6_reading', '4 · 阅读限时保持', remainingBudget - outMinutes)
        );
      }

      if (outputMode === 'speaking') {
        playlist.push({
          stepId: 'step_output',
          module: 'speaking',
          badge: `${playlist.length + 1} · 口语输出轮换`,
          title: '口语 1 分钟关键词提纲 + Part 2 & Part 3 连贯模考录音',
          description: '到时自动停止录音，支持起点录音与最新录音并排回听对比',
          reason: '在大小作文与口语三项输出中，你距离上次口语完整录音间隔最久，优先排入',
          targetCount: 1,
          estimatedMinutes: outMinutes,
        });
      } else {
        const isTask2 = outputMode === 'writing_task2';
        playlist.push({
          stepId: 'step_output',
          module: 'writing',
          filterTag: isTask2 ? 'task2' : 'task1',
          badge: `${playlist.length + 1} · 写作输出轮换`,
          title: isTask2
            ? '大作文 (Task 2) 四段式逻辑链与词伙产出训练'
            : '小作文 (Task 1) 图表总体趋势与极值对比训练',
          description: '内置纯本地词数、目标词伙、连接词与句长方差自检，可选网页 AI 四维精批',
          reason: isTask2
            ? '在三项输出训练中，大作文 (Task 2) 距上次练习最久，今日轮换强化'
            : '在三项输出训练中，小作文 (Task 1) 距上次练习最久，今日轮换强化',
          targetCount: 1,
          estimatedMinutes: outMinutes,
        });
      }
    }
  }

  // Normalize total estimatedMinutes to stay strictly within ±15% of dailyMinutes (C1 line 445)
  const rawTotal = playlist.reduce((s, x) => s + x.estimatedMinutes, 0);
  if (rawTotal > 0 && (rawTotal < dailyMinutes * 0.88 || rawTotal > dailyMinutes * 1.12)) {
    const diff = dailyMinutes - rawTotal;
    const last = playlist[playlist.length - 1];
    last.estimatedMinutes = Math.max(5, last.estimatedMinutes + diff);
  }

  const headline =
    aiOverride?.payload.encouragementHeadline ||
    `今日 ${dailyMinutes} 分钟专属清单 · 第 ${activeStageId.replace('stage_', '')} 阶主线推进`;

  const summary =
    aiOverride?.payload.encouragementSummary ||
    '每项任务均基于你的当前课程进度、遗忘曲线到期量与近 30 天衰减错因权重动态生成。';

  const plan: StudyPlanRecord = {
    dayKey,
    source: aiOverride ? aiOverride.source : 'L0_LOCAL',
    version: (existingPlan?.version || 0) + 1,
    headline,
    summary,
    dueLockedCount,
    newCardsQuota,
    playlist,
    updatedAt: nowMs,
  };

  await db.studyPlans.put(plan);
  return plan;
}
