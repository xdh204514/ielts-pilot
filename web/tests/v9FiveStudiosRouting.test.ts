// @vitest-environment happy-dom
import fs from 'node:fs';
import path from 'node:path';
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  buildFoundationCourseHash,
  navigateHash,
  parseHashRoute,
} from '../src/app/Router';
import { AntiCheatKeyboard } from '../src/components/AntiCheatKeyboard';
import { db, upsertCorpusPack } from '../src/db/db';
import { runLocalWritingCheck } from '../src/engine/writingCheck';
import { BenchmarkArenaHub } from '../src/features/benchmark/BenchmarkArenaHub';
import { ByocWorkbenchView } from '../src/features/foundation/ByocWorkbenchView';
import { CollocationsPanel } from '../src/features/foundation/CollocationsPanel';
import { FoundationHubView } from '../src/features/foundation/FoundationHubView';
import { GrammarStudioView } from '../src/features/foundation/GrammarStudioView';
import {
  ImmersionArticleReader,
  matchSentenceToCueIndex,
} from '../src/features/foundation/ImmersionArticleReader';
import { SoundSpellingStudioView } from '../src/features/foundation/SoundSpellingStudioView';
import { SpellingStudioPanel } from '../src/features/foundation/SpellingStudioPanel';
import { VocabStudioView } from '../src/features/foundation/VocabStudioView';
import { DataBackupPanel } from '../src/features/settings/DataBackupPanel';
import { HundredSentencesView } from '../src/modules/HundredSentencesView';
import { CorpusPackSchema, ReadingVocabPackSchema } from '../src/types/pack';
import {
  V8ClinicOutputCardsPackSchema,
  V8ClinicSpellingPackSchema,
  V8FoundationSpinePackSchema,
  V8ImmersionLibraryPackSchema,
} from '../src/types/v8';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const PACKS_DIR = path.resolve(process.cwd(), 'public/packs');
const V8_DIR = path.join(PACKS_DIR, 'v8');
const SRC_DIR = path.resolve(process.cwd(), 'src');

function collectTsFiles(dir: string): string[] {
  const out: string[] = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...collectTsFiles(full));
    else if (/\.(ts|tsx)$/.test(ent.name)) out.push(full);
  }
  return out;
}

async function flushUi(cycles = 5): Promise<void> {
  for (let i = 0; i < cycles; i++) {
    await act(async () => {
      await new Promise((r) => setTimeout(r, 15));
    });
  }
}

async function waitForSelector(
  el: ParentNode,
  selector: string,
  timeoutMs = 3500
): Promise<Element | null> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (el.querySelector(selector)) {
      await flushUi(2);
      return el.querySelector(selector);
    }
    await act(async () => {
      await new Promise((r) => setTimeout(r, 20));
    });
  }
  return el.querySelector(selector);
}

describe('V9 PR-2.2 — L2 12->5 Studios, Split Immersion, Sunk L3 Assets, Keyboard & writingCheck', () => {
  let host: HTMLDivElement | null = null;
  let root: Root | null = null;

  beforeEach(async () => {
    await db.delete();
    await db.open();
    host = document.createElement('div');
    document.body.appendChild(host);
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    if (root) {
      await act(async () => {
        root!.unmount();
      });
      root = null;
    }
    if (host) {
      host.remove();
      host = null;
    }
  });

  it('1) consolidates L2 shelf to 5 Unified Studios and redirects 100% of all 12 legacy #/foundation/:course & ?sub= deep-links', async () => {
    const expectedMappings: ReadonlyArray<{
      legacyHash: string;
      studio: string;
      sub?: string;
      lesson?: string;
      actId?: string;
    }> = [
      { legacyHash: '#/foundation/vocab_ladder', studio: 'vocab', sub: 'ladder' },
      { legacyHash: '#/foundation/vocab_ladder?sub=screener', studio: 'vocab', sub: 'screener' },
      { legacyHash: '#/foundation/roots_workshop', studio: 'vocab', sub: 'roots' },
      { legacyHash: '#/foundation/collocations', studio: 'vocab', sub: 'chunks' },
      { legacyHash: '#/foundation/collocations?sub=paraphrase', studio: 'vocab', sub: 'paraphrase' },
      { legacyHash: '#/foundation/phonetics', studio: 'sound_spelling', sub: 'phonetics' },
      { legacyHash: '#/foundation/phonetics?ptab=connected', studio: 'sound_spelling', sub: 'connected' },
      { legacyHash: '#/foundation/spelling', studio: 'sound_spelling', sub: 'spelling' },
      { legacyHash: '#/foundation/spine?lesson=L2.3', studio: 'grammar', sub: 'spine', lesson: 'L2.3' },
      { legacyHash: '#/foundation/redlines', studio: 'grammar', sub: 'checkpoints' },
      { legacyHash: '#/foundation/builder', studio: 'sentences', sub: 'builder' },
      { legacyHash: '#/foundation/s100', studio: 'sentences', sub: 's100' },
      { legacyHash: '#/foundation/fausa/e03_a2', studio: 'immersion', sub: 'fausa', actId: 'e03_a2' },
      { legacyHash: '#/foundation/byoc', studio: 'immersion', sub: 'byoc' },
      { legacyHash: '#/foundation/vault', studio: 'immersion', sub: 'articles' },
    ];

    for (const m of expectedMappings) {
      const parsed = parseHashRoute(m.legacyHash);
      expect(parsed.top).toBe('foundation');
      if (parsed.top === 'foundation') {
        expect(parsed.studio).toBe(m.studio);
        expect(parsed.course).toBe(m.studio);
        expect(parsed.sub).toBe(m.sub);
        if (m.lesson) expect(parsed.lesson).toBe(m.lesson);
        if (m.actId) expect(parsed.actId).toBe(m.actId);
      }
    }

    // navigateHash normalizes legacy course hash to canonical 5-studio hash
    navigateHash('#/foundation/redlines');
    expect(window.location.hash).toBe('#/foundation/grammar?sub=checkpoints');
    expect(buildFoundationCourseHash('vault')).toBe('#/foundation/immersion?sub=articles');

    // Deleted legacy bookmark source files MUST NOT exist
    expect(fs.existsSync(path.join(SRC_DIR, 'modules/BookmarkVaultView.tsx'))).toBe(false);
    expect(fs.existsSync(path.join(SRC_DIR, 'components/BookmarkDrawerModal.tsx'))).toBe(false);
    expect(fs.existsSync(path.join(SRC_DIR, 'engine/bookmarkParser.ts'))).toBe(false);

    // Mount FoundationHubView lobby -> strictly 5 unified studio cards
    root = createRoot(host!);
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
    await flushUi(4);

    const cards = Array.from(host!.querySelectorAll('[data-shelf-course-card]')).map((el) =>
      el.getAttribute('data-shelf-course-card')
    );
    expect(cards).toEqual(['vocab', 'sound_spelling', 'grammar', 'sentences', 'immersion']);
  });

  it('2) upgrades VocabStudioView (4 tabs, unit word-list drawer manual checkbox enrollment, CET-4 coverage badge, bilingual academic collocations) & sinks wcolloc_d01 + 3 S1 spelling units into L3-IELTS', async () => {
    const starter = CorpusPackSchema.parse(
      JSON.parse(fs.readFileSync(path.join(PACKS_DIR, 'starter_public.json'), 'utf-8'))
    );
    const rvPack = ReadingVocabPackSchema.parse(
      JSON.parse(fs.readFileSync(path.join(PACKS_DIR, 'reading_vocab_core.json'), 'utf-8'))
    );
    await upsertCorpusPack(starter);
    await db.chapterMeta.bulkPut(rvPack.units.slice(0, 3));
    const unit0Id = rvPack.units[0].chapterId;
    const unit0Items = rvPack.items.filter((it) => it.chapterId === unit0Id).slice(0, 8);
    await db.readingVocabItems.bulkPut(unit0Items);

    // Verify all 304 collocations in starter_public.json now carry authentic bilingual examples
    expect(starter.collocations.length).toBeGreaterThanOrEqual(300);
    for (const col of starter.collocations) {
      expect(col.exampleEn && col.exampleEn.length).toBeGreaterThan(20);
      expect(col.exampleZh && col.exampleZh.length).toBeGreaterThan(6);
      expect(col.clozeSentence).toContain('________');
    }

    await db.profile.put({
      id: 'singleton',
      targetLevel: 'ielts_65_70',
      pureEnglishMode: false,
      activeTrackId: 'cet4',
      baseCefr: 'B1',
      dailyMinutes: 30,
      accent: 'en-GB',
      defaultSpeed: 1.0,
      onboardingDone: true,
      onboardingStage: 'done',
      streakDays: 0,
      lastActiveDayKey: '',
      importedPacks: [],
    });

    root = createRoot(host!);
    await act(async () => {
      root!.render(
        React.createElement(VocabStudioView, {
          onNotify: () => {},
        })
      );
    });
    await flushUi(6);

    // 4 tabs present
    expect(
      Array.from(host!.querySelectorAll('[data-vocab-studio-tab]')).map((b) =>
        b.getAttribute('data-vocab-studio-tab')
      )
    ).toEqual(['ladder', 'chunks', 'roots', 'paraphrase']);

    // Track coverage badge highlights CET-4 dynamically
    expect(host!.querySelector('[data-track-coverage-badge="cet4"]')?.textContent).toContain(
      '四级核心'
    );

    // Open unit word-list preview drawer & manually check 2 words into FSRS
    const previewBtn = host!.querySelector(
      `[data-unit-preview-btn="${unit0Id}"]`
    ) as HTMLButtonElement;
    expect(previewBtn).not.toBeNull();
    await act(async () => {
      previewBtn.click();
    });
    await flushUi(4);

    const drawer = host!.querySelector(`[data-unit-wordlist-drawer="${unit0Id}"]`);
    expect(drawer).not.toBeNull();

    const cb0 = drawer!.querySelector(
      `[data-drawer-word-checkbox="${unit0Items[0].itemId}"]`
    ) as HTMLInputElement;
    const cb1 = drawer!.querySelector(
      `[data-drawer-word-checkbox="${unit0Items[1].itemId}"]`
    ) as HTMLInputElement;
    await act(async () => {
      cb0.click();
      cb1.click();
    });
    await flushUi(2);

    const enrollSelectedBtn = drawer!.querySelector(
      '[data-drawer-enroll-selected="true"]'
    ) as HTMLButtonElement;
    expect(enrollSelectedBtn.textContent).toContain('2 词');
    await act(async () => {
      enrollSelectedBtn.click();
    });
    await flushUi(4);

    expect(await db.fsrsCards.where('cardType').equals('vocab').count()).toBe(2);

    // L2 CollocationsPanel unconditionally hides wcolloc_d01 even when pureEnglishMode=false, and shows bilingual examples on wcolloc_d02
    await act(async () => {
      root!.unmount();
    });
    root = createRoot(host!);
    await act(async () => {
      root!.render(
        React.createElement(CollocationsPanel, {
          initialMode: 'collocations',
          pureEnglishMode: false,
          onNotify: () => {},
        })
      );
    });
    await flushUi(5);
    expect(host!.querySelector('[data-colloc-chapter="wcolloc_d01"]')).toBeNull();
    const d02Card = host!.querySelector('[data-colloc-chapter="wcolloc_d02"]')!;
    expect(d02Card).not.toBeNull();
    const previewCollocBtn = Array.from(d02Card.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('预览')
    )!;
    await act(async () => {
      previewCollocBtn.click();
    });
    await flushUi(3);
    expect(d02Card.querySelectorAll('[data-academic-colloc-example]').length).toBeGreaterThan(0);

    // L2 SpellingStudioPanel shows ONLY 3 general units (Section 1 units sunk to L3-IELTS)
    const spellingPack = V8ClinicSpellingPackSchema.parse(
      JSON.parse(fs.readFileSync(path.join(V8_DIR, 'clinic_spelling_units.json'), 'utf-8'))
    );
    await act(async () => {
      root!.unmount();
    });
    root = createRoot(host!);
    await act(async () => {
      root!.render(
        React.createElement(SpellingStudioPanel, {
          units: spellingPack.units,
          atomStatusMap: new Map(),
          pureEnglishMode: false,
          onOpenClinicAtom: () => {},
        })
      );
    });
    await flushUi(3);
    expect(host!.querySelectorAll('[data-spelling-unit-card]')).toHaveLength(3);
    expect(host!.querySelector('[data-spelling-section1-fold="true"]')).toBeNull();

    // L3-IELTS Writing mounts sunk wcolloc_d01 collapsed by default (Zero Upfront Spoilers!)
    const realGuides = JSON.parse(
      fs.readFileSync(path.join(V8_DIR, 'ielts_guides.json'), 'utf-8')
    );
    const realDrills = JSON.parse(
      fs.readFileSync(path.join(V8_DIR, 'ielts_drills.json'), 'utf-8')
    );
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
      const u = String(url);
      const body = u.includes('ielts_guides') ? realGuides : realDrills;
      return {
        ok: true,
        status: 200,
        json: async () => body,
      } as Response;
    });
    await act(async () => {
      root!.unmount();
    });
    root = createRoot(host!);
    await act(async () => {
      root!.render(
        React.createElement(BenchmarkArenaHub, {
          trackId: 'ielts',
          skill: 'writing',
          useSoftKeyboard: false,
          onSelectSkill: () => {},
          onOpenStageZero: () => {},
          onOpenCambridgeModal: () => {},
          onNotify: () => {},
        })
      );
    });
    await flushUi(5);

    const task1Box = host!.querySelector('[data-ielts-writing-task1-collocs="true"]');
    expect(task1Box).not.toBeNull();
    // Collapsed by default!
    expect(host!.querySelector('[data-task1-colloc-list="true"]')).toBeNull();

    const toggleTask1 = host!.querySelector('[data-task1-colloc-toggle="true"]') as HTMLButtonElement;
    await act(async () => {
      toggleTask1.click();
    });
    await flushUi(4);
    expect(host!.querySelector('[data-task1-colloc-list="true"]')).not.toBeNull();
    expect(host!.querySelectorAll('[data-task1-colloc-item]').length).toBe(38);
  });

  it('3) consolidates SoundSpellingStudioView, mounts redline drills as post-lecture checkpoints in GrammarStudioView with clinic mistake reflow, and removes zero-interaction shortcut in HundredSentencesView', async () => {
    const spinePack = V8FoundationSpinePackSchema.parse(
      JSON.parse(fs.readFileSync(path.join(V8_DIR, 'foundation_spine.json'), 'utf-8'))
    );
    const spellingPack = V8ClinicSpellingPackSchema.parse(
      JSON.parse(fs.readFileSync(path.join(V8_DIR, 'clinic_spelling_units.json'), 'utf-8'))
    );
    const outputPack = V8ClinicOutputCardsPackSchema.parse(
      JSON.parse(fs.readFileSync(path.join(V8_DIR, 'clinic_output_cards.json'), 'utf-8'))
    );

    // SoundSpellingStudioView consolidates phonetics + L1.1 connected speech + 3 general spelling rules
    root = createRoot(host!);
    await act(async () => {
      root!.render(
        React.createElement(SoundSpellingStudioView, {
          initialSub: 'connected',
          spellingUnits: spellingPack.units,
          spineCards: spinePack.cards,
          atomStatusMap: new Map(),
          onOpenClinicAtom: () => {},
          onNotify: () => {},
        })
      );
    });
    await flushUi(4);
    expect(
      Array.from(host!.querySelectorAll('[data-sound-spelling-tab]')).map((b) =>
        b.getAttribute('data-sound-spelling-tab')
      )
    ).toEqual(['phonetics', 'connected', 'spelling']);
    expect(host!.textContent).toContain('真实语流');

    // GrammarStudioView cuts over to V10 4-stage l2_grammar_course: legacy L1.4 resolves losslessly to G01, enforces Zero Upfront Spoilers, and attributes drill mistakes to atom:clinic:grammar_g01
    const { parseV10MasteryCoursePack } = await import('../src/types/v10MasterySchema');
    const grammarCoursePack = parseV10MasteryCoursePack(
      JSON.parse(fs.readFileSync(path.join(V8_DIR, 'l2_grammar_course.json'), 'utf-8'))
    );
    const soundCoursePack = parseV10MasteryCoursePack(
      JSON.parse(fs.readFileSync(path.join(V8_DIR, 'l2_sound_spelling_course.json'), 'utf-8'))
    );

    await act(async () => {
      root!.render(
        React.createElement(SoundSpellingStudioView, {
          initialSub: 'connected',
          initialCoursePack: soundCoursePack,
          spellingUnits: spellingPack.units,
          spineCards: spinePack.cards,
          atomStatusMap: new Map(),
          onOpenClinicAtom: () => {},
          onNotify: () => {},
        })
      );
    });
    await flushUi(6);
    expect(host!.querySelector('[data-connected-unit-pill="P04"]')).not.toBeNull();

    await act(async () => {
      root!.unmount();
    });
    root = createRoot(host!);
    await act(async () => {
      root!.render(
        React.createElement(GrammarStudioView, {
          initialLessonId: 'L1.4',
          initialStage: 3,
          initialCoursePack: grammarCoursePack,
          spineCards: spinePack.cards,
          outputCards: outputPack.cards,
          atomStatusMap: new Map(),
          sessionSeed: 'test_grammar_seed_v10',
          onNotify: () => {},
        })
      );
    });
    await waitForSelector(host!, '[data-mastery-unit-player="G01"]');

    // L1.4 resolves losslessly to G01; reference table & spot-and-fix hints default to hidden (Zero Upfront Spoilers!)
    expect(
      host!.querySelector('[data-grammar-unit-pill="G01"]')?.getAttribute('aria-selected')
    ).toBe('true');
    expect(host!.querySelector('[data-mastery-unit-player="G01"]')).not.toBeNull();
    expect(host!.querySelector('[data-reference-table-body]')).toBeNull();
    expect(host!.querySelector('[data-spot-fix-hint-body]')).toBeNull();

    // Trigger a wrong drill submission on G01 Stage 3 drill 1 (dynamically derived from pack so Stage III shard_01 works identically!) -> records module: 'clinic' mistake on atom:clinic:grammar_g01
    const g01 = grammarCoursePack.units.find((u) => u.unitId === 'G01')!;
    const firstDrill = g01.stage3Drills[0].drill;
    if (firstDrill.kind === 'svo_spotter') {
      const wrongTokIdx = firstDrill.tokens.findIndex(
        (_, idx) => !firstDrill.targetIndices.includes(idx)
      );
      const wrongWord = firstDrill.tokens[Math.max(0, wrongTokIdx)];
      const tokBtn = Array.from(host!.querySelectorAll('button')).find(
        (b) => (b.textContent || '').trim() === wrongWord
      )!;
      expect(tokBtn).toBeDefined();
      await act(async () => {
        tokBtn.click();
      });
      const submitBtn = Array.from(host!.querySelectorAll('button')).find(
        (b) =>
          (b.textContent || '').includes('提交') ||
          (b.textContent || '').includes('核对') ||
          (b.textContent || '').includes('检查')
      )!;
      await act(async () => {
        submitBtn.click();
      });
    } else if (firstDrill.kind === 'spot_and_fix') {
      const wrongSegIdx = (firstDrill.flawedSegmentIndex + 1) % firstDrill.segments.length;
      const segBtn = host!.querySelector(
        `[data-spot-segment="${wrongSegIdx}"]`
      ) as HTMLButtonElement;
      await act(async () => {
        segBtn.click();
      });
    } else if (firstDrill.kind === 'mcq_single') {
      const q0 = firstDrill.questions[0];
      const wrongText = q0.options[(q0.correctIndex + 1) % q0.options.length];
      const wrongOptBtn = Array.from(host!.querySelectorAll('button')).find((b) =>
        (b.textContent || '').includes(wrongText)
      )!;
      await act(async () => {
        wrongOptBtn.click();
      });
    }
    await flushUi(4);

    const mistakes = await db.mistakeLedger.toArray();
    expect(mistakes.length).toBeGreaterThanOrEqual(1);
    expect(mistakes[0].module).toBe('clinic');
    expect(mistakes[0].atomIds).toContain('atom:clinic:grammar_g01');

    // HundredSentencesView: clicking Next does NOT mark mastered without back-translation, and supports 1-click sentence & vocab FSRS enroll
    const s100Raw = JSON.parse(
      fs.readFileSync(path.join(V8_DIR, 'sentences_100.json'), 'utf-8')
    );
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => s100Raw,
    } as Response);

    await act(async () => {
      root!.unmount();
    });
    root = createRoot(host!);
    await act(async () => {
      root!.render(
        React.createElement(HundredSentencesView, {
          onNotify: () => {},
        })
      );
    });
    await flushUi(6);

    const enrollSentenceBtn = host!.querySelector(
      '[data-s100-enroll-sentence="S001"]'
    ) as HTMLButtonElement;
    expect(enrollSentenceBtn).not.toBeNull();
    await act(async () => {
      enrollSentenceBtn.click();
    });
    await flushUi(3);
    expect(await db.fsrsCards.where('cardType').equals('sentence').count()).toBe(1);

    const enrollVocabBtn = host!.querySelector('[data-s100-enroll-vocab]') as HTMLButtonElement;
    expect(enrollVocabBtn).not.toBeNull();
    await act(async () => {
      enrollVocabBtn.click();
    });
    await flushUi(3);
    expect(await db.fsrsCards.where('cardType').equals('vocab').count()).toBe(1);

    // Click "下一句 →" WITHOUT completing back-translation -> S001 MUST NOT be marked mastered!
    const nextBtn = host!.querySelector('[data-s100-next-btn="true"]') as HTMLButtonElement;
    expect(nextBtn.textContent).not.toContain('已吃透');
    await act(async () => {
      nextBtn.click();
    });
    await flushUi(3);
    expect(await db.itemProgress.get('sent100:S001')).toBeUndefined();
  });

  it('4) fixes sentence-to-cue index misalignment, gates ImmersionArticleReader mastery behind comprehension checks, persists db.byocDocuments, and exports legacy bookmarks JSON', async () => {
    // 1. matchSentenceToCueIndex never falls into i === s.index trap
    const cues = [
      {
        idx: 0,
        startSec: 0,
        endSec: 8,
        text: 'First sentence here. Second sentence shares cue zero.',
        sentenceIndices: [0, 1],
      },
      {
        idx: 1,
        startSec: 8.2,
        endSec: 14,
        text: 'Third sentence lives in cue one.',
        sentenceIndices: [2],
      },
    ];
    expect(
      matchSentenceToCueIndex({ index: 1, text: 'Second sentence shares cue zero.' }, cues)
    ).toBe(0);
    expect(
      matchSentenceToCueIndex({ index: 2, text: 'Third sentence lives in cue one.' }, cues)
    ).toBe(1);
    expect(
      matchSentenceToCueIndex({ index: 1, text: 'Completely unrelated extra paragraph.' }, [
        { idx: 0, startSec: 0, endSec: 3, text: 'Opening title.' },
        { idx: 1, startSec: 3, endSec: 6, text: 'Closing credits.' },
      ])
    ).toBe(-1);

    // 2. ImmersionArticleReader comprehension check mastery gate on workplace email article
    const immPack = V8ImmersionLibraryPackSchema.parse(
      JSON.parse(fs.readFileSync(path.join(V8_DIR, 'immersion_library.json'), 'utf-8'))
    );
    expect(immPack.articles.length).toBeGreaterThanOrEqual(16);
    const emailArticle = immPack.articles.find((a) => a.articleId === 'imm_work_email_b1')!;
    expect(emailArticle).toBeDefined();
    expect(emailArticle.comprehensionQuestions?.length).toBeGreaterThanOrEqual(2);

    root = createRoot(host!);
    await act(async () => {
      root!.render(
        React.createElement(ImmersionArticleReader, {
          article: emailArticle,
          sessionSeed: 'imm_seed_v9',
          onNotify: () => {},
        })
      );
    });
    await flushUi(5);

    // Clicking "点亮已精读" before answering comprehension checks MUST NOT mark mastered
    const markBtn = host!.querySelector('[data-mark-immersion-done="true"]') as HTMLButtonElement;
    await act(async () => {
      markBtn.click();
    });
    await flushUi(3);
    expect(await db.itemProgress.get('immersion:imm_work_email_b1')).toBeUndefined();

    // Answer all comprehension questions accurately -> automatically marks mastered!
    for (const q of emailArticle.comprehensionQuestions!) {
      const rightText = q.options[q.correctIndex];
      const qBox = host!.querySelector(`[data-immersion-comp-question="${q.questionId}"]`)!;
      const rightBtn = Array.from(qBox.querySelectorAll('button')).find((b) =>
        b.textContent?.includes(rightText)
      )!;
      await act(async () => {
        rightBtn.click();
      });
      await flushUi(3);
    }
    const afterComp = await db.itemProgress.get('immersion:imm_work_email_b1');
    expect(afterComp?.status).toBe('mastered');

    // 3. ByocWorkbenchView persists documents to db.byocDocuments
    await act(async () => {
      root!.unmount();
    });
    root = createRoot(host!);
    await act(async () => {
      root!.render(
        React.createElement(ByocWorkbenchView, {
          onNotify: () => {},
        })
      );
    });
    await flushUi(4);

    const titleInput = host!.querySelector(
      '[data-byoc-doc-title-input="true"]'
    ) as HTMLInputElement;
    const rawInput = host!.querySelector(
      '[data-byoc-rawtext-input="true"]'
    ) as HTMLTextAreaElement;
    const setInputVal = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
    const setTextareaVal = Object.getOwnPropertyDescriptor(
      HTMLTextAreaElement.prototype,
      'value'
    )?.set;
    await act(async () => {
      setInputVal?.call(titleInput, 'Q3 Launch Follow-Up Note');
      titleInput.dispatchEvent(new Event('input', { bubbles: true }));
      setTextareaVal?.call(
        rawInput,
        'Please confirm the revised staging schedule before Thursday afternoon so QA can verify the release build.'
      );
      rawInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await flushUi(2);

    const saveDocBtn = host!.querySelector('[data-byoc-save-doc="true"]') as HTMLButtonElement;
    await act(async () => {
      saveDocBtn.click();
    });
    await flushUi(4);

    const savedDocs = await db.byocDocuments.toArray();
    expect(savedDocs).toHaveLength(1);
    expect(savedDocs[0].title).toBe('Q3 Launch Follow-Up Note');

    // 4. DataBackupPanel one-click legacy resourceBookmarks JSON export
    await db.resourceBookmarks.put({
      bookmarkId: 'bm_legacy_1',
      title: 'BBC Learning English',
      cleanUrl: 'https://www.bbc.co.uk/learningenglish',
      platform: 'web',
      stageId: 'inbox',
      skillTag: 'listening',
      takeawayNote: '',
      consumed: false,
      createdAt: new Date().toISOString(),
    });
    const createObjUrlSpy = vi
      .spyOn(URL, 'createObjectURL')
      .mockReturnValue('blob:http://localhost/legacy-bm');
    const anchorClickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {});

    await act(async () => {
      root!.unmount();
    });
    root = createRoot(host!);
    const notifications: string[] = [];
    await act(async () => {
      root!.render(
        React.createElement(DataBackupPanel, {
          onPlanUpdated: () => {},
          onNotify: (msg) => notifications.push(msg),
        })
      );
    });
    await flushUi(4);

    const exportLegacyBtn = host!.querySelector(
      '[data-export-legacy-bookmarks="true"]'
    ) as HTMLButtonElement;
    expect(exportLegacyBtn).not.toBeNull();
    expect(exportLegacyBtn.textContent).toContain('(1)');
    await act(async () => {
      exportLegacyBtn.click();
    });
    await flushUi(3);

    expect(createObjUrlSpy).toHaveBeenCalledTimes(1);
    expect(anchorClickSpy).toHaveBeenCalledTimes(1);
    expect(notifications.some((m) => m.includes('旧版书签 JSON'))).toBe(true);
  });

  it('5) adds : and % to AntiCheatKeyboard, eliminates all regex lookbehinds & RAF loops, and fixes writingCheck e.g./i.e. & phonetic a/an boundaries', async () => {
    // 1. AntiCheatKeyboard : and % keys (on 123 numeric/symbol layer)
    const pressed: string[] = [];
    root = createRoot(host!);
    await act(async () => {
      root!.render(
        React.createElement(AntiCheatKeyboard, {
          onChar: (ch) => pressed.push(ch),
          onBackspace: () => {},
          onSubmit: () => {},
          onReplayAudio: () => {},
        })
      );
    });
    await flushUi(2);

    const numToggleBtn = Array.from(host!.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === '123'
    )!;
    expect(numToggleBtn).toBeTruthy();
    await act(async () => {
      numToggleBtn.dispatchEvent(new Event('pointerdown', { bubbles: true, cancelable: true }));
    });
    await flushUi(2);

    const colonKey = host!.querySelector('[data-anticheat-key=":"]') as HTMLButtonElement;
    const pctKey = host!.querySelector('[data-anticheat-key="%"]') as HTMLButtonElement;
    expect(colonKey).not.toBeNull();
    expect(pctKey).not.toBeNull();
    await act(async () => {
      colonKey.dispatchEvent(new Event('pointerdown', { bubbles: true, cancelable: true }));
      pctKey.dispatchEvent(new Event('pointerdown', { bubbles: true, cancelable: true }));
    });
    expect(pressed).toEqual([':', '%']);

    // 2. Zero regex lookbehinds across ALL files in web/src/ + zero RAF loop in SystemGuideAboutPanel / FsrsCurveSvg
    const allSrcFiles = collectTsFiles(SRC_DIR);
    expect(allSrcFiles.length).toBeGreaterThan(50);
    for (const file of allSrcFiles) {
      const src = fs.readFileSync(file, 'utf-8');
      expect(src.includes('(?<='), `Found (?<= lookbehind in ${file}`).toBe(false);
      expect(src.includes('(?<!'), `Found (?<! lookbehind in ${file}`).toBe(false);
    }
    const curveSrc = fs.readFileSync(
      path.join(SRC_DIR, 'features/settings/FsrsCurveSvg.tsx'),
      'utf-8'
    );
    const guideSrc = fs.readFileSync(
      path.join(SRC_DIR, 'features/settings/SystemGuideAboutPanel.tsx'),
      'utf-8'
    );
    expect(curveSrc).not.toContain('requestAnimationFrame');
    expect(guideSrc).not.toContain('requestAnimationFrame');

    // 3. writingCheck.ts: e.g. / i.e. sentence boundary preservation + phonetic a/an rules
    const egAnalysis = runLocalWritingCheck({
      text: 'For instance, modern cities invest in transit, e.g. metro lines and electric buses, i.e. low-carbon networks. Consequently, urban air quality improves steadily.',
      minWords: 10,
      maxWords: 200,
      mustUse: [],
    });
    expect(egAnalysis.sentenceCount).toBe(2);
    expect(
      egAnalysis.mechanicsIssues.some((iss) => iss.code === 'lowercase_sentence_start')
    ).toBe(false);
    expect(egAnalysis.foundConnectors).toContain('for instance');
    expect(egAnalysis.foundConnectors).toContain('consequently');

    const articleAnalysis = runLocalWritingCheck({
      text: 'It takes a hour to reach an university, whereas an honest applicant with a MBA degree waits.',
      minWords: 10,
      maxWords: 200,
      mustUse: [],
    });
    const articleExcerpts = articleAnalysis.mechanicsIssues
      .filter((iss) => iss.code === 'a_before_vowel' || iss.code === 'an_before_consonant')
      .map((iss) => iss.snippet.toLowerCase());
    expect(articleExcerpts).toContain('a hour');
    expect(articleExcerpts).toContain('an university');
    expect(articleExcerpts).toContain('a mba');
    expect(articleExcerpts).not.toContain('an honest');
  });
});
