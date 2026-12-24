import { describe, expect, it } from 'vitest';
import { computeStreakDays, getStudyDayKey } from '../src/engine/streak';
import type { DailyActivityRecord } from '../src/types/pack';

function makeDay(dayKey: string, reviewsCount = 5): DailyActivityRecord {
  return {
    dayKey,
    reviewsCount,
    listeningCount: 0,
    readingCount: 0,
    outputCount: 0,
    completedSteps: [],
  };
}

describe('B9 dynamic consecutive study streak calculation', () => {
  it('returns 0 when app is opened without any completed study activity', () => {
    const emptyToday = makeDay('2026-12-24', 0);
    expect(computeStreakDays([], new Date('2026-12-24T10:00:00'))).toBe(0);
    expect(computeStreakDays([emptyToday], new Date('2026-12-24T10:00:00'))).toBe(0);
  });

  it('resets streak to 1 after skipping a full day and studying again today', () => {
    const history: DailyActivityRecord[] = [
      makeDay('2026-12-18', 10),
      makeDay('2026-12-19', 10),
      makeDay('2026-12-20', 10),
      makeDay('2026-12-21', 10),
      makeDay('2026-12-22', 10),
      // 2026-12-23 skipped!
    ];
    // Before studying on Dec 24 -> 0
    expect(computeStreakDays(history, new Date('2026-12-24T09:00:00'))).toBe(0);

    // After studying on Dec 24 -> resets to 1 (not 6!)
    expect(
      computeStreakDays([...history, makeDay('2026-12-24', 3)], new Date('2026-12-24T14:00:00'))
    ).toBe(1);
  });

  it('preserves yesterday streak before today study is completed, and increments once studied', () => {
    const history = [makeDay('2026-12-22', 8), makeDay('2026-12-23', 6)];
    expect(computeStreakDays(history, new Date('2026-12-24T09:30:00'))).toBe(2);
    expect(
      computeStreakDays([...history, makeDay('2026-12-24', 4)], new Date('2026-12-24T09:45:00'))
    ).toBe(3);
  });

  it('respects the 04:00 AM study-day rollover boundary', () => {
    // 2026-12-24 03:30 AM still belongs to study day 2026-12-23
    const lateNight = new Date(2026, 11, 24, 3, 30, 0);
    expect(getStudyDayKey(lateNight, 4)).toBe('2026-12-23');

    // 2026-12-24 04:05 AM rolls over to study day 2026-12-24
    const earlyMorning = new Date(2026, 11, 24, 4, 5, 0);
    expect(getStudyDayKey(earlyMorning, 4)).toBe('2026-12-24');

    const records = [makeDay('2026-12-22', 5), makeDay('2026-12-23', 5)];
    expect(computeStreakDays(records, lateNight, 4)).toBe(2);
    expect(computeStreakDays(records, earlyMorning, 4)).toBe(2);
  });
});
