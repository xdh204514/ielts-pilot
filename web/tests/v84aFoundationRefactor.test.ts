// @vitest-environment happy-dom
import fs from 'node:fs';
import path from 'node:path';
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  buildClinicHash,
  buildFoundationCourseHash,
  parseHashRoute,
} from '../src/app/Router';
import {
  clearV8MemoryCaches,
  db,
  ERROR_TAG_TO_ATOM_IDS,
  getStudyDayKey,
  reconcileCatExemptionsWithRegistry,
} from '../src/db/db';
import {
  buildOrUpdateDailyPlan,
  IELTS_ONLY_SPELLING_ATOMS,
  pickNextFoundationClinicStep,
} from '../src/engine/localPlannerL0';
import { CollocationsPanel } from '../src/features/foundation/CollocationsPanel';
import { FoundationHubView } from '../src/features/foundation/FoundationHubView';
import { GrammarSpinePanel } from '../src/features/foundation/GrammarSpinePanel';
import { SpellingStudioPanel } from '../src/features/foundation/SpellingStudioPanel';
import { IeltsHubView } from '../src/features/ielts/IeltsHubView';
import {
  V8ClinicOutputCardsPackSchema,
  V8ClinicSpellingPackSchema,
  V8FoundationSpinePackSchema,
  V8IeltsDrillsPackSchema,
  V8IeltsGuidesPackSchema,
  V8ManifestSchema,
  type AtomProgressRecord,
  type V8Manifest,
} from '../src/types/v8';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const V8_DIR = path.resolve(__dirname, '../public/packs/v8');
const STARTER_PATH = path.resolve(__dirname, '../public/packs/starter_public.json');

function readV8<T>(file: string): T {
  return JSON.parse(fs.readFileSync(path.join(V8_DIR, file), 'utf-8')) as T;
}

async function flushUi(rounds = 5): Promise<void> {
  for (let i = 0; i < rounds; i++) {
    await act(async () => {
      await new Promise((r) => setTimeout(r, 15));
    });
  }
}

describe('V8.4a — Foundation Shelf Refactor, Spine Split, Interleaved Clinic Scheduler & De-IELTS', () => {
  let host: HTMLDivElement;
  let root: Root | null = null;
  const manifest: V8Manifest = V8ManifestSchema.parse(readV8('manifest.json'));

  beforeEach(async () => {
    clearV8MemoryCaches();
    localStorage.clear();
    await db.atomProgress.clear();
    await db.fsrsCards.clear();
    await db.dailyActivity.clear();
    await db.studyPlans.clear();
    await db.profile.clear();
    await db.chapterMeta.clear();
    await db.collocationItems.clear();
    await db.itemProgress.clear();
    host = document.createElement('div');
    document.body.appendChild(host);
  });

  afterEach(async () => {
    if (root) {
      await act(async () => {
        root?.unmount();
      });
      root = null;
    }
    host.remove();
    vi.restoreAllMocks();
  });

  it('1) Splits foundation_spine.json cleanly and GrammarSpinePanel never fetches ielts_guides.json', async () => {
    const spinePack = V8FoundationSpinePackSchema.parse(readV8('foundation_spine.json'));
    const ieltsGuides = V8IeltsGuidesPackSchema.parse(readV8('ielts_guides.json'));
    expect(spinePack.cards).toHaveLength(39);
    expect(ieltsGuides.foundationGrammarGuides).toHaveLength(0);
    expect(manifest.contentVersions.foundation_spine).toBeTruthy();

    // Phonetics CAT exemption thresholds raised from B2 (3) -> C1 (4)
    const phL1 = manifest.clinicAtomRegistry.find((a) => a.atomId === 'atom:clinic:phonetics_l1_1');
    const phMp = manifest.clinicAtomRegistry.find(
      (a) => a.atomId === 'atom:clinic:phonetics_minimal_pairs'
    );
    expect(phL1?.catExemptMinCefr).toBe(4);
    expect(phMp?.catExemptMinCefr).toBe(4);

    // Fetch spy confirms GrammarSpinePanel fetches foundation_spine.json and NEVER ielts_guides.json
    const fetchedUrls: string[] = [];
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      fetchedUrls.push(url);
      if (url.includes('v8/foundation_spine.json')) {
        return new Response(JSON.stringify(spinePack), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });
      }
      return new Response('', { status: 404 });
    });

    root = createRoot(host);
    await act(async () => {
      root!.render(React.createElement(GrammarSpinePanel, { mode: 'syntax_spine' }));
    });
    await flushUi(6);

    expect(fetchedUrls.some((u) => u.includes('v8/foundation_spine.json'))).toBe(true);
    expect(fetchedUrls.some((u) => u.includes('v8/ielts_guides.json'))).toBe(false);
    expect(host.textContent).toContain('英语句子骨架 12 讲');
  });

  it('2) Reconciles stale B2 CAT exemptions on startup without ever downgrading mastered atoms', async () => {
    const now = Date.now();
    await db.atomProgress.bulkPut([
      {
        atomId: 'atom:clinic:phonetics_l1_1',
        domain: 'clinic',
        status: 'exempt_by_cat',
        masteryScore: 85,
        attempts: 0,
        lastPracticedAt: now,
      },
      {
        atomId: 'atom:clinic:phonetics_minimal_pairs',
        domain: 'clinic',
        status: 'mastered',
        masteryScore: 100,
        attempts: 2,
        lastPracticedAt: now,
      },
      {
        atomId: 'atom:clinic:spine_l1_4',
        domain: 'clinic',
        status: 'exempt_by_cat',
        masteryScore: 85,
        attempts: 0,
        lastPracticedAt: now,
      },
    ]);

    // Legacy B2 (level=3) across all dimensions: phonetics (requires 4) must downgrade, spine_l1_4 (requires 3) stays exempt, mastered stays mastered
    const downgraded = await reconcileCatExemptionsWithRegistry(
      { vocab: 3, grammar: 3, listening: 3, logic: 3 },
      manifest.clinicAtomRegistry
    );

    expect(downgraded).toEqual(['atom:clinic:phonetics_l1_1']);
    expect((await db.atomProgress.get('atom:clinic:phonetics_l1_1'))?.status).toBe('not_started');
    expect((await db.atomProgress.get('atom:clinic:phonetics_minimal_pairs'))?.status).toBe('mastered');
    expect((await db.atomProgress.get('atom:clinic:spine_l1_4'))?.status).toBe('exempt_by_cat');
    expect(ERROR_TAG_TO_ATOM_IDS.listening_distractor).toEqual(['atom:clinic:phonetics_l1_1']);
  });

  it('3) Interleaves clinic steps (phonetics -> spine_l1_4 -> redline <-> spine) and blocks IELTS Section 1 spelling in pureEnglishMode', async () => {
    const baseOpts = { pureEnglishMode: true, targetLevel: 'ielts_65_70' as const };
    const progress: AtomProgressRecord[] = [];
    const markMastered = (atomId: string) => {
      progress.push({
        atomId,
        domain: 'clinic',
        status: 'mastered',
        masteryScore: 100,
        attempts: 1,
        lastPracticedAt: Date.now(),
      });
    };

    // Step 1: phonetics_l1_1 starter
    const s1 = pickNextFoundationClinicStep(manifest, progress, baseOpts);
    expect(s1.atomId).toBe('atom:clinic:phonetics_l1_1');
    markMastered(s1.atomId);

    // Step 2: spine_l1_4 starter
    const s2 = pickNextFoundationClinicStep(manifest, progress, baseOpts);
    expect(s2.atomId).toBe('atom:clinic:spine_l1_4');
    markMastered(s2.atomId);

    // Step 3: interleaved practical clinic (redline 1)
    const s3 = pickNextFoundationClinicStep(manifest, progress, baseOpts);
    expect(s3.group).toBe('output_redline');
    markMastered(s3.atomId);

    // Step 4: interleaved spine lecture 2 (spine_l1_5)
    const s4 = pickNextFoundationClinicStep(manifest, progress, baseOpts);
    expect(s4.atomId).toBe('atom:clinic:spine_l1_5');
    markMastered(s4.atomId);

    // Step 5: interleaved practical clinic (redline 2)
    const s5 = pickNextFoundationClinicStep(manifest, progress, baseOpts);
    expect(s5.group).toBe('output_redline');
    expect(s5.atomId).not.toBe(s3.atomId);

    // Even when all non-IELTS clinic atoms are mastered, pureEnglishMode NEVER schedules IELTS_ONLY_SPELLING_ATOMS
    const allGeneralClinic = manifest.clinicAtomRegistry.filter(
      (a) => a.domain === 'clinic' && !IELTS_ONLY_SPELLING_ATOMS.has(a.atomId)
    );
    const allGeneralMastered: AtomProgressRecord[] = allGeneralClinic.map((a, idx) => ({
      atomId: a.atomId,
      domain: 'clinic',
      status: 'mastered',
      masteryScore: 100,
      attempts: 1,
      lastPracticedAt: 1000 + idx * 100,
    }));
    const pureFallback = pickNextFoundationClinicStep(manifest, allGeneralMastered, {
      pureEnglishMode: true,
      targetLevel: 'ielts_65_70',
    });
    expect(IELTS_ONLY_SPELLING_ATOMS.has(pureFallback.atomId)).toBe(false);

    // In non-pure mode, after clearing general queues, IELTS Section 1 spelling IS scheduled
    const ieltsNext = pickNextFoundationClinicStep(manifest, allGeneralMastered, {
      pureEnglishMode: false,
      targetLevel: 'ielts_65_70',
    });
    expect(IELTS_ONLY_SPELLING_ATOMS.has(ieltsNext.atomId)).toBe(true);

    // Daily plan step targetCount aligns accurately with phonetics_l1_1 (3 cards)
    await db.profile.put({
      id: 'singleton',
      targetLevel: 'ielts_65_70',
      dailyMinutes: 30,
      pureEnglishMode: true,
      defaultSpeed: 1.0,
      pinnedPlanModule: 'clinic',
      pinnedAtDayKey: '2026-12-28',
      accent: 'en-GB',
      soundEnabled: false,
      importedPacks: [],
      streakDays: 0,
      lastActiveDayKey: '2026-12-28',
    });
    const plan = await buildOrUpdateDailyPlan(undefined, { manifest, dayKey: '2026-12-28' });
    const clinicStep = plan.playlist.find((s) => s.module === 'clinic');
    expect(clinicStep?.atomId).toBe('atom:clinic:phonetics_l1_1');
    expect(clinicStep?.targetCount).toBe(3);
  });

  it('4) Completing a GrammarSpinePanel lecture enrolls 1 rule: FSRS card and checks off daily clinic & matching remediation steps', async () => {
    const spinePack = V8FoundationSpinePackSchema.parse(readV8('foundation_spine.json'));
    const todayKey = getStudyDayKey();
    await db.studyPlans.put({
      dayKey: todayKey,
      version: 8,
      source: 'L0_LOCAL',
      headline: '今日计划',
      summary: '',
      dueLockedCount: 0,
      newCardsQuota: 10,
      updatedAt: Date.now(),
      playlist: [
        {
          stepId: `step_remediation_${todayKey}`,
          module: 'clinic',
          badge: '补漏',
          title: '语流补漏',
          description: '',
          targetCount: 3,
          atomId: 'atom:clinic:phonetics_l1_1',
          estimatedMinutes: 5,
          isRemediation: true,
        },
      ],
    });

    root = createRoot(host);
    await act(async () => {
      root!.render(
        React.createElement(GrammarSpinePanel, {
          mode: 'phonetics',
          initialCards: spinePack.cards,
        })
      );
    });
    await flushUi(3);

    const l11Cards = spinePack.cards
      .filter((c) => c.placement === 'phonetics')
      .sort((a, b) => a.order - b.order);

    // Answer all 3 cards of L1.1 phonetics accurately
    for (let i = 0; i < 3; i++) {
      const qc = l11Cards[i].quickCheck!;
      const expectedText = qc.options[qc.correctIndex];
      const btns = Array.from(
        host.querySelectorAll('[data-spine-quickcheck] button')
      ) as HTMLButtonElement[];
      const qcBtn =
        btns.find((b) => (b.textContent || '').replace(/^[A-D]\.\s*/, '').trim() === expectedText) ||
        btns[0];
      expect(qcBtn).toBeTruthy();
      await act(async () => {
        qcBtn.click();
      });
      await flushUi(2);
      if (i < 2) {
        const nextBtn = Array.from(host.querySelectorAll('button')).find((b) =>
          b.textContent?.includes('下一卡')
        ) as HTMLButtonElement;
        expect(nextBtn).toBeTruthy();
        await act(async () => {
          nextBtn.click();
        });
        await flushUi(2);
      }
    }
    await flushUi(4);

    // 1 rule: FSRS card enrolled
    const ruleCards = await db.fsrsCards.where('cardType').equals('rule').toArray();
    expect(ruleCards).toHaveLength(1);
    expect(ruleCards[0].cardId).toBe('rule:atom:clinic:phonetics_l1_1:1');

    // Daily clinic step (1:1 atom-scoped) + matching remediation step both checked off
    const daily = await db.dailyActivity.get(todayKey);
    expect(daily?.completedSteps).toContain(
      `step_clinic_atom:clinic:phonetics_l1_1_${todayKey}`
    );
    expect(daily?.completedSteps).toContain(`step_remediation_${todayKey}`);
  });

  it('5) Renders 4-group 12-card Foundation shelf, preserves all legacy deep links, and isolates pureEnglishMode assets', async () => {
    // Verify all legacy deep links map accurately to canonical studios
    expect(parseHashRoute('#/foundation')).toMatchObject({ top: 'foundation', course: undefined });
    expect(parseHashRoute('#/foundation/vocab?sub=screener')).toMatchObject({
      top: 'foundation',
      studio: 'vocab',
      course: 'vocab',
      sub: 'screener',
    });
    expect(parseHashRoute('#/foundation/vocab?sub=roots')).toMatchObject({
      top: 'foundation',
      studio: 'vocab',
      course: 'vocab',
      sub: 'roots',
    });
    expect(parseHashRoute('#/foundation/vocab?sub=collocations')).toMatchObject({
      top: 'foundation',
      studio: 'vocab',
      course: 'vocab',
      sub: 'chunks',
    });
    expect(parseHashRoute('#/foundation/clinic?sub=phonetics')).toMatchObject({
      top: 'foundation',
      studio: 'sound_spelling',
      course: 'sound_spelling',
      sub: 'phonetics',
    });
    expect(parseHashRoute('#/foundation/clinic?sub=spelling')).toMatchObject({
      top: 'foundation',
      studio: 'sound_spelling',
      course: 'sound_spelling',
      sub: 'spelling',
    });
    expect(parseHashRoute('#/foundation/clinic?sub=spine&lesson=L2.1')).toMatchObject({
      top: 'foundation',
      studio: 'grammar',
      course: 'grammar',
      sub: 'spine',
      lesson: 'L2.1',
    });
    expect(parseHashRoute('#/foundation/clinic?sub=redlines')).toMatchObject({
      top: 'foundation',
      studio: 'grammar',
      course: 'grammar',
      sub: 'checkpoints',
    });
    expect(parseHashRoute('#/foundation/clinic?sub=builder')).toMatchObject({
      top: 'foundation',
      studio: 'sentences',
      course: 'sentences',
      sub: 'builder',
    });
    expect(parseHashRoute('#/foundation/clinic?sub=sentences100')).toMatchObject({
      top: 'foundation',
      studio: 'sentences',
      course: 'sentences',
      sub: 's100',
    });
    expect(parseHashRoute('#/foundation/immersion?sub=fausa')).toMatchObject({
      top: 'foundation',
      studio: 'immersion',
      course: 'immersion',
      sub: 'fausa',
    });
    expect(parseHashRoute('#/foundation/immersion?sub=byoc')).toMatchObject({
      top: 'foundation',
      studio: 'immersion',
      course: 'immersion',
      sub: 'byoc',
    });
    expect(parseHashRoute('#/foundation/immersion?sub=vault')).toMatchObject({
      top: 'foundation',
      studio: 'immersion',
      course: 'immersion',
      sub: 'articles',
    });

    // Bidirectional symmetry for spine & phonetics clinic hashes
    const spineHash = buildClinicHash('atom:clinic:spine_l2_4', 'today');
    expect(spineHash).toBe('#/foundation/grammar?sub=spine&lesson=L2.4&from=today');
    expect(parseHashRoute(spineHash)).toEqual(
      parseHashRoute('#/clinic/atom%3Aclinic%3Aspine_l2_4?from=today')
    );
    expect(parseHashRoute(buildClinicHash('atom:clinic:phonetics_l1_1', 'today'))).toEqual(
      parseHashRoute('#/clinic/atom%3Aclinic%3Aphonetics_l1_1?from=today')
    );

    // Shelf renders 5 unified L2 studios + resume bar
    root = createRoot(host);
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
    await flushUi(3);
    expect(host.querySelectorAll('[data-shelf-course-card]')).toHaveLength(5);
    expect(host.querySelector('[data-foundation-resume-bar="true"]')).toBeTruthy();

    // Entering focused studio with from='today' shows "返回今天"
    await act(async () => {
      root!.render(
        React.createElement(FoundationHubView, {
          tab: 'clinic',
          course: 'spelling',
          from: 'today',
          onSelectTab: () => {},
          onOpenClinicAtom: () => {},
          onSelectFausaAct: () => {},
          onNotify: () => {},
        })
      );
    });
    await flushUi(2);
    expect(host.querySelector('[data-studio-back-btn="true"]')?.textContent).toContain('返回今天');

    // Pure English mode filters out wcolloc_d01 (examScope: 'ielts') & hides Section 1 fold in SpellingStudioPanel
    const starter = JSON.parse(fs.readFileSync(STARTER_PATH, 'utf-8'));
    await db.chapterMeta.bulkPut(starter.chapters.collocations);
    const wcolloc01 = starter.chapters.collocations.find(
      (c: { chapterId: string }) => c.chapterId === 'wcolloc_d01'
    );
    expect(wcolloc01?.examScope).toBe('ielts');

    await act(async () => {
      root!.render(
        React.createElement(CollocationsPanel, {
          initialMode: 'collocations',
          pureEnglishMode: true,
          onNotify: () => {},
        })
      );
    });
    await flushUi(3);
    expect(host.querySelector('[data-colloc-chapter="wcolloc_d01"]')).toBeNull();
    expect(host.querySelector('[data-colloc-chapter="wcolloc_d02"]')).not.toBeNull();

    const spellingPack = V8ClinicSpellingPackSchema.parse(readV8('clinic_spelling_units.json'));
    await act(async () => {
      root!.render(
        React.createElement(SpellingStudioPanel, {
          units: spellingPack.units,
          atomStatusMap: new Map(),
          pureEnglishMode: true,
          onOpenClinicAtom: () => {},
        })
      );
    });
    await flushUi(2);
    expect(host.querySelectorAll('[data-spelling-unit-card]')).toHaveLength(3);
    expect(host.querySelector('[data-spelling-section1-fold="true"]')).toBeNull();

    // clinic_output_cards.json has zero Task 1 / 流程图 / 考官 / 扣分 remnants
    const outputPack = V8ClinicOutputCardsPackSchema.parse(readV8('clinic_output_cards.json'));
    const outputText = JSON.stringify(outputPack.cards);
    expect(outputText).not.toMatch(/Task\s*1|流程图|折线图|考官|扣分|雅思大作文|雅思小作文|雅思写作/);
  });

  it('6) IeltsHubView listening panel launches Section 1 spelling with ieltsSkill="listening" for exact return routing', async () => {
    const guidesPack = V8IeltsGuidesPackSchema.parse(readV8('ielts_guides.json'));
    const drillsPack = V8IeltsDrillsPackSchema.parse(readV8('ielts_drills.json'));
    const openedCalls: Array<{ atomId: string; skill?: string }> = [];

    root = createRoot(host);
    await act(async () => {
      root!.render(
        React.createElement(IeltsHubView, {
          skill: 'listening',
          useSoftKeyboard: false,
          onSelectSkill: () => {},
          onOpenStageZero: () => {},
          onOpenCambridgeModal: () => {},
          onOpenClinicAtom: (atomId, ieltsSkill) => {
            openedCalls.push({ atomId, skill: ieltsSkill });
          },
          onNotify: () => {},
          initialGuidesPack: guidesPack,
          initialDrillsPack: drillsPack,
        })
      );
    });
    await flushUi(3);

    const s1Btn = host.querySelector(
      '[data-ielts-section1-btn="atom:clinic:spell_numbers_currency"]'
    ) as HTMLButtonElement;
    expect(s1Btn).toBeTruthy();
    await act(async () => {
      s1Btn.click();
    });
    expect(openedCalls).toEqual([
      { atomId: 'atom:clinic:spell_numbers_currency', skill: 'listening' },
    ]);

    // Round-trip clinic hash preserves ieltsSkill='listening' so AtomUnitPlayer.onExit returns to #/ielts/listening
    const clinicHash = buildClinicHash('atom:clinic:spell_numbers_currency', 'ielts', 'listening');
    expect(clinicHash).toBe(
      '#/clinic/atom%3Aclinic%3Aspell_numbers_currency?from=ielts&skill=listening'
    );
    expect(parseHashRoute(clinicHash)).toEqual({
      top: 'clinic',
      atomId: 'atom:clinic:spell_numbers_currency',
      from: 'ielts',
      ieltsSkill: 'listening',
    });

    // Verify canonical buildFoundationCourseHash helper
    expect(buildFoundationCourseHash('spine', { lesson: 'L1.4', from: 'today' })).toBe(
      '#/foundation/grammar?sub=spine&lesson=L1.4&from=today'
    );
  });
});
