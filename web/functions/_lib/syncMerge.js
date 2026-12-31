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

const ATOM_STATUS_RANK = Object.freeze({
  not_started: 0,
  in_progress: 1,
  exempt_by_cat: 2,
  mastered: 3,
});

const RANK_TO_ATOM_STATUS = Object.freeze([
  'not_started',
  'in_progress',
  'exempt_by_cat',
  'mastered',
]);

function firstUnfinishedStage(mask) {
  const m = (Number(mask) || 0) & 0b1111;
  if ((m & 0b0001) === 0) return 1;
  if ((m & 0b0010) === 0) return 2;
  if ((m & 0b0100) === 0) return 3;
  return 4;
}

export function mergeAtomProgressPayload(exPayload, incPayload, exUpdatedAt = 0, incUpdatedAt = 0) {
  const incMask =
    typeof incPayload?.completedStagesMask === 'number'
      ? incPayload.completedStagesMask & 0b1111
      : 0;
  if (!exPayload) {
    const hasMask = incMask > 0 || incPayload?.completedStagesMask !== undefined;
    const rawStatus = ATOM_STATUS_RANK[incPayload?.status] !== undefined ? incPayload.status : 'not_started';
    const status = incMask === 0b1111 ? 'mastered' : rawStatus;
    const masteryScore = Math.min(
      100,
      Math.max(0, Number(incPayload?.masteryScore || 0), status === 'mastered' ? 85 : 0)
    );
    const payloadObj = {
      ...incPayload,
      status,
      masteryScore,
      ...(hasMask
        ? {
            completedStagesMask: incMask,
            lastStageIndex: firstUnfinishedStage(incMask),
          }
        : {}),
      updatedAt: incUpdatedAt,
    };
    return { shouldWrite: true, payloadObj, updatedAt: incUpdatedAt };
  }

  const exMask =
    typeof exPayload.completedStagesMask === 'number'
      ? exPayload.completedStagesMask & 0b1111
      : 0;
  const mergedMask = (exMask | incMask) & 0b1111;
  const hasMask =
    mergedMask > 0 ||
    exPayload.completedStagesMask !== undefined ||
    incPayload?.completedStagesMask !== undefined;

  const maxRank = Math.max(
    ATOM_STATUS_RANK[exPayload.status] ?? 0,
    ATOM_STATUS_RANK[incPayload?.status] ?? 0
  );
  const mergedStatus =
    mergedMask === 0b1111 ? 'mastered' : RANK_TO_ATOM_STATUS[maxRank];
  const exScore = Math.max(0, Number(exPayload.masteryScore || 0));
  const incScore = Math.max(0, Number(incPayload?.masteryScore || 0));
  const mergedScore = Math.min(
    100,
    Math.max(exScore, incScore, mergedStatus === 'mastered' ? 85 : 0)
  );
  const exAttempts = Math.max(0, Number(exPayload.attempts || 0));
  const incAttempts = Math.max(0, Number(incPayload?.attempts || 0));
  const mergedAttempts = Math.max(exAttempts, incAttempts);
  const mergedUpdatedAt = Math.max(exUpdatedAt, incUpdatedAt);
  const mergedLastPracticedAt = Math.max(
    toFiniteNumber(exPayload.lastPracticedAt, 0),
    toFiniteNumber(incPayload?.lastPracticedAt, 0)
  );

  const maskChanged =
    mergedMask !== exMask || (hasMask && exPayload.completedStagesMask === undefined);
  const statusChanged = mergedStatus !== exPayload.status;
  const statsGrew = mergedScore > exScore || mergedAttempts > exAttempts;
  const shouldWrite = incUpdatedAt > exUpdatedAt || maskChanged || statusChanged || statsGrew;

  if (!shouldWrite) {
    return { shouldWrite: false, payloadObj: exPayload, updatedAt: exUpdatedAt };
  }

  const base =
    incUpdatedAt >= exUpdatedAt
      ? { ...exPayload, ...incPayload }
      : { ...incPayload, ...exPayload };
  const lastStageIndex = hasMask
    ? firstUnfinishedStage(mergedMask)
    : base.lastStageIndex;

  const payloadObj = {
    ...base,
    atomId: exPayload.atomId || incPayload?.atomId,
    domain: base.domain || exPayload.domain,
    status: mergedStatus,
    masteryScore: mergedScore,
    attempts: mergedAttempts,
    lastPracticedAt: mergedLastPracticedAt,
    ...(hasMask ? { completedStagesMask: mergedMask } : {}),
    ...(lastStageIndex !== undefined ? { lastStageIndex } : {}),
    updatedAt: mergedUpdatedAt,
  };

  return { shouldWrite: true, payloadObj, updatedAt: mergedUpdatedAt };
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
    if (entityTable === 'atomProgress') {
      const merged = mergeAtomProgressPayload(null, incPayload, 0, incUpdatedAt);
      return {
        shouldWrite: true,
        op: incOp,
        payloadObj: merged.payloadObj,
        updatedAt: merged.updatedAt,
        revokedAt: incRevokedAt,
      };
    }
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

  // 4. Profile: LWW by updatedAt (allow streakDays to reset/decrease when a newer profile arrives)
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

  // 4.5. Monotonic stage-mask & status-lattice merge for atomProgress (`P0-04`)
  if (entityTable === 'atomProgress') {
    const merged = mergeAtomProgressPayload(exPayload, incPayload, exUpdatedAt, incUpdatedAt);
    if (!merged.shouldWrite) {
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
      op: 'upsert',
      payloadObj: merged.payloadObj,
      updatedAt: merged.updatedAt,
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
