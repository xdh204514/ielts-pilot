// Server-side table allowlist and conflict-free/LWW entity merge rules for /api/v1/sync/push.

export const SYNC_CORE_ENTITY_TABLES = Object.freeze([
  'profile',
  'fsrsCards',
  'reviewLogs',
  'vocabScreening',
  'dailyActivityShards',
  'itemProgress',
  'atomProgress',
  'mistakeLedger',
  'writingDrafts',
  'speakingTakes',
  'examAttempts',
  'timeMachineSnapshots',
]);

export const SYNC_ALLOWED_ENTITY_TABLES = Object.freeze([
  ...SYNC_CORE_ENTITY_TABLES,
  'byocDocuments',
]);

export const SYNC_EXCLUDED_TABLES = Object.freeze([
  'studyPlans',
  'resourceBookmarks',
  'speakingSessions',
  'chapterMeta',
  'listeningItems',
  'readingVocabItems',
  'collocationItems',
  'readingItems',
  'writingItems',
  'speakingItems',
  'audioBlobs',
  'syncOutbox',
]);

const ALLOWED_TABLE_SET = new Set(SYNC_ALLOWED_ENTITY_TABLES);

export function isAllowedSyncTable(entityTable) {
  return typeof entityTable === 'string' && ALLOWED_TABLE_SET.has(entityTable);
}

function safeParsePayload(payloadJson) {
  if (!payloadJson) return {};
  if (typeof payloadJson === 'object' && !Array.isArray(payloadJson)) {
    return { ...payloadJson };
  }
  try {
    const parsed = JSON.parse(String(payloadJson));
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function sanitizeEntityPayload(entityTable, rawPayload) {
  const obj =
    rawPayload && typeof rawPayload === 'object' && !Array.isArray(rawPayload)
      ? { ...rawPayload }
      : {};
  if (entityTable === 'speakingTakes') {
    delete obj.audioBase64;
    delete obj.blob;
  }
  return obj;
}

function toFiniteNumber(value, fallback = null) {
  if (value === null || value === undefined || value === '') return fallback;
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function hasNonEmptyValue(value) {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string') return value.trim().length > 0;
  return true;
}

function normalizeOp(op) {
  if (op === 'revoke' || op === 'delete') return op;
  return 'upsert';
}

/**
 * Merges an incoming mutation against an existing `sync_entities` row.
 * Returns `{ shouldWrite, op, payloadObj, updatedAt, revokedAt }`.
 */
export function mergeEntityPayload(entityTable, existingRow, incoming) {
  const incOp = normalizeOp(incoming?.op);
  const incPayload = sanitizeEntityPayload(entityTable, incoming?.payload);
  const incUpdatedAt = toFiniteNumber(incoming?.updatedAt, Date.now());
  const incRevokedAt =
    toFiniteNumber(incoming?.revokedAt, null) ?? toFiniteNumber(incPayload.revokedAt, null);

  if (!existingRow) {
    if (entityTable === 'reviewLogs' || entityTable === 'mistakeLedger') {
      const effectiveRevokedAt =
        incRevokedAt ?? (incOp === 'revoke' ? incUpdatedAt : null);
      if (effectiveRevokedAt !== null) {
        incPayload.revokedAt = effectiveRevokedAt;
        return {
          shouldWrite: true,
          op: 'revoke',
          payloadObj: incPayload,
          updatedAt: Math.max(incUpdatedAt, effectiveRevokedAt),
          revokedAt: effectiveRevokedAt,
        };
      }
    }
    return {
      shouldWrite: true,
      op: incOp,
      payloadObj: incPayload,
      updatedAt: incUpdatedAt,
      revokedAt: incRevokedAt,
    };
  }

  const exPayload = sanitizeEntityPayload(entityTable, safeParsePayload(existingRow.payload_json));
  const exUpdatedAt = toFiniteNumber(existingRow.updated_at, 0);
  const exRevokedAt =
    toFiniteNumber(existingRow.revoked_at, null) ?? toFiniteNumber(exPayload.revokedAt, null);
  const exOp = normalizeOp(existingRow.op);

  // 1. Tombstone-preserving union for append-only logs (reviewLogs & mistakeLedger)
  if (entityTable === 'reviewLogs' || entityTable === 'mistakeLedger') {
    const incomingSetsRevoke = incRevokedAt !== null || incOp === 'revoke';
    if (exRevokedAt === null && incomingSetsRevoke) {
      const newRevokedAt = incRevokedAt ?? incUpdatedAt;
      const base = incUpdatedAt >= exUpdatedAt ? incPayload : exPayload;
      const mergedPayload = { ...base, revokedAt: newRevokedAt };
      const mergedUpdatedAt = Math.max(exUpdatedAt, incUpdatedAt, newRevokedAt);
      return {
        shouldWrite: true,
        op: 'revoke',
        payloadObj: mergedPayload,
        updatedAt: mergedUpdatedAt,
        revokedAt: newRevokedAt,
      };
    }

    if (exRevokedAt !== null) {
      // Preserve existing tombstone regardless of incoming payload
      if (incUpdatedAt <= exUpdatedAt) {
        return {
          shouldWrite: false,
          op: 'revoke',
          payloadObj: { ...exPayload, revokedAt: exRevokedAt },
          updatedAt: exUpdatedAt,
          revokedAt: exRevokedAt,
        };
      }
      return {
        shouldWrite: true,
        op: 'revoke',
        payloadObj: { ...exPayload, ...incPayload, revokedAt: exRevokedAt },
        updatedAt: incUpdatedAt,
        revokedAt: exRevokedAt,
      };
    }

    // Neither existing nor incoming is revoked
    if (incUpdatedAt <= exUpdatedAt) {
      return {
        shouldWrite: false,
        op: exOp,
        payloadObj: exPayload,
        updatedAt: exUpdatedAt,
        revokedAt: null,
      };
    }
    return {
      shouldWrite: true,
      op: incOp,
      payloadObj: incPayload,
      updatedAt: incUpdatedAt,
      revokedAt: null,
    };
  }

  // 2. Monotonic max counters + Set union of completedSteps for dailyActivityShards
  if (entityTable === 'dailyActivityShards') {
    const exReviews = Math.max(0, Number(exPayload.reviewsCount || 0));
    const exListening = Math.max(0, Number(exPayload.listeningCount || 0));
    const exReading = Math.max(0, Number(exPayload.readingCount || 0));
    const exOutput = Math.max(0, Number(exPayload.outputCount || 0));

    const reviewsCount = Math.max(exReviews, Math.max(0, Number(incPayload.reviewsCount || 0)));
    const listeningCount = Math.max(
      exListening,
      Math.max(0, Number(incPayload.listeningCount || 0))
    );
    const readingCount = Math.max(exReading, Math.max(0, Number(incPayload.readingCount || 0)));
    const outputCount = Math.max(exOutput, Math.max(0, Number(incPayload.outputCount || 0)));

    const exSteps = Array.isArray(exPayload.completedSteps) ? exPayload.completedSteps : [];
    const incSteps = Array.isArray(incPayload.completedSteps) ? incPayload.completedSteps : [];
    const exStepSet = new Set(exSteps.filter((s) => typeof s === 'string' && s.length > 0));
    const mergedStepSet = new Set(exStepSet);
    for (const s of incSteps) {
      if (typeof s === 'string' && s.length > 0) mergedStepSet.add(s);
    }

    const mergedUpdatedAt = Math.max(exUpdatedAt, incUpdatedAt);
    const grew =
      reviewsCount > exReviews ||
      listeningCount > exListening ||
      readingCount > exReading ||
      outputCount > exOutput ||
      mergedStepSet.size > exStepSet.size;

    if (!grew && incUpdatedAt <= exUpdatedAt) {
      return {
        shouldWrite: false,
        op: exOp,
        payloadObj: exPayload,
        updatedAt: exUpdatedAt,
        revokedAt: null,
      };
    }

    const mergedPayload = {
      ...exPayload,
      ...incPayload,
      reviewsCount,
      listeningCount,
      readingCount,
      outputCount,
      completedSteps: Array.from(mergedStepSet),
      updatedAt: mergedUpdatedAt,
    };

    return {
      shouldWrite: true,
      op: 'upsert',
      payloadObj: mergedPayload,
      updatedAt: mergedUpdatedAt,
      revokedAt: null,
    };
  }

  // 3. Speaking takes: LWW by updatedAt + monotonic preservation of remoteAudioKey/vadMetrics/lastReview
  if (entityTable === 'speakingTakes') {
    const incomingWins = incUpdatedAt >= exUpdatedAt;
    const winner = incomingWins ? incPayload : exPayload;
    const loser = incomingWins ? exPayload : incPayload;
    const merged = { ...winner };
    let enrichedFromIncoming = false;

    for (const field of ['remoteAudioKey', 'vadMetrics', 'lastReview']) {
      if (!hasNonEmptyValue(merged[field]) && hasNonEmptyValue(loser[field])) {
        merged[field] = loser[field];
        if (!incomingWins) {
          enrichedFromIncoming = true;
        }
      }
    }

    delete merged.audioBase64;
    delete merged.blob;

    if (!incomingWins && !enrichedFromIncoming) {
      return {
        shouldWrite: false,
        op: exOp,
        payloadObj: exPayload,
        updatedAt: exUpdatedAt,
        revokedAt: exRevokedAt,
      };
    }

    const mergedUpdatedAt = Math.max(exUpdatedAt, incUpdatedAt);
    merged.updatedAt = mergedUpdatedAt;
    return {
      shouldWrite: true,
      op: incomingWins ? incOp : exOp,
      payloadObj: merged,
      updatedAt: mergedUpdatedAt,
      revokedAt: incRevokedAt ?? exRevokedAt,
    };
  }

  // 4. Profile: LWW by updatedAt + preserve max streakDays
  if (entityTable === 'profile') {
    if (incUpdatedAt < exUpdatedAt) {
      return {
        shouldWrite: false,
        op: exOp,
        payloadObj: exPayload,
        updatedAt: exUpdatedAt,
        revokedAt: null,
      };
    }
    const mergedPayload = {
      ...incPayload,
      streakDays: Math.max(
        Math.max(0, Number(exPayload.streakDays || 0)),
        Math.max(0, Number(incPayload.streakDays || 0))
      ),
      updatedAt: incUpdatedAt,
    };
    return {
      shouldWrite: true,
      op: incOp,
      payloadObj: mergedPayload,
      updatedAt: incUpdatedAt,
      revokedAt: null,
    };
  }

  // 5. Standard LWW by updatedAt for remaining allowed tables
  if (incUpdatedAt < exUpdatedAt) {
    return {
      shouldWrite: false,
      op: exOp,
      payloadObj: exPayload,
      updatedAt: exUpdatedAt,
      revokedAt: exRevokedAt,
    };
  }

  return {
    shouldWrite: true,
    op: incOp,
    payloadObj: incPayload,
    updatedAt: incUpdatedAt,
    revokedAt: incRevokedAt,
  };
}
