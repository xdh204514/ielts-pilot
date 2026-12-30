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
const SELECT_BATCH_CHUNK_SIZE = 80;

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
  const initialServerSeq = Number(auth.user.sync_seq || 0);
  const extraHeaders = auth.refreshedToken
    ? { 'X-Auth-Refreshed-Token': auth.refreshedToken }
    : {};

  if (body.mutations.length === 0) {
    return jsonResponse(
      {
        accepted: 0,
        skipped: 0,
        serverSeq: initialServerSeq,
        results: [],
      },
      200,
      originAuth.corsOrigin,
      extraHeaders
    );
  }

  // 1. Collect unique (entityTable, entityKey) pairs and batch-fetch existing rows in <=80-stmt chunks
  const uniquePairs = [];
  const rowStateMap = new Map();

  for (const m of body.mutations) {
    const entityTable = m.entityTable;
    const entityKey = m.entityKey.trim();
    const compositeKey = `${entityTable}\u0000${entityKey}`;
    if (!rowStateMap.has(compositeKey)) {
      rowStateMap.set(compositeKey, null);
      uniquePairs.push({ compositeKey, entityTable, entityKey });
    }
  }

  const selectSql = `SELECT op, payload_json, updated_at, revoked_at, server_seq, last_mutation_id
       FROM sync_entities
       WHERE user_id = ? AND entity_table = ? AND entity_key = ?`;

  for (let start = 0; start < uniquePairs.length; start += SELECT_BATCH_CHUNK_SIZE) {
    const slice = uniquePairs.slice(start, start + SELECT_BATCH_CHUNK_SIZE);
    const selectStmts = slice.map((p) =>
      env.DB.prepare(selectSql).bind(userId, p.entityTable, p.entityKey)
    );
    const batchRes = await env.DB.batch(selectStmts);
    for (let i = 0; i < slice.length; i++) {
      const rows = batchRes?.[i]?.results;
      const existingRow = Array.isArray(rows) && rows.length > 0 ? rows[0] : null;
      rowStateMap.set(slice[i].compositeKey, existingRow ? { ...existingRow } : null);
    }
  }

  // 2. Fold mutations sequentially in memory, deduplicating intra-batch updates to the same key
  let accepted = 0;
  let skipped = 0;
  const pendingResults = [];
  const dirtyWritesMap = new Map();
  const nowMs = Date.now();

  for (const m of body.mutations) {
    const mutationId = m.mutationId.trim();
    const entityTable = m.entityTable;
    const entityKey = m.entityKey.trim();
    const compositeKey = `${entityTable}\u0000${entityKey}`;
    const existing = rowStateMap.get(compositeKey);
    const isAlreadyDirty = dirtyWritesMap.has(compositeKey);

    if (existing && existing.last_mutation_id === mutationId) {
      skipped += 1;
      pendingResults.push({
        mutationId,
        entityTable,
        entityKey,
        status: 'skipped_idempotent',
        dirtyKey: isAlreadyDirty ? compositeKey : null,
        fixedServerSeq: isAlreadyDirty ? null : Number(existing.server_seq),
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
      const existingSeq =
        existing && existing.server_seq !== undefined && existing.server_seq !== null
          ? Number(existing.server_seq)
          : null;
      pendingResults.push({
        mutationId,
        entityTable,
        entityKey,
        status: 'ignored_stale',
        dirtyKey: isAlreadyDirty ? compositeKey : null,
        fixedServerSeq: !isAlreadyDirty && existingSeq ? existingSeq : null,
      });
      continue;
    }

    const payloadJson = JSON.stringify(merged.payloadObj);
    rowStateMap.set(compositeKey, {
      op: merged.op,
      payload_json: payloadJson,
      updated_at: merged.updatedAt,
      revoked_at: merged.revokedAt,
      server_seq: existing?.server_seq ?? null,
      last_mutation_id: mutationId,
    });

    // Refresh insertion order so the latest write in the batch gets the higher contiguous server_seq
    if (isAlreadyDirty) {
      dirtyWritesMap.delete(compositeKey);
    }
    dirtyWritesMap.set(compositeKey, {
      compositeKey,
      entityTable,
      entityKey,
      op: merged.op,
      payloadJson,
      updatedAt: merged.updatedAt,
      revokedAt: merged.revokedAt,
      lastMutationId: mutationId,
    });

    accepted += 1;
    pendingResults.push({
      mutationId,
      entityTable,
      entityKey,
      status: 'accepted',
      dirtyKey: compositeKey,
      fixedServerSeq: null,
    });
  }

  // 3. Execute ONE atomic D1 batch transaction assigning strictly contiguous server_seq values
  const dirtyEntries = Array.from(dirtyWritesMap.values());
  const K = dirtyEntries.length;
  let latestServerSeq = initialServerSeq;
  const assignedSeqByKey = new Map();

  if (K > 0) {
    const writeStmts = [
      env.DB.prepare(
        'UPDATE users SET sync_seq = sync_seq + ?1, updated_at = ?2 WHERE user_id = ?3'
      ).bind(K, nowMs, userId),
    ];

    const upsertSql = `INSERT INTO sync_entities (
        user_id, entity_table, entity_key, op, payload_json,
        updated_at, revoked_at, server_seq, last_mutation_id, source_device_id
      ) VALUES (
        ?1, ?2, ?3, ?4, ?5,
        ?6, ?7, (SELECT sync_seq - ?8 + ?9 FROM users WHERE user_id = ?10), ?11, ?12
      )
      ON CONFLICT(user_id, entity_table, entity_key) DO UPDATE SET
        op = excluded.op,
        payload_json = excluded.payload_json,
        updated_at = excluded.updated_at,
        revoked_at = excluded.revoked_at,
        server_seq = excluded.server_seq,
        last_mutation_id = excluded.last_mutation_id,
        source_device_id = excluded.source_device_id`;

    for (let idx = 0; idx < K; idx++) {
      const i = idx + 1;
      const entry = dirtyEntries[idx];
      writeStmts.push(
        env.DB.prepare(upsertSql).bind(
          userId,
          entry.entityTable,
          entry.entityKey,
          entry.op,
          entry.payloadJson,
          entry.updatedAt,
          entry.revokedAt,
          K,
          i,
          userId,
          entry.lastMutationId,
          deviceId
        )
      );
    }

    writeStmts.push(
      env.DB.prepare('SELECT sync_seq FROM users WHERE user_id = ?1').bind(userId)
    );

    const writeBatchRes = await env.DB.batch(writeStmts);
    const finalSeqRes = writeBatchRes?.[writeStmts.length - 1];
    const committedSeq = Number(finalSeqRes?.results?.[0]?.sync_seq);
    latestServerSeq = Number.isFinite(committedSeq) ? committedSeq : initialServerSeq + K;

    for (let idx = 0; idx < K; idx++) {
      const i = idx + 1;
      assignedSeqByKey.set(dirtyEntries[idx].compositeKey, latestServerSeq - K + i);
    }
  }

  const results = pendingResults.map((item) => {
    let serverSeq = latestServerSeq;
    if (item.dirtyKey && assignedSeqByKey.has(item.dirtyKey)) {
      serverSeq = assignedSeqByKey.get(item.dirtyKey);
    } else if (item.fixedServerSeq !== null) {
      serverSeq = item.fixedServerSeq;
    }
    return {
      mutationId: item.mutationId,
      entityTable: item.entityTable,
      entityKey: item.entityKey,
      status: item.status,
      serverSeq,
    };
  });

  return jsonResponse(
    {
      accepted,
      skipped,
      serverSeq: latestServerSeq,
      results,
    },
    200,
    originAuth.corsOrigin,
    extraHeaders
  );
}
