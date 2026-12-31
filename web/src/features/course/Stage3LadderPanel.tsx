import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, ArrowRight, CheckCircle2, RotateCcw, ShieldCheck } from 'lucide-react';
import { HydraulicCollapse, LiquidMorphBox } from '../../components/FluidMotion';
import { isSafeQuizKeyEvent } from '../../engine/quizKeyboard';
import type { DrillResult } from '../../types/curriculum';
import type {
  DiagnosticQuickCheckStrict,
  MasteryUnit,
  StageDrillEntry,
} from '../../types/v10MasterySchema';
import { ScaffoldedDrillRenderer } from '../drills/registry';
import { DiagnosticQuickCheckCard, extractDrillPassageWordCount } from './courseShared';

export interface Stage3LadderPanelProps {
  unit: MasteryUnit;
  entries?: readonly StageDrillEntry[];
  stageNumber?: 3 | 4;
  stageBadgeLabel?: string;
  nextStageCtaLabel?: string;
  activeCursor: number;
  onCursorChange: (idx: number) => void;
  retryRound: number;
  onRetryRoundChange: (round: number) => void;
  resetKey: string;
  externalKeyboardDetected?: boolean;
  accent?: 'en-GB' | 'en-US' | 'en-AU';
  onActiveWordCountChange?: (wordCount: number) => void;
  onDrillMistake: (entry: StageDrillEntry, result: DrillResult) => void;
  onStagePassed: (scorePct: number) => Promise<void> | void;
  onAdvanceNextStage?: () => void;
}

interface FirstRoundItemOutcome {
  settled: boolean;
  firstAttemptCorrect: boolean;
  skipped?: 'no_mic' | 'self_report';
}

function buildNoMicFallbackQuickCheck(unit: MasteryUnit): DiagnosticQuickCheckStrict {
  const v0 = unit.stage4Transfer.fsrsDeposits[0]?.variants[0];
  if (v0) {
    return {
      questionId: `nomic_fallback_${unit.unitId}`,
      question: v0.question,
      options: v0.options,
      correctIndex: v0.correctIndex,
      whyCorrectZh: v0.whyCorrectZh,
      distractorDiagnoses: v0.distractorDiagnoses,
      speakText: v0.speakText,
    };
  }
  return unit.stage1Hook.entryQuickCheck;
}

export const Stage3LadderPanel: React.FC<Stage3LadderPanelProps> = ({
  unit,
  entries: customEntries,
  stageNumber = 3,
  stageBadgeLabel = 'Stage 3 · 跨切片混排排雷阶梯',
  nextStageCtaLabel = '进入 Stage 4 · 综合迁移通关',
  activeCursor,
  onCursorChange,
  retryRound,
  onRetryRoundChange,
  resetKey,
  externalKeyboardDetected = false,
  accent = 'en-GB',
  onActiveWordCountChange,
  onDrillMistake,
  onStagePassed,
  onAdvanceNextStage,
}) => {
  const entries = customEntries ?? unit.stage3Drills;
  const [queueIndices, setQueueIndices] = useState<number[]>(() =>
    entries.map((_, idx) => idx)
  );
  const [firstOutcomes, setFirstOutcomes] = useState<Record<number, FirstRoundItemOutcome>>({});
  const [retryFailedList, setRetryFailedList] = useState<number[]>([]);
  const [currentSettled, setCurrentSettled] = useState(false);
  const [currentSolvedInTurn, setCurrentSolvedInTurn] = useState(false);
  const [hadWrongInTurn, setHadWrongInTurn] = useState(false);
  const [needsNoMicFallback, setNeedsNoMicFallback] = useState(false);
  const [passedScorePct, setPassedScorePct] = useState<number | null>(null);
  const firstOutcomesRef = useRef<Record<number, FirstRoundItemOutcome>>({});
  const hadWrongRef = useRef(false);

  useEffect(() => {
    setQueueIndices(entries.map((_, idx) => idx));
    setFirstOutcomes({});
    firstOutcomesRef.current = {};
    setRetryFailedList([]);
    setCurrentSettled(false);
    setCurrentSolvedInTurn(false);
    setHadWrongInTurn(false);
    hadWrongRef.current = false;
    setNeedsNoMicFallback(false);
    setPassedScorePct(null);
  }, [resetKey, entries]);

  useEffect(() => {
    setCurrentSettled(false);
    setCurrentSolvedInTurn(false);
    setHadWrongInTurn(false);
    hadWrongRef.current = false;
  }, [activeCursor, retryRound, resetKey]);

  const safeCursor = Math.min(Math.max(0, activeCursor), Math.max(0, queueIndices.length - 1));
  const activeEntryIdx = queueIndices[safeCursor] ?? 0;
  const activeEntry = entries[activeEntryIdx];

  useEffect(() => {
    if (!activeEntry || needsNoMicFallback || passedScorePct !== null) {
      onActiveWordCountChange?.(0);
      return;
    }
    onActiveWordCountChange?.(
      extractDrillPassageWordCount(activeEntry.drill, currentSettled)
    );
  }, [activeEntry, currentSettled, needsNoMicFallback, onActiveWordCountChange, passedScorePct]);

  const isSpellingNoLookup = useMemo(() => {
    if (!activeEntry) return false;
    return (
      unit.courseGroup === 'l2_spelling_course' ||
      (unit.courseGroup === 'l2_morphology_course' &&
        activeEntry.drill.kind === 'gap_completion')
    );
  }, [activeEntry, unit.courseGroup]);

  const handleDrillResult = (res: DrillResult) => {
    if (!activeEntry) return;

    if (!res.correct && !res.skipped) {
      hadWrongRef.current = true;
      setHadWrongInTurn(true);
      onDrillMistake(activeEntry, res);
    }

    if (res.skipped === 'no_mic' || res.skipped === 'self_report') {
      if (retryRound === 0) {
        const nextMap = {
          ...firstOutcomesRef.current,
          [activeEntryIdx]: {
            settled: true,
            firstAttemptCorrect: false,
            skipped: res.skipped,
          },
        };
        firstOutcomesRef.current = nextMap;
        setFirstOutcomes(nextMap);
        setCurrentSolvedInTurn(true);
        setCurrentSettled(true);
      } else {
        setCurrentSolvedInTurn(false);
        setCurrentSettled(true);
      }
      return;
    }

    if (res.correct) {
      const cleanFirstTry =
        !hadWrongRef.current &&
        (res.attempts ?? 1) <= 1 &&
        (res.hintsUsed ?? 0) === 0 &&
        !res.revealed;
      if (retryRound === 0) {
        const nextMap = {
          ...firstOutcomesRef.current,
          [activeEntryIdx]: {
            settled: true,
            firstAttemptCorrect: cleanFirstTry,
          },
        };
        firstOutcomesRef.current = nextMap;
        setFirstOutcomes(nextMap);
      }
      setCurrentSolvedInTurn(true);
      setCurrentSettled(true);
      return;
    }

    if (res.revealed) {
      if (retryRound === 0) {
        const nextMap = {
          ...firstOutcomesRef.current,
          [activeEntryIdx]: {
            settled: true,
            firstAttemptCorrect: false,
          },
        };
        firstOutcomesRef.current = nextMap;
        setFirstOutcomes(nextMap);
      }
      setCurrentSolvedInTurn(false);
      setCurrentSettled(true);
    }
  };

  const handleAdvanceItem = () => {
    if (!currentSettled) return;
    const updatedRetryFailures =
      retryRound > 0 && (!currentSolvedInTurn || hadWrongInTurn)
        ? retryFailedList.includes(activeEntryIdx)
          ? retryFailedList
          : [...retryFailedList, activeEntryIdx]
        : retryFailedList;

    if (safeCursor + 1 < queueIndices.length) {
      setRetryFailedList(updatedRetryFailures);
      onCursorChange(safeCursor + 1);
      return;
    }

    if (retryRound === 0) {
      const latestOutcomes = firstOutcomesRef.current;
      const scoredIndices = entries
        .map((_, idx) => idx)
        .filter((idx) => !latestOutcomes[idx]?.skipped);

      if (scoredIndices.length === 0) {
        setNeedsNoMicFallback(true);
        return;
      }

      const firstRight = scoredIndices.filter(
        (idx) => latestOutcomes[idx]?.firstAttemptCorrect
      ).length;
      const scorePct = Math.round((firstRight / scoredIndices.length) * 100);

      if (scorePct >= unit.passThresholdPct) {
        setPassedScorePct(scorePct);
        void onStagePassed(scorePct);
        return;
      }

      const wrongQueue = scoredIndices.filter(
        (idx) => !latestOutcomes[idx]?.firstAttemptCorrect
      );
      setQueueIndices(wrongQueue);
      setRetryFailedList([]);
      onRetryRoundChange(1);
      onCursorChange(0);
      return;
    }

    if (updatedRetryFailures.length === 0) {
      const scoredIndices = entries
        .map((_, idx) => idx)
        .filter((idx) => !firstOutcomes[idx]?.skipped);
      const firstRight = scoredIndices.filter(
        (idx) => firstOutcomes[idx]?.firstAttemptCorrect
      ).length;
      const rawPct =
        scoredIndices.length > 0
          ? Math.round((firstRight / scoredIndices.length) * 100)
          : unit.passThresholdPct;
      const finalPct = Math.max(unit.passThresholdPct, rawPct);
      setPassedScorePct(finalPct);
      void onStagePassed(finalPct);
      return;
    }

    setQueueIndices(updatedRetryFailures);
    setRetryFailedList([]);
    onRetryRoundChange(retryRound + 1);
    onCursorChange(0);
  };
  const progressFraction =
    queueIndices.length > 0
      ? Math.round(((safeCursor + (currentSettled ? 1 : 0)) / queueIndices.length) * 100)
      : 100;

  const enterCtaRef = useRef<(() => void) | null>(null);
  enterCtaRef.current =
    passedScorePct !== null
      ? (onAdvanceNextStage ?? null)
      : !needsNoMicFallback && currentSettled
        ? handleAdvanceItem
        : null;

  const hasVisibleEnterCta =
    passedScorePct !== null
      ? Boolean(onAdvanceNextStage)
      : !needsNoMicFallback && currentSettled;

  useEffect(() => {
    if (!hasVisibleEnterCta) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || !isSafeQuizKeyEvent(e, { isEnterAction: true })) return;
      if (!enterCtaRef.current) return;
      e.preventDefault();
      enterCtaRef.current();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hasVisibleEnterCta]);

  return (
    <div data-mastery-stage-panel={String(stageNumber)} className="space-y-5">
      <div className="space-y-2.5 pb-3 border-b border-[var(--border-hairline)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
              <ShieldCheck className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>{stageBadgeLabel}</span>
            </span>
            {retryRound > 0 && passedScorePct === null && (
              <span
                data-stage-retry-banner="true"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[var(--status-warning)]/[0.12] text-xs font-medium text-[var(--status-warning)] transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] starting:opacity-0 starting:scale-95"
              >
                <RotateCcw className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>错题清零重修轮 #{retryRound}（需 100% 订正通关）</span>
              </span>
            )}
          </div>
          <span
            data-stage-item-progress="true"
            className="text-xs font-mono font-medium text-[var(--ink-muted)] tabular-nums"
          >
            {safeCursor + 1} / {queueIndices.length}（达标线 {unit.passThresholdPct}%）
          </span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-[var(--surface-inset)] overflow-hidden">
          <div
            className="h-full bg-[var(--brand-primary)] transition-[width] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ width: `${progressFraction}%` }}
          />
        </div>
      </div>

      <LiquidMorphBox
        stageKey={
          passedScorePct !== null
            ? 'passed'
            : needsNoMicFallback
              ? 'nomic'
              : `${activeEntry?.drillId}:r${retryRound}:c${safeCursor}`
        }
        direction={1}
        clipExit
      >
      {passedScorePct !== null ? (
        <div
          data-stage-passed-summary={String(stageNumber)}
          className="border-l-2 border-[var(--status-success)] pl-4 py-2 space-y-3"
        >
          <div className="inline-flex items-center gap-2 text-base font-semibold text-[var(--status-success)]">
            <CheckCircle2 className="w-5 h-5 stroke-[1.75]" aria-hidden="true" />
            <span>
              Stage {stageNumber} 达标通关（得分 {passedScorePct}%）
            </span>
          </div>
          <p className="text-[15px] text-[var(--ink-secondary)] leading-relaxed">
            {retryRound > 0
              ? '已完成全部错题重修清零，对应达标位掩码已记录。'
              : `首轮计分题准确率已达到 ${unit.passThresholdPct}% 通关标准。`}
          </p>
          {onAdvanceNextStage && (
            <div className="pt-1">
              <button
                type="button"
                data-stage-advance-btn={String(stageNumber)}
                onClick={onAdvanceNextStage}
                className="min-h-[44px] px-5 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium inline-flex items-center gap-2 transition active:scale-[0.99]"
              >
                <span>{nextStageCtaLabel}</span>
                <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      ) : needsNoMicFallback ? (
        <div data-nomic-fallback-gate="true" className="space-y-4">
          <div className="border-l-2 border-[var(--status-warning)] pl-3.5 py-1 text-sm text-[var(--ink-secondary)] flex items-start gap-2">
            <AlertTriangle
              className="w-4 h-4 stroke-[1.75] text-[var(--status-warning)] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <span>
              本阶录音题均处于无麦静音豁免状态。请完成下方 1 道等价非录音核心规则核验后即可点亮本阶通关位。
            </span>
          </div>
          <DiagnosticQuickCheckCard
            check={buildNoMicFallbackQuickCheck(unit)}
            resetKey={`${resetKey}:nomic_fallback`}
            badgeLabel="无麦环境等价非录音核心规则核验"
            accent={accent}
            onSolved={() => {
              setPassedScorePct(85);
              void onStagePassed(85);
            }}
          />
        </div>
      ) : (
        activeEntry && (
          <div
            key={`${activeEntry.drillId}:r${retryRound}:c${safeCursor}:${resetKey}`}
            data-drill-entry-id={activeEntry.drillId}
            data-no-context-ai={!currentSettled ? 'true' : undefined}
            data-no-lookup={isSpellingNoLookup ? 'true' : undefined}
            className="space-y-4"
          >
            <ScaffoldedDrillRenderer
              drill={activeEntry.drill}
              drillIndex={activeEntryIdx}
              lessonId={unit.unitId}
              audioSpriteRef={activeEntry.audioSpriteRef}
              attemptNumber={retryRound + 1}
              isActive
              deboxed
              externalKeyboardDetected={externalKeyboardDetected}
              onResult={handleDrillResult}
            />

            <HydraulicCollapse
              open={currentSettled}
              itemKey={`${activeEntry.drillId}:r${retryRound}:c${safeCursor}:${resetKey}:next`}
            >
              <div className="flex justify-end pt-3 border-t border-[var(--border-hairline)]">
                <button
                  type="button"
                  data-stage-next-drill-btn="true"
                  onClick={handleAdvanceItem}
                  className="min-h-[44px] px-5 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium inline-flex items-center gap-2 transition"
                >
                  <span>
                    {safeCursor + 1 < queueIndices.length
                      ? `下一题 (${safeCursor + 2} / ${queueIndices.length})`
                      : '完成本轮并核验通关'}
                  </span>
                  <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                </button>
              </div>
            </HydraulicCollapse>
          </div>
        )
      )}
      </LiquidMorphBox>
    </div>
  );
};

export default Stage3LadderPanel;
