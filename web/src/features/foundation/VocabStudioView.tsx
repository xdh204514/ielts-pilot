import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { BookOpen, Check, Zap } from 'lucide-react';
import { lazyWithRetry } from '../../app/lazyWithRetry';
import { navigateHash } from '../../app/Router';
import { db } from '../../db/db';
import { LiquidMorphBox, OpticalClipTabs, SpringUnderlineTabs } from '../../components/FluidMotion';
import { loadV10MasteryPack } from '../../db/masteryCourseLoader';
import type { MasteryStageIndex } from '../../engine/courseCatalogResolver';
import type { V10MasteryCoursePack } from '../../types/v10MasterySchema';
import type { TargetLevelV8 } from '../../types/v8';
import { CollocationsPanel } from './CollocationsPanel';
import { VocabLadderPanel } from './VocabLadderPanel';

const RootsWorkshopView = lazyWithRetry(() =>
  import('./RootsWorkshopView').then((m) => ({ default: m.RootsWorkshopView }))
);
const ParaphraseReflexView = lazyWithRetry(() =>
  import('../../modules/ParaphraseReflexView').then((m) => ({
    default: m.ParaphraseReflexView,
  }))
);
const MasteryUnitPlayer = lazyWithRetry(() =>
  import('../course/MasteryUnitPlayer').then((m) => ({ default: m.MasteryUnitPlayer }))
);

export type VocabStudioTabId = 'ladder' | 'chunks' | 'roots' | 'paraphrase';

const TAB_ORDER: readonly VocabStudioTabId[] = ['ladder', 'chunks', 'roots', 'paraphrase'];

export interface VocabStudioViewProps {
  initialSub?: string;
  initialUnitId?: string;
  initialStage?: MasteryStageIndex;
  initialV10Pack?: V10MasteryCoursePack;
  pureEnglishMode?: boolean;
  targetLevel?: TargetLevelV8;
  onGoDeck?: () => void;
  onNotify: (msg: string) => void;
}

function resolveVocabStudioTab(sub?: string, unitId?: string): VocabStudioTabId {
  const normUnit = (unitId || '').trim();
  if (normUnit.toUpperCase() === 'PM00') return 'paraphrase';
  if (
    normUnit.toUpperCase() === 'M00' ||
    normUnit.toLowerCase().startsWith('root:') ||
    normUnit.toLowerCase().startsWith('atom:root:')
  ) {
    return 'roots';
  }
  if (sub === 'chunks' || sub === 'collocations') return 'chunks';
  if (sub === 'roots') return 'roots';
  if (sub === 'paraphrase') return 'paraphrase';
  return 'ladder';
}

function countMaskBits(mask?: number): number {
  const m = (mask ?? 0) & 0b1111;
  return (m & 1) + ((m >> 1) & 1) + ((m >> 2) & 1) + ((m >> 3) & 1);
}

/**
 * V10 L2 Unified Studio #1 (`#/foundation/vocab`): 词汇与词块工坊
 * 4 clean peer tabs: `分级词梯与快筛` | `语境词块` | `45 词根族` | `英英同义替换`.
 * Integrates `M00` Morphology Master Guide, `PM00` Six Paraphrase Mechanisms Guide,
 * upgraded `rootFamilies`, and `chunkPitfallAnnotations` from `l2_morphology_paraphrase_course`.
 */
export const VocabStudioView: React.FC<VocabStudioViewProps> = ({
  initialSub,
  initialUnitId,
  initialStage,
  initialV10Pack,
  pureEnglishMode = false,
  targetLevel,
  onGoDeck,
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<VocabStudioTabId>(() =>
    resolveVocabStudioTab(initialSub, initialUnitId)
  );
  const [tabDir, setTabDir] = useState<1 | -1>(1);
  const [morphParaPack, setMorphParaPack] = useState<V10MasteryCoursePack | null>(
    () => initialV10Pack ?? null
  );
  const [paraphraseViewMode, setParaphraseViewMode] = useState<'guide' | 'reflex'>(() =>
    (initialUnitId || '').trim().toUpperCase() === 'PM00' ? 'guide' : 'reflex'
  );

  useEffect(() => {
    setActiveTab(resolveVocabStudioTab(initialSub, initialUnitId));
    if ((initialUnitId || '').trim().toUpperCase() === 'PM00') {
      setParaphraseViewMode('guide');
    }
  }, [initialSub, initialUnitId]);

  useEffect(() => {
    if (initialV10Pack) {
      setMorphParaPack(initialV10Pack);
      return;
    }
    let alive = true;
    void loadV10MasteryPack('l2_morphology_paraphrase_course')
      .then((loaded) => {
        if (alive) setMorphParaPack(loaded);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [initialV10Pack]);

  const pm00Unit = useMemo(
    () => morphParaPack?.units.find((u) => u.unitId === 'PM00') ?? null,
    [morphParaPack]
  );

  const pm00Progress = useLiveQuery(
    () => (pm00Unit ? db.atomProgress.get(pm00Unit.atomId) : undefined),
    [pm00Unit?.atomId]
  );

  const pm00Mask = (pm00Progress?.completedStagesMask ?? 0) & 0b1111;
  const pm00Mastered =
    pm00Progress?.status === 'mastered' ||
    pm00Progress?.status === 'exempt_by_cat' ||
    pm00Mask === 0b1111;
  const pm00StagesDone = pm00Mastered ? 4 : countMaskBits(pm00Mask);

  const tabs: ReadonlyArray<{ id: VocabStudioTabId; label: string }> = [
    { id: 'ladder', label: '分级词梯与快筛' },
    { id: 'chunks', label: '语境词块' },
    { id: 'roots', label: '45 词根族' },
    { id: 'paraphrase', label: '英英同义替换' },
  ];

  return (
    <div data-foundation-studio="vocab" className="space-y-5">
      <div className="overflow-x-auto">
        <SpringUnderlineTabs
          items={tabs.map((tab) => ({
            id: tab.id,
            label: tab.label,
            className: 'whitespace-nowrap',
            dataAttrs: { 'data-vocab-studio-tab': tab.id },
          }))}
          value={activeTab}
          onChange={(id) => {
            setTabDir(TAB_ORDER.indexOf(id) >= TAB_ORDER.indexOf(activeTab) ? 1 : -1);
            setActiveTab(id);
          }}
          ariaLabel="词汇与词块工坊分区"
        />
      </div>

      <LiquidMorphBox stageKey={activeTab} direction={tabDir}>
        <div className="space-y-5">
      {activeTab === 'ladder' && (
        <VocabLadderPanel
          initialMode={initialSub === 'screener' ? 'screener' : 'ladder'}
          onGoDeck={onGoDeck}
          onNotify={onNotify}
        />
      )}

      {activeTab === 'chunks' && (
        <CollocationsPanel
          hideParaphraseTab
          pureEnglishMode={pureEnglishMode}
          targetLevel={targetLevel}
          chunkPitfallAnnotations={morphParaPack?.chunkPitfallAnnotations}
          onGoDeck={onGoDeck}
          onNotify={onNotify}
        />
      )}

      {activeTab === 'roots' && (
        <Suspense
          fallback={
            <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
              加载 45 词根族与构词法母课...
            </div>
          }
        >
          <RootsWorkshopView
            initialUnitId={initialUnitId}
            initialStage={initialStage}
            v10Pack={morphParaPack ?? undefined}
            onNotify={onNotify}
          />
        </Suspense>
      )}

      {activeTab === 'paraphrase' && (
        <div className="space-y-5">
          {pm00Unit && (
            <section
              data-paraphrase-master-guide-bar="true"
              className="flex flex-wrap items-center justify-between gap-3"
            >
              <div
                className="min-w-0 text-[15px] font-semibold text-[var(--ink-primary)] truncate"
                title="先用 PM00 母课掌握六大改写机制（词性·语态·上下义·极性·释义·比例），再进入 12 批闪电配对实战。"
              >
                同义改写体系总纲 + 336 组高频同义网快反
              </div>
              <OpticalClipTabs
                items={[
                  {
                    id: 'guide',
                    label: 'PM00 六大改写母课',
                    icon: <BookOpen className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />,
                    dataAttrs: { 'data-paraphrase-mode-btn': 'guide' },
                    suffix: () =>
                      pm00Mastered ? (
                        <Check
                          className="w-3.5 h-3.5 stroke-[1.75] text-[var(--status-success)]"
                          aria-hidden="true"
                        />
                      ) : (
                        <span className="font-mono tabular-nums opacity-70">{pm00StagesDone}/4</span>
                      ),
                  },
                  {
                    id: 'reflex',
                    label: '336 组闪电配对训练',
                    icon: <Zap className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />,
                    dataAttrs: { 'data-paraphrase-mode-btn': 'reflex' },
                  },
                ]}
                value={paraphraseViewMode}
                onChange={(id) => setParaphraseViewMode(id as 'guide' | 'reflex')}
                variant="elevated-card"
                size="sm"
                ariaLabel="同义替换模式"
              />
            </section>
          )}

          {paraphraseViewMode === 'guide' && pm00Unit ? (
            <Suspense
              fallback={
                <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
                  正在加载 PM00 六大同义改写母课...
                </div>
              }
            >
              <MasteryUnitPlayer
                unit={pm00Unit}
                progress={pm00Progress ?? null}
                initialStage={
                  (initialUnitId || '').trim().toUpperCase() === 'PM00' ? initialStage : undefined
                }
                onUnitMastered={() =>
                  onNotify('恭喜通关「PM00 · 六大同义改写机制总纲」，三变式规则卡已沉淀至复习本！')
                }
                onNavigateBridge={(targetHash) => {
                  if (targetHash.includes('sub=paraphrase') && !targetHash.includes('unit=')) {
                    setParaphraseViewMode('reflex');
                    return;
                  }
                  navigateHash(targetHash);
                }}
              />
            </Suspense>
          ) : (
            <Suspense
              fallback={
                <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
                  加载英英同义替换...
                </div>
              }
            >
              <ParaphraseReflexView onNotify={onNotify} />
            </Suspense>
          )}
        </div>
      )}
        </div>
      </LiquidMorphBox>
    </div>
  );
};
