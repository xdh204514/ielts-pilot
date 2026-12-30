// Pure Web/Edge Gemini 3 REST API client, cost estimator, and safe audio base64 helpers.
// Zero Node-only imports so this runs identically on Cloudflare Workers and Node 22+.

export const DEFAULT_LIGHT_MODEL = 'gemini-3-flash';
export const DEFAULT_HEAVY_MODEL = 'gemini-3-flash';
export const GEMINI_FALLBACK_MODELS = [
  'gemini-3-flash',
  'gemini-3-flash-preview',
  'gemini-3.5-flash-lite',
];
export const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
export const MAX_AUDIO_BYTES = 15 * 1024 * 1024; // 15 MB
export const GEMINI_TIMEOUT_MS = 30_000; // 30s upstream timeout

const PRICING_PER_MILLION = {
  light: {
    inputText: 0.1,
    inputAudio: 0.3,
    output: 0.4,
    fallbackFloor: 0.0001,
  },
  heavy: {
    inputText: 0.5,
    inputAudio: 1.0,
    output: 3.0,
    fallbackFloor: 0.0005,
  },
};

export class GeminiUpstreamError extends Error {
  /**
   * @param {number} status
   * @param {string} message
   * @param {string} [code='GEMINI_UPSTREAM_ERROR']
   */
  constructor(status, message, code = 'GEMINI_UPSTREAM_ERROR') {
    super(message);
    this.name = 'GeminiUpstreamError';
    this.status = status;
    this.code = code;
  }
}

function roundUsd(value) {
  if (!Number.isFinite(value) || value < 0) return 0;
  return Math.round(value * 1_000_000) / 1_000_000;
}

function isLightModel(model) {
  return String(model || '').toLowerCase().includes('flash-lite');
}

function toSafeTokenInt(value) {
  const n = Number(value || 0);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.max(0, Math.round(n));
}

/**
 * Extracts exact text input, audio input, candidate output, and thinking token counts
 * from Gemini `usageMetadata`.
 *
 * @param {Record<string, any> | null | undefined} usageMetadata
 * @param {boolean} [hasAudioInput=false]
 * @returns {{
 *   inputTextTokens: number,
 *   inputAudioTokens: number,
 *   outputTokens: number,
 *   thoughtTokens: number,
 *   totalTokens: number,
 * }}
 */
export function extractGeminiTokenBreakdown(usageMetadata, hasAudioInput = false) {
  if (!usageMetadata || typeof usageMetadata !== 'object') {
    return {
      inputTextTokens: 0,
      inputAudioTokens: 0,
      outputTokens: 0,
      thoughtTokens: 0,
      totalTokens: 0,
    };
  }

  const promptTokenCount = toSafeTokenInt(usageMetadata.promptTokenCount);
  const outputTokens = toSafeTokenInt(usageMetadata.candidatesTokenCount);
  const thoughtTokens = toSafeTokenInt(usageMetadata.thoughtsTokenCount);

  let inputTextTokens = 0;
  let inputAudioTokens = 0;
  const details = Array.isArray(usageMetadata.promptTokensDetails)
    ? usageMetadata.promptTokensDetails
    : null;

  if (details && details.length > 0) {
    let rawAudioTokens = 0;
    for (const d of details) {
      if (String(d?.modality || '').toUpperCase() === 'AUDIO') {
        rawAudioTokens += toSafeTokenInt(d?.tokenCount);
      }
    }
    inputAudioTokens = Math.min(promptTokenCount, rawAudioTokens);
    inputTextTokens = Math.max(0, promptTokenCount - inputAudioTokens);
  } else if (hasAudioInput) {
    inputAudioTokens = promptTokenCount;
    inputTextTokens = 0;
  } else {
    inputAudioTokens = 0;
    inputTextTokens = promptTokenCount;
  }

  const totalTokens =
    inputTextTokens + inputAudioTokens + outputTokens + thoughtTokens;

  return {
    inputTextTokens,
    inputAudioTokens,
    outputTokens,
    thoughtTokens,
    totalTokens,
  };
}

/**
 * Official Google Gemini 3 Flash paid-tier pricing estimator based on `usageMetadata`:
 * - gemini-3* (gemini-3-flash / gemini-3-flash-preview):
 *   input text $0.50/1M, input audio $1.00/1M, output+thought $3.00/1M (fallback floor $0.0005)
 * - flash-lite (e.g. gemini-3.5-flash-lite fallback):
 *   input text $0.10/1M, input audio $0.30/1M, output+thought $0.40/1M (fallback floor $0.0001)
 * Always returns a finite non-negative float rounded to 6 decimal places.
 *
 * @param {string} model
 * @param {Record<string, any> | null | undefined} usageMetadata
 * @param {boolean} [hasAudioInput=false]
 * @returns {number}
 */
export function estimateGeminiCostUsd(model, usageMetadata, hasAudioInput = false) {
  const rates = isLightModel(model) ? PRICING_PER_MILLION.light : PRICING_PER_MILLION.heavy;
  if (!usageMetadata || typeof usageMetadata !== 'object') {
    return rates.fallbackFloor;
  }

  const breakdown = extractGeminiTokenBreakdown(usageMetadata, hasAudioInput);
  if (breakdown.totalTokens <= 0) {
    return rates.fallbackFloor;
  }

  const inputCost =
    (breakdown.inputTextTokens * rates.inputText +
      breakdown.inputAudioTokens * rates.inputAudio) /
    1_000_000;
  const outputCost =
    ((breakdown.outputTokens + breakdown.thoughtTokens) * rates.output) / 1_000_000;
  const rounded = roundUsd(inputCost + outputCost);
  return rounded > 0 ? rounded : 0.000001;
}

/**
 * Chunked safe conversion from Uint8Array/ArrayBuffer to standard Base64
 * without risking call-stack overflow on multi-megabyte audio buffers.
 *
 * @param {Uint8Array | ArrayBuffer | ArrayBufferView} input
 * @returns {string}
 */
export function uint8ArrayToBase64(input) {
  let bytes;
  if (input instanceof Uint8Array) {
    bytes = input;
  } else if (input instanceof ArrayBuffer) {
    bytes = new Uint8Array(input);
  } else if (ArrayBuffer.isView(input)) {
    bytes = new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
  } else {
    return '';
  }

  if (bytes.byteLength === 0) return '';

  const chunkSize = 0x4000; // 16 KB chunks to stay well below engine argument limits
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i += chunkSize) {
    const slice = bytes.subarray(i, Math.min(i + chunkSize, bytes.byteLength));
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

/**
 * Validates a Base64-encoded audio payload (optionally prefixed with a data URL header)
 * against a maximum decoded byte size (default 15 MB).
 *
 * @param {string} base64Str
 * @param {number} [maxBytes=MAX_AUDIO_BYTES]
 * @returns {{ ok: boolean, cleanBase64: string, byteSize: number, error?: string, message?: string }}
 */
export function validateBase64AudioSize(base64Str, maxBytes = MAX_AUDIO_BYTES) {
  if (typeof base64Str !== 'string') {
    return {
      ok: false,
      cleanBase64: '',
      byteSize: 0,
      error: 'INVALID_AUDIO_BASE64',
      message: 'audioBase64 must be a string',
    };
  }

  let trimmed = base64Str.trim();
  const dataUrlIdx = trimmed.indexOf(',');
  if (trimmed.startsWith('data:') && dataUrlIdx !== -1) {
    trimmed = trimmed.slice(dataUrlIdx + 1).trim();
  }
  const clean = trimmed.replace(/\s+/g, '');

  if (!clean) {
    return {
      ok: false,
      cleanBase64: '',
      byteSize: 0,
      error: 'EMPTY_AUDIO',
      message: 'Audio payload must not be empty',
    };
  }

  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(clean) || clean.length % 4 === 1) {
    return {
      ok: false,
      cleanBase64: '',
      byteSize: 0,
      error: 'INVALID_AUDIO_BASE64',
      message: 'audioBase64 is not valid base64',
    };
  }

  const padding = clean.endsWith('==') ? 2 : clean.endsWith('=') ? 1 : 0;
  const byteSize = Math.floor((clean.length * 3) / 4) - padding;

  if (byteSize <= 0) {
    return {
      ok: false,
      cleanBase64: '',
      byteSize: 0,
      error: 'EMPTY_AUDIO',
      message: 'Audio payload must not be empty',
    };
  }

  if (byteSize > maxBytes) {
    return {
      ok: false,
      cleanBase64: '',
      byteSize,
      error: 'AUDIO_TOO_LARGE',
      message: `Audio payload exceeds maximum size of ${maxBytes} bytes`,
    };
  }

  return {
    ok: true,
    cleanBase64: clean,
    byteSize,
  };
}

function stripJsonCodeFences(rawText) {
  const trimmed = String(rawText || '').trim();
  const fenced = /^```(?:json)?\s*([\s\S]*?)\s*```$/i.exec(trimmed);
  return fenced ? fenced[1].trim() : trimmed;
}

function tryRepairAndParseJson(rawText) {
  const stripped = stripJsonCodeFences(rawText).replace(/^\uFEFF/, '').trim();
  try {
    return JSON.parse(stripped);
  } catch {
    // Continue to substring extraction & lightweight repair
  }

  const candidates = [stripped];
  const firstBrace = stripped.indexOf('{');
  const lastBrace = stripped.lastIndexOf('}');
  const firstBracket = stripped.indexOf('[');
  const lastBracket = stripped.lastIndexOf(']');

  if (
    firstBracket !== -1 &&
    lastBracket > firstBracket &&
    (firstBrace === -1 || firstBracket < firstBrace)
  ) {
    candidates.push(stripped.slice(firstBracket, lastBracket + 1));
  }
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    candidates.push(stripped.slice(firstBrace, lastBrace + 1));
  }

  for (const cand of candidates) {
    try {
      return JSON.parse(cand);
    } catch {
      const repaired = cand.replace(/,\s*([}\]])/g, '$1');
      if (repaired !== cand) {
        try {
          return JSON.parse(repaired);
        } catch {
          // keep trying remaining candidates
        }
      }
    }
  }

  throw new Error('UNPARSEABLE_JSON');
}

function buildModelFallbackChain(primaryModel) {
  const chain = [primaryModel];
  for (const candidate of GEMINI_FALLBACK_MODELS) {
    if (!chain.includes(candidate)) {
      chain.push(candidate);
    }
  }
  return chain;
}

function buildDefaultThinkingConfig(targetModel) {
  const lower = String(targetModel || '')
    .trim()
    .toLowerCase()
    .replace(/^models\//, '');
  if (lower.startsWith('gemini-3')) {
    return { thinkingLevel: 'low' };
  }
  return undefined;
}

function isThinkingConfigBadRequest(status, rawOrParsedErr) {
  if (status !== 400) return false;
  return /thinkingConfig|thinking_config|thinkingLevel|thinking_level|thinkingBudget|thinking_budget|Unknown name/i.test(
    String(rawOrParsedErr || '')
  );
}

/**
 * Calls the Gemini REST `generateContent` endpoint.
 * Supports:
 * 1. `fetchImpl` / `env.GEMINI_FETCH_IMPL` for isolated unit tests;
 * 2. `env.GEMINI_US_PROXY` Cloudflare Service Binding (routes through US-West `wnam`
 *    Durable Object so China direct-connect / HKG edge colos never trigger HTTP 400
 *    "User location is not supported for the API use.");
 * 3. Optional `env.GEMINI_API_BASE` + `env.GEMINI_PROXY_SECRET` custom gateway override.
 *
 * @param {object} params
 * @param {string} params.apiKey
 * @param {string} params.model
 * @param {string} [params.systemInstruction]
 * @param {Array<Record<string, any>>} params.parts
 * @param {Record<string, any>} [params.responseSchema]
 * @param {Record<string, any> | null} [params.thinkingConfig]
 * @param {number} [params.temperature=0.2]
 * @param {number} [params.maxOutputTokens=1024]
 * @param {boolean} [params.hasAudioInput=false]
 * @param {number} [params.timeoutMs=GEMINI_TIMEOUT_MS]
 * @param {typeof fetch} [params.fetchImpl]
 * @param {Record<string, any>} [params.env]
 */
export async function callGeminiGenerateContent({
  apiKey,
  model,
  systemInstruction,
  parts,
  responseSchema,
  thinkingConfig,
  temperature = 0.2,
  maxOutputTokens = 1024,
  hasAudioInput = false,
  timeoutMs = GEMINI_TIMEOUT_MS,
  fetchImpl,
  env,
}) {
  const cleanKey = typeof apiKey === 'string' ? apiKey.trim() : '';
  const cleanModel = typeof model === 'string' && model.trim() ? model.trim() : DEFAULT_LIGHT_MODEL;
  if (!cleanKey) {
    throw new GeminiUpstreamError(503, 'GEMINI_API_KEY is missing', 'AI_NOT_CONFIGURED');
  }

  const customTestFetcher =
    typeof fetchImpl === 'function'
      ? fetchImpl
      : typeof env?.GEMINI_FETCH_IMPL === 'function'
        ? env.GEMINI_FETCH_IMPL
        : null;

  const serviceProxy =
    !customTestFetcher &&
    env?.GEMINI_US_PROXY &&
    typeof env.GEMINI_US_PROXY.fetch === 'function'
      ? env.GEMINI_US_PROXY
      : null;

  const rawApiBase =
    typeof env?.GEMINI_API_BASE === 'string' && env.GEMINI_API_BASE.trim()
      ? env.GEMINI_API_BASE.trim()
      : GEMINI_API_BASE;
  const resolvedApiBase = rawApiBase.replace(/\/+$/, '');
  const proxySecret =
    typeof env?.GEMINI_PROXY_SECRET === 'string' ? env.GEMINI_PROXY_SECRET.trim() : '';

  const fetcher = customTestFetcher
    ? customTestFetcher
    : serviceProxy
      ? async (url, init) => {
          try {
            return await serviceProxy.fetch(new Request(url, init));
          } catch (proxyErr) {
            if (proxyErr && proxyErr.name === 'AbortError') {
              throw proxyErr;
            }
            if (typeof globalThis.fetch === 'function') {
              return await globalThis.fetch(url, init);
            }
            throw proxyErr;
          }
        }
      : globalThis.fetch;

  if (typeof fetcher !== 'function') {
    throw new GeminiUpstreamError(500, 'No fetch implementation available', 'GEMINI_FETCH_MISSING');
  }

  const effectiveTimeoutMs =
    typeof timeoutMs === 'number' && Number.isFinite(timeoutMs) && timeoutMs > 0
      ? timeoutMs
      : GEMINI_TIMEOUT_MS;

  const invokeOnce = async (targetModel, resolvedThinkingConfig) => {
    const endpoint = `${resolvedApiBase}/${encodeURIComponent(targetModel)}:generateContent?key=${encodeURIComponent(cleanKey)}`;
    const reqHeaders = {
      'Content-Type': 'application/json',
      ...(proxySecret ? { 'X-Gemini-Proxy-Secret': proxySecret } : {}),
    };
    const generationConfig = {
      temperature,
      maxOutputTokens,
      ...(responseSchema
        ? {
            responseMimeType: 'application/json',
            responseSchema,
          }
        : {}),
      ...(resolvedThinkingConfig ? { thinkingConfig: resolvedThinkingConfig } : {}),
    };

    const payload = {
      ...(systemInstruction
        ? { systemInstruction: { parts: [{ text: systemInstruction }] } }
        : {}),
      contents: [{ role: 'user', parts }],
      generationConfig,
    };

    const controller = new AbortController();
    let timedOut = false;
    let timerId = null;
    const timeoutPromise = new Promise((_, reject) => {
      timerId = setTimeout(() => {
        timedOut = true;
        controller.abort(new Error(`Gemini request timed out after ${effectiveTimeoutMs}ms`));
        reject(
          new GeminiUpstreamError(
            504,
            `Gemini request timed out after ${effectiveTimeoutMs}ms`,
            'GEMINI_TIMEOUT'
          )
        );
      }, effectiveTimeoutMs);
    });

    try {
      const fetchPromise = Promise.resolve().then(() =>
        fetcher(endpoint, {
          method: 'POST',
          headers: reqHeaders,
          body: JSON.stringify(payload),
          signal: controller.signal,
        })
      );
      fetchPromise.catch(() => {});
      return await Promise.race([fetchPromise, timeoutPromise]);
    } catch (err) {
      if (err instanceof GeminiUpstreamError) {
        throw err;
      }
      if (timedOut || controller.signal.aborted || (err && err.name === 'AbortError')) {
        throw new GeminiUpstreamError(
          504,
          `Gemini request timed out after ${effectiveTimeoutMs}ms`,
          'GEMINI_TIMEOUT'
        );
      }
      throw new GeminiUpstreamError(
        502,
        `Gemini network request failed: ${err instanceof Error ? err.message : String(err)}`,
        'GEMINI_NETWORK_ERROR'
      );
    } finally {
      if (timerId !== null) {
        clearTimeout(timerId);
      }
    }
  };

  const readUpstreamErrorDetail = async (resp) => {
    let errDetail = `Gemini upstream HTTP ${resp.status}`;
    let rawErr = '';
    try {
      rawErr = await resp.text();
      if (rawErr) {
        try {
          const parsedErr = JSON.parse(rawErr);
          const msg = parsedErr?.error?.message;
          if (typeof msg === 'string' && msg.trim()) {
            errDetail = msg.trim();
          } else {
            errDetail = rawErr.slice(0, 300);
          }
        } catch {
          errDetail = rawErr.slice(0, 300);
        }
      }
    } catch {
      // keep default errDetail
    }
    return { errDetail, rawErr };
  };

  const modelChain = buildModelFallbackChain(cleanModel);
  let resp = null;
  let activeModel = cleanModel;
  let last404Detail = '';

  for (const candidateModel of modelChain) {
    activeModel = candidateModel;
    const candidateThinking =
      thinkingConfig === null
        ? undefined
        : thinkingConfig !== undefined
          ? thinkingConfig
          : buildDefaultThinkingConfig(candidateModel);

    resp = await invokeOnce(candidateModel, candidateThinking);

    if (!resp.ok && candidateThinking && resp.status === 400) {
      const { errDetail, rawErr } = await readUpstreamErrorDetail(resp);
      if (isThinkingConfigBadRequest(resp.status, `${errDetail} ${rawErr}`)) {
        resp = await invokeOnce(candidateModel, undefined);
      } else {
        throw new GeminiUpstreamError(resp.status, errDetail, 'GEMINI_UPSTREAM_ERROR');
      }
    }

    if (resp.status === 404) {
      const { errDetail } = await readUpstreamErrorDetail(resp);
      last404Detail = errDetail;
      resp = null;
      continue;
    }

    if (!resp.ok) {
      const { errDetail } = await readUpstreamErrorDetail(resp);
      throw new GeminiUpstreamError(resp.status, errDetail, 'GEMINI_UPSTREAM_ERROR');
    }

    break;
  }

  if (!resp) {
    throw new GeminiUpstreamError(
      404,
      last404Detail || `Gemini model ${cleanModel} returned HTTP 404`,
      'GEMINI_UPSTREAM_ERROR'
    );
  }

  let data;
  try {
    data = await resp.json();
  } catch {
    throw new GeminiUpstreamError(502, 'Gemini returned non-JSON response body', 'GEMINI_INVALID_JSON');
  }

  const finishReason =
    typeof data?.candidates?.[0]?.finishReason === 'string'
      ? data.candidates[0].finishReason.trim()
      : '';
  const finishSuffix = finishReason ? ` (finishReason=${finishReason})` : '';

  const candidateParts = data?.candidates?.[0]?.content?.parts;
  const text = Array.isArray(candidateParts)
    ? candidateParts
        .filter((p) => p && typeof p.text === 'string' && !p.thought)
        .map((p) => p.text)
        .join('')
        .trim()
    : '';

  if (!text) {
    throw new GeminiUpstreamError(
      502,
      `Gemini returned empty candidate text${finishSuffix}`,
      'GEMINI_EMPTY_RESPONSE'
    );
  }

  let parsedJson = null;
  if (responseSchema) {
    try {
      parsedJson = tryRepairAndParseJson(text);
    } catch {
      throw new GeminiUpstreamError(
        502,
        `Gemini response could not be parsed as structured JSON${finishSuffix}`,
        'GEMINI_INVALID_JSON'
      );
    }
  }

  const usageMetadata = data?.usageMetadata || null;
  const tokenBreakdown = extractGeminiTokenBreakdown(usageMetadata, hasAudioInput);
  const estimatedUsd = estimateGeminiCostUsd(activeModel, usageMetadata, hasAudioInput);

  return {
    text,
    parsedJson,
    usageMetadata,
    tokenBreakdown,
    estimatedUsd,
    model: activeModel,
  };
}
