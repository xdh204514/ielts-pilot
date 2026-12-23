import { z } from 'zod';

export const StageIdSchema = z.enum(['stage_1', 'stage_2', 'stage_3', 'stage_4', 'stage_5']);
export type StageId = z.infer<typeof StageIdSchema>;

export const ResourceSkillTagSchema = z.enum([
  'overview',
  'grammar_vocab',
  'listening',
  'reading',
  'writing',
  'speaking',
]);
export type ResourceSkillTag = z.infer<typeof ResourceSkillTagSchema>;

export const StageMetaSchema = z.object({
  stageId: StageIdSchema,
  order: z.number().int().positive(),
  icon: z.string(),
  badge: z.string(),
  title: z.string(),
  subtitle: z.string(),
  recommendedPeriod: z.string(),
  lessonCount: z.number().int().positive(),
});
export type StageMeta = z.infer<typeof StageMetaSchema>;

// ==================== 1. Lesson 4-Step Micro-Loop Schemas ====================
export const SlideHighlightSchema = z.object({
  text: z.string(),
  role: z.enum(['subject', 'verb', 'object', 'modifier', 'signal']),
  label: z.string(),
});

export const LessonSlideSchema = z.object({
  slideId: z.string(),
  badge: z.string(),
  headline: z.string(),
  explanation: z.string(),
  visualExample: z
    .object({
      sentence: z.string(),
      highlights: z.array(SlideHighlightSchema).default([]),
      zhTranslation: z.string(),
    })
    .optional(),
  quickCheck: z
    .object({
      question: z.string(),
      options: z.array(z.string()).min(2),
      correctIndex: z.number().int().nonnegative(),
      why: z.string(),
    })
    .optional(),
});
export type LessonSlide = z.infer<typeof LessonSlideSchema>;

export const SyllableVocabDrillSchema = z.object({
  itemId: z.string(),
  word: z.string(),
  syllables: z.array(z.string()).min(1),
  morphemeTip: z.string().default(''),
  phonetic: z.string().default(''),
  pos: z.string().default('n.'),
  zh: z.string(),
});
export type SyllableVocabDrill = z.infer<typeof SyllableVocabDrillSchema>;

export const AnnotatedSegmentSchema = z.object({
  text: z.string(),
  grammarRole: z.enum(['subject', 'verb', 'object', 'modifier', 'connector', 'normal']),
  isTargetVocab: z.boolean().default(false),
  vocabWord: z.string().default(''),
});
export type AnnotatedSegment = z.infer<typeof AnnotatedSegmentSchema>;

export const MicroReadingPassageSchema = z.object({
  title: z.string(),
  segments: z.array(AnnotatedSegmentSchema).min(3),
  fullZhTranslation: z.string(),
  comprehensionCheck: z.object({
    question: z.string(),
    options: z.array(z.string()).min(2),
    correctIndex: z.number().int().nonnegative(),
    explanation: z.string(),
  }),
});
export type MicroReadingPassage = z.infer<typeof MicroReadingPassageSchema>;

export const ScaffoldedDrillSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('svo_spotter'),
    prompt: z.string(),
    tokens: z.array(z.string()).min(3),
    targetIndices: z.array(z.number().int().nonnegative()).min(1),
    explanation: z.string(),
  }),
  z.object({
    kind: z.literal('guided_listening_cloze'),
    grammarTip: z.string(),
    contextBefore: z.string(),
    contextAfter: z.string(),
    answers: z.array(z.string()).min(1),
    speakText: z.string(),
  }),
  z.object({
    kind: z.literal('tfng_guided'),
    passageSnippet: z.string(),
    evidencePhrase: z.string(),
    statement: z.string(),
    answer: z.enum(['TRUE', 'FALSE', 'NOT GIVEN']),
    step1Hint: z.string(),
    explanation: z.string(),
  }),
  z.object({
    kind: z.literal('causal_chain_builder'),
    theme: z.string(),
    zhChain: z.array(z.string()).min(2),
    sentenceTemplate: z.string(),
    wordBank: z.array(z.string()).min(2),
    expectedSlots: z.array(z.string()).min(1),
    fullModelSentence: z.string(),
  }),
  z.object({
    kind: z.literal('speaking_short_shadow'),
    zhIdea: z.string(),
    shortSentences: z.array(z.object({ en: z.string(), zh: z.string() })).min(2),
  }),
]);
export type ScaffoldedDrill = z.infer<typeof ScaffoldedDrillSchema>;

export const ArenaJumpModuleSchema = z
  .enum(['listening', 'reading', 'writing_task1', 'writing_task2', 'speaking', 'cambridge'])
  .nullable()
  .optional();

export const InteractiveLessonSchema = z.object({
  lessonId: z.string(),
  stageId: StageIdSchema,
  order: z.number().int().positive(),
  skillTag: ResourceSkillTagSchema.default('grammar_vocab'),
  title: z.string(),
  subtitle: z.string(),
  estimatedMinutes: z.number().int().positive().default(15),
  arenaJumpModule: ArenaJumpModuleSchema,
  slides: z.array(LessonSlideSchema).min(2),
  vocabDrills: z.array(SyllableVocabDrillSchema).min(5),
  microReading: MicroReadingPassageSchema,
  scaffoldedDrills: z.array(ScaffoldedDrillSchema).min(2),
  optionalSearchKeywords: z.array(z.string()).default([]),
});
export type InteractiveLesson = z.infer<typeof InteractiveLessonSchema>;

// ==================== 2. Stage 0 Guide & CAT Placement Schemas ====================
export const CefrTierSchema = z.enum(['A2', 'B1', 'B2', 'C1']);
export type CefrTier = z.infer<typeof CefrTierSchema>;

export const AssessmentDimensionSchema = z.enum(['vocab', 'grammar', 'listening', 'logic']);
export type AssessmentDimension = z.infer<typeof AssessmentDimensionSchema>;

export const PlacementQuestionSchema = z.object({
  questionId: z.string(),
  dimension: AssessmentDimensionSchema,
  tier: CefrTierSchema,
  kind: z.enum(['choice', 'audio_spell']),
  prompt: z.string(),
  subText: z.string().optional(),
  speakText: z.string().optional(),
  options: z.array(z.string()).optional(),
  correctIndex: z.number().int().nonnegative().optional(),
  expectedSpellings: z.array(z.string()).optional(),
  diagnosticTag: z.string(),
});
export type PlacementQuestion = z.infer<typeof PlacementQuestionSchema>;

export const TianjiStrategyEntrySchema = z.object({
  targetLabel: z.string(),
  requiredAvg: z.string(),
  recommendedCombo: z.array(
    z.object({
      skill: z.string(),
      band: z.string(),
      rawTarget: z.string(),
    })
  ),
  whyItWorks: z.string(),
});

export const StageZeroGuideSchema = z.object({
  examFormatCards: z.array(
    z.object({
      skill: z.string(),
      duration: z.string(),
      questions: z.string(),
      coreRule: z.string(),
    })
  ),
  roundingRules: z.array(
    z.object({
      avgRange: z.string(),
      finalBand: z.string(),
      tip: z.string(),
    })
  ),
  tianjiStrategies: z.record(z.string(), TianjiStrategyEntrySchema),
  pitfalls: z.array(
    z.object({
      badTitle: z.string(),
      whyFail: z.string(),
      ourFix: z.string(),
    })
  ),
});
export type StageZeroGuide = z.infer<typeof StageZeroGuideSchema>;

export const CurriculumPackV5Schema = z.object({
  packId: z.string(),
  version: z.string(),
  stages: z.array(StageMetaSchema),
  stageZeroGuide: StageZeroGuideSchema,
  placementBank: z.array(PlacementQuestionSchema),
  lessons: z.array(InteractiveLessonSchema),
});
export type CurriculumPackV5 = z.infer<typeof CurriculumPackV5Schema>;

// ==================== 3. Personalized Roadmap & User Records ====================
export interface PersonalizedStudyRoadmap {
  assessedAt: string;
  mode: 'zero_base_direct' | 'cat_assessed';
  estimatedBand: '<4.5' | '5.0-5.5' | '6.0' | '6.5+';
  targetBand: '6.0' | '6.5' | '7.0' | '7.5';
  dailyMinutes: 30 | 60 | 90;
  radarScores: Record<AssessmentDimension, number>;
  entryStageId: StageId;
  exemptStageIds: StageId[];
  highlightedLessonIds: string[];
  weakestDimension: AssessmentDimension;
  estimatedWeeksToComplete: number;
}

export interface LessonProgressRecord {
  lessonId: string;
  stageId: StageId;
  status: 'completed' | 'in_progress';
  completedSteps: number; // 0..4
  enrolledVocabCount: number;
  completedAt?: number;
  updatedAt: number;
}

// ==================== 4. Bookmark Vault (External Video/Article Companions) ====================
export type ResourcePlatform = 'bilibili' | 'douyin' | 'xiaohongshu' | 'wechat' | 'web';
export type BookmarkScopeStageId = 'inbox' | 'stage_0' | StageId;

export const ExternalResourceBookmarkSchema = z.object({
  bookmarkId: z.string().min(1),
  title: z.string().min(1),
  cleanUrl: z.string().min(4),
  platform: z.enum(['bilibili', 'douyin', 'xiaohongshu', 'wechat', 'web']).default('web'),
  stageId: z.enum(['inbox', 'stage_0', 'stage_1', 'stage_2', 'stage_3', 'stage_4', 'stage_5']).default('inbox'),
  lessonId: z.string().optional(),
  skillTag: ResourceSkillTagSchema.default('overview'),
  takeawayNote: z.string().default(''),
  consumed: z.boolean().default(false),
  createdAt: z.string(),
});
export type ExternalResourceBookmark = z.infer<typeof ExternalResourceBookmarkSchema>;

export const ExternalResourcePackSchema = z.object({
  packType: z.literal('ielts_pilot_resource_bookmarks_v1'),
  packTitle: z.string().default('IELTS Pilot 精选辅助视频与文章资料单'),
  exportedAt: z.string(),
  bookmarks: z.array(ExternalResourceBookmarkSchema),
});
export type ExternalResourcePack = z.infer<typeof ExternalResourcePackSchema>;
