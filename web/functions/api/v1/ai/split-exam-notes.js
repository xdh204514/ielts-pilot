// POST /api/v1/ai/split-exam-notes
// Light-tier Gemini exam mistake-note card splitter (24h Edge Cache, structured responseSchema).

import { runAiGuardedHandler } from '../../../_lib/aiGuard.js';
import { callGeminiGenerateContent } from '../../../_lib/gemini.js';
import { handleOptions, jsonResponse, readJsonBody } from '../../../_lib/http.js';

export { handleOptions as onRequestOptions };

const VALID_TRACKS = new Set(['general', 'ielts', 'cet4', 'cet6']);

const LEGACY_ERROR_TAGS = new Set([
  'plural_omission',
  'double_consonant',
  'silent_letter',
  'vowel_order',
  'slow_reflex',
  'listening_distractor',
  'listening_wordlimit',
  'tfng_overinference',
  'absolute_modifier',
  'subject_reversal',
  'reading_anchor_miss',
  'synonym_paraphrase',
]);

const NAMESPACED_ERROR_TAG_RE = /^(?:core|ielts|cet|cet4|cet6|general):[A-Za-z0-9_.-]+$/;

const SPLIT_EXAM_NOTES_SCHEMA = {
  type: 'OBJECT',
  properties: {
    cards: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          word: {
            type: 'STRING',
            description: 'Clean English word or collocation phrase (no Chinese text)',
          },
          zh: {
            type: 'STRING',
            description: 'Accurate Chinese POS and meaning',
          },
          note: {
            type: 'STRING',
            description: 'Back-of-card mistake reminder or nuance tip in Chinese',
          },
          errorTag: {
            type: 'STRING',
            description: 'Structured errorTag matching the track taxonomy',
          },
          isSpelling: {
            type: 'BOOLEAN',
            description: 'True if the card targets spelling/listening dictation accuracy',
          },
        },
        required: ['word', 'zh', 'note', 'errorTag', 'isSpelling'],
      },
    },
  },
  required: ['cards'],
};

function coerceValidErrorTag(rawTag, trackId) {
  const clean = String(rawTag ?? '').trim();
  if (LEGACY_ERROR_TAGS.has(clean) || NAMESPACED_ERROR_TAG_RE.test(clean)) {
    return clean;
  }
  if (trackId === 'cet4') return 'cet4:banked_cloze_pos';
  if (trackId === 'cet6') return 'cet6:banked_cloze_pos';
  if (trackId === 'general') return 'general:reading_paraphrase';
  return 'synonym_paraphrase';
}

function sanitizeCards(rawCards, trackId) {
  if (!Array.isArray(rawCards)) return [];
  const out = [];
  const seen = new Set();

  for (const item of rawCards) {
    if (!item || typeof item !== 'object') continue;
    const word = String(item.word ?? '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 120);
    if (!word || !/[A-Za-z]/.test(word)) continue;

    const dedupeKey = word.toLowerCase();
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    const zh = String(item.zh ?? '').trim().slice(0, 160) || '待补充中文释义';
    const note = String(item.note ?? '').trim().slice(0, 240);
    const errorTag = coerceValidErrorTag(item.errorTag, trackId);
    const isSpelling = Boolean(item.isSpelling);

    out.push({ word, zh, note, errorTag, isSpelling });
    if (out.length >= 40) break;
  }
  return out;
}

export async function onRequestPost(context) {
  return runAiGuardedHandler(
    context,
    async ({ request, corsOrigin }) => {
      const parsed = await readJsonBody(request, 64 * 1024);
      if (!parsed.ok) {
        return jsonResponse(
          { error: parsed.error, fallbackToLocal: true, message: parsed.message },
          parsed.status,
          corsOrigin
        );
      }

      const body = parsed.data;
      const rawTrack = String(body.trackId ?? 'ielts').trim();
      const trackId = VALID_TRACKS.has(rawTrack) ? rawTrack : 'ielts';
      const rawText = String(body.rawText ?? '').trim().slice(0, 6000);

      if (!rawText) {
        return jsonResponse(
          {
            error: 'INVALID_REQUEST',
            fallbackToLocal: true,
            message: 'rawText is required',
          },
          400,
          corsOrigin
        );
      }

      return {
        tier: 'light',
        allowCache: true,
        cacheTtlSec: 86400,
        cacheKeyInput: {
          route: 'v1/ai/split-exam-notes',
          v: 1,
          trackId,
          rawText,
        },
        data: { trackId, rawText },
      };
    },
    async ({ env, apiKey, model, data }) => {
      const trackDescZh =
        data.trackId === 'cet4'
          ? '大学英语四级（CET-4）'
          : data.trackId === 'cet6'
            ? '大学英语六级（CET-6）'
            : data.trackId === 'general'
              ? '日常与职场实用英语'
              : '剑桥雅思真题';

      const systemInstruction = [
        `你是一位专业的【${trackDescZh}】错题拆卡助手。`,
        '请将学员粘贴的错题笔记自动拆解为干净、去重的复习卡片列表（最多 40 张）。',
        '规则：',
        '1. word 只保留纯净英文单词或核心词伙短语，不得混入中文或编号；',
        '2. zh 给出精准词性与中文释义；',
        '3. note 给出简洁背面防错提醒（如混淆词、搭配、时态或听辨陷阱），绝不透题在正面；',
        '4. errorTag 优先使用标准标签（如 synonym_paraphrase / plural_omission / double_consonant / listening_distractor / cet4:banked_cloze_pos / cet4:paragraph_matching / cet4:translation_double_verb / cet6:academic_reading_logic / cet6:translation_nonfinite / general:reading_paraphrase / general:writing_register_tone）；',
        '5. 涉及拼写/复数/听写定位的词设 isSpelling=true，其余设 false。',
      ].join('\n');

      const result = await callGeminiGenerateContent({
        apiKey,
        model,
        systemInstruction,
        parts: [{ text: `请拆解以下错题笔记：\n${data.rawText}` }],
        responseSchema: SPLIT_EXAM_NOTES_SCHEMA,
        temperature: 0.15,
        maxOutputTokens: 4096,
        hasAudioInput: false,
        env,
      });

      const cards = sanitizeCards(result.parsedJson?.cards, data.trackId);

      return {
        responseBody: {
          cards,
          sourceLabel: '云端 Gemini 拆卡',
        },
        estimatedUsd: result.estimatedUsd,
        tokenUsage: result.tokenBreakdown,
      };
    }
  );
}
