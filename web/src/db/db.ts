import Dexie, { type Table } from 'dexie';
import { createEmptyCard } from 'ts-fsrs';
import {
  CorpusPackSchema,
  type CardSnapshot,
  type CorpusPack,
  type ErrorTag,
  type FsrsCardRecord,
  type ListeningItem,
  type MistakeEventRecord,
  type ReadingItem,
  type ReviewLogRecord,
  type SpeakingItem,
  type SpeakingSessionRecord,
  type StudyPlanRecord,
  type UserProfileRecord,
  type WritingDraftRecord,
  type WritingItem,
} from '../types/pack';
import { extractAndRepairJson } from '../engine/parseDirtyAiJson';

// Local 04:00 AM study-day rollover (prevents 20:00 Beijing Time UTC rollover reset!)
export function getStudyDayKey(date: Date = new Date(), rolloverHour = 4): string {
  const shifted = new Date(date.getTime() - rolloverHour * 60 * 60 * 1000);
  const y = shifted.getFullYear();
  const m = String(shifted.getMonth() + 1).padStart(2, '0');
  const d = String(shifted.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// Monotonic time-ordered UUIDv7 generator for event-sourced logs
export function generateUuidV7(nowMs: number = Date.now()): string {
  const hexTs = nowMs.toString(16).padStart(12, '0');
  const rand = new Uint8Array(10);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(rand);
  } else {
    for (let i = 0; i < 10; i++) rand[i] = Math.floor(Math.random() * 256);
  }
  const rHex = Array.from(rand, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hexTs.slice(0, 8)}-${hexTs.slice(8, 12)}-7${rHex.slice(0, 3)}-${((parseInt(rHex.slice(3, 5), 16) & 0x3f) | 0x80).toString(16).padStart(2, '0')}${rHex.slice(5, 7)}-${rHex.slice(7, 19)}`;
}

export function buildClozePattern(phrase: string): string {
  const words = phrase.trim().split(/\s+/);
  return words
    .map((w, idx) => {
      if (w.length <= 2) return w;
      if (idx === 0 || idx === words.length - 1 || w.length >= 7) {
        return w[0] + '_'.repeat(Math.min(8, w.length - 1));
      }
      return w;
    })
    .join(' ');
}

export class IeltsPilotDatabase extends Dexie {
  profile!: Table<UserProfileRecord, string>;
  listeningItems!: Table<ListeningItem, string>;
  readingItems!: Table<ReadingItem, string>;
  writingItems!: Table<WritingItem, string>;
  speakingItems!: Table<SpeakingItem, string>;
  fsrsCards!: Table<FsrsCardRecord, string>;
  reviewLogs!: Table<ReviewLogRecord, string>;
  mistakeLedger!: Table<MistakeEventRecord, string>;
  writingDrafts!: Table<WritingDraftRecord, string>;
  speakingSessions!: Table<SpeakingSessionRecord, string>;
  studyPlans!: Table<StudyPlanRecord, string>;

  constructor() {
    super('IeltsPilotDB_V32');
    this.version(1).stores({
      profile: 'id',
      listeningItems: 'itemId, *tags',
      readingItems: 'itemId, answer, trapType, *tags',
      writingItems: 'itemId, taskType, topicTag, *tags',
      speakingItems: 'itemId, *tags',
      fsrsCards: 'cardId, itemId, due, state, source',
      reviewLogs: 'eventId, cardId, clientTs, synced',
      mistakeLedger: 'eventId, dayKey, ts, module, itemId, *errorTags, synced',
      writingDrafts: 'draftId, taskType, updatedAt',
      speakingSessions: 'sessionId, updatedAt',
      studyPlans: 'dayKey, source',
    });
  }
}

export const db = new IeltsPilotDatabase();

export async function requestStoragePersistence(): Promise<boolean> {
  try {
    if (navigator.storage && navigator.storage.persist) {
      return await navigator.storage.persist();
    }
  } catch {
    // Ignore browser permission prompt errors
  }
  return false;
}

export function serializeEmptyFsrsCard(params: {
  cardId: string;
  itemId: string;
  source: string;
  snapshot: CardSnapshot;
  now?: Date;
}): FsrsCardRecord {
  const now = params.now ?? new Date();
  const base = createEmptyCard(now);
  return {
    cardId: params.cardId,
    itemId: params.itemId,
    source: params.source,
    snapshot: params.snapshot,
    due: base.due.getTime(),
    stability: base.stability,
    difficulty: base.difficulty,
    elapsed_days: base.elapsed_days,
    scheduled_days: base.scheduled_days,
    learning_steps: base.learning_steps ?? 0,
    reps: base.reps,
    lapses: base.lapses,
    state: base.state,
    last_review: base.last_review ? base.last_review.getTime() : undefined,
  };
}

export async function addOrGetFsrsCard(params: {
  itemId: string;
  source: string;
  snapshot: CardSnapshot;
}): Promise<{ card: FsrsCardRecord; created: boolean }> {
  const existing = await db.fsrsCards.where('itemId').equals(params.itemId).first();
  if (existing) {
    return { card: existing, created: false };
  }
  const card = serializeEmptyFsrsCard({
    cardId: `card:${params.itemId}`,
    itemId: params.itemId,
    source: params.source,
    snapshot: params.snapshot,
  });
  await db.fsrsCards.put(card);
  return { card, created: true };
}

export async function recordMistakeEvent(params: {
  module: MistakeEventRecord['module'];
  itemId: string;
  target: string;
  userInput: string;
  errorTags: ErrorTag[];
  deviceType: MistakeEventRecord['deviceType'];
}): Promise<string> {
  const now = Date.now();
  const eventId = generateUuidV7(now);
  await db.mistakeLedger.put({
    eventId,
    dayKey: getStudyDayKey(new Date(now)),
    ts: now,
    module: params.module,
    itemId: params.itemId,
    target: params.target,
    userInput: params.userInput,
    errorTags: params.errorTags,
    deviceType: params.deviceType,
    synced: 0,
  });
  return eventId;
}

// Idempotent & Errata-safe Pack Upsert (preserves FSRS stability/difficulty across v1.0 -> v1.1 typo fixes!)
export async function upsertCorpusPack(pack: CorpusPack): Promise<{
  listeningCount: number;
  readingCount: number;
  writingCount: number;
  speakingCount: number;
  errataUpdatedCards: number;
}> {
  let errataUpdatedCards = 0;

  await db.transaction(
    'rw',
    [db.profile, db.listeningItems, db.readingItems, db.writingItems, db.speakingItems, db.fsrsCards],
    async () => {
      if (pack.listening.length > 0) {
        await db.listeningItems.bulkPut(pack.listening);
        // Check existing FSRS cards by stable semantic itemId for errata updates
        for (const item of pack.listening) {
          const existingCard = await db.fsrsCards.where('itemId').equals(item.itemId).first();
          if (existingCard) {
            const prevPrimary = (existingCard.snapshot.answers[0] || '').toLowerCase();
            const nextPrimary = (item.answers[0] || '').toLowerCase();
            const answerChanged = prevPrimary !== nextPrimary;
            if (answerChanged) errataUpdatedCards++;
            await db.fsrsCards.update(existingCard.cardId, {
              errataUpdated: existingCard.errataUpdated || answerChanged,
              snapshot: {
                ...existingCard.snapshot,
                word: item.word,
                answers: item.answers,
                phonetic: item.phonetic,
                pos: item.pos,
                zhHint: item.zh,
                contextSentence:
                  item.contextBefore || item.contextAfter
                    ? `${item.contextBefore} ________ ${item.contextAfter}`.trim()
                    : existingCard.snapshot.contextSentence,
                audioUrl: item.audioUrl ?? existingCard.snapshot.audioUrl,
              },
            });
          }
        }
      }

      if (pack.reading.length > 0) await db.readingItems.bulkPut(pack.reading);
      if (pack.writing.length > 0) await db.writingItems.bulkPut(pack.writing);
      if (pack.speaking.length > 0) await db.speakingItems.bulkPut(pack.speaking);

      const todayKey = getStudyDayKey();
      const prof = (await db.profile.get('singleton')) ?? {
        id: 'singleton',
        targetPreset: '6.5',
        defaultSpeed: 1.2,
        accent: 'en-GB',
        importedPacks: [],
        streakDays: 1,
        lastActiveDayKey: todayKey,
      };
      const filteredPacks = prof.importedPacks.filter((p) => p.packId !== pack.packId);
      filteredPacks.push({
        packId: pack.packId,
        packName: pack.packName,
        version: pack.version,
        importedAt: Date.now(),
      });
      await db.profile.put({ ...prof, importedPacks: filteredPacks });
    }
  );

  return {
    listeningCount: pack.listening.length,
    readingCount: pack.reading.length,
    writingCount: pack.writing.length,
    speakingCount: pack.speaking.length,
    errataUpdatedCards,
  };
}

export async function importCorpusPackFromRawText(rawText: string) {
  const parsedObj = extractAndRepairJson(rawText);
  const validated = CorpusPackSchema.parse(parsedObj);
  return await upsertCorpusPack(validated);
}

export async function bootstrapStarterPackIfNeeded(): Promise<void> {
  await requestStoragePersistence();
  const todayKey = getStudyDayKey();
  const existingProfile = await db.profile.get('singleton');

  if (existingProfile && existingProfile.lastActiveDayKey !== todayKey) {
    await db.profile.update('singleton', {
      streakDays: (existingProfile.streakDays || 1) + 1,
      lastActiveDayKey: todayKey,
    });
  }

  const listenCount = await db.listeningItems.count();
  if (listenCount >= 300) return;

  // V3.2 Relative Subpath Rule: ALWAYS resolve via import.meta.env.BASE_URL (never hardcoded '/packs/...')
  const baseUrl = import.meta.env.BASE_URL || './';
  const packUrl = `${baseUrl.endsWith('/') ? baseUrl : baseUrl + '/'}packs/starter_public.json`;
  const resp = await fetch(packUrl);
  if (!resp.ok) {
    throw new Error(`Failed to load starter corpus (${resp.status} ${packUrl})`);
  }
  const rawPack = await resp.json();
  const validated = CorpusPackSchema.parse(rawPack);
  await upsertCorpusPack(validated);

  // Seed initial 15 balanced FSRS due cards on a brand-new install so Section 1 is ready immediately
  const existingCards = await db.fsrsCards.count();
  if (existingCards === 0) {
    const seedCards: FsrsCardRecord[] = [];
    const listenSeeds = [
      ...validated.listening.filter((x) => x.tags.includes('double_consonant')).slice(0, 5),
      ...validated.listening.filter((x) => x.tags.includes('plural_trap')).slice(0, 5),
    ];
    for (const item of listenSeeds) {
      seedCards.push(
        serializeEmptyFsrsCard({
          cardId: `card:${item.itemId}`,
          itemId: item.itemId,
          source: '内置高频易错拼写核',
          snapshot: {
            word: item.answers[0].replace(/^\([^)]+\)\s*/, ''),
            cardKind: 'listening_spell',
            prompt: `${item.pos} ${item.zh.split('（')[0]}`,
            answers: item.answers,
            phonetic: item.phonetic,
            pos: item.pos,
            zhHint: item.zh,
            contextSentence:
              item.contextBefore || item.contextAfter
                ? `${item.contextBefore} ________ ${item.contextAfter}`.trim()
                : undefined,
            detail: item.zh,
          },
        })
      );
    }

    for (const rItem of validated.reading.slice(0, 3)) {
      const pair = rItem.paraphrases[0];
      if (!pair) continue;
      seedCards.push(
        serializeEmptyFsrsCard({
          cardId: `card:${rItem.itemId}:syn`,
          itemId: `${rItem.itemId}:syn`,
          source: '阅读学术同义替换核',
          snapshot: {
            word: pair.passage,
            cardKind: 'reading_synonym',
            prompt: `${pair.stem} (${pair.zh})`,
            answers: [pair.passage],
            zhHint: `请提取原文对应的高分学术同义表达`,
            clozePattern: buildClozePattern(pair.passage),
            detail: `${pair.stem} ⇄ ${pair.passage} · ${rItem.topic}`,
          },
        })
      );
    }

    for (const wItem of validated.writing.slice(0, 2)) {
      const col = wItem.collocations[0];
      if (!col) continue;
      seedCards.push(
        serializeEmptyFsrsCard({
          cardId: `card:${wItem.itemId}:col0`,
          itemId: `${wItem.itemId}:col0`,
          source: '写作高分地道词伙',
          snapshot: {
            word: col.phrase,
            cardKind: 'writing_collocation',
            prompt: col.zh,
            answers: [col.phrase],
            clozePattern: buildClozePattern(col.phrase),
            detail: `来自 ${wItem.taskType.toUpperCase()}《${wItem.title}》核心表达`,
          },
        })
      );
    }

    await db.fsrsCards.bulkPut(seedCards);
  }
}

// Physically isolated Progress Snapshot / iPad Safari -> Home Screen PWA Migration Code
// NEVER reads localStorage['ielts_pilot_vault_v3'] so API keys cannot leak!
export interface PureProgressSnapshot {
  schemaVersion: '3.2';
  exportedAt: number;
  profile?: UserProfileRecord;
  fsrsCards: FsrsCardRecord[];
  reviewLogs: ReviewLogRecord[];
  mistakeLedger: MistakeEventRecord[];
  writingDrafts: WritingDraftRecord[];
  studyPlans: StudyPlanRecord[];
}

export async function exportPureProgressSnapshot(): Promise<PureProgressSnapshot> {
  return {
    schemaVersion: '3.2',
    exportedAt: Date.now(),
    profile: await db.profile.get('singleton'),
    fsrsCards: await db.fsrsCards.toArray(),
    reviewLogs: await db.reviewLogs.toArray(),
    mistakeLedger: await db.mistakeLedger.toArray(),
    writingDrafts: await db.writingDrafts.toArray(),
    studyPlans: await db.studyPlans.toArray(),
  };
}

export async function exportCompactMigrationCode(): Promise<string> {
  const snap = await exportPureProgressSnapshot();
  const json = JSON.stringify(snap);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return `IELTS_PILOT_V32:${btoa(binary)}`;
}

export async function importProgressFromCodeOrJson(raw: string): Promise<{ cardsRestored: number; logsRestored: number }> {
  const trimmed = raw.trim();
  let jsonStr = trimmed;
  if (trimmed.startsWith('IELTS_PILOT_V32:')) {
    const b64 = trimmed.slice('IELTS_PILOT_V32:'.length).trim();
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    jsonStr = new TextDecoder().decode(bytes);
  }
  const snap = extractAndRepairJson(jsonStr) as PureProgressSnapshot;
  if (!snap || !Array.isArray(snap.fsrsCards)) {
    throw new Error('无效的进度快照或迁移码格式');
  }

  await db.transaction(
    'rw',
    [db.profile, db.fsrsCards, db.reviewLogs, db.mistakeLedger, db.writingDrafts, db.studyPlans],
    async () => {
      if (snap.profile) await db.profile.put(snap.profile);
      if (snap.fsrsCards?.length) await db.fsrsCards.bulkPut(snap.fsrsCards);
      if (snap.reviewLogs?.length) await db.reviewLogs.bulkPut(snap.reviewLogs);
      if (snap.mistakeLedger?.length) await db.mistakeLedger.bulkPut(snap.mistakeLedger);
      if (snap.writingDrafts?.length) await db.writingDrafts.bulkPut(snap.writingDrafts);
      if (snap.studyPlans?.length) await db.studyPlans.bulkPut(snap.studyPlans);
    }
  );

  return {
    cardsRestored: snap.fsrsCards.length,
    logsRestored: snap.reviewLogs?.length ?? 0,
  };
}
