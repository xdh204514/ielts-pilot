// @vitest-environment happy-dom
import fs from 'node:fs';
import path from 'node:path';
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { clearV8MemoryCaches, db } from '../src/db/db';
import {
  classifyCoverageBand,
  cleanByocRawText,
  evaluateImmersionCoverage,
  getRecommendedCefrsForTargetLevel,
  normalizeCefrLevel,
  parseSubtitleCues,
  vocabDimLevelToBaselineCefr,
} from '../src/engine/byocEngine';
import {
  injectLookupDictForTests,
  injectRootLookupIndexForTests,
  type LookupDictPack,
} from '../src/engine/wordLookup';
import { ByocStudioView } from '../src/features/foundation/ByocStudioView';
import { ImmersionLibraryShelf } from '../src/features/foundation/ImmersionLibraryShelf';
import {
  V8ImmersionLibraryPackSchema,
  type ImmersionArticle,
  type V8ImmersionLibraryPack,
} from '../src/types/v8';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const MOCK_DICT: LookupDictPack = {
  version: 'test-v83b',
  entries: {
    morning: { p: '/ˈmɔːnɪŋ/', s: 'MORN·ing', pos: 'n.', zh: '早晨', cefr: 'A1' },
    habit: { p: '/ˈhæbɪt/', s: 'HAB·it', pos: 'n.', zh: '习惯', cefr: 'A2' },
    focus: { p: '/ˈfəʊkəs/', s: 'FO·cus', pos: 'n.', zh: '专注', cefr: 'B1' },
    hypothesis: { p: '/haɪˈpɒθəsɪs/', s: 'hy·POTH·e·sis', pos: 'n.', zh: '假设', cefr: 'C1' },
    resilient: { p: '/rɪˈzɪliənt/', s: 're·SIL·ient', pos: 'adj.', zh: '有韧性的', cefr: 'C1' },
    accountability: { p: '/əˌkaʊntəˈbɪləti/', s: 'ac·count·a·BIL·i·ty', pos: 'n.', zh: '问责制', cefr: 'C1' },
  },
  inflections: {},
};

const SAMPLE_LIBRARY_ARTICLES: ImmersionArticle[] = [
  {
    articleId: 'imm_test_a2',
    title: 'Clear Morning Habits',
    zhTitle: '清爽的晨间习惯',
    genre: 'workplace_life',
    cefr: 'A2',
    topicTag: 'work_economy',
    wordCount: 28,
    estimatedMinutes: 12,
    summaryZh: '养成简单晨间习惯的方法。',
    text: 'Every morning a simple habit helps people keep good focus at work. When you plan your morning with care, your day stays calm and clear.',
    audioUrl: 'audio/v8/immersion/imm_work_a2.mp3',
    synthesisLabel: '合成语音（Kokoro）',
    durationSec: 12.4,
    cues: [
      {
        idx: 0,
        startSec: 0.15,
        endSec: 5.8,
        text: 'Every morning a simple habit helps people keep good focus at work.',
      },
      {
        idx: 1,
        startSec: 6.15,
        endSec: 12.1,
        text: 'When you plan your morning with care, your day stays calm and clear.',
      },
    ],
    source: {
      origin: 'self_generated',
      license: 'CC BY-SA 4.0',
      attribution: 'Test Fixture',
    },
  },
  {
    articleId: 'imm_test_c1',
    title: 'Resilient Accountability Hypotheses',
    zhTitle: '韧性问责假设',
    genre: 'science_society',
    cefr: 'C1',
    topicTag: 'technology',
    wordCount: 16,
    estimatedMinutes: 18,
    summaryZh: '高阶词密度测试文章。',
    text: 'Resilient accountability hypothesis frameworks test empirical cognitive assumptions across complex institutional environments without shortcuts.',
    audioUrl: 'audio/v8/immersion/imm_sci_c1.mp3',
    synthesisLabel: '合成语音（Kokoro）',
    durationSec: 9.2,
    cues: [
      {
        idx: 0,
        startSec: 0.15,
        endSec: 9.0,
        text: 'Resilient accountability hypothesis frameworks test empirical cognitive assumptions across complex institutional environments without shortcuts.',
      },
    ],
    source: {
      origin: 'OpenStax Psychology 2e (adapted)',
      license: 'CC BY 4.0',
      attribution: 'OpenStax (CC BY 4.0)',
      url: 'https://openstax.org/',
    },
  },
];

const SAMPLE_PACK: V8ImmersionLibraryPack = {
  packId: 'v8_immersion_library',
  version: '8.3.0',
  totalArticles: 2,
  genres: [
    { genreId: 'workplace_life', title: '现代职场与实用生活', subtitle: '职场与生活' },
    { genreId: 'science_society', title: '科技、心理与社会观察', subtitle: '科技与社会' },
  ],
  articles: SAMPLE_LIBRARY_ARTICLES,
};

const mountedRoots: Array<{ root: Root; container: HTMLDivElement }> = [];

async function flushUi(rounds = 4): Promise<void> {
  for (let i = 0; i < rounds; i++) {
    await act(async () => {
      await new Promise((r) => setTimeout(r, 15));
    });
  }
}

async function mountComponent(el: React.ReactElement): Promise<HTMLDivElement> {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  mountedRoots.push({ root, container });
  await act(async () => {
    root.render(el);
  });
  await flushUi();
  return container;
}

beforeEach(async () => {
  await db.delete();
  await db.open();
  clearV8MemoryCaches();
  injectLookupDictForTests(MOCK_DICT);
  injectRootLookupIndexForTests(null);
});

afterEach(async () => {
  while (mountedRoots.length > 0) {
    const entry = mountedRoots.pop()!;
    await act(async () => {
      entry.root.unmount();
    });
    entry.container.remove();
  }
  vi.restoreAllMocks();
});

describe('V8.3b: parseSubtitleCues & cleanByocRawText compatibility', () => {
  it('parses WebVTT cues with headers, NOTE blocks, short/long timestamps, settings, and inline tags', () => {
    const vtt = `WEBVTT
Kind: captions
Language: en

NOTE This is a comment block that should be skipped.

intro-1
00:01.200 --> 00:04.850 align:start position:10%
<i>Hello</i> <c.yellow>world</c>, welcome to
our <b>daily</b> briefing.

00:00:05.500 --> 00:00:09.250
Second <00:06.100>sentence stays clean.

00:10.000 --> 00:09.000
Invalid backwards cue must be dropped.
`;

    const cues = parseSubtitleCues(vtt);
    expect(cues).toHaveLength(2);
    expect(cues[0]).toEqual({
      idx: 0,
      startSec: 1.2,
      endSec: 4.85,
      text: 'Hello world, welcome to our daily briefing.',
    });
    expect(cues[1]).toEqual({
      idx: 1,
      startSec: 5.5,
      endSec: 9.25,
      text: 'Second sentence stays clean.',
    });
  });

  it('parses SRT cues with BOM, CRLF newlines, comma decimals, and preserves cleanByocRawText behavior', () => {
    const srt =
      '\uFEFF1\r\n00:00:01,250 --> 00:00:04,500\r\nFirst line of dialogue.\r\n\r\n2\r\n01:02:03,050 --> 01:02:06,750\r\n{\\an8}<font color="#fff">Second</font> line here.\r\n';

    const cues = parseSubtitleCues(srt);
    expect(cues).toHaveLength(2);
    expect(cues[0]).toEqual({
      idx: 0,
      startSec: 1.25,
      endSec: 4.5,
      text: 'First line of dialogue.',
    });
    expect(cues[1]).toEqual({
      idx: 1,
      startSec: 3723.05,
      endSec: 3726.75,
      text: 'Second line here.',
    });

    // Ensure cleanByocRawText remains intact
    const cleaned = cleanByocRawText(srt);
    expect(cleaned.wasSubtitleCleaned).toBe(true);
    expect(cleaned.text).toContain('First line of dialogue.');
    expect(cleaned.text).toContain('Second line here.');
    expect(cleaned.text).not.toContain('-->');
  });
});

describe('V8.3b: Personal i+1 Coverage Band Classification', () => {
  it('classifies coverage percentages into exact fluency / i+1 / challenge tiers', () => {
    expect(classifyCoverageBand(100)).toMatchObject({
      band: 'fluency',
      tone: 'slate',
      coveragePct: 100,
    });
    expect(classifyCoverageBand(98)).toMatchObject({
      band: 'fluency',
      tone: 'slate',
      badgeText: '98% 熟悉 · 适合盲听流利度',
    });
    expect(classifyCoverageBand(97)).toMatchObject({
      band: 'i_plus_1',
      tone: 'emerald',
      badgeText: '97% 熟悉 · 最佳精读区 (i+1)',
    });
    expect(classifyCoverageBand(92)).toMatchObject({
      band: 'i_plus_1',
      tone: 'emerald',
      badgeText: '92% 熟悉 · 最佳精读区 (i+1)',
    });
    expect(classifyCoverageBand(91)).toMatchObject({
      band: 'challenge',
      tone: 'amber',
      badgeText: '91% 熟悉 · 生词较多，挑战级',
    });
    expect(classifyCoverageBand(70)).toMatchObject({
      band: 'challenge',
      tone: 'amber',
    });
  });

  it('recomputes article coverage dynamically as user knownWords grow and maps targetLevel CEFRs', () => {
    const lowKnown = evaluateImmersionCoverage({
      text: SAMPLE_LIBRARY_ARTICLES[1].text,
      dict: MOCK_DICT,
      knownWords: new Set<string>(),
      enrolledWords: new Set<string>(),
    });
    const highKnown = evaluateImmersionCoverage({
      text: SAMPLE_LIBRARY_ARTICLES[1].text,
      dict: MOCK_DICT,
      knownWords: new Set([
        'resilient',
        'accountability',
        'hypothesis',
        'frameworks',
        'test',
        'empirical',
        'cognitive',
        'assumptions',
        'across',
        'complex',
        'institutional',
        'environments',
        'shortcuts',
      ]),
      enrolledWords: new Set<string>(),
    });

    expect(lowKnown.band).toBe('challenge');
    expect(highKnown.coveragePct).toBeGreaterThan(lowKnown.coveragePct);
    expect(highKnown.band).toBe('fluency');

    expect(getRecommendedCefrsForTargetLevel('rehab_55')).toEqual(['A2', 'B1']);
    expect(getRecommendedCefrsForTargetLevel('ielts_65_70')).toEqual(['B1', 'B2']);
    expect(getRecommendedCefrsForTargetLevel('mastery_75_plus')).toEqual(['B2', 'C1']);

    // P1-5: B2+ normalization and CAT vocab baseline CEFR progression
    expect(normalizeCefrLevel('B2+')).toBe('B2');
    expect(vocabDimLevelToBaselineCefr(undefined)).toBe('A2');
    expect(vocabDimLevelToBaselineCefr(0)).toBe('A1');
    expect(vocabDimLevelToBaselineCefr(1)).toBe('A2');
    expect(vocabDimLevelToBaselineCefr(2)).toBe('B1');
    expect(vocabDimLevelToBaselineCefr(3)).toBe('B2');
    expect(vocabDimLevelToBaselineCefr(4)).toBe('C1');

    const b2PlusDict: LookupDictPack = {
      version: 'test-b2plus',
      entries: {
        ...MOCK_DICT.entries,
        framework: { pos: 'n.', zh: '框架', cefr: 'B2+' },
        assumption: { pos: 'n.', zh: '假设', cefr: 'B2+' },
        complex: { pos: 'adj.', zh: '复杂的', cefr: 'B1' },
      },
      inflections: {},
    };
    const textWithB2 =
      'In the morning a good habit can make a complex framework to use with the assumption and work with focus.';
    const a2Cov = evaluateImmersionCoverage({
      text: textWithB2,
      dict: b2PlusDict,
      knownWords: new Set<string>(),
      enrolledWords: new Set<string>(),
      baselineCefr: 'A2',
    });
    const b2Cov = evaluateImmersionCoverage({
      text: textWithB2,
      dict: b2PlusDict,
      knownWords: new Set<string>(),
      enrolledWords: new Set<string>(),
      baselineCefr: 'B2',
    });
    expect(a2Cov.band).toBe('challenge');
    expect(b2Cov.coveragePct).toBeGreaterThan(a2Cov.coveragePct);
    expect(b2Cov.band).toBe('fluency');
  });
});

describe('V8.3b: Pack Schema, ImmersionLibraryShelf & BYOC Local Audio Lifecycle', () => {
  it('validates real web/public/packs/v8/immersion_library.json against V8ImmersionLibraryPackSchema', () => {
    const packPath = path.resolve(__dirname, '../public/packs/v8/immersion_library.json');
    const raw = JSON.parse(fs.readFileSync(packPath, 'utf-8'));
    const parsed = V8ImmersionLibraryPackSchema.parse(raw);

    expect(parsed.articles.length).toBeGreaterThanOrEqual(16);
    expect(parsed.articles.length).toBe(18);
    expect(parsed.genres.length).toBe(4);
    for (const art of parsed.articles) {
      expect(art.wordCount).toBeGreaterThanOrEqual(150);
      expect(art.wordCount).toBeLessThanOrEqual(480);
      expect(art.cues && art.cues.length).toBeGreaterThanOrEqual(4);
      expect(art.audioUrl.startsWith('audio/v8/immersion/')).toBe(true);
    }
  });

  it('renders ImmersionLibraryShelf with i+1 badges, 2D filters, and article selection', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => SAMPLE_PACK,
    } as Response);

    const onSelectArticle = vi.fn();
    const container = await mountComponent(
      React.createElement(ImmersionLibraryShelf, {
        onSelectArticle,
        onSwitchToFreeImport: vi.fn(),
      })
    );

    expect(container.querySelector('[data-immersion-library-shelf="true"]')).not.toBeNull();
    expect(container.querySelectorAll('[data-immersion-article-card]').length).toBe(2);
    expect(container.querySelectorAll('[data-immersion-coverage-band]').length).toBe(2);
    expect(container.querySelectorAll('[data-immersion-wpm]').length).toBe(2);

    // Filter to C1 only
    const c1Btn = container.querySelector('[data-immersion-cefr-filter="C1"]') as HTMLButtonElement;
    expect(c1Btn).not.toBeNull();
    await act(async () => {
      c1Btn.click();
    });
    await flushUi();
    expect(container.querySelectorAll('[data-immersion-article-card]').length).toBe(1);
    expect(container.querySelector('[data-immersion-article-card="imm_test_c1"]')).not.toBeNull();

    // Launch article
    const launchBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      /开始精读精听/.test(b.textContent || '')
    );
    expect(launchBtn).toBeTruthy();
    await act(async () => {
      launchBtn!.click();
    });
    expect(onSelectArticle).toHaveBeenCalledTimes(1);
    expect(onSelectArticle.mock.calls[0][0].articleId).toBe('imm_test_c1');
  });

  it('persists immersion completion in itemProgress and revokes local ObjectURL cleanly on unmount', async () => {
    const createSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock-local-audio');
    const revokeSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});

    // 1. Library article mode -> mark completed
    const libContainer = await mountComponent(
      React.createElement(ByocStudioView, {
        initialArticle: SAMPLE_LIBRARY_ARTICLES[0],
        onBackToLibrary: vi.fn(),
        onNotify: vi.fn(),
      })
    );

    expect(libContainer.querySelector('[data-immersion-active-article="imm_test_a2"]')).not.toBeNull();
    expect(libContainer.querySelector('[data-byoc-audio-player="true"]')).not.toBeNull();

    const markDoneBtn = libContainer.querySelector('[data-mark-immersion-done="true"]') as HTMLButtonElement;
    expect(markDoneBtn).not.toBeNull();
    await act(async () => {
      markDoneBtn.click();
    });
    await flushUi();

    const saved = await db.itemProgress.get('immersion:imm_test_a2');
    expect(saved).toBeDefined();
    expect(saved?.module).toBe('immersion_library');
    expect(saved?.status).toBe('mastered');

    // 2. Free import mode -> local audio ObjectURL created & revoked on unmount
    const freeContainer = await mountComponent(
      React.createElement(ByocStudioView, {
        onNotify: vi.fn(),
      })
    );
    const audioInput = freeContainer.querySelector('input[type="file"][accept*="audio"]') as HTMLInputElement;
    expect(audioInput).not.toBeNull();

    const mockFile = new File([new Uint8Array([1, 2, 3])], 'ted_talk.mp3', { type: 'audio/mpeg' });
    Object.defineProperty(audioInput, 'files', { value: [mockFile], configurable: true });
    await act(async () => {
      audioInput.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await flushUi();

    expect(createSpy).toHaveBeenCalledTimes(1);
    expect(freeContainer.querySelector('[data-byoc-audio-player="true"]')).not.toBeNull();

    // Unmount last mounted root (freeContainer) and verify URL.revokeObjectURL called
    const last = mountedRoots.pop()!;
    await act(async () => {
      last.root.unmount();
    });
    last.container.remove();
    expect(revokeSpy).toHaveBeenCalledWith('blob:mock-local-audio');
  });
});
