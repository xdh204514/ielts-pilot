// POST /api/v1/sync/push
// Idempotent, per-table conflict-merging batch upsert into `sync_entities` with monotonic `users.sync_seq`.

import { verifyRequestAuth } from '../../../_lib/crypto.js';
import {
  authorizeOrigin,
  handleOptions,
  jsonResponse,
  readJsonBody,
} from '../../../_lib/http.js';
import { isAllowedSyncTable, mergeEntityPayload } from '../../../_lib/syncMerge.js';

const MAX_MUTATIONS_PER_BATCH = 200;
const MAX_PUSH_BODY_BYTES = 5 * 1024 * 1024;

export { handleOptions as onRequestOptions };

export async function onRequestPost(context) {
  const { request, env } = context;
  const reqUrl = new URL(request.url);
  const originAuth = authorizeOrigin(request, reqUrl, env);
  if (!originAuth.allowed) {
    return jsonResponse(
      { error: 'FORBIDDEN_ORIGIN', message: 'Origin is not allowed' },
      403,
      null
    );
  }

  const auth = await verifyRequestAuth(context);
  if (!auth.ok) {
    return jsonResponse(
      { error: auth.error, message: auth.message },
      auth.status,
      originAuth.corsOrigin
    );
  }

  const parsed = await readJsonBody(request, MAX_PUSH_BODY_BYTES);
  if (!parsed.ok) {
    return jsonResponse(
      { error: parsed.error, message: parsed.message },
      parsed.status,
      originAuth.corsOrigin
    );
  }
  const body = parsed.data;

  const deviceId = typeof body.deviceId === 'string' ? body.deviceId.trim() : '';
  if (!deviceId || deviceId.length > 128) {
    return jsonResponse(
      { error: 'INVALID_DEVICE_ID', message: 'deviceId must be a non-empty string (<=128 chars)' },
      400,
      originAuth.corsOrigin
    );
  }

  if (!Array.isArray(body.mutations)) {
    return jsonResponse(
      { error: 'INVALID_MUTATIONS', message: 'mutations must be an array' },
      400,
      originAuth.corsOrigin
    );
  }

  if (body.mutations.length > MAX_MUTATIONS_PER_BATCH) {
    return jsonResponse(
      {
        error: 'BATCH_TOO_LARGE',
        message: `Maximum ${MAX_MUTATIONS_PER_BATCH} mutations allowed per push request`,
      },
      400,
      originAuth.corsOrigin
    );
  }

  // Validate all mutations upfront before mutating D1
  for (let i = 0; i < body.mutations.length; i++) {
    const m = body.mutations[i];
    if (!m || typeof m !== 'object' || Array.isArray(m)) {
      return jsonResponse(
        { error: 'INVALID_MUTATION', message: `Mutation at index ${i} must be an object` },
        400,
        originAuth.corsOrigin
      );
    }
    if (!isAllowedSyncTable(m.entityTable)) {
      return jsonResponse(
        {
          error: 'DISALLOWED_ENTITY_TABLE',
          message: `Entity table "${String(m.entityTable)}" is not allowed for cloud sync`,
        },
        400,
        originAuth.corsOrigin
      );
    }
    if (typeof m.mutationId !== 'string' || !m.mutationId.trim() || m.mutationId.length > 160) {
      return jsonResponse(
        { error: 'INVALID_MUTATION', message: `Mutation at index ${i} has invalid mutationId` },
        400,
        originAuth.corsOrigin
      );
    }
    if (typeof m.entityKey !== 'string' || !m.entityKey.trim() || m.entityKey.length > 256) {
      return jsonResponse(
        { error: 'INVALID_MUTATION', message: `Mutation at index ${i} has invalid entityKey` },
        400,
        originAuth.corsOrigin
      );
    }
    if (!m.payload || typeof m.payload !== 'object' || Array.isArray(m.payload)) {
      return jsonResponse(
        { error: 'INVALID_MUTATION', message: `Mutation at index ${i} payload must be an object` },
        400,
        originAuth.corsOrigin
      );
    }
    if (typeof m.updatedAt !== 'number' || !Number.isFinite(m.updatedAt)) {
      return jsonResponse(
        {
          error: 'INVALID_MUTATION',
          message: `Mutation at index ${i} updatedAt must be a finite number`,
        },
        400,
        originAuth.corsOrigin
      );
    }
  }

  const userId = auth.user.user_id;
  let currentServerSeq = Number(auth.user.sync_seq || 0);
  let accepted = 0;
  let skipped = 0;
  const results = [];
  const nowMs = Date.now();

  for (const m of body.mutations) {
    const mutationId = m.mutationId.trim();
    const entityTable = m.entityTable;
    const entityKey = m.entityKey.trim();

    const existing = await env.DB.prepare(
      `SELECT op, payload_json, updated_at, revoked_at, server_seq, last_mutation_id
       FROM sync_entities
       WHERE user_id = ? AND entity_table = ? AND entity_key = ?`
    )
      .bind(userId, entityTable, entityKey)
      .first();

    if (existing && existing.last_mutation_id === mutationId) {
      skipped += 1;
      results.push({
        mutationId,
        entityTable,
        entityKey,
        status: 'skipped_idempotent',
        serverSeq: Number(existing.server_seq),
      });
      continue;
    }

    const merged = mergeEntityPayload(entityTable, existing, {
      op: m.op,
      payload: m.payload,
      updatedAt: m.updatedAt,
      revokedAt: m.revokedAt,
    });

    if (!merged.shouldWrite) {
      skipped += 1;
      results.push({
        mutationId,
        entityTable,
        entityKey,
        status: 'ignored_stale',
        serverSeq: Number(existing?.server_seq || currentServerSeq),
      });
      continue;
    }

    const seqRow = await env.DB.prepare(
      'UPDATE users SET sync_seq = sync_seq + 1, updated_at = ? WHERE user_id = ? RETURNING sync_seq'
    )
      .bind(nowMs, userId)
      .first();
    const nextSeq = Number(seqRow?.sync_seq ?? currentServerSeq + 1);

    await env.DB.prepare(
      `INSERT INTO sync_entities (
        user_id, entity_table, entity_key, op, payload_json,
        updated_at, revoked_at, server_seq, last_mutation_id, source_device_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(user_id, entity_table, entity_key) DO UPDATE SET
        op = excluded.op,
        payload_json = excluded.payload_json,
        updated_at = excluded.updated_at,
        revoked_at = excluded.revoked_at,
        server_seq = excluded.server_seq,
        last_mutation_id = excluded.last_mutation_id,
        source_device_id = excluded.source_device_id`
    )
      .bind(
        userId,
        entityTable,
        entityKey,
        merged.op,
        JSON.stringify(merged.payloadObj),
        merged.updatedAt,
        merged.revokedAt,
        nextSeq,
        mutationId,
        deviceId
      )
      .run();

    currentServerSeq = nextSeq;
    accepted += 1;
    results.push({
      mutationId,
      entityTable,
      entityKey,
      status: 'accepted',
      serverSeq: nextSeq,
    });
  }

  const extraHeaders = auth.refreshedToken
    ? { 'X-Auth-Refreshed-Token': auth.refreshedToken }
    : {};

  return jsonResponse(
    {
      accepted,
      skipped,
      serverSeq: currentServerSeq,
      results,
    },
    200,
    originAuth.corsOrigin,
    extraHeaders
  );
}
