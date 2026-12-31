import { z } from 'zod';
import {
  AudioSpriteRefSchema,
  DialogueLineSchema,
  ScaffoldedDrillSchema,
  SlideHighlightSchema,
  TutorAudioPairSchema,
  type ScaffoldedDrill,
} from './curriculum';
import { ErrorTagSchema, SourceMetaSchema } from './pack';
import {
  V8ClinicAtomGroupSchema,
  V8MinimalPairItemSchema,
  V8RootMemberWordSchema,
} from './v8';

export const V10CoursePackKeySchema = z.enum([
  'l2_grammar_course',
  'l2_sound_spelling_course',
  'l2_morphology_paraphrase_course',
  'ielts_listening_course',
  'ielts_reading_course',
  'ielts_writing_course',
  'ielts_speaking_course',
]);
export type V10CoursePackKey = z.infer<typeof V10CoursePackKeySchema>;

export const OptionDiagnosisStrictSchema = z.object({
  optionIndex: z.number().int().nonnegative(),
  errorTag: ErrorTagSchema.optional(),
  diagnosisZh: z.string().min(6),
});
export type OptionDiagnosisStrict = z.infer<typeof OptionDiagnosisStrictSchema>;

export const DiagnosticQuickCheckStrictSchema = z.object({
  questionId: z.string().min(1),
  question: z.string().min(1),
  options: z.array(z.string().min(1)).min(3).max(4),
  correctIndex: z.number().int().nonnegative(),
  whyCorrectZh: z.string().min(10),
  distractorDiagnoses: z.array(OptionDiagnosisStrictSchema).min(2),
  speakText: z.string().optional(),
});
export type DiagnosticQuickCheckStrict = z.infer<typeof DiagnosticQuickCheckStrictSchema>;

export const WorkedExampleStepSchema = z.object({
  stepId: z.string().min(1),
  stepBadge: z.string().min(1),
  instructionZh: z.string().min(1),
  focusHighlights: z.array(SlideHighlightSchema).default([]),
  eliminatedDistractors: z
    .array(
      z.object({
        label: z.string().min(1),
        trapTypeZh: z.string().min(1),
        reasonZh: z.string().min(6),
      })
    )
    .default([]),
  stepQuickCheck: DiagnosticQuickCheckStrictSchema.optional(),
  takeawayRuleZh: z.string().optional(),
});
export type WorkedExampleStep = z.infer<typeof WorkedExampleStepSchema>;

export const WorkedExampleSpecSchema = z.object({
  exampleId: z.string().min(1),
  modality: z.enum(['reading', 'listening']).default('reading'),
  revealTranscriptAtStep: z.number().int().positive().optional(),
  title: z.string().min(1),
  questionTypeLabel: z.string().min(1),
  contextPassageOrTranscript: z.string().min(1),
  audioSpriteRef: AudioSpriteRefSchema.optional(),
  audioScript: z.array(DialogueLineSchema).optional(),
  speakText: z.string().optional(),
  questionStem: z.string().min(1),
  options: z.array(z.string().min(1)).optional(),
  answerSummaryZh: z.string().min(1),
  steps: z.array(WorkedExampleStepSchema).min(3).max(5),
});
export type WorkedExampleSpec = z.infer<typeof WorkedExampleSpecSchema>;

export const CritiqueSurgeryPointSchema = z.object({
  pointId: z.string().min(1),
  flawedSpan: z.string().min(1),
  occurrence: z.number().int().positive().default(1),
  criterionBadge: z.string().min(1),
  whyWeakZh: z.string().min(10),
  surgeryActionZh: z.string().min(6),
  upgradedSpan: z.string().min(1),
  upgradedOccurrence: z.number().int().positive().default(1),
});
export type CritiqueSurgeryPoint = z.infer<typeof CritiqueSurgeryPointSchema>;

export const BeforeAfterCritiqueSpecSchema = z.object({
  critiqueId: z.string().min(1),
  title: z.string().min(1),
  promptContextZh: z.string().min(1),
  beforeLabel: z.string().default('Band 5.5 典型中式原稿'),
  draftBefore: z.string().min(15),
  afterLabel: z.string().default('Band 7.0+ 手术升格稿'),
  draftAfter: z.string().min(15),
  speakTextAfter: z.string().optional(),
  surgeryPoints: z.array(CritiqueSurgeryPointSchema).min(2).max(5),
  reusableChunks: z
    .array(
      z.object({
        phrase: z.string().min(1),
        zh: z.string().min(1),
        exampleEn: z.string().min(8),
        exampleZh: z.string().optional(),
      })
    )
    .default([]),
});
export type BeforeAfterCritiqueSpec = z.infer<typeof BeforeAfterCritiqueSpecSchema>;

export const ConceptVariantQuestionStrictSchema = z.object({
  variantId: z.string().min(1),
  question: z.string().min(1),
  options: z.array(z.string().min(1)).min(3).max(4),
  correctIndex: z.number().int().nonnegative(),
  whyCorrectZh: z.string().min(10),
  distractorDiagnoses: z.array(OptionDiagnosisStrictSchema).min(2),
  speakText: z.string().optional(),
  exampleSentence: z.string().optional(),
  exampleZh: z.string().optional(),
});
export type ConceptVariantQuestionStrict = z.infer<typeof ConceptVariantQuestionStrictSchema>;

export const RemediationRouteStrictSchema = z.object({
  unitId: z.string().min(1),
  atomId: z.string().min(1).optional(),
  stageIndex: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]).optional(),
  sliceId: z.string().min(1).optional(),
  targetHash: z.string().min(1),
  labelZh: z.string().min(1).optional(),
});
export type RemediationRouteStrict = z.infer<typeof RemediationRouteStrictSchema>;

export const MasteryRuleDepositSchema = z.object({
  cardId: z.string().min(1),
  cardType: z.enum(['rule', 'root']).default('rule'),
  ruleTitleZh: z.string().min(1),
  coreFormula: z.string().min(1),
  pitfallSummaryZh: z.string().min(6),
  variants: z.array(ConceptVariantQuestionStrictSchema).min(3),
  remediationRoute: RemediationRouteStrictSchema,
});
export type MasteryRuleDeposit = z.infer<typeof MasteryRuleDepositSchema>;

export const MasteryReferenceTableSchema = z.object({
  tableId: z.string().min(1),
  toggleLabelZh: z.string().min(1),
  columns: z.array(z.string().min(1)).min(2).max(5),
  rows: z.array(z.array(z.string())).min(3),
});
export type MasteryReferenceTable = z.infer<typeof MasteryReferenceTableSchema>;

export const StageDrillEntrySchema = z.object({
  drillId: z.string().min(1),
  tierLabel: z.enum(['locate', 'discriminate', 'transform', 'transfer']).default('discriminate'),
  branchTag: z.string().min(1),
  audioSpriteRef: AudioSpriteRefSchema.optional(),
  errorTags: z.array(ErrorTagSchema).default([]),
  drill: ScaffoldedDrillSchema,
});
export type StageDrillEntry = z.infer<typeof StageDrillEntrySchema>;

export const ContrastivePairSchema = z.object({
  wrongSentence: z.string().min(1),
  wrongNoteZh: z.string().min(1),
  rightSentence: z.string().min(1),
  rightNoteZh: z.string().min(1),
  highlights: z.array(SlideHighlightSchema).default([]),
  speakRightText: z.string().optional(),
  audioCompare: TutorAudioPairSchema.optional(),
});
export type ContrastivePair = z.infer<typeof ContrastivePairSchema>;

export const MechanismSliceSchema = z.object({
  sliceId: z.string().min(1),
  branchTag: z.string().min(1),
  badge: z.string().min(1),
  headlineZh: z.string().min(1),
  explanationZh: z.string().min(10),
  formulaText: z.string().optional(),
  contrastivePair: ContrastivePairSchema.optional(),
  highlights: z.array(SlideHighlightSchema).default([]),
  microCheck: DiagnosticQuickCheckStrictSchema,
});
export type MechanismSlice = z.infer<typeof MechanismSliceSchema>;

export const Stage1HookSpecSchema = z.object({
  misconceptionHeadlineZh: z.string().min(1),
  scenarioContextZh: z.string().min(1),
  contrastivePair: ContrastivePairSchema,
  cognitiveInsightZh: z.string().min(10),
  entryQuickCheck: DiagnosticQuickCheckStrictSchema,
});
export type Stage1HookSpec = z.infer<typeof Stage1HookSpecSchema>;

export const Stage2MechanismSpecSchema = z.object({
  slices: z.array(MechanismSliceSchema).min(1).max(4),
  workedExample: WorkedExampleSpecSchema.optional(),
  beforeAfterCritique: BeforeAfterCritiqueSpecSchema.optional(),
  referenceTable: MasteryReferenceTableSchema.optional(),
});
export type Stage2MechanismSpec = z.infer<typeof Stage2MechanismSpecSchema>;

export const DeepPracticeBridgeSchema = z.object({
  labelZh: z.string().min(1),
  descriptionZh: z.string().min(1),
  targetHash: z.string().min(1),
  estimatedMinutes: z.number().int().positive().default(20),
});
export type DeepPracticeBridge = z.infer<typeof DeepPracticeBridgeSchema>;

export const Stage4TransferSpecSchema = z.object({
  transferDrills: z.array(StageDrillEntrySchema).min(1),
  fsrsDeposits: z.array(MasteryRuleDepositSchema).min(1),
  deepPracticeBridge: DeepPracticeBridgeSchema.optional(),
});
export type Stage4TransferSpec = z.infer<typeof Stage4TransferSpecSchema>;

function hasExactNthOccurrence(haystack: string, needle: string, occurrence: number): boolean {
  if (!needle || occurrence < 1) return false;
  let fromIdx = 0;
  let count = 0;
  while (fromIdx <= haystack.length - needle.length) {
    const found = haystack.indexOf(needle, fromIdx);
    if (found === -1) return false;
    count += 1;
    if (count === occurrence) return true;
    fromIdx = found + needle.length;
  }
  return false;
}

function validateMcqChoiceInvariants(
  ctx: z.RefinementCtx,
  pathPrefix: (string | number)[],
  options: readonly string[],
  correctIndex: number,
  distractorDiagnoses: ReadonlyArray<{ optionIndex: number; diagnosisZh: string }>
): void {
  if (correctIndex < 0 || correctIndex >= options.length) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: [...pathPrefix, 'correctIndex'],
      message: `correctIndex (${correctIndex}) out of bounds for options.length (${options.length})`,
    });
    return;
  }
  const seen = new Set<number>();
  for (let i = 0; i < distractorDiagnoses.length; i++) {
    const d = distractorDiagnoses[i];
    if (d.optionIndex < 0 || d.optionIndex >= options.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: [...pathPrefix, 'distractorDiagnoses', i, 'optionIndex'],
        message: `distractorDiagnoses[${i}].optionIndex (${d.optionIndex}) out of bounds`,
      });
    } else if (d.optionIndex === correctIndex) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: [...pathPrefix, 'distractorDiagnoses', i, 'optionIndex'],
        message: `distractorDiagnoses[${i}].optionIndex must not equal correctIndex (${correctIndex})`,
      });
    } else if (seen.has(d.optionIndex)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: [...pathPrefix, 'distractorDiagnoses', i, 'optionIndex'],
        message: `duplicate distractorDiagnoses optionIndex (${d.optionIndex})`,
      });
    } else {
      seen.add(d.optionIndex);
    }
    if ((d.diagnosisZh || '').trim().length < 6) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: [...pathPrefix, 'distractorDiagnoses', i, 'diagnosisZh'],
        message: 'diagnosisZh must be at least 6 characters',
      });
    }
  }
  for (let idx = 0; idx < options.length; idx++) {
    if (idx !== correctIndex && !seen.has(idx)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: [...pathPrefix, 'distractorDiagnoses'],
        message: `missing distractorDiagnosis for wrong optionIndex ${idx}`,
      });
    }
  }
}

function validateStageDrillInvariants(
  ctx: z.RefinementCtx,
  pathPrefix: (string | number)[],
  drill: ScaffoldedDrill
): void {
  if (drill.kind === 'mcq_single') {
    drill.questions.forEach((q, qi) => {
      validateMcqChoiceInvariants(
        ctx,
        [...pathPrefix, 'drill', 'questions', qi],
        q.options,
        q.correctIndex,
        q.distractorDiagnoses || []
      );
    });
  } else if (drill.kind === 'spot_and_fix') {
    if (drill.flawedSegmentIndex < 0 || drill.flawedSegmentIndex >= drill.segments.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: [...pathPrefix, 'drill', 'flawedSegmentIndex'],
        message: `flawedSegmentIndex (${drill.flawedSegmentIndex}) out of bounds for segments.length (${drill.segments.length})`,
      });
    }
    if (drill.fixMode === 'choice') {
      const opts = drill.fixOptions || [];
      if (opts.length < 3 || opts.length > 4) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [...pathPrefix, 'drill', 'fixOptions'],
          message: 'spot_and_fix in choice mode requires 3..4 fixOptions',
        });
      } else if (typeof drill.correctFixIndex !== 'number') {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [...pathPrefix, 'drill', 'correctFixIndex'],
          message: 'spot_and_fix in choice mode requires correctFixIndex',
        });
      } else {
        validateMcqChoiceInvariants(
          ctx,
          [...pathPrefix, 'drill'],
          opts,
          drill.correctFixIndex,
          drill.distractorDiagnoses || []
        );
      }
    } else if (drill.fixMode === 'input') {
      if (!drill.acceptedFixes || drill.acceptedFixes.length < 1) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [...pathPrefix, 'drill', 'acceptedFixes'],
          message: 'spot_and_fix in input mode requires at least 1 acceptedFixes entry',
        });
      }
    }
  }
}

export const MasteryUnitBaseSchema = z.object({
  unitId: z.string().min(1),
  atomId: z.string().min(1),
  domain: z.enum(['clinic', 'vocab']),
  courseGroup: V8ClinicAtomGroupSchema,
  trackScope: z.enum(['l2_shared', 'ielts']),
  order: z.number().int().positive(),
  code: z.string().min(1).optional(),
  titleZh: z.string().min(1),
  subtitleZh: z.string().min(1),
  estimatedMinutes: z.number().int().min(10).max(35).default(20),
  passThresholdPct: z.number().int().min(60).max(100).default(80),
  catExemptDim: z.enum(['vocab', 'grammar', 'listening', 'logic']).optional(),
  catExemptMinCefr: z.number().int().min(1).max(4).optional(),
  legacyAliases: z.array(z.string()).default([]),
  stage1Hook: Stage1HookSpecSchema,
  stage2Mechanism: Stage2MechanismSpecSchema,
  stage3Drills: z.array(StageDrillEntrySchema).min(3),
  stage4Transfer: Stage4TransferSpecSchema,
  referenceTable: MasteryReferenceTableSchema.optional(),
  source: SourceMetaSchema,
});

export const MasteryUnitSchema = MasteryUnitBaseSchema.superRefine((unit, ctx) => {
  validateMcqChoiceInvariants(
    ctx,
    ['stage1Hook', 'entryQuickCheck'],
    unit.stage1Hook.entryQuickCheck.options,
    unit.stage1Hook.entryQuickCheck.correctIndex,
    unit.stage1Hook.entryQuickCheck.distractorDiagnoses
  );

  unit.stage2Mechanism.slices.forEach((sl, si) => {
    validateMcqChoiceInvariants(
      ctx,
      ['stage2Mechanism', 'slices', si, 'microCheck'],
      sl.microCheck.options,
      sl.microCheck.correctIndex,
      sl.microCheck.distractorDiagnoses
    );
  });

  if (unit.stage2Mechanism.workedExample) {
    const we = unit.stage2Mechanism.workedExample;
    if (
      we.revealTranscriptAtStep !== undefined &&
      we.revealTranscriptAtStep > we.steps.length
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['stage2Mechanism', 'workedExample', 'revealTranscriptAtStep'],
        message: `revealTranscriptAtStep (${we.revealTranscriptAtStep}) exceeds steps.length (${we.steps.length})`,
      });
    }
    const combinedText = `${we.contextPassageOrTranscript}\n${we.questionStem}`;
    we.steps.forEach((step, sti) => {
      step.focusHighlights.forEach((hl, hi) => {
        if (!hl.text || !combinedText.includes(hl.text)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['stage2Mechanism', 'workedExample', 'steps', sti, 'focusHighlights', hi, 'text'],
            message: `focusHighlights.text "${hl.text}" not found in workedExample passage/stem`,
          });
        }
      });
      if (step.stepQuickCheck) {
        validateMcqChoiceInvariants(
          ctx,
          ['stage2Mechanism', 'workedExample', 'steps', sti, 'stepQuickCheck'],
          step.stepQuickCheck.options,
          step.stepQuickCheck.correctIndex,
          step.stepQuickCheck.distractorDiagnoses
        );
      }
    });
  }

  if (unit.stage2Mechanism.beforeAfterCritique) {
    const bac = unit.stage2Mechanism.beforeAfterCritique;
    bac.surgeryPoints.forEach((pt, pi) => {
      if (!hasExactNthOccurrence(bac.draftBefore, pt.flawedSpan, pt.occurrence)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['stage2Mechanism', 'beforeAfterCritique', 'surgeryPoints', pi, 'flawedSpan'],
          message: `flawedSpan "${pt.flawedSpan}" (occurrence=${pt.occurrence}) not found in draftBefore`,
        });
      }
      if (!hasExactNthOccurrence(bac.draftAfter, pt.upgradedSpan, pt.upgradedOccurrence)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['stage2Mechanism', 'beforeAfterCritique', 'surgeryPoints', pi, 'upgradedSpan'],
          message: `upgradedSpan "${pt.upgradedSpan}" (upgradedOccurrence=${pt.upgradedOccurrence}) not found in draftAfter`,
        });
      }
    });
  }

  unit.stage3Drills.forEach((entry, di) => {
    validateStageDrillInvariants(ctx, ['stage3Drills', di], entry.drill);
  });

  unit.stage4Transfer.transferDrills.forEach((entry, di) => {
    validateStageDrillInvariants(ctx, ['stage4Transfer', 'transferDrills', di], entry.drill);
  });

  unit.stage4Transfer.fsrsDeposits.forEach((dep, depIdx) => {
    dep.variants.forEach((v, vi) => {
      validateMcqChoiceInvariants(
        ctx,
        ['stage4Transfer', 'fsrsDeposits', depIdx, 'variants', vi],
        v.options,
        v.correctIndex,
        v.distractorDiagnoses
      );
    });
  });
});
export type MasteryUnit = z.infer<typeof MasteryUnitSchema>;

export const V10RootFamilyPracticeBaseSchema = z.object({
  rootId: z.string().min(1),
  atomId: z.string().min(1),
  root: z.string().min(1),
  originLang: z.enum(['Latin', 'Greek']),
  coreMeaningZh: z.string().min(1),
  affixMatrixNoteZh: z.string().min(15),
  members: z.array(V8RootMemberWordSchema).min(6),
  tieredDrills: z.array(StageDrillEntrySchema).min(6).max(8),
  fsrsDeposit: MasteryRuleDepositSchema,
  passThresholdPct: z.number().int().min(60).max(100).default(80),
  source: SourceMetaSchema,
});

export const V10RootFamilyPracticeSchema = V10RootFamilyPracticeBaseSchema.superRefine(
  (fam, ctx) => {
    fam.tieredDrills.forEach((entry, di) => {
      validateStageDrillInvariants(ctx, ['tieredDrills', di], entry.drill);
    });
    fam.fsrsDeposit.variants.forEach((v, vi) => {
      validateMcqChoiceInvariants(
        ctx,
        ['fsrsDeposit', 'variants', vi],
        v.options,
        v.correctIndex,
        v.distractorDiagnoses
      );
    });
  }
);
export type V10RootFamilyPractice = z.infer<typeof V10RootFamilyPracticeSchema>;

export const V10MinimalPairGroupSchema = z.object({
  groupId: z.string().min(1),
  atomId: z.string().min(1).optional(),
  title: z.string().min(1),
  contrastLabel: z.string().min(1),
  tip: z.string().default(''),
  spriteStageId: z.string().default('v8'),
  spriteLessonId: z.string().default('clinic_minimal_pairs'),
  audioType: z.enum(['synthetic', 'human']).default('synthetic'),
  items: z.array(V8MinimalPairItemSchema).min(6),
  source: SourceMetaSchema,
});
export type V10MinimalPairGroup = z.infer<typeof V10MinimalPairGroupSchema>;

export const V10ChunkPitfallAnnotationSchema = z.object({
  chunkId: z.string().min(1),
  phrase: z.string().min(1),
  pitfallWrong: z.string().min(1),
  pitfallTipZh: z.string().min(6),
  source: SourceMetaSchema.optional(),
});
export type V10ChunkPitfallAnnotation = z.infer<typeof V10ChunkPitfallAnnotationSchema>;

export const V10ImmersionGrammarAnchorSchema = z.object({
  articleId: z.string().min(1),
  sentenceIndex: z.number().int().nonnegative(),
  sentenceExcerpt: z.string().min(1),
  grammarUnitId: z.string().regex(/^G(?:0[1-9]|1[0-4])$/),
  anchorNoteZh: z.string().min(6),
});
export type V10ImmersionGrammarAnchor = z.infer<typeof V10ImmersionGrammarAnchorSchema>;

export const V10CourseCatalogEntrySchema = z.object({
  unitId: z.string().min(1),
  atomId: z.string().min(1),
  packKey: V10CoursePackKeySchema,
  domain: z.enum(['clinic', 'vocab']).default('clinic'),
  courseGroup: V8ClinicAtomGroupSchema.default('ielts_strategy_course'),
  trackScope: z.enum(['l2_shared', 'ielts']).default('ielts'),
  order: z.number().int().positive(),
  titleZh: z.string().min(1),
  subtitleZh: z.string().default(''),
  estimatedMinutes: z.number().int().min(10).max(35).default(20),
  stageLabelsZh: z
    .tuple([
      z.string().min(1),
      z.string().min(1),
      z.string().min(1),
      z.string().min(1),
    ])
    .default(['破冰感知', '核心机制', '梯度排雷', '迁移通关']),
  targetHash: z.string().min(1),
  catExemptDim: z.enum(['vocab', 'grammar', 'listening', 'logic']).optional(),
  catExemptMinCefr: z.number().int().min(1).max(4).optional(),
  legacyAliases: z.array(z.string()).default([]),
});
export type V10CourseCatalogEntry = z.infer<typeof V10CourseCatalogEntrySchema>;

export const V10CourseCatalogIndexSchema = z.object({
  packId: z.string().min(1),
  version: z.string().min(1),
  totalL2Units: z.number().int().nonnegative(),
  totalIeltsUnits: z.number().int().nonnegative(),
  entries: z.array(V10CourseCatalogEntrySchema),
  legacyAliasMap: z.record(z.string(), z.string()).default({}),
  source: SourceMetaSchema,
});
export type V10CourseCatalogIndex = z.infer<typeof V10CourseCatalogIndexSchema>;

export const V10MasteryCoursePackSchema = z.object({
  packId: z.string().min(1),
  packKey: V10CoursePackKeySchema,
  version: z.string().min(1),
  totalUnits: z.number().int().nonnegative(),
  units: z.array(MasteryUnitSchema),
  minimalPairGroups: z.array(V10MinimalPairGroupSchema).optional(),
  rootFamilies: z.array(V10RootFamilyPracticeSchema).optional(),
  chunkPitfallAnnotations: z.array(V10ChunkPitfallAnnotationSchema).optional(),
  immersionGrammarAnchors: z.array(V10ImmersionGrammarAnchorSchema).optional(),
  source: SourceMetaSchema,
});
export type V10MasteryCoursePack = z.infer<typeof V10MasteryCoursePackSchema>;

export function parseV10MasteryCoursePack(raw: unknown): V10MasteryCoursePack {
  return V10MasteryCoursePackSchema.parse(raw);
}

export function parseV10CourseCatalogIndex(raw: unknown): V10CourseCatalogIndex {
  return V10CourseCatalogIndexSchema.parse(raw);
}
