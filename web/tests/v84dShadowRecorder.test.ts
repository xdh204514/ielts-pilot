// @vitest-environment happy-dom
import fs from 'node:fs';
import path from 'node:path';
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { InlineShadowRecorder } from '../src/components/InlineShadowRecorder';
import { db, getStudyDayKey } from '../src/db/db';
import * as audioEngine from '../src/engine/audioEngine';
import {
  NO_MIC_DEGRADED_MESSAGE,
  detectPreferredRecorderMime,
} from '../src/engine/useAudioRecorder';
import * as wordLookup from '../src/engine/wordLookup';
import { FamilyAlbumStage } from '../src/features/fausa/FamilyAlbumStage';
import type { FausaAct, FausaEpisode } from '../src/features/fausa/types';
import { SentenceBuilderView } from '../src/features/foundation/SentenceBuilderView';
import { V8SentenceBuilderPackSchema, type V8SentenceBuilderPack } from '../src/types/v8';

const V8_DIR = path.resolve(__dirname, '../public/packs/v8');

function readSentenceBuilderPack(): V8SentenceBuilderPack {
  const raw = JSON.parse(fs.readFileSync(path.join(V8_DIR, 'sentence_builder.json'), 'utf-8'));
  return V8SentenceBuilderPackSchema.parse(raw);
}

async function flushUi(rounds = 4): Promise<void> {
  for (let i = 0; i < rounds; i++) {
    await act(async () => {
      await new Promise((r) => setTimeout(r, 20));
    });
  }
}

interface MockTrack {
  stop: ReturnType<typeof vi.fn>;
}

interface MockRecorderControls {
  instances: FakeMediaRecorder[];
  tracks: MockTrack[];
  createdUrls: string[];
  revokedUrls: string[];
  getUserMedia: ReturnType<typeof vi.fn>;
  restore: () => void;
}

class FakeMediaRecorder {
  static supportedMimes = new Set<string>(['audio/webm;codecs=opus', 'audio/mp4']);
  static isTypeSupported(mime: string): boolean {
    return FakeMediaRecorder.supportedMimes.has(mime);
  }

  public state: 'inactive' | 'recording' | 'paused' = 'inactive';
  public mimeType: string;
  public ondataavailable: ((ev: BlobEvent) => void) | null = null;
  public onstop: (() => void) | null = null;
  public onerror: (() => void) | null = null;
  public startCalls = 0;
  public stopCalls = 0;

  constructor(
    public stream: MediaStream,
    options?: MediaRecorderOptions
  ) {
    this.mimeType = options?.mimeType || 'audio/webm';
  }

  start(): void {
    this.startCalls += 1;
    this.state = 'recording';
  }

  stop(): void {
    this.stopCalls += 1;
    if (this.state === 'inactive') return;
    this.state = 'inactive';
    const chunk = new Blob(['fake-audio-bytes'], { type: this.mimeType || 'audio/webm' });
    this.ondataavailable?.({ data: chunk } as BlobEvent);
    this.onstop?.();
  }
}

function installMockMediaRecorderEnv(options?: {
  supportedMimes?: string[];
  rejectGetUserMedia?: Error;
}): MockRecorderControls {
  const origMediaDevices = navigator.mediaDevices;
  const origMediaRecorder = (globalThis as unknown as { MediaRecorder?: unknown }).MediaRecorder;
  const origCreateObjectURL = URL.createObjectURL;
  const origRevokeObjectURL = URL.revokeObjectURL;

  const instances: FakeMediaRecorder[] = [];
  const tracks: MockTrack[] = [];
  const createdUrls: string[] = [];
  const revokedUrls: string[] = [];

  FakeMediaRecorder.supportedMimes = new Set(
    options?.supportedMimes ?? ['audio/webm;codecs=opus', 'audio/mp4']
  );

  class TrackedMediaRecorder extends FakeMediaRecorder {
    constructor(stream: MediaStream, opts?: MediaRecorderOptions) {
      super(stream, opts);
      instances.push(this);
    }
  }

  const getUserMedia = vi.fn(async () => {
    if (options?.rejectGetUserMedia) {
      throw options.rejectGetUserMedia;
    }
    const track: MockTrack = { stop: vi.fn() };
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
    value: TrackedMediaRecorder,
    configurable: true,
    writable: true,
  });

  let urlSeq = 0;
  URL.createObjectURL = vi.fn(() => {
    urlSeq += 1;
    const url = `blob:shadow-take-${urlSeq}`;
    createdUrls.push(url);
    return url;
  });
  URL.revokeObjectURL = vi.fn((url: string) => {
    revokedUrls.push(url);
  });

  return {
    instances,
    tracks,
    createdUrls,
    revokedUrls,
    getUserMedia,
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
      URL.createObjectURL = origCreateObjectURL;
      URL.revokeObjectURL = origRevokeObjectURL;
    },
  };
}

const SAMPLE_ACT_1: FausaAct = {
  actId: 'e01_a1',
  actIndex: 1,
  label: 'Act I',
  audioFile: 'e01_a1.mp3',
  lines: [
    {
      en: 'I recommend you suggest a better schedule.',
      cn: '我建议你提一个更好的日程安排。',
      start: 12.8,
      end: 16.0,
    },
    {
      en: "I'm a photographer.",
      cn: '我是一名摄影师。',
      start: 16.22,
      end: 18.0,
    },
  ],
};

const SAMPLE_ACT_2: FausaAct = {
  actId: 'e01_a2',
  actIndex: 2,
  label: 'Act II',
  audioFile: 'e01_a2.mp3',
  lines: [
    {
      en: 'Good morning everyone.',
      cn: '大家早上好。',
      start: 1.0,
      end: 3.0,
    },
  ],
};

const SAMPLE_EPISODE: FausaEpisode = {
  id: 1,
  title: '46 Linden Street',
  titleCn: '林登大街46号',
  acts: [SAMPLE_ACT_1, SAMPLE_ACT_2],
};

describe('V8.4d — Pure In-Memory Safari-Safe Single-Sentence Shadow Recorder', () => {
  let host: HTMLDivElement;
  let root: Root | null = null;
  let mockCleanup: (() => void) | null = null;

  beforeEach(async () => {
    (globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    await db.speakingTakes.clear();
    await db.dailyActivity.clear();
    await db.itemProgress.clear();
    await db.fsrsCards.clear();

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
    if (mockCleanup) {
      mockCleanup();
      mockCleanup = null;
    }
    host.remove();
    vi.restoreAllMocks();
  });

  it('1) Detects MIME in Safari-verified order: opus webm -> mp4 -> default', () => {
    const mock = installMockMediaRecorderEnv({
      supportedMimes: ['audio/webm;codecs=opus', 'audio/mp4'],
    });
    mockCleanup = mock.restore;
    expect(detectPreferredRecorderMime()).toBe('audio/webm;codecs=opus');

    FakeMediaRecorder.supportedMimes = new Set(['audio/mp4']);
    expect(detectPreferredRecorderMime()).toBe('audio/mp4');

    FakeMediaRecorder.supportedMimes = new Set();
    expect(detectPreferredRecorderMime()).toBe('');
  });

  it('2) Degrades gracefully in happy-dom without microphone API and when permission is denied', async () => {
    const origMediaDevices = navigator.mediaDevices;
    const origMediaRecorder = (globalThis as unknown as { MediaRecorder?: unknown }).MediaRecorder;
    Object.defineProperty(navigator, 'mediaDevices', {
      value: undefined,
      configurable: true,
      writable: true,
    });
    Object.defineProperty(globalThis, 'MediaRecorder', {
      value: undefined,
      configurable: true,
      writable: true,
    });
    mockCleanup = () => {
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
    };

    vi.spyOn(wordLookup, 'lookupWordSyllables').mockResolvedValue(null);
    const onPlayRef = vi.fn();

    root = createRoot(host);
    await act(async () => {
      root!.render(
        React.createElement(InlineShadowRecorder, {
          itemKey: 'no-mic-1',
          referenceText: 'Excuse me.',
          onPlayReference: onPlayRef,
        })
      );
    });
    await flushUi(2);

    expect(host.querySelector('[data-shadow-degraded="true"]')?.textContent).toContain(
      NO_MIC_DEGRADED_MESSAGE
    );
    expect(host.querySelector('[data-shadow-btn="start-record"]')).toBeNull();

    const playRefBtn = host.querySelector<HTMLButtonElement>('[data-shadow-btn="play-ref"]');
    expect(playRefBtn).not.toBeNull();
    await act(async () => {
      playRefBtn!.click();
    });
    expect(onPlayRef).toHaveBeenCalledTimes(1);

    // Also verify permission denied rejects cleanly without throwing
    mockCleanup();
    mockCleanup = null;

    const deniedMock = installMockMediaRecorderEnv({
      rejectGetUserMedia: new Error('Permission denied'),
    });
    mockCleanup = deniedMock.restore;

    await act(async () => {
      root!.unmount();
    });
    root = createRoot(host);
    await act(async () => {
      root!.render(
        React.createElement(InlineShadowRecorder, {
          itemKey: 'denied-1',
          referenceText: 'Excuse me.',
          onPlayReference: onPlayRef,
        })
      );
    });
    await flushUi(2);

    const startBtn = host.querySelector<HTMLButtonElement>('[data-shadow-btn="start-record"]');
    expect(startBtn).not.toBeNull();
    await act(async () => {
      startBtn!.click();
    });
    await flushUi(2);

    expect(host.querySelector('[data-shadow-degraded="true"]')?.textContent).toContain(
      NO_MIC_DEGRADED_MESSAGE
    );
  });

  it('3) Full mock MediaRecorder record/playback, stress targets, zero async onEnded chaining, and zero speakingTakes writes', async () => {
    const mock = installMockMediaRecorderEnv({
      supportedMimes: ['audio/webm;codecs=opus', 'audio/mp4'],
    });
    mockCleanup = mock.restore;

    const stopAllSpy = vi.spyOn(audioEngine, 'stopAllAudio');
    vi.spyOn(wordLookup, 'lookupWordSyllables').mockImplementation(async (tok) => {
      const lower = tok.toLowerCase();
      if (lower === 'recommend') return 'rec·om·MEND';
      if (lower === 'suggest') return 'sug·GEST';
      if (lower === 'schedule') return 'SCHED·ule';
      return null;
    });

    const playSpy = vi
      .spyOn(HTMLMediaElement.prototype, 'play')
      .mockImplementation(() => Promise.resolve());
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});

    const onPlayRef = vi.fn();
    const onRecorded = vi.fn();

    root = createRoot(host);
    await act(async () => {
      root!.render(
        React.createElement(InlineShadowRecorder, {
          itemKey: 'rec-1',
          referenceText: 'I recommend you suggest a better schedule.',
          focusTip: '核心骨架：recommend + clause',
          onPlayReference: onPlayRef,
          onRecorded,
        })
      );
    });
    await flushUi(3);

    // Real data-driven stress targets extracted via lookupWordSyllables
    const targetNodes = Array.from(host.querySelectorAll('[data-shadow-stress-target="true"]')).map(
      (n) => n.textContent
    );
    expect(targetNodes).toEqual(['rec·om·MEND', 'sug·GEST', 'SCHED·ule']);
    expect(host.textContent).toContain('核心骨架：recommend + clause');

    // Start recording
    const startBtn = host.querySelector<HTMLButtonElement>('[data-shadow-btn="start-record"]');
    expect(startBtn).not.toBeNull();
    await act(async () => {
      startBtn!.click();
    });
    await flushUi(2);

    expect(stopAllSpy).toHaveBeenCalled();
    expect(mock.getUserMedia).toHaveBeenCalledWith({ audio: true });
    expect(mock.instances).toHaveLength(1);
    expect(mock.instances[0].mimeType).toBe('audio/webm;codecs=opus');
    expect(host.querySelector('[data-shadow-btn="stop-record"]')?.textContent).toContain('⏹ 停止');

    // Stop recording
    const stopBtn = host.querySelector<HTMLButtonElement>('[data-shadow-btn="stop-record"]');
    await act(async () => {
      stopBtn!.click();
    });
    await flushUi(2);

    expect(mock.tracks[0].stop).toHaveBeenCalledTimes(1);
    expect(mock.createdUrls).toEqual(['blob:shadow-take-1']);
    expect(onRecorded).toHaveBeenCalledTimes(1);
    // Strict isolation: NEVER write to IndexedDB speakingTakes
    expect(await db.speakingTakes.count()).toBe(0);

    // Step 3: side-by-side dual buttons
    const replayRefBtn = host.querySelector<HTMLButtonElement>('[data-shadow-btn="replay-ref"]');
    const playTakeBtn = host.querySelector<HTMLButtonElement>('[data-shadow-btn="play-take"]');
    expect(replayRefBtn?.textContent).toContain('🔊 再听原声');
    expect(playTakeBtn?.textContent).toContain('▶️ 听我的跟读');

    // Synchronous user-gesture playback of recorded take
    playSpy.mockClear();
    await act(async () => {
      playTakeBtn!.click();
    });
    expect(playSpy).toHaveBeenCalledTimes(1);

    // Dispatching `ended` on user audio MUST NOT auto-chain reference audio
    const takeAudio = host.querySelector<HTMLAudioElement>('audio');
    expect(takeAudio).not.toBeNull();
    await act(async () => {
      takeAudio!.dispatchEvent(new Event('ended'));
    });
    expect(onPlayRef).not.toHaveBeenCalled();

    // Clicking "再听原声" synchronously invokes onPlayReference
    await act(async () => {
      replayRefBtn!.click();
    });
    expect(onPlayRef).toHaveBeenCalledTimes(1);
  });

  it('4) Stops recorder, releases media tracks, and revokes ObjectURL on itemKey change, maxSeconds auto-stop, and unmount', async () => {
    vi.useFakeTimers();
    const mock = installMockMediaRecorderEnv();
    mockCleanup = mock.restore;

    vi.spyOn(wordLookup, 'lookupWordSyllables').mockResolvedValue(null);

    root = createRoot(host);
    await act(async () => {
      root!.render(
        React.createElement(InlineShadowRecorder, {
          itemKey: 'item-A',
          referenceText: 'First sentence.',
          onPlayReference: vi.fn(),
          maxSeconds: 2,
        })
      );
    });

    // Start recording and verify maxSeconds (2s) auto-stop
    const startBtn = host.querySelector<HTMLButtonElement>('[data-shadow-btn="start-record"]');
    await act(async () => {
      startBtn!.click();
      await Promise.resolve();
    });
    expect(mock.instances[0].state).toBe('recording');

    await act(async () => {
      vi.advanceTimersByTime(2100);
    });
    expect(mock.instances[0].stopCalls).toBe(1);
    expect(mock.tracks[0].stop).toHaveBeenCalled();
    expect(mock.createdUrls).toEqual(['blob:shadow-take-1']);

    // Start a second recording (re-record) and switch itemKey mid-recording
    const rerecordBtn = host.querySelector<HTMLButtonElement>('[data-shadow-btn="rerecord"]');
    await act(async () => {
      rerecordBtn!.click();
      await Promise.resolve();
    });
    expect(mock.instances).toHaveLength(2);
    expect(mock.instances[1].state).toBe('recording');

    await act(async () => {
      root!.render(
        React.createElement(InlineShadowRecorder, {
          itemKey: 'item-B',
          referenceText: 'Second sentence.',
          onPlayReference: vi.fn(),
          maxSeconds: 20,
        })
      );
    });

    // Mid-recording switch must stop recorder + stop stream tracks + schedule revoke for blob:shadow-take-1
    expect(mock.instances[1].stopCalls).toBe(1);
    expect(mock.tracks[1].stop).toHaveBeenCalledTimes(1);
    await act(async () => {
      vi.advanceTimersByTime(1100);
    });
    expect(mock.revokedUrls).toContain('blob:shadow-take-1');

    // Now record on item-B, finish take (blob:shadow-take-2), start another recording, and UNMOUNT
    const startBtnB = host.querySelector<HTMLButtonElement>('[data-shadow-btn="start-record"]');
    await act(async () => {
      startBtnB!.click();
      await Promise.resolve();
    });
    const stopBtnB = host.querySelector<HTMLButtonElement>('[data-shadow-btn="stop-record"]');
    await act(async () => {
      stopBtnB!.click();
    });
    expect(mock.createdUrls).toContain('blob:shadow-take-2');

    const rerecordBtnB = host.querySelector<HTMLButtonElement>('[data-shadow-btn="rerecord"]');
    await act(async () => {
      rerecordBtnB!.click();
      await Promise.resolve();
    });
    const activeRecorderBeforeUnmount = mock.instances[mock.instances.length - 1];
    const activeTrackBeforeUnmount = mock.tracks[mock.tracks.length - 1];
    expect(activeRecorderBeforeUnmount.state).toBe('recording');

    await act(async () => {
      root!.unmount();
    });
    root = null;

    expect(activeRecorderBeforeUnmount.stopCalls).toBe(1);
    expect(activeTrackBeforeUnmount.stop).toHaveBeenCalledTimes(1);
    await act(async () => {
      vi.advanceTimersByTime(1100);
    });
    expect(mock.revokedUrls).toContain('blob:shadow-take-2');
  });

  it('5) FamilyAlbumStage locks active line while shadowing, auto-pauses single segment at end+0.06s without destroying blob, and cleans up on act switch', async () => {
    const mock = installMockMediaRecorderEnv();
    mockCleanup = mock.restore;

    vi.spyOn(wordLookup, 'lookupWordSyllables').mockResolvedValue('rec·om·MEND');

    const pauseSpy = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(function (
      this: HTMLMediaElement
    ) {
      Object.defineProperty(this, 'paused', { value: true, configurable: true });
      this.dispatchEvent(new Event('pause'));
    });
    const playSpy = vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(function (
      this: HTMLMediaElement
    ) {
      Object.defineProperty(this, 'paused', { value: false, configurable: true });
      this.dispatchEvent(new Event('play'));
      return Promise.resolve();
    });

    const onActiveLineChange = vi.fn();

    const renderStage = (actData: FausaAct) =>
      React.createElement(FamilyAlbumStage, {
        episode: SAMPLE_EPISODE,
        act: actData,
        initialLineIndex: 0,
        isCompleted: false,
        subtitleMode: 'bilingual',
        playbackRate: 1.0,
        hasPrevAct: false,
        hasNextAct: true,
        onToggleCompleted: vi.fn(),
        onSubtitleModeChange: vi.fn(),
        onPlaybackRateChange: vi.fn(),
        onActiveLineChange,
        onPrevAct: vi.fn(),
        onNextAct: vi.fn(),
      });

    root = createRoot(host);
    await act(async () => {
      root!.render(renderStage(SAMPLE_ACT_1));
    });
    await flushUi(3);

    // Active line 0 shows "🎙️ 跟读本句"; line 1 does not
    const toggle0 = host.querySelector<HTMLButtonElement>('[data-fausa-shadow-toggle="0"]');
    expect(toggle0?.textContent).toContain('跟读本句');
    expect(host.querySelector('[data-fausa-shadow-toggle="1"]')).toBeNull();

    // Open shadowing on line 0 (lazyWithRetry loads InlineShadowRecorder)
    await act(async () => {
      toggle0!.click();
    });
    await flushUi(6);

    expect(host.querySelector('[data-fausa-shadow-panel="0"]')).not.toBeNull();
    expect(host.querySelector('[data-inline-shadow-recorder="true"]')).not.toBeNull();

    // Record a take on line 0
    const startBtn = host.querySelector<HTMLButtonElement>('[data-shadow-btn="start-record"]');
    await act(async () => {
      startBtn!.click();
    });
    await flushUi(2);
    const stopBtn = host.querySelector<HTMLButtonElement>('[data-shadow-btn="stop-record"]');
    await act(async () => {
      stopBtn!.click();
    });
    await flushUi(2);
    expect(host.querySelector('[data-shadow-btn="play-take"]')).not.toBeNull();

    // Play reference single segment via "🔊 再听原声"
    pauseSpy.mockClear();
    playSpy.mockClear();
    const replayRefBtn = host.querySelector<HTMLButtonElement>('[data-shadow-btn="replay-ref"]');
    await act(async () => {
      replayRefBtn!.click();
    });
    await flushUi(1);

    const fausaAudio = host.querySelector<HTMLAudioElement>('audio[preload="metadata"]');
    expect(fausaAudio).not.toBeNull();
    expect(playSpy).toHaveBeenCalled();
    expect(fausaAudio!.currentTime).toBeCloseTo(12.76, 1);

    // Advance playback past line 0 end + 0.06s (16.06s) into line 1's window (16.30s)
    await act(async () => {
      fausaAudio!.currentTime = 16.3;
      fausaAudio!.dispatchEvent(new Event('timeupdate'));
    });
    await flushUi(6);

    // Single segment auto-paused; active line locked; recording blob & panel NOT destroyed!
    expect(pauseSpy).toHaveBeenCalled();
    expect(onActiveLineChange).not.toHaveBeenCalledWith(1);
    expect(host.querySelector('[data-fausa-shadow-panel="0"]')).not.toBeNull();
    expect(host.querySelector('[data-shadow-btn="play-take"]')).not.toBeNull();

    // Switch act -> shadow panel closes and ObjectURL is revoked cleanly
    vi.useFakeTimers();
    await act(async () => {
      root!.render(renderStage(SAMPLE_ACT_2));
    });
    expect(host.querySelector('[data-inline-shadow-recorder="true"]')).toBeNull();
    await act(async () => {
      vi.advanceTimersByTime(1100);
    });
    expect(mock.revokedUrls).toContain('blob:shadow-take-1');
  });

  it('6) SentenceBuilderView strictly hides InlineShadowRecorder & reference text before submit, reveals collapsed button after submit, logs outputCount, and cleans up on item switch', async () => {
    const mock = installMockMediaRecorderEnv();
    mockCleanup = mock.restore;

    vi.spyOn(wordLookup, 'lookupWordSyllables').mockResolvedValue('pro·VIDE');
    const sbPack = readSentenceBuilderPack();
    const firstItem = sbPack.items.find((it) => it.groupId === sbPack.groups[0].groupId)!;

    root = createRoot(host);
    await act(async () => {
      root!.render(
        React.createElement(SentenceBuilderView, {
          initialPack: sbPack,
          initialGroupId: sbPack.groups[0].groupId,
        })
      );
    });
    await flushUi(3);

    // STRICT ANTI-SPOILER BEFORE SUBMISSION: zero InlineShadowRecorder, zero toggle, zero reference sentences
    expect(host.querySelector('[data-inline-shadow-recorder="true"]')).toBeNull();
    expect(host.querySelector('[data-sb-shadow-toggle="true"]')).toBeNull();
    expect(host.querySelector('[data-sb-shadow-section="true"]')).toBeNull();
    expect(host.textContent).not.toContain(firstItem.naturalRef);
    expect(host.textContent).not.toContain(firstItem.formalRef);

    // Submit answer via "直接看双版参考" button
    const revealBtn = Array.from(host.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('直接看双版参考')
    );
    expect(revealBtn).toBeDefined();
    await act(async () => {
      revealBtn!.click();
    });
    await flushUi(3);

    const beforeShadowActivity = await db.dailyActivity.get(getStudyDayKey());
    const outputCountAfterSubmit = beforeShadowActivity?.outputCount ?? 0;

    // Post-submission: toggle button appears, recorder remains collapsed by default
    const shadowToggle = host.querySelector<HTMLButtonElement>('[data-sb-shadow-toggle="true"]');
    expect(shadowToggle?.textContent).toContain('顺手跟读一遍');
    expect(host.querySelector('[data-inline-shadow-recorder="true"]')).toBeNull();

    // Expand shadowing bar
    await act(async () => {
      shadowToggle!.click();
    });
    await flushUi(6);

    const recorderEl = host.querySelector('[data-inline-shadow-recorder="true"]');
    expect(recorderEl).not.toBeNull();
    expect(recorderEl?.textContent).toContain(`核心骨架：${firstItem.keySkeleton}`);

    // Record a take -> outputCount increments non-blockingly, speakingTakes stays 0
    const startBtn = host.querySelector<HTMLButtonElement>('[data-shadow-btn="start-record"]');
    await act(async () => {
      startBtn!.click();
    });
    await flushUi(2);
    const stopBtn = host.querySelector<HTMLButtonElement>('[data-shadow-btn="stop-record"]');
    await act(async () => {
      stopBtn!.click();
    });
    await flushUi(4);

    const afterShadowActivity = await db.dailyActivity.get(getStudyDayKey());
    expect(afterShadowActivity?.outputCount).toBe(outputCountAfterSubmit + 1);
    expect(await db.speakingTakes.count()).toBe(0);

    // Switch to next sentence (item #2) -> collapses recorder, hides ref again, revokes temp ObjectURL
    vi.useFakeTimers();
    const item2Btn = Array.from(host.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === '2'
    );
    expect(item2Btn).toBeDefined();
    await act(async () => {
      item2Btn!.click();
    });

    expect(host.querySelector('[data-inline-shadow-recorder="true"]')).toBeNull();
    expect(host.querySelector('[data-sb-shadow-toggle="true"]')).toBeNull();
    await act(async () => {
      vi.advanceTimersByTime(1100);
    });
    expect(mock.revokedUrls).toContain('blob:shadow-take-1');
  });
});
