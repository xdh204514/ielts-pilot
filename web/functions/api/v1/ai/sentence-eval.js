// POST /api/v1/ai/sentence-eval
// Dynamic tier routing:
// - mode === 'micro_sentence' -> light tier (gemini-3-flash, 24h Edge Cache)
// - mode === 'cet_paragraph_translation' -> heavy tier (gemini-3-flash, no cache, 15-pt 5-band rubric + L2 errorTag reflow)

import { runAiGuardedHandler } from '../../../_lib/aiGuard.js';
import { callGeminiGenerateContent } from '../../../_lib/gemini.js';
import { handleOptions, jsonResponse, readJsonBody } from '../../../_lib/http.js';

export { handleOptions as onRequestOptions };

const VALID_TRACKS = new Set(['general', 'ielts', 'cet4', 'cet6']);
const VALID_VERDICTS = new Set(['pass', 'polish', 'needs_fix']);

const ERROR_TAG_TO_ATOMS = {
  'core:double_predicate': ['atom:clinic:out_double_verb', 'atom:clinic:spine_g10'],
  'core:tense_voice': ['atom:clinic:out_tense_passive', 'atom:clinic:spine_l2_5'],
  'core:comma_splice': ['atom:clinic:out_punctuation_splice'],
  'core:articles': ['atom:clinic:out_articles_uncountable'],
  'core:discourse_logic': ['atom:clinic:out_discourse_logic'],
  'cet:translation_double_verb': ['atom:clinic:out_double_verb', 'atom:clinic:spine_g10'],
  'cet:translation_tense_voice': ['atom:clinic:out_tense_passive', 'atom:clinic:spine_l2_5'],
  'cet:translation_comma_splice': ['atom:clinic:out_punctuation_splice'],
  'cet4:translation_double_verb': ['atom:clinic:out_double_verb', 'atom:clinic:spine_g10'],
  'cet4:translation_sva': ['atom:clinic:spine_l1_4', 'atom:clinic:out_tense_passive'],
  'cet4:translation_clause_order': ['atom:clinic:spine_l2_1', 'atom:clinic:spine_l1_5'],
  'cet6:translation_double_verb': ['atom:clinic:out_double_verb', 'atom:clinic:spine_g10'],
  'cet6:translation_nonfinite': ['atom:clinic:spine_g10', 'atom:clinic:spine_l2_4'],
  'cet6:translation_passive_formal': ['atom:clinic:out_tense_passive', 'atom:clinic:spine_l2_5'],
  'ielts:writing_double_verb': ['atom:clinic:out_double_verb', 'atom:clinic:spine_g10'],
  'general:writing_double_verb': ['atom:clinic:out_double_verb', 'atom:clinic:spine_g10'],
  'general:writing_comma_splice': ['atom:clinic:out_punctuation_splice'],
};

const SENTENCE_EVAL_SCHEMA = {
  type: 'OBJECT',
  properties: {
    verdict: {
      type: 'STRING',
      enum: ['pass', 'polish', 'needs_fix'],
    },
    score: {
      type: 'NUMBER',
      description: 'Numeric score (0-15 for CET paragraph translation; 0-100 for micro sentence)',
    },
    feedbackZh: {
      type: 'STRING',
      description: 'Actionable Chinese evaluation highlighting exact grammar/collocation gaps',
    },
    correctedEn: {
      type: 'STRING',
      description: 'Minimal natural corrected English version preserving learner intent',
    },
    errorTags: {
      type: 'ARRAY',
      items: { type: 'STRING' },
    },
    clinicAtomIds: {
      type: 'ARRAY',
      items: { type: 'STRING' },
    },
  },
  required: ['verdict', 'feedbackZh', 'correctedEn', 'errorTags', 'clinicAtomIds'],
};

/**
 * Deterministic word-level LCS minimal diff matching web/src/engine/sentenceBuilderEngine.ts.
 */
function computeWordMinimalDiff(userEn, targetEn) {
  const tokenize = (s) =>
    String(s || '')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
  const a = tokenize(userEn);
  const b = tokenize(targetEn);
  if (a.length === 0 && b.length === 0) return [];
  if (a.length === 0) return [{ op: 'insert', text: b.join(' ') }];
  if (b.length === 0) return [{ op: 'delete', text: a.join(' ') }];

  // Guard against O(m*n) blowup on very long paragraphs
  if (a.length * b.length > 40_000) {
    return a.join(' ') === b.join(' ')
      ? [{ op: 'equal', text: b.join(' ') }]
      : [
          { op: 'delete', text: a.join(' ') },
          { op: 'insert', text: b.join(' ') },
        ];
  }

  const norm = (t) => t.replace(/^[^A-Za-z0-9']+|[^A-Za-z0-9']+$/g, '').toLowerCase();
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));

  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (norm(a[i]) === norm(b[j])) {
        dp[i][j] = 1 + dp[i + 1][j + 1];
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  const rawSegs = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (norm(a[i]) === norm(b[j])) {
      rawSegs.push({ op: 'equal', text: b[j] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      rawSegs.push({ op: 'delete', text: a[i] });
      i++;
    } else {
      rawSegs.push({ op: 'insert', text: b[j] });
      j++;
    }
  }
  while (i < m) rawSegs.push({ op: 'delete', text: a[i++] });
  while (j < n) rawSegs.push({ op: 'insert', text: b[j++] });

  const merged = [];
  for (const seg of rawSegs) {
    const prev = merged[merged.length - 1];
    if (prev && prev.op === seg.op) {
      prev.text = `${prev.text} ${seg.text}`;
    } else {
      merged.push({ ...seg });
    }
  }
  return merged;
}

function collectClinicAtomIds(rawAtomIds, errorTags) {
  const atoms = new Set();
  if (Array.isArray(rawAtomIds)) {
    for (const id of rawAtomIds) {
      const clean = String(id ?? '').trim();
      if (clean) atoms.add(clean);
    }
  }
  for (const tag of errorTags) {
    const mapped = ERROR_TAG_TO_ATOMS[tag];
    if (mapped) {
      for (const a of mapped) atoms.add(a);
    }
  }
  return Array.from(atoms);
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
      const mode =
        body.mode === 'cet_paragraph_translation'
          ? 'cet_paragraph_translation'
          : 'micro_sentence';
      const sourceZh = String(body.sourceZh ?? '').trim().slice(0, 3000);
      const userEn = String(body.userEn ?? '').trim().slice(0, 3000);
      const referenceEn = String(body.referenceEn ?? '').trim().slice(0, 3000);
      const targetPatterns = Array.isArray(body.targetPatterns)
        ? body.targetPatterns
            .map((p) => String(p ?? '').trim().slice(0, 120))
            .filter(Boolean)
            .slice(0, 12)
        : [];

      if (!sourceZh || !userEn) {
        return jsonResponse(
          {
            error: 'INVALID_REQUEST',
            fallbackToLocal: true,
            message: 'sourceZh and userEn are required',
          },
          400,
          corsOrigin
        );
      }

      const isCetParagraph = mode === 'cet_paragraph_translation';
      return {
        tier: isCetParagraph ? 'heavy' : 'light',
        allowCache: !isCetParagraph,
        cacheTtlSec: 86400,
        ...(isCetParagraph
          ? {}
          : {
              cacheKeyInput: {
                route: 'v1/ai/sentence-eval',
                v: 1,
                trackId,
                mode,
                sourceZh,
                userEn,
                referenceEn,
                targetPatterns,
              },
            }),
        data: {
          trackId,
          mode,
          isCetParagraph,
          sourceZh,
          userEn,
          referenceEn,
          targetPatterns,
        },
      };
    },
    async ({ env, apiKey, model, data }) => {
      const systemInstruction = data.isCetParagraph
        ? [
            `你是一位严谨的大学英语${data.trackId === 'cet6' ? '六级（CET-6）' : '四级（CET-4）'}段落汉译英阅卷官。`,
            '请严格按照官方 15 分制五档评分标准（14分档 / 11分档 / 8分档 / 5分档 / 2分档）打分，禁止分数虚高。',
            '重点核查：漏译关键信息、中式双谓语、主谓一致、非谓语动词与时态语态错误、逗号拼接。',
            'errorTags 优先返回标准标签（如 cet4:translation_double_verb / cet4:translation_sva / cet4:translation_clause_order / cet6:translation_nonfinite / cet6:translation_passive_formal / core:double_predicate / core:tense_voice / core:comma_splice）。',
            'clinicAtomIds 尽量映射对应的 L2 语法诊所原子（如 atom:clinic:out_double_verb / atom:clinic:spine_g10 / atom:clinic:out_tense_passive / atom:clinic:out_punctuation_splice）。',
          ].join('\n')
        : [
            '你是一位严谨清晰的英语微造句教练。',
            '请核查学员英文句是否准确传达中文句意、主干语法正确、时态/主谓一致无误，并尽量给出贴近学员原意的最小自然修改版 correctedEn。',
            'score 范围为 0~100；verdict 为 pass（准确自然）、polish（意思对但可更地道）或 needs_fix（存在明显语法/语义硬伤）。',
          ].join('\n');

      const promptLines = [
        `目标赛道：${data.trackId}`,
        `题型模式：${data.mode}`,
        `中文原句/原文：\n${data.sourceZh}`,
        `学员英文作答：\n${data.userEn}`,
        data.referenceEn ? `参考译文：\n${data.referenceEn}` : '',
        data.targetPatterns.length > 0 ? `考察句式/表达：${data.targetPatterns.join(' / ')}` : '',
      ].filter(Boolean);

      const result = await callGeminiGenerateContent({
        apiKey,
        model,
        systemInstruction,
        parts: [{ text: promptLines.join('\n\n') }],
        responseSchema: SENTENCE_EVAL_SCHEMA,
        temperature: 0.15,
        maxOutputTokens: data.isCetParagraph ? 4096 : 2048,
        hasAudioInput: false,
        env,
      });

      const obj = result.parsedJson || {};
      const verdict = VALID_VERDICTS.has(obj.verdict) ? obj.verdict : 'polish';
      const rawScore = Number(obj.score);
      let score;
      if (Number.isFinite(rawScore)) {
        const maxScore = data.isCetParagraph ? 15 : 100;
        score = Math.max(0, Math.min(maxScore, Math.round(rawScore * 10) / 10));
      }

      const feedbackZh =
        String(obj.feedbackZh ?? '').trim() || '已完成语法与语义核查，请对照修改版打磨句干。';
      const correctedEn =
        String(obj.correctedEn ?? '').trim() || data.referenceEn || data.userEn;
      const errorTags = Array.isArray(obj.errorTags)
        ? Array.from(
            new Set(obj.errorTags.map((t) => String(t ?? '').trim()).filter(Boolean))
          )
        : [];
      const clinicAtomIds = collectClinicAtomIds(obj.clinicAtomIds, errorTags);
      const minimalDiff = computeWordMinimalDiff(data.userEn, correctedEn);

      return {
        responseBody: {
          verdict,
          ...(score !== undefined ? { score } : {}),
          feedbackZh,
          correctedEn,
          minimalDiff,
          errorTags,
          clinicAtomIds,
          sourceLabel: data.isCetParagraph
            ? '云端 Gemini 段落翻译精批'
            : '云端 Gemini 造句精批',
        },
        estimatedUsd: result.estimatedUsd,
        tokenUsage: result.tokenBreakdown,
      };
    }
  );
}
