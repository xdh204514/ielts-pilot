// PUT / GET / DELETE /api/v1/media/:mediaId
// Zero-SQL-table R2 private audio storage scoped strictly to `users/${userId}/audio/${mediaId}`,
// with quota tracking in `users.audio_bytes_used` and HTTP Range (206 Partial Content) streaming.

import { sha256Hex, verifyRequestAuth } from '../../../_lib/crypto.js';
import {
  authorizeOrigin,
  buildCorsHeaders,
  handleOptions,
  jsonResponse,
} from '../../../_lib/http.js';

const MEDIA_ID_RE = /^[A-Za-z0-9_-]{4,96}$/;
const MAX_SINGLE_AUDIO_BYTES = 15 * 1024 * 1024; // 15 MB
const DEFAULT_MAX_USER_AUDIO_BYTES = 262_144_000; // 250 MB

export { handleOptions as onRequestOptions };

function extractMediaId(context, reqUrl) {
  const paramId = context?.params?.mediaId;
  if (typeof paramId === 'string' && paramId.length > 0) {
    return paramId;
  }
  const parts = reqUrl.pathname.split('/').filter(Boolean);
  const last = parts[parts.length - 1] || '';
  try {
    return decodeURIComponent(last);
  } catch {
    return last;
  }
}

function isAllowedAudioContentType(contentType) {
  if (!contentType || typeof contentType !== 'string') return false;
  const baseType = contentType.split(';')[0].trim().toLowerCase();
  return baseType.startsWith('audio/') || baseType === 'application/ogg';
}

function parseDurationHeader(raw) {
  if (raw === null || raw === undefined || raw === '') return null;
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0 || n > 7200) return null;
  return Math.round(n * 1000) / 1000;
}

function resolveAudioQuota(env) {
  const parsed = Number.parseInt(String(env?.MAX_USER_AUDIO_BYTES ?? ''), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_MAX_USER_AUDIO_BYTES;
}

async function authenticateMediaRequest(context) {
  const { request, env } = context;
  const reqUrl = new URL(request.url);
  const originAuth = authorizeOrigin(request, reqUrl, env);
  if (!originAuth.allowed) {
    return {
      ok: false,
      response: jsonResponse(
        { error: 'FORBIDDEN_ORIGIN', message: 'Origin is not allowed' },
        403,
        null
      ),
    };
  }

  const auth = await verifyRequestAuth(context);
  if (!auth.ok) {
    return {
      ok: false,
      response: jsonResponse(
        { error: auth.error, message: auth.message },
        auth.status,
        originAuth.corsOrigin
      ),
    };
  }

  const mediaId = extractMediaId(context, reqUrl);
  if (!MEDIA_ID_RE.test(mediaId)) {
    return {
      ok: false,
      response: jsonResponse(
        { error: 'INVALID_MEDIA_ID', message: 'mediaId must match /^[A-Za-z0-9_-]{4,96}$/' },
        400,
        originAuth.corsOrigin
      ),
    };
  }

  if (!env?.USER_AUDIO_BUCKET) {
    return {
      ok: false,
      response: jsonResponse(
        { error: 'SERVER_MISCONFIGURED', message: 'USER_AUDIO_BUCKET binding is not configured' },
        500,
        originAuth.corsOrigin
      ),
    };
  }

  const r2Key = `users/${auth.user.user_id}/audio/${mediaId}`;
  return {
    ok: true,
    corsOrigin: originAuth.corsOrigin,
    auth,
    mediaId,
    r2Key,
  };
}

export async function onRequestPut(context) {
  const gate = await authenticateMediaRequest(context);
  if (!gate.ok) return gate.response;

  const { request, env } = context;
  const { corsOrigin, auth, mediaId, r2Key } = gate;
  const contentType = (request.headers.get('Content-Type') || '').trim();

  if (!isAllowedAudioContentType(contentType)) {
    return jsonResponse(
      {
        error: 'UNSUPPORTED_MEDIA_TYPE',
        message: 'Content-Type must start with audio/ or equal application/ogg',
      },
      415,
      corsOrigin
    );
  }

  const buf = await request.arrayBuffer();
  const byteLength = buf.byteLength;
  if (byteLength < 1) {
    return jsonResponse(
      { error: 'EMPTY_AUDIO', message: 'Audio payload must not be empty' },
      400,
      corsOrigin
    );
  }
  if (byteLength > MAX_SINGLE_AUDIO_BYTES) {
    return jsonResponse(
      {
        error: 'AUDIO_TOO_LARGE',
        message: `Audio file exceeds maximum size of ${MAX_SINGLE_AUDIO_BYTES} bytes`,
      },
      413,
      corsOrigin
    );
  }

  const existingHead = await env.USER_AUDIO_BUCKET.head(r2Key);
  const oldSize = Math.max(0, Number(existingHead?.size || 0));
  const currentUsed = Math.max(0, Number(auth.user.audio_bytes_used || 0));
  const audioBytesQuota = resolveAudioQuota(env);
  const projectedUsed = Math.max(0, currentUsed - oldSize) + byteLength;

  if (projectedUsed > audioBytesQuota) {
    return jsonResponse(
      {
        error: 'AUDIO_QUOTA_EXCEEDED',
        message: 'User cloud audio storage quota exceeded',
        audioBytesUsed: currentUsed,
        audioBytesQuota,
      },
      413,
      corsOrigin
    );
  }

  const sha256 = await sha256Hex(buf);
  const durationSec = parseDurationHeader(request.headers.get('X-Audio-Duration-Sec'));
  const uploadedAt = Date.now();

  await env.USER_AUDIO_BUCKET.put(r2Key, buf, {
    httpMetadata: { contentType },
    customMetadata: {
      sha256,
      durationSec: durationSec !== null ? String(durationSec) : '',
      uploadedAt: String(uploadedAt),
    },
  });

  const updatedUser = await env.DB.prepare(
    `UPDATE users
     SET audio_bytes_used = MAX(0, audio_bytes_used - ? + ?),
         updated_at = ?
     WHERE user_id = ?
     RETURNING audio_bytes_used`
  )
    .bind(oldSize, byteLength, uploadedAt, auth.user.user_id)
    .first();

  const audioBytesUsed = Number(updatedUser?.audio_bytes_used ?? projectedUsed);
  const extraHeaders = auth.refreshedToken
    ? { 'X-Auth-Refreshed-Token': auth.refreshedToken }
    : {};

  return jsonResponse(
    {
      mediaId,
      remoteAudioKey: r2Key,
      byteSize: byteLength,
      contentType,
      sha256,
      durationSec,
      audioBytesUsed,
      audioBytesQuota,
    },
    200,
    corsOrigin,
    extraHeaders
  );
}

/**
 * Normalizes all official Cloudflare R2 `R2Range` shapes:
 * - `{ offset, length }` (bounded slice / mock)
 * - `{ offset, end }` (inclusive end)
 * - `{ offset }` (open-ended `bytes=offset-`)
 * - `{ suffix }` (tail `bytes=-suffix`)
 */
export function normalizeR2Range(rangeObj, totalSize) {
  if (!rangeObj || typeof rangeObj !== 'object' || !Number.isFinite(totalSize) || totalSize <= 0) {
    return null;
  }

  let offset;
  let length;

  if (typeof rangeObj.suffix === 'number' && Number.isFinite(rangeObj.suffix)) {
    if (rangeObj.suffix <= 0) return { unsatisfiable: true };
    length = Math.min(totalSize, Math.floor(rangeObj.suffix));
    offset = totalSize - length;
  } else if (typeof rangeObj.offset === 'number' && Number.isFinite(rangeObj.offset)) {
    offset = Math.floor(rangeObj.offset);
    if (offset < 0 || offset >= totalSize) return { unsatisfiable: true };
    if (typeof rangeObj.length === 'number' && Number.isFinite(rangeObj.length)) {
      if (rangeObj.length <= 0) return { unsatisfiable: true };
      length = Math.min(totalSize - offset, Math.floor(rangeObj.length));
    } else if (typeof rangeObj.end === 'number' && Number.isFinite(rangeObj.end)) {
      const clampedEnd = Math.min(totalSize - 1, Math.floor(rangeObj.end));
      if (clampedEnd < offset) return { unsatisfiable: true };
      length = clampedEnd - offset + 1;
    } else {
      length = totalSize - offset;
    }
  } else {
    return null;
  }

  if (length <= 0 || offset < 0 || offset + length > totalSize) {
    return { unsatisfiable: true };
  }
  return { unsatisfiable: false, offset, length, end: offset + length - 1 };
}

export async function onRequestGet(context) {
  const gate = await authenticateMediaRequest(context);
  if (!gate.ok) return gate.response;

  const { request, env } = context;
  const { corsOrigin, auth, r2Key } = gate;
  const rangeHeader = request.headers.get('Range');

  let obj = null;
  try {
    obj = rangeHeader
      ? await env.USER_AUDIO_BUCKET.get(r2Key, { range: request.headers })
      : await env.USER_AUDIO_BUCKET.get(r2Key);
  } catch (err) {
    // Real Cloudflare R2 throws on unsatisfiable Range requests (e.g. bytes=999999-)
    if (rangeHeader) {
      const head = await env.USER_AUDIO_BUCKET.head(r2Key).catch(() => null);
      if (head) {
        return new Response(null, {
          status: 416,
          headers: buildCorsHeaders(corsOrigin, {
            'Content-Range': `bytes */${head.size}`,
            ...(auth.refreshedToken ? { 'X-Auth-Refreshed-Token': auth.refreshedToken } : {}),
          }),
        });
      }
      return jsonResponse(
        { error: 'MEDIA_NOT_FOUND', message: 'Audio asset not found' },
        404,
        corsOrigin
      );
    }
    throw err;
  }

  if (!obj) {
    return jsonResponse(
      { error: 'MEDIA_NOT_FOUND', message: 'Audio asset not found' },
      404,
      corsOrigin
    );
  }

  const contentType = obj.httpMetadata?.contentType || 'application/octet-stream';
  const sha256 = obj.customMetadata?.sha256 || '';
  const durationSec = obj.customMetadata?.durationSec || '';
  const baseHeaders = {
    'Content-Type': contentType,
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'private, max-age=3600',
    ...(sha256 ? { 'X-Audio-Sha256': sha256 } : {}),
    ...(durationSec ? { 'X-Audio-Duration-Sec': durationSec } : {}),
    ...(auth.refreshedToken ? { 'X-Auth-Refreshed-Token': auth.refreshedToken } : {}),
  };

  if (rangeHeader) {
    const normalizedRange = obj.rangeUnsatisfiable
      ? { unsatisfiable: true }
      : normalizeR2Range(obj.range, obj.size);

    if (normalizedRange?.unsatisfiable) {
      return new Response(null, {
        status: 416,
        headers: buildCorsHeaders(corsOrigin, {
          'Content-Range': `bytes */${obj.size}`,
          ...(auth.refreshedToken ? { 'X-Auth-Refreshed-Token': auth.refreshedToken } : {}),
        }),
      });
    }

    if (normalizedRange) {
      const { offset, length, end } = normalizedRange;
      return new Response(obj.body, {
        status: 206,
        headers: buildCorsHeaders(corsOrigin, {
          ...baseHeaders,
          'Content-Range': `bytes ${offset}-${end}/${obj.size}`,
          'Content-Length': String(length),
        }),
      });
    }
  }

  return new Response(obj.body, {
    status: 200,
    headers: buildCorsHeaders(corsOrigin, {
      ...baseHeaders,
      'Content-Length': String(obj.size),
    }),
  });
}

export async function onRequestDelete(context) {
  const gate = await authenticateMediaRequest(context);
  if (!gate.ok) return gate.response;

  const { env } = context;
  const { corsOrigin, auth, mediaId, r2Key } = gate;

  const existingHead = await env.USER_AUDIO_BUCKET.head(r2Key);
  const oldSize = Math.max(0, Number(existingHead?.size || 0));

  await env.USER_AUDIO_BUCKET.delete(r2Key);

  const updatedUser = await env.DB.prepare(
    `UPDATE users
     SET audio_bytes_used = MAX(0, audio_bytes_used - ?),
         updated_at = ?
     WHERE user_id = ?
     RETURNING audio_bytes_used`
  )
    .bind(oldSize, Date.now(), auth.user.user_id)
    .first();

  const audioBytesUsed = Number(
    updatedUser?.audio_bytes_used ?? Math.max(0, Number(auth.user.audio_bytes_used || 0) - oldSize)
  );
  const extraHeaders = auth.refreshedToken
    ? { 'X-Auth-Refreshed-Token': auth.refreshedToken }
    : {};

  return jsonResponse(
    {
      deleted: true,
      mediaId,
      audioBytesUsed,
    },
    200,
    corsOrigin,
    extraHeaders
  );
}
