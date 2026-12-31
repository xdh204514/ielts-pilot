import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  Check,
  CheckCircle2,
  Clock,
  ListOrdered,
  RotateCcw,
  X,
  XCircle,
} from 'lucide-react';
import { ContextualTutorDrawer } from '../../components/ContextualTutorDrawer';
import { HydraulicCollapse } from '../../components/FluidMotion';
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
import { isSafeQuizKeyEvent, matchChoiceKeyIndex } from '../../engine/quizKeyboard';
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
      <mark className="px-1 py-0.5 rounded-md bg-[var(--status-success)]/20 text-[var(--ink-primary)] font-semibold">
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
      : `原文填空 (限 <= ${q.wordLimit || 1} 词)`;
  }
  if (q.qType === 'matching_heading' || q.qType === 'matching_headings') {
    return q.paragraphRef ? `段落主旨匹配 (Para ${q.paragraphRef})` : '段落主旨匹配';
  }
  if (q.qType === 'paragraph_matching') {
    return '段落信息匹配 (A–J)';
  }
  return '四选一单选';
}

const TFNG_OPTION_SPECS: ReadonlyArray<{
  value: 'TRUE' | 'FALSE' | 'NOT GIVEN';
  keycap: string;
}> = [
  { value: 'TRUE', keycap: 'T' },
  { value: 'FALSE', keycap: 'F' },
  { value: 'NOT GIVEN', keycap: 'NG' },
];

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
  const [activeQuestionId, setActiveQuestionId] = useState<string | null>(
    () => normalizedQuestions[0]?.questionId || null
  );
  const paragraphRefs = useRef<Record<string, HTMLParagraphElement | null>>({});

  const scrollToParagraph = (label?: string) => {
    if (!label) return;
    try {
      paragraphRefs.current[label]?.scrollIntoView?.({
        behavior: 'smooth',
        block: 'center',
      });
    } catch {
      // Ignore in headless test DOM
    }
  };

  const totalBudgetSec = passage.recommendedMinutes * 60;
  const [secondsLeft, setSecondsLeft] = useState(totalBudgetSec);
  const [timerRunning, setTimerRunning] = useState(true);

  // Full state reset on passage switch (Guardrails §1.1)
  useEffect(() => {
    setAttemptNum(attemptNumber);
    setAnswers({});
    setSubmission(null);
    setFocusedReviewQid(null);
    setActiveQuestionId(normalizedQuestions[0]?.questionId || null);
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

  const activePreSubmitQuestion = useMemo(
    () =>
      !submission && activeQuestionId
        ? normalizedQuestions.find((q) => q.questionId === activeQuestionId) || null
        : null,
    [submission, activeQuestionId, normalizedQuestions]
  );

  useEffect(() => {
    if (!isActive || submission || normalizedQuestions.length === 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (!isSafeQuizKeyEvent(e)) return;
      const curIdx = Math.max(
        0,
        normalizedQuestions.findIndex((q) => q.questionId === activeQuestionId)
      );
      if (e.key === 'ArrowDown' || e.key === 'j' || e.key === 'J') {
        e.preventDefault();
        const nextQ = normalizedQuestions[Math.min(normalizedQuestions.length - 1, curIdx + 1)];
        if (nextQ) {
          setActiveQuestionId(nextQ.questionId);
          if (nextQ.paragraphRef) scrollToParagraph(nextQ.paragraphRef);
        }
        return;
      }
      if (e.key === 'ArrowUp' || e.key === 'k' || e.key === 'K') {
        e.preventDefault();
        const prevQ = normalizedQuestions[Math.max(0, curIdx - 1)];
        if (prevQ) {
          setActiveQuestionId(prevQ.questionId);
          if (prevQ.paragraphRef) scrollToParagraph(prevQ.paragraphRef);
        }
        return;
      }
      const targetQ = normalizedQuestions[curIdx];
      if (!targetQ) return;
      if (targetQ.qType === 'tfng') {
        const k = e.key.toUpperCase();
        const tfngMap: Record<string, 'TRUE' | 'FALSE' | 'NOT GIVEN'> = {
          '1': 'TRUE',
          T: 'TRUE',
          '2': 'FALSE',
          F: 'FALSE',
          '3': 'NOT GIVEN',
          N: 'NOT GIVEN',
        };
        if (tfngMap[k]) {
          e.preventDefault();
          setAnswers((prev) => ({ ...prev, [targetQ.questionId]: tfngMap[k] }));
        }
        return;
      }
      const shuf = shuffledChoiceMap.get(targetQ.questionId);
      if (shuf) {
        const choiceIdx = matchChoiceKeyIndex(e.key, Math.min(4, shuf.options.length));
        if (choiceIdx >= 0) {
          e.preventDefault();
          setAnswers((prev) => ({ ...prev, [targetQ.questionId]: String(choiceIdx) }));
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeQuestionId, isActive, normalizedQuestions, shuffledChoiceMap, submission]);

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

  const computedWordCount = useMemo(() => {
    const joined = passage.paragraphs.map((p) => p.text).join(' ');
    return joined.trim().split(/\s+/).filter(Boolean).length;
  }, [passage.paragraphs]);
  const effectiveWordCount = passage.wordCount || computedWordCount;
  const isSingleFlowMonograph = effectiveWordCount <= 180 && totalCount <= 1;

  const passageSection = (
    <>
      <header className="space-y-1.5 pb-4 border-b border-[var(--border-hairline)]">
        <h2 className="font-editorial-serif text-xl sm:text-2xl font-semibold text-[var(--ink-primary)] leading-snug">
          {passage.title}
        </h2>
        <p className="text-xs text-[var(--ink-muted)]">{passage.subtitle}</p>
      </header>

      <div className="max-w-[68ch] space-y-4 font-editorial-serif text-[17px] leading-[1.75] text-[var(--ink-primary)]">
        {passage.paragraphs.map((para) => {
          const highlightQuote =
            submission && focusedQuestion?.evidenceParagraph === para.label
              ? focusedQuestion.evidenceQuote
              : undefined;
          const preSubmitRefHit =
            !submission && activePreSubmitQuestion?.paragraphRef === para.label;
          return (
            <p
              key={para.label}
              ref={(el) => {
                paragraphRefs.current[para.label] = el;
              }}
              className={`transition-colors ${
                highlightQuote
                  ? 'p-3 -mx-3 rounded-[10px] bg-[var(--status-success)]/[0.06] ring-1 ring-[var(--status-success)]/30'
                  : preSubmitRefHit
                    ? 'p-3 -mx-3 rounded-[10px] bg-[var(--brand-subtle)]/50 ring-1 ring-[var(--brand-text)]/25'
                    : ''
              }`}
            >
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-[var(--surface-inset)] font-sans font-mono text-xs font-medium text-[var(--ink-secondary)] mr-2.5 align-baseline">
                {para.label}
              </span>
              {renderParagraphWithHighlight(para.text, highlightQuote)}
            </p>
          );
        })}
      </div>
    </>
  );

  const questionsSection = (
    <>
      <HydraulicCollapse open={Boolean(submission)} itemKey={`${passage.passageId}:summary`}>
        {submission && (
          <div className="border-l-2 border-[var(--brand-text)] pl-4 py-1 space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[var(--ink-primary)] tabular-nums">
              <BookOpenCheck
                className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0"
                aria-hidden="true"
              />
              <span>
                交卷成绩：{submission.correctCount} / {submission.totalCount}（正确率{' '}
                {submission.accuracyPct}%）
              </span>
            </div>
            <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
              点击下方任意题目即可在原文高亮对应证据句，并可展开讲解分析同义改写与干扰项。
            </p>
          </div>
        )}
      </HydraulicCollapse>

      {/* Headings Reference List for Full 800w Passages with passage-wide List of Headings */}
      {passage.headingsBank && passage.headingsBank.length > 0 && (
        <div
          data-no-context-ai={!submission ? 'true' : undefined}
          className="p-4 rounded-[10px] bg-[var(--surface-inset)] space-y-2"
        >
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-primary)]">
            <ListOrdered
              className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-secondary)] shrink-0"
              aria-hidden="true"
            />
            <span>段落主旨备选标题池（List of Headings）</span>
          </div>
          <div className="space-y-1.5 font-editorial-serif text-[15px] leading-relaxed text-[var(--ink-primary)]">
            {passage.headingsBank.map((h) => (
              <div key={h.headingId} className="flex items-baseline gap-2">
                <span className="font-sans font-mono text-xs font-medium text-[var(--ink-secondary)] shrink-0">
                  {h.headingId}.
                </span>
                <span>{h.text}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* De-Boxed Questions Separated by Hairlines */}
      <div
        data-no-context-ai={!submission ? 'true' : undefined}
        className="divide-y divide-[var(--border-hairline)]"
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
              onFocus={() => {
                setActiveQuestionId(q.questionId);
                if (!submission && q.paragraphRef) scrollToParagraph(q.paragraphRef);
              }}
              onClick={() => {
                setActiveQuestionId(q.questionId);
                if (submission) {
                  setFocusedReviewQid(q.questionId);
                  scrollToParagraph(q.evidenceParagraph);
                } else if (q.paragraphRef) {
                  scrollToParagraph(q.paragraphRef);
                }
              }}
              className={`py-5 first:pt-0 last:pb-0 space-y-3.5 transition-colors ${
                submission ? 'cursor-pointer' : ''
              } ${
                submission && isFocused
                  ? 'bg-[var(--brand-subtle)]/45 -mx-3 px-3 rounded-[10px]'
                  : !submission && activeQuestionId === q.questionId
                    ? 'border-l-2 border-l-[var(--brand-primary)] pl-3 -ml-3'
                    : ''
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-medium text-[var(--ink-muted)] tabular-nums">
                    Q{qIdx + 1} / {totalCount}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
                    {formatQuestionTypeBadge(q)}
                  </span>
                </div>
                {outcome && (
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-medium ${
                      outcome.isCorrect
                        ? 'text-[var(--status-success)]'
                        : 'text-[var(--status-danger)]'
                    }`}
                  >
                    {outcome.isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                    ) : (
                      <XCircle className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                    )}
                    <span>{outcome.isCorrect ? '正确' : '失分'}</span>
                  </span>
                )}
              </div>

              <div className="font-editorial-serif text-[16px] font-medium text-[var(--ink-primary)] leading-[1.65]">
                <LookupText text={q.prompt} />
              </div>

              {/* Interactive Input per Question Type */}
              {q.qType === 'tfng' && (
                <div className="space-y-2">
                  {TFNG_OPTION_SPECS.map(({ value: opt, keycap }) => {
                    const selected = curVal.toUpperCase() === opt;
                    const isExpected = q.answer.trim().toUpperCase() === opt;
                    let rowCls =
                      'border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)]/60 text-[var(--ink-primary)]';
                    if (submission) {
                      if (isExpected) {
                        rowCls =
                          'border-[var(--status-success)]/50 bg-[var(--status-success)]/[0.06] text-[var(--status-success)]';
                      } else if (selected) {
                        rowCls =
                          'border-[var(--status-danger)]/50 bg-[var(--status-danger)]/[0.06] text-[var(--status-danger)]';
                      }
                    } else if (selected) {
                      rowCls =
                        'border-[var(--brand-text)] bg-[var(--brand-subtle)] text-[var(--ink-primary)]';
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={Boolean(submission)}
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.questionId]: opt }))}
                        className={`press-soft w-full min-h-[46px] px-4 py-3 rounded-[10px] border text-left flex items-center gap-3 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 ${rowCls}`}
                      >
                        <span
                          className={`px-1.5 min-w-6 h-6 rounded-md font-mono text-xs font-medium inline-flex items-center justify-center shrink-0 transition-colors duration-150 ${
                            submission && isExpected
                              ? 'bg-[var(--status-success)] text-white'
                              : submission && selected && !isExpected
                                ? 'bg-[var(--status-danger)] text-white'
                                : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)]'
                          }`}
                        >
                          {submission && isExpected ? (
                            <Check className="w-3.5 h-3.5 stroke-[2]" aria-hidden="true" />
                          ) : submission && selected && !isExpected ? (
                            <X className="w-3.5 h-3.5 stroke-[2]" aria-hidden="true" />
                          ) : (
                            keycap
                          )}
                        </span>
                        <span className="text-[15px] font-editorial-serif font-medium">{opt}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {q.qType === 'gap_completion' && (
                <div className="space-y-1.5">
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
                    className="w-full min-h-[46px] px-3.5 py-2.5 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] font-mono text-[15px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
                  />
                  {outcome?.overWordLimit && (
                    <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--status-danger)]">
                      <AlertTriangle
                        className="w-3.5 h-3.5 stroke-[1.75] shrink-0"
                        aria-hidden="true"
                      />
                      <span>超出字数上限（考场规则判零分）</span>
                    </div>
                  )}
                </div>
              )}

              {(q.qType === 'matching_heading' || q.qType === 'matching_headings') &&
                !shufChoices &&
                passage.headingsBank && (
                  <div className="flex flex-wrap gap-2">
                    {passage.headingsBank.map((h) => {
                      const selected = curVal === h.headingId;
                      return (
                        <button
                          key={h.headingId}
                          type="button"
                          disabled={Boolean(submission)}
                          onClick={() =>
                            setAnswers((prev) => ({ ...prev, [q.questionId]: h.headingId }))
                          }
                          className={`min-h-[44px] min-w-[44px] px-3.5 py-2 rounded-[10px] border font-mono text-xs font-medium transition active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${
                            selected
                              ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                              : 'border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)]'
                          }`}
                        >
                          {h.headingId}
                        </button>
                      );
                    })}
                  </div>
                )}

              {q.qType === 'paragraph_matching' && (
                <div className="flex flex-wrap gap-2">
                  {paraChoices.map((pLabel) => {
                    const selected = curVal.toUpperCase() === pLabel.toUpperCase();
                    return (
                      <button
                        key={pLabel}
                        type="button"
                        disabled={Boolean(submission)}
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [q.questionId]: pLabel }))
                        }
                        className={`min-h-[44px] min-w-[44px] px-3.5 py-2 rounded-[10px] border font-mono text-xs font-medium transition active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${
                          selected
                            ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                            : 'border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)]'
                        }`}
                      >
                        [{pLabel}]
                      </button>
                    );
                  })}
                </div>
              )}

              {shufChoices && (
                <div className="space-y-2">
                  {shufChoices.options.map((optText, oIdx) => {
                    const letter = String.fromCharCode(65 + oIdx);
                    const selected = curVal === String(oIdx);
                    const isRight = oIdx === shufChoices.correctIndex;
                    let rowCls =
                      'border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)]/60 text-[var(--ink-primary)]';
                    if (submission) {
                      if (isRight) {
                        rowCls =
                          'border-[var(--status-success)]/50 bg-[var(--status-success)]/[0.06] text-[var(--status-success)]';
                      } else if (selected) {
                        rowCls =
                          'border-[var(--status-danger)]/50 bg-[var(--status-danger)]/[0.06] text-[var(--status-danger)]';
                      }
                    } else if (selected) {
                      rowCls =
                        'border-[var(--brand-text)] bg-[var(--brand-subtle)] text-[var(--ink-primary)]';
                    }

                    return (
                      <button
                        key={oIdx}
                        type="button"
                        disabled={Boolean(submission)}
                        onClick={() =>
                          setAnswers((prev) => ({ ...prev, [q.questionId]: String(oIdx) }))
                        }
                        className={`press-soft w-full min-h-[48px] px-4 py-3 rounded-[10px] border text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 flex items-start gap-3 ${rowCls}`}
                      >
                        <span
                          className={`mt-0.5 w-6 h-6 rounded-md font-mono text-xs font-medium inline-flex items-center justify-center shrink-0 transition-colors duration-150 ${
                            submission && isRight
                              ? 'bg-[var(--status-success)] text-white'
                              : submission && selected && !isRight
                                ? 'bg-[var(--status-danger)] text-white'
                                : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)]'
                          }`}
                        >
                          {submission && isRight ? (
                            <Check className="w-3.5 h-3.5 stroke-[2]" aria-hidden="true" />
                          ) : submission && selected && !isRight ? (
                            <X className="w-3.5 h-3.5 stroke-[2]" aria-hidden="true" />
                          ) : (
                            letter
                          )}
                        </span>
                        <span className="text-[15px] leading-relaxed font-editorial-serif">
                          {optText}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* STRICTLY POST-SUBMIT SCHOLARLY LEFT-RULE REVIEW + CONTROLLED TUTOR DRAWER */}
              <HydraulicCollapse
                open={Boolean(submission && outcome)}
                itemKey={`${passage.passageId}:${q.questionId}:rev`}
              >
                {submission && outcome && (
                  <div className="mt-3 border-l-2 border-[var(--brand-text)] pl-4 py-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-semibold text-[var(--status-success)]">
                        标准答案：{outcome.expectedDisplay}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setFocusedReviewQid(q.questionId);
                          scrollToParagraph(q.evidenceParagraph);
                        }}
                        className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] hover:border-[var(--border-strong)] border border-transparent text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] font-mono text-xs font-medium transition-colors"
                      >
                        定位：Para {q.evidenceParagraph}
                      </button>
                      {!outcome.isCorrect && (
                        <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--status-warning)] text-xs font-medium">
                          错因：{ERROR_TAG_ZH[outcome.errorTag] || outcome.errorTag}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-[var(--ink-secondary)] leading-relaxed text-pretty">
                      {q.explanationZh}
                    </p>
                    {q.evidenceQuote && (
                      <p className="font-editorial-serif italic text-[15px] text-[var(--ink-secondary)] leading-relaxed">
                        原文证据：“{q.evidenceQuote}”
                      </p>
                    )}

                    {isFocused && onNotify && (
                      <div className="pt-1">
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
                      </div>
                    )}
                  </div>
                )}
              </HydraulicCollapse>
            </div>
          );
        })}
      </div>

      {!submission && (
        <div className="pt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-[var(--ink-muted)] tabular-nums">
            已作答 {answeredCount} / {totalCount} 题
          </span>
          <button
            type="button"
            onClick={() => void handleSubmit()}
            className="min-h-[44px] px-5 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium text-sm inline-flex items-center gap-2 transition active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2"
          >
            <span>交卷批改并查看原文证据</span>
            <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
          </button>
        </div>
      )}
    </>
  );

  return (
    <div
      data-passage-exam-player="true"
      data-graded-reading-player="true"
      data-passage-id={passage.passageId}
      data-submitted={submission ? 'true' : 'false'}
      data-reading-layout={isSingleFlowMonograph ? 'single-monograph' : 'split-desk'}
      className={`${isSingleFlowMonograph ? 'max-w-3xl mx-auto' : ''} space-y-4`}
    >
      {/* Quiet Editorial Top Toolbar */}
      <div className="surface-card rounded-2xl px-4 py-3 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            {onBack && !embeddedDrillMode && (
              <button
                type="button"
                onClick={onBack}
                className="min-h-[38px] px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] font-medium inline-flex items-center gap-1.5 transition"
              >
                <ArrowLeft className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>返回篇目列表</span>
              </button>
            )}
            <span className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium">
              {passage.tier === 'full_800' ? '真题级全篇 · 800 词' : '中篇双题型 · 450 词'}
            </span>
            <span className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium">
              {formatUnifiedTopicLabel(passage.topicTag)}
            </span>
            <span className="font-mono text-[var(--ink-muted)] tabular-nums">
              {effectiveWordCount} 词
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] font-mono font-medium text-[var(--ink-secondary)] tabular-nums">
              进度 {answeredCount} / {totalCount}
            </span>
            <button
              type="button"
              disabled={Boolean(submission)}
              onClick={() => setTimerRunning((r) => !r)}
              className={`min-h-[38px] px-3 py-1.5 rounded-[10px] border font-mono font-medium tabular-nums inline-flex items-center gap-1.5 transition ${
                secondsLeft <= 120 && !submission
                  ? 'border-[var(--status-warning)]/50 bg-[var(--status-warning)]/[0.08] text-[var(--status-warning)]'
                  : 'border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)]'
              }`}
            >
              <Clock className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>
                {mm}:{ss} {!submission ? (timerRunning ? '暂停' : '继续') : `（用时约 ${elapsedMin}m）`}
              </span>
            </button>
            {submission && (
              <button
                type="button"
                onClick={handleRetry}
                className="min-h-[38px] px-3.5 py-1.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium inline-flex items-center gap-1.5 transition active:scale-[0.99]"
              >
                <RotateCcw className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>重刷本篇</span>
              </button>
            )}
          </div>
        </div>

        {/* Thin Editorial Progress Hairline */}
        <div className="h-1 rounded-full bg-[var(--surface-inset)] overflow-hidden">
          <div
            className="h-full bg-[var(--brand-primary)] transition-[width] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Viewport-Fit Adaptive Layout: Rule A (<=180w & 1Q Monograph) vs Rule B (7:5 Split Monograph Desk) */}
      {isSingleFlowMonograph ? (
        <article className="surface-card rounded-2xl p-6 sm:p-10 space-y-7">
          <div className="space-y-5">{passageSection}</div>
          <section className="pt-7 border-t border-[var(--border-hairline)] space-y-5">
            {questionsSection}
          </section>
        </article>
      ) : (
        <div className="space-y-6 lg:space-y-0 lg:grid lg:grid-cols-12 lg:gap-6 lg:items-start">
          {/* Left Pane (7/12): 17px Crimson Pro Academic Passage */}
          <article className="lg:col-span-7 surface-card rounded-2xl p-6 sm:p-9 lg:max-h-[calc(100dvh-10rem)] lg:overflow-y-auto overscroll-contain space-y-5">
            {passageSection}
          </article>

          {/* Right Pane (5/12): De-Boxed Questions & Scholarly Left-Rule Explanations */}
          <section className="lg:col-span-5 surface-card rounded-2xl p-5 sm:p-7 lg:max-h-[calc(100dvh-10rem)] lg:overflow-y-auto overscroll-contain space-y-5">
            {questionsSection}
          </section>
        </div>
      )}
    </div>
  );
};
