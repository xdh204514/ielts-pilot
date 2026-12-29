// @vitest-environment happy-dom
import fs from 'node:fs';
import path from 'node:path';
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { db } from '../src/db/db';
import {
  checkSentenceGrammarRedlines,
  computeWordMinimalDiff,
  evaluateSentenceBuilderInput,
} from '../src/engine/sentenceBuilderEngine';
import { injectLookupDictForTests } from '../src/engine/wordLookup';
import { SentenceBuilderView } from '../src/features/foundation/SentenceBuilderView';
import { buildCefrAdaptiveTutorSystemPrompt } from '../src/providers/aiCoach';
import {
  aiGateway,
  buildTutorClipboardPromptForGateway,
  createBackendApiTransport,
  getAiGatewayTransport,
  resetAiGatewayTransport,
  setAiGatewayTransport,
  type AiTransport,
} from '../src/services/aiGateway';
import { V8SentenceBuilderPackSchema } from '../src/types/v8';
// @ts-expect-error Edge JS module without TS declarations
import { buildTutorSystemPrompt, onRequestPost } from '../functions/api/tutor.js';

const PACKS_V8_DIR = path.resolve(__dirname, '../public/packs/v8');
const ABOLISHED_WORD_BY_WORD_RE = /初一|逐词括注|每个英文词旁边必须括注|每个英文词旁附中文/;

async function flushUi(ticks = 5): Promise<void> {
  for (let i = 0; i < ticks; i++) {
    await act(async () => {
      await new Promise((r) => setTimeout(r, 20));
    });
  }
}

describe('PR-2.1 — Unified AiGateway, Pluggable BackendApiTransport, baseCefr Sense-Group Tutor & Hybrid Sentence Grading', () => {
  let host: HTMLDivElement | null = null;
  let root: Root | null = null;

  beforeEach(async () => {
    (globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
      true;
    resetAiGatewayTransport();
    localStorage.clear();
    await db.delete();
    await db.open();
    host = document.createElement('div');
    document.body.appendChild(host);
  });

  afterEach(async () => {
    resetAiGatewayTransport();
    injectLookupDictForTests(null);
    vi.restoreAllMocks();
    if (root) {
      await act(async () => {
        root?.unmount();
      });
      root = null;
    }
    host?.remove();
    host = null;
  });

  it('1) supports all 5 AiGateway methods, acoustic silence guard, offline dictionary word-in-context, and pluggable BackendApiTransport override', async () => {
    expect(getAiGatewayTransport().transportId).toBe('local_three_tier');

    // (a) Speaking 90s pure silence (voicedRatio ≈ 0) intercepted deterministically offline
    const silentRes = await aiGateway.evaluateSpeaking({
      trackId: 'ielts',
      partLabel: 'Part 2',
      promptText: 'Describe a book you read recently.',
      vadMetrics: {
        totalDurationSec: 90,
        voicedDurationSec: 0.2,
        voicedRatio: 0.002,
        pauseCountOver350Ms: 1,
        maxPauseMs: 89_800,
      },
    });
    expect(silentRes.silenceBlocked).toBe(true);
    expect(silentRes.sourceLabel).toContain('VAD');

    // (b) explainWordInContext works offline via 25.8k lookup dictionary
    injectLookupDictForTests({
      version: '9.0.0',
      entries: {
        mitigate: {
          p: '/ˈmɪtɪɡeɪt/',
          s: 'MI·ti·gate',
          pos: 'v.',
          zh: '缓解，减轻',
          cefr: 'C1',
          note: '常搭配 mitigate the impact / risk',
        },
      },
      inflections: { mitigated: ['mitigate', '过去式/过去分词'] },
    });
    const wordCtx = await aiGateway.explainWordInContext({
      word: 'mitigated',
      sentence: 'Early intervention mitigated the financial risk.',
      baseCefr: 'B2',
    });
    expect(wordCtx.pos).toContain('v.');
    expect(wordCtx.contextualZh).toContain('缓解');

    // (c) Pluggable Phase 4 BackendApiTransport overrides all 5 methods cleanly & falls back on offline failure
    const calledPaths: string[] = [];
    const mockFetch: typeof fetch = vi.fn(async (input, init) => {
      const url = String(input);
      calledPaths.push(url);
      expect((init?.headers as Record<string, string>)?.Authorization).toBe('Bearer jwt_v9_token');

      if (url.endsWith('/api/v1/ai/sentence-eval')) {
        return new Response(
          JSON.stringify({
            verdict: 'polish',
            score: 13,
            feedbackZh: '主干正确，建议将 very big 升级为 substantial',
            correctedEn: 'Public transport plays a substantial role in urban commuting.',
            minimalDiff: computeWordMinimalDiff(
              'Public transport plays a very big role in urban commuting.',
              'Public transport plays a substantial role in urban commuting.'
            ),
            clinicAtomIds: ['atom:clinic:spine_g11'],
            sourceLabel: '自有云端网关',
          }),
          { status: 200 }
        );
      }
      if (url.endsWith('/api/v1/ai/writing-eval')) {
        return new Response(
          JSON.stringify({
            trackId: 'cet4',
            rubricId: 'cet4_15pt_v1',
            overallScoreLabel: '13/15',
            dimensions: [
              {
                id: 'content',
                labelZh: '切题与思想表达',
                scoreLabel: '13/15',
                comment: '二稿已修复双谓语并补齐因果衔接',
                evidence: 'Digital libraries enable students to access journals anytime.',
              },
            ],
            recommendedCollocations: [{ phrase: 'bridge the gap', zh: '弥合差距' }],
            deltaReview: {
              improvedSummaryZh: '已消除 2 处双谓语红线，衔接更自然',
              resolvedIssues: ['are prefer -> prefer'],
              remainingIssues: [],
              scoreDeltaLabel: '+2 分',
            },
            clinicAtomIds: [],
            sourceLabel: '自有云端网关',
          }),
          { status: 200 }
        );
      }
      if (url.endsWith('/api/v1/ai/speaking-eval')) {
        return new Response(
          JSON.stringify({
            trackId: 'general',
            overallScoreLabel: 'CEFR B2',
            vadMetrics: {
              totalDurationSec: 45,
              voicedDurationSec: 36,
              voicedRatio: 0.8,
              pauseCountOver350Ms: 4,
              maxPauseMs: 620,
            },
            silenceBlocked: false,
            feedbackZh: '发声饱满，汇报逻辑清晰',
            upgradedExpressions: [{ phrase: 'on track', zh: '按计划推进' }],
            clinicAtomIds: [],
            sourceLabel: '自有云端多模态网关',
          }),
          { status: 200 }
        );
      }
      if (url.endsWith('/api/v1/ai/tutor')) {
        return new Response(
          JSON.stringify({
            answer: '主句主干是 The survey reveals... / 从句说明原因。',
            sourceLabel: '自有云端微助教',
          }),
          { status: 200 }
        );
      }
      return new Response(
        JSON.stringify({
          pos: 'v.',
          contextualZh: '有效缓解',
          note: '正式书面高频及物动词',
        }),
        { status: 200 }
      );
    }) as unknown as typeof fetch;

    const backendTransport = createBackendApiTransport({
      baseUrl: 'https://api.pilot.example.com/',
      getAuthToken: () => 'jwt_v9_token',
      fetchImpl: mockFetch,
    });
    setAiGatewayTransport(backendTransport);
    expect(getAiGatewayTransport().transportId).toBe('backend_api_v1');

    const sentEval = await aiGateway.evaluateSentenceOrTranslation({
      trackId: 'cet4',
      mode: 'cet_paragraph_translation',
      sourceZh: '公共交通在城市通勤中发挥重要作用。',
      userEn: 'Public transport plays a very big role in urban commuting.',
      referenceEn: 'Public transport plays a substantial role in urban commuting.',
    });
    expect(sentEval.verdict).toBe('polish');
    expect(sentEval.score).toBe(13);
    expect(sentEval.minimalDiff.some((d) => d.op === 'delete' && d.text.includes('very big'))).toBe(
      true
    );

    const writeEval = await aiGateway.evaluateWriting({
      trackId: 'cet4',
      rubricId: 'cet4_15pt_v1',
      taskType: 'essay',
      promptText: 'On Digital Libraries',
      draftText: 'Digital libraries enable students to access journals anytime.',
      priorDraftText: 'Digital libraries are enable students access journals.',
    });
    expect(writeEval.overallScoreLabel).toBe('13/15');
    expect(writeEval.deltaReview?.scoreDeltaLabel).toBe('+2 分');

    const speakEval = await aiGateway.evaluateSpeaking({
      trackId: 'general',
      partLabel: 'Workplace Update',
      promptText: 'Give a 1-minute project status update.',
      vadMetrics: {
        totalDurationSec: 45,
        voicedDurationSec: 36,
        voicedRatio: 0.8,
        pauseCountOver350Ms: 4,
        maxPauseMs: 620,
      },
      transcript: 'Our release milestone is currently on track for Friday.',
    });
    expect(speakEval.overallScoreLabel).toBe('CEFR B2');

    const tutorEval = await aiGateway.askContextualTutor({
      scene: 'ielts_review',
      baseCefr: 'B1',
      trackId: 'cet4',
      questionStem: 'Q12 Inference',
      officialExplanation: 'Evidence is in paragraph 2.',
      userFollowupQuestion: '这句主干怎么切分？',
    });
    expect(tutorEval.sourceLabel).toBe('自有云端微助教');

    const wordEval = await aiGateway.explainWordInContext({
      word: 'mitigate',
      sentence: 'Measures to mitigate congestion.',
      baseCefr: 'C1',
    });
    expect(wordEval.contextualZh).toBe('有效缓解');
    expect(calledPaths.length).toBe(5);
  });

  it('2) adapts sense-group breakdown depth by baseCefr across /api/tutor.js and AiGateway while completely abolishing word-by-word junior-high glossing', async () => {
    for (const baseCefr of ['Pre-A2', 'A2', 'B1', 'B2', 'C1'] as const) {
      for (const trackId of ['general', 'ielts', 'cet4', 'cet6'] as const) {
        const edgeSys = buildTutorSystemPrompt({
          slideContext: '示例讲义：Although traffic was heavy, we arrived on time.',
          baseCefr,
          trackId,
        });
        const clientSys = buildCefrAdaptiveTutorSystemPrompt({
          slideContext: '示例讲义：Although traffic was heavy, we arrived on time.',
          baseCefr,
          trackId,
        });
        const clip = buildTutorClipboardPromptForGateway({
          scene: 'sentences_revealed',
          baseCefr,
          trackId,
          questionStem: '让步状语从句',
          officialExplanation: 'Although 引导让步从句，主句不能再加 but。',
          userFollowupQuestion: '帮我拆一下意群',
        });

        expect(edgeSys).not.toMatch(ABOLISHED_WORD_BY_WORD_RE);
        expect(clientSys).not.toMatch(ABOLISHED_WORD_BY_WORD_RE);
        expect(clip).not.toMatch(ABOLISHED_WORD_BY_WORD_RE);

        if (trackId === 'general') {
          expect(edgeSys).not.toMatch(/雅思|IELTS/i);
          expect(clientSys).not.toMatch(/雅思|IELTS/i);
        }
      }
    }

    const a2Prompt = buildTutorSystemPrompt({
      slideContext: '讲义内容',
      baseCefr: 'A2',
      trackId: 'general',
    });
    const b1Prompt = buildTutorSystemPrompt({
      slideContext: '讲义内容',
      baseCefr: 'B1',
      trackId: 'cet4',
    });
    const c1Prompt = buildTutorSystemPrompt({
      slideContext: '讲义内容',
      baseCefr: 'C1',
      trackId: 'cet6',
    });
    expect(a2Prompt).toContain('意群分块');
    expect(a2Prompt).toContain('主谓宾主干');
    expect(b1Prompt).toContain('collocation');
    expect(c1Prompt).toContain('语篇逻辑');
    expect(c1Prompt).toContain('register');

    // Verify /api/tutor.js Edge handler forwards the baseCefr-adapted prompt to upstream LLM
    let upstreamBody = '';
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (_url, init) => {
      upstreamBody = String(init?.body || '');
      return new Response(
        JSON.stringify({
          choices: [{ message: { content: '按意群切分：We arrived / on time.' } }],
        }),
        { status: 200 }
      );
    });

    const edgeHeaders = new Map<string, string>([
      ['Origin', 'https://ielts.204514.xyz'],
      ['Content-Type', 'application/json'],
    ]);
    const resp = await onRequestPost({
      request: {
        url: 'https://ielts.204514.xyz/api/tutor',
        method: 'POST',
        headers: {
          get: (k: string) => edgeHeaders.get(k) || edgeHeaders.get(k.toLowerCase()) || null,
        },
        json: async () => ({
          question: '这句话怎么断句？',
          slideContext: 'Although traffic was heavy, we arrived on time.',
          baseCefr: 'A2',
          trackId: 'general',
        }),
      } as unknown as Request,
      env: { SILICONFLOW_API_KEY: 'sf_test_free_key' },
    });
    expect(resp.status).toBe(200);
    expect(upstreamBody).toContain('A2');
    expect(upstreamBody).toContain('意群分块');
    expect(upstreamBody).not.toMatch(ABOLISHED_WORD_BY_WORD_RE);
  });

  it('3) intercepts double-predicate and SVA Chinglish redlines offline with 0 false positives across all 160 pack reference sentences', () => {
    const sbPack = V8SentenceBuilderPackSchema.parse(
      JSON.parse(fs.readFileSync(path.join(PACKS_V8_DIR, 'sentence_builder.json'), 'utf-8'))
    );

    // Zero false positives across all 80 naturalRef + 80 formalRef sentences AND valid complex clauses
    for (const item of sbPack.items) {
      expect(checkSentenceGrammarRedlines(item.naturalRef)).toEqual([]);
      expect(checkSentenceGrammarRedlines(item.formalRef)).toEqual([]);
    }
    expect(
      checkSentenceGrammarRedlines('There are many students who like online courses.')
    ).toEqual([]);
    expect(
      checkSentenceGrammarRedlines('If it were up to me, I would postpone the release.')
    ).toEqual([]);

    // Must catch classic Chinglish double predicates & SVA errors
    const thereBeIssues = checkSentenceGrammarRedlines(
      'There are many students like online courses.'
    );
    expect(thereBeIssues.some((i) => i.code === 'double_predicate_there_be')).toBe(true);
    expect(thereBeIssues[0].clinicAtomIds).toContain('atom:clinic:out_double_verb');

    const beVerbIssues = checkSentenceGrammarRedlines(
      'People are prefer working from home nowadays.'
    );
    expect(beVerbIssues.some((i) => i.code === 'double_predicate_be_verb')).toBe(true);
    expect(beVerbIssues[0].clinicAtomIds).toContain('atom:clinic:out_double_verb');

    const sva3sgIssues = checkSentenceGrammarRedlines('He prefer working alone in the morning.');
    expect(sva3sgIssues.some((i) => i.code === 'subject_verb_agreement')).toBe(true);

    const svaPluralIssues = checkSentenceGrammarRedlines(
      'They prefers online shopping on weekends.'
    );
    expect(svaPluralIssues.some((i) => i.code === 'subject_verb_agreement')).toBe(true);

    const quantifierIssues = checkSentenceGrammarRedlines('Many student choose remote work.');
    expect(quantifierIssues.some((i) => i.code === 'subject_verb_agreement')).toBe(true);

    // Even when requiredPatterns match (`depend on`, `launch date`, `test results`), Layer 1 blocks `hit`!
    const firstItem = sbPack.items[0];
    const intercepted = evaluateSentenceBuilderInput(
      'Our final launch date is depend on the test results.',
      firstItem
    );
    expect(intercepted.coreSkeletonMatched).toBe(true);
    expect(intercepted.tier).not.toBe('hit');
    expect(intercepted.redlineIssues?.length).toBeGreaterThan(0);
    expect(intercepted.clinicAtomIds).toContain('atom:clinic:out_double_verb');
  });

  it('4) integrates Layer 1 redline alert + Layer 2 AiGateway.evaluateSentenceOrTranslation minimalDiff inside SentenceBuilderView and resets on switch', async () => {
    const sbPack = V8SentenceBuilderPackSchema.parse(
      JSON.parse(fs.readFileSync(path.join(PACKS_V8_DIR, 'sentence_builder.json'), 'utf-8'))
    );

    const customSpy = vi.fn();
    const customTransport: AiTransport = {
      transportId: 'test_mock_transport',
      async evaluateSentenceOrTranslation(req) {
        customSpy(req);
        return {
          verdict: 'needs_fix',
          feedbackZh: 'is depend 属于系动词与实义动词双谓语冲突，应改为 depends',
          correctedEn: req.referenceEn,
          minimalDiff: computeWordMinimalDiff(req.userEn, req.referenceEn),
          clinicAtomIds: ['atom:clinic:out_double_verb'],
          sourceLabel: '测试网关精批',
          clipboardPrompt: 'TEST_CLIPBOARD_PROMPT',
        };
      },
    };
    setAiGatewayTransport(customTransport);

    root = createRoot(host!);
    await act(async () => {
      root!.render(
        React.createElement(SentenceBuilderView, {
          initialPack: sbPack,
          onNotify: () => {},
        })
      );
    });
    await flushUi(3);

    // Before submit: zero redline or AI eval panels visible
    expect(host!.querySelector('[data-sb-redline-alert]')).toBeNull();
    expect(host!.querySelector('[data-sb-ai-eval]')).toBeNull();

    const textarea = host!.querySelector('[data-sb-input]') as HTMLTextAreaElement;
    const setter = Object.getOwnPropertyDescriptor(
      window.HTMLTextAreaElement.prototype,
      'value'
    )?.set;
    await act(async () => {
      setter?.call(textarea, 'Our final launch date is depend on the test results.');
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
    });

    const submitBtn = host!.querySelector('[data-sb-submit-btn]') as HTMLButtonElement;
    await act(async () => {
      submitBtn.click();
    });
    await flushUi(5);

    // Layer 1 redline alert + clinicAtomIds rendered immediately
    expect(host!.querySelector('[data-sb-redline-alert="true"]')).not.toBeNull();
    expect(
      host!.querySelector('[data-sb-clinic-atom="atom:clinic:out_double_verb"]')
    ).not.toBeNull();

    // Layer 2 AiGateway verdict + minimalDiff rendered
    expect(customSpy).toHaveBeenCalledTimes(1);
    expect(host!.querySelector('[data-sb-ai-eval="true"]')).not.toBeNull();
    expect(host!.querySelector('[data-sb-ai-verdict="needs_fix"]')).not.toBeNull();
    expect(host!.querySelector('[data-sb-minimal-diff="true"]')).not.toBeNull();
    expect(host!.querySelector('[data-diff-op="delete"]')?.textContent).toContain('is depend');
    expect(host!.querySelector('[data-diff-op="insert"]')?.textContent).toContain('depends');

    // Mistake recorded in mistakeLedger with mapped L2 clinic atom
    const mistakes = await db.mistakeLedger.toArray();
    expect(mistakes.length).toBe(1);
    expect(mistakes[0].atomIds).toContain('atom:clinic:out_double_verb');

    // Switching to next item resets both Layer 1 and Layer 2 panels back to hidden!
    const nextBtn = Array.from(host!.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('下一题')
    ) as HTMLButtonElement;
    await act(async () => {
      nextBtn.click();
    });
    await flushUi(2);
    expect(host!.querySelector('[data-sb-redline-alert]')).toBeNull();
    expect(host!.querySelector('[data-sb-ai-eval]')).toBeNull();
  });
});
