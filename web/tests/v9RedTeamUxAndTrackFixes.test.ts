// @vitest-environment happy-dom
import fs from 'node:fs';
import path from 'node:path';
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { BenchmarkSkillTabId } from '../src/app/Router';
import {
  buildFlowStepId,
  computeRealtimeAtomWeakWeights,
  db,
  ensureDefaultProfileV8,
  getStudyDayKey,
} from '../src/db/db';
import { createInitialCatSession } from '../src/engine/catPlacementEngine';
import { buildOrUpdateDailyPlan } from '../src/engine/localPlannerL0';
import { BankedClozePlayer } from '../src/features/benchmark/BankedClozePlayer';
import { BenchmarkArenaHub } from '../src/features/benchmark/BenchmarkArenaHub';
import { ParagraphTranslationBench } from '../src/features/benchmark/ParagraphTranslationBench';
import { AtomUnitPlayer } from '../src/features/foundation/AtomUnitPlayer';
import { QuickVocabScreener } from '../src/features/foundation/QuickVocabScreener';
import { maskAnswerInContextSentence } from '../src/features/fsrs/FsrsReviewStage';
import { TimeMachinePanel } from '../src/features/me/TimeMachinePanel';
import { CatPlacementRunner } from '../src/features/onboarding/CatPlacementRunner';
import { buildTrackContentPoolItems, FlowRunnerView } from '../src/modules/FlowRunnerView';
import { HundredSentencesView } from '../src/modules/HundredSentencesView';
import { MeHubView } from '../src/modules/MeHubView';
import { aiGateway } from '../src/services/aiGateway';
import type { PlacementQuestion } from '../src/types/curriculum';
import {
  V8ManifestSchema,
  V8TrackBenchmarkPackSchema,
  type ClinicSpellingUnit,
  type V8Manifest,
  type V8Sentences100Pack,
  type V8TrackBenchmarkPack,
} from '../src/types/v8';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const PACKS_V8_DIR = path.resolve(__dirname, '../public/packs/v8');

function readV8Json<T>(file: string): T {
  return JSON.parse(fs.readFileSync(path.join(PACKS_V8_DIR, file), 'utf-8')) as T;
}

function loadManifestFromDisk(): V8Manifest {
  return V8ManifestSchema.parse(readV8Json('manifest.json'));
}

function loadTrackPackFromDisk(
  name: 'track_cet4.json' | 'track_cet6.json' | 'track_general.json'
): V8TrackBenchmarkPack {
  return V8TrackBenchmarkPackSchema.parse(readV8Json(name));
}

function setTextareaValue(el: HTMLTextAreaElement, value: string): void {
  const setter = Object.getOwnPropertyDescriptor(
    window.HTMLTextAreaElement.prototype,
    'value'
  )?.set;
  setter?.call(el, value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

function setInputValue(el: HTMLInputElement, value: string): void {
  const setter = Object.getOwnPropertyDescriptor(
    window.HTMLInputElement.prototype,
    'value'
  )?.set;
  setter?.call(el, value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

function installOfflineMockRecordingEnv() {
  const origMediaDevices = navigator.mediaDevices;
  const origMediaRecorder = (globalThis as unknown as { MediaRecorder?: unknown }).MediaRecorder;
  const origAudioContext = (globalThis as unknown as { AudioContext?: unknown }).AudioContext;
  const origSpeechRec = (globalThis as unknown as { SpeechRecognition?: unknown }).SpeechRecognition;
  const origWebkitSpeechRec = (globalThis as unknown as { webkitSpeechRecognition?: unknown })
    .webkitSpeechRecognition;

  const recorders: Array<{ state: string; stop: () => void }> = [];

  class MockMediaRecorder {
    static isTypeSupported(mime: string): boolean {
      return mime === 'audio/webm;codecs=opus' || mime === 'audio/mp4';
    }
    public state: 'inactive' | 'recording' | 'paused' = 'inactive';
    public mimeType: string;
    public ondataavailable: ((ev: BlobEvent) => void) | null = null;
    public onstop: (() => void) | null = null;
    public onerror: ((ev: unknown) => void) | null = null;

    constructor(_stream: MediaStream, opts?: MediaRecorderOptions) {
      this.mimeType = opts?.mimeType || 'audio/webm';
      recorders.push(this);
    }
    start(): void {
      this.state = 'recording';
    }
    stop(): void {
      if (this.state === 'inactive') return;
      this.state = 'inactive';
      const chunk = new Blob(['offline-voice-take'], { type: this.mimeType });
      this.ondataavailable?.({ data: chunk } as BlobEvent);
      this.onstop?.();
    }
  }

  class MockAudioContext {
    public state = 'running';
    public currentTime = 0;
    public destination = {};
    public close = vi.fn(async () => {
      this.state = 'closed';
    });
    public resume = vi.fn(async () => {});
    createOscillator() {
      return {
        type: 'sine',
        frequency: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
        connect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
      };
    }
    createGain() {
      return {
        gain: {
          setValueAtTime: vi.fn(),
          linearRampToValueAtTime: vi.fn(),
          exponentialRampToValueAtTime: vi.fn(),
        },
        connect: vi.fn(),
      };
    }
    createMediaStreamSource() {
      return { connect: vi.fn(), disconnect: vi.fn() };
    }
    createAnalyser() {
      return {
        fftSize: 1024,
        disconnect: vi.fn(),
        getFloatTimeDomainData: (buf: Float32Array) => buf.fill(0.08),
      };
    }
  }

  Object.defineProperty(navigator, 'mediaDevices', {
    configurable: true,
    value: {
      getUserMedia: vi.fn(async () => ({
        getTracks: () => [{ stop: vi.fn() }],
      })),
    },
  });
  (globalThis as unknown as { MediaRecorder: unknown }).MediaRecorder = MockMediaRecorder;
  (globalThis as unknown as { AudioContext: unknown }).AudioContext = MockAudioContext;
  // Simulate Safari/Firefox/offline browser WITHOUT SpeechRecognition
  delete (globalThis as unknown as { SpeechRecognition?: unknown }).SpeechRecognition;
  delete (globalThis as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition;

  return {
    recorders,
    restore() {
      Object.defineProperty(navigator, 'mediaDevices', {
        configurable: true,
        value: origMediaDevices,
      });
      (globalThis as unknown as { MediaRecorder?: unknown }).MediaRecorder = origMediaRecorder;
      (globalThis as unknown as { AudioContext?: unknown }).AudioContext = origAudioContext;
      (globalThis as unknown as { SpeechRecognition?: unknown }).SpeechRecognition = origSpeechRec;
      (globalThis as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition =
        origWebkitSpeechRec;
    },
  };
}

let activeRoot: Root | null = null;
let activeHost: HTMLDivElement | null = null;

async function flushUi(rounds = 5): Promise<void> {
  for (let i = 0; i < rounds; i++) {
    await act(async () => {
      await new Promise((r) => setTimeout(r, 15));
    });
  }
}

async function mount(el: React.ReactElement): Promise<HTMLDivElement> {
  await unmountActive();
  activeHost = document.createElement('div');
  document.body.appendChild(activeHost);
  activeRoot = createRoot(activeHost);
  await act(async () => {
    activeRoot!.render(el);
  });
  await flushUi();
  return activeHost;
}

async function unmountActive(): Promise<void> {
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

describe('V9 Red-Team Frontend UX, Anti-Spoiler Guardrails & Multi-Track Routing Fixes', () => {
  const manifest = loadManifestFromDisk();
  const cet4Pack = loadTrackPackFromDisk('track_cet4.json');
  const cet6Pack = loadTrackPackFromDisk('track_cet6.json');

  beforeEach(async () => {
    await db.delete();
    await db.open();
  });

  afterEach(async () => {
    vi.useRealTimers();
    await unmountActive();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('1) maskAnswerInContextSentence masks non-\\w answers ("£145", "9:30 a.m.") & normal words without over-masking substrings, and AtomUnitPlayer stores both contextSentence and frontClozeSentence', async () => {
    expect(
      maskAnswerInContextSentence('The registration deposit is £145 per person.', ['£145'])
    ).toBe('The registration deposit is ________ per person.');
    // Must NOT over-mask £1450 when answer is £145
    expect(
      maskAnswerInContextSentence('The annual grant is £1450 while the deposit is £145.', ['£145'])
    ).toBe('The annual grant is £1450 while the deposit is ________.');

    expect(
      maskAnswerInContextSentence('The shuttle departs at 9:30 a.m. sharp.', ['9:30 a.m.'])
    ).toBe('The shuttle departs at ________ sharp.');
    expect(
      maskAnswerInContextSentence('Please arrive before 9:30 a.m.', ['9:30 a.m.'])
    ).toBe('Please arrive before ________');
    // Must NOT over-mask 19:30 a.m.
    expect(
      maskAnswerInContextSentence('Invalid 19:30 a.m. vs valid 9:30 a.m. slot.', ['9:30 a.m.'])
    ).toBe('Invalid 19:30 a.m. vs valid ________ slot.');

    // Normal word boundaries remain intact (no substring corruption)
    expect(
      maskAnswerInContextSentence('Modern art shapes smart architecture.', ['art'])
    ).toBe('Modern ________ shapes smart architecture.');

    // AtomUnitPlayer missed spelling word creates FSRS card with BOTH clean contextSentence and masked frontClozeSentence
    const realSpellingPack = readV8Json<{ units: ClinicSpellingUnit[] }>(
      'clinic_spelling_units.json'
    );
    await db.listeningItems.put({
      itemId: 'li_currency_145',
      module: 'listening',
      chapterId: 'ch_num',
      chapterTitle: 'Numbers & Currency',
      word: '£145',
      answers: ['£145', '145 pounds'],
      zh: '145 英镑',
      pos: 'num.',
      phonetic: '',
      contextBefore: 'The total fee comes to',
      contextAfter: 'including breakfast.',
      wordLimit: 'ONE WORD AND/OR A NUMBER',
      speakText: 'The total fee comes to 145 pounds including breakfast.',
      tags: ['listening_wordlimit'],
      contentHash: 'hash_li_currency_145',
    });

    const unit: ClinicSpellingUnit = {
      ...realSpellingPack.units[0],
      atomId: 'atom:clinic:spell_numbers_currency',
      title: '数字与金额听写',
      itemIds: ['li_currency_145'],
    };

    const host = await mount(
      React.createElement(AtomUnitPlayer, {
        atomId: unit.atomId,
        initialSpellingUnit: unit,
        onExit: () => {},
        onNotify: () => {},
      })
    );

    const startStep2Btn = Array.from(host.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('看懂了，开始')
    ) as HTMLButtonElement;
    expect(startStep2Btn).toBeTruthy();
    await act(async () => {
      startStep2Btn.click();
    });
    await flushUi(3);

    const spellInput = host.querySelector('input[type="text"]') as HTMLInputElement;
    expect(spellInput).toBeTruthy();
    await act(async () => {
      setInputValue(spellInput, '£154');
    });
    const checkBtn = Array.from(host.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === '核对'
    ) as HTMLButtonElement;
    expect(checkBtn).toBeTruthy();
    await act(async () => {
      checkBtn.click();
    });
    await flushUi(3);

    const settleBtn = Array.from(host.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('完成练习并保存要点卡')
    ) as HTMLButtonElement;
    expect(settleBtn).toBeTruthy();
    await act(async () => {
      settleBtn.click();
    });
    await flushUi(4);

    const spellCard = await db.fsrsCards.get('spell:li_currency_145');
    expect(spellCard).toBeDefined();
    expect(spellCard?.snapshot.contextSentence).toBe(
      'The total fee comes to £145 including breakfast.'
    );
    expect(spellCard?.snapshot.frontClozeSentence).toBe(
      'The total fee comes to ________ including breakfast.'
    );
  });

  it('2) non-IELTS localPlannerL0 avoids IELTS itemIds, FlowRunnerView pool labels have zero IELTS leaks, multi-track ?drillId deep-links work, and ParagraphTranslationBench mistakes reflow via module: "clinic"', async () => {
    // Seed IELTS listening/reading items to ensure CET-4/CET-6/General plans NEVER attach IELTS itemIds
    await db.listeningItems.put({
      itemId: 'ielts_listen_only_01',
      module: 'listening',
      chapterId: 'ch_ielts_l1',
      chapterTitle: 'IELTS Dictation',
      word: 'accommodation',
      answers: ['accommodation'],
      pos: 'n.',
      phonetic: '/əˌkɒməˈdeɪʃn/',
      zh: '住宿',
      contextBefore: 'Student',
      contextAfter: 'is provided on campus.',
      wordLimit: 'ONE WORD ONLY',
      speakText: 'Student accommodation is provided on campus.',
      tags: ['double_consonant'],
      contentHash: 'hash_ielts_l1',
    });
    await db.readingItems.put({
      itemId: 'ielts_read_only_01',
      module: 'reading',
      topic: 'education',
      tokens: [
        'Sample',
        'IELTS',
        'passage',
        'with',
        'at',
        'least',
        'ten',
        'distinct',
        'word',
        'tokens.',
      ],
      anchorTokenIndices: [0, 1],
      statement: 'Sample statement.',
      answer: 'TRUE',
      trapType: 'synonym_paraphrase',
      explanation: 'Explanation.',
      paraphrases: [],
      tags: ['reading_tfng'],
      contentHash: 'hash_ielts_r1',
    });

    await ensureDefaultProfileV8();

    for (const trackId of ['cet4', 'cet6'] as const) {
      for (const pinnedMod of ['listening', 'reading'] as const) {
        await db.profile.update('singleton', {
          activeTrackId: trackId,
          pureEnglishMode: false,
          dailyMinutes: 60,
          pinnedPlanModule: pinnedMod,
          pinnedAtDayKey: getStudyDayKey(),
        });
        const builtPlan = await buildOrUpdateDailyPlan(undefined, {
          manifest,
          forceRebuild: true,
        });
        const targetStep = builtPlan.playlist.find((s) => s.module === pinnedMod);
        expect(targetStep).toBeDefined();
        expect(targetStep?.itemIds).toEqual([]);
      }
    }

    // General track builds pure-foundation Today plans (zero IELTS itemIds) & zero IELTS wording leaks across all 3 non-IELTS tracks
    await db.profile.update('singleton', {
      activeTrackId: 'general',
      pureEnglishMode: true,
      dailyMinutes: 60,
      pinnedPlanModule: undefined,
    });
    const generalPlan = await buildOrUpdateDailyPlan(undefined, {
      manifest,
      forceRebuild: true,
    });
    expect(
      generalPlan.playlist.every(
        (s) => !(s.itemIds || []).some((id) => id.startsWith('ielts_'))
      )
    ).toBe(true);

    for (const trackId of ['cet4', 'cet6', 'general'] as const) {
      const poolItems = buildTrackContentPoolItems(trackId);
      for (const item of poolItems) {
        expect(`${item.label} ${item.desc}`).not.toMatch(/雅思|TFNG|Task 1|Task 2|Part 1~3/);
      }
    }

    // Verify rendered FlowRunnerView content pool drawer for CET-4
    const cet4Profile = await db.profile.get('singleton');
    const cet4Plan = await db.studyPlans.get(getStudyDayKey());
    const flowHost = await mount(
      React.createElement(FlowRunnerView, {
        plan: cet4Plan ?? null,
        profile: { ...cet4Profile!, activeTrackId: 'cet4', pureEnglishMode: false },
        onStartStep: () => {},
        onGoFoundation: () => {},
        onGoIelts: () => {},
        onGoMe: () => {},
        onRefreshL0Plan: () => {},
      })
    );
    const openPoolBtn = flowHost.querySelector(
      '[data-toggle-content-pool="true"]'
    ) as HTMLButtonElement;
    await act(async () => {
      openPoolBtn.click();
    });
    await flushUi(2);
    const poolPanelText =
      flowHost.querySelector('[data-content-pool-panel="true"]')?.textContent || '';
    expect(poolPanelText).toContain('四级实战');
    expect(poolPanelText).not.toMatch(/雅思|TFNG|Task 1|Part 1~3/);

    // Verify BenchmarkArenaHub multi-track `?drillId=...` deep-linking (carefulReading + translation)
    const targetCareful = cet4Pack.sections.carefulReading[1];
    if (targetCareful) {
      let latestSkill = 'overview';
      const arenaHost = await mount(
        React.createElement(BenchmarkArenaHub, {
          trackId: 'cet4',
          skill: 'reading',
          drillId: targetCareful.passageId,
          profile: { ...cet4Profile!, activeTrackId: 'cet4', pureEnglishMode: false },
          useSoftKeyboard: false,
          onSelectSkill: (s: BenchmarkSkillTabId) => {
            latestSkill = s;
          },
          onOpenStageZero: () => {},
          onOpenCambridgeModal: () => {},
          onNotify: () => {},
          initialTrackPack: cet4Pack,
        })
      );
      await flushUi(5);
      expect(latestSkill).toBe('overview'); // already on reading
      const activeCrBtn = arenaHost.querySelector(
        `[data-careful-reading-btn="${targetCareful.passageId}"]`
      );
      expect(activeCrBtn?.className).toContain('bg-[var(--brand-primary)]');
    }

    // ParagraphTranslationBench records mistakes with module: 'clinic' so computeRealtimeAtomWeakWeights picks them up!
    vi.spyOn(aiGateway, 'evaluateSentenceOrTranslation');
    for (const prompt of cet6Pack.sections.translation.slice(0, 2)) {
      const benchHost = await mount(
        React.createElement(ParagraphTranslationBench, {
          trackId: 'cet6',
          prompt,
          onNotify: () => {},
        })
      );
      const badDraft =
        'In China, there are many young artisans study traditional craftsmanship carefully. Today people are apply modern design to preserve heritage.';
      const ta = benchHost.querySelector('[data-translation-input="true"]') as HTMLTextAreaElement;
      await act(async () => {
        setTextareaValue(ta, badDraft);
      });
      const submitBtn = benchHost.querySelector(
        '[data-translation-submit="true"]'
      ) as HTMLButtonElement;
      await act(async () => {
        submitBtn.click();
      });
      await flushUi(6);
    }

    const ledgerRows = await db.mistakeLedger.toArray();
    expect(ledgerRows.length).toBeGreaterThanOrEqual(2);
    expect(ledgerRows.every((r) => r.module === 'clinic')).toBe(true);

    const todayAct = await db.dailyActivity.get(getStudyDayKey());
    expect(todayAct?.completedSteps).toContain(buildFlowStepId('writing'));

    const weakWeights = await computeRealtimeAtomWeakWeights();
    const doubleVerbSignal = weakWeights.find((w) => w.atomId === 'atom:clinic:out_double_verb');
    expect(doubleVerbSignal).toBeDefined();
    expect(doubleVerbSignal?.distinctItems).toBeGreaterThanOrEqual(2);
    expect(doubleVerbSignal?.eligibleForReflow).toBe(true);
  });

  it('3) BankedClozePlayer resets showSlotSyntaxHint on blank switch and enforces data-no-lookup="true" before submit (along with CatPlacementRunner & QuickVocabScreener)', async () => {
    const host = await mount(
      React.createElement(BankedClozePlayer, {
        trackId: 'cet4',
        passages: cet4Pack.sections.bankedCloze,
        onNotify: () => {},
      })
    );

    const wordBankEl = host.querySelector('[data-banked-cloze-word-bank="true"]');
    expect(wordBankEl?.getAttribute('data-no-lookup')).toBe('true');

    // Expand slot syntax hint on blank #1
    const toggleSlotHintBtn = host.querySelector(
      '[data-toggle-slot-syntax-hint="true"]'
    ) as HTMLButtonElement;
    await act(async () => {
      toggleSlotHintBtn.click();
    });
    await flushUi(2);
    expect(host.querySelector('[data-active-slot-hint]')).not.toBeNull();

    // Switch to blank #2 -> showSlotSyntaxHint MUST reset to hidden (false)!
    const blank2Btn = host.querySelector('[data-cloze-blank="2"]') as HTMLButtonElement;
    expect(blank2Btn).toBeTruthy();
    await act(async () => {
      blank2Btn.click();
    });
    await flushUi(2);
    expect(host.querySelector('[data-active-slot-hint]')).toBeNull();

    // Expand slot syntax hint again on blank #2, then pick word A (auto-advances to blank #3) -> resets again!
    await act(async () => {
      (host.querySelector('[data-toggle-slot-syntax-hint="true"]') as HTMLButtonElement).click();
    });
    await flushUi(2);
    expect(host.querySelector('[data-active-slot-hint]')).not.toBeNull();

    await act(async () => {
      (host.querySelector('[data-bank-word="A"]') as HTMLButtonElement).click();
    });
    await flushUi(2);
    expect(host.querySelector('[data-active-slot-hint]')).toBeNull();

    // Submit -> data-no-lookup is lifted after submission so learners can look up words during review
    await act(async () => {
      (host.querySelector('[data-banked-cloze-submit="true"]') as HTMLButtonElement).click();
    });
    await flushUi(3);
    expect(wordBankEl?.getAttribute('data-no-lookup')).toBeNull();

    // CatPlacementRunner root enforces data-no-lookup="true"
    const catQ: PlacementQuestion = {
      questionId: 'cat_v_b1_1',
      dimension: 'vocab',
      tier: 'B1',
      kind: 'choice',
      prompt: 'Choose the closest meaning of "allocate":',
      options: ['distribute', 'hesitate', 'collapse', 'wander'],
      correctIndex: 0,
      diagnosticTag: 'vocab_core',
    };
    const catHost = await mount(
      React.createElement(CatPlacementRunner, {
        question: catQ,
        catState: createInitialCatSession(42),
        activeDimensions: ['vocab', 'grammar', 'listening', 'logic'],
        onSubmitAnswer: () => {},
      })
    );
    expect(
      catHost.querySelector('[data-cat-question-id="cat_v_b1_1"]')?.getAttribute('data-no-lookup')
    ).toBe('true');

    // QuickVocabScreener card front enforces data-no-lookup="true" until forgot reveal
    await db.chapterMeta.put({
      chapterId: 'rv_test_01',
      tier: 'reading_vocab',
      ladderTier: 'rehab',
      title: 'Unit Test 01',
      subtitle: 'Core',
      itemCount: 1,
    });
    await db.readingVocabItems.put({
      itemId: 'rv_t1',
      tier: 'reading_vocab',
      chapterId: 'rv_test_01',
      chapterTitle: 'Unit Test 01',
      word: 'resilient',
      phonetic: '/rɪˈzɪliənt/',
      pos: 'adj.',
      zh: '有韧性的',
      exampleEn: 'Communities became more resilient.',
      ieltsFocus: false,
    });
    const screenerHost = await mount(
      React.createElement(QuickVocabScreener, {
        tier: 'rehab',
        initialChapterId: 'rv_test_01',
        onNotify: () => {},
      })
    );
    await flushUi(4);
    expect(
      screenerHost.querySelector('[data-screener-card-front="true"]')?.getAttribute('data-no-lookup')
    ).toBe('true');
  });

  it('4) TimeMachinePanel keeps speaking transcript <textarea> editable after 120s completion while still locking writing <textarea> at 0s', async () => {
    const recEnv = installOfflineMockRecordingEnv();
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        new Response(JSON.stringify({ entries: {} }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      )
    );
    try {
      const profile = await ensureDefaultProfileV8();
      vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'Date'] });

      const host = await mount(
        React.createElement(TimeMachinePanel, {
          profile,
          onNotify: () => {},
        })
      );

      // (A) Start Speaking bare test & run full 120s countdown to 00:00
      const speakingPromptBtn = Array.from(
        host.querySelectorAll('[data-time-machine-prompt-btn]')
      ).find((b) => b.textContent?.includes('裸说')) as HTMLButtonElement;
      expect(speakingPromptBtn).toBeTruthy();
      await act(async () => {
        speakingPromptBtn.click();
      });
      await flushUi(2);

      const startRecBtn = Array.from(host.querySelectorAll('button')).find((b) =>
        b.textContent?.includes('开始 2 分钟原声裸说')
      ) as HTMLButtonElement;
      expect(startRecBtn).toBeTruthy();
      await act(async () => {
        startRecBtn.click();
      });
      await flushUi(2);

      // Advance full 120 seconds so recorder auto-stops at maxSeconds (remSec === 0)
      await act(async () => {
        vi.advanceTimersByTime(121_000);
      });
      await flushUi(2);

      const speakingTextarea = host.querySelector('textarea') as HTMLTextAreaElement;
      expect(speakingTextarea).toBeTruthy();
      expect(host.textContent).toContain('剩余 00:00');
      expect(speakingTextarea.disabled).toBe(false);
      expect(speakingTextarea.readOnly).toBe(false);
      expect(speakingTextarea.getAttribute('data-time-up')).toBeNull();

      // Offline learner without SpeechRecognition can type transcript & seal snapshot!
      await act(async () => {
        setTextareaValue(
          speakingTextarea,
          'Over the past month I practiced speaking every morning and noticed smoother sentence transitions.'
        );
      });
      expect(speakingTextarea.value).toContain('practiced speaking every morning');

      const sealBtn = Array.from(host.querySelectorAll('button')).find((b) =>
        b.textContent?.includes('封存本次时光机快照')
      ) as HTMLButtonElement;
      await act(async () => {
        sealBtn.click();
      });
      await flushUi(4);
      expect(await db.timeMachineSnapshots.where('mode').equals('speaking').count()).toBe(1);

      // (B) Start Writing bare test & run full 600s countdown -> writing textarea MUST lock at 00:00!
      const writingPromptBtn = Array.from(
        host.querySelectorAll('[data-time-machine-prompt-btn]')
      ).find((b) => b.textContent?.includes('裸写')) as HTMLButtonElement;
      expect(writingPromptBtn).toBeTruthy();
      await act(async () => {
        writingPromptBtn.click();
      });
      await flushUi(2);

      await act(async () => {
        vi.advanceTimersByTime(601_000);
      });
      await flushUi(2);

      const writingTextarea = host.querySelector('textarea') as HTMLTextAreaElement;
      expect(writingTextarea).toBeTruthy();
      expect(writingTextarea.disabled).toBe(true);
      expect(writingTextarea.readOnly).toBe(true);
      expect(writingTextarea.getAttribute('data-time-up')).toBe('true');
    } finally {
      vi.useRealTimers();
      recEnv.restore();
    }
  });

  it('5) HundredSentencesView hides both sidebar fullSentence and keyVocab in showBuilder back-translation mode, and MeHubView renders CEFR badge + "未测" for 3D CAT', async () => {
    const sentPack = readV8Json<V8Sentences100Pack>('sentences_100.json');
    const firstSentence = sentPack.sentences[0];
    expect(firstSentence.keyVocab.length).toBeGreaterThan(0);

    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        new Response(JSON.stringify(sentPack), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      )
    );

    const host = await mount(
      React.createElement(HundredSentencesView, {
        onNotify: () => {},
      })
    );
    await flushUi(4);

    // Before entering showBuilder: fullSentence and keyVocab chips are visible
    expect(host.textContent).toContain(firstSentence.fullSentence);
    expect(host.querySelector(`[data-s100-enroll-vocab="${firstSentence.keyVocab[0].word}"]`)).not.toBeNull();

    // Enter "遮住原句回译" mode
    const toggleBuilderBtn = host.querySelector(
      '[data-s100-toggle-builder="true"]'
    ) as HTMLButtonElement;
    await act(async () => {
      toggleBuilderBtn.click();
    });
    await flushUi(3);

    // Neither fullSentence (in main card OR left directory sidebar) nor keyVocab chips may leak!
    expect(host.textContent).not.toContain(firstSentence.fullSentence);
    for (const kv of firstSentence.keyVocab) {
      expect(host.querySelector(`[data-s100-enroll-vocab="${kv.word}"]`)).toBeNull();
    }

    // MeHubView 3D CAT display on non-IELTS track (`general`): CEFR badge + `'未测'` on `logic`
    const baseProfile = await ensureDefaultProfileV8();
    const meHost = await mount(
      React.createElement(MeHubView, {
        section: 'overview',
        onSelectSection: () => {},
        onGoVocabLadder: () => {},
        profile: {
          ...baseProfile,
          activeTrackId: 'general',
          pureEnglishMode: true,
          catProfile: {
            assessedAt: Date.now(),
            mode: 'cat_assessed',
            dimLevels: { vocab: 3, grammar: 3, listening: 3, logic: 0 },
            dimScores: { vocab: 78, grammar: 75, listening: 80, logic: 0 },
            estimatedBand: '5.5-6.5',
            weakestDimension: 'grammar',
            exemptedAtomIds: [],
            untestedDimensions: ['logic'],
          },
        },
        streakDays: 5,
        useSoftKeyboard: false,
        onOpenStageZero: () => {},
        onOpenCambridgeModal: () => {},
        onGoAiKeySettings: () => {},
        onPlanUpdated: () => {},
        onNotify: () => {},
      })
    );
    await flushUi(3);

    const badgeText = meHost.querySelector('[data-me-cat-badge="general"]')?.textContent || '';
    expect(badgeText).toContain('CEFR B2');
    expect(badgeText).not.toContain('估分');

    const logicCardText = meHost.querySelector('[data-me-cat-dim="logic"]')?.textContent || '';
    expect(logicCardText).toContain('未测');
    expect(logicCardText).not.toContain('未达 A2');
  });
});
