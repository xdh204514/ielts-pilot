// @vitest-environment happy-dom
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { db } from '../src/db/db';
import {
  computeTimeDomainRms,
  computeVadFromRmsFrames,
} from '../src/engine/acousticVad';
import { useAudioRecorder } from '../src/engine/useAudioRecorder';
import { ShadowDrill } from '../src/features/drills/ShadowDrill';
import { TimeMachinePanel } from '../src/features/me/TimeMachinePanel';
import { Fluency432Modal } from '../src/features/speaking/Fluency432Modal';
import { SpeakingView } from '../src/modules/SpeakingView';
import type { SpeakingItem } from '../src/types/pack';

async function flushUi(rounds = 5): Promise<void> {
  for (let i = 0; i < rounds; i++) {
    await act(async () => {
      await new Promise((r) => setTimeout(r, 20));
    });
  }
}

interface FakeSpeechRec {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  start: ReturnType<typeof vi.fn>;
  stop: ReturnType<typeof vi.fn>;
  abort: ReturnType<typeof vi.fn>;
  emitTranscript: (text: string) => void;
}

interface MockAudioEnv {
  tracks: Array<{ stop: ReturnType<typeof vi.fn> }>;
  recorders: Array<{
    state: 'inactive' | 'recording' | 'paused';
    stopCalls: number;
    stop: () => void;
  }>;
  speechRecs: FakeSpeechRec[];
  audioContexts: Array<{ close: ReturnType<typeof vi.fn>; state: string }>;
  revokedUrls: string[];
  setRmsAmplitude: (amp: number) => void;
  restore: () => void;
}

function installMockAudioRecordingEnv(initialAmplitude = 0.08): MockAudioEnv {
  const origMediaDevices = navigator.mediaDevices;
  const origMediaRecorder = (globalThis as unknown as { MediaRecorder?: unknown }).MediaRecorder;
  const origAudioContext = (globalThis as unknown as { AudioContext?: unknown }).AudioContext;
  const origSpeechRec = (globalThis as unknown as { SpeechRecognition?: unknown }).SpeechRecognition;
  const origCreateObjectURL = URL.createObjectURL;
  const origRevokeObjectURL = URL.revokeObjectURL;

  let currentAmp = initialAmplitude;
  const tracks: Array<{ stop: ReturnType<typeof vi.fn> }> = [];
  const recorders: Array<{
    state: 'inactive' | 'recording' | 'paused';
    stopCalls: number;
    stop: () => void;
  }> = [];
  const speechRecs: FakeSpeechRec[] = [];
  const audioContexts: Array<{ close: ReturnType<typeof vi.fn>; state: string }> = [];
  const revokedUrls: string[] = [];

  class MockMediaRecorder {
    static isTypeSupported(mime: string): boolean {
      return mime === 'audio/webm;codecs=opus' || mime === 'audio/mp4';
    }
    public state: 'inactive' | 'recording' | 'paused' = 'inactive';
    public mimeType: string;
    public ondataavailable: ((ev: BlobEvent) => void) | null = null;
    public onstop: (() => void) | null = null;
    public onerror: ((ev: unknown) => void) | null = null;
    public stopCalls = 0;

    constructor(
      public stream: MediaStream,
      opts?: MediaRecorderOptions
    ) {
      this.mimeType = opts?.mimeType || 'audio/webm';
      recorders.push(this);
    }

    start(): void {
      this.state = 'recording';
    }

    stop(): void {
      this.stopCalls += 1;
      if (this.state === 'inactive') return;
      this.state = 'inactive';
      const chunk = new Blob(['fake-opus-payload'], { type: this.mimeType });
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

    constructor() {
      audioContexts.push(this);
    }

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
      return {
        connect: vi.fn(),
        disconnect: vi.fn(),
      };
    }

    createAnalyser() {
      return {
        fftSize: 1024,
        disconnect: vi.fn(),
        getFloatTimeDomainData: (buf: Float32Array) => {
          buf.fill(currentAmp);
        },
      };
    }
  }

  class MockSpeechRecognition implements FakeSpeechRec {
    public lang = 'en-US';
    public continuous = false;
    public interimResults = false;
    public onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null =
      null;
    public onerror: (() => void) | null = null;
    public start = vi.fn();
    public stop = vi.fn();
    public abort = vi.fn();

    constructor() {
      speechRecs.push(this);
    }

    emitTranscript(text: string): void {
      this.onresult?.({
        results: [[{ transcript: text }]],
      });
    }
  }

  const getUserMedia = vi.fn(async () => {
    const track = { stop: vi.fn() };
    tracks.push(track);
    return {
      getTracks: () => [track],
    } as unknown as MediaStream;
  });

  Object.defineProperty(navigator, 'mediaDevices', {
    value: { getUserMedia },
    configurable: true,
    writable: true,
  });
  Object.defineProperty(globalThis, 'MediaRecorder', {
    value: MockMediaRecorder,
    configurable: true,
    writable: true,
  });
  Object.defineProperty(globalThis, 'AudioContext', {
    value: MockAudioContext,
    configurable: true,
    writable: true,
  });
  Object.defineProperty(globalThis, 'SpeechRecognition', {
    value: MockSpeechRecognition,
    configurable: true,
    writable: true,
  });

  let seq = 0;
  URL.createObjectURL = vi.fn(() => `blob:v9-vad-${++seq}`);
  URL.revokeObjectURL = vi.fn((u: string) => {
    revokedUrls.push(u);
  });

  return {
    tracks,
    recorders,
    speechRecs,
    audioContexts,
    revokedUrls,
    setRmsAmplitude: (amp: number) => {
      currentAmp = amp;
    },
    restore: () => {
      Object.defineProperty(navigator, 'mediaDevices', {
        value: origMediaDevices,
        configurable: true,
        writable: true,
      });
      Object.defineProperty(globalThis, 'MediaRecorder', {
        value: origMediaRecorder,
        configurable: true,
        writable: true,
      });
      Object.defineProperty(globalThis, 'AudioContext', {
        value: origAudioContext,
        configurable: true,
        writable: true,
      });
      Object.defineProperty(globalThis, 'SpeechRecognition', {
        value: origSpeechRec,
        configurable: true,
        writable: true,
      });
      URL.createObjectURL = origCreateObjectURL;
      URL.revokeObjectURL = origRevokeObjectURL;
    },
  };
}

const SAMPLE_SPEAKING_TOPIC: SpeakingItem = {
  itemId: 'spk_vad_topic_1',
  module: 'speaking',
  part: 'part2_3',
  category: 'place',
  topicTag: 'environment',
  title: '一个安静的自然公园（Quiet Park）',
  linkedThemes: ['城市绿化'],
  cueCard: 'Describe a quiet park you enjoy visiting.',
  bullets: ['Where it is', 'When you go there'],
  sampleKeywords: 'botanical / unwind',
  hiddenStoryNotes: 'Sample notes',
  part3Questions: [
    { question: 'Why do cities need green parks?', angle_hint: 'Mental wellbeing' },
  ],
  collocations: [{ phrase: 'urban oasis', zh: '城市绿洲' }],
  tags: ['speaking'],
  contentHash: 'hash_vad_1',
};

describe('PR-1.5b — Local WebAudio RMS VAD & Unified useAudioRecorder Consolidation', () => {
  let host: HTMLDivElement;
  let root: Root | null = null;
  let envCleanup: (() => void) | null = null;

  beforeEach(async () => {
    (globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    await db.speakingTakes.clear();
    await db.audioBlobs.clear();
    await db.speakingItems.clear();
    await db.timeMachineSnapshots.clear();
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
    if (envCleanup) {
      envCleanup();
      envCleanup = null;
    }
    host.remove();
    vi.restoreAllMocks();
  });

  it('1) Accurately detects 90s pure silence with voicedRatio === 0', () => {
    const silence90sFrames = new Float32Array(1800).fill(0); // 1800 * 50ms = 90,000ms = 90s
    const vad = computeVadFromRmsFrames(silence90sFrames, 50);
    expect(vad.totalDurationSec).toBe(90);
    expect(vad.voicedDurationSec).toBe(0);
    expect(vad.voicedRatio).toBe(0);
    expect(vad.pauseCountOver350Ms).toBe(1);
    expect(vad.maxPauseMs).toBe(90000);

    // Sub-noise-floor ambient hiss (0.002 < 0.015) is also treated as silence
    const quietHissFrames = new Float32Array(1800).fill(0.002);
    expect(computeVadFromRmsFrames(quietHissFrames, 50).voicedRatio).toBe(0);
  });

  it('2) Counts speech bursts and >350ms pauses deterministically while ignoring <=350ms micro-gaps', () => {
    expect(computeTimeDomainRms(new Float32Array([0, 0, 0, 0]))).toBe(0);
    expect(computeTimeDomainRms(new Float32Array([0.1, -0.1, 0.1, -0.1]))).toBeCloseTo(0.1, 5);

    const frames: number[] = [
      ...new Array<number>(20).fill(0.08), // 1000ms voiced
      ...new Array<number>(10).fill(0.002), // 500ms pause (>350ms -> #1)
      ...new Array<number>(20).fill(0.07), // 1000ms voiced
      ...new Array<number>(5).fill(0.001), // 250ms micro-gap (<=350ms -> ignored)
      ...new Array<number>(20).fill(0.09), // 1000ms voiced
      ...new Array<number>(7).fill(0.001), // 350ms exact boundary (not >350ms -> ignored)
      ...new Array<number>(10).fill(0.08), // 500ms voiced
      ...new Array<number>(24).fill(0.001), // 1200ms long pause (>350ms -> #2, maxPauseMs = 1200)
      ...new Array<number>(10).fill(0.08), // 500ms voiced
    ];

    const vad = computeVadFromRmsFrames(frames, 50);
    expect(vad.totalDurationSec).toBe(6.3);
    expect(vad.voicedDurationSec).toBe(4);
    expect(vad.voicedRatio).toBeCloseTo(4 / 6.3, 3);
    expect(vad.pauseCountOver350Ms).toBe(2);
    expect(vad.maxPauseMs).toBe(1200);
  });

  it('3) Guarantees immediate mic track.stop(), SpeechRecognition stop, and AudioContext.close() on unmount, and persists vadMetrics in SpeakingView & Fluency432Modal', async () => {
    const env = installMockAudioRecordingEnv(0.09);
    envCleanup = env.restore;

    const RecorderHarness: React.FC = () => {
      const rec = useAudioRecorder({ enableSpeechRecognition: true, maxSeconds: 60 });
      return React.createElement(
        'button',
        {
          type: 'button',
          'data-test-start': 'true',
          onClick: () => void rec.startRecording(),
        },
        rec.isRecording ? 'rec' : 'idle'
      );
    };

    root = createRoot(host);
    await act(async () => {
      root!.render(React.createElement(RecorderHarness));
    });

    await act(async () => {
      host.querySelector<HTMLButtonElement>('[data-test-start="true"]')!.click();
    });
    await flushUi(2);

    expect(env.tracks).toHaveLength(1);
    expect(env.tracks[0].stop).not.toHaveBeenCalled();
    expect(env.speechRecs).toHaveLength(1);
    expect(env.audioContexts).toHaveLength(1);

    // Unmount mid-recording -> MUST immediately release mic track, SpeechRecognition, and AudioContext!
    await act(async () => {
      root!.unmount();
    });
    root = null;

    expect(env.tracks[0].stop).toHaveBeenCalledTimes(1);
    expect(
      env.speechRecs[0].abort.mock.calls.length + env.speechRecs[0].stop.mock.calls.length
    ).toBeGreaterThanOrEqual(1);
    expect(env.audioContexts[0].close).toHaveBeenCalledTimes(1);

    // Verify SpeakingView & Fluency432Modal persist vadMetrics onto SpeakingTakeRecord
    await db.speakingItems.put(SAMPLE_SPEAKING_TOPIC);
    root = createRoot(host);
    await act(async () => {
      root!.render(
        React.createElement(Fluency432Modal, {
          topic: SAMPLE_SPEAKING_TOPIC,
          existingTakes: [],
          onNotify: () => {},
        })
      );
    });
    await flushUi(3);

    const startR1Btn = Array.from(host.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('开始第 1 轮')
    );
    expect(startR1Btn).toBeDefined();
    await act(async () => {
      startR1Btn!.click();
    });
    await flushUi(3);

    const stopR1Btn = Array.from(host.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('停止保存')
    );
    expect(stopR1Btn).toBeDefined();
    await act(async () => {
      stopR1Btn!.click();
    });
    await flushUi(4);

    const saved432 = await db.speakingTakes.toArray();
    expect(saved432).toHaveLength(1);
    expect(saved432[0].vadMetrics).toBeDefined();
    expect(saved432[0].vadMetrics!.voicedRatio).toBeGreaterThan(0.9);

    // Also test SpeakingView studio slot recording persists vadMetrics
    await db.speakingTakes.clear();
    await db.audioBlobs.clear();
    await act(async () => {
      root!.render(React.createElement(SpeakingView, { onNotify: () => {} }));
    });
    await flushUi(4);

    const goRecordStageBtn = Array.from(host.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('连续三段录音')
    );
    await act(async () => {
      goRecordStageBtn?.click();
    });
    await flushUi(2);

    const slotStartBtn = Array.from(host.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('开始录音')
    );
    expect(slotStartBtn).toBeDefined();
    await act(async () => {
      slotStartBtn!.click();
    });
    await flushUi(3);

    const slotStopBtn = Array.from(host.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('停止保存')
    );
    expect(slotStopBtn).toBeDefined();
    await act(async () => {
      slotStopBtn!.click();
    });
    await flushUi(4);

    const savedStudioTakes = await db.speakingTakes.toArray();
    expect(savedStudioTakes).toHaveLength(1);
    expect(savedStudioTakes[0].vadMetrics).toBeDefined();
    expect(savedStudioTakes[0].vadMetrics!.voicedRatio).toBeGreaterThan(0.9);
  });

  it('4) ShadowDrill uses pure in-memory transient playback with ZERO IndexedDB writes', async () => {
    const env = installMockAudioRecordingEnv(0.07);
    envCleanup = env.restore;

    let nowMs = 1_000_000;
    vi.spyOn(Date, 'now').mockImplementation(() => nowMs);
    const onResult = vi.fn();

    root = createRoot(host);
    await act(async () => {
      root!.render(
        React.createElement(ShadowDrill, {
          lessonId: 'L_vad_shadow',
          drillIndex: 0,
          drill: {
            kind: 'speaking_short_shadow',
            zhIdea: '公共交通既省钱又能缓解拥堵。',
            shortSentences: [
              { en: 'Public transport saves money and eases city traffic.', zh: '公共交通省钱又缓堵。' },
            ],
          },
          onResult,
        })
      );
    });
    await flushUi(2);

    const recBtn = Array.from(host.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('不看稿跟读录')
    );
    expect(recBtn).toBeDefined();
    await act(async () => {
      recBtn!.click();
    });
    await flushUi(2);

    nowMs += 5000; // 5s recording > minRequiredSec
    const stopBtn = Array.from(host.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('停止录音')
    );
    expect(stopBtn).toBeDefined();
    await act(async () => {
      stopBtn!.click();
    });
    await flushUi(3);

    expect(onResult).toHaveBeenCalledWith(
      expect.objectContaining({ correct: true, attempts: 1 })
    );
    expect(host.querySelector('audio')?.getAttribute('src')).toContain('blob:v9-vad-');

    // CRITICAL: Zero writes to IndexedDB speakingTakes or audioBlobs!
    expect(await db.speakingTakes.count()).toBe(0);
    expect(await db.audioBlobs.count()).toBe(0);
  });

  it('5) TimeMachinePanel preserves recognized speech via draftTextRef and persists audio ONLY on snapshot seal', async () => {
    const env = installMockAudioRecordingEnv(0.08);
    envCleanup = env.restore;

    let nowMs = 2_000_000;
    vi.spyOn(Date, 'now').mockImplementation(() => nowMs);

    root = createRoot(host);
    await act(async () => {
      root!.render(React.createElement(TimeMachinePanel, { onNotify: () => {} }));
    });
    await flushUi(3);

    const openBareSpeakBtn = Array.from(host.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('裸说')
    );
    expect(openBareSpeakBtn).toBeDefined();
    await act(async () => {
      openBareSpeakBtn!.click();
    });
    await flushUi(2);

    // Record once, emit transcript, stop, then CANCEL -> must write ZERO takes/blobs to IndexedDB!
    const startSpeakBtn = Array.from(host.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('开始 2 分钟原声裸说')
    );
    await act(async () => {
      startSpeakBtn!.click();
    });
    await flushUi(2);

    const sr1 = env.speechRecs[env.speechRecs.length - 1];
    await act(async () => {
      sr1.emitTranscript(
        'Unsealed trial speech transcript that should never be stored when cancelled.'
      );
    });
    nowMs += 8000;
    const stopSpeakBtn = Array.from(host.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('停止裸说录音')
    );
    await act(async () => {
      stopSpeakBtn!.click();
    });
    await flushUi(3);

    // Unsealed take MUST NOT touch IndexedDB yet!
    expect(await db.speakingTakes.count()).toBe(0);
    expect(await db.audioBlobs.count()).toBe(0);

    const cancelBtn = Array.from(host.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === '取消'
    );
    await act(async () => {
      cancelBtn!.click();
    });
    await flushUi(2);
    expect(await db.speakingTakes.count()).toBe(0);
    expect(await db.audioBlobs.count()).toBe(0);

    // Now start bare speaking again, emit speech recognition right before stopping, and SEAL snapshot!
    const openBareSpeakBtn2 = Array.from(host.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('裸说')
    );
    await act(async () => {
      openBareSpeakBtn2!.click();
    });
    await flushUi(2);

    const startSpeakBtn2 = Array.from(host.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('开始 2 分钟原声裸说')
    );
    await act(async () => {
      startSpeakBtn2!.click();
    });
    await flushUi(2);

    const recognizedSpeech =
      'Over the past month my spoken English fluency has improved steadily because I retell articles every morning.';
    const sr2 = env.speechRecs[env.speechRecs.length - 1];
    nowMs += 15000;
    await act(async () => {
      sr2.emitTranscript(recognizedSpeech);
      const stopBtn2 = Array.from(host.querySelectorAll('button')).find((b) =>
        b.textContent?.includes('停止裸说录音')
      );
      stopBtn2!.click();
    });
    await flushUi(3);

    // Still 0 in DB until user clicks "封存本次时光机快照"
    expect(await db.speakingTakes.count()).toBe(0);
    expect(await db.audioBlobs.count()).toBe(0);

    const sealBtn = Array.from(host.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('封存本次时光机快照')
    );
    expect(sealBtn).toBeDefined();
    await act(async () => {
      sealBtn!.click();
    });
    await flushUi(4);

    const snaps = await db.timeMachineSnapshots.toArray();
    expect(snaps).toHaveLength(1);
    expect(snaps[0].rawText).toBe(recognizedSpeech);
    expect(snaps[0].audioTakeId).toBeTruthy();

    const takes = await db.speakingTakes.toArray();
    const blobs = await db.audioBlobs.toArray();
    expect(takes).toHaveLength(1);
    expect(blobs).toHaveLength(1);
    expect(takes[0].takeId).toBe(snaps[0].audioTakeId);
    expect(takes[0].pinned).toBe(true);
    expect(takes[0].transcript).toBe(recognizedSpeech);
    expect(takes[0].vadMetrics).toBeDefined();
    expect(takes[0].vadMetrics!.voicedRatio).toBeGreaterThan(0.9);
  });
});
