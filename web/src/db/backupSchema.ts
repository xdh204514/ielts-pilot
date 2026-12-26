import { jsonrepair } from 'jsonrepair';
import { z } from 'zod';
import {
  ExternalResourceBookmarkSchema,
  SlideHighlightSchema,
  StageIdSchema,
} from '../types/curriculum';
import { AiEssayReviewSchema } from '../types/pack';

export const DEFAULT_MAX_BACKUP_BYTES = 50 * 1024 * 1024; // 50 MB initial iPad Safari memory guard (F3)
export const V7_SYNC_CODE_PREFIX = 'IELTS_PILOT_V7:';

const LEGACY_PREFIXES = ['IELTS_PILOT_V5:', 'IELTS_PILOT_V4:', 'IELTS_PILOT_V32:', 'IELTS_PILOT_V3:'];

const CardSnapshotV7Schema = z.object({
  word: z.string(),
  cardKind: z.enum([
    'listening_spell',
    'reading_synonym',
    'writing_collocation',
    'sentence_build',
    'concept',
  ]),
  prompt: z.string(),
  answers: z.array(z.string()).min(1),
  phonetic: z.string().optional(),
  pos: z.string().optional(),
  zhHint: z.string().optional(),
  clozePattern: z.string().optional(),
  contextSentence: z.string().optional(),
  audioUrl: z.string().optional(),
  detail: z.string().optional(),
  syllables: z.array(z.string()).optional(),
  morphemeTip: z.string().optional(),
  slideId: z.string().optional(),
  lessonId: z.string().optional(),
  conceptBadge: z.string().optional(),
  headline: z.string().optional(),
  question: z.string().optional(),
  options: z.array(z.string()).optional(),
  correctIndex: z.number().int().nonnegative().optional(),
  why: z.string().optional(),
  exampleSentence: z.string().optional(),
  exampleZh: z.string().optional(),
  exampleHighlights: z.array(SlideHighlightSchema).optional(),
});

const FsrsCardV7Schema = z.object({
  cardId: z.string().min(1),
  itemId: z.string().min(1),
  source: z.string(),
  cardType: z.enum(['vocab', 'collocation', 'sentence', 'concept']).optional(),
  lessonId: z.string().optional(),
  lessonIds: z.array(z.string()).optional(),
  lastOptionOrder: z.array(z.string()).optional(),
  snapshot: CardSnapshotV7Schema,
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
  state: z.number().int().nonnegative(),
  last_review: z.number().optional(),
});

const ReviewLogV7Schema = z.object({
  eventId: z.string().min(1),
  cardId: z.string().min(1),
  rating: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  lessonId: z.string().optional(),
  practiceOnly: z.boolean().optional(),
  clientTs: z.number(),
  synced: z.union([z.literal(0), z.literal(1)]),
});

const ItemProgressV7Schema = z.object({
  itemId: z.string().min(1),
  module: z.enum([
    'listening',
    'reading',
    'writing',
    'speaking',
    'reading_vocab',
    'collocation',
    'paraphrase',
    'sentences100',
  ]),
  chapterId: z.string(),
  lessonId: z.string().optional(),
  lessonIds: z.array(z.string()).optional(),
  lessonOutcomes: z.record(z.string(), z.boolean()).optional(),
  status: z.enum(['mastered', 'mistake']),
  attempts: z.number().int().nonnegative(),
  correctCount: z.number().int().nonnegative(),
  bestLatencyMs: z.number().optional(),
  spellingTier: z.union([z.literal(1), z.literal(2), z.literal(3)]).optional(),
  spellingStreak: z.number().int().nonnegative().optional(),
  updatedAt: z.number(),
});

const DailyActivityV7Schema = z.object({
  dayKey: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  reviewsCount: z.number().int().nonnegative(),
  listeningCount: z.number().int().nonnegative(),
  readingCount: z.number().int().nonnegative(),
  outputCount: z.number().int().nonnegative(),
  completedSteps: z.array(z.string()),
});

const ErrorTagV7Schema = z.enum([
  'plural_omission',
  'double_consonant',
  'vowel_order',
  'slow_reflex',
  'listening_distractor',
  'listening_wordlimit',
  'tfng_overinference',
  'reading_anchor_miss',
]);

const MistakeEventV7Schema = z.object({
  eventId: z.string().min(1),
  dayKey: z.string(),
  ts: z.number(),
  module: z.enum(['fsrs', 'listening', 'reading', 'writing', 'speaking', 'cambridge']),
  itemId: z.string(),
  target: z.string(),
  userInput: z.string(),
  errorTags: z.array(ErrorTagV7Schema),
  deviceType: z.enum(['desktop-kb', 'touch-pad']),
  synced: z.union([z.literal(0), z.literal(1)]),
});

const RevisionIssueTagV7Schema = z.enum([
  'grammar',
  'repetition',
  'missing_cohesion',
  'overlong_sentence',
]);

const WritingSentenceRevisionV7Schema = z.object({
  sentenceIndex: z.number().int().nonnegative(),
  before: z.string(),
  after: z.string(),
  issueTags: z.array(RevisionIssueTagV7Schema),
  issueMessages: z.array(z.string()).optional(),
  keptOriginal: z.boolean().optional(),
  keepReason: z.string().optional(),
  resolved: z.boolean(),
});

const WritingDraftV7Schema = z.object({
  draftId: z.string().min(1),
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
  revisions: z.array(WritingSentenceRevisionV7Schema).optional(),
  updatedAt: z.number(),
  lastReview: AiEssayReviewSchema.optional(),
});

const PlaylistStepV7Schema = z.object({
  stepId: z.string().min(1),
  module: z.enum([
    'fsrs',
    'listening',
    'reading',
    'writing',
    'speaking',
    'lesson',
    'exemption_quiz',
    'paraphrase',
    'sentences100',
  ]),
  badge: z.string(),
  title: z.string(),
  description: z.string(),
  targetCount: z.number().int().nonnegative(),
  filterTag: z.string().optional(),
  lessonId: z.string().optional(),
  stageId: z.string().optional(),
  itemIds: z.array(z.string()).optional(),
  reason: z.string().optional(),
  estimatedMinutes: z.number().nonnegative(),
});

const StudyPlanV7Schema = z.object({
  dayKey: z.string(),
  source: z.enum(['L0_LOCAL', 'L1_API', 'L1_CLIPBOARD']),
  version: z.number().int().nonnegative(),
  headline: z.string(),
  summary: z.string(),
  dueLockedCount: z.number().int().nonnegative(),
  newCardsQuota: z.number().int().nonnegative(),
  playlist: z.array(PlaylistStepV7Schema),
  updatedAt: z.number(),
});

const LessonProgressV7Schema = z.object({
  lessonId: z.string().min(1),
  stageId: StageIdSchema,
  arenaJumpModule: z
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
    .optional(),
  status: z.enum(['completed', 'in_progress']),
  stars: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]).optional(),
  trialCompleted: z.boolean().optional(),
  trialStar: z.boolean().optional(),
  stepsDone: z.number().int().nonnegative().optional(),
  bestSolvedRatio: z.number().optional(),
  star3EvidenceAt: z.number().optional(),
  star3SelfReported: z.boolean().optional(),
  completedSteps: z.number().int().nonnegative(),
  enrolledVocabCount: z.number().int().nonnegative(),
  completedAt: z.number().optional(),
  updatedAt: z.number(),
});

const LessonAttemptV7Schema = z.object({
  attemptId: z.string().min(1),
  lessonId: z.string().min(1),
  startedAt: z.number(),
  finishedAt: z.number(),
  drillResults: z.array(
    z.object({
      drillIndex: z.number().int().nonnegative(),
      kind: z.string(),
      correct: z.boolean(),
      attempts: z.number().int().nonnegative(),
      hintsUsed: z.number().int().nonnegative(),
      revealed: z.boolean(),
      skipped: z.enum(['no_mic', 'self_report', 'user_skip']).optional(),
      solved: z.boolean(),
    })
  ),
  earnedStars: z.union([z.literal(0), z.literal(1), z.literal(2)]),
});

export const SerializedSpeakingTakeV7Schema = z.object({
  takeId: z.string().min(1),
  topicId: z.string().min(1),
  slotKey: z.string().min(1),
  lessonId: z.string().optional(),
  audioBase64: z.string().optional(),
  mimeType: z.string().min(1),
  durationSec: z.number().nonnegative(),
  recordedAt: z.number(),
  pinned: z.boolean().optional(),
  transcript: z.string().optional(),
});
export type SerializedSpeakingTakeV7 = z.infer<typeof SerializedSpeakingTakeV7Schema>;

const SpeakingSessionMetaV7Schema = z.object({
  sessionId: z.string().min(1),
  title: z.string(),
  keywords: z.string(),
  updatedAt: z.number(),
});

const CefrLevelNumSchema = z.union([
  z.literal(0),
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
]);

const RoadmapV7Schema = z.object({
  assessedAt: z.string(),
  mode: z.enum(['zero_base_direct', 'cat_assessed']),
  estimatedBand: z.enum(['<4.0', '4.0', '4.5-5.0', '5.5-6.5', '7.0+']),
  targetBand: z.enum(['6.0', '6.5', '7.0', '7.5']),
  dailyMinutes: z.union([z.literal(30), z.literal(60), z.literal(90), z.literal(120)]),
  levels: z.object({
    vocab: CefrLevelNumSchema,
    grammar: CefrLevelNumSchema,
    listening: CefrLevelNumSchema,
    logic: CefrLevelNumSchema,
  }),
  radarScores: z.object({
    vocab: z.number(),
    grammar: z.number(),
    listening: z.number(),
    logic: z.number(),
  }),
  entryStageId: StageIdSchema,
  pendingExemptStageIds: z.array(StageIdSchema),
  exemptStageIds: z.array(StageIdSchema),
  remainingTotalHours: z.number(),
  highlightedLessonIds: z.array(z.string()),
  weakestDimension: z.enum(['vocab', 'grammar', 'listening', 'logic']),
  estimatedWeeksToComplete: z.number(),
});

const UserProfileV7Schema = z.object({
  id: z.literal('singleton'),
  targetPreset: z.enum(['6.0', '6.5', '7.0+']),
  defaultSpeed: z.union([z.literal(1.0), z.literal(1.2), z.literal(1.4)]),
  accent: z.enum(['en-GB', 'en-AU']),
  examDate: z.string().optional(),
  soundEnabled: z.boolean().optional(),
  splitSoftKeyboard: z.boolean().optional(),
  importedPacks: z.array(
    z.object({
      packId: z.string().min(1),
      packName: z.string().min(1),
      version: z.string().min(1),
      importedAt: z.number(),
    })
  ),
  streakDays: z.number().int().nonnegative(),
  lastActiveDayKey: z.string(),
  onboardingDone: z.boolean().optional(),
  onboardingStage: z.enum(['welcome', 'placement', 'first_lesson', 'done']).optional(),
  dailyGoalMinutes: z.union([z.literal(15), z.literal(30), z.literal(60)]).optional(),
  reminderTime: z.string().optional(),
  firstDayLessonId: z.string().optional(),
  firstDayTrialDone: z.boolean().optional(),
  firstDayCompletedAt: z.number().optional(),
  postOnboardingOpens: z.number().int().nonnegative().optional(),
  showAllArenaEntrances: z.boolean().optional(),
  ttsSourceMode: z.enum(['auto', 'system_only']).optional(),
  backupReminderDisabled: z.boolean().optional(),
  lastBackupExportedAt: z.number().optional(),
  roadmap: RoadmapV7Schema.optional(),
});

export const ProgressSnapshotV7Schema = z.object({
  schemaVersion: z.literal(7),
  format: z.enum(['sync_code', 'full_file']).default('full_file'),
  exportedAt: z.number(),
  profile: UserProfileV7Schema.optional(),
  fsrsCards: z.array(FsrsCardV7Schema),
  reviewLogs: z.array(ReviewLogV7Schema),
  itemProgress: z.array(ItemProgressV7Schema),
  dailyActivity: z.array(DailyActivityV7Schema),
  mistakeLedger: z.array(MistakeEventV7Schema),
  writingDrafts: z.array(WritingDraftV7Schema),
  studyPlans: z.array(StudyPlanV7Schema),
  lessonProgress: z.array(LessonProgressV7Schema).default([]),
  lessonAttempts: z.array(LessonAttemptV7Schema).default([]),
  resourceBookmarks: z.array(ExternalResourceBookmarkSchema).default([]),
  speakingSessions: z.array(SpeakingSessionMetaV7Schema).default([]),
  speakingTakes: z.array(SerializedSpeakingTakeV7Schema).default([]),
});

export type ProgressSnapshotV7 = z.infer<typeof ProgressSnapshotV7Schema>;

export interface BackupPreviewInfo {
  snapshot: ProgressSnapshotV7;
  cardsCount: number;
  lessonsCount: number;
  logsCount: number;
  takesCount: number;
  unplayableAudioCount: number;
  unplayableMimes: string[];
  exportedAt: number;
}

export function encodeBytesToBase64Chunked(bytes: Uint8Array): string {
  const CHUNK = 0x8000;
  const parts: string[] = [];
  for (let i = 0; i < bytes.length; i += CHUNK) {
    const slice = bytes.subarray(i, i + CHUNK);
    parts.push(String.fromCharCode(...slice));
  }
  return btoa(parts.join(''));
}

export function decodeBase64ToBytes(b64: string): Uint8Array {
  const clean = b64.trim();
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export async function blobToBase64Chunked(blob: Blob): Promise<string> {
  const buf = await blob.arrayBuffer();
  return encodeBytesToBase64Chunked(new Uint8Array(buf));
}

export function base64ToBlob(b64: string, mimeType: string): Blob {
  const bytes = decodeBase64ToBytes(b64);
  return new Blob([bytes], { type: mimeType });
}

export function canPlayAudioMimeType(mimeType: string): boolean {
  if (typeof document === 'undefined') return true;
  try {
    const audio = document.createElement('audio');
    if (typeof audio.canPlayType !== 'function') return true;
    const baseMime = mimeType.split(';')[0].trim();
    const res = audio.canPlayType(mimeType) || audio.canPlayType(baseMime);
    return res === 'probably' || res === 'maybe';
  } catch {
    return true;
  }
}

function assertNotLegacyPayload(rawObj: unknown): void {
  if (rawObj && typeof rawObj === 'object' && 'schemaVersion' in rawObj) {
    const sv = (rawObj as { schemaVersion?: unknown }).schemaVersion;
    if (sv !== undefined && sv !== 7) {
      throw new Error('该备份来自旧版本，V7 不再支持');
    }
  }
}

export function parseAndValidateBackupV7(rawInput: string): BackupPreviewInfo {
  const trimmed = (rawInput || '').trim();
  if (!trimmed) {
    throw new Error('备份内容为空，请选择有效的 V7 备份文件或粘贴同步码');
  }

  for (const legacyPrefix of LEGACY_PREFIXES) {
    if (trimmed.startsWith(legacyPrefix)) {
      throw new Error('该备份来自旧版本，V7 不再支持');
    }
  }

  let jsonStr = trimmed;
  if (trimmed.startsWith(V7_SYNC_CODE_PREFIX)) {
    const b64 = trimmed.slice(V7_SYNC_CODE_PREFIX.length).trim();
    if (!b64) {
      throw new Error('同步码内容为空或不完整');
    }
    try {
      const bytes = decodeBase64ToBytes(b64);
      jsonStr = new TextDecoder().decode(bytes);
    } catch {
      throw new Error('V7 同步码 Base64 解码失败，请确认复制完整');
    }
  }

  let parsedRaw: unknown;
  try {
    parsedRaw = JSON.parse(jsonStr);
  } catch {
    // F3 #8: Only attempt jsonrepair when strict JSON.parse fails, AND still validate strictly through Zod!
    // Never repair clearly truncated JSON missing its closing brace unless jsonrepair produces a complete valid V7 object;
    // furthermore reject blatantly truncated input that doesn't end with '}'
    if (!jsonStr.trimEnd().endsWith('}')) {
      throw new Error('备份 JSON 文件被截断或不完整，已拒绝导入以保护本地数据');
    }
    try {
      const repaired = jsonrepair(jsonStr);
      parsedRaw = JSON.parse(repaired);
    } catch {
      throw new Error('无法解析备份 JSON 格式，请检查文件是否损坏');
    }
  }

  if (!parsedRaw || typeof parsedRaw !== 'object' || Array.isArray(parsedRaw)) {
    throw new Error('备份格式无效：根节点必须是 V7 备份对象');
  }

  assertNotLegacyPayload(parsedRaw);

  const result = ProgressSnapshotV7Schema.safeParse(parsedRaw);
  if (!result.success) {
    const firstIssue = result.error.issues[0];
    const pathStr = firstIssue ? firstIssue.path.join('.') || 'root' : 'unknown';
    throw new Error(`备份数据结构校验未通过（字段 ${pathStr}：${firstIssue?.message || '格式错误'}）`);
  }

  const snapshot = result.data;
  const unplayableSet = new Set<string>();
  let unplayableAudioCount = 0;
  for (const t of snapshot.speakingTakes) {
    if (!canPlayAudioMimeType(t.mimeType)) {
      unplayableAudioCount++;
      unplayableSet.add(t.mimeType);
    }
  }

  return {
    snapshot,
    cardsCount: snapshot.fsrsCards.length,
    lessonsCount: snapshot.lessonProgress.length,
    logsCount: snapshot.reviewLogs.length,
    takesCount: snapshot.speakingTakes.length,
    unplayableAudioCount,
    unplayableMimes: Array.from(unplayableSet),
    exportedAt: snapshot.exportedAt,
  };
}
