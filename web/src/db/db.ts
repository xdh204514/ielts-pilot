import Dexie, { type Table } from 'dexie';
import { createEmptyCard } from 'ts-fsrs';
import {
  CorpusPackSchema,
  ReadingVocabPackSchema,
  type CardSnapshot,
  type ChapterMeta,
  type CorpusPack,
  type DailyActivityRecord,
  type ErrorTag,
  type FsrsCardRecord,
  type ItemProgressRecord,
  type ListeningItem,
  type MistakeEventRecord,
  type ReadingItem,
  type ReadingVocabItem,
  type ReviewLogRecord,
  type SpeakingItem,
  type SpeakingSessionRecord,
  type StudyPlanRecord,
  type ThemeCollocationItem,
  type UserProfileRecord,
  type WritingDraftRecord,
  type WritingItem,
} from '../types/pack';
import {
  CurriculumManifestV6Schema,
  ExternalResourcePackSchema,
  HundredSentencesPackV6Schema,
  ParaphraseBankV6Schema,
  StagePackV6Schema,
  type CurriculumManifestV6,
  type ExternalResourceBookmark,
  type ExternalResourcePack,
  type HundredSentencesPackV6,
  type InteractiveLesson,
  type LessonProgressRecord,
  type ParaphraseBankV6,
  type PersonalizedStudyRoadmap,
  type StageId,
  type StagePackV6,
} from '../types/curriculum';
import { extractAndRepairJson } from '../engine/parseDirtyAiJson';

export function getStudyDayKey(date: Date = new Date(), rolloverHour = 4): string {
  const shifted = new Date(date.getTime() - rolloverHour * 60 * 60 * 1000);
  const y = shifted.getFullYear();
  const m = String(shifted.getMonth() + 1).padStart(2, '0');
  const d = String(shifted.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getRecentDayKeys(daysCount = 28): string[] {
  const out: string[] = [];
  const now = new Date();
  for (let i = daysCount - 1; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 24 * 3600 * 1000);
    out.push(getStudyDayKey(d));
  }
  return out;
}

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
  chapterMeta!: Table<ChapterMeta, string>;
  listeningItems!: Table<ListeningItem, string>;
  readingVocabItems!: Table<ReadingVocabItem, string>;
  collocationItems!: Table<ThemeCollocationItem, string>;
  readingItems!: Table<ReadingItem, string>;
  writingItems!: Table<WritingItem, string>;
  speakingItems!: Table<SpeakingItem, string>;
  fsrsCards!: Table<FsrsCardRecord, string>;
  reviewLogs!: Table<ReviewLogRecord, string>;
  itemProgress!: Table<ItemProgressRecord, string>;
  dailyActivity!: Table<DailyActivityRecord, string>;
  mistakeLedger!: Table<MistakeEventRecord, string>;
  writingDrafts!: Table<WritingDraftRecord, string>;
  speakingSessions!: Table<SpeakingSessionRecord, string>;
  studyPlans!: Table<StudyPlanRecord, string>;
  lessonProgress!: Table<LessonProgressRecord, string>;
  resourceBookmarks!: Table<ExternalResourceBookmark, string>;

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

    // V4 Upgrade: 4,480-word 3-tier chapters, per-item mastery status, and daily study heatmap
    this.version(2).stores({
      profile: 'id',
      chapterMeta: 'chapterId, tier',
      listeningItems: 'itemId, chapterId, *tags',
      readingVocabItems: 'itemId, chapterId, word',
      collocationItems: 'itemId, chapterId',
      readingItems: 'itemId, answer, trapType, *tags',
      writingItems: 'itemId, taskType, topicTag, *tags',
      speakingItems: 'itemId, *tags',
      fsrsCards: 'cardId, itemId, due, state, source',
      reviewLogs: 'eventId, cardId, clientTs, synced',
      itemProgress: 'itemId, module, chapterId, status',
      dailyActivity: 'dayKey',
      mistakeLedger: 'eventId, dayKey, ts, module, itemId, *errorTags, synced',
      writingDrafts: 'draftId, taskType, updatedAt',
      speakingSessions: 'sessionId, updatedAt',
      studyPlans: 'dayKey, source',
    });

    // V5 Upgrade: 5-Stage 36-lesson guided curriculum progress & External Resource Bookmark Vault
    this.version(3).stores({
      profile: 'id',
      chapterMeta: 'chapterId, tier',
      listeningItems: 'itemId, chapterId, *tags',
      readingVocabItems: 'itemId, chapterId, word',
      collocationItems: 'itemId, chapterId',
      readingItems: 'itemId, answer, trapType, *tags',
      writingItems: 'itemId, taskType, topicTag, *tags',
      speakingItems: 'itemId, *tags',
      fsrsCards: 'cardId, itemId, due, state, source',
      reviewLogs: 'eventId, cardId, clientTs, synced',
      itemProgress: 'itemId, module, chapterId, status',
      dailyActivity: 'dayKey',
      mistakeLedger: 'eventId, dayKey, ts, module, itemId, *errorTags, synced',
      writingDrafts: 'draftId, taskType, updatedAt',
      speakingSessions: 'sessionId, updatedAt',
      studyPlans: 'dayKey, source',
      lessonProgress: 'lessonId, stageId, status',
      resourceBookmarks: 'bookmarkId, stageId, lessonId, skillTag, consumed, cleanUrl',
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
    // Ignore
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

export async function enrollUnitToFsrs(
  tier: 'listening_spell' | 'reading_vocab' | 'collocation',
  chapterId: string,
  limit = 20
): Promise<number> {
  const existingIds = new Set((await db.fsrsCards.toArray()).map((c) => c.itemId));
  const newCards: FsrsCardRecord[] = [];

  if (tier === 'reading_vocab') {
    const items = await db.readingVocabItems.where('chapterId').equals(chapterId).toArray();
    for (const item of items) {
      if (existingIds.has(item.itemId)) continue;
      newCards.push(
        serializeEmptyFsrsCard({
          cardId: `card:${item.itemId}`,
          itemId: item.itemId,
          source: item.chapterTitle || '阅读核心认知词',
          snapshot: {
            word: item.word,
            cardKind: 'reading_synonym',
            prompt: item.word,
            answers: [item.zh],
            phonetic: item.phonetic,
            pos: item.pos,
            zhHint: '请在脑中快速反应中文词义与同义表达',
            detail: `${item.pos} ${item.zh}`,
          },
        })
      );
      if (newCards.length >= limit) break;
    }
  } else if (tier === 'collocation') {
    const items = await db.collocationItems.where('chapterId').equals(chapterId).toArray();
    for (const item of items) {
      if (existingIds.has(item.itemId)) continue;
      newCards.push(
        serializeEmptyFsrsCard({
          cardId: `card:${item.itemId}`,
          itemId: item.itemId,
          source: `词伙 · ${item.chapterTitle}`,
          snapshot: {
            word: item.phrase,
            cardKind: 'writing_collocation',
            prompt: item.zh,
            answers: [item.phrase],
            clozePattern: buildClozePattern(item.phrase),
            detail: `${item.phrase} — ${item.zh}`,
          },
        })
      );
      if (newCards.length >= limit) break;
    }
  } else {
    const items = await db.listeningItems.where('chapterId').equals(chapterId).toArray();
    for (const item of items) {
      if (existingIds.has(item.itemId)) continue;
      newCards.push(
        serializeEmptyFsrsCard({
          cardId: `card:${item.itemId}`,
          itemId: item.itemId,
          source: item.chapterTitle,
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
      if (newCards.length >= limit) break;
    }
  }

  if (newCards.length > 0) {
    await db.fsrsCards.bulkPut(newCards);
  }
  return newCards.length;
}

export async function recordPracticeActivity(params: {
  field: 'reviewsCount' | 'listeningCount' | 'readingCount' | 'outputCount';
  delta?: number;
  completedStepId?: string;
}): Promise<void> {
  const dayKey = getStudyDayKey();
  const delta = params.delta ?? 1;
  await db.transaction('rw', db.dailyActivity, async () => {
    const cur = (await db.dailyActivity.get(dayKey)) ?? {
      dayKey,
      reviewsCount: 0,
      listeningCount: 0,
      readingCount: 0,
      outputCount: 0,
      completedSteps: [],
    };
    const nextSteps =
      params.completedStepId && !cur.completedSteps.includes(params.completedStepId)
        ? [...cur.completedSteps, params.completedStepId]
        : cur.completedSteps;
    await db.dailyActivity.put({
      ...cur,
      [params.field]: Math.max(0, (cur[params.field] || 0) + delta),
      completedSteps: nextSteps,
    });
  });
}

export async function markFlowStepDone(stepId: string): Promise<void> {
  const dayKey = getStudyDayKey();
  const cur = (await db.dailyActivity.get(dayKey)) ?? {
    dayKey,
    reviewsCount: 0,
    listeningCount: 0,
    readingCount: 0,
    outputCount: 0,
    completedSteps: [],
  };
  if (!cur.completedSteps.includes(stepId)) {
    await db.dailyActivity.put({
      ...cur,
      completedSteps: [...cur.completedSteps, stepId],
    });
  }
}

export async function recordItemOutcome(params: {
  itemId: string;
  module: ItemProgressRecord['module'];
  chapterId: string;
  isCorrect: boolean;
  latencyMs?: number;
}): Promise<void> {
  const prev = await db.itemProgress.get(params.itemId);
  const attempts = (prev?.attempts || 0) + 1;
  const correctCount = (prev?.correctCount || 0) + (params.isCorrect ? 1 : 0);
  const bestLatencyMs =
    params.latencyMs && params.isCorrect
      ? prev?.bestLatencyMs
        ? Math.min(prev.bestLatencyMs, params.latencyMs)
        : params.latencyMs
      : prev?.bestLatencyMs;

  await db.itemProgress.put({
    itemId: params.itemId,
    module: params.module,
    chapterId: params.chapterId,
    status: params.isCorrect ? 'mastered' : 'mistake',
    attempts,
    correctCount,
    bestLatencyMs,
    updatedAt: Date.now(),
  });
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

export async function upsertCorpusPack(pack: CorpusPack): Promise<{
  listeningCount: number;
  readingCount: number;
  writingCount: number;
  speakingCount: number;
  collocationsCount: number;
  errataUpdatedCards: number;
}> {
  let errataUpdatedCards = 0;

  await db.transaction(
    'rw',
    [
      db.profile,
      db.chapterMeta,
      db.listeningItems,
      db.collocationItems,
      db.readingItems,
      db.writingItems,
      db.speakingItems,
      db.fsrsCards,
    ],
    async () => {
      if (pack.chapters) {
        const allCh = [
          ...pack.chapters.listening,
          ...pack.chapters.readingVocab,
          ...pack.chapters.collocations,
        ];
        if (allCh.length > 0) await db.chapterMeta.bulkPut(allCh);
      }

      if (pack.listening.length > 0) {
        await db.listeningItems.bulkPut(pack.listening);
      }
      if (pack.collocations.length > 0) {
        await db.collocationItems.bulkPut(pack.collocations);
      }
      if (pack.reading.length > 0) await db.readingItems.bulkPut(pack.reading);
      if (pack.writing.length > 0) await db.writingItems.bulkPut(pack.writing);
      if (pack.speaking.length > 0) await db.speakingItems.bulkPut(pack.speaking);

      // Errata-safe check for existing FSRS cards
      const existingCards = await db.fsrsCards.toArray();
      if (existingCards.length > 0 && pack.listening.length > 0) {
        const listenMap = new Map(pack.listening.map((x) => [x.itemId, x]));
        for (const c of existingCards) {
          const item = listenMap.get(c.itemId);
          if (!item) continue;
          const prevPrimary = (c.snapshot.answers[0] || '').toLowerCase();
          const nextPrimary = (item.answers[0] || '').toLowerCase();
          const answerChanged = prevPrimary !== nextPrimary;
          if (answerChanged) errataUpdatedCards++;
          if (answerChanged || c.snapshot.zhHint !== item.zh) {
            await db.fsrsCards.update(c.cardId, {
              errataUpdated: c.errataUpdated || answerChanged,
              snapshot: {
                ...c.snapshot,
                word: item.answers[0].replace(/^\([^)]+\)\s*/, ''),
                answers: item.answers,
                phonetic: item.phonetic,
                pos: item.pos,
                zhHint: item.zh,
              },
            });
          }
        }
      }

      const todayKey = getStudyDayKey();
      const prof = (await db.profile.get('singleton')) ?? {
        id: 'singleton',
        targetPreset: '6.5',
        defaultSpeed: 1.2,
        accent: 'en-GB',
        soundEnabled: true,
        splitSoftKeyboard: false,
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
    collocationsCount: pack.collocations.length,
    errataUpdatedCards,
  };
}

export async function importCorpusPackFromRawText(rawText: string) {
  const parsedObj = extractAndRepairJson(rawText);
  const validated = CorpusPackSchema.parse(parsedObj);
  return await upsertCorpusPack(validated);
}

// Background streams 2,750 Reading Recognition Vocabulary items right after first paint!
export async function streamReadingVocabIfNeeded(): Promise<void> {
  const rCount = await db.readingVocabItems.count();
  if (rCount >= 2500) return;
  try {
    const baseUrl = import.meta.env.BASE_URL || './';
    const packUrl = `${baseUrl.endsWith('/') ? baseUrl : baseUrl + '/'}packs/reading_vocab_core.json`;
    const resp = await fetch(packUrl);
    if (!resp.ok) return;
    const raw = await resp.json();
    const parsed = ReadingVocabPackSchema.parse(raw);
    await db.transaction('rw', [db.chapterMeta, db.readingVocabItems], async () => {
      if (parsed.units.length > 0) await db.chapterMeta.bulkPut(parsed.units);
      // Bulk insert in 600-item chunks so main thread stays silky 60fps
      for (let i = 0; i < parsed.items.length; i += 600) {
        await db.readingVocabItems.bulkPut(parsed.items.slice(i, i + 600));
      }
    });
  } catch {
    // Non-blocking background enhancement
  }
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
  // Automatically upgrade from V3.2 (331 words) to V4 (1,420 listening + 310 collocations + 2,750 reading words)!
  if (listenCount < 1200) {
    const baseUrl = import.meta.env.BASE_URL || './';
    const packUrl = `${baseUrl.endsWith('/') ? baseUrl : baseUrl + '/'}packs/starter_public.json`;
    const resp = await fetch(packUrl);
    if (!resp.ok) {
      throw new Error(`题库资源加载失败 (${resp.status})`);
    }
    const rawPack = await resp.json();
    const validated = CorpusPackSchema.parse(rawPack);
    await upsertCorpusPack(validated);

    const existingCards = await db.fsrsCards.count();
    if (existingCards === 0) {
      const seedCards: FsrsCardRecord[] = [];
      const listenSeeds = [
        ...validated.listening.filter((x) => x.chapterId === 'listen_ch08').slice(0, 5),
        ...validated.listening.filter((x) => x.chapterId === 'listen_ch01').slice(0, 5),
      ];
      for (const item of listenSeeds) {
        seedCards.push(
          serializeEmptyFsrsCard({
            cardId: `card:${item.itemId}`,
            itemId: item.itemId,
            source: item.chapterTitle,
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

      for (const col of validated.collocations.slice(0, 5)) {
        seedCards.push(
          serializeEmptyFsrsCard({
            cardId: `card:${col.itemId}`,
            itemId: col.itemId,
            source: `高分词伙 · ${col.chapterTitle}`,
            snapshot: {
              word: col.phrase,
              cardKind: 'writing_collocation',
              prompt: col.zh,
              answers: [col.phrase],
              clozePattern: buildClozePattern(col.phrase),
              detail: `${col.phrase} — ${col.zh}`,
            },
          })
        );
      }
      await db.fsrsCards.bulkPut(seedCards);
    }
  }

  // Trigger non-blocking background load for 2,750 Reading Vocabulary items
  void streamReadingVocabIfNeeded();
}

export interface PureProgressSnapshot {
  schemaVersion: '4.0' | '5.0';
  exportedAt: number;
  profile?: UserProfileRecord;
  fsrsCards: FsrsCardRecord[];
  reviewLogs: ReviewLogRecord[];
  itemProgress: ItemProgressRecord[];
  dailyActivity: DailyActivityRecord[];
  mistakeLedger: MistakeEventRecord[];
  writingDrafts: WritingDraftRecord[];
  studyPlans: StudyPlanRecord[];
  lessonProgress?: LessonProgressRecord[];
  resourceBookmarks?: ExternalResourceBookmark[];
}

export async function exportPureProgressSnapshot(): Promise<PureProgressSnapshot> {
  return {
    schemaVersion: '5.0',
    exportedAt: Date.now(),
    profile: await db.profile.get('singleton'),
    fsrsCards: await db.fsrsCards.toArray(),
    reviewLogs: await db.reviewLogs.toArray(),
    itemProgress: await db.itemProgress.toArray(),
    dailyActivity: await db.dailyActivity.toArray(),
    mistakeLedger: await db.mistakeLedger.toArray(),
    writingDrafts: await db.writingDrafts.toArray(),
    studyPlans: await db.studyPlans.toArray(),
    lessonProgress: await db.lessonProgress.toArray(),
    resourceBookmarks: await db.resourceBookmarks.toArray(),
  };
}

export async function exportCompactMigrationCode(): Promise<string> {
  const snap = await exportPureProgressSnapshot();
  const json = JSON.stringify(snap);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return `IELTS_PILOT_V5:${btoa(binary)}`;
}

export async function importProgressFromCodeOrJson(raw: string): Promise<{ cardsRestored: number; logsRestored: number }> {
  const trimmed = raw.trim();
  let jsonStr = trimmed;
  if (
    trimmed.startsWith('IELTS_PILOT_V5:') ||
    trimmed.startsWith('IELTS_PILOT_V4:') ||
    trimmed.startsWith('IELTS_PILOT_V32:')
  ) {
    const b64 = trimmed.slice(trimmed.indexOf(':') + 1).trim();
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    jsonStr = new TextDecoder().decode(bytes);
  }
  const snap = extractAndRepairJson(jsonStr) as Partial<PureProgressSnapshot>;
  if (!snap || !Array.isArray(snap.fsrsCards)) {
    throw new Error('无法识别该备份或迁移码，请检查是否复制完整');
  }

  await db.transaction(
    'rw',
    [
      db.profile,
      db.fsrsCards,
      db.reviewLogs,
      db.itemProgress,
      db.dailyActivity,
      db.mistakeLedger,
      db.writingDrafts,
      db.studyPlans,
      db.lessonProgress,
      db.resourceBookmarks,
    ],
    async () => {
      if (snap.profile) await db.profile.put(snap.profile);
      if (snap.fsrsCards?.length) await db.fsrsCards.bulkPut(snap.fsrsCards);
      if (snap.reviewLogs?.length) await db.reviewLogs.bulkPut(snap.reviewLogs);
      if (snap.itemProgress?.length) await db.itemProgress.bulkPut(snap.itemProgress);
      if (snap.dailyActivity?.length) await db.dailyActivity.bulkPut(snap.dailyActivity);
      if (snap.mistakeLedger?.length) await db.mistakeLedger.bulkPut(snap.mistakeLedger);
      if (snap.writingDrafts?.length) await db.writingDrafts.bulkPut(snap.writingDrafts);
      if (snap.studyPlans?.length) await db.studyPlans.bulkPut(snap.studyPlans);
      if (snap.lessonProgress?.length) await db.lessonProgress.bulkPut(snap.lessonProgress);
      if (snap.resourceBookmarks?.length) await db.resourceBookmarks.bulkPut(snap.resourceBookmarks);
    }
  );

  return {
    cardsRestored: snap.fsrsCards.length,
    logsRestored: snap.reviewLogs?.length ?? 0,
  };
}

// ==================== V6 Stage-Chunked Lazy Loaders, 3-Star Mastery & Bookmark Vault Helpers ====================
let cachedManifestV6: CurriculumManifestV6 | null = null;
const cachedStagePacksV6 = new Map<StageId, StagePackV6>();
let cachedParaphraseBankV6: ParaphraseBankV6 | null = null;
let cachedHundredSentencesV6: HundredSentencesPackV6 | null = null;

function resolvePublicPackUrl(relPath: string): string {
  const baseUrl = import.meta.env.BASE_URL || './';
  return `${baseUrl.endsWith('/') ? baseUrl : baseUrl + '/'}packs/${relPath}`;
}

export async function loadCurriculumManifestV6(): Promise<CurriculumManifestV6> {
  if (cachedManifestV6) return cachedManifestV6;
  const resp = await fetch(resolvePublicPackUrl('v6/manifest.json'));
  if (!resp.ok) {
    throw new Error(`六阶课程目录清单加载失败 (${resp.status})`);
  }
  const raw = await resp.json();
  cachedManifestV6 = CurriculumManifestV6Schema.parse(raw);
  return cachedManifestV6;
}

export async function loadStagePackV6(stageId: StageId): Promise<StagePackV6> {
  const existing = cachedStagePacksV6.get(stageId);
  if (existing) return existing;
  const resp = await fetch(resolvePublicPackUrl(`v6/${stageId}.json`));
  if (!resp.ok) {
    throw new Error(`阶段课程包 ${stageId} 加载失败 (${resp.status})`);
  }
  const raw = await resp.json();
  const parsed = StagePackV6Schema.parse(raw);
  cachedStagePacksV6.set(stageId, parsed);
  return parsed;
}

export async function loadParaphraseBankV6(): Promise<ParaphraseBankV6> {
  if (cachedParaphraseBankV6) return cachedParaphraseBankV6;
  const resp = await fetch(resolvePublicPackUrl('v6/paraphrase_bank.json'));
  if (!resp.ok) {
    throw new Error(`同义替换库加载失败 (${resp.status})`);
  }
  const raw = await resp.json();
  cachedParaphraseBankV6 = ParaphraseBankV6Schema.parse(raw);
  return cachedParaphraseBankV6;
}

export async function loadHundredSentencesV6(): Promise<HundredSentencesPackV6> {
  if (cachedHundredSentencesV6) return cachedHundredSentencesV6;
  const resp = await fetch(resolvePublicPackUrl('v6/sentences_100.json'));
  if (!resp.ok) {
    throw new Error(`百句长难句库加载失败 (${resp.status})`);
  }
  const raw = await resp.json();
  cachedHundredSentencesV6 = HundredSentencesPackV6Schema.parse(raw);
  return cachedHundredSentencesV6;
}

export async function completeInteractiveLesson(
  lesson: InteractiveLesson,
  earnedStars: 1 | 2 | 3 = 2
): Promise<{ newlyEnrolledCards: number; stars: 1 | 2 | 3 }> {
  const existingCards = await db.fsrsCards.toArray();
  const seenItemIds = new Set(existingCards.map((c) => c.itemId));
  const seenWords = new Set(existingCards.map((c) => c.snapshot.word.toLowerCase()));
  const newCards: FsrsCardRecord[] = [];

  const isListeningOrBasic =
    lesson.stageId === 'stage_1' ||
    lesson.stageId === 'stage_2' ||
    lesson.skillTag === 'listening';

  for (const v of lesson.vocabDrills) {
    const wl = v.word.toLowerCase();
    if (seenItemIds.has(v.itemId) || seenWords.has(wl)) continue;
    seenItemIds.add(v.itemId);
    seenWords.add(wl);

    newCards.push(
      serializeEmptyFsrsCard({
        cardId: `card:${v.itemId}`,
        itemId: v.itemId,
        source: `主线课 ${lesson.lessonId} · ${lesson.title}`,
        snapshot: {
          word: v.word,
          cardKind: isListeningOrBasic ? 'listening_spell' : 'reading_synonym',
          prompt: isListeningOrBasic ? `${v.pos} ${v.zh}` : v.word,
          answers: isListeningOrBasic ? [v.word] : [v.zh],
          phonetic: v.phonetic,
          pos: v.pos,
          zhHint: v.zh,
          detail: v.morphemeTip ? `${v.pos} ${v.zh} ｜ 💡 ${v.morphemeTip}` : `${v.pos} ${v.zh}`,
          syllables: v.syllables,
          morphemeTip: v.morphemeTip,
        },
      })
    );
  }

  const now = Date.now();
  let finalStars: 1 | 2 | 3 = earnedStars;
  await db.transaction('rw', [db.lessonProgress, db.fsrsCards], async () => {
    if (newCards.length > 0) {
      await db.fsrsCards.bulkPut(newCards);
    }
    const prev = await db.lessonProgress.get(lesson.lessonId);
    finalStars = Math.max(prev?.stars || 0, earnedStars) as 1 | 2 | 3;
    await db.lessonProgress.put({
      lessonId: lesson.lessonId,
      stageId: lesson.stageId,
      status: 'completed',
      stars: finalStars,
      completedSteps: 4,
      enrolledVocabCount: (prev?.enrolledVocabCount || 0) + newCards.length,
      completedAt: prev?.completedAt || now,
      updatedAt: now,
    });
  });

  await recordPracticeActivity({
    field:
      lesson.skillTag === 'listening'
        ? 'listeningCount'
        : lesson.skillTag === 'reading'
          ? 'readingCount'
          : 'reviewsCount',
    delta: 1,
    completedStepId: `lesson_${lesson.lessonId}`,
  });

  return { newlyEnrolledCards: newCards.length, stars: finalStars };
}

export async function markLessonStar3Achieved(
  lessonId: string,
  stageId: StageId
): Promise<void> {
  const now = Date.now();
  const prev = await db.lessonProgress.get(lessonId);
  await db.lessonProgress.put({
    lessonId,
    stageId,
    status: 'completed',
    stars: 3,
    completedSteps: 4,
    enrolledVocabCount: prev?.enrolledVocabCount || 0,
    completedAt: prev?.completedAt || now,
    updatedAt: now,
  });
}

export async function applyRoadmapAndExemptions(
  roadmap: PersonalizedStudyRoadmap
): Promise<{ sampledExemptWords: number }> {
  const targetPreset: UserProfileRecord['targetPreset'] =
    roadmap.targetBand === '6.0'
      ? '6.0'
      : roadmap.targetBand === '6.5'
        ? '6.5'
        : '7.0+';
  const preferredTrack: 'curriculum' | 'arena' =
    roadmap.estimatedBand === '6.5+' ? 'arena' : 'curriculum';

  const existingCards = await db.fsrsCards.toArray();
  const seenWords = new Set(existingCards.map((c) => c.snapshot.word.toLowerCase()));
  const sampledCards: FsrsCardRecord[] = [];
  const threeDaysLaterMs = Date.now() + 3 * 24 * 3600 * 1000;

  if (roadmap.exemptStageIds.length > 0) {
    // Sample 12 high-value survival & double-consonant words from listeningItems so exempted learners never miss basics
    const basicPool = await db.listeningItems
      .where('chapterId')
      .anyOf(['listen_ch02', 'listen_ch08', 'listen_ch09'])
      .limit(18)
      .toArray();
    for (const item of basicPool.slice(0, 14)) {
      const cleanW = item.answers[0].replace(/^\([^)]+\)\s*/, '');
      const wl = cleanW.toLowerCase();
      if (seenWords.has(wl)) continue;
      seenWords.add(wl);
      const card = serializeEmptyFsrsCard({
        cardId: `card:${item.itemId}`,
        itemId: item.itemId,
        source: '免修基础阶托底拼写抽检',
        snapshot: {
          word: cleanW,
          cardKind: 'listening_spell',
          prompt: `${item.pos} ${item.zh.split('（')[0]}`,
          answers: item.answers,
          phonetic: item.phonetic,
          pos: item.pos,
          zhHint: item.zh,
          detail: item.zh,
        },
      });
      card.due = threeDaysLaterMs;
      card.scheduled_days = 3;
      card.stability = 3.5;
      sampledCards.push(card);
    }
  }

  await db.transaction('rw', [db.profile, db.fsrsCards], async () => {
    const prof = await db.profile.get('singleton');
    if (prof) {
      await db.profile.update('singleton', {
        onboardingDone: true,
        preferredTrack,
        targetPreset,
        defaultSpeed: targetPreset === '6.0' ? 1.0 : 1.2,
        roadmap,
      });
    }
    if (sampledCards.length > 0) {
      await db.fsrsCards.bulkPut(sampledCards);
    }
  });

  return { sampledExemptWords: sampledCards.length };
}

export async function addOrUpdateResourceBookmark(
  input: Omit<ExternalResourceBookmark, 'bookmarkId' | 'createdAt'> & { bookmarkId?: string }
): Promise<ExternalResourceBookmark> {
  const existingByUrl = await db.resourceBookmarks.where('cleanUrl').equals(input.cleanUrl.trim()).first();
  const nowIso = new Date().toISOString();
  const record: ExternalResourceBookmark = {
    bookmarkId: input.bookmarkId || existingByUrl?.bookmarkId || generateUuidV7(),
    title: input.title.trim(),
    cleanUrl: input.cleanUrl.trim(),
    platform: input.platform,
    stageId: input.stageId,
    lessonId: input.lessonId || undefined,
    skillTag: input.skillTag,
    takeawayNote: (input.takeawayNote || '').trim(),
    consumed: input.consumed ?? existingByUrl?.consumed ?? false,
    createdAt: existingByUrl?.createdAt || nowIso,
  };
  await db.resourceBookmarks.put(record);
  return record;
}

export async function exportExternalResourcePack(
  packTitle = 'IELTS Pilot 五阶配套精选视频与文章资料单'
): Promise<ExternalResourcePack> {
  const bookmarks = await db.resourceBookmarks.orderBy('createdAt').reverse().toArray();
  return {
    packType: 'ielts_pilot_resource_bookmarks_v1',
    packTitle,
    exportedAt: new Date().toISOString(),
    bookmarks,
  };
}

export async function importExternalResourcePackFromRawText(
  rawText: string
): Promise<{ addedCount: number; updatedCount: number }> {
  const parsed = extractAndRepairJson(rawText);
  const validated = ExternalResourcePackSchema.parse(parsed);
  let addedCount = 0;
  let updatedCount = 0;

  await db.transaction('rw', db.resourceBookmarks, async () => {
    for (const bm of validated.bookmarks) {
      const existing = await db.resourceBookmarks.where('cleanUrl').equals(bm.cleanUrl.trim()).first();
      if (existing) {
        await db.resourceBookmarks.put({
          ...bm,
          bookmarkId: existing.bookmarkId,
          consumed: existing.consumed,
        });
        updatedCount++;
      } else {
        await db.resourceBookmarks.put({
          ...bm,
          bookmarkId: bm.bookmarkId || generateUuidV7(),
        });
        addedCount++;
      }
    }
  });

  return { addedCount, updatedCount };
}
