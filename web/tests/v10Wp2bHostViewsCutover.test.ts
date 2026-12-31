// @vitest-environment happy-dom
import fs from 'node:fs';
import path from 'node:path';
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  buildFlowStepId,
  clearV8MemoryCaches,
  db,
  getStudyDayKey,
  markFlowStepDone,
  recordMasteryStagePassed,
} from '../src/db/db';
import {
  buildPrewarmPackUrls,
  CORE_L2_PACK_REL_PATHS,
  IELTS_TRACK_PACK_REL_PATHS,
} from '../src/engine/packPrewarmer';
import { FoundationHubView } from '../src/features/foundation/FoundationHubView';
import { GrammarStudioView } from '../src/features/foundation/GrammarStudioView';
import { ImmersionArticleReader } from '../src/features/foundation/ImmersionArticleReader';
import { SoundSpellingStudioView } from '../src/features/foundation/SoundSpellingStudioView';
import { VocabStudioView } from '../src/features/foundation/VocabStudioView';
import { IeltsStrategyCoursePanel } from '../src/features/ielts/IeltsStrategyCoursePanel';
import { FlowRunnerView } from '../src/modules/FlowRunnerView';
import type { PlaylistStep, StudyPlanRecord } from '../src/types/pack';
import {
  parseV10CourseCatalogIndex,
  parseV10MasteryCoursePack,
} from '../src/types/v10MasterySchema';
import {
  V8ClinicPhoneticsPackSchema,
  V8ClinicSpellingPackSchema,
  V8GeneralChunksPackSchema,
  V8ImmersionLibraryPackSchema,
  V8ManifestSchema,
  V8RootsDrillsPackSchema,
} from '../src/types/v8';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const PACKS_DIR = path.resolve(__dirname, '../public/packs');
const V8_DIR = path.join(PACKS_DIR, 'v8');

function readV8Json(filename: string): unknown {
  return JSON.parse(fs.readFileSync(path.join(V8_DIR, filename), 'utf-8'));
}

async function flushUi(rounds = 12): Promise<void> {
  for (let i = 0; i < rounds; i++) {
    await act(async () => {
      await new Promise((r) => setTimeout(r, 25));
    });
  }
}

async function waitForSelector(
  container: ParentNode,
  selector: string,
  timeoutMs = 3500
): Promise<Element | null> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const found = container.querySelector(selector);
    if (found) {
      await flushUi(2);
      return container.querySelector(selector);
    }
    await act(async () => {
      await new Promise((r) => setTimeout(r, 20));
    });
  }
  return container.querySelector(selector);
}

describe('V10 Stage I · WP-2B One-Shot Host View Cutover, Planner, Prewarmer & Forward-78 Compatibility', () => {
  const manifest = V8ManifestSchema.parse(readV8Json('manifest.json'));
  const catalogIndex = parseV10CourseCatalogIndex(readV8Json('course_catalog_index.json'));
  const grammarPack = parseV10MasteryCoursePack(readV8Json('l2_grammar_course.json'));
  const soundPack = parseV10MasteryCoursePack(readV8Json('l2_sound_spelling_course.json'));
  const morphParaPack = parseV10MasteryCoursePack(
    readV8Json('l2_morphology_paraphrase_course.json')
  );
  const listeningPack = parseV10MasteryCoursePack(readV8Json('ielts_listening_course.json'));
  const readingPack = parseV10MasteryCoursePack(readV8Json('ielts_reading_course.json'));
  const writingPack = parseV10MasteryCoursePack(readV8Json('ielts_writing_course.json'));
  const speakingPack = parseV10MasteryCoursePack(readV8Json('ielts_speaking_course.json'));
  const spellingLegacyPack = V8ClinicSpellingPackSchema.parse(
    readV8Json('clinic_spelling_units.json')
  );
  const phoneticsLegacyPack = V8ClinicPhoneticsPackSchema.parse(
    readV8Json('clinic_phonetics.json')
  );
  const rootsLegacyPack = V8RootsDrillsPackSchema.parse(readV8Json('roots_drills.json'));
  const generalChunksPack = V8GeneralChunksPackSchema.parse(readV8Json('general_chunks.json'));
  const immersionPack = V8ImmersionLibraryPackSchema.parse(readV8Json('immersion_library.json'));

  let host: HTMLDivElement;
  let root: Root | null = null;

  beforeEach(async () => {
    await db.atomProgress.clear();
    await db.itemProgress.clear();
    await db.fsrsCards.clear();
    await db.mistakeLedger.clear();
    await db.dailyActivity.clear();
    await db.dailyActivityShards.clear();
    await db.studyPlans.clear();
    clearV8MemoryCaches();

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      const mV8 = /packs\/v8\/([a-z0-9_]+\.json)/i.exec(url);
      if (mV8 && fs.existsSync(path.join(V8_DIR, mV8[1]))) {
        return new Response(fs.readFileSync(path.join(V8_DIR, mV8[1]), 'utf-8'), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      const mRoot = /packs\/([a-z0-9_]+\.json)/i.exec(url);
      if (mRoot && fs.existsSync(path.join(PACKS_DIR, mRoot[1]))) {
        return new Response(fs.readFileSync(path.join(PACKS_DIR, mRoot[1]), 'utf-8'), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      const mAudio = /audio\/([^?]+\.json)/i.exec(url);
      const audioJsonPath = mAudio
        ? path.resolve(__dirname, '../public/audio', mAudio[1])
        : '';
      if (mAudio && fs.existsSync(audioJsonPath)) {
        return new Response(fs.readFileSync(audioJsonPath, 'utf-8'), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
      return new Response('{}', { status: 404 });
    });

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

  it('1) packPrewarmer keeps ielts_drills.json strictly at index 0, includes all 7 V10 *_course.json packs, and removes obsolete foundation_spine & ielts_guides', () => {
    expect(IELTS_TRACK_PACK_REL_PATHS[0]).toBe('v8/ielts_drills.json');
    expect(IELTS_TRACK_PACK_REL_PATHS).toContain('v8/ielts_listening_course.json');
    expect(IELTS_TRACK_PACK_REL_PATHS).toContain('v8/ielts_reading_course.json');
    expect(IELTS_TRACK_PACK_REL_PATHS).toContain('v8/ielts_writing_course.json');
    expect(IELTS_TRACK_PACK_REL_PATHS).toContain('v8/ielts_speaking_course.json');
    expect(IELTS_TRACK_PACK_REL_PATHS).not.toContain('v8/ielts_guides.json');

    expect(CORE_L2_PACK_REL_PATHS).toContain('v8/l2_grammar_course.json');
    expect(CORE_L2_PACK_REL_PATHS).toContain('v8/l2_sound_spelling_course.json');
    expect(CORE_L2_PACK_REL_PATHS).toContain('v8/l2_morphology_paraphrase_course.json');
    expect(CORE_L2_PACK_REL_PATHS).not.toContain('v8/foundation_spine.json');

    const plannedIelts = buildPrewarmPackUrls('ielts', manifest);
    expect(plannedIelts[0]).toContain('packs/v8/ielts_drills.json?v=');
    expect(plannedIelts.some((u) => u.includes('foundation_spine.json'))).toBe(false);
    expect(plannedIelts.some((u) => u.includes('ielts_guides.json'))).toBe(false);
    expect(plannedIelts.some((u) => u.includes('l2_grammar_course.json?v='))).toBe(true);
    expect(plannedIelts.some((u) => u.includes('ielts_speaking_course.json?v='))).toBe(true);
  });

  it('2) FoundationHubView computes dynamic V10 unit/stage metrics without atom:ielts:* leakage, and GrammarStudioView supports ?unit=G01 & legacy ?lesson=L1.4', async () => {
    expect(catalogIndex.entries.length).toBeGreaterThanOrEqual(10);
    expect(grammarPack.units.length).toBeGreaterThanOrEqual(1);
    const g01 = grammarPack.units.find((u) => u.unitId === 'G01')!;
    expect(g01).toBeDefined();

    // Seed an IELTS mastered atom and 2 stages on G01 -> IELTS atom MUST NEVER leak into L2 Grammar/Shelf metrics
    await db.atomProgress.bulkPut([
      {
        atomId: 'atom:ielts:listening_il01',
        domain: 'clinic',
        status: 'mastered',
        masteryScore: 100,
        attempts: 1,
        completedStagesMask: 0b1111,
        lastPracticedAt: Date.now(),
      },
      {
        atomId: 'atom:clinic:grammar_g01',
        domain: 'clinic',
        status: 'in_progress',
        masteryScore: 50,
        attempts: 1,
        completedStagesMask: 0b0011,
        lastStageIndex: 3,
        lastPracticedAt: Date.now(),
      },
    ]);

    root = createRoot(host);
    await act(async () => {
      root!.render(
        React.createElement(FoundationHubView, {
          tab: 'clinic',
          onSelectTab: () => {},
          onOpenClinicAtom: () => {},
          onSelectFausaAct: () => {},
          onNotify: () => {},
        })
      );
    });
    await flushUi(10);

    expect(host.textContent).not.toContain('12 讲 39 卡');
    expect(host.textContent).toContain('四阶语法 0/');

    // Mount GrammarStudioView with canonical ?unit=G01 (auto-advances to first unfinished stage 3!)
    await act(async () => {
      root!.render(
        React.createElement(GrammarStudioView, {
          initialUnitId: 'G01',
          initialCoursePack: grammarPack,
          onNotify: () => {},
        })
      );
    });
    await waitForSelector(host, '[data-mastery-unit-player="G01"]');
    expect(host.querySelector('[data-mastery-unit-player="G01"]')).not.toBeNull();
    expect(
      host.querySelector('[data-mastery-stage-tab="3"]')?.getAttribute('aria-selected')
    ).toBe('true');
    // Zero nested .surface-card inside .surface-card (P0-12)
    expect(host.querySelectorAll('.surface-card .surface-card')).toHaveLength(0);

    // Mount GrammarStudioView with legacy ?lesson=L1.4 & explicit stage=2
    await act(async () => {
      root!.render(
        React.createElement(GrammarStudioView, {
          initialLessonId: 'L1.4',
          initialStage: 2,
          initialCoursePack: grammarPack,
          onNotify: () => {},
        })
      );
    });
    await flushUi(6);
    expect(
      host.querySelector('[data-grammar-unit-pill="G01"]')?.getAttribute('aria-selected')
    ).toBe('true');
    expect(
      host.querySelector('[data-mastery-stage-tab="2"]')?.getAttribute('aria-selected')
    ).toBe('true');
  });

  it('3) SoundSpellingStudioView renders P04 connected speech, SP01 generative spelling with data-no-lookup, and 3-tier minimal pairs (word -> phrase -> sentence)', async () => {
    expect(soundPack.units.some((u) => u.unitId === 'P04')).toBe(true);
    expect(soundPack.units.some((u) => u.unitId === 'SP01')).toBe(true);
    expect((soundPack.minimalPairGroups || []).length).toBeGreaterThanOrEqual(1);

    root = createRoot(host);
    // (a) Connected speech P04
    await act(async () => {
      root!.render(
        React.createElement(SoundSpellingStudioView, {
          initialSub: 'connected',
          initialUnitId: 'P04',
          initialCoursePack: soundPack,
          spellingUnits: spellingLegacyPack.units,
          atomStatusMap: new Map(),
          onOpenClinicAtom: () => {},
          onNotify: () => {},
        })
      );
    });
    await waitForSelector(host, '[data-mastery-unit-player="P04"]');
    expect(host.querySelector('[data-mastery-unit-player="P04"]')).not.toBeNull();

    // (b) Generative spelling SP01 Stage 3 enforces data-no-lookup="true"
    await act(async () => {
      root!.render(
        React.createElement(SoundSpellingStudioView, {
          initialSub: 'spelling',
          initialUnitId: 'SP01',
          initialStage: 3,
          initialCoursePack: soundPack,
          spellingUnits: spellingLegacyPack.units,
          atomStatusMap: new Map(),
          onOpenClinicAtom: () => {},
          onNotify: () => {},
        })
      );
    });
    await flushUi(8);
    expect(host.querySelector('[data-mastery-unit-player="SP01"]')).not.toBeNull();
    expect(host.querySelector('[data-no-lookup="true"]')).not.toBeNull();

    // (c) Minimal pairs tab renders V10 3-tier items (word -> phrase -> sentence)
    expect(phoneticsLegacyPack.groups.length).toBeGreaterThanOrEqual(1);
    await act(async () => {
      root!.render(
        React.createElement(SoundSpellingStudioView, {
          initialSub: 'phonetics',
          initialCoursePack: soundPack,
          spellingUnits: spellingLegacyPack.units,
          atomStatusMap: new Map(),
          onOpenClinicAtom: () => {},
          onNotify: () => {},
        })
      );
    });
    await waitForSelector(host, '[data-minimal-pair-tier="word"]');
    expect(host.querySelector('[data-minimal-pair-tier="word"]')).not.toBeNull();
    expect(host.querySelector('[data-minimal-pair-tier="phrase"]')).not.toBeNull();
    expect(host.querySelector('[data-minimal-pair-tier="sentence"]')).not.toBeNull();
    expect(host.querySelectorAll('.surface-card .surface-card')).toHaveLength(0);
  });

  it('4) VocabStudioView, RootsWorkshopView & ImmersionArticleReader render M00, PM00, upgraded root:spect 6-drill ladder + 3-variant FSRS deposit, chunk pitfalls, and grammar anchors', async () => {
    expect(morphParaPack.units.some((u) => u.unitId === 'M00')).toBe(true);
    expect(morphParaPack.units.some((u) => u.unitId === 'PM00')).toBe(true);
    expect((morphParaPack.rootFamilies || []).some((f) => f.rootId === 'spect')).toBe(true);
    expect(rootsLegacyPack.families.length).toBeGreaterThanOrEqual(1);
    expect(generalChunksPack.items.length).toBeGreaterThanOrEqual(1);

    root = createRoot(host);

    // (a) ?unit=M00 opens M00 Morphology Master Guide
    await act(async () => {
      root!.render(
        React.createElement(VocabStudioView, {
          initialSub: 'roots',
          initialUnitId: 'M00',
          initialV10Pack: morphParaPack,
          onNotify: () => {},
        })
      );
    });
    await waitForSelector(host, '[data-mastery-unit-player="M00"]');
    expect(host.querySelector('[data-mastery-unit-player="M00"]')).not.toBeNull();

    // (b) ?unit=root:spect opens upgraded spect family with V10 tiered ladder and 3-variant root: FSRS deposit
    await act(async () => {
      root!.render(
        React.createElement(VocabStudioView, {
          initialSub: 'roots',
          initialUnitId: 'root:spect',
          initialV10Pack: morphParaPack,
          onNotify: () => {},
        })
      );
    });
    await waitForSelector(host, '[data-v10-root-tiered-ladder="spect"]');
    expect(host.querySelector('[data-v10-root-tiered-ladder="spect"]')).not.toBeNull();

    const enrollRootBtn = Array.from(host.querySelectorAll('button')).find((b) =>
      (b.textContent || '').includes('加入复习本（词根卡）')
    )!;
    expect(enrollRootBtn).toBeDefined();
    await act(async () => {
      enrollRootBtn.click();
    });
    await flushUi(4);
    const rootCards = await db.fsrsCards.where('cardType').equals('root').toArray();
    expect(rootCards).toHaveLength(1);
    expect(rootCards[0].snapshot.conceptVariants?.length).toBeGreaterThanOrEqual(3);
    expect(rootCards[0].snapshot.remediationRoute?.targetHash).toContain('sub=roots');

    // (c) ?unit=PM00 opens PM00 Six Paraphrase Mechanisms Guide
    await act(async () => {
      root!.render(
        React.createElement(VocabStudioView, {
          initialSub: 'paraphrase',
          initialUnitId: 'PM00',
          initialV10Pack: morphParaPack,
          onNotify: () => {},
        })
      );
    });
    await waitForSelector(host, '[data-mastery-unit-player="PM00"]');
    expect(host.querySelector('[data-mastery-unit-player="PM00"]')).not.toBeNull();

    // (d) sub=chunks merges chunkPitfallAnnotations onto matching general chunks
    if ((morphParaPack.chunkPitfallAnnotations || []).length > 0) {
      const sampleChunkId = morphParaPack.chunkPitfallAnnotations![0].chunkId;
      await act(async () => {
        root!.render(
          React.createElement(VocabStudioView, {
            initialSub: 'chunks',
            pureEnglishMode: true,
            initialV10Pack: morphParaPack,
            onNotify: () => {},
          })
        );
      });
      await waitForSelector(host, `[data-chunk-pitfall="${sampleChunkId}"]`);
      expect(host.querySelector(`[data-chunk-pitfall="${sampleChunkId}"]`)).not.toBeNull();
    }

    // (e) ImmersionArticleReader renders clickable grammar anchor chip jumping to #/foundation/grammar?unit=Gxx
    if ((morphParaPack.immersionGrammarAnchors || []).length > 0) {
      const anchorSample = morphParaPack.immersionGrammarAnchors![0];
      const targetArticle =
        immersionPack.articles.find((a) => a.articleId === anchorSample.articleId) ||
        immersionPack.articles[0];
      window.location.hash = '#/foundation/immersion';
      await act(async () => {
        root!.render(
          React.createElement(ImmersionArticleReader, {
            article: targetArticle,
            grammarAnchors: morphParaPack.immersionGrammarAnchors,
            onNotify: () => {},
          })
        );
      });
      await flushUi(6);
      const chip = host.querySelector(
        `[data-immersion-grammar-anchor="${anchorSample.articleId}:${anchorSample.sentenceIndex}:${anchorSample.grammarUnitId}"]`
      ) as HTMLButtonElement;
      expect(chip).not.toBeNull();
      await act(async () => {
        chip.click();
      });
      expect(window.location.hash).toBe(
        `#/foundation/grammar?unit=${anchorSample.grammarUnitId}`
      );
    }
  });

  it('5) IeltsStrategyCoursePanel renders IL01 Step 1 blind guard, IL09 real stage_4/L4.1 audioSpriteRef, IR01 >180w split-6xl desk, IW01, and IS01', async () => {
    const il01 = listeningPack.units.find((u) => u.unitId === 'IL01')!;
    const il09 = listeningPack.units.find((u) => u.unitId === 'IL09')!;
    const ir01 = readingPack.units.find((u) => u.unitId === 'IR01')!;
    const iw01 = writingPack.units.find((u) => u.unitId === 'IW01')!;
    const is01 = speakingPack.units.find((u) => u.unitId === 'IS01')!;
    expect(il01).toBeDefined();
    expect(il09).toBeDefined();
    expect(ir01).toBeDefined();
    expect(iw01).toBeDefined();
    expect(is01).toBeDefined();

    // IL09 binds to real stage_4 / L4.1 sprite cues
    expect(il09.stage2Mechanism.workedExample?.audioSpriteRef?.stageId).toBe('stage_4');
    expect(il09.stage2Mechanism.workedExample?.audioSpriteRef?.lessonId).toBe('L4.1');
    expect(
      il09.stage3Drills.some(
        (d) => d.audioSpriteRef?.stageId === 'stage_4' && d.audioSpriteRef?.lessonId === 'L4.1'
      )
    ).toBe(true);

    root = createRoot(host);

    // IL01 Stage 2 WorkedExampleStepper: Step 1 hides transcript ([data-worked-example-passage] null), reveals at revealTranscriptAtStep
    const il01We = il01.stage2Mechanism.workedExample;
    if (il01We) {
      await act(async () => {
        root!.render(
          React.createElement(IeltsStrategyCoursePanel, {
            skill: 'listening',
            initialUnitId: 'IL01',
            initialStage: 2,
            initialCoursePack: listeningPack,
            onNotify: () => {},
          })
        );
      });
      await waitForSelector(host, '[data-stage2-subtab]');
      const il01Tabs = Array.from(
        host.querySelectorAll<HTMLButtonElement>('[data-stage2-subtab]')
      );
      const weSubIdx = il01.stage2Mechanism.slices.length;
      await act(async () => {
        il01Tabs[weSubIdx].click();
      });
      await flushUi(4);
      expect(host.querySelector('[data-worked-example-passage]')).toBeNull();

      const revealAt = il01We.revealTranscriptAtStep ?? il01We.steps.length;
      for (let stepNo = 1; stepNo < revealAt; stepNo++) {
        const stSpec = il01We.steps[stepNo - 1];
        if (stSpec?.stepQuickCheck) {
          const qcBtn = host.querySelector(
            `[data-worked-step="${stepNo}"] [data-quickcheck-option="${stSpec.stepQuickCheck.correctIndex}"]`
          ) as HTMLButtonElement;
          await act(async () => {
            qcBtn.click();
          });
          await flushUi(2);
        }
        const advanceStepBtn = host.querySelector(
          '[data-worked-example-advance="true"]'
        ) as HTMLButtonElement;
        await act(async () => {
          advanceStepBtn.click();
        });
        await flushUi(3);
      }
      expect(host.querySelector('[data-worked-example-passage="true"]')).not.toBeNull();
    }

    // IR01 >180w reading WorkedExampleStepper (Stage 2) or Stage 4 multi_question_passage triggers split-6xl wide viewport
    const stage2WeWords =
      (ir01.stage2Mechanism.workedExample?.contextPassageOrTranscript || '')
        .trim()
        .split(/\s+/)
        .filter(Boolean).length;
    await act(async () => {
      root!.render(
        React.createElement(IeltsStrategyCoursePanel, {
          skill: 'reading',
          initialUnitId: 'IR01',
          initialStage: stage2WeWords > 180 ? 2 : 4,
          initialCoursePack: readingPack,
          onNotify: () => {},
        })
      );
    });
    await flushUi(8);
    if (stage2WeWords > 180) {
      const ir01Tabs = Array.from(
        host.querySelectorAll<HTMLButtonElement>('[data-stage2-subtab]')
      );
      await act(async () => {
        ir01Tabs[ir01.stage2Mechanism.slices.length].click();
      });
      await flushUi(4);
    }
    expect(
      host.querySelector('[data-mastery-unit-player="IR01"]')?.getAttribute('data-viewport-mode')
    ).toBe('split-6xl');

    // IS01 Speaking course mounts cleanly with BeforeAfterCritique & audio-backed drills
    await act(async () => {
      root!.render(
        React.createElement(IeltsStrategyCoursePanel, {
          skill: 'speaking',
          initialUnitId: 'IS01',
          initialStage: 2,
          initialCoursePack: speakingPack,
          onNotify: () => {},
        })
      );
    });
    await flushUi(8);
    expect(host.querySelector('[data-mastery-unit-player="IS01"]')).not.toBeNull();
    expect(host.querySelectorAll('.surface-card .surface-card')).toHaveLength(0);
  });

  it('6) #/today FlowRunnerView updates Stage k / 4 live across same-day stage completions and surfaces live due FSRS concept remediation CTA', async () => {
    const todayKey = getStudyDayKey();
    const basePlan: StudyPlanRecord = {
      dayKey: todayKey,
      source: 'L0_LOCAL',
      version: 1,
      headline: '今日 30 分钟整块推进',
      summary: '先复习到期卡，再推进四阶语法课。',
      dueLockedCount: 1,
      newCardsQuota: 10,
      updatedAt: Date.now(),
      playlist: [
        {
          stepId: buildFlowStepId('clinic', todayKey, {
            atomId: 'atom:clinic:grammar_g01',
            stageIndex: 1,
          }),
          module: 'clinic',
          badge: '英语基础 · 语法骨架微课 · Stage 1 / 4（约 6 分钟）',
          title: '骨架微课：G01 五大基本句型与双谓语红线',
          description: '按四阶闭环精学句子骨架机制。',
          targetCount: 8,
          atomId: 'atom:clinic:grammar_g01',
          stageIndex: 1,
          targetHash: '#/foundation/grammar?unit=G01&stage=1&from=today',
          estimatedMinutes: 20,
        },
      ],
    };

    await db.fsrsCards.put({
      cardId: 'rule:atom:vocab:para_pm00:1',
      itemId: 'rule:atom:vocab:para_pm00:1',
      source: 'V10',
      cardType: 'rule',
      due: Date.now() - 5000,
      stability: 1,
      difficulty: 6,
      elapsed_days: 1,
      scheduled_days: 1,
      learning_steps: 0,
      reps: 3,
      lapses: 2,
      consecutiveWrongCount: 2,
      totalWrongCount: 2,
      state: 2,
      snapshot: {
        word: '六大同义改写雷达',
        cardKind: 'rule',
        prompt: 'Hardly any commuters opposed...',
        answers: ['The vast majority...'],
        remediationRoute: {
          unitId: 'PM00',
          atomId: 'atom:vocab:para_pm00',
          stageIndex: 2,
          sliceId: 'pm00_sl2_hypernym_polarity',
          targetHash: '#/foundation/vocab?sub=paraphrase&unit=PM00&stage=2',
          labelZh: '回看 PM00 六大同义改写机制切片',
        },
      },
    });

    const startedSteps: PlaylistStep[] = [];
    root = createRoot(host);
    await act(async () => {
      root!.render(
        React.createElement(FlowRunnerView, {
          plan: basePlan,
          onStartStep: (s) => startedSteps.push(s),
          onGoFoundation: () => {},
          onGoIelts: () => {},
          onGoMe: () => {},
          onRefreshL0Plan: () => {},
        })
      );
    });
    await flushUi(8);

    expect(host.textContent).toContain('Stage 1 / 4（约 6 分钟）');
    expect(host.querySelector('[data-remediation-banner="true"]')?.textContent).toContain(
      '回看 PM00 六大同义改写机制切片'
    );

    // Learner passes Stage 1 on the same day -> live FlowRunnerView advances immediately to Stage 2 / 4 & &stage=2!
    await act(async () => {
      await recordMasteryStagePassed({
        atomId: 'atom:clinic:grammar_g01',
        domain: 'clinic',
        stageIndex: 1,
        scorePct: 100,
      });
      await markFlowStepDone(
        buildFlowStepId('clinic', todayKey, {
          atomId: 'atom:clinic:grammar_g01',
          stageIndex: 1,
        })
      );
    });
    await flushUi(8);

    expect(host.textContent).toContain('Stage 2 / 4（约 6 分钟）');
    const focusBtn = host.querySelector(
      '[data-flow-step-state="focus"] button'
    ) as HTMLButtonElement;
    expect(focusBtn).not.toBeNull();
    await act(async () => {
      focusBtn.click();
    });
    expect(startedSteps[0]?.targetHash).toBe(
      '#/foundation/grammar?unit=G01&stage=2&from=today'
    );

    // Click remediation CTA -> dispatches remediationRoute.targetHash
    const remBtns = Array.from(
      host.querySelectorAll<HTMLButtonElement>('[data-remediation-banner="true"] button')
    );
    await act(async () => {
      remBtns[remBtns.length - 1].click();
    });
    expect(startedSteps[1]?.targetHash).toBe(
      '#/foundation/vocab?sub=paraphrase&unit=PM00&stage=2'
    );

    // Learner finishes Stages 2, 3, and 4 -> live FlowRunnerView marks main step completed!
    await act(async () => {
      for (const st of [2, 3, 4] as const) {
        await recordMasteryStagePassed({
          atomId: 'atom:clinic:grammar_g01',
          domain: 'clinic',
          stageIndex: st,
          scorePct: 100,
        });
      }
      await markFlowStepDone(buildFlowStepId('clinic', todayKey, 'atom:clinic:grammar_g01'));
    });
    await flushUi(8);
    expect(host.textContent).toContain('今日主线已全部达成');
  });
});
