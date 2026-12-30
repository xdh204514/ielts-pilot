// POST /api/v1/ai/word-context
// Light-tier Gemini contextual word gloss (7-day Edge Cache, structured responseSchema).

import { runAiGuardedHandler } from '../../../_lib/aiGuard.js';
import { callGeminiGenerateContent } from '../../../_lib/gemini.js';
import { handleOptions, jsonResponse, readJsonBody } from '../../../_lib/http.js';

export { handleOptions as onRequestOptions };

const VALID_CEFR = new Set(['Pre-A2', 'A2', 'B1', 'B2', 'C1']);

const WORD_CONTEXT_SCHEMA = {
  type: 'OBJECT',
  properties: {
    pos: {
      type: 'STRING',
      description: 'Part of speech in this exact sentence (e.g. v., n., adj., adv., phr.)',
    },
    contextualZh: {
      type: 'STRING',
      description: 'Accurate, natural Chinese meaning of the word in this exact sentence context',
    },
    note: {
      type: 'STRING',
      description: 'Concise CEFR-adaptive collocation or sense-group tip in Chinese (<= 60 chars)',
    },
  },
  required: ['pos', 'contextualZh', 'note'],
};

export async function onRequestPost(context) {
  return runAiGuardedHandler(
    context,
    async ({ request, corsOrigin }) => {
      const parsed = await readJsonBody(request, 32 * 1024);
      if (!parsed.ok) {
        return jsonResponse(
          { error: parsed.error, fallbackToLocal: true, message: parsed.message },
          parsed.status,
          corsOrigin
        );
      }

      const body = parsed.data;
      const word = String(body.word ?? '').trim().slice(0, 120);
      const sentence = String(body.sentence ?? '').trim().slice(0, 1000);
      const rawCefr = String(body.baseCefr ?? 'B1').trim();
      const baseCefr = VALID_CEFR.has(rawCefr) ? rawCefr : 'B1';

      if (!word || !sentence) {
        return jsonResponse(
          {
            error: 'INVALID_REQUEST',
            fallbackToLocal: true,
            message: 'word and sentence are required',
          },
          400,
          corsOrigin
        );
      }

      return {
        tier: 'light',
        allowCache: true,
        cacheTtlSec: 604800, // 7 days
        cacheKeyInput: {
          route: 'v1/ai/word-context',
          v: 1,
          word: word.toLowerCase(),
          sentence,
          baseCefr,
        },
        data: { word, sentence, baseCefr },
      };
    },
    async ({ env, apiKey, model, data }) => {
      const cefrHint =
        data.baseCefr === 'Pre-A2' || data.baseCefr === 'A2'
          ? '学员水平偏基础：note 请用生活化意群搭配说明，禁用晦涩语法术语。'
          : data.baseCefr === 'B1'
            ? '学员为 B1 水平：note 聚焦本句核心词伙搭配（collocation）与常见易混点。'
            : '学员为 B2/C1 水平：note 点明语域（register）色彩、隐含态度或精准同义替换。';

      const systemInstruction = [
        '你是一位英语语境词汇解析助教，只针对给定原句解释目标词在当前语境下的词性与贴切中文意思。',
        cefrHint,
        '严格按 JSON schema 输出，note 控制在 60 字以内，简洁直击重点。',
      ].join('\n');

      const result = await callGeminiGenerateContent({
        apiKey,
        model,
        systemInstruction,
        parts: [{ text: `目标词：${data.word}\n所在原句：${data.sentence}` }],
        responseSchema: WORD_CONTEXT_SCHEMA,
        temperature: 0.15,
        maxOutputTokens: 1024,
        hasAudioInput: false,
        env,
      });

      const obj = result.parsedJson || {};
      const pos = String(obj.pos ?? '').trim() || 'n./v.';
      const contextualZh = String(obj.contextualZh ?? '').trim() || '请结合整句语境理解';
      const note = String(obj.note ?? '').trim();

      return {
        responseBody: {
          pos,
          contextualZh,
          note,
        },
        estimatedUsd: result.estimatedUsd,
        tokenUsage: result.tokenBreakdown,
      };
    }
  );
}
