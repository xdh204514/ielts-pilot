// Local Node 22+ test harness emulating Cloudflare D1 (via node:sqlite DatabaseSync),
// Cloudflare R2 (with Range / 206 support), Cloudflare Edge Cache (`caches.default`),
// and a local Pages Functions router (`createMockV1Fetch`).

import { readdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

// @ts-expect-error Cloudflare Pages Function JS module
import * as adminUsageHandler from '../../functions/api/v1/admin/usage.js';
// @ts-expect-error Cloudflare Pages Function JS module
import * as authLoginHandler from '../../functions/api/v1/auth/login.js';
// @ts-expect-error Cloudflare Pages Function JS module
import * as authMeHandler from '../../functions/api/v1/auth/me.js';
// @ts-expect-error Cloudflare Pages Function JS module
import * as authRecoverHandler from '../../functions/api/v1/auth/recover-password.js';
// @ts-expect-error Cloudflare Pages Function JS module
import * as authRegisterHandler from '../../functions/api/v1/auth/register.js';
// @ts-expect-error Cloudflare Pages Function JS module
import * as mediaHandler from '../../functions/api/v1/media/[mediaId].js';
// @ts-expect-error Cloudflare Pages Function JS module
import * as syncPullHandler from '../../functions/api/v1/sync/pull.js';
// @ts-expect-error Cloudflare Pages Function JS module
import * as syncPushHandler from '../../functions/api/v1/sync/push.js';
// @ts-expect-error Cloudflare Pages Function JS module
import * as aiSentenceEvalHandler from '../../functions/api/v1/ai/sentence-eval.js';
// @ts-expect-error Cloudflare Pages Function JS module
import * as aiSpeakingEvalHandler from '../../functions/api/v1/ai/speaking-eval.js';
// @ts-expect-error Cloudflare Pages Function JS module
import * as aiSplitExamNotesHandler from '../../functions/api/v1/ai/split-exam-notes.js';
// @ts-expect-error Cloudflare Pages Function JS module
import * as aiTutorHandler from '../../functions/api/v1/ai/tutor.js';
// @ts-expect-error Cloudflare Pages Function JS module
import * as aiWordContextHandler from '../../functions/api/v1/ai/word-context.js';
// @ts-expect-error Cloudflare Pages Function JS module
import * as aiWritingEvalHandler from '../../functions/api/v1/ai/writing-eval.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const MIGRATIONS_DIR = resolve(__dirname, '../../migrations');
export const MIGRATION_0001_PATH = resolve(
  MIGRATIONS_DIR,
  '0001_v9_phase4_init.sql'
);
export const DEFAULT_MIGRATION_PATHS = readdirSync(MIGRATIONS_DIR)
  .filter((name) => name.endsWith('.sql'))
  .sort()
  .map((name) => resolve(MIGRATIONS_DIR, name));

// ==================== Mock Cloudflare D1 ====================

export interface MockD1Result<T = Record<string, unknown>> {
  results: T[];
  success: boolean;
  meta: {
    changes: number;
    last_row_id: number;
  };
}

export interface MockD1PreparedStatement {
  readonly sql: string;
  readonly boundParams: SQLInputValue[];
  bind(...params: unknown[]): MockD1PreparedStatement;
  first<T = Record<string, unknown>>(col?: string): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<MockD1Result<T>>;
  run(): Promise<MockD1Result<Record<string, unknown>>>;
}

export interface MockD1Database {
  readonly raw: DatabaseSync;
  prepare(sql: string): MockD1PreparedStatement;
  batch<T = Record<string, unknown>>(
    statements: MockD1PreparedStatement[]
  ): Promise<Array<MockD1Result<T>>>;
  exec(sql: string): Promise<{ count: number; duration: number }>;
  close(): void;
}

function toSqlParam(value: unknown): SQLInputValue {
  if (value === undefined || value === null) return null;
  if (typeof value === 'boolean') return value ? 1 : 0;
  if (
    typeof value === 'number' ||
    typeof value === 'string' ||
    typeof value === 'bigint'
  ) {
    return value;
  }
  if (ArrayBuffer.isView(value)) {
    return value as NodeJS.ArrayBufferView;
  }
  if (value instanceof ArrayBuffer) {
    return new Uint8Array(value);
  }
  return String(value);
}

function sqlReturnsRows(sql: string): boolean {
  const trimmed = sql.trim();
  return /^(SELECT|PRAGMA|WITH)\b/i.test(trimmed) || /\bRETURNING\b/i.test(trimmed);
}

/**
 * Cloudflare D1 `.bind(a, b, c)` binds positional arguments to `?1, ?2, ?3` (1-based) as well as `?`,
 * whereas Node's `node:sqlite` treats `?1` as a named key unless normalized to `?`.
 */
function normalizeD1PositionalQuery(
  sql: string,
  boundParams: SQLInputValue[]
): { sql: string; params: SQLInputValue[] } {
  if (!/\?\d+/.test(sql)) {
    return { sql, params: boundParams };
  }
  const expanded: SQLInputValue[] = [];
  let autoIdx = 0;
  const normalizedSql = sql.replace(/\?(\d+)?/g, (_m, numStr?: string) => {
    if (numStr) {
      const idx = Number.parseInt(numStr, 10) - 1;
      expanded.push(idx >= 0 && idx < boundParams.length ? boundParams[idx] : null);
      autoIdx = Math.max(autoIdx, idx + 1);
    } else {
      expanded.push(autoIdx < boundParams.length ? boundParams[autoIdx] : null);
      autoIdx += 1;
    }
    return '?';
  });
  return { sql: normalizedSql, params: expanded };
}

export function createMockD1Database(
  migrationSqlPaths: string[] = DEFAULT_MIGRATION_PATHS
): MockD1Database {
  const sqlite = new DatabaseSync(':memory:');
  for (const migrationPath of migrationSqlPaths) {
    const sqlText = readFileSync(migrationPath, 'utf8');
    sqlite.exec(sqlText);
  }

  const makeStatement = (
    sql: string,
    boundParams: SQLInputValue[] = []
  ): MockD1PreparedStatement => ({
    sql,
    boundParams,
    bind(...params: unknown[]): MockD1PreparedStatement {
      return makeStatement(sql, params.map(toSqlParam));
    },
    async first<T = Record<string, unknown>>(col?: string): Promise<T | null> {
      const q = normalizeD1PositionalQuery(sql, boundParams);
      const stmt = sqlite.prepare(q.sql);
      const row = stmt.get(...q.params) as Record<string, unknown> | undefined;
      if (!row) return null;
      if (typeof col === 'string') {
        return (row[col] ?? null) as T | null;
      }
      return row as T;
    },
    async all<T = Record<string, unknown>>(): Promise<MockD1Result<T>> {
      const q = normalizeD1PositionalQuery(sql, boundParams);
      const stmt = sqlite.prepare(q.sql);
      const rows = stmt.all(...q.params) as T[];
      return {
        results: rows,
        success: true,
        meta: { changes: 0, last_row_id: 0 },
      };
    },
    async run(): Promise<MockD1Result<Record<string, unknown>>> {
      const q = normalizeD1PositionalQuery(sql, boundParams);
      const stmt = sqlite.prepare(q.sql);
      if (sqlReturnsRows(q.sql)) {
        const rows = stmt.all(...q.params) as Record<string, unknown>[];
        return {
          results: rows,
          success: true,
          meta: { changes: rows.length, last_row_id: 0 },
        };
      }
      const res = stmt.run(...q.params);
      return {
        results: [],
        success: true,
        meta: {
          changes: Number(res.changes || 0),
          last_row_id: Number(res.lastInsertRowid || 0),
        },
      };
    },
  });

  return {
    raw: sqlite,
    prepare(sql: string): MockD1PreparedStatement {
      return makeStatement(sql);
    },
    async batch<T = Record<string, unknown>>(
      statements: MockD1PreparedStatement[]
    ): Promise<Array<MockD1Result<T>>> {
      const results: Array<MockD1Result<T>> = [];
      sqlite.exec('BEGIN');
      try {
        for (const s of statements) {
          const q = normalizeD1PositionalQuery(s.sql, s.boundParams);
          const stmt = sqlite.prepare(q.sql);
          if (sqlReturnsRows(q.sql)) {
            const rows = stmt.all(...q.params) as T[];
            const isReadOnly = /^(SELECT|PRAGMA)\b/i.test(q.sql.trim());
            results.push({
              results: rows,
              success: true,
              meta: { changes: isReadOnly ? 0 : rows.length, last_row_id: 0 },
            });
          } else {
            const res = stmt.run(...q.params);
            results.push({
              results: [],
              success: true,
              meta: {
                changes: Number(res.changes || 0),
                last_row_id: Number(res.lastInsertRowid || 0),
              },
            });
          }
        }
        sqlite.exec('COMMIT');
        return results;
      } catch (err) {
        try {
          sqlite.exec('ROLLBACK');
        } catch {
          // ignore if SQLite already rolled back
        }
        throw err;
      }
    },
    async exec(sql: string): Promise<{ count: number; duration: number }> {
      const t0 = Date.now();
      sqlite.exec(sql);
      return { count: 1, duration: Date.now() - t0 };
    },
    close(): void {
      sqlite.close();
    },
  };
}

// ==================== Mock Cloudflare R2 ====================

export interface MockR2HttpMetadata {
  contentType?: string;
  contentDisposition?: string;
  cacheControl?: string;
}

export interface MockR2PutOptions {
  httpMetadata?: MockR2HttpMetadata;
  customMetadata?: Record<string, string>;
}

export type MockR2RangeOption =
  | Headers
  | { offset?: number; length?: number; suffix?: number };

export interface MockR2GetOptions {
  range?: MockR2RangeOption;
}

export interface MockR2ObjectHead {
  key: string;
  size: number;
  uploaded: Date;
  etag: string;
  httpMetadata?: MockR2HttpMetadata;
  customMetadata?: Record<string, string>;
}

export interface MockR2ObjectBody extends MockR2ObjectHead {
  body: Uint8Array;
  range?: { offset: number; length: number };
  rangeUnsatisfiable?: boolean;
  arrayBuffer(): Promise<ArrayBuffer>;
  text(): Promise<string>;
}

interface MockR2StoredEntry {
  data: Uint8Array;
  size: number;
  uploaded: Date;
  etag: string;
  httpMetadata?: MockR2HttpMetadata;
  customMetadata?: Record<string, string>;
}

export interface MockR2Bucket {
  readonly store: Map<string, MockR2StoredEntry>;
  put(
    key: string,
    value: ArrayBuffer | ArrayBufferView | Blob | ReadableStream<Uint8Array> | string,
    options?: MockR2PutOptions
  ): Promise<MockR2ObjectHead>;
  head(key: string): Promise<MockR2ObjectHead | null>;
  get(key: string, options?: MockR2GetOptions): Promise<MockR2ObjectBody | null>;
  delete(keys: string | string[]): Promise<void>;
  list(options?: { prefix?: string; limit?: number; cursor?: string }): Promise<{
    objects: MockR2ObjectHead[];
    truncated: boolean;
    cursor?: string;
  }>;
}

async function normalizeToUint8Array(
  value: ArrayBuffer | ArrayBufferView | Blob | ReadableStream<Uint8Array> | string
): Promise<Uint8Array> {
  if (typeof value === 'string') {
    return new TextEncoder().encode(value);
  }
  if (value instanceof Uint8Array) {
    return new Uint8Array(value);
  }
  if (ArrayBuffer.isView(value)) {
    return new Uint8Array(value.buffer.slice(value.byteOffset, value.byteOffset + value.byteLength));
  }
  if (value instanceof ArrayBuffer) {
    return new Uint8Array(value.slice(0));
  }
  if (typeof Blob !== 'undefined' && value instanceof Blob) {
    return new Uint8Array(await value.arrayBuffer());
  }
  if (value && typeof (value as ReadableStream<Uint8Array>).getReader === 'function') {
    const reader = (value as ReadableStream<Uint8Array>).getReader();
    const chunks: Uint8Array[] = [];
    let total = 0;
    while (true) {
      const { done, value: chunk } = await reader.read();
      if (done) break;
      if (chunk) {
        chunks.push(chunk);
        total += chunk.byteLength;
      }
    }
    const merged = new Uint8Array(total);
    let offset = 0;
    for (const c of chunks) {
      merged.set(c, offset);
      offset += c.byteLength;
    }
    return merged;
  }
  return new Uint8Array(0);
}

function parseByteRange(
  rangeOpt: MockR2RangeOption | undefined,
  totalSize: number
):
  | { kind: 'none' }
  | { kind: 'unsatisfiable' }
  | { kind: 'valid'; offset: number; length: number } {
  if (!rangeOpt) return { kind: 'none' };

  if (
    typeof Headers !== 'undefined' &&
    (rangeOpt instanceof Headers ||
      typeof (rangeOpt as Headers).get === 'function')
  ) {
    const headerVal = (rangeOpt as Headers).get('Range');
    if (!headerVal) return { kind: 'none' };
    const match = /^bytes=(\d*)-(\d*)$/i.exec(headerVal.trim());
    if (!match) return { kind: 'unsatisfiable' };
    const [, startStr, endStr] = match;
    if (totalSize === 0) return { kind: 'unsatisfiable' };

    if (startStr === '' && endStr !== '') {
      // Suffix range: bytes=-N
      const suffixLen = Number.parseInt(endStr, 10);
      if (!Number.isFinite(suffixLen) || suffixLen <= 0) {
        return { kind: 'unsatisfiable' };
      }
      const length = Math.min(totalSize, suffixLen);
      const offset = totalSize - length;
      return { kind: 'valid', offset, length };
    }

    if (startStr !== '') {
      const start = Number.parseInt(startStr, 10);
      const end =
        endStr !== '' ? Math.min(totalSize - 1, Number.parseInt(endStr, 10)) : totalSize - 1;
      if (!Number.isFinite(start) || !Number.isFinite(end) || start >= totalSize || start > end) {
        return { kind: 'unsatisfiable' };
      }
      return { kind: 'valid', offset: start, length: end - start + 1 };
    }

    return { kind: 'unsatisfiable' };
  }

  const objRange = rangeOpt as { offset?: number; length?: number; suffix?: number };
  if (typeof objRange.suffix === 'number') {
    if (objRange.suffix <= 0 || totalSize === 0) return { kind: 'unsatisfiable' };
    const length = Math.min(totalSize, objRange.suffix);
    return { kind: 'valid', offset: totalSize - length, length };
  }
  const offset = Math.max(0, objRange.offset ?? 0);
  if (offset >= totalSize) return { kind: 'unsatisfiable' };
  const maxLen = totalSize - offset;
  const length =
    typeof objRange.length === 'number' ? Math.min(maxLen, Math.max(0, objRange.length)) : maxLen;
  if (length <= 0) return { kind: 'unsatisfiable' };
  return { kind: 'valid', offset, length };
}

export function createMockR2Bucket(): MockR2Bucket {
  const store = new Map<string, MockR2StoredEntry>();
  let etagCounter = 1;

  return {
    store,
    async put(key, value, options) {
      const data = await normalizeToUint8Array(value);
      const entry: MockR2StoredEntry = {
        data,
        size: data.byteLength,
        uploaded: new Date(),
        etag: `mock-etag-${etagCounter++}`,
        httpMetadata: options?.httpMetadata ? { ...options.httpMetadata } : undefined,
        customMetadata: options?.customMetadata ? { ...options.customMetadata } : undefined,
      };
      store.set(key, entry);
      return {
        key,
        size: entry.size,
        uploaded: entry.uploaded,
        etag: entry.etag,
        httpMetadata: entry.httpMetadata,
        customMetadata: entry.customMetadata,
      };
    },
    async head(key) {
      const entry = store.get(key);
      if (!entry) return null;
      return {
        key,
        size: entry.size,
        uploaded: entry.uploaded,
        etag: entry.etag,
        httpMetadata: entry.httpMetadata ? { ...entry.httpMetadata } : undefined,
        customMetadata: entry.customMetadata ? { ...entry.customMetadata } : undefined,
      };
    },
    async get(key, options) {
      const entry = store.get(key);
      if (!entry) return null;
      const parsedRange = parseByteRange(options?.range, entry.size);
      if (parsedRange.kind === 'unsatisfiable') {
        const empty = new Uint8Array(0);
        return {
          key,
          size: entry.size,
          uploaded: entry.uploaded,
          etag: entry.etag,
          httpMetadata: entry.httpMetadata ? { ...entry.httpMetadata } : undefined,
          customMetadata: entry.customMetadata ? { ...entry.customMetadata } : undefined,
          body: empty,
          rangeUnsatisfiable: true,
          async arrayBuffer() {
            return empty.buffer;
          },
          async text() {
            return '';
          },
        };
      }

      const slice =
        parsedRange.kind === 'valid'
          ? entry.data.slice(parsedRange.offset, parsedRange.offset + parsedRange.length)
          : new Uint8Array(entry.data);

      return {
        key,
        size: entry.size,
        uploaded: entry.uploaded,
        etag: entry.etag,
        httpMetadata: entry.httpMetadata ? { ...entry.httpMetadata } : undefined,
        customMetadata: entry.customMetadata ? { ...entry.customMetadata } : undefined,
        body: slice,
        range:
          parsedRange.kind === 'valid'
            ? { offset: parsedRange.offset, length: parsedRange.length }
            : undefined,
        async arrayBuffer() {
          return slice.buffer.slice(slice.byteOffset, slice.byteOffset + slice.byteLength);
        },
        async text() {
          return new TextDecoder().decode(slice);
        },
      };
    },
    async delete(keys) {
      const list = Array.isArray(keys) ? keys : [keys];
      for (const k of list) {
        store.delete(k);
      }
    },
    async list(options) {
      const prefix = options?.prefix ?? '';
      const limit = options?.limit ?? 1000;
      const startIndex = options?.cursor ? Math.max(0, Number.parseInt(options.cursor, 10) || 0) : 0;
      const matched: MockR2ObjectHead[] = [];
      for (const [k, entry] of store) {
        if (prefix && !k.startsWith(prefix)) continue;
        matched.push({
          key: k,
          size: entry.size,
          uploaded: entry.uploaded,
          etag: entry.etag,
          httpMetadata: entry.httpMetadata ? { ...entry.httpMetadata } : undefined,
          customMetadata: entry.customMetadata ? { ...entry.customMetadata } : undefined,
        });
      }
      matched.sort((a, b) => a.key.localeCompare(b.key));
      const nextIndex = startIndex + limit;
      const truncated = nextIndex < matched.length;
      return {
        objects: matched.slice(startIndex, nextIndex),
        truncated,
        ...(truncated ? { cursor: String(nextIndex) } : {}),
      };
    },
  };
}

// ==================== Mock Cloudflare Edge Cache ====================

interface CachedResponseEntry {
  body: Uint8Array;
  status: number;
  statusText: string;
  headers: Array<[string, string]>;
  expiresAt: number;
}

export interface MockEdgeCache {
  match(request: Request | string): Promise<Response | undefined>;
  put(request: Request | string, response: Response): Promise<void>;
  delete(request: Request | string): Promise<boolean>;
  clear(): void;
  stats(): { hits: number; misses: number; entries: number };
}

function parseCacheTtlMs(cacheControl: string | null): number | null {
  if (!cacheControl) return null;
  if (/\bno-store\b/i.test(cacheControl)) return 0;
  const sMax = /\bs-maxage=(\d+)/i.exec(cacheControl);
  if (sMax) return Number.parseInt(sMax[1], 10) * 1000;
  const maxAge = /\bmax-age=(\d+)/i.exec(cacheControl);
  if (maxAge) return Number.parseInt(maxAge[1], 10) * 1000;
  return null;
}

function normalizeCacheKey(req: Request | string): string {
  return typeof req === 'string' ? req : req.url;
}

export function createMockEdgeCache(nowFn: () => number = () => Date.now()): MockEdgeCache {
  const entries = new Map<string, CachedResponseEntry>();
  let hits = 0;
  let misses = 0;

  return {
    async match(request) {
      const key = normalizeCacheKey(request);
      const hit = entries.get(key);
      if (!hit) {
        misses += 1;
        return undefined;
      }
      if (hit.expiresAt <= nowFn()) {
        entries.delete(key);
        misses += 1;
        return undefined;
      }
      hits += 1;
      return new Response(new Uint8Array(hit.body), {
        status: hit.status,
        statusText: hit.statusText,
        headers: hit.headers,
      });
    },
    async put(request, response) {
      const key = normalizeCacheKey(request);
      const ttlMs = parseCacheTtlMs(response.headers.get('Cache-Control'));
      if (ttlMs === 0) return;
      const cloned = response.clone();
      const body = new Uint8Array(await cloned.arrayBuffer());
      const headers: Array<[string, string]> = [];
      cloned.headers.forEach((v, k) => {
        headers.push([k, v]);
      });
      entries.set(key, {
        body,
        status: cloned.status,
        statusText: cloned.statusText,
        headers,
        expiresAt: ttlMs === null ? Number.POSITIVE_INFINITY : nowFn() + ttlMs,
      });
    },
    async delete(request) {
      return entries.delete(normalizeCacheKey(request));
    },
    clear() {
      entries.clear();
      hits = 0;
      misses = 0;
    },
    stats() {
      return { hits, misses, entries: entries.size };
    },
  };
}

// ==================== Mock Cloudflare Env & Router ====================

export interface MockCloudflareEnv {
  DB: MockD1Database;
  USER_AUDIO_BUCKET: MockR2Bucket;
  JWT_SECRET: string;
  GEMINI_API_KEY: string;
  INVITE_CODE?: string;
  AI_DAILY_HEAVY_LIMIT: string;
  AI_DAILY_LIGHT_LIMIT: string;
  AI_MONTHLY_BUDGET_USD: string;
  MAX_USER_AUDIO_BYTES: string;
  GEMINI_LIGHT_MODEL: string;
  GEMINI_HEAVY_MODEL: string;
  ADMIN_ACCOUNTS?: string;
  GEMINI_FETCH_IMPL?: typeof fetch;
  __ALLOW_NO_ORIGIN_FOR_TESTS?: string;
  edgeCache: MockEdgeCache;
  installGlobalCaches(): void;
  uninstallGlobalCaches(): void;
  [key: string]: unknown;
}

export function createMockCloudflareEnv(
  overrides: Partial<MockCloudflareEnv> = {}
): MockCloudflareEnv {
  const DB = overrides.DB ?? createMockD1Database();
  const USER_AUDIO_BUCKET = overrides.USER_AUDIO_BUCKET ?? createMockR2Bucket();
  const edgeCache = overrides.edgeCache ?? createMockEdgeCache();

  let previousCaches: unknown;
  let hadPreviousCaches = false;

  const env: MockCloudflareEnv = {
    DB,
    USER_AUDIO_BUCKET,
    JWT_SECRET: 'test-jwt-secret-32-bytes-minimum-key',
    GEMINI_API_KEY: 'test-gemini-key',
    AI_DAILY_HEAVY_LIMIT: '15',
    AI_DAILY_LIGHT_LIMIT: '80',
    AI_MONTHLY_BUDGET_USD: '90',
    MAX_USER_AUDIO_BYTES: '262144000',
    GEMINI_LIGHT_MODEL: 'gemini-3-flash',
    GEMINI_HEAVY_MODEL: 'gemini-3-flash',
    ADMIN_ACCOUNTS: 'xdh204514@gmail.com',
    ...overrides,
    edgeCache,
    installGlobalCaches() {
      const g = globalThis as unknown as { caches?: unknown };
      hadPreviousCaches = Object.prototype.hasOwnProperty.call(g, 'caches');
      previousCaches = g.caches;
      Object.defineProperty(globalThis, 'caches', {
        value: { default: edgeCache },
        configurable: true,
        writable: true,
      });
    },
    uninstallGlobalCaches() {
      if (hadPreviousCaches) {
        Object.defineProperty(globalThis, 'caches', {
          value: previousCaches,
          configurable: true,
          writable: true,
        });
      } else {
        delete (globalThis as unknown as { caches?: unknown }).caches;
      }
    },
  };

  return env;
}

export interface PagesFunctionContext {
  request: Request;
  env: MockCloudflareEnv;
  params: Record<string, string>;
  waitUntil: (promise: Promise<unknown>) => void;
}

export interface PagesFunctionModule {
  onRequest?: (context: PagesFunctionContext) => Promise<Response> | Response;
  onRequestGet?: (context: PagesFunctionContext) => Promise<Response> | Response;
  onRequestPost?: (context: PagesFunctionContext) => Promise<Response> | Response;
  onRequestPut?: (context: PagesFunctionContext) => Promise<Response> | Response;
  onRequestDelete?: (context: PagesFunctionContext) => Promise<Response> | Response;
  onRequestOptions?: (context: PagesFunctionContext) => Promise<Response> | Response;
}

export interface MockV1Route {
  pattern: string | RegExp;
  handler: PagesFunctionModule;
  extractParams?: (match: RegExpExecArray) => Record<string, string>;
}

export interface CreateMockV1FetchOptions {
  origin?: string;
  injectOrigin?: boolean;
  waitUntilPromises?: Promise<unknown>[];
  extraRoutes?: MockV1Route[];
}

const DEFAULT_V1_ROUTES: MockV1Route[] = [
  { pattern: '/api/v1/auth/register', handler: authRegisterHandler as PagesFunctionModule },
  { pattern: '/api/v1/auth/login', handler: authLoginHandler as PagesFunctionModule },
  {
    pattern: '/api/v1/auth/recover-password',
    handler: authRecoverHandler as PagesFunctionModule,
  },
  { pattern: '/api/v1/auth/me', handler: authMeHandler as PagesFunctionModule },
  { pattern: '/api/v1/admin/usage', handler: adminUsageHandler as PagesFunctionModule },
  { pattern: '/api/v1/sync/push', handler: syncPushHandler as PagesFunctionModule },
  { pattern: '/api/v1/sync/pull', handler: syncPullHandler as PagesFunctionModule },
  {
    pattern: /^\/api\/v1\/media\/([^/]+)$/,
    handler: mediaHandler as PagesFunctionModule,
    extractParams: (match) => ({ mediaId: decodeURIComponent(match[1]) }),
  },
  { pattern: '/api/v1/ai/tutor', handler: aiTutorHandler as PagesFunctionModule },
  { pattern: '/api/v1/ai/word-context', handler: aiWordContextHandler as PagesFunctionModule },
  {
    pattern: '/api/v1/ai/split-exam-notes',
    handler: aiSplitExamNotesHandler as PagesFunctionModule,
  },
  { pattern: '/api/v1/ai/sentence-eval', handler: aiSentenceEvalHandler as PagesFunctionModule },
  { pattern: '/api/v1/ai/writing-eval', handler: aiWritingEvalHandler as PagesFunctionModule },
  { pattern: '/api/v1/ai/speaking-eval', handler: aiSpeakingEvalHandler as PagesFunctionModule },
];

function matchRoute(
  pathname: string,
  routes: MockV1Route[]
): { handler: PagesFunctionModule; params: Record<string, string> } | null {
  for (const route of routes) {
    if (typeof route.pattern === 'string') {
      if (pathname === route.pattern) {
        return { handler: route.handler, params: {} };
      }
    } else {
      const m = route.pattern.exec(pathname);
      if (m) {
        return {
          handler: route.handler,
          params: route.extractParams ? route.extractParams(m) : {},
        };
      }
    }
  }
  return null;
}

function resolveMethodHandler(
  mod: PagesFunctionModule,
  method: string
): ((context: PagesFunctionContext) => Promise<Response> | Response) | undefined {
  switch (method.toUpperCase()) {
    case 'GET':
      return mod.onRequestGet ?? mod.onRequest;
    case 'POST':
      return mod.onRequestPost ?? mod.onRequest;
    case 'PUT':
      return mod.onRequestPut ?? mod.onRequest;
    case 'DELETE':
      return mod.onRequestDelete ?? mod.onRequest;
    case 'OPTIONS':
      return mod.onRequestOptions ?? mod.onRequest;
    default:
      return mod.onRequest;
  }
}

export function createMockV1Fetch(
  env: MockCloudflareEnv,
  options: CreateMockV1FetchOptions = {}
): typeof fetch {
  const baseOrigin = options.origin ?? 'https://ielts.204514.xyz';
  const injectOrigin = options.injectOrigin ?? true;
  const routes: MockV1Route[] = [...(options.extraRoutes ?? []), ...DEFAULT_V1_ROUTES];

  const mockFetch = async (
    input: RequestInfo | URL,
    init?: RequestInit
  ): Promise<Response> => {
    let request: Request;
    if (input instanceof Request) {
      request = init ? new Request(input, init) : input;
    } else {
      const rawUrl = input instanceof URL ? input.toString() : String(input);
      const resolvedUrl = rawUrl.startsWith('http://') || rawUrl.startsWith('https://')
        ? rawUrl
        : new URL(rawUrl, baseOrigin).toString();
      request = new Request(resolvedUrl, init);
    }

    // happy-dom's Request constructor strips browser-forbidden headers like `Origin`, `Referer`,
    // and `Sec-Fetch-Site`. Preserve incoming headers + injected Origin via an Edge-faithful overlay.
    const rawHeaderMap = new Map<string, string>();
    const addHeadersFromInit = (src?: HeadersInit) => {
      if (!src) return;
      if (src instanceof Headers) {
        src.forEach((v, k) => rawHeaderMap.set(k.toLowerCase(), v));
      } else if (Array.isArray(src)) {
        for (const [k, v] of src) rawHeaderMap.set(String(k).toLowerCase(), String(v));
      } else {
        for (const [k, v] of Object.entries(src)) {
          if (v !== undefined) rawHeaderMap.set(k.toLowerCase(), String(v));
        }
      }
    };
    request.headers.forEach((v, k) => rawHeaderMap.set(k.toLowerCase(), v));
    if (input instanceof Request) {
      input.headers.forEach((v, k) => rawHeaderMap.set(k.toLowerCase(), v));
    }
    addHeadersFromInit(init?.headers);

    if (
      injectOrigin &&
      !rawHeaderMap.has('origin') &&
      !rawHeaderMap.has('referer') &&
      !rawHeaderMap.has('sec-fetch-site')
    ) {
      rawHeaderMap.set('origin', baseOrigin);
    }

    const edgeHeaders = {
      get(name: string): string | null {
        const key = name.toLowerCase();
        return rawHeaderMap.has(key) ? rawHeaderMap.get(key)! : request.headers.get(name);
      },
      has(name: string): boolean {
        const key = name.toLowerCase();
        return rawHeaderMap.has(key) || request.headers.has(name);
      },
      forEach(cb: (value: string, key: string) => void): void {
        rawHeaderMap.forEach((v, k) => cb(v, k));
      },
      entries(): IterableIterator<[string, string]> {
        return rawHeaderMap.entries();
      },
      [Symbol.iterator](): IterableIterator<[string, string]> {
        return rawHeaderMap.entries();
      },
    } as unknown as Headers;

    const edgeRequest = new Proxy(request, {
      get(target, prop) {
        if (prop === 'headers') return edgeHeaders;
        const val = Reflect.get(target, prop, target);
        return typeof val === 'function' ? val.bind(target) : val;
      },
    });

    const reqUrl = new URL(edgeRequest.url);
    const matched = matchRoute(reqUrl.pathname, routes);
    if (!matched) {
      return new Response(
        JSON.stringify({ error: 'NOT_FOUND', message: `No v1 route for ${reqUrl.pathname}` }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const fn = resolveMethodHandler(matched.handler, edgeRequest.method);
    if (!fn) {
      return new Response(
        JSON.stringify({
          error: 'METHOD_NOT_ALLOWED',
          message: `Method ${edgeRequest.method} not allowed`,
        }),
        { status: 405, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const context: PagesFunctionContext = {
      request: edgeRequest,
      env,
      params: matched.params,
      waitUntil(promise: Promise<unknown>) {
        const wrapped = Promise.resolve(promise);
        options.waitUntilPromises?.push(wrapped);
      },
    };

    return await fn(context);
  };

  return mockFetch as typeof fetch;
}
