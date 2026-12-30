// Beijing (Asia/Shanghai, UTC+8) study-day utilities with 04:00 AM rollover.
// Matches web/src/engine/streak.ts getStudyDayKey(date, 4) for UTC+8 users without relying on host TZ.

const BEIJING_UTC_OFFSET_HOURS = 8;
const DEFAULT_ROLLOVER_HOUR = 4;

/**
 * Returns YYYY-MM-DD for the Beijing (UTC+8) study day where days roll over at 04:00 AM.
 * Equivalent to UTC + (8 - rolloverHour) hours formatted as a UTC calendar date.
 * @param {Date | number} [dateOrMs=Date.now()]
 * @param {number} [rolloverHour=4]
 * @returns {string}
 */
export function getBeijingStudyDayKey(dateOrMs = Date.now(), rolloverHour = DEFAULT_ROLLOVER_HOUR) {
  const ms = dateOrMs instanceof Date ? dateOrMs.getTime() : Number(dateOrMs);
  const effectiveOffsetMs = (BEIJING_UTC_OFFSET_HOURS - rolloverHour) * 60 * 60 * 1000;
  const shifted = new Date(ms + effectiveOffsetMs);
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const d = String(shifted.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Extracts YYYY-MM prefix from a YYYY-MM-DD study day key.
 * @param {string} [dayKey]
 * @returns {string}
 */
export function getBeijingMonthPrefix(dayKey = getBeijingStudyDayKey()) {
  return String(dayKey).slice(0, 7);
}
