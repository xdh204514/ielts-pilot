// @vitest-environment happy-dom
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { db } from '../src/db/db';
import {
  checkEnglishWithHarper,
  resetHarperLoaderForTest,
  setHarperModuleImporterForTest,
  type HarperLinterLike,
} from '../src/engine/harperBrowser';
import { extractRevisionCandidates } from '../src/engine/writingRevisionLoop';
import { WritingRevisionDiffGroup } from '../src/features/writing/WritingRevisionDiffGroup';
import { WritingRevisionLoopPanel } from '../src/features/writing/WritingRevisionLoopPanel';
import { MeHubView } from '../src/modules/MeHubView';
import { WritingView } from '../src/modules/WritingView';

async function flushUi(rounds = 5): Promise<void> {
  for (let i = 0; i < rounds; i++) {
    await act(async () => {
      await new Promise((r) => setTimeout(r, 20));
    });
  }
}

describe('PR-1.5b — Harper WorkerLinter Hardening, Untrimmed Offsets, Auto-Check & V1->V2 Diff Group', () => {
  let host: HTMLDivElement;
  let root: Root | null = null;
  const origWorker = (globalThis as unknown as { Worker?: unknown }).Worker;

  beforeEach(async () => {
    (globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    resetHarperLoaderForTest();
    await db.writingDrafts.clear();
    host = document.createElement('div');
    document.body.appendChild(host);
  });

  afterEach(async () => {
    resetHarperLoaderForTest();
    Object.defineProperty(globalThis, 'Worker', {
      value: origWorker,
      configurable: true,
      writable: true,
    });
    if (root) {
      await act(async () => {
        root!.unmount();
      });
      root = null;
    }
    host.remove();
    vi.restoreAllMocks();
  });

  it('1) Prefers WorkerLinter when Worker exists and falls back to LocalLinter only when Worker is undefined', async () => {
    const workerCtorCalls: unknown[] = [];
    const localCtorCalls: unknown[] = [];

    class FakeWorkerLinter implements HarperLinterLike {
      constructor(init: unknown) {
        workerCtorCalls.push(init);
      }
      async setup() {}
      async lint() {
        return [];
      }
    }

    class FakeLocalLinter implements HarperLinterLike {
      constructor(init: unknown) {
        localCtorCalls.push(init);
      }
      async setup() {}
      async lint() {
        return [];
      }
    }

    const fakeModule = {
      createBinaryModuleFromUrl: (url: string, flavor?: string) => ({ url, flavor }),
      WorkerLinter: FakeWorkerLinter,
      LocalLinter: FakeLocalLinter,
      Dialect: { British: 1 },
    };

    // Case A: Worker exists -> MUST instantiate WorkerLinter
    Object.defineProperty(globalThis, 'Worker', {
      value: class MockBrowserWorker {},
      configurable: true,
      writable: true,
    });
    setHarperModuleImporterForTest(async () => fakeModule);
    const resWorker = await checkEnglishWithHarper('Public transport reduces emissions.');
    expect(resWorker.available).toBe(true);
    expect(workerCtorCalls).toHaveLength(1);
    expect(localCtorCalls).toHaveLength(0);

    // Case B: typeof Worker === 'undefined' -> gracefully falls back to LocalLinter
    resetHarperLoaderForTest();
    Object.defineProperty(globalThis, 'Worker', {
      value: undefined,
      configurable: true,
      writable: true,
    });
    setHarperModuleImporterForTest(async () => fakeModule);
    const resLocal = await checkEnglishWithHarper('Public transport reduces emissions.');
    expect(resLocal.available).toBe(true);
    expect(localCtorCalls).toHaveLength(1);
  });

  it('2) Preserves exact 1:1 untrimmed character offsets when draft starts with spaces or newlines', async () => {
    const draftWithLeadingWhitespace =
      '  \n   Teh public library opens early every morning. Furthermore, local residents enjoy quiet reading rooms.';
    const expectedStart = draftWithLeadingWhitespace.indexOf('Teh');
    expect(expectedStart).toBe(6);

    let lintedRawInput = '';
    const offsetAwareLinter: HarperLinterLike = {
      setup: async () => {},
      lint: async (rawText: string) => {
        lintedRawInput = rawText;
        const idx = rawText.indexOf('Teh');
        return idx >= 0
          ? [
              {
                get_problem_text: () => 'Teh',
                lint_kind_pretty: () => 'Spelling',
                message: () => 'Did you mean "The"?',
                span: () => ({ start: idx, end: idx + 3 }),
                suggestions: () => [{ get_replacement_text: () => 'The' }],
              },
            ]
          : [];
      },
    };

    const res = await checkEnglishWithHarper(
      draftWithLeadingWhitespace,
      async () => offsetAwareLinter
    );
    expect(lintedRawInput).toBe(draftWithLeadingWhitespace);
    expect(res.available).toBe(true);
    expect(res.hints).toHaveLength(1);
    expect(res.hints[0].start).toBe(6);
    expect(res.hints[0].end).toBe(9);
    expect(draftWithLeadingWhitespace.slice(res.hints[0].start, res.hints[0].end)).toBe('Teh');
    expect('score' in res).toBe(false);

    // Ensure extractRevisionCandidates matches the untrimmed hint to Sentence 0 accurately!
    const candidates = extractRevisionCandidates({
      essayText: draftWithLeadingWhitespace,
      harperHints: res.hints,
    });
    expect(candidates.length).toBeGreaterThanOrEqual(1);
    expect(candidates[0].sentenceIndex).toBe(0);
    expect(candidates[0].issueTags).toContain('grammar');
  });

  it('3) Resets cached init promise on failure so subsequent calls retry and succeed, and returns empty hints for blank input', async () => {
    expect(await checkEnglishWithHarper('   \n  ')).toEqual({
      available: true,
      hints: [],
    });

    let attempt = 0;
    setHarperModuleImporterForTest(async () => {
      attempt += 1;
      if (attempt === 1) {
        throw new Error('Transient WASM fetch timeout');
      }
      return {
        createBinaryModuleFromUrl: () => ({}),
        LocalLinter: class RecoveredLinter implements HarperLinterLike {
          async setup() {}
          async lint(txt: string) {
            const idx = txt.indexOf('teh');
            return idx >= 0
              ? [
                  {
                    get_problem_text: () => 'teh',
                    lint_kind_pretty: () => 'Spelling',
                    message: () => 'Typo',
                    span: () => ({ start: idx, end: idx + 3 }),
                    suggestions: () => [{ get_replacement_text: () => 'the' }],
                  },
                ]
              : [];
          }
        },
        Dialect: { British: 1 },
      };
    });

    const firstTry = await checkEnglishWithHarper('We visited teh museum.');
    expect(firstTry.available).toBe(false);
    expect(firstTry.errorMessage).toContain('Transient WASM fetch timeout');

    // Second call MUST retry instead of latching failure permanently!
    const secondTry = await checkEnglishWithHarper('We visited teh museum.');
    expect(attempt).toBe(2);
    expect(secondTry.available).toBe(true);
    expect(secondTry.hints).toHaveLength(1);
    expect(secondTry.hints[0].spanText).toBe('teh');
  });

  it('4) WritingRevisionLoopPanel automatically invokes Harper check on demand when !aiReview', async () => {
    const essay =
      '  \nIn modern cities, teh government invests heavily in metro lines to reduce daily commuter congestion across suburban districts. Furthermore, reliable public buses encourage commuters to leave private cars at home and lower carbon emissions significantly during rush hours. Overall, sustainable urban transit benefits every neighbourhood.';

    const harperSpy = vi.fn(async (raw: string) => {
      const idx = raw.indexOf('teh');
      return {
        available: true,
        hints:
          idx >= 0
            ? [
                {
                  id: 'h_0',
                  spanText: 'teh',
                  start: idx,
                  end: idx + 3,
                  kind: 'Spelling',
                  message: 'Did you mean "the"?',
                  suggestions: ['the'],
                },
              ]
            : [],
      };
    });

    root = createRoot(host);
    await act(async () => {
      root!.render(
        React.createElement(WritingRevisionLoopPanel, {
          promptId: 'w_t2_transit',
          taskType: 'task2',
          promptTitle: '城市公共交通投资',
          essayText: essay,
          aiReview: null,
          harperCheck: harperSpy,
          onSettled: () => {},
          onNotify: () => {},
        })
      );
    });
    await flushUi(2);

    const startBtn = Array.from(host.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('开始二稿修改')
    );
    expect(startBtn).toBeDefined();
    await act(async () => {
      startBtn!.click();
    });
    await flushUi(3);

    expect(harperSpy).toHaveBeenCalledTimes(1);
    expect(harperSpy).toHaveBeenCalledWith(essay);
    expect(host.textContent).toContain('原稿第 1 句');
    expect(host.textContent).toContain('teh');
  });

  it('5) WritingRevisionDiffGroup renders archived V1 -> V2 side-by-side revision diffs', async () => {
    const now = Date.now();
    await db.writingDrafts.bulkPut([
      {
        draftId: 'w_t2_1:v1',
        promptId: 'w_t2_1',
        taskType: 'task2',
        promptTitle: '远程办公与城市交通',
        content: 'Many peoples work from home today.',
        wordCount: 6,
        selfCheckPassed: false,
        revision: 1,
        updatedAt: now,
      },
      {
        draftId: 'w_t2_1:v2',
        promptId: 'w_t2_1',
        taskType: 'task2',
        promptTitle: '远程办公与城市交通',
        content: 'Many professionals work remotely from home today.',
        wordCount: 7,
        selfCheckPassed: false,
        revision: 2,
        parentDraftId: 'w_t2_1:v1',
        revisions: [
          {
            sentenceIndex: 0,
            issueTags: ['grammar'],
            before: 'Many peoples work from home today.',
            after: 'Many professionals work remotely from home today.',
            resolved: true,
            keptOriginal: false,
          },
        ],
        updatedAt: now + 1,
      },
    ]);

    root = createRoot(host);
    await act(async () => {
      root!.render(React.createElement(WritingRevisionDiffGroup));
    });
    await flushUi(4);

    const groupEl = host.querySelector('[data-writing-revision-diff-group="true"]');
    expect(groupEl).not.toBeNull();
    expect(groupEl!.textContent).toContain('一稿 (draft_v1)');
    expect(groupEl!.textContent).toContain('二稿 (draft_v2)');
    expect(groupEl!.textContent).toContain('peoples');
    expect(groupEl!.textContent).toContain('professionals');
    expect(groupEl!.textContent).toContain('逐句改写记录');

    // Verify mounted in MeHubView 'mistakes' tab ("我的档案 → 错题本")
    await act(async () => {
      root!.render(
        React.createElement(MeHubView, {
          section: 'mistakes',
          onSelectSection: () => {},
          onGoVocabLadder: () => {},
          streakDays: 3,
          useSoftKeyboard: false,
          onOpenStageZero: () => {},
          onOpenCambridgeModal: () => {},
          onGoAiKeySettings: () => {},
          onPlanUpdated: () => {},
          onNotify: () => {},
        })
      );
    });
    await flushUi(6);
    const meMistakesDiff = host.querySelector('[data-writing-revision-diff-group="true"]');
    expect(meMistakesDiff).not.toBeNull();
    expect(meMistakesDiff!.textContent).toContain('远程办公与城市交通');

    // Verify mounted in WritingView 'archive' history comparison ("写作历史对比")
    await db.writingItems.put({
      itemId: 'w_t2_1',
      module: 'writing',
      taskType: 'task2',
      title: '远程办公与城市交通',
      topicTag: 'work_technology',
      prompt: 'Discuss remote work and urban traffic.',
      visualKind: 'none',
      visualData: '',
      trTrapAlert: '',
      scaffold: [],
      collocations: [],
      modelParagraphs: [],
      tags: ['writing'],
      contentHash: 'h_w_t2_1',
    });
    await act(async () => {
      root!.render(React.createElement(WritingView, { initialTaskType: 'task2', onNotify: () => {} }));
    });
    await flushUi(4);
    const archiveTabBtn = Array.from(host.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('我的历史作文集')
    );
    expect(archiveTabBtn).toBeDefined();
    await act(async () => {
      archiveTabBtn!.click();
    });
    await flushUi(6);
    const writingArchiveDiff = host.querySelector('[data-writing-revision-diff-group="true"]');
    expect(writingArchiveDiff).not.toBeNull();
    expect(writingArchiveDiff!.textContent).toContain('professionals');
  });
});
