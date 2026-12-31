import { z } from 'zod';
import {
  ErrorTagSchema,
  ExternalResourceBookmarkSchema,
  ResourceSkillTagSchema,
  SlideHighlightSchema,
  SourceMetaSchema,
  TtsAccentSchema,
  type ErrorTag,
  type ExternalResourceBookmark,
  type ResourceSkillTag,
} from './pack';

export {
  ExternalResourceBookmarkSchema,
  ResourceSkillTagSchema,
  SlideHighlightSchema,
  type ExternalResourceBookmark,
  type ResourceSkillTag,
};

export const StageIdSchema = z.enum([
  'stage_1',
  'stage_2',
  'stage_3',
  'stage_4',
  'stage_5',
  'stage_6',
]);
export type StageId = z.infer<typeof StageIdSchema>;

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
export const TutorAudioPairSchema = z.object({
  labelLeft: z.string(),
  sayLeft: z.string(),
  speedLeft: z.number().optional(),
  labelRight: z.string(),
  sayRight: z.string(),
  speedRight: z.number().optional(),
});
export type TutorAudioPair = z.infer<typeof TutorAudioPairSchema>;

export const SlideTutorGuideSchema = z.object({
  plainAnalogy: z.string(),
  stepByStep: z.array(z.string()).min(2),
  audioCompare: TutorAudioPairSchema.optional(),
  commonQuestions: z
    .array(
      z.object({
        q: z.string(),
        a: z.string(),
      })
    )
    .default([]),
});
export type SlideTutorGuide = z.infer<typeof SlideTutorGuideSchema>;

export const LessonSlideSchema = z.object({
  slideId: z.string(),
  badge: z.string(),
  headline: z.string(),
  explanation: z.string(),
  tutorGuide: SlideTutorGuideSchema.optional(),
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

export const AudioSpriteRefSchema = z.object({
  stageId: z.string().min(1),
  lessonId: z.string().min(1),
  sourceDrillIndex: z.number().int().nonnegative(),
});
export type AudioSpriteRef = z.infer<typeof AudioSpriteRefSchema>;

export const DialogueLineSchema = z.object({
  speaker: z.enum(['A', 'B', 'C']),
  text: z.string().min(1),
  ttsText: z.string().min(1).optional(),
  accent: TtsAccentSchema.optional(),
  gender: z.enum(['female', 'male']).optional(),
  pauseMs: z.number().int().min(0).max(3000).optional(),
});
export type DialogueLine = z.infer<typeof DialogueLineSchema>;

export const OptionDiagnosisLooseSchema = z.object({
  optionIndex: z.number().int().nonnegative(),
  errorTag: ErrorTagSchema.optional(),
  diagnosisZh: z.string().min(1),
});
export type OptionDiagnosis = z.infer<typeof OptionDiagnosisLooseSchema>;

export const GapWordLimitSchema = z.enum([
  'ONE WORD ONLY',
  'NO MORE THAN TWO WORDS',
  'ONE WORD AND/OR A NUMBER',
  'NO MORE THAN THREE WORDS',
]);
export type GapWordLimit = z.infer<typeof GapWordLimitSchema>;

export const EnduranceSubQuestionSchema = z.discriminatedUnion('subKind', [
  z.object({
    qId: z.string(),
    subKind: z.literal('heading'),
    paragraphLabel: z.string(),
    options: z.array(z.string()).min(4),
    correctIndex: z.number().int().nonnegative(),
    explanation: z.string(),
  }),
  z.object({
    qId: z.string(),
    subKind: z.literal('tfng'),
    statement: z.string(),
    answer: z.enum(['TRUE', 'FALSE', 'NOT GIVEN']),
    explanation: z.string(),
  }),
  z.object({
    qId: z.string(),
    subKind: z.literal('gap'),
    wordLimit: GapWordLimitSchema,
    promptTemplate: z.string(),
    acceptedAnswers: z.array(z.string().min(1)).min(1),
    explanation: z.string(),
  }),
  z.object({
    qId: z.string(),
    subKind: z.literal('mcq'),
    prompt: z.string(),
    options: z.array(z.string()).min(3),
    correctIndex: z.number().int().nonnegative(),
    explanation: z.string(),
  }),
]);
export type EnduranceSubQuestion = z.infer<typeof EnduranceSubQuestionSchema>;

const WritingChartSpecSchema = z.object({
  chartType: z.enum(['line', 'bar', 'table', 'process', 'pie', 'map', 'mixed']),
  title: z.string(),
  xLabels: z.array(z.string()).default([]),
  series: z.array(z.object({ name: z.string(), values: z.array(z.number()) })).default([]),
  steps: z.array(z.string()).default([]),
});

export const ScaffoldedDrillSchema = z.discriminatedUnion('kind', [
  // V6 New #1: Earthworm + iPad Touch Dual-Mode Chinese->English Whole-Sentence Builder
  z.object({
    kind: z.literal('dual_mode_sentence_builder'),
    zhPrompt: z.string(),
    grammarHint: z.string().default(''),
    chunks: z.array(z.string()).min(3),
    distractorChunks: z.array(z.string()).default([]),
    fullSentence: z.string(),
    pattern: z.string().optional(),
    length: z.number().int().positive().optional(),
    source: SourceMetaSchema.optional(),
  }),
  // V7.1 Stage 1: cmudict + ipa-dict Minimal Pair Phonemic Discrimination Drill
  z.object({
    kind: z.literal('minimal_pair'),
    title: z.string().default('最小对立词辨音对比'),
    contrastLabel: z.string(),
    tip: z.string().default(''),
    audioType: z.enum(['human', 'synthetic']).default('synthetic'),
    items: z
      .array(
        z.object({
          wordA: z.string().min(1),
          ipaA: z.string().default(''),
          zhA: z.string().default(''),
          wordB: z.string().min(1),
          ipaB: z.string().default(''),
          zhB: z.string().default(''),
          targetSide: z.union([z.literal(0), z.literal(1)]),
          tier: z.enum(['word', 'phrase', 'sentence']).optional(),
          contextTemplate: z.string().optional(),
          speakSentence: z.string().optional(),
        })
      )
      .min(2),
    source: SourceMetaSchema.optional(),
  }),
  // V7 Core #2: Reading & Listening English <-> English Rapid Paraphrase Reflex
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
  // V6/V7 #4: Multi-Paragraph Multi-Type Bridge Passage (supports qType: 'mcq' | 'tfng' for D4)
  z.object({
    kind: z.literal('multi_question_passage'),
    title: z.string(),
    paragraphs: z.array(z.object({ label: z.string(), text: z.string() })).min(2),
    questions: z
      .array(
        z.object({
          qId: z.string(),
          qType: z.enum(['mcq', 'tfng']).optional(),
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
    mode: z.enum(['TFNG', 'YNNG']).optional(),
    passageSnippet: z.string(),
    evidencePhrase: z.string(),
    statement: z.string(),
    answer: z.enum(['TRUE', 'FALSE', 'NOT GIVEN', 'YES', 'NO']),
    step1Hint: z.string(),
    explanation: z.string(),
  }),
  z.object({
    kind: z.literal('causal_chain_builder'),
    skillLabel: z.string().optional(),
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
  // D2 #1: Original SVG Map Labelling with Multi-Speaker Dialogue
  z.object({
    kind: z.literal('map_labelling'),
    title: z.string().default('听力地图方位标注'),
    audioScript: z.array(DialogueLineSchema).min(2),
    grid: z.object({
      cols: z.number().int().min(3).max(8),
      rows: z.number().int().min(3).max(8),
      landmarks: z
        .array(
          z.object({
            label: z.string(),
            x: z.number().int().nonnegative(),
            y: z.number().int().nonnegative(),
          })
        )
        .min(2),
    }),
    slots: z
      .array(
        z.object({
          letter: z.string().min(1),
          x: z.number().int().nonnegative(),
          y: z.number().int().nonnegative(),
        })
      )
      .min(3),
    questions: z
      .array(
        z.object({
          place: z.string(),
          answerLetter: z.string().min(1),
          explanation: z.string().default(''),
        })
      )
      .min(2),
  }),
  // D2 #2: Single MCQ (with 1-3 speaker dialogue or reading excerpt)
  z.object({
    kind: z.literal('mcq_single'),
    title: z.string().default('听力长选项单选题'),
    audioScript: z.array(DialogueLineSchema).optional(),
    passage: z.string().optional(),
    questions: z
      .array(
        z.object({
          prompt: z.string(),
          options: z.array(z.string()).min(3),
          correctIndex: z.number().int().nonnegative(),
          explanation: z.string(),
          distractorDiagnoses: z.array(OptionDiagnosisLooseSchema).optional(),
        })
      )
      .min(1),
  }),
  // D2 #3: Multi-Select MCQ (5 choose 2 or 7 choose 3)
  z.object({
    kind: z.literal('mcq_multi'),
    title: z.string().default('多选题（五选二）'),
    audioScript: z.array(DialogueLineSchema).optional(),
    passage: z.string().optional(),
    prompt: z.string(),
    options: z.array(z.string()).min(5),
    correctIndices: z.array(z.number().int().nonnegative()).min(2),
    choose: z.number().int().min(2),
    explanation: z.string().default(''),
  }),
  // D2 #4: Feature/Opinion Matching
  z.object({
    kind: z.literal('matching'),
    title: z.string().default('观点与特征配对题'),
    audioScript: z.array(DialogueLineSchema).optional(),
    paragraphs: z.array(z.object({ label: z.string(), text: z.string() })).optional(),
    items: z.array(z.string()).min(2),
    options: z.array(z.string()).min(3),
    answer: z.array(z.number().int().nonnegative()).min(2),
    preserveOptionOrder: z.boolean().optional(),
    explanation: z.string().default(''),
  }),
  // D8: List of Headings Matching (reuses MatchingDrill component)
  z.object({
    kind: z.literal('matching_headings'),
    title: z.string().default('段落标题配对 (List of Headings)'),
    paragraphs: z.array(z.object({ label: z.string(), text: z.string() })).min(2),
    items: z.array(z.string()).min(2),
    options: z.array(z.string()).min(3),
    answer: z.array(z.number().int().nonnegative()).min(2),
    explanation: z.string().default(''),
  }),
  // D3: Verbatim Input Gap Completion (Summary / Sentence / Note / Table / Flowchart)
  z.object({
    kind: z.literal('gap_completion'),
    title: z.string().default('原词填空题'),
    variant: z.enum(['summary', 'sentence', 'note', 'table', 'flowchart']),
    source: z.enum(['reading', 'listening']),
    passage: z.string().optional(),
    audioScript: z.array(DialogueLineSchema).optional(),
    wordLimit: GapWordLimitSchema,
    wordBank: z.array(z.string().min(1)).optional(),
    template: z.string(),
    answers: z.array(z.array(z.string().min(1)).min(1)).min(1),
    explanation: z.string().default(''),
  }),
  // D8: 20-Minute 700-900 Word Reading Endurance Sprint (13-14 mixed questions)
  z.object({
    kind: z.literal('reading_endurance_sprint'),
    title: z.string(),
    timeLimitSeconds: z.number().int().positive().default(1200),
    paragraphs: z.array(z.object({ label: z.string(), text: z.string() })).min(4),
    attributionNote: z.string().default('原创练习材料'),
    questions: z.array(EnduranceSubQuestionSchema).min(13).max(15),
  }),
  // E1: Paragraph & Full-Task Writing Production Drill with Pure-Local Self-Check
  z.object({
    kind: z.literal('paragraph_writing'),
    title: z.string().default('段落写作实战产出'),
    taskType: z.enum([
      'task1_overview',
      'task1_detail',
      'task2_intro',
      'task2_body',
      'task2_conclusion',
      'task1_full',
      'task2_full',
    ]),
    prompt: z.string(),
    chartSpec: WritingChartSpecSchema.optional(),
    secondChartSpec: WritingChartSpecSchema.optional(),
    mapComparisonSpec: z
      .object({
        beforeLabel: z.string().min(1),
        afterLabel: z.string().min(1),
        beforeFeatures: z.array(z.string().min(1)).default([]),
        afterFeatures: z.array(z.string().min(1)).default([]),
        svgBefore: z.string().optional(),
        svgAfter: z.string().optional(),
      })
      .optional(),
    mustUse: z.array(z.string()).min(1),
    minWords: z.number().int().positive(),
    maxWords: z.number().int().positive(),
    timeLimitMinutes: z.number().int().positive().optional(),
    modelParagraph: z.string().min(20),
    checklist: z.array(z.string()).min(2),
  }),
  // F-B (B1): Writing Band 7+ Model Essay Dictogloss Reconstruction Drill
  z.object({
    kind: z.literal('dictogloss'),
    title: z.string().default('范文复原训练'),
    promptId: z.string().optional(),
    taskType: z.enum(['task1', 'task2']).default('task1'),
    readSeconds: z.number().int().min(60).max(90).default(75),
    source: z
      .object({
        origin: z.string(),
        license: z.string(),
        attribution: z.string().optional(),
      })
      .optional(),
    paragraph: z.object({
      paraId: z.string().min(1),
      role: z.enum(['intro', 'overview', 'body1', 'body2', 'body3', 'conclusion']),
      zhSummary: z.string(),
      text: z.string().min(20),
      blanks: z
        .array(
          z.object({
            start: z.number().int().nonnegative(),
            end: z.number().int().positive(),
            answer: z.string().min(1),
            kind: z.enum(['cohesion', 'collocation', 'data']),
            zh: z.string().optional(),
          })
        )
        .min(8)
        .max(12),
    }),
  }),
  // V10 #20: In-sentence error spotting + micro-rewrite drill (pure UI, zero direct DB writes)
  z.object({
    kind: z.literal('spot_and_fix'),
    title: z.string().default('病灶定位与升格改写'),
    zhIntent: z.string().min(1),
    segments: z.array(z.string().min(1)).min(4).max(8),
    flawedSegmentIndex: z.number().int().nonnegative(),
    grammarHint: z.string().default(''),
    fixMode: z.enum(['choice', 'input']).default('choice'),
    fixOptions: z.array(z.string().min(1)).optional(),
    correctFixIndex: z.number().int().nonnegative().optional(),
    distractorDiagnoses: z.array(OptionDiagnosisLooseSchema).default([]),
    acceptedFixes: z.array(z.string().min(1)).default([]),
    correctedFullSentence: z.string().min(1),
    explanationZh: z.string().min(1),
    errorTag: ErrorTagSchema.optional(),
    source: SourceMetaSchema.optional(),
  }),
  // V10 #21: Stage 4 active Chinese->English micro sentence composition
  z.object({
    kind: z.literal('micro_sentence_compose'),
    title: z.string().default('汉译英主动微造句'),
    zhPrompt: z.string().min(1),
    scene: z.string().default(''),
    keySkeleton: z.string().default(''),
    hintKeywords: z.array(z.string()).default([]),
    requiredPatterns: z.array(z.string().min(1)).min(1),
    acceptableAnswers: z.array(z.string().min(1)).min(1),
    naturalRef: z.string().min(1),
    formalRef: z.string().default(''),
    pitfallTip: z.string().min(1),
    errorTag: ErrorTagSchema.optional(),
    source: SourceMetaSchema.optional(),
  }),
  // V10 #22: Stage 4 keyword-cued unscripted speaking response with local VAD check
  z.object({
    kind: z.literal('speaking_cue_response'),
    title: z.string().default('提示词脱稿开口自述'),
    partLabel: z.enum(['Part 1', 'Part 2', 'Part 3']).default('Part 1'),
    promptEn: z.string().min(1),
    promptZh: z.string().min(1),
    cueKeywords: z.array(z.string().min(1)).min(2).max(6),
    targetSeconds: z.number().int().min(10).max(120).default(25),
    minVoicedRatio: z.number().min(0.2).max(0.8).default(0.35),
    modelResponseEn: z.string().min(15),
    modelResponseZh: z.string().min(5),
    upgradedChunks: z
      .array(z.object({ phrase: z.string().min(1), zh: z.string().min(1) }))
      .default([]),
    source: SourceMetaSchema.optional(),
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
export const QuestionCefrTierSchema = z.enum(['A2', 'B1', 'B2', 'C1']);
export type QuestionCefrTier = z.infer<typeof QuestionCefrTierSchema>;

export const CefrTierSchema = z.enum(['Pre-A2', 'A2', 'B1', 'B2', 'C1']);
export type CefrTier = z.infer<typeof CefrTierSchema>;

export const AssessmentDimensionSchema = z.enum(['vocab', 'grammar', 'listening', 'logic']);
export type AssessmentDimension = z.infer<typeof AssessmentDimensionSchema>;

export const PlacementAudioSpriteRefSchema = z.object({
  stageId: z.string(),
  lessonId: z.string(),
  audioUrl: z.string(),
  drillIndex: z.number().int().nonnegative(),
  cueIds: z.array(z.string()).min(1),
  startSec: z.number().nonnegative(),
  endSec: z.number().positive(),
});
export type PlacementAudioSpriteRef = z.infer<typeof PlacementAudioSpriteRefSchema>;

export const PlacementQuestionSchema = z.object({
  questionId: z.string(),
  dimension: AssessmentDimensionSchema,
  tier: QuestionCefrTierSchema,
  kind: z.enum(['choice', 'audio_spell']),
  prompt: z.string(),
  subText: z.string().optional(),
  speakText: z.string().optional(),
  audioScript: z
    .array(
      z.object({
        speaker: z.string(),
        text: z.string(),
        voice: z.string().optional(),
      })
    )
    .optional(),
  audioSprite: PlacementAudioSpriteRefSchema.optional(),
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

// ==================== 3. Special Banks: Paraphrase Core & 100 Long Sentences ====================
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
  category: z.enum(['reading_core', 'listening_core']),
  title: z.string(),
  subtitle: z.string(),
  topicTag: z.string().optional(),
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
  stageId: StageIdSchema.optional(),
  wordCount: z.number().int().positive().optional(),
  clauseDepth: z.number().int().nonnegative().optional(),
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
  atomId: z.string().optional(),
  syntaxLevel: z.number().int().positive().optional(),
  syntaxLevelLabel: z.string().optional(),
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
  score?: number;
  attempts: number;
  hintsUsed: number;
  revealed: boolean;
  skipped?: 'no_mic' | 'self_report' | 'user_skip';
  userAnswer?: string;
  diagnosticErrorTags?: ErrorTag[];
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
  trialCompleted?: boolean;
  trialStar?: boolean;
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

export const ExternalResourcePackSchema = z.object({
  packType: z.literal('ielts_pilot_resource_bookmarks_v1'),
  packTitle: z.string().default('IELTS Pilot 精选辅助视频与文章资料单'),
  exportedAt: z.string(),
  bookmarks: z.array(ExternalResourceBookmarkSchema),
});
export type ExternalResourcePack = z.infer<typeof ExternalResourcePackSchema>;
