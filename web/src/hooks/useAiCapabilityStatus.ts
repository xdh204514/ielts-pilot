import { useCallback, useEffect, useState } from 'react';
import {
  isByokConfigured,
  isVaultEncrypted,
  isVaultSessionUnlocked,
  loadIsolatedVault,
  VENDOR_PRESETS,
} from '../providers/aiCoach';
import {
  getCloudAuthSession,
  isCloudAuthenticated,
  subscribeCloudAuth,
} from '../sync/authClient';

export const AI_TRANSPORT_PREF_STORAGE_KEY = 'ielts_ai_transport_pref_v9';
export const AI_CAPABILITY_CHANGE_EVENT = 'ielts-ai-capability-change';

export type AiTransportPreference = 'cloud_first' | 'byok_first';

export type AiEffectiveEngine =
  | 'cloud_official'
  | 'byok_unlocked'
  | 'byok_locked'
  | 'local_offline';

export interface AiCapabilityStatusSnapshot {
  effectiveEngine: AiEffectiveEngine;
  transportPref: AiTransportPreference;
  isCloudLoggedIn: boolean;
  cloudAccountLabel: string | null;
  byokConfigured: boolean;
  byokEncrypted: boolean;
  byokUnlocked: boolean;
  byokModelLabel: string | null;
  hasLiveAi: boolean;
  badgeLabel: string;
}

export interface UseAiCapabilityStatusResult extends AiCapabilityStatusSnapshot {
  setTransportPref: (pref: AiTransportPreference) => void;
}

type AiCapabilityListener = () => void;

const capabilityListeners = new Set<AiCapabilityListener>();
let memoryTransportPrefFallback: AiTransportPreference = 'cloud_first';
let windowListenersAttached = false;
let isDispatchingCustomEvent = false;

function emitLocalCapabilityListeners(): void {
  for (const listener of capabilityListeners) {
    try {
      listener();
    } catch {
      // Isolate listener errors
    }
  }
}

function handleWindowCustomEvent(): void {
  if (isDispatchingCustomEvent) return;
  emitLocalCapabilityListeners();
}

function handleWindowStorageEvent(event: StorageEvent): void {
  if (
    !event.key ||
    event.key === AI_TRANSPORT_PREF_STORAGE_KEY ||
    event.key === 'ielts_pilot_cloud_auth_v9' ||
    event.key === 'ielts_pilot_vault_v7'
  ) {
    emitLocalCapabilityListeners();
  }
}

function ensureWindowListeners(): void {
  if (windowListenersAttached || typeof window === 'undefined') return;
  window.addEventListener(AI_CAPABILITY_CHANGE_EVENT, handleWindowCustomEvent);
  window.addEventListener('storage', handleWindowStorageEvent);
  windowListenersAttached = true;
}

function teardownWindowListenersIfIdle(): void {
  if (!windowListenersAttached || capabilityListeners.size > 0 || typeof window === 'undefined') {
    return;
  }
  window.removeEventListener(AI_CAPABILITY_CHANGE_EVENT, handleWindowCustomEvent);
  window.removeEventListener('storage', handleWindowStorageEvent);
  windowListenersAttached = false;
}

export function getAiTransportPreference(): AiTransportPreference {
  if (typeof localStorage === 'undefined' || typeof localStorage.getItem !== 'function') {
    return memoryTransportPrefFallback;
  }
  try {
    const raw = localStorage.getItem(AI_TRANSPORT_PREF_STORAGE_KEY);
    if (raw === 'byok_first' || raw === 'cloud_first') {
      memoryTransportPrefFallback = raw;
      return raw;
    }
    memoryTransportPrefFallback = 'cloud_first';
    return 'cloud_first';
  } catch {
    return memoryTransportPrefFallback;
  }
}

export function notifyAiCapabilityChanged(): void {
  emitLocalCapabilityListeners();
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
    isDispatchingCustomEvent = true;
    try {
      window.dispatchEvent(new CustomEvent(AI_CAPABILITY_CHANGE_EVENT));
    } catch {
      // Ignore environments without CustomEvent support
    } finally {
      isDispatchingCustomEvent = false;
    }
  }
}

export function setAiTransportPreference(pref: AiTransportPreference): void {
  const normalized: AiTransportPreference = pref === 'byok_first' ? 'byok_first' : 'cloud_first';
  memoryTransportPrefFallback = normalized;
  if (typeof localStorage !== 'undefined' && typeof localStorage.setItem === 'function') {
    try {
      localStorage.setItem(AI_TRANSPORT_PREF_STORAGE_KEY, normalized);
    } catch {
      // Retain in-memory preference fallback if storage is unavailable
    }
  }
  notifyAiCapabilityChanged();
}

export function subscribeAiCapabilityChange(listener: AiCapabilityListener): () => void {
  capabilityListeners.add(listener);
  ensureWindowListeners();
  return () => {
    capabilityListeners.delete(listener);
    teardownWindowListenersIfIdle();
  };
}

function resolveByokModelLabel(byokConfigured: boolean): string | null {
  if (!byokConfigured) return null;
  const vault = loadIsolatedVault();
  const preset = VENDOR_PRESETS[vault.vendor];
  const model = (vault.model || preset?.defaultModel || '').trim();
  if (model) return model;
  const shortVendor = preset?.label.split('（')[0]?.trim();
  return shortVendor || null;
}

function resolveBadgeLabel(
  effectiveEngine: AiEffectiveEngine,
  byokModelLabel: string | null
): string {
  switch (effectiveEngine) {
    case 'cloud_official':
      return '官方 AI · gemini-3-flash';
    case 'byok_unlocked':
      return `个人模型 · ${byokModelLabel || 'BYOK'}`;
    case 'byok_locked':
      return '个人密钥待解锁';
    case 'local_offline':
      return '离线引擎 · 登录享官方 AI';
  }
}

export function getAiCapabilityStatusSnapshot(): AiCapabilityStatusSnapshot {
  const transportPref = getAiTransportPreference();
  const session = getCloudAuthSession();
  const isCloudLoggedIn = isCloudAuthenticated();
  const cloudAccountLabel =
    isCloudLoggedIn && session?.user
      ? session.user.displayName?.trim() || session.user.account?.trim() || null
      : null;

  const byokConfigured = isByokConfigured();
  const byokEncrypted = isVaultEncrypted();
  const byokUnlocked = byokConfigured && isVaultSessionUnlocked();
  const byokModelLabel = resolveByokModelLabel(byokConfigured);
  const byokReady = byokConfigured && byokUnlocked;

  let effectiveEngine: AiEffectiveEngine;
  if (transportPref === 'byok_first' && byokReady) {
    effectiveEngine = 'byok_unlocked';
  } else if (isCloudLoggedIn) {
    effectiveEngine = 'cloud_official';
  } else if (byokReady) {
    effectiveEngine = 'byok_unlocked';
  } else if (byokConfigured && !byokUnlocked) {
    effectiveEngine = 'byok_locked';
  } else {
    effectiveEngine = 'local_offline';
  }

  const hasLiveAi =
    effectiveEngine === 'cloud_official' || effectiveEngine === 'byok_unlocked';
  const badgeLabel = resolveBadgeLabel(effectiveEngine, byokModelLabel);

  return {
    effectiveEngine,
    transportPref,
    isCloudLoggedIn,
    cloudAccountLabel,
    byokConfigured,
    byokEncrypted,
    byokUnlocked,
    byokModelLabel,
    hasLiveAi,
    badgeLabel,
  };
}

function isSameSnapshot(
  a: AiCapabilityStatusSnapshot,
  b: AiCapabilityStatusSnapshot
): boolean {
  return (
    a.effectiveEngine === b.effectiveEngine &&
    a.transportPref === b.transportPref &&
    a.isCloudLoggedIn === b.isCloudLoggedIn &&
    a.cloudAccountLabel === b.cloudAccountLabel &&
    a.byokConfigured === b.byokConfigured &&
    a.byokEncrypted === b.byokEncrypted &&
    a.byokUnlocked === b.byokUnlocked &&
    a.byokModelLabel === b.byokModelLabel &&
    a.hasLiveAi === b.hasLiveAi &&
    a.badgeLabel === b.badgeLabel
  );
}

export function useAiCapabilityStatus(): UseAiCapabilityStatusResult {
  const [snapshot, setSnapshot] = useState<AiCapabilityStatusSnapshot>(() =>
    getAiCapabilityStatusSnapshot()
  );

  useEffect(() => {
    const syncSnapshot = () => {
      const next = getAiCapabilityStatusSnapshot();
      setSnapshot((prev) => (isSameSnapshot(prev, next) ? prev : next));
    };
    syncSnapshot();
    const unsubAuth = subscribeCloudAuth(() => {
      syncSnapshot();
    });
    const unsubCap = subscribeAiCapabilityChange(() => {
      syncSnapshot();
    });
    return () => {
      unsubAuth();
      unsubCap();
    };
  }, []);

  const setTransportPref = useCallback((pref: AiTransportPreference) => {
    setAiTransportPreference(pref);
  }, []);

  return {
    ...snapshot,
    setTransportPref,
  };
}
