// GET /api/v1/sync/pull?sinceSeq=0&limit=500
// Index-backed incremental pull of latest merged entities with `server_seq > sinceSeq`.

import { verifyRequestAuth } from '../../../_lib/crypto.js';
import { authorizeOrigin, handleOptions, jsonResponse } from '../../../_lib/http.js';

const DEFAULT_PULL_LIMIT = 500;
const MAX_PULL_LIMIT = 500;

export { handleOptions as onRequestOptions };

export async function onRequestGet(context) {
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

  const rawSince = reqUrl.searchParams.get('sinceSeq');
  let sinceSeq = 0;
  if (rawSince !== null && rawSince !== '') {
    const parsedSince = Number(rawSince);
    if (!Number.isInteger(parsedSince) || parsedSince < 0) {
      return jsonResponse(
        { error: 'INVALID_CURSOR', message: 'sinceSeq must be a non-negative integer' },
        400,
        originAuth.corsOrigin
      );
    }
    sinceSeq = parsedSince;
  }

  const rawLimit = reqUrl.searchParams.get('limit');
  let limit = DEFAULT_PULL_LIMIT;
  if (rawLimit !== null && rawLimit !== '') {
    const parsedLimit = Number.parseInt(rawLimit, 10);
    if (Number.isFinite(parsedLimit)) {
      limit = Math.min(MAX_PULL_LIMIT, Math.max(1, parsedLimit));
    }
  }

  const queryRes = await env.DB.prepare(
    `SELECT entity_table, entity_key, op, payload_json, updated_at, revoked_at,
            server_seq, last_mutation_id, source_device_id
     FROM sync_entities
     WHERE user_id = ? AND server_seq > ?
     ORDER BY server_seq ASC
     LIMIT ?`
  )
    .bind(auth.user.user_id, sinceSeq, limit + 1)
    .all();

  const rows = Array.isArray(queryRes?.results) ? queryRes.results : [];
  const hasMore = rows.length > limit;
  const pageRows = hasMore ? rows.slice(0, limit) : rows;

  const changes = pageRows.map((row) => {
    let payload = {};
    try {
      payload = JSON.parse(row.payload_json);
    } catch {
      payload = {};
    }
    return {
      entityTable: row.entity_table,
      entityKey: row.entity_key,
      op: row.op,
      payload,
      updatedAt: Number(row.updated_at),
      revokedAt: row.revoked_at !== null && row.revoked_at !== undefined ? Number(row.revoked_at) : null,
      serverSeq: Number(row.server_seq),
      lastMutationId: row.last_mutation_id,
      sourceDeviceId: row.source_device_id,
    };
  });

  const nextCursor =
    changes.length > 0 ? changes[changes.length - 1].serverSeq : sinceSeq;

  const extraHeaders = auth.refreshedToken
    ? { 'X-Auth-Refreshed-Token': auth.refreshedToken }
    : {};

  return jsonResponse(
    {
      changes,
      nextCursor,
      hasMore,
      serverSeq: Number(auth.user.sync_seq || 0),
    },
    200,
    originAuth.corsOrigin,
    extraHeaders
  );
}
