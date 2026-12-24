import { beforeEach, describe, expect, it } from 'vitest';
import {
  cycleThemeMode,
  getStoredThemeMode,
  normalizeThemeMode,
  resolveIsDark,
  THEME_STORAGE_KEY,
} from '../src/engine/theme';

describe('3-Way Theme Mode Engine (Light / Dark / System)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('defaults to system when storage is empty or invalid', () => {
    expect(getStoredThemeMode()).toBe('system');
    expect(normalizeThemeMode('invalid')).toBe('system');
    localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    expect(getStoredThemeMode()).toBe('dark');
  });

  it('resolves effective dark state across light, dark, and system modes', () => {
    expect(resolveIsDark('light', true)).toBe(false);
    expect(resolveIsDark('light', false)).toBe(false);
    expect(resolveIsDark('dark', false)).toBe(true);
    expect(resolveIsDark('dark', true)).toBe(true);
    expect(resolveIsDark('system', true)).toBe(true);
    expect(resolveIsDark('system', false)).toBe(false);
  });

  it('cycles deterministically system -> light -> dark -> system', () => {
    expect(cycleThemeMode('system')).toBe('light');
    expect(cycleThemeMode('light')).toBe('dark');
    expect(cycleThemeMode('dark')).toBe('system');
  });
});
