import React, { Suspense, useEffect, useState } from 'react';
import { lazyWithRetry } from '../../app/lazyWithRetry';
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

export type VocabStudioTabId = 'ladder' | 'chunks' | 'roots' | 'paraphrase';

export interface VocabStudioViewProps {
  initialSub?: string;
  pureEnglishMode?: boolean;
  targetLevel?: TargetLevelV8;
  onGoDeck?: () => void;
  onNotify: (msg: string) => void;
}

function resolveVocabStudioTab(sub?: string): VocabStudioTabId {
  if (sub === 'chunks' || sub === 'collocations') return 'chunks';
  if (sub === 'roots') return 'roots';
  if (sub === 'paraphrase') return 'paraphrase';
  return 'ladder';
}

/**
 * V9 L2 Unified Studio #1 (`#/foundation/vocab`): 词汇与词块工坊
 * 4 clean peer tabs: `分级词梯与快筛` | `语境词块` | `45 词根族` | `英英同义替换`.
 */
export const VocabStudioView: React.FC<VocabStudioViewProps> = ({
  initialSub,
  pureEnglishMode = false,
  targetLevel,
  onGoDeck,
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<VocabStudioTabId>(() =>
    resolveVocabStudioTab(initialSub)
  );

  useEffect(() => {
    setActiveTab(resolveVocabStudioTab(initialSub));
  }, [initialSub]);

  const tabs: ReadonlyArray<{ id: VocabStudioTabId; label: string }> = [
    { id: 'ladder', label: '分级词梯与快筛' },
    { id: 'chunks', label: '语境词块' },
    { id: 'roots', label: '45 词根族' },
    { id: 'paraphrase', label: '英英同义替换' },
  ];

  return (
    <div data-foundation-studio="vocab" className="space-y-5">
      <div className="border-b border-[var(--border-hairline)] overflow-x-auto">
        <div className="flex items-center gap-1 min-w-max">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                data-vocab-studio-tab={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[42px] px-3.5 py-2.5 text-sm font-medium border-b-2 -mb-px transition whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${
                  active
                    ? 'border-[var(--brand-primary)] text-[var(--brand-text)]'
                    : 'border-transparent text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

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
          onGoDeck={onGoDeck}
          onNotify={onNotify}
        />
      )}

      {activeTab === 'roots' && (
        <Suspense
          fallback={
            <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
              加载 45 词根族...
            </div>
          }
        >
          <RootsWorkshopView onNotify={onNotify} />
        </Suspense>
      )}

      {activeTab === 'paraphrase' && (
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
  );
};
