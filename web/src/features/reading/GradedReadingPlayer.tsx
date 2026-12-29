import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Clock, RotateCcw, XCircle } from 'lucide-react';
import { ContextualTutorDrawer } from '../../components/ContextualTutorDrawer';
import { LookupText } from '../../components/LookupText';
import {
  buildFlowStepId,
  recordItemOutcome,
  recordMistakeEvent,
  recordPracticeActivity,
} from '../../db/db';
import { gradeEnglishInput } from '../../engine/gradeEnglishInput';
import { formatUnifiedTopicLabel } from '../../engine/semanticTokens';
import { shuffleOptions, type ShuffledOptionsResult } from '../../engine/shuffle';
import { playErrorThud, playMilestoneChord, playSuccessDing } from '../../engine/soundEffects';
import type { ErrorTag } from '../../types/pack';
import type { V8GradedReadingPassage, V8GradedReadingQuestion } from '../../types/v8';

export interface GradedQuestionOutcome {
  questionId: string;
  qType: V8GradedReadingQuestion['qType'];
  isCorrect: boolean;
  userDisplay: string;
  expectedDisplay: string;
  errorTag: ErrorTag;
}

export interface GradedReadingSubmission {
  outcomes: GradedQuestionOutcome[];
  correctCount: number;
  totalCount: number;
  accuracyPct: number;
}

const ERROR_TAG_ZH: Record<string, string> = {
  tfng_overinference: '过度推理 / 脑补陷阱',
  absolute_modifier: '绝对化限定词陷阱',
  subject_reversal: '主客体 / 比较方向反转',
  synonym_paraphrase: '高密度同义改写（建议复习同义替换库）',
  reading_anchor_miss: '段落主旨 / 定位关键词偏离',
};

/**
 * Deterministic option shuffling for graded MCQ questions.
 * Display and grading MUST share the exact same `attemptSeed` (Guardrails §1.4).
 */
export function prepareGradedMcqOptions(
  q: V8GradedReadingQuestion,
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

/**
 * Pure grading function for all 4 graded reading question types.
 * Uses the exact same `attemptSeed` as display for MCQ grading; strict verbatim match for gap_completion.
 */
export function evaluateGradedReadingSubmission(params: {
  passage: V8GradedReadingPassage;
  answers: Record<string, string>;
  attemptSeed: string;
}): GradedReadingSubmission {
  const { passage, answers, attemptSeed } = params;
  const headingMap = new Map(
    (passage.headingsBank || []).map((h) => [h.headingId, `${h.headingId}. ${h.text}`])
  );

  const outcomes: GradedQuestionOutcome[] = passage.questions.map((q) => {
    const rawUser = (answers[q.questionId] || '').trim();
    if (q.qType === 'tfng') {
      const expected = q.answer.trim().toUpperCase();
      const isCorrect = rawUser.toUpperCase() === expected;
      return {
        questionId: q.questionId,
        qType: q.qType,
        isCorrect,
        userDisplay: rawUser || '(未作答)',
        expectedDisplay: expected,
        errorTag: q.errorTag,
      };
    }

    if (q.qType === 'gap_completion') {
      const acceptedAnswers = (q as V8GradedReadingQuestion & { acceptedAnswers?: string[] })
        .acceptedAnswers;
      const isCorrect = gradeEnglishInput(rawUser, {
        expected: q.answer,
        acceptedAnswers,
        mode: 'slot',
      }).isCorrect;
      return {
        questionId: q.questionId,
        qType: q.qType,
        isCorrect,
        userDisplay: rawUser || '(留空)',
        expectedDisplay: q.answer,
        errorTag: q.errorTag,
      };
    }

    if (q.qType === 'mcq') {
      const shuf = prepareGradedMcqOptions(q, attemptSeed);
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
      };
    }

    // matching_heading
    const isCorrect = rawUser === q.answer;
    return {
      questionId: q.questionId,
      qType: q.qType,
      isCorrect,
      userDisplay: rawUser ? headingMap.get(rawUser) || rawUser : '(未选标题)',
      expectedDisplay: headingMap.get(q.answer) || q.answer,
      errorTag: q.errorTag,
    };
  });

  const correctCount = outcomes.filter((o) => o.isCorrect).length;
  const totalCount = outcomes.length;
  const accuracyPct = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
  return { outcomes, correctCount, totalCount, accuracyPct };
}

interface GradedReadingPlayerProps {
  passage: V8GradedReadingPassage;
  useSoftKeyboard: boolean;
  onBack: () => void;
  onNotify: (msg: string) => void;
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

/**
 * V8.1 Graded Academic Reading Player (`450w medium` & `800w full timed`).
 * - Strict anti-spoiler: zero hints, zero evidence highlights, zero tutor drawer BEFORE submission!
 * - Post-submit: highlights exact evidenceQuote in paragraph, records ADR-07 errorTags into
 *   `mistakeLedger(*atomIds)`, and opens controlled `ContextualTutorDrawer` (Node #3).
 */
export const GradedReadingPlayer: React.FC<GradedReadingPlayerProps> = ({
  passage,
  useSoftKeyboard,
  onBack,
  onNotify,
}) => {
  const [attemptNum, setAttemptNum] = useState(1);
  const attemptSeed = `${passage.passageId}:try_${attemptNum}`;

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submission, setSubmission] = useState<GradedReadingSubmission | null>(null);
  const [focusedReviewQid, setFocusedReviewQid] = useState<string | null>(null);

  const totalBudgetSec = passage.recommendedMinutes * 60;
  const [secondsLeft, setSecondsLeft] = useState(totalBudgetSec);
  const [timerRunning, setTimerRunning] = useState(true);

  // Full state reset on passage switch
  useEffect(() => {
    setAttemptNum(1);
    setAnswers({});
    setSubmission(null);
    setFocusedReviewQid(null);
    setSecondsLeft(passage.recommendedMinutes * 60);
    setTimerRunning(true);
  }, [passage.passageId, passage.recommendedMinutes]);

  useEffect(() => {
    if (!timerRunning || submission) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, submission]);

  const shuffledMcqMap = useMemo(() => {
    const m = new Map<string, ShuffledOptionsResult>();
    for (const q of passage.questions) {
      if (q.qType === 'mcq') {
        m.set(q.questionId, prepareGradedMcqOptions(q, attemptSeed));
      }
    }
    return m;
  }, [passage, attemptSeed]);

  const answeredCount = passage.questions.filter(
    (q) => (answers[q.questionId] || '').trim().length > 0
  ).length;
  const totalCount = passage.questions.length;
  const progressPct = Math.round((answeredCount / Math.max(1, totalCount)) * 100);

  const focusedQuestion = useMemo(
    () =>
      submission && focusedReviewQid
        ? passage.questions.find((q) => q.questionId === focusedReviewQid) || null
        : null,
    [submission, focusedReviewQid, passage.questions]
  );

  const handleSubmit = async () => {
    if (submission) return;
    setTimerRunning(false);
    const result = evaluateGradedReadingSubmission({ passage, answers, attemptSeed });
    setSubmission(result);

    const firstWrong = result.outcomes.find((o) => !o.isCorrect);
    setFocusedReviewQid(firstWrong?.questionId || passage.questions[0]?.questionId || null);

    if (result.accuracyPct >= 70) playMilestoneChord();
    else if (result.correctCount > 0) playSuccessDing();
    else playErrorThud();

    try {
      await recordItemOutcome({
        itemId: passage.passageId,
        module: 'reading',
        chapterId: passage.tier,
        isCorrect: result.accuracyPct >= 70,
      });
      await recordPracticeActivity({
        field: 'readingCount',
        delta: 1,
        completedStepId: buildFlowStepId('reading'),
      });

      for (const out of result.outcomes) {
        if (!out.isCorrect) {
          await recordMistakeEvent({
            module: 'reading',
            itemId: out.questionId,
            target: out.expectedDisplay,
            userInput: out.userDisplay,
            errorTags: [out.errorTag],
            deviceType: useSoftKeyboard ? 'touch-pad' : 'desktop-kb',
          });
        }
      }
    } catch {
      // Non-blocking persistence (Guardrails §2.4)
    }

    onNotify(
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
      data-graded-reading-player="true"
      data-submitted={submission ? 'true' : 'false'}
      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs space-y-0"
    >
      {/* Top Exam Toolbar */}
      <div className="px-4 py-3 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-bold inline-flex items-center gap-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>返回篇目列表</span>
          </button>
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

          {/* Headings Reference Box for Full 800w Passages */}
          {passage.headingsBank && passage.headingsBank.length > 0 && (
            <div className="p-3.5 rounded-2xl border border-indigo-500/25 bg-indigo-50/50 dark:bg-indigo-950/20 space-y-1.5 text-xs">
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
          <div className="space-y-3.5">
            {passage.questions.map((q, qIdx) => {
              const outcome = submission?.outcomes[qIdx];
              const isFocused = focusedReviewQid === q.questionId;
              const shufMcq = q.qType === 'mcq' ? shuffledMcqMap.get(q.questionId) : undefined;
              const curVal = answers[q.questionId] || '';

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
                        {q.qType === 'tfng'
                          ? 'TRUE / FALSE / NOT GIVEN'
                          : q.qType === 'gap_completion'
                            ? `原文填空 (限 ≤ ${q.wordLimit || 1} 词)`
                            : q.qType === 'matching_heading'
                              ? `段落主旨匹配 (Para ${q.paragraphRef})`
                              : '四选一单选'}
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
                    {q.prompt}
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
                  )}

                  {q.qType === 'matching_heading' && passage.headingsBank && (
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

                  {q.qType === 'mcq' && shufMcq && (
                    <div className="space-y-1.5 text-xs">
                      {shufMcq.options.map((optText, oIdx) => {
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
                            错因：{ERROR_TAG_ZH[q.errorTag] || q.errorTag}
                          </span>
                        )}
                      </div>
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                        {q.explanationZh}
                      </p>
                      <div className="p-2 rounded-lg bg-slate-100/80 dark:bg-slate-900 font-serif text-[11px] text-slate-600 dark:text-slate-300">
                        原文证据：“{q.evidenceQuote}”
                      </div>

                      {isFocused && (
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
