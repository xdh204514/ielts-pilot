import Dexie from 'dexie';
import { jsonrepair } from 'jsonrepair';
import { z } from 'zod';
import { setCachedTtsSourceMode } from '../engine/ttsProviders';
import {
  ExternalResourceBookmarkSchema,
  type AudioBlobRecord,
  type ByocDocumentRecord,
  type DailyActivityShardRecord,
  type ExamAttemptRecord,
  type FsrsCardRecord,
  type ItemProgressRecord,
  type MistakeEventRecord,
  type ReviewLogRecord,
  type SpeakingSessionRecord,
  type SpeakingTakeRecord,
  type UserProfileRecord,
  type WritingDraftRecord,
} from '../types/pack';
import {
  AtomProgressRecordSchema,
  ByocDocumentRecordSchema,
  CardSnapshotV8Schema,
  DailyActivityRecordSchema,
  DailyActivityShardRecordSchema,
  DailyMinutesV8Schema,
  ErrorTagSchema,
  ExamAttemptRecordSchema,
  FsrsCardRecordSchema,
  ItemProgressRecordSchema,
  MistakeEventRecordSchema,
  ReviewLogRecordSchema,
  SpeakingSessionRecordSchema,
  SpeakingTakeRecordSchema,
  TargetLevelV8Schema,
  TimeMachineSnapshotRecordSchema,
  UserProfileRecordSchema,
  VocabScreeningRecordSchema,
  WritingDraftRecordSchema,
  type AtomProgressRecord,
  type TimeMachineSnapshotRecord,
  type VocabScreeningRecord,
} from '../types/v8Entities';
import {
  ensureMasteryRuleVariantsForAtom,
  mergeAtomProgress,
} from './atomStore';
import {
  aggregateDailyActivityForDay,
  db,
  hydrateProfileV9Defaults,
  markTransactionSuppressed,
  nextMonotonicTimestamp,
  normalizeFsrsHeadword,
  repairCardSnapshotCloze,
} from './schema';

export { CardSnapshotV8Schema, ErrorTagSchema };

export const DEFAULT_MAX_BACKUP_BYTES = 50 * 1024 * 1024; // 50 MB iPad Safari guard
export const V8_SYNC_CODE_PREFIX = 'IELTS_PILOT_V8:';
export const V9_SYNC_CODE_PREFIX = 'IELTS_PILOT_V9:';

const LEGACY_PREFIXES = [
  'IELTS_PILOT_V7:',
  'IELTS_PILOT_V5:',
  'IELTS_PILOT_V4:',
  'IELTS_PILOT_V32:',
  'IELTS_PILOT_V3:',
];

/**
 * Single-source speaking take wire schema: reuses `SpeakingTakeRecordSchema` and keeps
 * `mediaId` / `hasLocalBlob` / `updatedAt` optional when parsing historical `schemaVersion: 8` JSON backups.
 */
export const SerializedSpeakingTakeV8Schema = SpeakingTakeRecordSchema.extend({
  mediaId: z.string().min(1).optional(),
  hasLocalBlob: z.boolean().optional(),
  updatedAt: z.number().optional(),
  audioBase64: z.string().optional(),
});
export type SerializedSpeakingTakeV8 = z.infer<typeof SerializedSpeakingTakeV8Schema>;

const UserProfileBackupV8Schema = UserProfileRecordSchema.extend({
  targetLevel: TargetLevelV8Schema.default('ielts_65_70'),
  pureEnglishMode: z.boolean().default(false),
  dailyMinutes: DailyMinutesV8Schema.default(30),
  defaultSpeed: z.union([z.literal(1.0), z.literal(1.2), z.literal(1.4)]).default(1.2),
  accent: z
    .enum(['en-GB', 'en-US', 'en-AU'])
    .default('en-GB'),
  importedPacks: UserProfileRecordSchema.shape.importedPacks.default([]),
  streakDays: z.number().int().nonnegative().default(0),
  lastActiveDayKey: z.string().default(''),
});

const ItemProgressBackupSchema = ItemProgressRecordSchema.extend({
  module: z.union([ItemProgressRecordSchema.shape.module, z.literal('phonetics')]),
});

export const ProgressSnapshotV8Schema = z.object({
  schemaVersion: z.union([z.literal(8), z.literal(9)]),
  exportedAt: z.number(),
  profile: UserProfileBackupV8Schema.optional(),
  fsrsCards: z.array(FsrsCardRecordSchema),
  reviewLogs: z.array(ReviewLogRecordSchema).default([]),
  itemProgress: z.array(ItemProgressBackupSchema).default([]),
  dailyActivity: z.array(DailyActivityRecordSchema).default([]),
  dailyActivityShards: z.array(DailyActivityShardRecordSchema).optional().default([]),
  mistakeLedger: z.array(MistakeEventRecordSchema).default([]),
  atomProgress: z.array(AtomProgressRecordSchema).default([]),
  vocabScreening: z.array(VocabScreeningRecordSchema).default([]),
  writingDrafts: z.array(WritingDraftRecordSchema).default([]),
  speakingSessions: z.array(SpeakingSessionRecordSchema).default([]),
  speakingTakes: z.array(SerializedSpeakingTakeV8Schema).default([]),
  examAttempts: z.array(ExamAttemptRecordSchema).optional().default([]),
  byocDocuments: z.array(ByocDocumentRecordSchema).optional().default([]),
  resourceBookmarks: z.array(ExternalResourceBookmarkSchema).default([]),
  timeMachineSnapshots: z.array(TimeMachineSnapshotRecordSchema).optional().default([]),
});

export type ProgressSnapshotV8 = z.infer<typeof ProgressSnapshotV8Schema>;

export type BackupRestoreMode = 'merge' | 'replace';

export interface ApplyBackupOptions {
  mode?: BackupRestoreMode;
}

export interface BackupPreviewInfo {
  schemaVersion: 8 | 9;
  exportedAt: number;
  cardsCount: number;
  atomsCount: number;
  screeningCount: number;
  draftsCount: number;
  takesCount: number;
  audioTakesCount: number;
  bookmarksCount: number;
  shardsCount: number;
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
    return Boolean(
      audio && typeof audio.canPlayType === 'function' && audio.canPlayType(mimeType) !== ''
    );
  } catch {
    return true;
  }
}

export function parseAndValidateBackupV8(rawInput: string): BackupPreviewInfo {
  const trimmed = (rawInput || '').trim();
  if (!trimmed) throw new Error('导入内容为空，请粘贴同步码或选择 .json 备份文件');

  for (const leg of LEGACY_PREFIXES) {
    if (trimmed.startsWith(leg)) {
      throw new Error(`该备份属于旧版格式（${leg}），V8/V9 采用独立数据结构，不支持旧版导入。`);
    }
  }

  let jsonStr = trimmed;
  if (trimmed.startsWith(V8_SYNC_CODE_PREFIX)) {
    const b64 = trimmed.slice(V8_SYNC_CODE_PREFIX.length).trim();
    const bytes = decodeBase64ToBytes(b64);
    jsonStr = new TextDecoder().decode(bytes);
  } else if (trimmed.startsWith(V9_SYNC_CODE_PREFIX)) {
    const b64 = trimmed.slice(V9_SYNC_CODE_PREFIX.length).trim();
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

  if (rawObj && typeof rawObj === 'object' && 'schemaVersion' in rawObj) {
    const ver = (rawObj as { schemaVersion?: unknown }).schemaVersion;
    if (ver !== 8 && ver !== 9) {
      throw new Error(
        `检测到不支持的 schemaVersion=${String(ver)}，当前仅支持 V8/V9 (schemaVersion: 8 | 9) 备份。`
      );
    }
  }

  const snapshot = ProgressSnapshotV8Schema.parse(rawObj);
  return {
    schemaVersion: snapshot.schemaVersion,
    exportedAt: snapshot.exportedAt,
    cardsCount: snapshot.fsrsCards.length,
    atomsCount: snapshot.atomProgress.length,
    screeningCount: snapshot.vocabScreening.length,
    draftsCount: snapshot.writingDrafts.length,
    takesCount: snapshot.speakingTakes.length,
    audioTakesCount: snapshot.speakingTakes.filter((t) => Boolean(t.audioBase64)).length,
    bookmarksCount: snapshot.resourceBookmarks.length,
    shardsCount: snapshot.dailyActivityShards.length,
    snapshot,
  };
}

export async function estimateFullBackupSize(
  maxBytes: number = DEFAULT_MAX_BACKUP_BYTES
): Promise<BackupSizeEstimate> {
  const [takes, audioBlobs] = await Promise.all([
    db.speakingTakes.toArray(),
    db.audioBlobs.toArray(),
  ]);
  const audioByMediaId = new Map(audioBlobs.map((a) => [a.mediaId, a]));
  const sorted = [...takes].sort((a, b) => b.recordedAt - a.recordedAt);
  let audioBytes = 0;
  const candidateTakes = sorted.map((t) => {
    const mediaId = t.mediaId || t.takeId;
    const audioRec = audioByMediaId.get(mediaId);
    const legacyBlob = (t as unknown as { blob?: Blob }).blob;
    const rawSz = audioRec
      ? audioRec.byteSize || audioRec.blob.size
      : legacyBlob
        ? legacyBlob.size
        : 0;
    const estB64 = rawSz > 0 ? Math.ceil((rawSz * 4) / 3) + 256 : 256;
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
    dailyActivityShards,
    mistakeLedger,
    atomProgress,
    vocabScreening,
    writingDrafts,
    speakingSessions,
    speakingTakesRaw,
    audioBlobsRaw,
    examAttempts,
    byocDocuments,
    resourceBookmarks,
    timeMachineSnapshots,
  ] = await Promise.all([
    db.profile.get('singleton'),
    db.fsrsCards.toArray(),
    db.reviewLogs.toArray(),
    db.itemProgress.toArray(),
    db.dailyActivity.toArray(),
    db.dailyActivityShards.toArray(),
    db.mistakeLedger.toArray(),
    db.atomProgress.toArray(),
    db.vocabScreening.toArray(),
    db.writingDrafts.toArray(),
    db.speakingSessions.toArray(),
    db.speakingTakes.toArray(),
    includeAudio ? db.audioBlobs.toArray() : Promise.resolve([] as AudioBlobRecord[]),
    db.examAttempts.toArray(),
    db.byocDocuments.toArray(),
    db.resourceBookmarks.toArray(),
    db.timeMachineSnapshots.toArray(),
  ]);

  const audioByMediaId = new Map(audioBlobsRaw.map((a) => [a.mediaId, a]));
  const speakingTakes: SerializedSpeakingTakeV8[] = [];

  for (const t of speakingTakesRaw) {
    if (selectedIds && !selectedIds.has(t.takeId)) {
      continue;
    }
    const mediaId = t.mediaId || t.takeId;
    let audioBase64: string | undefined;
    if (includeAudio) {
      const audioRec = audioByMediaId.get(mediaId);
      const legacyBlob = (t as unknown as { blob?: Blob }).blob;
      if (audioRec?.blob) {
        audioBase64 = await blobToBase64Chunked(audioRec.blob);
      } else if (legacyBlob) {
        audioBase64 = await blobToBase64Chunked(legacyBlob);
      }
    }
    speakingTakes.push({
      takeId: t.takeId,
      trackId: t.trackId,
      topicId: t.topicId,
      slotKey: t.slotKey,
      lessonId: t.lessonId,
      mediaId,
      hasLocalBlob: t.hasLocalBlob,
      remoteAudioKey: t.remoteAudioKey,
      mimeType: t.mimeType,
      durationSec: t.durationSec,
      recordedAt: t.recordedAt,
      updatedAt: t.updatedAt ?? t.recordedAt,
      pinned: t.pinned,
      transcript: t.transcript,
      vadMetrics: t.vadMetrics,
      lastReview: t.lastReview,
      ...(audioBase64 ? { audioBase64 } : {}),
    });
  }

  return {
    schemaVersion: 9,
    exportedAt: Date.now(),
    profile,
    fsrsCards,
    reviewLogs,
    itemProgress,
    dailyActivity,
    dailyActivityShards,
    mistakeLedger,
    atomProgress,
    vocabScreening,
    writingDrafts,
    speakingSessions,
    speakingTakes,
    examAttempts,
    byocDocuments,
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
  const prof = await db.profile.get('singleton');
  if (prof) {
    const nowTs = Date.now();
    await db.profile.update('singleton', {
      lastBackupExportedAt: nowTs,
      updatedAt: nextMonotonicTimestamp(prof.updatedAt, nowTs),
    });
  }
  return { blob, filename, snapshot };
}

function normalizeIncomingShards(snap: ProgressSnapshotV8): DailyActivityShardRecord[] {
  if (snap.dailyActivityShards && snap.dailyActivityShards.length > 0) {
    return snap.dailyActivityShards;
  }
  if (!snap.dailyActivity || snap.dailyActivity.length === 0) {
    return [];
  }
  const fallbackDeviceId = snap.profile?.deviceId || 'legacy_v8_backup';
  return snap.dailyActivity.map((d) => ({
    dayKey: d.dayKey,
    deviceId: fallbackDeviceId,
    reviewsCount: d.reviewsCount,
    listeningCount: d.listeningCount,
    readingCount: d.readingCount,
    outputCount: d.outputCount,
    completedSteps: d.completedSteps,
    updatedAt: snap.exportedAt,
  }));
}

export async function applyValidatedBackupV8(
  preview: BackupPreviewInfo,
  options?: ApplyBackupOptions
): Promise<{
  mode: BackupRestoreMode;
  cardsRestored: number;
  atomsRestored: number;
  takesRestored: number;
  draftsRestored: number;
  bookmarksRestored: number;
  unplayableTakesCount: number;
}> {
  const mode: BackupRestoreMode = options?.mode ?? 'merge';
  const snap = preview.snapshot;
  let unplayableTakesCount = 0;
  let cardsRestored = 0;
  let atomsRestored = 0;
  let takesRestored = 0;
  let draftsRestored = 0;
  let bookmarksRestored = 0;
  const newlyMasteredV10Atoms: string[] = [];
  // Guardrail §3: keep sync/authClient out of the app-v8 entry (resolved before the Dexie transaction).
  const { getCloudAuthSession } = await import('../sync/authClient');

  await db.transaction(
    'rw',
    [
      db.profile,
      db.listeningItems,
      db.fsrsCards,
      db.reviewLogs,
      db.itemProgress,
      db.dailyActivity,
      db.dailyActivityShards,
      db.mistakeLedger,
      db.atomProgress,
      db.vocabScreening,
      db.writingDrafts,
      db.speakingSessions,
      db.speakingTakes,
      db.audioBlobs,
      db.examAttempts,
      db.byocDocuments,
      db.resourceBookmarks,
      db.timeMachineSnapshots,
      db.studyPlans,
      db.syncOutbox,
    ],
    async () => {
      const curProfile = await db.profile.get('singleton');
      const sessionUserId = getCloudAuthSession()?.user.userId?.trim();
      const curBoundUserId = curProfile?.userId?.trim();
      const effectiveUserId =
        sessionUserId ||
        (curBoundUserId && !curBoundUserId.startsWith('local')
          ? curBoundUserId
          : 'local_default');
      const listeningRows = await db.listeningItems.toArray();
      const listeningMap = new Map(listeningRows.map((i) => [i.itemId, i]));

      if (mode === 'replace') {
        markTransactionSuppressed(Dexie.currentTransaction);
        await Promise.all([
          db.fsrsCards.clear(),
          db.reviewLogs.clear(),
          db.itemProgress.clear(),
          db.dailyActivity.clear(),
          db.dailyActivityShards.clear(),
          db.mistakeLedger.clear(),
          db.atomProgress.clear(),
          db.vocabScreening.clear(),
          db.writingDrafts.clear(),
          db.speakingSessions.clear(),
          db.speakingTakes.clear(),
          db.audioBlobs.clear(),
          db.examAttempts.clear(),
          db.byocDocuments.clear(),
          db.resourceBookmarks.clear(),
          db.timeMachineSnapshots.clear(),
          db.studyPlans.clear(),
        ]);
        await db.syncOutbox.clear();

        const nextProfile = hydrateProfileV9Defaults(
          {
            ...snap.profile,
            userId: effectiveUserId,
            deviceId: curProfile?.deviceId || snap.profile?.deviceId,
            importedPacks: curProfile?.importedPacks?.length
              ? curProfile.importedPacks
              : snap.profile?.importedPacks || [],
            updatedAt: snap.profile?.updatedAt ?? snap.exportedAt,
          },
          snap.exportedAt
        );
        await db.profile.put(nextProfile);
        setCachedTtsSourceMode(nextProfile.ttsSourceMode || 'auto');

        if (snap.fsrsCards.length > 0) {
          const normalizedCards: FsrsCardRecord[] = snap.fsrsCards.map((inc) => {
            const { snapshot: cleanSnap } = repairCardSnapshotCloze(
              inc.snapshot,
              listeningMap.get(inc.itemId)
            );
            return {
              ...inc,
              headword:
                inc.headword || normalizeFsrsHeadword(cleanSnap.word, cleanSnap.answers?.[0]),
              updatedAt: inc.updatedAt ?? inc.last_review ?? snap.exportedAt,
              snapshot: cleanSnap,
            };
          });
          await db.fsrsCards.bulkPut(normalizedCards);
          cardsRestored = normalizedCards.length;
        }

        if (snap.reviewLogs.length > 0) await db.reviewLogs.bulkPut(snap.reviewLogs);
        if (snap.itemProgress.length > 0) await db.itemProgress.bulkPut(snap.itemProgress);

        const incomingShards = normalizeIncomingShards(snap);
        if (incomingShards.length > 0) {
          await db.dailyActivityShards.bulkPut(incomingShards);
          const affectedDays = Array.from(new Set(incomingShards.map((s) => s.dayKey)));
          const summaries = affectedDays.map((dk) =>
            aggregateDailyActivityForDay(
              dk,
              incomingShards.filter((s) => s.dayKey === dk)
            )
          );
          await db.dailyActivity.bulkPut(summaries);
        }

        if (snap.mistakeLedger.length > 0) await db.mistakeLedger.bulkPut(snap.mistakeLedger);
        if (snap.atomProgress.length > 0) {
          const normalizedAtoms: AtomProgressRecord[] = snap.atomProgress.map((a) => ({
            ...a,
            updatedAt: a.updatedAt ?? a.lastPracticedAt ?? snap.exportedAt,
          }));
          await db.atomProgress.bulkPut(normalizedAtoms);
          atomsRestored = normalizedAtoms.length;
        }
        if (snap.vocabScreening.length > 0) await db.vocabScreening.bulkPut(snap.vocabScreening);
        if (snap.writingDrafts.length > 0) {
          await db.writingDrafts.bulkPut(snap.writingDrafts);
          draftsRestored = snap.writingDrafts.length;
        }
        if (snap.speakingSessions.length > 0) {
          await db.speakingSessions.bulkPut(snap.speakingSessions);
        }
        if (snap.examAttempts.length > 0) await db.examAttempts.bulkPut(snap.examAttempts);
        if (snap.byocDocuments.length > 0) await db.byocDocuments.bulkPut(snap.byocDocuments);
        if (snap.resourceBookmarks.length > 0) {
          await db.resourceBookmarks.bulkPut(snap.resourceBookmarks);
          bookmarksRestored = snap.resourceBookmarks.length;
        }
        if (snap.timeMachineSnapshots.length > 0) {
          await db.timeMachineSnapshots.bulkPut(snap.timeMachineSnapshots);
        }

        const audioToPut: AudioBlobRecord[] = [];
        const takesToPut: SpeakingTakeRecord[] = [];
        for (const t of snap.speakingTakes) {
          const mediaId = t.mediaId || t.takeId;
          let hasLocalBlob = false;
          if (t.audioBase64) {
            if (!canPlayAudioMimeType(t.mimeType)) unplayableTakesCount++;
            const blob = base64ToBlob(t.audioBase64, t.mimeType);
            audioToPut.push({
              mediaId,
              blob,
              mimeType: t.mimeType,
              byteSize: blob.size,
              uploadStatus: 'local_only',
              createdAt: t.recordedAt,
            });
            hasLocalBlob = true;
          }
          const { audioBase64: _b64, ...meta } = t;
          void _b64;
          takesToPut.push({
            ...meta,
            mediaId,
            hasLocalBlob,
            updatedAt: t.updatedAt ?? t.recordedAt,
          });
        }
        if (audioToPut.length > 0) await db.audioBlobs.bulkPut(audioToPut);
        if (takesToPut.length > 0) {
          await db.speakingTakes.bulkPut(takesToPut);
          takesRestored = takesToPut.length;
        }
        return;
      }

      // ==================== SMART MERGE MODE (Default) ====================
      // 1. Profile LWW (strictly preserving local machine's own deviceId and loaded packs)
      if (snap.profile) {
        const incTs = snap.profile.updatedAt ?? snap.exportedAt ?? 0;
        const locTs = curProfile?.updatedAt ?? 0;
        if (!curProfile || incTs > locTs) {
          const mergedProfile: UserProfileRecord = hydrateProfileV9Defaults(
            {
              ...(curProfile || {}),
              ...snap.profile,
              userId: effectiveUserId,
              deviceId: curProfile?.deviceId || snap.profile.deviceId,
              importedPacks: curProfile?.importedPacks?.length
                ? curProfile.importedPacks
                : snap.profile.importedPacks,
              streakDays: Math.max(curProfile?.streakDays ?? 0, snap.profile.streakDays ?? 0),
              updatedAt: Math.max(incTs, locTs),
            },
            snap.exportedAt
          );
          await db.profile.put(mergedProfile);
          setCachedTtsSourceMode(mergedProfile.ttsSourceMode || 'auto');
        }
      }

      // 2. fsrsCards: update only when incoming.updatedAt > (local.updatedAt ?? 0), plus repair blanked contextSentence
      if (snap.fsrsCards.length > 0) {
        const curCards = new Map((await db.fsrsCards.toArray()).map((c) => [c.cardId, c]));
        const toPut: FsrsCardRecord[] = [];
        for (const inc of snap.fsrsCards) {
          const ex = curCards.get(inc.cardId);
          const incCompareTs = inc.updatedAt ?? inc.last_review ?? 0;
          const locCompareTs = ex ? (ex.updatedAt ?? ex.last_review ?? 0) : -1;
          if (!ex || incCompareTs > locCompareTs) {
            const { snapshot: cleanSnap } = repairCardSnapshotCloze(
              inc.snapshot,
              listeningMap.get(inc.itemId)
            );
            toPut.push({
              ...inc,
              headword:
                inc.headword || normalizeFsrsHeadword(cleanSnap.word, cleanSnap.answers?.[0]),
              updatedAt: inc.updatedAt ?? inc.last_review ?? snap.exportedAt,
              snapshot: cleanSnap,
            });
          }
        }
        if (toPut.length > 0) {
          await db.fsrsCards.bulkPut(toPut);
        }
        cardsRestored = toPut.length;
      }

      // 3. reviewLogs: union by eventId & preserve non-null revokedAt
      if (snap.reviewLogs.length > 0) {
        const curLogs = new Map((await db.reviewLogs.toArray()).map((l) => [l.eventId, l]));
        const toPut: ReviewLogRecord[] = [];
        for (const inc of snap.reviewLogs) {
          const ex = curLogs.get(inc.eventId);
          if (!ex) {
            toPut.push(inc);
          } else {
            const preservedRevokedAt = ex.revokedAt ?? inc.revokedAt;
            if (preservedRevokedAt !== ex.revokedAt) {
              toPut.push({ ...ex, revokedAt: preservedRevokedAt });
            }
          }
        }
        if (toPut.length > 0) await db.reviewLogs.bulkPut(toPut);
      }

      // 4. mistakeLedger: union by eventId & preserve non-null revokedAt
      if (snap.mistakeLedger.length > 0) {
        const curMistakes = new Map(
          (await db.mistakeLedger.toArray()).map((m) => [m.eventId, m])
        );
        const toPut: MistakeEventRecord[] = [];
        for (const inc of snap.mistakeLedger) {
          const ex = curMistakes.get(inc.eventId);
          if (!ex) {
            toPut.push(inc);
          } else {
            const preservedRevokedAt = ex.revokedAt ?? inc.revokedAt;
            if (preservedRevokedAt !== ex.revokedAt) {
              toPut.push({ ...ex, revokedAt: preservedRevokedAt });
            }
          }
        }
        if (toPut.length > 0) await db.mistakeLedger.bulkPut(toPut);
      }

      // 5. dailyActivityShards: merge per [dayKey+deviceId] via Math.max + Set union, then refresh dailyActivity summary rows
      const incomingShards = normalizeIncomingShards(snap);
      if (incomingShards.length > 0) {
        const affectedDays = new Set<string>();
        for (const inc of incomingShards) {
          affectedDays.add(inc.dayKey);
          const ex = await db.dailyActivityShards.get([inc.dayKey, inc.deviceId]);
          if (!ex) {
            await db.dailyActivityShards.put(inc);
          } else {
            await db.dailyActivityShards.put({
              dayKey: inc.dayKey,
              deviceId: inc.deviceId,
              reviewsCount: Math.max(ex.reviewsCount, inc.reviewsCount),
              listeningCount: Math.max(ex.listeningCount, inc.listeningCount),
              readingCount: Math.max(ex.readingCount, inc.readingCount),
              outputCount: Math.max(ex.outputCount, inc.outputCount),
              completedSteps: Array.from(
                new Set([...(ex.completedSteps || []), ...(inc.completedSteps || [])])
              ),
              updatedAt: Math.max(ex.updatedAt ?? 0, inc.updatedAt),
            });
          }
        }

        for (const dayKey of affectedDays) {
          const allDayShards = await db.dailyActivityShards
            .where('dayKey')
            .equals(dayKey)
            .toArray();
          const summary = aggregateDailyActivityForDay(dayKey, allDayShards);
          await db.dailyActivity.put(summary);
        }
      }

      // 6. Entity tables: update strictly when incoming.updatedAt > (local.updatedAt ?? 0)
      if (snap.itemProgress.length > 0) {
        const curMap = new Map((await db.itemProgress.toArray()).map((r) => [r.itemId, r]));
        const toPut: ItemProgressRecord[] = [];
        for (const inc of snap.itemProgress) {
          const ex = curMap.get(inc.itemId);
          if (!ex || inc.updatedAt > (ex.updatedAt ?? 0)) {
            toPut.push(inc);
          }
        }
        if (toPut.length > 0) await db.itemProgress.bulkPut(toPut);
      }

      if (snap.atomProgress.length > 0) {
        const curMap = new Map((await db.atomProgress.toArray()).map((r) => [r.atomId, r]));
        const toPut: AtomProgressRecord[] = [];
        for (const inc of snap.atomProgress) {
          const ex = curMap.get(inc.atomId);
          const normalizedInc: AtomProgressRecord = {
            ...inc,
            updatedAt: inc.updatedAt ?? inc.lastPracticedAt ?? snap.exportedAt,
          };
          const merged = mergeAtomProgress(ex, normalizedInc);
          if (merged.shouldWrite) {
            toPut.push(merged.record);
            curMap.set(inc.atomId, merged.record);
          }
          if (
            merged.newlyMastered &&
            (merged.record.completedStagesMask ?? 0) === 0b1111
          ) {
            newlyMasteredV10Atoms.push(merged.record.atomId);
          }
        }
        if (toPut.length > 0) await db.atomProgress.bulkPut(toPut);
        atomsRestored = toPut.length;
      }

      if (snap.vocabScreening.length > 0) {
        const curMap = new Map((await db.vocabScreening.toArray()).map((r) => [r.itemId, r]));
        const toPut: VocabScreeningRecord[] = [];
        for (const inc of snap.vocabScreening) {
          const ex = curMap.get(inc.itemId);
          if (!ex || inc.updatedAt > (ex.updatedAt ?? 0)) {
            toPut.push(inc);
          }
        }
        if (toPut.length > 0) await db.vocabScreening.bulkPut(toPut);
      }

      if (snap.writingDrafts.length > 0) {
        const curMap = new Map((await db.writingDrafts.toArray()).map((r) => [r.draftId, r]));
        const toPut: WritingDraftRecord[] = [];
        for (const inc of snap.writingDrafts) {
          const ex = curMap.get(inc.draftId);
          if (!ex || inc.updatedAt > (ex.updatedAt ?? 0)) {
            toPut.push(inc);
          }
        }
        if (toPut.length > 0) await db.writingDrafts.bulkPut(toPut);
        draftsRestored = toPut.length;
      }

      if (snap.speakingSessions.length > 0) {
        const curMap = new Map(
          (await db.speakingSessions.toArray()).map((r) => [r.sessionId, r])
        );
        const toPut: SpeakingSessionRecord[] = [];
        for (const inc of snap.speakingSessions) {
          const ex = curMap.get(inc.sessionId);
          if (!ex || inc.updatedAt > (ex.updatedAt ?? 0)) {
            toPut.push(inc);
          }
        }
        if (toPut.length > 0) await db.speakingSessions.bulkPut(toPut);
      }

      if (snap.examAttempts.length > 0) {
        const curMap = new Map((await db.examAttempts.toArray()).map((r) => [r.attemptId, r]));
        const toPut: ExamAttemptRecord[] = [];
        for (const inc of snap.examAttempts) {
          const ex = curMap.get(inc.attemptId);
          if (!ex || inc.updatedAt > (ex.updatedAt ?? 0)) {
            toPut.push(inc);
          }
        }
        if (toPut.length > 0) await db.examAttempts.bulkPut(toPut);
      }

      if (snap.byocDocuments.length > 0) {
        const curMap = new Map((await db.byocDocuments.toArray()).map((r) => [r.docId, r]));
        const toPut: ByocDocumentRecord[] = [];
        for (const inc of snap.byocDocuments) {
          const ex = curMap.get(inc.docId);
          if (!ex || inc.updatedAt > (ex.updatedAt ?? 0)) {
            toPut.push(inc);
          }
        }
        if (toPut.length > 0) await db.byocDocuments.bulkPut(toPut);
      }

      if (snap.resourceBookmarks.length > 0) {
        const curMap = new Map(
          (await db.resourceBookmarks.toArray()).map((r) => [r.bookmarkId, r])
        );
        const toPut = snap.resourceBookmarks.filter((inc) => !curMap.has(inc.bookmarkId));
        if (toPut.length > 0) await db.resourceBookmarks.bulkPut(toPut);
        bookmarksRestored = toPut.length;
      }

      if (snap.timeMachineSnapshots && snap.timeMachineSnapshots.length > 0) {
        const curMap = new Map(
          (await db.timeMachineSnapshots.toArray()).map((r) => [r.snapshotId, r])
        );
        const toPut: TimeMachineSnapshotRecord[] = [];
        for (const inc of snap.timeMachineSnapshots) {
          const ex = curMap.get(inc.snapshotId);
          if (!ex || inc.createdAt > (ex.createdAt ?? 0)) {
            toPut.push(inc);
          }
        }
        if (toPut.length > 0) await db.timeMachineSnapshots.bulkPut(toPut);
      }

      // 7. speakingTakes & audioBlobs: NEVER clear or touch existing audioBlobs on compact sync code import;
      //    check `await db.audioBlobs.get(mediaId)` so `hasLocalBlob: true` is always preserved!
      for (const t of snap.speakingTakes) {
        const mediaId = t.mediaId || t.takeId;
        let hasIncomingAudio = false;

        if (t.audioBase64) {
          if (!canPlayAudioMimeType(t.mimeType)) unplayableTakesCount++;
          const blob = base64ToBlob(t.audioBase64, t.mimeType);
          await db.audioBlobs.put({
            mediaId,
            blob,
            mimeType: t.mimeType,
            byteSize: blob.size,
            uploadStatus: 'local_only',
            createdAt: t.recordedAt,
          });
          hasIncomingAudio = true;
        }

        const localAudioBlob = hasIncomingAudio ? true : Boolean(await db.audioBlobs.get(mediaId));
        const localTake = await db.speakingTakes.get(t.takeId);
        const incTs = t.updatedAt ?? t.recordedAt;
        const locTs = localTake ? (localTake.updatedAt ?? localTake.recordedAt) : -1;

        const { audioBase64: _b64, ...meta } = t;
        void _b64;

        if (!localTake || incTs > locTs) {
          await db.speakingTakes.put({
            ...meta,
            mediaId,
            hasLocalBlob: localAudioBlob,
            updatedAt: incTs,
            vadMetrics: t.vadMetrics ?? localTake?.vadMetrics,
            lastReview: t.lastReview ?? localTake?.lastReview,
          });
          takesRestored++;
        } else if (localTake && hasIncomingAudio && !localTake.hasLocalBlob) {
          await db.speakingTakes.update(t.takeId, { hasLocalBlob: true });
          takesRestored++;
        }
      }
    }
  );

  for (const id of newlyMasteredV10Atoms) {
    void ensureMasteryRuleVariantsForAtom(id);
  }

  return {
    mode,
    cardsRestored,
    atomsRestored,
    takesRestored,
    draftsRestored,
    bookmarksRestored,
    unplayableTakesCount,
  };
}

export async function importProgressFromCodeOrJson(raw: string, options?: ApplyBackupOptions) {
  const preview = parseAndValidateBackupV8(raw);
  return await applyValidatedBackupV8(preview, options);
}
