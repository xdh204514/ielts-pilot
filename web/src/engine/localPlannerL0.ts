import { db, getStudyDayKey } from '../db/db';
import type { AiCoachPlanResponse, ErrorTag, PlaylistStep, StudyPlanRecord } from '../types/pack';

const LISTEN_TAG_LABELS: Record<string, string> = {
  plural_trap: '名词复数变形与尾音辨析',
  double_consonant: '双写字母与不发音陷阱词',
  context_cloze: '微语境单复数与冠词预判填空',
  proper_calendar_geo: '日期地名与数字邮编快反',
  number_postcode: '英式邮编与电话金额混报',
  academic_core: '学术讲座高频核心填词',
};

const READING_TRAP_LABELS: Record<string, string> = {
  comparative_unmentioned: '比较关系未提及 (NOT GIVEN 易错点)',
  polarity_contradiction: '反义冲突与绝对化限定词辨析',
  synonym_paraphrase: '高密度学术同义改写定位',
};

export async function getAvailableTagInventory() {
  const [listenItems, readItems] = await Promise.all([db.listeningItems.toArray(), db.readingItems.toArray()]);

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

  return { listenTagCounts, readTrapCounts };
}

export async function summarizeMistakeLedger() {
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
  for (const m of mistakes) {
    for (const tag of m.errorTags) {
      counts[tag] = (counts[tag] || 0) + 1;
    }
  }
  return { totalEvents: mistakes.length, counts };
}

export async function buildOrUpdateDailyPlan(aiOverride?: {
  source: 'L1_API' | 'L1_CLIPBOARD';
  payload: AiCoachPlanResponse;
}): Promise<StudyPlanRecord> {
  const dayKey = getStudyDayKey();
  const nowMs = Date.now();

  const [profile, dueCards, inventory, ledger, existingPlan] = await Promise.all([
    db.profile.get('singleton'),
    db.fsrsCards.where('due').belowOrEqual(nowMs).toArray(),
    getAvailableTagInventory(),
    summarizeMistakeLedger(),
    db.studyPlans.get(dayKey),
  ]);

  const dueLockedCount = dueCards.length;
  const defaultNewByBand = profile?.targetPreset === '6.0' ? 5 : profile?.targetPreset === '7.0+' ? 10 : 8;
  const requestedNew = aiOverride ? aiOverride.payload.newCardsQuota : defaultNewByBand;
  const newCardsQuota = dueLockedCount > 45 ? 0 : Math.max(0, Math.min(10, Math.round(requestedNew)));

  let l0ListenTag = 'listen_ch01';
  if (ledger.counts.plural_omission >= ledger.counts.double_consonant && ledger.counts.plural_omission > 0) {
    l0ListenTag = 'plural_trap';
  } else if (ledger.counts.double_consonant > 0) {
    l0ListenTag = 'double_consonant';
  } else if (profile?.roadmap?.weakestDimension === 'listening') {
    l0ListenTag = 'double_consonant';
  }

  const candidateListenTag = aiOverride?.payload.focusListeningTag || l0ListenTag;
  const validListenTag =
    (inventory.listenTagCounts[candidateListenTag] || 0) >= 5 ? candidateListenTag : l0ListenTag;

  const l0ReadTrap =
    ledger.counts.tfng_overinference > 0 || profile?.roadmap?.weakestDimension === 'logic'
      ? 'comparative_unmentioned'
      : 'synonym_paraphrase';
  const candidateReadTrap = aiOverride?.payload.focusReadingTrap || l0ReadTrap;
  const validReadTrap =
    (inventory.readTrapCounts[candidateReadTrap] || 0) >= 3 ? candidateReadTrap : l0ReadTrap;

  const listenCount = profile?.targetPreset === '6.0' ? 12 : 15;
  const outputMode = aiOverride?.payload.recommendedOutputMode ?? (nowMs % 2 === 0 ? 'writing_task1' : 'speaking');

  const playlist: PlaylistStep[] = [
    {
      stepId: 'step_fsrs',
      module: 'fsrs',
      badge: '第 1 节 · 记忆唤醒',
      title: `待复习词汇与词伙 (${dueLockedCount} 张到期${newCardsQuota > 0 ? ` · 可扩充 ${newCardsQuota} 新词` : ''})`,
      description: '听力核心词听音默写，阅读大词与写作词伙快速提取词义，科学对抗遗忘曲线',
      targetCount: Math.max(5, dueLockedCount),
      estimatedMinutes: Math.max(3, Math.ceil(Math.max(5, dueLockedCount) * 0.3)),
    },
    {
      stepId: 'step_listening',
      module: 'listening',
      badge: '第 2 节 · 听写肌肉训练',
      title: `${LISTEN_TAG_LABELS[validListenTag] || '真题语境单复数预判听写'} (${listenCount} 词)`,
      description: '逐字母节奏盲打，自动统计首键反应时间，拼错即刻重播原音原地纠偏',
      targetCount: listenCount,
      filterTag: validListenTag,
      estimatedMinutes: 7,
    },
    {
      stepId: 'step_reading',
      module: 'reading',
      badge: '第 3 节 · 阅读双栏精练',
      title: `学术段落定位与 ${READING_TRAP_LABELS[validReadTrap] || '真伪未提及判断'} (3 篇)`,
      description: '仿官方机考左右分栏排版，先用荧光笔划定原文证据句，再攻克逻辑脑补陷阱',
      targetCount: 3,
      filterTag: validReadTrap,
      estimatedMinutes: 8,
    },
    outputMode === 'speaking'
      ? {
          stepId: 'step_output',
          module: 'speaking',
          badge: '第 4 节 · 脱稿表达实战',
          title: '口语 1 分钟关键词提纲 + Part 2 & Part 3 连贯模考录音',
          description: '隐藏逐字稿防背诵腔，分段录音保存，录完立即回听检验流利度与过去时态',
          targetCount: 1,
          estimatedMinutes: 9,
        }
      : {
          stepId: 'step_output',
          module: 'writing',
          badge: '第 4 节 · 机考限时写作',
          title:
            outputMode === 'writing_task1'
              ? '小作文图表总体趋势与极值对比练习'
              : '大作文审题防偏与四段式论证练习',
          description: '全真无拼写提示机考界面，支持四维考官批改并将高分搭配收入个人词库',
          targetCount: 1,
          filterTag: outputMode === 'writing_task1' ? 'task1' : 'task2',
          estimatedMinutes: 10,
        },
  ];

  const headline =
    aiOverride?.payload.encouragementHeadline ||
    (ledger.totalEvents === 0
      ? `今日四科训练计划已生成 · 目标总分 ${profile?.targetPreset || '6.5'}`
      : `已为你优先安排 ${dueLockedCount} 张到期复习卡，并针对近期高频薄弱项（复数变形 ${ledger.counts.plural_omission} 次 · 双写拼写 ${ledger.counts.double_consonant} 次 · 阅读逻辑 ${ledger.counts.tfng_overinference} 次）定制加练`);

  const summary =
    aiOverride?.payload.encouragementSummary ||
    '建议按「记忆热身 ➔ 听力盲打 ➔ 双栏阅读 ➔ 表达输出」顺序一气呵成推进，每完成一节将自动点亮今日学习热力格。';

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
