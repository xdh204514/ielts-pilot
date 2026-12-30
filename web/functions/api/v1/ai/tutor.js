// POST /api/v1/ai/tutor
// Light-tier Gemini contextual micro-tutor (baseCefr-adaptive, <= 180 chars Chinese,
// sense-group chunking, strictly grounded in current learning context, 24h Edge Cache).

import { runAiGuardedHandler } from '../../../_lib/aiGuard.js';
import { callGeminiGenerateContent } from '../../../_lib/gemini.js';
import { handleOptions, jsonResponse, readJsonBody } from '../../../_lib/http.js';
import { buildTutorSystemPrompt } from '../../tutor.js';

export { handleOptions as onRequestOptions };

const VALID_CEFR = new Set(['Pre-A2', 'A2', 'B1', 'B2', 'C1']);
const VALID_TRACKS = new Set(['general', 'ielts', 'cet4', 'cet6']);

function buildSlideContext(data) {
  const lines = [];
  if (data.scene) lines.push(`场景：${data.scene}`);
  if (data.questionStem) lines.push(`题干/核心句：${data.questionStem}`);
  if (data.passageOrTranscript && data.passageOrTranscript !== data.questionStem) {
    lines.push(`原文/上下文：${data.passageOrTranscript}`);
  }
  if (data.userWrongAnswer) lines.push(`学员作答：${data.userWrongAnswer}`);
  if (data.officialExplanation) lines.push(`官方解析：${data.officialExplanation}`);
  if (data.plainAnalogy) lines.push(`通俗类比：${data.plainAnalogy}`);
  if (Array.isArray(data.stepByStep) && data.stepByStep.length > 0) {
    lines.push(`步骤要点：\n- ${data.stepByStep.join('\n- ')}`);
  }
  if (data.priorTurn && (data.priorTurn.q || data.priorTurn.a)) {
    lines.push(`上一轮追问：${data.priorTurn.q}`);
    lines.push(`上一轮回答：${data.priorTurn.a}`);
  }
  return lines.join('\n').slice(0, 3200);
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
      const userFollowupQuestion = String(body.userFollowupQuestion ?? body.question ?? '')
        .trim()
        .slice(0, 400);
      const questionStem = String(body.questionStem ?? '').trim().slice(0, 1000);
      const passageOrTranscript = String(body.passageOrTranscript ?? '').trim().slice(0, 2000);
      const officialExplanation = String(body.officialExplanation ?? '').trim().slice(0, 1200);
      const userWrongAnswer = String(body.userWrongAnswer ?? '').trim().slice(0, 500);
      const plainAnalogy = String(body.plainAnalogy ?? '').trim().slice(0, 500);
      const scene = String(body.scene ?? 'guide_card').trim().slice(0, 64) || 'guide_card';
      const rawCefr = String(body.baseCefr ?? 'B1').trim();
      const baseCefr = VALID_CEFR.has(rawCefr) ? rawCefr : 'B1';
      const rawTrack = String(body.trackId ?? 'ielts').trim();
      const trackId = VALID_TRACKS.has(rawTrack) ? rawTrack : 'ielts';

      const stepByStep = Array.isArray(body.stepByStep)
        ? body.stepByStep
            .map((s) => String(s ?? '').trim().slice(0, 200))
            .filter(Boolean)
            .slice(0, 8)
        : [];

      const priorTurn =
        body.priorTurn && typeof body.priorTurn === 'object'
          ? {
              q: String(body.priorTurn.q ?? '').trim().slice(0, 300),
              a: String(body.priorTurn.a ?? '').trim().slice(0, 400),
            }
          : null;

      if (!userFollowupQuestion) {
        return jsonResponse(
          {
            error: 'INVALID_REQUEST',
            fallbackToLocal: true,
            message: 'userFollowupQuestion is required',
          },
          400,
          corsOrigin
        );
      }

      const data = {
        scene,
        baseCefr,
        trackId,
        questionStem,
        passageOrTranscript,
        userWrongAnswer,
        officialExplanation,
        userFollowupQuestion,
        priorTurn,
        plainAnalogy,
        stepByStep,
      };
      const slideContext = buildSlideContext(data);
      if (!slideContext) {
        return jsonResponse(
          {
            error: 'INVALID_REQUEST',
            fallbackToLocal: true,
            message: 'Learning context (questionStem or officialExplanation) is required',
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
          route: 'v1/ai/tutor',
          v: 1,
          scene,
          baseCefr,
          trackId,
          slideContext,
          userFollowupQuestion,
        },
        data: {
          ...data,
          slideContext,
        },
      };
    },
    async ({ env, apiKey, model, data }) => {
      const systemInstruction = buildTutorSystemPrompt({
        slideContext: data.slideContext,
        baseCefr: data.baseCefr,
        trackId: data.trackId,
      });

      const result = await callGeminiGenerateContent({
        apiKey,
        model,
        systemInstruction,
        parts: [{ text: data.userFollowupQuestion }],
        temperature: 0.25,
        maxOutputTokens: 1536,
        hasAudioInput: false,
        env,
      });

      return {
        responseBody: {
          answer: result.text,
          sourceLabel: '云端 Gemini 助教',
          model: result.model,
          cached: false,
        },
        estimatedUsd: result.estimatedUsd,
        tokenUsage: result.tokenBreakdown,
      };
    }
  );
}
