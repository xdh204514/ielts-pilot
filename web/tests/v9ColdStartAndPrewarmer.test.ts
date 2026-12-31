// @vitest-environment happy-dom
import fs from 'node:fs';
import path from 'node:path';
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/App';
import {
  buildFlowStepId,
  clearV8MemoryCaches,
  db,
  getStudyDayKey,
  loadV8GeneralChunks,
} from '../src/db/db';
import {
  FAUSA_AUDIO_CACHE_NAME,
  loadMediaAsset,
} from '../src/engine/mediaAssetLoader';
import {
  DATA_PACK_CACHE_NAME,
  resetPackPrewarmerForTests,
  scheduleIdlePackPrewarm,
} from '../src/engine/packPrewarmer';
import { FamilyAlbumStage } from '../src/features/fausa/FamilyAlbumStage';
import { resetFausaStoreForTests } from '../src/features/fausa/fausaStore';
import { FamilyAlbumView } from '../src/features/fausa/FamilyAlbumView';
import { FoundationHubView } from '../src/features/foundation/FoundationHubView';
import { FoundationShelfView } from '../src/features/foundation/FoundationShelfView';
import { ImmersionStudioView } from '../src/features/foundation/ImmersionStudioView';
import type { FausaEpisode, FausaManifest } from '../src/features/fausa/types';
import { V8ManifestSchema } from '../src/types/v8';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const PACKS_DIR = path.resolve(__dirname, '../public/packs');

function readJsonFile(relPath: string): unknown {
  return JSON.parse(fs.readFileSync(path.join(PACKS_DIR, relPath), 'utf-8'));
}

async function flushUi(rounds = 6, delayMs = 20): Promise<void> {
  for (let i = 0; i < rounds; i++) {
    await act(async () => {
      await new Promise((r) => setTimeout(r, delayMs));
    });
  }
}

class MemoryCache {
  private store = new Map<string, Response>();

  async match(req: RequestInfo | URL): Promise<Response | undefined> {
    const key = typeof req === 'string' ? req : req instanceof URL ? req.toString() : req.url;
    const hit = this.store.get(key);
    return hit ? hit.clone() : undefined;
  }

  async put(req: RequestInfo | URL, resp: Response): Promise<void> {
    const key = typeof req === 'string' ? req : req instanceof URL ? req.toString() : req.url;
    this.store.set(key, resp.clone());
  }

  keysList(): string[] {
    return Array.from(this.store.keys());
  }
}

class MemoryCacheStorage {
  private buckets = new Map<string, MemoryCache>();

  async open(name: string): Promise<Cache> {
    let bucket = this.buckets.get(name);
    if (!bucket) {
      bucket = new MemoryCache();
      this.buckets.set(name, bucket);
    }
    return bucket as unknown as Cache;
  }

  getBucket(name: string): MemoryCache | undefined {
    return this.buckets.get(name);
  }
}

const SAMPLE_EPISODE: FausaEpisode = {
  id: 1,
  title: '46 Linden Street',
  titleCn: '林登大街46号',
  acts: [
    {
      actId: 'e01_a1',
      actIndex: 1,
      label: 'Act I',
      audioFile: 'e01_a1.mp3',
      lines: [
        {
          en: 'Excuse me. My name is Richard Stewart.',
          cn: '打扰一下，我叫 Richard Stewart。',
          start: 1.0,
          end: 3.5,
        },
        {
          en: "I'm a photographer.",
          cn: '我是一名摄影师。',
          start: 3.6,
          end: 5.2,
        },
      ],
    },
  ],
};

const SAMPLE_FAUSA_MANIFEST: FausaManifest = {
  version: '1.0.0',
  episodeCount: 26,
  actCount: 78,
  lineCount: 1560,
  episodes: Array.from({ length: 26 }, (_, epIdx) => {
    const epNum = epIdx + 1;
    if (epNum === 1) {
      return {
        ...SAMPLE_EPISODE,
        acts: [
          SAMPLE_EPISODE.acts[0],
          { ...SAMPLE_EPISODE.acts[0], actId: 'e01_a2', actIndex: 2, label: 'Act II', audioFile: 'e01_a2.mp3' },
          { ...SAMPLE_EPISODE.acts[0], actId: 'e01_a3', actIndex: 3, label: 'Act III', audioFile: 'e01_a3.mp3' },
        ],
      };
    }
    const epTag = `e${String(epNum).padStart(2, '0')}`;
    return {
      id: epNum,
      title: `Episode ${epNum}`,
      titleCn: `第 ${epNum} 集`,
      acts: [1, 2, 3].map((aIdx) => ({
        actId: `${epTag}_a${aIdx}`,
        actIndex: aIdx,
        label: `Act ${aIdx}`,
        audioFile: `${epTag}_a${aIdx}.mp3`,
        lines: SAMPLE_EPISODE.acts[0].lines,
      })),
    };
  }),
};

describe('V9 PR-2.3 — Non-Blocking Instant Cold Start, Idle Pack Prewarmer, Safari MediaAssetLoader & FAUSA Progress', () => {
  let container: HTMLDivElement;
  let root: Root | null = null;
  let mockCaches: MemoryCacheStorage;

  beforeEach(async () => {
    clearV8MemoryCaches();
    resetPackPrewarmerForTests();
    resetFausaStoreForTests();
    await db.delete();
    await db.open();
    sessionStorage.clear();
    localStorage.clear();
    window.location.hash = '#/today';

    mockCaches = new MemoryCacheStorage();
    vi.stubGlobal('caches', mockCaches);
    Object.defineProperty(navigator, 'onLine', {
      value: true,
      configurable: true,
    });
    Object.defineProperty(window, 'matchMedia', {
      value: (query: string) => ({
        matches: false,
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
      }),
      configurable: true,
    });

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
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('1) renders <App /> Today screen immediately BEFORE slow starter_public.json & reading_vocab_core.json resolve, then hydrates DB seamlessly in background', async () => {
    const rawManifest = readJsonFile('v8/manifest.json');
    const starterPack = readJsonFile('starter_public.json');
    const readingVocab = readJsonFile('reading_vocab_core.json');

    let resolveStarterFetch!: (resp: Response) => void;
    const slowStarterPromise = new Promise<Response>((resolve) => {
      resolveStarterFetch = resolve;
    });

    let starterRequested = false;
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes('v8/manifest.json')) {
          return new Response(JSON.stringify(rawManifest), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          });
        }
        if (url.includes('starter_public.json')) {
          starterRequested = true;
          return slowStarterPromise;
        }
        if (url.includes('reading_vocab_core.json')) {
          return new Response(JSON.stringify(readingVocab), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          });
        }
        return new Response(JSON.stringify({}), { status: 404 });
      })
    );

    // Returning learner profile (no pre-imported starter_public.json yet!)
    await db.profile.put({
      id: 'singleton',
      targetLevel: 'ielts_65_70',
      pureEnglishMode: false,
      dailyMinutes: 30,
      defaultSpeed: 1.0,
      accent: 'en-GB',
      importedPacks: [],
      streakDays: 3,
      lastActiveDayKey: '2026-12-28',
      onboardingStage: 'done',
      onboardingDone: true,
      postOnboardingOpens: 2,
    });

    root = createRoot(container);
    await act(async () => {
      root!.render(React.createElement(App));
    });
    await flushUi(8, 25);

    // First paint MUST already show Today screen & 4+1 navigation WHILE starter_public.json is still pending!
    expect(starterRequested).toBe(true);
    expect(await db.listeningItems.count()).toBe(0);
    expect(container.textContent).not.toContain('正在加载英语底座与多标尺实战本地数据包');
    expect(container.textContent).toContain('今天');
    expect(container.textContent).toContain('英语基础');
    expect(container.textContent).toContain('雅思实战');
    expect(container.textContent).toContain('复习库');
    expect(container.textContent).toContain('我的');

    // Now let slow starter_public.json finish in background -> DB populates without UI disruption
    await act(async () => {
      resolveStarterFetch(
        new Response(JSON.stringify(starterPack), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      );
    });

    for (let i = 0; i < 40; i++) {
      if ((await db.listeningItems.count()) > 600 && (await db.readingVocabItems.count()) > 2500) {
        break;
      }
      await flushUi(1, 30);
    }

    expect(await db.listeningItems.count()).toBeGreaterThan(600);
    expect(await db.writingItems.count()).toBe(14);
    expect(await db.readingVocabItems.count()).toBeGreaterThan(2500);
  });

  it('2) packPrewarmer prewarms active track + L2 packs via requestIdleCallback AND Safari setTimeout fallback, supports cancel, and skips when offline', async () => {
    const manifest = V8ManifestSchema.parse(readJsonFile('v8/manifest.json'));
    const generalChunksRaw = readJsonFile('v8/general_chunks.json');

    const fetchedUrls: string[] = [];
    const fetchSpy = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      fetchedUrls.push(url);
      const body = url.includes('general_chunks.json') ? generalChunksRaw : { ok: true, url };
      return new Response(JSON.stringify(body), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    });
    vi.stubGlobal('fetch', fetchSpy);

    // (a) Offline mode MUST skip immediately with zero fetches
    Object.defineProperty(navigator, 'onLine', { value: false, configurable: true });
    const offlineHandle = scheduleIdlePackPrewarm({
      activeTrackId: 'ielts',
      manifest,
      initialDelayMs: 5,
      stepDelayMs: 5,
    });
    const offlineRes = await offlineHandle.done;
    expect(offlineRes.skippedOffline).toBe(true);
    expect(offlineRes.warmedUrls).toHaveLength(0);
    expect(fetchSpy).not.toHaveBeenCalled();

    // (b) Online with requestIdleCallback -> active track packs first, then L2 core packs into CacheStorage
    Object.defineProperty(navigator, 'onLine', { value: true, configurable: true });
    vi.stubGlobal(
      'requestIdleCallback',
      vi.fn((cb: (deadline: { didTimeout: boolean; timeRemaining: () => number }) => void) => {
        const id = window.setTimeout(
          () => cb({ didTimeout: false, timeRemaining: () => 25 }),
          1
        );
        return id;
      })
    );
    vi.stubGlobal('cancelIdleCallback', vi.fn((id: number) => window.clearTimeout(id)));

    const ricHandle = scheduleIdlePackPrewarm({
      activeTrackId: 'ielts',
      manifest,
    });
    const ricSummary = await ricHandle.done;
    expect(ricSummary.schedulerUsed).toBe('requestIdleCallback');
    expect(ricSummary.skippedOffline).toBe(false);
    expect(ricSummary.warmedUrls[0]).toContain('packs/v8/ielts_drills.json?v=');
    expect(
      ricSummary.warmedUrls.some((u) => u.includes('packs/v8/ielts_listening_course.json?v='))
    ).toBe(true);
    expect(
      ricSummary.warmedUrls.some((u) => u.includes('packs/v8/l2_grammar_course.json?v='))
    ).toBe(true);
    expect(
      ricSummary.warmedUrls.some((u) => u.includes('packs/v8/foundation_spine.json'))
    ).toBe(false);
    expect(
      ricSummary.warmedUrls.some((u) => u.includes('packs/v8/ielts_guides.json'))
    ).toBe(false);
    expect(ricSummary.warmedUrls.some((u) => u.includes('packs/v8/general_chunks.json?v='))).toBe(
      true
    );
    expect(ricSummary.warmedUrls.some((u) => u.includes('packs/lookup_dict.json?v='))).toBe(true);

    const dataBucket = mockCaches.getBucket(DATA_PACK_CACHE_NAME);
    expect(dataBucket).toBeDefined();
    expect(dataBucket!.keysList().length).toBe(ricSummary.warmedUrls.length);

    // Going offline AFTER prewarm -> L2 loader still succeeds directly from CacheStorage!
    clearV8MemoryCaches();
    // Restore manifest hash in memory so resolvePackUrl produces the exact versioned key
    const { injectV8ManifestForTests } = await import('../src/db/schema');
    injectV8ManifestForTests(manifest);
    Object.defineProperty(navigator, 'onLine', { value: false, configurable: true });
    fetchSpy.mockClear();

    const offlineGeneralChunks = await loadV8GeneralChunks();
    expect(offlineGeneralChunks).not.toBeNull();
    expect(offlineGeneralChunks!.items.length).toBeGreaterThan(100);
    expect(fetchSpy).not.toHaveBeenCalled();

    // (c) Safari fallback (requestIdleCallback === undefined) -> uses setTimeout fallback & supports cancel()
    Object.defineProperty(navigator, 'onLine', { value: true, configurable: true });
    vi.stubGlobal('requestIdleCallback', undefined);
    vi.stubGlobal('cancelIdleCallback', undefined);
    mockCaches = new MemoryCacheStorage();
    vi.stubGlobal('caches', mockCaches);
    resetPackPrewarmerForTests();

    const safariHandle = scheduleIdlePackPrewarm({
      activeTrackId: 'general',
      manifest,
      initialDelayMs: 5,
      stepDelayMs: 5,
    });
    const safariSummary = await safariHandle.done;
    expect(safariSummary.schedulerUsed).toBe('setTimeout');
    expect(safariSummary.warmedUrls.length).toBeGreaterThanOrEqual(12);

    // Verify cancellation stops remaining queue
    mockCaches = new MemoryCacheStorage();
    vi.stubGlobal('caches', mockCaches);
    resetPackPrewarmerForTests();
    const cancelHandle = scheduleIdlePackPrewarm({
      activeTrackId: 'ielts',
      manifest,
      initialDelayMs: 80,
      stepDelayMs: 80,
    });
    cancelHandle.cancel();
    const cancelledSummary = await cancelHandle.done;
    expect(cancelledSummary.cancelled).toBe(true);
    expect(cancelledSummary.warmedUrls).toHaveLength(0);
  });

  it('3) MediaAssetLoader caches full 200 CORS Blob into CacheStorage, serves offline from cache, revokes ObjectURL safely, and exposes offline fallback CTA', async () => {
    const createObjSpy = vi
      .spyOn(URL, 'createObjectURL')
      .mockImplementation(() => 'blob:https://ielts.local/safari-fausa-e01a1');
    const revokeObjSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});

    const audioBytes = new Uint8Array([0x49, 0x44, 0x33, 0x04, 0x00, 0x11, 0x22, 0x33]);
    const corsAudioFetch = vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      expect(init?.mode).toBe('cors');
      return new Response(audioBytes, {
        status: 200,
        headers: { 'Content-Type': 'audio/mpeg' },
      });
    });
    vi.stubGlobal('fetch', corsAudioFetch);

    const candidateUrl = 'https://audio.204514.xyz/fausa/audio/e01_a1.mp3';

    // First load (online) -> fetches full 200 via CORS, stores in ielts-r2-cors-audio-v7, returns blob: URL
    const loaded1 = await loadMediaAsset([candidateUrl], { revokeDelayMs: 15 });
    expect(loaded1.sourceKind).toBe('network-blob');
    expect(loaded1.fromCache).toBe(false);
    expect(loaded1.isObjectUrl).toBe(true);
    expect(loaded1.src).toBe('blob:https://ielts.local/safari-fausa-e01a1');
    expect(corsAudioFetch).toHaveBeenCalledTimes(1);

    const audioBucket = mockCaches.getBucket(FAUSA_AUDIO_CACHE_NAME);
    expect(audioBucket?.keysList()).toContain(candidateUrl);

    // Deferred Safari-safe revokeObjectURL: not revoked synchronously on release(), revoked after delay
    loaded1.release();
    expect(revokeObjSpy).not.toHaveBeenCalled();
    await new Promise((r) => setTimeout(r, 30));
    expect(revokeObjSpy).toHaveBeenCalledWith('blob:https://ielts.local/safari-fausa-e01a1');

    // Second load WHILE OFFLINE -> hits CacheStorage full 200 Blob with ZERO network fetch!
    Object.defineProperty(navigator, 'onLine', { value: false, configurable: true });
    corsAudioFetch.mockClear();
    const loadedOfflineCached = await loadMediaAsset([candidateUrl], { revokeDelayMs: 0 });
    expect(loadedOfflineCached.sourceKind).toBe('cache-blob');
    expect(loadedOfflineCached.fromCache).toBe(true);
    expect(loadedOfflineCached.offlineUncached).toBe(false);
    expect(corsAudioFetch).not.toHaveBeenCalled();
    expect(createObjSpy).toHaveBeenCalledTimes(2);
    loadedOfflineCached.release();

    // Uncached act WHILE OFFLINE -> shows one-click fallback button navigating to #/foundation/immersion?sub=articles
    const uncachedEpisode: FausaEpisode = {
      ...SAMPLE_EPISODE,
      acts: [
        {
          ...SAMPLE_EPISODE.acts[0],
          actId: 'e09_a2',
          audioFile: 'e09_a2_uncached.mp3',
        },
      ],
    };

    root = createRoot(container);
    await act(async () => {
      root!.render(
        React.createElement(FamilyAlbumStage, {
          episode: uncachedEpisode,
          act: uncachedEpisode.acts[0],
          isCompleted: false,
          subtitleMode: 'bilingual',
          playbackRate: 1.0,
          hasPrevAct: false,
          hasNextAct: false,
          onToggleCompleted: () => {},
          onSubtitleModeChange: () => {},
          onPlaybackRateChange: () => {},
          onPrevAct: () => {},
          onNextAct: () => {},
        })
      );
    });
    await flushUi(6);

    const fallbackBtn = container.querySelector<HTMLButtonElement>(
      '[data-fausa-offline-fallback="true"]'
    );
    expect(fallbackBtn).not.toBeNull();
    expect(fallbackBtn!.textContent).toContain(
      '离线未缓存？一键切换内置专栏精读完成今日输入'
    );

    await act(async () => {
      fallbackBtn!.click();
    });
    expect(window.location.hash).toBe('#/foundation/immersion?sub=articles');
  });

  it('4) FAUSA act completion increments dailyActivityShards.listeningCount idempotently and updates live X / 78 幕 across Shelf, Studio & Theater', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes('episodes.json')) {
          return new Response(JSON.stringify(SAMPLE_FAUSA_MANIFEST), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          });
        }
        if (url.endsWith('.mp3')) {
          return new Response(new Uint8Array([1, 2, 3, 4]), {
            status: 200,
            headers: { 'Content-Type': 'audio/mpeg' },
          });
        }
        return new Response(JSON.stringify({}), { status: 404 });
      })
    );

    root = createRoot(container);
    await act(async () => {
      root!.render(
        React.createElement(
          'div',
          null,
          React.createElement(FoundationShelfView, {
            lastCourseId: 'immersion',
            metrics: {},
            onOpenCourse: () => {},
          }),
          React.createElement(ImmersionStudioView, {
            initialSub: 'fausa',
            onSelectFausaAct: () => {},
            onNotify: () => {},
          }),
          React.createElement(FamilyAlbumView, {
            onSelectActRoute: () => {},
            onNotify: () => {},
          })
        )
      );
    });
    await flushUi(10, 25);

    // Initially 0 / 78 幕 across FoundationShelfView, ImmersionStudioView, and FamilyAlbumView
    const shelfCard = container.querySelector('[data-shelf-studio-card="immersion"]')!;
    const studioTab = container.querySelector('[data-immersion-studio-tab="fausa"]')!;
    expect(shelfCard.textContent).toContain('0 / 78 幕');
    expect(studioTab.textContent).toContain('0 / 78 幕');
    expect(container.textContent).toContain('已精听 0 / 78 幕');

    // Click "标记已精听" inside FamilyAlbumStage
    const completeBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('标记已精听')
    )!;
    expect(completeBtn).toBeDefined();

    await act(async () => {
      completeBtn.click();
    });
    await flushUi(10, 25);

    // Verify Dexie itemProgress(module: 'fausa', status: 'mastered') & dailyActivityShards.listeningCount === 1
    const fausaItems = await db.itemProgress.where('module').equals('fausa').toArray();
    expect(fausaItems).toHaveLength(1);
    expect(fausaItems[0].itemId).toBe('fausa:e01_a1');
    expect(fausaItems[0].status).toBe('mastered');

    const dayKey = getStudyDayKey();
    const shards = await db.dailyActivityShards.where('dayKey').equals(dayKey).toArray();
    expect(shards).toHaveLength(1);
    expect(shards[0].listeningCount).toBe(1);
    expect(shards[0].completedSteps).toContain(buildFlowStepId('fausa', dayKey));

    // Live X / 78 幕 updated to 1 / 78 幕 across ALL 3 views (Shelf, ImmersionStudio tab, FamilyAlbumView)!
    expect(shelfCard.textContent).toContain('1 / 78 幕');
    expect(studioTab.textContent).toContain('1 / 78 幕');
    expect(container.textContent).toContain('已精听 1 / 78 幕');

    // Also verify FoundationHubView full shelf formats `1 / 78 幕`
    await act(async () => {
      root!.render(
        React.createElement(FoundationHubView, {
          tab: 'vocab',
          onSelectTab: () => {},
          onOpenClinicAtom: () => {},
          onSelectFausaAct: () => {},
          onNotify: () => {},
        })
      );
    });
    await flushUi(8, 20);
    const hubImmersionCard = container.querySelector('[data-shelf-studio-card="immersion"]')!;
    expect(hubImmersionCard.textContent).toContain('1 / 78 幕');
  });
});
