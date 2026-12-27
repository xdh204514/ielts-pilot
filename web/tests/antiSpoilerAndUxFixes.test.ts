// @vitest-environment happy-dom
import fs from 'node:fs';
import path from 'node:path';
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  canAttemptChunkReload,
  CHUNK_RELOAD_COOLDOWN_MS,
  CHUNK_RELOAD_STORAGE_KEY,
  isChunkLoadError,
} from '../src/app/lazyWithRetry';
import { db } from '../src/db/db';
import { canPlayFsrsFrontAudio, FsrsView } from '../src/modules/FsrsView';
import { DualModeSentenceBuilder } from '../src/components/DualModeSentenceBuilder';
import {
  advanceCatSession,
  createInitialCatSession,
  getCatSessionProgress,
  pickCurrentCatQuestion,
} from '../src/engine/catPlacementEngine';
import { DictationDrill } from '../src/features/drills/DictationDrill';
import { FirstDayPlacementCard } from '../src/features/onboarding/FirstDayPlacementCard';
import type { V8CatPlacementPack, V8Manifest } from '../src/types/v8';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const PACKS_DIR = path.resolve(__dirname, '../public/packs');

function readJson<T>(relPath: string): T {
  return JSON.parse(fs.readFileSync(path.join(PACKS_DIR, relPath), 'utf-8')) as T;
}

describe('Anti-spoiler defaults, placement context/progress, DictationDrill & chunk recovery (V8)', () => {
  let container: HTMLDivElement;
  let root: Root | null = null;

  beforeEach(() => {
    sessionStorage.clear();
    localStorage.clear();
    container = document.createElement('div');
    document.body.appendChild(container);
  });

  afterEach(async () => {
    if (root) {
      await act(async () => {
        root?.unmount();
      });
      root = null;
    }
    container.remove();
    vi.restoreAllMocks();
  });

  it('DualModeSentenceBuilder hides grammarHint by default and reveals it only when toggled', async () => {
    const hintText = '先立主谓宾骨架（New learners improve their English pronunciation）';
    await act(async () => {
      root = createRoot(container);
      root.render(
        React.createElement(DualModeSentenceBuilder, {
          questionId: 'test_q1',
          zhPrompt: '新学员通过跟读简短对话来改善他们的英语发音。',
          grammarHint: hintText,
          chunks: ['new learners', 'improve', 'their English pronunciation', 'by repeating', 'short dialogues'],
          distractorChunks: ['repeat short dialogues'],
          fullSentence: 'New learners improve their English pronunciation by repeating short dialogues.',
          defaultTouchMode: true,
        })
      );
    });

    expect(container.textContent).not.toContain(hintText);
    const toggleBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('查看句法线索')
    );
    expect(toggleBtn).toBeTruthy();

    await act(async () => {
      toggleBtn!.click();
    });
    expect(container.textContent).toContain(hintText);
  });

  it('DualModeSentenceBuilder keyboard mode hides first-letter placeholder by default until toggled', async () => {
    await act(async () => {
      root = createRoot(container);
      root.render(
        React.createElement(DualModeSentenceBuilder, {
          questionId: 'test_q_kb',
          zhPrompt: '新学员通过跟读简短对话来改善他们的英语发音。',
          chunks: ['new learners', 'improve'],
          fullSentence: 'New learners improve.',
          defaultTouchMode: false,
        })
      );
    });

    const input = container.querySelector('input[type="text"]') as HTMLInputElement | null;
    expect(input).toBeTruthy();
    expect(input!.placeholder).toBe('___');

    const toggleBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('显示首字母')
    );
    expect(toggleBtn).toBeTruthy();
    await act(async () => {
      toggleBtn!.click();
    });
    expect(input!.placeholder).toBe('N__');
  });

  it('FirstDayPlacementCard renders subText sentence and x/y progress (1 / 12~16) from v8/cat_placement.json', async () => {
    const manifest = readJson<V8Manifest>('v8/manifest.json');
    const catPack = readJson<V8CatPlacementPack>('v8/cat_placement.json');
    await act(async () => {
      root = createRoot(container);
      root.render(
        React.createElement(FirstDayPlacementCard, {
          manifest,
          initialBank: catPack.questions,
          onSkipPlacement: async () => {},
          onCompletePlacement: async () => {},
        })
      );
    });

    const startQuizBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('开始四项水平测试')
    );
    expect(startQuizBtn).toBeTruthy();

    await act(async () => {
      startQuizBtn!.click();
    });

    expect(container.textContent).toContain('第 1 / 12~16 题');
    expect(container.textContent).toContain('维度 1/4');
    const subTextBox = container.querySelector('.font-serif');
    expect(subTextBox?.textContent?.trim().length).toBeGreaterThan(15);
  });

  it('getCatSessionProgress tightens denominator accurately as dimensions complete', () => {
    const catPack = readJson<V8CatPlacementPack>('v8/cat_placement.json');
    let state = createInitialCatSession(42);
    const p0 = getCatSessionProgress(state);
    expect(p0.current).toBe(1);
    expect(p0.minTotal).toBe(12);
    expect(p0.maxTotal).toBe(16);
    expect(p0.totalLabel).toBe('12~16');

    for (let i = 0; i < 3; i++) {
      const q = pickCurrentCatQuestion(catPack.questions, state)!;
      state = advanceCatSession(state, q, false, false);
    }
    const pAfterDim1 = getCatSessionProgress(state);
    expect(pAfterDim1.current).toBe(4);
    expect(pAfterDim1.dimNumber).toBe(2);
    expect(pAfterDim1.minTotal).toBe(12);
    expect(pAfterDim1.maxTotal).toBe(15);
  });

  it('DictationDrill hides phoneticTip by default until toggled', async () => {
    await act(async () => {
      root = createRoot(container);
      root.render(
        React.createElement(DictationDrill, {
          lessonId: 'L1.1',
          drillIndex: 0,
          drill: {
            kind: 'sentence_dictation',
            speakText: 'She took an interesting photography course.',
            template: 'She took [0] interesting [1] course.',
            expectedWords: ['an', 'photography'],
            phoneticTip: '注意辅元连读弱读以及四音节重音移位。',
          },
          onResult: () => {},
        })
      );
    });

    expect(container.textContent).not.toContain('注意辅元连读弱读以及四音节重音移位');
    const btn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('查看听辨要点')
    );
    expect(btn).toBeTruthy();
    await act(async () => {
      btn!.click();
    });
    expect(container.textContent).toContain('注意辅元连读弱读以及四音节重音移位');
  });

  it('lazyWithRetry detects Safari module script failure and uses cooldown instead of permanent lock', () => {
    expect(isChunkLoadError(new TypeError('Importing a module script failed.'))).toBe(true);
    expect(
      isChunkLoadError(new Error('Failed to fetch dynamically imported module: /assets/foo.js'))
    ).toBe(true);
    expect(isChunkLoadError(new Error('Regular runtime null reference'))).toBe(false);

    const t0 = 1_000_000;
    expect(canAttemptChunkReload(t0)).toBe(true);
    sessionStorage.setItem(CHUNK_RELOAD_STORAGE_KEY, String(t0));
    expect(canAttemptChunkReload(t0 + 5_000)).toBe(false);
    expect(canAttemptChunkReload(t0 + CHUNK_RELOAD_COOLDOWN_MS + 1)).toBe(true);
  });

  it('P0-4 & P0-3: FsrsView blocks front audio spoiler on C->E / sentence_build cards and unlocks Good/Easy without cloze box', async () => {
    // Unit check of front-audio spoiler gate
    expect(
      canPlayFsrsFrontAudio({ flipped: false, isEnglishPromptCard: true, cardKind: 'reading_synonym' })
    ).toBe(true);
    expect(
      canPlayFsrsFrontAudio({ flipped: false, isEnglishPromptCard: false, cardKind: 'listening_spell' })
    ).toBe(true);
    expect(
      canPlayFsrsFrontAudio({ flipped: false, isEnglishPromptCard: false, cardKind: 'writing_collocation' })
    ).toBe(false);
    expect(
      canPlayFsrsFrontAudio({ flipped: false, isEnglishPromptCard: false, cardKind: 'sentence_build' })
    ).toBe(false);
    expect(
      canPlayFsrsFrontAudio({ flipped: true, isEnglishPromptCard: false, cardKind: 'sentence_build' })
    ).toBe(true);

    // Component check: sentence_build card hides front audio + "________." box, flips to dual refs with Good/Easy enabled
    await db.fsrsCards.clear();
    await db.fsrsCards.put({
      cardId: 'sentence:sb_core_verbs_01',
      itemId: 'sb_core_verbs_01',
      source: '微造句',
      cardType: 'sentence',
      snapshot: {
        word: 'depend on / rely on',
        cardKind: 'sentence_build',
        prompt: '我们最终的上线日期取决于测试结果。',
        answers: [
          'Our final launch date depends on the test results.',
          'Our final release schedule relies heavily on the testing outcomes.',
        ],
        requiredPatterns: ['\\b(?:depend|rely|relies|depends)\\s+on\\b', '\\btest(?:ing)?\\b'],
        contextSentence: 'Our final launch date depends on the test results.',
      },
      due: Date.now() - 10_000,
      stability: 1,
      difficulty: 5,
      elapsed_days: 0,
      scheduled_days: 1,
      learning_steps: 0,
      reps: 0,
      lapses: 0,
      state: 0,
    });

    await act(async () => {
      root = createRoot(container);
      root.render(
        React.createElement(FsrsView, {
          useSoftKeyboard: false,
          onNotify: () => {},
        })
      );
    });
    for (let i = 0; i < 4; i++) {
      await act(async () => {
        await new Promise((r) => setTimeout(r, 15));
      });
    }

    // Before flip: NO front speak button, NO "________" context sentence box
    expect(container.querySelector('[data-fsrs-speak-btn]')).toBeNull();
    expect(container.querySelector('[data-fsrs-context-sentence]')).toBeNull();
    expect(container.textContent).not.toContain('________');

    // Flip directly without exact-string lock -> back shows dual refs, speak button unlocked, Good & Easy enabled
    const flipBtn = container.querySelector('[data-fsrs-sb-flip-btn]') as HTMLButtonElement;
    expect(flipBtn).not.toBeNull();
    await act(async () => {
      flipBtn.click();
    });
    expect(container.querySelector('[data-fsrs-speak-btn]')).not.toBeNull();
    expect(container.querySelector('[data-fsrs-sentence-build-back]')).not.toBeNull();
    expect(container.textContent).toContain('Our final launch date depends on the test results.');
    expect(container.textContent).toContain('Our final release schedule relies heavily on the testing outcomes.');
    const goodBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('记得 (Good)')
    ) as HTMLButtonElement;
    const easyBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('秒答 (Easy)')
    ) as HTMLButtonElement;
    expect(goodBtn.disabled).toBe(false);
    expect(easyBtn.disabled).toBe(false);
  });
});
