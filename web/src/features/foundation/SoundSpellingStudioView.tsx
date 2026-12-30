import React, { Suspense, useEffect, useState } from 'react';
import { lazyWithRetry } from '../../app/lazyWithRetry';
import type { PhoneticsSubTabId } from '../../app/Router';
import type { AtomProgressRecord, ClinicSpellingUnit, V8GuideCard } from '../../types/v8';
import { SpellingStudioPanel } from './SpellingStudioPanel';

const PhoneticsClinicPanel = lazyWithRetry(() =>
  import('./PhoneticsClinicPanel').then((m) => ({ default: m.PhoneticsClinicPanel }))
);
const GrammarSpinePanel = lazyWithRetry(() =>
  import('./GrammarSpinePanel').then((m) => ({ default: m.GrammarSpinePanel }))
);

export type SoundSpellingTabId = 'phonetics' | 'connected' | 'spelling';

export interface SoundSpellingStudioViewProps {
  initialSub?: string;
  initialPtab?: PhoneticsSubTabId;
  spellingUnits: readonly ClinicSpellingUnit[];
  spineCards?: V8GuideCard[];
  atomStatusMap: ReadonlyMap<string, AtomProgressRecord>;
  pureEnglishMode?: boolean;
  onOpenClinicAtom: (atomId: string) => void;
  onNotify: (msg: string) => void;
}

function resolveSoundSpellingTab(sub?: string, ptab?: PhoneticsSubTabId): SoundSpellingTabId {
  if (sub === 'spelling') return 'spelling';
  if (sub === 'connected' || ptab === 'connected') return 'connected';
  return 'phonetics';
}

/**
 * V9 L2 Unified Studio #2 (`#/foundation/sound_spelling`): 语音与拼写工坊
 * Consolidates:
 *   1. `phonetics` (14 minimal-pair contrast groups + 8 syllable/stress principles)
 *   2. `L1.1` connected-speech / weak-form / elision 3 cards moved out of grammar spine
 *   3. 3 universal English spelling pattern units (`spell_plurals`, `spell_double_consonant`, `spell_silent_suffixes`)
 */
export const SoundSpellingStudioView: React.FC<SoundSpellingStudioViewProps> = ({
  initialSub,
  initialPtab,
  spellingUnits,
  spineCards,
  atomStatusMap,
  pureEnglishMode = false,
  onOpenClinicAtom,
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<SoundSpellingTabId>(() =>
    resolveSoundSpellingTab(initialSub, initialPtab)
  );

  useEffect(() => {
    setActiveTab(resolveSoundSpellingTab(initialSub, initialPtab));
  }, [initialPtab, initialSub]);

  const tabs: ReadonlyArray<{ id: SoundSpellingTabId; label: string }> = [
    { id: 'phonetics', label: '易混音与重音规律（14 组）' },
    { id: 'connected', label: 'L1.1 真实语流连读（3 卡）' },
    { id: 'spelling', label: '通用拼写规律（3 组）' },
  ];

  return (
    <div data-foundation-studio="sound_spelling" className="space-y-5">
      <div className="border-b border-[var(--border-hairline)] overflow-x-auto">
        <div className="flex items-center gap-1 min-w-max">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                data-sound-spelling-tab={tab.id}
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

      {activeTab === 'phonetics' && (
        <Suspense
          fallback={
            <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
              加载辨音与重音规律...
            </div>
          }
        >
          <PhoneticsClinicPanel
            hideConnectedTab
            initialSubTab={initialPtab === 'stress' ? 'stress' : 'pairs'}
            onNotify={onNotify}
          />
        </Suspense>
      )}

      {activeTab === 'connected' && (
        <Suspense
          fallback={
            <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
              加载 L1.1 真实语流连读微课...
            </div>
          }
        >
          <GrammarSpinePanel
            mode="phonetics"
            initialCards={spineCards && spineCards.length > 0 ? spineCards : undefined}
            onNotify={onNotify}
          />
        </Suspense>
      )}

      {activeTab === 'spelling' && (
        <SpellingStudioPanel
          units={spellingUnits}
          atomStatusMap={atomStatusMap}
          pureEnglishMode={pureEnglishMode}
          onOpenClinicAtom={onOpenClinicAtom}
        />
      )}
    </div>
  );
};
