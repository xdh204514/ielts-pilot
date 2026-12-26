import {
  computeRealtimeAtomWeakWeights,
  db,
  getStudyDayKey,
  loadV8Manifest,
  PARAPHRASE_BANK_REFLOW_ATOM_ID,
} from '../db/db';
import type {
  AiCoachPlanResponse,
  ErrorTag,
  PlaylistStep,
  StudyPlanRecord,
} from '../types/pack';
import type { DailyMinutesV8, TargetLevelV8, V8Manifest } from '../types/v8';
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
  const counts: Record<ErrorTag, number> = {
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

export type ThirtyMinTrackSlot = 'foundation' | 'ielts';

/**
 * V8.0 §6.4 Anti-Fragmentation Cross-Day Rotation for 30m Working-Adult Track:
 *   - pureEnglishMode === true -> 100% foundation / immersion rotation
 *   - rehab_55                 -> 4 days foundation : 1 day IELTS light check (cycle 5)
 *   - ielts_65_70              -> 2 days foundation : 3 days IELTS 4-skill rotation (cycle 5)
 *   - mastery_75_plus          -> 1 day foundation : 4 days IELTS deep practice (cycle 5)
 */
export function resolveThirtyMinRotationSlot(params: {
  dayKey: string;
  targetLevel: TargetLevelV8;
  pureEnglishMode: boolean;
}): { slot: ThirtyMinTrackSlot; subIndex: number } {
  const dayIdx = Math.abs(dayIndexFromKey(params.dayKey));
  if (params.pureEnglishMode) {
    return { slot: 'foundation', subIndex: dayIdx % 4 };
  }
  const mod5 = dayIdx % 5;
  if (params.targetLevel === 'rehab_55') {
    return mod5 < 4
      ? { slot: 'foundation', subIndex: mod5 }
      : { slot: 'ielts', subIndex: Math.floor(dayIdx / 5) % 4 };
  }
  if (params.targetLevel === 'mastery_75_plus') {
    return mod5 === 0
      ? { slot: 'foundation', subIndex: Math.floor(dayIdx / 5) % 3 }
      : { slot: 'ielts', subIndex: (dayIdx + mod5) % 4 };
  }
  // Default ielts_65_70: 2 days foundation : 3 days IELTS
  return mod5 < 2
    ? { slot: 'foundation', subIndex: mod5 }
    : { slot: 'ielts', subIndex: (dayIdx + mod5) % 4 };
}

function pickNextUnmasteredClinicAtom(
  manifest: V8Manifest | null,
  statusMap: Map<string, string>
): { atomId: string; title: string } {
  const atoms = (manifest?.clinicAtomRegistry || []).filter(
    (a) => a.domain === 'clinic' && a.group !== 'syntax_tree'
  );
  const next = atoms.find((a) => {
    const st = statusMap.get(a.atomId);
    return st !== 'mastered' && st !== 'exempt_by_cat';
  });
  if (next) return { atomId: next.atomId, title: next.title };
  return {
    atomId: 'atom:clinic:spell_double_consonant',
    title: '高频双写辅音：拉丁前缀同化 vs CVC 词尾双写',
  };
}

export async function buildOrUpdateDailyPlan(
  aiOverride?: {
    source: 'L1_API' | 'L1_CLIPBOARD';
    payload: AiCoachPlanResponse;
  },
  options?: { manifest?: V8Manifest | null; dayKey?: string }
): Promise<StudyPlanRecord> {
  const dayKey = options?.dayKey || getStudyDayKey();
  const [profile, dueCards, inventory, ledger, itemProgressRows, atomProgressRows, weakSignals] =
    await Promise.all([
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

  const targetLevel: TargetLevelV8 = profile?.targetLevel || 'ielts_65_70';
  const pureEnglishMode = Boolean(profile?.pureEnglishMode);
  const dailyMinutes: DailyMinutesV8 = profile?.dailyMinutes || 30;

  const atomStatusMap = new Map(atomProgressRows.map((a) => [a.atomId, a.status]));
  const nextClinic = pickNextUnmasteredClinicAtom(manifest, atomStatusMap);
  const topRemediation = weakSignals.find((s) => s.eligibleForReflow);
  const topRemMeta = topRemediation
    ? manifest?.clinicAtomRegistry.find((a) => a.atomId === topRemediation.atomId)
    : undefined;

  const dueCount = dueCards.length;
  const newCardsQuota = aiOverride?.payload.newCardsQuota ?? (targetLevel === 'rehab_55' ? 12 : 10);

  // Pick targeted listening & reading items for IELTS blocks
  const topListenErr = (['plural_omission', 'double_consonant', 'listening_wordlimit'] as ErrorTag[]).sort(
    (a, b) => (ledger.counts[b] || 0) - (ledger.counts[a] || 0)
  )[0];
  const preferredListenTag =
    aiOverride?.payload.focusListeningTag ||
    ERROR_TAG_TO_LISTENING_TAGS[topListenErr]?.[0] ||
    'double_consonant';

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

  const preferredReadTrap =
    aiOverride?.payload.focusReadingTrap ||
    ERROR_TAG_TO_READING_TRAPS.tfng_overinference?.[0] ||
    'comparative_unmentioned';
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

  const makeFoundationBlock = (subIndex: number, mins: number): PlaylistStep => {
    const slot = subIndex % 4;
    if (slot === 0) {
      return {
        stepId: `step_vocab_screen_${dayKey}`,
        module: 'vocab_screener',
        badge: '英语基础 · 词汇阶梯',
        title:
          targetLevel === 'rehab_55'
            ? '30 秒快筛唤醒器（筛出 1 组 40 词真遗忘缺口）'
            : '词汇阶梯核心推进（快筛 + 高频词伙）',
        description: '利用成人再学习加速效应：秒认直接跳过不占配额，模糊词精准入 FSRS 队列。',
        targetCount: 40,
        estimatedMinutes: mins,
      };
    }
    if (slot === 1) {
      return {
        stepId: `step_clinic_${dayKey}`,
        module: 'clinic',
        badge: '英语基础 · 听辨与句法诊所',
        title: `微诊所通关：${nextClinic.title}`,
        description: '1 屏图解 + 6~8 道靶向练 + 自动沉淀 1~2 张 FSRS 巩固卡。',
        targetCount: 8,
        atomId: nextClinic.atomId,
        estimatedMinutes: mins,
      };
    }
    if (slot === 2) {
      return {
        stepId: `step_sentences100_${dayKey}`,
        module: 'sentences100',
        badge: '英语基础 · 百句剥壳树',
        title: '长难句剥壳与遮原句回译（5 句精练）',
        description: '先划主干、剥离介词括号，再遮住原句汉译英回译巩固动词结构。',
        targetCount: 5,
        estimatedMinutes: mins,
      };
    }
    return {
      stepId: `step_fausa_${dayKey}`,
      module: 'fausa',
      badge: '英语基础 · 真实语境输入',
      title: '《走遍美国》情景剧场精听与跟读（1 幕）',
      description: '在真实生活对话中吸收连读弱读与高频地道口语表达。',
      targetCount: 1,
      estimatedMinutes: mins,
    };
  };

  const makeIeltsBlock = (subIndex: number, mins: number): PlaylistStep => {
    const skillSlot = subIndex % 4;
    if (skillSlot === 0) {
      return {
        stepId: `step_ielts_listen_${dayKey}`,
        module: 'listening',
        badge: '雅思实战 · 听力工坊',
        title: `微语境精听盲打（${LISTEN_TAG_LABELS[preferredListenTag] || '高频必拼词'}）`,
        description: '三档爬坡听写 + 真题型互动题，守住单复数与双写得分红线。',
        targetCount: pickedListen.length || 14,
        filterTag: preferredListenTag,
        itemIds: pickedListen.map((i) => i.itemId),
        estimatedMinutes: mins,
      };
    }
    if (skillSlot === 1) {
      return {
        stepId: `step_ielts_read_${dayKey}`,
        module: 'reading',
        badge: '雅思实战 · 阅读工坊',
        title: `证据句定位与 TFNG 实战（${pickedRead.length || 3} 篇）`,
        description: '先点原文证据句再判 TRUE/FALSE/NOT GIVEN，杜绝脑补丢分。',
        targetCount: pickedRead.length || 3,
        filterTag: preferredReadTrap,
        itemIds: pickedRead.map((i) => i.itemId),
        estimatedMinutes: mins,
      };
    }
    if (skillSlot === 2) {
      const mode = aiOverride?.payload.recommendedOutputMode === 'writing_task2' ? 'task2' : 'task1';
      return {
        stepId: `step_ielts_write_${dayKey}`,
        module: 'writing',
        badge: '雅思实战 · 写作工坊',
        title: mode === 'task2' ? '大作文范文 Dictogloss + v1→v2 改写' : '小作文 Overview 精练 + 本地体检',
        description: '本地 Harper 语法排雷 + 逐句改写闭环，拒绝只写不改。',
        targetCount: 1,
        filterTag: mode,
        estimatedMinutes: mins,
      };
    }
    return {
      stepId: `step_ielts_speak_${dayKey}`,
      module: 'speaking',
      badge: '雅思实战 · 口语工坊',
      title: 'Part 1~3 录音连贯输出与停顿率体检',
      description: '完成 1 组母题录音并回听检查过去时态与语速停顿指标。',
      targetCount: 1,
      estimatedMinutes: mins,
    };
  };

  const playlist: PlaylistStep[] = [];
  const fsrsMinutes = dailyMinutes <= 30 ? 8 : 15;

  // Step 1: Always FSRS memory review (locked due queue)
  playlist.push({
    stepId: `step_fsrs_${dayKey}`,
    module: 'fsrs',
    badge: '记忆巩固 · FSRS',
    title:
      dueCount > 0
        ? `复习今日到期的 ${dueCount} 张卡片`
        : '词汇牌组巩固（今日零积压，可顺手加新词）',
    description: '间隔重复优先清理到期词汇、词伙与诊所规则巩固卡。',
    targetCount: Math.max(dueCount, 10),
    estimatedMinutes: fsrsMinutes,
  });

  // Strict §6.4 Anti-Fragmentation Block Assembly
  const rotation = resolveThirtyMinRotationSlot({ dayKey, targetLevel, pureEnglishMode });

  if (dailyMinutes === 15) {
    // 15m minimal keep-alive: 8m FSRS + 7m screener/clinic
    playlist.push(makeFoundationBlock(rotation.subIndex % 2, 7));
  } else if (dailyMinutes === 30) {
    // 30m flagship working-adult track: 8~10m FSRS + ONE solid 20m cognitive block (cross-day rotation!)
    playlist.push(
      rotation.slot === 'foundation'
        ? makeFoundationBlock(rotation.subIndex, 20)
        : makeIeltsBlock(rotation.subIndex, 20)
    );
  } else if (dailyMinutes === 60) {
    // 60m standard dual-track: 15m FSRS + 20m Foundation + 25m IELTS (or Immersion in pureEnglishMode)
    playlist.push(makeFoundationBlock(rotation.subIndex, 20));
    playlist.push(
      pureEnglishMode
        ? makeFoundationBlock((rotation.subIndex + 2) % 4, 25)
        : makeIeltsBlock(rotation.subIndex, 25)
    );
  } else {
    // 90m sprint track: 15m FSRS + 15m Foundation/Remediation + 60m Dual IELTS/Immersion
    playlist.push(makeFoundationBlock(rotation.subIndex, 15));
    if (pureEnglishMode) {
      playlist.push(makeFoundationBlock((rotation.subIndex + 2) % 4, 30));
      playlist.push(makeFoundationBlock((rotation.subIndex + 3) % 4, 30));
    } else {
      playlist.push(makeIeltsBlock(rotation.subIndex, 30));
      playlist.push(makeIeltsBlock((rotation.subIndex + 1) % 4, 30));
    }
  }

  // Optional non-intrusive <=5m remediation chip (max 1/day, never crowds out the 20m main block on 30m track)
  if (topRemediation) {
    if (topRemediation.atomId === PARAPHRASE_BANK_REFLOW_ATOM_ID) {
      playlist.push({
        stepId: `step_remediation_${dayKey}`,
        module: 'paraphrase',
        badge: '精准补漏 · 5 分钟',
        title: '高频同义改写补漏：336 组英英同义替换网',
        description: `近 14 天在 ${topRemediation.distinctItems} 处命中同义替换失分（衰减权 ${topRemediation.decayedWeight}），直奔同义替换网快反补漏（完成后 7 天冷却）。`,
        targetCount: 5,
        atomId: PARAPHRASE_BANK_REFLOW_ATOM_ID,
        estimatedMinutes: 5,
        isRemediation: true,
      });
    } else if (topRemMeta) {
      const isSyntaxAtom = topRemediation.atomId.startsWith('atom:syntax:');
      playlist.push({
        stepId: `step_remediation_${dayKey}`,
        module: isSyntaxAtom ? 'sentences100' : 'clinic',
        badge: '精准补漏 · 5 分钟',
        title: isSyntaxAtom
          ? `长难句结构补漏：${topRemMeta.title}`
          : `高频错因补漏：${topRemMeta.title}`,
        description: `近 14 天在 ${topRemediation.distinctItems} 处命中（衰减权 ${topRemediation.decayedWeight}），花 5 分钟顺手扫雷（完成后 7 天冷却）。`,
        targetCount: isSyntaxAtom ? 3 : 6,
        filterTag: isSyntaxAtom ? topRemediation.atomId : undefined,
        atomId: topRemediation.atomId,
        estimatedMinutes: 5,
        isRemediation: true,
      });
    }
  }

  const targetTitleMap: Record<TargetLevelV8, string> = {
    rehab_55: '英语复健实用档',
    ielts_65_70: '雅思 6.5~7.0 通关档',
    mastery_75_plus: '7.5+ 高分与原版精通档',
  };

  const headline =
    aiOverride?.payload.encouragementHeadline ||
    (pureEnglishMode
      ? `纯英语模式 · 今日 ${dailyMinutes} 分钟专注复健与真实输入`
      : dailyMinutes === 30
        ? `${targetTitleMap[targetLevel]} · 30 分钟整块推进（今日轮换：${rotation.slot === 'foundation' ? '英语基础' : '雅思实战'}）`
        : `${targetTitleMap[targetLevel]} · 今日 ${dailyMinutes} 分钟基础 × 实战双推进`);

  const summary =
    aiOverride?.payload.encouragementSummary ||
    (dailyMinutes === 30
      ? '遵循“最小有效块 ≥ 15 分钟”原则：先清空 FSRS 到期卡，再整块专注完成 1 项 20 分钟核心任务，绝不拆成碎片拼盘。'
      : '保持 75%+ 真实听读与输出比例，每完成一次微诊所自动沉淀 1~2 张巩固卡进入遗忘曲线。');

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
