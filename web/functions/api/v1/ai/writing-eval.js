// POST /api/v1/ai/writing-eval
// Heavy-tier Gemini writing examiner supporting all 4 rubrics:
// ielts_band9_v1, cet4_15pt_v1, cet6_15pt_v1, cefr_practical_v1
// + optional V1->V2 deltaReview when priorDraftText is provided.

import { runAiGuardedHandler } from '../../../_lib/aiGuard.js';
import { callGeminiGenerateContent } from '../../../_lib/gemini.js';
import { handleOptions, jsonResponse, readJsonBody } from '../../../_lib/http.js';

export { handleOptions as onRequestOptions };

const VALID_TRACKS = new Set(['general', 'ielts', 'cet4', 'cet6']);
const VALID_RUBRICS = new Set([
  'ielts_band9_v1',
  'cet4_15pt_v1',
  'cet6_15pt_v1',
  'cefr_practical_v1',
]);

const ERROR_TAG_TO_ATOMS = {
  'core:double_predicate': ['atom:clinic:out_double_verb', 'atom:clinic:spine_g10'],
  'core:tense_voice': ['atom:clinic:out_tense_passive', 'atom:clinic:spine_l2_5'],
  'core:comma_splice': ['atom:clinic:out_punctuation_splice'],
  'core:articles': ['atom:clinic:out_articles_uncountable'],
  'core:discourse_logic': ['atom:clinic:out_discourse_logic'],
  'ielts:writing_cohesion': ['atom:clinic:out_discourse_logic', 'atom:clinic:spine_l2_3'],
  'ielts:writing_task_response': ['atom:clinic:out_discourse_logic'],
  'ielts:writing_double_verb': ['atom:clinic:out_double_verb', 'atom:clinic:spine_g10'],
  'cet4:writing_cohesion': ['atom:clinic:out_discourse_logic', 'atom:clinic:spine_l2_3'],
  'cet6:writing_argument_depth': ['atom:clinic:out_discourse_logic', 'atom:clinic:spine_g12'],
  'general:writing_register_tone': ['atom:clinic:spine_g12', 'atom:clinic:out_discourse_logic'],
  'general:writing_double_verb': ['atom:clinic:out_double_verb', 'atom:clinic:spine_g10'],
  'general:writing_comma_splice': ['atom:clinic:out_punctuation_splice'],
};

function defaultRubricForTrack(trackId) {
  if (trackId === 'cet4') return 'cet4_15pt_v1';
  if (trackId === 'cet6') return 'cet6_15pt_v1';
  if (trackId === 'general') return 'cefr_practical_v1';
  return 'ielts_band9_v1';
}

function buildWritingSchema(hasPriorDraft) {
  const properties = {
    overallScoreLabel: {
      type: 'STRING',
      description: 'Overall score label (e.g. Band 6.5, 12/15, CEFR B2)',
    },
    dimensions: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          id: { type: 'STRING' },
          labelZh: { type: 'STRING' },
          scoreLabel: { type: 'STRING' },
          comment: { type: 'STRING' },
          evidence: { type: 'STRING' },
        },
        required: ['id', 'labelZh', 'scoreLabel', 'comment', 'evidence'],
      },
    },
    recommendedCollocations: {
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
    errorTags: {
      type: 'ARRAY',
      items: { type: 'STRING' },
    },
    clinicAtomIds: {
      type: 'ARRAY',
      items: { type: 'STRING' },
    },
  };

  const required = [
    'overallScoreLabel',
    'dimensions',
    'recommendedCollocations',
    'errorTags',
    'clinicAtomIds',
  ];

  if (hasPriorDraft) {
    properties.deltaReview = {
      type: 'OBJECT',
      properties: {
        improvedSummaryZh: { type: 'STRING' },
        resolvedIssues: { type: 'ARRAY', items: { type: 'STRING' } },
        remainingIssues: { type: 'ARRAY', items: { type: 'STRING' } },
        scoreDeltaLabel: { type: 'STRING' },
      },
      required: ['improvedSummaryZh', 'resolvedIssues', 'remainingIssues'],
    };
    required.push('deltaReview');
  }

  return {
    type: 'OBJECT',
    properties,
    required,
  };
}

function normalizeHalfBand(raw) {
  const match = /(\d(?:\.\d+)?)/.exec(String(raw ?? ''));
  if (!match) return null;
  const n = Number(match[1]);
  if (!Number.isFinite(n) || n < 0 || n > 9) return null;
  const snapped = Math.round(n * 2) / 2;
  return Number.isInteger(snapped) ? String(snapped) : snapped.toFixed(1);
}

function buildIeltsEssayReviewIfCompatible(overallScoreLabel, dimensions, recommendedCollocations) {
  if (!Array.isArray(dimensions) || dimensions.length < 4) return undefined;

  const findDim = (ids, fallbackIdx) => {
    const hit = dimensions.find((d) => ids.includes(String(d.id || '').toLowerCase()));
    return hit || dimensions[fallbackIdx];
  };

  const trDim = findDim(['trorta', 'tr', 'ta'], 0);
  const ccDim = findDim(['cc'], 1);
  const lrDim = findDim(['lr'], 2);
  const graDim = findDim(['gra'], 3);

  const trBand = normalizeHalfBand(trDim?.scoreLabel);
  const ccBand = normalizeHalfBand(ccDim?.scoreLabel);
  const lrBand = normalizeHalfBand(lrDim?.scoreLabel);
  const graBand = normalizeHalfBand(graDim?.scoreLabel);

  if (!trBand || !ccBand || !lrBand || !graBand) return undefined;

  const overallBand =
    normalizeHalfBand(overallScoreLabel) ||
    normalizeHalfBand((Number(trBand) + Number(ccBand) + Number(lrBand) + Number(graBand)) / 4);

  if (!overallBand) return undefined;

  return {
    overallBand,
    trOrTa: {
      band: trBand,
      comment: trDim.comment,
      evidence: trDim.evidence || '',
    },
    cc: {
      band: ccBand,
      comment: ccDim.comment,
      evidence: ccDim.evidence || '',
    },
    lr: {
      band: lrBand,
      comment: lrDim.comment,
      evidence: lrDim.evidence || '',
    },
    gra: {
      band: graBand,
      comment: graDim.comment,
      evidence: graDim.evidence || '',
    },
    recommendedCollocations,
  };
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
      const parsed = await readJsonBody(request, 128 * 1024);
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
      const rawRubric = String(body.rubricId ?? '').trim();
      const rubricId = VALID_RUBRICS.has(rawRubric)
        ? rawRubric
        : defaultRubricForTrack(trackId);
      const taskType = String(body.taskType ?? 'task2').trim().slice(0, 64) || 'task2';
      const promptText = String(body.promptText ?? '').trim().slice(0, 4000);
      const visualSummary = String(body.visualSummary ?? '').trim().slice(0, 2000);
      const draftText = String(body.draftText ?? '').trim().slice(0, 15000);
      const priorDraftText = String(body.priorDraftText ?? '').trim().slice(0, 15000);

      if (!promptText || !draftText) {
        return jsonResponse(
          {
            error: 'INVALID_REQUEST',
            fallbackToLocal: true,
            message: 'promptText and draftText are required',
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
          rubricId,
          taskType,
          promptText,
          visualSummary,
          draftText,
          priorDraftText,
        },
      };
    },
    async ({ env, apiKey, model, data }) => {
      const rubricInstruction =
        data.rubricId === 'ielts_band9_v1'
          ? [
              '严格使用雅思写作 0-9 Band（0.5 步长）四维官方评分标准，严禁分数虚高。',
              `dimensions 必须严格输出 4 项，id 依次为 "trOrTa"（${data.taskType === 'task1' ? 'TA 任务完成度' : 'TR 任务回应度'}）、"cc"（CC 连贯与衔接）、"lr"（LR 词汇资源）、"gra"（GRA 语法广度与准确度），scoreLabel 填 0~9 的 0.5 步长数字（如 "6.5"），overallScoreLabel 格式如 "Band 6.5"。`,
            ].join('\n')
          : data.rubricId === 'cet4_15pt_v1'
            ? '严格使用大学英语四级（CET-4）15 分制五档评分标准（14 / 11 / 8 / 5 / 2 分档），dimensions 依次评估切题度（content）、结构衔接（cohesion）与语言准确度（language），overallScoreLabel 格式如 "11/15"。'
            : data.rubricId === 'cet6_15pt_v1'
              ? '严格使用大学英语六级（CET-6）15 分制五档评分标准（14 / 11 / 8 / 5 / 2 分档），dimensions 依次评估论证深度（content）、语篇连贯（cohesion）与高阶词汇句法（language），overallScoreLabel 格式如 "12/15"。'
              : '使用 CEFR 实用职场与日常沟通评估标准（A2 / B1 / B2 / C1），dimensions 依次评估沟通目标达成（content）、语域与得体度（register）、结构清晰度（cohesion）与语法准确度（language），overallScoreLabel 格式如 "CEFR B2"。';

      const hasPriorDraft = Boolean(data.priorDraftText);
      const systemInstruction = [
        '你是一位客观严谨的英文写作考官，只基于原文证据给分与点评，每条维度必须引用学员原文中的真实句子作为 evidence。',
        rubricInstruction,
        hasPriorDraft
          ? '本请求包含一稿原文（priorDraftText）与二稿当前提交稿（draftText），请务必输出 deltaReview，逐条列出相比一稿已消除的问题（resolvedIssues）、仍待打磨的问题（remainingIssues）以及估算提分幅度（scoreDeltaLabel）。'
          : '',
        'recommendedCollocations 提供 3~5 条可直接替换原文平庸表达的地道词伙。',
      ]
        .filter(Boolean)
        .join('\n');

      const promptParts = [
        `目标赛道：${data.trackId} | 评分标尺：${data.rubricId} | 任务类型：${data.taskType}`,
        `题目要求：\n${data.promptText}`,
        data.visualSummary ? `图表/背景摘要：\n${data.visualSummary}` : '',
        hasPriorDraft ? `【一稿原文（V1）】\n${data.priorDraftText}` : '',
        `【当前提交稿${hasPriorDraft ? '（V2）' : ''}】\n${data.draftText}`,
      ].filter(Boolean);

      const result = await callGeminiGenerateContent({
        apiKey,
        model,
        systemInstruction,
        parts: [{ text: promptParts.join('\n\n') }],
        responseSchema: buildWritingSchema(hasPriorDraft),
        temperature: 0.2,
        maxOutputTokens: 8192,
        hasAudioInput: false,
        env,
      });

      const obj = result.parsedJson || {};
      const overallScoreLabel = String(obj.overallScoreLabel ?? '').trim() || '待评估';
      const dimensions = Array.isArray(obj.dimensions)
        ? obj.dimensions
            .filter((d) => d && typeof d === 'object')
            .map((d, idx) => ({
              id: String(d.id ?? `dim_${idx + 1}`).trim() || `dim_${idx + 1}`,
              labelZh: String(d.labelZh ?? '综合维度').trim() || '综合维度',
              scoreLabel: String(d.scoreLabel ?? '-').trim() || '-',
              comment: String(d.comment ?? '').trim() || '请结合具体例句继续打磨表达。',
              evidence: String(d.evidence ?? '').trim(),
            }))
        : [];

      const recommendedCollocations = Array.isArray(obj.recommendedCollocations)
        ? obj.recommendedCollocations
            .filter((c) => c && typeof c === 'object')
            .map((c) => ({
              phrase: String(c.phrase ?? '').trim(),
              zh: String(c.zh ?? '').trim(),
            }))
            .filter((c) => c.phrase && c.zh)
            .slice(0, 8)
        : [];

      const deltaReview =
        hasPriorDraft && obj.deltaReview && typeof obj.deltaReview === 'object'
          ? {
              improvedSummaryZh:
                String(obj.deltaReview.improvedSummaryZh ?? '').trim() ||
                '二稿整体表达较一稿有明显改善。',
              resolvedIssues: Array.isArray(obj.deltaReview.resolvedIssues)
                ? obj.deltaReview.resolvedIssues
                    .map((s) => String(s ?? '').trim())
                    .filter(Boolean)
                : [],
              remainingIssues: Array.isArray(obj.deltaReview.remainingIssues)
                ? obj.deltaReview.remainingIssues
                    .map((s) => String(s ?? '').trim())
                    .filter(Boolean)
                : [],
              ...(obj.deltaReview.scoreDeltaLabel
                ? { scoreDeltaLabel: String(obj.deltaReview.scoreDeltaLabel).trim() }
                : {}),
            }
          : undefined;

      const errorTags = Array.isArray(obj.errorTags)
        ? Array.from(
            new Set(obj.errorTags.map((t) => String(t ?? '').trim()).filter(Boolean))
          )
        : [];
      const clinicAtomIds = collectClinicAtomIds(obj.clinicAtomIds, errorTags);

      const essayReview =
        data.rubricId === 'ielts_band9_v1'
          ? buildIeltsEssayReviewIfCompatible(
              overallScoreLabel,
              dimensions,
              recommendedCollocations
            )
          : undefined;

      return {
        responseBody: {
          trackId: data.trackId,
          rubricId: data.rubricId,
          overallScoreLabel,
          ...(essayReview ? { essayReview } : {}),
          dimensions,
          recommendedCollocations,
          ...(deltaReview ? { deltaReview } : {}),
          errorTags,
          clinicAtomIds,
          sourceLabel: '云端 Gemini 写作精批',
        },
        estimatedUsd: result.estimatedUsd,
        tokenUsage: result.tokenBreakdown,
      };
    }
  );
}
