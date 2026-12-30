// @vitest-environment happy-dom
import fs from 'node:fs';
import path from 'node:path';
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildFlowStepId, db, getStudyDayKey } from '../src/db/db';
import {
  enrollMissedDictoglossCollocations,
  evaluateDictoglossSubmission,
  formatDictoglossBlankHint,
  gradeDictoglossBlank,
} from '../src/engine/dictoglossEngine';
import {
  canSettleRevisionLoop,
  computeWordDiffSegments,
  createManualUpgradeCandidate,
  extractRevisionCandidates,
  getWritingRevisionPairs,
  recheckRevisedSentence,
  settleWritingRevisionLoop,
} from '../src/engine/writingRevisionLoop';
import { DictoglossPlayer } from '../src/features/writing/DictoglossPlayer';
import { WritingView } from '../src/modules/WritingView';
import {
  resetAiGatewayTransport,
  setAiGatewayTransport,
  TutorFallbackRequiredError,
  type AiWritingEvalRequest,
} from '../src/services/aiGateway';
import { logoutCloudAccount } from '../src/sync/authClient';
import { V8IeltsDrillsPackSchema } from '../src/types/v8';
import { CorpusPackSchema, type WritingModelParagraph } from '../src/types/pack';

const PACKS_DIR = path.resolve(__dirname, '../public/packs');
const REVIEW_SUMMARY_PATH = path.resolve(
  __dirname,
  '../../scripts/resources/review/v77_writing_dictogloss/summary.json'
);

describe('F-B Writing Dictogloss Reconstruction (B1) & Revision Loop (B2)', () => {
  let host: HTMLDivElement | null = null;
  let root: Root | null = null;

  beforeEach(async () => {
    (globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
      true;
    await db.delete();
    await db.open();
    host = document.createElement('div');
    document.body.appendChild(host);
  });

  afterEach(async () => {
    vi.useRealTimers();
    if (root) {
      await act(async () => {
        root!.unmount();
      });
      root = null;
    }
    if (host) {
      host.remove();
      host = null;
    }
  });

  it('B1 #1: grades blanks leniently (case/whitespace insensitive, 1-letter typo accepted with yellow closeSpelling flag)', () => {
    expect(formatDictoglossBlankHint('whereas')).toBe('w______ (1)');
    expect(formatDictoglossBlankHint('as a result')).toBe('a_ a r_____ (3)');

    // Exact match ignoring case & leading/trailing spaces
    const exact = gradeDictoglossBlank('whereas', '  WHEREAS  ');
    expect(exact.accepted).toBe(true);
    expect(exact.exact).toBe(true);
    expect(exact.closeSpelling).toBe(false);

    // 1-letter spelling error -> accepted + closeSpelling ("拼写接近")
    const close = gradeDictoglossBlank('consequently', 'consequantly');
    expect(close.accepted).toBe(true);
    expect(close.exact).toBe(false);
    expect(close.closeSpelling).toBe(true);
    expect(close.distance).toBe(1);

    // >= 2-letter error -> rejected
    const wrong = gradeDictoglossBlank('consequently', 'conseqentlyy');
    expect(wrong.accepted).toBe(false);
    expect(wrong.closeSpelling).toBe(false);
    expect(wrong.distance).toBeGreaterThanOrEqual(2);

    // Tense / inflectional changes MUST be rejected even at distance 1
    expect(gradeDictoglossBlank('rose sharply', 'rise sharply').accepted).toBe(false);
    expect(gradeDictoglossBlank('used widely', 'use widely').accepted).toBe(false);
    expect(gradeDictoglossBlank('grew steadily', 'grow steadily').accepted).toBe(false);
    expect(gradeDictoglossBlank('rates', 'rate').accepted).toBe(false);

    // Digit differences MUST be rejected even at distance 1
    expect(gradeDictoglossBlank('19 percentage points', '18 percentage points').accepted).toBe(false);
    expect(gradeDictoglossBlank('2024', '2020').accepted).toBe(false);
  });

  it('B1 #2: enrolls missed collocation blanks into FSRS with cardType="collocation" and model context sentence', async () => {
    const text =
      'Overall, rail patronage witnessed a threefold surge over two decades. However, private car travel declined steadily.';
    const c1 = 'threefold surge';
    const c2 = 'However';
    const para: WritingModelParagraph = {
      paraId: 'test#p1',
      role: 'overview',
      zhSummary: '总体来看，铁路客流在二十年间经历了三倍激增；然而私家车出行稳步下降。',
      text,
      blanks: [
        {
          start: text.indexOf(c1),
          end: text.indexOf(c1) + c1.length,
          answer: c1,
          kind: 'collocation',
          zh: '三倍激增',
        },
        {
          start: text.indexOf(c2),
          end: text.indexOf(c2) + c2.length,
          answer: c2,
          kind: 'cohesion',
          zh: '然而',
        },
      ],
    };

    // Student misses the collocation blank (#1) and gets the cohesion blank (#2) right
    const rep = evaluateDictoglossSubmission(para, ['', 'however']);
    expect(rep.cohesionAccuracy).toBe(1);
    expect(rep.collocationAccuracy).toBe(0);
    expect(rep.missedCollocations).toHaveLength(1);
    expect(rep.missedCollocations[0].answer).toBe('threefold surge');
    expect(rep.missedCollocations[0].fullSentence).toBe(
      'Overall, rail patronage witnessed a threefold surge over two decades.'
    );

    const cards = await enrollMissedDictoglossCollocations({
      missed: rep.missedCollocations,
      sourceTitle: '英国通勤方式演变',
      lessonId: 'L5.2',
    });
    expect(cards).toHaveLength(1);

    const stored = await db.fsrsCards.get(cards[0].cardId);
    expect(stored).toBeDefined();
    expect(stored?.cardType).toBe('colloc');
    expect(stored?.snapshot.cardKind).toBe('writing_collocation');
    expect(stored?.snapshot.answers).toEqual(['threefold surge']);
    expect(stored?.snapshot.frontClozeSentence).toContain('________');
    expect(stored?.snapshot.contextSentence).toBe(
      'Overall, rail patronage witnessed a threefold surge over two decades.'
    );
    expect(stored?.snapshot.exampleSentence).toBe(
      'Overall, rail patronage witnessed a threefold surge over two decades.'
    );
  });

  it('B2 #3 & #4: blocks settlement until all flagged sentences are revised, and enforces "保留原句" max 1 time', async () => {
    const buggyDraft = [
      'governments should invest in public railways across major metropolitan corridors.',
      'Public transport reduces pollution, and pollution harms residents, so pollution must be tackled because pollution damages urban health.',
      'Many commuters still rely on cars in rural towns.\n',
      'Rural residents need flexible road networks for emergency healthcare and daily freight deliveries.',
    ].join(' ');

    const candidates = extractRevisionCandidates({
      essayText: buggyDraft,
      minWords: 40,
      maxWords: 300,
    });
    expect(candidates.length).toBeGreaterThanOrEqual(2);
    // Highest severity must be grammar ('governments' lowercase sentence start) > repetition ('pollution')
    expect(candidates[0].issueTags[0]).toBe('grammar');

    // Cannot settle before editing & checking
    expect(canSettleRevisionLoop(candidates).ok).toBe(false);
    await expect(
      settleWritingRevisionLoop({
        promptId: 'starter:write:0008',
        taskType: 'task2',
        promptTitle: '铁路与公路预算',
        v1Content: buggyDraft,
        items: candidates,
      })
    ).rejects.toThrow();

    // Marking 2 sentences as keptOriginal MUST fail ("保留原句"最多只能用 1 次)
    const twoKept = candidates.map((c, idx) =>
      idx < 2 ? { ...c, keptOriginal: true, keepReason: '保留句式节奏' } : c
    );
    const twoKeptGate = canSettleRevisionLoop(twoKept);
    expect(twoKeptGate.ok).toBe(false);
    expect(twoKeptGate.reason).toContain('最多只能使用 1 句');
  });

  it('B2 #5: re-checks revised sentences and saves both draft_v1 and draft_v2 for side-by-side diff comparison', async () => {
    const v1Text = [
      'governments should invest heavily in inter-city railways across dense urban corridors.',
      'this investment lowers carbon emissions and relieves severe highway congestion.\n',
      'Rural towns still depend on road networks for door-to-door freight and emergency ambulances.',
    ].join(' ');

    const candidates = extractRevisionCandidates({
      essayText: v1Text,
      minWords: 20,
      maxWords: 300,
    });
    expect(candidates.length).toBeGreaterThanOrEqual(2);

    // Fix sentence 0 (capitalize Governments) & keep at most 1 other sentence or fix all
    const updatedItems = candidates.map((cand, idx) => {
      if (idx === 0) {
        const fixed =
          'Governments should invest heavily in inter-city railways across dense urban corridors.';
        return recheckRevisedSentence({ candidate: cand, nextText: fixed }).updated;
      }
      if (idx === 1 && candidates.length >= 2) {
        // Test using the single allowed "保留原句" slot on 1 sentence
        return { ...cand, keptOriginal: true, keepReason: '测试保留原句额度（1/1）' };
      }
      const fixedCohesion = `However, ${cand.before.charAt(0).toLowerCase()}${cand.before.slice(1)}`;
      return recheckRevisedSentence({ candidate: cand, nextText: fixedCohesion }).updated;
    });

    expect(updatedItems[0].resolved).toBe(true);
    expect(canSettleRevisionLoop(updatedItems).ok).toBe(true);

    const settled = await settleWritingRevisionLoop({
      promptId: 'starter:write:0008',
      taskType: 'task2',
      promptTitle: '铁路与公路预算',
      v1Content: v1Text,
      items: updatedItems,
    });

    expect(settled.draftV1.revision).toBe(1);
    expect(settled.draftV2.revision).toBe(2);
    expect(settled.draftV2.parentDraftId).toBe(settled.draftV1.draftId);
    expect(settled.draftV1.content).toContain('governments should');
    expect(settled.draftV2.content).toContain('Governments should');

    const allStored = await db.writingDrafts.toArray();
    const pairs = getWritingRevisionPairs(allStored);
    expect(pairs).toHaveLength(1);
    expect(pairs[0].v1.draftId).toBe(settled.draftV1.draftId);
    expect(pairs[0].v2.draftId).toBe(settled.draftV2.draftId);

    const diffSegs = computeWordDiffSegments(pairs[0].v1.content, pairs[0].v2.content);
    expect(diffSegs.some((s) => s.type === 'removed' && s.text.includes('governments'))).toBe(true);
    expect(diffSegs.some((s) => s.type === 'added' && s.text.includes('Governments'))).toBe(true);

    // Submitting a second revision loop for the same prompt creates sequenced IDs without overwriting r1!
    const settled2 = await settleWritingRevisionLoop({
      promptId: 'starter:write:0008',
      taskType: 'task2',
      promptTitle: '铁路与公路预算',
      v1Content: v1Text,
      items: updatedItems,
    });
    expect(settled2.draftV1.draftId).not.toBe(settled.draftV1.draftId);
    expect(settled2.draftV2.draftId).not.toBe(settled.draftV2.draftId);
    expect(getWritingRevisionPairs(await db.writingDrafts.toArray())).toHaveLength(2);

    // Zero flagged sentences -> cannot settle until user self-picks 1 sentence and revises it
    expect(canSettleRevisionLoop([]).ok).toBe(false);
    const manual = createManualUpgradeCandidate(v1Text, 0)!;
    expect(canSettleRevisionLoop([manual]).ok).toBe(false);
    const manualKept = { ...manual, keptOriginal: true, keepReason: '不想改' };
    expect(canSettleRevisionLoop([manualKept]).ok).toBe(false);
    const manualFixed = recheckRevisedSentence({
      candidate: manual,
      nextText: 'National governments ought to channel funds into inter-city rail corridors.',
    }).updated;
    expect(canSettleRevisionLoop([manualFixed]).ok).toBe(true);
  });

  it('verifies starter_public.json modelParagraphs, §9 review logs, and V8 writing dictogloss lossless repackaging', () => {
    const rawStarter = JSON.parse(
      fs.readFileSync(path.join(PACKS_DIR, 'starter_public.json'), 'utf-8')
    );
    const starter = CorpusPackSchema.parse(rawStarter);
    expect(starter.writing).toHaveLength(14);

    // Every approved prompt must match the §9 review summary
    expect(fs.existsSync(REVIEW_SUMMARY_PATH)).toBe(true);
    const reviewSummary = JSON.parse(fs.readFileSync(REVIEW_SUMMARY_PATH, 'utf-8')) as {
      approvedPromptsCount: number;
      skippedPrompts: string[];
      harperTotalErrors: number;
    };
    expect(reviewSummary.harperTotalErrors).toBe(0);

    const skippedSet = new Set(reviewSummary.skippedPrompts);
    for (const w of starter.writing) {
      if (skippedSet.has(w.itemId)) {
        expect(w.modelParagraphs).toHaveLength(0);
        continue;
      }
      expect(w.modelParagraphs.length).toBeGreaterThanOrEqual(4);
      for (const mp of w.modelParagraphs) {
        expect(mp.blanks.length).toBeGreaterThanOrEqual(8);
        expect(mp.blanks.length).toBeLessThanOrEqual(12);
        let prevEnd = 0;
        for (const b of mp.blanks) {
          expect(b.start).toBeGreaterThanOrEqual(prevEnd);
          expect(mp.text.slice(b.start, b.end)).toBe(b.answer);
          prevEnd = b.end;
        }
      }
    }

    // V8 lossless repackaging: all 12 writing dictogloss drills preserved in v8/ielts_drills.json
    const rawDrills = JSON.parse(
      fs.readFileSync(path.join(PACKS_DIR, 'v8/ielts_drills.json'), 'utf-8')
    );
    const v8Drills = V8IeltsDrillsPackSchema.parse(rawDrills);
    const dictoDrills = v8Drills.drills.writing.filter((d) => d.kind === 'dictogloss');
    expect(dictoDrills).toHaveLength(12);
  });

  it('V9 PR-1.4: DictoglossPlayer completion and settleWritingRevisionLoop check off buildFlowStepId("writing") with zero legacy "step_output"', async () => {
    const todayKey = getStudyDayKey();
    const expectedWritingStepId = buildFlowStepId('writing', todayKey);

    const text =
      'Overall, rail patronage witnessed a threefold surge over two decades. However, private car travel declined steadily.';
    const c1 = 'threefold surge';
    const para: WritingModelParagraph = {
      paraId: 'v9_dicto#p1',
      role: 'overview',
      zhSummary: '总体来看，铁路客流在二十年间经历了三倍激增。',
      text,
      blanks: [
        {
          start: text.indexOf(c1),
          end: text.indexOf(c1) + c1.length,
          answer: c1,
          kind: 'collocation',
          zh: '三倍激增',
        },
      ],
    };

    root = createRoot(host!);
    await act(async () => {
      root!.render(
        React.createElement(DictoglossPlayer, {
          paragraph: para,
          sourceTitle: '铁路通勤趋势',
          onNotify: () => {},
        })
      );
    });

    const startReconstructBtn = Array.from(host!.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('开始挖空复原')
    )!;
    await act(async () => {
      startReconstructBtn.click();
    });

    const submitBtn = Array.from(host!.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('提交复原并对照原文')
    )!;
    await act(async () => {
      submitBtn.click();
    });
    for (let i = 0; i < 4; i++) {
      await act(async () => {
        await new Promise((r) => setTimeout(r, 15));
      });
    }

    const daily = await db.dailyActivity.get(todayKey);
    expect(daily?.completedSteps).toContain(expectedWritingStepId);
    expect(daily?.completedSteps).not.toContain('step_output');
  });

  it('V9 PR-1.4: WritingView cancels/flushes debounce timer cleanly on prompt switch & unmount without cross-prompt overwrite, and preserves revision/parentDraftId/revisions on autosave', async () => {
    const rawStarter = JSON.parse(
      fs.readFileSync(path.join(PACKS_DIR, 'starter_public.json'), 'utf-8')
    );
    const starter = CorpusPackSchema.parse(rawStarter);
    const t1Prompts = starter.writing.filter((w) => w.taskType === 'task1').slice(0, 2);
    await db.writingItems.bulkPut(t1Prompts);
    const promptA = t1Prompts[0];
    const promptB = t1Prompts[1];

    // Pre-seed Prompt A as a settled V2 working draft (revision: 2, parentDraftId, revisions)
    // and Prompt B with its own distinct saved draft
    await db.writingDrafts.bulkPut([
      {
        draftId: promptA.itemId,
        promptId: promptA.itemId,
        taskType: 'task1',
        promptTitle: promptA.title,
        content: 'Initial V2 revised essay for prompt A.',
        wordCount: 7,
        revision: 2,
        parentDraftId: `${promptA.itemId}:r1:v1`,
        revisions: [
          {
            sentenceIndex: 0,
            before: 'initial draft for prompt a.',
            after: 'Initial V2 revised essay for prompt A.',
            issueTags: ['grammar'],
            resolved: true,
          },
        ],
        updatedAt: 1000,
      },
      {
        draftId: promptB.itemId,
        promptId: promptB.itemId,
        taskType: 'task1',
        promptTitle: promptB.title,
        content: 'Untouched essay belonging strictly to prompt B.',
        wordCount: 7,
        updatedAt: 1000,
      },
    ]);

    const flushUi = async (ticks = 5) => {
      for (let i = 0; i < ticks; i++) {
        await act(async () => {
          await new Promise((r) => setTimeout(r, 15));
        });
      }
    };

    root = createRoot(host!);
    await act(async () => {
      root!.render(
        React.createElement(WritingView, {
          initialTaskType: 'task1',
          initialMode: 'desk',
          onNotify: () => {},
        })
      );
    });
    await flushUi(6);

    const setNativeTextareaValue = (el: HTMLTextAreaElement, val: string) => {
      const setter = Object.getOwnPropertyDescriptor(
        window.HTMLTextAreaElement.prototype,
        'value'
      )?.set;
      setter?.call(el, val);
      el.dispatchEvent(new Event('input', { bubbles: true }));
    };

    const textarea = host!.querySelector('textarea') as HTMLTextAreaElement;
    expect(textarea.value).toBe('Initial V2 revised essay for prompt A.');

    // Type new text on Prompt A (starts 1500ms debounce timer), then IMMEDIATELY switch to Prompt B (< 1500ms)!
    await act(async () => {
      setNativeTextareaValue(textarea, 'Updated V2 text on prompt A before rapid switch.');
    });

    const promptBBtn = Array.from(host!.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('题 2 ·')
    )!;
    expect(promptBBtn).toBeTruthy();
    await act(async () => {
      promptBBtn.click();
    });
    await flushUi(6);

    // Wait > 1600ms to ensure any leaked Prompt A debounce timer would have fired
    await act(async () => {
      await new Promise((r) => setTimeout(r, 1650));
    });

    // Prompt B MUST remain completely untouched (never overwritten by Prompt A's timer!)
    const storedB = await db.writingDrafts.get(promptB.itemId);
    expect(storedB?.content).toBe('Untouched essay belonging strictly to prompt B.');

    // Prompt A MUST have flushed its updated text AND preserved revision: 2, parentDraftId, and revisions!
    const storedA = await db.writingDrafts.get(promptA.itemId);
    expect(storedA?.content).toBe('Updated V2 text on prompt A before rapid switch.');
    expect(storedA?.revision).toBe(2);
    expect(storedA?.parentDraftId).toBe(`${promptA.itemId}:r1:v1`);
    expect(storedA?.revisions).toHaveLength(1);

    // Switch back to Prompt A, type another edit, and wait for normal 1500ms debounce autosave -> V2 metadata STILL preserved!
    const promptABtn = Array.from(host!.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('题 1 ·')
    )!;
    await act(async () => {
      promptABtn.click();
    });
    await flushUi(6);

    const textareaA2 = host!.querySelector('textarea') as HTMLTextAreaElement;
    await act(async () => {
      setNativeTextareaValue(textareaA2, 'Second normal debounced autosave on prompt A.');
    });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 1650));
    });

    const storedAAfterDebounce = await db.writingDrafts.get(promptA.itemId);
    expect(storedAAfterDebounce?.content).toBe('Second normal debounced autosave on prompt A.');
    expect(storedAAfterDebounce?.revision).toBe(2);
    expect(storedAAfterDebounce?.parentDraftId).toBe(`${promptA.itemId}:r1:v1`);
    expect(storedAAfterDebounce?.revisions).toHaveLength(1);
  });

  it('wires WritingView handleApiReview to aiGateway.evaluateWriting when cloud-authenticated without BYOK, and opens clipboard drawer with real cloud error on fallback', async () => {
    localStorage.clear();
    // Simulate active cloud auth session without BYOK key
    localStorage.setItem(
      'ielts_pilot_cloud_auth_v9',
      JSON.stringify({
        token: 'test.cloud.jwt.token',
        expiresAt: Date.now() + 3_600_000,
        user: { userId: 'u_cloud_writer', account: 'cloud_writer' },
        apiBaseUrl: 'https://ielts.204514.xyz',
      })
    );

    const rawStarter = JSON.parse(
      fs.readFileSync(path.join(PACKS_DIR, 'starter_public.json'), 'utf-8')
    );
    const starterPack = CorpusPackSchema.parse(rawStarter);
    const task2Prompt = starterPack.writing.find((w) => w.taskType === 'task2')!;
    await db.writingItems.put(task2Prompt);
    await db.writingDrafts.put({
      draftId: task2Prompt.itemId,
      promptId: task2Prompt.itemId,
      taskType: 'task2',
      promptTitle: task2Prompt.title,
      content:
        'While remote work reduces daily commuting stress and lowers carbon emissions, structured in-person mentoring remains indispensable for junior employees.',
      wordCount: 21,
      selfCheckPassed: false,
      updatedAt: 1000,
    });

    const recordedReqs: AiWritingEvalRequest[] = [];
    let shouldFailCloud = false;
    setAiGatewayTransport({
      transportId: 'mock_cloud_writing',
      async evaluateWriting(req) {
        recordedReqs.push(req);
        if (shouldFailCloud) {
          throw new TutorFallbackRequiredError(
            'api_error',
            '⚠️ 云端 AI 暂未调通（GEMINI_UPSTREAM_ERROR: Quota exceeded），已自动回退本地诊断：可使用免 Key 剪贴板批改指令完成外部精批。',
            'MOCK_CLIPBOARD_PROMPT'
          );
        }
        return {
          trackId: 'ielts',
          rubricId: 'ielts_band9_v1',
          overallScoreLabel: 'Band 7.0',
          essayReview: {
            overallBand: '7.0',
            trOrTa: { band: '7.0', comment: '双边论证完整', evidence: 'While remote work reduces...' },
            cc: { band: '7.0', comment: '让步衔接自然', evidence: 'While..., structured...' },
            lr: { band: '7.0', comment: '词伙搭配地道', evidence: 'indispensable for junior employees' },
            gra: { band: '7.0', comment: '主从复合句准确', evidence: 'reduces daily commuting stress' },
            recommendedCollocations: [{ phrase: 'hybrid work arrangement', zh: '混合办公制度' }],
          },
          dimensions: [],
          recommendedCollocations: [{ phrase: 'hybrid work arrangement', zh: '混合办公制度' }],
          clinicAtomIds: [],
          sourceLabel: '云端 Gemini 写作精批',
        };
      },
    });

    const notifications: string[] = [];
    const flushUi = async (ticks = 5) => {
      for (let i = 0; i < ticks; i++) {
        await act(async () => {
          await new Promise((r) => setTimeout(r, 15));
        });
      }
    };

    try {
      root = createRoot(host!);
      await act(async () => {
        root!.render(
          React.createElement(WritingView, {
            initialTaskType: 'task2',
            initialMode: 'desk',
            onNotify: (msg: string) => notifications.push(msg),
          })
        );
      });
      await flushUi(6);

      const reviewBtn = Array.from(host!.querySelectorAll('button')).find((b) =>
        b.textContent?.includes('考官四维精批')
      )!;
      expect(reviewBtn).toBeTruthy();

      await act(async () => {
        reviewBtn.click();
      });
      await flushUi(6);

      expect(recordedReqs).toHaveLength(1);
      expect(recordedReqs[0].trackId).toBe('ielts');
      expect(recordedReqs[0].rubricId).toBe('ielts_band9_v1');
      expect(recordedReqs[0].taskType).toBe('task2');

      const savedDraft = await db.writingDrafts.get(task2Prompt.itemId);
      expect(savedDraft?.lastReview?.overallBand).toBe('7.0');
      expect(notifications.some((m) => m.includes('Band 7.0'))).toBe(true);

      // Now simulate cloud fallback failure -> opens clipboard drawer & shows real cloud error toast!
      shouldFailCloud = true;
      await act(async () => {
        reviewBtn.click();
      });
      await flushUi(6);

      expect(
        notifications.some((m) => m.includes('⚠️ 云端 AI 暂未调通') && m.includes('Quota exceeded'))
      ).toBe(true);
      expect(host!.textContent).toContain('1. 复制本文批改指令');
    } finally {
      resetAiGatewayTransport();
      logoutCloudAccount();
      localStorage.clear();
    }
  });
});
