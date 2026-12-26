// @vitest-environment happy-dom
import fs from 'node:fs';
import path from 'node:path';
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { clearV8MemoryCaches, db } from '../src/db/db';
import { shuffleOptions } from '../src/engine/shuffle';
import {
  AcademicListeningPanel,
  gradeAcademicListeningQuestion,
} from '../src/features/ielts/AcademicListeningPanel';
import {
  V8AcademicListeningPackSchema,
  type V8AcademicListeningPack,
} from '../src/types/v8';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const PACKS_V8_DIR = path.resolve(__dirname, '../public/packs/v8');
const AUDIO_V8_DIR = path.resolve(__dirname, '../public/audio/v8');

let activeRoot: Root | null = null;
let activeContainer: HTMLDivElement | null = null;

async function flushUi(rounds = 6): Promise<void> {
  for (let i = 0; i < rounds; i++) {
    await act(async () => {
      await new Promise((r) => setTimeout(r, 20));
    });
  }
}

async function mountComponent(el: React.ReactElement): Promise<HTMLDivElement> {
  activeContainer = document.createElement('div');
  document.body.appendChild(activeContainer);
  activeRoot = createRoot(activeContainer);
  await act(async () => {
    activeRoot!.render(el);
  });
  await flushUi();
  return activeContainer;
}

function findButtonByText(container: HTMLElement, re: RegExp): HTMLButtonElement | undefined {
  return Array.from(container.querySelectorAll('button')).find((b) =>
    re.test(b.textContent || '')
  );
}

beforeEach(async () => {
  await db.mistakeLedger.clear();
  await db.dailyActivity.clear();
  clearV8MemoryCaches();
});

afterEach(async () => {
  if (activeRoot) {
    await act(async () => {
      activeRoot!.unmount();
    });
    activeRoot = null;
  }
  if (activeContainer) {
    activeContainer.remove();
    activeContainer = null;
  }
  vi.restoreAllMocks();
});

describe('V8.2 Block B: Academic Listening Pack & Kokoro Whisper-QC Sprites', () => {
  it('validates academic_listening.json (6 passages, 30 questions, verbatim gap answers & Kokoro badge)', () => {
    const packPath = path.join(PACKS_V8_DIR, 'academic_listening.json');
    expect(fs.existsSync(packPath)).toBe(true);
    const raw = JSON.parse(fs.readFileSync(packPath, 'utf-8'));
    const pack = V8AcademicListeningPackSchema.parse(raw);

    expect(pack.totalPassages).toBe(6);
    expect(pack.part3Count).toBe(3);
    expect(pack.part4Count).toBe(3);
    expect(pack.totalQuestions).toBe(30);
    expect(pack.synthesisLabel).toContain('Kokoro');

    for (const p of pack.passages) {
      expect(p.synthesisLabel).toContain('Kokoro');
      expect(p.questions.length).toBe(5);
      for (const q of p.questions) {
        const turn = p.script[q.evidenceTurnIndex];
        expect(turn).toBeTruthy();
        expect(turn.text.toLowerCase()).toContain(q.evidenceQuote.toLowerCase());
        if (q.qType === 'gap_completion') {
          expect(q.answer.trim().split(/\s+/).length).toBe(1);
          expect(turn.text.toLowerCase()).toContain(q.answer.toLowerCase());
        }
      }
    }
  });

  it('verifies all V8.2 Kokoro audio sprites passed Whisper QC (WER <= 5%, 100% answer words, 0 boundary cuts)', () => {
    const expectedSprites = [
      'clinic_minimal_pairs',
      'al_p3_01',
      'al_p3_02',
      'al_p3_03',
      'al_p4_01',
      'al_p4_02',
      'al_p4_03',
    ];
    for (const lid of expectedSprites) {
      const jsonPath = path.join(AUDIO_V8_DIR, `${lid}.json`);
      const mp3Path = path.join(AUDIO_V8_DIR, `${lid}.mp3`);
      expect(fs.existsSync(jsonPath)).toBe(true);
      expect(fs.existsSync(mp3Path)).toBe(true);
      expect(fs.statSync(mp3Path).size).toBeGreaterThan(1024);

      const meta = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));
      expect(meta.synthesisLabel).toContain('Kokoro');
      expect(meta.source?.license).toBe('Apache-2.0');
      expect(meta.qc?.passed).toBe(true);
      expect(meta.qc?.wer).toBeLessThanOrEqual(0.05);
      expect(meta.qc?.answerWordAccuracy).toBe(1);
      expect(meta.qc?.boundaryCuts || []).toEqual([]);
    }
  });

  it('grades shuffled MCQs deterministically with shared sessionSeed and enforces strict single-word gaps', () => {
    const pack: V8AcademicListeningPack = V8AcademicListeningPackSchema.parse(
      JSON.parse(fs.readFileSync(path.join(PACKS_V8_DIR, 'academic_listening.json'), 'utf-8'))
    );
    const seed = 20261227;
    const mcq = pack.passages[0].questions.find((q) => q.qType === 'mcq')!;
    const prepared = shuffleOptions(mcq.options!, Number(mcq.answer), `${seed}:${mcq.questionId}`);
    expect(
      gradeAcademicListeningQuestion(mcq, String(prepared.correctIndex), seed).correct
    ).toBe(true);
    const wrongIdx = (prepared.correctIndex + 1) % prepared.options.length;
    expect(gradeAcademicListeningQuestion(mcq, String(wrongIdx), seed).correct).toBe(false);

    const gap = pack.passages[0].questions.find((q) => q.qType === 'gap_completion')!;
    expect(gradeAcademicListeningQuestion(gap, gap.answer.toUpperCase(), seed).correct).toBe(true);
    // Strict morphology boundary: adding/removing trailing 's' must NOT pass
    const mutated = gap.answer.endsWith('s') ? gap.answer.slice(0, -1) : `${gap.answer}s`;
    expect(gradeAcademicListeningQuestion(gap, mutated, seed).correct).toBe(false);
  });

  it('AcademicListeningPanel enforces blind exam anti-spoiler before submit and unlocks 4-step review + tutor after submit', async () => {
    const rawPack = JSON.parse(
      fs.readFileSync(path.join(PACKS_V8_DIR, 'academic_listening.json'), 'utf-8')
    );
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('academic_listening.json')) {
        return new Response(JSON.stringify(rawPack), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });
      }
      return new Response('', { status: 404 });
    });

    const container = await mountComponent(
      React.createElement(AcademicListeningPanel, { onNotify: vi.fn() })
    );

    expect(container.querySelector('[data-academic-listening-dir="true"]')).not.toBeNull();
    expect(container.textContent).toContain('合成语音（Kokoro）');

    const startBtn = findButtonByText(container, /开始无字幕听题/);
    expect(startBtn).toBeTruthy();
    await act(async () => {
      startBtn!.click();
    });
    await flushUi();

    // Blind Exam Mode: ZERO transcript, ZERO AI tutor, displays x / y progress
    expect(container.querySelector('[data-academic-listening-player="blind"]')).not.toBeNull();
    expect(container.querySelector('[data-academic-listening-transcript="true"]')).toBeNull();
    expect(container.querySelector('[data-contextual-tutor="ielts_review"]')).toBeNull();
    expect(container.textContent).toContain('0 / 5');

    // Submit blind exam -> unlocks 4-step intensive review, speed, loop, opt-in transcript & post-submit tutor!
    const submitBtn = findButtonByText(container, /提交答卷/);
    expect(submitBtn).toBeTruthy();
    await act(async () => {
      submitBtn!.click();
    });
    await flushUi();

    expect(container.querySelector('[data-academic-listening-player="review"]')).not.toBeNull();
    expect(container.textContent).toContain('0.8x');
    expect(container.textContent).toContain('单句循环');

    // Transcript stays opt-in even after submit until user clicks toggle
    expect(container.querySelector('[data-academic-listening-transcript="true"]')).toBeNull();
    const toggleTranscriptBtn = findButtonByText(container, /展开逐句精听原文/);
    expect(toggleTranscriptBtn).toBeTruthy();
    await act(async () => {
      toggleTranscriptBtn!.click();
    });
    await flushUi();
    expect(container.querySelector('[data-academic-listening-transcript="true"]')).not.toBeNull();

    // Expand question review -> ContextualTutorDrawer (`ielts_review`) becomes available ONLY post-submit!
    const reviewBtn = findButtonByText(container, /查看干扰解析与 AI 讲解/);
    expect(reviewBtn).toBeTruthy();
    await act(async () => {
      reviewBtn!.click();
    });
    await flushUi();
    expect(container.querySelector('[data-contextual-tutor="ielts_review"]')).not.toBeNull();
  });
});
