import { z } from 'zod';
import {
  LessonSlideSchema,
  LongSentenceEntrySchema,
  ParaphraseUnitSchema,
  PlacementQuestionSchema,
  ScaffoldedDrillSchema,
  SlideTutorGuideSchema,
  StageZeroGuideSchema,
} from './curriculum';
import { ExamSyllabusTagSchema, SourceMetaSchema } from './pack';

export * from './v8Entities';

// ==================== V8 Static Pack Schemas ====================
export const V8CatPlacementPackSchema = z.object({
  packId: z.string().min(1),
  version: z.string().min(1),
  totalQuestions: z.number().int().positive(),
  spriteStageId: z.string().optional(),
  spriteLessonId: z.string().optional(),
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

export const V8RootMemberWordSchema = z.object({
  word: z.string().min(1),
  formula: z.string().min(1),
  pos: z.string().min(1),
  zh: z.string().min(1),
  exampleEn: z.string().optional(),
  exampleZh: z.string().optional(),
});
export type V8RootMemberWord = z.infer<typeof V8RootMemberWordSchema>;

export const RootFamilyDrillSchema = z.object({
  atomId: z.string().min(1),
  rootId: z.string().min(1),
  root: z.string().min(1),
  originLang: z.enum(['Latin', 'Greek']),
  coreMeaningZh: z.string().min(1),
  title: z.string().min(1),
  overviewZh: z.string().min(1),
  members: z.array(V8RootMemberWordSchema),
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
  tier: z.enum(['word', 'phrase', 'sentence']).optional(),
  contextTemplate: z.string().optional(),
  speakSentence: z.string().optional(),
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
  grammarUnitIds: z.array(z.string().regex(/^G(?:0[1-9]|1[0-4])$/)).optional(),
});
export type SentenceBuilderGroup = z.infer<typeof SentenceBuilderGroupSchema>;

export const SentenceBuilderItemSchema = z.object({
  itemId: z.string().min(1),
  groupId: z.string().min(1),
  linkedSpineId: z.string().min(1).optional(),
  grammarUnitId: z.string().regex(/^G(?:0[1-9]|1[0-4])$/).optional(),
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

// ==================== V8.3b Multi-Genre Graded Immersion Library (18 articles) ====================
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
  sentenceIndices: z.array(z.number().int().nonnegative()).optional(),
});
export type ImmersionCue = z.infer<typeof ImmersionCueSchema>;

export const ImmersionComprehensionQuestionSchema = z.object({
  questionId: z.string().min(1),
  prompt: z.string().min(1),
  options: z.array(z.string().min(1)).min(3).max(4),
  correctIndex: z.number().int().nonnegative(),
  explanation: z.string().min(1),
});
export type ImmersionComprehensionQuestion = z.infer<typeof ImmersionComprehensionQuestionSchema>;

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
  comprehensionQuestions: z.array(ImmersionComprehensionQuestionSchema).optional(),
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
  syllables: z.string().min(1).optional(),
  grammarTags: z.array(z.string().min(1)).min(1).max(5),
  forms: z
    .array(
      z.object({
        label: z.string().min(1),
        value: z.string().min(1),
      })
    )
    .max(4)
    .optional(),
  spellingNote: z.string().min(1).optional(),
  pitfall: z
    .object({
      wrong: z.string().min(1),
      right: z.string().min(1),
      noteZh: z.string().min(1),
    })
    .optional(),
  family: z
    .array(
      z.object({
        word: z.string().min(1),
        pos: z.string().min(1),
        zh: z.string().min(1),
      })
    )
    .max(4)
    .optional(),
  collocations: z
    .array(
      z.object({
        en: z.string().min(1),
        zh: z.string().min(1),
      })
    )
    .max(3)
    .optional(),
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
  examTags: z.array(ExamSyllabusTagSchema).optional(),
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

export * from './trackPackSchema';
