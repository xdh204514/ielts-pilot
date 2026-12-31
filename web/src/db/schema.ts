import Dexie, { type Table, type Transaction } from 'dexie';
import {
  CorpusPackSchema,
  ReadingVocabPackSchema,
  type AudioBlobRecord,
  type BaseCefrLevel,
  type BenchmarkTrackId,
  type ByocDocumentRecord,
  type CardSnapshot,
  type ChapterMeta,
  type CorpusPack,
  type DailyActivityRecord,
  type DailyActivityShardRecord,
  type ExamAttemptRecord,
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
  type SyncOutboxRecord,
  type ThemeCollocationItem,
  type TrackEnrollment,
  type UserProfileRecord,
  type WritingDraftRecord,
  type WritingItem,
} from '../types/pack';
import type { ExternalResourceBookmark } from '../types/curriculum';
import { V8ManifestSchema } from '../types/v8Entities';
import type {
  AtomProgressRecord,
  NonIeltsTrackId,
  TimeMachineSnapshotRecord,
  V8AcademicListeningPack,
  V8CatPlacementPack,
  V8ClinicOutputCardsPack,
  V8ClinicPhoneticsPack,
  V8ClinicSpellingPack,
  V8FoundationSpinePack,
  V8GeneralChunksPack,
  V8GradedReadingPack,
  V8IeltsDrillsPack,
  V8IeltsGuidesPack,
  V8ImmersionLibraryPack,
  V8Manifest,
  V8ParaphraseBank,
  V8RootsDrillsPack,
  V8SentenceBuilderPack,
  V8Sentences100Pack,
  V8TrackBenchmarkPack,
  VocabScreeningRecord,
} from '../types/v8';
import { getStudyDayKey } from '../engine/streak';
import { extractAndRepairJson } from '../engine/parseDirtyAiJson';
import {
  registerTtsModePersister,
  setCachedTtsSourceMode,
  type TtsSourceMode,
} from '../engine/ttsProviders';

export { getStudyDayKey };

const suppressedOutboxTransactions = new WeakSet<Transaction>();

export function markTransactionSuppressed(tx?: Transaction | null): void {
  const target = tx ?? Dexie.currentTransaction;
  if (target) {
    suppressedOutboxTransactions.add(target);
  }
}

export function isTransactionSuppressed(tx?: Transaction | null): boolean {
  let cur: Transaction | null | undefined = tx ?? Dexie.currentTransaction;
  while (cur) {
    if (suppressedOutboxTransactions.has(cur)) return true;
    cur = (cur as unknown as { parent?: Transaction | null }).parent ?? null;
  }
  return false;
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

export function generateUuidV4(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 16; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}

export function nextMonotonicTimestamp(prev?: number, nowMs: number = Date.now()): number {
  const minNext = typeof prev === 'number' && Number.isFinite(prev) ? prev + 1 : 0;
  return Math.max(nowMs, minNext);
}

export function stripOptionalLeadingArticle(raw: string): string {
  return (raw || '').replace(/^\([^)]+\)\s*/, '').trim();
}

export function normalizeFsrsHeadword(word?: string, fallbackAnswer?: string): string {
  return stripOptionalLeadingArticle(word || fallbackAnswer || '').toLowerCase();
}

function joinSentenceFragments(parts: Array<string | undefined>): string {
  return parts
    .map((p) => (p || '').trim())
    .filter(Boolean)
    .join(' ')
    .replace(/\s+([.,!?;:])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

export function buildListeningContextAndCloze(
  item: Pick<ListeningItem, 'word' | 'answers' | 'contextBefore' | 'contextAfter'>
): { contextSentence?: string; frontClozeSentence?: string } {
  const before = (item.contextBefore || '').trim();
  const after = (item.contextAfter || '').trim();
  if (!before && !after) return {};
  const fillWord = stripOptionalLeadingArticle(item.word || item.answers?.[0] || '');
  return {
    contextSentence: joinSentenceFragments([before, fillWord, after]),
    frontClozeSentence: joinSentenceFragments([before, '________', after]),
  };
}

export function repairCardSnapshotCloze(
  snapshot: CardSnapshot,
  listeningItem?: Pick<ListeningItem, 'word' | 'answers' | 'contextBefore' | 'contextAfter'>
): { snapshot: CardSnapshot; repaired: boolean } {
  const rawCtx = snapshot.contextSentence?.trim();
  if (!rawCtx || !/_{3,}/.test(rawCtx)) {
    return { snapshot, repaired: false };
  }

  const frontClozeSentence = snapshot.frontClozeSentence?.trim() || rawCtx;
  let fullSentence: string | undefined;

  if (listeningItem) {
    fullSentence = buildListeningContextAndCloze(listeningItem).contextSentence;
  }
  if (!fullSentence && snapshot.exampleSentence && !/_{3,}/.test(snapshot.exampleSentence)) {
    fullSentence = snapshot.exampleSentence.trim();
  }
  if (!fullSentence && snapshot.encounters?.length) {
    const cleanEnc = snapshot.encounters.find((e) => e.sentence && !/_{3,}/.test(e.sentence));
    if (cleanEnc) fullSentence = cleanEnc.sentence.trim();
  }
  if (!fullSentence) {
    const fillWord = stripOptionalLeadingArticle(snapshot.word || snapshot.answers?.[0] || '');
    if (fillWord) {
      fullSentence = rawCtx
        .replace(/_{3,}/g, fillWord)
        .replace(/\s+([.,!?;:])/g, '$1')
        .replace(/\s+/g, ' ')
        .trim();
    }
  }

  return {
    snapshot: {
      ...snapshot,
      contextSentence: fullSentence && !/_{3,}/.test(fullSentence) ? fullSentence : undefined,
      frontClozeSentence,
    },
    repaired: true,
  };
}

export function aggregateDailyActivityForDay(
  dayKey: string,
  shards: readonly DailyActivityShardRecord[]
): DailyActivityRecord {
  let reviewsCount = 0;
  let listeningCount = 0;
  let readingCount = 0;
  let outputCount = 0;
  const stepSet = new Set<string>();

  for (const s of shards) {
    if (s.dayKey !== dayKey) continue;
    reviewsCount += Math.max(0, s.reviewsCount || 0);
    listeningCount += Math.max(0, s.listeningCount || 0);
    readingCount += Math.max(0, s.readingCount || 0);
    outputCount += Math.max(0, s.outputCount || 0);
    for (const step of s.completedSteps || []) {
      if (step) stepSet.add(step);
    }
  }

  return {
    dayKey,
    reviewsCount,
    listeningCount,
    readingCount,
    outputCount,
    completedSteps: Array.from(stepSet),
  };
}

export function aggregateDailyActivities(
  shards: readonly DailyActivityShardRecord[]
): DailyActivityRecord[] {
  const byDay = new Map<string, DailyActivityShardRecord[]>();
  for (const s of shards) {
    const list = byDay.get(s.dayKey);
    if (list) {
      list.push(s);
    } else {
      byDay.set(s.dayKey, [s]);
    }
  }
  return Array.from(byDay.keys())
    .sort()
    .map((dayKey) => aggregateDailyActivityForDay(dayKey, byDay.get(dayKey)!));
}

export function inferBaseCefrFromLegacyProfile(raw?: Partial<UserProfileRecord>): BaseCefrLevel {
  if (raw?.baseCefr) return raw.baseCefr;
  if (raw?.catProfile?.mode === 'cat_assessed' && raw.catProfile.dimLevels) {
    const untested = new Set<string>(raw.catProfile.untestedDimensions ?? []);
    if (raw.pureEnglishMode || raw.activeTrackId === 'general') {
      untested.add('logic');
    }
    const testedEntries = (
      Object.entries(raw.catProfile.dimLevels) as Array<[string, number]>
    ).filter(([dim, v]) => !untested.has(dim) && typeof v === 'number');
    const vals =
      testedEntries.length > 0
        ? testedEntries.map(([, v]) => v)
        : Object.values(raw.catProfile.dimLevels).filter(
            (v): v is 0 | 1 | 2 | 3 | 4 => typeof v === 'number'
          );
    if (vals.length > 0) {
      const sum = vals.reduce<number>((a, b) => a + b, 0);
      const avg = Math.max(0, Math.min(4, Math.round(sum / vals.length)));
      const map: Record<number, BaseCefrLevel> = {
        0: 'Pre-A2',
        1: 'A2',
        2: 'B1',
        3: 'B2',
        4: 'C1',
      };
      return map[avg] || 'B1';
    }
  }
  if (raw?.targetLevel === 'rehab_55') return 'A2';
  if (raw?.targetLevel === 'mastery_75_plus') return 'B2';
  return 'B1';
}

function inferTargetScoreLabel(
  targetLevel: UserProfileRecord['targetLevel'],
  trackId: BenchmarkTrackId = 'ielts'
): string {
  if (trackId === 'general') return 'B2';
  if (trackId === 'cet4' || trackId === 'cet6') {
    if (targetLevel === 'mastery_75_plus') return '550';
    return '425';
  }
  if (targetLevel === 'rehab_55') return '5.5';
  if (targetLevel === 'mastery_75_plus') return '7.5';
  return '6.5';
}

export function hydrateProfileV9Defaults(
  raw?: Partial<UserProfileRecord>,
  nowMs: number = Date.now()
): UserProfileRecord {
  const targetLevel = raw?.targetLevel || 'ielts_65_70';
  const activeTrackId: BenchmarkTrackId =
    raw?.activeTrackId || (raw?.pureEnglishMode ? 'general' : 'ielts');
  const pureEnglishMode =
    raw?.activeTrackId !== undefined
      ? raw.activeTrackId === 'general'
      : (raw?.pureEnglishMode ?? false);
  const baseCefr = inferBaseCefrFromLegacyProfile({ ...raw, activeTrackId, pureEnglishMode });
  const updatedAt = raw?.updatedAt ?? nowMs;

  let enrolledTracks: Partial<Record<BenchmarkTrackId, TrackEnrollment>> | undefined =
    raw?.enrolledTracks ? { ...raw.enrolledTracks } : undefined;
  if (!enrolledTracks || Object.keys(enrolledTracks).length === 0) {
    if (pureEnglishMode || activeTrackId === 'general') {
      enrolledTracks = {
        general: {
          trackId: 'general',
          targetScoreLabel: 'B2',
          updatedAt,
        },
      };
    } else {
      enrolledTracks = {
        [activeTrackId]: {
          trackId: activeTrackId,
          targetScoreLabel: inferTargetScoreLabel(targetLevel, activeTrackId),
          examDate: raw?.examDate,
          updatedAt,
        },
      };
    }
  } else if (!enrolledTracks[activeTrackId]) {
    enrolledTracks[activeTrackId] = {
      trackId: activeTrackId,
      targetScoreLabel: inferTargetScoreLabel(targetLevel, activeTrackId),
      ...(activeTrackId !== 'general' && raw?.examDate ? { examDate: raw.examDate } : {}),
      updatedAt,
    };
  }

  return {
    id: 'singleton',
    userId: raw?.userId || 'local_default',
    deviceId: raw?.deviceId || generateUuidV4(),
    baseCefr,
    activeTrackId,
    enrolledTracks,
    targetLevel,
    pureEnglishMode,
    dailyMinutes: raw?.dailyMinutes || 30,
    defaultSpeed: raw?.defaultSpeed || 1.2,
    accent: raw?.accent || 'en-GB',
    examDate: raw?.examDate,
    soundEnabled: raw?.soundEnabled ?? true,
    splitSoftKeyboard: raw?.splitSoftKeyboard,
    importedPacks: raw?.importedPacks || [],
    streakDays: raw?.streakDays ?? 0,
    lastActiveDayKey: raw?.lastActiveDayKey || getStudyDayKey(),
    onboardingDone: raw?.onboardingDone ?? (raw?.onboardingStage === 'done' ? true : false),
    onboardingStage: raw?.onboardingStage ?? (raw?.onboardingDone ? 'done' : undefined),
    reminderTime: raw?.reminderTime ?? '20:00',
    firstDayTrialDone: raw?.firstDayTrialDone,
    firstDayCompletedAt: raw?.firstDayCompletedAt,
    postOnboardingOpens: raw?.postOnboardingOpens ?? 0,
    ttsSourceMode: raw?.ttsSourceMode,
    backupReminderDisabled: raw?.backupReminderDisabled,
    lastBackupExportedAt: raw?.lastBackupExportedAt,
    catProfile: raw?.catProfile,
    mutedPlanModules: raw?.mutedPlanModules,
    pinnedPlanModule: raw?.pinnedPlanModule,
    pinnedAtDayKey: raw?.pinnedAtDayKey,
    fausaLastActId: raw?.fausaLastActId,
    fausaLastLineIndex: raw?.fausaLastLineIndex,
    fausaSubtitleMode: raw?.fausaSubtitleMode,
    fausaPlaybackRate: raw?.fausaPlaybackRate,
    updatedAt,
  };
}

const CLOZE_PLACEHOLDER_RE = /^(?:\.{2,}|…+|(?:sb|sth|oneself)\.?|sb\/sth)$/i;

export function buildClozePattern(phrase: string): string {
  const words = phrase.trim().split(/\s+/).filter(Boolean);
  const nonPlaceholderIndices = words
    .map((w, idx) => (CLOZE_PLACEHOLDER_RE.test(w) ? -1 : idx))
    .filter((idx) => idx >= 0);
  const firstContentIdx = nonPlaceholderIndices[0] ?? 0;
  const lastContentIdx = nonPlaceholderIndices[nonPlaceholderIndices.length - 1] ?? words.length - 1;

  return words
    .map((w, idx) => {
      if (CLOZE_PLACEHOLDER_RE.test(w) || w.length <= 2) return w;
      if (idx === firstContentIdx || idx === lastContentIdx || w.length >= 7) {
        return w[0] + '_'.repeat(Math.min(8, w.length - 1));
      }
      return w;
    })
    .join(' ');
}

export function isListeningLexicalWordItem(item: Pick<ListeningItem, 'word' | 'tags'>): boolean {
  const w = item.word.trim();
  if (!/^[A-Za-z][A-Za-z'-]*$/.test(w)) return false;
  const tags = item.tags || [];
  if (tags.includes('letter_spelling') && !tags.includes('days_months')) {
    return false;
  }
  return true;
}

const SPOILER_ZH_LISTENING_TAGS = new Set([
  'numbers',
  'dates',
  'currency_time',
  'letter_spelling',
  'days_months',
]);

/**
 * Returns true when a listening dictation item's Chinese `zh` directly reveals the answer
 * (e.g. `400` -> `四百微克叶酸含量`, `£145` -> `每周一百四十五英镑`, `Wednesday` -> `星期三`).
 * Such items must NEVER render `zh` before submission so the learner truly relies on audio.
 */
export function isListeningZhSpoilerItem(
  item: Pick<ListeningItem, 'word' | 'pos' | 'tags'>
): boolean {
  if (item.pos === 'num.') return true;
  if (/\d/.test(item.word || '')) return true;
  return (item.tags || []).some((t) => SPOILER_ZH_LISTENING_TAGS.has(t));
}

/**
 * V8 Clean Break IndexedDB (`IeltsPilotDB_V8`, schemaVersion: 8):
 * - Zero legacy `lessonProgress` / `lessonAttempts` tables (ADR-01).
 * - Strict FSRS `[cardType+itemId]` compound index & prefix isolation (ADR-08).
 * - `atomProgress` (without redundant `diagnosticWeakWeight`) + `mistakeLedger(*atomIds)` (ADR-07).
 * - `vocabScreening` for 30s Known/Forgot adult rehab screener (ADR-05).
 */
export class IeltsPilotDatabaseV8 extends Dexie {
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
  dailyActivityShards!: Table<DailyActivityShardRecord, [string, string]>;
  mistakeLedger!: Table<MistakeEventRecord, string>;
  atomProgress!: Table<AtomProgressRecord, string>;
  vocabScreening!: Table<VocabScreeningRecord, string>;
  writingDrafts!: Table<WritingDraftRecord, string>;
  speakingSessions!: Table<SpeakingSessionRecord, string>;
  speakingTakes!: Table<SpeakingTakeRecord, string>;
  audioBlobs!: Table<AudioBlobRecord, string>;
  examAttempts!: Table<ExamAttemptRecord, string>;
  byocDocuments!: Table<ByocDocumentRecord, string>;
  syncOutbox!: Table<SyncOutboxRecord, number>;
  studyPlans!: Table<StudyPlanRecord, string>;
  resourceBookmarks!: Table<ExternalResourceBookmark, string>;
  timeMachineSnapshots!: Table<TimeMachineSnapshotRecord, string>;

  constructor() {
    super('IeltsPilotDB_V8');
    this.version(1).stores({
      profile: 'id',
      chapterMeta: 'chapterId, tier',
      listeningItems: 'itemId, chapterId, *tags',
      readingVocabItems: 'itemId, chapterId, word',
      collocationItems: 'itemId, chapterId',
      readingItems: 'itemId, answer, trapType, *tags',
      writingItems: 'itemId, taskType, topicTag, *tags',
      speakingItems: 'itemId, *tags',
      fsrsCards: 'cardId, [cardType+itemId], cardType, due, state, source',
      reviewLogs: 'eventId, cardId, clientTs, synced',
      itemProgress: 'itemId, module, chapterId, status, updatedAt',
      dailyActivity: 'dayKey',
      mistakeLedger: 'eventId, dayKey, ts, module, itemId, *errorTags, *atomIds, synced',
      atomProgress: 'atomId, domain, status, lastPracticedAt',
      vocabScreening: 'itemId, tier, decision, updatedAt',
      writingDrafts: 'draftId, taskType, updatedAt',
      speakingSessions: 'sessionId, updatedAt',
      speakingTakes: 'takeId, topicId, slotKey, recordedAt',
      studyPlans: 'dayKey, source',
      resourceBookmarks: 'bookmarkId, skillTag, consumed, cleanUrl',
    });
    // V8.1 lossless additive schema upgrade: adds English Time Machine snapshots table
    this.version(2).stores({
      timeMachineSnapshots: 'snapshotId, mode, promptId, createdAt',
    });
    // V9 Phase 1 in-place cloud-sync-ready schema upgrade (audioBlobs, dailyActivityShards, headword, revokedAt)
    this.version(3)
      .stores({
        profile: 'id',
        fsrsCards:
          'cardId, [cardType+itemId], [cardType+headword], cardType, due, state, source, updatedAt',
        reviewLogs: 'eventId, cardId, clientTs, revokedAt, synced',
        itemProgress: 'itemId, [trackId+module], module, chapterId, status, updatedAt',
        dailyActivity: 'dayKey',
        dailyActivityShards: '[dayKey+deviceId], dayKey, deviceId, updatedAt',
        mistakeLedger:
          'eventId, dayKey, ts, trackId, module, itemId, revokedAt, *errorTags, *atomIds, synced',
        atomProgress: 'atomId, domain, status, lastPracticedAt, updatedAt',
        vocabScreening: 'itemId, tier, decision, updatedAt',
        writingDrafts: 'draftId, [trackId+taskType], taskType, promptId, updatedAt',
        speakingSessions: 'sessionId, updatedAt',
        speakingTakes:
          'takeId, [trackId+topicId], topicId, slotKey, mediaId, recordedAt, updatedAt',
        audioBlobs: 'mediaId, byteSize, uploadStatus, createdAt',
        examAttempts: 'attemptId, [trackId+skill], itemId, createdAt, updatedAt',
        byocDocuments: 'docId, updatedAt',
        syncOutbox: '++seq, [entityTable+entityKey], createdAt',
      })
      .upgrade(async (tx) => {
        await upgradeDatabaseToV3(tx);
      });

    const origDailyClear = this.dailyActivity.clear.bind(this.dailyActivity);
    this.dailyActivity.clear = () => {
      if (Dexie.currentTransaction) {
        return origDailyClear();
      }
      return this.transaction('rw', [this.dailyActivity, this.dailyActivityShards], async () => {
        await origDailyClear();
        await this.dailyActivityShards.clear();
      });
    };
  }
}

export const db = new IeltsPilotDatabaseV8();

const LS_ISLAND_S100 = 'ielts_100_sentences_done_v6';
const LS_ISLAND_FAUSA = 'ielts_pilot_fausa_progress_v1';
const LS_ISLAND_TTS = 'ielts_tts_source_mode';
const LS_MIGRATED_PREFIX = '_migrated_v8_backup_';
const LS_MIGRATED_TS_PREFIX = '_migrated_v8_backup_ts_';
const THIRTY_DAYS_MS = 30 * 24 * 3600 * 1000;

interface LocalStorageIslandPayload {
  hasChanges: boolean;
  s100Ids: string[];
  fausaCompletedActIds: string[];
  profilePatch: Partial<UserProfileRecord>;
  commitBackupRename: () => void;
}

function harvestLocalStorageIslands(nowMs: number = Date.now()): LocalStorageIslandPayload {
  const empty: LocalStorageIslandPayload = {
    hasChanges: false,
    s100Ids: [],
    fausaCompletedActIds: [],
    profilePatch: {},
    commitBackupRename: () => {},
  };
  if (typeof localStorage === 'undefined' || typeof localStorage.getItem !== 'function') {
    return empty;
  }

  try {
    // Prune backup keys older than 30 days
    for (const key of [LS_ISLAND_S100, LS_ISLAND_FAUSA, LS_ISLAND_TTS]) {
      const tsRaw = localStorage.getItem(`${LS_MIGRATED_TS_PREFIX}${key}`);
      if (tsRaw) {
        const tsNum = Number(tsRaw);
        if (Number.isFinite(tsNum) && nowMs - tsNum > THIRTY_DAYS_MS) {
          localStorage.removeItem(`${LS_MIGRATED_PREFIX}${key}`);
          localStorage.removeItem(`${LS_MIGRATED_TS_PREFIX}${key}`);
        }
      }
    }

    const rawS100 = localStorage.getItem(LS_ISLAND_S100);
    const rawFausa = localStorage.getItem(LS_ISLAND_FAUSA);
    const rawTts = localStorage.getItem(LS_ISLAND_TTS);

    if (rawS100 === null && rawFausa === null && rawTts === null) {
      return empty;
    }

    const s100Ids: string[] = [];
    if (rawS100) {
      try {
        const parsed = JSON.parse(rawS100) as Record<string, unknown>;
        if (parsed && typeof parsed === 'object') {
          for (const [sid, done] of Object.entries(parsed)) {
            if (done && sid.trim()) s100Ids.push(sid.trim());
          }
        }
      } catch {
        // Ignore malformed legacy S100 JSON
      }
    }

    const fausaCompletedActIds: string[] = [];
    const profilePatch: Partial<UserProfileRecord> = {};

    if (rawFausa) {
      try {
        const parsed = JSON.parse(rawFausa) as {
          completedActIds?: unknown;
          lastActId?: unknown;
          lastLineIndex?: unknown;
          subtitleMode?: unknown;
          playbackRate?: unknown;
        };
        if (parsed && typeof parsed === 'object') {
          if (Array.isArray(parsed.completedActIds)) {
            for (const aid of parsed.completedActIds) {
              if (typeof aid === 'string' && aid.trim()) {
                fausaCompletedActIds.push(aid.trim());
              }
            }
          }
          if (typeof parsed.lastActId === 'string' && parsed.lastActId.trim()) {
            profilePatch.fausaLastActId = parsed.lastActId.trim();
          }
          if (typeof parsed.lastLineIndex === 'number' && parsed.lastLineIndex >= 0) {
            profilePatch.fausaLastLineIndex = Math.floor(parsed.lastLineIndex);
          }
          if (
            parsed.subtitleMode === 'bilingual' ||
            parsed.subtitleMode === 'en_only' ||
            parsed.subtitleMode === 'cn_only' ||
            parsed.subtitleMode === 'blind'
          ) {
            profilePatch.fausaSubtitleMode = parsed.subtitleMode;
          }
          if (
            typeof parsed.playbackRate === 'number' &&
            parsed.playbackRate >= 0.5 &&
            parsed.playbackRate <= 2
          ) {
            profilePatch.fausaPlaybackRate = parsed.playbackRate;
          }
        }
      } catch {
        // Ignore malformed legacy FAUSA JSON
      }
    }

    if (rawTts === 'auto' || rawTts === 'system_only') {
      profilePatch.ttsSourceMode = rawTts;
    }

    return {
      hasChanges: true,
      s100Ids,
      fausaCompletedActIds,
      profilePatch,
      commitBackupRename: () => {
        try {
          const pairs: Array<[string, string | null]> = [
            [LS_ISLAND_S100, rawS100],
            [LS_ISLAND_FAUSA, rawFausa],
            [LS_ISLAND_TTS, rawTts],
          ];
          for (const [k, val] of pairs) {
            if (val !== null) {
              localStorage.setItem(`${LS_MIGRATED_PREFIX}${k}`, val);
              localStorage.setItem(`${LS_MIGRATED_TS_PREFIX}${k}`, String(nowMs));
              localStorage.removeItem(k);
            }
          }
        } catch {
          // Ignore storage quota / security errors
        }
      },
    };
  } catch {
    return empty;
  }
}

async function applyIslandPayloadToTables(
  payload: LocalStorageIslandPayload,
  itemProgressTable: Table<ItemProgressRecord, string>,
  profileTable: Table<UserProfileRecord, string>,
  nowMs: number
): Promise<UserProfileRecord | undefined> {
  if (!payload.hasChanges) {
    return await profileTable.get('singleton');
  }

  const progressToPut: ItemProgressRecord[] = [];
  for (const rawSid of payload.s100Ids) {
    const itemId = rawSid.startsWith('sent100:') ? rawSid : `sent100:${rawSid}`;
    const prev = await itemProgressTable.get(itemId);
    if (!prev || prev.status !== 'mastered') {
      progressToPut.push({
        itemId,
        module: 'sentences100',
        chapterId: prev?.chapterId || 'migrated_s100',
        status: 'mastered',
        attempts: Math.max(1, prev?.attempts || 1),
        correctCount: Math.max(1, prev?.correctCount || 1),
        bestLatencyMs: prev?.bestLatencyMs,
        updatedAt: nextMonotonicTimestamp(prev?.updatedAt, nowMs),
      });
    }
  }

  for (const rawActId of payload.fausaCompletedActIds) {
    const cleanActId = rawActId.replace(/^fausa:/, '');
    const itemId = `fausa:${cleanActId}`;
    const prev = await itemProgressTable.get(itemId);
    if (!prev || prev.status !== 'mastered') {
      progressToPut.push({
        itemId,
        module: 'fausa',
        chapterId: prev?.chapterId || cleanActId.split('_')[0] || 'fausa',
        status: 'mastered',
        attempts: Math.max(1, prev?.attempts || 1),
        correctCount: Math.max(1, prev?.correctCount || 1),
        bestLatencyMs: prev?.bestLatencyMs,
        updatedAt: nextMonotonicTimestamp(prev?.updatedAt, nowMs),
      });
    }
  }

  if (progressToPut.length > 0) {
    await itemProgressTable.bulkPut(progressToPut);
  }

  const curProf = await profileTable.get('singleton');
  let nextProf = curProf;
  if (curProf || Object.keys(payload.profilePatch).length > 0) {
    nextProf = hydrateProfileV9Defaults(
      {
        ...curProf,
        ...payload.profilePatch,
        ttsSourceMode: curProf?.ttsSourceMode ?? payload.profilePatch.ttsSourceMode,
        fausaLastActId: curProf?.fausaLastActId ?? payload.profilePatch.fausaLastActId,
        fausaLastLineIndex: curProf?.fausaLastLineIndex ?? payload.profilePatch.fausaLastLineIndex,
        fausaSubtitleMode: curProf?.fausaSubtitleMode ?? payload.profilePatch.fausaSubtitleMode,
        fausaPlaybackRate: curProf?.fausaPlaybackRate ?? payload.profilePatch.fausaPlaybackRate,
        updatedAt: nextMonotonicTimestamp(curProf?.updatedAt, nowMs),
      },
      nowMs
    );
    await profileTable.put(nextProf);
    setCachedTtsSourceMode(nextProf.ttsSourceMode || 'auto');
  }

  payload.commitBackupRename();
  return nextProf;
}

export async function migrateLocalStorageIslandsToDexie(): Promise<boolean> {
  const nowMs = Date.now();
  const payload = harvestLocalStorageIslands(nowMs);
  if (!payload.hasChanges) return false;

  await db.transaction('rw', [db.itemProgress, db.profile], async () => {
    await applyIslandPayloadToTables(payload, db.itemProgress, db.profile, nowMs);
  });
  return true;
}

interface LegacySpeakingTakeV2 extends Omit<SpeakingTakeRecord, 'mediaId' | 'hasLocalBlob' | 'updatedAt'> {
  mediaId?: string;
  hasLocalBlob?: boolean;
  updatedAt?: number;
  blob?: Blob;
  audioBase64?: string;
}

function isBlobLike(val: unknown): val is Blob {
  return Boolean(val && typeof val === 'object');
}

async function upgradeDatabaseToV3(tx: Transaction): Promise<void> {
  const nowMs = Date.now();
  const profileTable = tx.table<UserProfileRecord, string>('profile');
  const fsrsTable = tx.table<FsrsCardRecord, string>('fsrsCards');
  const listeningTable = tx.table<ListeningItem, string>('listeningItems');
  const itemProgressTable = tx.table<ItemProgressRecord, string>('itemProgress');
  const dailyActivityTable = tx.table<DailyActivityRecord, string>('dailyActivity');
  const shardsTable = tx.table<DailyActivityShardRecord, [string, string]>('dailyActivityShards');
  const atomTable = tx.table<AtomProgressRecord, string>('atomProgress');
  const takesTable = tx.table<LegacySpeakingTakeV2, string>('speakingTakes');
  const audioBlobsTable = tx.table<AudioBlobRecord, string>('audioBlobs');

  // 1. Hydrate profile singleton (deviceId, userId, dual-axis defaults, updatedAt) + localStorage islands
  const islandPayload = harvestLocalStorageIslands(nowMs);
  let hydratedProf = await applyIslandPayloadToTables(
    islandPayload,
    itemProgressTable,
    profileTable,
    nowMs
  );
  if (hydratedProf) {
    hydratedProf = hydrateProfileV9Defaults(hydratedProf, nowMs);
    await profileTable.put(hydratedProf);
    setCachedTtsSourceMode(hydratedProf.ttsSourceMode || 'auto');
  }
  const upgradeDeviceId = hydratedProf?.deviceId || generateUuidV4();
  let activeProf: UserProfileRecord;
  if (hydratedProf) {
    activeProf = hydratedProf;
  } else {
    activeProf = hydrateProfileV9Defaults({ deviceId: upgradeDeviceId }, nowMs);
    await profileTable.put(activeProf);
    setCachedTtsSourceMode(activeProf.ttsSourceMode || 'auto');
  }

  // 2. Backfill fsrsCards headword + updatedAt & repair historical blanked contextSentence
  const [allCards, allListening] = await Promise.all([
    fsrsTable.toArray(),
    listeningTable.toArray(),
  ]);
  const listeningMap = new Map(allListening.map((i) => [i.itemId, i]));
  if (allCards.length > 0) {
    const upgradedCards: FsrsCardRecord[] = allCards.map((card) => {
      const { snapshot: repairedSnap } = repairCardSnapshotCloze(
        card.snapshot,
        listeningMap.get(card.itemId)
      );
      return {
        ...card,
        headword:
          card.headword || normalizeFsrsHeadword(repairedSnap.word, repairedSnap.answers?.[0]),
        updatedAt: card.updatedAt ?? card.last_review ?? nowMs,
        snapshot: repairedSnap,
      };
    });
    await fsrsTable.bulkPut(upgradedCards);
  }

  // 3. Separate embedded binary blobs from speakingTakes into audioBlobs
  const legacyTakes = await takesTable.toArray();
  if (legacyTakes.length > 0) {
    const audioToPut: AudioBlobRecord[] = [];
    const cleanTakes: SpeakingTakeRecord[] = [];
    for (const raw of legacyTakes) {
      const mediaId = raw.mediaId || raw.takeId;
      let hasBlob = Boolean(raw.hasLocalBlob);
      if (isBlobLike(raw.blob)) {
        audioToPut.push({
          mediaId,
          blob: raw.blob,
          mimeType: raw.mimeType || raw.blob.type || 'audio/webm',
          byteSize: typeof raw.blob.size === 'number' ? raw.blob.size : 0,
          uploadStatus: 'local_only',
          createdAt: raw.recordedAt || nowMs,
        });
        hasBlob = true;
      } else {
        const existingAudio = await audioBlobsTable.get(mediaId);
        if (existingAudio) hasBlob = true;
      }
      const { blob: _legacyBlob, audioBase64: _legacyB64, ...rest } = raw;
      void _legacyBlob;
      void _legacyB64;
      cleanTakes.push({
        ...rest,
        mediaId,
        hasLocalBlob: hasBlob,
        updatedAt: raw.updatedAt ?? raw.recordedAt ?? nowMs,
      });
    }
    if (audioToPut.length > 0) {
      await audioBlobsTable.bulkPut(audioToPut);
    }
    await takesTable.bulkPut(cleanTakes);
  }

  // 4. Migrate existing dailyActivity rows into dailyActivityShards
  const [legacyDaily, existingShards] = await Promise.all([
    dailyActivityTable.toArray(),
    shardsTable.toArray(),
  ]);
  if (legacyDaily.length > 0) {
    const daysWithShard = new Set(existingShards.map((s) => s.dayKey));
    const shardsToPut: DailyActivityShardRecord[] = [];
    for (const d of legacyDaily) {
      if (daysWithShard.has(d.dayKey)) continue;
      shardsToPut.push({
        dayKey: d.dayKey,
        deviceId: upgradeDeviceId,
        reviewsCount: d.reviewsCount || 0,
        listeningCount: d.listeningCount || 0,
        readingCount: d.readingCount || 0,
        outputCount: d.outputCount || 0,
        completedSteps: Array.isArray(d.completedSteps) ? d.completedSteps : [],
        updatedAt: nowMs,
      });
    }
    if (shardsToPut.length > 0) {
      await shardsTable.bulkPut(shardsToPut);
    }
  }

  // 5. Backfill atomProgress.updatedAt
  const allAtoms = await atomTable.toArray();
  const atomsToUpdate = allAtoms
    .filter((a) => a.updatedAt === undefined)
    .map((a) => ({ ...a, updatedAt: a.lastPracticedAt || nowMs }));
  if (atomsToUpdate.length > 0) {
    await atomTable.bulkPut(atomsToUpdate);
  }

  // 6. Guardrails §2.4: preserve returning V8 learners who had undefined onboardingStage + existing progress
  if (!activeProf.onboardingStage) {
    const hasExistingProgress =
      allCards.length > 0 ||
      legacyDaily.length > 0 ||
      legacyTakes.length > 0 ||
      allAtoms.length > 0 ||
      islandPayload.hasChanges ||
      (await itemProgressTable.count()) > 0;
    if (hasExistingProgress) {
      activeProf = {
        ...activeProf,
        onboardingStage: 'done',
        onboardingDone: true,
      };
      await profileTable.put(activeProf);
    }
  }
}

export async function repairBlankedFsrsCards(): Promise<number> {
  const [allCards, allListening] = await Promise.all([
    db.fsrsCards.toArray(),
    db.listeningItems.toArray(),
  ]);
  if (allCards.length === 0) return 0;
  const listeningMap = new Map(allListening.map((i) => [i.itemId, i]));
  const nowMs = Date.now();
  const toUpdate: FsrsCardRecord[] = [];

  for (const card of allCards) {
    const { snapshot: repairedSnap, repaired } = repairCardSnapshotCloze(
      card.snapshot,
      listeningMap.get(card.itemId)
    );
    const expectedHeadword =
      card.headword || normalizeFsrsHeadword(repairedSnap.word, repairedSnap.answers?.[0]);
    if (repaired || !card.headword || card.updatedAt === undefined) {
      toUpdate.push({
        ...card,
        headword: expectedHeadword,
        updatedAt: card.updatedAt ?? card.last_review ?? nowMs,
        snapshot: repairedSnap,
      });
    }
  }
  if (toUpdate.length > 0) {
    await db.fsrsCards.bulkPut(toUpdate);
  }
  return toUpdate.length;
}

registerTtsModePersister(
  async (mode: TtsSourceMode) => {
    const prof = await ensureDefaultProfileV8();
    const updatedAt = nextMonotonicTimestamp(prof.updatedAt);
    await db.profile.update('singleton', { ttsSourceMode: mode, updatedAt });
  },
  async () => {
    await migrateLocalStorageIslandsToDexie();
  }
);

const V8_CLEAN_BOOT_FLAG = 'ielts_v8_clean_boot_done';
const LEGACY_LOCAL_STORAGE_KEYS = [
  'ielts_ai_coach_cfg_v3',
  'ielts_sw_healed_v53',
  'ielts_sw_healed_v60',
  'ielts_sw_healed_v61',
  'ielts_v7_clean_boot_done',
];

export async function cleanupLegacyV7StorageOnce(): Promise<void> {
  try {
    if (typeof localStorage !== 'undefined') {
      if (localStorage.getItem(V8_CLEAN_BOOT_FLAG) === '1') return;
      for (const k of LEGACY_LOCAL_STORAGE_KEYS) {
        localStorage.removeItem(k);
      }
      localStorage.setItem(V8_CLEAN_BOOT_FLAG, '1');
    }
    await Promise.allSettled([
      Dexie.delete('IeltsPilotDB_V7'),
      Dexie.delete('IeltsPilotDB_V32'),
    ]);
  } catch {
    // Ignore restricted storage contexts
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

// ==================== Static Pack Loaders (v8/*.json) ====================
function inferManifestContentKey(relPath: string): string | null {
  const clean = relPath.replace(/^\/+/, '').replace(/^packs\//, '');
  if (clean === 'v8/manifest.json') return null;
  if (clean.startsWith('v8/') && clean.endsWith('.json')) {
    return clean.slice(3, -5);
  }
  if (clean.endsWith('.json') && !clean.includes('/')) {
    return clean.slice(0, -5);
  }
  return null;
}

export function resolvePackUrl(relPath: string, manifestOverride?: V8Manifest | null): string {
  const baseUrl =
    (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || './';
  const cleanBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  const cleanRel = relPath.replace(/^\/+/, '').replace(/^packs\//, '');
  const manifest = manifestOverride ?? cachedManifestV8;
  const contentKey = inferManifestContentKey(cleanRel);
  const contentHash = contentKey ? manifest?.contentVersions?.[contentKey] : undefined;
  const appVer =
    typeof __APP_VERSION__ !== 'undefined' && __APP_VERSION__ ? __APP_VERSION__ : '';
  const versionStamp = contentHash || appVer;
  const cacheBust = versionStamp ? `?v=${encodeURIComponent(versionStamp)}` : '';
  return `${cleanBase}packs/${cleanRel}${cacheBust}`;
}

let cachedManifestV8: V8Manifest | null = null;
let inflightManifestV8: Promise<V8Manifest> | null = null;

export function getCachedV8Manifest(): V8Manifest | null {
  return cachedManifestV8;
}

export function injectV8ManifestForTests(manifest: V8Manifest | null): void {
  cachedManifestV8 = manifest;
  inflightManifestV8 = null;
}
let cachedCatV8: V8CatPlacementPack | null = null;
let cachedGuidesV8: V8IeltsGuidesPack | null = null;
let cachedFoundationSpineV8: V8FoundationSpinePack | null = null;
let cachedDrillsV8: V8IeltsDrillsPack | null = null;
let cachedParaphraseV8: V8ParaphraseBank | null = null;
let cachedSentencesV8: V8Sentences100Pack | null = null;
let cachedSpellingClinicV8: V8ClinicSpellingPack | null = null;
let cachedOutputCardsV8: V8ClinicOutputCardsPack | null = null;
let cachedPhoneticsClinicV8: V8ClinicPhoneticsPack | null = null;
let cachedRootsDrillsV8: V8RootsDrillsPack | null = null;
let cachedGradedReadingV8: V8GradedReadingPack | null = null;
let cachedAcademicListeningV8: V8AcademicListeningPack | null = null;
let cachedSentenceBuilderV8: V8SentenceBuilderPack | null = null;
let cachedImmersionLibraryV8: V8ImmersionLibraryPack | null = null;
let cachedGeneralChunksV8: V8GeneralChunksPack | null = null;
let cachedTrackPacksV8: Partial<Record<NonIeltsTrackId, V8TrackBenchmarkPack>> = {};
let inflightReadingVocabStream: Promise<{ imported: number; errataUpdatedCards: number }> | null =
  null;
let inflightStarterBootstrap: Promise<{
  importedStarter: boolean;
  importedReadingVocab: boolean;
  errataUpdatedCards: number;
}> | null = null;

const DATA_PACK_CACHE_NAME_V8 = 'ielts-data-packs-v8-2';
const v8CacheClearHooks = new Set<() => void>();

export function registerV8CacheClearHook(hook: () => void): () => void {
  v8CacheClearHooks.add(hook);
  return () => {
    v8CacheClearHooks.delete(hook);
  };
}

export function clearV8MemoryCaches(): void {
  cachedManifestV8 = null;
  inflightManifestV8 = null;
  inflightReadingVocabStream = null;
  inflightStarterBootstrap = null;
  cachedCatV8 = null;
  cachedGuidesV8 = null;
  cachedFoundationSpineV8 = null;
  cachedDrillsV8 = null;
  cachedParaphraseV8 = null;
  cachedSentencesV8 = null;
  cachedSpellingClinicV8 = null;
  cachedOutputCardsV8 = null;
  cachedPhoneticsClinicV8 = null;
  cachedRootsDrillsV8 = null;
  cachedGradedReadingV8 = null;
  cachedAcademicListeningV8 = null;
  cachedSentenceBuilderV8 = null;
  cachedImmersionLibraryV8 = null;
  cachedGeneralChunksV8 = null;
  cachedTrackPacksV8 = {};
  for (const hook of v8CacheClearHooks) {
    try {
      hook();
    } catch {
      // Ignore isolated loader cache clear errors
    }
  }
}

async function readCachedPackJson(url: string): Promise<unknown | undefined> {
  try {
    if (typeof caches !== 'undefined' && typeof caches?.open === 'function') {
      const cache = await caches.open(DATA_PACK_CACHE_NAME_V8);
      const hit = await cache.match(url);
      if (hit && hit.ok) {
        return await hit.clone().json();
      }
    }
  } catch {
    // Ignore CacheStorage unavailability in restricted test/sandbox environments
  }
  return undefined;
}

export async function fetchJsonPack(relPath: string): Promise<unknown> {
  const url = resolvePackUrl(relPath);
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    const cachedOffline = await readCachedPackJson(url);
    if (cachedOffline !== undefined) return cachedOffline;
  }
  try {
    const resp = await fetch(url);
    if (!resp.ok) {
      const cachedFallback = await readCachedPackJson(url);
      if (cachedFallback !== undefined) return cachedFallback;
      throw new Error(`无法加载数据包 ${relPath} (${resp.status})`);
    }
    return await resp.json();
  } catch (err) {
    const cachedFallback = await readCachedPackJson(url);
    if (cachedFallback !== undefined) return cachedFallback;
    throw err;
  }
}

export async function loadV8Manifest(forceReload = false): Promise<V8Manifest> {
  if (cachedManifestV8 && !forceReload) return cachedManifestV8;
  if (inflightManifestV8 && !forceReload) return inflightManifestV8;
  inflightManifestV8 = fetchJsonPack('v8/manifest.json')
    .then((raw) => {
      cachedManifestV8 = V8ManifestSchema.parse(raw);
      return cachedManifestV8;
    })
    .finally(() => {
      inflightManifestV8 = null;
    });
  return inflightManifestV8;
}

export async function loadV8CatPlacement(): Promise<V8CatPlacementPack> {
  if (cachedCatV8) return cachedCatV8;
  const [raw, { V8CatPlacementPackSchema }] = await Promise.all([
    fetchJsonPack('v8/cat_placement.json'),
    import('../types/v8'),
  ]);
  cachedCatV8 = V8CatPlacementPackSchema.parse(raw);
  return cachedCatV8;
}

export async function loadV8IeltsGuides(): Promise<V8IeltsGuidesPack> {
  if (cachedGuidesV8) return cachedGuidesV8;
  const [raw, { V8IeltsGuidesPackSchema }] = await Promise.all([
    fetchJsonPack('v8/ielts_guides.json'),
    import('../types/v8'),
  ]);
  cachedGuidesV8 = V8IeltsGuidesPackSchema.parse(raw);
  return cachedGuidesV8;
}

export async function loadV8FoundationSpine(): Promise<V8FoundationSpinePack> {
  if (cachedFoundationSpineV8) return cachedFoundationSpineV8;
  const [raw, { V8FoundationSpinePackSchema }] = await Promise.all([
    fetchJsonPack('v8/foundation_spine.json'),
    import('../types/v8'),
  ]);
  cachedFoundationSpineV8 = V8FoundationSpinePackSchema.parse(raw);
  return cachedFoundationSpineV8;
}

export async function loadV8IeltsDrills(): Promise<V8IeltsDrillsPack> {
  if (cachedDrillsV8) return cachedDrillsV8;
  const [raw, { V8IeltsDrillsPackSchema }] = await Promise.all([
    fetchJsonPack('v8/ielts_drills.json'),
    import('../types/v8'),
  ]);
  cachedDrillsV8 = V8IeltsDrillsPackSchema.parse(raw);
  return cachedDrillsV8;
}

export async function loadV8ParaphraseBank(): Promise<V8ParaphraseBank> {
  if (cachedParaphraseV8) return cachedParaphraseV8;
  const [raw, { V8ParaphraseBankSchema }] = await Promise.all([
    fetchJsonPack('v8/paraphrase_bank.json'),
    import('../types/v8'),
  ]);
  cachedParaphraseV8 = V8ParaphraseBankSchema.parse(raw);
  return cachedParaphraseV8;
}

export async function loadV8Sentences100(): Promise<V8Sentences100Pack> {
  if (cachedSentencesV8) return cachedSentencesV8;
  const [raw, { V8Sentences100PackSchema }] = await Promise.all([
    fetchJsonPack('v8/sentences_100.json'),
    import('../types/v8'),
  ]);
  cachedSentencesV8 = V8Sentences100PackSchema.parse(raw);
  return cachedSentencesV8;
}

export async function loadV8ClinicSpellingUnits(): Promise<V8ClinicSpellingPack> {
  if (cachedSpellingClinicV8) return cachedSpellingClinicV8;
  const [raw, { V8ClinicSpellingPackSchema }] = await Promise.all([
    fetchJsonPack('v8/clinic_spelling_units.json'),
    import('../types/v8'),
  ]);
  cachedSpellingClinicV8 = V8ClinicSpellingPackSchema.parse(raw);
  return cachedSpellingClinicV8;
}

export async function loadV8ClinicOutputCards(): Promise<V8ClinicOutputCardsPack | null> {
  if (cachedOutputCardsV8) return cachedOutputCardsV8;
  try {
    const [raw, { V8ClinicOutputCardsPackSchema }] = await Promise.all([
      fetchJsonPack('v8/clinic_output_cards.json'),
      import('../types/v8'),
    ]);
    cachedOutputCardsV8 = V8ClinicOutputCardsPackSchema.parse(raw);
    return cachedOutputCardsV8;
  } catch {
    return null;
  }
}

export async function loadV8RootsDrills(): Promise<V8RootsDrillsPack | null> {
  if (cachedRootsDrillsV8) return cachedRootsDrillsV8;
  try {
    const [raw, { V8RootsDrillsPackSchema }] = await Promise.all([
      fetchJsonPack('v8/roots_drills.json'),
      import('../types/v8'),
    ]);
    cachedRootsDrillsV8 = V8RootsDrillsPackSchema.parse(raw);
    return cachedRootsDrillsV8;
  } catch {
    return null;
  }
}

export async function loadV8GradedReading(): Promise<V8GradedReadingPack | null> {
  if (cachedGradedReadingV8) return cachedGradedReadingV8;
  try {
    const [raw, { V8GradedReadingPackSchema }] = await Promise.all([
      fetchJsonPack('v8/graded_reading.json'),
      import('../types/v8'),
    ]);
    cachedGradedReadingV8 = V8GradedReadingPackSchema.parse(raw);
    return cachedGradedReadingV8;
  } catch {
    return null;
  }
}

export async function loadV8ClinicPhonetics(): Promise<V8ClinicPhoneticsPack | null> {
  if (cachedPhoneticsClinicV8) return cachedPhoneticsClinicV8;
  try {
    const [raw, { V8ClinicPhoneticsPackSchema }] = await Promise.all([
      fetchJsonPack('v8/clinic_phonetics.json'),
      import('../types/v8'),
    ]);
    cachedPhoneticsClinicV8 = V8ClinicPhoneticsPackSchema.parse(raw);
    return cachedPhoneticsClinicV8;
  } catch {
    return null;
  }
}

export async function loadV8AcademicListening(): Promise<V8AcademicListeningPack | null> {
  if (cachedAcademicListeningV8) return cachedAcademicListeningV8;
  try {
    const [raw, { V8AcademicListeningPackSchema }] = await Promise.all([
      fetchJsonPack('v8/academic_listening.json'),
      import('../types/v8'),
    ]);
    cachedAcademicListeningV8 = V8AcademicListeningPackSchema.parse(raw);
    return cachedAcademicListeningV8;
  } catch {
    return null;
  }
}

export async function loadV8SentenceBuilder(): Promise<V8SentenceBuilderPack | null> {
  if (cachedSentenceBuilderV8) return cachedSentenceBuilderV8;
  try {
    const [raw, { V8SentenceBuilderPackSchema }] = await Promise.all([
      fetchJsonPack('v8/sentence_builder.json'),
      import('../types/v8'),
    ]);
    cachedSentenceBuilderV8 = V8SentenceBuilderPackSchema.parse(raw);
    return cachedSentenceBuilderV8;
  } catch {
    return null;
  }
}

export async function loadV8ImmersionLibrary(): Promise<V8ImmersionLibraryPack | null> {
  if (cachedImmersionLibraryV8) return cachedImmersionLibraryV8;
  try {
    const [raw, { V8ImmersionLibraryPackSchema }] = await Promise.all([
      fetchJsonPack('v8/immersion_library.json'),
      import('../types/v8'),
    ]);
    cachedImmersionLibraryV8 = V8ImmersionLibraryPackSchema.parse(raw);
    return cachedImmersionLibraryV8;
  } catch {
    return null;
  }
}

export async function loadV8GeneralChunks(): Promise<V8GeneralChunksPack | null> {
  if (cachedGeneralChunksV8) return cachedGeneralChunksV8;
  try {
    const [raw, { V8GeneralChunksPackSchema }] = await Promise.all([
      fetchJsonPack('v8/general_chunks.json'),
      import('../types/v8'),
    ]);
    cachedGeneralChunksV8 = V8GeneralChunksPackSchema.parse(raw);
    return cachedGeneralChunksV8;
  } catch {
    return null;
  }
}

export async function loadV8TrackPack(trackId: NonIeltsTrackId): Promise<V8TrackBenchmarkPack>;
export async function loadV8TrackPack(
  trackId: BenchmarkTrackId
): Promise<V8TrackBenchmarkPack | null>;
export async function loadV8TrackPack(
  trackId: BenchmarkTrackId
): Promise<V8TrackBenchmarkPack | null> {
  if (trackId === 'ielts') return null;
  const hit = cachedTrackPacksV8[trackId];
  if (hit) return hit;
  const [raw, { V8TrackBenchmarkPackSchema }] = await Promise.all([
    fetchJsonPack(`v8/track_${trackId}.json`),
    import('../types/trackPackSchema'),
  ]);
  const parsed = V8TrackBenchmarkPackSchema.parse(raw);
  cachedTrackPacksV8[trackId] = parsed;
  return parsed;
}

// ==================== Corpus & Reading Vocab Pack Bootstrap ====================
import { sanitizeSvgMarkup } from '../engine/sanitizeSvg';

export async function upsertCorpusPack(pack: CorpusPack): Promise<{
  totalItems: number;
  errataUpdatedCards: number;
}> {
  const parsed = CorpusPackSchema.parse(pack);
  const sanitizedWriting = parsed.writing.map((item) =>
    item.visualKind === 'svg'
      ? { ...item, visualData: sanitizeSvgMarkup(item.visualData) }
      : item
  );
  let errataUpdatedCards = 0;

  await db.transaction(
    'rw',
    [
      db.chapterMeta,
      db.listeningItems,
      db.collocationItems,
      db.readingItems,
      db.writingItems,
      db.speakingItems,
      db.fsrsCards,
      db.profile,
    ],
    async () => {
      if (parsed.chapters) {
        const metas = [
          ...parsed.chapters.listening,
          ...parsed.chapters.readingVocab,
          ...parsed.chapters.collocations,
        ];
        if (metas.length > 0) await db.chapterMeta.bulkPut(metas);
      }

      const incomingListeningMap = new Map(parsed.listening.map((i) => [i.itemId, i]));
      const incomingCollocMap = new Map(parsed.collocations.map((i) => [i.itemId, i]));
      if (parsed.listening.length > 0) await db.listeningItems.bulkPut(parsed.listening);
      if (parsed.collocations.length > 0) await db.collocationItems.bulkPut(parsed.collocations);
      if (parsed.reading.length > 0) await db.readingItems.bulkPut(parsed.reading);
      if (sanitizedWriting.length > 0) await db.writingItems.bulkPut(sanitizedWriting);
      if (parsed.speaking.length > 0) await db.speakingItems.bulkPut(parsed.speaking);

      // Sync errata into enrolled spelling/collocation FSRS cards without losing review memory
      const existingCards = await db.fsrsCards.toArray();
      const updatedCards: FsrsCardRecord[] = [];
      for (const card of existingCards) {
        const freshListen = incomingListeningMap.get(card.itemId);
        if (freshListen) {
          const nextAnswers = freshListen.answers;
          const nextZh = freshListen.zh;
          const changed =
            JSON.stringify(card.snapshot.answers) !== JSON.stringify(nextAnswers) ||
            card.snapshot.zhHint !== nextZh ||
            card.snapshot.prompt !== nextZh;
          if (changed) {
            errataUpdatedCards++;
            updatedCards.push({
              ...card,
              errataUpdated: true,
              snapshot: {
                ...card.snapshot,
                word: freshListen.word,
                prompt: nextZh,
                zhHint: nextZh,
                answers: nextAnswers,
                phonetic: freshListen.phonetic || card.snapshot.phonetic,
                pos: freshListen.pos || card.snapshot.pos,
                topicTag: freshListen.topicTag || card.snapshot.topicTag,
              },
            });
          }
          continue;
        }
        const freshColloc = incomingCollocMap.get(card.itemId);
        if (freshColloc) {
          const needsContext = !card.snapshot.contextSentence && Boolean(freshColloc.exampleEn);
          const needsCloze = !card.snapshot.frontClozeSentence && Boolean(freshColloc.clozeSentence);
          const changed =
            card.snapshot.prompt !== freshColloc.zh ||
            card.snapshot.word !== freshColloc.phrase ||
            needsContext ||
            needsCloze;
          if (changed) {
            errataUpdatedCards++;
            updatedCards.push({
              ...card,
              errataUpdated: true,
              snapshot: {
                ...card.snapshot,
                word: freshColloc.phrase,
                prompt: freshColloc.zh,
                answers: [freshColloc.phrase],
                topicTag: freshColloc.topicTag || card.snapshot.topicTag,
                contextSentence: card.snapshot.contextSentence || freshColloc.exampleEn,
                frontClozeSentence: card.snapshot.frontClozeSentence || freshColloc.clozeSentence,
                detail:
                  freshColloc.exampleZh && (!card.snapshot.detail || !card.snapshot.detail.includes('｜'))
                    ? `${freshColloc.chapterTitle || '高频词伙'}｜${freshColloc.exampleZh}`
                    : card.snapshot.detail,
              },
            });
          }
        }
      }
      if (updatedCards.length > 0) await db.fsrsCards.bulkPut(updatedCards);

      const profile = await db.profile.get('singleton');
      if (profile) {
        const filtered = profile.importedPacks.filter((p) => p.packId !== parsed.packId);
        filtered.push({
          packId: parsed.packId,
          packName: parsed.packName,
          version: parsed.version,
          importedAt: Date.now(),
        });
        await db.profile.update('singleton', { importedPacks: filtered });
      }
    }
  );

  const totalItems =
    parsed.listening.length +
    parsed.collocations.length +
    parsed.reading.length +
    parsed.writing.length +
    parsed.speaking.length;
  return { totalItems, errataUpdatedCards };
}

export async function importCorpusPackFromRawText(rawText: string) {
  const parsedJson = extractAndRepairJson(rawText);
  const validated = CorpusPackSchema.parse(parsedJson);
  return await upsertCorpusPack(validated);
}

export async function upsertReadingVocabPack(
  rawPack: unknown
): Promise<{ imported: number; errataUpdatedCards: number }> {
  const parsed = ReadingVocabPackSchema.parse(rawPack);
  let errataUpdatedCards = 0;

  await db.transaction('rw', [db.chapterMeta, db.readingVocabItems, db.fsrsCards, db.profile], async () => {
    if (parsed.units.length > 0) {
      await db.chapterMeta.bulkPut(parsed.units);
    }
    if (parsed.items.length > 0) {
      await db.readingVocabItems.clear();
      const batchSize = 500;
      for (let i = 0; i < parsed.items.length; i += batchSize) {
        await db.readingVocabItems.bulkPut(parsed.items.slice(i, i + batchSize));
      }
    }

    const byId = new Map(parsed.items.map((x) => [x.itemId, x]));
    const cards = await db.fsrsCards.where('cardType').equals('vocab').toArray();
    const toUpdate: FsrsCardRecord[] = [];
    for (const c of cards) {
      const fresh = byId.get(c.itemId);
      if (!fresh) continue;
      const isEnToZh =
        c.snapshot.prompt.trim().toLowerCase() === fresh.word.trim().toLowerCase();
      const nextPrompt = isEnToZh ? fresh.word : fresh.zh;
      const nextAnswers = isEnToZh ? [fresh.zh] : [fresh.word];
      if (
        c.snapshot.prompt !== nextPrompt ||
        JSON.stringify(c.snapshot.answers) !== JSON.stringify(nextAnswers)
      ) {
        errataUpdatedCards++;
        toUpdate.push({
          ...c,
          errataUpdated: true,
          snapshot: {
            ...c.snapshot,
            prompt: nextPrompt,
            answers: nextAnswers,
            zhHint: fresh.zh,
            phonetic: fresh.phonetic || c.snapshot.phonetic,
            pos: fresh.pos || c.snapshot.pos,
          },
        });
      }
    }
    if (toUpdate.length > 0) await db.fsrsCards.bulkPut(toUpdate);

    const prof = await db.profile.get('singleton');
    if (prof) {
      const filtered = prof.importedPacks.filter(
        (p) => p.packId !== 'reading_vocab_core' && p.packId !== parsed.packId
      );
      filtered.push({
        packId: 'reading_vocab_core',
        packName: '核心词汇阶梯 (NGSL → NAWL)',
        version: parsed.version,
        importedAt: Date.now(),
      });
      await db.profile.update('singleton', { importedPacks: filtered });
    }
  });

  return { imported: parsed.items.length, errataUpdatedCards };
}

export async function streamReadingVocabIfNeeded(
  expectedVersion?: string
): Promise<{ imported: number; errataUpdatedCards: number }> {
  if (inflightReadingVocabStream) return inflightReadingVocabStream;

  inflightReadingVocabStream = (async () => {
    const [existingCount, prof] = await Promise.all([
      db.readingVocabItems.count(),
      db.profile.get('singleton'),
    ]);
    const stored = prof?.importedPacks.find(
      (p) => p.packId === 'reading_vocab_core' || p.packId === 'reading_vocab_core_v4_0'
    );
    if (
      existingCount > 0 &&
      Boolean(stored) &&
      (!expectedVersion || stored?.version === expectedVersion)
    ) {
      return { imported: 0, errataUpdatedCards: 0 };
    }
    const raw = await fetchJsonPack('reading_vocab_core.json');
    return await upsertReadingVocabPack(raw);
  })().finally(() => {
    inflightReadingVocabStream = null;
  });

  return inflightReadingVocabStream;
}

async function hasExistingLearnerProgressInDb(): Promise<boolean> {
  const [cardsCount, dailyCount, itemCount, atomCount, draftCount, takeCount] = await Promise.all([
    db.fsrsCards.count(),
    db.dailyActivity.count(),
    db.itemProgress.count(),
    db.atomProgress.count(),
    db.writingDrafts.count(),
    db.speakingTakes.count(),
  ]);
  return cardsCount + dailyCount + itemCount + atomCount + draftCount + takeCount > 0;
}

export async function ensureDefaultProfileV8(): Promise<UserProfileRecord> {
  await migrateLocalStorageIslandsToDexie();
  const existing = await db.profile.get('singleton');
  if (existing) {
    setCachedTtsSourceMode(existing.ttsSourceMode || 'auto');
    const shouldPromoteOnboarding =
      !existing.onboardingStage &&
      (Boolean(existing.onboardingDone) || (await hasExistingLearnerProgressInDb()));
    if (
      !existing.deviceId ||
      !existing.userId ||
      !existing.baseCefr ||
      !existing.activeTrackId ||
      !existing.enrolledTracks ||
      existing.updatedAt === undefined ||
      shouldPromoteOnboarding
    ) {
      const hydrated = hydrateProfileV9Defaults({
        ...existing,
        ...(shouldPromoteOnboarding ? { onboardingStage: 'done', onboardingDone: true } : {}),
      });
      await db.transaction('rw', [db.profile], async () => {
        markTransactionSuppressed(Dexie.currentTransaction);
        await db.profile.put(hydrated);
      });
      return hydrated;
    }
    return existing;
  }
  const hasProgress = await hasExistingLearnerProgressInDb();
  const fresh = hydrateProfileV9Defaults(
    hasProgress ? { onboardingStage: 'done', onboardingDone: true } : undefined
  );
  setCachedTtsSourceMode(fresh.ttsSourceMode || 'auto');
  await db.transaction('rw', [db.profile], async () => {
    markTransactionSuppressed(Dexie.currentTransaction);
    await db.profile.put(fresh);
  });
  return fresh;
}

export async function bootstrapStarterPackIfNeeded(
  manifest?: V8Manifest | null
): Promise<{
  importedStarter: boolean;
  importedReadingVocab: boolean;
  errataUpdatedCards: number;
}> {
  if (inflightStarterBootstrap) return inflightStarterBootstrap;

  inflightStarterBootstrap = (async () => {
    await cleanupLegacyV7StorageOnce();
    await ensureDefaultProfileV8();

    const expectedStarterVer = manifest?.contentVersions?.starter_public;
    const expectedReadingVer = manifest?.contentVersions?.reading_vocab_core;

    const [listeningCount, prof] = await Promise.all([
      db.listeningItems.count(),
      db.profile.get('singleton'),
    ]);
    const storedStarter = prof?.importedPacks.find(
      (p) => p.packId === 'starter_public_v4_0' || p.packId === 'starter_public'
    );

    let importedStarter = false;
    let errataUpdatedCards = 0;

    if (
      listeningCount < 600 ||
      !storedStarter ||
      (expectedStarterVer && storedStarter.version !== expectedStarterVer)
    ) {
      const rawStarter = await fetchJsonPack('starter_public.json');
      const res = await upsertCorpusPack(rawStarter as CorpusPack);
      importedStarter = true;
      errataUpdatedCards += res.errataUpdatedCards;
    }

    const rvRes = await streamReadingVocabIfNeeded(expectedReadingVer);
    const importedReadingVocab = rvRes.imported > 0;
    errataUpdatedCards += rvRes.errataUpdatedCards;

    await repairBlankedFsrsCards();

    return { importedStarter, importedReadingVocab, errataUpdatedCards };
  })().finally(() => {
    inflightStarterBootstrap = null;
  });

  return inflightStarterBootstrap;
}
