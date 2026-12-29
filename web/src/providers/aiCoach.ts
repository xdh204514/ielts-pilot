import { db } from '../db/db';
import { buildOrUpdateDailyPlan, getAvailableTagInventory, summarizeMistakeLedger } from '../engine/localPlannerL0';
import { parseDirtyJsonWithSchema } from '../engine/parseDirtyAiJson';
import {
  AiCoachPlanResponseSchema,
  AiEssayReviewSchema,
  AiSpeakingReviewSchema,
  type AiEssayReview,
  type AiSpeakingReview,
  type BaseCefrLevel,
  type BenchmarkTrackId,
  type StudyPlanRecord,
} from '../types/pack';

// Physically isolated localStorage vault — NEVER read by backup or migration exporters!
const VAULT_STORAGE_KEY_V7 = 'ielts_pilot_vault_v7';
const LEGACY_VAULT_KEY_V3 = 'ielts_pilot_vault_v3';

// V8.0 Domestic-first CORS-passing BYOK presets:
//  1) Primary domestic recommendations: Alibaba DashScope (qwen-plus), DeepSeek, SiliconFlow (free tier), Moonshot
//  2) Custom / Local Ollama
//  3) Foreign network presets: Gemini Flash & OpenRouter
export type ByokVendorId =
  | 'dashscope'
  | 'deepseek'
  | 'siliconflow'
  | 'moonshot'
  | 'custom'
  | 'gemini'
  | 'openrouter';

export const BYOK_VENDOR_ORDER: readonly ByokVendorId[] = [
  'dashscope',
  'deepseek',
  'siliconflow',
  'moonshot',
  'custom',
  'gemini',
  'openrouter',
];

export interface EncryptedKeyPayload {
  saltB64: string;
  ivB64: string;
  cipherB64: string;
}

export interface IsolatedVaultConfig {
  vendor: ByokVendorId;
  baseUrl: string;
  model: string;
  apiKey: string; // empty in localStorage when encryptedPayload is used
  customEnabled?: boolean;
  encryptedPayload?: EncryptedKeyPayload;
}

export const VENDOR_PRESETS: Record<
  ByokVendorId,
  { label: string; baseUrl: string; defaultModel: string; requiresForeignNetwork?: boolean }
> = {
  dashscope: {
    label: '阿里云百炼 DashScope（国内直连 · 推荐主力）',
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    defaultModel: 'qwen-plus',
  },
  deepseek: {
    label: 'DeepSeek 官方 API（国内直连 · 推荐主力）',
    baseUrl: 'https://api.deepseek.com/v1',
    defaultModel: 'deepseek-chat',
  },
  siliconflow: {
    label: '硅基流动 SiliconFlow（国内直连 · 含免费模型）',
    baseUrl: 'https://api.siliconflow.cn/v1',
    defaultModel: 'Qwen/Qwen2.5-7B-Instruct',
  },
  moonshot: {
    label: 'Kimi / Moonshot（国内直连 · 新号赠免费额度）',
    baseUrl: 'https://api.moonshot.cn/v1',
    defaultModel: 'moonshot-v1-8k',
  },
  custom: {
    label: '自定义兼容端点（如本机免费 Ollama）',
    baseUrl: 'http://127.0.0.1:11434/v1',
    defaultModel: 'qwen2.5:7b',
  },
  gemini: {
    label: 'Google Gemini（需要境外网络）',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
    defaultModel: 'gemini-2.5-flash',
    requiresForeignNetwork: true,
  },
  openrouter: {
    label: 'OpenRouter 聚合网关（需要境外网络）',
    baseUrl: 'https://openrouter.ai/api/v1',
    defaultModel: 'google/gemini-2.5-flash',
    requiresForeignNetwork: true,
  },
};

// Session-only decrypted key in memory (never persisted to disk)
let sessionUnlockedApiKey: string | null = null;

function purgeLegacyVaultIfPresent(): void {
  try {
    if (typeof localStorage !== 'undefined' && localStorage.getItem(LEGACY_VAULT_KEY_V3) !== null) {
      localStorage.removeItem(LEGACY_VAULT_KEY_V3);
    }
  } catch {
    // Ignore storage errors
  }
}

function readRawStoredVault(): Partial<IsolatedVaultConfig> {
  try {
    if (typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(VAULT_STORAGE_KEY_V7);
      if (raw) {
        return JSON.parse(raw) as Partial<IsolatedVaultConfig>;
      }
    }
  } catch {
    // Ignore parse errors
  }
  return {};
}

export function loadIsolatedVault(): IsolatedVaultConfig {
  purgeLegacyVaultIfPresent();
  const parsed = readRawStoredVault();
  if (parsed.vendor || parsed.baseUrl || parsed.model || parsed.apiKey || parsed.encryptedPayload) {
    const vendor: ByokVendorId =
      parsed.vendor && parsed.vendor in VENDOR_PRESETS ? parsed.vendor : 'siliconflow';
    return {
      vendor,
      baseUrl: parsed.baseUrl || VENDOR_PRESETS[vendor].baseUrl,
      model: parsed.model || VENDOR_PRESETS[vendor].defaultModel,
      apiKey: parsed.encryptedPayload ? sessionUnlockedApiKey || '' : parsed.apiKey || '',
      customEnabled: parsed.customEnabled,
      encryptedPayload: parsed.encryptedPayload,
    };
  }
  return {
    vendor: 'siliconflow',
    baseUrl: VENDOR_PRESETS.siliconflow.baseUrl,
    model: VENDOR_PRESETS.siliconflow.defaultModel,
    apiKey: '',
  };
}

/**
 * Updates endpoint metadata (`vendor`, `baseUrl`, `model`) WITHOUT ever erasing
 * `encryptedPayload` or writing `sessionUnlockedApiKey` to `localStorage` in plaintext.
 */
export function updateVaultEndpointMeta(meta: {
  vendor?: ByokVendorId;
  baseUrl?: string;
  model?: string;
  customEnabled?: boolean;
}): IsolatedVaultConfig {
  purgeLegacyVaultIfPresent();
  const existing = readRawStoredVault();
  const vendor: ByokVendorId =
    meta.vendor && meta.vendor in VENDOR_PRESETS
      ? meta.vendor
      : existing.vendor && existing.vendor in VENDOR_PRESETS
        ? existing.vendor
        : 'siliconflow';

  const baseUrl =
    meta.baseUrl !== undefined
      ? meta.baseUrl
      : existing.baseUrl || VENDOR_PRESETS[vendor].baseUrl;
  const model =
    meta.model !== undefined
      ? meta.model
      : existing.model || VENDOR_PRESETS[vendor].defaultModel;
  const customEnabled =
    vendor === 'custom'
      ? true
      : meta.customEnabled !== undefined
        ? meta.customEnabled
        : existing.customEnabled;

  const toStore: IsolatedVaultConfig = existing.encryptedPayload
    ? {
        vendor,
        baseUrl,
        model,
        apiKey: '',
        customEnabled,
        encryptedPayload: existing.encryptedPayload,
      }
    : {
        vendor,
        baseUrl,
        model,
        apiKey: existing.apiKey || '',
        customEnabled,
      };

  localStorage.setItem(VAULT_STORAGE_KEY_V7, JSON.stringify(toStore));
  return loadIsolatedVault();
}

/**
 * Explicitly stores an unencrypted plaintext API key (replacing any previous ciphertext).
 */
export function savePlaintextApiKey(
  apiKey: string,
  meta?: {
    vendor?: ByokVendorId;
    baseUrl?: string;
    model?: string;
    customEnabled?: boolean;
  }
): IsolatedVaultConfig {
  purgeLegacyVaultIfPresent();
  sessionUnlockedApiKey = null;
  const existing = readRawStoredVault();
  const vendor: ByokVendorId =
    meta?.vendor && meta.vendor in VENDOR_PRESETS
      ? meta.vendor
      : existing.vendor && existing.vendor in VENDOR_PRESETS
        ? existing.vendor
        : 'siliconflow';
  const baseUrl =
    meta?.baseUrl !== undefined
      ? meta.baseUrl
      : existing.baseUrl || VENDOR_PRESETS[vendor].baseUrl;
  const model =
    meta?.model !== undefined
      ? meta.model
      : existing.model || VENDOR_PRESETS[vendor].defaultModel;
  const customEnabled =
    vendor === 'custom'
      ? true
      : meta?.customEnabled !== undefined
        ? meta.customEnabled
        : existing.customEnabled;

  const toStore: IsolatedVaultConfig = {
    vendor,
    baseUrl,
    model,
    apiKey,
    customEnabled,
  };
  localStorage.setItem(VAULT_STORAGE_KEY_V7, JSON.stringify(toStore));
  return loadIsolatedVault();
}

export function saveIsolatedVault(cfg: IsolatedVaultConfig): void {
  const existing = readRawStoredVault();
  if (
    existing.encryptedPayload &&
    (cfg.apiKey === '' || cfg.apiKey === sessionUnlockedApiKey)
  ) {
    updateVaultEndpointMeta({
      vendor: cfg.vendor,
      baseUrl: cfg.baseUrl,
      model: cfg.model,
      customEnabled: cfg.customEnabled,
    });
    return;
  }
  savePlaintextApiKey(cfg.apiKey, {
    vendor: cfg.vendor,
    baseUrl: cfg.baseUrl,
    model: cfg.model,
    customEnabled: cfg.customEnabled,
  });
}

export function lockVaultSession(): void {
  sessionUnlockedApiKey = null;
}

export function clearIsolatedVault(): void {
  sessionUnlockedApiKey = null;
  try {
    localStorage.removeItem(VAULT_STORAGE_KEY_V7);
    localStorage.removeItem(LEGACY_VAULT_KEY_V3);
  } catch {
    // Ignore
  }
}

export function isByokConfigured(): boolean {
  const v = loadIsolatedVault();
  if (v.vendor === 'custom' && v.customEnabled) return true;
  return Boolean(v.apiKey || v.encryptedPayload);
}

export function isVaultEncrypted(): boolean {
  const v = loadIsolatedVault();
  return Boolean(v.encryptedPayload);
}

export function isVaultSessionUnlocked(): boolean {
  const v = loadIsolatedVault();
  if (!v.encryptedPayload) return Boolean(v.apiKey);
  return Boolean(sessionUnlockedApiKey);
}

// ==================== WebCrypto PBKDF2 + AES-GCM Key Encryption (E7) ====================
function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

async function deriveAesGcmKey(passphrase: string, salt: Uint8Array): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const baseKey = await crypto.subtle.importKey(
    'raw',
    enc.encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey']
  );
  return await crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt as BufferSource,
      iterations: 100000,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptAndSaveVaultWithPassphrase(
  cfg: IsolatedVaultConfig,
  passphrase: string
): Promise<void> {
  if (!cfg.apiKey.trim()) {
    throw new Error('请先输入 API Key 再进行口令加密');
  }
  if (passphrase.length < 4) {
    throw new Error('会话口令至少需要 4 个字符');
  }
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveAesGcmKey(passphrase, salt);
  const cipherBuf = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: iv as BufferSource },
    key,
    new TextEncoder().encode(cfg.apiKey.trim())
  );

  sessionUnlockedApiKey = cfg.apiKey.trim();
  const stored: IsolatedVaultConfig = {
    vendor: cfg.vendor,
    baseUrl: cfg.baseUrl,
    model: cfg.model,
    apiKey: '',
    customEnabled: cfg.customEnabled,
    encryptedPayload: {
      saltB64: bytesToBase64(salt),
      ivB64: bytesToBase64(iv),
      cipherB64: bytesToBase64(new Uint8Array(cipherBuf)),
    },
  };
  localStorage.setItem(VAULT_STORAGE_KEY_V7, JSON.stringify(stored));
}

export async function unlockVaultWithPassphrase(passphrase: string): Promise<string> {
  const raw = localStorage.getItem(VAULT_STORAGE_KEY_V7);
  if (!raw) throw new Error('当前未保存任何加密密钥');
  const parsed = JSON.parse(raw) as Partial<IsolatedVaultConfig>;
  if (!parsed.encryptedPayload) {
    throw new Error('当前密钥未启用口令加密');
  }
  try {
    const salt = base64ToBytes(parsed.encryptedPayload.saltB64);
    const iv = base64ToBytes(parsed.encryptedPayload.ivB64);
    const cipher = base64ToBytes(parsed.encryptedPayload.cipherB64);
    const key = await deriveAesGcmKey(passphrase, salt);
    const plainBuf = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: iv as BufferSource },
      key,
      cipher as BufferSource
    );
    const plainKey = new TextDecoder().decode(plainBuf);
    sessionUnlockedApiKey = plainKey;
    return plainKey;
  } catch {
    throw new Error('口令错误，无法解密当前会话 API Key');
  }
}

export const AI_DIRECT_TIMEOUT_MS = 25_000;

export async function callOpenAiCompatible(
  systemPrompt: string,
  userPrompt: string,
  options?: { signal?: AbortSignal; timeoutMs?: number }
): Promise<string> {
  const vault = loadIsolatedVault();
  if (vault.encryptedPayload && !sessionUnlockedApiKey) {
    throw new Error('当前 API Key 已用口令加密，请先在「我的 → AI 复盘与备份」输入会话口令解锁，或使用免 Key 网页中继模式');
  }
  if (!vault.apiKey && vault.vendor !== 'custom') {
    throw new Error('当前默认采用免 Key 网页中继模式；如需直连，请先在高级设置中配置 API Key');
  }
  const endpoint = `${vault.baseUrl.replace(/\/+$/, '')}/chat/completions`;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (vault.apiKey) {
    headers.Authorization = `Bearer ${vault.apiKey}`;
  }

  const timeoutMs = options?.timeoutMs ?? AI_DIRECT_TIMEOUT_MS;
  const externalSignal = options?.signal;
  if (externalSignal?.aborted) {
    throw externalSignal.reason instanceof Error
      ? externalSignal.reason
      : new Error('请求已取消');
  }

  const controller = new AbortController();
  let timedOut = false;

  const onExternalAbort = () => {
    controller.abort(externalSignal?.reason);
  };
  externalSignal?.addEventListener('abort', onExternalAbort, { once: true });

  const timeoutError = () =>
    new Error(
      `直连大模型响应超时（${Math.max(1, Math.round(timeoutMs / 1000))}s），请检查网络连接或切换模型重试`
    );

  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort(timeoutError());
  }, timeoutMs);

  let onAbortHandler: (() => void) | undefined;
  const abortRacePromise = new Promise<never>((_resolve, reject) => {
    const onAbort = () => {
      if (timedOut) {
        reject(timeoutError());
      } else {
        reject(
          externalSignal?.reason instanceof Error
            ? externalSignal.reason
            : new Error('请求已取消')
        );
      }
    };
    if (controller.signal.aborted) {
      onAbort();
      return;
    }
    onAbortHandler = onAbort;
    controller.signal.addEventListener('abort', onAbort, { once: true });
  });

  try {
    const requestFlow = (async () => {
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers,
        signal: controller.signal,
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
        const errText = (await resp.text()).slice(0, 180);
        if (resp.status === 401 || resp.status === 403) {
          throw new Error(
            `API 请求失败 (${resp.status} · 密钥无效或未授权)${errText ? `: ${errText}` : ''}`
          );
        }
        if (resp.status === 429) {
          throw new Error(
            `API 请求失败 (429 · 触发频率限制或额度不足)${errText ? `: ${errText}` : ''}`
          );
        }
        throw new Error(`API 请求失败 (${resp.status}): ${errText}`);
      }
      const data = await resp.json();
      const content = data?.choices?.[0]?.message?.content;
      if (typeof content !== 'string' || !content.trim()) {
        throw new Error('模型返回内容为空');
      }
      return content;
    })();

    return await Promise.race([requestFlow, abortRacePromise]);
  } catch (err) {
    if (timedOut) {
      throw timeoutError();
    }
    throw err;
  } finally {
    clearTimeout(timer);
    externalSignal?.removeEventListener('abort', onExternalAbort);
    if (onAbortHandler) {
      controller.signal.removeEventListener('abort', onAbortHandler);
    }
  }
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
    `- 目标档位: ${profile?.targetLevel || 'ielts_65_70'}${profile?.pureEnglishMode ? ' (纯英语模式)' : ''}`,
    `- 今日到期锁定 FSRS 卡数 (不可削减): ${dueCount}`,
    `- 近 30 天衰减加权错因统计: ${JSON.stringify(ledger.counts)}`,
    `- 题库可用听力标签及题量: ${JSON.stringify(inventory.listenTagCounts)}`,
    `- 题库可用阅读陷阱标签及题量: ${JSON.stringify(inventory.readTrapCounts)}`,
    '',
    '必须严格按以下 JSON 字段输出：',
    JSON.stringify(
      {
        encouragementHeadline: '<一句话具体数据化鼓励标题>',
        encouragementSummary: '<两句话复盘诊断与明日训练重点说明>',
        newCardsQuota: '<0 到 10 之间的整数>',
        focusListeningTag: '<从上方可用听力标签中选 1 个>',
        focusReadingTrap: '<从上方可用阅读标签中选 1 个>',
        recommendedOutputMode: '<writing_task1 或 writing_task2 或 speaking 三选一>',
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

// ==================== 2. E2: 4-Dimension Essay Examiner (Zero Score Anchoring + Evidence Quotes) ====================
export function buildEssayReviewPromptForClipboard(params: {
  taskType: 'task1' | 'task2';
  promptText: string;
  trTrapAlert?: string;
  essayText: string;
}): string {
  const wordCount = (params.essayText.trim().match(/\S+/g) || []).length;
  const rubricSummary =
    params.taskType === 'task1'
      ? [
          '【评分要点（独立归纳摘要，官方公开说明参见 https://ielts.org/organisations/ielts-for-organisations/ielts-scoring-in-detail ）】',
          '1. TA (任务完成度): 是否写出清晰的宏观总览 (Overview)？是否准确选取并对比了关键极值、转折点与倍数差，而非机械罗列数字或主观臆测原因？',
          '2. CC (连贯与衔接): 分段是否合理？指代与衔接词是否自然、不生硬堆砌？',
          '3. LR (词汇资源): 趋势、占比与比较搭配是否准确地道？有无拼写或词性误用？',
          '4. GRA (语法广度与准确度): 是否兼顾简单句与定从/状从/非谓语复合结构？时态、主谓一致与冠词是否准确？',
        ].join('\n')
      : [
          '【评分要点（独立归纳摘要，官方公开说明参见 https://ielts.org/organisations/ielts-for-organisations/ielts-scoring-in-detail ）】',
          '1. TR (任务回应度): 是否正面回应题干所有部分且立场前后一致？主体段论点是否有具体因果推进与例证支撑，而非空泛喊口号或偏题？',
          '2. CC (连贯与衔接): 每段是否有明确的中心句？句间逻辑推进与指代衔接是否顺畅自然？',
          '3. LR (词汇资源): 话题词伙搭配是否地道精准？是否存在生造大词、中式直译或拼写失误？',
          '4. GRA (语法广度与准确度): 句式是否具备多样性且从句、非谓语、冠词、单复数准确无误？',
        ].join('\n');

  return [
    `请作为严谨客观的雅思写作考官，批改以下 ${params.taskType.toUpperCase()} 英文写作（当前词数: ${wordCount}）。`,
    `题目: ${params.promptText}`,
    params.trTrapAlert ? `审题要点提醒: ${params.trTrapAlert}` : '',
    rubricSummary,
    '',
    `考生原文:\n${params.essayText}`,
    '',
    '请严格只输出以下 JSON 对象（不要写任何示例默认分，必须基于考生实际水平在 0~9 之间按 0.5 步长独立判分；每一项的 evidence 字段必须直接摘录考生原文中的 1~2 句作为评分依据）：',
    JSON.stringify(
      {
        overallBand: '<0-9，步长 0.5>',
        trOrTa: {
          band: '<0-9，步长 0.5>',
          comment: '<针对扣题度/Overview/因果展开的具体中文诊断>',
          evidence: '<直接引用考生原文 1~2 句作为该项评分依据>',
        },
        cc: {
          band: '<0-9，步长 0.5>',
          comment: '<针对段落结构与逻辑衔接的具体中文诊断>',
          evidence: '<直接引用考生原文 1~2 句作为该项评分依据>',
        },
        lr: {
          band: '<0-9，步长 0.5>',
          comment: '<针对词伙搭配准确度与用词自然度的具体中文诊断>',
          evidence: '<直接引用考生原文 1~2 句作为该项评分依据>',
        },
        gra: {
          band: '<0-9，步长 0.5>',
          comment: '<指出具体语法/冠词/时态问题并给出修改后示范句>',
          evidence: '<直接引用考生原文 1~2 句作为该项评分依据>',
        },
        recommendedCollocations: [
          { phrase: '<可替换进本文的地道英文词伙 1>', zh: '<对应中文释义>' },
          { phrase: '<可替换进本文的地道英文词伙 2>', zh: '<对应中文释义>' },
          { phrase: '<可替换进本文的地道英文词伙 3>', zh: '<对应中文释义>' },
        ],
      },
      null,
      2
    ),
  ]
    .filter(Boolean)
    .join('\n');
}

export function parseDirtyEssayReviewText(rawText: string): AiEssayReview {
  return parseDirtyJsonWithSchema(rawText, AiEssayReviewSchema);
}

export async function runDirectApiEssayReview(params: {
  taskType: 'task1' | 'task2';
  promptText: string;
  trTrapAlert?: string;
  essayText: string;
}): Promise<AiEssayReview> {
  const prompt = buildEssayReviewPromptForClipboard(params);
  const rawReply = await callOpenAiCompatible(
    'You are an objective IELTS Writing examiner. Output strictly valid JSON matching the requested schema without score inflation.',
    prompt
  );
  return parseDirtyEssayReviewText(rawReply);
}

// ==================== 3. E3: Speaking Transcript AI Relay (Excludes Pronunciation) ====================
export function buildSpeakingReviewPromptForClipboard(params: {
  partLabel: string;
  promptText: string;
  transcript: string;
  durationSec?: number;
}): string {
  const wc = (params.transcript.trim().match(/\S+/g) || []).length;
  return [
    `请作为客观的雅思口语教练，根据以下口语回答文字转写稿（题型: ${params.partLabel}，词数: ${wc}${
      params.durationSec ? `，录音时长: ${params.durationSec}s` : ''
    }）进行三维诊断。`,
    `重要原则：由于输入仅为文字转写稿，无法根据文字评估考生的语音、语调与连读重音，请明确说明无法评估发音，绝不给 Pronunciation 打分！`,
    `口语题目: ${params.promptText}`,
    `考生转写稿:\n${params.transcript}`,
    '',
    '请严格只输出以下 JSON 对象（分数范围 0~9、步长 0.5；每项 evidence 必须引用考生转写原句）：',
    JSON.stringify(
      {
        fluencyAndCoherence: {
          band: '<0-9，步长 0.5>',
          comment: '<分析逻辑展开长度、连接词自然度、是否存在明显填充停顿词或原地重复>',
          evidence: '<引用考生转写中的 1~2 句原话>',
        },
        lexicalResource: {
          band: '<0-9，步长 0.5>',
          comment: '<分析口语地道习语/词伙使用情况与表达精准度>',
          evidence: '<引用考生转写中的 1~2 句原话>',
        },
        grammaticalRangeAndAccuracy: {
          band: '<0-9，步长 0.5>',
          comment: '<指出过去时态漏变、主谓一致或句式单一问题并给出自然口语改写示范>',
          evidence: '<引用考生转写中的 1~2 句原话>',
        },
        pronunciationNote: '基于文字转写无法评估发音与语调（Pronunciation 不予评分）',
        upgradedExpressions: [
          { phrase: '<适合本题的自然口语词伙 1>', zh: '<中文释义>' },
          { phrase: '<适合本题的自然口语词伙 2>', zh: '<中文释义>' },
          { phrase: '<适合本题的自然口语词伙 3>', zh: '<中文释义>' },
        ],
      },
      null,
      2
    ),
  ].join('\n');
}

export function parseDirtySpeakingReviewText(rawText: string): AiSpeakingReview {
  return parseDirtyJsonWithSchema(rawText, AiSpeakingReviewSchema);
}

export async function runDirectApiSpeakingReview(params: {
  partLabel: string;
  promptText: string;
  transcript: string;
  durationSec?: number;
}): Promise<AiSpeakingReview> {
  const prompt = buildSpeakingReviewPromptForClipboard(params);
  const rawReply = await callOpenAiCompatible(
    'You are an objective IELTS Speaking examiner reviewing a text transcript. Do NOT score Pronunciation. Output strictly valid JSON.',
    prompt
  );
  return parseDirtySpeakingReviewText(rawReply);
}

// ==================== Grounded Contextual Micro-Tutor (V8 ADR-11) ====================
export type ContextualTutorScene =
  | 'clinic_diagram'
  | 'clinic_wrong'
  | 'sentences_revealed'
  | 'ielts_review'
  | 'guide_card'
  | 'byoc_syntax';

export interface ContextualTutorAskParams {
  scene: ContextualTutorScene;
  baseCefr?: BaseCefrLevel;
  trackId?: BenchmarkTrackId;
  title: string;
  content: string;
  exampleSentence?: string;
  userAnswer?: string;
  officialExplanation?: string;
  plainAnalogy?: string;
  stepByStep?: string[];
  priorTurn?: { q: string; a: string };
  question: string;
}

const SCENE_LABELS: Record<ContextualTutorScene, string> = {
  clinic_diagram: '英语基础诊所 · 图解理解',
  clinic_wrong: '英语基础诊所 · 错题复盘',
  sentences_revealed: '百句长难句 · 拆解复盘',
  ielts_review: '实战演练 · 交卷错题解析',
  guide_card: '核心方法卡',
  byoc_syntax: '个人语料 · 长难句拆解',
};

export function buildCefrAdaptiveTutorSystemPrompt(params: {
  slideContext: string;
  baseCefr?: BaseCefrLevel;
  trackId?: BenchmarkTrackId;
}): string {
  const level: BaseCefrLevel = params.baseCefr || 'B1';
  const trackId: BenchmarkTrackId = params.trackId || 'ielts';
  const roleLine =
    trackId === 'cet4'
      ? '你是一位严谨清晰的大学英语四级（CET-4）辅导助教。'
      : trackId === 'cet6'
        ? '你是一位严谨清晰的大学英语六级（CET-6）辅导助教。'
        : trackId === 'general'
          ? '你是一位严谨清晰的日常与职场实用英语辅导助教。'
          : '你是一位严谨清晰的英语与雅思实战辅导助教。';

  const depthRule =
    level === 'Pre-A2' || level === 'A2'
      ? `2. 当前学员底座为 ${level}：请按「意群分块」（用 " / " 划出核心主谓宾主干与完整高频短语块）做直观拆解，按整块意群给出自然中文含义，避免把英文拆碎成孤立单字机械对译；`
      : level === 'B1'
        ? '2. 当前学员底座为 B1：请按「主句骨架 + 从句/介词意群分块」点明结构边界，聚焦核心词伙搭配（collocation）与近义易混差异，跳过基础简单词释义，避免孤立单字机械对译；'
        : `2. 当前学员底座为 ${level}：请直接切入语篇逻辑衔接、同义替换精度与正式/自然语域（register）微妙差异进行高密度点拨，跳过基础语法与普通词义解释；`;

  return [
    roleLine,
    '请严格只依据下方提供的【当前学习上下文】回答学员追问，绝对禁止编造上下文之外的语音、词源或语法规则！',
    '回答铁律：',
    '1. 禁用生硬语言学术语，结合具体语境与生活化锚点直击卡点；',
    depthRule,
    '3. 严格控制在 180 字以内，分 2~3 行清爽作答，直接切入问题，不要客套寒暄。',
    '',
    '【当前学习上下文】',
    params.slideContext,
  ].join('\n');
}

export function buildContextualTutorContext(
  params: Omit<ContextualTutorAskParams, 'question'>
): string {
  const lines = [
    `当前场景：${SCENE_LABELS[params.scene] || params.scene}`,
    `当前要点：${params.title}`,
    `核心内容：${params.content}`,
  ];
  if (params.exampleSentence) {
    lines.push(`示例原句：${params.exampleSentence}`);
  }
  if (params.userAnswer) {
    lines.push(`学员作答：${params.userAnswer}`);
  }
  if (params.officialExplanation) {
    lines.push(`标准解析：${params.officialExplanation}`);
  }
  if (params.plainAnalogy) {
    lines.push(`白话比喻锚点：${params.plainAnalogy}`);
  }
  if (params.stepByStep && params.stepByStep.length > 0) {
    lines.push(`拆解步骤：\n- ${params.stepByStep.join('\n- ')}`);
  }
  if (params.priorTurn) {
    lines.push(`上一轮追问：${params.priorTurn.q}\n上一轮解答：${params.priorTurn.a}`);
  }
  return lines.join('\n');
}

export function buildContextualTutorClipboardPrompt(params: ContextualTutorAskParams): string {
  const slideContext = buildContextualTutorContext(params);
  return [
    buildCefrAdaptiveTutorSystemPrompt({
      slideContext,
      baseCefr: params.baseCefr,
      trackId: params.trackId,
    }),
    '',
    `【我的疑问】：${params.question}`,
  ].join('\n');
}

export async function askContextualTutor(
  params: ContextualTutorAskParams
): Promise<{ answer: string; sourceLabel: string }> {
  const slideContext = buildContextualTutorContext(params);
  const baseCefr: BaseCefrLevel = params.baseCefr || 'B1';
  const trackId: BenchmarkTrackId = params.trackId || 'ielts';

  // 1. Layer 1: User's own configured & unlocked BYOK key (DashScope / DeepSeek / SiliconFlow / etc.)
  if (isByokConfigured() && isVaultSessionUnlocked()) {
    const systemPrompt = buildCefrAdaptiveTutorSystemPrompt({
      slideContext,
      baseCefr,
      trackId,
    });
    const answer = await callOpenAiCompatible(systemPrompt, params.question);
    return { answer: answer.trim(), sourceLabel: '个人直连模型' };
  }

  // 2. Layer 2: Zero-cost Cloudflare Pages Edge Function (/api/tutor; cross-origin fallback on github.io mirror)
  const edgeOrigin =
    typeof window !== 'undefined' && window.location?.hostname?.toLowerCase().endsWith('github.io')
      ? 'https://ielts.204514.xyz'
      : '';
  const tutorUrl = `${edgeOrigin}/api/tutor`;
  const ac = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = ac ? setTimeout(() => ac.abort(), 9000) : null;
  try {
    const resp = await fetch(tutorUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: ac?.signal,
      body: JSON.stringify({
        question: params.question,
        slideContext,
        baseCefr,
        trackId,
      }),
    });
    if (resp.ok) {
      const data = (await resp.json()) as { answer?: string; model?: string };
      if (data?.answer) {
        return { answer: data.answer.trim(), sourceLabel: '在线免费助教' };
      }
    }
  } catch {
    // Fall through to Layer 3 clipboard guidance
  } finally {
    if (timer !== null) clearTimeout(timer);
  }

  throw new Error('TUTOR_FALLBACK_COPY');
}

export interface SlideTutorAskParams {
  lessonTitle: string;
  headline: string;
  explanation: string;
  exampleSentence?: string;
  plainAnalogy?: string;
  stepByStep?: string[];
  question: string;
}

export function buildSlideTutorSlideContext(params: Omit<SlideTutorAskParams, 'question'>): string {
  return buildContextualTutorContext({
    scene: 'guide_card',
    title: `${params.lessonTitle} · ${params.headline}`,
    content: params.explanation,
    exampleSentence: params.exampleSentence,
    plainAnalogy: params.plainAnalogy,
    stepByStep: params.stepByStep,
  });
}

export function buildSlideTutorClipboardPrompt(params: SlideTutorAskParams): string {
  return buildContextualTutorClipboardPrompt({
    scene: 'guide_card',
    title: `${params.lessonTitle} · ${params.headline}`,
    content: params.explanation,
    exampleSentence: params.exampleSentence,
    plainAnalogy: params.plainAnalogy,
    stepByStep: params.stepByStep,
    question: params.question,
  });
}

export async function askSlideTutor(
  params: SlideTutorAskParams
): Promise<{ answer: string; sourceLabel: string }> {
  return await askContextualTutor({
    scene: 'guide_card',
    title: `${params.lessonTitle} · ${params.headline}`,
    content: params.explanation,
    exampleSentence: params.exampleSentence,
    plainAnalogy: params.plainAnalogy,
    stepByStep: params.stepByStep,
    question: params.question,
  });
}
