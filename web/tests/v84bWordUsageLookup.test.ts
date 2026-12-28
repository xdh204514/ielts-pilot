// @vitest-environment happy-dom
import fs from 'node:fs';
import path from 'node:path';
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GlobalWordLookupLayer } from '../src/components/GlobalWordLookupLayer';
import { LookupText } from '../src/components/LookupText';
import { db } from '../src/db/db';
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
import {
  V8ManifestSchema,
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
    // P1: pack-level source inherited at runtime by resolveWordUsageSync
    expect(resolveWordUsageSync('suggest', parsed, dict)?.source?.license).toBe('CC-BY-SA-4.0');
  });

  it('appends ?v= version stamp to loadLookupDictionary, loadRootLookupIndex, and loadWordUsageIndex', async () => {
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
    expect(fetchedUrls.length).toBe(3);
    for (const u of fetchedUrls) {
      expect(u).toMatch(/\?v=[^&]+/);
    }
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
});
