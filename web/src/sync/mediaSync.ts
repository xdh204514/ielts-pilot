import Dexie from 'dexie';
import { db, markTransactionSuppressed, nextMonotonicTimestamp } from '../db/db';
import {
  cloudAuthedFetch,
  getCloudAuthSession,
  isCloudLoggedIn,
  updateCloudAuthSession,
  type CloudRequestOptions,
} from './authClient';
import { runWithoutOutbox, syncNow } from './syncEngine';

export const MAX_AUDIO_UPLOAD_BYTES = 15 * 1024 * 1024; // 15 MB per recording
const VALID_REMOTE_AUDIO_CONTENT_TYPE_RE = /^(audio\/|application\/(ogg|octet-stream))/i;

export interface MediaUploadOptions extends CloudRequestOptions {
  skipPushAfterUpload?: boolean;
}

export interface MediaUploadResult {
  uploaded: number;
  skipped: number;
  failed: number;
}

interface MediaPutResponse {
  mediaId: string;
  remoteAudioKey: string;
  byteSize: number;
  contentType: string;
  sha256: string;
  durationSec: number;
  audioBytesUsed: number;
  audioBytesQuota: number;
}

interface MediaDeleteResponse {
  deleted: boolean;
  mediaId: string;
  audioBytesUsed?: number;
}

let inflightAudioUpload: Promise<MediaUploadResult> | null = null;
let pendingUploadRequested = false;

async function isLocalProfileAllowedForSession(expectedUserId: string): Promise<boolean> {
  const localProfile = await db.profile.get('singleton');
  // When a local profile singleton exists, its bound userId MUST match the active cloud session
  // (blocks both `'local_default'` pre-claim and any previous account `'usr_other'`).
  if (localProfile && localProfile.userId !== expectedUserId) {
    return false;
  }
  return true;
}

async function runUploadPendingAudioBlobs(
  opts?: MediaUploadOptions
): Promise<MediaUploadResult> {
  const initialSession = getCloudAuthSession();
  if (!initialSession?.token) {
    return { uploaded: 0, skipped: 0, failed: 0 };
  }
  if (!(await isLocalProfileAllowedForSession(initialSession.user.userId))) {
    return { uploaded: 0, skipped: 0, failed: 0 };
  }

  let uploaded = 0;
  let skipped = 0;
  let failed = 0;
  let updatedAnyTake = false;
  const attemptedFailedOrSkipped = new Set<string>();

  do {
    pendingUploadRequested = false;
    const loopSession = getCloudAuthSession();
    if (
      !loopSession?.token ||
      loopSession.user.userId !== initialSession.user.userId ||
      !(await isLocalProfileAllowedForSession(loopSession.user.userId))
    ) {
      return { uploaded, skipped, failed };
    }

    const allPending = await db.audioBlobs.where('uploadStatus').notEqual('uploaded').toArray();
    const pending = allPending.filter((r) => !attemptedFailedOrSkipped.has(r.mediaId));
    if (pending.length === 0) {
      break;
    }

    for (const rec of pending) {
      const preSession = getCloudAuthSession();
      if (
        !preSession?.token ||
        preSession.user.userId !== initialSession.user.userId ||
        !(await isLocalProfileAllowedForSession(preSession.user.userId))
      ) {
        return { uploaded, skipped, failed };
      }

      const byteSize = rec.blob?.size ?? rec.byteSize ?? 0;
      if (!rec.blob || byteSize <= 0 || byteSize > MAX_AUDIO_UPLOAD_BYTES) {
        attemptedFailedOrSkipped.add(rec.mediaId);
        skipped += 1;
        continue;
      }

      try {
        const take =
          (await db.speakingTakes.where('mediaId').equals(rec.mediaId).first()) ??
          (await db.speakingTakes.get(rec.mediaId));
        const durationSec = take?.durationSec ?? 0;
        const contentType = rec.mimeType || rec.blob.type || 'audio/webm';

        const bodyBuffer =
          typeof rec.blob.arrayBuffer === 'function'
            ? await rec.blob.arrayBuffer()
            : rec.blob;

        const res = await cloudAuthedFetch(
          `/api/v1/media/${encodeURIComponent(rec.mediaId)}`,
          {
            method: 'PUT',
            headers: {
              'Content-Type': contentType,
              'X-Audio-Duration-Sec': String(durationSec),
            },
            body: bodyBuffer,
          },
          opts
        );

        if (!res.ok) {
          attemptedFailedOrSkipped.add(rec.mediaId);
          failed += 1;
          if (res.status === 401) break;
          continue;
        }

        const data = (await res.json()) as MediaPutResponse;

        // Re-verify active session & profile binding before mutating local audioBlobs / speakingTakes
        const postSession = getCloudAuthSession();
        if (
          !postSession?.token ||
          postSession.user.userId !== initialSession.user.userId ||
          !(await isLocalProfileAllowedForSession(postSession.user.userId))
        ) {
          return { uploaded, skipped, failed };
        }

        await db.audioBlobs.update(rec.mediaId, { uploadStatus: 'uploaded' });

        if (typeof data.audioBytesUsed === 'number') {
          updateCloudAuthSession({
            user: {
              ...postSession.user,
              audioBytesUsed: data.audioBytesUsed,
            },
          });
        }

        if (take) {
          await db.speakingTakes.update(take.takeId, {
            remoteAudioKey: data.remoteAudioKey,
            hasLocalBlob: true,
            updatedAt: nextMonotonicTimestamp(take.updatedAt),
          });
          updatedAnyTake = true;
        }

        uploaded += 1;
      } catch {
        attemptedFailedOrSkipped.add(rec.mediaId);
        failed += 1;
      }
    }

    const endSession = getCloudAuthSession();
    if (
      updatedAnyTake &&
      !opts?.skipPushAfterUpload &&
      endSession?.token &&
      endSession.user.userId === initialSession.user.userId &&
      (await isLocalProfileAllowedForSession(endSession.user.userId))
    ) {
      updatedAnyTake = false;
      try {
        await syncNow({
          apiBaseUrl: opts?.apiBaseUrl,
          fetchImpl: opts?.fetchImpl,
          signal: opts?.signal,
          skipMediaSync: true,
        });
      } catch {
        // Non-blocking follow-up metadata push
      }
    }
  } while (pendingUploadRequested && isCloudLoggedIn());

  return { uploaded, skipped, failed };
}

export function uploadPendingAudioBlobs(
  opts?: MediaUploadOptions
): Promise<MediaUploadResult> {
  if (inflightAudioUpload) {
    pendingUploadRequested = true;
    return inflightAudioUpload;
  }
  const run = runUploadPendingAudioBlobs(opts).finally(() => {
    inflightAudioUpload = null;
    pendingUploadRequested = false;
  });
  inflightAudioUpload = run;
  return run;
}

export async function deleteRemoteAudioMedia(
  mediaId: string,
  opts?: CloudRequestOptions
): Promise<boolean> {
  if (!mediaId || !isCloudLoggedIn()) return false;
  try {
    const res = await cloudAuthedFetch(
      `/api/v1/media/${encodeURIComponent(mediaId)}`,
      { method: 'DELETE' },
      opts
    );
    if (!res.ok) return false;
    try {
      const data = (await res.json()) as MediaDeleteResponse;
      if (typeof data.audioBytesUsed === 'number') {
        const curSession = getCloudAuthSession();
        if (curSession) {
          updateCloudAuthSession({
            user: {
              ...curSession.user,
              audioBytesUsed: data.audioBytesUsed,
            },
          });
        }
      }
    } catch {
      // Non-JSON delete response is non-fatal
    }
    return true;
  } catch {
    return false;
  }
}

export async function deleteRemoteAudioMediaBatch(
  mediaIds: readonly string[],
  opts?: CloudRequestOptions
): Promise<number> {
  if (!isCloudLoggedIn()) return 0;
  const uniqueIds = Array.from(new Set(mediaIds.map((id) => (id || '').trim()).filter(Boolean)));
  let deletedCount = 0;
  for (const mediaId of uniqueIds) {
    const ok = await deleteRemoteAudioMedia(mediaId, opts);
    if (ok) deletedCount += 1;
  }
  return deletedCount;
}

export function triggerBackgroundAudioUploadIfLoggedIn(opts?: MediaUploadOptions): void {
  if (!isCloudLoggedIn()) return;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
  void uploadPendingAudioBlobs(opts).catch(() => {
    // Non-blocking background R2 audio upload
  });
}

export async function fetchRemoteAudioBlob(
  mediaId: string,
  opts?: CloudRequestOptions
): Promise<Blob | null> {
  if (!mediaId) return null;

  const existing = await db.audioBlobs.get(mediaId);
  if (existing?.blob) {
    return existing.blob;
  }

  if (!isCloudLoggedIn()) {
    return null;
  }

  try {
    const res = await cloudAuthedFetch(
      `/api/v1/media/${encodeURIComponent(mediaId)}`,
      { method: 'GET' },
      opts
    );
    if (!res.ok) {
      return null;
    }

    const rawContentType = (res.headers.get('content-type') || '').trim();
    if (!VALID_REMOTE_AUDIO_CONTENT_TYPE_RE.test(rawContentType)) {
      return null;
    }

    const buf = await res.arrayBuffer();
    if (!buf || buf.byteLength === 0) {
      return null;
    }

    const mimeType = rawContentType || 'audio/webm';
    const blob = new Blob([buf], { type: mimeType });
    if (blob.size <= 0) {
      return null;
    }
    await db.audioBlobs.put({
      mediaId,
      blob,
      mimeType,
      byteSize: blob.size,
      uploadStatus: 'uploaded',
      createdAt: Date.now(),
    });

    await runWithoutOutbox(async () => {
      await db.transaction('rw', [db.speakingTakes], async () => {
        markTransactionSuppressed(Dexie.currentTransaction);
        const take =
          (await db.speakingTakes.where('mediaId').equals(mediaId).first()) ??
          (await db.speakingTakes.get(mediaId));
        if (take && !take.hasLocalBlob) {
          await db.speakingTakes.update(take.takeId, { hasLocalBlob: true });
        }
      });
    });

    return blob;
  } catch {
    return null;
  }
}

export async function syncAudioBlobsWithCloud(
  opts?: MediaUploadOptions
): Promise<MediaUploadResult> {
  return uploadPendingAudioBlobs(opts);
}
