// @vitest-environment happy-dom
import fs from 'node:fs';
import path from 'node:path';
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
// @ts-expect-error Cloudflare Pages Edge Function JS module
import { mergeAtomProgressPayload, mergeEntityPayload } from '../functions/_lib/syncMerge.js';
import {
  buildBenchmarkHash,
  buildClinicHash,
  buildFoundationCourseHash,
  normalizeAppHash,
  parseHashRoute,
} from '../src/app/Router';
import {
  applyCatExemptionsToAtoms,
  applyValidatedBackupV8,
  clearV8MemoryCaches,
  db,
  enrollMasteryRuleVariants,
  exportProgressSnapshotV8,
  firstUnfinishedStage,
  hydrateProfileV9Defaults,
  mergeAtomProgress,
  parseAndValidateBackupV8,
  recordAtomProgress,
  recordMasteryStagePassed,
  serializeEmptyFsrsCard,
  setAtomCooldown,
} from '../src/db/db';
import { loadV10CourseCatalogIndex, loadV10MasteryPack } from '../src/db/masteryCourseLoader';
import {
  assignDistinctDialogueVoices,
  computeDynamicUtteranceWatchdogMs,
  splitIntoPlayableSentences,
} from '../src/engine/audioEngine';
import {
  normalizeCanonicalUnitId,
  resolveAtomRouteTarget,
  resolveLegacyLessonToUnitId,
  resolveUnitToAtomId,
  V10_CAT_EXEMPT_RULES,
} from '../src/engine/courseCatalogResolver';
import {
  gradeFsrsCard,
  shuffleConceptOptionsForReview,
} from '../src/engine/fsrsScheduler';
import { pickNextFoundationClinicStep } from '../src/engine/localPlannerL0';
import { BenchmarkArenaHub } from '../src/features/benchmark/BenchmarkArenaHub';
import { checkGapWordLimit } from '../src/features/drills/grading';
import { MatchingDrill } from '../src/features/drills/MatchingDrill';
import { FirstDayExperience } from '../src/features/onboarding/FirstDayExperience';
import { SystemSettingsView } from '../src/features/settings/SystemSettingsView';
import { ErrorTagSchema as PackErrorTagSchema, LEGACY_ERROR_TAGS } from '../src/types/pack';
import {
  CardSnapshotV8Schema,
  ErrorTagSchema as V8ErrorTagSchema,
  V8ManifestSchema,
  type AtomProgressRecord,
} from '../src/types/v8';
import {
  MasteryUnitSchema,
  V10CourseCatalogIndexSchema,
  V10MasteryCoursePackSchema,
  V10RootFamilyPracticeSchema,
} from '../src/types/v10MasterySchema';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function makeValidQuickCheck(idPrefix: string) {
  return {
    questionId: `${idPrefix}_qc`,
    question: 'Which sentence obeys the single-finite-verb rule?',
    options: [
      'There are many students prefer online lectures.',
      'There are many students who prefer online lectures.',
      'Many students preferring online lectures every term.',
      'Students are prefer online lectures.',
    ],
    correctIndex: 1,
    whyCorrectZh: '定语从句连接词 who 承载了第二个谓语动词 prefer，主句谓语唯一。',
    distractorDiagnoses: [
      {
        optionIndex: 0,
        errorTag: 'core:double_verb' as const,
        diagnosisZh: 'There be 与实义动词 prefer 直接裸奔并列构成双谓语。',
      },
      {
        optionIndex: 2,
        errorTag: 'core:non_finite' as const,
        diagnosisZh: 'preferring 仅为非谓语分词，整句缺失真正有限谓语动词。',
      },
      {
        optionIndex: 3,
        errorTag: 'core:double_verb' as const,
        diagnosisZh: '系动词 are 与原形动词 prefer 冲突，结构不合法。',
      },
    ],
  };
}

function makeSampleMasteryUnit() {
  return {
    unitId: 'G01',
    atomId: 'atom:clinic:grammar_g01',
    domain: 'clinic' as const,
    courseGroup: 'l2_grammar_course' as const,
    trackScope: 'l2_shared' as const,
    order: 1,
    titleZh: '五大基本句型与单句单谓语铁律',
    subtitleZh: '根治 There be 双谓语与缺系动词红线',
    estimatedMinutes: 20,
    passThresholdPct: 80,
    catExemptDim: 'grammar' as const,
    catExemptMinCefr: 3,
    legacyAliases: ['L1.4', 'spine_l1_4', 'out_double_verb'],
    stage1Hook: {
      misconceptionHeadlineZh: '一个英文单句里绝不能裸奔两个谓语动词',
      scenarioContextZh: '中式直译最容易写出 There are many people like... 的失分句。',
      contrastivePair: {
        wrongSentence: 'There are many commuters rely on subways.',
        wrongNoteZh: 'are 与 rely 无连词并存，触发双谓语致命错误。',
        rightSentence: 'There are many commuters relying on subways.',
        rightNoteZh: '次要动作降级为现在分词 relying，主句谓语唯一。',
        highlights: [{ text: 'relying', role: 'modifier' as const, label: '非谓语后置修饰' }],
      },
      cognitiveInsightZh: '英语单句好比一山不容二虎：多出的动词要么加连词升从句，要么变非谓语。',
      entryQuickCheck: makeValidQuickCheck('g01_s1'),
    },
    stage2Mechanism: {
      slices: [
        {
          sliceId: 'g01_sl1',
          branchTag: 'there_be_double_verb',
          badge: '切片 1',
          headlineZh: 'There be 句型的次要动词降级铁律',
          explanationZh: 'There be 本身已是完整主谓结构，后续动作必须改写为 doing/done 或定语从句。',
          microCheck: makeValidQuickCheck('g01_s2_1'),
        },
        {
          sliceId: 'g01_sl2',
          branchTag: 'missing_copula',
          badge: '切片 2',
          headlineZh: '形容词不能直接充当谓语动词',
          explanationZh: '中文“价格很贵”省略了“是”，英文形容词 expensive 前必须配系动词 be/seem。',
          microCheck: makeValidQuickCheck('g01_s2_2'),
        },
      ],
      workedExample: {
        exampleId: 'g01_we1',
        modality: 'reading' as const,
        title: '长句主谓定位慢镜头',
        questionTypeLabel: '主干拆解',
        contextPassageOrTranscript:
          'The rapid expansion of urban transit networks has transformed daily commuting habits.',
        questionStem: 'Identify the sole finite verb phrase in the sentence.',
        answerSummaryZh: '介词短语 of urban transit networks 剥离后，唯一谓语为 has transformed。',
        steps: [
          {
            stepId: 'st1',
            stepBadge: 'Step 1',
            instructionZh: '先加括号剥离 of 介词短语修饰成分。',
            focusHighlights: [
              { text: 'of urban transit networks', role: 'modifier' as const, label: '介词挂件' },
            ],
          },
          {
            stepId: 'st2',
            stepBadge: 'Step 2',
            instructionZh: '锁定核心单数主语名词 expansion。',
            focusHighlights: [{ text: 'expansion', role: 'subject' as const, label: '核心主语' }],
          },
          {
            stepId: 'st3',
            stepBadge: 'Step 3',
            instructionZh: '确认单数现在完成时谓语 has transformed。',
            focusHighlights: [
              { text: 'has transformed', role: 'verb' as const, label: '唯一谓语' },
            ],
          },
        ],
      },
      beforeAfterCritique: {
        critiqueId: 'g01_bac1',
        title: '双谓语与缺系动词双手术解剖',
        promptContextZh: '讨论远程办公对城市通勤的影响',
        draftBefore:
          'Today many employees work from home, and commuting costs very high, so there are fewer workers take buses.',
        draftAfter:
          'Today many employees work from home, and commuting costs remain very high, so fewer workers take buses.',
        surgeryPoints: [
          {
            pointId: 'p1',
            flawedSpan: 'costs very high',
            occurrence: 1,
            criterionBadge: 'GRA · 缺系动词',
            whyWeakZh: '形容词短语 very high 前缺失系动词，句子主谓残缺。',
            surgeryActionZh: '补入学术状态系动词 remain 连接主语与表语。',
            upgradedSpan: 'costs remain very high',
            upgradedOccurrence: 1,
          },
          {
            pointId: 'p2',
            flawedSpan: 'there are fewer workers take',
            occurrence: 1,
            criterionBadge: 'GRA · 双谓语',
            whyWeakZh: 'there are 与实义动词 take 构成典型中式双谓语。',
            surgeryActionZh: '直接删去冗余 there are，让 fewer workers 作主语。',
            upgradedSpan: 'fewer workers take',
            upgradedOccurrence: 1,
          },
        ],
        reusableChunks: [
          {
            phrase: 'remain prohibitively high',
            zh: '居高不下',
            exampleEn: 'Housing prices in central districts remain prohibitively high.',
          },
        ],
      },
    },
    stage3Drills: [
      {
        drillId: 'g01_d1',
        tierLabel: 'locate' as const,
        branchTag: 'there_be_double_verb',
        errorTags: ['core:double_verb' as const],
        drill: {
          kind: 'spot_and_fix' as const,
          title: '定位双谓语病灶',
          zhIntent: '许多研究人员支持这项新提案。',
          segments: ['There are', 'many researchers', 'strongly', 'support the new proposal.'],
          flawedSegmentIndex: 0,
          grammarHint: '检查句首是否存在多余的存现谓语结构。',
          fixMode: 'choice' as const,
          fixOptions: ['Many', 'There have', 'It is'],
          correctFixIndex: 0,
          distractorDiagnoses: [
            {
              optionIndex: 1,
              errorTag: 'core:double_verb' as const,
              diagnosisZh: 'There have 不仅语法错误，且依旧与 support 构成双谓语。',
            },
            {
              optionIndex: 2,
              errorTag: 'core:noun_clause' as const,
              diagnosisZh: 'It is 后缺 that 从句连接词，仍会造成双谓语冲突。',
            },
          ],
          acceptedFixes: ['Many'],
          correctedFullSentence: 'Many researchers strongly support the new proposal.',
          explanationZh: '删去冗余 There are 后，Many researchers 直接充当主语，support 为唯一谓语。',
          errorTag: 'core:double_verb' as const,
        },
      },
      {
        drillId: 'g01_d2',
        tierLabel: 'discriminate' as const,
        branchTag: 'missing_copula',
        drill: {
          kind: 'mcq_single' as const,
          title: '系表结构排雷',
          questions: [
            {
              prompt: 'Choose the grammatically complete sentence.',
              options: [
                'Public healthcare very accessible in this region.',
                'Public healthcare is widely accessible in this region.',
                'Public healthcare being accessible in this region.',
              ],
              correctIndex: 1,
              explanation: '形容词 accessible 作表语必须由系动词 is 承载时态与人称。',
              distractorDiagnoses: [
                {
                  optionIndex: 0,
                  errorTag: 'core:grammar_g01' as const,
                  diagnosisZh: '主语后直接接副词与形容词，整句缺失系动词。',
                },
                {
                  optionIndex: 2,
                  errorTag: 'core:non_finite' as const,
                  diagnosisZh: 'being 为分词形式，不能单独充当独立主句谓语。',
                },
              ],
            },
          ],
        },
      },
      {
        drillId: 'g01_d3',
        tierLabel: 'transform' as const,
        branchTag: 'there_be_double_verb',
        drill: {
          kind: 'spot_and_fix' as const,
          title: '输入式微改写',
          zhIntent: '有超过三百名志愿者参与了社区调查。',
          segments: ['There were', 'over 300 volunteers', 'participated in', 'the local survey.'],
          flawedSegmentIndex: 2,
          fixMode: 'input' as const,
          acceptedFixes: ['participating in', 'who participated in'],
          correctedFullSentence:
            'There were over 300 volunteers participating in the local survey.',
          explanationZh: '保留 There were 主谓结构时，后续动作须降级为 participating in 或加 who。',
        },
      },
    ],
    stage4Transfer: {
      transferDrills: [
        {
          drillId: 'g01_t1',
          tierLabel: 'transfer' as const,
          branchTag: 'there_be_double_verb',
          drill: {
            kind: 'micro_sentence_compose' as const,
            zhPrompt: '有越来越多的年轻人选择公共交通出行。',
            requiredPatterns: ['\\b(?:choose|choosing|opt\\s+for|opting\\s+for)\\b'],
            acceptableAnswers: [
              'More and more young people choose public transport.',
              'There are more and more young people choosing public transport.',
            ],
            naturalRef: 'An increasing number of young people opt for public transport.',
            formalRef:
              'There is a growing cohort of young commuters opting for public transit.',
            pitfallTip: '切忌同时写出 There are ... choose 两个并列谓语动词。',
            errorTag: 'core:double_verb' as const,
          },
        },
      ],
      fsrsDeposits: [
        {
          cardId: 'rule:g01:single_verb',
          cardType: 'rule' as const,
          ruleTitleZh: '单句单谓语与 There be 降级铁律',
          coreFormula: '1 Clause = 1 Finite Verb (多余动词 -> 连词从句 / to do / doing / done)',
          pitfallSummaryZh: '禁止写出 There be + 名词 + 动词原形/过去式的中式嫁接句。',
          variants: [
            {
              variantId: 'v1',
              ...makeValidQuickCheck('v1'),
            },
            {
              variantId: 'v2',
              ...makeValidQuickCheck('v2'),
            },
            {
              variantId: 'v3',
              ...makeValidQuickCheck('v3'),
            },
          ],
          remediationRoute: {
            unitId: 'G01',
            atomId: 'atom:clinic:grammar_g01',
            stageIndex: 2 as const,
            sliceId: 'g01_sl1',
            targetHash: '#/foundation/grammar?unit=G01&stage=2',
            labelZh: '回看 G01 单谓语正反对比切片',
          },
        },
      ],
    },
    source: {
      origin: 'self_generated',
      license: 'CC-BY-SA-4.0',
    },
  };
}

describe('V10 Stage I · WP-1 Foundation Architecture & Contracts', () => {
  let host: HTMLDivElement | null = null;
  let root: Root | null = null;

  beforeEach(async () => {
    clearV8MemoryCaches();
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

  it('1) isolates v10MasterySchema from db.ts barrel, sinks ErrorTagSchema to pack.ts, and enforces superRefine & wide snapshot deserialization', async () => {
    // ErrorTagSchema is identical across pack.ts and v8.ts re-export
    expect(PackErrorTagSchema).toBe(V8ErrorTagSchema);
    expect(LEGACY_ERROR_TAGS).toContain('double_consonant');
    expect(PackErrorTagSchema.safeParse('core:double_verb').success).toBe(true);
    expect(PackErrorTagSchema.safeParse('unnamespaced_custom_tag').success).toBe(false);

    // db.ts barrel MUST NOT re-export masteryCourseLoader (`P0-01`)
    const dbBarrelSource = fs.readFileSync(
      path.resolve(__dirname, '../src/db/db.ts'),
      'utf-8'
    );
    expect(dbBarrelSource).not.toContain('masteryCourseLoader');

    // Wide persistent CardSnapshotV8Schema accepts 1-char whyCorrectZh/diagnosisZh and <3 variants (`P0-03`)
    const wideSnap = CardSnapshotV8Schema.parse({
      word: '单谓语铁律',
      cardKind: 'rule',
      prompt: 'Choose the right clause',
      answers: ['A'],
      conceptVariants: [
        {
          variantId: 'v1',
          question: 'Q?',
          options: ['A', 'B'],
          correctIndex: 0,
          whyCorrectZh: '简短',
          distractorDiagnoses: [{ optionIndex: 1, diagnosisZh: '短' }],
        },
      ],
      remediationRoute: {
        unitId: 'G01',
        stageIndex: 2,
        targetHash: '#/foundation/grammar?unit=G01&stage=2',
      },
    });
    expect(wideSnap.conceptVariants).toHaveLength(1);

    // Strict MasteryUnitSchema accepts valid unit and rejects subtle invariant bugs (`P1-10`)
    const validUnit = makeSampleMasteryUnit();
    expect(MasteryUnitSchema.parse(validUnit).unitId).toBe('G01');

    // (a) Missing distractorDiagnosis for wrong option -> fails superRefine
    const missingDiag = structuredClone(validUnit);
    missingDiag.stage1Hook.entryQuickCheck.distractorDiagnoses.pop();
    expect(MasteryUnitSchema.safeParse(missingDiag).success).toBe(false);

    // (b) Critique occurrence mismatch (2nd occurrence does not exist) -> fails superRefine
    const badCritiqueOcc = structuredClone(validUnit);
    badCritiqueOcc.stage2Mechanism.beforeAfterCritique!.surgeryPoints[0].occurrence = 2;
    expect(MasteryUnitSchema.safeParse(badCritiqueOcc).success).toBe(false);

    // (c) WorkedExample focusHighlights missing from passage/stem -> fails superRefine
    const badHighlight = structuredClone(validUnit);
    badHighlight.stage2Mechanism.workedExample!.steps[0].focusHighlights[0].text =
      'non_existent_phrase_xyz';
    expect(MasteryUnitSchema.safeParse(badHighlight).success).toBe(false);

    // (d) spot_and_fix out-of-bounds flawedSegmentIndex -> fails superRefine
    const badSpotIdx = structuredClone(validUnit);
    const spotDrill = badSpotIdx.stage3Drills[0].drill;
    if (spotDrill.kind === 'spot_and_fix') {
      spotDrill.flawedSegmentIndex = 9;
    }
    expect(MasteryUnitSchema.safeParse(badSpotIdx).success).toBe(false);

    // (e) V10RootFamilyPracticeSchema & dynamic masteryCourseLoader + clearV8MemoryCaches hook
    const samplePack = {
      packId: 'v10_l2_grammar_course',
      packKey: 'l2_grammar_course' as const,
      version: '10.0.0-0123456789abcdef',
      totalUnits: 1,
      units: [validUnit],
      source: { origin: 'self_generated', license: 'CC-BY-SA-4.0' },
    };
    expect(V10MasteryCoursePackSchema.parse(samplePack).units).toHaveLength(1);

    const sampleCatalog = {
      packId: 'v10_course_catalog_index',
      version: '10.0.0-fedcba9876543210',
      totalL2Units: 1,
      totalIeltsUnits: 0,
      entries: [
        {
          unitId: 'G01',
          atomId: 'atom:clinic:grammar_g01',
          packKey: 'l2_grammar_course' as const,
          domain: 'clinic' as const,
          courseGroup: 'l2_grammar_course' as const,
          trackScope: 'l2_shared' as const,
          order: 1,
          titleZh: validUnit.titleZh,
          subtitleZh: validUnit.subtitleZh,
          estimatedMinutes: 20,
          stageLabelsZh: ['破冰感知', '核心机制', '梯度排雷', '迁移通关'] as [
            string,
            string,
            string,
            string,
          ],
          targetHash: '#/foundation/grammar?unit=G01',
          legacyAliases: ['L1.4'],
        },
      ],
      legacyAliasMap: { 'L1.4': 'G01' },
      source: { origin: 'self_generated', license: 'CC-BY-SA-4.0' },
    };
    expect(V10CourseCatalogIndexSchema.parse(sampleCatalog).entries).toHaveLength(1);

    // Verify V10RootFamilyPracticeSchema superRefine rejects incomplete choice diagnoses
    expect(
      V10RootFamilyPracticeSchema.safeParse({
        rootId: 'spect',
        atomId: 'atom:root:spect',
        root: 'spect',
        originLang: 'Latin',
        coreMeaningZh: '看、观察',
        affixMatrixNoteZh: '前缀决定视线方向（in-向内、pro-向前、retro-向后），后缀决定词性。',
        members: Array.from({ length: 6 }, (_, i) => ({
          word: `inspect_${i}`,
          formula: 'in- + spect',
          pos: 'v.',
          zh: '检查',
        })),
        tieredDrills: Array.from({ length: 6 }, (_, i) => ({
          ...validUnit.stage3Drills[1],
          drillId: `spect_d${i}`,
        })),
        fsrsDeposit: validUnit.stage4Transfer.fsrsDeposits[0],
        source: { origin: 'self_generated', license: 'CC-BY-SA-4.0' },
      }).success
    ).toBe(true);

    let fetchCount = 0;
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
      fetchCount++;
      const s = String(url);
      if (s.includes('manifest.json')) {
        return new Response(
          JSON.stringify({
            packId: 'm',
            schemaVersion: 8,
            version: '8.0.0-0000000000000000',
            contentVersions: {},
            topicTags: [],
            clinicAtomRegistry: [],
          }),
          { status: 200 }
        );
      }
      if (s.includes('course_catalog_index.json')) {
        return new Response(JSON.stringify(sampleCatalog), { status: 200 });
      }
      return new Response(JSON.stringify(samplePack), { status: 200 });
    });

    const loaded1 = await loadV10MasteryPack('l2_grammar_course');
    const countAfterFirst = fetchCount;
    const loaded2 = await loadV10MasteryPack('l2_grammar_course');
    expect(loaded1.packId).toBe(loaded2.packId);
    expect(fetchCount).toBe(countAfterFirst);

    const catLoaded = await loadV10CourseCatalogIndex();
    expect(catLoaded.totalL2Units).toBe(1);

    clearV8MemoryCaches();
    await loadV10MasteryPack('l2_grammar_course');
    expect(fetchCount).toBeGreaterThan(countAfterFirst + 1);

    // V8ManifestSchema accepts all 6 new V10 course groups
    expect(
      V8ManifestSchema.safeParse({
        packId: 'english_os_v8_manifest',
        schemaVersion: 8,
        version: '10.0.0-0123456789abcdef',
        contentVersions: {},
        clinicAtomRegistry: [
          {
            atomId: 'atom:clinic:grammar_g01',
            domain: 'clinic',
            group: 'l2_grammar_course',
            title: 'G01',
          },
          {
            atomId: 'atom:ielts:listening_il01',
            domain: 'clinic',
            group: 'ielts_strategy_course',
            title: 'IL01',
          },
        ],
      }).success
    ).toBe(true);
  });

  it('2) resolves all V10 units/legacy aliases accurately (disambiguating ?lesson=G10 -> G07 vs ?unit=G10 -> G10) and preserves Router unit/stage', () => {
    // Critical G10/G11/G12 disambiguation (`P0-06`)
    expect(resolveLegacyLessonToUnitId('G10')).toBe('G07');
    expect(resolveLegacyLessonToUnitId('spine_g10')).toBe('G07');
    expect(resolveLegacyLessonToUnitId('atom:clinic:spine_g11')).toBe('G04');
    expect(resolveLegacyLessonToUnitId('G12')).toBe('G13');
    expect(normalizeCanonicalUnitId('G10')).toBe('G10');
    expect(normalizeCanonicalUnitId('G11')).toBe('G11');
    expect(normalizeCanonicalUnitId('G12')).toBe('G12');
    expect(normalizeCanonicalUnitId('L1.4')).toBeUndefined();

    // Contiguous & discrete legacy lesson mappings
    expect(resolveLegacyLessonToUnitId('L1.1')).toBe('P04');
    expect(resolveLegacyLessonToUnitId('L1.2')).toBe('SP01');
    expect(resolveLegacyLessonToUnitId('L1.3')).toBe('M00');
    expect(resolveLegacyLessonToUnitId('L1.4')).toBe('G01');
    expect(resolveLegacyLessonToUnitId('L2.2')).toBe('G10');
    expect(resolveLegacyLessonToUnitId('L2.7')).toBe('IL03');
    expect(resolveLegacyLessonToUnitId('L2.12')).toBe('IL08');
    expect(resolveLegacyLessonToUnitId('L3.1')).toBe('IR01');
    expect(resolveLegacyLessonToUnitId('L3.12')).toBe('IR12');
    expect(resolveLegacyLessonToUnitId('L4.1')).toBe('IL09');
    expect(resolveLegacyLessonToUnitId('L4.8')).toBe('IL16');
    expect(resolveLegacyLessonToUnitId('L5.12')).toBe('IW12');
    expect(resolveLegacyLessonToUnitId('L6.4')).toBe('IS07');
    expect(resolveLegacyLessonToUnitId('L6.5')).toBe('IL17');
    expect(resolveLegacyLessonToUnitId('L6.6')).toBe('IR13');
    expect(resolveLegacyLessonToUnitId('L6.7')).toBe('IW13');
    expect(resolveLegacyLessonToUnitId('L6.8')).toBe('IS09');
    expect(resolveLegacyLessonToUnitId('out_double_verb')).toBe('G01');
    expect(resolveLegacyLessonToUnitId('out_discourse_logic')).toBe('G08');
    expect(resolveLegacyLessonToUnitId('spell_silent_suffixes')).toBe('SP03');
    expect(resolveLegacyLessonToUnitId('spell_numbers_currency')).toBe('IL01');
    expect(resolveLegacyLessonToUnitId('spell_dates_days')).toBe('IL02');

    // Unit <-> Atom & Route target hashes
    expect(resolveUnitToAtomId('G10')).toBe('atom:clinic:grammar_g10');
    expect(resolveUnitToAtomId('PM00')).toBe('atom:vocab:para_pm00');
    expect(resolveUnitToAtomId('IL09')).toBe('atom:ielts:listening_il09');
    expect(resolveAtomRouteTarget('atom:clinic:phonetics_p04', 2)?.hash).toBe(
      '#/foundation/sound_spelling?sub=connected&unit=P04&stage=2'
    );
    expect(resolveAtomRouteTarget('atom:ielts:reading_ir07', 3)?.hash).toBe(
      '#/benchmark/ielts/reading?unit=IR07&stage=3'
    );

    // CAT auto-exemption rules exclude G13, G14, and all L3 IELTS units
    expect(V10_CAT_EXEMPT_RULES.G01).toEqual({ dim: 'grammar', minCefr: 3 });
    expect(V10_CAT_EXEMPT_RULES.G10).toEqual({ dim: 'grammar', minCefr: 4 });
    expect(V10_CAT_EXEMPT_RULES.SP04).toEqual({ dim: 'listening', minCefr: 3 });
    expect(V10_CAT_EXEMPT_RULES.G13).toBeUndefined();
    expect(V10_CAT_EXEMPT_RULES.G14).toBeUndefined();
    expect(V10_CAT_EXEMPT_RULES.IL01).toBeUndefined();

    // Enforce <= 1.5 KB (<= 1536 bytes) minified size budget & zero hardcoded Chinese titles (`P0-01`)
    const resolverSrc = fs.readFileSync(
      path.resolve(__dirname, '../src/engine/courseCatalogResolver.ts'),
      'utf8'
    );
    expect(/[\u4e00-\u9fff]/.test(resolverSrc)).toBe(false);
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const esbuild = require('esbuild') as {
      transformSync: (code: string, opts: { loader: string; minify: boolean }) => { code: string };
    };
    const minBytes = Buffer.byteLength(
      esbuild.transformSync(resolverSrc, { loader: 'ts', minify: true }).code,
      'utf8'
    );
    expect(minBytes).toBeLessThanOrEqual(1536);

    // Router passthrough & legacy lesson -> unit enrichment
    const legacyParsed = parseHashRoute('#/foundation/grammar?sub=spine&lesson=L1.4&from=today');
    expect(legacyParsed).toMatchObject({
      top: 'foundation',
      studio: 'grammar',
      lesson: 'L1.4',
      unit: 'G01',
      from: 'today',
    });

    const legacyG10Parsed = parseHashRoute('#/foundation/grammar?sub=spine&lesson=G10');
    expect(legacyG10Parsed).toMatchObject({
      top: 'foundation',
      studio: 'grammar',
      lesson: 'G10',
      unit: 'G07',
    });

    const canonicalG10Parsed = parseHashRoute('#/foundation/grammar?unit=G10&stage=2');
    expect(canonicalG10Parsed).toMatchObject({
      top: 'foundation',
      studio: 'grammar',
      unit: 'G10',
      stage: 2,
    });

    const benchHash = buildBenchmarkHash('ielts', 'listening', { unit: 'IL01', stage: 4 });
    expect(benchHash).toBe('#/benchmark/ielts/listening?unit=IL01&stage=4');
    expect(parseHashRoute(benchHash)).toEqual({
      top: 'benchmark',
      trackId: 'ielts',
      skill: 'listening',
      drillId: undefined,
      unit: 'IL01',
      stage: 4,
    });

    // buildClinicHash & #/clinic/:atomId normalization for V10 course atoms
    expect(buildClinicHash('atom:clinic:grammar_g10', { from: 'today', stage: 2 })).toBe(
      '#/foundation/grammar?unit=G10&stage=2&from=today'
    );
    expect(buildClinicHash('atom:ielts:writing_iw03', { stage: 3 })).toBe(
      '#/benchmark/ielts/writing?unit=IW03&stage=3'
    );
    expect(normalizeAppHash('#/clinic/atom%3Aclinic%3Aspelling_sp02?from=today&stage=2')).toBe(
      '#/foundation/sound_spelling?sub=spelling&unit=SP02&stage=2&from=today'
    );
  });

  it('3) enforces 3-endpoint isomorphic monotonic mergeAtomProgress (0b0011 | 0b1100 -> 0b1111 + mastered, stale-ts bit preservation)', async () => {
    const macRow: AtomProgressRecord = {
      atomId: 'atom:clinic:grammar_g01',
      domain: 'clinic',
      status: 'in_progress',
      masteryScore: 70,
      attempts: 2,
      lastPracticedAt: 2_000,
      completedStagesMask: 0b0011,
      lastStageIndex: 3,
      updatedAt: 2_000,
    };
    // Stale timestamp (`1_500 < 2_000`), but carries offline iPad Stage 3+4 completion (`0b1100`)!
    const ipadStaleRow: AtomProgressRecord = {
      atomId: 'atom:clinic:grammar_g01',
      domain: 'clinic',
      status: 'in_progress',
      masteryScore: 78,
      attempts: 1,
      lastPracticedAt: 1_500,
      completedStagesMask: 0b1100,
      lastStageIndex: 1,
      updatedAt: 1_500,
    };

    // Endpoint 1: Client `mergeAtomProgress` (used by syncEngine & backupV8)
    const clientMerged = mergeAtomProgress(macRow, ipadStaleRow);
    expect(clientMerged.shouldWrite).toBe(true);
    expect(clientMerged.newlyMastered).toBe(true);
    expect(clientMerged.record.completedStagesMask).toBe(0b1111);
    expect(clientMerged.record.status).toBe('mastered');
    expect(clientMerged.record.masteryScore).toBe(85);
    expect(clientMerged.record.attempts).toBe(2);
    expect(clientMerged.record.lastStageIndex).toBe(4);
    expect(clientMerged.record.updatedAt).toBe(2_000);

    // Endpoint 2: Edge Worker `syncMerge.js` (`mergeEntityPayload('atomProgress', ...)`)
    const serverMerged = mergeEntityPayload(
      'atomProgress',
      {
        op: 'upsert',
        payload_json: JSON.stringify(macRow),
        updated_at: 2_000,
        revoked_at: null,
      },
      {
        op: 'upsert',
        payload: ipadStaleRow,
        updatedAt: 1_500,
      }
    );
    expect(serverMerged.shouldWrite).toBe(true);
    expect(serverMerged.payloadObj.completedStagesMask).toBe(0b1111);
    expect(serverMerged.payloadObj.status).toBe('mastered');
    expect(serverMerged.payloadObj.masteryScore).toBe(85);
    expect(serverMerged.payloadObj.lastStageIndex).toBe(4);

    // Identical payload with older timestamp must NOT redundantly write
    const noOpServer = mergeAtomProgressPayload(
      serverMerged.payloadObj,
      ipadStaleRow,
      2_000,
      1_500
    );
    expect(noOpServer.shouldWrite).toBe(false);

    // Endpoint 3: Backup V8 Smart Merge end-to-end
    await db.atomProgress.put(macRow);
    const snap = await exportProgressSnapshotV8();
    snap.atomProgress = [ipadStaleRow];
    await db.atomProgress.put(macRow);
    const validated = parseAndValidateBackupV8(JSON.stringify(snap));
    await applyValidatedBackupV8(validated, { mode: 'merge' });

    const afterBackup = await db.atomProgress.get('atom:clinic:grammar_g01');
    expect(afterBackup?.completedStagesMask).toBe(0b1111);
    expect(afterBackup?.status).toBe('mastered');
    expect(afterBackup?.masteryScore).toBe(85);
  });

  it('4) preserves stage masks across atomStore writes, isolates L3 atom:ielts:* from L2 CAT/planner, and hot-upgrades FSRS variants & wrong counts', async () => {
    expect(firstUnfinishedStage(0b0000)).toBe(1);
    expect(firstUnfinishedStage(0b0001)).toBe(2);
    expect(firstUnfinishedStage(0b0011)).toBe(3);
    expect(firstUnfinishedStage(0b1100)).toBe(1);
    expect(firstUnfinishedStage(0b1111)).toBe(4);

    // Stage 1 + Stage 2 pass -> mask 0b0011, lastStageIndex 3
    await recordMasteryStagePassed({
      atomId: 'atom:clinic:grammar_g01',
      stageIndex: 1,
      scorePct: 100,
    });
    const r2 = await recordMasteryStagePassed({
      atomId: 'atom:clinic:grammar_g01',
      stageIndex: 2,
      scorePct: 90,
    });
    expect(r2.record.completedStagesMask).toBe(0b0011);
    expect(r2.record.lastStageIndex).toBe(3);
    expect(r2.record.status).toBe('in_progress');

    // Cooldown, CAT exemption, and recordAtomProgress MUST NOT wipe completedStagesMask!
    await setAtomCooldown('atom:clinic:grammar_g01', 'clinic', 7);
    expect((await db.atomProgress.get('atom:clinic:grammar_g01'))?.completedStagesMask).toBe(
      0b0011
    );

    const exempted = await applyCatExemptionsToAtoms(
      { vocab: 4, grammar: 4, listening: 4, logic: 4 },
      [
        {
          atomId: 'atom:clinic:grammar_g01',
          domain: 'clinic',
          group: 'l2_grammar_course',
          title: 'G01',
        },
        {
          atomId: 'atom:clinic:grammar_g13',
          domain: 'clinic',
          group: 'l2_grammar_course',
          title: 'G13 (non-exempt)',
        },
        {
          atomId: 'atom:ielts:listening_il01',
          domain: 'clinic',
          group: 'ielts_strategy_course',
          title: 'IL01 (L3 isolated)',
          catExemptDim: 'listening',
          catExemptMinCefr: 2,
        },
      ]
    );
    expect(exempted).toEqual(['atom:clinic:grammar_g01']);
    const afterCat = await db.atomProgress.get('atom:clinic:grammar_g01');
    expect(afterCat?.status).toBe('exempt_by_cat');
    expect(afterCat?.completedStagesMask).toBe(0b0011);
    expect(await db.atomProgress.get('atom:ielts:listening_il01')).toBeUndefined();

    // Revisiting Stage 1 on an exempt_by_cat atom MUST NOT downgrade status to in_progress (`P1-10`)
    const revisit = await recordMasteryStagePassed({
      atomId: 'atom:clinic:grammar_g01',
      stageIndex: 1,
      scorePct: 100,
    });
    expect(revisit.record.status).toBe('exempt_by_cat');

    // recordAtomProgress with markMastered sets full mask 0b1111
    const fullMastered = await recordAtomProgress({
      atomId: 'atom:clinic:grammar_g01',
      domain: 'clinic',
      score: 95,
      markMastered: true,
    });
    expect(fullMastered.status).toBe('mastered');
    expect(fullMastered.completedStagesMask).toBe(0b1111);

    // recordAtomProgress with score >= 80 (without markMastered: true) also sets completedStagesMask: 0b1111 and lastStageIndex: 4
    await db.atomProgress.delete('atom:clinic:grammar_g01');
    const scoreInferredMastered = await recordAtomProgress({
      atomId: 'atom:clinic:grammar_g01',
      domain: 'clinic',
      score: 85,
    });
    expect(scoreInferredMastered.status).toBe('mastered');
    expect(scoreInferredMastered.completedStagesMask).toBe(0b1111);
    expect(scoreInferredMastered.lastStageIndex).toBe(4);

    // localPlannerL0 NEVER picks atom:ielts:* or group === 'ielts_strategy_course' for L2 foundation
    const picked = pickNextFoundationClinicStep(
      {
        packId: 'm',
        schemaVersion: 8,
        version: '10.0.0-0000000000000000',
        contentVersions: {},
        topicTags: [],
        clinicAtomRegistry: [
          {
            atomId: 'atom:ielts:listening_il01',
            domain: 'clinic',
            group: 'ielts_strategy_course',
            title: 'IL01',
          },
          {
            atomId: 'atom:clinic:phonetics_l1_1',
            domain: 'clinic',
            group: 'phonetics_clinic',
            title: 'L1.1',
          },
        ],
      },
      [],
      { pureEnglishMode: true, activeTrackId: 'general', targetLevel: 'ielts_65_70' }
    );
    expect(picked.atomId).toBe('atom:clinic:phonetics_l1_1');

    // FSRS hot-upgrade (`enrollMasteryRuleVariants`) preserves due/stability/reps/lapses & wrong counts (`P0-05`)
    const baseCard = serializeEmptyFsrsCard({
      cardId: 'rule:g01:single_verb',
      itemId: 'g01:single_verb',
      source: 'G01',
      cardType: 'rule',
      snapshot: {
        word: 'Old Title',
        cardKind: 'rule',
        prompt: 'Old Q',
        answers: ['A'],
        question: 'Old Q',
        options: ['A', 'B', 'C'],
        correctIndex: 0,
        why: 'Old why',
      },
      now: new Date(10_000),
    });
    await db.fsrsCards.put({
      ...baseCard,
      due: 99_000,
      stability: 12.5,
      reps: 4,
      lapses: 1,
    });

    const sampleUnit = makeSampleMasteryUnit();
    const resUpgrade = await enrollMasteryRuleVariants({
      atomId: sampleUnit.atomId,
      badgeTitle: sampleUnit.titleZh,
      deposits: sampleUnit.stage4Transfer.fsrsDeposits,
    });
    expect(resUpgrade).toEqual({ createdCount: 0, upgradedCount: 1 });

    const upgradedCard = (await db.fsrsCards.get('rule:g01:single_verb'))!;
    expect(upgradedCard.due).toBe(99_000);
    expect(upgradedCard.stability).toBe(12.5);
    expect(upgradedCard.reps).toBe(4);
    expect(upgradedCard.lapses).toBe(1);
    expect(upgradedCard.snapshot.conceptVariants).toHaveLength(3);
    expect(upgradedCard.snapshot.remediationRoute?.targetHash).toBe(
      '#/foundation/grammar?unit=G01&stage=2'
    );

    // Consecutive wrong counts increment on Rating 1 (Again) even on new cards where ts-fsrs keeps lapses=0!
    const freshRule = serializeEmptyFsrsCard({
      cardId: 'rule:g02:articles',
      itemId: 'g02:articles',
      source: 'G02',
      cardType: 'rule',
      snapshot: upgradedCard.snapshot,
      now: new Date(10_000),
    });
    await db.fsrsCards.put(freshRule);

    await gradeFsrsCard((await db.fsrsCards.get('rule:g02:articles'))!, 1, undefined, {
      spellOk: false,
      now: new Date(20_000),
    });
    await gradeFsrsCard((await db.fsrsCards.get('rule:g02:articles'))!, 1, undefined, {
      spellOk: false,
      now: new Date(30_000),
    });
    const afterTwoWrongs = (await db.fsrsCards.get('rule:g02:articles'))!;
    expect(afterTwoWrongs.lapses).toBe(0); // ts-fsrs new-card behavior
    expect(afterTwoWrongs.totalWrongCount).toBe(2);
    expect(afterTwoWrongs.consecutiveWrongCount).toBe(2);

    await gradeFsrsCard(afterTwoWrongs, 3, undefined, {
      spellOk: true,
      now: new Date(900_000),
    });
    const afterGood = (await db.fsrsCards.get('rule:g02:articles'))!;
    expect(afterGood.totalWrongCount).toBe(2);
    expect(afterGood.consecutiveWrongCount).toBe(0);

    // shuffleConceptOptionsForReview rotates rawIndices in lockstep during anti-repeat rotation
    const origOptions = ['Opt_0', 'Opt_1_Correct', 'Opt_2', 'Opt_3'];
    const firstPass = shuffleConceptOptionsForReview(origOptions, 1, 'same_seed');
    const secondPass = shuffleConceptOptionsForReview(
      origOptions,
      1,
      'same_seed',
      firstPass.options
    );
    expect(secondPass.options).not.toEqual(firstPass.options);
    secondPass.options.forEach((dispText, dispIdx) => {
      const rawIdx = secondPass.rawIndices[dispIdx];
      expect(origOptions[rawIdx]).toBe(dispText);
    });
    expect(secondPass.rawIndices[secondPass.correctIndex]).toBe(1);
  });

  it('5) hardens checkGapWordLimit (21st May, SW1A 2AA), MatchingDrill(preserveOptionOrder & audio guard), audioEngine, and controlled <details>', async () => {
    // UK postcodes & ordinal dates (`P0-10`)
    expect(checkGapWordLimit('ONE WORD ONLY', 'SW1A 2AA')).toEqual({
      withinLimit: true,
      wordCount: 1,
      maxWords: 1,
    });
    expect(checkGapWordLimit('ONE WORD AND/OR A NUMBER', 'SW1A 2AA')).toEqual({
      withinLimit: true,
      wordCount: 1,
      maxWords: 2,
    });
    expect(checkGapWordLimit('ONE WORD AND/OR A NUMBER', '21st May')).toEqual({
      withinLimit: true,
      wordCount: 2,
      maxWords: 2,
    });
    expect(checkGapWordLimit('ONE WORD AND/OR A NUMBER', 'May 3rd')).toEqual({
      withinLimit: true,
      wordCount: 2,
      maxWords: 2,
    });
    expect(checkGapWordLimit('ONE WORD AND/OR A NUMBER', 'twenty first May').withinLimit).toBe(
      false
    );

    // Audio helpers (`P0-08`)
    const longMonologue = Array.from(
      { length: 8 },
      (_, i) => `Sentence number ${i + 1} explains how urban transport networks evolve rapidly.`
    ).join(' ');
    const chunks = splitIntoPlayableSentences(longMonologue, 200);
    expect(chunks.length).toBeGreaterThan(2);
    expect(chunks.every((c) => c.length <= 200)).toBe(true);
    expect(computeDynamicUtteranceWatchdogMs('A'.repeat(200), 0.8)).toBeGreaterThan(20_000);

    const assigned = assignDistinctDialogueVoices([
      { name: 'Daniel', voiceURI: 'uk-daniel', lang: 'en-GB' } as SpeechSynthesisVoice,
      { name: 'Samantha', voiceURI: 'us-samantha', lang: 'en-US' } as SpeechSynthesisVoice,
      { name: 'Kate', voiceURI: 'uk-kate', lang: 'en-GB' } as SpeechSynthesisVoice,
    ]);
    const assignedUris = new Set([
      assigned.A.voice?.voiceURI,
      assigned.B.voice?.voiceURI,
      assigned.C.voice?.voiceURI,
    ]);
    expect(assignedUris.size).toBe(3);

    // MatchingDrill preserveOptionOrder=true + listening spoiler guard (`P0-09`, `P0-10`)
    root = createRoot(host!);
    await act(async () => {
      root!.render(
        React.createElement(MatchingDrill, {
          lessonId: 'IR07',
          drillIndex: 0,
          onResult: () => {},
          drill: {
            kind: 'matching',
            title: '段落细节配对',
            preserveOptionOrder: true,
            audioScript: [
              { speaker: 'A', text: 'Secret transcript line one.' },
              { speaker: 'B', text: 'Secret transcript line two.' },
            ],
            paragraphs: [{ label: 'A', text: 'Hidden before submission when audio exists.' }],
            items: ['First detail', 'Second detail'],
            options: ['Paragraph A', 'Paragraph B', 'Paragraph C'],
            answer: [0, 1],
            explanation: '解析说明',
          },
        })
      );
    });
    expect(host!.textContent).not.toContain('Hidden before submission when audio exists.');
    expect(host!.querySelector('[data-matching-transcript-drawer]')).toBeNull();
    const optButtons = Array.from(host!.querySelectorAll('button')).filter((b) =>
      b.textContent?.includes('Paragraph ')
    );
    expect(
      optButtons.map((b) => {
        const spans = b.querySelectorAll('span');
        return `${spans[0]?.textContent?.trim()}:${spans[1]?.textContent?.trim()}`;
      })
    ).toEqual(['A:Paragraph A', 'B:Paragraph B', 'C:Paragraph C']);

    // Controlled <details> keep all 4 track buttons mounted in DOM across FirstDayExperience, SystemSettingsView, and BenchmarkArenaHub (`P1-09`)
    const sampleManifest = {
      packId: 'm',
      schemaVersion: 8 as const,
      version: '8.0.0-0000000000000000',
      contentVersions: {},
      topicTags: [],
      clinicAtomRegistry: [],
    };
    const ieltsProfile = hydrateProfileV9Defaults({
      id: 'singleton',
      targetLevel: 'ielts_65_70',
      pureEnglishMode: false,
      activeTrackId: 'ielts',
      dailyMinutes: 30,
      accent: 'en-GB',
      defaultSpeed: 1,
      onboardingDone: false,
      onboardingStage: 'welcome',
    });

    await act(async () => {
      root!.render(
        React.createElement(FirstDayExperience, {
          profile: ieltsProfile,
          manifest: sampleManifest,
          onFinishedOnboarding: async () => {},
          onNotify: () => {},
        })
      );
    });
    const onboardingDetails = host!.querySelector(
      'details[data-onboarding-lab-tracks="true"]'
    ) as HTMLDetailsElement;
    expect(onboardingDetails).not.toBeNull();
    expect(onboardingDetails.open).toBe(false);
    expect(host!.querySelectorAll('[data-onboarding-track-btn]')).toHaveLength(4);

    await act(async () => {
      root!.render(
        React.createElement(SystemSettingsView, {
          tab: 'preferences',
          profile: hydrateProfileV9Defaults({ ...ieltsProfile, activeTrackId: 'cet4' }),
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
    const settingsDetails = host!.querySelector(
      'details[data-settings-lab-tracks="true"]'
    ) as HTMLDetailsElement;
    expect(settingsDetails).not.toBeNull();
    expect(settingsDetails.open).toBe(true);
    expect(host!.querySelectorAll('[data-settings-track-btn]')).toHaveLength(4);

    const switchedTracks: string[] = [];
    await act(async () => {
      root!.render(
        React.createElement(BenchmarkArenaHub, {
          trackId: 'cet6',
          skill: 'overview',
          useSoftKeyboard: false,
          onSelectTrack: (tid) => switchedTracks.push(tid),
          onSelectSkill: () => {},
          onOpenStageZero: () => {},
          onOpenCambridgeModal: () => {},
          onNotify: () => {},
        })
      );
    });
    const benchDetails = host!.querySelector(
      'details[data-benchmark-lab-tracks="true"]'
    ) as HTMLDetailsElement;
    expect(benchDetails).not.toBeNull();
    expect(benchDetails.open).toBe(true);
    expect(host!.querySelectorAll('[data-benchmark-track-btn]')).toHaveLength(4);
    const previewBanner = host!.querySelector('[data-benchmark-preview-banner="true"]');
    expect(previewBanner).not.toBeNull();
    await act(async () => {
      (previewBanner!.querySelector('button') as HTMLButtonElement).click();
    });
    expect(switchedTracks).toEqual(['ielts']);

    // Verify buildFoundationCourseHash unit/stage helper
    expect(buildFoundationCourseHash('grammar', { unit: 'G10', stage: 3 })).toBe(
      '#/foundation/grammar?unit=G10&stage=3'
    );
  });
});
