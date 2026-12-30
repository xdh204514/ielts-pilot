import { db, generateUuidV7 } from '../../db/db';
import type {
  AiSpeakingReview,
  BenchmarkTrackId,
  LocalAcousticVadMetrics,
  SpeakingTakeRecord,
} from '../../types/pack';

export interface RecordingCountdownOptions {
  maxSec: number;
  tickMs?: number;
  warningLeadSec?: number;
  now?: () => number;
  onTick: (state: { elapsedSec: number; remainingSec: number; isWarning: boolean }) => void;
  onAutoStop: () => void;
}

/**
 * E5: Deterministic recording countdown timer that flags the final `warningLeadSec` (10s)
 * and invokes `onAutoStop()` automatically as soon as `elapsedSec >= maxSec`.
 */
export function startRecordingCountdown(opts: RecordingCountdownOptions): () => void {
  const {
    maxSec,
    tickMs = 400,
    warningLeadSec = 10,
    now = () => Date.now(),
    onTick,
    onAutoStop,
  } = opts;

  const startMs = now();
  let stopped = false;

  const id = setInterval(() => {
    if (stopped) return;
    const elapsedSec = Math.floor((now() - startMs) / 1000);
    const remainingSec = Math.max(0, maxSec - elapsedSec);
    const isWarning = remainingSec <= warningLeadSec;
    onTick({ elapsedSec, remainingSec, isWarning });

    if (elapsedSec >= maxSec) {
      stopped = true;
      clearInterval(id);
      onAutoStop();
    }
  }, tickMs);

  return () => {
    if (!stopped) {
      stopped = true;
      clearInterval(id);
    }
  };
}

/**
 * E4: Saves a new SpeakingTakeRecord into `db.speakingTakes`, automatically pins the
 * very first take as the learner's baseline ("起点"), and prunes older unpinned takes
 * for `(topicId, slotKey)` so only the most recent `keepLatest` (default 5) + all pinned takes remain.
 */
export async function saveSpeakingTakeWithRetention(params: {
  topicId: string;
  trackId?: BenchmarkTrackId;
  slotKey: string;
  lessonId?: string;
  blob: Blob;
  mimeType: string;
  durationSec: number;
  transcript?: string;
  vadMetrics?: LocalAcousticVadMetrics;
  lastReview?: AiSpeakingReview;
  keepLatest?: number;
  recordedAt?: number;
}): Promise<SpeakingTakeRecord> {
  const keepLatest = params.keepLatest ?? 5;
  const existing = await db.speakingTakes
    .where('topicId')
    .equals(params.topicId)
    .filter((t) => t.slotKey === params.slotKey)
    .toArray();

  const isFirstEver = existing.length === 0;
  const takeId = generateUuidV7();
  const recordedAt = params.recordedAt ?? Date.now();
  const newTake: SpeakingTakeRecord = {
    takeId,
    trackId: params.trackId,
    topicId: params.topicId,
    slotKey: params.slotKey,
    lessonId: params.lessonId,
    mediaId: takeId,
    hasLocalBlob: true,
    mimeType: params.mimeType,
    durationSec: params.durationSec,
    recordedAt,
    updatedAt: recordedAt,
    pinned: isFirstEver,
    transcript: params.transcript?.trim() || undefined,
    vadMetrics: params.vadMetrics,
    lastReview: params.lastReview,
  };

  let prunedRemoteMediaIds: string[] = [];

  await db.transaction('rw', [db.speakingTakes, db.audioBlobs], async () => {
    await db.audioBlobs.put({
      mediaId: takeId,
      blob: params.blob,
      mimeType: params.mimeType,
      byteSize: params.blob.size,
      uploadStatus: 'local_only',
      createdAt: recordedAt,
    });
    await db.speakingTakes.put(newTake);

    const allSlotTakes = [...existing, newTake].sort((a, b) => b.recordedAt - a.recordedAt);
    const keepIds = new Set<string>();
    for (let i = 0; i < allSlotTakes.length; i++) {
      const t = allSlotTakes[i];
      if (i < keepLatest || t.pinned) {
        keepIds.add(t.takeId);
      }
    }

    const prunedTakes = allSlotTakes.filter((t) => !keepIds.has(t.takeId));
    if (prunedTakes.length > 0) {
      prunedRemoteMediaIds = prunedTakes
        .filter((t) => Boolean(t.remoteAudioKey))
        .map((t) => t.mediaId || t.takeId);
      await db.speakingTakes.bulkDelete(prunedTakes.map((t) => t.takeId));
      await db.audioBlobs.bulkDelete(prunedTakes.map((t) => t.mediaId || t.takeId));
    }
  });

  // Non-blocking cloud R2 maintenance (Guardrails §2.4): upload new recording & reclaim pruned R2 quota
  void import('../../sync/mediaSync')
    .then(async (mediaSync) => {
      if (prunedRemoteMediaIds.length > 0) {
        await mediaSync.deleteRemoteAudioMediaBatch(prunedRemoteMediaIds);
      }
      mediaSync.triggerBackgroundAudioUploadIfLoggedIn();
    })
    .catch(() => {
      // Offline or unauthenticated: local recording already persisted safely
    });

  return newTake;
}
