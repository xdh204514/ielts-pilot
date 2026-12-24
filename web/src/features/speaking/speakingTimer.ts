import { db, generateUuidV7 } from '../../db/db';
import type { SpeakingTakeRecord } from '../../types/pack';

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
  slotKey: string;
  lessonId?: string;
  blob: Blob;
  mimeType: string;
  durationSec: number;
  transcript?: string;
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
  const newTake: SpeakingTakeRecord = {
    takeId: generateUuidV7(),
    topicId: params.topicId,
    slotKey: params.slotKey,
    lessonId: params.lessonId,
    blob: params.blob,
    mimeType: params.mimeType,
    durationSec: params.durationSec,
    recordedAt: params.recordedAt ?? Date.now(),
    pinned: isFirstEver,
    transcript: params.transcript?.trim() || undefined,
  };

  await db.speakingTakes.put(newTake);

  const allSlotTakes = [...existing, newTake].sort((a, b) => b.recordedAt - a.recordedAt);
  const keepIds = new Set<string>();
  for (let i = 0; i < allSlotTakes.length; i++) {
    const t = allSlotTakes[i];
    if (i < keepLatest || t.pinned) {
      keepIds.add(t.takeId);
    }
  }

  const toDelete = allSlotTakes.filter((t) => !keepIds.has(t.takeId)).map((t) => t.takeId);
  if (toDelete.length > 0) {
    await db.speakingTakes.bulkDelete(toDelete);
  }

  return newTake;
}
