import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Compass, Lightbulb } from 'lucide-react';
import { LookupText } from '../../components/LookupText';
import { HydraulicCollapse } from '../../components/FluidMotion';
import { isSafeQuizKeyEvent } from '../../engine/quizKeyboard';
import type { MasteryReferenceTable, Stage1HookSpec } from '../../types/v10MasterySchema';
import {
  ContrastivePairBlock,
  DiagnosticQuickCheckCard,
  ReferenceTableDrawer,
} from './courseShared';

export interface Stage1HookPanelProps {
  spec: Stage1HookSpec;
  referenceTable?: MasteryReferenceTable;
  showRefTable: boolean;
  onToggleRefTable: () => void;
  resetKey: string;
  accent?: 'en-GB' | 'en-US' | 'en-AU';
  onStagePassed: (scorePct: number) => Promise<void> | void;
  onAdvanceStage2: () => void;
}

export const Stage1HookPanel: React.FC<Stage1HookPanelProps> = ({
  spec,
  referenceTable,
  showRefTable,
  onToggleRefTable,
  resetKey,
  accent = 'en-GB',
  onStagePassed,
  onAdvanceStage2,
}) => {
  const [quickCheckSolved, setQuickCheckSolved] = useState(false);
  const onAdvanceRef = useRef(onAdvanceStage2);
  onAdvanceRef.current = onAdvanceStage2;

  useEffect(() => {
    setQuickCheckSolved(false);
  }, [resetKey]);

  useEffect(() => {
    if (!quickCheckSolved) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || !isSafeQuizKeyEvent(e, { isEnterAction: true })) return;
      e.preventDefault();
      onAdvanceRef.current();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [quickCheckSolved]);

  const handleQuickCheckSolved = ({ firstAttemptCorrect }: { firstAttemptCorrect: boolean }) => {
    setQuickCheckSolved(true);
    void onStagePassed(firstAttemptCorrect ? 100 : 85);
  };

  return (
    <div data-mastery-stage-panel="1" className="space-y-6">
      <div className="space-y-2.5">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
          <Compass className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
          <span>Stage 1 · 认知破冰与误区对撞</span>
        </div>
        <h2 className="text-[19px] sm:text-[21px] font-semibold tracking-[-0.01em] text-[var(--ink-primary)] leading-snug text-balance">
          {spec.misconceptionHeadlineZh}
        </h2>
        <p className="text-[15.5px] sm:text-[16px] leading-[1.78] text-[var(--ink-secondary)] text-pretty">
          <LookupText text={spec.scenarioContextZh} />
        </p>
      </div>

      <div className="pt-4 border-t border-[var(--border-hairline)]">
        <ContrastivePairBlock pair={spec.contrastivePair} accent={accent} />
      </div>

      <div className="border-l-2 border-[var(--brand-text)] pl-4 py-1.5 space-y-1">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand-text)]">
          <Lightbulb className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
          <span>底层认知顿悟</span>
        </div>
        <p className="text-[15.5px] sm:text-[16px] leading-[1.78] text-[var(--ink-primary)] text-pretty">
          <LookupText text={spec.cognitiveInsightZh} />
        </p>
      </div>

      {referenceTable && (
        <ReferenceTableDrawer
          table={referenceTable}
          open={showRefTable}
          onToggle={onToggleRefTable}
        />
      )}

      <DiagnosticQuickCheckCard
        check={spec.entryQuickCheck}
        resetKey={`s1:${resetKey}`}
        badgeLabel="破冰入门微判别（选对后通关 Stage 1）"
        accent={accent}
        onSolved={handleQuickCheckSolved}
      />

      <HydraulicCollapse open={quickCheckSolved} itemKey={resetKey}>
        <div className="flex justify-end pt-2 border-t border-[var(--border-hairline)]">
          <button
            type="button"
            data-stage1-next-btn="true"
            onClick={onAdvanceStage2}
            className="min-h-[44px] px-5 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium inline-flex items-center gap-2 transition active:scale-[0.99]"
          >
            <span>进入 Stage 2 · 机制推演</span>
            <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
          </button>
        </div>
      </HydraulicCollapse>
    </div>
  );
};

export default Stage1HookPanel;
