import { z } from 'zod';
import { parseDirtyJsonWithSchema } from '../engine/parseDirtyAiJson';
import {
  checkSentenceGrammarRedlines,
  computeWordMinimalDiff,
  type MinimalDiffSegment,
} from '../engine/sentenceBuilderEngine';
import { lookupEnglishWord } from '../engine/wordLookup';
import {
  askContextualTutor as askLegacyContextualTutor,
  buildCefrAdaptiveTutorSystemPrompt,
  buildContextualTutorClipboardPrompt,
  buildEssayReviewPromptForClipboard,
  buildSpeakingReviewPromptForClipboard,
  callOpenAiCompatible,
  isByokConfigured,
  isVaultEncrypted,
  isVaultSessionUnlocked,
  parseDirtyEssayReviewText,
  parseDirtySpeakingReviewText,
  type ContextualTutorScene,
} from '../providers/aiCoach';
import {
  getAiTransportPreference,
  subscribeAiCapabilityChange,
} from '../hooks/useAiCapabilityStatus';
import {
  applyRefreshedTokenHeader,
  getCloudAuthSession,
  getCloudAuthToken,
  getSyncFetchImpl,
  isTerminalAuthErrorCode,
  logoutCloudAccount,
  resolveCloudApiBaseUrl,
  subscribeCloudAuth,
} from '../sync/authClient';
import { mapTrackErrorToFoundationAtoms, type TrackSkillSpec } from '../tracks/registry';
import type {
  AiEssayReview,
  AiSpeakingReview,
  BaseCefrLevel,
  BenchmarkTrackId,
  ErrorTag,
  LocalAcousticVadMetrics,
  SpeakingPronunciationFix,
} from '../types/pack';

export type { LocalAcousticVadMetrics, MinimalDiffSegment, SpeakingPronunciationFix };

export interface AiSentenceEvalRequest {
  trackId: BenchmarkTrackId;
  mode: 'micro_sentence' | 'cet_paragraph_translation';
  sourceZh: string;
  userEn: string;
  referenceEn: string;
  targetPatterns?: string[];
}

export interface AiSentenceEvalResult {
  verdict: 'pass' | 'polish' | 'needs_fix';
  score?: number;
  feedbackZh: string;
  correctedEn: string;
  minimalDiff: MinimalDiffSegment[];
  clinicAtomIds: string[];
  errorTags?: ErrorTag[];
  sourceLabel: string;
  clipboardPrompt?: string;
}

export interface AiWritingDeltaReview {
  improvedSummaryZh: string;
  resolvedIssues: string[];
  remainingIssues: string[];
  scoreDeltaLabel?: string;
}

export interface AiWritingEvalRequest {
  trackId: BenchmarkTrackId;
  rubricId: TrackSkillSpec['rubricId'];
  taskType: string;
  promptText: string;
  visualSummary?: string;
  draftText: string;
  priorDraftText?: string;
}

export interface AiWritingEvalResult {
  trackId: BenchmarkTrackId;
  rubricId: TrackSkillSpec['rubricId'];
  overallScoreLabel: string;
  essayReview?: AiEssayReview;
  feedbackZh?: string;
  dimensions: Array<{
    id: string;
    labelZh: string;
    scoreLabel: string;
    comment: string;
    evidence: string;
  }>;
  recommendedCollocations: Array<{ phrase: string; zh: string }>;
  deltaReview?: AiWritingDeltaReview;
  clinicAtomIds: string[];
  sourceLabel: string;
  clipboardPrompt?: string;
}

export interface AiSpeakingEvalRequest {
  trackId: BenchmarkTrackId;
  partLabel: string;
  promptText: string;
  vadMetrics: LocalAcousticVadMetrics;
  audioBlob?: Blob;
  mediaId?: string;
  remoteAudioKey?: string;
  transcript?: string;
}

export interface AiSpeakingEvalResult {
  trackId: BenchmarkTrackId;
  overallScoreLabel?: string;
  vadMetrics: LocalAcousticVadMetrics;
  silenceBlocked: boolean;
  verbatimTranscript?: string;
  pronunciationFixes?: SpeakingPronunciationFix[];
  speakingReview?: AiSpeakingReview;
  feedbackZh: string;
  upgradedExpressions: Array<{ phrase: string; zh: string }>;
  clinicAtomIds: string[];
  sourceLabel: string;
  clipboardPrompt?: string;
}

export interface AiContextualTutorRequest {
  scene: string;
  baseCefr: BaseCefrLevel;
  trackId: BenchmarkTrackId;
  questionStem: string;
  passageOrTranscript?: string;
  userWrongAnswer?: string;
  officialExplanation: string;
  userFollowupQuestion: string;
  priorTurn?: { q: string; a: string };
  plainAnalogy?: string;
  stepByStep?: string[];
}

export interface AiWordInContextRequest {
  word: string;
  sentence: string;
  baseCefr: BaseCefrLevel;
}

export interface AiWordInContextResult {
  pos: string;
  contextualZh: string;
  note: string;
}

export interface AiExamNoteSplitCard {
  word: string;
  zh: string;
  note: string;
  errorTag: ErrorTag;
  isSpelling: boolean;
}

export interface AiExamNoteSplitRequest {
  trackId: BenchmarkTrackId;
  rawText: string;
}

export interface AiExamNoteSplitResult {
  cards: AiExamNoteSplitCard[];
  sourceLabel: string;
}

export interface AiGateway {
  evaluateSentenceOrTranslation(req: AiSentenceEvalRequest): Promise<AiSentenceEvalResult>;
  evaluateWriting(req: AiWritingEvalRequest): Promise<AiWritingEvalResult>;
  evaluateSpeaking(req: AiSpeakingEvalRequest): Promise<AiSpeakingEvalResult>;
  askContextualTutor(req: AiContextualTutorRequest): Promise<{ answer: string; sourceLabel: string }>;
  explainWordInContext(req: AiWordInContextRequest): Promise<AiWordInContextResult>;
  splitExamMistakeNotes(req: AiExamNoteSplitRequest): Promise<AiExamNoteSplitResult>;
}

export interface AiTransport {
  readonly transportId: string;
  evaluateSentenceOrTranslation?(req: AiSentenceEvalRequest): Promise<AiSentenceEvalResult>;
  evaluateWriting?(req: AiWritingEvalRequest): Promise<AiWritingEvalResult>;
  evaluateSpeaking?(req: AiSpeakingEvalRequest): Promise<AiSpeakingEvalResult>;
  askContextualTutor?(req: AiContextualTutorRequest): Promise<{ answer: string; sourceLabel: string }>;
  explainWordInContext?(req: AiWordInContextRequest): Promise<AiWordInContextResult>;
  splitExamMistakeNotes?(req: AiExamNoteSplitRequest): Promise<AiExamNoteSplitResult>;
}

export class TutorFallbackRequiredError extends Error {
  readonly kind: 'api_error' | 'vault_locked' | 'unconfigured';
  readonly clipboardPrompt: string;

  constructor(
    kind: 'api_error' | 'vault_locked' | 'unconfigured',
    message: string,
    clipboardPrompt: string
  ) {
    super(message);
    this.name = 'TutorFallbackRequiredError';
    this.kind = kind;
    this.clipboardPrompt = clipboardPrompt;
  }
}

export function getAiGatewayVaultStatus(): {
  byokConfigured: boolean;
  vaultEncrypted: boolean;
  sessionUnlocked: boolean;
} {
  return {
    byokConfigured: isByokConfigured(),
    vaultEncrypted: isVaultEncrypted(),
    sessionUnlocked: isVaultSessionUnlocked(),
  };
}

const SentenceEvalLlmJsonSchema = z.object({
  verdict: z.enum(['pass', 'polish', 'needs_fix']),
  score: z.number().min(0).max(100).optional(),
  feedbackZh: z.string().min(1),
  correctedEn: z.string().min(1),
  errorTags: z.array(z.string()).default([]),
  clinicAtomIds: z.array(z.string()).default([]),
});

const GenericWritingLlmJsonSchema = z.object({
  overallScoreLabel: z.string().min(1),
  dimensions: z
    .array(
      z.object({
        id: z.string().min(1),
        labelZh: z.string().min(1),
        scoreLabel: z.string().min(1),
        comment: z.string().min(1),
        evidence: z.string().default(''),
      })
    )
    .min(1),
  recommendedCollocations: z
    .array(z.object({ phrase: z.string().min(1), zh: z.string().min(1) }))
    .default([]),
  deltaReview: z
    .object({
      improvedSummaryZh: z.string().min(1),
      resolvedIssues: z.array(z.string()).default([]),
      remainingIssues: z.array(z.string()).default([]),
      scoreDeltaLabel: z.string().optional(),
    })
    .optional(),
  errorTags: z.array(z.string()).default([]),
});

const WordInContextLlmJsonSchema = z.object({
  pos: z.string().min(1),
  contextualZh: z.string().min(1),
  note: z.string().default(''),
});

const ExamNoteSplitLlmJsonSchema = z.object({
  cards: z
    .array(
      z.object({
        word: z.string().min(1),
        zh: z.string().min(1),
        note: z.string().default(''),
        errorTag: z.string().min(1),
        isSpelling: z.boolean().default(false),
      })
    )
    .min(1),
});

function coerceValidErrorTag(rawTag: string, trackId: BenchmarkTrackId): ErrorTag {
  const clean = (rawTag || '').trim();
  const legacySet = new Set<string>([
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
  if (
    legacySet.has(clean) ||
    /^(?:core|ielts|cet|cet4|cet6|general):[A-Za-z0-9_.-]+$/.test(clean)
  ) {
    return clean as ErrorTag;
  }
  if (trackId === 'cet4') return 'cet4:banked_cloze_pos';
  if (trackId === 'cet6') return 'cet6:banked_cloze_pos';
  if (trackId === 'general') return 'general:reading_paraphrase';
  return 'synonym_paraphrase';
}

function inferErrorTagFromNoteHint(
  hintText: string,
  trackId: BenchmarkTrackId
): { errorTag: ErrorTag; isSpelling: boolean } {
  const low = hintText.toLowerCase();
  if (/复数|plural/.test(low)) {
    return {
      errorTag: trackId === 'cet4' ? 'cet4:banked_cloze_inflection' : 'plural_omission',
      isSpelling: true,
    };
  }
  if (/拼写|双写|漏写|字母|spell|double/.test(low)) {
    return {
      errorTag:
        trackId === 'general' ? 'general:listening_minimal_pairs' : 'double_consonant',
      isSpelling: true,
    };
  }
  if (/听力|连读|弱读|新闻|对话|讲座|listen/.test(low)) {
    if (trackId === 'cet4') {
      return { errorTag: 'cet4:listening_news_keyfact', isSpelling: true };
    }
    if (trackId === 'cet6') {
      return { errorTag: 'cet6:lecture_listening_signpost', isSpelling: true };
    }
    if (trackId === 'general') {
      return { errorTag: 'general:listening_connected_speech', isSpelling: true };
    }
    return { errorTag: 'listening_distractor', isSpelling: true };
  }
  if (/15\s*选\s*10|选词|词性|pos\b/.test(low)) {
    return {
      errorTag: trackId === 'cet6' ? 'cet6:banked_cloze_pos' : 'cet4:banked_cloze_pos',
      isSpelling: false,
    };
  }
  if (/匹配|定位|matching/.test(low)) {
    if (trackId === 'cet4') return { errorTag: 'cet4:paragraph_matching', isSpelling: false };
    if (trackId === 'cet6') return { errorTag: 'cet6:paragraph_matching', isSpelling: false };
    return { errorTag: 'reading_anchor_miss', isSpelling: false };
  }
  if (/翻译|汉译英|双谓语|非谓语|句干|translat/.test(low)) {
    if (trackId === 'cet6') return { errorTag: 'cet6:translation_nonfinite', isSpelling: false };
    if (trackId === 'cet4') return { errorTag: 'cet4:translation_double_verb', isSpelling: false };
    return { errorTag: 'core:double_predicate', isSpelling: false };
  }
  if (/邮件|语域|复盘|register|tone/.test(low) && trackId === 'general') {
    return { errorTag: 'general:writing_register_tone', isSpelling: false };
  }
  if (trackId === 'general') {
    return { errorTag: 'general:reading_paraphrase', isSpelling: false };
  }
  return { errorTag: 'synonym_paraphrase', isSpelling: false };
}

/**
 * Deterministic zero-network multi-line / snippet parser for ExamReflowModal pasted-text card splitting.
 * Supports delimiter formats (`-`, `—`, `|`, `:`, `：`, `\t`), parenthetical Chinese glosses `word（释义）`,
 * inline English + CJK lines (`1. take into account 考虑到`), and English-only lines.
 * Strictly zero JS regex lookbehinds for Safari compatibility.
 */
export function parsePastedExamNotesLocally(
  rawText: string,
  trackId: BenchmarkTrackId = 'ielts'
): AiExamNoteSplitCard[] {
  const lines = (rawText || '')
    .split(/\r?\n|；(?=\s*[A-Za-z])/)
    .map((l) => l.trim())
    .filter(Boolean);

  const results: AiExamNoteSplitCard[] = [];
  const seenWords = new Set<string>();

  for (const rawLine of lines) {
    // Strip leading bullets or numbering like "1.", "2)", "•", "- "
    const line = rawLine.replace(/^(?:\d+[.)、]\s*|[-*•·]\s*)/, '').trim();
    if (!line) continue;

    let word = '';
    let zh = '';
    let note = '';

    // Extract optional trailing note in [brackets] or (备注/注意/原文...)
    let working = line;
    const bracketMatch = working.match(/^(.*?)\s*[\[【]([^\]】]+)[\]】]\s*$/);
    if (bracketMatch) {
      working = bracketMatch[1].trim();
      note = bracketMatch[2].trim();
    }

    // Case 1: Pipe-delimited `word | zh | note`
    if (working.includes('|')) {
      const parts = working.split('|').map((p) => p.trim()).filter(Boolean);
      if (parts.length >= 2) {
        word = parts[0];
        zh = parts[1];
        if (parts.length >= 3) {
          note = [note, parts.slice(2).join('；')].filter(Boolean).join(' · ');
        }
      }
    }

    // Case 2: Explicit separator (` — `, ` - `, `: `, `：`, `\t`, ` = `)
    if (!word) {
      const sepMatch = working.match(
        /^([A-Za-z][A-Za-z0-9'’\-\s/()]{0,60}?)\s*(?:\t+|—+|–+|\s-\s|[:：=])\s*(.+)$/
      );
      if (sepMatch) {
        word = sepMatch[1].trim();
        zh = sepMatch[2].trim();
      }
    }

    // Case 3: `word (中文释义)` or `word（中文释义）`
    if (!word) {
      const parenZh = working.match(
        /^([A-Za-z][A-Za-z0-9'’\-\s]{0,55}?)\s*[（(]([^()（）]*[\u4e00-\u9fff][^()（）]*)[)）](.*)$/
      );
      if (parenZh) {
        word = parenZh[1].trim();
        zh = parenZh[2].trim();
        const extra = parenZh[3].replace(/^[\s,，;；\-—:：]+/, '').trim();
        if (extra) note = [note, extra].filter(Boolean).join(' · ');
      }
    }

    // Case 4: Inline `english phrase [pos.] 中文释义`
    if (!word) {
      const cjkIdx = working.search(/[\u4e00-\u9fff]/);
      if (cjkIdx > 0) {
        let left = working.slice(0, cjkIdx).trim();
        let right = working.slice(cjkIdx).trim();
        const trailingPos = left.match(
          /^(.*?)\s+((?:n|v|vt|vi|adj|adv|prep|conj|phr)\.)\s*$/i
        );
        if (trailingPos && trailingPos[1].trim()) {
          left = trailingPos[1].trim();
          right = `${trailingPos[2]} ${right}`;
        }
        if (/^[A-Za-z]/.test(left)) {
          word = left;
          zh = right;
        }
      }
    }

    // Case 5: Pure English word or short phrase line (<= 6 words)
    if (!word && /^[A-Za-z][A-Za-z0-9'’\-\s]{1,50}$/.test(working)) {
      const tokens = working.split(/\s+/).filter(Boolean);
      if (tokens.length >= 1 && tokens.length <= 6) {
        word = working;
        zh = '';
      }
    }

    if (!word) continue;

    // Extract trailing parenthetical note inside `zh` such as `v. 恶化 (同义替换)`
    const zhNoteMatch = zh.match(/^(.*?)\s*[（(]([^()（）]{2,})[)）]\s*$/);
    if (zhNoteMatch && zhNoteMatch[1].trim()) {
      zh = zhNoteMatch[1].trim();
      note = [note, zhNoteMatch[2].trim()].filter(Boolean).join(' · ');
    }

    const cleanWord = word.replace(/^['"“”‘’]+|['"“”‘’]+$/g, '').trim();
    if (!cleanWord || !/[A-Za-z]{2,}/.test(cleanWord)) continue;
    const dedupeKey = cleanWord.toLowerCase();
    if (seenWords.has(dedupeKey)) continue;
    seenWords.add(dedupeKey);

    const inferred = inferErrorTagFromNoteHint(`${zh} ${note} ${rawLine}`, trackId);
    results.push({
      word: cleanWord,
      zh: zh.trim(),
      note: note.trim(),
      errorTag: inferred.errorTag,
      isSpelling: inferred.isSpelling,
    });
  }

  return results.slice(0, 25);
}

export function compileFlexibleTargetPattern(rawPattern: string): RegExp | null {
  const clean = (rawPattern || '').trim();
  if (!clean) return null;
  if (clean.includes('...')) {
    const escapedParts = clean
      .split(/\s*\.\.\.\s*/)
      .map((part) => part.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      .filter(Boolean);
    if (escapedParts.length === 0) return null;
    return new RegExp(escapedParts.join('(?:\\s+\\S+){0,8}\\s+'), 'i');
  }
  try {
    return new RegExp(clean, 'i');
  } catch {
    return new RegExp(clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  }
}

export function buildSentenceEvalClipboardPrompt(req: AiSentenceEvalRequest): string {
  const modeZh =
    req.mode === 'cet_paragraph_translation'
      ? '大学英语四六级段落汉译英（15 分制五档评分）'
      : '核心微造句（汉译英单句精批）';
  return [
    `请作为严谨的英语写作与翻译教练，批改以下【${modeZh}】作答，并只输出合法 JSON 对象：`,
    `中文原意：${req.sourceZh}`,
    `参考译文：${req.referenceEn}`,
    `学员英文作答：${req.userEn}`,
    '',
    '请严格按以下 JSON 结构返回：',
    JSON.stringify(
      {
        verdict: '<pass | polish | needs_fix>',
        ...(req.mode === 'cet_paragraph_translation' ? { score: 12 } : {}),
        feedbackZh: '<直指双谓语/主谓一致/时态/词伙搭配问题的精炼中文点评，不超过 120 字>',
        correctedEn: '<在保留学员合理表达前提下的最小改动地道英文句>',
        errorTags: ['<可选错因标签，如 core:double_predicate / core:sva_error / core:tense_passive>'],
      },
      null,
      2
    ),
  ].join('\n');
}

export function buildTutorClipboardPromptForGateway(req: AiContextualTutorRequest): string {
  const validScenes = new Set<ContextualTutorScene>([
    'clinic_diagram',
    'clinic_wrong',
    'sentences_revealed',
    'ielts_review',
    'guide_card',
    'byoc_syntax',
  ]);
  const scene: ContextualTutorScene = validScenes.has(req.scene as ContextualTutorScene)
    ? (req.scene as ContextualTutorScene)
    : 'guide_card';
  return buildContextualTutorClipboardPrompt({
    scene,
    baseCefr: req.baseCefr,
    trackId: req.trackId,
    title: req.questionStem,
    content: req.passageOrTranscript || req.questionStem,
    userAnswer: req.userWrongAnswer,
    officialExplanation: req.officialExplanation,
    plainAnalogy: req.plainAnalogy,
    stepByStep: req.stepByStep,
    priorTurn: req.priorTurn,
    question: req.userFollowupQuestion,
  });
}

function buildLocalDeterministicSentenceEval(req: AiSentenceEvalRequest): AiSentenceEvalResult {
  const trimmed = req.userEn.trim();
  const clipboardPrompt = buildSentenceEvalClipboardPrompt(req);
  if (!trimmed) {
    return {
      verdict: 'needs_fix',
      feedbackZh: '尚未输入英文译句，请先独立写出英文后再对照最小差异修订。',
      correctedEn: req.referenceEn,
      minimalDiff: computeWordMinimalDiff('', req.referenceEn),
      clinicAtomIds: [],
      sourceLabel: '本地句法与骨架诊断',
      clipboardPrompt,
    };
  }

  const redlines = checkSentenceGrammarRedlines(trimmed);
  const patternList = req.targetPatterns || [];
  let matchedPatterns = 0;
  let coreHit = patternList.length === 0;
  for (let i = 0; i < patternList.length; i++) {
    const compiled = compileFlexibleTargetPattern(patternList[i]);
    if (compiled && compiled.test(trimmed)) {
      matchedPatterns++;
      if (i === 0) coreHit = true;
    }
  }

  const clinicAtoms = new Set<string>();
  const errorTags: ErrorTag[] = [];
  for (const rl of redlines) {
    for (const a of rl.clinicAtomIds) clinicAtoms.add(a);
    errorTags.push(rl.errorTag);
  }

  if (redlines.length > 0) {
    return {
      verdict: 'needs_fix',
      feedbackZh: redlines.map((r) => `${r.titleZh}：${r.messageZh}`).join(' '),
      correctedEn: req.referenceEn,
      minimalDiff: computeWordMinimalDiff(trimmed, req.referenceEn),
      clinicAtomIds: Array.from(clinicAtoms),
      errorTags,
      sourceLabel: '本地句法红线诊断',
      clipboardPrompt,
    };
  }

  const ratio = patternList.length > 0 ? matchedPatterns / patternList.length : 1;
  const norm = (s: string) => s.replace(/[^a-z0-9'\s]+/gi, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
  const exactMatch = norm(trimmed) === norm(req.referenceEn);

  if (exactMatch || (coreHit && ratio >= 0.66)) {
    return {
      verdict: exactMatch ? 'pass' : 'polish',
      feedbackZh: exactMatch
        ? '句法主干与参考句完全一致，表达自然准确。'
        : '核心句法骨架准确且未触发双谓语/主谓不一致红线；可对照下方词级差异微调冠词与地道搭配。',
      correctedEn: req.referenceEn,
      minimalDiff: computeWordMinimalDiff(trimmed, req.referenceEn),
      clinicAtomIds: [],
      sourceLabel: '本地句法与骨架诊断',
      clipboardPrompt,
    };
  }

  clinicAtoms.add('atom:clinic:spine_l1_4');
  return {
    verdict: coreHit || matchedPatterns >= 1 ? 'polish' : 'needs_fix',
    feedbackZh:
      coreHit || matchedPatterns >= 1
        ? '已触达部分目标结构，但关键搭配或修饰成分尚不完整，请对照最小差异补全。'
        : '尚未用出目标核心句式，建议核对参考译文的动词骨架后重写一遍。',
    correctedEn: req.referenceEn,
    minimalDiff: computeWordMinimalDiff(trimmed, req.referenceEn),
    clinicAtomIds: Array.from(clinicAtoms),
    sourceLabel: '本地句法与骨架诊断',
    clipboardPrompt,
  };
}

export function createLocalThreeTierTransport(): AiTransport {
  return {
    transportId: 'local_three_tier',

    async evaluateSentenceOrTranslation(req: AiSentenceEvalRequest): Promise<AiSentenceEvalResult> {
      const localBaseline = buildLocalDeterministicSentenceEval(req);
      if (!req.userEn.trim()) return localBaseline;

      if (isByokConfigured() && isVaultSessionUnlocked()) {
        try {
          const prompt = buildSentenceEvalClipboardPrompt(req);
          const raw = await callOpenAiCompatible(
            'You are a rigorous English grammar and translation examiner. Output strictly valid JSON matching the requested schema.',
            prompt
          );
          const parsed = parseDirtyJsonWithSchema(raw, SentenceEvalLlmJsonSchema);
          const atomSet = new Set<string>([
            ...localBaseline.clinicAtomIds,
            ...parsed.clinicAtomIds,
          ]);
          for (const tag of parsed.errorTags) {
            for (const a of mapTrackErrorToFoundationAtoms(tag, req.trackId)) {
              atomSet.add(a);
            }
          }
          // Layer 1 redlines never get silently whitewashed by an overly lenient LLM verdict
          const finalVerdict: AiSentenceEvalResult['verdict'] =
            localBaseline.errorTags && localBaseline.errorTags.length > 0 && parsed.verdict === 'pass'
              ? 'needs_fix'
              : parsed.verdict;

          return {
            verdict: finalVerdict,
            score: parsed.score,
            feedbackZh:
              localBaseline.errorTags && localBaseline.errorTags.length > 0
                ? `${localBaseline.feedbackZh}\nAI 补充点评：${parsed.feedbackZh}`
                : parsed.feedbackZh,
            correctedEn: parsed.correctedEn,
            minimalDiff: computeWordMinimalDiff(req.userEn, parsed.correctedEn),
            clinicAtomIds: Array.from(atomSet),
            errorTags: localBaseline.errorTags,
            sourceLabel: '个人直连模型',
            clipboardPrompt: localBaseline.clipboardPrompt,
          };
        } catch {
          return localBaseline;
        }
      }

      return localBaseline;
    },

    async evaluateWriting(req: AiWritingEvalRequest): Promise<AiWritingEvalResult> {
      const isIelts = req.rubricId === 'ielts_band9_v1';
      if (isIelts && !req.priorDraftText) {
        const taskType: 'task1' | 'task2' = req.taskType === 'task1' ? 'task1' : 'task2';
        const clipboardPrompt = buildEssayReviewPromptForClipboard({
          taskType,
          promptText: req.promptText,
          trTrapAlert: req.visualSummary,
          essayText: req.draftText,
        });
        if (!isByokConfigured() || !isVaultSessionUnlocked()) {
          throw new TutorFallbackRequiredError(
            isVaultEncrypted() && !isVaultSessionUnlocked() ? 'vault_locked' : 'unconfigured',
            '未启用直连 API Key，可使用免 Key 剪贴板批改指令',
            clipboardPrompt
          );
        }
        const rawReply = await callOpenAiCompatible(
          'You are an objective IELTS Writing examiner. Output strictly valid JSON matching the requested schema without score inflation.',
          clipboardPrompt
        );
        const essayReview = parseDirtyEssayReviewText(rawReply);
        return {
          trackId: req.trackId,
          rubricId: req.rubricId,
          overallScoreLabel: `Band ${essayReview.overallBand}`,
          essayReview,
          dimensions: [
            {
              id: 'trOrTa',
              labelZh: taskType === 'task1' ? 'TA 任务完成度' : 'TR 任务回应度',
              scoreLabel: essayReview.trOrTa.band,
              comment: essayReview.trOrTa.comment,
              evidence: essayReview.trOrTa.evidence,
            },
            {
              id: 'cc',
              labelZh: 'CC 连贯与衔接',
              scoreLabel: essayReview.cc.band,
              comment: essayReview.cc.comment,
              evidence: essayReview.cc.evidence,
            },
            {
              id: 'lr',
              labelZh: 'LR 词汇资源',
              scoreLabel: essayReview.lr.band,
              comment: essayReview.lr.comment,
              evidence: essayReview.lr.evidence,
            },
            {
              id: 'gra',
              labelZh: 'GRA 语法广度与准确度',
              scoreLabel: essayReview.gra.band,
              comment: essayReview.gra.comment,
              evidence: essayReview.gra.evidence,
            },
          ],
          recommendedCollocations: essayReview.recommendedCollocations,
          clinicAtomIds: [],
          sourceLabel: '个人直连模型',
          clipboardPrompt,
        };
      }

      const rubricDesc =
        req.rubricId === 'cet4_15pt_v1'
          ? '大学英语四级（CET-4）15 分制五档评分标准（14 / 11 / 8 / 5 / 2 分档：切题度、条理衔接、句式词汇准确度）'
          : req.rubricId === 'cet6_15pt_v1'
            ? '大学英语六级（CET-6）15 分制五档评分标准（14 / 11 / 8 / 5 / 2 分档：论证深度、语篇连贯、高阶词汇与句法准确度）'
            : req.rubricId === 'cefr_practical_v1'
              ? 'CEFR 职场与日常实用沟通评估标准（沟通目标达成、语域得体度、结构清晰度、语法准确度）'
              : 'IELTS Writing 0-9 Band (0.5 步长) 四维评分标准';

      const clipboardPrompt = [
        `请按【${rubricDesc}】批改以下英文写作，并严格只输出 JSON：`,
        `任务类型：${req.taskType}`,
        `题目要求：${req.promptText}`,
        req.visualSummary ? `附加背景/图表摘要：${req.visualSummary}` : '',
        req.priorDraftText ? `一稿原文（用于 V1->V2 提分对比）：\n${req.priorDraftText}` : '',
        `当前提交稿：\n${req.draftText}`,
        '',
        JSON.stringify(
          {
            overallScoreLabel: '<总分标签，如 Band 6.5 / 12/15 / CEFR B2>',
            dimensions: [
              {
                id: 'content',
                labelZh: '内容与任务达成',
                scoreLabel: '<单项分档>',
                comment: '<具体中文诊断>',
                evidence: '<引用原文 1 句>',
              },
              {
                id: 'cohesion',
                labelZh: '结构与逻辑衔接',
                scoreLabel: '<单项分档>',
                comment: '<具体中文诊断>',
                evidence: '<引用原文 1 句>',
              },
              {
                id: 'language',
                labelZh: '词汇与句法准确度',
                scoreLabel: '<单项分档>',
                comment: '<具体中文诊断>',
                evidence: '<引用原文 1 句>',
              },
            ],
            recommendedCollocations: [{ phrase: '<地道升级词伙>', zh: '<中文释义>' }],
            ...(req.priorDraftText
              ? {
                  deltaReview: {
                    improvedSummaryZh: '<二稿相比一稿已消除了哪些问题>',
                    resolvedIssues: ['<已修复问题>'],
                    remainingIssues: ['<仍待打磨点>'],
                    scoreDeltaLabel: '<如 +0.5 Band 或 +2 分>',
                  },
                }
              : {}),
            errorTags: ['<可选错因标签，如 core:double_predicate / core:discourse_logic>'],
          },
          null,
          2
        ),
      ]
        .filter(Boolean)
        .join('\n');

      if (!isByokConfigured() || !isVaultSessionUnlocked()) {
        throw new TutorFallbackRequiredError(
          isVaultEncrypted() && !isVaultSessionUnlocked() ? 'vault_locked' : 'unconfigured',
          '未启用直连 API Key，可使用免 Key 剪贴板批改指令',
          clipboardPrompt
        );
      }

      const raw = await callOpenAiCompatible(
        'You are an objective English writing examiner. Output strictly valid JSON matching the requested schema.',
        clipboardPrompt
      );
      const parsed = parseDirtyJsonWithSchema(raw, GenericWritingLlmJsonSchema);
      const atoms = new Set<string>();
      for (const tag of parsed.errorTags) {
        for (const a of mapTrackErrorToFoundationAtoms(tag, req.trackId)) atoms.add(a);
      }
      return {
        trackId: req.trackId,
        rubricId: req.rubricId,
        overallScoreLabel: parsed.overallScoreLabel,
        dimensions: parsed.dimensions,
        recommendedCollocations: parsed.recommendedCollocations,
        deltaReview: parsed.deltaReview,
        clinicAtomIds: Array.from(atoms),
        sourceLabel: '个人直连模型',
        clipboardPrompt,
      };
    },

    async evaluateSpeaking(req: AiSpeakingEvalRequest): Promise<AiSpeakingEvalResult> {
      const { vadMetrics } = req;
      // Deterministic acoustic silence guard (e.g. 90s pure silence where voicedRatio ≈ 0)
      if (
        (vadMetrics.totalDurationSec >= 3 && vadMetrics.voicedRatio < 0.08) ||
        vadMetrics.voicedDurationSec < 1.0
      ) {
        return {
          trackId: req.trackId,
          vadMetrics,
          silenceBlocked: true,
          feedbackZh: `本地声学 VAD 检测到有效发声时长仅 ${vadMetrics.voicedDurationSec.toFixed(1)}s（发声占比 ${Math.round(vadMetrics.voicedRatio * 100)}%），未达到有效口语作答阈值，请重新开口录制后再评估。`,
          upgradedExpressions: [],
          clinicAtomIds: ['atom:clinic:phonetics_l1_1'],
          sourceLabel: '本地声学 VAD 拦截',
        };
      }

      const transcript = (req.transcript || '').trim();
      const vadSummary = `总时长 ${vadMetrics.totalDurationSec.toFixed(1)}s，有效发声 ${vadMetrics.voicedDurationSec.toFixed(1)}s（占比 ${Math.round(vadMetrics.voicedRatio * 100)}%），>350ms 停顿 ${vadMetrics.pauseCountOver350Ms} 次（最长停顿 ${Math.round(vadMetrics.maxPauseMs)}ms）`;
      const clipboardPrompt = buildSpeakingReviewPromptForClipboard({
        partLabel: `${req.partLabel}（声学指标：${vadSummary}）`,
        promptText: req.promptText,
        transcript: transcript || '(尚未提供文字转写)',
        durationSec: Math.round(vadMetrics.totalDurationSec),
      });

      if (!transcript || !isByokConfigured() || !isVaultSessionUnlocked()) {
        return {
          trackId: req.trackId,
          vadMetrics,
          silenceBlocked: false,
          feedbackZh: !transcript
            ? `已完成本地声学流利度采样（${vadSummary}）。补充文字转写或复制诊断指令可获取词汇与语法精批。`
            : `已完成本地声学流利度采样（${vadSummary}）。当前未启用直连密钥，可一键复制指令到外部 AI 获取三维精批。`,
          upgradedExpressions: [],
          clinicAtomIds: vadMetrics.pauseCountOver350Ms >= 8 ? ['atom:clinic:phonetics_l1_1'] : [],
          sourceLabel: '本地声学 VAD 诊断',
          clipboardPrompt,
        };
      }

      const raw = await callOpenAiCompatible(
        'You are an objective English Speaking examiner reviewing a text transcript paired with local acoustic VAD metrics. Do NOT score Pronunciation from text alone. Output strictly valid JSON.',
        clipboardPrompt
      );
      const speakingReview = parseDirtySpeakingReviewText(raw);
      return {
        trackId: req.trackId,
        vadMetrics,
        silenceBlocked: false,
        speakingReview,
        feedbackZh: `声学指标：${vadSummary}。流利与连贯：${speakingReview.fluencyAndCoherence.comment}`,
        upgradedExpressions: speakingReview.upgradedExpressions,
        clinicAtomIds: [],
        sourceLabel: '个人直连模型',
        clipboardPrompt,
      };
    },

    async askContextualTutor(
      req: AiContextualTutorRequest
    ): Promise<{ answer: string; sourceLabel: string }> {
      const clipboardPrompt = buildTutorClipboardPromptForGateway(req);
      const validScenes = new Set<ContextualTutorScene>([
        'clinic_diagram',
        'clinic_wrong',
        'sentences_revealed',
        'ielts_review',
        'guide_card',
        'byoc_syntax',
      ]);
      const scene: ContextualTutorScene = validScenes.has(req.scene as ContextualTutorScene)
        ? (req.scene as ContextualTutorScene)
        : 'guide_card';

      try {
        return await askLegacyContextualTutor({
          scene,
          baseCefr: req.baseCefr,
          trackId: req.trackId,
          title: req.questionStem,
          content: req.passageOrTranscript || req.questionStem,
          userAnswer: req.userWrongAnswer,
          officialExplanation: req.officialExplanation,
          plainAnalogy: req.plainAnalogy,
          stepByStep: req.stepByStep,
          priorTurn: req.priorTurn,
          question: req.userFollowupQuestion,
        });
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : String(err);
        if (isByokConfigured() && isVaultSessionUnlocked() && errMsg !== 'TUTOR_FALLBACK_COPY') {
          throw new TutorFallbackRequiredError('api_error', errMsg, clipboardPrompt);
        }
        if (isVaultEncrypted() && !isVaultSessionUnlocked()) {
          throw new TutorFallbackRequiredError(
            'vault_locked',
            '会话密钥尚未解锁',
            clipboardPrompt
          );
        }
        throw new TutorFallbackRequiredError(
          'unconfigured',
          '在线免费助教暂不可用且未配置直连密钥',
          clipboardPrompt
        );
      }
    },

    async explainWordInContext(req: AiWordInContextRequest): Promise<AiWordInContextResult> {
      const localEntry = await lookupEnglishWord(req.word).catch(() => null);
      if (isByokConfigured() && isVaultSessionUnlocked()) {
        try {
          const sys = buildCefrAdaptiveTutorSystemPrompt({
            slideContext: `目标词：${req.word}\n所在原句：${req.sentence}`,
            baseCefr: req.baseCefr,
            trackId: 'general',
          });
          const raw = await callOpenAiCompatible(
            sys,
            `请只输出 JSON：{"pos":"该词在本句中的词性","contextualZh":"该词在本句语境下的贴切中文意思","note":"结合 ${req.baseCefr} 水平的简短搭配/意群提示"}`
          );
          return parseDirtyJsonWithSchema(raw, WordInContextLlmJsonSchema);
        } catch {
          // Fall back cleanly to offline 25.8k dictionary below
        }
      }

      if (localEntry) {
        return {
          pos: localEntry.pos || 'n./v.',
          contextualZh: localEntry.zh,
          note:
            localEntry.note ||
            localEntry.inflectionNote ||
            (req.baseCefr === 'Pre-A2' || req.baseCefr === 'A2'
              ? `结合原句意群记忆「${localEntry.headword}」的核心词义`
              : `结合原句搭配语境理解「${localEntry.headword}」`),
        };
      }
      return {
        pos: '词条',
        contextualZh: '请结合整句上下文推断词义',
        note: '离线词典未命中该变形，可复制句子至助教深查',
      };
    },

    async splitExamMistakeNotes(req: AiExamNoteSplitRequest): Promise<AiExamNoteSplitResult> {
      const localCards = parsePastedExamNotesLocally(req.rawText, req.trackId);
      const enrichedLocal: AiExamNoteSplitCard[] = [];
      for (const c of localCards) {
        let zh = c.zh;
        if (!zh) {
          const hit = await lookupEnglishWord(c.word).catch(() => null);
          zh = hit ? `${hit.pos ? `${hit.pos} ` : ''}${hit.zh}`.trim() : '待补充中文词义';
        }
        enrichedLocal.push({ ...c, zh });
      }

      if (isByokConfigured() && isVaultSessionUnlocked() && req.rawText.trim()) {
        try {
          const trackDescZh =
            req.trackId === 'cet4'
              ? '大学英语四级（CET-4）'
              : req.trackId === 'cet6'
                ? '大学英语六级（CET-6）'
                : req.trackId === 'general'
                  ? '日常与职场实用英语'
                  : '剑桥雅思真题';
          const raw = await callOpenAiCompatible(
            'You extract clean English vocabulary/collocation flashcard items from exam mistake notes. Output strictly valid JSON.',
            [
              `请从以下【${trackDescZh}】错题笔记文本中自动拆解出需要复习的英文单词或短语卡片，并只输出合法 JSON：`,
              req.rawText.trim(),
              '',
              JSON.stringify(
                {
                  cards: [
                    {
                      word: '<英文单词或词伙，不含中文>',
                      zh: '<精准中文词性与释义>',
                      note: '<可选背面防错提醒，绝不放在正面>',
                      errorTag:
                        '<如 synonym_paraphrase / plural_omission / double_consonant / cet4:banked_cloze_pos / cet4:paragraph_matching / cet4:translation_double_verb / cet6:academic_reading_logic / general:reading_paraphrase>',
                      isSpelling: false,
                    },
                  ],
                },
                null,
                2
              ),
            ].join('\n')
          );
          const parsed = parseDirtyJsonWithSchema(raw, ExamNoteSplitLlmJsonSchema);
          return {
            cards: parsed.cards.map((c) => ({
              word: c.word.trim(),
              zh: c.zh.trim(),
              note: c.note.trim(),
              errorTag: coerceValidErrorTag(c.errorTag, req.trackId),
              isSpelling: Boolean(c.isSpelling),
            })),
            sourceLabel: '个人直连模型',
          };
        } catch {
          return { cards: enrichedLocal, sourceLabel: '本地智能拆卡引擎' };
        }
      }

      return { cards: enrichedLocal, sourceLabel: '本地智能拆卡引擎' };
    },
  };
}

const MAX_AUDIO_BASE64_BYTES = 15 * 1024 * 1024;

function isAcousticSilenceBlocked(vadMetrics: LocalAcousticVadMetrics): boolean {
  return (
    (vadMetrics.totalDurationSec >= 3 && vadMetrics.voicedRatio < 0.08) ||
    vadMetrics.voicedDurationSec < 1.0
  );
}

function buildAcousticSilenceBlockedResult(req: AiSpeakingEvalRequest): AiSpeakingEvalResult {
  const { vadMetrics } = req;
  return {
    trackId: req.trackId,
    vadMetrics,
    silenceBlocked: true,
    feedbackZh: `本地声学 VAD 检测到有效发声时长仅 ${vadMetrics.voicedDurationSec.toFixed(1)}s（发声占比 ${Math.round(vadMetrics.voicedRatio * 100)}%），未达到有效口语作答阈值，请重新开口录制后再评估。`,
    upgradedExpressions: [],
    clinicAtomIds: ['atom:clinic:phonetics_l1_1'],
    sourceLabel: '本地声学 VAD 拦截',
  };
}

export async function blobToBase64(blob: Blob): Promise<string> {
  if (blob.size > MAX_AUDIO_BASE64_BYTES) {
    throw new Error(`Audio blob exceeds 15 MB limit (${blob.size} bytes)`);
  }
  const buf =
    typeof blob.arrayBuffer === 'function'
      ? await blob.arrayBuffer()
      : await new Response(blob).arrayBuffer();
  const bytes = new Uint8Array(buf);
  if (bytes.byteLength > MAX_AUDIO_BASE64_BYTES) {
    throw new Error(`Audio buffer exceeds 15 MB limit (${bytes.byteLength} bytes)`);
  }
  let binary = '';
  const CHUNK_SIZE = 0x8000;
  for (let i = 0; i < bytes.length; i += CHUNK_SIZE) {
    const slice = bytes.subarray(i, Math.min(i + CHUNK_SIZE, bytes.length));
    let chunkStr = '';
    for (let j = 0; j < slice.length; j++) {
      chunkStr += String.fromCharCode(slice[j]);
    }
    binary += chunkStr;
  }
  return btoa(binary);
}

export const BACKEND_AI_LIGHT_TIMEOUT_MS = 12_000;
export const BACKEND_AI_HEAVY_TIMEOUT_MS = 35_000;

export class BackendApiHttpError extends Error {
  readonly status: number;
  readonly code: string;
  readonly detail: string;

  constructor(status: number, code: string, message: string, detail: string = '') {
    super(message);
    this.name = 'BackendApiHttpError';
    this.status = status;
    this.code = code;
    this.detail = detail;
  }
}

export function formatCloudFallbackNotice(err: unknown): string {
  let reason = '网络请求异常';
  if (err instanceof BackendApiHttpError) {
    const cleanDetail = err.detail.trim();
    const hasNamedCode = Boolean(err.code && err.code !== `HTTP_${err.status}`);
    if (cleanDetail && hasNamedCode && !cleanDetail.includes(err.code)) {
      reason = `${err.code}: ${cleanDetail}`;
    } else if (cleanDetail) {
      reason = cleanDetail;
    } else if (hasNamedCode) {
      reason = `${err.code} (HTTP ${err.status})`;
    } else {
      reason = `HTTP ${err.status}`;
    }
  } else if (err instanceof Error) {
    if (err.name === 'AbortError' || /abort|timed?\s*out/i.test(err.message)) {
      reason = '云端请求超时';
    } else if (err.message.trim()) {
      reason = err.message.trim();
    }
  } else if (err) {
    reason = String(err).trim() || reason;
  }
  if (reason.length > 180) {
    reason = `${reason.slice(0, 177)}...`;
  }
  return `⚠️ 云端 AI 暂未调通（${reason}），已自动回退本地诊断：`;
}

function applyLoggedInFallbackText(text: string, err: unknown): string {
  const notice = formatCloudFallbackNotice(err);
  const cleaned = text
    .replace(/当前未启用直连密钥[，,。；;]?\s*/g, '')
    .replace(/未启用直连\s*API\s*Key[，,。；;]?\s*/gi, '')
    .replace(/且未配置直连密钥/g, '')
    .trim();
  if (cleaned.startsWith('⚠️ 云端 AI 暂未调通')) {
    return cleaned;
  }
  return cleaned ? `${notice}${cleaned}` : notice.replace(/：$/, '。');
}

export interface BackendApiTransportOptions {
  baseUrl: string;
  getAuthToken?: () => string | null;
  fetchImpl?: typeof fetch;
  fallbackToLocalOnOffline?: boolean;
  onRefreshedToken?: (token: string, response: Response) => void;
  lightTimeoutMs?: number;
  heavyTimeoutMs?: number;
}

/**
 * Pluggable Phase 4 BackendApiTransport (`/api/v1/ai/*`).
 * Automatically degrades to local 3-tier transport when offline, unauthenticated (401),
 * quota-limited (429), or circuit-broken (503) if `fallbackToLocalOnOffline !== false`.
 */
export function createBackendApiTransport(options: BackendApiTransportOptions): AiTransport {
  const localFallback = createLocalThreeTierTransport();
  const base = options.baseUrl.replace(/\/+$/, '');
  const fetcher = options.fetchImpl || ((...args: Parameters<typeof fetch>) => fetch(...args));
  const allowFallback = options.fallbackToLocalOnOffline !== false;
  const lightTimeoutMs = options.lightTimeoutMs ?? BACKEND_AI_LIGHT_TIMEOUT_MS;
  const heavyTimeoutMs = options.heavyTimeoutMs ?? BACKEND_AI_HEAVY_TIMEOUT_MS;

  async function postJson<T>(
    path: string,
    payload: unknown,
    timeoutMs: number = lightTimeoutMs
  ): Promise<T> {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    const token = options.getAuthToken?.();
    if (token) headers.Authorization = `Bearer ${token}`;

    const controller = new AbortController();
    const timer = setTimeout(() => {
      controller.abort();
    }, timeoutMs);

    let resp: Response;
    try {
      resp = await fetcher(`${base}${path}`, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }

    const refreshed = resp.headers?.get?.('X-Auth-Refreshed-Token');
    if (refreshed && refreshed.trim()) {
      options.onRefreshedToken?.(refreshed.trim(), resp);
    }
    if (!resp.ok) {
      let errCode = `HTTP_${resp.status}`;
      let errDetail = '';
      try {
        const errData = (await resp.clone().json()) as {
          code?: unknown;
          error?: unknown;
          message?: unknown;
        };
        if (errData && typeof errData === 'object') {
          if (typeof errData.code === 'string' && errData.code) {
            errCode = errData.code;
          } else if (typeof errData.error === 'string' && errData.error) {
            errCode = errData.error;
          }
          if (resp.status === 401) {
            const terminalAuthCode =
              (typeof errData.code === 'string' && isTerminalAuthErrorCode(errData.code)
                ? errData.code
                : null) ??
              (typeof errData.error === 'string' && isTerminalAuthErrorCode(errData.error)
                ? errData.error
                : null);
            if (terminalAuthCode) {
              logoutCloudAccount();
              errCode = terminalAuthCode;
            }
          }
          if (
            resp.status === 404 &&
            (errData.code === 'MEDIA_NOT_FOUND' || errData.error === 'MEDIA_NOT_FOUND')
          ) {
            errCode = 'MEDIA_NOT_FOUND';
          }
          if (typeof errData.message === 'string' && errData.message.trim()) {
            errDetail = errData.message.trim();
          } else if (typeof (errData as { upstreamStatus?: unknown }).upstreamStatus === 'number') {
            errDetail = `upstream HTTP ${(errData as { upstreamStatus: number }).upstreamStatus}`;
          }
        }
      } catch {
        // Non-JSON error body (e.g. edge proxy HTML 502/504)
        try {
          const rawText = (await resp.clone().text()).trim();
          const titleMatch = /<title>([^<]{1,90})<\/title>/i.exec(rawText);
          if (titleMatch?.[1]?.trim()) {
            errDetail = `HTTP ${resp.status} (${titleMatch[1].trim()})`;
          } else if (/<!doctype html|<html/i.test(rawText)) {
            errDetail = `HTTP ${resp.status} (网关非 JSON 响应)`;
          } else if (rawText) {
            errDetail = rawText.slice(0, 160);
          } else {
            errDetail = `HTTP ${resp.status}`;
          }
        } catch {
          errDetail = `HTTP ${resp.status}`;
        }
      }
      throw new BackendApiHttpError(
        resp.status,
        errCode,
        `BackendApiTransport HTTP ${resp.status} (${errCode}) on ${path}${errDetail ? `: ${errDetail}` : ''}`,
        errDetail
      );
    }
    return (await resp.json()) as T;
  }

  return {
    transportId: 'backend_api_v1',

    async evaluateSentenceOrTranslation(req) {
      const hasAuthToken = Boolean(options.getAuthToken?.()?.trim());
      try {
        const timeoutMs =
          req.mode === 'cet_paragraph_translation' ? heavyTimeoutMs : lightTimeoutMs;
        const res = await postJson<AiSentenceEvalResult>(
          '/api/v1/ai/sentence-eval',
          req,
          timeoutMs
        );
        const trimmed = req.userEn.trim();
        const redlines = trimmed ? checkSentenceGrammarRedlines(trimmed) : [];
        const clipboardPrompt = res.clipboardPrompt || buildSentenceEvalClipboardPrompt(req);
        const correctedEn = (res.correctedEn || req.referenceEn || '').trim() || req.referenceEn;
        const minimalDiff =
          Array.isArray(res.minimalDiff) && res.minimalDiff.length > 0
            ? res.minimalDiff
            : computeWordMinimalDiff(req.userEn, correctedEn);

        const atomSet = new Set<string>(res.clinicAtomIds || []);
        const errorTagSet = new Set<ErrorTag>(res.errorTags || []);
        for (const rl of redlines) {
          for (const a of rl.clinicAtomIds) atomSet.add(a);
          errorTagSet.add(rl.errorTag);
        }

        const finalVerdict: AiSentenceEvalResult['verdict'] =
          redlines.length > 0 && res.verdict === 'pass' ? 'needs_fix' : res.verdict;
        const redlinePrefix =
          redlines.length > 0
            ? redlines.map((r) => `${r.titleZh}：${r.messageZh}`).join(' ')
            : '';
        const feedbackZh =
          redlinePrefix && !res.feedbackZh.includes(redlines[0].titleZh)
            ? `${redlinePrefix}\n${res.feedbackZh}`
            : res.feedbackZh;

        return {
          ...res,
          verdict: finalVerdict,
          feedbackZh,
          correctedEn,
          minimalDiff,
          clinicAtomIds: Array.from(atomSet),
          errorTags: errorTagSet.size > 0 ? Array.from(errorTagSet) : res.errorTags,
          clipboardPrompt,
        };
      } catch (err) {
        if (allowFallback && localFallback.evaluateSentenceOrTranslation) {
          const fallbackRes = await localFallback.evaluateSentenceOrTranslation(req);
          if (!hasAuthToken) return fallbackRes;
          return {
            ...fallbackRes,
            feedbackZh: applyLoggedInFallbackText(fallbackRes.feedbackZh, err),
          };
        }
        throw err;
      }
    },

    async evaluateWriting(req) {
      const hasAuthToken = Boolean(options.getAuthToken?.()?.trim());
      try {
        return await postJson<AiWritingEvalResult>('/api/v1/ai/writing-eval', req, heavyTimeoutMs);
      } catch (err) {
        if (allowFallback && localFallback.evaluateWriting) {
          try {
            const fallbackRes = await localFallback.evaluateWriting(req);
            if (!hasAuthToken) return fallbackRes;
            return {
              ...fallbackRes,
              feedbackZh: applyLoggedInFallbackText(
                fallbackRes.feedbackZh || '已自动切换本地直连模型完成批改。',
                err
              ),
            };
          } catch (fallbackErr) {
            if (hasAuthToken && fallbackErr instanceof TutorFallbackRequiredError) {
              throw new TutorFallbackRequiredError(
                'api_error',
                applyLoggedInFallbackText(
                  fallbackErr.kind === 'unconfigured'
                    ? '可使用免 Key 剪贴板批改指令完成外部精批。'
                    : fallbackErr.message,
                  err
                ),
                fallbackErr.clipboardPrompt
              );
            }
            throw fallbackErr;
          }
        }
        throw err;
      }
    },

    async evaluateSpeaking(req) {
      // Deterministic acoustic silence guard BEFORE hitting cloud network (0 tokens spent)
      if (isAcousticSilenceBlocked(req.vadMetrics)) {
        return buildAcousticSilenceBlockedResult(req);
      }
      const hasAuthToken = Boolean(options.getAuthToken?.()?.trim());
      try {
        const { audioBlob, remoteAudioKey, ...serializable } = req;
        const payload: Record<string, unknown> = {
          ...serializable,
          hasAudioBlob: Boolean(audioBlob),
        };
        if (
          !(req.mediaId && remoteAudioKey) &&
          audioBlob &&
          audioBlob.size > 0 &&
          audioBlob.size <= MAX_AUDIO_BASE64_BYTES
        ) {
          try {
            payload.audioBase64 = await blobToBase64(audioBlob);
            payload.audioMimeType = audioBlob.type || 'audio/webm';
          } catch {
            // Non-blocking: fall back to VAD + transcript payload if base64 encoding fails
          }
        }

        let res: AiSpeakingEvalResult;
        try {
          res = await postJson<AiSpeakingEvalResult>(
            '/api/v1/ai/speaking-eval',
            payload,
            heavyTimeoutMs
          );
        } catch (firstErr) {
          const isMediaNotFound =
            firstErr instanceof BackendApiHttpError &&
            firstErr.status === 404 &&
            firstErr.code === 'MEDIA_NOT_FOUND';
          const canInlineBlob = Boolean(
            audioBlob && audioBlob.size > 0 && audioBlob.size <= MAX_AUDIO_BASE64_BYTES
          );
          if (!isMediaNotFound || !req.mediaId || !canInlineBlob || !audioBlob) {
            throw firstErr;
          }
          const inlineBase64 =
            typeof payload.audioBase64 === 'string' && payload.audioBase64
              ? payload.audioBase64
              : await blobToBase64(audioBlob);
          const retryPayload: Record<string, unknown> = {
            ...payload,
            audioBase64: inlineBase64,
            audioMimeType: audioBlob.type || 'audio/webm',
          };
          delete retryPayload.mediaId;
          res = await postJson<AiSpeakingEvalResult>(
            '/api/v1/ai/speaking-eval',
            retryPayload,
            heavyTimeoutMs
          );
        }
        const verbatimTranscript =
          (typeof res.verbatimTranscript === 'string' && res.verbatimTranscript.trim()) ||
          (typeof res.speakingReview?.verbatimTranscript === 'string' &&
            res.speakingReview.verbatimTranscript.trim()) ||
          undefined;
        const pronunciationFixes =
          Array.isArray(res.pronunciationFixes) && res.pronunciationFixes.length > 0
            ? res.pronunciationFixes
            : Array.isArray(res.speakingReview?.pronunciationFixes) &&
                res.speakingReview.pronunciationFixes.length > 0
              ? res.speakingReview.pronunciationFixes
              : undefined;
        const normalizedReview: AiSpeakingReview | undefined = res.speakingReview
          ? {
              ...res.speakingReview,
              ...(verbatimTranscript ? { verbatimTranscript } : {}),
              ...(pronunciationFixes ? { pronunciationFixes } : {}),
            }
          : undefined;

        return {
          ...res,
          vadMetrics: res.vadMetrics || req.vadMetrics,
          verbatimTranscript,
          pronunciationFixes,
          speakingReview: normalizedReview,
          upgradedExpressions:
            Array.isArray(res.upgradedExpressions) && res.upgradedExpressions.length > 0
              ? res.upgradedExpressions
              : normalizedReview?.upgradedExpressions || [],
          clinicAtomIds: Array.isArray(res.clinicAtomIds) ? res.clinicAtomIds : [],
        };
      } catch (err) {
        if (allowFallback && localFallback.evaluateSpeaking) {
          const fallbackRes = await localFallback.evaluateSpeaking(req);
          if (!hasAuthToken) return fallbackRes;
          return {
            ...fallbackRes,
            feedbackZh: applyLoggedInFallbackText(fallbackRes.feedbackZh, err),
          };
        }
        throw err;
      }
    },

    async askContextualTutor(req) {
      const hasAuthToken = Boolean(options.getAuthToken?.()?.trim());
      try {
        return await postJson<{ answer: string; sourceLabel: string }>(
          '/api/v1/ai/tutor',
          req,
          lightTimeoutMs
        );
      } catch (err) {
        if (allowFallback && localFallback.askContextualTutor) {
          try {
            const fallbackRes = await localFallback.askContextualTutor(req);
            if (!hasAuthToken) return fallbackRes;
            return {
              ...fallbackRes,
              answer: applyLoggedInFallbackText(fallbackRes.answer, err),
            };
          } catch (fallbackErr) {
            if (hasAuthToken && fallbackErr instanceof TutorFallbackRequiredError) {
              throw new TutorFallbackRequiredError(
                'api_error',
                applyLoggedInFallbackText(
                  fallbackErr.kind === 'unconfigured'
                    ? '可复制下方指令到外部 AI 获取解答。'
                    : fallbackErr.message,
                  err
                ),
                fallbackErr.clipboardPrompt
              );
            }
            throw fallbackErr;
          }
        }
        throw err;
      }
    },

    async explainWordInContext(req) {
      try {
        return await postJson<AiWordInContextResult>(
          '/api/v1/ai/word-context',
          req,
          lightTimeoutMs
        );
      } catch (err) {
        if (allowFallback && localFallback.explainWordInContext) {
          return await localFallback.explainWordInContext(req);
        }
        throw err;
      }
    },

    async splitExamMistakeNotes(req) {
      try {
        return await postJson<AiExamNoteSplitResult>(
          '/api/v1/ai/split-exam-notes',
          req,
          lightTimeoutMs
        );
      } catch (err) {
        if (allowFallback && localFallback.splitExamMistakeNotes) {
          return await localFallback.splitExamMistakeNotes(req);
        }
        throw err;
      }
    },
  };
}

const defaultLocalTransport = createLocalThreeTierTransport();
let activeTransport: AiTransport = defaultLocalTransport;

export function setAiGatewayTransport(transport: AiTransport | null): void {
  activeTransport = transport ?? defaultLocalTransport;
}

export function getAiGatewayTransport(): AiTransport {
  return activeTransport;
}

export function resetAiGatewayTransport(): void {
  activeTransport = defaultLocalTransport;
}

export interface BindAiGatewayAuthOptions {
  fetchImpl?: typeof fetch;
  apiBaseUrl?: string;
}

function isRawAudioSpeakingWithoutTranscript(req: AiSpeakingEvalRequest): boolean {
  return (
    Boolean(req.audioBlob || req.remoteAudioKey || req.mediaId) &&
    !req.transcript?.trim()
  );
}

function createByokFirstHybridTransport(backendTransport: AiTransport): AiTransport {
  const isByokReadyNow = () => isByokConfigured() && isVaultSessionUnlocked();

  return {
    transportId: 'byok_first_hybrid',

    async evaluateSentenceOrTranslation(req) {
      if (!isByokReadyNow() && backendTransport.evaluateSentenceOrTranslation) {
        return await backendTransport.evaluateSentenceOrTranslation(req);
      }
      try {
        return await defaultLocalTransport.evaluateSentenceOrTranslation!(req);
      } catch (byokErr) {
        if (backendTransport.evaluateSentenceOrTranslation) {
          return await backendTransport.evaluateSentenceOrTranslation(req);
        }
        throw byokErr;
      }
    },

    async evaluateWriting(req) {
      if (!isByokReadyNow() && backendTransport.evaluateWriting) {
        return await backendTransport.evaluateWriting(req);
      }
      try {
        return await defaultLocalTransport.evaluateWriting!(req);
      } catch (byokErr) {
        if (backendTransport.evaluateWriting) {
          return await backendTransport.evaluateWriting(req);
        }
        throw byokErr;
      }
    },

    async evaluateSpeaking(req) {
      // Text-only OpenAI-compatible BYOK endpoints do not support native audio scoring;
      // route real speaking audio without manual transcript to official cloud multimodal Gemini.
      if (isRawAudioSpeakingWithoutTranscript(req) || !isByokReadyNow()) {
        if (backendTransport.evaluateSpeaking) {
          return await backendTransport.evaluateSpeaking(req);
        }
      }
      try {
        return await defaultLocalTransport.evaluateSpeaking!(req);
      } catch (byokErr) {
        if (backendTransport.evaluateSpeaking) {
          return await backendTransport.evaluateSpeaking(req);
        }
        throw byokErr;
      }
    },

    async askContextualTutor(req) {
      if (!isByokReadyNow() && backendTransport.askContextualTutor) {
        return await backendTransport.askContextualTutor(req);
      }
      try {
        return await defaultLocalTransport.askContextualTutor!(req);
      } catch (byokErr) {
        if (backendTransport.askContextualTutor) {
          return await backendTransport.askContextualTutor(req);
        }
        throw byokErr;
      }
    },

    async explainWordInContext(req) {
      if (!isByokReadyNow() && backendTransport.explainWordInContext) {
        return await backendTransport.explainWordInContext(req);
      }
      try {
        return await defaultLocalTransport.explainWordInContext!(req);
      } catch (byokErr) {
        if (backendTransport.explainWordInContext) {
          return await backendTransport.explainWordInContext(req);
        }
        throw byokErr;
      }
    },

    async splitExamMistakeNotes(req) {
      if (!isByokReadyNow() && backendTransport.splitExamMistakeNotes) {
        return await backendTransport.splitExamMistakeNotes(req);
      }
      try {
        return await defaultLocalTransport.splitExamMistakeNotes!(req);
      } catch (byokErr) {
        if (backendTransport.splitExamMistakeNotes) {
          return await backendTransport.splitExamMistakeNotes(req);
        }
        throw byokErr;
      }
    },
  };
}

export function syncAiGatewayTransportWithAuth(opts?: BindAiGatewayAuthOptions): AiTransport {
  const pref = getAiTransportPreference();
  const session = getCloudAuthSession();
  const byokReady = isByokConfigured() && isVaultSessionUnlocked();

  if (!session?.token) {
    resetAiGatewayTransport();
    return getAiGatewayTransport();
  }

  const backendTransport = createBackendApiTransport({
    baseUrl: resolveCloudApiBaseUrl(opts?.apiBaseUrl ?? session.apiBaseUrl),
    getAuthToken: getCloudAuthToken,
    fetchImpl: (input, init) => (opts?.fetchImpl ?? getSyncFetchImpl())(input, init),
    fallbackToLocalOnOffline: true,
    onRefreshedToken: (_token, resp) => {
      applyRefreshedTokenHeader(resp);
    },
  });

  const transport =
    pref === 'byok_first' && byokReady
      ? createByokFirstHybridTransport(backendTransport)
      : backendTransport;

  setAiGatewayTransport(transport);
  return transport;
}

export function bindAiGatewayToCloudAuth(opts?: BindAiGatewayAuthOptions): () => void {
  syncAiGatewayTransportWithAuth(opts);
  const unsubAuth = subscribeCloudAuth(() => {
    syncAiGatewayTransportWithAuth(opts);
  });
  const unsubCap = subscribeAiCapabilityChange(() => {
    syncAiGatewayTransportWithAuth(opts);
  });
  return () => {
    unsubAuth();
    unsubCap();
  };
}

export function createAiGateway(explicitTransport?: AiTransport): AiGateway {
  const resolveTransport = () => explicitTransport ?? activeTransport;
  return {
    async evaluateSentenceOrTranslation(req) {
      const t = resolveTransport();
      if (t.evaluateSentenceOrTranslation) {
        return await t.evaluateSentenceOrTranslation(req);
      }
      return await defaultLocalTransport.evaluateSentenceOrTranslation!(req);
    },
    async evaluateWriting(req) {
      const t = resolveTransport();
      if (t.evaluateWriting) {
        return await t.evaluateWriting(req);
      }
      return await defaultLocalTransport.evaluateWriting!(req);
    },
    async evaluateSpeaking(req) {
      const t = resolveTransport();
      if (t.evaluateSpeaking) {
        return await t.evaluateSpeaking(req);
      }
      return await defaultLocalTransport.evaluateSpeaking!(req);
    },
    async askContextualTutor(req) {
      const t = resolveTransport();
      if (t.askContextualTutor) {
        return await t.askContextualTutor(req);
      }
      return await defaultLocalTransport.askContextualTutor!(req);
    },
    async explainWordInContext(req) {
      const t = resolveTransport();
      if (t.explainWordInContext) {
        return await t.explainWordInContext(req);
      }
      return await defaultLocalTransport.explainWordInContext!(req);
    },
    async splitExamMistakeNotes(req) {
      const t = resolveTransport();
      if (t.splitExamMistakeNotes) {
        return await t.splitExamMistakeNotes(req);
      }
      return await defaultLocalTransport.splitExamMistakeNotes!(req);
    },
  };
}

export const aiGateway: AiGateway = createAiGateway();
