import { z } from 'zod';
import {
  LessonSlideSchema,
  PlacementQuestionSchema,
  ScaffoldedDrillSchema,
  SlideTutorGuideSchema,
  StageZeroGuideSchema,
  ParaphraseUnitSchema,
  LongSentenceEntrySchema,
  type AssessmentDimension,
  type CefrLevelNum,
  type EstimatedBandV7,
} from './curriculum';
import { SourceMetaSchema } from './pack';

// ==================== V8 Global Target & Learner Core ====================
export const TargetLevelV8Schema = z.enum(['rehab_55', 'ielts_65_70', 'mastery_75_plus']);
export type TargetLevelV8 = z.infer<typeof TargetLevelV8Schema>;

export const DailyMinutesV8Schema = z.union([
  z.literal(15),
  z.literal(30),
  z.literal(60),
  z.literal(90),
]);
export type DailyMinutesV8 = z.infer<typeof DailyMinutesV8Schema>;

export const AtomDomainSchema = z.enum(['vocab', 'clinic', 'immersion']);
export type AtomDomain = z.infer<typeof AtomDomainSchema>;

export const AtomStatusSchema = z.enum(['not_started', 'in_progress', 'mastered', 'exempt_by_cat']);
export type AtomStatus = z.infer<typeof AtomStatusSchema>;

/**
 * ADR-07: Zero redundant `diagnosticWeakWeight` persisted column;
 * weak weights are computed in real time from `mistakeLedger(*atomIds)` with 7-day decay.
 */
export const AtomProgressRecordSchema = z.object({
  atomId: z.string().min(1),
  domain: AtomDomainSchema,
  status: AtomStatusSchema,
  masteryScore: z.number().min(0).max(100),
  attempts: z.number().int().nonnegative(),
  lastPracticedAt: z.number(),
  cooldownUntil: z.number().optional(),
});
export type AtomProgressRecord = z.infer<typeof AtomProgressRecordSchema>;

export const VocabScreeningRecordSchema = z.object({
  itemId: z.string().min(1),
  tier: z.enum(['rehab', 'core', 'mastery']),
  decision: z.enum(['known', 'forgot']),
  updatedAt: z.number(),
});
export type VocabScreeningRecord = z.infer<typeof VocabScreeningRecordSchema>;

/**
 * ADR-08: Strict FSRS cardType prefix isolation (`vocab:|spell:|colloc:|root:|rule:|sentence:`).
 */
export const FsrsCardTypeV8Schema = z.enum([
  'vocab',
  'spell',
  'colloc',
  'root',
  'rule',
  'sentence',
]);
export type FsrsCardTypeV8 = z.infer<typeof FsrsCardTypeV8Schema>;

export const FsrsCardEncounterSchema = z.object({
  sourceLabel: z.string().min(1),
  sentence: z.string().min(1),
  addedAt: z.number(),
});
export type FsrsCardEncounter = z.infer<typeof FsrsCardEncounterSchema>;

export interface CatProfileV8 {
  assessedAt: number;
  mode: 'cat_assessed' | 'direct_start';
  dimLevels: Record<AssessmentDimension, CefrLevelNum>;
  dimScores: Record<AssessmentDimension, number>;
  estimatedBand: EstimatedBandV7;
  weakestDimension: AssessmentDimension;
  exemptedAtomIds: string[];
}

// ==================== V8 Static Pack Schemas ====================
export const V8TopicTagEntrySchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  en: z.string().default(''),
});
export type V8TopicTagEntry = z.infer<typeof V8TopicTagEntrySchema>;

export const V8ClinicAtomRegistryEntrySchema = z.object({
  atomId: z.string().min(1),
  domain: AtomDomainSchema,
  group: z.enum([
    'spelling_redline',
    'syntax_tree',
    'output_redline',
    'phonetics_clinic',
    'root_family',
    'paraphrase_bank',
  ]),
  title: z.string().min(1),
  catExemptDim: z.enum(['vocab', 'grammar', 'listening', 'logic']).optional(),
  catExemptMinCefr: z.number().int().min(1).max(4).optional(),
});
export type V8ClinicAtomRegistryEntry = z.infer<typeof V8ClinicAtomRegistryEntrySchema>;

export const V8ManifestSchema = z.object({
  packId: z.string().min(1),
  schemaVersion: z.literal(8),
  version: z.string().min(1),
  contentVersions: z.record(z.string(), z.string()),
  topicTags: z.array(V8TopicTagEntrySchema).default([]),
  clinicAtomRegistry: z.array(V8ClinicAtomRegistryEntrySchema).default([]),
  stats: z.record(z.string(), z.unknown()).optional(),
  source: SourceMetaSchema.optional(),
});
export type V8Manifest = z.infer<typeof V8ManifestSchema>;

export const V8CatPlacementPackSchema = z.object({
  packId: z.string().min(1),
  version: z.string().min(1),
  totalQuestions: z.number().int().positive(),
  questions: z.array(PlacementQuestionSchema).min(12),
  source: SourceMetaSchema.optional(),
});
export type V8CatPlacementPack = z.infer<typeof V8CatPlacementPackSchema>;

export const V8GuideCardSchema = z.object({
  guideId: z.string().min(1),
  sourceLessonId: z.string().min(1),
  sourceLessonTitle: z.string().min(1),
  order: z.number().int().nonnegative(),
  badge: z.string(),
  headline: z.string(),
  explanation: z.string(),
  visualExample: LessonSlideSchema.shape.visualExample,
  quickCheck: LessonSlideSchema.shape.quickCheck,
  tutorGuide: SlideTutorGuideSchema.optional(),
  placement: z.enum(['phonetics', 'syntax_spine']).optional(),
  spineOrder: z.number().int().positive().optional(),
  spineAtomId: z.string().min(1).optional(),
  linkedCategory: z.string().min(1).optional(),
  linkedBuilderGroupId: z.string().min(1).optional(),
  source: SourceMetaSchema.optional(),
});
export type V8GuideCard = z.infer<typeof V8GuideCardSchema>;

export const V8IeltsGuidesPackSchema = z.object({
  packId: z.string().min(1),
  version: z.string().min(1),
  stageZeroGuide: StageZeroGuideSchema,
  skillGuides: z.object({
    listening: z.array(V8GuideCardSchema),
    reading: z.array(V8GuideCardSchema),
    writing: z.array(V8GuideCardSchema),
    speaking: z.array(V8GuideCardSchema),
  }),
  foundationGrammarGuides: z.array(V8GuideCardSchema).default([]),
  source: SourceMetaSchema.optional(),
});
export type V8IeltsGuidesPack = z.infer<typeof V8IeltsGuidesPackSchema>;

export const V8FoundationSpinePackSchema = z.object({
  packId: z.string().min(1),
  version: z.string().min(1),
  totalCards: z.number().int().nonnegative().optional(),
  cards: z.array(V8GuideCardSchema),
  source: SourceMetaSchema.optional(),
});
export type V8FoundationSpinePack = z.infer<typeof V8FoundationSpinePackSchema>;

export const V8IeltsDrillEntrySchema = z.object({
  drillId: z.string().min(1),
  skill: z.enum(['listening', 'reading', 'writing', 'speaking']),
  sourceLessonId: z.string().min(1),
  sourceStageId: z.string().min(1),
  sourceDrillIndex: z.number().int().nonnegative(),
  lessonTitle: z.string().min(1),
  kind: z.string().min(1),
  drill: ScaffoldedDrillSchema,
});
export type V8IeltsDrillEntry = z.infer<typeof V8IeltsDrillEntrySchema>;

export const V8IeltsDrillsPackSchema = z.object({
  packId: z.string().min(1),
  version: z.string().min(1),
  stats: z.record(z.string(), z.number()).optional(),
  drills: z.object({
    listening: z.array(V8IeltsDrillEntrySchema),
    reading: z.array(V8IeltsDrillEntrySchema),
    writing: z.array(V8IeltsDrillEntrySchema),
    speaking: z.array(V8IeltsDrillEntrySchema),
  }),
  source: SourceMetaSchema.optional(),
});
export type V8IeltsDrillsPack = z.infer<typeof V8IeltsDrillsPackSchema>;

export const V8ParaphraseBankSchema = z.object({
  packId: z.string().min(1),
  version: z.string().min(1),
  totalPairs: z.number().int().nonnegative(),
  units: z.array(ParaphraseUnitSchema),
  source: SourceMetaSchema.optional(),
});
export type V8ParaphraseBank = z.infer<typeof V8ParaphraseBankSchema>;

export const V8SentenceLevelMetaSchema = z.object({
  level: z.number().int().min(1).max(6),
  atomId: z.string().min(1),
  category: z.string().min(1),
  title: z.string().min(1),
  sentenceCount: z.number().int().nonnegative(),
});
export type V8SentenceLevelMeta = z.infer<typeof V8SentenceLevelMetaSchema>;

export const V8Sentences100PackSchema = z.object({
  packId: z.string().min(1),
  version: z.string().min(1),
  levels: z.array(V8SentenceLevelMetaSchema).default([]),
  sentences: z.array(
    LongSentenceEntrySchema.extend({
      syntaxLevel: z.number().int().min(1).max(6).optional(),
      atomId: z.string().optional(),
      syntaxLevelLabel: z.string().optional(),
    })
  ),
  source: SourceMetaSchema.optional(),
});
export type V8Sentences100Pack = z.infer<typeof V8Sentences100PackSchema>;

export const ClinicConsolidationRuleSchema = z.object({
  ruleIdx: z.number().int().positive(),
  headline: z.string().min(1),
  question: z.string().min(1),
  options: z.array(z.string().min(1)).min(2),
  correctIndex: z.number().int().nonnegative(),
  why: z.string().min(1),
});
export type ClinicConsolidationRule = z.infer<typeof ClinicConsolidationRuleSchema>;

export const ClinicDiagramSchema = z.object({
  headline: z.string().min(1),
  wrongExample: z.string().min(1),
  rightExample: z.string().min(1),
  explanation: z.string().min(1),
  staticGuide: z
    .object({
      plainAnalogy: z.string().optional(),
      stepByStep: z.array(z.string()).optional(),
      commonQuestions: z.array(z.object({ q: z.string(), a: z.string() })).optional(),
    })
    .optional(),
});
export type ClinicDiagram = z.infer<typeof ClinicDiagramSchema>;

export const ClinicSpellingUnitSchema = z.object({
  atomId: z.string().min(1),
  domain: z.literal('clinic'),
  group: z.literal('spelling_redline'),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  rules: z.array(z.string().min(1)).min(1),
  catExemptDim: z.enum(['vocab', 'grammar', 'listening', 'logic']).optional(),
  catExemptMinCefr: z.number().int().min(1).max(4).optional(),
  diagram: ClinicDiagramSchema,
  consolidationRules: z.array(ClinicConsolidationRuleSchema).min(1),
  itemIds: z.array(z.string().min(1)).min(1),
  itemCount: z.number().int().positive(),
  source: SourceMetaSchema.optional(),
});
export type ClinicSpellingUnit = z.infer<typeof ClinicSpellingUnitSchema>;

export const V8ClinicSpellingPackSchema = z.object({
  packId: z.string().min(1),
  version: z.string().min(1),
  totalUnits: z.number().int().positive(),
  units: z.array(ClinicSpellingUnitSchema).min(1),
  source: SourceMetaSchema.optional(),
});
export type V8ClinicSpellingPack = z.infer<typeof V8ClinicSpellingPackSchema>;

export const ClinicChoiceQuestionSchema = z.object({
  questionId: z.string().min(1),
  prompt: z.string().min(1),
  sentence: z.string().optional(),
  hint: z.string().optional(),
  options: z.array(z.string().min(1)).min(2),
  correctIndex: z.number().int().nonnegative(),
  explanation: z.string().min(1),
});
export type ClinicChoiceQuestion = z.infer<typeof ClinicChoiceQuestionSchema>;

export const ClinicOutputCardSchema = z.object({
  atomId: z.string().min(1),
  domain: z.literal('clinic'),
  group: z.literal('output_redline'),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  catExemptDim: z.enum(['vocab', 'grammar', 'listening', 'logic']).optional(),
  catExemptMinCefr: z.number().int().min(1).max(4).optional(),
  diagram: ClinicDiagramSchema,
  irregularVerbTable: z
    .array(z.object({ base: z.string(), past: z.string(), pp: z.string(), zh: z.string() }))
    .optional(),
  questions: z.array(ClinicChoiceQuestionSchema).min(4),
  consolidationRules: z.array(ClinicConsolidationRuleSchema).min(1),
  source: SourceMetaSchema.optional(),
});
export type ClinicOutputCard = z.infer<typeof ClinicOutputCardSchema>;

export const V8ClinicOutputCardsPackSchema = z.object({
  packId: z.string().min(1),
  version: z.string().min(1),
  totalCards: z.number().int().positive(),
  cards: z.array(ClinicOutputCardSchema).min(1),
  source: SourceMetaSchema.optional(),
});
export type V8ClinicOutputCardsPack = z.infer<typeof V8ClinicOutputCardsPackSchema>;

export const RootLookupFamilyMetaSchema = z.object({
  root: z.string().min(1),
  meaningZh: z.string().min(1),
  siblings: z.array(z.string().min(1)).max(6),
});
export type RootLookupFamilyMeta = z.infer<typeof RootLookupFamilyMetaSchema>;

export const RootLookupEntrySchema = z.object({
  rootId: z.string().min(1),
  root: z.string().min(1),
  meaningZh: z.string().min(1),
  formula: z.string().min(1),
  siblings: z.array(z.string().min(1)).max(5),
});
export type RootLookupEntry = z.infer<typeof RootLookupEntrySchema>;

export const V8RootLookupIndexSchema = z.object({
  packId: z.string().min(1),
  version: z.string().min(1),
  families: z.record(z.string(), RootLookupFamilyMetaSchema),
  entries: z.record(z.string(), z.tuple([z.string().min(1), z.string().min(1)])),
  source: SourceMetaSchema.optional(),
});
export type V8RootLookupIndex = z.infer<typeof V8RootLookupIndexSchema>;

export const RootFamilyDrillSchema = z.object({
  atomId: z.string().min(1),
  rootId: z.string().min(1),
  root: z.string().min(1),
  originLang: z.enum(['Latin', 'Greek']),
  coreMeaningZh: z.string().min(1),
  title: z.string().min(1),
  overviewZh: z.string().min(1),
  members: z.array(
    z.object({
      word: z.string().min(1),
      formula: z.string().min(1),
      pos: z.string().min(1),
      zh: z.string().min(1),
      exampleEn: z.string().optional(),
    })
  ),
  drills: z.array(ClinicChoiceQuestionSchema).min(1),
  consolidationRule: ClinicConsolidationRuleSchema,
  source: SourceMetaSchema.optional(),
});
export type RootFamilyDrill = z.infer<typeof RootFamilyDrillSchema>;

export const V8RootsDrillsPackSchema = z.object({
  packId: z.string().min(1),
  version: z.string().min(1),
  totalFamilies: z.number().int().positive(),
  totalMembers: z.number().int().positive(),
  families: z.array(RootFamilyDrillSchema).min(1),
  source: SourceMetaSchema.optional(),
});
export type V8RootsDrillsPack = z.infer<typeof V8RootsDrillsPackSchema>;

// ==================== V8.1 English Time Machine Snapshots ====================
export const TimeMachineMetricsSchema = z.object({
  wordCount: z.number().int().nonnegative(),
  uniqueWords: z.number().int().nonnegative(),
  ttr: z.number().min(0).max(1),
  rootTtr: z.number().nonnegative(),
  sentenceCount: z.number().int().nonnegative(),
  avgSentenceLength: z.number().nonnegative(),
  b2c1WordCount: z.number().int().nonnegative(),
  b2c1Ratio: z.number().min(0).max(1),
  targetCollocHits: z.number().int().nonnegative(),
  matchedCollocs: z.array(z.string()).default([]),
  wpm: z.number().nullable().default(null),
  fillerTotal: z.number().int().nonnegative().default(0),
  fillerRatePer100Words: z.number().nonnegative().default(0),
});
export type TimeMachineMetrics = z.infer<typeof TimeMachineMetricsSchema>;

export const TimeMachineSnapshotRecordSchema = z.object({
  snapshotId: z.string().min(1),
  mode: z.enum(['writing', 'speaking']),
  promptId: z.string().min(1),
  promptTitle: z.string().min(1),
  topicTag: z.string().optional(),
  createdAt: z.number(),
  durationSec: z.number().int().nonnegative(),
  rawText: z.string(),
  audioTakeId: z.string().optional(),
  metrics: TimeMachineMetricsSchema,
});
export type TimeMachineSnapshotRecord = z.infer<typeof TimeMachineSnapshotRecordSchema>;

// ==================== V8.1 Graded Academic Reading Pack ====================
export const V8GradedReadingParagraphSchema = z.object({
  label: z.string().min(1),
  text: z.string().min(1),
});
export type V8GradedReadingParagraph = z.infer<typeof V8GradedReadingParagraphSchema>;

export const V8GradedReadingHeadingSchema = z.object({
  headingId: z.string().min(1),
  text: z.string().min(1),
});
export type V8GradedReadingHeading = z.infer<typeof V8GradedReadingHeadingSchema>;

export const V8GradedReadingQuestionSchema = z.object({
  questionId: z.string().min(1),
  qType: z.enum(['tfng', 'gap_completion', 'mcq', 'matching_heading']),
  prompt: z.string().min(1),
  paragraphRef: z.string().optional(),
  wordLimit: z.number().int().positive().optional(),
  options: z.array(z.string().min(1)).optional(),
  answer: z.string().min(1),
  evidenceParagraph: z.string().min(1),
  evidenceQuote: z.string().min(1),
  errorTag: z.enum([
    'tfng_overinference',
    'absolute_modifier',
    'subject_reversal',
    'synonym_paraphrase',
    'reading_anchor_miss',
  ]),
  explanationZh: z.string().min(1),
  tutorGuide: z.object({
    plainAnalogy: z.string().optional(),
    stepByStep: z.array(z.string()).default([]),
    commonQuestions: z
      .array(z.object({ q: z.string(), a: z.string() }))
      .default([]),
  }),
});
export type V8GradedReadingQuestion = z.infer<typeof V8GradedReadingQuestionSchema>;

export const V8GradedReadingPassageSchema = z.object({
  passageId: z.string().min(1),
  tier: z.enum(['medium_450', 'full_800']),
  topicTag: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  recommendedMinutes: z.number().int().positive(),
  wordCount: z.number().int().positive(),
  paragraphs: z.array(V8GradedReadingParagraphSchema).min(3),
  headingsBank: z.array(V8GradedReadingHeadingSchema).optional(),
  questions: z.array(V8GradedReadingQuestionSchema).min(5),
  source: SourceMetaSchema.optional(),
});
export type V8GradedReadingPassage = z.infer<typeof V8GradedReadingPassageSchema>;

export const V8GradedReadingPackSchema = z.object({
  packId: z.string().min(1),
  version: z.string().min(1),
  totalPassages: z.number().int().positive(),
  mediumCount: z.number().int().nonnegative(),
  fullCount: z.number().int().nonnegative(),
  totalQuestions: z.number().int().positive(),
  passages: z.array(V8GradedReadingPassageSchema).min(1),
  source: SourceMetaSchema.optional(),
});
export type V8GradedReadingPack = z.infer<typeof V8GradedReadingPackSchema>;

// ==================== V8.2 Phonetics Depth & Stress Quick-Reference Pack ====================
export const V8MinimalPairItemSchema = z.object({
  wordA: z.string().min(1),
  ipaA: z.string().min(1),
  zhA: z.string().default(''),
  wordB: z.string().min(1),
  ipaB: z.string().min(1),
  zhB: z.string().default(''),
  targetSide: z.union([z.literal(0), z.literal(1)]),
});
export type V8MinimalPairItem = z.infer<typeof V8MinimalPairItemSchema>;

export const V8MinimalPairGroupSchema = z.object({
  groupId: z.string().min(1),
  title: z.string().min(1),
  contrastLabel: z.string().min(1),
  tip: z.string().default(''),
  audioType: z.enum(['synthetic', 'human']).default('synthetic'),
  items: z.array(V8MinimalPairItemSchema).min(3),
});
export type V8MinimalPairGroup = z.infer<typeof V8MinimalPairGroupSchema>;

export const V8StressExampleSchema = z.object({
  leftLabel: z.string().min(1),
  leftWord: z.string().min(1),
  leftIpa: z.string().min(1),
  rightLabel: z.string().min(1),
  rightWord: z.string().min(1),
  rightIpa: z.string().min(1),
  noteZh: z.string().min(1),
});
export type V8StressExample = z.infer<typeof V8StressExampleSchema>;

export const V8StressRuleCardSchema = z.object({
  cardId: z.string().min(1),
  title: z.string().min(1),
  ruleSummary: z.string().min(1),
  examTip: z.string().min(1),
  examples: z.array(V8StressExampleSchema).min(2),
});
export type V8StressRuleCard = z.infer<typeof V8StressRuleCardSchema>;

export const V8ClinicPhoneticsPackSchema = z.object({
  packId: z.string().min(1),
  version: z.string().min(1),
  atomId: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  totalGroups: z.number().int().positive(),
  totalPairs: z.number().int().positive(),
  totalStressCards: z.number().int().positive(),
  spriteLessonId: z.string().default('clinic_minimal_pairs'),
  spriteStageId: z.string().default('v8'),
  groups: z.array(V8MinimalPairGroupSchema).min(12),
  stressCards: z.array(V8StressRuleCardSchema).min(4),
  source: SourceMetaSchema.optional(),
});
export type V8ClinicPhoneticsPack = z.infer<typeof V8ClinicPhoneticsPackSchema>;

// ==================== V8.2 Academic Listening Part 3/4 Pack ====================
export const V8AcademicListeningSpeakerSchema = z.object({
  id: z.string().min(1),
  role: z.string().min(1),
  accent: z.string().default('UK'),
  voice: z.string().optional(),
});
export type V8AcademicListeningSpeaker = z.infer<typeof V8AcademicListeningSpeakerSchema>;

export const V8AcademicListeningTurnSchema = z.object({
  turnId: z.string().min(1),
  speaker: z.string().min(1),
  text: z.string().min(1),
});
export type V8AcademicListeningTurn = z.infer<typeof V8AcademicListeningTurnSchema>;

export const V8AcademicListeningQuestionSchema = z.object({
  questionId: z.string().min(1),
  qType: z.enum(['mcq', 'gap_completion']),
  prompt: z.string().min(1),
  wordLimit: z.number().int().positive().optional(),
  options: z.array(z.string().min(1)).optional(),
  answer: z.string().min(1),
  evidenceTurnIndex: z.number().int().nonnegative(),
  evidenceQuote: z.string().min(1),
  distractorNoteZh: z.string().min(1),
  errorTag: z.enum([
    'listening_distractor',
    'listening_wordlimit',
    'plural_omission',
    'double_consonant',
    'silent_letter',
    'synonym_paraphrase',
  ]),
  explanationZh: z.string().min(1),
  tutorGuide: z.object({
    plainAnalogy: z.string().optional(),
    stepByStep: z.array(z.string()).default([]),
    commonQuestions: z
      .array(z.object({ q: z.string(), a: z.string() }))
      .default([]),
  }),
});
export type V8AcademicListeningQuestion = z.infer<typeof V8AcademicListeningQuestionSchema>;

export const V8AcademicListeningPassageSchema = z.object({
  passageId: z.string().min(1),
  part: z.enum(['part3', 'part4']),
  topicTag: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  recommendedMinutes: z.number().int().positive(),
  wordCount: z.number().int().positive(),
  speakers: z.array(V8AcademicListeningSpeakerSchema).min(1),
  spriteLessonId: z.string().min(1),
  spriteStageId: z.string().default('v8'),
  audioType: z.enum(['synthetic', 'human']).default('synthetic'),
  synthesisLabel: z.string().default('合成语音（Kokoro）'),
  script: z.array(V8AcademicListeningTurnSchema).min(4),
  questions: z.array(V8AcademicListeningQuestionSchema).min(4),
  source: SourceMetaSchema.optional(),
});
export type V8AcademicListeningPassage = z.infer<typeof V8AcademicListeningPassageSchema>;

export const V8AcademicListeningPackSchema = z.object({
  packId: z.string().min(1),
  version: z.string().min(1),
  totalPassages: z.number().int().positive(),
  part3Count: z.number().int().nonnegative(),
  part4Count: z.number().int().nonnegative(),
  totalQuestions: z.number().int().positive(),
  synthesisLabel: z.string().default('合成语音（Kokoro）'),
  passages: z.array(V8AcademicListeningPassageSchema).min(1),
  source: SourceMetaSchema.optional(),
});
export type V8AcademicListeningPack = z.infer<typeof V8AcademicListeningPackSchema>;

// ==================== V8.3a Core Micro Sentence Builder Pack (60 items) ====================
export const UnifiedTopicTagSchema = z.enum([
  'environment',
  'education',
  'technology',
  'health',
  'work_economy',
  'city_housing',
  'transport_travel',
  'society_culture',
  'data_process',
]);

export const SentenceBuilderGroupSchema = z.object({
  groupId: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  linkedSpineIds: z.array(z.string().min(1)).default([]),
});
export type SentenceBuilderGroup = z.infer<typeof SentenceBuilderGroupSchema>;

export const SentenceBuilderItemSchema = z.object({
  itemId: z.string().min(1),
  groupId: z.string().min(1),
  linkedSpineId: z.string().min(1).optional(),
  topicTag: UnifiedTopicTagSchema,
  level: z.enum(['A2', 'B1', 'B2']),
  scene: z.string().min(1),
  zhPrompt: z.string().min(1),
  keySkeleton: z.string().min(1),
  hintKeywords: z.array(z.string().min(1)).min(2).max(4),
  requiredPatterns: z.array(z.string().min(1)).min(1),
  naturalRef: z.string().min(1),
  formalRef: z.string().min(1),
  pitfallTip: z.string().min(1),
  source: SourceMetaSchema,
});
export type SentenceBuilderItem = z.infer<typeof SentenceBuilderItemSchema>;

export const V8SentenceBuilderPackSchema = z.object({
  packId: z.string().min(1),
  version: z.string().min(1),
  totalGroups: z.number().int().positive(),
  totalItems: z.number().int().positive(),
  groups: z.array(SentenceBuilderGroupSchema).min(1),
  items: z.array(SentenceBuilderItemSchema).min(1),
  source: SourceMetaSchema.optional(),
});
export type V8SentenceBuilderPack = z.infer<typeof V8SentenceBuilderPackSchema>;

// ==================== V8.3b Multi-Genre Graded Immersion Library (16 articles) ====================
export const ImmersionGenreIdSchema = z.enum([
  'workplace_life',
  'science_society',
  'speeches_opinion',
  'stories_essays',
]);
export type ImmersionGenreId = z.infer<typeof ImmersionGenreIdSchema>;

export const ImmersionCefrSchema = z.enum(['A2', 'B1', 'B2', 'C1']);
export type ImmersionCefr = z.infer<typeof ImmersionCefrSchema>;

export const ImmersionCueSchema = z.object({
  idx: z.number().int().nonnegative(),
  startSec: z.number().nonnegative(),
  endSec: z.number().nonnegative(),
  text: z.string().min(1),
});
export type ImmersionCue = z.infer<typeof ImmersionCueSchema>;

export const ImmersionGenreMetaSchema = z.object({
  genreId: ImmersionGenreIdSchema,
  title: z.string().min(1),
  subtitle: z.string().min(1),
});
export type ImmersionGenreMeta = z.infer<typeof ImmersionGenreMetaSchema>;

export const ImmersionArticleSchema = z.object({
  articleId: z.string().min(1),
  title: z.string().min(1),
  zhTitle: z.string().min(1),
  genre: ImmersionGenreIdSchema,
  cefr: ImmersionCefrSchema,
  topicTag: UnifiedTopicTagSchema,
  wordCount: z.number().int().positive(),
  estimatedMinutes: z.number().int().positive(),
  summaryZh: z.string().min(1),
  text: z.string().min(1),
  audioUrl: z.string().min(1),
  synthesisLabel: z.string().default('合成语音（Kokoro）'),
  voice: z.string().optional(),
  durationSec: z.number().nonnegative().optional(),
  cues: z.array(ImmersionCueSchema).optional(),
  source: SourceMetaSchema,
});
export type ImmersionArticle = z.infer<typeof ImmersionArticleSchema>;

export const V8ImmersionLibraryPackSchema = z.object({
  packId: z.string().min(1),
  version: z.string().min(1),
  totalArticles: z.number().int().positive(),
  genres: z.array(ImmersionGenreMetaSchema).min(1),
  articles: z.array(ImmersionArticleSchema).min(1),
  source: SourceMetaSchema.optional(),
});
export type V8ImmersionLibraryPack = z.infer<typeof V8ImmersionLibraryPackSchema>;

// ==================== V8.4b Offline Rich Word Usage Index (<= 60 KB) ====================
export const WordUsageEntrySchema = z.object({
  word: z.string().min(1),
  cefr: z.enum(['A1', 'A2', 'B1', 'B2', 'C1']).optional(),
  syllables: z.string().min(1).optional(), // 重音拆音节，如 "sug·GEST"
  grammarTags: z.array(z.string().min(1)).min(1).max(5), // 如 ['vt. 及物动词', '+ doing', '+ that sb (should) do']
  forms: z
    .array(
      z.object({
        label: z.string().min(1),
        value: z.string().min(1),
      })
    )
    .max(4)
    .optional(), // 过去式/过去分词/复数等
  spellingNote: z.string().min(1).optional(), // 双写/去e/单双字母等拼写提醒
  pitfall: z
    .object({
      wrong: z.string().min(1),
      right: z.string().min(1),
      noteZh: z.string().min(1),
    })
    .optional(), // 中式高频避坑对照
  family: z
    .array(
      z.object({
        word: z.string().min(1),
        pos: z.string().min(1),
        zh: z.string().min(1),
      })
    )
    .max(4)
    .optional(), // MorphyNet 同根词族
  collocations: z
    .array(
      z.object({
        en: z.string().min(1),
        zh: z.string().min(1),
      })
    )
    .max(3)
    .optional(), // 高频搭配
  example: z
    .object({
      en: z.string().min(1),
      zh: z.string().min(1),
    })
    .optional(),
  source: SourceMetaSchema.optional(),
});
export type WordUsageEntry = z.infer<typeof WordUsageEntrySchema>;

export const V8WordUsageIndexPackSchema = z.object({
  packId: z.string().min(1),
  version: z.string().min(1),
  totalWords: z.number().int().positive(),
  entries: z.array(WordUsageEntrySchema).min(1),
  source: SourceMetaSchema,
});
export type V8WordUsageIndexPack = z.infer<typeof V8WordUsageIndexPackSchema>;

// ==================== V8.4c General High-Frequency Chunks Pack (120~150 items) ====================
export const GeneralChunkGroupIdSchema = z.enum([
  'gchunk_phrasal_verbs',
  'gchunk_core_verbs',
  'gchunk_verb_patterns',
  'gchunk_workplace_daily',
]);
export type GeneralChunkGroupId = z.infer<typeof GeneralChunkGroupIdSchema>;

export const GeneralChunkGroupSchema = z.object({
  groupId: GeneralChunkGroupIdSchema,
  title: z.string().min(1),
  subtitle: z.string().min(1),
});
export type GeneralChunkGroup = z.infer<typeof GeneralChunkGroupSchema>;

export const GeneralChunkItemSchema = z.object({
  chunkId: z.string().min(1),
  groupId: GeneralChunkGroupIdSchema,
  phrase: z.string().min(1),
  zh: z.string().min(1),
  level: z.enum(['A2', 'B1', 'B2']),
  patternNote: z.string().min(1),
  exampleEn: z.string().min(1),
  clozeSentence: z.string().min(1),
  exampleZh: z.string().min(1),
  source: SourceMetaSchema,
});
export type GeneralChunkItem = z.infer<typeof GeneralChunkItemSchema>;

export const V8GeneralChunksPackSchema = z.object({
  packId: z.string().min(1),
  version: z.string().min(1),
  totalGroups: z.number().int().positive(),
  totalItems: z.number().int().positive(),
  groups: z.array(GeneralChunkGroupSchema).min(1),
  items: z.array(GeneralChunkItemSchema).min(1),
  source: SourceMetaSchema,
});
export type V8GeneralChunksPack = z.infer<typeof V8GeneralChunksPackSchema>;
