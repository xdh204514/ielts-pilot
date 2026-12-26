// @vitest-environment happy-dom
import fs from 'node:fs';
import path from 'node:path';
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/App';
import { db } from '../src/db/db';
import { POST_ONBOARDING_SESSION_KEY } from '../src/engine/firstDayFlow';
import type { UserProfileRecord } from '../src/types/pack';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const PACKS_DIR = path.resolve(__dirname, '../public/packs');

function readJsonFile(relPath: string): unknown {
  return JSON.parse(fs.readFileSync(path.join(PACKS_DIR, relPath), 'utf-8'));
}

async function flushUi(rounds = 8): Promise<void> {
  for (let i = 0; i < rounds; i++) {
    await act(async () => {
      await new Promise((r) => setTimeout(r, 25));
    });
  }
}

describe('<App /> iPad Install Banner Suppression & Legacy Profile Migration', () => {
  let container: HTMLDivElement;
  let root: Root | null = null;

  beforeEach(async () => {
    await db.delete();
    await db.open();
    sessionStorage.clear();
    localStorage.clear();
    window.location.hash = '#/today';

    // Simulate non-standalone iPad touch tablet so IpadInstallBanner renders whenever allowInstallBanner === true
    Object.defineProperty(navigator, 'maxTouchPoints', { value: 5, configurable: true });
    Object.defineProperty(window, 'innerWidth', { value: 820, configurable: true });
    Object.defineProperty(window, 'matchMedia', {
      value: (query: string) => ({
        matches: false,
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
      }),
      configurable: true,
    });

    // Stub fetch for local pack files
    const manifest = readJsonFile('v6/manifest.json');
    const starter = readJsonFile('starter_public.json');
    const readingCore = readJsonFile('reading_vocab_core.json');
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        const body = url.includes('manifest.json')
          ? manifest
          : url.includes('reading_vocab_core.json')
            ? readingCore
            : starter;
        return new Response(JSON.stringify(body), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      })
    );

    container = document.createElement('div');
    document.body.appendChild(container);
  });

  afterEach(async () => {
    if (root) {
      await act(async () => {
        root?.unmount();
      });
      root = null;
    }
    container.remove();
    vi.unstubAllGlobals();
  });

  it('hides IpadInstallBanner in the completion session (opens=0 + sessionStorage marked) and shows it in the next session (opens=1)', async () => {
    const manifest = readJsonFile('v6/manifest.json') as {
      contentVersions: { starter_public: string; reading_vocab_core: string };
    };
    const completedProfile: UserProfileRecord = {
      id: 'singleton',
      targetPreset: '6.5',
      defaultSpeed: 1.2,
      accent: 'en-GB',
      importedPacks: [
        {
          packId: 'starter_public',
          packName: 'starter',
          version: manifest.contentVersions.starter_public,
          importedAt: Date.now(),
        },
        {
          packId: 'reading_vocab_core',
          packName: 'reading',
          version: manifest.contentVersions.reading_vocab_core,
          importedAt: Date.now(),
        },
      ],
      streakDays: 1,
      lastActiveDayKey: '2026-12-26',
      onboardingStage: 'done',
      onboardingDone: true,
      postOnboardingOpens: 0,
      firstDayLessonId: 'L1.1',
      firstDayTrialDone: true,
      firstDayCompletedAt: Date.now(),
    };
    await db.profile.put(completedProfile);
    // Mark current session as already counted (exact state right after completing/skipping first day)
    sessionStorage.setItem(POST_ONBOARDING_SESSION_KEY, '1');

    // Session 1: Banner MUST be hidden and postOnboardingOpens stays 0
    root = createRoot(container);
    await act(async () => {
      root!.render(React.createElement(App));
    });
    await flushUi(10);

    expect(container.textContent).not.toContain('建议添加到主屏幕');
    expect((await db.profile.get('singleton'))?.postOnboardingOpens).toBe(0);

    // Unmount and start a NEW session (sessionStorage cleared) -> postOnboardingOpens increments to 1 -> Banner SHOWS!
    await act(async () => {
      root!.unmount();
    });
    sessionStorage.clear();

    root = createRoot(container);
    await act(async () => {
      root!.render(React.createElement(App));
    });
    await flushUi(10);

    expect((await db.profile.get('singleton'))?.postOnboardingOpens).toBe(1);
    expect(container.textContent).toContain('建议添加到主屏幕');
  });

  it('migrates legacy profiles (no onboardingStage/postOnboardingOpens, existing lessonProgress) to done and shows banner normally', async () => {
    const manifest = readJsonFile('v6/manifest.json') as {
      contentVersions: { starter_public: string; reading_vocab_core: string };
    };
    await db.profile.put({
      id: 'singleton',
      targetPreset: '6.5',
      defaultSpeed: 1.2,
      accent: 'en-GB',
      importedPacks: [
        {
          packId: 'starter_public',
          packName: 'starter',
          version: manifest.contentVersions.starter_public,
          importedAt: Date.now(),
        },
        {
          packId: 'reading_vocab_core',
          packName: 'reading',
          version: manifest.contentVersions.reading_vocab_core,
          importedAt: Date.now(),
        },
      ],
      streakDays: 5,
      lastActiveDayKey: '2026-12-25',
    });
    await db.lessonProgress.put({
      lessonId: 'L1.1',
      stageId: 'stage_1',
      status: 'completed',
      stars: 2,
      completedSteps: 4,
      enrolledVocabCount: 6,
      updatedAt: Date.now(),
    });

    root = createRoot(container);
    await act(async () => {
      root!.render(React.createElement(App));
    });
    await flushUi(10);

    const prof = await db.profile.get('singleton');
    expect(prof?.onboardingStage).toBe('done');
    expect(prof?.postOnboardingOpens).toBeGreaterThanOrEqual(1);
    expect(container.textContent).not.toContain('欢迎开始你的雅思学习计划');
    expect(container.textContent).toContain('建议添加到主屏幕');
  });
});
