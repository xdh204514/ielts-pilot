// @vitest-environment happy-dom
import fs from 'node:fs';
import path from 'node:path';
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/App';
import {
  buildBenchmarkHash,
  navigateHash,
  parseHashRoute,
  useHashRoute,
} from '../src/app/Router';
import { db, hydrateProfileV9Defaults } from '../src/db/db';
import { BenchmarkArenaHub } from '../src/features/benchmark/BenchmarkArenaHub';
import { IeltsHubView } from '../src/features/ielts/IeltsHubView';
import { FirstDayExperience } from '../src/features/onboarding/FirstDayExperience';
import { SystemSettingsView } from '../src/features/settings/SystemSettingsView';
import type { UserProfileRecord } from '../src/types/pack';
import {
  V8IeltsDrillsPackSchema,
  V8IeltsGuidesPackSchema,
  V8ManifestSchema,
  type V8Manifest,
} from '../src/types/v8';

const PACKS_V8_DIR = path.resolve(__dirname, '../public/packs/v8');

function readV8Json(filename: string): unknown {
  return JSON.parse(fs.readFileSync(path.join(PACKS_V8_DIR, filename), 'utf-8'));
}

async function flushUi(ticks = 6): Promise<void> {
  for (let i = 0; i < ticks; i++) {
    await act(async () => {
      await new Promise((r) => setTimeout(r, 20));
    });
  }
}

describe('PR-2.1 — Dual-Axis Multi-Track Profile, Polymorphic Benchmark Router & examDate/reminderTime Decoupling', () => {
  let host: HTMLDivElement | null = null;
  let root: Root | null = null;

  beforeEach(async () => {
    (globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
      true;
    await db.delete();
    await db.open();
    window.history.replaceState(null, '', '#/today');
    host = document.createElement('div');
    document.body.appendChild(host);
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    if (root) {
      await act(async () => {
        root?.unmount();
      });
      root = null;
    }
    host?.remove();
    host = null;
  });

  it('1) hydrates dual-axis V9 profile losslessly from legacy pureEnglishMode, targetLevel, and CAT tested dimensions mean', () => {
    const pureGeneral = hydrateProfileV9Defaults({
      targetLevel: 'ielts_65_70',
      pureEnglishMode: true,
    });
    expect(pureGeneral.activeTrackId).toBe('general');
    expect(pureGeneral.enrolledTracks?.general?.targetScoreLabel).toBe('B2');
    expect(pureGeneral.baseCefr).toBe('B1');

    const rehabIelts = hydrateProfileV9Defaults({
      targetLevel: 'rehab_55',
      pureEnglishMode: false,
      examDate: '2027-03-15',
    });
    expect(rehabIelts.activeTrackId).toBe('ielts');
    expect(rehabIelts.enrolledTracks?.ielts?.targetScoreLabel).toBe('5.5');
    expect(rehabIelts.enrolledTracks?.ielts?.examDate).toBe('2027-03-15');
    expect(rehabIelts.baseCefr).toBe('A2');

    const masteryIelts = hydrateProfileV9Defaults({
      targetLevel: 'mastery_75_plus',
      pureEnglishMode: false,
    });
    expect(masteryIelts.enrolledTracks?.ielts?.targetScoreLabel).toBe('7.5');
    expect(masteryIelts.baseCefr).toBe('B2');

    // Tested CAT dimensions mean excludes untestedDimensions (e.g. muted listening=0 must not drag C1=4 down!)
    const catWithUntestedListening = hydrateProfileV9Defaults({
      targetLevel: 'rehab_55',
      pureEnglishMode: false,
      catProfile: {
        assessedAt: 1_700_000_000_000,
        mode: 'cat_assessed',
        dimLevels: { vocab: 4, grammar: 4, listening: 0, logic: 4 },
        dimScores: { vocab: 95, grammar: 92, listening: 0, logic: 94 },
        estimatedBand: '7.0+',
        weakestDimension: 'vocab',
        exemptedAtomIds: [],
        untestedDimensions: ['listening'],
      },
    });
    expect(catWithUntestedListening.baseCefr).toBe('C1');

    const catPreA2 = hydrateProfileV9Defaults({
      targetLevel: 'ielts_65_70',
      pureEnglishMode: false,
      catProfile: {
        assessedAt: 1_700_000_000_000,
        mode: 'cat_assessed',
        dimLevels: { vocab: 0, grammar: 0, listening: 0, logic: 0 },
        dimScores: { vocab: 10, grammar: 10, listening: 10, logic: 10 },
        estimatedBand: '<4.0',
        weakestDimension: 'vocab',
        exemptedAtomIds: [],
      },
    });
    expect(catPreA2.baseCefr).toBe('Pre-A2');
  });

  it('2) parses canonical #/benchmark/:trackId/:skill?drillId=... and seamlessly redirects legacy #/ielts/* hashes', async () => {
    expect(parseHashRoute('#/benchmark/cet4/translation?drillId=cet4_tr_01')).toEqual({
      top: 'benchmark',
      trackId: 'cet4',
      skill: 'translation',
      drillId: 'cet4_tr_01',
    });
    expect(parseHashRoute('#/benchmark/cet6/reading')).toEqual({
      top: 'benchmark',
      trackId: 'cet6',
      skill: 'reading',
      drillId: undefined,
    });
    expect(parseHashRoute('#/benchmark/general/writing')).toEqual({
      top: 'benchmark',
      trackId: 'general',
      skill: 'writing',
      drillId: undefined,
    });

    // Legacy #/ielts/* maps seamlessly to canonical benchmark/ielts
    expect(parseHashRoute('#/ielts')).toEqual({
      top: 'benchmark',
      trackId: 'ielts',
      skill: 'overview',
      drillId: undefined,
    });
    expect(parseHashRoute('#/ielts/reading?drillId=d_read_09')).toEqual({
      top: 'benchmark',
      trackId: 'ielts',
      skill: 'reading',
      drillId: 'd_read_09',
    });

    navigateHash('#/ielts/speaking?drillId=sp_02');
    expect(window.location.hash).toBe('#/benchmark/ielts/speaking?drillId=sp_02');

    // Also test direct browser URL entry `#/ielts/listening?drillId=l_03` via useHashRoute()
    window.history.replaceState(null, '', '#/ielts/listening?drillId=l_03');
    let capturedRoute: ReturnType<typeof parseHashRoute> | null = null;
    const Probe: React.FC = () => {
      capturedRoute = useHashRoute();
      return null;
    };
    root = createRoot(host!);
    await act(async () => {
      root!.render(React.createElement(Probe));
    });
    await flushUi(2);

    expect(window.location.hash).toBe('#/benchmark/ielts/listening?drillId=l_03');
    expect(capturedRoute).toEqual({
      top: 'benchmark',
      trackId: 'ielts',
      skill: 'listening',
      drillId: 'l_03',
    });
  });

  it('3) BenchmarkArenaHub (and backward-compat IeltsHubView re-export) genuinely consumes route.drillId to auto-open drills mode on the exact drill', async () => {
    expect(IeltsHubView).toBe(BenchmarkArenaHub);

    const guidesPack = V8IeltsGuidesPackSchema.parse(readV8Json('ielts_guides.json'));
    const drillsPack = V8IeltsDrillsPackSchema.parse(readV8Json('ielts_drills.json'));
    const targetDrill = drillsPack.drills.reading[3];
    expect(targetDrill).toBeDefined();

    const Harness: React.FC = () => {
      const [skill, setSkill] = React.useState<'overview' | 'listening' | 'reading' | 'writing' | 'speaking'>('overview');
      return React.createElement(BenchmarkArenaHub, {
        trackId: 'ielts',
        skill,
        drillId: targetDrill.drillId,
        useSoftKeyboard: false,
        onSelectSkill: setSkill,
        onOpenStageZero: () => {},
        onOpenCambridgeModal: () => {},
        onNotify: () => {},
        initialGuidesPack: guidesPack,
        initialDrillsPack: drillsPack,
      });
    };

    root = createRoot(host!);
    await act(async () => {
      root!.render(React.createElement(Harness));
    });
    await flushUi(5);

    // Must have auto-switched from 'overview' -> 'reading' AND into 'drills' sub-mode at index 3 (第 4 / ... 题)
    expect(host!.querySelector('[data-ielts-drills-bank="reading"]')).not.toBeNull();
    expect(
      host!.querySelector(`[data-active-drill-id="${targetDrill.drillId}"]`)
    ).not.toBeNull();
    expect(
      host!.querySelector(`[data-drill-dir-item="${targetDrill.drillId}"][data-drill-dir-active="true"]`)
    ).not.toBeNull();
    expect(host!.textContent).toContain(`第 4 / ${drillsPack.drills.reading.length} 题`);
  });

  it('4) dynamically updates slot #3 label across 综合实战 / 雅思实战 / 四级实战 / 六级实战 while strictly preserving 4+1 navigation count', async () => {
    const manifest = V8ManifestSchema.parse(readV8Json('manifest.json')) as V8Manifest;
    const starterRaw = JSON.parse(
      fs.readFileSync(path.resolve(__dirname, '../public/packs/starter_public.json'), 'utf-8')
    );
    const readingVocabRaw = JSON.parse(
      fs.readFileSync(path.resolve(__dirname, '../public/packs/reading_vocab_core.json'), 'utf-8')
    );

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('manifest.json')) {
        return new Response(JSON.stringify(manifest), { status: 200 });
      }
      if (url.includes('starter_public.json')) {
        return new Response(JSON.stringify(starterRaw), { status: 200 });
      }
      if (url.includes('reading_vocab_core.json')) {
        return new Response(JSON.stringify(readingVocabRaw), { status: 200 });
      }
      return new Response('{}', { status: 200 });
    });

    await db.profile.put(
      hydrateProfileV9Defaults({
        id: 'singleton',
        activeTrackId: 'ielts',
        pureEnglishMode: false,
        targetLevel: 'ielts_65_70',
        onboardingDone: true,
        onboardingStage: 'done',
        importedPacks: [
          {
            packId: 'starter_public',
            packName: 'Starter',
            version: manifest.contentVersions.starter_public,
            importedAt: Date.now(),
          },
          {
            packId: 'reading_vocab_core',
            packName: 'Reading Vocab',
            version: manifest.contentVersions.reading_vocab_core,
            importedAt: Date.now(),
          },
        ],
      })
    );
    // Seed 650 dummy listening items so bootstrapStarterPackIfNeeded skips heavy upsert
    await db.listeningItems.bulkPut(
      Array.from({ length: 605 }, (_, i) => ({
        itemId: `l_dummy_${i}`,
        module: 'listening' as const,
        chapterId: 'scene_accommodation',
        chapterTitle: '住宿',
        word: 'hotel',
        answers: ['hotel'],
        pos: 'n.',
        phonetic: '',
        zh: '酒店',
        contextBefore: '',
        contextAfter: '',
        wordLimit: 'ONE WORD',
        speakText: 'hotel',
        tags: ['plural'],
        contentHash: 'h',
      }))
    );

    root = createRoot(host!);
    await act(async () => {
      root!.render(React.createElement(App));
    });
    await flushUi(10);

    const expectedLabels = [
      { trackId: 'ielts' as const, label: '雅思实战' },
      { trackId: 'cet4' as const, label: '四级实战' },
      { trackId: 'cet6' as const, label: '六级实战' },
      { trackId: 'general' as const, label: '综合实战' },
    ];

    for (const { trackId, label } of expectedLabels) {
      await act(async () => {
        await db.profile.update('singleton', {
          activeTrackId: trackId,
          pureEnglishMode: trackId === 'general',
        });
      });
      await flushUi(4);

      const desktopTabs = host!.querySelectorAll('[data-top-nav-tab]');
      const mobileTabs = host!.querySelectorAll('[data-mobile-nav-tab]');
      // Strictly 4 top-level business tabs (+ settings icon = 4+1, ZERO 5th business tab!)
      expect(desktopTabs.length).toBe(4);
      expect(mobileTabs.length).toBe(4);
      expect(desktopTabs[2]?.textContent).toContain(label);
      expect(mobileTabs[2]?.textContent).toContain(label);
    }

    // Verify clicking slot #3 navigates to canonical #/benchmark/general/overview
    const slot3Btn = host!.querySelector('[data-top-nav-tab="benchmark"]') as HTMLButtonElement;
    await act(async () => {
      slot3Btn.click();
    });
    await flushUi(3);
    expect(buildBenchmarkHash('general', 'overview')).toBe('#/benchmark/general/overview');
    expect(window.location.hash).toBe('#/benchmark/general/overview');
  });

  it('5) strictly decouples examDate (shown ONLY when track.hasExamCountdown) from reminderTime (shown UNCONDITIONALLY) in Onboarding & Settings', async () => {
    const manifest = V8ManifestSchema.parse(readV8Json('manifest.json')) as V8Manifest;
    const baseProf: UserProfileRecord = hydrateProfileV9Defaults({
      id: 'singleton',
      activeTrackId: 'general',
      pureEnglishMode: true,
      onboardingDone: false,
      onboardingStage: 'welcome',
      reminderTime: '21:15',
    });
    await db.profile.put(baseProf);

    root = createRoot(host!);
    await act(async () => {
      root!.render(
        React.createElement(FirstDayExperience, {
          profile: baseProf,
          manifest,
          onFinishedOnboarding: async () => {},
          onNotify: () => {},
        })
      );
    });
    await flushUi(3);

    // Under `general` (hasExamCountdown === false): examDate MUST be hidden, reminderTime MUST remain visible!
    expect(host!.querySelector('[data-onboarding-exam-date]')).toBeNull();
    expect(host!.querySelector('[data-onboarding-reminder-time]')).not.toBeNull();

    // Switch to `cet4` in Onboarding -> both examDate and reminderTime visible!
    const cet4OnboardingBtn = host!.querySelector(
      '[data-onboarding-track-btn="cet4"]'
    ) as HTMLButtonElement;
    expect(cet4OnboardingBtn).toBeTruthy();
    await act(async () => {
      cet4OnboardingBtn.click();
    });
    await flushUi(2);
    expect(host!.querySelector('[data-onboarding-exam-date]')).not.toBeNull();
    expect(host!.querySelector('[data-onboarding-reminder-time]')).not.toBeNull();

    // Verify SystemSettingsView under all 4 tracks
    for (const trackId of ['general', 'ielts', 'cet4', 'cet6'] as const) {
      const profForTrack = hydrateProfileV9Defaults({
        ...baseProf,
        activeTrackId: trackId,
        pureEnglishMode: trackId === 'general',
      });
      await act(async () => {
        root!.render(
          React.createElement(SystemSettingsView, {
            tab: 'preferences',
            onSelectTab: () => {},
            profile: profForTrack,
            themeMode: 'system',
            onThemeModeChange: () => {},
            soundOn: true,
            useSoftKeyboard: false,
            onToggleSound: () => {},
            onToggleSoftKeyboard: () => {},
            onPlanUpdated: () => {},
            onNotify: () => {},
          })
        );
      });
      await flushUi(2);

      // reminderTime MUST ALWAYS be visible across ALL tracks!
      expect(host!.querySelector('[data-settings-reminder-time]')).not.toBeNull();
      if (trackId === 'general') {
        expect(host!.querySelector('[data-settings-exam-date]')).toBeNull();
      } else {
        expect(host!.querySelector('[data-settings-exam-date]')).not.toBeNull();
      }
    }
  });
});
