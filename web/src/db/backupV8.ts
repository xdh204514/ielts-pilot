import { jsonrepair } from 'jsonrepair';
import { z } from 'zod';
import { ExternalResourceBookmarkSchema, SlideHighlightSchema } from '../types/curriculum';
import {
  AiEssayReviewSchema,
  PlanConfigurableModuleIdSchema,
  type FsrsCardRecord,
  type UserProfileRecord,
} from '../types/pack';
import {
  AtomProgressRecordSchema,
  DailyMinutesV8Schema,
  FsrsCardEncounterSchema,
  FsrsCardTypeV8Schema,
  TargetLevelV8Schema,
  TimeMachineSnapshotRecordSchema,
  VocabScreeningRecordSchema,
} from '../types/v8';
import { db } from './schema';

export const DEFAULT_MAX_BACKUP_BYTES = 50 * 1024 * 1024; // 50 MB iPad Safari guard
export const V8_SYNC_CODE_PREFIX = 'IELTS_PILOT_V8:';

const LEGACY_PREFIXES = [
  'IELTS_PILOT_V7:',
  'IELTS_PILOT_V5:',
  'IELTS_PILOT_V4:',
  'IELTS_PILOT_V32:',
  'IELTS_PILOT_V3:',
];

const CardSnapshotV8Schema = z.object({
  word: z.string(),
  cardKind: z.enum([
    'listening_spell',
    'reading_synonym',
    'writing_collocation',
    'sentence_build',
    'concept',
    'root',
    'rule',
  ]),
  prompt: z.string(),
  answers: z.array(z.string()).min(1),
  phonetic: z.string().optional(),
  pos: z.string().optional(),
  zhHint: z.string().optional(),
  clozePattern: z.string().optional(),
  contextSentence: z.string().optional(),
  audioUrl: z.string().optional(),
  detail: z.string().optional(),
  syllables: z.array(z.string()).optional(),
  morphemeTip: z.string().optional(),
  topicTag: z.string().optional(),
  encounters: z.array(FsrsCardEncounterSchema).max(5).optional(),
  mySentence: z.string().optional(),
  requiredPatterns: z.array(z.string()).optional(),
  atomId: z.string().optional(),
  rootId: z.string().optional(),
  rootFormula: z.string().optional(),
  rootSiblings: z.array(z.string()).optional(),
  slideId: z.string().optional(),
  conceptBadge: z.string().optional(),
  headline: z.string().optional(),
  question: z.string().optional(),
  options: z.array(z.string()).optional(),
  correctIndex: z.number().int().nonnegative().optional(),
  why: z.string().optional(),
  exampleSentence: z.string().optional(),
  exampleZh: z.string().optional(),
  exampleHighlights: z.array(SlideHighlightSchema).optional(),
});

const FsrsCardV8Schema = z.object({
  cardId: z.string().min(1),
  itemId: z.string().min(1),
  source: z.string(),
  cardType: FsrsCardTypeV8Schema,
  lastOptionOrder: z.array(z.string()).optional(),
  snapshot: CardSnapshotV8Schema,
  errataUpdated: z.boolean().optional(),
  spellingTier: z.union([z.literal(1), z.literal(2), z.literal(3)]).optional(),
  spellingStreak: z.number().int().nonnegative().optional(),
  due: z.number(),
  stability: z.number(),
  difficulty: z.number(),
  elapsed_days: z.number(),
  scheduled_days: z.number(),
  learning_steps: z.number(),
  reps: z.number().int().nonnegative(),
  lapses: z.number().int().nonnegative(),
  state: z.number().int().nonnegative(),
  last_review: z.number().optional(),
});

const ReviewLogV8Schema = z.object({
  eventId: z.string().min(1),
  cardId: z.string().min(1),
  rating: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  practiceOnly: z.boolean().optional(),
  clientTs: z.number(),
  synced: z.union([z.literal(0), z.literal(1)]),
});

const ItemProgressV8Schema = z.object({
  itemId: z.string().min(1),
  module: z.enum([
    'listening',
    'reading',
    'writing',
    'speaking',
    'reading_vocab',
    'collocation',
    'paraphrase',
    'sentences100',
    'sentence_builder',
    'immersion_library',
    'guide',
    'drill',
  ]),
  chapterId: z.string(),
  status: z.enum(['mastered', 'mistake']),
  attempts: z.number().int().nonnegative(),
  correctCount: z.number().int().nonnegative(),
  bestLatencyMs: z.number().optional(),
  spellingTier: z.union([z.literal(1), z.literal(2), z.literal(3)]).optional(),
  spellingStreak: z.number().int().nonnegative().optional(),
  updatedAt: z.number(),
});

const DailyActivityV8Schema = z.object({
  dayKey: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  reviewsCount: z.number().int().nonnegative(),
  listeningCount: z.number().int().nonnegative(),
  readingCount: z.number().int().nonnegative(),
  outputCount: z.number().int().nonnegative(),
  completedSteps: z.array(z.string()),
});

const ErrorTagV8Schema = z.enum([
  'plural_omission',
  'double_consonant',
  'silent_letter',
  'vowel_order',
  'slow_reflex',
  'listening_distractor',
  'listening_wordlimit',
  'tfng_overinference',
  'absolute_modifier',
  'subject_reversal',
  'reading_anchor_miss',
  'synonym_paraphrase',
]);

const MistakeEventV8Schema = z.object({
  eventId: z.string().min(1),
  dayKey: z.string(),
  ts: z.number(),
  module: z.enum(['fsrs', 'listening', 'reading', 'writing', 'speaking', 'cambridge', 'clinic']),
  itemId: z.string(),
  target: z.string(),
  userInput: z.string(),
  errorTags: z.array(ErrorTagV8Schema),
  atomIds: z.array(z.string()).default([]),
  deviceType: z.enum(['desktop-kb', 'touch-pad']),
  synced: z.union([z.literal(0), z.literal(1)]),
});

const WritingSentenceRevisionV8Schema = z.object({
  sentenceIndex: z.number().int().nonnegative(),
  before: z.string(),
  after: z.string(),
  issueTags: z.array(z.enum(['grammar', 'repetition', 'missing_cohesion', 'overlong_sentence'])),
  issueMessages: z.array(z.string()).optional(),
  keptOriginal: z.boolean().optional(),
  keepReason: z.string().optional(),
  resolved: z.boolean(),
});

const WritingDraftV8Schema = z.object({
  draftId: z.string().min(1),
  promptId: z.string().optional(),
  taskType: z.enum(['task1', 'task2']),
  paragraphSubtype: z.string().optional(),
  promptTitle: z.string(),
  content: z.string(),
  wordCount: z.number().int().nonnegative(),
  selfCheckPassed: z.boolean().optional(),
  revision: z.union([z.literal(1), z.literal(2)]).optional(),
  parentDraftId: z.string().optional(),
  revisions: z.array(WritingSentenceRevisionV8Schema).optional(),
  updatedAt: z.number(),
  lastReview: AiEssayReviewSchema.optional(),
});

export const SerializedSpeakingTakeV8Schema = z.object({
  takeId: z.string().min(1),
  topicId: z.string().min(1),
  slotKey: z.string().min(1),
  mimeType: z.string().min(1),
  durationSec: z.number().nonnegative(),
  recordedAt: z.number(),
  pinned: z.boolean().optional(),
  transcript: z.string().optional(),
  audioBase64: z.string().optional(),
});
export type SerializedSpeakingTakeV8 = z.infer<typeof SerializedSpeakingTakeV8Schema>;

const SpeakingSessionV8Schema = z.object({
  sessionId: z.string().min(1),
  title: z.string(),
  keywords: z.string(),
  updatedAt: z.number(),
});

const CatProfileV8Schema = z.object({
  assessedAt: z.number(),
  mode: z.enum(['cat_assessed', 'direct_start']),
  dimLevels: z.object({
    vocab: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
    grammar: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
    listening: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
    logic: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  }),
  dimScores: z.object({
    vocab: z.number(),
    grammar: z.number(),
    listening: z.number(),
    logic: z.number(),
  }),
  estimatedBand: z.enum(['<4.0', '4.0', '4.5-5.0', '5.5-6.5', '7.0+']),
  weakestDimension: z.enum(['vocab', 'grammar', 'listening', 'logic']),
  exemptedAtomIds: z.array(z.string()).default([]),
});

const UserProfileV8Schema = z.object({
  id: z.literal('singleton'),
  targetLevel: TargetLevelV8Schema.default('ielts_65_70'),
  pureEnglishMode: z.boolean().default(false),
  dailyMinutes: DailyMinutesV8Schema.default(30),
  defaultSpeed: z.union([z.literal(1.0), z.literal(1.2), z.literal(1.4)]).default(1.2),
  accent: z.enum(['en-GB', 'en-AU']).default('en-GB'),
  examDate: z.string().optional(),
  soundEnabled: z.boolean().optional(),
  splitSoftKeyboard: z.boolean().optional(),
  importedPacks: z
    .array(
      z.object({
        packId: z.string(),
        packName: z.string(),
        version: z.string(),
        importedAt: z.number(),
      })
    )
    .default([]),
  streakDays: z.number().int().nonnegative().default(0),
  lastActiveDayKey: z.string().default(''),
  onboardingDone: z.boolean().optional(),
  onboardingStage: z.enum(['welcome', 'placement', 'first_try', 'done']).optional(),
  reminderTime: z.string().optional(),
  firstDayTrialDone: z.boolean().optional(),
  firstDayCompletedAt: z.number().optional(),
  postOnboardingOpens: z.number().int().nonnegative().optional(),
  catProfile: CatProfileV8Schema.optional(),
  lastBackupExportedAt: z.number().optional(),
  backupReminderDisabled: z.boolean().optional(),
  ttsSourceMode: z.enum(['auto', 'system_only']).optional(),
  mutedPlanModules: z.array(PlanConfigurableModuleIdSchema).optional(),
  pinnedPlanModule: PlanConfigurableModuleIdSchema.optional(),
  pinnedAtDayKey: z.string().optional(),
});

export const ProgressSnapshotV8Schema = z.object({
  schemaVersion: z.literal(8),
  exportedAt: z.number(),
  profile: UserProfileV8Schema.optional(),
  fsrsCards: z.array(FsrsCardV8Schema),
  reviewLogs: z.array(ReviewLogV8Schema).default([]),
  itemProgress: z.array(ItemProgressV8Schema).default([]),
  dailyActivity: z.array(DailyActivityV8Schema).default([]),
  mistakeLedger: z.array(MistakeEventV8Schema).default([]),
  atomProgress: z.array(AtomProgressRecordSchema).default([]),
  vocabScreening: z.array(VocabScreeningRecordSchema).default([]),
  writingDrafts: z.array(WritingDraftV8Schema).default([]),
  speakingSessions: z.array(SpeakingSessionV8Schema).default([]),
  speakingTakes: z.array(SerializedSpeakingTakeV8Schema).default([]),
  resourceBookmarks: z.array(ExternalResourceBookmarkSchema).default([]),
  timeMachineSnapshots: z.array(TimeMachineSnapshotRecordSchema).optional().default([]),
});

export type ProgressSnapshotV8 = z.infer<typeof ProgressSnapshotV8Schema>;

export interface BackupPreviewInfo {
  schemaVersion: 8;
  exportedAt: number;
  cardsCount: number;
  atomsCount: number;
  screeningCount: number;
  draftsCount: number;
  takesCount: number;
  audioTakesCount: number;
  bookmarksCount: number;
  snapshot: ProgressSnapshotV8;
}

export interface BackupSizeEstimate {
  estimatedBytes: number;
  maxBytes: number;
  exceedsLimit: boolean;
  totalTakes: number;
  candidateTakes: Array<{
    takeId: string;
    topicId: string;
    slotKey: string;
    recordedAt: number;
    durationSec: number;
    pinned: boolean;
    estimatedBytes: number;
  }>;
}

// ==================== Chunked Base64 Helpers (iPad Safari Safe) ====================
export function encodeBytesToBase64Chunked(bytes: Uint8Array): string {
  const CHUNK = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += CHUNK) {
    const slice = bytes.subarray(i, Math.min(i + CHUNK, bytes.length));
    binary += String.fromCharCode.apply(null, Array.from(slice));
  }
  return btoa(binary);
}

export function decodeBase64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

export async function blobToBase64Chunked(blob: Blob): Promise<string> {
  const buf = await blob.arrayBuffer();
  return encodeBytesToBase64Chunked(new Uint8Array(buf));
}

export function base64ToBlob(b64: string, mimeType: string): Blob {
  const bytes = decodeBase64ToBytes(b64);
  return new Blob([bytes.buffer as ArrayBuffer], { type: mimeType || 'audio/mp4' });
}

export function canPlayAudioMimeType(mimeType: string): boolean {
  if (typeof document === 'undefined') return true;
  try {
    const audio = document.createElement('audio');
    return Boolean(audio && typeof audio.canPlayType === 'function' && audio.canPlayType(mimeType) !== '');
  } catch {
    return true;
  }
}

export function parseAndValidateBackupV8(rawInput: string): BackupPreviewInfo {
  const trimmed = (rawInput || '').trim();
  if (!trimmed) throw new Error('导入内容为空，请粘贴同步码或选择 .json 备份文件');

  for (const leg of LEGACY_PREFIXES) {
    if (trimmed.startsWith(leg)) {
      throw new Error(`该备份属于旧版格式（${leg}），V8.0 采用全新独立数据结构，不支持旧版导入。`);
    }
  }

  let jsonStr = trimmed;
  if (trimmed.startsWith(V8_SYNC_CODE_PREFIX)) {
    const b64 = trimmed.slice(V8_SYNC_CODE_PREFIX.length).trim();
    const bytes = decodeBase64ToBytes(b64);
    jsonStr = new TextDecoder().decode(bytes);
  }

  let rawObj: unknown;
  try {
    rawObj = JSON.parse(jsonStr);
  } catch {
    try {
      rawObj = JSON.parse(jsonrepair(jsonStr));
    } catch {
      throw new Error('备份文件不是合法的 JSON 格式，请检查文件是否完整。');
    }
  }

  if (
    rawObj &&
    typeof rawObj === 'object' &&
    'schemaVersion' in rawObj &&
    (rawObj as { schemaVersion?: unknown }).schemaVersion !== 8
  ) {
    throw new Error(
      `检测到旧版 schemaVersion=${String((rawObj as { schemaVersion?: unknown }).schemaVersion)}，当前仅支持 V8 (schemaVersion: 8) 备份。`
    );
  }

  const snapshot = ProgressSnapshotV8Schema.parse(rawObj);
  return {
    schemaVersion: 8,
    exportedAt: snapshot.exportedAt,
    cardsCount: snapshot.fsrsCards.length,
    atomsCount: snapshot.atomProgress.length,
    screeningCount: snapshot.vocabScreening.length,
    draftsCount: snapshot.writingDrafts.length,
    takesCount: snapshot.speakingTakes.length,
    audioTakesCount: snapshot.speakingTakes.filter((t) => Boolean(t.audioBase64)).length,
    bookmarksCount: snapshot.resourceBookmarks.length,
    snapshot,
  };
}

export async function estimateFullBackupSize(
  maxBytes: number = DEFAULT_MAX_BACKUP_BYTES
): Promise<BackupSizeEstimate> {
  const takes = await db.speakingTakes.toArray();
  const sorted = [...takes].sort((a, b) => b.recordedAt - a.recordedAt);
  let audioBytes = 0;
  const candidateTakes = sorted.map((t) => {
    const rawSz = t.blob ? t.blob.size : t.audioBase64 ? Math.ceil((t.audioBase64.length * 3) / 4) : 0;
    const estB64 = Math.ceil((rawSz * 4) / 3) + 256;
    audioBytes += estB64;
    return {
      takeId: t.takeId,
      topicId: t.topicId,
      slotKey: t.slotKey,
      recordedAt: t.recordedAt,
      durationSec: t.durationSec,
      pinned: Boolean(t.pinned),
      estimatedBytes: estB64,
    };
  });
  const baseOverhead = 350 * 1024;
  const estimatedBytes = baseOverhead + audioBytes;
  return {
    estimatedBytes,
    maxBytes,
    exceedsLimit: estimatedBytes > maxBytes,
    totalTakes: takes.length,
    candidateTakes,
  };
}

export async function exportProgressSnapshotV8(options?: {
  includeAudio?: boolean;
  selectedTakeIds?: ReadonlySet<string>;
}): Promise<ProgressSnapshotV8> {
  const includeAudio = options?.includeAudio ?? false;
  const selectedIds = options?.selectedTakeIds;

  const [
    profile,
    fsrsCards,
    reviewLogs,
    itemProgress,
    dailyActivity,
    mistakeLedger,
    atomProgress,
    vocabScreening,
    writingDrafts,
    speakingSessions,
    speakingTakesRaw,
    resourceBookmarks,
    timeMachineSnapshots,
  ] = await Promise.all([
    db.profile.get('singleton'),
    db.fsrsCards.toArray(),
    db.reviewLogs.toArray(),
    db.itemProgress.toArray(),
    db.dailyActivity.toArray(),
    db.mistakeLedger.toArray(),
    db.atomProgress.toArray(),
    db.vocabScreening.toArray(),
    db.writingDrafts.toArray(),
    db.speakingSessions.toArray(),
    db.speakingTakes.toArray(),
    db.resourceBookmarks.toArray(),
    db.timeMachineSnapshots.toArray(),
  ]);

  const speakingTakes: SerializedSpeakingTakeV8[] = [];
  for (const t of speakingTakesRaw) {
    if (selectedIds && !selectedIds.has(t.takeId)) {
      continue;
    }
    let audioBase64: string | undefined;
    if (includeAudio) {
      if (t.blob) {
        audioBase64 = await blobToBase64Chunked(t.blob);
      } else if (t.audioBase64) {
        audioBase64 = t.audioBase64;
      }
    }
    speakingTakes.push({
      takeId: t.takeId,
      topicId: t.topicId,
      slotKey: t.slotKey,
      mimeType: t.mimeType,
      durationSec: t.durationSec,
      recordedAt: t.recordedAt,
      pinned: t.pinned,
      transcript: t.transcript,
      ...(audioBase64 ? { audioBase64 } : {}),
    });
  }

  return {
    schemaVersion: 8,
    exportedAt: Date.now(),
    profile,
    fsrsCards,
    reviewLogs,
    itemProgress,
    dailyActivity,
    mistakeLedger,
    atomProgress,
    vocabScreening,
    writingDrafts,
    speakingSessions,
    speakingTakes,
    resourceBookmarks,
    timeMachineSnapshots,
  };
}

export async function exportCompactMigrationCode(): Promise<string> {
  const snap = await exportProgressSnapshotV8({ includeAudio: false });
  const bytes = new TextEncoder().encode(JSON.stringify(snap));
  return V8_SYNC_CODE_PREFIX + encodeBytesToBase64Chunked(bytes);
}

export async function exportFullBackupFileBlob(options?: {
  selectedTakeIds?: ReadonlySet<string>;
  maxBytes?: number;
}): Promise<{ blob: Blob; filename: string; snapshot: ProgressSnapshotV8 }> {
  const maxBytes = options?.maxBytes ?? DEFAULT_MAX_BACKUP_BYTES;
  const snapshot = await exportProgressSnapshotV8({
    includeAudio: true,
    selectedTakeIds: options?.selectedTakeIds,
  });
  const now = new Date();
  const dateTag = now.toISOString().slice(0, 10).replace(/-/g, '');
  const filename = `ielts-pilot-backup-${dateTag}.json`;
  const jsonStr = JSON.stringify(snapshot, null, 2);
  const byteSize = new TextEncoder().encode(jsonStr).byteLength;
  if (byteSize > maxBytes) {
    throw new Error(`BACKUP_SIZE_EXCEEDED: ${byteSize} > ${maxBytes}`);
  }
  const blob = new Blob([jsonStr], { type: 'application/json' });
  await db.profile.update('singleton', { lastBackupExportedAt: Date.now() });
  return { blob, filename, snapshot };
}

export async function applyValidatedBackupV8(preview: BackupPreviewInfo): Promise<{
  cardsRestored: number;
  atomsRestored: number;
  takesRestored: number;
  draftsRestored: number;
  bookmarksRestored: number;
  unplayableTakesCount: number;
}> {
  const snap = preview.snapshot;
  let unplayableTakesCount = 0;

  await db.transaction(
    'rw',
    [
      db.profile,
      db.fsrsCards,
      db.reviewLogs,
      db.itemProgress,
      db.dailyActivity,
      db.mistakeLedger,
      db.atomProgress,
      db.vocabScreening,
      db.writingDrafts,
      db.speakingSessions,
      db.speakingTakes,
      db.resourceBookmarks,
      db.timeMachineSnapshots,
    ],
    async () => {
      if (snap.profile) {
        const cur = await db.profile.get('singleton');
        const merged: UserProfileRecord = {
          ...(cur || snap.profile),
          ...snap.profile,
          importedPacks: cur?.importedPacks?.length ? cur.importedPacks : snap.profile.importedPacks,
        };
        await db.profile.put(merged);
      }

      if (snap.fsrsCards.length > 0) {
        const curCards = new Map((await db.fsrsCards.toArray()).map((c) => [c.cardId, c]));
        const toPut: FsrsCardRecord[] = [];
        for (const inc of snap.fsrsCards) {
          const ex = curCards.get(inc.cardId);
          if (!ex || (inc.last_review || 0) >= (ex.last_review || 0)) {
            toPut.push(inc);
          }
        }
        if (toPut.length > 0) await db.fsrsCards.bulkPut(toPut);
      }

      if (snap.reviewLogs.length > 0) await db.reviewLogs.bulkPut(snap.reviewLogs);
      if (snap.itemProgress.length > 0) await db.itemProgress.bulkPut(snap.itemProgress);
      if (snap.dailyActivity.length > 0) await db.dailyActivity.bulkPut(snap.dailyActivity);
      if (snap.mistakeLedger.length > 0) await db.mistakeLedger.bulkPut(snap.mistakeLedger);
      if (snap.atomProgress.length > 0) await db.atomProgress.bulkPut(snap.atomProgress);
      if (snap.vocabScreening.length > 0) await db.vocabScreening.bulkPut(snap.vocabScreening);
      if (snap.writingDrafts.length > 0) await db.writingDrafts.bulkPut(snap.writingDrafts);
      if (snap.speakingSessions.length > 0) await db.speakingSessions.bulkPut(snap.speakingSessions);
      if (snap.resourceBookmarks.length > 0) await db.resourceBookmarks.bulkPut(snap.resourceBookmarks);
      if (snap.timeMachineSnapshots && snap.timeMachineSnapshots.length > 0) {
        await db.timeMachineSnapshots.bulkPut(snap.timeMachineSnapshots);
      }

      for (const t of snap.speakingTakes) {
        let blob: Blob | undefined;
        if (t.audioBase64) {
          if (!canPlayAudioMimeType(t.mimeType)) unplayableTakesCount++;
          blob = base64ToBlob(t.audioBase64, t.mimeType);
        }
        await db.speakingTakes.put({
          takeId: t.takeId,
          topicId: t.topicId,
          slotKey: t.slotKey,
          mimeType: t.mimeType,
          durationSec: t.durationSec,
          recordedAt: t.recordedAt,
          pinned: t.pinned,
          transcript: t.transcript,
          blob,
        });
      }
    }
  );

  return {
    cardsRestored: snap.fsrsCards.length,
    atomsRestored: snap.atomProgress.length,
    takesRestored: snap.speakingTakes.length,
    draftsRestored: snap.writingDrafts.length,
    bookmarksRestored: snap.resourceBookmarks.length,
    unplayableTakesCount,
  };
}

export async function importProgressFromCodeOrJson(raw: string) {
  const preview = parseAndValidateBackupV8(raw);
  return await applyValidatedBackupV8(preview);
}
