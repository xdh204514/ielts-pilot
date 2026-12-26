// @vitest-environment happy-dom
import fs from 'node:fs';
import path from 'node:path';
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { addOrGetFsrsCard, db } from '../src/db/db';
import {
  injectLookupDictForTests,
  injectRootLookupIndexForTests,
  lookupEnglishWord,
  resolveRootInfoSync,
  type LookupDictPack,
} from '../src/engine/wordLookup';
import { FsrsView } from '../src/modules/FsrsView';
import {
  V8ClinicOutputCardsPackSchema,
  V8ManifestSchema,
  V8RootLookupIndexSchema,
  V8RootsDrillsPackSchema,
} from '../src/types/v8';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const PACKS_V8_DIR = path.resolve(__dirname, '../public/packs/v8');

function readV8<T>(file: string): T {
  return JSON.parse(fs.readFileSync(path.join(PACKS_V8_DIR, file), 'utf-8')) as T;
}

async function flushUi(rounds = 6): Promise<void> {
  for (let i = 0; i < rounds; i++) {
    await act(async () => {
      await new Promise((r) => setTimeout(r, 20));
    });
  }
}

describe('V8.0 M3: 45 Root Families, <=30KB Root Lookup Index, 5 Output Clinic Cards & FSRS Post-Flip Anti-Spoiler', () => {
  let container: HTMLDivElement;
  let root: Root | null = null;

  beforeEach(async () => {
    await db.delete();
    await db.open();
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
    injectLookupDictForTests(null);
    injectRootLookupIndexForTests(null);
    vi.restoreAllMocks();
  });

  it('validates v8/root_lookup_index.json (<= 30KB raw, CC BY-SA 4.0 Wiktionary, zero Etymonline) and merges into lookupEnglishWord', async () => {
    const idxPath = path.join(PACKS_V8_DIR, 'root_lookup_index.json');
    const rawBytes = fs.statSync(idxPath).size;
    expect(rawBytes).toBeLessThanOrEqual(30 * 1024);

    const parsed = V8RootLookupIndexSchema.parse(readV8('root_lookup_index.json'));
    expect(Object.keys(parsed.families)).toHaveLength(45);
    expect(Object.keys(parsed.entries).length).toBeGreaterThanOrEqual(450);
    expect(parsed.source?.origin).toBe('wiktionary');
    expect(parsed.source?.license).toBe('CC BY-SA 4.0');

    const inspectRoot = resolveRootInfoSync('inspect', parsed);
    expect(inspectRoot).toBeDefined();
    expect(inspectRoot?.root).toBe('spect');
    expect(inspectRoot?.formula).toBe('in- + spect');
    expect(inspectRoot?.siblings).not.toContain('inspect');
    expect(inspectRoot?.siblings.length).toBeGreaterThanOrEqual(2);

    const mockDict: LookupDictPack = {
      version: '8.0.0',
      entries: {
        inspect: {
          p: '/ɪnˈspekt/',
          s: 'in·SPECT',
          pos: 'v.',
          zh: '检查，视察',
          cefr: 'B2',
        },
      },
      inflections: {
        inspected: ['inspect', '过去式 / 过去分词'],
      },
    };
    injectLookupDictForTests(mockDict);
    injectRootLookupIndexForTests(parsed);

    const lookupRes = await lookupEnglishWord('inspected');
    expect(lookupRes?.headword).toBe('inspect');
    expect(lookupRes?.rootInfo?.root).toBe('spect');
    expect(lookupRes?.rootInfo?.formula).toBe('in- + spect');
  });

  it('validates v8/roots_drills.json (45 families, 90 drills, 45 consolidationRules) & v8/clinic_output_cards.json (5 cards, 35 Qs, 50 irregular verbs) and manifest registration', () => {
    const manifest = V8ManifestSchema.parse(readV8('manifest.json'));
    const rootsPack = V8RootsDrillsPackSchema.parse(readV8('roots_drills.json'));
    const clinicPack = V8ClinicOutputCardsPackSchema.parse(readV8('clinic_output_cards.json'));

    expect(rootsPack.totalFamilies).toBe(45);
    expect(rootsPack.families).toHaveLength(45);
    const totalRootDrills = rootsPack.families.reduce((s, f) => s + f.drills.length, 0);
    expect(totalRootDrills).toBe(90);

    expect(clinicPack.totalCards).toBe(5);
    expect(clinicPack.cards).toHaveLength(5);
    expect(clinicPack.cards.reduce((s, c) => s + c.questions.length, 0)).toBe(35);

    const card1 = clinicPack.cards.find((c) => c.atomId === 'atom:clinic:out_tense_passive');
    expect(card1?.irregularVerbTable).toHaveLength(50);

    // Every clinic output card & root family atomId MUST be registered in v8/manifest.json
    const regIds = new Set(manifest.clinicAtomRegistry.map((a) => a.atomId));
    for (const c of clinicPack.cards) {
      expect(regIds.has(c.atomId)).toBe(true);
    }
    for (const f of rootsPack.families) {
      expect(regIds.has(f.atomId)).toBe(true);
    }
    expect(manifest.contentVersions.root_lookup_index).toBeTruthy();
    expect(manifest.contentVersions.roots_drills).toBeTruthy();
    expect(manifest.contentVersions.clinic_output_cards).toBeTruthy();
  });

  it('FsrsView strictly hides root lookup breakdown BEFORE flip and displays it AFTER flip (ADR-06 Anti-Spoiler)', async () => {
    const rootIndex = V8RootLookupIndexSchema.parse(readV8('root_lookup_index.json'));
    injectRootLookupIndexForTests(rootIndex);

    await addOrGetFsrsCard({
      itemId: 'rv_inspect_test',
      source: '词汇阶梯',
      cardType: 'vocab',
      dueOffsetMs: -60_000,
      snapshot: {
        word: 'inspect',
        cardKind: 'reading_synonym',
        prompt: 'inspect',
        answers: ['检查，视察'],
        phonetic: '/ɪnˈspekt/',
        pos: 'v.',
      },
    });

    root = createRoot(container);
    await act(async () => {
      root!.render(
        React.createElement(FsrsView, {
          useSoftKeyboard: false,
          onNotify: () => {},
        })
      );
    });
    await flushUi(6);

    // BEFORE flip: prompt shown, NO root breakdown allowed!
    expect(container.textContent).toContain('inspect');
    expect(container.querySelector('[data-fsrs-root-back="true"]')).toBeNull();
    expect(container.textContent).not.toContain('in- + spect');

    // Click flip button
    const flipBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('点此翻面核对答案')
    );
    expect(flipBtn).toBeTruthy();
    await act(async () => {
      flipBtn!.click();
    });
    await flushUi(6);

    // AFTER flip: root breakdown hydrated from v8/root_lookup_index.json MUST appear!
    const rootBox = container.querySelector('[data-fsrs-root-back="true"]');
    expect(rootBox).not.toBeNull();
    expect(rootBox?.textContent).toContain('spect（看、观察）· in- + spect');
  });
});
