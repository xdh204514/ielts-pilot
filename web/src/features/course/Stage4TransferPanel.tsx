import React from 'react';
import { ArrowUpRight, BookmarkCheck, Clock } from 'lucide-react';
import { navigateHash } from '../../app/Router';
import { HydraulicCollapse } from '../../components/FluidMotion';
import type { DrillResult } from '../../types/curriculum';
import type { MasteryUnit, StageDrillEntry } from '../../types/v10MasterySchema';
import { MasteryWorkspaceContext } from './MasteryCourseWorkspaceShell';
import { Stage3LadderPanel } from './Stage3LadderPanel';

export interface Stage4TransferPanelProps {
  unit: MasteryUnit;
  activeCursor: number;
  onCursorChange: (idx: number) => void;
  retryRound: number;
  onRetryRoundChange: (round: number) => void;
  resetKey: string;
  isUnitMastered: boolean;
  externalKeyboardDetected?: boolean;
  accent?: 'en-GB' | 'en-US' | 'en-AU';
  onActiveWordCountChange?: (wordCount: number) => void;
  onDrillMistake: (entry: StageDrillEntry, result: DrillResult) => void;
  onStagePassed: (scorePct: number) => Promise<void> | void;
  onNavigateBridge?: (targetHash: string) => void;
  nextUnit?: { unitId: string; titleZh: string } | null;
  onSelectNextUnit?: () => void;
}

export const Stage4TransferPanel: React.FC<Stage4TransferPanelProps> = ({
  unit,
  activeCursor,
  onCursorChange,
  retryRound,
  onRetryRoundChange,
  resetKey,
  isUnitMastered,
  externalKeyboardDetected = false,
  accent = 'en-GB',
  onActiveWordCountChange,
  onDrillMistake,
  onStagePassed,
  onNavigateBridge,
  nextUnit,
  onSelectNextUnit,
}) => {
  const workspaceCtx = React.useContext(MasteryWorkspaceContext);
  const resolvedNextUnit = nextUnit !== undefined ? nextUnit : (workspaceCtx?.nextUnit ?? null);
  const resolvedOnSelectNextUnit = onSelectNextUnit ?? workspaceCtx?.onSelectNextUnit;
  const bridge = unit.stage4Transfer.deepPracticeBridge;
  const depositsCount = unit.stage4Transfer.fsrsDeposits.length;

  const handleBridgeClick = () => {
    if (!bridge) return;
    if (onNavigateBridge) {
      onNavigateBridge(bridge.targetHash);
    } else {
      navigateHash(bridge.targetHash);
    }
  };

  return (
    <div className="space-y-6">
      <Stage3LadderPanel
        unit={unit}
        entries={unit.stage4Transfer.transferDrills}
        stageNumber={4}
        stageBadgeLabel="Stage 4 · 综合产出迁移与通关核验"
        nextStageCtaLabel={
          resolvedNextUnit
            ? `进入下一讲 · ${resolvedNextUnit.unitId} ${resolvedNextUnit.titleZh}`
            : undefined
        }
        activeCursor={activeCursor}
        onCursorChange={onCursorChange}
        retryRound={retryRound}
        onRetryRoundChange={onRetryRoundChange}
        resetKey={resetKey}
        externalKeyboardDetected={externalKeyboardDetected}
        accent={accent}
        onActiveWordCountChange={onActiveWordCountChange}
        onDrillMistake={onDrillMistake}
        onStagePassed={onStagePassed}
        onAdvanceNextStage={
          resolvedNextUnit && resolvedOnSelectNextUnit ? resolvedOnSelectNextUnit : undefined
        }
      />

      <HydraulicCollapse
        open={isUnitMastered && depositsCount > 0}
        itemKey={`${unit.unitId}:s4_fsrs`}
      >
        <div
          data-stage4-fsrs-deposited="true"
          className="pt-4 border-t border-[var(--border-hairline)] flex items-start gap-2.5 text-xs sm:text-sm text-[var(--ink-secondary)]"
        >
          <BookmarkCheck
            className="w-4 h-4 stroke-[1.75] text-[var(--status-success)] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <span>
            已将本讲 <strong className="text-[var(--ink-primary)]">{depositsCount}</strong>{' '}
            张多变式核心规则巩固卡沉淀至 FSRS 复习库，后续到期复习将自动轮换同构变式题。
          </span>
        </div>
      </HydraulicCollapse>

      {bridge && (
        <div
          data-stage4-deep-practice-bridge="true"
          className="pt-4 border-t border-[var(--border-hairline)]"
        >
          <div className="p-4 sm:p-5 rounded-[10px] bg-[var(--surface-inset)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-[var(--ink-primary)]">
                  {bridge.labelZh}
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--surface-card)] border border-[var(--border-hairline)] text-xs text-[var(--ink-muted)]">
                  <Clock className="w-3 h-3 stroke-[1.75]" aria-hidden="true" />
                  <span>约 {bridge.estimatedMinutes} 分钟</span>
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[var(--ink-secondary)] leading-relaxed">
                {bridge.descriptionZh}
              </p>
            </div>
            <button
              type="button"
              data-stage4-bridge-btn="true"
              onClick={handleBridgeClick}
              className="min-h-[42px] px-4 py-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--brand-subtle)] text-xs sm:text-sm font-medium text-[var(--ink-primary)] inline-flex items-center gap-1.5 shrink-0 transition"
            >
              <span>前往实战靶场延伸训练</span>
              <ArrowUpRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Stage4TransferPanel;
