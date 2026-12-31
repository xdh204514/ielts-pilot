import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Layers } from 'lucide-react';
import { LookupText } from '../../components/LookupText';
import { LiquidMorphBox, SpringUnderlineTabs, type FluidTabItem } from '../../components/FluidMotion';
import { isSafeQuizKeyEvent } from '../../engine/quizKeyboard';
import type {
  MasteryReferenceTable,
  MechanismSlice,
  Stage2MechanismSpec,
} from '../../types/v10MasterySchema';
import { BeforeAfterCritique } from './BeforeAfterCritique';
import {
  ContrastivePairBlock,
  countEnglishWords,
  DiagnosticQuickCheckCard,
  ReferenceTableDrawer,
  renderHighlightedText,
} from './courseShared';
import { WorkedExampleStepper } from './WorkedExampleStepper';

type Stage2SubItem =
  | { kind: 'slice'; key: string; label: string; slice: MechanismSlice }
  | { kind: 'worked_example'; key: string; label: string }
  | { kind: 'critique'; key: string; label: string };

export interface Stage2MechanismPanelProps {
  unitId: string;
  atomId: string;
  spec: Stage2MechanismSpec;
  unitReferenceTable?: MasteryReferenceTable;
  showRefTable: boolean;
  onToggleRefTable: () => void;
  activeSubIdx: number;
  onSubIdxChange: (idx: number) => void;
  resetKey: string;
  accent?: 'en-GB' | 'en-US' | 'en-AU';
  onActiveWordCountChange?: (wordCount: number) => void;
  onStagePassed: (scorePct: number) => Promise<void> | void;
  onAdvanceStage3: () => void;
}

export const Stage2MechanismPanel: React.FC<Stage2MechanismPanelProps> = ({
  unitId,
  atomId,
  spec,
  unitReferenceTable,
  showRefTable,
  onToggleRefTable,
  activeSubIdx,
  onSubIdxChange,
  resetKey,
  accent = 'en-GB',
  onActiveWordCountChange,
  onStagePassed,
  onAdvanceStage3,
}) => {
  const subItems = useMemo<Stage2SubItem[]>(() => {
    const list: Stage2SubItem[] = spec.slices.map((slice, idx) => ({
      kind: 'slice',
      key: `slice:${slice.sliceId}`,
      label: `切片 ${idx + 1}`,
      slice,
    }));
    if (spec.workedExample) {
      list.push({
        kind: 'worked_example',
        key: `we:${spec.workedExample.exampleId}`,
        label: '慢镜头带做',
      });
    }
    if (spec.beforeAfterCritique) {
      list.push({
        kind: 'critique',
        key: `bac:${spec.beforeAfterCritique.critiqueId}`,
        label: '升格解剖',
      });
    }
    return list;
  }, [spec]);

  const [completedMap, setCompletedMap] = useState<Record<number, boolean>>({});
  const [firstTryMap, setFirstTryMap] = useState<Record<number, boolean>>({});
  const [stagePassedEmitted, setStagePassedEmitted] = useState(false);

  useEffect(() => {
    setCompletedMap({});
    setFirstTryMap({});
    setStagePassedEmitted(false);
  }, [resetKey]);

  const clampedIdx = Math.min(subItems.length - 1, Math.max(0, activeSubIdx));
  const currentItem = subItems[clampedIdx];

  useEffect(() => {
    if (!currentItem) return;
    if (currentItem.kind === 'slice') {
      const pair = currentItem.slice.contrastivePair;
      const wc = countEnglishWords(
        `${currentItem.slice.formulaText || ''} ${pair?.wrongSentence || ''} ${pair?.rightSentence || ''}`
      );
      onActiveWordCountChange?.(wc);
    } else if (currentItem.kind === 'critique' && spec.beforeAfterCritique) {
      onActiveWordCountChange?.(
        countEnglishWords(`${spec.beforeAfterCritique.draftBefore} ${spec.beforeAfterCritique.draftAfter}`)
      );
    }
  }, [currentItem, onActiveWordCountChange, spec.beforeAfterCritique]);

  const markSubItemDone = (idx: number, firstAttemptOk = true) => {
    setCompletedMap((prev) => {
      const next = { ...prev, [idx]: true };
      const nextFirst = { ...firstTryMap, [idx]: prev[idx] ? firstTryMap[idx] : firstAttemptOk };
      setFirstTryMap(nextFirst);
      const allDone = subItems.every((_, i) => Boolean(next[i]));
      if (allDone && !stagePassedEmitted) {
        setStagePassedEmitted(true);
        const firstOkCount = subItems.filter((_, i) => nextFirst[i] !== false).length;
        const pct = Math.max(85, Math.round((firstOkCount / Math.max(1, subItems.length)) * 100));
        void onStagePassed(pct);
      }
      return next;
    });
  };

  const activeReferenceTable = spec.referenceTable || unitReferenceTable;
  const isCurrentDone = Boolean(completedMap[clampedIdx]);
  const isAllStage2Done = subItems.every((_, i) => Boolean(completedMap[i]));

  const advanceActionRef = useRef<(() => void) | null>(null);
  advanceActionRef.current =
    clampedIdx < subItems.length - 1
      ? isCurrentDone
        ? () => onSubIdxChange(clampedIdx + 1)
        : null
      : isAllStage2Done
        ? onAdvanceStage3
        : null;

  const canEnterAdvance =
    clampedIdx < subItems.length - 1 ? isCurrentDone : isAllStage2Done;

  useEffect(() => {
    if (!canEnterAdvance) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || !isSafeQuizKeyEvent(e, { isEnterAction: true })) return;
      if (!advanceActionRef.current) return;
      e.preventDefault();
      advanceActionRef.current();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [canEnterAdvance]);

  const prevSubIdxRef = useRef(clampedIdx);
  const subDirRef = useRef<1 | -1 | 0>(0);
  if (prevSubIdxRef.current !== clampedIdx) {
    subDirRef.current = clampedIdx > prevSubIdxRef.current ? 1 : -1;
    prevSubIdxRef.current = clampedIdx;
  }
  const subDir = subDirRef.current;

  const subTabItems: ReadonlyArray<FluidTabItem<string>> = subItems.map((item, idx) => {
    const done = Boolean(completedMap[idx]);
    return {
      id: String(idx),
      label: `${idx + 1}. ${item.label}`,
      dataAttrs: { 'data-stage2-subtab': idx },
      icon: done ? (
        <Check className="w-3.5 h-3.5 stroke-[1.75] text-[var(--status-success)]" aria-hidden="true" />
      ) : undefined,
    };
  });

  return (
    <div data-mastery-stage-panel="2" className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <SpringUnderlineTabs
          ariaLabel="机制推演子项"
          className="flex-1 min-w-0"
          items={subTabItems}
          value={String(clampedIdx)}
          onChange={(id) => onSubIdxChange(Number(id))}
        />
        <span className="pb-2.5 text-[12.5px] font-mono font-medium text-[var(--ink-muted)] tabular-nums">
          机制切片 {clampedIdx + 1} / {subItems.length}
        </span>
      </div>

      <LiquidMorphBox stageKey={`${unitId}:${currentItem?.key}`} direction={subDir} clipExit>
      <div className="space-y-6">
      {currentItem?.kind === 'slice' && (
        <div data-mechanism-slice-id={currentItem.slice.sliceId} className="space-y-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
                <Layers className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>{currentItem.slice.badge}</span>
              </span>
              <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] font-mono text-xs text-[var(--ink-muted)]">
                {currentItem.slice.branchTag}
              </span>
            </div>
            <h3 className="text-[19px] sm:text-[21px] font-semibold tracking-[-0.01em] text-[var(--ink-primary)] leading-snug text-balance">
              {currentItem.slice.headlineZh}
            </h3>
            <p className="text-[15.5px] sm:text-[16px] leading-[1.78] text-[var(--ink-secondary)] text-pretty">
              {renderHighlightedText(currentItem.slice.explanationZh, currentItem.slice.highlights, { footnoteLegend: false })}
            </p>
          </div>

          {currentItem.slice.formulaText && (
            <div className="p-3.5 rounded-[10px] bg-[var(--surface-inset)] font-mono text-[14px] sm:text-[15px] text-[var(--ink-primary)]">
              <LookupText text={currentItem.slice.formulaText} />
            </div>
          )}

          {currentItem.slice.contrastivePair && (
            <ContrastivePairBlock pair={currentItem.slice.contrastivePair} accent={accent} />
          )}

          <DiagnosticQuickCheckCard
            check={currentItem.slice.microCheck}
            resetKey={`${resetKey}:slice_${clampedIdx}`}
            badgeLabel={`切片 ${clampedIdx + 1} 机制微判别`}
            accent={accent}
            onSolved={({ firstAttemptCorrect }) => markSubItemDone(clampedIdx, firstAttemptCorrect)}
          />
        </div>
      )}

      {currentItem?.kind === 'worked_example' && spec.workedExample && (
        <WorkedExampleStepper
          spec={spec.workedExample}
          unitId={unitId}
          resetKey={`${resetKey}:we`}
          accent={accent}
          onActiveWordCountChange={onActiveWordCountChange}
          onCompleted={() => markSubItemDone(clampedIdx, true)}
        />
      )}

      {currentItem?.kind === 'critique' && spec.beforeAfterCritique && (
        <BeforeAfterCritique
          spec={spec.beforeAfterCritique}
          unitId={unitId}
          atomId={atomId}
          resetKey={`${resetKey}:bac`}
          accent={accent}
          onCompleted={() => markSubItemDone(clampedIdx, true)}
        />
      )}
      </div>
      </LiquidMorphBox>

      {activeReferenceTable && (
        <ReferenceTableDrawer
          table={activeReferenceTable}
          open={showRefTable}
          onToggle={onToggleRefTable}
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--border-hairline)]">
        <button
          type="button"
          disabled={clampedIdx === 0}
          onClick={() => onSubIdxChange(Math.max(0, clampedIdx - 1))}
          className="min-h-[42px] px-3.5 py-2 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] disabled:opacity-40 text-xs sm:text-sm font-medium text-[var(--ink-secondary)] inline-flex items-center gap-1.5 transition"
        >
          <ArrowLeft className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
          <span>上一项</span>
        </button>

        {clampedIdx < subItems.length - 1 ? (
          <button
            type="button"
            data-stage2-next-subitem="true"
            disabled={!isCurrentDone}
            onClick={() => onSubIdxChange(clampedIdx + 1)}
            className="min-h-[44px] px-5 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] disabled:opacity-40 text-white text-sm font-medium inline-flex items-center gap-2 transition active:scale-[0.99]"
          >
            <span>
              下一步推演 ({clampedIdx + 1} / {subItems.length})
            </span>
            <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
          </button>
        ) : (
          isAllStage2Done && (
            <button
              type="button"
              data-stage2-finish-btn="true"
              onClick={onAdvanceStage3}
              className="min-h-[44px] px-5 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium inline-flex items-center gap-2 transition-[opacity,transform,background-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] starting:opacity-0 starting:scale-95"
            >
              <span>进入 Stage 3 · 混排排雷</span>
              <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
            </button>
          )
        )}
      </div>
    </div>
  );
};

export default Stage2MechanismPanel;
