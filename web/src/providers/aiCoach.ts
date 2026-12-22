import { db } from '../db/db';
import { buildOrUpdateDailyPlan, getAvailableTagInventory, summarizeMistakeLedger } from '../engine/localPlannerL0';
import { parseDirtyJsonWithSchema } from '../engine/parseDirtyAiJson';
import {
  AiCoachPlanResponseSchema,
  AiEssayReviewSchema,
  type AiEssayReview,
  type StudyPlanRecord,
} from '../types/pack';

// Physically isolated localStorage vault — NEVER read by backup or migration exporters!
const VAULT_STORAGE_KEY = 'ielts_pilot_vault_v3';

export type ByokVendorId = 'gemini' | 'deepseek' | 'openrouter' | 'custom';

export interface IsolatedVaultConfig {
  vendor: ByokVendorId;
  baseUrl: string;
  model: string;
  apiKey: string;
}

export const VENDOR_PRESETS: Record<ByokVendorId, { label: string; baseUrl: string; defaultModel: string }> = {
  gemini: {
    label: 'Google Gemini (官方 OpenAI 兼容免费层)',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
    defaultModel: 'gemini-2.5-flash',
  },
  deepseek: {
    label: 'DeepSeek 官方 API',
    baseUrl: 'https://api.deepseek.com/v1',
    defaultModel: 'deepseek-chat',
  },
  openrouter: {
    label: 'OpenRouter 聚合网关',
    baseUrl: 'https://openrouter.ai/api/v1',
    defaultModel: 'google/gemini-2.5-flash',
  },
  custom: {
    label: '自定义 OpenAI 兼容端点 (如本机 Ollama)',
    baseUrl: 'http://127.0.0.1:11434/v1',
    defaultModel: 'qwen2.5:7b',
  },
};

export function loadIsolatedVault(): IsolatedVaultConfig {
  try {
    const raw = localStorage.getItem(VAULT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<IsolatedVaultConfig>;
      const vendor = parsed.vendor || 'gemini';
      return {
        vendor,
        baseUrl: parsed.baseUrl || VENDOR_PRESETS[vendor].baseUrl,
        model: parsed.model || VENDOR_PRESETS[vendor].defaultModel,
        apiKey: parsed.apiKey || '',
      };
    }
  } catch {
    // Ignore parse errors
  }
  return {
    vendor: 'gemini',
    baseUrl: VENDOR_PRESETS.gemini.baseUrl,
    model: VENDOR_PRESETS.gemini.defaultModel,
    apiKey: '',
  };
}

export function saveIsolatedVault(cfg: IsolatedVaultConfig): void {
  localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(cfg));
}

async function callOpenAiCompatible(systemPrompt: string, userPrompt: string): Promise<string> {
  const vault = loadIsolatedVault();
  if (!vault.apiKey && vault.vendor !== 'custom') {
    throw new Error('请先填写个人模型 API Key，或切换使用「网页免费 AI 免 Key 复制粘贴」模式');
  }
  const endpoint = `${vault.baseUrl.replace(/\/+$/, '')}/chat/completions`;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (vault.apiKey) {
    headers.Authorization = `Bearer ${vault.apiKey}`;
  }

  const resp = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: vault.model,
      temperature: 0.3,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
  });

  if (!resp.ok) {
    const errText = await resp.text();
    throw new Error(`API 请求失败 (${resp.status}): ${errText.slice(0, 180)}`);
  }
  const data = await resp.json();
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content !== 'string' || !content.trim()) {
    throw new Error('模型返回内容为空');
  }
  return content;
}

// ==================== 1. Daily Coach Plan Prompt & Runners ====================
export async function buildDailyCoachPromptForClipboard(): Promise<string> {
  const [profile, dueCount, ledger, inventory] = await Promise.all([
    db.profile.get('singleton'),
    db.fsrsCards.where('due').belowOrEqual(Date.now()).count(),
    summarizeMistakeLedger(),
    getAvailableTagInventory(),
  ]);

  return [
    '你是一位严谨温和的雅思私教。请根据以下学员本地学习统计，输出明日靶向排课 JSON（只输出纯 JSON 对象，不要多余解释）：',
    `- 目标分数: ${profile?.targetPreset || '6.5'}`,
    `- 今日到期锁定 FSRS 卡数 (不可削减): ${dueCount}`,
    `- 历史错因统计: ${JSON.stringify(ledger.counts)}`,
    `- 题库可用听力标签及题量: ${JSON.stringify(inventory.listenTagCounts)}`,
    `- 题库可用阅读陷阱标签及题量: ${JSON.stringify(inventory.readTrapCounts)}`,
    '',
    '必须严格按以下 JSON 字段输出：',
    JSON.stringify(
      {
        encouragementHeadline: '一句话具体数据化鼓励标题',
        encouragementSummary: '两句话复盘诊断与明日训练重点说明',
        newCardsQuota: 6,
        focusListeningTag: '从上方可用听力标签中选1个',
        focusReadingTrap: '从上方可用阅读标签中选1个',
        recommendedOutputMode: 'writing_task1 或 writing_task2 或 speaking 三选一',
      },
      null,
      2
    ),
  ].join('\n');
}

export async function applyDirtyCoachPlanText(
  rawText: string,
  source: 'L1_API' | 'L1_CLIPBOARD' = 'L1_CLIPBOARD'
): Promise<StudyPlanRecord> {
  const validated = parseDirtyJsonWithSchema(rawText, AiCoachPlanResponseSchema);
  return await buildOrUpdateDailyPlan({ source, payload: validated });
}

export async function runDirectApiCoachPlan(): Promise<StudyPlanRecord> {
  const prompt = await buildDailyCoachPromptForClipboard();
  const rawReply = await callOpenAiCompatible(
    'You are an IELTS study coach. Output strictly valid JSON matching the requested schema.',
    prompt
  );
  return await applyDirtyCoachPlanText(rawReply, 'L1_API');
}

// ==================== 2. Official 4-Dimension Essay Examiner ====================
export function buildEssayReviewPromptForClipboard(params: {
  taskType: 'task1' | 'task2';
  promptText: string;
  trTrapAlert: string;
  essayText: string;
}): string {
  const wordCount = (params.essayText.trim().match(/\S+/g) || []).length;
  return [
    `请作为雅思考官，按官方四维标准批改以下 ${params.taskType.toUpperCase()} 作文（当前词数: ${wordCount}）。`,
    `题目: ${params.promptText}`,
    `审题红线提醒: ${params.trTrapAlert}`,
    `考生作文:\n${params.essayText}`,
    '',
    '请只输出以下结构的 JSON（先评判 TR/TA 扣题与极值覆盖，再评 CC、LR、GRA，并给出 3 个可替换进本文的高分地道词伙）：',
    JSON.stringify(
      {
        overallBand: '6.5',
        trOrTa: { band: '6.5', comment: '针对扣题度/Overall段/极值或比较关系的中文具体诊断' },
        cc: { band: '6.5', comment: '针对段落推进与指代衔接的具体诊断' },
        lr: { band: '6.5', comment: '针对词汇准确度与搭配自然度的具体诊断' },
        gra: { band: '6.0', comment: '指出具体语法/冠词/时态失误并给出修改示范' },
        recommendedCollocations: [
          { phrase: 'channel fiscal resources into', zh: '将财政资源投入……' },
          { phrase: 'alleviate inter-city congestion', zh: '缓解城际交通拥堵' },
        ],
      },
      null,
      2
    ),
  ].join('\n');
}

export function parseDirtyEssayReviewText(rawText: string): AiEssayReview {
  return parseDirtyJsonWithSchema(rawText, AiEssayReviewSchema);
}

export async function runDirectApiEssayReview(params: {
  taskType: 'task1' | 'task2';
  promptText: string;
  trTrapAlert: string;
  essayText: string;
}): Promise<AiEssayReview> {
  const prompt = buildEssayReviewPromptForClipboard(params);
  const rawReply = await callOpenAiCompatible(
    'You are an official IELTS Writing examiner. Output strictly valid JSON matching the requested schema.',
    prompt
  );
  return parseDirtyEssayReviewText(rawReply);
}
