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

describe('<App /> iPad Install Banner Suppression & V8 Backup Overdue Guard', () => {
  let container: HTMLDivElement;
  let root: Root | null = null;

  beforeEach(async () => {
    await db.delete();
    await db.open();
    sessionStorage.clear();
    localStorage.clear();
    window.location.hash = '#/today';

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

    const manifest = readJsonFile('v8/manifest.json');
    const starter = readJsonFile('starter_public.json');
    const readingCore = readJsonFile('reading_vocab_core.json');
    const catPack = readJsonFile('v8/cat_placement.json');
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        const body = url.includes('v8/manifest.json')
          ? manifest
          : url.includes('cat_placement.json')
            ? catPack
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

  it('hides IpadInstallBanner in completion session (opens=0 + sessionStorage marked) and shows it in next session (opens=1)', async () => {
    const manifest = readJsonFile('v8/manifest.json') as {
      contentVersions: { starter_public: string; reading_vocab_core: string };
    };
    const completedProfile: UserProfileRecord = {
      id: 'singleton',
      targetLevel: 'ielts_65_70',
      pureEnglishMode: false,
      dailyMinutes: 30,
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
      firstDayTrialDone: true,
      firstDayCompletedAt: Date.now(),
    };
    await db.profile.put(completedProfile);
    sessionStorage.setItem(POST_ONBOARDING_SESSION_KEY, '1');

    // Session 1: Banner MUST be hidden and postOnboardingOpens stays 0
    root = createRoot(container);
    await act(async () => {
      root!.render(React.createElement(App));
    });
    await flushUi(10);

    expect(container.textContent).not.toContain('建议添加到主屏幕');
    expect((await db.profile.get('singleton'))?.postOnboardingOpens).toBe(0);

    // Unmount and start a NEW session -> postOnboardingOpens increments to 1 -> Banner SHOWS!
    await act(async () => {
      root!.unmount();
    });
    sessionStorage.clear();

    root = createRoot(container);
    await act(async () => {
      root!.render(React.createElement(App));
    });
    for (let i = 0; i < 40; i++) {
      const p = await db.profile.get('singleton');
      if (p?.postOnboardingOpens === 1 && container.textContent?.includes('建议添加到主屏幕')) {
        break;
      }
      await act(async () => {
        await new Promise((r) => setTimeout(r, 30));
      });
    }

    expect((await db.profile.get('singleton'))?.postOnboardingOpens).toBe(1);
    expect(container.textContent).toContain('建议添加到主屏幕');
  });

  it('renders V8 fixed 4+1 navigation tabs when onboarding is done', async () => {
    const manifest = readJsonFile('v8/manifest.json') as {
      contentVersions: { starter_public: string; reading_vocab_core: string };
    };
    await db.profile.put({
      id: 'singleton',
      targetLevel: 'ielts_65_70',
      pureEnglishMode: false,
      dailyMinutes: 30,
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
      onboardingStage: 'done',
      onboardingDone: true,
      postOnboardingOpens: 2,
    });

    root = createRoot(container);
    await act(async () => {
      root!.render(React.createElement(App));
    });
    for (let i = 0; i < 40; i++) {
      if (container.textContent?.includes('今天')) break;
      await act(async () => {
        await new Promise((r) => setTimeout(r, 30));
      });
    }

    expect(container.textContent).toContain('今天');
    expect(container.textContent).toContain('英语基础');
    expect(container.textContent).toContain('雅思实战');
    expect(container.textContent).toContain('复习库');
    expect(container.textContent).toContain('我的');
  });
});
