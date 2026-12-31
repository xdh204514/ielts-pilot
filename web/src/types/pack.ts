import { z } from 'zod';
import type {
  AudioBlobRecord,
  AudioUploadStatus,
  BaseCefrLevel,
  BenchmarkTrackId,
  ByocDocumentRecord,
  CardKindSchema,
  CardSnapshotV8Schema,
  DailyActivityRecordSchema,
  DailyActivityShardRecord,
  ExamAttemptRecord,
  FsrsCardRecordSchema,
  ItemProgressRecordSchema,
  LocalAcousticVadMetrics,
  MistakeEventRecordSchema,
  ReviewLogRecordSchema,
  SpeakingSessionRecordSchema,
  SpeakingTakeRecordSchema,
  SyncOutboxRecord,
  TrackEnrollment,
  UserProfileRecordSchema,
  WritingDraftRecordSchema,
  WritingSentenceRevisionSchema,
} from './v8';

export const LEGACY_ERROR_TAGS = [
  'plural_omission',
  'double_consonant',
  'silent_letter',
  'vowel_order',
  'slow_reflex',
  'listening_distractor',
  'listening_wordlimit',
  'tfng_overinference',
  'absolute_modifier',
  'subject_reversal',
  'reading_anchor_miss',
  'synonym_paraphrase',
] as const;

export type LegacyErrorTag = (typeof LEGACY_ERROR_TAGS)[number];
export type NamespacedErrorTag =
  `${'core' | 'ielts' | 'cet' | 'cet4' | 'cet6' | 'general'}:${string}`;
export type ErrorTagV9 = LegacyErrorTag | NamespacedErrorTag;

const LEGACY_ERROR_TAG_SET = new Set<string>(LEGACY_ERROR_TAGS);

export const ErrorTagSchema = z
  .string()
  .min(1)
  .refine(
    (s): s is ErrorTagV9 =>
      LEGACY_ERROR_TAG_SET.has(s) ||
      /^(?:core|ielts|cet|cet4|cet6|general):[A-Za-z0-9_.-]+$/.test(s),
    {
      message:
        '错因标签必须为既有 12 类枚举或带命名空间字符串（core:* / ielts:* / cet:* / cet4:* / cet6:* / general:*）',
    }
  );

export const TtsAccentSchema = z.enum(['en-GB', 'en-US', 'en-AU']);
export type TtsAccent = z.infer<typeof TtsAccentSchema>;

export const ExamSyllabusTagSchema = z.enum(['ielts', 'cet4', 'cet6']);
export type ExamSyllabusTag = z.infer<typeof ExamSyllabusTagSchema>;

export type {
  AudioBlobRecord,
  AudioUploadStatus,
  BaseCefrLevel,
  BenchmarkTrackId,
  ByocDocumentRecord,
  DailyActivityShardRecord,
  ExamAttemptRecord,
  LocalAcousticVadMetrics,
  SyncOutboxRecord,
  TrackEnrollment,
};

export const SlideHighlightSchema = z.object({
  text: z.string(),
  role: z.enum(['subject', 'verb', 'object', 'modifier', 'signal']),
  label: z.string(),
});
export type SlideHighlightItem = z.infer<typeof SlideHighlightSchema>;

export const ResourceSkillTagSchema = z.enum([
  'overview',
  'grammar_vocab',
  'listening',
  'reading',
  'writing',
  'speaking',
]);
export type ResourceSkillTag = z.infer<typeof ResourceSkillTagSchema>;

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

// ==================== Provenance & Chapter / 3-Tier Lexical Schemas ====================
export const SourceMetaSchema = z.object({
  origin: z.string().min(1),
  id: z.string().optional(),
  url: z.string().optional(),
  license: z.string().min(1),
  attribution: z.string().optional(),
  cefrSource: z.string().optional(),
  ipaSource: z.string().optional(),
  freqSource: z.string().optional(),
  zhSource: z.string().optional(),
  audioType: z.enum(['human', 'synthetic']).optional(),
});

export type SourceMeta = z.infer<typeof SourceMetaSchema>;

export const ChapterMetaSchema = z.object({
  chapterId: z.string().min(1),
  tier: z.enum(['listening_spell', 'reading_vocab', 'collocation']),
  ladderTier: z.enum(['rehab', 'core', 'mastery']).optional(),
  topicTag: z.string().optional(),
  examScope: z.enum(['general', 'ielts', 'cet']).optional(),
  title: z.string().min(1),
  subtitle: z.string().default(''),
  itemCount: z.number().int().nonnegative().default(0),
  ieltsCoreCount: z.number().int().nonnegative().optional(),
  cet4CoreCount: z.number().int().nonnegative().optional(),
  cet6CoreCount: z.number().int().nonnegative().optional(),
});

export type ChapterMeta = z.infer<typeof ChapterMetaSchema>;

export const ListeningItemSchema = z.object({
  itemId: z.string().min(1),
  module: z.literal('listening').default('listening'),
  chapterId: z.string().default('scene_accommodation'),
  chapterTitle: z.string().default('听力拼写核心场景'),
  topicTag: z.string().optional(),
  word: z.string().min(1),
  answers: z.array(z.string().min(1)).min(1),
  pos: z.string().default('n.'),
  phonetic: z.string().default(''),
  zh: z.string().min(1),
  contextBefore: z.string().default(''),
  contextAfter: z.string().default(''),
  wordLimit: z.string().default('NO MORE THAN TWO WORDS'),
  speakText: z.string().default(''),
  audioUrl: z.string().optional(),
  tags: z.array(z.string()).default([]),
  rules: z.array(z.string()).optional(),
  source: SourceMetaSchema.optional(),
  contentHash: z.string().default(''),
});

export const ReadingVocabItemSchema = z.object({
  itemId: z.string().min(1),
  tier: z.literal('reading_vocab').default('reading_vocab'),
  ladderTier: z.enum(['rehab', 'core', 'mastery']).optional(),
  chapterId: z.string().min(1),
  chapterTitle: z.string().default(''),
  word: z.string().min(1),
  phonetic: z.string().default(''),
  pos: z.string().default('n.'),
  zh: z.string().min(1),
  cefr: z.string().optional(),
  exampleEn: z.string().optional(),
  exampleZh: z.string().optional(),
  examTags: z.array(ExamSyllabusTagSchema).optional(),
  ieltsFocus: z.boolean().default(false),
  ieltsCore: z.boolean().optional(),
  cet4Core: z.boolean().optional(),
  cet6Core: z.boolean().optional(),
  source: SourceMetaSchema.optional(),
});

export type ReadingVocabItem = z.infer<typeof ReadingVocabItemSchema>;

export const ReadingVocabPackSchema = z.object({
  packId: z.string(),
  version: z.string().default('4.0.0'),
  units: z.array(ChapterMetaSchema).default([]),
  items: z.array(ReadingVocabItemSchema).default([]),
});

export const ThemeCollocationItemSchema = z.object({
  itemId: z.string().min(1),
  tier: z.literal('collocation').default('collocation'),
  chapterId: z.string().min(1),
  chapterTitle: z.string().default(''),
  topicTag: z.string().optional(),
  examScope: z.enum(['general', 'ielts', 'cet']).optional(),
  phrase: z.string().min(1),
  zh: z.string().min(1),
  exampleEn: z.string().optional(),
  exampleZh: z.string().optional(),
  clozeSentence: z.string().optional(),
  source: SourceMetaSchema.optional(),
});

export type ThemeCollocationItem = z.infer<typeof ThemeCollocationItemSchema>;

export const ParaphrasePairSchema = z.object({
  stem: z.string(),
  passage: z.string(),
  zh: z.string(),
});

export const ReadingItemSchema = z.object({
  itemId: z.string().min(1),
  module: z.literal('reading').default('reading'),
  topic: z.string().min(1),
  tokens: z.array(z.string()).min(10),
  anchorTokenIndices: z.array(z.number().int().nonnegative()).min(1),
  statement: z.string().min(1),
  answer: z.enum(['TRUE', 'FALSE', 'NOT GIVEN']),
  trapType: z.string().default('synonym_paraphrase'),
  explanation: z.string().min(1),
  paraphrases: z.array(ParaphrasePairSchema).default([]),
  tags: z.array(z.string()).default(['reading_tfng']),
  source: SourceMetaSchema.optional(),
  contentHash: z.string().default(''),
});

export const CollocationPairSchema = z.object({
  phrase: z.string().min(1),
  zh: z.string().min(1),
});

export const WritingDictoglossBlankSchema = z.object({
  start: z.number().int().nonnegative(),
  end: z.number().int().positive(),
  answer: z.string().min(1),
  kind: z.enum(['cohesion', 'collocation', 'data']),
  zh: z.string().optional(),
});

export const WritingModelParagraphSchema = z.object({
  paraId: z.string().min(1),
  role: z.enum(['intro', 'overview', 'body1', 'body2', 'body3', 'conclusion']),
  zhSummary: z.string().default(''),
  text: z.string().min(20),
  blanks: z.array(WritingDictoglossBlankSchema).min(1),
});

export type WritingDictoglossBlank = z.infer<typeof WritingDictoglossBlankSchema>;
export type WritingModelParagraph = z.infer<typeof WritingModelParagraphSchema>;

export const WritingItemSchema = z.object({
  itemId: z.string().min(1),
  module: z.literal('writing').default('writing'),
  taskType: z.enum(['task1', 'task2']),
  title: z.string().min(1),
  archetypeTag: z.string().optional(),
  topicTag: z.string().default('general'),
  prompt: z.string().min(1),
  visualKind: z.enum(['svg', 'markdownTable', 'image', 'none']).default('none'),
  visualData: z.string().default(''),
  trTrapAlert: z.string().default(''),
  scaffold: z.array(z.string()).default([]),
  collocations: z.array(CollocationPairSchema).default([]),
  modelParagraphs: z.array(WritingModelParagraphSchema).default([]),
  tags: z.array(z.string()).default(['writing']),
  source: SourceMetaSchema.optional(),
  contentHash: z.string().default(''),
});

export const SpeakingPart3Schema = z.object({
  question: z.string().min(1),
  angle_hint: z.string().default(''),
});

export const SpeakingItemSchema = z.object({
  itemId: z.string().min(1),
  module: z.literal('speaking').default('speaking'),
  part: z.enum(['part1', 'part2_3']).default('part2_3'),
  category: z.string().default(''),
  topicTag: z.string().optional(),
  title: z.string().min(1),
  linkedThemes: z.array(z.string()).default([]),
  cueCard: z.string().min(1),
  bullets: z.array(z.string()).default([]),
  sampleKeywords: z.string().default(''),
  hiddenStoryNotes: z.string().default(''),
  part3Questions: z.array(SpeakingPart3Schema).min(1),
  collocations: z.array(CollocationPairSchema).default([]),
  tags: z.array(z.string()).default(['speaking']),
  source: SourceMetaSchema.optional(),
  contentHash: z.string().default(''),
});

export const CorpusPackSchema = z.object({
  packId: z.string().min(1),
  packName: z.string().min(1),
  version: z.string().default('4.0.0'),
  chapters: z
    .object({
      listening: z.array(ChapterMetaSchema).default([]),
      readingVocab: z.array(ChapterMetaSchema).default([]),
      collocations: z.array(ChapterMetaSchema).default([]),
    })
    .optional(),
  listening: z.array(ListeningItemSchema).default([]),
  collocations: z.array(ThemeCollocationItemSchema).default([]),
  reading: z.array(ReadingItemSchema).default([]),
  writing: z.array(WritingItemSchema).default([]),
  speaking: z.array(SpeakingItemSchema).default([]),
});

export type ListeningItem = z.infer<typeof ListeningItemSchema>;
export type ReadingItem = z.infer<typeof ReadingItemSchema>;
export type WritingItem = z.infer<typeof WritingItemSchema>;
export type SpeakingItem = z.infer<typeof SpeakingItemSchema>;
export type CorpusPack = z.infer<typeof CorpusPackSchema>;

// ==================== Self-Contained FSRS Card & V8/V9 Progress Records (Single-Source Zod) ====================
export type CardKind = z.infer<typeof CardKindSchema>;
export type CardSnapshot = z.infer<typeof CardSnapshotV8Schema>;
export type FsrsCardRecord = z.infer<typeof FsrsCardRecordSchema>;
export type ReviewLogRecord = z.infer<typeof ReviewLogRecordSchema>;
export type ItemProgressRecord = Omit<z.infer<typeof ItemProgressRecordSchema>, 'module'> & {
  module: z.infer<typeof ItemProgressRecordSchema>['module'] | 'phonetics';
};
export type DailyActivityRecord = z.infer<typeof DailyActivityRecordSchema>;
export type ErrorTag = ErrorTagV9;
export type MistakeEventRecord = z.infer<typeof MistakeEventRecordSchema>;

const BandScoreStringSchema = z
  .union([z.string(), z.number()])
  .transform((v) => String(v).trim())
  .refine(
    (s) => {
      const n = Number(s);
      return Number.isFinite(n) && n >= 0 && n <= 9 && Math.abs(n * 2 - Math.round(n * 2)) < 1e-6;
    },
    { message: '分数必须在 0~9 之间且步长为 0.5' }
  );

const EssayCriterionReviewSchema = z.object({
  band: BandScoreStringSchema,
  comment: z.string().min(1),
  evidence: z.string().default(''),
});

export const AiEssayReviewSchema = z.object({
  overallBand: BandScoreStringSchema,
  trOrTa: EssayCriterionReviewSchema,
  cc: EssayCriterionReviewSchema,
  lr: EssayCriterionReviewSchema,
  gra: EssayCriterionReviewSchema,
  recommendedCollocations: z
    .array(z.object({ phrase: z.string().min(1), zh: z.string().min(1) }))
    .default([]),
});

export type AiEssayReview = z.infer<typeof AiEssayReviewSchema>;

export const SpeakingPronunciationFixSchema = z.object({
  wordOrPhrase: z.string().min(1),
  issueZh: z.string().min(1),
  tipZh: z.string().min(1),
  timestampHint: z.string().optional(),
});

export type SpeakingPronunciationFix = z.infer<typeof SpeakingPronunciationFixSchema>;

export const AiSpeakingReviewSchema = z.object({
  fluencyAndCoherence: z.object({
    band: BandScoreStringSchema,
    comment: z.string().min(1),
    evidence: z.string().default(''),
  }),
  lexicalResource: z.object({
    band: BandScoreStringSchema,
    comment: z.string().min(1),
    evidence: z.string().default(''),
  }),
  grammaticalRangeAndAccuracy: z.object({
    band: BandScoreStringSchema,
    comment: z.string().min(1),
    evidence: z.string().default(''),
  }),
  pronunciationBand: BandScoreStringSchema.optional(),
  pronunciationNote: z
    .string()
    .default('基于文字转写无法评估发音与语调（Pronunciation 不予评分）'),
  verbatimTranscript: z.string().optional(),
  pronunciationFixes: z.array(SpeakingPronunciationFixSchema).optional(),
  upgradedExpressions: z
    .array(z.object({ phrase: z.string().min(1), zh: z.string().min(1) }))
    .default([]),
});

export type AiSpeakingReview = z.infer<typeof AiSpeakingReviewSchema>;

export type RevisionIssueTag =
  | 'grammar'
  | 'repetition'
  | 'missing_cohesion'
  | 'overlong_sentence';

export type WritingSentenceRevision = z.infer<typeof WritingSentenceRevisionSchema>;
export type WritingDraftRecord = z.infer<typeof WritingDraftRecordSchema>;
export type SpeakingTakeRecord = z.infer<typeof SpeakingTakeRecordSchema>;
export type SpeakingSessionRecord = z.infer<typeof SpeakingSessionRecordSchema>;

export const PLAN_FOUNDATION_MODULE_IDS = [
  'vocab_screener',
  'clinic',
  'sentences100',
  'sentence_builder',
  'immersion_library',
  'fausa',
] as const;

export const PLAN_IELTS_MODULE_IDS = [
  'listening',
  'reading',
  'writing',
  'speaking',
] as const;

export const PlanConfigurableModuleIdSchema = z.enum([
  ...PLAN_FOUNDATION_MODULE_IDS,
  ...PLAN_IELTS_MODULE_IDS,
]);

export type PlanConfigurableModuleId = z.infer<typeof PlanConfigurableModuleIdSchema>;

export interface PlaylistStep {
  stepId: string;
  module:
    | 'fsrs'
    | 'vocab_screener'
    | 'clinic'
    | 'listening'
    | 'reading'
    | 'writing'
    | 'speaking'
    | 'paraphrase'
    | 'sentences100'
    | 'sentence_builder'
    | 'immersion_library'
    | 'fausa';
  badge: string;
  title: string;
  description: string;
  targetCount: number;
  filterTag?: string;
  atomId?: string;
  stageIndex?: 1 | 2 | 3 | 4;
  targetHash?: string;
  itemIds?: string[];
  reason?: string;
  estimatedMinutes: number;
  isRemediation?: boolean;
}

export interface StudyPlanRecord {
  dayKey: string;
  source: 'L0_LOCAL' | 'L1_API' | 'L1_CLIPBOARD';
  version: number;
  headline: string;
  summary: string;
  dueLockedCount: number;
  newCardsQuota: number;
  playlist: PlaylistStep[];
  updatedAt: number;
}

export const AiCoachPlanResponseSchema = z.object({
  encouragementHeadline: z.string().min(1),
  encouragementSummary: z.string().default(''),
  newCardsQuota: z.number().min(0).max(15).default(5),
  focusListeningTag: z.string().default('plural_trap'),
  focusReadingTrap: z.string().default('comparative_unmentioned'),
  recommendedOutputMode: z.enum(['writing_task1', 'writing_task2', 'speaking']).default('writing_task1'),
});

export type AiCoachPlanResponse = z.infer<typeof AiCoachPlanResponseSchema>;

export type OnboardingStage = 'welcome' | 'placement' | 'first_try' | 'done';

export type UserProfileRecord = z.infer<typeof UserProfileRecordSchema>;
