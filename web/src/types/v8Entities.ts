import { z } from 'zod';
import type {
  AssessmentDimension,
  CefrLevelNum,
  EstimatedBandV7,
} from './curriculum';
import {
  AiEssayReviewSchema,
  AiSpeakingReviewSchema,
  ErrorTagSchema,
  ExamSyllabusTagSchema,
  LEGACY_ERROR_TAGS,
  PlanConfigurableModuleIdSchema,
  SlideHighlightSchema,
  SourceMetaSchema,
  TtsAccentSchema,
  type ErrorTag,
  type ErrorTagV9,
  type ExamSyllabusTag,
  type LegacyErrorTag,
  type NamespacedErrorTag,
  type TtsAccent,
} from './pack';

export {
  ErrorTagSchema,
  ExamSyllabusTagSchema,
  LEGACY_ERROR_TAGS,
  TtsAccentSchema,
  type ErrorTag,
  type ErrorTagV9,
  type ExamSyllabusTag,
  type LegacyErrorTag,
  type NamespacedErrorTag,
  type TtsAccent,
};

// ==================== V8 / V9 Global Target, Dual-Axis Profile & Learner Core ====================
export const TargetLevelV8Schema = z.enum(['rehab_55', 'ielts_65_70', 'mastery_75_plus']);
export type TargetLevelV8 = z.infer<typeof TargetLevelV8Schema>;

export const BaseCefrLevelSchema = z.enum(['Pre-A2', 'A2', 'B1', 'B2', 'C1']);
export type BaseCefrLevel = z.infer<typeof BaseCefrLevelSchema>;

export const BenchmarkTrackIdSchema = z.enum(['general', 'ielts', 'cet4', 'cet6']);
export type BenchmarkTrackId = z.infer<typeof BenchmarkTrackIdSchema>;

export const TrackEnrollmentSchema = z.object({
  trackId: BenchmarkTrackIdSchema,
  targetScoreLabel: z.string().min(1),
  examDate: z.string().optional(),
  updatedAt: z.number(),
});
export type TrackEnrollment = z.infer<typeof TrackEnrollmentSchema>;

export interface UserProfileV9Fields {
  userId?: string;
  deviceId: string;
  baseCefr: BaseCefrLevel;
  activeTrackId: BenchmarkTrackId;
  enrolledTracks: Partial<Record<BenchmarkTrackId, TrackEnrollment>>;
  accent: 'en-GB' | 'en-US' | 'en-AU';
  updatedAt: number;
}

export const LocalAcousticVadMetricsSchema = z.object({
  totalDurationSec: z.number().nonnegative(),
  voicedDurationSec: z.number().nonnegative(),
  voicedRatio: z.number().min(0).max(1),
  pauseCountOver350Ms: z.number().int().nonnegative(),
  maxPauseMs: z.number().nonnegative(),
});
export type LocalAcousticVadMetrics = z.infer<typeof LocalAcousticVadMetricsSchema>;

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
  completedStagesMask: z.number().int().min(0).max(15).optional(),
  lastStageIndex: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]).optional(),
  updatedAt: z.number().optional(),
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
  untestedDimensions?: AssessmentDimension[];
}

export const CatProfileV8Schema = z.object({
  assessedAt: z.number(),
  mode: z.enum(['cat_assessed', 'direct_start']),
  dimLevels: z.object({
    vocab: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
    grammar: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
    listening: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
    logic: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  }),
  dimScores: z.object({
    vocab: z.number(),
    grammar: z.number(),
    listening: z.number(),
    logic: z.number(),
  }),
  estimatedBand: z.enum(['<4.0', '4.0', '4.5-5.0', '5.5-6.5', '7.0+']),
  weakestDimension: z.enum(['vocab', 'grammar', 'listening', 'logic']),
  exemptedAtomIds: z.array(z.string()).default([]),
  untestedDimensions: z.array(z.enum(['vocab', 'grammar', 'listening', 'logic'])).optional(),
});

// ==================== Single-Source Runtime & Backup Entity Schemas (V8 / V9) ====================
export const CardKindSchema = z.enum([
  'listening_spell',
  'reading_synonym',
  'writing_collocation',
  'sentence_build',
  'concept',
  'root',
  'rule',
]);

export const CardSnapshotV8Schema = z.object({
  word: z.string(),
  cardKind: CardKindSchema,
  prompt: z.string(),
  answers: z.array(z.string()).min(1),
  phonetic: z.string().optional(),
  pos: z.string().optional(),
  zhHint: z.string().optional(),
  clozePattern: z.string().optional(),
  contextSentence: z.string().optional(),
  frontClozeSentence: z.string().optional(),
  audioUrl: z.string().optional(),
  detail: z.string().optional(),
  syllables: z.array(z.string()).optional(),
  morphemeTip: z.string().optional(),
  topicTag: z.string().optional(),
  encounters: z.array(FsrsCardEncounterSchema).max(5).optional(),
  mySentence: z.string().optional(),
  requiredPatterns: z.array(z.string()).optional(),
  atomId: z.string().optional(),
  rootId: z.string().optional(),
  rootFormula: z.string().optional(),
  rootSiblings: z.array(z.string()).optional(),
  slideId: z.string().optional(),
  conceptBadge: z.string().optional(),
  headline: z.string().optional(),
  question: z.string().optional(),
  options: z.array(z.string()).optional(),
  correctIndex: z.number().int().nonnegative().optional(),
  why: z.string().optional(),
  exampleSentence: z.string().optional(),
  exampleZh: z.string().optional(),
  exampleHighlights: z.array(SlideHighlightSchema).optional(),
  conceptVariants: z
    .array(
      z.object({
        variantId: z.string().min(1),
        question: z.string().min(1),
        options: z.array(z.string().min(1)),
        correctIndex: z.number().int().nonnegative(),
        whyCorrectZh: z.string().min(1),
        distractorDiagnoses: z
          .array(
            z.object({
              optionIndex: z.number().int().nonnegative(),
              errorTag: z.lazy(() => ErrorTagSchema).optional(),
              diagnosisZh: z.string().min(1),
            })
          )
          .optional(),
        speakText: z.string().optional(),
        exampleSentence: z.string().optional(),
        exampleZh: z.string().optional(),
      })
    )
    .optional(),
  remediationRoute: z
    .object({
      unitId: z.string().min(1),
      atomId: z.string().min(1).optional(),
      stageIndex: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]).optional(),
      sliceId: z.string().min(1).optional(),
      targetHash: z.string().min(1),
      labelZh: z.string().min(1).optional(),
    })
    .optional(),
});

export const FsrsCardRecordSchema = z.object({
  cardId: z.string().min(1),
  itemId: z.string().min(1),
  headword: z.string().optional(),
  source: z.string(),
  cardType: FsrsCardTypeV8Schema,
  lastOptionOrder: z.array(z.string()).optional(),
  snapshot: CardSnapshotV8Schema,
  errataUpdated: z.boolean().optional(),
  spellingTier: z.union([z.literal(1), z.literal(2), z.literal(3)]).optional(),
  spellingStreak: z.number().int().nonnegative().optional(),
  due: z.number(),
  stability: z.number(),
  difficulty: z.number(),
  elapsed_days: z.number(),
  scheduled_days: z.number(),
  learning_steps: z.number(),
  reps: z.number().int().nonnegative(),
  lapses: z.number().int().nonnegative(),
  totalWrongCount: z.number().int().nonnegative().optional(),
  consecutiveWrongCount: z.number().int().nonnegative().optional(),
  state: z.number().int().nonnegative(),
  last_review: z.number().optional(),
  updatedAt: z.number().optional(),
});

export const ReviewLogRecordSchema = z.object({
  eventId: z.string().min(1),
  cardId: z.string().min(1),
  rating: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  practiceOnly: z.boolean().optional(),
  clientTs: z.number(),
  revokedAt: z.number().optional(),
  synced: z.union([z.literal(0), z.literal(1)]),
});

export const ItemProgressModuleSchema = z.enum([
  'listening',
  'reading',
  'writing',
  'speaking',
  'reading_vocab',
  'collocation',
  'paraphrase',
  'sentences100',
  'sentence_builder',
  'immersion_library',
  'fausa',
  'guide',
  'drill',
]);

export const ItemProgressRecordSchema = z.object({
  itemId: z.string().min(1),
  trackId: BenchmarkTrackIdSchema.optional(),
  module: ItemProgressModuleSchema,
  chapterId: z.string(),
  status: z.enum(['mastered', 'mistake']),
  attempts: z.number().int().nonnegative(),
  correctCount: z.number().int().nonnegative(),
  bestLatencyMs: z.number().optional(),
  spellingTier: z.union([z.literal(1), z.literal(2), z.literal(3)]).optional(),
  spellingStreak: z.number().int().nonnegative().optional(),
  updatedAt: z.number(),
});

export const DailyActivityRecordSchema = z.object({
  dayKey: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  reviewsCount: z.number().int().nonnegative(),
  listeningCount: z.number().int().nonnegative(),
  readingCount: z.number().int().nonnegative(),
  outputCount: z.number().int().nonnegative(),
  completedSteps: z.array(z.string()),
});

export const DailyActivityShardRecordSchema = z.object({
  dayKey: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  deviceId: z.string().min(1),
  reviewsCount: z.number().int().nonnegative(),
  listeningCount: z.number().int().nonnegative(),
  readingCount: z.number().int().nonnegative(),
  outputCount: z.number().int().nonnegative(),
  completedSteps: z.array(z.string()),
  updatedAt: z.number(),
});
export type DailyActivityShardRecord = z.infer<typeof DailyActivityShardRecordSchema>;

export const MistakeEventRecordSchema = z.object({
  eventId: z.string().min(1),
  dayKey: z.string(),
  ts: z.number(),
  trackId: BenchmarkTrackIdSchema.optional(),
  module: z.enum(['fsrs', 'listening', 'reading', 'writing', 'speaking', 'cambridge', 'clinic']),
  itemId: z.string(),
  target: z.string(),
  userInput: z.string(),
  errorTags: z.array(ErrorTagSchema),
  atomIds: z.array(z.string()).default([]),
  revokedAt: z.number().optional(),
  deviceType: z.enum(['desktop-kb', 'touch-pad']),
  synced: z.union([z.literal(0), z.literal(1)]),
});

export const RevisionIssueTagSchema = z.enum([
  'grammar',
  'repetition',
  'missing_cohesion',
  'overlong_sentence',
]);

export const WritingSentenceRevisionSchema = z.object({
  sentenceIndex: z.number().int().nonnegative(),
  before: z.string(),
  after: z.string(),
  issueTags: z.array(RevisionIssueTagSchema),
  issueMessages: z.array(z.string()).optional(),
  keptOriginal: z.boolean().optional(),
  keepReason: z.string().optional(),
  resolved: z.boolean(),
});

export const WritingDraftRecordSchema = z.object({
  draftId: z.string().min(1),
  trackId: BenchmarkTrackIdSchema.optional(),
  promptId: z.string().optional(),
  taskType: z.enum(['task1', 'task2']),
  paragraphSubtype: z.string().optional(),
  lessonId: z.string().optional(),
  promptTitle: z.string(),
  content: z.string(),
  wordCount: z.number().int().nonnegative(),
  selfCheckPassed: z.boolean().optional(),
  revision: z.union([z.literal(1), z.literal(2)]).optional(),
  parentDraftId: z.string().optional(),
  revisions: z.array(WritingSentenceRevisionSchema).optional(),
  updatedAt: z.number(),
  lastReview: AiEssayReviewSchema.optional(),
});

export const SpeakingTakeRecordSchema = z.object({
  takeId: z.string().min(1),
  trackId: BenchmarkTrackIdSchema.optional(),
  topicId: z.string().min(1),
  slotKey: z.string().min(1),
  lessonId: z.string().optional(),
  mediaId: z.string().min(1),
  hasLocalBlob: z.boolean(),
  remoteAudioKey: z.string().optional(),
  mimeType: z.string().min(1),
  durationSec: z.number().nonnegative(),
  recordedAt: z.number(),
  updatedAt: z.number(),
  pinned: z.boolean().optional(),
  transcript: z.string().optional(),
  vadMetrics: LocalAcousticVadMetricsSchema.optional(),
  lastReview: AiSpeakingReviewSchema.optional(),
});

export const AudioUploadStatusSchema = z.enum(['local_only', 'pending', 'uploaded']);
export type AudioUploadStatus = z.infer<typeof AudioUploadStatusSchema>;

export interface AudioBlobRecord {
  mediaId: string;
  blob: Blob;
  mimeType: string;
  byteSize: number;
  uploadStatus: AudioUploadStatus;
  createdAt: number;
}

export const SpeakingSessionRecordSchema = z.object({
  sessionId: z.string().min(1),
  title: z.string(),
  keywords: z.string(),
  updatedAt: z.number(),
});

export const ExamAttemptRecordSchema = z.object({
  attemptId: z.string().min(1),
  trackId: BenchmarkTrackIdSchema,
  skill: z.enum(['listening', 'reading', 'writing', 'translation', 'speaking']),
  itemId: z.string().min(1),
  score: z.number().optional(),
  maxScore: z.number().optional(),
  answersJson: z.string().optional(),
  createdAt: z.number(),
  updatedAt: z.number(),
});
export type ExamAttemptRecord = z.infer<typeof ExamAttemptRecordSchema>;

export const ByocDocumentRecordSchema = z.object({
  docId: z.string().min(1),
  title: z.string().min(1),
  rawText: z.string(),
  sourceUrl: z.string().optional(),
  createdAt: z.number().optional(),
  updatedAt: z.number(),
});
export type ByocDocumentRecord = z.infer<typeof ByocDocumentRecordSchema>;

export const SyncOutboxRecordSchema = z.object({
  seq: z.number().int().positive().optional(),
  entityTable: z.string().min(1),
  entityKey: z.string().min(1),
  op: z.enum(['upsert', 'revoke', 'delete']).default('upsert'),
  payloadJson: z.string().optional(),
  createdAt: z.number(),
});
export type SyncOutboxRecord = z.infer<typeof SyncOutboxRecordSchema>;

export const UserProfileRecordSchema = z.object({
  id: z.literal('singleton'),
  userId: z.string().optional(),
  deviceId: z.string().optional(),
  baseCefr: BaseCefrLevelSchema.optional(),
  activeTrackId: BenchmarkTrackIdSchema.optional(),
  enrolledTracks: z
    .object({
      general: TrackEnrollmentSchema.optional(),
      ielts: TrackEnrollmentSchema.optional(),
      cet4: TrackEnrollmentSchema.optional(),
      cet6: TrackEnrollmentSchema.optional(),
    })
    .optional(),
  targetLevel: TargetLevelV8Schema,
  pureEnglishMode: z.boolean(),
  dailyMinutes: DailyMinutesV8Schema,
  defaultSpeed: z.union([z.literal(1.0), z.literal(1.2), z.literal(1.4)]),
  accent: TtsAccentSchema,
  examDate: z.string().optional(),
  soundEnabled: z.boolean().optional(),
  splitSoftKeyboard: z.boolean().optional(),
  importedPacks: z.array(
    z.object({
      packId: z.string(),
      packName: z.string(),
      version: z.string(),
      importedAt: z.number(),
    })
  ),
  streakDays: z.number().int().nonnegative(),
  lastActiveDayKey: z.string(),
  onboardingDone: z.boolean().optional(),
  onboardingStage: z.enum(['welcome', 'placement', 'first_try', 'done']).optional(),
  reminderTime: z.string().optional(),
  firstDayTrialDone: z.boolean().optional(),
  firstDayCompletedAt: z.number().optional(),
  postOnboardingOpens: z.number().int().nonnegative().optional(),
  ttsSourceMode: z.enum(['auto', 'system_only']).optional(),
  backupReminderDisabled: z.boolean().optional(),
  lastBackupExportedAt: z.number().optional(),
  catProfile: CatProfileV8Schema.optional(),
  mutedPlanModules: z.array(PlanConfigurableModuleIdSchema).optional(),
  pinnedPlanModule: PlanConfigurableModuleIdSchema.optional(),
  pinnedAtDayKey: z.string().optional(),
  fausaLastActId: z.string().optional(),
  fausaLastLineIndex: z.number().int().nonnegative().optional(),
  fausaSubtitleMode: z.enum(['bilingual', 'en_only', 'cn_only', 'blind']).optional(),
  fausaPlaybackRate: z.number().min(0.5).max(2).optional(),
  updatedAt: z.number().optional(),
});

// ==================== V8 Manifest & English Time Machine Entity Schemas ====================
export const V8TopicTagEntrySchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  en: z.string().default(''),
});
export type V8TopicTagEntry = z.infer<typeof V8TopicTagEntrySchema>;

export const V8ClinicAtomGroupSchema = z.enum([
  'spelling_redline',
  'syntax_tree',
  'output_redline',
  'phonetics_clinic',
  'root_family',
  'paraphrase_bank',
  'l2_grammar_course',
  'l2_phonetics_course',
  'l2_spelling_course',
  'l2_morphology_course',
  'l2_paraphrase_course',
  'ielts_strategy_course',
]);
export type V8ClinicAtomGroup = z.infer<typeof V8ClinicAtomGroupSchema>;

export const V8ClinicAtomRegistryEntrySchema = z.object({
  atomId: z.string().min(1),
  domain: AtomDomainSchema,
  group: V8ClinicAtomGroupSchema,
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
