import { db, nextMonotonicTimestamp } from '../db/db';
import {
  cloudAuthedFetch,
  getCloudAuthSession,
  isCloudLoggedIn,
  updateCloudAuthSession,
  type CloudRequestOptions,
} from './authClient';
import { runWithoutOutbox, syncNow } from './syncEngine';

export const MAX_AUDIO_UPLOAD_BYTES = 15 * 1024 * 1024; // 15 MB per recording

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

export async function uploadPendingAudioBlobs(
  opts?: MediaUploadOptions
): Promise<MediaUploadResult> {
  if (!isCloudLoggedIn()) {
    return { uploaded: 0, skipped: 0, failed: 0 };
  }

  const pending = await db.audioBlobs.where('uploadStatus').notEqual('uploaded').toArray();
  let uploaded = 0;
  let skipped = 0;
  let failed = 0;
  let updatedAnyTake = false;

  for (const rec of pending) {
    const byteSize = rec.blob?.size ?? rec.byteSize ?? 0;
    if (!rec.blob || byteSize <= 0 || byteSize > MAX_AUDIO_UPLOAD_BYTES) {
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
        failed += 1;
        if (res.status === 401) break;
        continue;
      }

      const data = (await res.json()) as MediaPutResponse;
      await db.audioBlobs.update(rec.mediaId, { uploadStatus: 'uploaded' });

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
      failed += 1;
    }
  }

  if (updatedAnyTake && !opts?.skipPushAfterUpload && isCloudLoggedIn()) {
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

  return { uploaded, skipped, failed };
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

    const buf = await res.arrayBuffer();
    if (!buf || buf.byteLength === 0) {
      return null;
    }

    const mimeType = res.headers.get('content-type') || 'audio/webm';
    const blob = new Blob([buf], { type: mimeType });
    await db.audioBlobs.put({
      mediaId,
      blob,
      mimeType,
      byteSize: blob.size,
      uploadStatus: 'uploaded',
      createdAt: Date.now(),
    });

    await runWithoutOutbox(async () => {
      const take =
        (await db.speakingTakes.where('mediaId').equals(mediaId).first()) ??
        (await db.speakingTakes.get(mediaId));
      if (take && !take.hasLocalBlob) {
        await db.speakingTakes.update(take.takeId, { hasLocalBlob: true });
      }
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
