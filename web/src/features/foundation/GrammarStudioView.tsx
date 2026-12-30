import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Lightbulb,
  PenLine,
  RotateCcw,
  Stethoscope,
  XCircle,
} from 'lucide-react';
import { lazyWithRetry } from '../../app/lazyWithRetry';
import { ContextualTutorDrawer } from '../../components/ContextualTutorDrawer';
import {
  buildFlowStepId,
  enrollClinicRuleCards,
  getStudyDayKey,
  markFlowStepDone,
  recordAtomProgress,
  recordMistakeEvent,
  recordPracticeActivity,
} from '../../db/db';
import { shuffleOptions } from '../../engine/shuffle';
import { playErrorThud, playSuccessDing } from '../../engine/soundEffects';
import type {
  AtomProgressRecord,
  ClinicOutputCard,
  V8GuideCard,
} from '../../types/v8';

const GrammarSpinePanel = lazyWithRetry(() =>
  import('./GrammarSpinePanel').then((m) => ({ default: m.GrammarSpinePanel }))
);

/**
 * Maps each of the 12 Grammar Spine lectures (`L1.4..L2.6`, `G10..G12`)
 * to its corresponding post-lecture Chinglish error-correction checkpoint group (`ClinicOutputCard`).
 */
export const SPINE_LESSON_TO_CHECKPOINT_ATOM: Record<string, string> = {
  'L1.4': 'atom:clinic:out_double_verb',
  'L1.5': 'atom:clinic:out_articles_uncountable',
  'L1.6': 'atom:clinic:out_tense_passive',
  'L2.1': 'atom:clinic:out_articles_uncountable',
  'L2.2': 'atom:clinic:out_punctuation_splice',
  'L2.3': 'atom:clinic:out_discourse_logic',
  'L2.4': 'atom:clinic:out_punctuation_splice',
  'L2.5': 'atom:clinic:out_tense_passive',
  'L2.6': 'atom:clinic:out_discourse_logic',
  G10: 'atom:clinic:out_double_verb',
  G11: 'atom:clinic:out_double_verb',
  G12: 'atom:clinic:out_discourse_logic',
};

export const CHECKPOINT_ATOM_LINKED_LESSONS: Record<string, readonly string[]> = {
  'atom:clinic:out_double_verb': ['L1.4', 'G10', 'G11'],
  'atom:clinic:out_articles_uncountable': ['L1.5', 'L2.1'],
  'atom:clinic:out_tense_passive': ['L1.6', 'L2.5'],
  'atom:clinic:out_punctuation_splice': ['L2.2', 'L2.4'],
  'atom:clinic:out_discourse_logic': ['L2.3', 'L2.6', 'G12'],
};

interface CheckpointQuestionAttemptMeta {
  firstAttemptOk: boolean;
  passed: boolean;
  attempts: number;
}

export interface GrammarStudioViewProps {
  initialSub?: string;
  initialLessonId?: string;
  spineCards?: V8GuideCard[];
  outputCards: readonly ClinicOutputCard[];
  atomStatusMap: ReadonlyMap<string, AtomProgressRecord>;
  sessionSeed?: string;
  onJumpToSentencesCategory?: (category: string) => void;
  onJumpToSentenceBuilder?: (groupId?: string) => void;
  onNotify: (msg: string) => void;
}

/**
 * V9 L2 Unified Studio #3 (`#/foundation/grammar`): 语法骨架与纠错工坊
 * - Abolishes `redlines` as a standalone shelf course.
 * - Mounts the 5 groups (35 Chinglish error-correction drills) directly as post-lecture
 *   实战检 (checkpoint drills) attached to their corresponding 12 Grammar Spine lectures.
 * - Enforces Zero Upfront Spoilers, shared-seed option shuffle, `>= 80%` (or wrong-retry 100%)
 *   mastery gate, FSRS `rule:` card deposit, `dailyActivityShards` recording, and `module: 'clinic'` mistake reflow.
 */
export const GrammarStudioView: React.FC<GrammarStudioViewProps> = ({
  initialSub,
  initialLessonId,
  spineCards,
  outputCards,
  atomStatusMap,
  sessionSeed: externalSeed,
  onJumpToSentencesCategory,
  onJumpToSentenceBuilder,
  onNotify,
}) => {
  const checkpointRef = useRef<HTMLElement | null>(null);
  const [sessionSeed] = useState(() => externalSeed || `grammar_ckpt_${Date.now()}`);
  const [activeLessonId, setActiveLessonId] = useState<string>(initialLessonId || 'L1.4');
  const [manualCheckpointAtomId, setManualCheckpointAtomId] = useState<string | null>(null);

  // Per-checkpoint drill runner state (strictly reset on group/question switch)
  const [qIdx, setQIdx] = useState(0);
  const [showDiagram, setShowDiagram] = useState(false);
  const [showVerbTable, setShowVerbTable] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [selectedOptByKey, setSelectedOptByKey] = useState<Record<string, number | null>>({});
  const [retryRoundByKey, setRetryRoundByKey] = useState<Record<string, number>>({});
  const [outcomesByAtom, setOutcomesByAtom] = useState<
    Record<string, Record<string, CheckpointQuestionAttemptMeta>>
  >({});

  useEffect(() => {
    if (initialLessonId) {
      setActiveLessonId(initialLessonId);
      setManualCheckpointAtomId(null);
    }
  }, [initialLessonId]);

  useEffect(() => {
    if (initialSub === 'checkpoints' && checkpointRef.current) {
      const t = window.setTimeout(() => {
        checkpointRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
      }, 60);
      return () => window.clearTimeout(t);
    }
  }, [initialSub]);

  const resolvedCheckpointAtomId =
    manualCheckpointAtomId ||
    SPINE_LESSON_TO_CHECKPOINT_ATOM[activeLessonId] ||
    outputCards[0]?.atomId ||
    '';

  const activeCheckpoint = useMemo(
    () =>
      outputCards.find((c) => c.atomId === resolvedCheckpointAtomId) ||
      outputCards[0] ||
      null,
    [outputCards, resolvedCheckpointAtomId]
  );

  // Anti-spoiler reset whenever checkpoint group changes (Guardrails §1.1)
  useEffect(() => {
    setQIdx(0);
    setShowDiagram(false);
    setShowVerbTable(false);
    setShowHint(false);
  }, [activeCheckpoint?.atomId]);

  // Anti-spoiler reset whenever question changes (Guardrails §1.1)
  useEffect(() => {
    setShowHint(false);
  }, [qIdx]);

  const activeQuestion = activeCheckpoint?.questions[qIdx] ?? null;
  const activeQuestionKey =
    activeCheckpoint && activeQuestion
      ? `${activeCheckpoint.atomId}:${activeQuestion.questionId}`
      : '';
  const selectedOpt = activeQuestionKey ? (selectedOptByKey[activeQuestionKey] ?? null) : null;
  const retryRound = activeQuestionKey ? (retryRoundByKey[activeQuestionKey] ?? 0) : 0;

  const shuffledQuestion = useMemo(() => {
    if (!activeCheckpoint || !activeQuestion) return null;
    return shuffleOptions(
      activeQuestion.options,
      activeQuestion.correctIndex,
      `${sessionSeed}:${activeCheckpoint.atomId}:${activeQuestion.questionId}:try${retryRound}`
    );
  }, [activeCheckpoint, activeQuestion, retryRound, sessionSeed]);

  const atomOutcomeMap = activeCheckpoint ? outcomesByAtom[activeCheckpoint.atomId] || {} : {};
  const totalQuestions = activeCheckpoint?.questions.length || 0;
  const answeredCount = activeCheckpoint
    ? activeCheckpoint.questions.filter((q) => Boolean(atomOutcomeMap[q.questionId])).length
    : 0;
  const unpassedEntry = useMemo(() => {
    if (!activeCheckpoint) return null;
    for (let i = 0; i < activeCheckpoint.questions.length; i++) {
      const q = activeCheckpoint.questions[i];
      const meta = atomOutcomeMap[q.questionId];
      if (meta && !meta.passed) {
        return { q, idx: i };
      }
    }
    return null;
  }, [activeCheckpoint, atomOutcomeMap]);

  const handleSelectCheckpointOption = async (optIdx: number) => {
    if (
      !activeCheckpoint ||
      !activeQuestion ||
      !shuffledQuestion ||
      selectedOpt !== null
    ) {
      return;
    }
    const isCorrect = optIdx === shuffledQuestion.correctIndex;
    setSelectedOptByKey((prev) => ({ ...prev, [activeQuestionKey]: optIdx }));

    if (isCorrect) {
      playSuccessDing();
    } else {
      playErrorThud();
      const expectedRight =
        activeQuestion.options[activeQuestion.correctIndex] || activeQuestion.prompt;
      const pickedText = shuffledQuestion.options[optIdx] || '';
      try {
        await recordMistakeEvent({
          module: 'clinic',
          itemId: `${activeCheckpoint.atomId}:${activeQuestion.questionId}`,
          target: expectedRight,
          userInput: pickedText,
          errorTags: [],
          atomIds: [activeCheckpoint.atomId],
          deviceType: 'desktop-kb',
        });
      } catch {
        // Non-blocking mistake ledger write
      }
    }

    const prevMap = outcomesByAtom[activeCheckpoint.atomId] || {};
    const prevQ = prevMap[activeQuestion.questionId];
    const nextQ: CheckpointQuestionAttemptMeta = prevQ
      ? {
          firstAttemptOk: prevQ.firstAttemptOk,
          passed: prevQ.passed || isCorrect,
          attempts: prevQ.attempts + 1,
        }
      : {
          firstAttemptOk: isCorrect,
          passed: isCorrect,
          attempts: 1,
        };
    const nextMap = { ...prevMap, [activeQuestion.questionId]: nextQ };
    setOutcomesByAtom((all) => ({ ...all, [activeCheckpoint.atomId]: nextMap }));

    const allAttempted = activeCheckpoint.questions.every((q) => Boolean(nextMap[q.questionId]));
    if (!allAttempted) return;

    const firstOkCount = activeCheckpoint.questions.filter(
      (q) => nextMap[q.questionId]?.firstAttemptOk
    ).length;
    const firstAccuracy = Math.round((firstOkCount / activeCheckpoint.questions.length) * 100);
    const allPassed = activeCheckpoint.questions.every((q) => nextMap[q.questionId]?.passed);
    const qualifiesMastery = firstAccuracy >= 80 || allPassed;

    if (!qualifiesMastery) {
      try {
        await recordAtomProgress({
          atomId: activeCheckpoint.atomId,
          domain: 'clinic',
          score: firstAccuracy,
          markMastered: false,
        });
      } catch {
        // Ignore non-critical error
      }
      onNotify(
        `课后实战检首答正确率 ${firstAccuracy}%（需 ≥ 80% 或错题全部重做全对后方可达标），请重做错题！`
      );
      return;
    }

    try {
      const effectiveScore = allPassed ? Math.max(firstAccuracy, 85) : firstAccuracy;
      await recordAtomProgress({
        atomId: activeCheckpoint.atomId,
        domain: 'clinic',
        score: effectiveScore,
        markMastered: true,
        applyCooldownDays: 7,
      });
      const stepId = buildFlowStepId('clinic', getStudyDayKey(), activeCheckpoint.atomId);
      await recordPracticeActivity({
        field: 'reviewsCount',
        delta: 1,
        completedStepId: stepId,
      });
      await markFlowStepDone(stepId).catch(() => {});
      const addedRules = await enrollClinicRuleCards({
        atomId: activeCheckpoint.atomId,
        badgeTitle: activeCheckpoint.title,
        cardType: 'rule',
        rules: activeCheckpoint.consolidationRules,
      });
      onNotify(
        addedRules > 0
          ? `实战检「${activeCheckpoint.title}」通关！已自动沉淀 ${addedRules} 张语法纠错要点卡入 FSRS 复习本。`
          : `实战检「${activeCheckpoint.title}」通关！（得分 ${effectiveScore}%）`
      );
    } catch {
      // Non-blocking settlement
    }
  };

  const handleRetryQuestion = (targetQId?: string, targetIdx?: number) => {
    if (!activeCheckpoint) return;
    const qid = targetQId || activeQuestion?.questionId;
    if (!qid) return;
    const key = `${activeCheckpoint.atomId}:${qid}`;
    if (typeof targetIdx === 'number') setQIdx(targetIdx);
    setShowHint(false);
    setRetryRoundByKey((prev) => ({ ...prev, [key]: (prev[key] ?? 0) + 1 }));
    setSelectedOptByKey((prev) => ({ ...prev, [key]: null }));
  };

  const masteredCheckpointsCount = outputCards.filter(
    (c) => atomStatusMap.get(c.atomId)?.status === 'mastered'
  ).length;

  return (
    <div data-foundation-studio="grammar" className="space-y-6">
      {/* Part 1: 12-Lecture Grammar Spine Micro-Course (36 cards, zero L1.1 phonetics cards) */}
      <Suspense fallback={<div className="p-8 text-center text-xs text-[var(--ink-muted)]">加载 12 讲语法骨架微课...</div>}>
        <GrammarSpinePanel
          mode="syntax_spine"
          initialCards={spineCards && spineCards.length > 0 ? spineCards : undefined}
          initialLessonId={initialLessonId}
          sessionSeed={sessionSeed}
          onActiveLectureChange={(lid) => {
            setActiveLessonId(lid);
            setManualCheckpointAtomId(null);
          }}
          onJumpToCategory={onJumpToSentencesCategory}
          onJumpToBuilderGroup={(gid) => onJumpToSentenceBuilder?.(gid)}
          onNotify={onNotify}
        />
      </Suspense>

      {/* Part 2: Post-Lecture Chinglish Error-Correction Checkpoints (5 groups · 35 drills attached to Spine) */}
      {activeCheckpoint && (
        <section
          ref={checkpointRef}
          data-grammar-checkpoint-section={activeCheckpoint.atomId}
          className="surface-card rounded-2xl p-5 sm:p-6 space-y-5 text-xs"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium text-xs">
                <Stethoscope className="w-3.5 h-3.5 stroke-[1.75] shrink-0" aria-hidden="true" />
                <span>
                  课后通关实战检 · {activeLessonId} 配套纠错 · 已通关 {masteredCheckpointsCount}/{outputCards.length} 组
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-semibold text-[var(--ink-primary)]">
                {activeCheckpoint.title}
              </h2>
              <p className="text-sm text-[var(--ink-secondary)]">{activeCheckpoint.subtitle}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-checkpoint-diagram-toggle="true"
                onClick={() => setShowDiagram((v) => !v)}
                className="btn-editorial-secondary min-h-[38px] px-3 py-1.5 rounded-[10px] font-medium inline-flex items-center gap-1.5"
              >
                <span>{showDiagram ? '收起红线对比图解' : '查看本组正误对比图解'}</span>
                {showDiagram ? (
                  <ChevronUp className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                )}
              </button>
              {activeCheckpoint.irregularVerbTable && activeCheckpoint.irregularVerbTable.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowVerbTable((v) => !v)}
                  className="btn-editorial-secondary min-h-[38px] px-3 py-1.5 rounded-[10px] font-medium"
                >
                  {showVerbTable ? '收起不规则动词表' : '50 高频不规则动词速查'}
                </button>
              )}
            </div>
          </div>

          {/* 5 Checkpoint Groups Switcher Strip (shows exact spine lecture attachment) */}
          <div className="inline-flex flex-wrap gap-1 rounded-xl bg-[var(--surface-inset)] p-1">
            {outputCards.map((card, idx) => {
              const selected = card.atomId === activeCheckpoint.atomId;
              const prog = atomStatusMap.get(card.atomId);
              const linkedLessons = CHECKPOINT_ATOM_LINKED_LESSONS[card.atomId] || [];
              return (
                <button
                  key={card.atomId}
                  type="button"
                  data-grammar-checkpoint-tab={card.atomId}
                  onClick={() => setManualCheckpointAtomId(card.atomId)}
                  className={`min-h-[36px] px-3 py-1.5 rounded-[10px] text-xs font-medium inline-flex items-center gap-1.5 transition ${
                    selected
                      ? 'bg-[var(--surface-card)] text-[var(--brand-text)] shadow-2xs'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {prog?.status === 'mastered' && (
                    <CheckCircle2
                      className="w-3.5 h-3.5 stroke-[1.75] text-[var(--status-success)] shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <span>
                    实战检 {idx + 1}（{linkedLessons.join('/')}）
                  </span>
                </button>
              );
            })}
          </div>

          {/* Opt-in Rule Diagram (default hidden per Guardrails §1.1) */}
          {showDiagram && (
            <div
              data-checkpoint-diagram="true"
              className="border-t border-[var(--border-hairline)] pt-4 space-y-3.5"
            >
              <div className="text-sm font-semibold text-[var(--ink-primary)]">
                {activeCheckpoint.diagram.headline}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border-l-2 border-[var(--status-danger)]/60 pl-3.5 space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--status-danger)]">
                    <XCircle className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>常见中式误用</span>
                  </div>
                  <div className="font-editorial-serif text-[16px] sm:text-[17px] leading-[1.7] text-[var(--ink-primary)]">
                    {activeCheckpoint.diagram.wrongExample}
                  </div>
                </div>
                <div className="border-l-2 border-[var(--status-success)]/60 pl-3.5 space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--status-success)]">
                    <CheckCircle2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>地道英文表达</span>
                  </div>
                  <div className="font-editorial-serif text-[16px] sm:text-[17px] leading-[1.7] text-[var(--ink-primary)]">
                    {activeCheckpoint.diagram.rightExample}
                  </div>
                </div>
              </div>
              <div className="border-l-2 border-[var(--brand-text)] pl-4 flex items-start gap-2 text-sm text-[var(--ink-secondary)] leading-relaxed">
                <Lightbulb
                  className="w-4 h-4 stroke-[1.75] text-[var(--ink-muted)] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{activeCheckpoint.diagram.explanation}</span>
              </div>
            </div>
          )}

          {showVerbTable && activeCheckpoint.irregularVerbTable && (
            <div className="border-t border-[var(--border-hairline)] pt-4 max-h-56 overflow-y-auto">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2 font-mono text-xs">
                {activeCheckpoint.irregularVerbTable.map((v) => (
                  <div
                    key={v.base}
                    className="py-1.5 border-b border-[var(--border-hairline)] text-[var(--ink-primary)]"
                  >
                    <strong className="font-semibold">{v.base}</strong> / {v.past} / {v.pp}{' '}
                    <span className="font-sans text-[var(--ink-muted)]">{v.zh}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Active Error-Correction Question Stage */}
          {activeQuestion && shuffledQuestion && (
            <div
              data-checkpoint-question={activeQuestion.questionId}
              className="border-t border-[var(--border-hairline)] pt-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-medium text-[var(--ink-muted)]">
                  第 {qIdx + 1} / {totalQuestions} 题 · 已答 {answeredCount}/{totalQuestions}
                </span>
                <div className="flex items-center gap-1">
                  {activeCheckpoint.questions.map((q, idx) => {
                    const meta = atomOutcomeMap[q.questionId];
                    const current = idx === qIdx;
                    return (
                      <button
                        key={q.questionId}
                        type="button"
                        onClick={() => setQIdx(idx)}
                        className={`w-7 h-7 rounded-md font-mono font-medium text-xs transition ${
                          current
                            ? 'bg-[var(--brand-primary)] text-white'
                            : meta?.passed
                              ? 'bg-[var(--status-success)]/12 text-[var(--status-success)]'
                              : meta
                                ? 'bg-[var(--status-danger)]/12 text-[var(--status-danger)]'
                                : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="text-[15px] sm:text-base font-medium text-[var(--ink-primary)] leading-relaxed">
                {activeQuestion.prompt}
              </div>
              {activeQuestion.sentence && (
                <div className="border-l-2 border-[var(--brand-text)] pl-4 font-editorial-serif text-[16px] sm:text-[17px] leading-[1.7] text-[var(--ink-primary)]">
                  {activeQuestion.sentence}
                </div>
              )}

              {/* Opt-in Hint (strictly default false & reset on question switch!) */}
              {activeQuestion.hint && selectedOpt === null && (
                <div>
                  <button
                    type="button"
                    data-checkpoint-hint-toggle="true"
                    onClick={() => setShowHint((v) => !v)}
                    className="text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--brand-text)] inline-flex items-center gap-1.5 transition"
                  >
                    <HelpCircle className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>{showHint ? '隐藏排错线索' : '需要排错方向提示？点此查看'}</span>
                  </button>
                  {showHint && (
                    <div
                      data-checkpoint-hint-box="true"
                      className="mt-2 border-l-2 border-[var(--status-warning)]/60 pl-3.5 py-1 text-sm text-[var(--ink-secondary)] leading-relaxed"
                    >
                      {activeQuestion.hint}
                    </div>
                  )}
                </div>
              )}

              <div data-no-lookup={selectedOpt === null ? 'true' : undefined} className="space-y-2.5">
                {shuffledQuestion.options.map((opt, idx) => {
                  const answered = selectedOpt !== null;
                  const isRight = idx === shuffledQuestion.correctIndex;
                  const isPicked = idx === selectedOpt;
                  let cls =
                    'border-[var(--border-hairline)] bg-[var(--surface-card)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-inset)]/40 text-[var(--ink-primary)]';
                  let keycapCls = 'bg-[var(--surface-inset)] text-[var(--ink-muted)]';
                  if (answered) {
                    if (isRight) {
                      cls =
                        'border-[var(--status-success)] bg-[var(--status-success)]/8 text-[var(--ink-primary)] font-medium';
                      keycapCls = 'bg-[var(--status-success)]/15 text-[var(--status-success)]';
                    } else if (isPicked) {
                      cls =
                        'border-[var(--status-danger)] bg-[var(--status-danger)]/8 text-[var(--ink-primary)] font-medium';
                      keycapCls = 'bg-[var(--status-danger)]/15 text-[var(--status-danger)]';
                    } else {
                      cls =
                        'border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-muted)] opacity-60';
                    }
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      data-checkpoint-opt={idx}
                      disabled={answered}
                      onClick={() => void handleSelectCheckpointOption(idx)}
                      className={`min-h-[46px] w-full px-4 py-3 rounded-[10px] border text-left text-[15px] leading-[1.6] flex items-center gap-3 transition active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${cls}`}
                    >
                      <span
                        className={`w-6 h-6 inline-flex items-center justify-center rounded-md font-mono text-xs font-medium shrink-0 ${keycapCls}`}
                      >
                        {String.fromCharCode(65 + idx)}
                        <span className="sr-only">. </span>
                      </span>
                      <span className="font-editorial-serif text-[16px] leading-[1.6] min-w-0 flex-1">
                        {opt}
                      </span>
                    </button>
                  );
                })}
              </div>

              {selectedOpt !== null && (
                <div className="space-y-3 animate-fade-up">
                  <div
                    data-checkpoint-explanation="true"
                    className={`border-l-2 pl-4 py-1 text-sm leading-relaxed space-y-1 ${
                      selectedOpt === shuffledQuestion.correctIndex
                        ? 'border-[var(--status-success)]/60 text-[var(--ink-primary)]'
                        : 'border-[var(--status-warning)]/60 text-[var(--ink-primary)]'
                    }`}
                  >
                    <div className="inline-flex items-center gap-1.5 font-medium text-xs">
                      {selectedOpt === shuffledQuestion.correctIndex ? (
                        <>
                          <CheckCircle2
                            className="w-3.5 h-3.5 stroke-[1.75] text-[var(--status-success)] shrink-0"
                            aria-hidden="true"
                          />
                          <span className="text-[var(--status-success)]">纠错正确</span>
                        </>
                      ) : (
                        <>
                          <Lightbulb
                            className="w-3.5 h-3.5 stroke-[1.75] text-[var(--status-warning)] shrink-0"
                            aria-hidden="true"
                          />
                          <span className="text-[var(--status-warning)]">
                            错因解析（已记入错题本联动 7 天衰减回流）
                          </span>
                        </>
                      )}
                    </div>
                    <div className="text-[var(--ink-secondary)]">{activeQuestion.explanation}</div>
                  </div>

                  {selectedOpt !== shuffledQuestion.correctIndex && (
                    <div className="space-y-2.5">
                      <button
                        type="button"
                        data-checkpoint-retry-btn="true"
                        onClick={() => handleRetryQuestion()}
                        className="btn-editorial-secondary min-h-[38px] px-3.5 py-1.5 rounded-[10px] text-xs font-medium inline-flex items-center gap-1.5"
                      >
                        <RotateCcw className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        <span>重答本题</span>
                      </button>
                      <ContextualTutorDrawer
                        scene="clinic_wrong"
                        contextId={`${activeCheckpoint.atomId}:${activeQuestion.questionId}`}
                        title={activeCheckpoint.title}
                        content={activeQuestion.prompt}
                        userAnswer={shuffledQuestion.options[selectedOpt]}
                        officialExplanation={activeQuestion.explanation}
                        onNotify={onNotify}
                      />
                    </div>
                  )}
                </div>
              )}

              {answeredCount === totalQuestions && unpassedEntry && (
                <div className="border-l-2 border-[var(--status-danger)]/60 pl-4 py-1 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-secondary)]">
                  <span>本组实战检需首答 ≥ 80% 或错题全部重做全对方可标记通关。</span>
                  <button
                    type="button"
                    data-checkpoint-retry-wrong="true"
                    onClick={() => handleRetryQuestion(unpassedEntry.q.questionId, unpassedEntry.idx)}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs font-medium inline-flex items-center gap-1.5 transition"
                  >
                    <span>去重做第 {unpassedEntry.idx + 1} 题</span>
                    <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  </button>
                </div>
              )}

              <div className="pt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3">
                {onJumpToSentenceBuilder ? (
                  <button
                    type="button"
                    onClick={() => onJumpToSentenceBuilder()}
                    className="btn-editorial-secondary min-h-[38px] px-3.5 py-1.5 rounded-[10px] text-xs font-medium inline-flex items-center gap-1.5"
                  >
                    <PenLine className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>去句子工坊亲手写微造句</span>
                    <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  </button>
                ) : (
                  <span />
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={qIdx <= 0}
                    onClick={() => setQIdx((i) => Math.max(0, i - 1))}
                    className="btn-editorial-secondary min-h-[44px] px-4 py-2 rounded-[10px] text-xs font-medium inline-flex items-center gap-1.5"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>上一题</span>
                  </button>
                  <button
                    type="button"
                    disabled={qIdx >= totalQuestions - 1}
                    onClick={() => setQIdx((i) => Math.min(totalQuestions - 1, i + 1))}
                    className="min-h-[44px] px-5 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] disabled:opacity-40 text-white text-sm font-medium inline-flex items-center gap-1.5 transition"
                  >
                    <span>下一题</span>
                    <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
