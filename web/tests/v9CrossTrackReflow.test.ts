// @vitest-environment happy-dom
import fs from 'node:fs';
import path from 'node:path';
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ExamReflowModal } from '../src/components/ExamReflowModal';
import {
  db,
  hydrateProfileV9Defaults,
  PARAPHRASE_BANK_REFLOW_ATOM_ID,
} from '../src/db/db';
import {
  buildMonthlyReviewSummary,
  renderMonthlyReviewCardSvg,
} from '../src/engine/monthlyReviewCard';
import { BenchmarkArenaHub } from '../src/features/benchmark/BenchmarkArenaHub';
import { MonthlyReviewCardModal } from '../src/features/me/MonthlyReviewCardModal';
import { TimeMachinePanel } from '../src/features/me/TimeMachinePanel';
import {
  parsePastedExamNotesLocally,
  resetAiGatewayTransport,
  setAiGatewayTransport,
  type AiTransport,
} from '../src/services/aiGateway';
import {
  V8TrackBenchmarkPackSchema,
  type V8TrackBenchmarkPack,
} from '../src/types/v8';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const PACKS_V8_DIR = path.resolve(__dirname, '../public/packs/v8');
const IELTS_LEAK_RE = /雅思|IELTS|Band|烤鸭|剑雅/i;

function loadPack(name: 'track_cet4.json' | 'track_cet6.json' | 'track_general.json'): V8TrackBenchmarkPack {
  return V8TrackBenchmarkPackSchema.parse(
    JSON.parse(fs.readFileSync(path.join(PACKS_V8_DIR, name), 'utf-8'))
  );
}

function setControlValue(
  el: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement,
  value: string
): void {
  const proto =
    el instanceof window.HTMLTextAreaElement
      ? window.HTMLTextAreaElement.prototype
      : el instanceof window.HTMLSelectElement
        ? window.HTMLSelectElement.prototype
        : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
  setter?.call(el, value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

let activeRoot: Root | null = null;
let activeHost: HTMLDivElement | null = null;

async function flushUi(rounds = 6): Promise<void> {
  for (let i = 0; i < rounds; i++) {
    await act(async () => {
      await new Promise((r) => setTimeout(r, 20));
    });
  }
}

async function mount(el: React.ReactElement): Promise<HTMLDivElement> {
  activeHost = document.createElement('div');
  document.body.appendChild(activeHost);
  activeRoot = createRoot(activeHost);
  await act(async () => {
    activeRoot!.render(el);
  });
  await flushUi();
  return activeHost;
}

async function unmountCurrent(): Promise<void> {
  if (activeRoot) {
    await act(async () => {
      activeRoot!.unmount();
    });
    activeRoot = null;
  }
  if (activeHost) {
    activeHost.remove();
    activeHost = null;
  }
}

describe('PR-3.2 — ExamReflowModal 4-Track Auto Card Splitting, BenchmarkArenaHub 5-Skill Workbenches & TimeMachine/MonthlyReview 4-Track Badges', () => {
  const cet4Pack = loadPack('track_cet4.json');
  const cet6Pack = loadPack('track_cet6.json');
  const generalPack = loadPack('track_general.json');

  beforeEach(async () => {
    resetAiGatewayTransport();
    await db.delete();
    await db.open();
  });

  afterEach(async () => {
    resetAiGatewayTransport();
    await unmountCurrent();
  });

  it('1) ExamReflowModal supports ielts/cet4/cet6/general, splits pasted text offline & via AiGateway, and enforces anti-spoiler back-only notes', async () => {
    // Pure deterministic offline parser check across mixed delimiters
    const parsedOffline = parsePastedExamNotesLocally(
      [
        '1. drainage - n. 排水系统 (15选10词性槽位)',
        '2. take into account | 考虑到；顾及 | 与 consider 同义匹配',
        '3. questionnaire: n. 调查问卷 [听力拼写双写nn]',
      ].join('\n'),
      'cet4'
    );
    expect(parsedOffline).toHaveLength(3);
    expect(parsedOffline[0].errorTag).toBe('cet4:banked_cloze_pos');
    expect(parsedOffline[1].errorTag).toBe('cet4:paragraph_matching');
    expect(parsedOffline[2].isSpelling).toBe(true);

    // Mount ExamReflowModal defaulting to cet4 and test offline paste-split -> edit -> batch enroll
    const messages: string[] = [];
    const host = await mount(
      React.createElement(ExamReflowModal, {
        open: true,
        activeTrackId: 'cet4',
        onClose: () => {},
        onSuccess: (m) => messages.push(m),
      })
    );
    expect(host.querySelector('[data-exam-reflow-modal="cet4"]')).not.toBeNull();

    // Switch to paste_split mode
    await act(async () => {
      (host.querySelector('[data-reflow-mode-tab="paste_split"]') as HTMLButtonElement).click();
    });
    await flushUi(2);

    const pasteArea = host.querySelector('[data-reflow-paste-input="true"]') as HTMLTextAreaElement;
    await act(async () => {
      setControlValue(
        pasteArea,
        [
          '1. drainage - n. 排水系统 (15选10词性)',
          '2. depend heavily on | 很大程度上取决于 | 高频搭配',
          '3. questionnaire: n. 调查问卷 [听力拼写双写nn]',
        ].join('\n')
      );
    });

    await act(async () => {
      (host.querySelector('[data-reflow-parse-btn="true"]') as HTMLButtonElement).click();
    });
    await flushUi(4);

    expect(host.querySelector('[data-reflow-split-source="true"]')?.textContent).toContain(
      '本地智能拆卡引擎'
    );
    expect(host.querySelectorAll('[data-split-card-row]').length).toBe(3);

    // Edit row 0 zh meaning to verify preview editability
    const zhInput0 = host.querySelector('[data-split-card-zh="0"]') as HTMLInputElement;
    await act(async () => {
      setControlValue(zhInput0, 'n. 排水；排水管道');
    });

    // Batch enroll all 3 cards
    await act(async () => {
      (host.querySelector('[data-batch-enroll-reflow="true"]') as HTMLButtonElement).click();
    });
    await flushUi(5);

    expect(messages[0]).toContain('3 张');
    const allCards = await db.fsrsCards.toArray();
    expect(allCards).toHaveLength(3);
    expect(allCards.map((c) => c.cardType).sort()).toEqual(['colloc', 'spell', 'vocab']);

    // STRICT ANTI-SPOILER: personal notes MUST NEVER be placed on front `contextSentence` or `frontClozeSentence`!
    for (const c of allCards) {
      expect(c.snapshot.contextSentence).toBeUndefined();
      expect(c.snapshot.frontClozeSentence).toBeUndefined();
      expect(c.snapshot.detail).toBeTruthy();
    }
    const drainageCard = allCards.find((c) => c.snapshot.word === 'drainage')!;
    expect(drainageCard.snapshot.prompt).toBe('n. 排水；排水管道');

    const mistakes = await db.mistakeLedger.toArray();
    expect(mistakes).toHaveLength(3);
    expect(mistakes.every((m) => m.trackId === 'cet4')).toBe(true);
    expect(mistakes.some((m) => m.atomIds.includes('atom:clinic:spine_l1_4'))).toBe(true);
    expect(mistakes.some((m) => m.atomIds.includes(PARAPHRASE_BANK_REFLOW_ATOM_ID))).toBe(true);

    // Now test AI transport card splitting under `cet6`
    await unmountCurrent();
    const mockAiTransport: AiTransport = {
      transportId: 'mock_ai_splitter',
      async splitExamMistakeNotes() {
        return {
          sourceLabel: '个人直连模型',
          cards: [
            {
              word: 'empirical evidence',
              zh: '实证依据',
              note: '六级深度阅读同义替换',
              errorTag: 'cet6:academic_reading_logic',
              isSpelling: false,
            },
          ],
        };
      },
    };
    setAiGatewayTransport(mockAiTransport);

    const hostAi = await mount(
      React.createElement(ExamReflowModal, {
        open: true,
        activeTrackId: 'general',
        onClose: () => {},
        onSuccess: () => {},
      })
    );
    expect(hostAi.querySelector('[data-exam-reflow-modal="general"]')).not.toBeNull();

    // Switch track pill to `cet6`
    await act(async () => {
      (hostAi.querySelector('[data-reflow-track-btn="cet6"]') as HTMLButtonElement).click();
      (hostAi.querySelector('[data-reflow-mode-tab="paste_split"]') as HTMLButtonElement).click();
    });
    await flushUi(2);

    await act(async () => {
      setControlValue(
        hostAi.querySelector('[data-reflow-paste-input="true"]') as HTMLTextAreaElement,
        'Raw CET-6 academic paragraph note about empirical evidence'
      );
    });
    await act(async () => {
      (hostAi.querySelector('[data-reflow-parse-btn="true"]') as HTMLButtonElement).click();
    });
    await flushUi(3);

    expect(hostAi.querySelector('[data-reflow-split-source="true"]')?.textContent).toContain(
      '个人直连模型'
    );
    await act(async () => {
      (hostAi.querySelector('[data-batch-enroll-reflow="true"]') as HTMLButtonElement).click();
    });
    await flushUi(5);

    const cet6Mistakes = (await db.mistakeLedger.toArray()).filter((m) => m.trackId === 'cet6');
    expect(cet6Mistakes).toHaveLength(1);
    expect(cet6Mistakes[0].atomIds).toContain('atom:syntax:s100_l5');
  });

  it('2) BenchmarkArenaHub renders live cet4/cet6/general listening, reading, writing & speaking workbenches with zero upfront spoilers and zero IELTS leakage under general', async () => {
    const generalProfile = hydrateProfileV9Defaults({
      id: 'singleton',
      activeTrackId: 'general',
      baseCefr: 'B2',
      pureEnglishMode: true,
    });

    // (a) General Listening: zero upfront transcript or evidenceQuote before submission, gap completion grading, & zero IELTS leakage
    const hostListen = await mount(
      React.createElement(BenchmarkArenaHub, {
        trackId: 'general',
        skill: 'listening',
        profile: generalProfile,
        initialTrackPack: generalPack,
        useSoftKeyboard: false,
        onSelectSkill: () => {},
        onOpenStageZero: () => {},
        onOpenCambridgeModal: () => {},
        onNotify: () => {},
      })
    );
    await flushUi(6);

    expect(hostListen.querySelector('[data-track-listening-bench="general"]')).not.toBeNull();
    expect(hostListen.textContent).not.toMatch(IELTS_LEAK_RE);
    const firstPassage = generalPack.sections.listening[0];
    // Spoken cue transcript & evidenceQuote MUST NOT appear before submission!
    expect(hostListen.querySelector('[data-listening-transcript-panel]')).toBeNull();
    expect(hostListen.querySelector('[data-toggle-listening-transcript]')).toBeNull();
    expect(hostListen.textContent).not.toContain(firstPassage.cues[0].text);

    // Fill gap completion question ("latency") & submit
    const gapQ = firstPassage.questions.find((q) => q.qType === 'gap_completion')!;
    const gapInput = hostListen.querySelector(
      `[data-listening-gap-input="${gapQ.questionId}"]`
    ) as HTMLInputElement;
    expect(gapInput).not.toBeNull();
    await act(async () => {
      setControlValue(gapInput, 'latency');
    });
    await act(async () => {
      (hostListen.querySelector('[data-track-listening-submit="true"]') as HTMLButtonElement).click();
    });
    await flushUi(5);

    // Post-submit unlocks evidenceQuote and opt-in transcript toggle
    expect(hostListen.textContent).toContain(gapQ.evidenceQuote);
    const transcriptBtn = hostListen.querySelector(
      '[data-toggle-listening-transcript="true"]'
    ) as HTMLButtonElement;
    expect(transcriptBtn).not.toBeNull();
    await act(async () => {
      transcriptBtn.click();
    });
    await flushUi(2);
    expect(hostListen.querySelector('[data-listening-transcript-panel]')).not.toBeNull();

    // Switching passage resets transcript & submission back to blind exam state!
    const secondPassageBtn = hostListen.querySelector(
      `[data-track-listening-passage-btn="${generalPack.sections.listening[1].passageId}"]`
    ) as HTMLButtonElement;
    await act(async () => {
      secondPassageBtn.click();
    });
    await flushUi(3);
    expect(hostListen.querySelector('[data-listening-transcript-panel]')).toBeNull();
    expect(hostListen.querySelector('[data-toggle-listening-transcript]')).toBeNull();

    // (b) CET-4 Writing: sanitized visualSvg + default-collapsed outline/collocations & reset on prompt switch + draft persistence with trackId
    await unmountCurrent();
    const hostWrite = await mount(
      React.createElement(BenchmarkArenaHub, {
        trackId: 'cet4',
        skill: 'writing',
        initialTrackPack: cet4Pack,
        useSoftKeyboard: false,
        onSelectSkill: () => {},
        onOpenStageZero: () => {},
        onOpenCambridgeModal: () => {},
        onNotify: () => {},
      })
    );
    await flushUi(6);

    expect(hostWrite.querySelector('[data-track-writing-bench="cet4"]')).not.toBeNull();
    expect(hostWrite.querySelector('[data-writing-outline-panel]')).toBeNull();
    expect(hostWrite.querySelector('[data-writing-collocs-panel]')).toBeNull();

    // Expand both outline & collocations, then switch to prompt #2 (which has visualSvg) -> both MUST reset to false!
    await act(async () => {
      (hostWrite.querySelector('[data-toggle-writing-outline="true"]') as HTMLButtonElement).click();
      (hostWrite.querySelector('[data-toggle-writing-collocs="true"]') as HTMLButtonElement).click();
    });
    await flushUi(2);
    expect(hostWrite.querySelector('[data-writing-outline-panel]')).not.toBeNull();
    expect(hostWrite.querySelector('[data-writing-collocs-panel]')).not.toBeNull();

    const wrPrompt2 = cet4Pack.sections.writing[1];
    await act(async () => {
      (
        hostWrite.querySelector(
          `[data-track-writing-prompt-btn="${wrPrompt2.promptId}"]`
        ) as HTMLButtonElement
      ).click();
    });
    await flushUi(3);

    expect(hostWrite.querySelector('[data-writing-outline-panel]')).toBeNull();
    expect(hostWrite.querySelector('[data-writing-collocs-panel]')).toBeNull();
    expect(hostWrite.querySelector('[data-writing-visual-svg="true"] svg')).not.toBeNull();

    // Write V1 draft -> verify persisted to db.writingDrafts with trackId: 'cet4'
    await act(async () => {
      setControlValue(
        hostWrite.querySelector('[data-track-writing-input="true"]') as HTMLTextAreaElement,
        'Undergraduates should strike a sensible balance between mobile posts and deep book reading.'
      );
    });
    await flushUi(4);
    const drafts = await db.writingDrafts.toArray();
    expect(drafts.some((d) => d.trackId === 'cet4' && d.promptId === wrPrompt2.promptId)).toBe(
      true
    );

    // (c) General Speaking: default-collapsed structureBullets & usefulChunks, reset on prompt switch, zero IELTS leakage
    await unmountCurrent();
    const hostSpeak = await mount(
      React.createElement(BenchmarkArenaHub, {
        trackId: 'general',
        skill: 'speaking',
        profile: generalProfile,
        initialTrackPack: generalPack,
        useSoftKeyboard: false,
        onSelectSkill: () => {},
        onOpenStageZero: () => {},
        onOpenCambridgeModal: () => {},
        onNotify: () => {},
      })
    );
    await flushUi(6);

    expect(hostSpeak.querySelector('[data-track-speaking-bench="general"]')).not.toBeNull();
    expect(hostSpeak.textContent).not.toMatch(IELTS_LEAK_RE);
    expect(hostSpeak.querySelector('[data-speaking-structure-panel]')).toBeNull();
    expect(hostSpeak.querySelector('[data-speaking-chunks-panel]')).toBeNull();

    await act(async () => {
      (hostSpeak.querySelector('[data-toggle-speaking-structure="true"]') as HTMLButtonElement).click();
      (hostSpeak.querySelector('[data-toggle-speaking-chunks="true"]') as HTMLButtonElement).click();
    });
    await flushUi(2);
    expect(hostSpeak.querySelector('[data-speaking-structure-panel]')).not.toBeNull();
    expect(hostSpeak.querySelector('[data-speaking-chunks-panel]')).not.toBeNull();

    await act(async () => {
      (
        hostSpeak.querySelector(
          `[data-track-speaking-prompt-btn="${generalPack.sections.speaking[1].speakingId}"]`
        ) as HTMLButtonElement
      ).click();
    });
    await flushUi(2);
    expect(hostSpeak.querySelector('[data-speaking-structure-panel]')).toBeNull();
    expect(hostSpeak.querySelector('[data-speaking-chunks-panel]')).toBeNull();

    // (d) CET-6 Reading: 3 sub-tabs (15选10 / 长篇段落匹配 / 深度学术阅读) switch cleanly via lazyWithRetry()
    await unmountCurrent();
    const hostCet6Read = await mount(
      React.createElement(BenchmarkArenaHub, {
        trackId: 'cet6',
        skill: 'reading',
        initialTrackPack: cet6Pack,
        useSoftKeyboard: false,
        onSelectSkill: () => {},
        onOpenStageZero: () => {},
        onOpenCambridgeModal: () => {},
        onNotify: () => {},
      })
    );
    await flushUi(6);
    expect(hostCet6Read.querySelector('[data-banked-cloze-player="cet6"]')).not.toBeNull();
    await act(async () => {
      (
        hostCet6Read.querySelector('[data-reading-subtab="paragraph_matching"]') as HTMLButtonElement
      ).click();
    });
    await flushUi(4);
    expect(hostCet6Read.querySelector('[data-paragraph-matching-player="cet6"]')).not.toBeNull();
    await act(async () => {
      (
        hostCet6Read.querySelector('[data-reading-subtab="careful_reading"]') as HTMLButtonElement
      ).click();
    });
    await flushUi(4);
    expect(hostCet6Read.querySelector('[data-passage-exam-player="true"]')).not.toBeNull();
  });

  it('3) adapts TimeMachinePanel mother prompts & MonthlyReviewCard proficiency badges across ielts / cet4 / cet6 / general and passes lazyWithRetry / zero-lookbehind static scan', async () => {
    const cases: Array<{
      trackId: 'ielts' | 'cet4' | 'cet6' | 'general';
      expectedBadgePrefix: string;
      forbidIeltsLeak: boolean;
    }> = [
      { trackId: 'ielts', expectedBadgePrefix: 'IELTS Band', forbidIeltsLeak: false },
      { trackId: 'cet4', expectedBadgePrefix: 'CET-4 预估分档', forbidIeltsLeak: true },
      { trackId: 'cet6', expectedBadgePrefix: 'CET-6 预估分档', forbidIeltsLeak: true },
      { trackId: 'general', expectedBadgePrefix: 'CEFR B2 综合达成度', forbidIeltsLeak: true },
    ];

    for (const c of cases) {
      const profile = hydrateProfileV9Defaults({
        id: 'singleton',
        activeTrackId: c.trackId,
        baseCefr: 'B2',
        pureEnglishMode: c.trackId === 'general',
      });
      await db.profile.put(profile);

      // (a) TimeMachinePanel badge & track-authentic bare-test mother prompts
      const tmHost = await mount(
        React.createElement(TimeMachinePanel, {
          profile,
          onNotify: () => {},
        })
      );
      const badgeEl = tmHost.querySelector(
        `[data-time-machine-proficiency-badge="${c.trackId}"]`
      );
      expect(badgeEl).not.toBeNull();
      expect(badgeEl?.textContent).toContain(c.expectedBadgePrefix);
      if (c.forbidIeltsLeak) {
        expect(tmHost.textContent).not.toMatch(IELTS_LEAK_RE);
      }
      await unmountCurrent();

      // (b) MonthlyReviewSummary + SVG poster + MonthlyReviewCardModal
      const summary = buildMonthlyReviewSummary({
        yearMonth: '2026-12',
        streakDays: 10,
        profile,
        activityRows: [],
        fsrsCards: [],
        atomRows: [],
        screenedKnownCount: 20,
        timeMachineSnapshots: [],
      });
      expect(summary.estimatedBand).toContain(c.expectedBadgePrefix);
      const svg = renderMonthlyReviewCardSvg(summary);
      expect(svg).toContain(c.expectedBadgePrefix);
      if (c.forbidIeltsLeak) {
        expect(svg).not.toMatch(IELTS_LEAK_RE);
      }

      const modalHost = await mount(
        React.createElement(MonthlyReviewCardModal, {
          profile,
          streakDays: 10,
          onClose: () => {},
          onNotify: () => {},
        })
      );
      expect(
        modalHost.querySelector(`[data-monthly-review-proficiency-badge="${c.trackId}"]`)
          ?.textContent
      ).toContain(c.expectedBadgePrefix);
      await unmountCurrent();
    }

    // (c) Static Guardrail Scan: zero bare React.lazy() & zero JS regex lookbehinds in new/modified PR-3.2 files
    const targetFiles = [
      '../src/features/benchmark/BankedClozePlayer.tsx',
      '../src/features/benchmark/ParagraphMatchingPlayer.tsx',
      '../src/features/benchmark/ParagraphTranslationBench.tsx',
      '../src/features/benchmark/PracticalWorkplaceBench.tsx',
      '../src/features/benchmark/BenchmarkArenaHub.tsx',
      '../src/components/ExamReflowModal.tsx',
      '../src/services/aiGateway.ts',
    ];
    for (const rel of targetFiles) {
      const src = fs.readFileSync(path.resolve(__dirname, rel), 'utf-8');
      expect(src).not.toMatch(/React\.lazy\s*\(/);
      expect(src).not.toContain('(?<=');
      expect(src).not.toContain('(?<!');
    }
  });
});
