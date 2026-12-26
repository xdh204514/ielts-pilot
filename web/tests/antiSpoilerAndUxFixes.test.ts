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
import { DualModeSentenceBuilder } from '../src/components/DualModeSentenceBuilder';
import {
  advanceCatSession,
  createInitialCatSession,
  getCatSessionProgress,
  pickCurrentCatQuestion,
} from '../src/engine/catPlacementEngine';
import { DictationDrill } from '../src/features/lesson/drills/DictationDrill';
import { Step2Syllables } from '../src/features/lesson/steps/Step2Syllables';
import { FirstDayPlacementCard } from '../src/features/onboarding/FirstDayPlacementCard';
import type { CurriculumManifestV6, InteractiveLesson } from '../src/types/curriculum';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const PACKS_DIR = path.resolve(__dirname, '../public/packs');

function readJson<T>(relPath: string): T {
  return JSON.parse(fs.readFileSync(path.join(PACKS_DIR, relPath), 'utf-8')) as T;
}

describe('Anti-spoiler defaults, placement context/progress, Step2 preview, and chunk recovery', () => {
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

  it('FirstDayPlacementCard renders subText sentence and x/y progress (1 / 12~16)', async () => {
    const manifest = readJson<CurriculumManifestV6>('v6/manifest.json');
    await act(async () => {
      root = createRoot(container);
      root.render(
        React.createElement(FirstDayPlacementCard, {
          curriculum: manifest,
          dailyMinutes: 30,
          onSkipPlacement: async () => {},
          onCompletePlacement: async () => {},
        })
      );
    });

    const startQuizBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('做几道快速摸底题')
    );
    expect(startQuizBtn).toBeTruthy();

    await act(async () => {
      startQuizBtn!.click();
    });

    // Must show x / y progress and the English subText sentence of the picked B1 vocab question
    expect(container.textContent).toContain('第 1 / 12~16 题');
    expect(container.textContent).toContain('维度 1/4');
    // Every placement question in manifest has an English subText rendered inside font-serif card
    const subTextBox = container.querySelector('.font-serif');
    expect(subTextBox?.textContent?.trim().length).toBeGreaterThan(15);
  });

  it('getCatSessionProgress tightens denominator accurately as dimensions complete', () => {
    const manifest = readJson<CurriculumManifestV6>('v6/manifest.json');
    let state = createInitialCatSession(42);
    const p0 = getCatSessionProgress(state);
    expect(p0.current).toBe(1);
    expect(p0.minTotal).toBe(12);
    expect(p0.maxTotal).toBe(16);
    expect(p0.totalLabel).toBe('12~16');

    // Answer 3 questions incorrectly at A2/B1 -> finishes dim 0 early (3 Qs)
    for (let i = 0; i < 3; i++) {
      const q = pickCurrentCatQuestion(manifest.placementBank, state)!;
      state = advanceCatSession(state, q, false, false);
    }
    const pAfterDim1 = getCatSessionProgress(state);
    expect(pAfterDim1.current).toBe(4);
    expect(pAfterDim1.dimNumber).toBe(2);
    expect(pAfterDim1.minTotal).toBe(12);
    expect(pAfterDim1.maxTotal).toBe(15);
  });

  it('Step2Syllables does NOT pre-solve words on mount even when isStepAlreadyDone=true and hides morphemeTip by default', async () => {
    const stage1 = readJson<{ lessons: InteractiveLesson[] }>('v6/stage_1.json');
    const l12 = stage1.lessons.find((l) => l.lessonId === 'L1.2')!;
    const firstVocab = l12.vocabDrills[0];

    await act(async () => {
      root = createRoot(container);
      root.render(
        React.createElement(Step2Syllables, {
          lesson: l12,
          attemptSeed: 'seed_preview',
          isStepAlreadyDone: true,
          onBackStep1: () => {},
          onStepComplete: () => {},
          onNotify: () => {},
        })
      );
    });

    // Must NOT show already-solved banner on entry
    expect(container.textContent).not.toContain('音节拼装成功');
    // Morpheme tip must be hidden until toggled
    expect(container.textContent).not.toContain(firstVocab.morphemeTip);

    const tipBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('查看词根助记')
    );
    expect(tipBtn).toBeTruthy();
    await act(async () => {
      tipBtn!.click();
    });
    expect(container.textContent).toContain(firstVocab.morphemeTip);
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
});
