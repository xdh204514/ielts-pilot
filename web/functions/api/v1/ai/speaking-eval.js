// POST /api/v1/ai/speaking-eval
// Heavy-tier native multimodal Gemini speaking evaluator:
// 1) Enforces CORS + Switch 1 JWT Auth
// 2) Runs deterministic VAD silence gate (0 Gemini calls, 0 quota deducted)
// 3) Resolves audio via inline audioBase64 (<= 15MB) -> R2 users/${uid}/audio/${mediaId} -> text transcript fallback
// 4) Single multimodal Gemini call returning verbatimTranscript (preserving um/uh/er fillers),
//    pronunciationBand, pronunciationFixes, 4-criterion speakingReview, and clinicAtomIds.

import { runAiGuardedHandler } from '../../../_lib/aiGuard.js';
import {
  callGeminiGenerateContent,
  MAX_AUDIO_BYTES,
  uint8ArrayToBase64,
  validateBase64AudioSize,
} from '../../../_lib/gemini.js';
import { handleOptions, jsonResponse, readJsonBody } from '../../../_lib/http.js';

export { handleOptions as onRequestOptions };

const VALID_TRACKS = new Set(['general', 'ielts', 'cet4', 'cet6']);
const MEDIA_ID_RE = /^[A-Za-z0-9_-]{4,96}$/;
const MAX_SPEAKING_JSON_BYTES = 22 * 1024 * 1024; // accommodates 15 MB binary audio as Base64 (~20 MB)

const SPEAKING_EVAL_SCHEMA = {
  type: 'OBJECT',
  properties: {
    overallScoreLabel: {
      type: 'STRING',
      description: 'Overall speaking score label (e.g. Band 6.5, CEFR B2)',
    },
    verbatimTranscript: {
      type: 'STRING',
      description:
        'Strict word-for-word transcript preserving fillers (um, uh, er, like), hesitations, and self-corrections',
    },
    pronunciationBand: {
      type: 'STRING',
      description: 'Pronunciation band score (0-9 in 0.5 steps) when audio is supplied; empty string if text-only',
    },
    pronunciationNote: {
      type: 'STRING',
      description: 'Concrete Chinese summary of pronunciation, stress, linking, and intonation',
    },
    pronunciationFixes: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          wordOrPhrase: { type: 'STRING' },
          issueZh: { type: 'STRING' },
          tipZh: { type: 'STRING' },
          timestampHint: { type: 'STRING' },
        },
        required: ['wordOrPhrase', 'issueZh', 'tipZh'],
      },
    },
    fluencyAndCoherence: {
      type: 'OBJECT',
      properties: {
        band: { type: 'STRING' },
        comment: { type: 'STRING' },
        evidence: { type: 'STRING' },
      },
      required: ['band', 'comment', 'evidence'],
    },
    lexicalResource: {
      type: 'OBJECT',
      properties: {
        band: { type: 'STRING' },
        comment: { type: 'STRING' },
        evidence: { type: 'STRING' },
      },
      required: ['band', 'comment', 'evidence'],
    },
    grammaticalRangeAndAccuracy: {
      type: 'OBJECT',
      properties: {
        band: { type: 'STRING' },
        comment: { type: 'STRING' },
        evidence: { type: 'STRING' },
      },
      required: ['band', 'comment', 'evidence'],
    },
    feedbackZh: {
      type: 'STRING',
      description: 'Concise overall Chinese diagnostic feedback integrating VAD metrics and audio/text observations',
    },
    upgradedExpressions: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          phrase: { type: 'STRING' },
          zh: { type: 'STRING' },
        },
        required: ['phrase', 'zh'],
      },
    },
    clinicAtomIds: {
      type: 'ARRAY',
      items: { type: 'STRING' },
    },
  },
  required: [
    'overallScoreLabel',
    'verbatimTranscript',
    'pronunciationBand',
    'pronunciationNote',
    'pronunciationFixes',
    'fluencyAndCoherence',
    'lexicalResource',
    'grammaticalRangeAndAccuracy',
    'feedbackZh',
    'upgradedExpressions',
    'clinicAtomIds',
  ],
};

function sanitizeAudioMimeType(raw) {
  const base = String(raw ?? 'audio/webm')
    .split(';')[0]
    .trim()
    .toLowerCase();
  if (base.startsWith('audio/') || base === 'application/ogg') {
    return base;
  }
  return 'audio/webm';
}

function normalizeVadMetrics(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const totalDurationSec = Number(raw.totalDurationSec);
  const voicedDurationSec = Number(raw.voicedDurationSec);
  const voicedRatio = Number(raw.voicedRatio);
  const pauseCountOver350Ms = Number(raw.pauseCountOver350Ms ?? 0);
  const maxPauseMs = Number(raw.maxPauseMs ?? 0);

  if (
    !Number.isFinite(totalDurationSec) ||
    !Number.isFinite(voicedDurationSec) ||
    !Number.isFinite(voicedRatio)
  ) {
    return null;
  }

  return {
    totalDurationSec: Math.max(0, totalDurationSec),
    voicedDurationSec: Math.max(0, voicedDurationSec),
    voicedRatio: Math.max(0, Math.min(1, voicedRatio)),
    pauseCountOver350Ms: Number.isFinite(pauseCountOver350Ms)
      ? Math.max(0, Math.round(pauseCountOver350Ms))
      : 0,
    maxPauseMs: Number.isFinite(maxPauseMs) ? Math.max(0, maxPauseMs) : 0,
    ...(typeof raw.avgRms === 'number' && Number.isFinite(raw.avgRms)
      ? { avgRms: raw.avgRms }
      : {}),
  };
}

function normalizeHalfBand(raw, fallback = '6.0') {
  const match = /(\d(?:\.\d+)?)/.exec(String(raw ?? ''));
  if (!match) return fallback;
  const n = Number(match[1]);
  if (!Number.isFinite(n) || n < 0 || n > 9) return fallback;
  const snapped = Math.round(n * 2) / 2;
  return Number.isInteger(snapped) ? String(snapped) : snapped.toFixed(1);
}

function normalizeCriterion(raw, fallbackComment) {
  const obj = raw && typeof raw === 'object' ? raw : {};
  return {
    band: normalizeHalfBand(obj.band, '6.0'),
    comment: String(obj.comment ?? '').trim() || fallbackComment,
    evidence: String(obj.evidence ?? '').trim(),
  };
}

export async function onRequestPost(context) {
  return runAiGuardedHandler(
    context,
    async ({ request, env, auth, corsOrigin }) => {
      const parsed = await readJsonBody(request, MAX_SPEAKING_JSON_BYTES);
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
      const partLabel = String(body.partLabel ?? 'Part 2').trim().slice(0, 80) || 'Part 2';
      const promptText = String(body.promptText ?? '').trim().slice(0, 3000);
      const transcript = String(body.transcript ?? '').trim().slice(0, 8000);
      const vadMetrics = normalizeVadMetrics(body.vadMetrics);

      if (!promptText || !vadMetrics) {
        return jsonResponse(
          {
            error: 'INVALID_REQUEST',
            fallbackToLocal: true,
            message: 'promptText and valid vadMetrics are required',
          },
          400,
          corsOrigin
        );
      }

      // Pre-guard deterministic VAD silence check: 0 Gemini calls, 0 quota deducted!
      if (
        (vadMetrics.totalDurationSec >= 3 && vadMetrics.voicedRatio < 0.08) ||
        vadMetrics.voicedDurationSec < 1.0
      ) {
        return {
          earlyResponseBody: {
            trackId,
            vadMetrics,
            silenceBlocked: true,
            feedbackZh: `本地声学 VAD 检测到有效发声时长仅 ${vadMetrics.voicedDurationSec.toFixed(1)}s（发声占比 ${Math.round(vadMetrics.voicedRatio * 100)}%），未达到有效口语作答阈值，请重新开口录制后再评估。`,
            upgradedExpressions: [],
            clinicAtomIds: ['atom:clinic:phonetics_l1_1'],
            sourceLabel: '本地声学 VAD 拦截',
          },
        };
      }

      // Multimodal audio input resolution:
      // Priority 1: inline audioBase64 -> Priority 2: R2 mediaId -> Priority 3: text-only transcript
      let inlineAudioPart = null;

      if (typeof body.audioBase64 === 'string' && body.audioBase64.trim()) {
        const audioCheck = validateBase64AudioSize(body.audioBase64, MAX_AUDIO_BYTES);
        if (!audioCheck.ok) {
          return jsonResponse(
            {
              error: audioCheck.error,
              fallbackToLocal: true,
              message: audioCheck.message,
            },
            audioCheck.error === 'AUDIO_TOO_LARGE' ? 413 : 400,
            corsOrigin
          );
        }
        inlineAudioPart = {
          inlineData: {
            mimeType: sanitizeAudioMimeType(body.audioMimeType),
            data: audioCheck.cleanBase64,
          },
        };
      } else if (typeof body.mediaId === 'string' && body.mediaId.trim()) {
        const mediaId = body.mediaId.trim();
        if (!MEDIA_ID_RE.test(mediaId)) {
          return jsonResponse(
            {
              error: 'INVALID_MEDIA_ID',
              fallbackToLocal: true,
              message: 'mediaId must match /^[A-Za-z0-9_-]{4,96}$/',
            },
            400,
            corsOrigin
          );
        }
        if (!env?.USER_AUDIO_BUCKET) {
          if (!transcript) {
            return jsonResponse(
              {
                error: 'SERVER_MISCONFIGURED',
                fallbackToLocal: true,
                message: 'USER_AUDIO_BUCKET binding is not configured',
              },
              500,
              corsOrigin
            );
          }
        } else {
          const r2Key = `users/${auth.user.user_id}/audio/${mediaId}`;
          const obj = await env.USER_AUDIO_BUCKET.get(r2Key);
          if (!obj) {
            if (!transcript) {
              return jsonResponse(
                {
                  error: 'MEDIA_NOT_FOUND',
                  fallbackToLocal: true,
                  message: 'Audio recording not found in cloud storage',
                },
                404,
                corsOrigin
              );
            }
          } else {
            if (Number(obj.size || 0) > MAX_AUDIO_BYTES) {
              return jsonResponse(
                {
                  error: 'AUDIO_TOO_LARGE',
                  fallbackToLocal: true,
                  message: `Audio file exceeds maximum size of ${MAX_AUDIO_BYTES} bytes`,
                },
                413,
                corsOrigin
              );
            }
            const bytes = new Uint8Array(await obj.arrayBuffer());
            if (bytes.byteLength > 0) {
              const b64 = uint8ArrayToBase64(bytes);
              inlineAudioPart = {
                inlineData: {
                  mimeType: sanitizeAudioMimeType(
                    obj.httpMetadata?.contentType || body.audioMimeType
                  ),
                  data: b64,
                },
              };
            }
          }
        }
      }

      if (!inlineAudioPart && !transcript) {
        return jsonResponse(
          {
            error: 'MISSING_AUDIO_OR_TRANSCRIPT',
            fallbackToLocal: true,
            message: 'Provide audioBase64, mediaId, or transcript for speaking evaluation',
          },
          400,
          corsOrigin
        );
      }

      return {
        tier: 'heavy',
        allowCache: false,
        data: {
          trackId,
          partLabel,
          promptText,
          vadMetrics,
          transcript,
          inlineAudioPart,
          hasAudioInput: Boolean(inlineAudioPart),
        },
      };
    },
    async ({ env, apiKey, model, data }) => {
      const { vadMetrics, hasAudioInput } = data;
      const vadSummary = `总时长 ${vadMetrics.totalDurationSec.toFixed(1)}s，有效发声 ${vadMetrics.voicedDurationSec.toFixed(1)}s（发声占比 ${Math.round(vadMetrics.voicedRatio * 100)}%），>350ms 停顿 ${vadMetrics.pauseCountOver350Ms} 次（最长停顿 ${Math.round(vadMetrics.maxPauseMs)}ms）`;

      const systemInstruction = hasAudioInput
        ? [
            '你是一位严谨客观的雅思/实用英语多模态口语考官，能够直接听取学员原始音频并一步完成逐词转写、发音诊断与四维评分。',
            '核心铁律：',
            '1. verbatimTranscript 必须做严格逐词转写，务必如实保留所有口头禅与停顿填充词（如 um, uh, er, like, you know）、重复与自我修正（self-corrections），严禁帮学员美化语法或删掉语气词！',
            '2. 基于真实音频评估发音（pronunciationBand 填 0~9 的 0.5 步长数字，如 "6.5"），并在 pronunciationFixes 中列出具体出错的单词/短语、中文发音问题诊断（如重音错位、吞尾音、元音混淆）、可实操纠音技巧（tipZh）和可选时间点提示（timestampHint，如 "0:12"）。',
            '3. fluencyAndCoherence、lexicalResource、grammaticalRangeAndAccuracy 各自给出 0~9（0.5 步长）band、中文诊断 comment 与引用学员原话的 evidence，严禁分数虚高。',
            '4. upgradedExpressions 提供 3~5 条针对学员原话的地道提分替换词伙；clinicAtomIds 按问题回流至 L2 诊所原子（如 atom:clinic:phonetics_l1_1 / atom:clinic:phonetics_minimal_pairs / atom:clinic:out_tense_passive / atom:clinic:out_discourse_logic）。',
          ].join('\n')
        : [
            '你是一位客观严谨的英语口语考官，目前仅收到文字转写与本地声学 VAD 指标（无原始音频）。',
            '核心铁律：',
            '1. verbatimTranscript 保持与学员提供的文字转写一致；',
            '2. 无音频时绝对禁止虚构发音打分：pronunciationBand 必须为空字符串 ""，pronunciationNote 固定说明“基于文字转写无法评估发音与语调（Pronunciation 不予评分）”，pronunciationFixes 返回空数组 []；',
            '3. 结合 VAD 停顿与发声指标客观评估 fluencyAndCoherence、lexicalResource、grammaticalRangeAndAccuracy（0~9，0.5 步长）。',
          ].join('\n');

      const textPrompt = [
        `赛道：${data.trackId} | 环节：${data.partLabel}`,
        `口语题目：\n${data.promptText}`,
        `本地声学 VAD 指标：${vadSummary}`,
        data.transcript ? `参考文字转写：\n${data.transcript}` : '',
        hasAudioInput
          ? '请直接听取附带音频，按 JSON schema 一次性输出逐词转写、发音纠错清单与多维评分。'
          : '请基于上述文字转写与 VAD 指标，按 JSON schema 输出多维评分。',
      ]
        .filter(Boolean)
        .join('\n\n');

      const parts = data.inlineAudioPart
        ? [data.inlineAudioPart, { text: textPrompt }]
        : [{ text: textPrompt }];

      const result = await callGeminiGenerateContent({
        apiKey,
        model,
        systemInstruction,
        parts,
        responseSchema: SPEAKING_EVAL_SCHEMA,
        temperature: 0.2,
        maxOutputTokens: 8192,
        hasAudioInput,
        env,
      });

      const obj = result.parsedJson || {};
      const verbatimTranscript =
        String(obj.verbatimTranscript ?? '').trim() || data.transcript || '';

      const pronunciationBand = hasAudioInput
        ? normalizeHalfBand(obj.pronunciationBand, '6.0')
        : '';

      const pronunciationNote = hasAudioInput
        ? String(obj.pronunciationNote ?? '').trim() || '已结合原始录音完成发音、重音与语调评估。'
        : '基于文字转写无法评估发音与语调（Pronunciation 不予评分）';

      const pronunciationFixes =
        hasAudioInput && Array.isArray(obj.pronunciationFixes)
          ? obj.pronunciationFixes
              .filter((f) => f && typeof f === 'object')
              .map((f) => ({
                wordOrPhrase: String(f.wordOrPhrase ?? '').trim(),
                issueZh: String(f.issueZh ?? '').trim(),
                tipZh: String(f.tipZh ?? '').trim(),
                ...(f.timestampHint ? { timestampHint: String(f.timestampHint).trim() } : {}),
              }))
              .filter((f) => f.wordOrPhrase && f.issueZh)
              .slice(0, 12)
          : [];

      const fluencyAndCoherence = normalizeCriterion(
        obj.fluencyAndCoherence,
        '建议减少句中停顿，使用自然连接词串起核心观点。'
      );
      const lexicalResource = normalizeCriterion(
        obj.lexicalResource,
        '可增加精准主题词伙，减少高频泛用词重复。'
      );
      const grammaticalRangeAndAccuracy = normalizeCriterion(
        obj.grammaticalRangeAndAccuracy,
        '注意时态一致性与主从句连接准确度。'
      );

      const upgradedExpressions = Array.isArray(obj.upgradedExpressions)
        ? obj.upgradedExpressions
            .filter((e) => e && typeof e === 'object')
            .map((e) => ({
              phrase: String(e.phrase ?? '').trim(),
              zh: String(e.zh ?? '').trim(),
            }))
            .filter((e) => e.phrase && e.zh)
            .slice(0, 8)
        : [];

      const clinicAtomIds = Array.isArray(obj.clinicAtomIds)
        ? Array.from(
            new Set(obj.clinicAtomIds.map((id) => String(id ?? '').trim()).filter(Boolean))
          )
        : [];

      const overallScoreLabel =
        String(obj.overallScoreLabel ?? '').trim() ||
        `Band ${normalizeHalfBand(
          (Number(fluencyAndCoherence.band) +
            Number(lexicalResource.band) +
            Number(grammaticalRangeAndAccuracy.band) +
            (pronunciationBand ? Number(pronunciationBand) : 0)) /
            (pronunciationBand ? 4 : 3),
          '6.0'
        )}`;

      const feedbackZh =
        String(obj.feedbackZh ?? '').trim() ||
        `声学指标：${vadSummary}。流利与连贯：${fluencyAndCoherence.comment}`;

      const speakingReview = {
        verbatimTranscript,
        ...(pronunciationBand ? { pronunciationBand } : {}),
        pronunciationNote,
        pronunciationFixes,
        fluencyAndCoherence,
        lexicalResource,
        grammaticalRangeAndAccuracy,
        upgradedExpressions,
      };

      return {
        responseBody: {
          trackId: data.trackId,
          overallScoreLabel,
          vadMetrics,
          silenceBlocked: false,
          verbatimTranscript,
          pronunciationFixes,
          speakingReview,
          feedbackZh,
          upgradedExpressions,
          clinicAtomIds,
          sourceLabel: hasAudioInput ? '云端 Gemini 多模态口语诊断' : '云端 Gemini 口语诊断',
        },
        estimatedUsd: result.estimatedUsd,
        tokenUsage: result.tokenBreakdown,
      };
    }
  );
}
