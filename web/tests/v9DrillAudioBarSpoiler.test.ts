// @vitest-environment happy-dom
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { db } from '../src/db/db';
import {
  createInitialCatSession,
  DIMENSIONS,
  prepareCatChoiceOptions,
} from '../src/engine/catPlacementEngine';
import { clearSpriteCachesForTest, type LessonAudioSpriteMeta } from '../src/engine/spriteAudio';
import { DictationDrill } from '../src/features/drills/DictationDrill';
import { DrillAudioBar } from '../src/features/drills/DrillAudioBar';
import { IeltsHubView } from '../src/features/ielts/IeltsHubView';
import { CatPlacementRunner } from '../src/features/onboarding/CatPlacementRunner';
import { FirstDayPlacementCard } from '../src/features/onboarding/FirstDayPlacementCard';
import type { UserProfileRecord } from '../src/types/pack';
import type {
  V8CatPlacementPack,
  V8IeltsDrillsPack,
  V8IeltsGuidesPack,
  V8Manifest,
} from '../src/types/v8';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PACKS_V8_DIR = path.resolve(__dirname, '../public/packs/v8');

function readV8Json<T>(fileName: string): T {
  return JSON.parse(fs.readFileSync(path.join(PACKS_V8_DIR, fileName), 'utf-8')) as T;
}

const MOCK_SPRITE_META: LessonAudioSpriteMeta = {
  lessonId: 'L4.1',
  stageId: 'stage_4',
  audioFile: 'L4.1.mp3',
  audioUrl: 'audio/stage_4/L4.1.mp3',
  format: 'mp3',
  durationSec: 18.5,
  audioType: 'synthetic',
  synthesisLabel: '合成语音（Kokoro）',
  cues: [
    {
      cueId: 'L4.1_d0_s0',
      drillIndex: 0,
      drillKind: 'sentence_dictation',
      turnIndex: 0,
      speaker: 'A',
      voice: 'bf_isabella',
      text: 'SECRET_CUE_D0_TRANSCRIPT refundable deposit required.',
      startSec: 0.2,
      endSec: 5.4,
    },
    {
      cueId: 'L4.1_d1_s0',
      drillIndex: 1,
      drillKind: 'sentence_dictation',
      turnIndex: 0,
      speaker: 'B',
      voice: 'bm_george',
      text: 'SECRET_CUE_D1_TRANSCRIPT coastal municipalities invested.',
      startSec: 6.0,
      endSec: 12.1,
    },
  ],
};

function makeProfile(): UserProfileRecord {
  return {
    id: 'singleton',
    targetLevel: 'ielts_65_70',
    pureEnglishMode: false,
    dailyMinutes: 30,
    defaultSpeed: 1.0,
    accent: 'en-GB',
    importedPacks: [],
    streakDays: 1,
    lastActiveDayKey: '2026-12-29',
    onboardingStage: 'done',
    onboardingDone: true,
    reminderTime: '20:00',
    postOnboardingOpens: 2,
  };
}

describe('V9 PR-1.3 DrillAudioBar Anti-Spoiler Gate, CAT Listening Blind-Audio & IeltsHubView Terminal Tutor/Mistakes', () => {
  let container: HTMLDivElement;
  let root: Root | null = null;

  beforeEach(async () => {
    clearSpriteCachesForTest();
    await db.delete();
    await db.open();
    container = document.createElement('div');
    document.body.appendChild(container);

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      if (url.includes('audio/stage_4/L4.1.json') || url.includes('audio/stage_4/L4.2.json')) {
        return new Response(JSON.stringify(MOCK_SPRITE_META), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });
      }
      return new Response('not found', { status: 404 });
    });
  });

  afterEach(async () => {
    if (root) {
      await act(async () => {
        root?.unmount();
      });
      root = null;
    }
    container.remove();
    clearSpriteCachesForTest();
    vi.restoreAllMocks();
  });

  it('1. DrillAudioBar defaults allowTranscriptReveal=false (locks intensive & transcript) and forcibly resets on [lessonId, drillIndex] change', async () => {
    await act(async () => {
      root = createRoot(container);
      root.render(React.createElement(DrillAudioBar, { lessonId: 'L4.1', drillIndex: 0 }));
    });
    await act(async () => {
      await Promise.resolve();
    });

    // While allowTranscriptReveal is false (default), intensive toggle & transcript text are completely locked out
    expect(container.querySelector('[data-transcript-locked="true"]')).toBeTruthy();
    expect(
      Array.from(container.querySelectorAll('button')).find((b) =>
        b.textContent?.includes('逐句精听')
      )
    ).toBeUndefined();
    expect(container.textContent).not.toContain('SECRET_CUE_D0_TRANSCRIPT');

    // Once question settles (allowTranscriptReveal=true), toggle button unlocks while keeping panels collapsed by default
    await act(async () => {
      root!.render(
        React.createElement(DrillAudioBar, {
          lessonId: 'L4.1',
          drillIndex: 0,
          allowTranscriptReveal: true,
        })
      );
    });

    expect(container.querySelector('[data-transcript-locked="true"]')).toBeNull();
    expect(container.textContent).not.toContain('SECRET_CUE_D0_TRANSCRIPT');

    const intensiveBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('逐句精听')
    );
    expect(intensiveBtn).toBeTruthy();
    await act(async () => {
      intensiveBtn!.click();
    });
    expect(container.textContent).toContain('无字幕第 1 句');
    expect(container.textContent).not.toContain('SECRET_CUE_D0_TRANSCRIPT');

    const showTranscriptBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('显示原文')
    );
    expect(showTranscriptBtn).toBeTruthy();
    await act(async () => {
      showTranscriptBtn!.click();
    });
    expect(container.textContent).toContain('SECRET_CUE_D0_TRANSCRIPT');

    // Changing drillIndex MUST forcibly reset both showIntensive=false and showTranscript=false
    await act(async () => {
      root!.render(
        React.createElement(DrillAudioBar, {
          lessonId: 'L4.1',
          drillIndex: 1,
          allowTranscriptReveal: true,
        })
      );
    });
    expect(container.textContent).not.toContain('SECRET_CUE_D1_TRANSCRIPT');
    expect(container.textContent).not.toContain('逐句切分精听');

    // Even when user re-opens intensive panel on drillIndex=1, showTranscript is back to false!
    const intensiveBtn2 = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('逐句精听')
    );
    await act(async () => {
      intensiveBtn2!.click();
    });
    expect(container.textContent).toContain('无字幕第 1 句');
    expect(container.textContent).not.toContain('SECRET_CUE_D1_TRANSCRIPT');
  });

  it('2. DictationDrill keeps DrillAudioBar transcript locked during idle & 1st-attempt retry, unlocking only on terminal settlement', async () => {
    await act(async () => {
      root = createRoot(container);
      root.render(
        React.createElement(DictationDrill, {
          lessonId: 'L4.1',
          drillIndex: 0,
          drill: {
            kind: 'sentence_dictation',
            speakText: 'Tenants pay a refundable deposit upfront.',
            template: 'Tenants pay a refundable [0] upfront.',
            expectedWords: ['deposit'],
            phoneticTip: '注意词中重读音节。',
          },
          onResult: () => {},
        })
      );
    });
    await act(async () => {
      await Promise.resolve();
    });

    expect(container.querySelector('[data-transcript-locked="true"]')).toBeTruthy();

    // 1st wrong submission -> retry state (NOT terminal!) -> transcript MUST stay locked
    const input = container.querySelector('input[type="text"]') as HTMLInputElement;
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
      setter?.call(input, 'wrongword');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const checkBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('核对精听答案')
    )!;
    await act(async () => {
      checkBtn.click();
    });
    expect(container.textContent).toContain('还剩 1 次独立提交机会');
    expect(container.querySelector('[data-transcript-locked="true"]')).toBeTruthy();

    // 2nd wrong submission -> revealed terminal state -> DrillAudioBar unlocks intensive review
    const secondBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('第二次核对答案')
    )!;
    await act(async () => {
      secondBtn.click();
    });
    expect(container.querySelector('[data-transcript-locked="true"]')).toBeNull();
    expect(
      Array.from(container.querySelectorAll('button')).find((b) =>
        b.textContent?.includes('逐句精听')
      )
    ).toBeTruthy();
  });

  it('3. CatPlacementRunner renders zero spoken transcript spoiler across all 12 listening CAT questions & FirstDayPlacementCard supports Pre-A2', async () => {
    const catPack = readV8Json<V8CatPlacementPack>('cat_placement.json');
    const manifest = readV8Json<V8Manifest>('manifest.json');
    const listeningQs = catPack.questions.filter((q) => q.dimension === 'listening');
    expect(listeningQs).toHaveLength(12);

    const catState = createInitialCatSession(777, DIMENSIONS);
    const outcomes: Array<{ isCorrect: boolean; isUnsure: boolean }> = [];

    await act(async () => {
      root = createRoot(container);
    });

    for (const q of listeningQs) {
      await act(async () => {
        root!.render(
          React.createElement(CatPlacementRunner, {
            question: q,
            catState,
            activeDimensions: DIMENSIONS,
            onSubmitAnswer: (o) => {
              outcomes.push(o);
            },
          })
        );
      });

      const renderedText = container.textContent || '';
      expect(renderedText).toContain('播放原音录音');
      expect(renderedText).toContain(q.subText || '');
      // Full spoken sentence transcript must NEVER appear in answering DOM
      expect(renderedText).not.toContain(q.speakText!);
      for (const turn of q.audioScript || []) {
        expect(renderedText).not.toContain(turn.text);
      }

      if (q.kind === 'choice') {
        const prep = prepareCatChoiceOptions(q, catState.sessionSeed);
        const optionBtns = Array.from(container.querySelectorAll('button')).filter((b) =>
          prep.displayOptions.includes((b.textContent || '').trim())
        );
        expect(optionBtns.length).toBe(prep.displayOptions.length);
        await act(async () => {
          optionBtns[prep.correctDisplayIndex].click();
        });
        const submitBtn = Array.from(container.querySelectorAll('button')).find((b) =>
          b.textContent?.includes('下一题')
        )!;
        await act(async () => {
          submitBtn.click();
        });
        expect(outcomes[outcomes.length - 1]).toEqual({ isCorrect: true, isUnsure: false });
      }
    }

    // Verify FirstDayPlacementCard renders Pre-A2 badge when all answers in 3D pureEnglishMode are unsure
    await act(async () => {
      root!.render(
        React.createElement(FirstDayPlacementCard, {
          manifest,
          pureEnglishMode: true,
          initialBank: catPack.questions,
          onSkipPlacement: async () => {},
          onCompletePlacement: async () => {},
        })
      );
    });

    const startBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('开始三项英语定级')
    )!;
    await act(async () => {
      startBtn.click();
    });

    for (let step = 0; step < 15; step++) {
      if (container.querySelector('[data-placement-result-card="true"]')) break;
      const unsureBtn = Array.from(container.querySelectorAll('button')).find((b) =>
        (b.textContent || '').includes('不确定 / 没听清')
      )!;
      expect(unsureBtn).toBeTruthy();
      await act(async () => {
        unsureBtn.click();
      });
      // For choice questions, selecting "不确定 / 没听清" requires clicking "下一题"
      const nextBtn = Array.from(container.querySelectorAll('button')).find((b) =>
        (b.textContent || '').includes('下一题')
      );
      if (nextBtn && !nextBtn.disabled) {
        await act(async () => {
          nextBtn.click();
        });
      }
    }

    expect(container.querySelector('[data-placement-result-card="true"]')).toBeTruthy();
    expect(container.textContent).toContain('CEFR Pre-A2');
    expect(container.textContent).toContain('未测维度');
  });

  it('4. IeltsHubView unlocks ContextualTutorDrawer ONLY in terminal state (res.correct || res.revealed) with full stem+transcript+userAnswer+explanation and records mistake on terminal failure', async () => {
    const guidesPack = readV8Json<V8IeltsGuidesPack>('ielts_guides.json');
    const customDrillsPack: V8IeltsDrillsPack = {
      packId: 'v8_ielts_drills_test',
      version: '8.0.0-test',
      stats: { listening: 1, reading: 0, writing: 0, speaking: 0 },
      drills: {
        listening: [
          {
            drillId: 'v8:drill:L4.1:0',
            skill: 'listening',
            sourceLessonId: 'L4.1',
            sourceStageId: 'stage_4',
            sourceDrillIndex: 0,
            lessonTitle: '租房合同核心听写',
            kind: 'guided_listening_cloze',
            drill: {
              kind: 'guided_listening_cloze',
              grammarTip: '冠词 a 后接单数可数名词表示押金。',
              contextBefore: 'Every tenant pays a refundable',
              contextAfter: 'before collecting the keys.',
              answers: ['deposit'],
              speakText: 'Every tenant pays a refundable deposit before collecting the keys.',
            },
          },
        ],
        reading: [],
        writing: [],
        speaking: [],
      },
    };

    await act(async () => {
      root = createRoot(container);
      root.render(
        React.createElement(IeltsHubView, {
          skill: 'listening',
          profile: makeProfile(),
          useSoftKeyboard: false,
          externalKeyboardDetected: true,
          initialGuidesPack: guidesPack,
          initialDrillsPack: customDrillsPack,
          onSelectSkill: () => {},
          onOpenStageZero: () => {},
          onOpenCambridgeModal: () => {},
          onNotify: () => {},
        })
      );
    });

    // Switch to 真题互动练习 ('drills' tab)
    const drillsModeBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      (b.textContent || '').includes('真题型互动') || (b.textContent || '').includes('配套真题')
    )!;
    expect(drillsModeBtn).toBeTruthy();
    await act(async () => {
      drillsModeBtn.click();
    });

    // Before answering: ContextualTutorDrawer MUST NOT be rendered
    expect(container.querySelector('[data-contextual-tutor="ielts_review"]')).toBeNull();

    // 1st wrong attempt -> retry state (correct: false, revealed: false) -> Tutor MUST remain locked & DB empty
    const clozeInput = container.querySelector(
      'input[placeholder*="听音填入答案词"]'
    ) as HTMLInputElement;
    expect(clozeInput).toBeTruthy();
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
      setter?.call(clozeInput, 'depozit');
      clozeInput.dispatchEvent(new Event('input', { bubbles: true }));
    });

    const checkBtn1 = Array.from(container.querySelectorAll('button')).find((b) =>
      (b.textContent || '').includes('核对拼写')
    )!;
    await act(async () => {
      checkBtn1.click();
    });

    expect(container.querySelector('[data-contextual-tutor="ielts_review"]')).toBeNull();
    expect(await db.itemProgress.get('v8:drill:L4.1:0')).toBeUndefined();
    expect(await db.mistakeLedger.count()).toBe(0);

    // 2nd wrong attempt -> terminal failure (correct: false, revealed: true) -> Tutor unlocks + outcome & mistake recorded!
    const checkBtn2 = Array.from(container.querySelectorAll('button')).find((b) =>
      (b.textContent || '').includes('第二次核对拼写')
    )!;
    await act(async () => {
      checkBtn2.click();
    });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 30));
    });

    expect(container.querySelector('[data-contextual-tutor="ielts_review"]')).toBeTruthy();
    const tutorTrigger = Array.from(container.querySelectorAll('button')).find((b) =>
      (b.textContent || '').includes('没看懂解析？点开 AI 讲解')
    );
    expect(tutorTrigger).toBeTruthy();

    // Verify itemProgress recorded isCorrect: false -> status: 'mistake'
    const progressRow = await db.itemProgress.get('v8:drill:L4.1:0');
    expect(progressRow).toBeTruthy();
    expect(progressRow!.status).toBe('mistake');
    expect(progressRow!.attempts).toBe(1);
    expect(progressRow!.correctCount).toBe(0);

    // Verify mistakeLedger recorded full mistake event with user wrong answer & official target
    const mistakes = await db.mistakeLedger.toArray();
    expect(mistakes).toHaveLength(1);
    expect(mistakes[0].itemId).toBe('v8:drill:L4.1:0');
    expect(mistakes[0].module).toBe('listening');
    expect(mistakes[0].target).toBe('deposit');
    expect(mistakes[0].userInput).toBe('depozit');

    // Open ContextualTutorDrawer and copy clipboard prompt to verify full stem + transcript + userAnswer + explanation
    const clipboardSpy = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: clipboardSpy },
      configurable: true,
    });
    await act(async () => {
      tutorTrigger!.click();
    });
    const copyPromptBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      (b.textContent || '').includes('复制上下文去外部 AI 问')
    );
    expect(copyPromptBtn).toBeTruthy();
    await act(async () => {
      copyPromptBtn!.click();
    });
    expect(clipboardSpy).toHaveBeenCalledTimes(1);
    const copied = String(clipboardSpy.mock.calls[0][0]);
    expect(copied).toContain('Every tenant pays a refundable ______ before collecting the keys.');
    expect(copied).toContain('Every tenant pays a refundable deposit before collecting the keys.');
    expect(copied).toContain('depozit');
    expect(copied).toContain('标准拼写：deposit');
  });
});
