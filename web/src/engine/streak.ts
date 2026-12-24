import type { DailyActivityRecord } from '../types/pack';

export function getStudyDayKey(date: Date = new Date(), rolloverHour = 4): string {
  const shifted = new Date(date.getTime() - rolloverHour * 60 * 60 * 1000);
  const y = shifted.getFullYear();
  const m = String(shifted.getMonth() + 1).padStart(2, '0');
  const d = String(shifted.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function stepBackDayKey(dayKey: string): string {
  const [y, m, d] = dayKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d, 12, 0, 0);
  dt.setDate(dt.getDate() - 1);
  const py = dt.getFullYear();
  const pm = String(dt.getMonth() + 1).padStart(2, '0');
  const pd = String(dt.getDate()).padStart(2, '0');
  return `${py}-${pm}-${pd}`;
}

export function hasStudyActivity(rec?: DailyActivityRecord | null): boolean {
  if (!rec) return false;
  const totalCounts =
    (rec.reviewsCount || 0) +
    (rec.listeningCount || 0) +
    (rec.readingCount || 0) +
    (rec.outputCount || 0);
  return totalCounts > 0 || (Array.isArray(rec.completedSteps) && rec.completedSteps.length > 0);
}

/**
 * Dynamically computes consecutive study days from `dailyActivity` records (V7 B9):
 * - Merely opening the app does NOT count as study.
 * - Counts backwards from today if today already has study activity;
 *   otherwise counts backwards from yesterday (if yesterday had study activity).
 * - Skipping a full study day resets the streak to 0 (or 1 once user studies today).
 */
export function computeStreakDays(
  records: readonly DailyActivityRecord[],
  now: Date = new Date(),
  rolloverHour = 4
): number {
  if (!records || records.length === 0) return 0;
  const activeMap = new Map<string, DailyActivityRecord>();
  for (const r of records) {
    if (hasStudyActivity(r)) {
      activeMap.set(r.dayKey, r);
    }
  }
  if (activeMap.size === 0) return 0;

  const todayKey = getStudyDayKey(now, rolloverHour);
  let cursor = activeMap.has(todayKey) ? todayKey : stepBackDayKey(todayKey);
  if (!activeMap.has(cursor)) {
    return 0;
  }

  let streak = 0;
  while (activeMap.has(cursor)) {
    streak++;
    cursor = stepBackDayKey(cursor);
  }
  return streak;
}
