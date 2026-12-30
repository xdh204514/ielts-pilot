export const CLOUD_AUTH_STORAGE_KEY = 'ielts_pilot_cloud_auth_v9';

export interface CloudUserProfile {
  userId: string;
  account: string;
  displayName: string;
  tokenVersion: number;
  syncSeq: number;
  audioBytesUsed: number;
  createdAt: number;
}

export interface CloudAiQuota {
  dayKey: string;
  heavyUsed: number;
  heavyLimit: number;
  heavyRemaining: number;
  lightUsed: number;
  lightLimit: number;
  lightRemaining: number;
}

export interface CloudAiUsageBucket {
  heavyCount: number;
  lightCount: number;
  inputTextTokens: number;
  inputAudioTokens: number;
  outputTokens: number;
  thoughtTokens: number;
  totalTokens: number;
  estimatedUsd: number;
}

export interface CloudAiUsageMonthBucket extends CloudAiUsageBucket {
  monthKey: string;
}

export interface CloudAiUsageStats {
  today: CloudAiUsageBucket;
  month: CloudAiUsageMonthBucket;
  lifetime: CloudAiUsageBucket;
}

export interface CloudMeResponse {
  user: CloudUserProfile;
  audioBytesQuota: number;
  aiQuota: CloudAiQuota;
  isAdmin?: boolean;
  aiUsageStats?: CloudAiUsageStats;
}

export interface AdminAiUsageSummary {
  totalRegisteredUsers: number;
  activeAiUsersInMonth: number;
  monthHeavyCount: number;
  monthLightCount: number;
  monthInputTextTokens: number;
  monthInputAudioTokens: number;
  monthOutputTokens: number;
  monthThoughtTokens: number;
  monthTotalTokens: number;
  monthEstimatedUsd: number;
  lifetimeTotalTokens: number;
  lifetimeEstimatedUsd: number;
}

export interface AdminAiUsageUserRow {
  userId: string;
  account: string;
  displayName: string;
  monthHeavyCount: number;
  monthLightCount: number;
  monthInputTextTokens: number;
  monthInputAudioTokens: number;
  monthOutputTokens: number;
  monthThoughtTokens: number;
  monthTotalTokens: number;
  monthEstimatedUsd: number;
  lifetimeHeavyCount: number;
  lifetimeLightCount: number;
  lifetimeTotalTokens: number;
  lifetimeEstimatedUsd: number;
  audioBytesUsed: number;
}

export interface AdminAiUsageDailyRow {
  dayKey: string;
  userId: string;
  account: string;
  displayName: string;
  heavyCount: number;
  lightCount: number;
  inputTextTokens: number;
  inputAudioTokens: number;
  outputTokens: number;
  thoughtTokens: number;
  totalTokens: number;
  estimatedUsd: number;
}

export interface AdminAiUsageResponse {
  monthKey: string;
  monthlyBudgetUsd: number;
  summary: AdminAiUsageSummary;
  users: AdminAiUsageUserRow[];
  recentDaily: AdminAiUsageDailyRow[];
}

export interface CloudAuthSession {
  token: string;
  user: CloudUserProfile;
  apiBaseUrl?: string;
  lastSyncSeq: number;
  includeByoc: boolean;
  lastSyncedAt?: number;
}

export type SyncFetchFn = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

export interface CloudRequestOptions {
  apiBaseUrl?: string;
  fetchImpl?: SyncFetchFn;
  signal?: AbortSignal;
}

export class CloudAuthError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'CloudAuthError';
    this.status = status;
    this.code = code;
  }
}

type AuthListener = (session: CloudAuthSession | null) => void;
type LogoutHook = () => void;

const authListeners = new Set<AuthListener>();
const logoutHooks = new Set<LogoutHook>();
let customFetchImpl: SyncFetchFn | null = null;
let memorySessionFallback: CloudAuthSession | null = null;

export function setSyncFetchImpl(fn: SyncFetchFn | null): void {
  customFetchImpl = fn;
}

export function getSyncFetchImpl(): SyncFetchFn {
  if (customFetchImpl) return customFetchImpl;
  return (input, init) => fetch(input, init);
}

export function registerSyncLogoutHook(hook: LogoutHook): () => void {
  logoutHooks.add(hook);
  return () => {
    logoutHooks.delete(hook);
  };
}

export function resolveCloudApiBaseUrl(explicitBaseUrl?: string): string {
  if (typeof explicitBaseUrl === 'string' && explicitBaseUrl.trim()) {
    return explicitBaseUrl.trim().replace(/\/+$/, '');
  }
  if (typeof window !== 'undefined' && window.location) {
    if (window.location.hostname === 'xdh204514.github.io') {
      return 'https://ielts.204514.xyz';
    }
    if (
      typeof window.location.origin === 'string' &&
      window.location.origin.startsWith('http')
    ) {
      return window.location.origin.replace(/\/+$/, '');
    }
  }
  return '';
}

function readRawStorage(): string | null {
  if (typeof localStorage === 'undefined' || typeof localStorage.getItem !== 'function') {
    return null;
  }
  try {
    return localStorage.getItem(CLOUD_AUTH_STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeRawStorage(session: CloudAuthSession | null): void {
  memorySessionFallback = session;
  if (typeof localStorage === 'undefined') return;
  try {
    if (!session) {
      localStorage.removeItem(CLOUD_AUTH_STORAGE_KEY);
    } else {
      localStorage.setItem(CLOUD_AUTH_STORAGE_KEY, JSON.stringify(session));
    }
  } catch {
    // Ignore storage quota/privacy errors and retain in-memory fallback
  }
}

function normalizeSession(raw: unknown): CloudAuthSession | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Partial<CloudAuthSession>;
  if (typeof obj.token !== 'string' || !obj.token.trim()) return null;
  if (!obj.user || typeof obj.user !== 'object') return null;
  const u = obj.user as Partial<CloudUserProfile>;
  if (typeof u.userId !== 'string' || !u.userId || typeof u.account !== 'string') {
    return null;
  }
  return {
    token: obj.token,
    user: {
      userId: u.userId,
      account: u.account,
      displayName: typeof u.displayName === 'string' && u.displayName ? u.displayName : u.account,
      tokenVersion: Number.isFinite(u.tokenVersion) ? Number(u.tokenVersion) : 1,
      syncSeq: Number.isFinite(u.syncSeq) ? Number(u.syncSeq) : 0,
      audioBytesUsed: Number.isFinite(u.audioBytesUsed) ? Number(u.audioBytesUsed) : 0,
      createdAt: Number.isFinite(u.createdAt) ? Number(u.createdAt) : Date.now(),
    },
    apiBaseUrl: typeof obj.apiBaseUrl === 'string' && obj.apiBaseUrl.trim()
      ? obj.apiBaseUrl.trim().replace(/\/+$/, '')
      : undefined,
    lastSyncSeq: Number.isFinite(obj.lastSyncSeq) ? Number(obj.lastSyncSeq) : 0,
    includeByoc: obj.includeByoc !== false,
    lastSyncedAt: Number.isFinite(obj.lastSyncedAt) ? Number(obj.lastSyncedAt) : undefined,
  };
}

function emitAuthChange(session: CloudAuthSession | null): void {
  for (const listener of authListeners) {
    try {
      listener(session);
    } catch {
      // Isolate listener errors
    }
  }
}

export function getCloudAuthSession(): CloudAuthSession | null {
  const raw = readRawStorage();
  if (!raw) {
    if (typeof localStorage !== 'undefined') {
      memorySessionFallback = null;
      return null;
    }
    return memorySessionFallback;
  }
  try {
    const parsed = normalizeSession(JSON.parse(raw));
    memorySessionFallback = parsed;
    return parsed;
  } catch {
    memorySessionFallback = null;
    return null;
  }
}

export function getCloudAuthToken(): string | null {
  return getCloudAuthSession()?.token ?? null;
}

export function isCloudLoggedIn(): boolean {
  return Boolean(getCloudAuthToken());
}

export function isCloudAuthenticated(): boolean {
  return isCloudLoggedIn();
}

export function updateCloudAuthSession(
  patch: Partial<CloudAuthSession>
): CloudAuthSession | null {
  const current = getCloudAuthSession();
  if (!current) return null;
  const next = normalizeSession({
    ...current,
    ...patch,
    user: patch.user ? { ...current.user, ...patch.user } : current.user,
  });
  if (!next) return null;
  writeRawStorage(next);
  emitAuthChange(next);
  return next;
}

export function subscribeCloudAuth(listener: AuthListener): () => void {
  authListeners.add(listener);
  return () => {
    authListeners.delete(listener);
  };
}

export function applyRefreshedTokenHeader(res: Response): void {
  const refreshed = res.headers?.get?.('X-Auth-Refreshed-Token');
  if (refreshed && refreshed.trim()) {
    const current = getCloudAuthSession();
    if (current && current.token !== refreshed.trim()) {
      updateCloudAuthSession({ token: refreshed.trim() });
    }
  }
}

const TERMINAL_AUTH_ERROR_CODES = new Set([
  'TOKEN_REVOKED',
  'TOKEN_EXPIRED',
  'INVALID_TOKEN',
]);

export function isTerminalAuthErrorCode(code?: string | null): boolean {
  return typeof code === 'string' && TERMINAL_AUTH_ERROR_CODES.has(code.trim());
}

async function parseErrorResponse(res: Response): Promise<CloudAuthError> {
  let code = `HTTP_${res.status}`;
  let message = `请求失败 (${res.status})`;
  try {
    const data = (await res.json()) as { error?: string; code?: string; message?: string };
    if (data && typeof data === 'object') {
      if (typeof data.code === 'string' && data.code) {
        code = data.code;
      } else if (typeof data.error === 'string' && data.error) {
        code = data.error;
      }
      if (typeof data.message === 'string' && data.message) {
        message = data.message;
      } else if (typeof data.error === 'string' && data.error) {
        message = data.error;
      }
    }
  } catch {
    // Fallback to HTTP status message
  }
  return new CloudAuthError(res.status, code, message);
}

export async function cloudAuthedFetch(
  path: string,
  init: RequestInit = {},
  opts?: CloudRequestOptions
): Promise<Response> {
  const session = getCloudAuthSession();
  if (!session?.token) {
    throw new CloudAuthError(401, 'NOT_LOGGED_IN', '请先登录云同步账号');
  }
  const baseUrl = resolveCloudApiBaseUrl(opts?.apiBaseUrl ?? session.apiBaseUrl);
  const fetchFn = opts?.fetchImpl ?? getSyncFetchImpl();
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${session.token}`);

  const res = await fetchFn(`${baseUrl}${path}`, {
    ...init,
    headers,
    signal: opts?.signal ?? init.signal,
  });

  applyRefreshedTokenHeader(res);
  if (res.status === 401) {
    try {
      const errBody = (await res.clone().json()) as { code?: unknown; error?: unknown };
      const matchedTerminalCode =
        (typeof errBody?.code === 'string' && isTerminalAuthErrorCode(errBody.code)
          ? errBody.code
          : null) ??
        (typeof errBody?.error === 'string' && isTerminalAuthErrorCode(errBody.error)
          ? errBody.error
          : null);
      if (matchedTerminalCode) {
        logoutCloudAccount();
      }
    } catch {
      // Non-JSON 401 response; let downstream handler decide
    }
  }
  return res;
}

export async function registerCloudAccount(
  input: { account: string; password: string; displayName?: string; inviteCode?: string },
  opts?: CloudRequestOptions
): Promise<{ user: CloudUserProfile; token: string; recoveryCodeOnce: string }> {
  const baseUrl = resolveCloudApiBaseUrl(opts?.apiBaseUrl);
  const fetchFn = opts?.fetchImpl ?? getSyncFetchImpl();
  const res = await fetchFn(`${baseUrl}/api/v1/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      account: input.account.trim(),
      password: input.password,
      ...(input.displayName?.trim() ? { displayName: input.displayName.trim() } : {}),
      ...(input.inviteCode?.trim() ? { inviteCode: input.inviteCode.trim() } : {}),
    }),
    signal: opts?.signal,
  });

  if (!res.ok) {
    throw await parseErrorResponse(res);
  }
  const data = (await res.json()) as {
    user: CloudUserProfile;
    token: string;
    recoveryCodeOnce: string;
  };
  const session: CloudAuthSession = {
    token: data.token,
    user: data.user,
    apiBaseUrl: opts?.apiBaseUrl ? resolveCloudApiBaseUrl(opts.apiBaseUrl) : undefined,
    lastSyncSeq: 0,
    includeByoc: true,
  };
  writeRawStorage(session);
  emitAuthChange(session);
  return data;
}

export async function loginCloudAccount(
  input: { account: string; password: string },
  opts?: CloudRequestOptions
): Promise<{ user: CloudUserProfile; token: string }> {
  const baseUrl = resolveCloudApiBaseUrl(opts?.apiBaseUrl);
  const fetchFn = opts?.fetchImpl ?? getSyncFetchImpl();
  const res = await fetchFn(`${baseUrl}/api/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      account: input.account.trim(),
      password: input.password,
    }),
    signal: opts?.signal,
  });

  if (!res.ok) {
    throw await parseErrorResponse(res);
  }
  const data = (await res.json()) as {
    user: CloudUserProfile;
    token: string;
  };
  const session: CloudAuthSession = {
    token: data.token,
    user: data.user,
    apiBaseUrl: opts?.apiBaseUrl ? resolveCloudApiBaseUrl(opts.apiBaseUrl) : undefined,
    lastSyncSeq: 0,
    includeByoc: true,
  };
  writeRawStorage(session);
  emitAuthChange(session);
  return data;
}

export async function recoverCloudPassword(
  input: { account: string; recoveryCode: string; newPassword: string },
  opts?: CloudRequestOptions
): Promise<{ user: CloudUserProfile; token: string; recoveryCodeOnce: string }> {
  const baseUrl = resolveCloudApiBaseUrl(opts?.apiBaseUrl);
  const fetchFn = opts?.fetchImpl ?? getSyncFetchImpl();
  const res = await fetchFn(`${baseUrl}/api/v1/auth/recover-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      account: input.account.trim(),
      recoveryCode: input.recoveryCode.trim(),
      newPassword: input.newPassword,
    }),
    signal: opts?.signal,
  });

  if (!res.ok) {
    throw await parseErrorResponse(res);
  }
  const data = (await res.json()) as {
    user: CloudUserProfile;
    token: string;
    recoveryCodeOnce: string;
  };
  const session: CloudAuthSession = {
    token: data.token,
    user: data.user,
    apiBaseUrl: opts?.apiBaseUrl ? resolveCloudApiBaseUrl(opts.apiBaseUrl) : undefined,
    lastSyncSeq: 0,
    includeByoc: true,
  };
  writeRawStorage(session);
  emitAuthChange(session);
  return data;
}

export async function fetchCloudMe(opts?: CloudRequestOptions): Promise<CloudMeResponse> {
  const res = await cloudAuthedFetch('/api/v1/auth/me', { method: 'GET' }, opts);
  if (res.status === 401) {
    const err = await parseErrorResponse(res);
    logoutCloudAccount();
    throw err;
  }
  if (!res.ok) {
    throw await parseErrorResponse(res);
  }
  const data = (await res.json()) as CloudMeResponse;
  if (data.user) {
    updateCloudAuthSession({ user: data.user });
  }
  return data;
}

export async function fetchAdminAiUsage(
  month?: string,
  opts?: CloudRequestOptions
): Promise<AdminAiUsageResponse> {
  const trimmed = typeof month === 'string' ? month.trim() : '';
  const query = /^\d{4}-\d{2}$/.test(trimmed)
    ? `?month=${encodeURIComponent(trimmed)}`
    : '';
  const res = await cloudAuthedFetch(`/api/v1/admin/usage${query}`, { method: 'GET' }, opts);
  if (!res.ok) {
    throw await parseErrorResponse(res);
  }
  return (await res.json()) as AdminAiUsageResponse;
}

export function logoutCloudAccount(): void {
  writeRawStorage(null);
  for (const hook of logoutHooks) {
    try {
      hook();
    } catch {
      // Ignore cleanup errors
    }
  }
  emitAuthChange(null);
}
