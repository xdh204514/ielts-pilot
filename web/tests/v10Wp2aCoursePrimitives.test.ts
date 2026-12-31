// @vitest-environment happy-dom
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  clearV8MemoryCaches,
  db,
  ensureMasteryRuleVariantsForAtom,
  exportProgressSnapshotV8,
  importProgressFromCodeOrJson,
} from '../src/db/db';
import { analyzeAudioBlobVad } from '../src/engine/acousticVad';
import * as audioEngine from '../src/engine/audioEngine';
import * as recorderMod from '../src/engine/useAudioRecorder';
import { HIGHLIGHT_ROLE_CLS } from '../src/engine/semanticTokens';
import { shuffleOptions } from '../src/engine/shuffle';
import { clearSpriteCachesForTest, type LessonAudioSpriteMeta } from '../src/engine/spriteAudio';
import { BeforeAfterCritique, findNthOccurrenceRange } from '../src/features/course/BeforeAfterCritique';
import { MasteryUnitPlayer } from '../src/features/course/MasteryUnitPlayer';
import { Stage3LadderPanel } from '../src/features/course/Stage3LadderPanel';
import { WorkedExampleStepper } from '../src/features/course/WorkedExampleStepper';
import { CausalChainDrill } from '../src/features/drills/CausalChainDrill';
import { DrillAudioBar } from '../src/features/drills/DrillAudioBar';
import { GapCompletionDrill } from '../src/features/drills/GapCompletionDrill';
import { MicroSentenceComposeDrill } from '../src/features/drills/MicroSentenceComposeDrill';
import { MinimalPairDrill } from '../src/features/drills/MinimalPairDrill';
import { ParagraphWritingDrill } from '../src/features/drills/ParagraphWritingDrill';
import { ShadowDrill } from '../src/features/drills/ShadowDrill';
import { SpeakingCueResponseDrill } from '../src/features/drills/SpeakingCueResponseDrill';
import { SpotAndFixDrill } from '../src/features/drills/SpotAndFixDrill';
import { TfngDrill } from '../src/features/drills/TfngDrill';
import {
  MasteryUnitSchema,
  type MasteryUnit,
  type V10MasteryCoursePack,
} from '../src/types/v10MasterySchema';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEB_SRC_DIR = path.resolve(__dirname, '../src');

/** Builds a valid 16-bit mono RIFF/WAV Blob in memory for deterministic offline VAD tests. */
function buildMonoPcmWavBlob(params: {
  durationSec: number;
  amplitude: number;
  sampleRate?: number;
  freqHz?: number;
}): Blob {
  const sampleRate = params.sampleRate ?? 8000;
  const totalSamples = Math.max(1, Math.floor(sampleRate * params.durationSec));
  const dataByteLen = totalSamples * 2;
  const buf = new ArrayBuffer(44 + dataByteLen);
  const view = new DataView(buf);
  const writeAscii = (off: number, str: string) => {
    for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i));
  };

  writeAscii(0, 'RIFF');
  view.setUint32(4, 36 + dataByteLen, true);
  writeAscii(8, 'WAVE');
  writeAscii(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeAscii(36, 'data');
  view.setUint32(40, dataByteLen, true);

  const freq = params.freqHz ?? 220;
  for (let i = 0; i < totalSamples; i++) {
    const sample =
      params.amplitude <= 0
        ? 0
        : Math.sin((2 * Math.PI * freq * i) / sampleRate) * params.amplitude;
    const clamped = Math.max(-1, Math.min(1, sample));
    view.setInt16(44 + i * 2, Math.round(clamped * 32767), true);
  }
  return new Blob([buf], { type: 'audio/wav' });
}

function buildLongAcademicPassage(minWords = 210): string {
  const sentence =
    'Urban coastal municipalities have increasingly invested in permeable pavements, tidal wetlands, and decentralized rainwater cisterns to mitigate seasonal storm surges while preserving local biodiversity corridors.';
  const words: string[] = [];
  while (words.length < minWords) {
    words.push(...sentence.split(' '));
  }
  return words.join(' ');
}

function makeFixtureMasteryUnit(overrides?: Partial<MasteryUnit>): MasteryUnit {
  const base: MasteryUnit = {
    unitId: 'G01',
    atomId: 'atom:clinic:grammar_g01',
    domain: 'clinic',
    courseGroup: 'l2_grammar_course',
    trackScope: 'l2_shared',
    order: 1,
    code: 'G01',
    titleZh: '单句单谓语铁律与 There be 嫁接排雷',
    subtitleZh: '彻底根治中式英语双谓语流水句与缺系动词漏用',
    estimatedMinutes: 20,
    passThresholdPct: 80,
    catExemptDim: 'grammar',
    catExemptMinCefr: 3,
    legacyAliases: ['L1.4'],
    referenceTable: {
      tableId: 'g01_verb_ref',
      toggleLabelZh: '展开核心系动词与实义动词速查表',
      columns: ['类别', '代表词', '句法功能'],
      rows: [
        ['系动词', 'be / remain / seem', '连接主语与表语状态'],
        ['不及物动词', 'happen / collapse', '独立作谓语且禁被动'],
        ['及物动词', 'mitigate / foster', '后接名词性宾语'],
      ],
    },
    stage1Hook: {
      misconceptionHeadlineZh: '为什么 There are many students study abroad 一写就扣分？',
      scenarioContextZh: '在雅思写作开头段中，中式话题存在句极易把 There are 与第二个实义动词直接硬拼。',
      contrastivePair: {
        wrongSentence: 'There are many students study abroad every year.',
        wrongNoteZh: '单句同时出现 are 与 study 两个限定谓语动词，违反单句单谓语铁律。',
        rightSentence: 'There are many students studying abroad every year.',
        rightNoteZh: '保留 are 作主句唯一谓语，次要动作降级为现在分词 studying 后置修饰。',
        highlights: [
          { text: 'are', role: 'verb', label: '唯一谓语' },
          { text: 'studying abroad', role: 'modifier', label: '分词后置' },
        ],
        speakRightText: 'There are many students studying abroad every year.',
      },
      cognitiveInsightZh: '一个简单句有且仅有一个限定谓语席位；多出的动词必须穿连词或降级为非谓语。',
      entryQuickCheck: {
        questionId: 'g01_s1_qc',
        question: 'Which sentence obeys the single-finite-verb law?',
        options: [
          'There exist several factors influencing urban traffic.',
          'There exist several factors influence urban traffic.',
          'Several factors existing and influence urban traffic.',
        ],
        correctIndex: 0,
        whyCorrectZh: 'exist 作主句唯一限定谓语，influencing 降级为非谓语修饰 factors。',
        distractorDiagnoses: [
          {
            optionIndex: 1,
            errorTag: 'core:double_verb',
            diagnosisZh: 'S1_DIAG_1: exist 与 influence 双限定谓语无连词硬拼。',
          },
          {
            optionIndex: 2,
            errorTag: 'core:double_verb',
            diagnosisZh: 'S1_DIAG_2: and 前为分词 existing 而后为限定动词 influence，结构失衡。',
          },
        ],
      },
    },
    stage2Mechanism: {
      slices: [
        {
          sliceId: 'g01_slice_1',
          branchTag: 'there_be_graft',
          badge: '机制切片 1',
          headlineZh: 'There be 存在句的后置动作降级法则',
          explanationZh: '当 There be 引出名词后还要表达主动动作时，将后一个动词改为 V-ing。',
          formulaText: 'There + be + NP + V-ing / V-ed',
          contrastivePair: {
            wrongSentence: 'There was a survey revealed the gap.',
            wrongNoteZh: 'was 与 revealed 双谓语冲突。',
            rightSentence: 'There was a survey revealing the gap.',
            rightNoteZh: 'revealing 降级为现在分词修饰 survey。',
            highlights: [{ text: 'revealing', role: 'modifier', label: '主动分词' }],
          },
          highlights: [],
          microCheck: {
            questionId: 'g01_s2_mc1',
            question: 'Pick the correct clause for academic Task 2:',
            options: [
              'There is mounting evidence suggesting a causal link.',
              'There is mounting evidence suggests a causal link.',
              'There mounting evidence suggesting a causal link.',
            ],
            correctIndex: 0,
            whyCorrectZh: 'is 为唯一限定谓语，suggesting 为后置分词短语。',
            distractorDiagnoses: [
              {
                optionIndex: 1,
                errorTag: 'core:double_verb',
                diagnosisZh: 'S2_DIAG_1: is 与 suggests 构成双限定谓语冲突。',
              },
              {
                optionIndex: 2,
                errorTag: 'core:grammar_g01',
                diagnosisZh: 'S2_DIAG_2: 漏掉主句限定系动词 is，导致全句无谓语。',
              },
            ],
          },
        },
      ],
    },
    stage3Drills: [
      {
        drillId: 'g01_d1_shadow',
        tierLabel: 'locate',
        branchTag: 'there_be_graft',
        errorTags: ['core:phonetics_p01'],
        drill: {
          kind: 'speaking_short_shadow',
          zhIdea: '跟读内化 There be + V-ing 节奏',
          shortSentences: [
            { en: 'There are three factors driving this trend.', zh: '有三个因素推动这一趋势。' },
            { en: 'There remains ample room for improvement.', zh: '仍有充足的改进空间。' },
          ],
        },
      },
      {
        drillId: 'g01_d2_mcq',
        tierLabel: 'discriminate',
        branchTag: 'missing_copula',
        errorTags: ['core:grammar_g01'],
        drill: {
          kind: 'mcq_single',
          title: '单句谓语完备性辨析',
          questions: [
            {
              prompt: 'Select the sentence with a valid finite predicate:',
              options: [
                'Public transit remains affordable in dense cities.',
                'Public transit affordable in dense cities.',
                'Public transit is remains affordable in dense cities.',
              ],
              correctIndex: 0,
              explanation: 'remains 为系动词，后接形容词表语 affordable。',
              distractorDiagnoses: [
                {
                  optionIndex: 1,
                  errorTag: 'core:grammar_g01',
                  diagnosisZh: 'MCQ_DIAG_NO_VERB: 形容词 affordable 不能单独充当英语句子谓语。',
                },
                {
                  optionIndex: 2,
                  errorTag: 'core:double_verb',
                  diagnosisZh: 'MCQ_DIAG_BE_VERB: 系动词 is 与实义系动词 remains 重复叠加。',
                },
              ],
            },
          ],
        },
      },
      {
        drillId: 'g01_d3_gap',
        tierLabel: 'transform',
        branchTag: 'there_be_graft',
        errorTags: ['core:double_verb'],
        drill: {
          kind: 'gap_completion',
          title: '非谓语降级精准填空',
          variant: 'sentence',
          source: 'reading',
          wordLimit: 'ONE WORD ONLY',
          template: 'There are numerous commuters [0] electric buses daily.',
          answers: [['taking']],
          explanation: 'are 已占主句谓语，take 须变为现在分词 taking。',
        },
      },
    ],
    stage4Transfer: {
      transferDrills: [
        {
          drillId: 'g01_s4_shadow',
          tierLabel: 'transfer',
          branchTag: 'oral_transfer',
          errorTags: ['core:double_verb'],
          drill: {
            kind: 'speaking_short_shadow',
            zhIdea: '脱稿输出单谓语结构',
            shortSentences: [
              { en: 'There is clear evidence supporting renewable energy.', zh: '有明确证据支持可再生能源。' },
              { en: 'Remote work has become increasingly prevalent.', zh: '远程办公已变得愈发普遍。' },
            ],
          },
        },
      ],
      fsrsDeposits: [
        {
          cardId: 'rule:atom:clinic:grammar_g01:r1',
          cardType: 'rule',
          ruleTitleZh: 'There be 禁接第二限定谓语',
          coreFormula: 'There + be + NP + V-ing / V-ed',
          pitfallSummaryZh: '严禁在 There be 名词后直接拼原形或第三人称单数动词',
          remediationRoute: {
            unitId: 'G01',
            atomId: 'atom:clinic:grammar_g01',
            stageIndex: 2,
            sliceId: 'g01_slice_1',
            targetHash: '#/foundation/grammar?unit=G01&stage=2',
          },
          variants: [
            {
              variantId: 'g01_dep_v1',
              question: 'Fallback check: Which sentence avoids a double predicate?',
              options: [
                'There are many citizens supporting the policy.',
                'There are many citizens support the policy.',
                'There many citizens supporting the policy.',
              ],
              correctIndex: 0,
              whyCorrectZh: 'are 为唯一限定谓语，supporting 为现在分词后置修饰。',
              distractorDiagnoses: [
                { optionIndex: 1, errorTag: 'core:double_verb', diagnosisZh: 'are 与 support 双谓语冲突。' },
                { optionIndex: 2, errorTag: 'core:grammar_g01', diagnosisZh: '缺少主句限定谓语动词 are。' },
              ],
            },
            {
              variantId: 'g01_dep_v2',
              question: 'Choose the grammatical academic sentence:',
              options: [
                'There remains a substantial gap dividing rural and urban schools.',
                'There remains a substantial gap divides rural and urban schools.',
                'A substantial gap dividing rural and urban schools.',
              ],
              correctIndex: 0,
              whyCorrectZh: 'remains 作主句谓语，dividing 作分词定语。',
              distractorDiagnoses: [
                { optionIndex: 1, errorTag: 'core:double_verb', diagnosisZh: 'remains 与 divides 双谓语硬拼。' },
                { optionIndex: 2, errorTag: 'core:grammar_g01', diagnosisZh: '只有名词+分词短语，缺少限定谓语。' },
              ],
            },
            {
              variantId: 'g01_dep_v3',
              question: 'Identify the error-free sentence:',
              options: [
                'Public awareness of recycling is steadily rising.',
                'Public awareness of recycling steadily rising.',
                'There is public awareness of recycling rises steadily.',
              ],
              correctIndex: 0,
              whyCorrectZh: 'is rising 构成完整的现在进行时限定谓语。',
              distractorDiagnoses: [
                { optionIndex: 1, errorTag: 'core:grammar_g01', diagnosisZh: '单独的 rising 不能作主句限定谓语。' },
                { optionIndex: 2, errorTag: 'core:double_verb', diagnosisZh: 'is 与 rises 双限定谓语冲突。' },
              ],
            },
          ],
        },
      ],
      deepPracticeBridge: {
        labelZh: '前往句子组装工坊挑战 10 句双谓语排雷实战',
        descriptionZh: '将本讲习得的单谓语与分词降级规则迁移至整句输出场景。',
        targetHash: '#/foundation/grammar?sub=builder',
        estimatedMinutes: 15,
      },
    },
    source: {
      origin: 'English Pilot V10 Original Curriculum',
      license: 'CC BY-SA 4.0',
    },
    ...overrides,
  };
  return MasteryUnitSchema.parse(base);
}

describe('V10 WP-2A Course Player, Pedagogical Primitives, VAD & Drill Upgrades', () => {
  let host: HTMLDivElement | null = null;
  let root: Root | null = null;

  const mountNode = async (element: React.ReactElement) => {
    if (!host) {
      host = document.createElement('div');
      document.body.appendChild(host);
    }
    if (!root) {
      root = createRoot(host);
    }
    await act(async () => {
      root!.render(element);
    });
    return host;
  };

  beforeEach(async () => {
    clearSpriteCachesForTest();
    clearV8MemoryCaches();
    await Promise.all([
      db.atomProgress.clear(),
      db.fsrsCards.clear(),
      db.mistakeLedger.clear(),
      db.writingDrafts.clear(),
      db.profile.clear(),
    ]);
  });

  afterEach(async () => {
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
    vi.restoreAllMocks();
  });

  it('centralizes HIGHLIGHT_ROLE_CLS in semanticTokens.ts covering all 5 SlideHighlight roles without pastel *-50 washes', () => {
    const roles = ['subject', 'verb', 'object', 'modifier', 'signal'] as const;
    for (const role of roles) {
      expect(HIGHLIGHT_ROLE_CLS[role]).toBeTruthy();
      expect(HIGHLIGHT_ROLE_CLS[role]).not.toMatch(/-50\b/);
    }
  });

  it('MasteryUnitPlayer enforces Stage 1/2 wrong-answer diagnosis re-selection, freeNavigation blank revisit, single-layer surface-card, no_mic exemption + fallback gate, host-only mistakes, and Stage 4 FSRS deposit', async () => {
    const unit = makeFixtureMasteryUnit();
    const bridgeSpy = vi.fn();

    const el = await mountNode(
      React.createElement(MasteryUnitPlayer, {
        unit,
        trackId: 'ielts',
        onNavigateBridge: bridgeSpy,
      })
    );

    // 1. Short unit starts in single-flow max-w-3xl with exactly ONE .surface-card (zero nested .surface-card!)
    const playerRoot = el.querySelector('[data-mastery-unit-player="G01"]')!;
    expect(playerRoot.className).toContain('max-w-3xl');
    expect(el.querySelectorAll('.surface-card')).toHaveLength(1);
    expect(el.querySelector('.surface-card .surface-card')).toBeNull();

    // Reference table starts collapsed (false)
    expect(el.querySelector('[data-reference-table-body="g01_verb_ref"]')).toBeNull();
    await act(async () => {
      (el.querySelector('[data-reference-table-toggle="g01_verb_ref"]') as HTMLButtonElement).click();
    });
    expect(el.querySelector('[data-reference-table-body="g01_verb_ref"]')).not.toBeNull();

    // Stage 1: picking wrong option 1 displays diagnosis S1_DIAG_1 and does NOT pass Stage 1
    await act(async () => {
      (el.querySelector('[data-quickcheck-option="1"]') as HTMLButtonElement).click();
    });
    expect(el.querySelector('[data-quickcheck-diagnosis="true"]')?.textContent).toContain('S1_DIAG_1');
    expect(el.querySelector('[data-stage1-next-btn="true"]')).toBeNull();
    expect(await db.atomProgress.get(unit.atomId)).toBeUndefined();

    // Re-selecting correct option 0 passes Stage 1 (bit 0 = 1)
    await act(async () => {
      (el.querySelector('[data-quickcheck-option="0"]') as HTMLButtonElement).click();
    });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 15));
    });
    const afterS1 = await db.atomProgress.get(unit.atomId);
    expect(afterS1?.completedStagesMask).toBe(0b0001);

    // Advance to Stage 2 -> reference table must reset to closed!
    await act(async () => {
      (el.querySelector('[data-stage1-next-btn="true"]') as HTMLButtonElement).click();
    });
    expect(el.querySelector('[data-reference-table-body="g01_verb_ref"]')).toBeNull();
    expect(el.querySelector('[data-mastery-stage-panel="2"]')).not.toBeNull();

    // Stage 2: wrong microCheck option 2 shows S2_DIAG_2; right option 0 sets bit 1 (mask = 0b0011)
    await act(async () => {
      (el.querySelector('[data-quickcheck-option="2"]') as HTMLButtonElement).click();
    });
    expect(el.querySelector('[data-quickcheck-diagnosis="true"]')?.textContent).toContain('S2_DIAG_2');
    expect(el.querySelector('[data-stage2-finish-btn="true"]')).toBeNull();

    await act(async () => {
      (el.querySelector('[data-quickcheck-option="0"]') as HTMLButtonElement).click();
    });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 15));
    });
    expect((await db.atomProgress.get(unit.atomId))?.completedStagesMask).toBe(0b0011);

    // Free navigation revisit to already-passed Stage 1 MUST initialize blank/unsolved!
    await act(async () => {
      (el.querySelector('[data-mastery-stage-tab="1"]') as HTMLButtonElement).click();
    });
    expect(el.querySelector('[data-stage-check-icon="1"]')).not.toBeNull();
    expect(el.querySelector('[data-stage1-next-btn="true"]')).toBeNull();
    expect(el.querySelector('[data-quickcheck-id="g01_s1_qc"]')?.getAttribute('data-no-context-ai')).toBe('true');

    // Free-navigate directly to Stage 3:
    // Drill 0: ShadowDrill -> click self_report skip (exempted from denominator!)
    await act(async () => {
      (el.querySelector('[data-mastery-stage-tab="3"]') as HTMLButtonElement).click();
    });
    expect(el.querySelector('.surface-card .surface-card')).toBeNull();
    const selfReportBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('不便开麦')
    )!;
    await act(async () => {
      selfReportBtn.click();
    });
    await act(async () => {
      (el.querySelector('[data-stage-next-drill-btn="true"]') as HTMLButtonElement).click();
    });

    // Drill 1: McqDrill -> intentionally pick wrong option twice to trigger host mistake attribution & <80% retry queue!
    const pickWrongMcqOption = async () => {
      const optBtns = Array.from(el.querySelectorAll('button')).filter((b) =>
        /^[ABC]/.test((b.textContent || '').trim())
      );
      const wrongBtn = optBtns.find(
        (b) => !b.textContent?.includes('Public transit remains affordable')
      )!;
      await act(async () => {
        wrongBtn.click();
      });
      const submitBtn = Array.from(el.querySelectorAll('button')).find(
        (b) =>
          b.textContent?.includes('锁定并提交答案') ||
          b.textContent?.includes('提交第二次选择')
      )!;
      await act(async () => {
        submitBtn.click();
      });
    };

    await pickWrongMcqOption();
    // McqDrill displays OptionDiagnosis on wrong pick!
    expect(el.querySelector('[data-mcq-option-diagnosis="0"]')?.textContent).toMatch(
      /MCQ_DIAG_NO_VERB|MCQ_DIAG_BE_VERB/
    );
    const retryMcqBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('重选错误项')
    )!;
    await act(async () => {
      retryMcqBtn.click();
    });
    await pickWrongMcqOption();

    await act(async () => {
      await new Promise((r) => setTimeout(r, 15));
    });
    const mistakes = await db.mistakeLedger.toArray();
    expect(mistakes.length).toBeGreaterThanOrEqual(1);
    expect(mistakes[0].module).toBe('clinic');
    expect(mistakes[0].trackId).toBe('ielts');
    expect(mistakes[0].atomIds).toContain('atom:clinic:grammar_g01');
    expect(mistakes[0].errorTags).toContain('core:grammar_g01');

    // Advance to Drill 2: GapCompletionDrill -> solve on 1st try ('taking')
    await act(async () => {
      (el.querySelector('[data-stage-next-drill-btn="true"]') as HTMLButtonElement).click();
    });
    const gapInput = el.querySelector('input[type="text"]') as HTMLInputElement;
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
      setter?.call(gapInput, 'taking');
      gapInput.dispatchEvent(new Event('input', { bubbles: true }));
      gapInput.dispatchEvent(new Event('change', { bubbles: true }));
    });
    const gapSubmit = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('核对字数与拼写')
    )!;
    await act(async () => {
      gapSubmit.click();
    });

    // End of round 0: 1/2 scored items right = 50% < 80% (ShadowDrill was no_mic exempted!) -> enters retry round #1!
    await act(async () => {
      (el.querySelector('[data-stage-next-drill-btn="true"]') as HTMLButtonElement).click();
    });
    expect(el.querySelector('[data-stage-retry-banner="true"]')).not.toBeNull();
    expect((await db.atomProgress.get(unit.atomId))?.completedStagesMask).toBe(0b0011);

    // Clear the 1 wrong MCQ in retry round -> Stage 3 passes (mask = 0b0111)!
    const rightMcqBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Public transit remains affordable')
    )!;
    await act(async () => {
      rightMcqBtn.click();
    });
    const lockMcqBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('锁定并提交答案')
    )!;
    await act(async () => {
      lockMcqBtn.click();
    });
    await act(async () => {
      (el.querySelector('[data-stage-next-drill-btn="true"]') as HTMLButtonElement).click();
    });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 15));
    });
    expect((await db.atomProgress.get(unit.atomId))?.completedStagesMask).toBe(0b0111);

    // Enter Stage 4: all drills in Stage 4 are ShadowDrill -> skip via self_report -> triggers non-recording fallback gate!
    await act(async () => {
      (el.querySelector('[data-stage-advance-btn="3"]') as HTMLButtonElement).click();
    });
    const s4SkipBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('不便开麦')
    )!;
    await act(async () => {
      s4SkipBtn.click();
    });
    await act(async () => {
      (el.querySelector('[data-stage-next-drill-btn="true"]') as HTMLButtonElement).click();
    });

    // Stage 4 bit MUST NOT be set yet until fallback non-recording check is solved!
    expect(el.querySelector('[data-nomic-fallback-gate="true"]')).not.toBeNull();
    expect((await db.atomProgress.get(unit.atomId))?.completedStagesMask).toBe(0b0111);

    await act(async () => {
      (el.querySelector('[data-quickcheck-option="0"]') as HTMLButtonElement).click();
    });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 25));
    });

    const finalProgress = await db.atomProgress.get(unit.atomId);
    expect(finalProgress?.completedStagesMask).toBe(0b1111);
    expect(finalProgress?.status).toBe('mastered');

    // FSRS multi-variant rule card must now be deposited!
    const depositedCard = await db.fsrsCards.get('rule:atom:clinic:grammar_g01:r1');
    expect(depositedCard).toBeDefined();
    expect(depositedCard?.snapshot.conceptVariants).toHaveLength(3);

    // Deep practice bridge CTA renders and invokes handler
    const bridgeBtn = el.querySelector('[data-stage4-bridge-btn="true"]') as HTMLButtonElement;
    expect(bridgeBtn).not.toBeNull();
    await act(async () => {
      bridgeBtn.click();
    });
    expect(bridgeSpy).toHaveBeenCalledWith('#/foundation/grammar?sub=builder');
  });

  it('switches MasteryUnitPlayer to max-w-6xl and lg:grid-cols-12 split desk on >180-word passages and mounts data-no-lookup on l2_spelling_course', async () => {
    const longPassage = buildLongAcademicPassage(215);
    const spellingUnit = makeFixtureMasteryUnit({
      unitId: 'SP01',
      atomId: 'atom:clinic:spelling_sp01',
      courseGroup: 'l2_spelling_course',
      stage2Mechanism: {
        slices: makeFixtureMasteryUnit().stage2Mechanism.slices,
        workedExample: {
          exampleId: 'we_reading_long',
          modality: 'reading',
          title: '长篇学术阅读慢镜头定位',
          questionTypeLabel: '细节同义改写',
          contextPassageOrTranscript: longPassage,
          questionStem: 'What infrastructure did coastal municipalities adopt?',
          options: ['Permeable pavements', 'Underground highways', 'Coal plants'],
          answerSummaryZh: '定位首句 permeable pavements 与 tidal wetlands 同义对应。',
          steps: [
            { stepId: 's1', stepBadge: '审题锁锚', instructionZh: '锁定专有生态名词锚点。', focusHighlights: [], eliminatedDistractors: [] },
            { stepId: 's2', stepBadge: '原文扫读', instructionZh: '回文匹配同义结构。', focusHighlights: [], eliminatedDistractors: [] },
            { stepId: 's3', stepBadge: '排除干扰', instructionZh: '排除无中生有项。', focusHighlights: [], eliminatedDistractors: [] },
          ],
        },
      },
      stage3Drills: [
        ...makeFixtureMasteryUnit().stage3Drills.slice(0, 2),
        {
          drillId: 'sp01_long_mq',
          tierLabel: 'transfer',
          branchTag: 'long_passage',
          errorTags: [],
          drill: {
            kind: 'multi_question_passage',
            title: '长篇多题平行阅读',
            paragraphs: [
              { label: 'A', text: longPassage.slice(0, Math.floor(longPassage.length / 2)) },
              { label: 'B', text: longPassage.slice(Math.floor(longPassage.length / 2)) },
            ],
            questions: [
              {
                qId: 'q1',
                qTypeLabel: '细节单选',
                prompt: 'Which feature mitigates storm surges?',
                options: ['Permeable pavements', 'Thermal turbines', 'Desert canals'],
                correctIndex: 0,
                explanation: '原文明确指出 permeable pavements。',
              },
              {
                qId: 'q2',
                qTypeLabel: 'YNNG 判断',
                prompt: 'Municipalities abandoned biodiversity corridors.',
                options: ['YES', 'NO', 'NOT GIVEN'],
                correctIndex: 1,
                explanation: '原文为 preserving local biodiversity corridors，直接矛盾选 NO。',
              },
            ],
          },
        },
      ],
    });

    const el = await mountNode(
      React.createElement(MasteryUnitPlayer, {
        unit: spellingUnit,
        initialStage: 2,
      })
    );

    // Switch to Stage 2 subtab 1 (WorkedExample with >180 words) -> outer container upgrades to max-w-6xl + split desk!
    await act(async () => {
      (el.querySelector('[data-stage2-subtab="1"]') as HTMLButtonElement).click();
    });
    expect(el.querySelector('[data-mastery-unit-player="SP01"]')?.className).toContain('max-w-6xl');
    expect(el.querySelector('[data-worked-example-split-desk="true"]')).not.toBeNull();

    // Switch to Stage 3 -> l2_spelling_course mounts data-no-lookup="true"; navigate to long MultiQuestionDrill
    await act(async () => {
      (el.querySelector('[data-mastery-stage-tab="3"]') as HTMLButtonElement).click();
    });
    expect(el.querySelector('[data-no-lookup="true"]')).not.toBeNull();
  });

  it('WorkedExampleStepper strictly omits listening transcript from DOM before revealTranscriptAtStep and gates advancement on stepQuickCheck', async () => {
    const SECRET_TRANSCRIPT =
      'SECRET_LISTENING_TRANSCRIPT_9941: Actually, scratch Tuesday; move the deposit deadline to Thursday.';
    const onDone = vi.fn();

    const el = await mountNode(
      React.createElement(WorkedExampleStepper, {
        unitId: 'IL08',
        onCompleted: onDone,
        spec: {
          exampleId: 'il08_we1',
          modality: 'listening',
          revealTranscriptAtStep: 3,
          title: '听力自我修正信号拦截',
          questionTypeLabel: 'Section 1 改口信息捕捉',
          contextPassageOrTranscript: SECRET_TRANSCRIPT,
          speakText: SECRET_TRANSCRIPT,
          questionStem: 'When is the final deposit deadline?',
          options: ['Tuesday', 'Wednesday', 'Thursday'],
          answerSummaryZh: 'FINAL_SUMMARY_IL08: 捕捉修正词 Actually, scratch Tuesday 锁定最终答案 Thursday。',
          steps: [
            {
              stepId: 'st1',
              stepBadge: '审题预判',
              instructionZh: '圈出星期类时间锚点并警惕说话人改口。',
              focusHighlights: [],
              eliminatedDistractors: [],
            },
            {
              stepId: 'st2',
              stepBadge: '捕捉转折改口词',
              instructionZh: '听到 scratch / actually 时立即否定前置旧信息。',
              focusHighlights: [],
              eliminatedDistractors: [
                { label: 'A. Tuesday', trapTypeZh: '前置作废干扰', reasonZh: '已被 scratch Tuesday 明确推翻。' },
              ],
              stepQuickCheck: {
                questionId: 'il08_step2_qc',
                question: 'What role does "Actually, scratch Tuesday" play?',
                options: ['Self-correction cancelling Tuesday', 'Confirming Tuesday', 'Adding a second meeting'],
                correctIndex: 0,
                whyCorrectZh: 'scratch X 在口语中表示划掉作废前一个提议。',
                distractorDiagnoses: [
                  { optionIndex: 1, diagnosisZh: 'STEP_DIAG_1: 误把自我否定词听成了确认。' },
                  { optionIndex: 2, diagnosisZh: 'STEP_DIAG_2: 属于改期而非新增第二次会议。' },
                ],
              },
            },
            {
              stepId: 'st3',
              stepBadge: '台词揭晓印证',
              instructionZh: '核对完整录音台词中的改口路径。',
              focusHighlights: [{ text: 'Thursday', role: 'signal', label: '修正后终局答案' }],
              eliminatedDistractors: [],
            },
          ],
        },
      })
    );

    // Step 1: transcript & summary MUST NOT exist anywhere in DOM, data-no-context-ai="true"
    expect(el.innerHTML).not.toContain('SECRET_LISTENING_TRANSCRIPT_9941');
    expect(el.innerHTML).not.toContain('FINAL_SUMMARY_IL08');
    expect(el.querySelector('[data-worked-example-id="il08_we1"]')?.getAttribute('data-no-context-ai')).toBe('true');

    // Advance to Step 2: transcript still unmounted, Next button locked by unsolved stepQuickCheck!
    await act(async () => {
      (el.querySelector('[data-worked-example-advance="true"]') as HTMLButtonElement).click();
    });
    expect(el.innerHTML).not.toContain('SECRET_LISTENING_TRANSCRIPT_9941');
    const advanceBtn = el.querySelector('[data-worked-example-advance="true"]') as HTMLButtonElement;
    expect(advanceBtn.disabled).toBe(true);

    // Wrong pick on Step 2 stepQuickCheck shows diagnosis and keeps advance button disabled
    await act(async () => {
      (el.querySelector('[data-quickcheck-option="1"]') as HTMLButtonElement).click();
    });
    expect(el.querySelector('[data-quickcheck-diagnosis="true"]')?.textContent).toContain('STEP_DIAG_1');
    expect(advanceBtn.disabled).toBe(true);

    // Right pick unlocks advance to Step 3 (revealTranscriptAtStep = 3 -> transcript now mounts!)
    await act(async () => {
      (el.querySelector('[data-quickcheck-option="0"]') as HTMLButtonElement).click();
    });
    expect(advanceBtn.disabled).toBe(false);
    await act(async () => {
      advanceBtn.click();
    });

    expect(el.querySelector('[data-worked-example-passage="true"]')?.textContent).toContain(
      'SECRET_LISTENING_TRANSCRIPT_9941'
    );
    expect(el.innerHTML).not.toContain('FINAL_SUMMARY_IL08');

    // Finish Step 3 -> answerSummaryZh renders and data-no-context-ai clears
    await act(async () => {
      (el.querySelector('[data-worked-example-advance="true"]') as HTMLButtonElement).click();
    });
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(el.querySelector('[data-worked-example-summary="true"]')?.textContent).toContain(
      'FINAL_SUMMARY_IL08'
    );
    expect(
      el.querySelector('[data-worked-example-id="il08_we1"]')?.getAttribute('data-no-context-ai')
    ).toBeNull();
  });

  it('BeforeAfterCritique slices exact N-th occurrence, guards spoilers until full reveal, and enrolls masked colloc: FSRS chunks', async () => {
    const draftBefore =
      'The first chart is very clear, and traffic congestion became very serious in inner cities.';
    // Verify findNthOccurrenceRange hits the 2nd "very" (before "serious"), not the 1st "very"
    const secondVery = findNthOccurrenceRange(draftBefore, 'very', 2)!;
    expect(draftBefore.slice(secondVery.start, secondVery.start + 12)).toBe('very serious');

    const el = await mountNode(
      React.createElement(BeforeAfterCritique, {
        unitId: 'IW06',
        atomId: 'atom:ielts:writing_iw06',
        spec: {
          critiqueId: 'iw06_bac1',
          title: '口语化程度副词向学术词伙升格',
          promptContextZh: '消除大作文主体段高频重复的口语词 very。',
          beforeLabel: 'Band 5.5 原稿',
          draftBefore,
          afterLabel: 'Band 7.5 升格稿',
          draftAfter:
            'The initial figure is remarkably transparent, and traffic congestion grew acutely severe in urban cores.',
          speakTextAfter:
            'The initial figure is remarkably transparent, and traffic congestion grew acutely severe in urban cores.',
          surgeryPoints: [
            {
              pointId: 'p1',
              flawedSpan: 'very clear',
              occurrence: 1,
              criterionBadge: 'LR 词汇精准度',
              whyWeakZh: '口语泛化形容词搭配缺乏学术正式度。',
              surgeryActionZh: '替换为副词+学术形容词 remarkably transparent。',
              upgradedSpan: 'remarkably transparent',
              upgradedOccurrence: 1,
            },
            {
              pointId: 'p2',
              flawedSpan: 'very',
              occurrence: 2,
              criterionBadge: 'LR 程度副词搭配',
              whyWeakZh: '第二次重复出现口语副词 very 修饰负面问题。',
              surgeryActionZh: '升级为精准程度副词 acutely 并搭配 severe。',
              upgradedSpan: 'acutely',
              upgradedOccurrence: 1,
            },
          ],
          reusableChunks: [
            {
              phrase: 'acutely severe',
              zh: '极其严峻的',
              exampleEn: 'Water scarcity has become acutely severe across arid provinces.',
              exampleZh: '干旱省份的水资源短缺已变得极其严峻。',
            },
          ],
        },
      })
    );

    // Initial revealedCount = 0: draftAfter hidden, data-no-context-ai="true"
    const rootDiv = el.querySelector('[data-critique-id="iw06_bac1"]')!;
    expect(rootDiv.getAttribute('data-no-context-ai')).toBe('true');
    expect(el.querySelector('[data-critique-draft-after="true"]')).toBeNull();
    expect(el.querySelectorAll('[data-surgical-span]')).toHaveLength(0);

    // Reveal point 1 & point 2
    await act(async () => {
      (el.querySelector('[data-critique-reveal-next="true"]') as HTMLButtonElement).click();
    });
    expect(el.querySelector('[data-critique-draft-after="true"]')).toBeNull();

    await act(async () => {
      (el.querySelector('[data-critique-reveal-next="true"]') as HTMLButtonElement).click();
    });

    // Now fully revealed: draftAfter visible, 2nd "very" highlighted as [2]very, data-no-context-ai cleared!
    expect(rootDiv.getAttribute('data-no-context-ai')).toBeNull();
    expect(el.querySelector('[data-critique-draft-after="true"]')).not.toBeNull();
    const flaw2El = el.querySelector('[data-surgical-span="flaw-2"]')!;
    expect(flaw2El.textContent).toContain('[2]very');
    // Confirm the 1st "very" is inside flaw-1 ("very clear"), while flaw-2 sits immediately before " serious"
    const beforeHtml = el.querySelector('[data-critique-draft-before="true"]')!.textContent!;
    expect(beforeHtml).toContain('[1]very clear');
    expect(beforeHtml).toContain('[2]very serious');

    // Click one-click FSRS colloc: enrollment button
    await act(async () => {
      (el.querySelector('[data-critique-enroll-chunk="0"]') as HTMLButtonElement).click();
      await new Promise((r) => setTimeout(r, 25));
    });
    const collocCards = await db.fsrsCards.where('cardType').equals('colloc').toArray();
    expect(collocCards).toHaveLength(1);
    expect(collocCards[0].cardId.startsWith('colloc:')).toBe(true);
    expect(collocCards[0].snapshot.word).toBe('acutely severe');
    expect(collocCards[0].snapshot.frontClozeSentence).toContain('________');
    expect(collocCards[0].snapshot.frontClozeSentence?.toLowerCase()).not.toContain('acutely severe');
  });

  it('SpotAndFixDrill stays pure UI (zero db imports), maps shuffled choice diagnoses via rawIndices, and accepts BOTH acceptedFixes and correctedFullSentence in input mode', async () => {
    const spotSrc = fs.readFileSync(
      path.join(WEB_SRC_DIR, 'features/drills/SpotAndFixDrill.tsx'),
      'utf-8'
    );
    expect(spotSrc).not.toMatch(/from\s+['"][^'"]*\/db(?:\/db)?['"]/);

    const results: Array<{ correct: boolean; diagnosticErrorTags?: string[] }> = [];
    const choiceDrill = {
      kind: 'spot_and_fix' as const,
      title: '句界逗号拼接排雷',
      zhIntent: '许多毕业生涌入大城市，然而房租依然高昂。',
      segments: ['Many graduates', 'flock to megacities,', 'however, housing rents', 'remain prohibitively high.'],
      flawedSegmentIndex: 2,
      grammarHint: 'SPOT_HINT_SECRET: however 是逻辑副词而非 FANBOYS 并列连词。',
      fixMode: 'choice' as const,
      fixOptions: [
        '; however, housing rents',
        ', therefore housing rents',
        'however housing rents',
      ],
      correctFixIndex: 0,
      distractorDiagnoses: [
        { optionIndex: 1, errorTag: 'core:comma_splice' as const, diagnosisZh: 'SPOT_DIAG_OPT1: therefore 同样是副词，逗号连接仍属 Comma Splice。' },
        { optionIndex: 2, errorTag: 'core:comma_splice' as const, diagnosisZh: 'SPOT_DIAG_OPT2: 无标点无连词直接硬连两个完整主谓句。' },
      ],
      acceptedFixes: [],
      correctedFullSentence: 'Many graduates flock to megacities; however, housing rents remain prohibitively high.',
      explanationZh: '连接两个独立主句时，逻辑副词 however 前必须使用分号或句号。',
      errorTag: 'core:grammar_g08' as const,
    };

    const el = await mountNode(
      React.createElement(SpotAndFixDrill, {
        drill: choiceDrill,
        drillIndex: 2,
        lessonId: 'G08',
        attemptNumber: 1,
        onResult: (r) => results.push(r),
      })
    );

    // Default hint hidden & anti-spoiler guard active
    expect(el.innerHTML).not.toContain('SPOT_HINT_SECRET');
    expect(el.querySelector('[data-no-context-ai="true"]')).not.toBeNull();

    // Phase A: click flawedSegmentIndex = 2 -> unlocks Phase B
    await act(async () => {
      (el.querySelector('[data-spot-segment="2"]') as HTMLButtonElement).click();
    });
    expect(el.querySelector('[data-spot-fix-phase-b="true"]')).not.toBeNull();

    // Phase B (choice): find display index for rawIndex 1 using exact seed `G08:2:try1`
    const sh = shuffleOptions(choiceDrill.fixOptions, 0, 'G08:2:try1');
    const dispForRaw1 = sh.map.indexOf(1);
    await act(async () => {
      (el.querySelector(`[data-spot-fix-option="${dispForRaw1}"]`) as HTMLButtonElement).click();
    });
    expect(el.querySelector('[data-spot-fix-diagnosis="true"]')?.textContent).toContain('SPOT_DIAG_OPT1');
    expect(results[0]?.correct).toBe(false);
    expect(results[0]?.diagnosticErrorTags).toEqual(
      expect.arrayContaining(['core:comma_splice', 'core:grammar_g08'])
    );

    // Retry and pick right option
    await act(async () => {
      (el.querySelector('[data-spot-fix-retry-btn="true"]') as HTMLButtonElement).click();
    });
    await act(async () => {
      (el.querySelector(`[data-spot-fix-option="${sh.correctIndex}"]`) as HTMLButtonElement).click();
    });
    expect(results[results.length - 1]?.correct).toBe(true);

    // Phase B (input mode): verify BOTH localized acceptedFixes AND full correctedFullSentence pass!
    const makeInputDrill = () => ({
      ...choiceDrill,
      fixMode: 'input' as const,
      acceptedFixes: ['; however, housing rents'],
    });

    const inputResA: boolean[] = [];
    await mountNode(
      React.createElement(SpotAndFixDrill, {
        drill: makeInputDrill(),
        drillIndex: 3,
        lessonId: 'G08',
        attemptNumber: 1,
        onResult: (r) => inputResA.push(r.correct),
      })
    );
    await act(async () => {
      (el.querySelector('[data-spot-segment="2"]') as HTMLButtonElement).click();
    });
    const inpA = el.querySelector('[data-spot-fix-input="true"]') as HTMLInputElement;
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
      setter?.call(inpA, '; however, housing rents');
      inpA.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await act(async () => {
      (el.querySelector('[data-spot-fix-submit="true"]') as HTMLButtonElement).click();
    });
    expect(inputResA).toEqual([true]);

    // Now submit full correctedFullSentence on attemptNumber 2 -> MUST ALSO PASS (P1-10)!
    const inputResB: boolean[] = [];
    await mountNode(
      React.createElement(SpotAndFixDrill, {
        drill: makeInputDrill(),
        drillIndex: 3,
        lessonId: 'G08',
        attemptNumber: 2,
        onResult: (r) => inputResB.push(r.correct),
      })
    );
    await act(async () => {
      (el.querySelector('[data-spot-segment="2"]') as HTMLButtonElement).click();
    });
    const inpB = el.querySelector('[data-spot-fix-input="true"]') as HTMLInputElement;
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
      setter?.call(inpB, choiceDrill.correctedFullSentence);
      inpB.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await act(async () => {
      (el.querySelector('[data-spot-fix-submit="true"]') as HTMLButtonElement).click();
    });
    expect(inputResB).toEqual([true]);
  });

  it('MicroSentenceComposeDrill & SpeakingCueResponseDrill & ShadowDrill enforce default-hidden hints/models, offline grammar redlines, and acousticVad silence rejection', async () => {
    // 1. Verify analyzeAudioBlobVad decodes silent WAV vs voiced WAV accurately
    const silentWav = buildMonoPcmWavBlob({ durationSec: 3.0, amplitude: 0 });
    const voicedWav = buildMonoPcmWavBlob({ durationSec: 3.0, amplitude: 0.45 });
    const silentMetrics = await analyzeAudioBlobVad(silentWav);
    const voicedMetrics = await analyzeAudioBlobVad(voicedWav);
    expect(silentMetrics.voicedRatio).toBe(0);
    expect(voicedMetrics.voicedRatio).toBeGreaterThan(0.8);
    expect(voicedMetrics.voicedDurationSec).toBeGreaterThan(2.5);

    // 2. MicroSentenceComposeDrill: hidden skeleton/keywords by default, blocks double-predicate, passes valid pattern
    const composeOutcomes: Array<{ correct: boolean; tags?: string[] }> = [];
    const el = await mountNode(
      React.createElement(MicroSentenceComposeDrill, {
        lessonId: 'G01',
        drillIndex: 0,
        onResult: (r) => composeOutcomes.push({ correct: r.correct, tags: r.diagnosticErrorTags }),
        drill: {
          kind: 'micro_sentence_compose',
          title: '存在句非谓语微造句',
          zhPrompt: '有越来越多的年轻人选择公共交通通勤。',
          scene: 'Task 2 城市交通',
          keySkeleton: 'SECRET_SKELETON_THERE_ARE',
          hintKeywords: ['SECRET_KW_COMMUTE'],
          requiredPatterns: ['\\bthere\\s+are\\b', '\\bchoosing\\b'],
          acceptableAnswers: [
            'There are more young people choosing public transit to commute.',
          ],
          naturalRef: 'There are increasingly more young adults choosing public transit for daily commuting.',
          formalRef: 'An increasing proportion of young commuters are opting for public transportation.',
          pitfallTip: '切忌写成 There are ... choose 双谓语。',
          errorTag: 'core:double_verb',
        },
      })
    );

    expect(el.innerHTML).not.toContain('SECRET_SKELETON_THERE_ARE');
    expect(el.innerHTML).not.toContain('SECRET_KW_COMMUTE');
    expect(el.querySelector('[data-no-context-ai="true"]')).not.toBeNull();

    const ta = el.querySelector('[data-compose-textarea="true"]') as HTMLTextAreaElement;
    const setTa = (val: string) => {
      const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set;
      setter?.call(ta, val);
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    };

    // Attempt 1: double-predicate error -> rejected with core:double_verb!
    await act(async () => {
      setTa('There are many young people choose public transit.');
    });
    await act(async () => {
      (el.querySelector('[data-compose-submit-btn="true"]') as HTMLButtonElement).click();
    });
    expect(composeOutcomes[0].correct).toBe(false);
    expect(composeOutcomes[0].tags).toContain('core:double_verb');

    // Attempt 2: valid pattern -> solved & reveals naturalRef + AI polish CTA!
    await act(async () => {
      setTa('There are more young people choosing public transit to commute.');
    });
    await act(async () => {
      (el.querySelector('[data-compose-submit-btn="true"]') as HTMLButtonElement).click();
    });
    expect(composeOutcomes[1].correct).toBe(true);
    expect(el.querySelector('[data-compose-ai-polish-btn="true"]')).not.toBeNull();

    // 3. SpeakingCueResponseDrill: hides cueKeywords & modelResponseEn until after submission/skip
    const cueResults: Array<{ correct: boolean; skipped?: string }> = [];
    await mountNode(
      React.createElement(SpeakingCueResponseDrill, {
        lessonId: 'IS02',
        drillIndex: 1,
        onResult: (r) => cueResults.push({ correct: r.correct, skipped: r.skipped }),
        drill: {
          kind: 'speaking_cue_response',
          title: 'Part 1 公共交通快答',
          partLabel: 'Part 1',
          promptEn: 'Do you prefer taking public transport or driving?',
          promptZh: '你更喜欢乘公共交通还是开车？',
          cueKeywords: ['SECRET_CUE_METRO', 'SECRET_CUE_RUSH_HOUR'],
          targetSeconds: 20,
          minVoicedRatio: 0.35,
          modelResponseEn: 'SECRET_MODEL_RESPONSE_IS02: Honestly, I lean towards taking the metro during rush hour.',
          modelResponseZh: '老实说，高峰期我更倾向于坐地铁。',
          upgradedChunks: [{ phrase: 'SECRET_CHUNK_LEAN_TOWARDS', zh: '更倾向于' }],
        },
      })
    );

    expect(el.textContent).not.toContain('SECRET_CUE_METRO');
    expect(el.textContent).not.toContain('SECRET_MODEL_RESPONSE_IS02');
    expect(el.textContent).not.toContain('SECRET_CHUNK_LEAN_TOWARDS');

    // Click library skip -> emits skipped: 'self_report' and reveals model response for silent study
    await act(async () => {
      (el.querySelector('[data-speaking-cue-skip-btn="true"]') as HTMLButtonElement).click();
    });
    expect(cueResults[0]).toEqual({ correct: false, skipped: 'self_report' });
    expect(el.textContent).toContain('SECRET_MODEL_RESPONSE_IS02');
    expect(el.textContent).toContain('SECRET_CHUNK_LEAN_TOWARDS');

    // Also verify ShadowDrill exists and renders without auto-passing
    const shadowResults: boolean[] = [];
    await mountNode(
      React.createElement(ShadowDrill, {
        lessonId: 'P01',
        drillIndex: 0,
        onResult: (r) => shadowResults.push(r.correct),
        drill: {
          kind: 'speaking_short_shadow',
          zhIdea: '连读短句跟读',
          shortSentences: [
            { en: 'Pick it up before noon.', zh: '中午前把它拿起来。' },
            { en: 'Turn it off right now.', zh: '立刻把它关掉。' },
          ],
        },
      })
    );
    expect(shadowResults).toEqual([]);
  });

  it('DrillAudioBar filters sprite cues by audioSpriteRef.sourceDrillIndex and enforces sprite-less audioScript transcript lock + post-reveal turn replay', async () => {
    const spriteFixture: LessonAudioSpriteMeta = {
      lessonId: 'L4.2',
      stageId: 'stage_4',
      audioFile: 'L4.2.mp3',
      audioUrl: 'audio/stage_4/L4.2.mp3',
      format: 'mp3',
      durationSec: 20,
      audioType: 'synthetic',
      cues: [
        {
          cueId: 'c_d0',
          drillIndex: 0,
          drillKind: 'mcq_single',
          turnIndex: 0,
          speaker: 'A',
          voice: 'v1',
          text: 'WRONG_DRILL_0_CUE_TEXT',
          startSec: 0,
          endSec: 4,
        },
        {
          cueId: 'c_d2',
          drillIndex: 2,
          drillKind: 'mcq_single',
          turnIndex: 0,
          speaker: 'B',
          voice: 'v2',
          text: 'TARGET_SOURCE_DRILL_2_CUE_TEXT',
          startSec: 5,
          endSec: 10,
        },
      ],
    };

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('audio/stage_4/L4.2.json')) {
        return new Response(JSON.stringify(spriteFixture), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });
      }
      return new Response('', { status: 404 });
    });

    // 1. audioSpriteRef maps UI drillIndex=0 of IL10 to stage_4/L4.2 sourceDrillIndex=2!
    const el = await mountNode(
      React.createElement(DrillAudioBar, {
        lessonId: 'IL10',
        drillIndex: 0,
        audioSpriteRef: { stageId: 'stage_4', lessonId: 'L4.2', sourceDrillIndex: 2 },
        allowTranscriptReveal: true,
      })
    );
    await act(async () => {
      await new Promise((r) => setTimeout(r, 20));
    });

    const intensiveBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('逐句精听')
    )!;
    expect(intensiveBtn).toBeDefined();
    expect(intensiveBtn.textContent).toContain('1 句');
    await act(async () => {
      intensiveBtn.click();
    });
    const showTxtBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('显示原文')
    )!;
    await act(async () => {
      showTxtBtn.click();
    });
    expect(el.textContent).toContain('TARGET_SOURCE_DRILL_2_CUE_TEXT');
    expect(el.textContent).not.toContain('WRONG_DRILL_0_CUE_TEXT');

    // 2. Sprite-less audioScript mode: locked before reveal, <details> drawer + per-turn replay after reveal!
    const dialogueSpy = vi.spyOn(audioEngine, 'playDialogueScript').mockImplementation(() => {});
    const script = [
      { speaker: 'A' as const, text: 'SCRIPT_TURN_1_SECRET_DEPOSIT' },
      { speaker: 'B' as const, text: 'SCRIPT_TURN_2_SECRET_THURSDAY' },
    ];

    await mountNode(
      React.createElement(DrillAudioBar, {
        lessonId: 'IL01_NOSPRITE',
        drillIndex: 0,
        audioScript: script,
        allowTranscriptReveal: false,
      })
    );
    await act(async () => {
      await new Promise((r) => setTimeout(r, 15));
    });
    expect(el.querySelector('[data-transcript-locked="true"]')).not.toBeNull();
    expect(el.querySelector('[data-audio-script-drawer="true"]')).toBeNull();
    expect(el.innerHTML).not.toContain('SCRIPT_TURN_1_SECRET_DEPOSIT');

    await mountNode(
      React.createElement(DrillAudioBar, {
        lessonId: 'IL01_NOSPRITE',
        drillIndex: 0,
        audioScript: script,
        allowTranscriptReveal: true,
      })
    );
    await act(async () => {
      await new Promise((r) => setTimeout(r, 15));
    });
    expect(el.querySelector('[data-audio-script-drawer="true"]')).not.toBeNull();
    const replayTurn1Btn = el.querySelector('[data-replay-script-turn="1"]') as HTMLButtonElement;
    expect(replayTurn1Btn).not.toBeNull();
    await act(async () => {
      replayTurn1Btn.click();
    });
    expect(dialogueSpy).toHaveBeenCalledWith(
      [script[1]],
      1.0,
      expect.objectContaining({ onTurnChange: expect.any(Function) })
    );

    fetchSpy.mockRestore();
  });

  it('upgrades TfngDrill (YNNG), GapCompletionDrill (wordBank), MinimalPairDrill (phrase/sentence tiers), CausalChainDrill (skillLabel), ParagraphWritingDrill (pie/map/mixed + zero static aiCoach), and newlyMastered FSRS enrollment on backup merge', async () => {
    // 0. Verify ParagraphWritingDrill has zero static providers/aiCoach import
    const pwSrc = fs.readFileSync(
      path.join(WEB_SRC_DIR, 'features/drills/ParagraphWritingDrill.tsx'),
      'utf-8'
    );
    expect(pwSrc).not.toMatch(/^import\s+[\s\S]*?from\s+['"][^'"]*providers\/aiCoach['"]/m);

    // 1. TfngDrill in YNNG mode
    const ynngOutcomes: boolean[] = [];
    const el = await mountNode(
      React.createElement(TfngDrill, {
        lessonId: 'IR05',
        drillIndex: 0,
        onResult: (r) => ynngOutcomes.push(r.correct),
        drill: {
          kind: 'tfng_guided',
          mode: 'YNNG',
          passageSnippet: 'The editorial contends that congestion pricing remains indispensable for metropolitan air quality.',
          evidencePhrase: 'congestion pricing remains indispensable',
          statement: 'The writer believes congestion charges are essential for cleaner city air.',
          answer: 'YES',
          step1Hint: '定位 contends that 后的作者观点表语。',
          explanation: 'indispensable 与 essential 同义对应，作者观点一致选 YES。',
        },
      })
    );
    const tokenSpans = Array.from(el.querySelectorAll('[data-token-idx]')) as HTMLElement[];
    const startIdx = tokenSpans.findIndex((s) => s.textContent?.includes('congestion'));
    const endIdx = tokenSpans.findIndex((s) => s.textContent?.includes('indispensable'));
    await act(async () => {
      tokenSpans[startIdx].click();
    });
    await act(async () => {
      tokenSpans[endIdx].click();
    });
    const confirmEvBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('第一步：确认锁定原文证据句')
    )!;
    await act(async () => {
      confirmEvBtn.click();
    });

    expect(el.textContent).toContain('YES');
    expect(el.textContent).toContain('NO');
    expect(el.textContent).toContain('NOT GIVEN');
    expect(el.textContent).not.toContain('TRUE');
    const yesBtn = Array.from(el.querySelectorAll('button')).find(
      (b) => b.textContent?.includes('YES') && !b.textContent?.includes('YNNG')
    )!;
    await act(async () => {
      yesBtn.click();
    });
    expect(ynngOutcomes).toEqual([true]);

    // 2. GapCompletionDrill wordBank click-to-fill
    const gapOutcomes: boolean[] = [];
    await mountNode(
      React.createElement(GapCompletionDrill, {
        lessonId: 'IR03',
        drillIndex: 0,
        onResult: (r) => gapOutcomes.push(r.correct),
        drill: {
          kind: 'gap_completion',
          title: '带词库摘要选词填空',
          variant: 'summary',
          source: 'reading',
          passage: 'Wetlands absorb excess floodwater during monsoon peaks.',
          wordLimit: 'ONE WORD ONLY',
          wordBank: ['arid', 'surplus', 'fragile'],
          template: 'Coastal wetlands retain [0] water during heavy rains.',
          answers: [['surplus']],
          explanation: 'excess 同义替换为词库中的 surplus。',
        },
      })
    );
    expect(el.querySelector('[data-word-bank="true"]')).not.toBeNull();
    await act(async () => {
      (el.querySelector('[data-word-bank-chip="surplus"]') as HTMLButtonElement).click();
    });
    const submitGapBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('核对字数与拼写')
    )!;
    await act(async () => {
      submitGapBtn.click();
    });
    expect(gapOutcomes).toEqual([true]);

    // 3. MinimalPairDrill 3-tier items (phrase & sentence + contextTemplate + speakSentence)
    const speakSpy = vi.spyOn(audioEngine, 'playPronunciation').mockImplementation(() => {});
    await mountNode(
      React.createElement(MinimalPairDrill, {
        lessonId: 'P02',
        drillIndex: 0,
        onResult: () => {},
        drill: {
          kind: 'minimal_pair',
          title: '三级阶梯元音辨音',
          contrastLabel: '/ʌ/ vs /ɑː/',
          tip: '注意短元音与后长元音开口度对比。',
          audioType: 'synthetic',
          items: [
            {
              wordA: 'cup of tea',
              ipaA: '/kʌp/',
              zhA: '一杯茶',
              wordB: 'carp in pond',
              ipaB: '/kɑːp/',
              zhB: '池中鲤鱼',
              targetSide: 0,
              tier: 'phrase',
            },
            {
              wordA: 'luck',
              ipaA: '/lʌk/',
              zhA: '运气',
              wordB: 'lark',
              ipaB: '/lɑːk/',
              zhB: '云雀',
              targetSide: 1,
              tier: 'sentence',
              contextTemplate: 'We heard a ____ singing over the meadow.',
              speakSentence: 'We heard a lark singing over the meadow.',
            },
          ],
        },
      })
    );
    expect(el.querySelector('[data-minimal-pair-tier="phrase"]')).not.toBeNull();
    expect(el.querySelector('[data-minimal-pair-tier="sentence"]')).not.toBeNull();
    expect(el.querySelector('[data-minimal-pair-context="1"]')?.textContent).toContain(
      'We heard a ____ singing over the meadow.'
    );
    await act(async () => {
      (el.querySelector('[data-minimal-pair-play="1"]') as HTMLButtonElement).click();
    });
    expect(speakSpy).toHaveBeenCalledWith(
      expect.objectContaining({ text: 'We heard a lark singing over the meadow.' })
    );

    // 4. CausalChainDrill custom skillLabel + ParagraphWritingDrill pie/mixed/map
    await mountNode(
      React.createElement(CausalChainDrill, {
        lessonId: 'IW05',
        drillIndex: 0,
        onResult: () => {},
        drill: {
          kind: 'causal_chain_builder',
          skillLabel: '工序衔接逻辑链',
          theme: '再生纸浆过滤工序',
          zhChain: ['碎纸浸泡', '脱墨过滤'],
          sentenceTemplate: 'Once shredded paper is soaked, [0] removes residual ink.',
          wordBank: ['a pressurized filter', 'wasteful burning'],
          expectedSlots: ['a pressurized filter'],
          fullModelSentence: 'Once shredded paper is soaked, a pressurized filter removes residual ink.',
        },
      })
    );
    expect(el.textContent).toContain('工序衔接逻辑链');

    await mountNode(
      React.createElement(ParagraphWritingDrill, {
        lessonId: 'IW03',
        drillIndex: 0,
        onResult: () => {},
        drill: {
          kind: 'paragraph_writing',
          title: '混合图表与地图对比段',
          taskType: 'task1_detail',
          prompt: 'Summarize the energy share pie chart and harbor map redevelopment.',
          chartSpec: {
            chartType: 'pie',
            title: '2025 Regional Electricity Mix',
            xLabels: ['Solar', 'Wind', 'Gas'],
            series: [{ name: 'Share (%)', values: [45, 35, 20] }],
            steps: [],
          },
          secondChartSpec: {
            chartType: 'mixed',
            title: 'Peak Grid Demand (GW)',
            xLabels: ['2015', '2025'],
            series: [{ name: 'Demand', values: [12, 19] }],
            steps: [],
          },
          mapComparisonSpec: {
            beforeLabel: 'Harbor 2000',
            afterLabel: 'Harbor 2025',
            beforeFeatures: ['Old cargo docks on west bank'],
            afterFeatures: ['Pedestrian marina and ferry terminal'],
            svgBefore: '<svg viewBox="0 0 80 30"><rect width="80" height="30" /><script>alert(1)</script></svg>',
            svgAfter: '<svg viewBox="0 0 80 30"><circle cx="20" cy="15" r="10" /></svg>',
          },
          mustUse: ['accounted for'],
          minWords: 40,
          maxWords: 120,
          modelParagraph: 'Solar power accounted for 45% of regional generation while the western cargo docks were converted into a pedestrian marina.',
          checklist: ['涵盖饼图最大占比', '描述西岸码头功能变迁'],
        },
      })
    );
    expect(el.querySelector('[data-writing-chart-type="pie"]')).not.toBeNull();
    expect(el.querySelector('[data-writing-chart-type="mixed"]')).not.toBeNull();
    expect(el.querySelector('[data-writing-map-comparison="true"]')).not.toBeNull();
    expect(el.querySelector('[data-map-svg-before="true"]')?.innerHTML).toContain('<svg');
    expect(el.querySelector('[data-map-svg-before="true"]')?.innerHTML).not.toContain('<script');

    // 5. P0-04 Item 4: Smart backup merge transitioning Stage 1+2 (0b0011) + incoming Stage 3+4 (0b1100) => 0b1111 newlyMastered auto-enrolls FSRS rule variants!
    const mockGrammarPack: V10MasteryCoursePack = {
      packId: 'l2_grammar_course',
      packKey: 'l2_grammar_course',
      version: '10.0.0-test',
      totalUnits: 1,
      units: [makeFixtureMasteryUnit()],
      source: { origin: 'English Pilot V10 Test', license: 'CC BY-SA 4.0' },
    };

    const packFetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('l2_grammar_course.json')) {
        return new Response(JSON.stringify(mockGrammarPack), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });
      }
      return new Response('{}', { status: 404 });
    });

    // Seed remote device state (Stages 3+4 completed = 0b1100, in_progress) and export backup JSON
    await db.atomProgress.put({
      atomId: 'atom:clinic:grammar_g01',
      domain: 'clinic',
      status: 'in_progress',
      masteryScore: 70,
      attempts: 2,
      lastPracticedAt: 1_750_000_020_000,
      completedStagesMask: 0b1100,
      lastStageIndex: 1,
      updatedAt: 1_750_000_020_000,
    });
    const remoteSnap = await exportProgressSnapshotV8({ includeAudio: false });

    // Replace local DB with Mac state (Stages 1+2 completed = 0b0011, in_progress, zero FSRS cards)
    await db.fsrsCards.clear();
    await db.atomProgress.put({
      atomId: 'atom:clinic:grammar_g01',
      domain: 'clinic',
      status: 'in_progress',
      masteryScore: 70,
      attempts: 2,
      lastPracticedAt: 1_750_000_030_000,
      completedStagesMask: 0b0011,
      lastStageIndex: 3,
      updatedAt: 1_750_000_030_000,
    });

    await importProgressFromCodeOrJson(JSON.stringify(remoteSnap), { mode: 'merge' });
    // Wait for non-blocking ensureMasteryRuleVariantsForAtom task to settle
    await new Promise((r) => setTimeout(r, 30));
    await ensureMasteryRuleVariantsForAtom('atom:clinic:grammar_g01');

    const mergedAtom = await db.atomProgress.get('atom:clinic:grammar_g01');
    expect(mergedAtom?.completedStagesMask).toBe(0b1111);
    expect(mergedAtom?.status).toBe('mastered');

    const autoEnrolledRule = await db.fsrsCards.get('rule:atom:clinic:grammar_g01:r1');
    expect(autoEnrolledRule).toBeDefined();
    expect(autoEnrolledRule?.snapshot.conceptVariants).toHaveLength(3);

    // Non-V10 or legacy atomIds must synchronously short-circuit to false with ZERO fetch calls!
    packFetchSpy.mockClear();
    expect(await ensureMasteryRuleVariantsForAtom('atom:test_arbitrary_non_v10')).toBe(false);
    expect(await ensureMasteryRuleVariantsForAtom('atom:clinic:spell_double_consonant')).toBe(false);
    expect(packFetchSpy).not.toHaveBeenCalled();

    // Confirm syncEngine.ts collects newlyMastered V10 0b1111 atoms and fires post-transaction
    const syncSrc = fs.readFileSync(path.join(WEB_SRC_DIR, 'sync/syncEngine.ts'), 'utf-8');
    expect(syncSrc).toContain('newlyMasteredV10Atoms.push(merged.record.atomId)');
    expect(syncSrc).toContain('void ensureMasteryRuleVariantsForAtom(id)');

    packFetchSpy.mockRestore();
  });

  it('rejects silent WAV blobs and passes voiced WAV blobs end-to-end inside SpeakingCueResponseDrill and ShadowDrill', async () => {
    let capturedOnRecorded: ((res: recorderMod.RecordedAudioResult) => void) | undefined;
    const recSpy = vi.spyOn(recorderMod, 'useAudioRecorder').mockImplementation((opts) => {
      capturedOnRecorded = opts?.onRecorded;
      return {
        isSupported: true,
        isRecording: false,
        activeTag: null,
        elapsedSeconds: 0,
        remainingSeconds: opts?.maxSeconds ?? 20,
        isWarningLast10s: false,
        maxSeconds: opts?.maxSeconds ?? 20,
        audioUrl: null,
        audioBlob: null,
        durationSeconds: 0,
        mimeType: 'audio/wav',
        vadMetrics: null,
        liveTranscript: '',
        wakeLockActive: false,
        degradedMessage: null,
        startRecording: async () => true,
        stopRecording: () => {},
        clearRecording: () => {},
      };
    });

    const silentWav = buildMonoPcmWavBlob({ durationSec: 5.0, amplitude: 0 });
    const voicedWav = buildMonoPcmWavBlob({ durationSec: 5.0, amplitude: 0.5 });

    // 1. SpeakingCueResponseDrill: silent 5s recording rejected (model remains hidden), voiced 5s recording accepted!
    const cueOutcomes: boolean[] = [];
    const el = await mountNode(
      React.createElement(SpeakingCueResponseDrill, {
        lessonId: 'IS03',
        drillIndex: 0,
        onResult: (r) => cueOutcomes.push(r.correct),
        drill: {
          kind: 'speaking_cue_response',
          title: 'Part 2 人物描述自述',
          partLabel: 'Part 2',
          promptEn: 'Describe a mentor who inspired your career.',
          promptZh: '描述一位启发你职业生涯的导师。',
          cueKeywords: ['patient guidance', 'turning point'],
          targetSeconds: 20,
          minVoicedRatio: 0.35,
          modelResponseEn: 'SECRET_MENTOR_MODEL_99: My university advisor shaped my analytical mindset.',
          modelResponseZh: '我的大学导师塑造了我的分析思维。',
          upgradedChunks: [{ phrase: 'analytical mindset', zh: '分析型思维' }],
        },
      })
    );

    await act(async () => {
      capturedOnRecorded?.({
        blob: silentWav,
        url: 'blob:silent',
        durationSec: 5.0,
        mimeType: 'audio/wav',
        vadMetrics: { totalDurationSec: 5, voicedDurationSec: 0, voicedRatio: 0, pauseCountOver350Ms: 1, maxPauseMs: 5000 },
        transcript: '',
      });
      await new Promise((r) => setTimeout(r, 25));
    });
    expect(cueOutcomes).toEqual([false]);
    expect(el.querySelector('[data-speaking-cue-status="vad_rejected"]')).not.toBeNull();
    expect(el.textContent).not.toContain('SECRET_MENTOR_MODEL_99');

    await act(async () => {
      capturedOnRecorded?.({
        blob: voicedWav,
        url: 'blob:voiced',
        durationSec: 5.0,
        mimeType: 'audio/wav',
        vadMetrics: { totalDurationSec: 5, voicedDurationSec: 4.5, voicedRatio: 0.9, pauseCountOver350Ms: 0, maxPauseMs: 0 },
        transcript: '',
      });
      await new Promise((r) => setTimeout(r, 25));
    });
    expect(cueOutcomes).toEqual([false, true]);
    expect(el.querySelector('[data-speaking-cue-status="submitted"]')).not.toBeNull();
    expect(el.textContent).toContain('SECRET_MENTOR_MODEL_99');

    // 2. ShadowDrill: silent 6s recording rejected (voicedRatio 0 < 0.25), voiced 6s recording accepted!
    const shadowOutcomes: boolean[] = [];
    await mountNode(
      React.createElement(ShadowDrill, {
        lessonId: 'P04',
        drillIndex: 0,
        onResult: (r) => shadowOutcomes.push(r.correct),
        drill: {
          kind: 'speaking_short_shadow',
          zhIdea: '连读语流跟读',
          shortSentences: [
            { en: 'Pick it up right away.', zh: '马上把它捡起来。' },
            { en: 'Turn it off before bed.', zh: '睡前把它关掉。' },
          ],
        },
      })
    );

    await act(async () => {
      capturedOnRecorded?.({
        blob: silentWav,
        url: 'blob:silent-shadow',
        durationSec: 6.0,
        mimeType: 'audio/wav',
        vadMetrics: { totalDurationSec: 6, voicedDurationSec: 0, voicedRatio: 0, pauseCountOver350Ms: 1, maxPauseMs: 6000 },
        transcript: '',
      });
      await new Promise((r) => setTimeout(r, 25));
    });
    expect(shadowOutcomes).toEqual([false]);
    expect(el.textContent).toContain('低于 25%');

    await act(async () => {
      capturedOnRecorded?.({
        blob: voicedWav,
        url: 'blob:voiced-shadow',
        durationSec: 6.0,
        mimeType: 'audio/wav',
        vadMetrics: { totalDurationSec: 6, voicedDurationSec: 5.5, voicedRatio: 0.92, pauseCountOver350Ms: 0, maxPauseMs: 0 },
        transcript: '',
      });
      await new Promise((r) => setTimeout(r, 25));
    });
    expect(shadowOutcomes).toEqual([false, true]);

    recSpy.mockRestore();
  });

  it('relocates MasteryUnitPlayer activeStage when async useLiveQuery progress arrives (undefined/null -> 0b0011) unless user already interacted', async () => {
    const unit = makeFixtureMasteryUnit();
    const hydratedProgress = {
      atomId: unit.atomId,
      domain: 'clinic' as const,
      status: 'in_progress' as const,
      masteryScore: 60,
      attempts: 2,
      lastPracticedAt: 1,
      completedStagesMask: 0b0011,
      updatedAt: 1,
    };

    // 1. Mount with progress={undefined}, then hydrate before interaction -> relocates to Stage 3
    let el = await mountNode(
      React.createElement(MasteryUnitPlayer, {
        unit,
        progress: undefined,
      })
    );
    expect(el.querySelector('[data-mastery-stage-panel="1"]')).not.toBeNull();

    el = await mountNode(
      React.createElement(MasteryUnitPlayer, {
        unit,
        progress: hydratedProgress,
      })
    );
    expect(el.querySelector('[data-mastery-stage-panel="3"]')).not.toBeNull();

    // Unmount and remount fresh with progress={null} -> also relocates to Stage 3 on hydration
    await act(async () => {
      root!.unmount();
    });
    root = null;
    el = await mountNode(
      React.createElement(MasteryUnitPlayer, {
        unit,
        progress: null,
      })
    );
    expect(el.querySelector('[data-mastery-stage-panel="1"]')).not.toBeNull();

    el = await mountNode(
      React.createElement(MasteryUnitPlayer, {
        unit,
        progress: hydratedProgress,
      })
    );
    expect(el.querySelector('[data-mastery-stage-panel="3"]')).not.toBeNull();

    // 2. If user clicked Stage 2 tab before progress arrived, stays on Stage 2!
    await act(async () => {
      root!.unmount();
    });
    root = null;
    el = await mountNode(
      React.createElement(MasteryUnitPlayer, {
        unit,
        progress: undefined,
      })
    );
    await act(async () => {
      (el.querySelector('[data-mastery-stage-tab="2"]') as HTMLButtonElement).click();
    });
    expect(el.querySelector('[data-mastery-stage-panel="2"]')).not.toBeNull();

    el = await mountNode(
      React.createElement(MasteryUnitPlayer, {
        unit,
        progress: hydratedProgress,
      })
    );
    expect(el.querySelector('[data-mastery-stage-panel="2"]')).not.toBeNull();
    expect(el.querySelector('[data-stage-check-icon="1"]')).not.toBeNull();
    expect(el.querySelector('[data-stage-check-icon="2"]')).not.toBeNull();
  });

  it('defers FSRS rule card enrollment when Stage 4 is passed early via free navigation until completedStagesMask reaches 0b1111', async () => {
    const unit = makeFixtureMasteryUnit();
    const el = await mountNode(
      React.createElement(MasteryUnitPlayer, {
        unit,
        trackId: 'ielts',
      })
    );

    // Free-navigate directly to Stage 4 while Stages 1..3 are still incomplete
    await act(async () => {
      (el.querySelector('[data-mastery-stage-tab="4"]') as HTMLButtonElement).click();
    });
    const s4SkipBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('不便开麦')
    )!;
    await act(async () => {
      s4SkipBtn.click();
    });
    await act(async () => {
      (el.querySelector('[data-stage-next-drill-btn="true"]') as HTMLButtonElement).click();
    });
    await act(async () => {
      (el.querySelector('[data-quickcheck-option="0"]') as HTMLButtonElement).click();
    });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 25));
    });

    const afterEarlyS4 = await db.atomProgress.get(unit.atomId);
    expect(afterEarlyS4?.completedStagesMask).toBe(0b1000);
    expect(afterEarlyS4?.status).toBe('in_progress');
    expect(await db.fsrsCards.get('rule:atom:clinic:grammar_g01:r1')).toBeUndefined();

    // Now complete Stages 1, 2, and 3 to reach 0b1111 -> FSRS rule card must enroll!
    await act(async () => {
      (el.querySelector('[data-mastery-stage-tab="1"]') as HTMLButtonElement).click();
    });
    await act(async () => {
      (el.querySelector('[data-quickcheck-option="0"]') as HTMLButtonElement).click();
      await new Promise((r) => setTimeout(r, 20));
    });

    await act(async () => {
      (el.querySelector('[data-mastery-stage-tab="2"]') as HTMLButtonElement).click();
    });
    await act(async () => {
      (el.querySelector('[data-quickcheck-option="0"]') as HTMLButtonElement).click();
      await new Promise((r) => setTimeout(r, 20));
    });
    expect(await db.fsrsCards.get('rule:atom:clinic:grammar_g01:r1')).toBeUndefined();

    await act(async () => {
      (el.querySelector('[data-mastery-stage-tab="3"]') as HTMLButtonElement).click();
    });
    const s3SkipBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('不便开麦')
    )!;
    await act(async () => {
      s3SkipBtn.click();
    });
    await act(async () => {
      (el.querySelector('[data-stage-next-drill-btn="true"]') as HTMLButtonElement).click();
    });

    const rightMcqBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Public transit remains affordable')
    )!;
    await act(async () => {
      rightMcqBtn.click();
    });
    const lockMcqBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('锁定并提交答案')
    )!;
    await act(async () => {
      lockMcqBtn.click();
    });
    await act(async () => {
      (el.querySelector('[data-stage-next-drill-btn="true"]') as HTMLButtonElement).click();
    });

    const gapInput = el.querySelector('input[type="text"]') as HTMLInputElement;
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
      setter?.call(gapInput, 'taking');
      gapInput.dispatchEvent(new Event('input', { bubbles: true }));
      gapInput.dispatchEvent(new Event('change', { bubbles: true }));
    });
    const gapSubmit = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('核对字数与拼写')
    )!;
    await act(async () => {
      gapSubmit.click();
    });
    await act(async () => {
      (el.querySelector('[data-stage-next-drill-btn="true"]') as HTMLButtonElement).click();
      await new Promise((r) => setTimeout(r, 25));
    });

    expect((await db.atomProgress.get(unit.atomId))?.completedStagesMask).toBe(0b1111);
    const deposited = await db.fsrsCards.get('rule:atom:clinic:grammar_g01:r1');
    expect(deposited).toBeDefined();
    expect(deposited?.snapshot.conceptVariants).toHaveLength(3);
  });

  it('prevents clearing a failed round-0 item via no_mic skip during Stage3LadderPanel retry rounds', async () => {
    let capturedOnRecorded: ((res: recorderMod.RecordedAudioResult) => void) | undefined;
    let allowStartRecording = true;
    const recSpy = vi.spyOn(recorderMod, 'useAudioRecorder').mockImplementation((opts) => {
      capturedOnRecorded = opts?.onRecorded;
      return {
        isSupported: true,
        isRecording: false,
        activeTag: null,
        elapsedSeconds: 0,
        remainingSeconds: opts?.maxSeconds ?? 30,
        isWarningLast10s: false,
        maxSeconds: opts?.maxSeconds ?? 30,
        audioUrl: null,
        audioBlob: null,
        durationSeconds: 0,
        mimeType: 'audio/wav',
        vadMetrics: null,
        liveTranscript: '',
        wakeLockActive: false,
        degradedMessage: null,
        startRecording: async () => allowStartRecording,
        stopRecording: () => {},
        clearRecording: () => {},
      };
    });

    const unit = makeFixtureMasteryUnit();
    const shadowOnlyEntries = [unit.stage3Drills[0]];
    const passedScores: number[] = [];

    const StatefulLadderHarness: React.FC = () => {
      const [cursor, setCursor] = React.useState(0);
      const [round, setRound] = React.useState(0);
      return React.createElement(Stage3LadderPanel, {
        unit,
        entries: shadowOnlyEntries,
        activeCursor: cursor,
        onCursorChange: setCursor,
        retryRound: round,
        onRetryRoundChange: setRound,
        resetKey: 'retry-nomic-guard',
        onDrillMistake: () => {},
        onStagePassed: (pct) => {
          passedScores.push(pct);
        },
      });
    };

    const el = await mountNode(React.createElement(StatefulLadderHarness));
    const silentWav = buildMonoPcmWavBlob({ durationSec: 6.0, amplitude: 0 });
    const voicedWav = buildMonoPcmWavBlob({ durationSec: 6.0, amplitude: 0.45 });

    // Round 0: 1st attempt fails (silent WAV -> correct: false), 2nd attempt settles (voiced WAV -> correct: true, cleanFirstTry: false)
    await act(async () => {
      capturedOnRecorded?.({
        blob: silentWav,
        url: 'blob:r0-silent',
        durationSec: 6.0,
        mimeType: 'audio/wav',
        vadMetrics: { totalDurationSec: 6, voicedDurationSec: 0, voicedRatio: 0, pauseCountOver350Ms: 1, maxPauseMs: 6000 },
        transcript: '',
      });
      await new Promise((r) => setTimeout(r, 25));
    });
    await act(async () => {
      capturedOnRecorded?.({
        blob: voicedWav,
        url: 'blob:r0-voiced',
        durationSec: 6.0,
        mimeType: 'audio/wav',
        vadMetrics: { totalDurationSec: 6, voicedDurationSec: 5.5, voicedRatio: 0.92, pauseCountOver350Ms: 0, maxPauseMs: 0 },
        transcript: '',
      });
      await new Promise((r) => setTimeout(r, 25));
    });

    // Advance out of Round 0 -> 0/1 first-attempt correct (0% < 80%), enters Retry Round #1
    await act(async () => {
      (el.querySelector('[data-stage-next-drill-btn="true"]') as HTMLButtonElement).click();
    });
    expect(el.querySelector('[data-stage-retry-banner="true"]')?.textContent).toContain('#1');
    expect(passedScores).toEqual([]);

    // Retry Round #1: mic denied -> emits { correct: false, skipped: 'no_mic' }
    allowStartRecording = false;
    const recordBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('不看稿跟读录')
    )!;
    await act(async () => {
      recordBtn.click();
      await new Promise((r) => setTimeout(r, 15));
    });
    await act(async () => {
      (el.querySelector('[data-stage-next-drill-btn="true"]') as HTMLButtonElement).click();
    });

    // MUST NOT pass stage; MUST trigger Retry Round #2!
    expect(passedScores).toEqual([]);
    expect(el.querySelector('[data-stage-passed-summary="3"]')).toBeNull();
    expect(el.querySelector('[data-stage-retry-banner="true"]')?.textContent).toContain('#2');

    recSpy.mockRestore();
  });
});
