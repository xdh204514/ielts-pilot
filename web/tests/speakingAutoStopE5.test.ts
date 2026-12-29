import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { db } from '../src/db/db';
import {
  saveSpeakingTakeWithRetention,
  startRecordingCountdown,
} from '../src/features/speaking/speakingTimer';

describe('E4 & E5 Speaking Auto-Stop Timer and Multi-Take Retention', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('E5: enters warning state in final 10s and automatically calls stop() at maxSec', () => {
    let fakeNow = 1_700_000_000_000;
    const ticks: Array<{ elapsedSec: number; remainingSec: number; isWarning: boolean }> = [];
    const onAutoStop = vi.fn();

    startRecordingCountdown({
      maxSec: 45,
      tickMs: 500,
      warningLeadSec: 10,
      now: () => fakeNow,
      onTick: (st) => ticks.push(st),
      onAutoStop,
    });

    // Advance 34 seconds -> not yet in last-10s warning, stop not called
    for (let i = 0; i < 68; i++) {
      fakeNow += 500;
      vi.advanceTimersByTime(500);
    }
    expect(onAutoStop).not.toHaveBeenCalled();
    expect(ticks[ticks.length - 1]).toEqual({
      elapsedSec: 34,
      remainingSec: 11,
      isWarning: false,
    });

    // Advance to 35 seconds -> remainingSec = 10 -> warning activates!
    fakeNow += 1000;
    vi.advanceTimersByTime(1000);
    expect(ticks[ticks.length - 1].isWarning).toBe(true);
    expect(onAutoStop).not.toHaveBeenCalled();

    // Advance remaining 10 seconds to 45s -> auto-stop fires exactly once!
    for (let i = 0; i < 25; i++) {
      fakeNow += 500;
      vi.advanceTimersByTime(500);
    }
    expect(onAutoStop).toHaveBeenCalledTimes(1);
  });

  it('E4: auto-pins the 1st baseline take and retains latest 5 + pinned takes per topic/slot (pruning audioBlobs in lockstep)', async () => {
    vi.useRealTimers();
    await db.speakingTakes.clear();
    await db.audioBlobs.clear();

    const savedIds: string[] = [];
    for (let i = 0; i < 7; i++) {
      const take = await saveSpeakingTakeWithRetention({
        topicId: 'starter:speak:0001',
        slotKey: 'part2',
        blob: new Blob([`audio_${i}`], { type: 'audio/mp4' }),
        mimeType: 'audio/mp4',
        durationSec: 60 + i * 5,
        recordedAt: 1000 + i * 1000,
        keepLatest: 5,
      });
      savedIds.push(take.takeId);
    }

    const remaining = await db.speakingTakes
      .where('topicId')
      .equals('starter:speak:0001')
      .toArray();
    // 1st take (pinned baseline) + latest 5 takes (indices 2,3,4,5,6) = 6 takes; take index 1 was pruned!
    expect(remaining.length).toBe(6);
    const remainingIds = new Set(remaining.map((r) => r.takeId));
    expect(remainingIds.has(savedIds[0])).toBe(true);
    expect(remainingIds.has(savedIds[1])).toBe(false);
    expect(remainingIds.has(savedIds[6])).toBe(true);

    const firstBaseline = remaining.find((r) => r.takeId === savedIds[0]);
    expect(firstBaseline?.pinned).toBe(true);
    expect(firstBaseline?.hasLocalBlob).toBe(true);
    expect(await db.audioBlobs.get(savedIds[0])).toBeDefined();
    expect(await db.audioBlobs.get(savedIds[1])).toBeUndefined();
    expect(await db.audioBlobs.count()).toBe(6);
  });
});
