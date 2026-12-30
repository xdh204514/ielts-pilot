import { useCallback, useEffect, useState } from 'react';

export type ThemeMode = 'light' | 'dark' | 'system';

export const THEME_STORAGE_KEY = 'ielts_theme_mode';

export type ThemeIconId = 'sun' | 'moon' | 'monitor';

export const THEME_OPTIONS: ReadonlyArray<{
  id: ThemeMode;
  iconId: ThemeIconId;
  label: string;
  shortLabel: string;
}> = [
  { id: 'light', iconId: 'sun', label: '白天', shortLabel: '白天' },
  { id: 'dark', iconId: 'moon', label: '黑夜', shortLabel: '黑夜' },
  { id: 'system', iconId: 'monitor', label: '跟随系统', shortLabel: '跟随' },
];

export function normalizeThemeMode(raw: string | null | undefined): ThemeMode {
  if (raw === 'light' || raw === 'dark' || raw === 'system') {
    return raw;
  }
  return 'system';
}

export function getStoredThemeMode(): ThemeMode {
  try {
    if (typeof localStorage !== 'undefined') {
      return normalizeThemeMode(localStorage.getItem(THEME_STORAGE_KEY));
    }
  } catch {
    // Ignore storage errors
  }
  return 'system';
}

export function resolveIsDark(mode: ThemeMode, systemPrefersDark: boolean): boolean {
  if (mode === 'dark') return true;
  if (mode === 'light') return false;
  return systemPrefersDark;
}

export function cycleThemeMode(current: ThemeMode): ThemeMode {
  if (current === 'system') return 'light';
  if (current === 'light') return 'dark';
  return 'system';
}

export function getSystemPrefersDark(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function applyThemeModeToDocument(mode: ThemeMode): boolean {
  const isDark = resolveIsDark(mode, getSystemPrefersDark());
  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    root.classList.toggle('dark', isDark);
    root.style.colorScheme = isDark ? 'dark' : 'light';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', isDark ? '#111214' : '#F8F7F4');
    }
  }
  return isDark;
}

export function useThemeMode() {
  const [themeMode, setThemeModeState] = useState<ThemeMode>(() => getStoredThemeMode());

  const setThemeMode = useCallback((next: ThemeMode) => {
    setThemeModeState(next);
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      }
    } catch {
      // Ignore storage errors
    }
    applyThemeModeToDocument(next);
  }, []);

  useEffect(() => {
    applyThemeModeToDocument(themeMode);
    if (
      themeMode !== 'system' ||
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function'
    ) {
      return;
    }
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => {
      applyThemeModeToDocument('system');
    };
    mql.addEventListener('change', onChange);
    return () => {
      mql.removeEventListener('change', onChange);
    };
  }, [themeMode]);

  return { themeMode, setThemeMode };
}
