import { z } from 'zod';
import { CollocationPairSchema, SourceMetaSchema } from './pack';
import type { ErrorTagV9 } from './v8';

const TRACK_LEGACY_ERROR_TAGS = new Set<string>([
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
]);

const TrackErrorTagSchema = z
  .string()
  .min(1)
  .refine(
    (s): s is ErrorTagV9 =>
      TRACK_LEGACY_ERROR_TAGS.has(s) ||
      /^(?:core|ielts|cet|cet4|cet6|general):[A-Za-z0-9_.-]+$/.test(s),
    {
      message:
        '错因标签必须为既有 12 类枚举或带命名空间字符串（core:* / ielts:* / cet:* / cet4:* / cet6:* / general:*）',
    }
  );

const TrackUnifiedTopicTagSchema = z.enum([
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

const TrackSpeakerSchema = z.object({
  id: z.string().min(1),
  role: z.string().min(1),
  accent: z.string().default('UK'),
  voice: z.string().optional(),
});

const TrackReadingParagraphSchema = z.object({
  label: z.string().min(1),
  text: z.string().min(1),
});

// ==================== V9 PR-3.1 Multi-Track Benchmark Packs (cet4 / cet6 / general) ====================
export const NonIeltsTrackIdSchema = z.enum(['cet4', 'cet6', 'general']);
export type NonIeltsTrackId = z.infer<typeof NonIeltsTrackIdSchema>;

export const TrackRubricIdSchema = z.enum([
  'cet4_15pt_v1',
  'cet6_15pt_v1',
  'cefr_practical_v1',
]);
export type TrackRubricId = z.infer<typeof TrackRubricIdSchema>;

export const TrackListeningCueRefSchema = z.object({
  cueId: z.string().min(1),
  speaker: z.string().min(1),
  voice: z.string().min(1),
  startSec: z.number().positive(),
  endSec: z.number().positive(),
  text: z.string().min(1),
});
export type TrackListeningCueRef = z.infer<typeof TrackListeningCueRefSchema>;

export const TrackListeningQuestionSchema = z.object({
  questionId: z.string().min(1),
  qType: z.enum(['mcq', 'gap_completion']),
  prompt: z.string().min(1),
  options: z.array(z.string().min(1)).length(4).optional(),
  wordLimit: z.number().int().positive().optional(),
  answer: z.string().min(1),
  acceptedAnswers: z.array(z.string().min(1)).optional(),
  evidenceCueId: z.string().min(1),
  evidenceQuote: z.string().min(1),
  distractorNoteZh: z.string().min(1),
  explanationZh: z.string().min(1),
  errorTag: TrackErrorTagSchema,
});
export type TrackListeningQuestion = z.infer<typeof TrackListeningQuestionSchema>;

export const TrackListeningPassageSchema = z.object({
  passageId: z.string().min(1),
  sectionKind: z.enum([
    'short_news',
    'long_conversation',
    'passage_listening',
    'academic_lecture',
    'workplace_meeting',
    'daily_service',
  ]),
  topicTag: TrackUnifiedTopicTagSchema,
  title: z.string().min(1),
  subtitle: z.string().min(1),
  recommendedMinutes: z.number().int().positive(),
  audioUrl: z.string().min(1),
  spriteJsonUrl: z.string().min(1),
  spriteLessonId: z.string().min(1),
  spriteStageId: z.string().default('v8'),
  audioType: z.enum(['synthetic', 'human']).default('synthetic'),
  synthesisLabel: z.string().default('合成语音（Kokoro）'),
  speakers: z.array(TrackSpeakerSchema).min(1),
  cues: z.array(TrackListeningCueRefSchema).min(3),
  questions: z.array(TrackListeningQuestionSchema).min(2),
  source: SourceMetaSchema,
});
export type TrackListeningPassage = z.infer<typeof TrackListeningPassageSchema>;

export const BankedClozeLetterSchema = z.enum([
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O',
]);
export type BankedClozeLetter = z.infer<typeof BankedClozeLetterSchema>;

export const TrackBankedClozeWordSchema = z.object({
  letter: BankedClozeLetterSchema,
  word: z.string().min(1),
  pos: z.string().min(2),
  morphHintZh: z.string().min(1),
  zh: z.string().min(1),
});
export type TrackBankedClozeWord = z.infer<typeof TrackBankedClozeWordSchema>;

export const TrackBankedClozeBlankSchema = z.object({
  blankNumber: z.number().int().min(1).max(10),
  answerLetter: BankedClozeLetterSchema,
  answerWord: z.string().min(1),
  expectedPos: z.string().min(2),
  slotSyntaxHintZh: z.string().min(1),
  explanationZh: z.string().min(1),
  errorTag: TrackErrorTagSchema,
});
export type TrackBankedClozeBlank = z.infer<typeof TrackBankedClozeBlankSchema>;

export const TrackBankedClozePassageSchema = z.object({
  passageId: z.string().min(1),
  topicTag: TrackUnifiedTopicTagSchema,
  title: z.string().min(1),
  subtitle: z.string().min(1),
  recommendedMinutes: z.number().int().positive(),
  wordCount: z.number().int().positive(),
  passageText: z.string().min(80),
  wordBank: z.array(TrackBankedClozeWordSchema).length(15),
  blanks: z.array(TrackBankedClozeBlankSchema).length(10),
  source: SourceMetaSchema,
});
export type TrackBankedClozePassage = z.infer<typeof TrackBankedClozePassageSchema>;

export const TrackParagraphMatchingStatementSchema = z.object({
  statementId: z.string().min(1),
  statementNumber: z.number().int().min(1).max(10),
  statement: z.string().min(1),
  answerParagraph: z.string().regex(/^[A-Z]$/),
  evidenceQuote: z.string().min(1),
  paraphraseNoteZh: z.string().min(1),
  explanationZh: z.string().min(1),
  errorTag: TrackErrorTagSchema,
});
export type TrackParagraphMatchingStatement = z.infer<typeof TrackParagraphMatchingStatementSchema>;

export const TrackParagraphMatchingPassageSchema = z.object({
  passageId: z.string().min(1),
  topicTag: TrackUnifiedTopicTagSchema,
  title: z.string().min(1),
  subtitle: z.string().min(1),
  recommendedMinutes: z.number().int().positive(),
  wordCount: z.number().int().positive(),
  allowRepeatedParagraphs: z.boolean().default(true),
  paragraphs: z.array(TrackReadingParagraphSchema).min(10),
  distractorParagraphs: z.array(z.string().regex(/^[A-Z]$/)).min(1),
  statements: z.array(TrackParagraphMatchingStatementSchema).length(10),
  source: SourceMetaSchema,
});
export type TrackParagraphMatchingPassage = z.infer<typeof TrackParagraphMatchingPassageSchema>;

export const TrackCarefulReadingQuestionSchema = z.object({
  questionId: z.string().min(1),
  qType: z.enum(['mcq', 'tfng', 'gap_completion']).default('mcq'),
  prompt: z.string().min(1),
  paragraphRef: z.string().optional(),
  wordLimit: z.number().int().positive().optional(),
  options: z.array(z.string().min(1)).length(4).optional(),
  answer: z.string().min(1),
  acceptedAnswers: z.array(z.string().min(1)).optional(),
  evidenceParagraph: z.string().min(1),
  evidenceQuote: z.string().min(1),
  errorTag: TrackErrorTagSchema,
  explanationZh: z.string().min(1),
  tutorGuide: z
    .object({
      plainAnalogy: z.string().optional(),
      stepByStep: z.array(z.string()).default([]),
      commonQuestions: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
    })
    .optional(),
});
export type TrackCarefulReadingQuestion = z.infer<typeof TrackCarefulReadingQuestionSchema>;

export const TrackCarefulReadingPassageSchema = z.object({
  passageId: z.string().min(1),
  tier: z.enum(['medium_450', 'full_800']),
  topicTag: TrackUnifiedTopicTagSchema,
  title: z.string().min(1),
  subtitle: z.string().min(1),
  recommendedMinutes: z.number().int().positive(),
  wordCount: z.number().int().positive(),
  paragraphs: z.array(TrackReadingParagraphSchema).min(3),
  questions: z.array(TrackCarefulReadingQuestionSchema).min(4),
  source: SourceMetaSchema,
});
export type TrackCarefulReadingPassage = z.infer<typeof TrackCarefulReadingPassageSchema>;

export const TrackWritingPromptSchema = z.object({
  promptId: z.string().min(1),
  taskType: z.enum([
    'cet4_practical_letter',
    'cet4_outline_essay',
    'cet6_commentary_essay',
    'workplace_email',
    'project_postmortem',
  ]),
  rubricId: TrackRubricIdSchema,
  topicTag: TrackUnifiedTopicTagSchema,
  title: z.string().min(1),
  scenarioZh: z.string().min(1),
  promptEn: z.string().min(1),
  minWords: z.number().int().positive(),
  maxWords: z.number().int().positive(),
  recommendedMinutes: z.number().int().positive(),
  visualSvg: z.string().optional(),
  outlineScaffold: z.array(z.string().min(1)).min(3),
  collocations: z.array(CollocationPairSchema).min(4),
  pitfallAlertZh: z.string().min(1),
  modelEssayEn: z.string().min(40),
  modelEssayZh: z.string().min(20),
  errorTag: TrackErrorTagSchema,
  source: SourceMetaSchema,
});
export type TrackWritingPrompt = z.infer<typeof TrackWritingPromptSchema>;

export const TrackTranslationSegmentSchema = z.object({
  segmentId: z.string().min(1),
  zh: z.string().min(1),
  referenceEn: z.string().min(1),
  keyPatterns: z.array(z.string().min(1)).min(1),
  upgradeTipZh: z.string().min(1),
  errorTag: TrackErrorTagSchema,
});
export type TrackTranslationSegment = z.infer<typeof TrackTranslationSegmentSchema>;

export const TrackTranslationPromptSchema = z.object({
  translationId: z.string().min(1),
  rubricId: z.enum(['cet4_15pt_v1', 'cet6_15pt_v1']),
  topicTag: TrackUnifiedTopicTagSchema,
  title: z.string().min(1),
  themeCategory: z.enum([
    'chinese_culture',
    'social_development',
    'history_heritage',
    'economy_scitech',
  ]),
  recommendedMinutes: z.number().int().positive(),
  hanziCount: z.number().int().positive(),
  sourceParagraphZh: z.string().min(80),
  referenceParagraphEn: z.string().min(80),
  vocabularyScaffold: z.array(CollocationPairSchema).min(4),
  segments: z.array(TrackTranslationSegmentSchema).min(3),
  source: SourceMetaSchema,
});
export type TrackTranslationPrompt = z.infer<typeof TrackTranslationPromptSchema>;

export const TrackSpeakingPromptSchema = z.object({
  speakingId: z.string().min(1),
  taskKind: z.enum(['status_report_2min', 'scenario_response', 'campus_topic_talk']),
  rubricId: TrackRubricIdSchema,
  topicTag: TrackUnifiedTopicTagSchema,
  title: z.string().min(1),
  scenarioZh: z.string().min(1),
  promptEn: z.string().min(1),
  prepSeconds: z.number().int().positive(),
  speakSeconds: z.number().int().positive(),
  structureBullets: z.array(z.string().min(1)).min(3),
  usefulChunks: z.array(CollocationPairSchema).min(4),
  followUpQuestions: z
    .array(
      z.object({
        questionEn: z.string().min(1),
        angleHintZh: z.string().min(1),
      })
    )
    .min(2),
  sampleResponseEn: z.string().min(40),
  errorTag: TrackErrorTagSchema,
  source: SourceMetaSchema,
});
export type TrackSpeakingPrompt = z.infer<typeof TrackSpeakingPromptSchema>;

export const V8TrackBenchmarkPackSchema = z.object({
  packId: z.string().min(1),
  trackId: NonIeltsTrackIdSchema,
  version: z.string().min(1),
  titleZh: z.string().min(1),
  rubricId: TrackRubricIdSchema,
  stats: z.object({
    listeningPassages: z.number().int().nonnegative(),
    listeningQuestions: z.number().int().nonnegative(),
    bankedClozePassages: z.number().int().nonnegative(),
    paragraphMatchingPassages: z.number().int().nonnegative(),
    carefulReadingPassages: z.number().int().nonnegative(),
    writingPrompts: z.number().int().nonnegative(),
    translationPrompts: z.number().int().nonnegative(),
    speakingPrompts: z.number().int().nonnegative(),
  }),
  sections: z.object({
    listening: z.array(TrackListeningPassageSchema).min(1),
    bankedCloze: z.array(TrackBankedClozePassageSchema).default([]),
    paragraphMatching: z.array(TrackParagraphMatchingPassageSchema).default([]),
    carefulReading: z.array(TrackCarefulReadingPassageSchema).min(1),
    writing: z.array(TrackWritingPromptSchema).min(1),
    translation: z.array(TrackTranslationPromptSchema).default([]),
    speaking: z.array(TrackSpeakingPromptSchema).default([]),
  }),
  source: SourceMetaSchema,
});
export type V8TrackBenchmarkPack = z.infer<typeof V8TrackBenchmarkPackSchema>;
