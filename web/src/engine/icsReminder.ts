/**
 * F-C: Pure client-side RFC 5545 .ics daily study reminder generator & share/download helper.
 * Zero server dependency; works offline on iPad Safari, iPad PWA, and desktop browsers.
 */

export interface DailyReminderIcsOptions {
  reminderTime: string; // HH:MM (24-hour local time, e.g. "20:00")
  dailyMinutes: number;
  siteUrl?: string;
  nextLessonId?: string;
  now?: Date;
}

function pad2(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}

function formatUtcTimestamp(date: Date): string {
  return (
    `${date.getUTCFullYear()}${pad2(date.getUTCMonth() + 1)}${pad2(date.getUTCDate())}` +
    `T${pad2(date.getUTCHours())}${pad2(date.getUTCMinutes())}${pad2(date.getUTCSeconds())}Z`
  );
}

function formatLocalDateTime(date: Date, hour: number, minute: number): string {
  return (
    `${date.getFullYear()}${pad2(date.getMonth() + 1)}${pad2(date.getDate())}` +
    `T${pad2(hour)}${pad2(minute)}00`
  );
}

function escapeIcsText(s: string): string {
  return s
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

const UTF8_ENCODER = new TextEncoder();

/**
 * RFC 5545 §3.1 content line folding:
 * Each physical line MUST be <= 75 UTF-8 octets (excluding CRLF).
 * Continuation lines begin with a single space (` `), so continuation segments have max 74 content octets.
 * Never splits in the middle of a multi-byte UTF-8 character.
 */
export function foldIcsLine(line: string, maxOctets = 75): string {
  if (UTF8_ENCODER.encode(line).length <= maxOctets) return line;
  const chunks: string[] = [];
  let current = '';
  let currentBytes = 0;
  let limit = maxOctets;

  for (const ch of Array.from(line)) {
    const chBytes = UTF8_ENCODER.encode(ch).length;
    if (currentBytes + chBytes > limit && current.length > 0) {
      chunks.push(current);
      current = ` ${ch}`;
      currentBytes = 1 + chBytes;
      limit = maxOctets;
    } else {
      current += ch;
      currentBytes += chBytes;
    }
  }
  if (current.length > 0) chunks.push(current);
  return chunks.join('\r\n');
}

export function buildDailyReminderIcs(options: DailyReminderIcsOptions): string {
  const match = /^(\d{1,2}):(\d{2})$/.exec((options.reminderTime || '20:00').trim());
  const hour = match ? Math.min(23, Math.max(0, Number(match[1]))) : 20;
  const minute = match ? Math.min(59, Math.max(0, Number(match[2]))) : 0;
  const durationMin = Math.max(15, Math.min(120, Math.round(options.dailyMinutes || 15)));

  const now = options.now ?? new Date();
  // Start tomorrow at the user's chosen reminder time
  const startDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, hour, minute, 0);
  const endDay = new Date(startDay.getTime() + durationMin * 60_000);

  const siteUrl = (options.siteUrl || 'https://ielts.204514.xyz/').trim();
  const lessonPart = options.nextLessonId ? `（下一课 ${options.nextLessonId}）` : '';
  const summary = `雅思每日学习 · ${durationMin} 分钟`;
  const description = `打开 IELTS Pilot 开始今日复习与课程${lessonPart}：${siteUrl}`;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//IELTS Pilot//Daily Study Reminder//ZH',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    'UID:ielts-pilot-daily-reminder@204514.xyz',
    `DTSTAMP:${formatUtcTimestamp(now)}`,
    `DTSTART:${formatLocalDateTime(startDay, startDay.getHours(), startDay.getMinutes())}`,
    `DTEND:${formatLocalDateTime(endDay, endDay.getHours(), endDay.getMinutes())}`,
    'RRULE:FREQ=DAILY',
    `SUMMARY:${escapeIcsText(summary)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    `URL:${siteUrl}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT5M',
    'ACTION:DISPLAY',
    'DESCRIPTION:5 分钟后开始今天的雅思练习',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  return `${lines.map((l) => foldIcsLine(l, 75)).join('\r\n')}\r\n`;
}

export interface ParsedIcsSummary {
  validCalendar: boolean;
  hasEvent: boolean;
  rrule?: string;
  summary?: string;
  description?: string;
  dtStart?: string;
  dtEnd?: string;
  uid?: string;
}

export function parseIcsBasic(icsText: string): ParsedIcsSummary {
  const unfolded = (icsText || '').replace(/\r?\n[ \t]/g, '');
  const lines = unfolded.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const validCalendar =
    lines.includes('BEGIN:VCALENDAR') && lines.includes('END:VCALENDAR');
  const hasEvent =
    lines.includes('BEGIN:VEVENT') && lines.includes('END:VEVENT');

  const getField = (key: string): string | undefined => {
    const pref = `${key}:`;
    const found = lines.find((l) => l.startsWith(pref));
    return found ? found.slice(pref.length) : undefined;
  };

  return {
    validCalendar,
    hasEvent,
    rrule: getField('RRULE'),
    summary: getField('SUMMARY'),
    description: getField('DESCRIPTION'),
    dtStart: getField('DTSTART'),
    dtEnd: getField('DTEND'),
    uid: getField('UID'),
  };
}

export async function shareOrDownloadIcs(
  icsContent: string,
  filename = 'ielts-pilot-daily-reminder.ics'
): Promise<'shared' | 'downloaded'> {
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const file = new File([blob], filename, { type: 'text/calendar;charset=utf-8' });
  const nav = typeof navigator !== 'undefined'
    ? (navigator as Navigator & {
        canShare?: (data: { files: File[] }) => boolean;
      })
    : undefined;

  if (nav?.share && nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({
        files: [file],
        title: '雅思每日学习提醒',
        text: '添加到系统日历，每天按时提醒学习',
      });
      return 'shared';
    } catch {
      // Fallback to direct download if share sheet was dismissed or unsupported
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 5000);
  return 'downloaded';
}
