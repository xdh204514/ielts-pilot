import { db, getStudyDayKey } from '../db/db';
import type { AiCoachPlanResponse, ErrorTag, PlaylistStep, StudyPlanRecord } from '../types/pack';

const LISTEN_TAG_LABELS: Record<string, string> = {
  plural_trap: '复数尾音变形 (-s/-es/-ies) 靶向连播',
  double_consonant: '双写辅音高频错词肌肉纠偏',
  context_cloze: '微语境冠词/单复数语法预判挖空',
  proper_calendar_geo: '星期月份地名与学术专有名词特训',
  number_postcode: '英式邮编电话日期混报快反',
  academic_core: 'Part 3/4 学术核心词汇盲打',
};

const READING_TRAP_LABELS: Record<string, string> = {
  comparative_unmentioned: '比较级未提及 NOT GIVEN 陷阱辨析',
  polarity_contradiction: '极性反义与绝对词偷换 FALSE 专训',
  synonym_paraphrase: '高密度学术同义改写 TRUE 定位',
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

// FSRS Anti-Avalanche Guardrail + Inventory Dry-Run Validator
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

  // Guardrail 1: Lock ALL due FSRS cards (AI/L0 can NEVER shrink due review count!)
  const dueLockedCount = dueCards.length;

  // Guardrail 2: Cap newCardsQuota to 0..10, and force 0 circuit-breaker when due > 45
  const defaultNewByBand = profile?.targetPreset === '6.0' ? 4 : profile?.targetPreset === '7.0+' ? 8 : 6;
  const requestedNew = aiOverride ? aiOverride.payload.newCardsQuota : defaultNewByBand;
  const newCardsQuota = dueLockedCount > 45 ? 0 : Math.max(0, Math.min(10, Math.round(requestedNew)));

  // Determine L0 fallback listening tag from mistake ledger
  let l0ListenTag = 'context_cloze';
  if (ledger.counts.plural_omission >= ledger.counts.double_consonant && ledger.counts.plural_omission > 0) {
    l0ListenTag = 'plural_trap';
  } else if (ledger.counts.double_consonant > 0) {
    l0ListenTag = 'double_consonant';
  }

  // Guardrail 3: filterTag Inventory Dry-Run Validation (never let hallucinated tags produce empty lists!)
  const candidateListenTag = aiOverride?.payload.focusListeningTag || l0ListenTag;
  const validListenTag =
    (inventory.listenTagCounts[candidateListenTag] || 0) >= 5 ? candidateListenTag : l0ListenTag;

  const l0ReadTrap = ledger.counts.tfng_overinference > 0 ? 'comparative_unmentioned' : 'synonym_paraphrase';
  const candidateReadTrap = aiOverride?.payload.focusReadingTrap || l0ReadTrap;
  const validReadTrap =
    (inventory.readTrapCounts[candidateReadTrap] || 0) >= 3 ? candidateReadTrap : l0ReadTrap;

  const listenCount = profile?.targetPreset === '6.0' ? 10 : 12;
  const fsrsBatchTarget = Math.max(dueLockedCount, dueLockedCount + Math.min(newCardsQuota, 5));

  const outputMode = aiOverride?.payload.recommendedOutputMode ?? (nowMs % 2 === 0 ? 'writing_task1' : 'speaking');

  const playlist: PlaylistStep[] = [
    {
      stepId: 'step_fsrs',
      module: 'fsrs',
      badge: '第 1 节 · 到期必刷 (防积压锁定)',
      title: `FSRS 记忆巩固 (${dueLockedCount} 张到期卡${newCardsQuota > 0 ? ` + 新卡配额 ${newCardsQuota}` : ' · 积压熔断零新卡'})`,
      description: '1~2 词听力卡进卡自动播音并强校验拼写 (iPad 复用防作弊软键盘)，长词伙首字母提示',
      targetCount: Math.max(5, fsrsBatchTarget),
      estimatedMinutes: Math.max(3, Math.ceil(Math.max(5, dueLockedCount) * 0.3)),
    },
    {
      stepId: 'step_listening',
      module: 'listening',
      badge: '第 2 节 · 辨音与语法双重预判',
      title: `${LISTEN_TAG_LABELS[validListenTag] || '高频核心语料连播盲打'} (${listenCount} 题)`,
      description: `库存校验可用 ${inventory.listenTagCounts[validListenTag] || 76} 题 · 支持英美双拼与括号可选词 · 输错立即重播语音重敲`,
      targetCount: listenCount,
      filterTag: validListenTag,
      estimatedMinutes: 7,
    },
    {
      stepId: 'step_reading',
      module: 'reading',
      badge: '第 3 节 · 定位与逻辑极性双结算',
      title: `阅读微距荧光笔 + ${READING_TRAP_LABELS[validReadTrap] || 'T/F/NG 极性判断'} (4 篇)`,
      description: '题干零划线剧透；自由涂抹预览荧光笔，点击 T/F/NG 一次性结算锚点覆盖率与逻辑拆解',
      targetCount: 4,
      filterTag: validReadTrap,
      estimatedMinutes: 7,
    },
    outputMode === 'speaking'
      ? {
          stepId: 'step_output',
          module: 'speaking',
          badge: '第 4 节 · 防背诵脱稿连考',
          title: '口语 60s 藏稿白板 + Part 2 & Part 3 分三段本地录音自查',
          description: 'WakeLock 屏幕常亮保护 · 48~64kbps 保齿音独立落盘 · 录完当场本机回放抓卡顿',
          targetCount: 1,
          estimatedMinutes: 9,
        }
      : {
          stepId: 'step_output',
          module: 'writing',
          badge: '第 4 节 · 全真无红线机考输出',
          title:
            outputMode === 'writing_task1'
              ? 'Task 1 图表小作文 20m 极值与 Overall 实战'
              : 'Task 2 议论文大作文 40m 比较级扣题实战',
          description: '禁拼写纠错红线 · 2s 自动存草稿 · 支持四维精批并将地道词伙一键收入记忆库',
          targetCount: 1,
          filterTag: outputMode === 'writing_task1' ? 'task1' : 'task2',
          estimatedMinutes: 10,
        },
  ];

  const headline =
    aiOverride?.payload.encouragementHeadline ||
    (ledger.totalEvents === 0
      ? `今日四科闭环课表已就绪（目标 ${profile?.targetPreset || '6.5'} · 锁定 ${dueLockedCount} 张记忆卡）`
      : `已锁定 ${dueLockedCount} 张到期记忆卡，并针对账本高频失分（漏复数 ${ledger.counts.plural_omission} 次 / 双写 ${ledger.counts.double_consonant} 次 / TFNG ${ledger.counts.tfng_overinference} 次）定向排课`);

  const summary =
    aiOverride?.payload.encouragementSummary ||
    '本地自适应引擎已按 04:00 切日规则与当前题库真实余量生成四科连贯训练流；所有练习记录与录音均 100% 持久化于本机 IndexedDB。';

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
