import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { db, nextMonotonicTimestamp } from '../src/db/db';
import { injectLookupDictForTests } from '../src/engine/wordLookup';
import {
  aiGateway,
  bindAiGatewayToCloudAuth,
  createBackendApiTransport,
  getAiGatewayTransport,
  resetAiGatewayTransport,
  setAiGatewayTransport,
} from '../src/services/aiGateway';
import {
  loginCloudAccount,
  logoutCloudAccount,
  registerCloudAccount,
  setSyncFetchImpl,
} from '../src/sync/authClient';
import { uploadPendingAudioBlobs } from '../src/sync/mediaSync';
import { resetSyncEngineForTests } from '../src/sync/syncEngine';
import { AiSpeakingReviewSchema, type SpeakingTakeRecord } from '../src/types/pack';
import {
  createMockCloudflareEnv,
  createMockV1Fetch,
  type MockCloudflareEnv,
} from './helpers/mockCloudflareEnv';
// @ts-expect-error Cloudflare Pages Function JS module
import { resetRateLimitsForTests } from '../functions/_lib/http.js';
// @ts-expect-error Cloudflare Pages Function JS module
import { getBeijingStudyDayKey } from '../functions/_lib/studyDay.js';

interface RecordedGeminiCall {
  url: string;
  model: string;
  body: {
    systemInstruction?: { parts?: Array<{ text?: string }> };
    contents?: Array<{
      role?: string;
      parts?: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }>;
    }>;
    generationConfig?: {
      responseMimeType?: string;
      responseSchema?: Record<string, unknown>;
      thinkingConfig?: Record<string, unknown>;
      maxOutputTokens?: number;
    };
  };
}

function makeGeminiSuccessResponse(payloadObjOrText: unknown, promptTokens = 400, outTokens = 180) {
  const text =
    typeof payloadObjOrText === 'string' ? payloadObjOrText : JSON.stringify(payloadObjOrText);
  return new Response(
    JSON.stringify({
      candidates: [
        {
          content: {
            parts: [{ text }],
          },
        },
      ],
      usageMetadata: {
        promptTokenCount: promptTokens,
        candidatesTokenCount: outTokens,
        totalTokenCount: promptTokens + outTokens,
      },
    }),
    { status: 200, headers: { 'Content-Type': 'application/json' } }
  );
}

describe('PR-4.2 — Gemini Multimodal Gateway, Dual-Switch Anti-Abuse, Edge Cache & Auto-Fallback', () => {
  let env: MockCloudflareEnv;
  let apiFetch: typeof fetch;
  let geminiCalls: RecordedGeminiCall[];
  let unbindAuth: (() => void) | null = null;

  beforeEach(async () => {
    resetSyncEngineForTests();
    resetAiGatewayTransport();
    resetRateLimitsForTests();
    localStorage.clear();
    await db.delete();
    await db.open();

    geminiCalls = [];

    const mockGeminiFetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const modelMatch = /\/models\/([^:]+):generateContent/.exec(url);
      const model = modelMatch ? decodeURIComponent(modelMatch[1]) : 'unknown';
      const parsedBody = init?.body ? JSON.parse(String(init.body)) : {};
      geminiCalls.push({ url, model, body: parsedBody });

      const userParts = parsedBody?.contents?.[0]?.parts || [];
      const hasAudio = userParts.some(
        (p: { inlineData?: { mimeType?: string; data?: string } }) => Boolean(p?.inlineData?.data)
      );
      const combinedPrompt = [
        parsedBody?.systemInstruction?.parts?.[0]?.text || '',
        ...userParts.map((p: { text?: string }) => p?.text || ''),
      ].join('\n');

      if (hasAudio || combinedPrompt.includes('verbatimTranscript')) {
        return makeGeminiSuccessResponse(
          {
            overallScoreLabel: 'Band 6.5',
            verbatimTranscript:
              'Well, um, I usually take the subway, uh, because it helps me beat the rush hour.',
            pronunciationBand: '6.5',
            pronunciationNote: '重音节奏整体清晰，定位到 2 处具体音素与重音纠错点',
            pronunciationFixes: [
              {
                wordOrPhrase: 'subway',
                issueZh: '第二音节重读导致词重音偏移',
                tipZh: '将重音放回第一音节 SUB-way，/eɪ/ 保持饱满',
                timestampHint: '0:03',
              },
              {
                wordOrPhrase: 'usually',
                issueZh: '中间 /ʒ/ 弱化过重听起来像 /j/ 吞音',
                tipZh: '放慢拆读 YOU-zhua-lly，清晰带出舌叶浊擦音 /ʒ/',
                timestampHint: '0:02',
              },
            ],
            fluencyAndCoherence: {
              band: '6.5',
              comment: '观点推进连贯，存在 2 处短促填充词 um/uh，但不影响整体理解。',
              evidence: 'Well, um, I usually take the subway, uh, because it helps me...',
            },
            lexicalResource: {
              band: '6.5',
              comment: '自然用出 beat the rush hour 等地道搭配。',
              evidence: 'beat the rush hour',
            },
            grammaticalRangeAndAccuracy: {
              band: '6.5',
              comment: '复合原因从句准确无主谓一致失误。',
              evidence: 'because it helps me beat the rush hour',
            },
            feedbackZh: '声学与语流整体达到 Band 6.5，重点修正 subway 与 usually 的重音音素。',
            upgradedExpressions: [
              { phrase: 'commute during peak hours', zh: '在高峰时段通勤' },
            ],
            clinicAtomIds: ['atom:clinic:phonetics_l1_1'],
          },
          1800,
          420
        );
      }

      if (combinedPrompt.includes('contextualZh') || parsedBody?.generationConfig?.responseSchema?.properties?.contextualZh) {
        return makeGeminiSuccessResponse({
          pos: 'v.',
          contextualZh: '有效缓解（风险）',
          note: '正式书面高频及物动词，常搭配 mitigate risks / impacts',
        });
      }

      if (parsedBody?.generationConfig?.responseSchema?.properties?.cards) {
        return makeGeminiSuccessResponse({
          cards: [
            {
              word: 'exacerbate',
              zh: 'v. 使恶化，加剧',
              note: '阅读高频同义替换，常替换 make worse',
              errorTag: 'synonym_paraphrase',
              isSpelling: false,
            },
          ],
        });
      }

      if (parsedBody?.generationConfig?.responseSchema?.properties?.overallScoreLabel) {
        return makeGeminiSuccessResponse({
          overallScoreLabel: 'Band 7.0',
          dimensions: [
            {
              id: 'trOrTa',
              labelZh: 'TR 任务回应度',
              scoreLabel: '7.0',
              comment: '立场鲜明，二稿补全了反方让步段',
              evidence: 'While remote work reduces commuting time, face-to-face mentoring remains vital.',
            },
            {
              id: 'cc',
              labelZh: 'CC 连贯与衔接',
              scoreLabel: '7.0',
              comment: '段落推进自然',
              evidence: 'Furthermore, hybrid schedules balance autonomy and teamwork.',
            },
            {
              id: 'lr',
              labelZh: 'LR 词汇资源',
              scoreLabel: '7.0',
              comment: '词伙搭配准确',
              evidence: 'face-to-face mentoring',
            },
            {
              id: 'gra',
              labelZh: 'GRA 语法广度与准确度',
              scoreLabel: '6.5',
              comment: '已消除一稿的双谓语错误',
              evidence: 'remote work reduces commuting time',
            },
          ],
          recommendedCollocations: [{ phrase: 'foster collaboration', zh: '促进协作' }],
          deltaReview: {
            improvedSummaryZh: '二稿消除了双谓语红线并补齐了让步论证',
            resolvedIssues: ['are reduce -> reduces'],
            remainingIssues: ['可进一步丰富总结段同义替换'],
            scoreDeltaLabel: '+0.5 Band',
          },
          errorTags: [],
          clinicAtomIds: [],
        });
      }

      if (parsedBody?.generationConfig?.responseSchema?.properties?.verdict) {
        return makeGeminiSuccessResponse({
          verdict: 'pass',
          score: 13,
          feedbackZh: '译文准确流畅，主谓骨架清晰。',
          correctedEn: 'Public transport plays a vital role in urban commuting.',
          errorTags: [],
          clinicAtomIds: [],
        });
      }

      // Default: contextual tutor text response
      return makeGeminiSuccessResponse(
        '主句骨架：Early intervention mitigated the risk / 意群解读：早期干预缓解了风险，mitigate 是正式书面高频动词。'
      );
    }) as unknown as typeof fetch;

    env = createMockCloudflareEnv({
      INVITE_CODE: '',
      GEMINI_FETCH_IMPL: mockGeminiFetch,
    });
    env.installGlobalCaches();
    apiFetch = createMockV1Fetch(env, { origin: 'https://ielts.204514.xyz' });
    setSyncFetchImpl(apiFetch);
  });

  afterEach(() => {
    unbindAuth?.();
    unbindAuth = null;
    env.uninstallGlobalCaches();
    resetSyncEngineForTests();
    resetAiGatewayTransport();
    logoutCloudAccount();
    setSyncFetchImpl(null);
    injectLookupDictForTests(null);
    resetRateLimitsForTests();
    env.DB.close();
  });

  it('1) enforces Switch 1 hard JWT auth (401 -> seamless local fallback) and auto-switches transport on login/logout', async () => {
    // Direct unauthenticated calls to all /api/v1/ai/* endpoints return 401 with fallbackToLocal: true
    const unauthResp = await apiFetch('https://ielts.204514.xyz/api/v1/ai/tutor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        scene: 'guide_card',
        baseCefr: 'A2',
        trackId: 'ielts',
        questionStem: 'Test question',
        officialExplanation: 'Official explanation',
        userFollowupQuestion: 'Why?',
      }),
    });
    expect(unauthResp.status).toBe(401);
    const unauthJson = (await unauthResp.json()) as { error: string; fallbackToLocal: boolean };
    expect(unauthJson.error).toBe('AUTH_REQUIRED');
    expect(unauthJson.fallbackToLocal).toBe(true);
    expect(geminiCalls).toHaveLength(0);

    // Offline dictionary fallback works transparently even if a BackendApiTransport gets 401
    injectLookupDictForTests({
      version: '9.1.0',
      entries: {
        mitigate: {
          p: '/ˈmɪtɪɡeɪt/',
          s: 'MI·ti·gate',
          pos: 'v.',
          zh: '缓解，减轻',
          cefr: 'C1',
          note: '本地词典释义',
        },
      },
      inflections: {},
    });
    setAiGatewayTransport(
      createBackendApiTransport({
        baseUrl: 'https://ielts.204514.xyz',
        getAuthToken: () => 'invalid.jwt.token',
        fetchImpl: apiFetch,
        fallbackToLocalOnOffline: true,
      })
    );
    const fallbackWord = await aiGateway.explainWordInContext({
      word: 'mitigate',
      sentence: 'We must mitigate climate risks.',
      baseCefr: 'B1',
    });
    expect(fallbackWord.contextualZh).toContain('缓解');
    expect(geminiCalls).toHaveLength(0);

    // Auto-binding: logged out -> local_three_tier; register/login -> backend_api_v1; logout -> local_three_tier
    unbindAuth = bindAiGatewayToCloudAuth({
      apiBaseUrl: 'https://ielts.204514.xyz',
      fetchImpl: apiFetch,
    });
    expect(getAiGatewayTransport().transportId).toBe('local_three_tier');

    await registerCloudAccount({ account: 'auto_switch_user', password: 'Password123!' });
    expect(getAiGatewayTransport().transportId).toBe('backend_api_v1');

    logoutCloudAccount();
    expect(getAiGatewayTransport().transportId).toBe('local_three_tier');
  });

  it('2) serves deterministic light routes from caches.default with 0 quota deduction on HIT', async () => {
    const reg = await registerCloudAccount({ account: 'cache_user', password: 'Password123!' });
    const dayKey = getBeijingStudyDayKey();

    // First call -> MISS, 1 Gemini call, light_count = 1
    const r1 = await apiFetch('https://ielts.204514.xyz/api/v1/ai/word-context', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${reg.token}`,
      },
      body: JSON.stringify({
        word: 'mitigate',
        sentence: 'Early intervention mitigated the risk.',
        baseCefr: 'B2',
      }),
    });
    expect(r1.status).toBe(200);
    expect(r1.headers.get('X-AI-Cache')).toBe('MISS');
    expect(r1.headers.get('X-AI-Remaining-Light')).toBe('79');
    expect(geminiCalls).toHaveLength(1);
    expect(geminiCalls[0].model).toBe('gemini-3-flash');
    expect(geminiCalls[0].body.generationConfig?.thinkingConfig).toEqual({ thinkingLevel: 'low' });
    expect(geminiCalls[0].body.generationConfig?.maxOutputTokens).toBe(1024);

    // Second identical call -> HIT from caches.default, STILL 1 Gemini call, light_count STILL 1!
    const r2 = await apiFetch('https://ielts.204514.xyz/api/v1/ai/word-context', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${reg.token}`,
      },
      body: JSON.stringify({
        word: 'mitigate',
        sentence: 'Early intervention mitigated the risk.',
        baseCefr: 'B2',
      }),
    });
    expect(r2.status).toBe(200);
    expect(r2.headers.get('X-AI-Cache')).toBe('HIT');
    expect(r2.headers.get('X-AI-Remaining-Light')).toBe('79');
    expect(geminiCalls).toHaveLength(1);

    const usageRow = env.DB.raw
      .prepare('SELECT heavy_count, light_count, estimated_usd FROM ai_usage WHERE user_id = ? AND day_key = ?')
      .get(reg.user.userId, dayKey) as { heavy_count: number; light_count: number; estimated_usd: number };
    expect(usageRow.light_count).toBe(1);
    expect(usageRow.heavy_count).toBe(0);
    expect(usageRow.estimated_usd).toBeGreaterThan(0);

    // Also verify tutor & split-exam-notes light routes work & cache
    const tutor1 = await apiFetch('https://ielts.204514.xyz/api/v1/ai/tutor', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${reg.token}`,
      },
      body: JSON.stringify({
        scene: 'guide_card',
        baseCefr: 'A2',
        trackId: 'ielts',
        questionStem: 'Early intervention mitigated the risk.',
        officialExplanation: 'mitigate means to make less severe.',
        userFollowupQuestion: '这句话怎么按意群理解？',
      }),
    });
    expect(tutor1.status).toBe(200);
    expect(tutor1.headers.get('X-AI-Cache')).toBe('MISS');
    const tutor2 = await apiFetch('https://ielts.204514.xyz/api/v1/ai/tutor', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${reg.token}`,
      },
      body: JSON.stringify({
        scene: 'guide_card',
        baseCefr: 'A2',
        trackId: 'ielts',
        questionStem: 'Early intervention mitigated the risk.',
        officialExplanation: 'mitigate means to make less severe.',
        userFollowupQuestion: '这句话怎么按意群理解？',
      }),
    });
    expect(tutor2.status).toBe(200);
    expect(tutor2.headers.get('X-AI-Cache')).toBe('HIT');
    expect(geminiCalls).toHaveLength(2);
  });

  it('3) enforces Switch 2 daily limits (15 heavy / 80 light -> 429) and global monthly $90 soft circuit breaker (503 -> local fallback)', async () => {
    const reg = await registerCloudAccount({ account: 'quota_user', password: 'Password123!' });
    const dayKey = getBeijingStudyDayKey();
    unbindAuth = bindAiGatewayToCloudAuth({
      apiBaseUrl: 'https://ielts.204514.xyz',
      fetchImpl: apiFetch,
    });

    // Exhaust user's heavy daily limit (15/15)
    env.DB.raw
      .prepare(
        `INSERT INTO ai_usage (user_id, day_key, heavy_count, light_count, estimated_usd, updated_at)
         VALUES (?, ?, 15, 79, 0.25, ?)`
      )
      .run(reg.user.userId, dayKey, Date.now());

    const heavyBlocked = await apiFetch('https://ielts.204514.xyz/api/v1/ai/writing-eval', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${reg.token}`,
      },
      body: JSON.stringify({
        trackId: 'ielts',
        rubricId: 'ielts_band9_v1',
        taskType: 'task2',
        promptText: 'Discuss remote work.',
        draftText: 'Remote work offers flexibility and saves commuting time.',
      }),
    });
    expect(heavyBlocked.status).toBe(429);
    const heavyJson = (await heavyBlocked.json()) as { error: string; tier: string; fallbackToLocal: boolean };
    expect(heavyJson.error).toBe('DAILY_QUOTA_EXCEEDED');
    expect(heavyJson.tier).toBe('heavy');
    expect(heavyJson.fallbackToLocal).toBe(true);
    expect(geminiCalls).toHaveLength(0);

    // 80th light call succeeds, 81st light call hits 429 and aiGateway silently degrades to local deterministic grading!
    const light80 = await apiFetch('https://ielts.204514.xyz/api/v1/ai/sentence-eval', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${reg.token}`,
      },
      body: JSON.stringify({
        trackId: 'ielts',
        mode: 'micro_sentence',
        sourceZh: '公共交通在城市通勤中起着重要作用。',
        userEn: 'Public transport plays a vital role in urban commuting.',
        referenceEn: 'Public transport plays a vital role in urban commuting.',
      }),
    });
    expect(light80.status).toBe(200);
    expect(light80.headers.get('X-AI-Remaining-Light')).toBe('0');

    // 81st uncached micro_sentence -> server 429 -> aiGateway seamlessly returns local deterministic result!
    const degradedSent = await aiGateway.evaluateSentenceOrTranslation({
      trackId: 'ielts',
      mode: 'micro_sentence',
      sourceZh: '她每天坐地铁上班。',
      userEn: 'She are take subway every day.',
      referenceEn: 'She takes the subway to work every day.',
    });
    expect(degradedSent.verdict).toBe('needs_fix');
    expect(degradedSent.sourceLabel).toContain('本地');

    // Global monthly $90 soft circuit breaker across users in the same Beijing month!
    const reg2 = await registerCloudAccount({ account: 'fresh_user_2', password: 'Password123!' });
    env.DB.raw
      .prepare(
        `INSERT INTO ai_usage (user_id, day_key, heavy_count, light_count, estimated_usd, updated_at)
         VALUES ('whale_other_user', ?, 10, 20, 90.0, ?)`
      )
      .run(dayKey, Date.now());

    const callsBeforeBreaker = geminiCalls.length;
    const breakerResp = await apiFetch('https://ielts.204514.xyz/api/v1/ai/tutor', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${reg2.token}`,
      },
      body: JSON.stringify({
        scene: 'guide_card',
        baseCefr: 'B1',
        trackId: 'ielts',
        questionStem: 'New question after budget cap',
        officialExplanation: 'Explanation',
        userFollowupQuestion: 'Why?',
      }),
    });
    expect(breakerResp.status).toBe(503);
    const breakerJson = (await breakerResp.json()) as { error: string; fallbackToLocal: boolean };
    expect(breakerJson.error).toBe('MONTHLY_BUDGET_EXCEEDED');
    expect(breakerJson.fallbackToLocal).toBe(true);
    expect(geminiCalls).toHaveLength(callsBeforeBreaker);
  });

  it('4) runs end-to-end multimodal audio inlineData diagnosis (R2 mediaId + VAD silence guard + writing deltaReview + Layer-1 redline preservation)', async () => {
    unbindAuth = bindAiGatewayToCloudAuth({
      apiBaseUrl: 'https://ielts.204514.xyz',
      fetchImpl: apiFetch,
    });
    const reg = await registerCloudAccount({ account: 'multimodal_user', password: 'Password123!' });
    await loginCloudAccount({ account: 'multimodal_user', password: 'Password123!' });

    // (a) Pure silence (90s, voicedRatio 0.002) is blocked with 0 Gemini calls & 0 quota deduction
    const silenceRes = await aiGateway.evaluateSpeaking({
      trackId: 'ielts',
      partLabel: 'Part 2',
      promptText: 'Describe your daily commute.',
      vadMetrics: {
        totalDurationSec: 90,
        voicedDurationSec: 0.2,
        voicedRatio: 0.002,
        pauseCountOver350Ms: 1,
        maxPauseMs: 89_000,
      },
    });
    expect(silenceRes.silenceBlocked).toBe(true);
    expect(geminiCalls).toHaveLength(0);

    // (b) Upload audio to R2, then run multimodal speaking-eval via mediaId (zero duplicate upload!)
    const mediaId = 'take_multimodal_001';
    const rawAudio = new Uint8Array([0x1a, 0x45, 0xdf, 0xa3, 0x9f, 0x42, 0x86, 0x81, 0x01, 0x42, 0xf7, 0x81]);
    const audioBlob = new Blob([rawAudio], { type: 'audio/webm' });
    const take: SpeakingTakeRecord = {
      takeId: mediaId,
      trackId: 'ielts',
      topicId: 'commute_topic',
      slotKey: 'p2_main',
      mediaId,
      hasLocalBlob: true,
      mimeType: 'audio/webm',
      durationSec: 38,
      recordedAt: 1_798_700_000_000,
      updatedAt: 1_798_700_000_000,
      pinned: true,
    };
    await db.audioBlobs.put({
      mediaId,
      blob: audioBlob,
      mimeType: 'audio/webm',
      byteSize: audioBlob.size,
      uploadStatus: 'local_only',
      createdAt: take.recordedAt,
    });
    await db.speakingTakes.put(take);

    const upRes = await uploadPendingAudioBlobs({ skipPushAfterUpload: true });
    expect(upRes.uploaded).toBe(1);
    const savedTakeAfterUp = (await db.speakingTakes.get(mediaId))!;
    expect(savedTakeAfterUp.remoteAudioKey).toBe(`users/${reg.user.userId}/audio/${mediaId}`);

    const speakEval = await aiGateway.evaluateSpeaking({
      trackId: 'ielts',
      partLabel: 'Part 2',
      promptText: 'Describe your daily commute.',
      vadMetrics: {
        totalDurationSec: 38,
        voicedDurationSec: 31,
        voicedRatio: 0.816,
        pauseCountOver350Ms: 3,
        maxPauseMs: 520,
      },
      mediaId,
      remoteAudioKey: savedTakeAfterUp.remoteAudioKey,
      audioBlob,
    });

    expect(speakEval.silenceBlocked).toBe(false);
    expect(speakEval.sourceLabel).toContain('多模态');
    expect(speakEval.verbatimTranscript).toContain('um');
    expect(speakEval.verbatimTranscript).toContain('uh');
    expect(speakEval.pronunciationFixes).toHaveLength(2);
    expect(speakEval.pronunciationFixes?.[0].wordOrPhrase).toBe('subway');
    expect(speakEval.speakingReview).toBeTruthy();

    // Validate against single-source Zod schema & persist into speakingTakes.lastReview
    const validatedReview = AiSpeakingReviewSchema.parse(speakEval.speakingReview);
    expect(validatedReview.pronunciationBand).toBe('6.5');
    expect(validatedReview.pronunciationFixes).toHaveLength(2);

    await db.speakingTakes.update(mediaId, {
      transcript: speakEval.verbatimTranscript,
      lastReview: validatedReview,
      updatedAt: nextMonotonicTimestamp(savedTakeAfterUp.updatedAt),
    });
    const persistedTake = (await db.speakingTakes.get(mediaId))!;
    expect(persistedTake.transcript).toContain('um');
    expect(persistedTake.lastReview?.pronunciationFixes?.[0].wordOrPhrase).toBe('subway');

    // Verify Gemini received native multimodal inlineData from R2 with exact base64 bytes & responseSchema!
    expect(geminiCalls).toHaveLength(1);
    expect(geminiCalls[0].model).toBe('gemini-3-flash');
    expect(geminiCalls[0].body.generationConfig?.responseMimeType).toBe('application/json');
    expect(geminiCalls[0].body.generationConfig?.responseSchema).toBeTruthy();
    expect(geminiCalls[0].body.generationConfig?.thinkingConfig).toEqual({ thinkingLevel: 'low' });
    expect(geminiCalls[0].body.generationConfig?.maxOutputTokens).toBe(8192);
    const inlinePart = geminiCalls[0].body.contents?.[0]?.parts?.find((p) => p.inlineData);
    expect(inlinePart?.inlineData?.mimeType).toBe('audio/webm');
    expect(inlinePart?.inlineData?.data).toBe(Buffer.from(rawAudio).toString('base64'));

    // (c) Heavy writing-eval V1->V2 deltaReview + IELTS essayReview
    const writeEval = await aiGateway.evaluateWriting({
      trackId: 'ielts',
      rubricId: 'ielts_band9_v1',
      taskType: 'task2',
      promptText: 'Discuss the advantages and disadvantages of remote work.',
      priorDraftText: 'Remote work are reduce commuting time.',
      draftText:
        'While remote work reduces commuting time, face-to-face mentoring remains vital. Furthermore, hybrid schedules balance autonomy and teamwork.',
    });
    expect(writeEval.overallScoreLabel).toBe('Band 7.0');
    expect(writeEval.deltaReview?.scoreDeltaLabel).toBe('+0.5 Band');
    expect(Number(writeEval.essayReview?.overallBand)).toBe(7);

    // (d) Heavy CET paragraph translation + Layer-1 redline non-whitewashing guard
    const cetEval = await aiGateway.evaluateSentenceOrTranslation({
      trackId: 'cet6',
      mode: 'cet_paragraph_translation',
      sourceZh: '公共交通在城市通勤中发挥重要作用。',
      userEn: 'Many commuters are prefer taking public transport in urban commuting.',
      referenceEn: 'Many commuters prefer taking public transport in urban commuting.',
    });
    // Even though mock Gemini returned 'pass', Layer-1 double-predicate redline (`are prefer`) MUST keep verdict at 'needs_fix'!
    expect(cetEval.verdict).toBe('needs_fix');
    expect(cetEval.minimalDiff.length).toBeGreaterThan(0);
    expect(geminiCalls[geminiCalls.length - 1].model).toBe('gemini-3-flash');
  });

  it('5) returns HTTP 503 JSON (never 502/504) on upstream Gemini failures, resolves 404 model aliases to gemini-3-flash-preview without double-charging quota, and surfaces real cloud error reasons on logged-in fallback', async () => {
    unbindAuth = bindAiGatewayToCloudAuth({
      apiBaseUrl: 'https://ielts.204514.xyz',
      fetchImpl: apiFetch,
    });
    const reg = await registerCloudAccount({ account: 'prod_502_fix_user', password: 'Password123!' });
    await loginCloudAccount({ account: 'prod_502_fix_user', password: 'Password123!' });
    const dayKey = getBeijingStudyDayKey();

    // (a) Automatic 404 alias fallback: gemini-3-flash -> 404 -> gemini-3-flash-preview -> 200 (1 quota charge total!)
    const attemptedModels: string[] = [];
    env.GEMINI_FETCH_IMPL = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const modelMatch = /\/models\/([^:]+):generateContent/.exec(url);
      const targetModel = modelMatch ? decodeURIComponent(modelMatch[1]) : 'unknown';
      const parsedBody = init?.body ? JSON.parse(String(init.body)) : {};
      attemptedModels.push(targetModel);
      expect(parsedBody?.generationConfig?.thinkingConfig).toEqual({ thinkingLevel: 'low' });
      expect(parsedBody?.generationConfig?.thinkingConfig?.thinkingBudget).toBeUndefined();

      if (targetModel === 'gemini-3-flash') {
        return new Response(
          JSON.stringify({
            error: { code: 404, message: 'models/gemini-3-flash is not found for API version v1beta' },
          }),
          { status: 404, headers: { 'Content-Type': 'application/json' } }
        );
      }
      return makeGeminiSuccessResponse({
        pos: 'v.',
        contextualZh: '缓解（预览模型自动回退命中）',
        note: '搭配 mitigate risks',
      });
    }) as unknown as typeof fetch;

    const aliasRes = await aiGateway.explainWordInContext({
      word: 'mitigate',
      sentence: 'Measures to mitigate congestion.',
      baseCefr: 'B2',
    });
    expect(aliasRes.contextualZh).toContain('预览模型自动回退命中');
    expect(attemptedModels).toEqual(['gemini-3-flash', 'gemini-3-flash-preview']);

    const usageAfterAlias = env.DB.raw
      .prepare('SELECT heavy_count, light_count FROM ai_usage WHERE user_id = ? AND day_key = ?')
      .get(reg.user.userId, dayKey) as { heavy_count: number; light_count: number };
    expect(usageAfterAlias.light_count).toBe(1);

    // (b) Truncated MAX_TOKENS invalid JSON from Gemini -> aiGuard MUST return HTTP 503 JSON (NEVER 502/504!)
    // with upstreamStatus, finishReason, and CORS headers intact, and roll back reserved heavy quota!
    env.GEMINI_FETCH_IMPL = vi.fn(async () => {
      return new Response(
        JSON.stringify({
          candidates: [
            {
              finishReason: 'MAX_TOKENS',
              content: {
                parts: [{ text: '{"overallScoreLabel": "Band 6.5", "verbatimTranscript": "Well I usually' }],
              },
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }) as unknown as typeof fetch;

    const raw503Resp = await apiFetch('https://ielts.204514.xyz/api/v1/ai/speaking-eval', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${reg.token}`,
      },
      body: JSON.stringify({
        trackId: 'ielts',
        partLabel: 'Part 1',
        promptText: 'Do you take public transport?',
        transcript: 'Well I usually take the subway every morning.',
        vadMetrics: {
          totalDurationSec: 12,
          voicedDurationSec: 9.5,
          voicedRatio: 0.79,
          pauseCountOver350Ms: 2,
          maxPauseMs: 410,
        },
      }),
    });
    expect(raw503Resp.status).toBe(503);
    expect(raw503Resp.headers.get('Access-Control-Allow-Origin')).toBe('https://ielts.204514.xyz');
    const err503Body = (await raw503Resp.json()) as {
      error: string;
      code: string;
      fallbackToLocal: boolean;
      upstreamStatus: number;
      message: string;
    };
    expect(err503Body.code).toBe('GEMINI_INVALID_JSON');
    expect(err503Body.fallbackToLocal).toBe(true);
    expect(err503Body.upstreamStatus).toBe(502);
    expect(err503Body.message).toContain('finishReason=MAX_TOKENS');

    const usageAfterRollback = env.DB.raw
      .prepare('SELECT heavy_count FROM ai_usage WHERE user_id = ? AND day_key = ?')
      .get(reg.user.userId, dayKey) as { heavy_count: number };
    expect(usageAfterRollback.heavy_count).toBe(0);

    // (c) Logged-in BackendApiTransport.evaluateSpeaking fallback MUST surface the real cloud error message
    // and NEVER mislead a logged-in user with "当前未启用直连密钥"!
    env.GEMINI_FETCH_IMPL = vi.fn(async () => {
      return new Response(
        JSON.stringify({
          error: {
            code: 400,
            message: 'User location is not supported for the API use.',
          },
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }) as unknown as typeof fetch;

    const fallbackSpeak = await aiGateway.evaluateSpeaking({
      trackId: 'ielts',
      partLabel: 'Part 1',
      promptText: 'Do you take public transport?',
      transcript: 'Well I usually take the subway every morning to commute.',
      vadMetrics: {
        totalDurationSec: 12,
        voicedDurationSec: 9.5,
        voicedRatio: 0.79,
        pauseCountOver350Ms: 2,
        maxPauseMs: 410,
      },
    });
    expect(fallbackSpeak.feedbackZh).toContain('⚠️ 云端 AI 暂未调通');
    expect(fallbackSpeak.feedbackZh).toContain('User location is not supported');
    expect(fallbackSpeak.feedbackZh).not.toContain('当前未启用直连密钥');

    // Even if an outer CDN proxy ever returned a non-JSON HTML 502 page, BackendApiTransport extracts HTTP 502 cleanly
    const htmlProxyTransport = createBackendApiTransport({
      baseUrl: 'https://ielts.204514.xyz',
      getAuthToken: () => reg.token,
      fetchImpl: (async () =>
        new Response('<!DOCTYPE html><html><head><title>ielts.204514.xyz | 502: Bad gateway</title></head></html>', {
          status: 502,
          headers: { 'Content-Type': 'text/html' },
        })) as unknown as typeof fetch,
      fallbackToLocalOnOffline: true,
    });
    const htmlFallbackSpeak = await htmlProxyTransport.evaluateSpeaking!({
      trackId: 'ielts',
      partLabel: 'Part 1',
      promptText: 'Do you take public transport?',
      transcript: 'Well I usually take the subway every morning to commute.',
      vadMetrics: {
        totalDurationSec: 12,
        voicedDurationSec: 9.5,
        voicedRatio: 0.79,
        pauseCountOver350Ms: 2,
        maxPauseMs: 410,
      },
    });
    expect(htmlFallbackSpeak.feedbackZh).toContain('502');
    expect(htmlFallbackSpeak.feedbackZh).not.toContain('当前未启用直连密钥');
  });
});
