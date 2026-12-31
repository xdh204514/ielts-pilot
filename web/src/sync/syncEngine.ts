import Dexie, { type Table, type Transaction } from 'dexie';
import {
  aggregateDailyActivityForDay,
  db,
  ensureDefaultProfileV8,
  hydrateProfileV9Defaults,
  isTransactionSuppressed,
  markTransactionSuppressed,
  mergeAtomProgress,
  ensureMasteryRuleVariantsForAtom,
  normalizeFsrsHeadword,
  repairCardSnapshotCloze,
} from '../db/db';
import { replayCardFromLogs } from '../engine/fsrsScheduler';
import { setCachedTtsSourceMode } from '../engine/ttsProviders';
import type {
  FsrsCardRecord,
  ItemProgressRecord,
  MistakeEventRecord,
  ReviewLogRecord,
  SpeakingTakeRecord,
  UserProfileRecord,
  WritingDraftRecord,
} from '../types/pack';
import {
  AtomProgressRecordSchema,
  ByocDocumentRecordSchema,
  DailyActivityShardRecordSchema,
  ExamAttemptRecordSchema,
  FsrsCardRecordSchema,
  ItemProgressRecordSchema,
  MistakeEventRecordSchema,
  ReviewLogRecordSchema,
  SpeakingTakeRecordSchema,
  TimeMachineSnapshotRecordSchema,
  UserProfileRecordSchema,
  VocabScreeningRecordSchema,
  WritingDraftRecordSchema,
  type AtomProgressRecord,
  type ByocDocumentRecord,
  type DailyActivityShardRecord,
  type ExamAttemptRecord,
  type SyncOutboxRecord,
  type TimeMachineSnapshotRecord,
  type VocabScreeningRecord,
} from '../types/v8Entities';
import {
  CloudAuthError,
  cloudAuthedFetch,
  getCloudAuthSession,
  isCloudLoggedIn,
  registerSyncLogoutHook,
  updateCloudAuthSession,
  type CloudRequestOptions,
} from './authClient';
import { uploadPendingAudioBlobs } from './mediaSync';

export const SYNC_CORE_TABLES = [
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
] as const;

export const SYNC_OPTIONAL_TABLES = ['byocDocuments'] as const;

export type SyncCoreTableName = (typeof SYNC_CORE_TABLES)[number];
export type SyncOptionalTableName = (typeof SYNC_OPTIONAL_TABLES)[number];
export type SyncEntityTableName = SyncCoreTableName | SyncOptionalTableName;

const ALL_SYNC_TABLES: readonly SyncEntityTableName[] = [
  ...SYNC_CORE_TABLES,
  ...SYNC_OPTIONAL_TABLES,
];

export { isTransactionSuppressed, markTransactionSuppressed };

const SYNC_TABLE_SET = new Set<string>(ALL_SYNC_TABLES);
const TABLES_WITH_UPDATED_AT = new Set<SyncEntityTableName>([
  'profile',
  'fsrsCards',
  'vocabScreening',
  'dailyActivityShards',
  'itemProgress',
  'atomProgress',
  'writingDrafts',
  'speakingTakes',
  'examAttempts',
  'byocDocuments',
]);
const PUSH_BATCH_SIZE = 100;
const PULL_PAGE_LIMIT = 500;
const MAX_PULL_PAGES = 200;

export interface PushMutationItem {
  mutationId: string;
  entityTable: SyncEntityTableName;
  entityKey: string;
  op: 'upsert' | 'revoke' | 'delete';
  payload: unknown;
  updatedAt: number;
  revokedAt?: number;
}

export interface PullChangeItem {
  entityTable: string;
  entityKey: string;
  op: 'upsert' | 'revoke' | 'delete';
  payload: unknown;
  updatedAt: number;
  revokedAt?: number | null;
  serverSeq: number;
  lastMutationId: string;
  sourceDeviceId: string;
}

interface PushResponsePayload {
  accepted: number;
  skipped: number;
  serverSeq: number;
  results: Array<{
    mutationId: string;
    entityTable: string;
    entityKey: string;
    status: string;
    serverSeq: number;
  }>;
}

interface PullResponsePayload {
  changes: PullChangeItem[];
  nextCursor: number;
  hasMore: boolean;
  serverSeq: number;
}

export interface SyncRunOptions extends CloudRequestOptions {
  skipMediaSync?: boolean;
}

export interface SyncRunResult {
  pushed: number;
  accepted: number;
  skipped: number;
  pulled: number;
  serverSeq: number;
  switchedAccountCleared?: boolean;
}

export interface SyncStatusSnapshot {
  syncing: boolean;
  lastSyncedAt?: number;
  lastError?: string | null;
}

type SyncStatusListener = (status: SyncStatusSnapshot) => void;

let hooksInstalled = false;
let syncOutboxSuppressionDepth = 0;
let inflightSync: Promise<SyncRunResult> | null = null;
let autoSyncActive = false;
let autoSyncCleanup: (() => void) | null = null;
let debouncedSyncTimer: ReturnType<typeof setTimeout> | null = null;
let lastSyncError: string | null = null;

const pendingOutboxWrites = new Set<Promise<unknown>>();
const hookUnsubscribers: Array<() => void> = [];
const statusListeners = new Set<SyncStatusListener>();

function emitSyncStatus(): void {
  const session = getCloudAuthSession();
  const snap: SyncStatusSnapshot = {
    syncing: Boolean(inflightSync),
    lastSyncedAt: session?.lastSyncedAt,
    lastError: lastSyncError,
  };
  for (const listener of statusListeners) {
    try {
      listener(snap);
    } catch {
      // Isolate listener errors
    }
  }
}

export function getSyncStatusSnapshot(): SyncStatusSnapshot {
  return {
    syncing: Boolean(inflightSync),
    lastSyncedAt: getCloudAuthSession()?.lastSyncedAt,
    lastError: lastSyncError,
  };
}

export function subscribeSyncStatus(listener: SyncStatusListener): () => void {
  statusListeners.add(listener);
  return () => {
    statusListeners.delete(listener);
  };
}

function isOutboxSuppressedForContext(transaction?: Transaction | null): boolean {
  if (isTransactionSuppressed(transaction)) return true;
  const activeTx = transaction ?? Dexie.currentTransaction;
  if (!activeTx && syncOutboxSuppressionDepth > 0) return true;
  return false;
}

export async function runWithoutOutbox<T>(fn: () => Promise<T>): Promise<T> {
  if (Dexie.currentTransaction) {
    markTransactionSuppressed(Dexie.currentTransaction);
  }
  syncOutboxSuppressionDepth += 1;
  let promise: Promise<T>;
  try {
    promise = fn();
  } finally {
    syncOutboxSuppressionDepth -= 1;
  }
  return await promise;
}

export function encodeShardEntityKey(dayKey: string, deviceId: string): string {
  return `${dayKey}::${deviceId}`;
}

export function decodeShardEntityKey(entityKey: string): [string, string] | null {
  const idx = entityKey.indexOf('::');
  if (idx <= 0 || idx >= entityKey.length - 2) return null;
  return [entityKey.slice(0, idx), entityKey.slice(idx + 2)];
}

export function getActiveSyncTables(includeByoc?: boolean): SyncEntityTableName[] {
  const effective =
    typeof includeByoc === 'boolean'
      ? includeByoc
      : getCloudAuthSession()?.includeByoc !== false;
  return effective ? [...SYNC_CORE_TABLES, ...SYNC_OPTIONAL_TABLES] : [...SYNC_CORE_TABLES];
}

function getDexieTable(tableName: SyncEntityTableName): Table<any, any> {
  return db[tableName] as Table<any, any>;
}

function extractEntityKey(
  tableName: SyncEntityTableName,
  primKey: unknown,
  obj: Record<string, unknown> | undefined
): string | null {
  if (tableName === 'dailyActivityShards') {
    if (Array.isArray(primKey) && primKey.length === 2) {
      return encodeShardEntityKey(String(primKey[0]), String(primKey[1]));
    }
    if (obj && typeof obj.dayKey === 'string' && typeof obj.deviceId === 'string') {
      return encodeShardEntityKey(obj.dayKey, obj.deviceId);
    }
    if (typeof primKey === 'string' && primKey.includes('::')) {
      return primKey;
    }
    return null;
  }
  if (typeof primKey === 'string' && primKey) return primKey;
  if (!obj) return null;
  switch (tableName) {
    case 'profile':
      return String(obj.id || 'singleton');
    case 'fsrsCards':
      return typeof obj.cardId === 'string' ? obj.cardId : null;
    case 'reviewLogs':
    case 'mistakeLedger':
      return typeof obj.eventId === 'string' ? obj.eventId : null;
    case 'vocabScreening':
    case 'itemProgress':
      return typeof obj.itemId === 'string' ? obj.itemId : null;
    case 'atomProgress':
      return typeof obj.atomId === 'string' ? obj.atomId : null;
    case 'writingDrafts':
      return typeof obj.draftId === 'string' ? obj.draftId : null;
    case 'speakingTakes':
      return typeof obj.takeId === 'string' ? obj.takeId : null;
    case 'examAttempts':
      return typeof obj.attemptId === 'string' ? obj.attemptId : null;
    case 'timeMachineSnapshots':
      return typeof obj.snapshotId === 'string' ? obj.snapshotId : null;
    case 'byocDocuments':
      return typeof obj.docId === 'string' ? obj.docId : null;
  }
}

function extractUpdatedAt(
  tableName: SyncEntityTableName,
  payload: Record<string, unknown> | null | undefined,
  fallbackTs: number
): number {
  if (!payload || typeof payload !== 'object') return fallbackTs;
  if (tableName === 'reviewLogs') {
    if (typeof payload.revokedAt === 'number') return payload.revokedAt;
    if (typeof payload.clientTs === 'number') return payload.clientTs;
    return fallbackTs;
  }
  if (tableName === 'mistakeLedger') {
    if (typeof payload.revokedAt === 'number') return payload.revokedAt;
    if (typeof payload.ts === 'number') return payload.ts;
    return fallbackTs;
  }
  if (tableName === 'timeMachineSnapshots') {
    if (typeof payload.createdAt === 'number') return payload.createdAt;
    return fallbackTs;
  }
  if (typeof payload.updatedAt === 'number') return payload.updatedAt;
  if (tableName === 'speakingTakes' && typeof payload.recordedAt === 'number') {
    return payload.recordedAt;
  }
  if (tableName === 'fsrsCards' && typeof payload.last_review === 'number') {
    return payload.last_review;
  }
  if (tableName === 'atomProgress' && typeof payload.lastPracticedAt === 'number') {
    return payload.lastPracticedAt;
  }
  return fallbackTs;
}

function applyModifications(
  baseObj: Record<string, unknown>,
  modifications: Record<string, unknown>
): Record<string, unknown> {
  const next: Record<string, unknown> = { ...baseObj };
  for (const [keyPath, value] of Object.entries(modifications)) {
    if (!keyPath.includes('.')) {
      if (value === undefined) {
        delete next[keyPath];
      } else {
        next[keyPath] = value;
      }
      continue;
    }
    const parts = keyPath.split('.');
    let cursor: Record<string, unknown> = next;
    for (let i = 0; i < parts.length - 1; i++) {
      const part = parts[i];
      const existing = cursor[part];
      cursor[part] =
        existing && typeof existing === 'object' && !Array.isArray(existing)
          ? { ...(existing as Record<string, unknown>) }
          : {};
      cursor = cursor[part] as Record<string, unknown>;
    }
    const leaf = parts[parts.length - 1];
    if (value === undefined) {
      delete cursor[leaf];
    } else {
      cursor[leaf] = value;
    }
  }
  return next;
}

function scheduleOutboxEnqueue(row: Omit<SyncOutboxRecord, 'seq'>, tx?: Transaction | null): void {
  const writeRow = () => {
    const promise = Dexie.ignoreTransaction(() => db.syncOutbox.add(row))
      .catch(() => {
        // Ignore if database was closed/deleted during teardown
      })
      .finally(() => {
        pendingOutboxWrites.delete(promise);
        if (autoSyncActive && isCloudLoggedIn()) {
          scheduleDebouncedSync();
        }
      });
    pendingOutboxWrites.add(promise);
  };

  const activeTx = tx ?? Dexie.currentTransaction;
  if (activeTx) {
    try {
      const hasOutbox =
        Array.isArray(activeTx.storeNames) && activeTx.storeNames.includes('syncOutbox');
      if (hasOutbox) {
        const p = Promise.resolve(db.syncOutbox.add(row))
          .catch(() => {
            // Fallback silently if transaction aborts
          })
          .finally(() => {
            pendingOutboxWrites.delete(p);
          });
        pendingOutboxWrites.add(p);
        return;
      }
    } catch {
      // Fall through to post-commit enqueue
    }
    activeTx.on('complete', () => {
      writeRow();
    });
    return;
  }

  queueMicrotask(writeRow);
}

export async function flushPendingOutboxWrites(): Promise<void> {
  if (pendingOutboxWrites.size === 0) return;
  await Promise.allSettled(Array.from(pendingOutboxWrites));
}

function shouldTrackTableMutation(
  tableName: SyncEntityTableName,
  transaction?: Transaction | null
): boolean {
  if (isOutboxSuppressedForContext(transaction)) return false;
  const session = getCloudAuthSession();
  if (!session?.token) return false;
  if (tableName === 'byocDocuments' && session.includeByoc === false) return false;
  return true;
}

function determineMutationOp(
  tableName: SyncEntityTableName,
  obj: Record<string, unknown>
): 'upsert' | 'revoke' {
  if (
    (tableName === 'reviewLogs' || tableName === 'mistakeLedger') &&
    typeof obj.revokedAt === 'number'
  ) {
    return 'revoke';
  }
  return 'upsert';
}

export function installSyncOutboxHooks(): void {
  if (hooksInstalled) return;
  hooksInstalled = true;

  for (const tableName of ALL_SYNC_TABLES) {
    const table = getDexieTable(tableName);

    const onCreating = (
      primKey: unknown,
      obj: Record<string, unknown>,
      transaction: Transaction
    ) => {
      if (!shouldTrackTableMutation(tableName, transaction)) return;
      const entityKey = extractEntityKey(tableName, primKey, obj);
      if (!entityKey) return;
      scheduleOutboxEnqueue(
        {
          entityTable: tableName,
          entityKey,
          op: determineMutationOp(tableName, obj),
          payloadJson: JSON.stringify(obj),
          createdAt: Date.now(),
        },
        transaction
      );
    };

    const onUpdating = (
      modifications: object,
      primKey: unknown,
      obj: Record<string, unknown>,
      transaction: Transaction
    ) => {
      if (isOutboxSuppressedForContext(transaction)) return;
      const modRecord = (modifications ?? {}) as Record<string, unknown>;
      let additionalMods: Record<string, unknown> | undefined;
      if (
        TABLES_WITH_UPDATED_AT.has(tableName) &&
        Object.keys(modRecord).length > 0 &&
        !Object.prototype.hasOwnProperty.call(modRecord, 'updatedAt')
      ) {
        const prevUpdatedAt = Number((obj as { updatedAt?: unknown })?.updatedAt || 0);
        const bumpedTs = Math.max(
          Date.now(),
          (Number.isFinite(prevUpdatedAt) ? prevUpdatedAt : 0) + 1
        );
        additionalMods = { updatedAt: bumpedTs };
      }

      if (!shouldTrackTableMutation(tableName, transaction)) {
        return additionalMods;
      }

      const effectiveMods = additionalMods ? { ...modRecord, ...additionalMods } : modRecord;
      const merged = applyModifications(obj, effectiveMods);
      const entityKey = extractEntityKey(tableName, primKey, merged);
      if (!entityKey) return additionalMods;
      scheduleOutboxEnqueue(
        {
          entityTable: tableName,
          entityKey,
          op: determineMutationOp(tableName, merged),
          payloadJson: JSON.stringify(merged),
          createdAt: Date.now(),
        },
        transaction
      );
      return additionalMods;
    };

    const onDeleting = (
      primKey: unknown,
      obj: Record<string, unknown>,
      transaction: Transaction
    ) => {
      if (!shouldTrackTableMutation(tableName, transaction)) return;
      const entityKey = extractEntityKey(tableName, primKey, obj);
      if (!entityKey) return;
      const nowTs = Date.now();
      const deletedAt = Math.max(nowTs, extractUpdatedAt(tableName, obj, 0) + 1);
      scheduleOutboxEnqueue(
        {
          entityTable: tableName,
          entityKey,
          op: 'delete',
          payloadJson: JSON.stringify({ ...(obj ?? {}), updatedAt: deletedAt }),
          createdAt: deletedAt,
        },
        transaction
      );
    };

    table.hook('creating', onCreating);
    table.hook('updating', onUpdating);
    table.hook('deleting', onDeleting);

    hookUnsubscribers.push(() => {
      table.hook('creating').unsubscribe(onCreating);
      table.hook('updating').unsubscribe(onUpdating);
      table.hook('deleting').unsubscribe(onDeleting);
    });
  }
}

async function parseSyncError(res: Response): Promise<CloudAuthError> {
  let code = `HTTP_${res.status}`;
  let message = `同步请求失败 (${res.status})`;
  try {
    const data = (await res.json()) as { error?: string; code?: string; message?: string };
    if (data && typeof data === 'object') {
      if (typeof data.code === 'string' && data.code) code = data.code;
      else if (typeof data.error === 'string' && data.error) code = data.error;
      if (typeof data.message === 'string' && data.message) message = data.message;
      else if (typeof data.error === 'string' && data.error) message = data.error;
    }
  } catch {
    // Fallback
  }
  return new CloudAuthError(res.status, code, message);
}

async function pushMutationBatches(
  deviceId: string,
  mutations: PushMutationItem[],
  opts?: CloudRequestOptions,
  onBatchAcked?: (batch: PushMutationItem[]) => Promise<void>
): Promise<{ pushed: number; accepted: number; skipped: number; serverSeq: number }> {
  let pushed = 0;
  let accepted = 0;
  let skipped = 0;
  let serverSeq = getCloudAuthSession()?.lastSyncSeq ?? 0;

  for (let i = 0; i < mutations.length; i += PUSH_BATCH_SIZE) {
    const batch = mutations.slice(i, i + PUSH_BATCH_SIZE);
    const res = await cloudAuthedFetch(
      '/api/v1/sync/push',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deviceId, mutations: batch }),
      },
      opts
    );
    if (!res.ok) {
      throw await parseSyncError(res);
    }
    const data = (await res.json()) as PushResponsePayload;
    pushed += batch.length;
    accepted += Number(data.accepted ?? 0);
    skipped += Number(data.skipped ?? 0);
    if (typeof data.serverSeq === 'number') {
      serverSeq = Math.max(serverSeq, data.serverSeq);
    }
    if (onBatchAcked) {
      await onBatchAcked(batch);
    }
  }

  return { pushed, accepted, skipped, serverSeq };
}

export async function pullAllRemoteChanges(
  sinceSeq: number,
  opts?: CloudRequestOptions
): Promise<{ changes: PullChangeItem[]; nextCursor: number; serverSeq: number }> {
  let cursor = Math.max(0, Math.floor(sinceSeq));
  let serverSeq = cursor;
  const allChanges: PullChangeItem[] = [];

  for (let page = 0; page < MAX_PULL_PAGES; page++) {
    const res = await cloudAuthedFetch(
      `/api/v1/sync/pull?sinceSeq=${cursor}&limit=${PULL_PAGE_LIMIT}`,
      { method: 'GET' },
      opts
    );
    if (!res.ok) {
      throw await parseSyncError(res);
    }
    const data = (await res.json()) as PullResponsePayload;
    const pageChanges = Array.isArray(data.changes) ? data.changes : [];
    allChanges.push(...pageChanges);

    const nextCursor =
      typeof data.nextCursor === 'number' && data.nextCursor >= cursor
        ? data.nextCursor
        : cursor;
    if (typeof data.serverSeq === 'number') {
      serverSeq = Math.max(serverSeq, data.serverSeq);
    }
    const progressed = nextCursor > cursor;
    cursor = nextCursor;
    if (!data.hasMore || !progressed) {
      break;
    }
  }

  return { changes: allChanges, nextCursor: cursor, serverSeq };
}

export async function applyRemoteChangesLocally(changes: readonly PullChangeItem[]): Promise<void> {
  if (changes.length === 0) return;

  const session = getCloudAuthSession();
  const includeByoc = session?.includeByoc !== false;
  const newlyMasteredV10Atoms: string[] = [];

  await runWithoutOutbox(async () => {
    await db.transaction(
      'rw',
      [
        db.profile,
        db.fsrsCards,
        db.reviewLogs,
        db.vocabScreening,
        db.dailyActivityShards,
        db.dailyActivity,
        db.itemProgress,
        db.atomProgress,
        db.mistakeLedger,
        db.writingDrafts,
        db.speakingTakes,
        db.audioBlobs,
        db.examAttempts,
        db.timeMachineSnapshots,
        db.byocDocuments,
        db.listeningItems,
      ],
      async () => {
        markTransactionSuppressed(Dexie.currentTransaction);
        const listeningMap = new Map(
          (await db.listeningItems.toArray()).map((item) => [item.itemId, item])
        );
        const affectedFsrsCardIds = new Set<string>();
        const affectedActivityDays = new Set<string>();

        // Sort so reviewLogs and fsrsCards both land before deterministic replay
        for (const change of changes) {
          try {
            if (!change || typeof change !== 'object') continue;
            if (!SYNC_TABLE_SET.has(change.entityTable)) continue;
            if (typeof change.entityKey !== 'string' || !change.entityKey) continue;
            const tableName = change.entityTable as SyncEntityTableName;
            if (tableName === 'byocDocuments' && !includeByoc) continue;

            const payload =
              change.payload && typeof change.payload === 'object' && !Array.isArray(change.payload)
                ? (change.payload as Record<string, unknown>)
                : null;

            if (change.op === 'delete') {
              if (tableName === 'profile') continue;
              const incomingDeleteTs = Number.isFinite(change.updatedAt) ? change.updatedAt : 0;
              if (tableName === 'dailyActivityShards') {
                const decoded = decodeShardEntityKey(change.entityKey);
                if (decoded) {
                  const localShard = await db.dailyActivityShards.get(decoded);
                  const localTs = localShard
                    ? extractUpdatedAt(
                        tableName,
                        localShard as unknown as Record<string, unknown>,
                        0
                      )
                    : 0;
                  if (!localShard || incomingDeleteTs >= localTs) {
                    await db.dailyActivityShards.delete(decoded);
                    affectedActivityDays.add(decoded[0]);
                  }
                }
              } else {
                const table = getDexieTable(tableName);
                const localRow = (await table.get(change.entityKey)) as
                  | Record<string, unknown>
                  | undefined;
                const localTs = localRow ? extractUpdatedAt(tableName, localRow, 0) : 0;
                if (!localRow || incomingDeleteTs >= localTs) {
                  await table.delete(change.entityKey);
                }
              }
              continue;
            }

            if (!payload) continue;

            switch (tableName) {
              case 'profile': {
                const inc = payload as unknown as UserProfileRecord;
                const cur = await db.profile.get('singleton');
                const incTs = inc.updatedAt ?? change.updatedAt ?? 0;
                const locTs = cur?.updatedAt ?? 0;
                if (!Number.isFinite(incTs)) break;
                if (!cur || incTs > locTs) {
                  const merged = hydrateProfileV9Defaults(
                    {
                      ...(cur || {}),
                      ...inc,
                      id: 'singleton',
                      userId: session?.user.userId ?? inc.userId ?? cur?.userId,
                      deviceId: cur?.deviceId || inc.deviceId,
                      importedPacks: cur?.importedPacks?.length
                        ? cur.importedPacks
                        : inc.importedPacks || [],
                      streakDays: inc.streakDays ?? cur?.streakDays ?? 0,
                      updatedAt: Math.max(incTs, locTs),
                    },
                    incTs || Date.now()
                  );
                  const parsed = UserProfileRecordSchema.safeParse(merged);
                  if (!parsed.success) {
                    console.warn(
                      '[syncEngine] Skipping malformed remote profile row',
                      parsed.error.issues
                    );
                    break;
                  }
                  await db.profile.put(parsed.data);
                  setCachedTtsSourceMode(parsed.data.ttsSourceMode || 'auto');
                } else if (cur && session?.user.userId && cur.userId !== session.user.userId) {
                  await db.profile.put({
                    ...cur,
                    userId: session.user.userId,
                  });
                }
                break;
              }

              case 'reviewLogs': {
                const inc = payload as unknown as ReviewLogRecord;
                if (typeof inc.eventId !== 'string' || !inc.eventId) break;
                const ex = await db.reviewLogs.get(inc.eventId);
                const incomingRevokedAt =
                  typeof inc.revokedAt === 'number'
                    ? inc.revokedAt
                    : typeof change.revokedAt === 'number'
                      ? change.revokedAt
                      : undefined;
                const preservedRevokedAt = ex?.revokedAt ?? incomingRevokedAt;

                if (!ex) {
                  const candidate = {
                    ...inc,
                    ...(preservedRevokedAt !== undefined ? { revokedAt: preservedRevokedAt } : {}),
                    synced: 1 as const,
                  };
                  const parsed = ReviewLogRecordSchema.safeParse(candidate);
                  if (!parsed.success) {
                    console.warn('[syncEngine] Skipping malformed remote reviewLogs row', inc.eventId);
                    break;
                  }
                  await db.reviewLogs.put(parsed.data);
                } else if (preservedRevokedAt !== ex.revokedAt || ex.synced !== 1) {
                  await db.reviewLogs.put({
                    ...ex,
                    ...(preservedRevokedAt !== undefined ? { revokedAt: preservedRevokedAt } : {}),
                    synced: 1,
                  });
                }
                if (typeof inc.cardId === 'string' && inc.cardId) {
                  affectedFsrsCardIds.add(inc.cardId);
                }
                break;
              }

              case 'mistakeLedger': {
                const inc = payload as unknown as MistakeEventRecord;
                if (typeof inc.eventId !== 'string' || !inc.eventId) break;
                const ex = await db.mistakeLedger.get(inc.eventId);
                const incomingRevokedAt =
                  typeof inc.revokedAt === 'number'
                    ? inc.revokedAt
                    : typeof change.revokedAt === 'number'
                      ? change.revokedAt
                      : undefined;
                const preservedRevokedAt = ex?.revokedAt ?? incomingRevokedAt;

                if (!ex) {
                  const candidate = {
                    ...inc,
                    ...(preservedRevokedAt !== undefined ? { revokedAt: preservedRevokedAt } : {}),
                    synced: 1 as const,
                  };
                  const parsed = MistakeEventRecordSchema.safeParse(candidate);
                  if (!parsed.success) {
                    console.warn(
                      '[syncEngine] Skipping malformed remote mistakeLedger row',
                      inc.eventId
                    );
                    break;
                  }
                  await db.mistakeLedger.put(parsed.data);
                } else if (preservedRevokedAt !== ex.revokedAt || ex.synced !== 1) {
                  await db.mistakeLedger.put({
                    ...ex,
                    ...(preservedRevokedAt !== undefined ? { revokedAt: preservedRevokedAt } : {}),
                    synced: 1,
                  });
                }
                break;
              }

              case 'fsrsCards': {
                const inc = payload as unknown as FsrsCardRecord;
                if (typeof inc.cardId !== 'string' || !inc.cardId) break;
                if (!inc.snapshot || typeof inc.snapshot !== 'object') {
                  console.warn('[syncEngine] Skipping malformed remote fsrsCards snapshot', inc.cardId);
                  break;
                }
                const ex = await db.fsrsCards.get(inc.cardId);
                const incTs = inc.updatedAt ?? change.updatedAt ?? inc.last_review ?? 0;
                const locTs = ex ? (ex.updatedAt ?? ex.last_review ?? 0) : -1;
                if (!ex || incTs > locTs) {
                  const { snapshot: cleanSnap } = repairCardSnapshotCloze(
                    inc.snapshot,
                    listeningMap.get(inc.itemId)
                  );
                  const candidate = {
                    ...inc,
                    headword:
                      inc.headword || normalizeFsrsHeadword(cleanSnap.word, cleanSnap.answers?.[0]),
                    updatedAt: incTs || Date.now(),
                    snapshot: cleanSnap,
                  };
                  const parsed = FsrsCardRecordSchema.safeParse(candidate);
                  if (!parsed.success) {
                    console.warn('[syncEngine] Skipping malformed remote fsrsCards row', inc.cardId);
                    break;
                  }
                  await db.fsrsCards.put(parsed.data);
                }
                affectedFsrsCardIds.add(inc.cardId);
                break;
              }

              case 'dailyActivityShards': {
                const inc = payload as unknown as DailyActivityShardRecord;
                const decoded = decodeShardEntityKey(change.entityKey);
                const dayKey =
                  typeof inc.dayKey === 'string' && inc.dayKey ? inc.dayKey : decoded?.[0];
                const deviceId =
                  typeof inc.deviceId === 'string' && inc.deviceId ? inc.deviceId : decoded?.[1];
                if (!dayKey || !deviceId) break;

                const ex = await db.dailyActivityShards.get([dayKey, deviceId]);
                const candidate = !ex
                  ? {
                      dayKey,
                      deviceId,
                      reviewsCount: Number(inc.reviewsCount ?? 0),
                      listeningCount: Number(inc.listeningCount ?? 0),
                      readingCount: Number(inc.readingCount ?? 0),
                      outputCount: Number(inc.outputCount ?? 0),
                      completedSteps: Array.isArray(inc.completedSteps)
                        ? Array.from(
                            new Set(inc.completedSteps.filter((s): s is string => typeof s === 'string'))
                          )
                        : [],
                      updatedAt: inc.updatedAt ?? change.updatedAt ?? Date.now(),
                    }
                  : {
                      dayKey,
                      deviceId,
                      reviewsCount: Math.max(ex.reviewsCount, Number(inc.reviewsCount ?? 0)),
                      listeningCount: Math.max(ex.listeningCount, Number(inc.listeningCount ?? 0)),
                      readingCount: Math.max(ex.readingCount, Number(inc.readingCount ?? 0)),
                      outputCount: Math.max(ex.outputCount, Number(inc.outputCount ?? 0)),
                      completedSteps: Array.from(
                        new Set([
                          ...(ex.completedSteps || []),
                          ...(Array.isArray(inc.completedSteps)
                            ? inc.completedSteps.filter((s): s is string => typeof s === 'string')
                            : []),
                        ])
                      ),
                      updatedAt: Math.max(ex.updatedAt ?? 0, inc.updatedAt ?? change.updatedAt ?? 0),
                    };
                const parsed = DailyActivityShardRecordSchema.safeParse(candidate);
                if (!parsed.success) {
                  console.warn(
                    '[syncEngine] Skipping malformed remote dailyActivityShards row',
                    change.entityKey
                  );
                  break;
                }
                await db.dailyActivityShards.put(parsed.data);
                affectedActivityDays.add(dayKey);
                break;
              }

              case 'speakingTakes': {
                const inc = payload as unknown as SpeakingTakeRecord;
                if (typeof inc.takeId !== 'string' || !inc.takeId) break;
                const mediaId =
                  typeof inc.mediaId === 'string' && inc.mediaId ? inc.mediaId : inc.takeId;
                const localHasBlob = Boolean(await db.audioBlobs.get(mediaId));
                const localTake = await db.speakingTakes.get(inc.takeId);
                const incTs = inc.updatedAt ?? change.updatedAt ?? inc.recordedAt ?? 0;
                const locTs = localTake ? (localTake.updatedAt ?? localTake.recordedAt ?? 0) : -1;

                if (!localTake || incTs > locTs) {
                  const candidate = {
                    ...inc,
                    mediaId,
                    hasLocalBlob: localHasBlob,
                    remoteAudioKey: inc.remoteAudioKey || localTake?.remoteAudioKey,
                    vadMetrics: inc.vadMetrics ?? localTake?.vadMetrics,
                    lastReview: inc.lastReview ?? localTake?.lastReview,
                    updatedAt: incTs || Date.now(),
                  };
                  const parsed = SpeakingTakeRecordSchema.safeParse(candidate);
                  if (!parsed.success) {
                    console.warn(
                      '[syncEngine] Skipping malformed remote speakingTakes row',
                      inc.takeId
                    );
                    break;
                  }
                  await db.speakingTakes.put(parsed.data);
                } else {
                  const nextRemoteKey = localTake.remoteAudioKey || inc.remoteAudioKey;
                  const nextVad = localTake.vadMetrics ?? inc.vadMetrics;
                  const nextReview = localTake.lastReview ?? inc.lastReview;
                  if (
                    nextRemoteKey !== localTake.remoteAudioKey ||
                    nextVad !== localTake.vadMetrics ||
                    nextReview !== localTake.lastReview ||
                    localTake.hasLocalBlob !== localHasBlob
                  ) {
                    const candidate = {
                      ...localTake,
                      hasLocalBlob: localHasBlob,
                      remoteAudioKey: nextRemoteKey,
                      vadMetrics: nextVad,
                      lastReview: nextReview,
                    };
                    const parsed = SpeakingTakeRecordSchema.safeParse(candidate);
                    if (parsed.success) {
                      await db.speakingTakes.put(parsed.data);
                    }
                  }
                }
                break;
              }

              case 'itemProgress': {
                const inc = payload as unknown as ItemProgressRecord;
                if (typeof inc.itemId !== 'string' || !inc.itemId) break;
                const ex = await db.itemProgress.get(inc.itemId);
                const incTs = inc.updatedAt ?? change.updatedAt ?? 0;
                const locTs = ex?.updatedAt ?? -1;
                if (!ex || incTs > locTs) {
                  const parsed = ItemProgressRecordSchema.safeParse({ ...inc, updatedAt: incTs });
                  if (!parsed.success) {
                    console.warn(
                      '[syncEngine] Skipping malformed remote itemProgress row',
                      inc.itemId
                    );
                    break;
                  }
                  await db.itemProgress.put(parsed.data);
                }
                break;
              }

              case 'atomProgress': {
                const inc = payload as unknown as AtomProgressRecord;
                if (typeof inc.atomId !== 'string' || !inc.atomId) break;
                const ex = await db.atomProgress.get(inc.atomId);
                const incTs = inc.updatedAt ?? inc.lastPracticedAt ?? change.updatedAt ?? 0;
                const parsed = AtomProgressRecordSchema.safeParse({ ...inc, updatedAt: incTs });
                if (!parsed.success) {
                  console.warn(
                    '[syncEngine] Skipping malformed remote atomProgress row',
                    inc.atomId
                  );
                  break;
                }
                const merged = mergeAtomProgress(ex, parsed.data);
                if (merged.shouldWrite) {
                  await db.atomProgress.put(merged.record);
                }
                if (
                  merged.newlyMastered &&
                  (merged.record.completedStagesMask ?? 0) === 0b1111
                ) {
                  newlyMasteredV10Atoms.push(merged.record.atomId);
                }
                break;
              }

              case 'vocabScreening': {
                const inc = payload as unknown as VocabScreeningRecord;
                if (typeof inc.itemId !== 'string' || !inc.itemId) break;
                const ex = await db.vocabScreening.get(inc.itemId);
                const incTs = inc.updatedAt ?? change.updatedAt ?? 0;
                const locTs = ex?.updatedAt ?? -1;
                if (!ex || incTs > locTs) {
                  const parsed = VocabScreeningRecordSchema.safeParse({ ...inc, updatedAt: incTs });
                  if (!parsed.success) {
                    console.warn(
                      '[syncEngine] Skipping malformed remote vocabScreening row',
                      inc.itemId
                    );
                    break;
                  }
                  await db.vocabScreening.put(parsed.data);
                }
                break;
              }

              case 'writingDrafts': {
                const inc = payload as unknown as WritingDraftRecord;
                if (typeof inc.draftId !== 'string' || !inc.draftId) break;
                const ex = await db.writingDrafts.get(inc.draftId);
                const incTs = inc.updatedAt ?? change.updatedAt ?? 0;
                const locTs = ex?.updatedAt ?? -1;
                if (!ex || incTs > locTs) {
                  const parsed = WritingDraftRecordSchema.safeParse({ ...inc, updatedAt: incTs });
                  if (!parsed.success) {
                    console.warn(
                      '[syncEngine] Skipping malformed remote writingDrafts row',
                      inc.draftId
                    );
                    break;
                  }
                  await db.writingDrafts.put(parsed.data);
                }
                break;
              }

              case 'examAttempts': {
                const inc = payload as unknown as ExamAttemptRecord;
                if (typeof inc.attemptId !== 'string' || !inc.attemptId) break;
                const ex = await db.examAttempts.get(inc.attemptId);
                const incTs = inc.updatedAt ?? change.updatedAt ?? inc.createdAt ?? 0;
                const locTs = ex ? (ex.updatedAt ?? ex.createdAt ?? 0) : -1;
                if (!ex || incTs > locTs) {
                  const parsed = ExamAttemptRecordSchema.safeParse({ ...inc, updatedAt: incTs });
                  if (!parsed.success) {
                    console.warn(
                      '[syncEngine] Skipping malformed remote examAttempts row',
                      inc.attemptId
                    );
                    break;
                  }
                  await db.examAttempts.put(parsed.data);
                }
                break;
              }

              case 'timeMachineSnapshots': {
                const inc = payload as unknown as TimeMachineSnapshotRecord;
                if (typeof inc.snapshotId !== 'string' || !inc.snapshotId) break;
                const ex = await db.timeMachineSnapshots.get(inc.snapshotId);
                const incTs = inc.createdAt ?? change.updatedAt ?? 0;
                const locTs = ex?.createdAt ?? -1;
                if (!ex || incTs > locTs) {
                  const parsed = TimeMachineSnapshotRecordSchema.safeParse(inc);
                  if (!parsed.success) {
                    console.warn(
                      '[syncEngine] Skipping malformed remote timeMachineSnapshots row',
                      inc.snapshotId
                    );
                    break;
                  }
                  await db.timeMachineSnapshots.put(parsed.data);
                }
                break;
              }

              case 'byocDocuments': {
                const inc = payload as unknown as ByocDocumentRecord;
                if (typeof inc.docId !== 'string' || !inc.docId) break;
                const ex = await db.byocDocuments.get(inc.docId);
                const incTs = inc.updatedAt ?? change.updatedAt ?? inc.createdAt ?? 0;
                const locTs = ex ? (ex.updatedAt ?? ex.createdAt ?? 0) : -1;
                if (!ex || incTs > locTs) {
                  const parsed = ByocDocumentRecordSchema.safeParse({ ...inc, updatedAt: incTs });
                  if (!parsed.success) {
                    console.warn(
                      '[syncEngine] Skipping malformed remote byocDocuments row',
                      inc.docId
                    );
                    break;
                  }
                  await db.byocDocuments.put(parsed.data);
                }
                break;
              }
            }
          } catch (err) {
            console.warn(
              '[syncEngine] Isolated error applying remote change',
              change?.entityTable,
              change?.entityKey,
              err
            );
          }
        }

        // Deterministic FSRS Replay Convergence for every card touched by reviewLogs or fsrsCards
        for (const cardId of affectedFsrsCardIds) {
          const card = await db.fsrsCards.get(cardId);
          if (!card) continue;
          const allLogs = await db.reviewLogs.where('cardId').equals(cardId).toArray();
          if (allLogs.length === 0) continue;

          const scheduledLogs = allLogs.filter((l) => !l.practiceOnly && !l.revokedAt);
          const maxLogTs = allLogs.reduce(
            (max, l) => Math.max(max, l.revokedAt ?? l.clientTs),
            0
          );

          if (scheduledLogs.length > 0) {
            const replayed = replayCardFromLogs(card, allLogs);
            await db.fsrsCards.put({
              ...replayed,
              updatedAt: Math.max(card.updatedAt ?? 0, replayed.last_review ?? 0, maxLogTs),
            });
          } else if (allLogs.some((l) => !l.practiceOnly && Boolean(l.revokedAt))) {
            await db.fsrsCards.put({
              ...card,
              due: maxLogTs > 0 ? Math.min(card.due, maxLogTs) : card.due,
              state: 0,
              reps: 0,
              lapses: 0,
              stability: 0,
              difficulty: 0,
              elapsed_days: 0,
              scheduled_days: 0,
              learning_steps: 0,
              last_review: undefined,
              updatedAt: Math.max(card.updatedAt ?? 0, maxLogTs),
            });
          }
        }

        // Refresh local dailyActivity summary rows for every modified dayKey
        for (const dayKey of affectedActivityDays) {
          const allDayShards = await db.dailyActivityShards
            .where('dayKey')
            .equals(dayKey)
            .toArray();
          await db.dailyActivity.put(aggregateDailyActivityForDay(dayKey, allDayShards));
        }
      }
    );
  });

  for (const id of newlyMasteredV10Atoms) {
    void ensureMasteryRuleVariantsForAtom(id);
  }
}

async function clearLocalUserTablesForAccountSwitch(
  nextUserId: string,
  localProfile: UserProfileRecord
): Promise<void> {
  await runWithoutOutbox(async () => {
    await db.transaction(
      'rw',
      [
        db.profile,
        db.fsrsCards,
        db.reviewLogs,
        db.vocabScreening,
        db.dailyActivityShards,
        db.dailyActivity,
        db.itemProgress,
        db.atomProgress,
        db.mistakeLedger,
        db.writingDrafts,
        db.speakingTakes,
        db.audioBlobs,
        db.examAttempts,
        db.timeMachineSnapshots,
        db.byocDocuments,
        db.studyPlans,
        db.syncOutbox,
      ],
      async () => {
        markTransactionSuppressed(Dexie.currentTransaction);
        await Promise.all([
          db.fsrsCards.clear(),
          db.reviewLogs.clear(),
          db.vocabScreening.clear(),
          db.dailyActivityShards.clear(),
          db.dailyActivity.clear(),
          db.itemProgress.clear(),
          db.atomProgress.clear(),
          db.mistakeLedger.clear(),
          db.writingDrafts.clear(),
          db.speakingTakes.clear(),
          db.audioBlobs.clear(),
          db.examAttempts.clear(),
          db.timeMachineSnapshots.clear(),
          db.byocDocuments.clear(),
          db.studyPlans.clear(),
        ]);
        await db.syncOutbox.clear();

        const freshProfile = hydrateProfileV9Defaults({
          userId: nextUserId,
          deviceId: localProfile.deviceId,
          importedPacks: localProfile.importedPacks || [],
          updatedAt: 0,
        });
        await db.profile.put(freshProfile);
      }
    );
  });
}

async function runClaimAndInitialSyncInternal(opts?: SyncRunOptions): Promise<SyncRunResult> {
  const session = getCloudAuthSession();
  if (!session?.token) {
    throw new CloudAuthError(401, 'NOT_LOGGED_IN', '请先登录云同步账号');
  }

  installSyncOutboxHooks();
  await flushPendingOutboxWrites();

  const localProfile = await ensureDefaultProfileV8();
  const deviceId = localProfile.deviceId || 'unknown-device';

  // Cross-account contamination guard: ONLY claim & upload local history when local profile is
  // unclaimed (empty / 'local_default' / 'local-*') or already belongs to the same cloud userId.
  const prevBoundUserId = (localProfile.userId || '').trim();
  const isUnclaimedLocal =
    !prevBoundUserId ||
    prevBoundUserId === 'local_default' ||
    prevBoundUserId === 'local-anon' ||
    prevBoundUserId.startsWith('local_') ||
    prevBoundUserId.startsWith('local-');
  const isCrossAccountSwitch =
    !isUnclaimedLocal && prevBoundUserId !== session.user.userId;

  let pushRes = { pushed: 0, accepted: 0, skipped: 0, serverSeq: 0 };
  let preExistingSeqs: number[] = [];

  if (isCrossAccountSwitch) {
    await clearLocalUserTablesForAccountSwitch(session.user.userId, localProfile);
  } else {
    const existingOutbox = await db.syncOutbox.orderBy('seq').toArray();
    preExistingSeqs = existingOutbox
      .map((r) => r.seq)
      .filter((s): s is number => typeof s === 'number');

    const activeTables = getActiveSyncTables(session.includeByoc);
    const activeSet = new Set<string>(activeTables);
    const mutationByCompositeKey = new Map<string, PushMutationItem>();
    const now = Date.now();

    for (const tableName of activeTables) {
      const rows = (await getDexieTable(tableName).toArray()) as Array<Record<string, unknown>>;
      for (const rawRow of rows) {
        const row =
          tableName === 'profile'
            ? { ...rawRow, userId: session.user.userId }
            : rawRow;
        const entityKey = extractEntityKey(tableName, undefined, row);
        if (!entityKey) continue;
        const updatedAt = extractUpdatedAt(tableName, row, now);
        const op = determineMutationOp(tableName, row);
        const revokedAt =
          op === 'revoke' && typeof row.revokedAt === 'number' ? row.revokedAt : undefined;
        mutationByCompositeKey.set(`${tableName}::${entityKey}`, {
          mutationId: `claim:${deviceId}:${tableName}:${entityKey}:${updatedAt}`,
          entityTable: tableName,
          entityKey,
          op,
          payload: row,
          updatedAt,
          ...(revokedAt !== undefined ? { revokedAt } : {}),
        });
      }
    }

    // Preserve pending outbox delete / revoke tombstones before clearing preExistingSeqs
    const latestOutboxByKey = new Map<string, SyncOutboxRecord>();
    for (const outboxRow of existingOutbox) {
      if (!activeSet.has(outboxRow.entityTable)) continue;
      latestOutboxByKey.set(`${outboxRow.entityTable}::${outboxRow.entityKey}`, outboxRow);
    }

    for (const [compositeKey, outboxRow] of latestOutboxByKey.entries()) {
      if (outboxRow.op !== 'delete' && outboxRow.op !== 'revoke') continue;
      const tableName = outboxRow.entityTable as SyncEntityTableName;
      let parsedPayload: Record<string, unknown> = {};
      if (outboxRow.payloadJson) {
        try {
          const parsed = JSON.parse(outboxRow.payloadJson);
          if (parsed && typeof parsed === 'object') {
            parsedPayload = parsed as Record<string, unknown>;
          }
        } catch {
          parsedPayload = {};
        }
      }

      if (outboxRow.op === 'delete') {
        const deleteTs = Math.max(
          outboxRow.createdAt,
          extractUpdatedAt(tableName, parsedPayload, outboxRow.createdAt) + 1
        );
        const liveMut = mutationByCompositeKey.get(compositeKey);
        if (!liveMut || deleteTs > liveMut.updatedAt) {
          mutationByCompositeKey.set(compositeKey, {
            mutationId: `claim:${deviceId}:${tableName}:${outboxRow.entityKey}:del:${outboxRow.seq ?? deleteTs}`,
            entityTable: tableName,
            entityKey: outboxRow.entityKey,
            op: 'delete',
            payload: parsedPayload,
            updatedAt: deleteTs,
          });
        }
      } else {
        const liveMut = mutationByCompositeKey.get(compositeKey);
        if (!liveMut || liveMut.op !== 'revoke') {
          const revokeTs =
            typeof parsedPayload.revokedAt === 'number'
              ? parsedPayload.revokedAt
              : outboxRow.createdAt;
          const updatedAt = Math.max(
            extractUpdatedAt(tableName, parsedPayload, outboxRow.createdAt),
            revokeTs
          );
          mutationByCompositeKey.set(compositeKey, {
            mutationId: `claim:${deviceId}:${tableName}:${outboxRow.entityKey}:rev:${outboxRow.seq ?? updatedAt}`,
            entityTable: tableName,
            entityKey: outboxRow.entityKey,
            op: 'revoke',
            payload: parsedPayload,
            updatedAt,
            revokedAt: revokeTs,
          });
        }
      }
    }

    const mutations = Array.from(mutationByCompositeKey.values());
    pushRes = await pushMutationBatches(deviceId, mutations, opts);
  }

  const pullRes = await pullAllRemoteChanges(0, opts);
  await applyRemoteChangesLocally(pullRes.changes);

  const ensuredProf = await ensureDefaultProfileV8();
  if (ensuredProf.userId !== session.user.userId) {
    await runWithoutOutbox(async () => {
      await db.transaction('rw', [db.profile], async () => {
        markTransactionSuppressed(Dexie.currentTransaction);
        const prof = await db.profile.get('singleton');
        if (prof && prof.userId !== session.user.userId) {
          await db.profile.put({ ...prof, userId: session.user.userId });
        }
      });
    });
  }

  if (preExistingSeqs.length > 0) {
    await db.syncOutbox.bulkDelete(preExistingSeqs);
  }

  const finalSeq = Math.max(pushRes.serverSeq, pullRes.nextCursor, pullRes.serverSeq);
  updateCloudAuthSession({
    lastSyncSeq: pullRes.nextCursor,
    lastSyncedAt: Date.now(),
    user: {
      ...session.user,
      syncSeq: finalSeq,
    },
  });

  return {
    pushed: pushRes.pushed,
    accepted: pushRes.accepted,
    skipped: pushRes.skipped,
    pulled: pullRes.changes.length,
    serverSeq: pullRes.nextCursor,
    ...(isCrossAccountSwitch ? { switchedAccountCleared: true } : {}),
  };
}

async function runSyncNowInternal(opts?: SyncRunOptions): Promise<SyncRunResult> {
  const session = getCloudAuthSession();
  if (!session?.token) {
    throw new CloudAuthError(401, 'NOT_LOGGED_IN', '请先登录云同步账号');
  }

  const existingLocalProfile = await db.profile.get('singleton');
  if (
    !existingLocalProfile?.userId ||
    existingLocalProfile.userId === 'local_default' ||
    existingLocalProfile.userId !== session.user.userId
  ) {
    return await runClaimAndInitialSyncInternal(opts);
  }

  installSyncOutboxHooks();
  await flushPendingOutboxWrites();

  const localProfile = await ensureDefaultProfileV8();
  const deviceId = localProfile.deviceId || 'unknown-device';
  const activeSet = new Set<string>(getActiveSyncTables(session.includeByoc));

  // Step 1: Drain db.syncOutbox deduplicating by [entityTable, entityKey], keeping latest row + all covered seqs
  const outboxRows = (await db.syncOutbox.orderBy('seq').toArray()).filter((r) =>
    activeSet.has(r.entityTable)
  );

  const dedupMap = new Map<
    string,
    { latest: SyncOutboxRecord; seqs: number[]; mutation: PushMutationItem }
  >();

  for (const row of outboxRows) {
    if (typeof row.seq !== 'number') continue;
    const tableName = row.entityTable as SyncEntityTableName;
    const compositeKey = `${tableName}::${row.entityKey}`;
    let parsedPayload: Record<string, unknown> = {};
    if (row.payloadJson) {
      try {
        const parsed = JSON.parse(row.payloadJson);
        if (parsed && typeof parsed === 'object') {
          parsedPayload = parsed as Record<string, unknown>;
        }
      } catch {
        parsedPayload = {};
      }
    }
    const updatedAt =
      row.op === 'delete'
        ? Math.max(row.createdAt, extractUpdatedAt(tableName, parsedPayload, row.createdAt) + 1)
        : extractUpdatedAt(tableName, parsedPayload, row.createdAt);
    const revokedAt =
      row.op === 'revoke' && typeof parsedPayload.revokedAt === 'number'
        ? parsedPayload.revokedAt
        : undefined;
    const mutation: PushMutationItem = {
      mutationId: `outbox:${deviceId}:${row.seq}:${row.createdAt}`,
      entityTable: tableName,
      entityKey: row.entityKey,
      op: row.op,
      payload: parsedPayload,
      updatedAt,
      ...(revokedAt !== undefined ? { revokedAt } : {}),
    };

    const existing = dedupMap.get(compositeKey);
    if (!existing) {
      dedupMap.set(compositeKey, { latest: row, seqs: [row.seq], mutation });
    } else {
      existing.seqs.push(row.seq);
      existing.latest = row;
      existing.mutation = mutation;
    }
  }

  const dedupEntries = Array.from(dedupMap.values());
  const seqsByMutationId = new Map<string, number[]>();
  const mutationsToPush: PushMutationItem[] = [];
  for (const entry of dedupEntries) {
    seqsByMutationId.set(entry.mutation.mutationId, entry.seqs);
    mutationsToPush.push(entry.mutation);
  }

  const pushRes = await pushMutationBatches(deviceId, mutationsToPush, opts, async (ackedBatch) => {
    const ackedSeqs: number[] = [];
    for (const m of ackedBatch) {
      const seqs = seqsByMutationId.get(m.mutationId);
      if (seqs) ackedSeqs.push(...seqs);
    }
    if (ackedSeqs.length > 0) {
      await db.syncOutbox.bulkDelete(ackedSeqs);
    }
  });

  // Step 2: Pull delta since session.lastSyncSeq
  const currentSession = getCloudAuthSession() ?? session;
  const pullRes = await pullAllRemoteChanges(currentSession.lastSyncSeq, opts);

  // Step 3: Apply pulled remote changes locally with convergence rules
  await applyRemoteChangesLocally(pullRes.changes);

  // Step 4: Save cursor & timestamp
  const finalCursor = Math.max(currentSession.lastSyncSeq, pullRes.nextCursor);
  updateCloudAuthSession({
    lastSyncSeq: finalCursor,
    lastSyncedAt: Date.now(),
    user: {
      ...currentSession.user,
      syncSeq: Math.max(currentSession.user.syncSeq, pushRes.serverSeq, pullRes.serverSeq, finalCursor),
    },
  });

  return {
    pushed: pushRes.pushed,
    accepted: pushRes.accepted,
    skipped: pushRes.skipped,
    pulled: pullRes.changes.length,
    serverSeq: finalCursor,
  };
}

export function claimAndInitialSync(opts?: SyncRunOptions): Promise<SyncRunResult> {
  const prev = inflightSync;
  lastSyncError = null;
  let succeeded = false;
  const run: Promise<SyncRunResult> = (prev ? prev.catch(() => {}) : Promise.resolve())
    .then(() => runClaimAndInitialSyncInternal(opts))
    .then((res) => {
      succeeded = true;
      return res;
    })
    .catch((err) => {
      lastSyncError = err instanceof Error ? err.message : String(err);
      throw err;
    })
    .finally(() => {
      const isLatest = inflightSync === run;
      if (isLatest) {
        inflightSync = null;
      }
      emitSyncStatus();
      if (isLatest && succeeded && !opts?.skipMediaSync && isCloudLoggedIn()) {
        void uploadPendingAudioBlobs({
          apiBaseUrl: opts?.apiBaseUrl,
          fetchImpl: opts?.fetchImpl,
          skipPushAfterUpload: false,
        }).catch(() => {
          // Non-blocking R2 audio roaming
        });
      }
    });
  inflightSync = run;
  emitSyncStatus();
  return run;
}

export function syncNow(opts?: SyncRunOptions): Promise<SyncRunResult> {
  if (inflightSync) return inflightSync;
  lastSyncError = null;
  let succeeded = false;
  const run: Promise<SyncRunResult> = runSyncNowInternal(opts)
    .then((res) => {
      succeeded = true;
      return res;
    })
    .catch((err) => {
      lastSyncError = err instanceof Error ? err.message : String(err);
      throw err;
    })
    .finally(() => {
      const isLatest = inflightSync === run;
      if (isLatest) {
        inflightSync = null;
      }
      emitSyncStatus();
      if (isLatest && succeeded && !opts?.skipMediaSync && isCloudLoggedIn()) {
        void uploadPendingAudioBlobs({
          apiBaseUrl: opts?.apiBaseUrl,
          fetchImpl: opts?.fetchImpl,
          skipPushAfterUpload: false,
        }).catch(() => {
          // Non-blocking background R2 audio roaming
        });
      }
    });
  inflightSync = run;
  emitSyncStatus();
  return run;
}

function scheduleDebouncedSync(): void {
  if (debouncedSyncTimer !== null) {
    clearTimeout(debouncedSyncTimer);
  }
  debouncedSyncTimer = setTimeout(() => {
    debouncedSyncTimer = null;
    if (!autoSyncActive || !isCloudLoggedIn()) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    void syncNow().catch(() => {
      // Non-blocking background sync
    });
  }, 2500);
}

export function startAutoSyncLifecycle(): () => void {
  installSyncOutboxHooks();
  if (autoSyncActive && autoSyncCleanup) {
    return autoSyncCleanup;
  }
  autoSyncActive = true;

  const triggerSync = () => {
    if (!isCloudLoggedIn()) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    void syncNow().catch(() => {
      // Non-blocking background sync
    });
  };

  const onOnline = () => triggerSync();
  const onVisibility = () => {
    if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
      triggerSync();
    }
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('online', onOnline);
  }
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', onVisibility);
  }

  autoSyncCleanup = () => {
    autoSyncActive = false;
    if (debouncedSyncTimer !== null) {
      clearTimeout(debouncedSyncTimer);
      debouncedSyncTimer = null;
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('online', onOnline);
    }
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', onVisibility);
    }
    autoSyncCleanup = null;
  };

  return autoSyncCleanup;
}

export function stopAutoSyncLifecycle(): void {
  autoSyncCleanup?.();
}

export function resetSyncEngineForTests(): void {
  stopAutoSyncLifecycle();
  while (hookUnsubscribers.length > 0) {
    const unsub = hookUnsubscribers.pop();
    try {
      unsub?.();
    } catch {
      // Ignore
    }
  }
  hooksInstalled = false;
  syncOutboxSuppressionDepth = 0;
  inflightSync = null;
  lastSyncError = null;
  pendingOutboxWrites.clear();
  emitSyncStatus();
}

registerSyncLogoutHook(() => {
  stopAutoSyncLifecycle();
  inflightSync = null;
  lastSyncError = null;
  emitSyncStatus();
});
