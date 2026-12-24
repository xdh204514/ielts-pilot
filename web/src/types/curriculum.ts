import { z } from 'zod';

export const StageIdSchema = z.enum([
  'stage_1',
  'stage_2',
  'stage_3',
  'stage_4',
  'stage_5',
  'stage_6',
]);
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
  coreHours: z.number().optional(),
  practiceHours: z.number().optional(),
});
export type StageMeta = z.infer<typeof StageMetaSchema>;

export const StudyHoursLedgerSchema = z.object({
  totalTargetHours: z.number(),
  coreLessonsHours: z.number(),
  deliberatePracticeHours: z.number(),
  fsrsAndMockHours: z.number(),
  cefrNote: z.string(),
});
export type StudyHoursLedger = z.infer<typeof StudyHoursLedgerSchema>;

// ==================== 1. Lesson 4-Step & 9-Drill Engine Schemas ====================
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
  // V6 New #1: Earthworm + iPad Touch Dual-Mode Chinese->English Whole-Sentence Builder
  z.object({
    kind: z.literal('dual_mode_sentence_builder'),
    zhPrompt: z.string(),
    grammarHint: z.string().default(''),
    chunks: z.array(z.string()).min(3),
    distractorChunks: z.array(z.string()).default([]),
    fullSentence: z.string(),
  }),
  // V6 New #2: my-ielts Reading 538 / Listening 179 English <-> English Rapid Paraphrase Reflex
  z.object({
    kind: z.literal('paraphrase_reflex'),
    title: z.string().default('核心英英同义改写四连配'),
    pairs: z
      .array(
        z.object({
          stem: z.string(),
          paraphrase: z.string(),
          zh: z.string(),
          ruleType: z.string().default('同义改写'),
        })
      )
      .min(3),
  }),
  // V6 New #3: Ear2Finger / LiTy Connected-Speech Multi-Blank Intensive Sentence Dictation
  z.object({
    kind: z.literal('sentence_dictation'),
    phoneticTip: z.string().default(''),
    speakText: z.string(),
    template: z.string(),
    expectedWords: z.array(z.string()).min(1),
  }),
  // V6 New #4: openIELTS Parallel Reading Multi-Paragraph Multi-Type Bridge Passage
  z.object({
    kind: z.literal('multi_question_passage'),
    title: z.string(),
    paragraphs: z.array(z.object({ label: z.string(), text: z.string() })).min(2),
    questions: z
      .array(
        z.object({
          qId: z.string(),
          qTypeLabel: z.string(),
          prompt: z.string(),
          options: z.array(z.string()).min(2),
          correctIndex: z.number().int().nonnegative(),
          explanation: z.string(),
        })
      )
      .min(2),
  }),
  // Existing Proven V5 Drills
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
  .enum([
    'listening',
    'reading',
    'writing_task1',
    'writing_task2',
    'speaking',
    'paraphrase',
    'sentences100',
    'fsrs_review',
    'cambridge',
  ])
  .nullable()
  .optional();
export type ArenaJumpModule = z.infer<typeof ArenaJumpModuleSchema>;

export const InteractiveLessonSchema = z.object({
  lessonId: z.string(),
  stageId: StageIdSchema,
  order: z.number().int().positive(),
  skillTag: ResourceSkillTagSchema.default('grammar_vocab'),
  title: z.string(),
  subtitle: z.string(),
  estimatedMinutes: z.number().int().positive().default(30),
  practiceMinutes: z.number().int().nonnegative().default(90),
  star3Homework: z.string().default('完成本课关联专项词库或真题靶场训练任务'),
  arenaJumpModule: ArenaJumpModuleSchema,
  slides: z.array(LessonSlideSchema).min(2),
  vocabDrills: z.array(SyllableVocabDrillSchema).min(5),
  microReading: MicroReadingPassageSchema,
  scaffoldedDrills: z.array(ScaffoldedDrillSchema).min(2),
  optionalSearchKeywords: z.array(z.string()).default([]),
});
export type InteractiveLesson = z.infer<typeof InteractiveLessonSchema>;

export const LessonIndexEntrySchema = z.object({
  lessonId: z.string(),
  stageId: StageIdSchema,
  order: z.number().int().positive(),
  skillTag: ResourceSkillTagSchema.default('grammar_vocab'),
  title: z.string(),
  subtitle: z.string(),
  estimatedMinutes: z.number().int().positive().default(30),
  practiceMinutes: z.number().int().nonnegative().default(90),
  vocabCount: z.number().int().positive(),
  drillCount: z.number().int().positive(),
  slideHeadlines: z.array(z.string()),
  vocabPreview: z.array(z.string()),
  microReadingTitle: z.string(),
  star3Homework: z.string().default(''),
  arenaJumpModule: ArenaJumpModuleSchema,
});
export type LessonIndexEntry = z.infer<typeof LessonIndexEntrySchema>;

// ==================== 2. Stage 0 Guide, CAT & Stage-Chunked Manifest V6 ====================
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
  studyHoursLedger: StudyHoursLedgerSchema.optional(),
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

export const ContentVersionsMapSchema = z.object({
  starter_public: z.string().min(1),
  reading_vocab_core: z.string().min(1),
  stage_1: z.string().min(1),
  stage_2: z.string().min(1),
  stage_3: z.string().min(1),
  stage_4: z.string().min(1),
  stage_5: z.string().min(1),
  stage_6: z.string().min(1),
  paraphrase_bank: z.string().min(1),
  sentences_100: z.string().min(1),
});
export type ContentVersionsMap = z.infer<typeof ContentVersionsMapSchema>;

export const CurriculumManifestV6Schema = z.object({
  packId: z.string(),
  version: z.string(),
  contentVersions: ContentVersionsMapSchema,
  studyHoursLedger: StudyHoursLedgerSchema,
  stages: z.array(StageMetaSchema),
  stageZeroGuide: StageZeroGuideSchema,
  placementBank: z.array(PlacementQuestionSchema),
  lessonIndex: z.array(LessonIndexEntrySchema),
  specialBanksMeta: z.object({
    paraphraseTotalPairs: z.number(),
    paraphraseUnitCount: z.number(),
    hundredSentencesCount: z.number(),
  }),
});
export type CurriculumManifestV6 = z.infer<typeof CurriculumManifestV6Schema>;

export const StagePackV6Schema = z.object({
  packId: z.string(),
  version: z.string(),
  stageId: StageIdSchema,
  lessons: z.array(InteractiveLessonSchema),
});
export type StagePackV6 = z.infer<typeof StagePackV6Schema>;

// ==================== 3. Special Banks: Paraphrase 538/179 & 100 Long Sentences ====================
export const ParaphrasePairEntrySchema = z.object({
  pairId: z.string(),
  stem: z.string(),
  paraphrase: z.string(),
  ruleType: z.string(),
  zh: z.string(),
  contextExample: z.string().default(''),
});
export type ParaphrasePairEntry = z.infer<typeof ParaphrasePairEntrySchema>;

export const ParaphraseUnitSchema = z.object({
  unitId: z.string(),
  category: z.enum(['reading_538', 'listening_179']),
  title: z.string(),
  subtitle: z.string(),
  pairs: z.array(ParaphrasePairEntrySchema).min(5),
});
export type ParaphraseUnit = z.infer<typeof ParaphraseUnitSchema>;

export const ParaphraseBankV6Schema = z.object({
  packId: z.string(),
  version: z.string(),
  totalPairs: z.number(),
  units: z.array(ParaphraseUnitSchema),
});
export type ParaphraseBankV6 = z.infer<typeof ParaphraseBankV6Schema>;

export const LongSentenceEntrySchema = z.object({
  sentenceId: z.string(),
  order: z.number().int().positive(),
  category: z.string(),
  fullSentence: z.string(),
  segments: z
    .array(
      z.object({
        text: z.string(),
        grammarRole: z.enum(['subject', 'verb', 'object', 'modifier', 'connector', 'normal']),
      })
    )
    .min(3),
  chunks: z.array(z.string()).min(4),
  zhTranslation: z.string(),
  analysisTip: z.string(),
  keyVocab: z.array(z.object({ word: z.string(), zh: z.string() })).default([]),
});
export type LongSentenceEntry = z.infer<typeof LongSentenceEntrySchema>;

export const HundredSentencesPackV6Schema = z.object({
  packId: z.string(),
  version: z.string(),
  sentences: z.array(LongSentenceEntrySchema),
});
export type HundredSentencesPackV6 = z.infer<typeof HundredSentencesPackV6Schema>;

// ==================== 4. Personalized Roadmap, 3-Star Progress & Bookmark Vault ====================
export type CefrLevelNum = 0 | 1 | 2 | 3 | 4;
export type EstimatedBandV7 = '<4.0' | '4.0' | '4.5-5.0' | '5.5-6.5' | '7.0+';

export interface PersonalizedStudyRoadmap {
  assessedAt: string;
  mode: 'zero_base_direct' | 'cat_assessed';
  estimatedBand: EstimatedBandV7;
  targetBand: '6.0' | '6.5' | '7.0' | '7.5';
  dailyMinutes: 30 | 60 | 90 | 120;
  levels: Record<AssessmentDimension, CefrLevelNum>;
  radarScores: Record<AssessmentDimension, number>;
  entryStageId: StageId;
  pendingExemptStageIds: StageId[];
  exemptStageIds: StageId[];
  remainingTotalHours: number;
  highlightedLessonIds: string[];
  weakestDimension: AssessmentDimension;
  estimatedWeeksToComplete: number;
}

export interface DrillResult {
  correct: boolean;
  attempts: number;
  hintsUsed: number;
  revealed: boolean;
  skipped?: 'no_mic' | 'self_report' | 'user_skip';
}

export interface LessonAttemptRecord {
  attemptId: string;
  lessonId: string;
  startedAt: number;
  finishedAt: number;
  drillResults: Array<DrillResult & { drillIndex: number; kind: string; solved: boolean }>;
  earnedStars: 0 | 1 | 2;
}

export interface LessonProgressRecord {
  lessonId: string;
  stageId: StageId;
  arenaJumpModule?: ArenaJumpModule;
  status: 'completed' | 'in_progress';
  stars?: 0 | 1 | 2 | 3;
  stepsDone?: number;
  bestSolvedRatio?: number;
  star3EvidenceAt?: number;
  star3SelfReported?: boolean;
  completedSteps: number;
  enrolledVocabCount: number;
  completedAt?: number;
  updatedAt: number;
}

export type ResourcePlatform = 'bilibili' | 'douyin' | 'xiaohongshu' | 'wechat' | 'web';
export type BookmarkScopeStageId = 'inbox' | 'stage_0' | StageId;

export const ExternalResourceBookmarkSchema = z.object({
  bookmarkId: z.string().min(1),
  title: z.string().min(1),
  cleanUrl: z.string().min(4),
  platform: z.enum(['bilibili', 'douyin', 'xiaohongshu', 'wechat', 'web']).default('web'),
  stageId: z
    .enum(['inbox', 'stage_0', 'stage_1', 'stage_2', 'stage_3', 'stage_4', 'stage_5', 'stage_6'])
    .default('inbox'),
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
