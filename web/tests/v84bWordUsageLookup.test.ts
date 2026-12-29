// @vitest-environment happy-dom
import fs from 'node:fs';
import path from 'node:path';
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GlobalWordLookupLayer } from '../src/components/GlobalWordLookupLayer';
import { LookupText } from '../src/components/LookupText';
import { clearV8MemoryCaches, db, injectV8ManifestForTests } from '../src/db/db';
import {
  BYOC_OOV_PLACEHOLDER_ZH,
  analyzeByocCorpus,
  canEnrollByocWordToFsrs,
} from '../src/engine/byocEngine';
import {
  injectLookupDictForTests,
  injectRootLookupIndexForTests,
  injectWordUsageIndexForTests,
  loadLookupDictionary,
  loadRootLookupIndex,
  loadWordUsageIndex,
  lookupEnglishWord,
  openGlobalWordLookup,
  resolveWordUsageSync,
  type LookupDictPack,
} from '../src/engine/wordLookup';
import { ByocStudioView } from '../src/features/foundation/ByocStudioView';
import {
  V8ManifestSchema,
  V8RootLookupIndexSchema,
  V8WordUsageIndexPackSchema,
  type V8WordUsageIndexPack,
} from '../src/types/v8';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const PACKS_DIR = path.resolve(__dirname, '../public/packs');
const V8_DIR = path.join(PACKS_DIR, 'v8');

function readJson<T>(absPath: string): T {
  return JSON.parse(fs.readFileSync(absPath, 'utf-8')) as T;
}

describe('V8.4b Rich Word Usage Index & GlobalWordLookupLayer', () => {
  let container: HTMLDivElement;
  let root: Root | null = null;

  beforeEach(async () => {
    container = document.createElement('div');
    document.body.appendChild(container);
    await db.fsrsCards.clear();
  });

  afterEach(async () => {
    if (root) {
      await act(async () => {
        root?.unmount();
      });
      root = null;
    }
    container.remove();
    clearV8MemoryCaches();
    injectLookupDictForTests(null);
    injectRootLookupIndexForTests(null);
    injectWordUsageIndexForTests(null);
    vi.restoreAllMocks();
  });

  it('validates v8/word_usage_index.json schema, <= 60 KB budget, manifest registration, and lookup_dict alignment', () => {
    const usagePath = path.join(V8_DIR, 'word_usage_index.json');
    expect(fs.existsSync(usagePath)).toBe(true);
    const stat = fs.statSync(usagePath);
    expect(stat.size).toBeLessThanOrEqual(60 * 1024);

    const parsed = V8WordUsageIndexPackSchema.parse(readJson<unknown>(usagePath));
    expect(parsed.totalWords).toBe(parsed.entries.length);
    expect(parsed.totalWords).toBeGreaterThanOrEqual(250);
    expect(parsed.totalWords).toBeLessThanOrEqual(400);

    const manifest = V8ManifestSchema.parse(readJson<unknown>(path.join(V8_DIR, 'manifest.json')));
    expect(manifest.contentVersions.word_usage_index).toBe(parsed.version);

    const dict = readJson<LookupDictPack>(path.join(PACKS_DIR, 'lookup_dict.json'));
    const seen = new Set<string>();
    const byWord = new Map(parsed.entries.map((e) => [e.word, e]));
    for (const entry of parsed.entries) {
      expect(seen.has(entry.word)).toBe(false);
      seen.add(entry.word);
      expect(dict.entries[entry.word]).toBeDefined();
      // P0 hygiene: [U] 不可数 nouns must not attach conflicting verb/plural forms
      if (entry.grammarTags.some((t) => t.startsWith('[U] 不可数'))) {
        expect(entry.forms).toBeUndefined();
      }
      // P0 hygiene: no duplicate generic 'v.' when vt./vi. is already present
      if (entry.grammarTags.some((t) => t.startsWith('vt.') || t.startsWith('vi.'))) {
        expect(entry.grammarTags).not.toContain('v.');
      }
      // P0 hygiene: no truncated family Chinese glosses or '的' glosses mis-tagged as non-adj
      for (const fam of entry.family || []) {
        expect(fam.zh).not.toContain('……');
        expect(fam.zh).not.toContain('（');
        if (fam.zh.endsWith('的')) {
          expect(fam.pos).toBe('adj.');
        }
      }
    }
    // P0 regression guards: lie (lay/lain/lying), money/weather, news->new, hardly->hard, lead
    expect(byWord.get('lie')?.forms?.map((f) => f.value)).toEqual(['lay', 'lain', 'lying']);
    expect(byWord.get('money')?.forms).toBeUndefined();
    expect(byWord.get('weather')?.forms).toBeUndefined();
    expect(byWord.get('news')?.family?.find((f) => f.word === 'new')?.pos).toBe('adj.');
    expect(byWord.get('hardly')?.family?.find((f) => f.word === 'hard')?.pos).toBe('adj.');
    expect(byWord.get('lead')?.grammarTags).not.toContain('v.');

    // V9 PR-1.5a: zero false cognates/derivatives in word_usage_index.json & clean replacements
    expect(byWord.get('important')?.family?.map((f) => f.word)).toContain('importance');
    expect(byWord.get('important')?.family?.map((f) => f.word)).not.toContain('import');
    expect(byWord.get('refuse')?.family?.map((f) => f.word)).toContain('refusal');
    expect(byWord.get('refuse')?.family?.map((f) => f.word)).not.toContain('fuse');
    expect(byWord.get('let')?.family || []).toHaveLength(0);
    expect(byWord.get('offer')?.family || []).toHaveLength(0);
    expect(byWord.get('show')?.family || []).toHaveLength(0);
    expect(byWord.get('stop')?.family || []).toHaveLength(0);
    expect(byWord.get('ban')?.family || []).toHaveLength(0);

    // V9 PR-1.5a: zero false affixes in root_lookup_index.json
    const rootIndex = V8RootLookupIndexSchema.parse(
      readJson<unknown>(path.join(V8_DIR, 'root_lookup_index.json'))
    );
    for (const falseWord of [
      'script',
      'creed',
      'credit',
      'audit',
      'visit',
      'curriculum',
      'chronicle',
      'spectacle',
      'auditorium',
      'gene',
      'grade',
      'sense',
      'solve',
      'state',
    ]) {
      expect(rootIndex.entries[falseWord]).toBeUndefined();
    }
    expect(rootIndex.entries.capability?.[1]).toBe('cap + -able + -ity');
    expect(rootIndex.entries.aspect?.[1]).toBe('ad- + spect');
    expect(rootIndex.entries.accredit?.[1]).toBe('ad- + cred');

    // P1: pack-level source inherited at runtime by resolveWordUsageSync
    expect(resolveWordUsageSync('suggest', parsed, dict)?.source?.license).toBe('CC-BY-SA-4.0');
  });

  it('resolves ?v= content-hash stamps from manifest.contentVersions instead of __APP_VERSION__', async () => {
    const realManifest = V8ManifestSchema.parse(
      readJson<unknown>(path.join(V8_DIR, 'manifest.json'))
    );
    injectV8ManifestForTests({
      ...realManifest,
      contentVersions: {
        ...realManifest.contentVersions,
        lookup_dict: '8.0.0-abcdef0123456789',
        root_lookup_index: '8.0.0-1111222233334444',
        word_usage_index: '8.0.0-5555666677778888',
      },
    });
    const fetchedUrls: string[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        fetchedUrls.push(url);
        if (url.includes('lookup_dict.json')) {
          return new Response(JSON.stringify({ version: '1', entries: {}, inflections: {} }), {
            status: 200,
          });
        }
        if (url.includes('root_lookup_index.json')) {
          return new Response(
            JSON.stringify({ packId: 'r', version: '1', families: {}, entries: {} }),
            { status: 200 }
          );
        }
        return new Response(
          JSON.stringify({
            packId: 'v8_word_usage_index',
            version: '1',
            totalWords: 1,
            entries: [
              {
                word: 'suggest',
                grammarTags: ['vt. 及物动词'],
                source: { origin: 'kaikki', license: 'CC-BY-SA-4.0' },
              },
            ],
            source: { origin: 'kaikki', license: 'CC-BY-SA-4.0' },
          }),
          { status: 200 }
        );
      })
    );

    await Promise.all([loadLookupDictionary(), loadRootLookupIndex(), loadWordUsageIndex()]);
    expect(fetchedUrls).toHaveLength(3);
    expect(fetchedUrls.find((u) => u.includes('lookup_dict.json'))).toContain(
      '?v=8.0.0-abcdef0123456789'
    );
    expect(fetchedUrls.find((u) => u.includes('root_lookup_index.json'))).toContain(
      '?v=8.0.0-1111222233334444'
    );
    expect(fetchedUrls.find((u) => u.includes('word_usage_index.json'))).toContain(
      '?v=8.0.0-5555666677778888'
    );
  });

  it('resolves inflected word forms back to rich usage entries (suggested/occurred/equipped/laid/arose)', async () => {
    const dict = readJson<LookupDictPack>(path.join(PACKS_DIR, 'lookup_dict.json'));
    const usage = readJson<V8WordUsageIndexPack>(path.join(V8_DIR, 'word_usage_index.json'));
    injectLookupDictForTests(dict);
    injectRootLookupIndexForTests({ packId: 'test', version: '1', families: {}, entries: {} });
    injectWordUsageIndexForTests(usage);

    // Direct + inflected via resolveWordUsageSync & async lookupEnglishWord
    expect(resolveWordUsageSync('suggested', usage, dict)?.word).toBe('suggest');
    expect(resolveWordUsageSync('occurred', usage, dict)?.word).toBe('occur');
    expect(resolveWordUsageSync('equipped', usage, dict)?.word).toBe('equip');
    expect(resolveWordUsageSync('equipping', usage, dict)?.word).toBe('equip');
    expect(resolveWordUsageSync('recommended', usage, dict)?.word).toBe('recommend');

    const resOccurred = await lookupEnglishWord('occurred');
    expect(resOccurred?.headword).toBe('occur');
    expect(resOccurred?.usageInfo?.word).toBe('occur');
    expect(resOccurred?.usageInfo?.pitfall?.right).toContain('occurred');

    const resSuggested = await lookupEnglishWord('suggested');
    expect(resSuggested?.headword).toBe('suggest');
    expect(resSuggested?.usageInfo?.word).toBe('suggest');
    expect(resSuggested?.usageInfo?.grammarTags.some((t) => t.includes('doing'))).toBe(true);
  });

  it('renders 7-section rich usage card, enrolls context sentence into FSRS, and degrades gracefully for regular words', async () => {
    const dict = readJson<LookupDictPack>(path.join(PACKS_DIR, 'lookup_dict.json'));
    const usage = readJson<V8WordUsageIndexPack>(path.join(V8_DIR, 'word_usage_index.json'));
    injectLookupDictForTests(dict);
    injectRootLookupIndexForTests({ packId: 'test', version: '1', families: {}, entries: {} });
    injectWordUsageIndexForTests(usage);

    const onNotify = vi.fn();
    root = createRoot(container);
    await act(async () => {
      root!.render(React.createElement(GlobalWordLookupLayer, { onNotify }));
    });

    // 1. Trigger rich word via inflected form with context sentence
    await act(async () => {
      openGlobalWordLookup('occurred', null, {
        contextSentence: 'The accident occurred near the station.',
        sourceLabel: '语法骨架',
      });
      await new Promise((r) => setTimeout(r, 30));
    });

    const richCard = document.body.querySelector('[data-rich-usage-card="true"]');
    expect(richCard).not.toBeNull();
    expect(richCard?.textContent).toContain('occur');
    expect(richCard?.textContent).toContain('oc·CUR');
    expect(richCard?.querySelector('[data-usage-grammar="true"]')).not.toBeNull();
    expect(richCard?.querySelector('[data-usage-forms="true"]')).not.toBeNull();
    expect(richCard?.querySelector('[data-usage-pitfall="true"]')).not.toBeNull();
    expect(richCard?.textContent).toContain('中式常见误区');
    expect(richCard?.textContent).toContain('连同当前语境收入复习本');

    // Enroll into FSRS and verify original context sentence persisted
    const enrollBtn = Array.from(richCard?.querySelectorAll('button') || []).find((b) =>
      b.textContent?.includes('收入复习本')
    );
    expect(enrollBtn).toBeDefined();
    await act(async () => {
      enrollBtn!.click();
      await new Promise((r) => setTimeout(r, 30));
    });
    const saved = await db.fsrsCards
      .where('[cardType+itemId]')
      .equals(['vocab', 'lookup_vocab:occur'])
      .first();
    expect(saved).toBeDefined();
    expect(saved?.snapshot.contextSentence).toBe('The accident occurred near the station.');

    // 2. Graceful degradation for a word NOT in word_usage_index.json
    const nonUsageWord = Object.keys(dict.entries).find(
      (k) => !usage.entries.some((e) => e.word === k) && k.length >= 6
    );
    expect(nonUsageWord).toBeDefined();
    await act(async () => {
      openGlobalWordLookup(nonUsageWord!, null);
      await new Promise((r) => setTimeout(r, 30));
    });
    expect(document.body.querySelector('[data-rich-usage-card="true"]')).toBeNull();
    const fallbackCard = document.body.querySelector('[data-word-lookup-card="true"]');
    expect(fallbackCard?.textContent).toContain(nonUsageWord!);
    expect(fallbackCard?.textContent).toContain(dict.entries[nonUsageWord!].zh);
  });

  it('blocks LookupText clicks and global dblclick inside data-no-lookup anti-spoiler zones', async () => {
    const dict = readJson<LookupDictPack>(path.join(PACKS_DIR, 'lookup_dict.json'));
    const usage = readJson<V8WordUsageIndexPack>(path.join(V8_DIR, 'word_usage_index.json'));
    injectLookupDictForTests(dict);
    injectRootLookupIndexForTests({ packId: 'test', version: '1', families: {}, entries: {} });
    injectWordUsageIndexForTests(usage);

    const onNotify = vi.fn();
    root = createRoot(container);
    await act(async () => {
      root!.render(
        React.createElement(
          'div',
          null,
          React.createElement(GlobalWordLookupLayer, { onNotify }),
          React.createElement(
            'div',
            { 'data-no-lookup': 'true', id: 'masked-zone' },
            React.createElement(LookupText, { text: 'Please suggest a plan.' })
          )
        )
      );
    });

    const maskedWord = container.querySelector('#masked-zone [data-lookup-word="suggest"]') as HTMLElement;
    expect(maskedWord).not.toBeNull();
    await act(async () => {
      maskedWord.click();
      await new Promise((r) => setTimeout(r, 20));
    });
    expect(document.body.querySelector('[data-word-lookup-card="true"]')).toBeNull();

    // Verify source files enforce data-no-lookup in SentenceBuilderView, FsrsView, AtomUnitPlayer
    const sbSrc = fs.readFileSync(
      path.resolve(__dirname, '../src/features/foundation/SentenceBuilderView.tsx'),
      'utf-8'
    );
    const fsrsSrc = fs.readFileSync(
      path.resolve(__dirname, '../src/modules/FsrsView.tsx'),
      'utf-8'
    );
    const atomSrc = fs.readFileSync(
      path.resolve(__dirname, '../src/features/foundation/AtomUnitPlayer.tsx'),
      'utf-8'
    );
    expect(sbSrc).toContain('data-no-lookup="true"');
    expect(fsrsSrc).toContain("data-no-lookup={!flipped ? 'true' : undefined}");
    expect(atomSrc).toContain("data-no-lookup={selectedOpt === null ? 'true' : undefined}");
    expect(atomSrc).toContain("data-no-lookup={submittedSpell === null ? 'true' : undefined}");
  });

  it('blocks FSRS enrollment for pos === "错拼提示" in GlobalWordLookupLayer and OOV placeholders in ByocStudioView', async () => {
    const dict = readJson<LookupDictPack>(path.join(PACKS_DIR, 'lookup_dict.json'));
    const usage = readJson<V8WordUsageIndexPack>(path.join(V8_DIR, 'word_usage_index.json'));
    injectLookupDictForTests(dict);
    injectRootLookupIndexForTests({ packId: 'test', version: '1', families: {}, entries: {} });
    injectWordUsageIndexForTests(usage);

    const onNotify = vi.fn();
    root = createRoot(container);
    await act(async () => {
      root!.render(React.createElement(GlobalWordLookupLayer, { onNotify }));
    });

    // 1. Misspelling entry (`accomodation`, pos === '错拼提示') MUST NOT render enroll button
    await act(async () => {
      openGlobalWordLookup('accomodation', null, {
        contextSentence: 'Student accomodation is limited.',
      });
      await new Promise((r) => setTimeout(r, 30));
    });

    const card = document.body.querySelector('[data-word-lookup-card="true"]');
    expect(card).not.toBeNull();
    expect(card?.querySelector('[data-lookup-misspelling-guard="true"]')).not.toBeNull();
    const anyEnrollBtn = Array.from(card?.querySelectorAll('button') || []).find((b) =>
      b.textContent?.includes('收入复习本')
    );
    expect(anyEnrollBtn).toBeUndefined();
    expect(await db.fsrsCards.count()).toBe(0);

    // 2. BYOC OOV placeholder guard (unit + DOM)
    const corpusAnalysis = analyzeByocCorpus({
      rawText: 'Researchers studied neuroplasticzenith mechanisms in modern laboratories.',
      dict,
      rootIndex: null,
      knownWords: new Set(),
      enrolledWords: new Set(),
    });
    const oovItem = corpusAnalysis.unknownWords.find((w) => w.headword === 'neuroplasticzenith');
    expect(oovItem).toBeDefined();
    expect(oovItem?.isOov).toBe(true);
    expect(oovItem?.zh).toBe(BYOC_OOV_PLACEHOLDER_ZH);
    expect(
      canEnrollByocWordToFsrs({
        headword: 'neuroplasticzenith',
        zh: oovItem?.zh,
      }).ok
    ).toBe(false);
    expect(
      canEnrollByocWordToFsrs({
        headword: 'accomodation',
        zh: dict.entries.accomodation?.zh,
        pos: '错拼提示',
      }).ok
    ).toBe(false);
    expect(
      canEnrollByocWordToFsrs({
        headword: 'neuroplasticzenith',
        zh: oovItem?.zh,
        customZh: '神经可塑峰值',
      })
    ).toEqual({ ok: true, effectiveZh: '神经可塑峰值' });

    // Mount ByocStudioView and verify OOV button is disabled until user enters a real meaning
    await act(async () => {
      root!.render(React.createElement(ByocStudioView, { onNotify }));
      await new Promise((r) => setTimeout(r, 40));
    });

    const textarea = container.querySelector('textarea') as HTMLTextAreaElement;
    expect(textarea).not.toBeNull();
    const taSetter = Object.getOwnPropertyDescriptor(
      window.HTMLTextAreaElement.prototype,
      'value'
    )?.set;
    await act(async () => {
      taSetter?.call(
        textarea,
        'Researchers studied neuroplasticzenith mechanisms in modern laboratories.'
      );
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise((r) => setTimeout(r, 30));
    });

    const oovBtnBefore = container.querySelector(
      '[data-byoc-enroll-btn="neuroplasticzenith"]'
    ) as HTMLButtonElement;
    expect(oovBtnBefore).not.toBeNull();
    expect(oovBtnBefore.disabled).toBe(true);
    expect(await db.fsrsCards.count()).toBe(0);

    // Fill custom meaning -> button unlocks and enrolls real Chinese meaning into FSRS!
    const customInput = container.querySelector(
      '[data-byoc-oov-meaning-input="neuroplasticzenith"]'
    ) as HTMLInputElement;
    expect(customInput).not.toBeNull();
    const inSetter = Object.getOwnPropertyDescriptor(
      window.HTMLInputElement.prototype,
      'value'
    )?.set;
    await act(async () => {
      inSetter?.call(customInput, '神经可塑峰值');
      customInput.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise((r) => setTimeout(r, 20));
    });

    const oovBtnAfter = container.querySelector(
      '[data-byoc-enroll-btn="neuroplasticzenith"]'
    ) as HTMLButtonElement;
    expect(oovBtnAfter.disabled).toBe(false);
    await act(async () => {
      oovBtnAfter.click();
      await new Promise((r) => setTimeout(r, 30));
    });

    const enrolledOov = await db.fsrsCards
      .where('[cardType+itemId]')
      .equals(['vocab', 'byoc_vocab:neuroplasticzenith'])
      .first();
    expect(enrolledOov).toBeDefined();
    expect(enrolledOov?.snapshot.zhHint).toBe('神经可塑峰值');
  });
});
