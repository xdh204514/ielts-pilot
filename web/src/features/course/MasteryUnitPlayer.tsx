import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, Clock, PanelLeftOpen } from 'lucide-react';
import { LiquidMorphBox, OpticalClipTabs, type FluidTabItem } from '../../components/FluidMotion';
import {
  buildFlowStepId,
  enrollMasteryRuleVariants,
  firstUnfinishedStage,
  getStudyDayKey,
  markFlowStepDone,
  recordMasteryStagePassed,
  recordMistakeEvent,
  recordPracticeActivity,
} from '../../db/db';
import { stopAllAudio } from '../../engine/audioEngine';
import { stopSpriteAudio } from '../../engine/spriteAudio';
import type { DrillResult } from '../../types/curriculum';
import { ErrorTagSchema, type BenchmarkTrackId, type ErrorTag } from '../../types/pack';
import type { MasteryUnit, StageDrillEntry } from '../../types/v10MasterySchema';
import type { AtomProgressRecord } from '../../types/v8';
import { countEnglishWords } from './courseShared';
import {
  MasteryWorkspaceContext,
  type WorkspaceShellUnit,
} from './MasteryCourseWorkspaceShell';
import { Stage1HookPanel } from './Stage1HookPanel';
import { Stage2MechanismPanel } from './Stage2MechanismPanel';
import { Stage3LadderPanel } from './Stage3LadderPanel';
import { Stage4TransferPanel } from './Stage4TransferPanel';

type StageTabId = '1' | '2' | '3' | '4';

export interface MasteryUnitPlayerProps {
  unit: MasteryUnit;
  progress?: AtomProgressRecord | null;
  initialStage?: 1 | 2 | 3 | 4;
  initialSliceId?: string;
  trackId?: BenchmarkTrackId;
  accent?: 'en-GB' | 'en-US' | 'en-AU';
  previewOnly?: boolean;
  externalKeyboardDetected?: boolean;
  onStagePassed?: (info: {
    stageIndex: 1 | 2 | 3 | 4;
    scorePct: number;
    record: AtomProgressRecord | null;
    newlyMastered: boolean;
  }) => void;
  onUnitMastered?: (record: AtomProgressRecord | null) => void;
  onNavigateBridge?: (targetHash: string) => void;
  onBackToCatalog?: () => void;
  /** V10.1: provided by MasteryCourseWorkspaceShell only while its desktop catalog is collapsed. */
  onExpandCatalog?: () => void;
  /** V10.1: fills the 860px right column flush with grid edges while workspace left catalog is open. */
  fillWorkspaceColumn?: boolean;
  /** Optional explicit next-unit bridge (otherwise auto-consumed from MasteryWorkspaceContext). */
  nextUnit?: Pick<WorkspaceShellUnit, 'unitId' | 'titleZh'> | null;
  onSelectNextUnit?: () => void;
}

interface UnitPlayerSessionState {
  syncKey: string;
  unitId: string;
  unitOrder: number;
  unitDir: 1 | -1 | 0;
  activeStage: 1 | 2 | 3 | 4;
  stageDir: 1 | -1 | 0;
  activeItemIdx: number;
  retryRound: number;
  visitNonce: number;
  showRefTable: boolean;
  localMask: number;
  reportedWordCount: number;
  userInteracted: boolean;
  hydratedProgress: boolean;
}

export const MasteryUnitPlayer: React.FC<MasteryUnitPlayerProps> = ({
  unit,
  progress,
  initialStage,
  initialSliceId,
  trackId,
  accent = 'en-GB',
  previewOnly = false,
  externalKeyboardDetected = false,
  onStagePassed,
  onUnitMastered,
  onNavigateBridge,
  onBackToCatalog,
  onExpandCatalog,
  fillWorkspaceColumn = false,
  nextUnit,
  onSelectNextUnit,
}) => {
  const workspaceCtx = React.useContext(MasteryWorkspaceContext);
  const resolvedNextUnit = nextUnit !== undefined ? nextUnit : (workspaceCtx?.nextUnit ?? null);
  const resolvedOnSelectNextUnit = onSelectNextUnit ?? workspaceCtx?.onSelectNextUnit;
  const resolveInitialStage2Index = useCallback((): number => {
    if (!initialSliceId) return 0;
    const found = unit.stage2Mechanism.slices.findIndex((s) => s.sliceId === initialSliceId);
    return found >= 0 ? found : 0;
  }, [initialSliceId, unit.stage2Mechanism.slices]);

  const currentSyncKey = `${unit.unitId}|${initialStage ?? ''}|${initialSliceId ?? ''}`;

  const [session, setSession] = useState<UnitPlayerSessionState>(() => {
    const defaultStage = initialStage ?? firstUnfinishedStage(progress?.completedStagesMask);
    return {
      syncKey: currentSyncKey,
      unitId: unit.unitId,
      unitOrder: unit.order,
      unitDir: 0,
      activeStage: defaultStage,
      stageDir: 0,
      activeItemIdx: defaultStage === 2 ? resolveInitialStage2Index() : 0,
      retryRound: 0,
      visitNonce: 0,
      showRefTable: false,
      localMask: progress?.completedStagesMask ?? 0,
      reportedWordCount: 0,
      userInteracted: false,
      hydratedProgress: progress != null,
    };
  });

  // Synchronously derive new unit state during render so unit switches commit in ONE single React pass
  // (zero intermediate stale-stage render, zero cancelled WAAPI animations, exact directional vector).
  if (session.syncKey !== currentSyncKey) {
    const targetStage = initialStage ?? firstUnfinishedStage(progress?.completedStagesMask);
    const nextUnitDir: 1 | -1 | 0 =
      session.unitId === unit.unitId
        ? 0
        : unit.order !== session.unitOrder
          ? unit.order > session.unitOrder
            ? 1
            : -1
          : unit.unitId.localeCompare(session.unitId, undefined, { numeric: true }) >= 0
            ? 1
            : -1;
    setSession({
      syncKey: currentSyncKey,
      unitId: unit.unitId,
      unitOrder: unit.order,
      unitDir: nextUnitDir,
      activeStage: targetStage,
      stageDir: 0,
      activeItemIdx: targetStage === 2 ? resolveInitialStage2Index() : 0,
      retryRound: 0,
      visitNonce: session.visitNonce + 1,
      showRefTable: false,
      localMask: progress?.completedStagesMask ?? 0,
      reportedWordCount: 0,
      userInteracted: false,
      hydratedProgress: progress != null,
    });
  }

  const {
    unitDir,
    activeStage,
    stageDir,
    activeItemIdx,
    retryRound,
    visitNonce,
    showRefTable,
    localMask,
    reportedWordCount,
  } = session;

  useEffect(() => {
    if (progress == null) return;
    setSession((prev) => {
      const incomingMask = typeof progress.completedStagesMask === 'number' ? progress.completedStagesMask : 0;
      const mergedMask = (prev.localMask | incomingMask) & 0b1111;
      const shouldAutoJump = !prev.hydratedProgress && !initialStage && !prev.userInteracted;
      const targetStage = shouldAutoJump
        ? firstUnfinishedStage(progress.completedStagesMask)
        : prev.activeStage;
      const targetIdx = shouldAutoJump
        ? targetStage === 2
          ? resolveInitialStage2Index()
          : 0
        : prev.activeItemIdx;
      if (
        mergedMask === prev.localMask &&
        prev.hydratedProgress &&
        targetStage === prev.activeStage &&
        targetIdx === prev.activeItemIdx
      ) {
        return prev;
      }
      return {
        ...prev,
        localMask: mergedMask,
        hydratedProgress: true,
        activeStage: targetStage,
        activeItemIdx: targetIdx,
      };
    });
  }, [progress, initialStage, resolveInitialStage2Index]);

  // P0-09: Mandatory spoiler & audio reset on [unit.unitId, activeStage, activeItemIdx, retryRound]
  useEffect(() => {
    stopSpriteAudio();
    stopAllAudio();
    setSession((prev) => (prev.showRefTable ? { ...prev, showRefTable: false } : prev));
  }, [unit.unitId, activeStage, activeItemIdx, retryRound]);

  const completedStagesMask = (localMask | (progress?.completedStagesMask ?? 0)) & 0b1111;
  const isUnitMastered =
    completedStagesMask === 0b1111 || progress?.status === 'mastered';

  const stage2Total =
    unit.stage2Mechanism.slices.length +
    (unit.stage2Mechanism.workedExample ? 1 : 0) +
    (unit.stage2Mechanism.beforeAfterCritique ? 1 : 0);
  const stage3Total = unit.stage3Drills.length;
  const stage4Total = unit.stage4Transfer.transferDrills.length;

  const activeWordCount = useMemo(() => {
    if (activeStage === 1) {
      return countEnglishWords(
        `${unit.stage1Hook.contrastivePair.wrongSentence} ${unit.stage1Hook.contrastivePair.rightSentence} ${unit.stage1Hook.entryQuickCheck.question}`
      );
    }
    return reportedWordCount;
  }, [activeStage, reportedWordCount, unit.stage1Hook]);

  const isWideViewport = activeWordCount > 180;

  const selectStage = (nextStage: 1 | 2 | 3 | 4) => {
    setSession((prev) => ({
      ...prev,
      userInteracted: true,
      stageDir: nextStage === prev.activeStage ? prev.stageDir : nextStage > prev.activeStage ? 1 : -1,
      activeStage: nextStage,
      activeItemIdx: 0,
      retryRound: 0,
      reportedWordCount: 0,
      showRefTable: false,
      visitNonce: prev.visitNonce + 1,
    }));
  };

  const handleToggleRefTable = useCallback(() => {
    setSession((prev) => ({ ...prev, userInteracted: true, showRefTable: !prev.showRefTable }));
  }, []);

  const handleSubIdxChange = useCallback((idx: number) => {
    setSession((prev) => ({ ...prev, userInteracted: true, activeItemIdx: idx, showRefTable: false }));
  }, []);

  const handleCursorChange = useCallback((idx: number) => {
    setSession((prev) => ({ ...prev, userInteracted: true, activeItemIdx: idx, showRefTable: false }));
  }, []);

  const handleRetryRoundChange = useCallback((round: number) => {
    setSession((prev) => ({ ...prev, userInteracted: true, retryRound: round, showRefTable: false }));
  }, []);

  const handleReportedWordCount = useCallback((wordCount: number) => {
    setSession((prev) => (prev.reportedWordCount === wordCount ? prev : { ...prev, reportedWordCount: wordCount }));
  }, []);

  const handleStagePass = useCallback(
    async (stageIndex: 1 | 2 | 3 | 4, scorePct: number) => {
      const bit = 1 << (stageIndex - 1);
      setSession((prev) => ({ ...prev, userInteracted: true, localMask: (prev.localMask | bit) & 0b1111 }));

      if (previewOnly) {
        onStagePassed?.({
          stageIndex,
          scorePct,
          record: null,
          newlyMastered: false,
        });
        return;
      }

      const { record, newlyMastered } = await recordMasteryStagePassed({
        atomId: unit.atomId,
        domain: unit.domain,
        stageIndex,
        scorePct,
      });

      try {
        const dayKey = getStudyDayKey();
        await markFlowStepDone(
          buildFlowStepId('clinic', dayKey, { atomId: unit.atomId, stageIndex })
        );
        if (record.completedStagesMask === 0b1111 || record.status === 'mastered') {
          await markFlowStepDone(buildFlowStepId('clinic', dayKey, unit.atomId));
        }
        const activityField =
          unit.unitId.startsWith('IL') || unit.courseGroup === 'l2_phonetics_course'
            ? 'listeningCount'
            : unit.unitId.startsWith('IR')
              ? 'readingCount'
              : 'outputCount';
        await recordPracticeActivity({ field: activityField, delta: 1 });
      } catch {
        // Non-blocking daily flow & activity checkoff
      }

      if (record.completedStagesMask === 0b1111) {
        try {
          await enrollMasteryRuleVariants({
            atomId: unit.atomId,
            badgeTitle: unit.titleZh,
            deposits: unit.stage4Transfer.fsrsDeposits,
          });
        } catch {
          // Non-blocking FSRS rule card consolidation
        }
      }

      onStagePassed?.({ stageIndex, scorePct, record, newlyMastered });
      if (newlyMastered || record.status === 'mastered') {
        onUnitMastered?.(record);
      }
    },
    [completedStagesMask, onStagePassed, onUnitMastered, previewOnly, unit]
  );

  // P0-11: Host-only Mistake Ledger attribution
  const handleDrillMistake = useCallback(
    (entry: StageDrillEntry, res: DrillResult) => {
      setSession((prev) => (prev.userInteracted ? prev : { ...prev, userInteracted: true }));
      if (previewOnly) return;
      const candidateTags = [
        ...(entry.errorTags ?? []),
        ...(res.diagnosticErrorTags ?? []),
      ];
      const validTags: ErrorTag[] = [];
      const seen = new Set<string>();
      for (const rawTag of candidateTags) {
        if (!rawTag || seen.has(rawTag)) continue;
        const parsed = ErrorTagSchema.safeParse(rawTag);
        if (parsed.success) {
          seen.add(parsed.data);
          validTags.push(parsed.data);
        }
      }

      void recordMistakeEvent({
        ...(trackId ? { trackId } : {}),
        module: 'clinic',
        itemId: `${unit.unitId}:${entry.drillId}`,
        target: entry.drillId,
        userInput: res.userAnswer || '(incorrect)',
        errorTags: validTags,
        atomIds: [unit.atomId],
        deviceType: externalKeyboardDetected ? 'desktop-kb' : 'touch-pad',
      }).catch(() => {});
    },
    [externalKeyboardDetected, previewOnly, trackId, unit.atomId, unit.unitId]
  );

  const stageVisitKey = `${unit.unitId}:s${activeStage}:v${visitNonce}`;

  const stageTabs: ReadonlyArray<{
    stage: 1 | 2 | 3 | 4;
    label: string;
  }> = [
    { stage: 1, label: 'Stage 1 破冰' },
    {
      stage: 2,
      label: `Stage 2 推演 (${activeStage === 2 ? Math.min(stage2Total, activeItemIdx + 1) : (completedStagesMask & 2) !== 0 ? stage2Total : 0} / ${stage2Total})`,
    },
    {
      stage: 3,
      label: `Stage 3 排雷 (${activeStage === 3 ? Math.min(stage3Total, activeItemIdx + 1) : (completedStagesMask & 4) !== 0 ? stage3Total : 0} / ${stage3Total})`,
    },
    {
      stage: 4,
      label: `Stage 4 通关 (${activeStage === 4 ? Math.min(stage4Total, activeItemIdx + 1) : (completedStagesMask & 8) !== 0 ? stage4Total : 0} / ${stage4Total})`,
    },
  ];

  const stageRailItems: ReadonlyArray<FluidTabItem<StageTabId>> = stageTabs.map(({ stage, label }) => {
    const isPassed = (completedStagesMask & (1 << (stage - 1))) !== 0;
    return {
      id: String(stage) as StageTabId,
      label,
      className: 'min-h-[40px] tabular-nums',
      dataAttrs: {
        'data-mastery-stage-tab': stage,
        'data-stage-passed': isPassed ? 'true' : 'false',
      },
      suffix: ({ mirror }) =>
        isPassed ? (
          mirror ? (
            <Check className="w-3.5 h-3.5 stroke-[1.75] text-[var(--status-success)] shrink-0" aria-hidden="true" />
          ) : (
            <Check
              data-stage-check-icon={stage}
              className="w-3.5 h-3.5 stroke-[1.75] text-[var(--status-success)] shrink-0"
              aria-hidden="true"
            />
          )
        ) : null,
    };
  });

  const widthClass = isWideViewport
    ? 'max-w-6xl'
    : fillWorkspaceColumn
      ? 'max-w-none'
      : 'max-w-3xl';

  return (
    <div
      data-mastery-unit-player={unit.unitId}
      data-viewport-mode={isWideViewport ? 'split-6xl' : 'single-3xl'}
      className={`mx-auto w-full ${widthClass} space-y-4`}
    >
      <LiquidMorphBox
        stageKey={unit.unitId}
        direction={unitDir}
        axis="y"
        animateHeight
        className="surface-card rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] shadow-[var(--shadow-card)]"
        innerClassName="p-5 sm:p-8 space-y-6"
      >
        <div className="space-y-3 pb-4 border-b border-[var(--border-hairline)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {onExpandCatalog && (
                <button
                  type="button"
                  onClick={onExpandCatalog}
                  data-unit-expand-catalog="true"
                  className="min-h-[36px] px-3 py-1 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-inset)] hover:border-[var(--border-strong)] text-[13px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] inline-flex items-center gap-1.5 transition"
                >
                  <PanelLeftOpen className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>展开目录</span>
                </button>
              )}
              {onBackToCatalog && (
                <button
                  type="button"
                  onClick={onBackToCatalog}
                  className="min-h-[36px] px-3 py-1 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-inset)] hover:border-[var(--border-strong)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] inline-flex items-center gap-1.5 transition"
                >
                  <ArrowLeft className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>课程目录</span>
                </button>
              )}
              <span className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] font-mono text-xs font-medium text-[var(--ink-secondary)]">
                {unit.code || unit.unitId}
              </span>
              {previewOnly && (
                <span className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-muted)]">
                  预览体验态（不写入正式进度）
                </span>
              )}
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink-muted)] tabular-nums">
              <Clock className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>预计 {unit.estimatedMinutes} 分钟</span>
            </span>
          </div>

          <div className="space-y-1">
            <h1 className="text-[22px] sm:text-[26px] font-bold tracking-[-0.015em] leading-[1.3] text-[var(--ink-primary)] text-balance">
              {unit.titleZh}
            </h1>
            <p className="text-[14.5px] text-[var(--ink-secondary)] leading-relaxed text-pretty">
              {unit.subtitleZh}
            </p>
          </div>

          {/* 4-Stage Free-Navigation Progress Rail (decoupled from blank attempt state) */}
          <div className="pt-2">
            <OpticalClipTabs<StageTabId>
              variant="elevated-card"
              ariaLabel="四阶掌握度进度导航"
              dataAttrs={{ 'data-mastery-stage-rail': 'true' }}
              items={stageRailItems}
              value={String(activeStage) as StageTabId}
              onChange={(id) => selectStage(Number(id) as 1 | 2 | 3 | 4)}
            />
          </div>
        </div>

        <LiquidMorphBox
          key={unit.unitId}
          stageKey={String(activeStage)}
          direction={stageDir}
          axis="x"
          clipExit
        >
        {activeStage === 1 && (
          <Stage1HookPanel
            spec={unit.stage1Hook}
            referenceTable={unit.referenceTable}
            showRefTable={showRefTable}
            onToggleRefTable={handleToggleRefTable}
            resetKey={stageVisitKey}
            accent={accent}
            onStagePassed={(pct) => handleStagePass(1, pct)}
            onAdvanceStage2={() => selectStage(2)}
          />
        )}

        {activeStage === 2 && (
          <Stage2MechanismPanel
            unitId={unit.unitId}
            atomId={unit.atomId}
            spec={unit.stage2Mechanism}
            unitReferenceTable={unit.referenceTable}
            showRefTable={showRefTable}
            onToggleRefTable={handleToggleRefTable}
            activeSubIdx={activeItemIdx}
            onSubIdxChange={handleSubIdxChange}
            resetKey={stageVisitKey}
            accent={accent}
            onActiveWordCountChange={handleReportedWordCount}
            onStagePassed={(pct) => handleStagePass(2, pct)}
            onAdvanceStage3={() => selectStage(3)}
          />
        )}

        {activeStage === 3 && (
          <Stage3LadderPanel
            unit={unit}
            activeCursor={activeItemIdx}
            onCursorChange={handleCursorChange}
            retryRound={retryRound}
            onRetryRoundChange={handleRetryRoundChange}
            resetKey={stageVisitKey}
            externalKeyboardDetected={externalKeyboardDetected}
            accent={accent}
            onActiveWordCountChange={handleReportedWordCount}
            onDrillMistake={handleDrillMistake}
            onStagePassed={(pct) => handleStagePass(3, pct)}
            onAdvanceNextStage={() => selectStage(4)}
          />
        )}

        {activeStage === 4 && (
          <Stage4TransferPanel
            unit={unit}
            activeCursor={activeItemIdx}
            onCursorChange={handleCursorChange}
            retryRound={retryRound}
            onRetryRoundChange={handleRetryRoundChange}
            resetKey={stageVisitKey}
            isUnitMastered={isUnitMastered}
            externalKeyboardDetected={externalKeyboardDetected}
            accent={accent}
            onActiveWordCountChange={handleReportedWordCount}
            onDrillMistake={handleDrillMistake}
            onStagePassed={(pct) => handleStagePass(4, pct)}
            onNavigateBridge={onNavigateBridge}
            nextUnit={resolvedNextUnit}
            onSelectNextUnit={resolvedOnSelectNextUnit}
          />
        )}
        </LiquidMorphBox>
      </LiquidMorphBox>
    </div>
  );
};

export default MasteryUnitPlayer;
