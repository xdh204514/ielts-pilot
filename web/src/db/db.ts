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
  type SpeakingTakeRecord,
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
  type ArenaJumpModule,
  type CurriculumManifestV6,
  type ExternalResourceBookmark,
  type ExternalResourcePack,
  type HundredSentencesPackV6,
  type InteractiveLesson,
  type LessonAttemptRecord,
  type LessonProgressRecord,
  type ParaphraseBankV6,
  type PersonalizedStudyRoadmap,
  type StageId,
  type StagePackV6,
} from '../types/curriculum';
import { extractAndRepairJson } from '../engine/parseDirtyAiJson';
import { advanceSpellingRamp } from '../engine/spellingRamp';
import { computeStreakDays, getStudyDayKey } from '../engine/streak';
import type { LessonAttemptSummary } from '../features/lesson/useLessonAttempt';
import {
  base64ToBlob,
  blobToBase64Chunked,
  DEFAULT_MAX_BACKUP_BYTES,
  encodeBytesToBase64Chunked,
  parseAndValidateBackupV7,
  V7_SYNC_CODE_PREFIX,
  type BackupPreviewInfo,
  type ProgressSnapshotV7,
  type SerializedSpeakingTakeV7,
} from './backupSchema';

export { getStudyDayKey };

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
  speakingTakes!: Table<SpeakingTakeRecord, string>;
  studyPlans!: Table<StudyPlanRecord, string>;
  lessonProgress!: Table<LessonProgressRecord, string>;
  lessonAttempts!: Table<LessonAttemptRecord, string>;
  resourceBookmarks!: Table<ExternalResourceBookmark, string>;

  constructor() {
    // V7 Fresh Database (zero legacy upgrade baggage; V6 IeltsPilotDB_V32 is deleted on first boot)
    super('IeltsPilotDB_V7');
    this.version(1).stores({
      profile: 'id',
      chapterMeta: 'chapterId, tier',
      listeningItems: 'itemId, chapterId, *tags',
      readingVocabItems: 'itemId, chapterId, word',
      collocationItems: 'itemId, chapterId',
      readingItems: 'itemId, answer, trapType, *tags',
      writingItems: 'itemId, taskType, topicTag, *tags',
      speakingItems: 'itemId, *tags',
      fsrsCards: 'cardId, itemId, due, state, source',
      reviewLogs: 'eventId, cardId, lessonId, clientTs, synced',
      itemProgress: 'itemId, module, chapterId, lessonId, *lessonIds, status, updatedAt',
      dailyActivity: 'dayKey',
      mistakeLedger: 'eventId, dayKey, ts, module, itemId, *errorTags, synced',
      writingDrafts: 'draftId, taskType, lessonId, updatedAt',
      speakingSessions: 'sessionId, updatedAt',
      speakingTakes: 'takeId, topicId, slotKey, lessonId, recordedAt',
      studyPlans: 'dayKey, source',
      lessonProgress: 'lessonId, stageId, status',
      lessonAttempts: 'attemptId, lessonId, finishedAt',
      resourceBookmarks: 'bookmarkId, stageId, lessonId, skillTag, consumed, cleanUrl',
    });
  }
}

export const db = new IeltsPilotDatabase();

const V7_CLEAN_BOOT_FLAG = 'ielts_v7_clean_boot_done';
const LEGACY_LOCAL_STORAGE_KEYS = [
  'ielts_ai_coach_cfg_v3',
  'ielts_sw_healed_v53',
  'ielts_sw_healed_v60',
  'ielts_sw_healed_v61',
];

export async function cleanupLegacyV6StorageOnce(): Promise<void> {
  try {
    if (typeof localStorage !== 'undefined') {
      if (localStorage.getItem(V7_CLEAN_BOOT_FLAG) === '1') return;
      for (const k of LEGACY_LOCAL_STORAGE_KEYS) {
        localStorage.removeItem(k);
      }
      localStorage.setItem(V7_CLEAN_BOOT_FLAG, '1');
    }
    await Dexie.delete('IeltsPilotDB_V32');
  } catch {
    // Ignore if legacy DB does not exist or storage is restricted
  }
}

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

export const FSRS_MASTERED_STABILITY_DAYS = 21;

export function isListeningLexicalWordItem(item: Pick<ListeningItem, 'word' | 'tags'>): boolean {
  const w = item.word.trim();
  if (!/^[A-Za-z][A-Za-z'-]*$/.test(w)) return false;
  const tags = item.tags || [];
  if (tags.includes('letter_spelling') && !tags.includes('days_months')) {
    return false;
  }
  return true;
}

export function cardBelongsToLesson(card: FsrsCardRecord, lessonId: string): boolean {
  if (!lessonId) return false;
  if (card.lessonId === lessonId) return true;
  if (card.lessonIds?.includes(lessonId)) return true;
  return card.source.includes(`主线课 ${lessonId}`);
}

export function serializeEmptyFsrsCard(params: {
  cardId: string;
  itemId: string;
  source: string;
  cardType?: FsrsCardRecord['cardType'];
  lessonId?: string;
  lessonIds?: string[];
  snapshot: CardSnapshot;
  now?: Date;
}): FsrsCardRecord {
  const now = params.now ?? new Date();
  const base = createEmptyCard(now);
  const mergedLessonIds = params.lessonIds
    ? Array.from(new Set(params.lessonIds))
    : params.lessonId
      ? [params.lessonId]
      : undefined;
  const resolvedType: FsrsCardRecord['cardType'] =
    params.cardType ??
    (params.snapshot.cardKind === 'concept'
      ? 'concept'
      : params.snapshot.cardKind === 'writing_collocation'
        ? 'collocation'
        : params.snapshot.cardKind === 'sentence_build'
          ? 'sentence'
          : 'vocab');
  return {
    cardId: params.cardId,
    itemId: params.itemId,
    source: params.source,
    cardType: resolvedType,
    lessonId: params.lessonId,
    lessonIds: mergedLessonIds,
    snapshot: params.snapshot,
    spellingTier: 1,
    spellingStreak: 0,
    due: base.due.getTime(),
    stability: base.stability,
    difficulty: base.difficulty,
    elapsed_days: 0,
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
  cardType?: FsrsCardRecord['cardType'];
  lessonId?: string;
  snapshot: CardSnapshot;
}): Promise<{ card: FsrsCardRecord; created: boolean }> {
  const existing = await db.fsrsCards.where('itemId').equals(params.itemId).first();
  if (existing) {
    let changed = false;
    let updated: FsrsCardRecord = { ...existing };
    if (params.lessonId && !cardBelongsToLesson(existing, params.lessonId)) {
      const nextIds = Array.from(new Set([...(existing.lessonIds || []), params.lessonId]));
      updated = {
        ...updated,
        lessonId: existing.lessonId || params.lessonId,
        lessonIds: nextIds,
      };
      changed = true;
    }
    if (params.cardType && !updated.cardType) {
      updated = { ...updated, cardType: params.cardType };
      changed = true;
    }
    if (params.snapshot.contextSentence && !updated.snapshot.contextSentence) {
      updated = {
        ...updated,
        snapshot: {
          ...updated.snapshot,
          contextSentence: params.snapshot.contextSentence,
          exampleSentence: params.snapshot.exampleSentence ?? updated.snapshot.exampleSentence,
        },
      };
      changed = true;
    }
    if (changed) {
      await db.fsrsCards.put(updated);
      return { card: updated, created: false };
    }
    return { card: existing, created: false };
  }
  const card = serializeEmptyFsrsCard({
    cardId: `card:${params.itemId}`,
    itemId: params.itemId,
    source: params.source,
    cardType: params.cardType,
    lessonId: params.lessonId,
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
      if (!isListeningLexicalWordItem(item)) continue;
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
  await refreshCachedProfileStreak();
}

export async function refreshCachedProfileStreak(now: Date = new Date()): Promise<number> {
  const allDays = await db.dailyActivity.toArray();
  const streak = computeStreakDays(allDays, now);
  const prof = await db.profile.get('singleton');
  if (prof) {
    await db.profile.update('singleton', {
      streakDays: streak,
      lastActiveDayKey: getStudyDayKey(now),
    });
  }
  return streak;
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
    await refreshCachedProfileStreak();
  }
}

export async function recordItemOutcome(params: {
  itemId: string;
  module: ItemProgressRecord['module'];
  chapterId: string;
  isCorrect: boolean;
  latencyMs?: number;
  lessonId?: string;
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

  const prevLessonIds = prev?.lessonIds ?? (prev?.lessonId ? [prev.lessonId] : []);
  const nextLessonIds = params.lessonId
    ? Array.from(new Set([...prevLessonIds, params.lessonId]))
    : prevLessonIds;
  const nextLessonOutcomes = { ...(prev?.lessonOutcomes ?? {}) };
  if (params.lessonId) {
    nextLessonOutcomes[params.lessonId] = params.isCorrect;
  }

  const nextRamp = advanceSpellingRamp(
    { tier: prev?.spellingTier, consecutiveCorrect: prev?.spellingStreak },
    params.isCorrect
  );

  await db.itemProgress.put({
    itemId: params.itemId,
    module: params.module,
    chapterId: params.chapterId,
    lessonId: params.lessonId ?? prev?.lessonId,
    lessonIds: nextLessonIds,
    lessonOutcomes: nextLessonOutcomes,
    status: params.isCorrect ? 'mastered' : 'mistake',
    attempts,
    correctCount,
    bestLatencyMs,
    spellingTier: nextRamp.tier,
    spellingStreak: nextRamp.consecutiveCorrect,
    updatedAt: Date.now(),
  });

  if (params.lessonId) {
    await evaluateStar3(params.lessonId);
  }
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
        if (pack.chapters.listening.length > 0) {
          await db.chapterMeta.where('tier').equals('listening_spell').delete();
        }
        if (pack.chapters.readingVocab.length > 0) {
          await db.chapterMeta.where('tier').equals('reading_vocab').delete();
        }
        if (pack.chapters.collocations.length > 0) {
          await db.chapterMeta.where('tier').equals('collocation').delete();
        }
        const allCh = [
          ...pack.chapters.listening,
          ...pack.chapters.readingVocab,
          ...pack.chapters.collocations,
        ];
        if (allCh.length > 0) await db.chapterMeta.bulkPut(allCh);
      }

      if (pack.listening.length > 0) {
        await db.listeningItems.clear();
        await db.listeningItems.bulkPut(pack.listening);
      }
      if (pack.collocations.length > 0) {
        await db.collocationItems.clear();
        await db.collocationItems.bulkPut(pack.collocations);
      }
      if (pack.reading.length > 0) await db.readingItems.bulkPut(pack.reading);
      if (pack.writing.length > 0) await db.writingItems.bulkPut(pack.writing);
      if (pack.speaking.length > 0) await db.speakingItems.bulkPut(pack.speaking);

      // F1: Errata-safe snapshot sync across ALL card types in CorpusPack (listening + collocations)
      // NEVER touches FSRS scheduling fields (due, stability, difficulty, reps, lapses, state, last_review)!
      const existingCards = await db.fsrsCards.toArray();
      if (existingCards.length > 0) {
        const listenMap = new Map(pack.listening.map((x) => [x.itemId, x]));
        const collocMap = new Map(pack.collocations.map((x) => [x.itemId, x]));
        for (const c of existingCards) {
          const listenItem = listenMap.get(c.itemId);
          if (listenItem) {
            const prevPrimary = (c.snapshot.answers[0] || '').toLowerCase();
            const nextPrimary = (listenItem.answers[0] || '').toLowerCase();
            const answerChanged = prevPrimary !== nextPrimary;
            const metaChanged =
              c.snapshot.zhHint !== listenItem.zh ||
              c.snapshot.phonetic !== listenItem.phonetic ||
              c.snapshot.pos !== listenItem.pos;
            if (answerChanged || metaChanged) {
              errataUpdatedCards++;
              await db.fsrsCards.update(c.cardId, {
                errataUpdated: c.errataUpdated || answerChanged,
                snapshot: {
                  ...c.snapshot,
                  word: listenItem.answers[0].replace(/^\([^)]+\)\s*/, ''),
                  prompt: `${listenItem.pos} ${listenItem.zh.split('（')[0]}`,
                  answers: listenItem.answers,
                  phonetic: listenItem.phonetic,
                  pos: listenItem.pos,
                  zhHint: listenItem.zh,
                  detail: listenItem.zh,
                },
              });
            }
            continue;
          }

          const colItem = collocMap.get(c.itemId);
          if (colItem) {
            const prevPhrase = (c.snapshot.answers[0] || '').toLowerCase();
            const nextPhrase = colItem.phrase.toLowerCase();
            const phraseChanged = prevPhrase !== nextPhrase;
            const zhChanged = c.snapshot.prompt !== colItem.zh;
            if (phraseChanged || zhChanged) {
              errataUpdatedCards++;
              await db.fsrsCards.update(c.cardId, {
                errataUpdated: c.errataUpdated || phraseChanged,
                snapshot: {
                  ...c.snapshot,
                  word: colItem.phrase,
                  prompt: colItem.zh,
                  answers: [colItem.phrase],
                  clozePattern: buildClozePattern(colItem.phrase),
                  detail: `${colItem.phrase} — ${colItem.zh}`,
                },
              });
            }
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
        streakDays: 0,
        lastActiveDayKey: todayKey,
        onboardingStage: 'welcome' as const,
        onboardingDone: false,
        dailyGoalMinutes: 30 as const,
        reminderTime: '20:00',
        postOnboardingOpens: 0,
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

export async function upsertReadingVocabPack(
  parsed: ReturnType<typeof ReadingVocabPackSchema.parse>
): Promise<{ itemCount: number; errataUpdatedCards: number }> {
  let errataUpdatedCards = 0;
  await db.transaction(
    'rw',
    [db.chapterMeta, db.readingVocabItems, db.fsrsCards, db.profile],
    async () => {
      if (parsed.units.length > 0) {
        await db.chapterMeta.where('tier').equals('reading_vocab').delete();
        await db.chapterMeta.bulkPut(parsed.units);
      }
      if (parsed.items.length > 0) {
        await db.readingVocabItems.clear();
      }
      for (let i = 0; i < parsed.items.length; i += 600) {
        await db.readingVocabItems.bulkPut(parsed.items.slice(i, i + 600));
      }

      // F1 #3: Errata sync for reading_vocab FSRS cards without touching scheduling fields!
      const existingCards = await db.fsrsCards.toArray();
      if (existingCards.length > 0 && parsed.items.length > 0) {
        const rvMap = new Map(parsed.items.map((x) => [x.itemId, x]));
        for (const c of existingCards) {
          const rv = rvMap.get(c.itemId);
          if (!rv) continue;
          const nextDetail = `${rv.pos} ${rv.zh}`;
          const wordChanged = c.snapshot.word.toLowerCase() !== rv.word.toLowerCase();
          const zhChanged = (c.snapshot.answers[0] || '') !== rv.zh || c.snapshot.detail !== nextDetail;
          if (wordChanged || zhChanged) {
            errataUpdatedCards++;
            await db.fsrsCards.update(c.cardId, {
              errataUpdated: c.errataUpdated || wordChanged,
              snapshot: {
                ...c.snapshot,
                word: rv.word,
                prompt: rv.word,
                answers: [rv.zh],
                phonetic: rv.phonetic,
                pos: rv.pos,
                detail: nextDetail,
              },
            });
          }
        }
      }

      // F1 #2: Record reading_vocab_core version inside the same transaction so partial failure never writes version!
      const todayKey = getStudyDayKey();
      const prof = (await db.profile.get('singleton')) ?? {
        id: 'singleton',
        targetPreset: '6.5',
        defaultSpeed: 1.2,
        accent: 'en-GB',
        soundEnabled: true,
        splitSoftKeyboard: false,
        importedPacks: [],
        streakDays: 0,
        lastActiveDayKey: todayKey,
        onboardingStage: 'welcome' as const,
        onboardingDone: false,
        dailyGoalMinutes: 30 as const,
        reminderTime: '20:00',
        postOnboardingOpens: 0,
      };
      const filtered = prof.importedPacks.filter(
        (p) => p.packId !== 'reading_vocab_core' && p.packId !== parsed.packId
      );
      filtered.push({
        packId: 'reading_vocab_core',
        packName: '阅读学术词表',
        version: parsed.version,
        importedAt: Date.now(),
      });
      await db.profile.put({ ...prof, importedPacks: filtered });
    }
  );
  return { itemCount: parsed.items.length, errataUpdatedCards };
}

export async function streamReadingVocabIfNeeded(
  expectedVersion?: string
): Promise<{ errataUpdatedCards: number }> {
  const [rCount, prof] = await Promise.all([
    db.readingVocabItems.count(),
    db.profile.get('singleton'),
  ]);
  const recorded = prof?.importedPacks.find(
    (p) => p.packId === 'reading_vocab_core' || p.packId === 'reading_vocab_core_v4_0'
  );
  if (
    rCount > 0 &&
    recorded &&
    (!expectedVersion || recorded.version === expectedVersion)
  ) {
    return { errataUpdatedCards: 0 };
  }
  try {
    const baseUrl = import.meta.env.BASE_URL || './';
    const packUrl = `${baseUrl.endsWith('/') ? baseUrl : baseUrl + '/'}packs/reading_vocab_core.json`;
    const resp = await fetch(packUrl);
    if (!resp.ok) return { errataUpdatedCards: 0 };
    const raw = await resp.json();
    const parsed = ReadingVocabPackSchema.parse(raw);
    const res = await upsertReadingVocabPack(parsed);
    return { errataUpdatedCards: res.errataUpdatedCards };
  } catch {
    return { errataUpdatedCards: 0 };
  }
}

export function buildConceptSnapshotFromSlide(
  lesson: Pick<InteractiveLesson, 'lessonId' | 'title'>,
  slide: InteractiveLesson['slides'][number]
): CardSnapshot | null {
  if (!slide.quickCheck) return null;
  const correctAns =
    slide.quickCheck.options[slide.quickCheck.correctIndex] || slide.quickCheck.options[0] || '';
  return {
    word: slide.headline,
    cardKind: 'concept',
    prompt: slide.quickCheck.question,
    answers: [correctAns],
    detail: slide.quickCheck.why,
    slideId: slide.slideId,
    lessonId: lesson.lessonId,
    conceptBadge: slide.badge,
    headline: slide.headline,
    question: slide.quickCheck.question,
    options: [...slide.quickCheck.options],
    correctIndex: slide.quickCheck.correctIndex,
    why: slide.quickCheck.why,
    exampleSentence: slide.visualExample?.sentence,
    exampleZh: slide.visualExample?.zhTranslation,
    exampleHighlights: slide.visualExample?.highlights
      ? [...slide.visualExample.highlights]
      : undefined,
  };
}

export async function enrollLessonConceptCards(
  lesson: InteractiveLesson,
  options?: { forceManual?: boolean }
): Promise<number> {
  if (!options?.forceManual) {
    const prof = await db.profile.get('singleton');
    const exemptSet = new Set<StageId>(prof?.roadmap?.exemptStageIds || []);
    if (exemptSet.has(lesson.stageId)) {
      return 0;
    }
  }

  const existingIds = new Set((await db.fsrsCards.toArray()).map((c) => c.cardId));
  const toCreate: FsrsCardRecord[] = [];

  for (const slide of lesson.slides) {
    const snap = buildConceptSnapshotFromSlide(lesson, slide);
    if (!snap) continue;
    const cid = `concept:${slide.slideId}`;
    if (existingIds.has(cid)) continue;
    existingIds.add(cid);
    toCreate.push(
      serializeEmptyFsrsCard({
        cardId: cid,
        itemId: cid,
        source: `课程要点 · ${lesson.lessonId} ${lesson.title}`,
        cardType: 'concept',
        lessonId: lesson.lessonId,
        lessonIds: [lesson.lessonId],
        snapshot: snap,
      })
    );
  }

  if (toCreate.length > 0) {
    await db.fsrsCards.bulkPut(toCreate);
  }
  return toCreate.length;
}

export async function enrollStageConceptCards(stagePack: StagePackV6): Promise<number> {
  let totalAdded = 0;
  for (const lesson of stagePack.lessons) {
    totalAdded += await enrollLessonConceptCards(lesson, { forceManual: true });
  }
  return totalAdded;
}

export async function syncStagePackErrata(pack: StagePackV6): Promise<number> {
  const existingCards = await db.fsrsCards.toArray();
  if (existingCards.length === 0) return 0;

  const vocabMap = new Map<
    string,
    { lesson: InteractiveLesson; v: InteractiveLesson['vocabDrills'][number] }
  >();
  const sentMap = new Map<
    string,
    { fullSentence: string; zhPrompt: string; grammarHint?: string }
  >();
  const conceptMap = new Map<string, CardSnapshot>();

  for (const lesson of pack.lessons) {
    for (const v of lesson.vocabDrills) {
      vocabMap.set(v.itemId, { lesson, v });
    }
    for (const slide of lesson.slides) {
      const snap = buildConceptSnapshotFromSlide(lesson, slide);
      if (snap) {
        conceptMap.set(`concept:${slide.slideId}`, snap);
      }
    }
    lesson.scaffoldedDrills.forEach((d, idx) => {
      if (d.kind === 'dual_mode_sentence_builder') {
        sentMap.set(`sent_${lesson.lessonId}_d${idx}`, {
          fullSentence: d.fullSentence,
          zhPrompt: d.zhPrompt,
          grammarHint: d.grammarHint,
        });
      }
    });
  }

  let updated = 0;
  await db.transaction('rw', db.fsrsCards, async () => {
    for (const c of existingCards) {
      const hitV = vocabMap.get(c.itemId);
      if (hitV) {
        const { lesson, v } = hitV;
        const isListeningOrBasic =
          lesson.stageId === 'stage_1' ||
          lesson.stageId === 'stage_2' ||
          lesson.skillTag === 'listening';
        const nextAnswers = isListeningOrBasic ? [v.word] : [v.zh];
        const nextDetail = v.morphemeTip
          ? `${v.pos} ${v.zh} ｜ 💡 ${v.morphemeTip}`
          : `${v.pos} ${v.zh}`;
        const changed =
          c.snapshot.word !== v.word ||
          (c.snapshot.answers[0] || '') !== nextAnswers[0] ||
          c.snapshot.zhHint !== v.zh ||
          c.snapshot.morphemeTip !== v.morphemeTip ||
          c.snapshot.detail !== nextDetail;
        if (changed) {
          updated++;
          await db.fsrsCards.update(c.cardId, {
            errataUpdated: c.errataUpdated || c.snapshot.word !== v.word,
            snapshot: {
              ...c.snapshot,
              word: v.word,
              prompt: isListeningOrBasic ? `${v.pos} ${v.zh}` : v.word,
              answers: nextAnswers,
              phonetic: v.phonetic,
              pos: v.pos,
              zhHint: v.zh,
              detail: nextDetail,
              syllables: v.syllables,
              morphemeTip: v.morphemeTip,
            },
          });
        }
        continue;
      }

      const hitS = sentMap.get(c.itemId);
      if (hitS) {
        const changed =
          c.snapshot.word !== hitS.fullSentence || c.snapshot.prompt !== hitS.zhPrompt;
        if (changed) {
          updated++;
          await db.fsrsCards.update(c.cardId, {
            errataUpdated: true,
            snapshot: {
              ...c.snapshot,
              word: hitS.fullSentence,
              prompt: hitS.zhPrompt,
              answers: [hitS.fullSentence],
              detail: `${hitS.fullSentence} — ${hitS.zhPrompt}`,
            },
          });
        }
        continue;
      }

      const hitConcept = conceptMap.get(c.cardId) || conceptMap.get(c.itemId);
      if (hitConcept) {
        const prevOpts = JSON.stringify(c.snapshot.options || []);
        const nextOpts = JSON.stringify(hitConcept.options || []);
        const changed =
          c.snapshot.headline !== hitConcept.headline ||
          c.snapshot.question !== hitConcept.question ||
          c.snapshot.correctIndex !== hitConcept.correctIndex ||
          c.snapshot.why !== hitConcept.why ||
          c.snapshot.exampleSentence !== hitConcept.exampleSentence ||
          prevOpts !== nextOpts;
        if (changed) {
          updated++;
          await db.fsrsCards.update(c.cardId, {
            errataUpdated: true,
            snapshot: {
              ...c.snapshot,
              ...hitConcept,
            },
          });
        }
      }
    }
  });
  return updated;
}

export async function migrateLegacyOnboardingProfileIfNeeded(): Promise<boolean> {
  const prof = await db.profile.get('singleton');
  if (!prof || prof.onboardingStage !== undefined) return false;
  const [lpCount, cardCount] = await Promise.all([
    db.lessonProgress.count(),
    db.fsrsCards.count(),
  ]);
  if (lpCount > 0 || cardCount > 0 || prof.onboardingDone) {
    await db.profile.update('singleton', {
      onboardingStage: 'done',
      onboardingDone: true,
      postOnboardingOpens: prof.postOnboardingOpens ?? 1,
    });
    return true;
  }
  return false;
}

export async function bootstrapStarterPackIfNeeded(
  manifest?: CurriculumManifestV6
): Promise<{ errataUpdatedCards: number }> {
  await cleanupLegacyV6StorageOnce();
  await requestStoragePersistence();
  await migrateLegacyOnboardingProfileIfNeeded();
  const [existingProfile, listenCount] = await Promise.all([
    db.profile.get('singleton'),
    db.listeningItems.count(),
  ]);

  if (existingProfile) {
    await refreshCachedProfileStreak();
  }

  const expectedStarterVersion = manifest?.contentVersions.starter_public;
  const recordedStarter = existingProfile?.importedPacks.find(
    (p) => p.packId === 'starter_public' || p.packId.startsWith('starter_public')
  );

  let totalErrataUpdated = 0;
  const needsStarterImport =
    listenCount === 0 ||
    !recordedStarter ||
    (Boolean(expectedStarterVersion) && recordedStarter.version !== expectedStarterVersion);

  if (needsStarterImport) {
    const baseUrl = import.meta.env.BASE_URL || './';
    const packUrl = `${baseUrl.endsWith('/') ? baseUrl : baseUrl + '/'}packs/starter_public.json`;
    const resp = await fetch(packUrl);
    if (!resp.ok) {
      throw new Error(`题库资源加载失败 (${resp.status})`);
    }
    const rawPack = await resp.json();
    const validated = CorpusPackSchema.parse(rawPack);
    const upRes = await upsertCorpusPack(validated);
    totalErrataUpdated += upRes.errataUpdatedCards;

    const existingCards = await db.fsrsCards.count();
    if (existingCards === 0) {
      const seedCards: FsrsCardRecord[] = [];
      const listenSeeds = [
        ...validated.listening.filter((x) => x.tags.includes('double_consonant')).slice(0, 5),
        ...validated.listening.filter((x) => x.tags.includes('context_cloze')).slice(0, 5),
      ];
      if (listenSeeds.length < 10) {
        for (const item of validated.listening) {
          if (listenSeeds.length >= 10) break;
          if (!listenSeeds.some((x) => x.itemId === item.itemId)) listenSeeds.push(item);
        }
      }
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

  const rvRes = await streamReadingVocabIfNeeded(manifest?.contentVersions.reading_vocab_core);
  totalErrataUpdated += rvRes.errataUpdatedCards;
  return { errataUpdatedCards: totalErrataUpdated };
}

// ==================== F3: V7 Zod-Validated Sync Code & Full Audio Backup ====================
export interface BackupSizeEstimate {
  exceedsLimit: boolean;
  estimatedBytes: number;
  maxBytes: number;
  candidateTakes: Array<{
    takeId: string;
    topicId: string;
    slotKey: string;
    durationSec: number;
    recordedAt: number;
    pinned?: boolean;
    estimatedBytes: number;
  }>;
}

export async function estimateFullBackupSize(
  maxBytes = DEFAULT_MAX_BACKUP_BYTES
): Promise<BackupSizeEstimate> {
  const allTakes = await db.speakingTakes.orderBy('recordedAt').reverse().toArray();
  let audioB64Bytes = 0;
  const candidateTakes = allTakes.map((t) => {
    const rawBytes = t.blob ? t.blob.size : t.audioBase64 ? t.audioBase64.length : 0;
    const b64Bytes = t.blob ? Math.ceil(rawBytes * 1.37) + 220 : rawBytes + 220;
    audioB64Bytes += b64Bytes;
    return {
      takeId: t.takeId,
      topicId: t.topicId,
      slotKey: t.slotKey,
      durationSec: t.durationSec,
      recordedAt: t.recordedAt,
      pinned: t.pinned,
      estimatedBytes: b64Bytes,
    };
  });

  // Base JSON metadata overhead (~350KB typical)
  const baseOverhead = 350 * 1024;
  const estimatedBytes = baseOverhead + audioB64Bytes;
  return {
    exceedsLimit: estimatedBytes > maxBytes,
    estimatedBytes,
    maxBytes,
    candidateTakes,
  };
}

export async function exportProgressSnapshotV7(options?: {
  includeAudio?: boolean;
  selectedTakeIds?: ReadonlySet<string>;
  maxBytes?: number;
}): Promise<ProgressSnapshotV7> {
  const includeAudio = options?.includeAudio ?? false;
  const maxBytes = options?.maxBytes ?? DEFAULT_MAX_BACKUP_BYTES;
  const exportedAt = Date.now();

  if (db.profile) {
    const prof = await db.profile.get('singleton');
    if (prof) {
      await db.profile.update('singleton', { lastBackupExportedAt: exportedAt });
    }
  }

  const [
    profile,
    fsrsCards,
    reviewLogs,
    itemProgress,
    dailyActivity,
    mistakeLedger,
    writingDrafts,
    studyPlans,
    lessonProgress,
    lessonAttempts,
    resourceBookmarks,
    rawSessions,
    rawTakes,
  ] = await Promise.all([
    db.profile.get('singleton'),
    db.fsrsCards.toArray(),
    db.reviewLogs.toArray(),
    db.itemProgress.toArray(),
    db.dailyActivity.toArray(),
    db.mistakeLedger.toArray(),
    db.writingDrafts.toArray(),
    db.studyPlans.toArray(),
    db.lessonProgress.toArray(),
    db.lessonAttempts.toArray(),
    db.resourceBookmarks.toArray(),
    db.speakingSessions.toArray(),
    includeAudio ? db.speakingTakes.toArray() : Promise.resolve([]),
  ]);

  const speakingSessions = rawSessions.map((s) => ({
    sessionId: s.sessionId,
    title: s.title,
    keywords: s.keywords,
    updatedAt: s.updatedAt,
  }));

  const speakingTakes: SerializedSpeakingTakeV7[] = [];
  if (includeAudio) {
    let totalEncodedBytes = 0;
    const filteredTakes = options?.selectedTakeIds
      ? rawTakes.filter((t) => options.selectedTakeIds!.has(t.takeId))
      : rawTakes;

    for (const t of filteredTakes) {
      let audioBase64 = t.audioBase64;
      if (!audioBase64 && t.blob) {
        audioBase64 = await blobToBase64Chunked(t.blob);
      }
      totalEncodedBytes += (audioBase64?.length || 0) + 200;
      if (!options?.selectedTakeIds && totalEncodedBytes > maxBytes) {
        throw new Error(
          `BACKUP_SIZE_EXCEEDED:录音备份总大小超过 ${Math.round(maxBytes / (1024 * 1024))}MB 保护上限，请选择需要导出的录音条目`
        );
      }
      speakingTakes.push({
        takeId: t.takeId,
        topicId: t.topicId,
        slotKey: t.slotKey,
        lessonId: t.lessonId,
        audioBase64,
        mimeType: t.mimeType,
        durationSec: t.durationSec,
        recordedAt: t.recordedAt,
        pinned: t.pinned,
        transcript: t.transcript,
      });
    }
  }

  return {
    schemaVersion: 7,
    format: includeAudio ? 'full_file' : 'sync_code',
    exportedAt,
    profile,
    fsrsCards,
    reviewLogs,
    itemProgress,
    dailyActivity,
    mistakeLedger,
    writingDrafts,
    studyPlans,
    lessonProgress,
    lessonAttempts,
    resourceBookmarks,
    speakingSessions,
    speakingTakes,
  };
}

export async function exportCompactMigrationCode(): Promise<string> {
  const snap = await exportProgressSnapshotV7({ includeAudio: false });
  const json = JSON.stringify(snap);
  const bytes = new TextEncoder().encode(json);
  return `${V7_SYNC_CODE_PREFIX}${encodeBytesToBase64Chunked(bytes)}`;
}

export async function exportFullBackupFileBlob(options?: {
  selectedTakeIds?: ReadonlySet<string>;
  maxBytes?: number;
}): Promise<{ blob: Blob; filename: string; snapshot: ProgressSnapshotV7 }> {
  const snapshot = await exportProgressSnapshotV7({
    includeAudio: true,
    selectedTakeIds: options?.selectedTakeIds,
    maxBytes: options?.maxBytes,
  });
  const datePart = new Date(snapshot.exportedAt).toISOString().slice(0, 10).replace(/-/g, '');
  const filename = `ielts-pilot-backup-${datePart}.json`;

  // Build Blob via chunked parts to avoid a single huge string concatenation spike on iOS Safari (F3 #3)
  const { speakingTakes, ...metaOnly } = snapshot;
  const metaJson = JSON.stringify(metaOnly);
  const prefix = metaJson.slice(0, -1) + ',"speakingTakes":[';
  const blobParts: BlobPart[] = [prefix];
  speakingTakes.forEach((t, idx) => {
    if (idx > 0) blobParts.push(',');
    blobParts.push(JSON.stringify(t));
  });
  blobParts.push(']}');

  return {
    blob: new Blob(blobParts, { type: 'application/json' }),
    filename,
    snapshot,
  };
}

export async function applyValidatedBackupV7(preview: BackupPreviewInfo): Promise<{
  cardsRestored: number;
  lessonsRestored: number;
  logsRestored: number;
  takesRestored: number;
}> {
  const snap = preview.snapshot;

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
      db.lessonAttempts,
      db.resourceBookmarks,
      db.speakingSessions,
      db.speakingTakes,
    ],
    async () => {
      // F3 #6: Timestamp-based merge across every table!
      if (snap.profile) {
        const curProf = await db.profile.get('singleton');
        if (!curProf) {
          await db.profile.put(snap.profile);
        } else {
          const curAssessed = curProf.roadmap?.assessedAt || '';
          const incAssessed = snap.profile.roadmap?.assessedAt || '';
          await db.profile.put({
            ...curProf,
            ...snap.profile,
            importedPacks: curProf.importedPacks.length >= snap.profile.importedPacks.length
              ? curProf.importedPacks
              : snap.profile.importedPacks,
            roadmap: incAssessed >= curAssessed ? (snap.profile.roadmap ?? curProf.roadmap) : curProf.roadmap,
          });
        }
      }

      if (snap.fsrsCards.length > 0) {
        const curCards = new Map((await db.fsrsCards.toArray()).map((c) => [c.cardId, c]));
        const toPut: FsrsCardRecord[] = [];
        for (const inc of snap.fsrsCards) {
          const cur = curCards.get(inc.cardId);
          if (!cur || (inc.last_review ?? 0) >= (cur.last_review ?? 0)) {
            toPut.push(inc);
          }
        }
        if (toPut.length > 0) await db.fsrsCards.bulkPut(toPut);
      }

      if (snap.reviewLogs.length > 0) {
        const curLogs = new Map((await db.reviewLogs.toArray()).map((l) => [l.eventId, l]));
        const toPut = snap.reviewLogs.filter((inc) => {
          const cur = curLogs.get(inc.eventId);
          return !cur || inc.clientTs >= cur.clientTs;
        });
        if (toPut.length > 0) await db.reviewLogs.bulkPut(toPut);
      }

      if (snap.itemProgress.length > 0) {
        const curProg = new Map((await db.itemProgress.toArray()).map((p) => [p.itemId, p]));
        const toPut = snap.itemProgress.filter((inc) => {
          const cur = curProg.get(inc.itemId);
          return !cur || inc.updatedAt >= cur.updatedAt;
        });
        if (toPut.length > 0) await db.itemProgress.bulkPut(toPut);
      }

      if (snap.dailyActivity.length > 0) {
        const curDays = new Map((await db.dailyActivity.toArray()).map((d) => [d.dayKey, d]));
        const mergedDays: DailyActivityRecord[] = snap.dailyActivity.map((inc) => {
          const cur = curDays.get(inc.dayKey);
          if (!cur) return inc;
          return {
            dayKey: inc.dayKey,
            reviewsCount: Math.max(cur.reviewsCount, inc.reviewsCount),
            listeningCount: Math.max(cur.listeningCount, inc.listeningCount),
            readingCount: Math.max(cur.readingCount, inc.readingCount),
            outputCount: Math.max(cur.outputCount, inc.outputCount),
            completedSteps: Array.from(new Set([...cur.completedSteps, ...inc.completedSteps])),
          };
        });
        await db.dailyActivity.bulkPut(mergedDays);
      }

      if (snap.mistakeLedger.length > 0) {
        await db.mistakeLedger.bulkPut(snap.mistakeLedger);
      }

      if (snap.writingDrafts.length > 0) {
        const curDrafts = new Map((await db.writingDrafts.toArray()).map((d) => [d.draftId, d]));
        const toPut = snap.writingDrafts.filter((inc) => {
          const cur = curDrafts.get(inc.draftId);
          return !cur || inc.updatedAt >= cur.updatedAt;
        });
        if (toPut.length > 0) await db.writingDrafts.bulkPut(toPut);
      }

      if (snap.studyPlans.length > 0) {
        const curPlans = new Map((await db.studyPlans.toArray()).map((p) => [p.dayKey, p]));
        const toPut = snap.studyPlans.filter((inc) => {
          const cur = curPlans.get(inc.dayKey);
          return !cur || inc.updatedAt >= cur.updatedAt;
        });
        if (toPut.length > 0) await db.studyPlans.bulkPut(toPut);
      }

      if (snap.lessonProgress.length > 0) {
        const curLP = new Map((await db.lessonProgress.toArray()).map((l) => [l.lessonId, l]));
        const toPut = snap.lessonProgress.filter((inc) => {
          const cur = curLP.get(inc.lessonId);
          if (!cur) return true;
          if ((inc.stars ?? 0) > (cur.stars ?? 0)) return true;
          return inc.updatedAt >= cur.updatedAt && (inc.stars ?? 0) >= (cur.stars ?? 0);
        });
        if (toPut.length > 0) await db.lessonProgress.bulkPut(toPut);
      }

      if (snap.lessonAttempts.length > 0) {
        await db.lessonAttempts.bulkPut(snap.lessonAttempts);
      }

      if (snap.resourceBookmarks.length > 0) {
        await db.resourceBookmarks.bulkPut(snap.resourceBookmarks);
      }

      if (snap.speakingSessions.length > 0) {
        const curSess = new Map((await db.speakingSessions.toArray()).map((s) => [s.sessionId, s]));
        for (const inc of snap.speakingSessions) {
          const cur = curSess.get(inc.sessionId);
          if (!cur || inc.updatedAt >= cur.updatedAt) {
            await db.speakingSessions.put({
              sessionId: inc.sessionId,
              title: inc.title,
              keywords: inc.keywords,
              updatedAt: inc.updatedAt,
            });
          }
        }
      }

      if (snap.speakingTakes.length > 0) {
        const curTakes = new Map((await db.speakingTakes.toArray()).map((t) => [t.takeId, t]));
        const takesToPut: SpeakingTakeRecord[] = [];
        for (const inc of snap.speakingTakes) {
          const cur = curTakes.get(inc.takeId);
          if (!cur || inc.recordedAt >= cur.recordedAt) {
            const blob = inc.audioBase64 ? base64ToBlob(inc.audioBase64, inc.mimeType) : cur?.blob;
            takesToPut.push({
              takeId: inc.takeId,
              topicId: inc.topicId,
              slotKey: inc.slotKey,
              lessonId: inc.lessonId,
              blob,
              mimeType: inc.mimeType,
              durationSec: inc.durationSec,
              recordedAt: inc.recordedAt,
              pinned: inc.pinned,
              transcript: inc.transcript,
            });
          }
        }
        if (takesToPut.length > 0) await db.speakingTakes.bulkPut(takesToPut);
      }
    }
  );

  await refreshCachedProfileStreak();

  return {
    cardsRestored: snap.fsrsCards.length,
    lessonsRestored: snap.lessonProgress.length,
    logsRestored: snap.reviewLogs.length,
    takesRestored: snap.speakingTakes.length,
  };
}

export async function importProgressFromCodeOrJson(raw: string): Promise<{
  cardsRestored: number;
  lessonsRestored: number;
  logsRestored: number;
  takesRestored: number;
}> {
  const preview = parseAndValidateBackupV7(raw);
  return await applyValidatedBackupV7(preview);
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

export async function loadCurriculumManifestV6(forceReload = false): Promise<CurriculumManifestV6> {
  if (cachedManifestV6 && !forceReload) return cachedManifestV6;
  const resp = await fetch(resolvePublicPackUrl('v6/manifest.json'));
  if (!resp.ok) {
    throw new Error(`六阶课程目录清单加载失败 (${resp.status})`);
  }
  const raw = await resp.json();
  const parsed = CurriculumManifestV6Schema.parse(raw);

  // F1 #4: Clear in-memory stage/special caches whenever contentVersions change!
  if (cachedManifestV6) {
    const prevV = cachedManifestV6.contentVersions;
    const nextV = parsed.contentVersions;
    for (const sid of ['stage_1', 'stage_2', 'stage_3', 'stage_4', 'stage_5', 'stage_6'] as const) {
      if (prevV[sid] !== nextV[sid]) cachedStagePacksV6.delete(sid);
    }
    if (prevV.paraphrase_bank !== nextV.paraphrase_bank) cachedParaphraseBankV6 = null;
    if (prevV.sentences_100 !== nextV.sentences_100) cachedHundredSentencesV6 = null;
  }

  cachedManifestV6 = parsed;
  return cachedManifestV6;
}

export function clearCurriculumMemoryCaches(): void {
  cachedManifestV6 = null;
  cachedStagePacksV6.clear();
  cachedParaphraseBankV6 = null;
  cachedHundredSentencesV6 = null;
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
  // F1 #3: Automatically sync errata for any enrolled lesson vocab/sentence cards in this stage
  void syncStagePackErrata(parsed);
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

export function buildLessonVocabEnrollmentPlan(
  lesson: InteractiveLesson,
  vocabList: InteractiveLesson['vocabDrills'],
  existingCards: readonly FsrsCardRecord[]
): { toPut: FsrsCardRecord[]; newlyCreatedCount: number } {
  const byItemId = new Map(existingCards.map((c) => [c.itemId, c]));
  const byWordLower = new Map(existingCards.map((c) => [c.snapshot.word.trim().toLowerCase(), c]));
  const toPut: FsrsCardRecord[] = [];
  let newlyCreatedCount = 0;

  const isListeningOrBasic =
    lesson.stageId === 'stage_1' ||
    lesson.stageId === 'stage_2' ||
    lesson.skillTag === 'listening';

  for (const v of vocabList) {
    const wl = v.word.trim().toLowerCase();
    const matched = byItemId.get(v.itemId) || byWordLower.get(wl);
    if (matched) {
      if (!cardBelongsToLesson(matched, lesson.lessonId)) {
        const nextIds = Array.from(new Set([...(matched.lessonIds || []), lesson.lessonId]));
        const updated: FsrsCardRecord = {
          ...matched,
          lessonId: matched.lessonId || lesson.lessonId,
          lessonIds: nextIds,
        };
        toPut.push(updated);
        byItemId.set(updated.itemId, updated);
        byWordLower.set(wl, updated);
      }
      continue;
    }

    const created = serializeEmptyFsrsCard({
      cardId: `card:${v.itemId}`,
      itemId: v.itemId,
      source: `主线课 ${lesson.lessonId} · ${lesson.title}`,
      cardType: 'vocab',
      lessonId: lesson.lessonId,
      lessonIds: [lesson.lessonId],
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
    });
    toPut.push(created);
    byItemId.set(created.itemId, created);
    byWordLower.set(wl, created);
    newlyCreatedCount++;
  }

  return { toPut, newlyCreatedCount };
}

export async function enrollLessonVocabDrills(lesson: InteractiveLesson): Promise<number> {
  const existingCards = await db.fsrsCards.toArray();
  const { toPut, newlyCreatedCount } = buildLessonVocabEnrollmentPlan(
    lesson,
    lesson.vocabDrills,
    existingCards
  );
  if (toPut.length > 0) {
    await db.fsrsCards.bulkPut(toPut);
  }
  return newlyCreatedCount;
}

export async function completeInteractiveLesson(
  lesson: InteractiveLesson,
  summary: LessonAttemptSummary
): Promise<{ newlyEnrolledCards: number; stars: 0 | 1 | 2 | 3 }> {
  const now = summary.finishedAt || Date.now();
  const attemptRecord: LessonAttemptRecord = {
    attemptId: summary.attemptId || generateUuidV7(now),
    lessonId: lesson.lessonId,
    startedAt: summary.startedAt || now,
    finishedAt: now,
    drillResults: summary.drillResults,
    earnedStars: summary.earnedStars,
  };

  if (summary.earnedStars === 0) {
    let keptStars: 0 | 1 | 2 | 3 = 0;
    await db.transaction('rw', [db.lessonProgress, db.lessonAttempts], async () => {
      await db.lessonAttempts.put(attemptRecord);
      const prev = await db.lessonProgress.get(lesson.lessonId);
      keptStars = (prev?.stars ?? 0) as 0 | 1 | 2 | 3;
      await db.lessonProgress.put({
        lessonId: lesson.lessonId,
        stageId: lesson.stageId,
        arenaJumpModule: lesson.arenaJumpModule,
        status: prev?.status === 'completed' ? 'completed' : 'in_progress',
        stars: keptStars,
        stepsDone: (prev?.stepsDone ?? 0) | summary.stepsDoneMask,
        bestSolvedRatio: Math.max(prev?.bestSolvedRatio ?? 0, summary.solvedRatio),
        star3EvidenceAt: prev?.star3EvidenceAt,
        star3SelfReported: prev?.star3SelfReported,
        completedSteps: prev?.completedSteps ?? 3,
        enrolledVocabCount: prev?.enrolledVocabCount ?? 0,
        completedAt: prev?.completedAt,
        updatedAt: now,
      });
    });
    return { newlyEnrolledCards: 0, stars: keptStars };
  }

  const newlyEnrolledVocab = await enrollLessonVocabDrills(lesson);
  const existingCards = await db.fsrsCards.toArray();
  const seenItemIds = new Set(existingCards.map((c) => c.itemId));
  const seenWords = new Set(existingCards.map((c) => c.snapshot.word.toLowerCase()));
  const newCards: FsrsCardRecord[] = [];

  // D7: Enroll solved dual_mode_sentence_builder sentences as `sentence_build` FSRS cards!
  for (const dIdx of summary.solvedSentenceIndices) {
    const drill = lesson.scaffoldedDrills[dIdx];
    if (!drill || drill.kind !== 'dual_mode_sentence_builder') continue;
    const sentItemId = `sent_${lesson.lessonId}_d${dIdx}`;
    const sentNorm = drill.fullSentence.trim().toLowerCase();
    if (seenItemIds.has(sentItemId) || seenWords.has(sentNorm)) continue;
    seenItemIds.add(sentItemId);
    seenWords.add(sentNorm);

    newCards.push(
      serializeEmptyFsrsCard({
        cardId: `card:${sentItemId}`,
        itemId: sentItemId,
        source: `主线课 ${lesson.lessonId} · 整句造句`,
        lessonId: lesson.lessonId,
        lessonIds: [lesson.lessonId],
        snapshot: {
          word: drill.fullSentence,
          cardKind: 'sentence_build',
          prompt: drill.zhPrompt,
          answers: [drill.fullSentence],
          zhHint: drill.grammarHint || '请根据中文提示整句盲敲英文句子',
          detail: `${drill.fullSentence} — ${drill.zhPrompt}`,
        },
      })
    );
  }

  const totalNewlyEnrolled = newlyEnrolledVocab + newCards.length;
  let finalStars: 1 | 2 | 3 = summary.earnedStars;
  await db.transaction('rw', [db.lessonProgress, db.lessonAttempts, db.fsrsCards], async () => {
    await db.lessonAttempts.put(attemptRecord);
    if (newCards.length > 0) {
      await db.fsrsCards.bulkPut(newCards);
    }
    const prev = await db.lessonProgress.get(lesson.lessonId);
    const prevEarnedStars = prev?.trialStar && prev.status !== 'completed' ? 0 : prev?.stars || 0;
    finalStars = Math.max(prevEarnedStars, summary.earnedStars) as 1 | 2 | 3;
    await db.lessonProgress.put({
      lessonId: lesson.lessonId,
      stageId: lesson.stageId,
      arenaJumpModule: lesson.arenaJumpModule ?? prev?.arenaJumpModule,
      status: 'completed',
      stars: finalStars,
      trialCompleted: prev?.trialCompleted,
      trialStar: false,
      stepsDone: 15,
      bestSolvedRatio: Math.max(prev?.bestSolvedRatio ?? 0, summary.solvedRatio),
      star3EvidenceAt: prev?.star3EvidenceAt,
      star3SelfReported: prev?.star3SelfReported,
      completedSteps: 4,
      enrolledVocabCount: (prev?.enrolledVocabCount || 0) + totalNewlyEnrolled,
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

  return { newlyEnrolledCards: totalNewlyEnrolled, stars: finalStars };
}

export async function evaluateStar3(
  lessonId: string,
  overrideModule?: NonNullable<ArenaJumpModule>
): Promise<boolean> {
  const prog = await db.lessonProgress.get(lessonId);
  if (!prog || prog.status !== 'completed') return false;
  if ((prog.stars ?? 0) >= 3) return true;
  if ((prog.stars ?? 0) < 2) return false;

  const targetMod =
    overrideModule ??
    prog.arenaJumpModule ??
    cachedManifestV6?.lessonIndex.find((l) => l.lessonId === lessonId)?.arenaJumpModule;
  if (!targetMod || targetMod === 'cambridge') return false;

  const getAttributedItems = async (mod: ItemProgressRecord['module']) => {
    const byMulti = await db.itemProgress.where('lessonIds').equals(lessonId).toArray();
    const bySingle = await db.itemProgress.where('lessonId').equals(lessonId).toArray();
    const merged = new Map<string, ItemProgressRecord>();
    for (const r of [...bySingle, ...byMulti]) {
      if (r.module === mod) merged.set(r.itemId, r);
    }
    return Array.from(merged.values());
  };

  const isItemRightForLesson = (r: ItemProgressRecord): boolean => {
    if (r.lessonOutcomes && lessonId in r.lessonOutcomes) {
      return Boolean(r.lessonOutcomes[lessonId]);
    }
    return r.status === 'mastered';
  };

  let achieved = false;

  if (targetMod === 'listening') {
    const rows = await getAttributedItems('listening');
    if (rows.length >= 15) {
      const okCount = rows.filter(isItemRightForLesson).length;
      achieved = okCount / rows.length >= 0.8 - 1e-9;
    }
  } else if (targetMod === 'reading') {
    const rows = await getAttributedItems('reading');
    const okCount = rows.filter(isItemRightForLesson).length;
    achieved = okCount >= 2;
  } else if (targetMod === 'writing_task1' || targetMod === 'writing_task2') {
    const expectedTaskType = targetMod === 'writing_task1' ? 'task1' : 'task2';
    const minWords = expectedTaskType === 'task1' ? 150 : 250;
    const requiresRevision2 = prog.stageId === 'stage_5';
    const drafts = await db.writingDrafts.where('lessonId').equals(lessonId).toArray();
    achieved = drafts.some(
      (d) =>
        d.taskType === expectedTaskType &&
        d.wordCount >= minWords &&
        d.selfCheckPassed === true &&
        (!requiresRevision2 || d.revision === 2)
    );
  } else if (targetMod === 'speaking') {
    const takes = await db.speakingTakes.where('lessonId').equals(lessonId).toArray();
    const byTopic = new Map<string, SpeakingTakeRecord[]>();
    for (const t of takes) {
      if (t.topicId.includes('#d')) continue; // Ignore in-lesson shadow snippets
      const arr = byTopic.get(t.topicId) ?? [];
      arr.push(t);
      byTopic.set(t.topicId, arr);
    }
    for (const [, list] of byTopic) {
      const hasPart2 = list.some((t) => t.slotKey === 'part2' && t.durationSec >= 72);
      const hasQ1 = list.some((t) => t.slotKey === 'part3_q1' && t.durationSec >= 27);
      const hasQ2 = list.some((t) => t.slotKey === 'part3_q2' && t.durationSec >= 27);
      const hasPart1Full =
        list.filter((t) => t.slotKey.startsWith('part1_') && t.durationSec >= 18).length >= 3;
      if ((hasPart2 && hasQ1 && hasQ2) || hasPart1Full) {
        achieved = true;
        break;
      }
    }
  } else if (targetMod === 'paraphrase') {
    const rows = await getAttributedItems('paraphrase');
    achieved = rows.some(isItemRightForLesson);
  } else if (targetMod === 'sentences100') {
    const rows = await getAttributedItems('sentences100');
    achieved = rows.filter(isItemRightForLesson).length >= 5;
  } else if (targetMod === 'fsrs_review') {
    const allCards = await db.fsrsCards.toArray();
    const lessonCards = allCards.filter(
      (c) =>
        cardBelongsToLesson(c, lessonId) &&
        c.cardType !== 'concept' &&
        c.snapshot.cardKind !== 'concept'
    );
    const logs = await db.reviewLogs.where('lessonId').equals(lessonId).toArray();
    const goodCardIds = new Set(
      logs.filter((l) => !l.practiceOnly && l.rating >= 3).map((l) => l.cardId)
    );
    if (lessonCards.length > 0) {
      achieved = lessonCards.every((c) => goodCardIds.has(c.cardId));
    } else {
      achieved = goodCardIds.size >= 5;
    }
  }

  if (achieved) {
    const now = Date.now();
    await db.lessonProgress.update(lessonId, {
      stars: 3,
      star3EvidenceAt: now,
      star3SelfReported: false,
      updatedAt: now,
    });
  }
  return achieved;
}

export async function selfReportCambridgeStar3(lessonId: string): Promise<boolean> {
  const prog = await db.lessonProgress.get(lessonId);
  if (!prog || prog.status !== 'completed' || (prog.stars ?? 0) < 2) return false;
  const now = Date.now();
  await db.lessonProgress.update(lessonId, {
    stars: 3,
    star3EvidenceAt: now,
    star3SelfReported: true,
    updatedAt: now,
  });
  return true;
}

export async function sampleExemptSurvivalWordsToFsrs(): Promise<number> {
  const existingCards = await db.fsrsCards.toArray();
  const seenWords = new Set(existingCards.map((c) => c.snapshot.word.toLowerCase()));
  const sampledCards: FsrsCardRecord[] = [];
  const threeDaysLaterMs = Date.now() + 3 * 24 * 3600 * 1000;

  const basicPool = await db.listeningItems
    .where('chapterId')
    .anyOf(['scene_accommodation', 'scene_travel_transport', 'scene_campus_research'])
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

  if (sampledCards.length > 0) {
    await db.fsrsCards.bulkPut(sampledCards);
  }
  return sampledCards.length;
}

export async function recordFirstDayTrialLesson(
  lesson: InteractiveLesson
): Promise<{ enrolledCardsCount: number }> {
  const now = Date.now();
  const prev = await db.lessonProgress.get(lesson.lessonId);

  const existingCards = await db.fsrsCards.toArray();
  const existingIds = new Set(existingCards.map((c) => c.cardId));
  const toCreate: FsrsCardRecord[] = [];
  let newlyCreatedCount = 0;

  const slide0 = lesson.slides[0];
  if (slide0) {
    const snap = buildConceptSnapshotFromSlide(lesson, slide0);
    const cid = `concept:${slide0.slideId}`;
    if (snap && !existingIds.has(cid)) {
      existingIds.add(cid);
      newlyCreatedCount += 1;
      toCreate.push(
        serializeEmptyFsrsCard({
          cardId: cid,
          itemId: cid,
          source: `课程要点 · ${lesson.lessonId} ${lesson.title}`,
          cardType: 'concept',
          lessonId: lesson.lessonId,
          lessonIds: [lesson.lessonId],
          snapshot: snap,
        })
      );
    }
  }

  const vocabPlan = buildLessonVocabEnrollmentPlan(
    lesson,
    lesson.vocabDrills.slice(0, 3),
    existingCards
  );
  toCreate.push(...vocabPlan.toPut);
  newlyCreatedCount += vocabPlan.newlyCreatedCount;

  await db.transaction('rw', [db.lessonProgress, db.fsrsCards, db.profile], async () => {
    if (toCreate.length > 0) {
      await db.fsrsCards.bulkPut(toCreate);
    }
    if (!prev || prev.status !== 'completed') {
      await db.lessonProgress.put({
        lessonId: lesson.lessonId,
        stageId: lesson.stageId,
        arenaJumpModule: lesson.arenaJumpModule ?? prev?.arenaJumpModule,
        status: prev?.status ?? 'in_progress',
        stars: prev?.stars ?? 0,
        trialCompleted: true,
        trialStar: true,
        stepsDone: prev?.stepsDone ?? 0,
        completedSteps: prev?.completedSteps ?? 0,
        enrolledVocabCount: (prev?.enrolledVocabCount || 0) + vocabPlan.newlyCreatedCount,
        updatedAt: now,
      });
    }
    const prof = await db.profile.get('singleton');
    if (prof) {
      await db.profile.update('singleton', {
        firstDayLessonId: lesson.lessonId,
        firstDayTrialDone: true,
      });
    }
  });

  await recordPracticeActivity({ field: 'reviewsCount', delta: 1 });
  return { enrolledCardsCount: newlyCreatedCount };
}

export async function applyRoadmapAndExemptions(
  roadmap: PersonalizedStudyRoadmap,
  options?: { preserveOnboardingStage?: boolean }
): Promise<{ sampledExemptWords: number }> {
  const targetPreset: UserProfileRecord['targetPreset'] =
    roadmap.targetBand === '6.0'
      ? '6.0'
      : roadmap.targetBand === '6.5'
        ? '6.5'
        : '7.0+';

  let sampledExemptWords = 0;
  if (roadmap.exemptStageIds.length > 0) {
    sampledExemptWords = await sampleExemptSurvivalWordsToFsrs();
  }

  await db.transaction('rw', [db.profile], async () => {
    const prof = await db.profile.get('singleton');
    if (prof) {
      await db.profile.update('singleton', {
        ...(options?.preserveOnboardingStage
          ? {}
          : { onboardingDone: true, onboardingStage: 'done' as const }),
        targetPreset,
        defaultSpeed: targetPreset === '6.0' ? 1.0 : 1.2,
        roadmap,
      });
    }
  });

  return { sampledExemptWords };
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
  packTitle = 'IELTS Pilot 六阶配套精选视频与文章资料单'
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
