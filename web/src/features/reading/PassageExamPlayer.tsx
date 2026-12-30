import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Clock, RotateCcw, XCircle } from 'lucide-react';
import { ContextualTutorDrawer } from '../../components/ContextualTutorDrawer';
import { LookupText } from '../../components/LookupText';
import {
  buildFlowStepId,
  db,
  generateUuidV7,
  recordItemOutcome,
  recordMistakeEvent,
  recordPracticeActivity,
} from '../../db/db';
import { gradeEnglishInput } from '../../engine/gradeEnglishInput';
import { formatUnifiedTopicLabel } from '../../engine/semanticTokens';
import { shuffleOptions, type ShuffledOptionsResult } from '../../engine/shuffle';
import { playErrorThud, playMilestoneChord, playSuccessDing } from '../../engine/soundEffects';
import '../../tracks/registry'; // Ensures TrackDescriptor error-tag -> atom mapper is registered
import type { DrillResult, GapWordLimit, ScaffoldedDrill } from '../../types/curriculum';
import type { BenchmarkTrackId, ErrorTag } from '../../types/pack';
import type {
  V8GradedReadingHeading,
  V8GradedReadingPack,
  V8GradedReadingParagraph,
  V8GradedReadingPassage,
  V8GradedReadingQuestion,
  V8IeltsDrillEntry,
  V8IeltsDrillsPack,
} from '../../types/v8';
import { checkGapWordLimit } from '../drills/grading';

export type PassageExamQuestionType =
  | 'tfng'
  | 'gap_completion'
  | 'mcq'
  | 'matching_heading'
  | 'matching_headings'
  | 'paragraph_matching';

export interface PassageExamQuestion {
  questionId: string;
  qType: PassageExamQuestionType;
  prompt: string;
  paragraphRef?: string;
  wordLimit?: number;
  wordLimitLabel?: GapWordLimit;
  options?: string[];
  answer: string;
  acceptedAnswers?: string[];
  evidenceParagraph: string;
  evidenceQuote: string;
  errorTag: ErrorTag;
  explanationZh: string;
  tutorGuide?: V8GradedReadingQuestion['tutorGuide'];
}

export interface PassageExamPassage {
  passageId: string;
  tier: 'medium_450' | 'full_800';
  topicTag: string;
  title: string;
  subtitle: string;
  recommendedMinutes: number;
  wordCount: number;
  paragraphs: V8GradedReadingParagraph[];
  headingsBank?: V8GradedReadingHeading[];
  questions: PassageExamQuestion[];
  originKind?: 'graded' | 'endurance_sprint';
  sourceLessonId?: string;
}

export interface PassageQuestionOutcome {
  questionId: string;
  qType: PassageExamQuestionType;
  isCorrect: boolean;
  overWordLimit?: boolean;
  userDisplay: string;
  expectedDisplay: string;
  errorTag: ErrorTag;
  errorTags: ErrorTag[];
}

export interface PassageExamSubmission {
  outcomes: PassageQuestionOutcome[];
  correctCount: number;
  totalCount: number;
  accuracyPct: number;
}

const ERROR_TAG_ZH: Record<string, string> = {
  tfng_overinference: '过度推理 / 脑补未提及陷阱',
  'ielts:tfng_false_contradiction': 'FALSE 正面矛盾 / 极性冲突误判',
  absolute_modifier: '绝对化限定词矛盾陷阱',
  subject_reversal: '主客体 / 比较方向反转',
  synonym_paraphrase: '高密度同义改写（建议复习同义替换库）',
  reading_anchor_miss: '段落主旨 / 定位关键词偏离',
};

const FALSE_CONTRADICTION_TRAPS = new Set<string>([
  'polarity_contradiction',
  'absolute_modifier',
  'subject_reversal',
  'comparative_contradiction',
  'mechanism_contradiction',
  'trend_contradiction',
]);

/**
 * Separates TFNG `FALSE` contradiction confusion (`'ielts:tfng_false_contradiction'` / `'absolute_modifier'` /
 * `'subject_reversal'`) from `NOT GIVEN` brain-fill over-inference (`'tfng_overinference'`),
 * and `TRUE` equivalence misses (`'synonym_paraphrase'`).
 */
export function classifyTfngMistakeTags(params: {
  expectedAnswer: 'TRUE' | 'FALSE' | 'NOT GIVEN' | string;
  userChoice?: string;
  trapType?: string;
  baseErrorTag?: ErrorTag;
}): ErrorTag[] {
  const expected = (params.expectedAnswer || '').trim().toUpperCase();
  const trap = (params.trapType || '').trim();
  const base = params.baseErrorTag;

  if (expected === 'FALSE' || FALSE_CONTRADICTION_TRAPS.has(trap)) {
    if (trap === 'absolute_modifier' || base === 'absolute_modifier') {
      return ['absolute_modifier', 'ielts:tfng_false_contradiction'];
    }
    if (trap === 'subject_reversal' || base === 'subject_reversal') {
      return ['subject_reversal', 'ielts:tfng_false_contradiction'];
    }
    return ['ielts:tfng_false_contradiction'];
  }

  if (expected === 'NOT GIVEN' || trap.endsWith('_unmentioned')) {
    return ['tfng_overinference'];
  }

  if (expected === 'TRUE' || trap === 'synonym_paraphrase') {
    return ['synonym_paraphrase'];
  }

  return base ? [base] : ['reading_anchor_miss'];
}

function inferSprintTopicTag(title: string): string {
  const low = title.toLowerCase();
  if (/建筑|微气候|urban microclimate|housing|city/.test(low)) return 'city_housing';
  if (/航海|经度|货运|港铁|maritime|freight|logistics/.test(low)) return 'transport_travel';
  if (/双语|大脑|bilingual|plasticity|cognitive/.test(low)) return 'education';
  if (/考古|古籍|贸易路线|archaeology|archive|prehistoric/.test(low)) return 'society_culture';
  return 'environment';
}

function parseMaxWordsFromGapLimit(limit: GapWordLimit): number {
  if (limit === 'ONE WORD ONLY') return 1;
  if (limit === 'NO MORE THAN THREE WORDS') return 3;
  return 2;
}

function extractSprintEvidence(
  explanation: string,
  paragraphs: readonly V8GradedReadingParagraph[],
  explicitParaLabel?: string
): { evidenceParagraph: string; evidenceQuote: string } {
  const paraMap = new Map(paragraphs.map((p) => [p.label, p.text]));
  const quoteMatches = Array.from(explanation.matchAll(/『([^』]+)』/g)).map((m) =>
    m[1].trim()
  );

  for (const rawQuote of quoteMatches) {
    const segments = rawQuote
      .split(/\.{3}|…/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 12);
    const candidates = [rawQuote, ...segments];
    for (const cand of candidates) {
      if (explicitParaLabel && paraMap.get(explicitParaLabel)?.includes(cand)) {
        return { evidenceParagraph: explicitParaLabel, evidenceQuote: cand };
      }
      for (const p of paragraphs) {
        if (p.text.includes(cand)) {
          return { evidenceParagraph: p.label, evidenceQuote: cand };
        }
      }
    }
  }

  const paraMatch = explanation.match(/\b([A-J])\s*段/);
  const fallbackLabel =
    (explicitParaLabel && paraMap.has(explicitParaLabel) ? explicitParaLabel : undefined) ||
    (paraMatch && paraMap.has(paraMatch[1]) ? paraMatch[1] : undefined) ||
    paragraphs[0]?.label ||
    'A';
  const fallbackText = paraMap.get(fallbackLabel) || '';
  const dotIdx = fallbackText.indexOf('. ');
  const safeQuote =
    dotIdx > 0 ? fallbackText.slice(0, dotIdx + 1) : fallbackText.slice(0, 120);

  return {
    evidenceParagraph: fallbackLabel,
    evidenceQuote: safeQuote,
  };
}

export type SprintDrillEntryInput = {
  drillId: string;
  sourceLessonId?: string;
  sourceDrillIndex?: number;
  lessonTitle?: string;
  kind?: string;
  drill: Extract<ScaffoldedDrill, { kind: 'reading_endurance_sprint' }>;
};

/**
 * Deterministically converts an L3 `reading_endurance_sprint` 800w drill entry into
 * a unified `PassageExamPassage` (`tier: 'full_800'`), preserving all 13–14 mixed questions,
 * verbatim gap word limits, paragraph evidence quotes, and distinct FALSE vs NOT GIVEN tags.
 */
export function convertSprintDrillToExamPassage(
  entry: SprintDrillEntryInput
): PassageExamPassage {
  const { drill } = entry;
  const passageId = entry.drillId;
  const joinedText = drill.paragraphs.map((p) => p.text).join(' ');
  const wordCount = (joinedText.match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g) || []).length;
  const recommendedMinutes = Math.max(1, Math.round((drill.timeLimitSeconds || 1200) / 60));

  const questions: PassageExamQuestion[] = drill.questions.map((q) => {
    const questionId = `${passageId}:${q.qId}`;

    if (q.subKind === 'heading') {
      const ev = extractSprintEvidence(q.explanation, drill.paragraphs, q.paragraphLabel);
      return {
        questionId,
        qType: 'matching_headings',
        paragraphRef: q.paragraphLabel,
        prompt: `为段落 [${q.paragraphLabel}] 选择最恰当的主旨标题：`,
        options: q.options,
        answer: String(q.correctIndex),
        evidenceParagraph: ev.evidenceParagraph,
        evidenceQuote: ev.evidenceQuote,
        errorTag: 'reading_anchor_miss',
        explanationZh: q.explanation,
        tutorGuide: { stepByStep: [q.explanation], commonQuestions: [] },
      };
    }

    if (q.subKind === 'tfng') {
      const ev = extractSprintEvidence(q.explanation, drill.paragraphs);
      const hasAbsMod =
        q.answer === 'FALSE' &&
        /\b(only|never|always|all|solely|exclusively|no more than|entirely|every)\b/i.test(
          q.statement
        );
      const primaryTag: ErrorTag =
        q.answer === 'NOT GIVEN'
          ? 'tfng_overinference'
          : q.answer === 'TRUE'
            ? 'synonym_paraphrase'
            : hasAbsMod
              ? 'absolute_modifier'
              : 'ielts:tfng_false_contradiction';
      return {
        questionId,
        qType: 'tfng',
        prompt: q.statement,
        answer: q.answer,
        evidenceParagraph: ev.evidenceParagraph,
        evidenceQuote: ev.evidenceQuote,
        errorTag: primaryTag,
        explanationZh: q.explanation,
        tutorGuide: { stepByStep: [q.explanation], commonQuestions: [] },
      };
    }

    if (q.subKind === 'gap') {
      const ev = extractSprintEvidence(q.explanation, drill.paragraphs);
      return {
        questionId,
        qType: 'gap_completion',
        prompt: q.promptTemplate.replace('[0]', '________'),
        wordLimit: parseMaxWordsFromGapLimit(q.wordLimit),
        wordLimitLabel: q.wordLimit,
        answer: q.acceptedAnswers[0] || '',
        acceptedAnswers: q.acceptedAnswers,
        evidenceParagraph: ev.evidenceParagraph,
        evidenceQuote: ev.evidenceQuote,
        errorTag: 'reading_anchor_miss',
        explanationZh: q.explanation,
        tutorGuide: { stepByStep: [q.explanation], commonQuestions: [] },
      };
    }

    // subKind === 'mcq'
    const ev = extractSprintEvidence(q.explanation, drill.paragraphs);
    return {
      questionId,
      qType: 'mcq',
      prompt: q.prompt,
      options: q.options,
      answer: String(q.correctIndex),
      evidenceParagraph: ev.evidenceParagraph,
      evidenceQuote: ev.evidenceQuote,
      errorTag: 'synonym_paraphrase',
      explanationZh: q.explanation,
      tutorGuide: { stepByStep: [q.explanation], commonQuestions: [] },
    };
  });

  return {
    passageId,
    tier: 'full_800',
    topicTag: inferSprintTopicTag(drill.title),
    title: drill.title,
    subtitle: entry.lessonTitle || '真题级四题型混合长篇限时冲刺',
    recommendedMinutes,
    wordCount,
    paragraphs: drill.paragraphs,
    questions,
    originKind: 'endurance_sprint',
    sourceLessonId: entry.sourceLessonId,
  };
}

/**
 * Combines `v8/graded_reading.json` (6 × 450w + 4 × 800w = 10 passages) and
 * `v8/ielts_drills.json` `reading_endurance_sprint` (11 × 800w passages) into
 * the single unified 21-passage exam catalog (`6 × 450w` + `15 × 800w`).
 */
export function mergeUnifiedReadingPassages(
  gradedPack: V8GradedReadingPack | null,
  drillsPack: V8IeltsDrillsPack | null
): PassageExamPassage[] {
  const seen = new Set<string>();
  const unified: PassageExamPassage[] = [];

  for (const gp of gradedPack?.passages || []) {
    if (seen.has(gp.passageId)) continue;
    seen.add(gp.passageId);
    unified.push({
      ...gp,
      originKind: 'graded',
    });
  }

  for (const d of drillsPack?.drills?.reading || []) {
    if (d.drill.kind !== 'reading_endurance_sprint') continue;
    if (seen.has(d.drillId)) continue;
    seen.add(d.drillId);
    unified.push(
      convertSprintDrillToExamPassage(
        d as V8IeltsDrillEntry & {
          drill: Extract<ScaffoldedDrill, { kind: 'reading_endurance_sprint' }>;
        }
      )
    );
  }

  return unified;
}

/**
 * Deterministic option shuffling for MCQ and option-based Matching Headings questions.
 * Display and grading MUST share the exact same `attemptSeed` (Guardrails §1.4).
 */
export function preparePassageMcqOptions(
  q: Pick<PassageExamQuestion, 'questionId' | 'options' | 'answer'>,
  attemptSeed: string
): ShuffledOptionsResult {
  const rawOptions = q.options || [];
  const origIdx = Number.parseInt(q.answer, 10);
  return shuffleOptions(
    rawOptions,
    Number.isFinite(origIdx) ? origIdx : 0,
    `${q.questionId}:${attemptSeed}`
  );
}

function isChoiceShuffledQuestion(q: PassageExamQuestion): boolean {
  if (q.qType === 'mcq') return true;
  if (
    (q.qType === 'matching_heading' || q.qType === 'matching_headings') &&
    Array.isArray(q.options) &&
    q.options.length > 0
  ) {
    return true;
  }
  return false;
}

/**
 * Pure grading function across all unified passage exam question schemas:
 * `mcq`, `tfng`, `gap_completion`, `matching_heading` / `matching_headings`, and `paragraph_matching`.
 * Uses the exact same `attemptSeed` as display for option shuffling (Guardrails §1.4).
 */
export function evaluatePassageExamSubmission(params: {
  passage: PassageExamPassage | V8GradedReadingPassage;
  answers: Record<string, string>;
  attemptSeed: string;
}): PassageExamSubmission {
  const { passage, answers, attemptSeed } = params;
  const headingMap = new Map(
    (passage.headingsBank || []).map((h) => [h.headingId, `${h.headingId}. ${h.text}`])
  );

  const outcomes: PassageQuestionOutcome[] = (
    passage.questions as PassageExamQuestion[]
  ).map((q) => {
    const rawUser = (answers[q.questionId] || '').trim();

    if (q.qType === 'tfng') {
      const expected = q.answer.trim().toUpperCase();
      const isCorrect = rawUser.toUpperCase() === expected;
      const tags = isCorrect
        ? [q.errorTag]
        : classifyTfngMistakeTags({
            expectedAnswer: expected,
            userChoice: rawUser.toUpperCase(),
            baseErrorTag: q.errorTag,
          });
      return {
        questionId: q.questionId,
        qType: q.qType,
        isCorrect,
        userDisplay: rawUser || '(未作答)',
        expectedDisplay: expected,
        errorTag: tags[0],
        errorTags: tags,
      };
    }

    if (q.qType === 'gap_completion') {
      let withinLimit = true;
      if (q.wordLimitLabel) {
        withinLimit = checkGapWordLimit(q.wordLimitLabel, rawUser).withinLimit;
      } else if (typeof q.wordLimit === 'number' && q.wordLimit > 0 && rawUser) {
        const wordCnt = rawUser.split(/\s+/).filter(Boolean).length;
        withinLimit = wordCnt <= q.wordLimit;
      }
      const isCorrect =
        withinLimit &&
        gradeEnglishInput(rawUser, {
          expected: q.answer,
          acceptedAnswers: q.acceptedAnswers,
          mode: 'slot',
        }).isCorrect;
      return {
        questionId: q.questionId,
        qType: q.qType,
        isCorrect,
        overWordLimit: !withinLimit,
        userDisplay: rawUser || '(留空)',
        expectedDisplay: q.answer,
        errorTag: q.errorTag,
        errorTags: [q.errorTag],
      };
    }

    if (isChoiceShuffledQuestion(q)) {
      const shuf = preparePassageMcqOptions(q, attemptSeed);
      const pickedIdx = rawUser === '' ? -1 : Number.parseInt(rawUser, 10);
      const isCorrect = pickedIdx === shuf.correctIndex;
      return {
        questionId: q.questionId,
        qType: q.qType,
        isCorrect,
        userDisplay:
          pickedIdx >= 0 && pickedIdx < shuf.options.length
            ? `${String.fromCharCode(65 + pickedIdx)}. ${shuf.options[pickedIdx]}`
            : '(未作答)',
        expectedDisplay: `${String.fromCharCode(65 + shuf.correctIndex)}. ${shuf.options[shuf.correctIndex]}`,
        errorTag: q.errorTag,
        errorTags: [q.errorTag],
      };
    }

    if (q.qType === 'paragraph_matching') {
      const expected = q.answer.trim().toUpperCase();
      const picked = rawUser.toUpperCase();
      const isCorrect = picked !== '' && picked === expected;
      return {
        questionId: q.questionId,
        qType: q.qType,
        isCorrect,
        userDisplay: picked ? `Paragraph ${picked}` : '(未选段落)',
        expectedDisplay: `Paragraph ${expected}`,
        errorTag: q.errorTag,
        errorTags: [q.errorTag],
      };
    }

    // matching_heading / matching_headings against passage.headingsBank
    const isCorrect = rawUser === q.answer;
    return {
      questionId: q.questionId,
      qType: q.qType,
      isCorrect,
      userDisplay: rawUser ? headingMap.get(rawUser) || rawUser : '(未选标题)',
      expectedDisplay: headingMap.get(q.answer) || q.answer,
      errorTag: q.errorTag,
      errorTags: [q.errorTag],
    };
  });

  const correctCount = outcomes.filter((o) => o.isCorrect).length;
  const totalCount = outcomes.length;
  const accuracyPct = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
  return { outcomes, correctCount, totalCount, accuracyPct };
}

export interface PassageExamPlayerProps {
  passage: PassageExamPassage | V8GradedReadingPassage;
  trackId?: BenchmarkTrackId;
  useSoftKeyboard: boolean;
  onBack?: () => void;
  onNotify?: (msg: string) => void;
  /** Optional embedded mode when rendered inside ScaffoldedDrillRenderer */
  embeddedDrillMode?: boolean;
  attemptNumber?: number;
  isActive?: boolean;
  onDrillResult?: (result: DrillResult) => void;
}

function renderParagraphWithHighlight(text: string, quote?: string): React.ReactNode {
  if (!quote) return <LookupText text={text} />;
  const idx = text.indexOf(quote);
  if (idx === -1) return <LookupText text={text} />;
  const before = text.slice(0, idx);
  const after = text.slice(idx + quote.length);
  return (
    <>
      <LookupText text={before} />
      <mark className="px-1 py-0.5 rounded bg-emerald-300/60 dark:bg-emerald-700/60 text-slate-900 dark:text-white font-semibold">
        <LookupText text={quote} />
      </mark>
      <LookupText text={after} />
    </>
  );
}

function formatQuestionTypeBadge(q: PassageExamQuestion): string {
  if (q.qType === 'tfng') return 'TRUE / FALSE / NOT GIVEN';
  if (q.qType === 'gap_completion') {
    return q.wordLimitLabel
      ? `原文填空 (${q.wordLimitLabel})`
      : `原文填空 (限 ≤ ${q.wordLimit || 1} 词)`;
  }
  if (q.qType === 'matching_heading' || q.qType === 'matching_headings') {
    return q.paragraphRef ? `段落主旨匹配 (Para ${q.paragraphRef})` : '段落主旨匹配';
  }
  if (q.qType === 'paragraph_matching') {
    return '段落信息匹配 (A–J)';
  }
  return '四选一单选';
}

/**
 * V9 Unified Dual-Column Passage Exam Player (`PassageExamPlayer.tsx`):
 * - Consolidates all 21 long passages (6 × 450w medium + 15 × 800w full timed) with zero duplication.
 * - Supports extensible multi-question schemas (`mcq`, `tfng`, `gap_completion`,
 *   `matching_heading` / `matching_headings`, and `paragraph_matching` ready for Phase 3 CET-4/CET-6).
 * - Enforces strict anti-spoiler guardrails: zero hints, zero evidence highlights, and zero tutor drawer
 *   BEFORE submission!
 */
export const PassageExamPlayer: React.FC<PassageExamPlayerProps> = ({
  passage,
  trackId = 'ielts',
  useSoftKeyboard,
  onBack,
  onNotify,
  embeddedDrillMode = false,
  attemptNumber = 1,
  isActive = true,
  onDrillResult,
}) => {
  const normalizedQuestions = passage.questions as PassageExamQuestion[];
  const [attemptNum, setAttemptNum] = useState(attemptNumber);
  const attemptSeed = `${passage.passageId}:try_${attemptNum}`;

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submission, setSubmission] = useState<PassageExamSubmission | null>(null);
  const [focusedReviewQid, setFocusedReviewQid] = useState<string | null>(null);

  const totalBudgetSec = passage.recommendedMinutes * 60;
  const [secondsLeft, setSecondsLeft] = useState(totalBudgetSec);
  const [timerRunning, setTimerRunning] = useState(true);

  // Full state reset on passage switch (Guardrails §1.1)
  useEffect(() => {
    setAttemptNum(attemptNumber);
    setAnswers({});
    setSubmission(null);
    setFocusedReviewQid(null);
    setSecondsLeft(passage.recommendedMinutes * 60);
    setTimerRunning(true);
  }, [passage.passageId, passage.recommendedMinutes, attemptNumber]);

  useEffect(() => {
    if (!timerRunning || submission || !isActive) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, submission, isActive]);

  const shuffledChoiceMap = useMemo(() => {
    const m = new Map<string, ShuffledOptionsResult>();
    for (const q of normalizedQuestions) {
      if (isChoiceShuffledQuestion(q)) {
        m.set(q.questionId, preparePassageMcqOptions(q, attemptSeed));
      }
    }
    return m;
  }, [normalizedQuestions, attemptSeed]);

  const paragraphLabels = useMemo(
    () => passage.paragraphs.map((p) => p.label),
    [passage.paragraphs]
  );

  const answeredCount = normalizedQuestions.filter(
    (q) => (answers[q.questionId] || '').trim().length > 0
  ).length;
  const totalCount = normalizedQuestions.length;
  const progressPct = Math.round((answeredCount / Math.max(1, totalCount)) * 100);

  const focusedQuestion = useMemo(
    () =>
      submission && focusedReviewQid
        ? normalizedQuestions.find((q) => q.questionId === focusedReviewQid) || null
        : null,
    [submission, focusedReviewQid, normalizedQuestions]
  );

  const handleSubmit = async () => {
    if (submission) return;
    setTimerRunning(false);
    const result = evaluatePassageExamSubmission({ passage, answers, attemptSeed });
    setSubmission(result);

    const firstWrong = result.outcomes.find((o) => !o.isCorrect);
    setFocusedReviewQid(firstWrong?.questionId || normalizedQuestions[0]?.questionId || null);

    const passThreshold = embeddedDrillMode ? 75 : 70;
    const passed = result.accuracyPct >= passThreshold;

    if (passed) playMilestoneChord();
    else if (result.correctCount > 0) playSuccessDing();
    else playErrorThud();

    try {
      await recordItemOutcome({
        itemId: passage.passageId,
        module: 'reading',
        chapterId: passage.tier,
        isCorrect: passed,
      });
      await recordPracticeActivity({
        field: 'readingCount',
        delta: 1,
        completedStepId: buildFlowStepId('reading'),
      });
      if (trackId !== 'ielts') {
        const now = Date.now();
        await db.examAttempts.put({
          attemptId: `attempt_${generateUuidV7(now)}`,
          trackId,
          skill: 'reading',
          itemId: passage.passageId,
          score: result.correctCount,
          maxScore: result.totalCount,
          answersJson: JSON.stringify(answers),
          createdAt: now,
          updatedAt: now,
        });
      }

      for (const out of result.outcomes) {
        if (!out.isCorrect) {
          await recordMistakeEvent({
            trackId,
            module: 'reading',
            itemId: out.questionId,
            target: out.expectedDisplay,
            userInput: out.userDisplay,
            errorTags: out.errorTags,
            deviceType: useSoftKeyboard ? 'touch-pad' : 'desktop-kb',
          });
        }
      }
    } catch {
      // Non-blocking persistence (Guardrails §2.4)
    }

    onDrillResult?.({
      correct: passed,
      attempts: attemptNum,
      hintsUsed: 0,
      revealed: !passed,
      userAnswer: `${result.correctCount}/${result.totalCount} (${result.accuracyPct}%)`,
    });

    onNotify?.(
      `交卷完成：答对 ${result.correctCount} / ${result.totalCount}（正确率 ${result.accuracyPct}%），错题已自动记入错题本！`
    );
  };

  const handleRetry = () => {
    setAttemptNum((n) => n + 1);
    setAnswers({});
    setSubmission(null);
    setFocusedReviewQid(null);
    setSecondsLeft(totalBudgetSec);
    setTimerRunning(true);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');
  const elapsedMin = Math.max(1, Math.round((totalBudgetSec - secondsLeft) / 60));

  return (
    <div
      data-passage-exam-player="true"
      data-graded-reading-player="true"
      data-passage-id={passage.passageId}
      data-submitted={submission ? 'true' : 'false'}
      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs space-y-0"
    >
      {/* Top Exam Toolbar */}
      <div className="px-4 py-3 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          {onBack && !embeddedDrillMode && (
            <button
              type="button"
              onClick={onBack}
              className="px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-bold inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>返回篇目列表</span>
            </button>
          )}
          <span
            className={`px-2 py-0.5 rounded-full font-bold ${
              passage.tier === 'full_800'
                ? 'bg-indigo-600/12 text-indigo-700 dark:text-indigo-300'
                : 'bg-blue-600/12 text-blue-700 dark:text-blue-300'
            }`}
          >
            {passage.tier === 'full_800' ? '真题级全篇 · 800 词' : '中篇双题型 · 450 词'}
          </span>
          <span className="px-2 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 font-semibold">
            {formatUnifiedTopicLabel(passage.topicTag)}
          </span>
          <span className="font-mono text-slate-500">{passage.wordCount} 词</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono font-bold text-slate-600 dark:text-slate-300">
            进度 {answeredCount} / {totalCount}
          </span>
          <button
            type="button"
            disabled={Boolean(submission)}
            onClick={() => setTimerRunning((r) => !r)}
            className={`px-3 py-1.5 rounded-xl border font-mono font-bold inline-flex items-center gap-1 ${
              secondsLeft <= 120 && !submission
                ? 'border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300'
                : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>
              {mm}:{ss} {!submission ? (timerRunning ? '暂停' : '继续') : `（用时约 ${elapsedMin}m）`}
            </span>
          </button>
          {submission && (
            <button
              type="button"
              onClick={handleRetry}
              className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>重刷本篇</span>
            </button>
          )}
        </div>
      </div>

      {/* Thin Progress Bar */}
      <div className="h-1.5 bg-slate-100 dark:bg-slate-800">
        <div className="h-full bg-blue-600 transition-all" style={{ width: `${progressPct}%` }} />
      </div>

      {/* Dual Split-Scroll Pane */}
      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
        {/* Left Pane: Academic Passage */}
        <div className="lg:col-span-6 p-5 sm:p-6 space-y-4 lg:max-h-[74vh] lg:overflow-y-auto">
          <div className="space-y-1">
            <h2 className="text-lg sm:text-xl font-extrabold font-academic-serif text-slate-900 dark:text-white leading-snug">
              {passage.title}
            </h2>
            <p className="text-xs text-slate-500">{passage.subtitle}</p>
          </div>

          <div className="space-y-4 font-academic-serif text-[15px] leading-7 text-slate-800 dark:text-slate-200">
            {passage.paragraphs.map((para) => {
              const highlightQuote =
                submission && focusedQuestion?.evidenceParagraph === para.label
                  ? focusedQuestion.evidenceQuote
                  : undefined;
              return (
                <div
                  key={para.label}
                  className={`p-3 rounded-xl transition ${
                    highlightQuote
                      ? 'bg-emerald-50/70 dark:bg-emerald-950/25 ring-1 ring-emerald-500/40'
                      : ''
                  }`}
                >
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-slate-200/80 dark:bg-slate-800 font-sans font-extrabold text-xs text-slate-700 dark:text-slate-200 mr-2 align-baseline">
                    {para.label}
                  </span>
                  {renderParagraphWithHighlight(para.text, highlightQuote)}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Pane: Questions & Post-Submit Review */}
        <div className="lg:col-span-6 p-5 sm:p-6 space-y-4 lg:max-h-[74vh] lg:overflow-y-auto text-xs sm:text-sm">
          {submission && (
            <div className="p-4 rounded-2xl border border-emerald-500/35 bg-emerald-500/8 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-base font-extrabold text-emerald-800 dark:text-emerald-200">
                  📊 交卷成绩：{submission.correctCount} / {submission.totalCount}（正确率 {submission.accuracyPct}%）
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                  点击下方任意题目即可在左侧原文高亮证据句，并可展开 AI 讲解分析同义改写与干扰选项。
                </div>
              </div>
            </div>
          )}

          {/* Headings Reference Box for Full 800w Passages with passage-wide List of Headings */}
          {passage.headingsBank && passage.headingsBank.length > 0 && (
            <div
              data-no-context-ai={!submission ? 'true' : undefined}
              className="p-3.5 rounded-2xl border border-indigo-500/25 bg-indigo-50/50 dark:bg-indigo-950/20 space-y-1.5 text-xs"
            >
              <div className="font-extrabold text-indigo-800 dark:text-indigo-200">
                📑 段落主旨备选标题池（List of Headings · 含干扰项）：
              </div>
              <div className="grid grid-cols-1 gap-1">
                {passage.headingsBank.map((h) => (
                  <div key={h.headingId} className="text-slate-700 dark:text-slate-200">
                    <span className="font-mono font-extrabold text-indigo-700 dark:text-indigo-300 mr-1.5">
                      {h.headingId}.
                    </span>
                    <span>{h.text}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Question Cards */}
          <div
            data-no-context-ai={!submission ? 'true' : undefined}
            className="space-y-3.5"
          >
            {normalizedQuestions.map((q, qIdx) => {
              const outcome = submission?.outcomes[qIdx];
              const isFocused = focusedReviewQid === q.questionId;
              const shufChoices = isChoiceShuffledQuestion(q)
                ? shuffledChoiceMap.get(q.questionId)
                : undefined;
              const curVal = answers[q.questionId] || '';
              const paraChoices =
                q.qType === 'paragraph_matching'
                  ? q.options && q.options.length > 0
                    ? q.options
                    : paragraphLabels
                  : [];

              return (
                <div
                  key={q.questionId}
                  onClick={() => submission && setFocusedReviewQid(q.questionId)}
                  className={`p-4 rounded-2xl border space-y-2.5 transition ${
                    submission
                      ? isFocused
                        ? 'border-blue-500 bg-blue-50/30 dark:bg-blue-950/20'
                        : outcome?.isCorrect
                          ? 'border-emerald-500/35 bg-emerald-500/5'
                          : 'border-rose-500/40 bg-rose-500/5'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/40'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-extrabold text-blue-600 dark:text-blue-400">
                        Q{qIdx + 1} / {totalCount}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold text-[10px]">
                        {formatQuestionTypeBadge(q)}
                      </span>
                    </div>
                    {outcome && (
                      <span
                        className={`inline-flex items-center gap-1 font-bold ${
                          outcome.isCorrect
                            ? 'text-emerald-700 dark:text-emerald-300'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {outcome.isCorrect ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : (
                          <XCircle className="w-4 h-4" />
                        )}
                        <span>{outcome.isCorrect ? '正确' : '失分'}</span>
                      </span>
                    )}
                  </div>

                  <div className="font-semibold text-slate-900 dark:text-white leading-relaxed">
                    <LookupText text={q.prompt} />
                  </div>

                  {/* Interactive Input per Question Type */}
                  {q.qType === 'tfng' && (
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      {(['TRUE', 'FALSE', 'NOT GIVEN'] as const).map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          disabled={Boolean(submission)}
                          onClick={() => setAnswers((prev) => ({ ...prev, [q.questionId]: opt }))}
                          className={`py-2 rounded-xl border font-extrabold transition ${
                            curVal === opt
                              ? 'border-blue-600 bg-blue-600 text-white'
                              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-blue-400'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  )}

                  {q.qType === 'gap_completion' && (
                    <div className="space-y-1">
                      <input
                        type="text"
                        disabled={Boolean(submission)}
                        value={curVal}
                        onChange={(e) =>
                          setAnswers((prev) => ({ ...prev, [q.questionId]: e.target.value }))
                        }
                        spellCheck={false}
                        autoCorrect="off"
                        placeholder={`填入原文原词（不超过 ${q.wordLimit || 1} 个英文词）...`}
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-xs sm:text-sm"
                      />
                      {outcome?.overWordLimit && (
                        <div className="text-[11px] font-bold text-rose-600">
                          ⚠️ 超出字数上限（考场规则判零分）
                        </div>
                      )}
                    </div>
                  )}

                  {(q.qType === 'matching_heading' || q.qType === 'matching_headings') &&
                    !shufChoices &&
                    passage.headingsBank && (
                      <div className="flex flex-wrap gap-1.5 text-xs">
                        {passage.headingsBank.map((h) => (
                          <button
                            key={h.headingId}
                            type="button"
                            disabled={Boolean(submission)}
                            onClick={() =>
                              setAnswers((prev) => ({ ...prev, [q.questionId]: h.headingId }))
                            }
                            className={`px-3 py-1.5 rounded-xl border font-mono font-bold transition ${
                              curVal === h.headingId
                                ? 'border-indigo-600 bg-indigo-600 text-white'
                                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-indigo-400'
                            }`}
                          >
                            {h.headingId}
                          </button>
                        ))}
                      </div>
                    )}

                  {q.qType === 'paragraph_matching' && (
                    <div className="flex flex-wrap gap-1.5 text-xs">
                      {paraChoices.map((pLabel) => (
                        <button
                          key={pLabel}
                          type="button"
                          disabled={Boolean(submission)}
                          onClick={() =>
                            setAnswers((prev) => ({ ...prev, [q.questionId]: pLabel }))
                          }
                          className={`px-3 py-1.5 rounded-xl border font-mono font-bold transition ${
                            curVal.toUpperCase() === pLabel.toUpperCase()
                              ? 'border-indigo-600 bg-indigo-600 text-white'
                              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-indigo-400'
                          }`}
                        >
                          [{pLabel}]
                        </button>
                      ))}
                    </div>
                  )}

                  {shufChoices && (
                    <div className="space-y-1.5 text-xs">
                      {shufChoices.options.map((optText, oIdx) => {
                        const letter = String.fromCharCode(65 + oIdx);
                        const selected = curVal === String(oIdx);
                        return (
                          <button
                            key={oIdx}
                            type="button"
                            disabled={Boolean(submission)}
                            onClick={() =>
                              setAnswers((prev) => ({ ...prev, [q.questionId]: String(oIdx) }))
                            }
                            className={`w-full p-2.5 rounded-xl border text-left transition flex items-start gap-2 ${
                              selected
                                ? 'border-blue-600 bg-blue-600/10 text-blue-900 dark:text-blue-200 font-bold'
                                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-blue-400'
                            }`}
                          >
                            <span className="font-mono font-extrabold shrink-0">{letter}.</span>
                            <span>{optText}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* STRICTLY POST-SUBMIT REVIEW + CONTROLLED TUTOR DRAWER (ADR-11 Node #3) */}
                  {submission && outcome && (
                    <div className="pt-2.5 border-t border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-emerald-700 dark:text-emerald-300">
                          标准答案：{outcome.expectedDisplay}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 font-mono text-[10px]">
                          定位：Para {q.evidenceParagraph}
                        </span>
                        {!outcome.isCorrect && (
                          <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-800 dark:text-amber-300 font-bold text-[10px]">
                            错因：{ERROR_TAG_ZH[outcome.errorTag] || outcome.errorTag}
                          </span>
                        )}
                      </div>
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                        {q.explanationZh}
                      </p>
                      {q.evidenceQuote && (
                        <div className="p-2 rounded-lg bg-slate-100/80 dark:bg-slate-900 font-serif text-[11px] text-slate-600 dark:text-slate-300">
                          原文证据：“{q.evidenceQuote}”
                        </div>
                      )}

                      {isFocused && onNotify && (
                        <ContextualTutorDrawer
                          scene="ielts_review"
                          contextId={q.questionId}
                          title={`Q${qIdx + 1} 错题/定位复盘 · ${passage.title}`}
                          content={`题干：${q.prompt}\n原文证据（Para ${q.evidenceParagraph}）：${q.evidenceQuote}`}
                          userAnswer={outcome.userDisplay}
                          officialExplanation={`${outcome.expectedDisplay} — ${q.explanationZh}`}
                          staticGuide={q.tutorGuide}
                          onNotify={onNotify}
                        />
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {!submission && (
            <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-slate-500">
                已作答 {answeredCount} / {totalCount} 题（交卷后自动高亮原文证据并记入错题本）
              </span>
              <button
                type="button"
                onClick={() => void handleSubmit()}
                className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs sm:text-sm"
              >
                交卷批改并查看原文证据 →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
