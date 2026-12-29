/**
 * F-C: Pure client-side RFC 5545 .ics daily study reminder generator & share/download helper.
 * Zero server dependency; works offline on iPad Safari, iPad PWA, and desktop browsers.
 */

import type { BenchmarkTrackId } from '../types/pack';

export interface DailyReminderIcsOptions {
  reminderTime: string; // HH:MM (24-hour local time, e.g. "20:00")
  dailyMinutes: number;
  trackId?: BenchmarkTrackId;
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

const TRACK_ICS_META: Record<
  BenchmarkTrackId,
  {
    prodId: string;
    uid: string;
    summaryPrefix: string;
    appLabel: string;
    alarmText: string;
    shareTitle: string;
    defaultFilename: string;
  }
> = {
  general: {
    prodId: '-//English Pilot//Daily Study Reminder//ZH',
    uid: 'english-pilot-general-daily-reminder@204514.xyz',
    summaryPrefix: '英语综合每日学习',
    appLabel: 'English Pilot',
    alarmText: '5 分钟后开始今天的英语综合练习',
    shareTitle: '英语综合每日学习提醒',
    defaultFilename: 'english-pilot-daily-reminder.ics',
  },
  ielts: {
    prodId: '-//IELTS Pilot//Daily Study Reminder//ZH',
    uid: 'ielts-pilot-daily-reminder@204514.xyz',
    summaryPrefix: '雅思每日学习',
    appLabel: 'IELTS Pilot',
    alarmText: '5 分钟后开始今天的雅思练习',
    shareTitle: '雅思每日学习提醒',
    defaultFilename: 'ielts-pilot-daily-reminder.ics',
  },
  cet4: {
    prodId: '-//English Pilot CET-4//Daily Study Reminder//ZH',
    uid: 'english-pilot-cet4-daily-reminder@204514.xyz',
    summaryPrefix: '四级英语每日学习',
    appLabel: 'English Pilot CET-4',
    alarmText: '5 分钟后开始今天的四级实战与词汇巩固',
    shareTitle: '四级英语每日学习提醒',
    defaultFilename: 'cet4-pilot-daily-reminder.ics',
  },
  cet6: {
    prodId: '-//English Pilot CET-6//Daily Study Reminder//ZH',
    uid: 'english-pilot-cet6-daily-reminder@204514.xyz',
    summaryPrefix: '六级英语每日学习',
    appLabel: 'English Pilot CET-6',
    alarmText: '5 分钟后开始今天的六级实战与词汇巩固',
    shareTitle: '六级英语每日学习提醒',
    defaultFilename: 'cet6-pilot-daily-reminder.ics',
  },
};

export function buildDailyReminderIcs(options: DailyReminderIcsOptions): string {
  const match = /^(\d{1,2}):(\d{2})$/.exec((options.reminderTime || '20:00').trim());
  const hour = match ? Math.min(23, Math.max(0, Number(match[1]))) : 20;
  const minute = match ? Math.min(59, Math.max(0, Number(match[2]))) : 0;
  const durationMin = Math.max(15, Math.min(120, Math.round(options.dailyMinutes || 15)));
  const trackId: BenchmarkTrackId = options.trackId || 'ielts';
  const meta = TRACK_ICS_META[trackId] || TRACK_ICS_META.ielts;

  const now = options.now ?? new Date();
  // Start tomorrow at the user's chosen reminder time
  const startDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, hour, minute, 0);
  const endDay = new Date(startDay.getTime() + durationMin * 60_000);

  const explicitUrl = options.siteUrl?.trim();
  const siteUrl =
    explicitUrl !== undefined
      ? explicitUrl
      : trackId === 'ielts'
        ? 'https://ielts.204514.xyz/'
        : '';
  // Guardrail: when activeTrackId === 'general', strip any IELTS-branded URL fallback if caller didn't explicitly insist
  const safeUrl =
    trackId === 'general' && siteUrl && /ielts/i.test(siteUrl) ? '' : siteUrl;

  const lessonPart = options.nextLessonId ? `（下一课 ${options.nextLessonId}）` : '';
  const summary = `${meta.summaryPrefix} · ${durationMin} 分钟`;
  const description = safeUrl
    ? `打开 ${meta.appLabel} 开始今日复习与课程${lessonPart}：${safeUrl}`
    : `打开 ${meta.appLabel} 开始今日复习与整块训练${lessonPart}`;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:${meta.prodId}`,
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${meta.uid}`,
    `DTSTAMP:${formatUtcTimestamp(now)}`,
    `DTSTART:${formatLocalDateTime(startDay, startDay.getHours(), startDay.getMinutes())}`,
    `DTEND:${formatLocalDateTime(endDay, endDay.getHours(), endDay.getMinutes())}`,
    'RRULE:FREQ=DAILY',
    `SUMMARY:${escapeIcsText(summary)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    ...(safeUrl ? [`URL:${safeUrl}`] : []),
    'BEGIN:VALARM',
    'TRIGGER:-PT5M',
    'ACTION:DISPLAY',
    `DESCRIPTION:${meta.alarmText}`,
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
  filename?: string,
  trackId: BenchmarkTrackId = 'ielts'
): Promise<'shared' | 'downloaded'> {
  const meta = TRACK_ICS_META[trackId] || TRACK_ICS_META.ielts;
  const resolvedFilename = filename || meta.defaultFilename;
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const file = new File([blob], resolvedFilename, { type: 'text/calendar;charset=utf-8' });
  const nav = typeof navigator !== 'undefined'
    ? (navigator as Navigator & {
        canShare?: (data: { files: File[] }) => boolean;
      })
    : undefined;

  if (nav?.share && nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({
        files: [file],
        title: meta.shareTitle,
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
  a.download = resolvedFilename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 5000);
  return 'downloaded';
}
