import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { BookOpen, FilePlus2, Film } from 'lucide-react';
import { lazyWithRetry } from '../../app/lazyWithRetry';
import { navigateHash } from '../../app/Router';
import { db } from '../../db/db';
import type { ImmersionArticle } from '../../types/v8';
import { FAUSA_TOTAL_ACTS, getCachedFausaTotalActs } from '../fausa/fausaStore';

const ImmersionLibraryShelf = lazyWithRetry(() =>
  import('./ImmersionLibraryShelf').then((m) => ({
    default: m.ImmersionLibraryShelf,
  }))
);
const ImmersionArticleReader = lazyWithRetry(() =>
  import('./ImmersionArticleReader').then((m) => ({
    default: m.ImmersionArticleReader,
  }))
);
const FamilyAlbumView = lazyWithRetry(() =>
  import('../fausa/FamilyAlbumView').then((m) => ({ default: m.FamilyAlbumView }))
);
const ByocWorkbenchView = lazyWithRetry(() =>
  import('./ByocWorkbenchView').then((m) => ({ default: m.ByocWorkbenchView }))
);

export type ImmersionStudioTabId = 'articles' | 'fausa' | 'byoc';

export interface ImmersionStudioViewProps {
  initialSub?: string;
  activeActId?: string;
  onSelectFausaAct: (actId?: string) => void;
  onNotify: (msg: string) => void;
}

function resolveImmersionTab(sub?: string, activeActId?: string): ImmersionStudioTabId {
  if (sub === 'fausa' || activeActId) return 'fausa';
  if (sub === 'byoc') return 'byoc';
  return 'articles';
}

/**
 * V9 L2 Unified Studio #5 (`#/foundation/immersion`): 分级精读与视听馆
 * Consolidates:
 *   1. `ImmersionArticleReader` + `ImmersionLibraryShelf` (18 graded articles incl. practical workplace emails + comprehension gate)
 *   2. `FamilyAlbumView` (`《走遍美国》离线剧场`, 26 episodes · 78 acts)
 *   3. `ByocWorkbenchView` (free-import text workbench persisted into `db.byocDocuments`)
 */
export const ImmersionStudioView: React.FC<ImmersionStudioViewProps> = ({
  initialSub,
  activeActId,
  onSelectFausaAct,
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<ImmersionStudioTabId>(() =>
    resolveImmersionTab(initialSub, activeActId)
  );
  const [activeArticle, setActiveArticle] = useState<ImmersionArticle | null>(null);
  const [fausaTotalActs, setFausaTotalActs] = useState<number>(() => getCachedFausaTotalActs());

  const fausaProgressRows =
    useLiveQuery(() => db.itemProgress.where('module').equals('fausa').toArray(), []) ?? [];
  const fausaDoneCount = useMemo(
    () => fausaProgressRows.filter((r) => r.status === 'mastered').length,
    [fausaProgressRows]
  );

  useEffect(() => {
    setActiveTab(resolveImmersionTab(initialSub, activeActId));
  }, [activeActId, initialSub]);

  const tabs: ReadonlyArray<{
    id: ImmersionStudioTabId;
    Icon: React.ComponentType<{ className?: string }>;
    label: string;
  }> = [
    { id: 'articles', Icon: BookOpen, label: '多体裁专栏精读' },
    {
      id: 'fausa',
      Icon: Film,
      label: `《走遍美国》离线剧场 (${fausaDoneCount} / ${fausaTotalActs || FAUSA_TOTAL_ACTS} 幕)`,
    },
    { id: 'byoc', Icon: FilePlus2, label: '自由导入工作台 (BYOC)' },
  ];

  return (
    <div data-foundation-studio="immersion" className="space-y-5">
      <div className="border-b border-[var(--border-hairline)] overflow-x-auto">
        <div className="flex items-center gap-1 min-w-max">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            const TabIcon = tab.Icon;
            return (
              <button
                key={tab.id}
                type="button"
                data-immersion-studio-tab={tab.id}
                onClick={() => {
                  if (tab.id !== 'articles') setActiveArticle(null);
                  setActiveTab(tab.id);
                }}
                className={`px-3.5 py-2.5 text-xs sm:text-sm font-medium border-b-2 -mb-px rounded-t-[10px] transition whitespace-nowrap inline-flex items-center gap-1.5 tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${
                  active
                    ? 'border-[var(--brand-text)] text-[var(--brand-text)]'
                    : 'border-transparent text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <TabIcon className="w-4 h-4 stroke-[1.75] shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {activeTab === 'articles' && (
        <Suspense fallback={<div className="p-8 text-center text-xs text-[var(--ink-muted)]">加载多体裁专栏精读...</div>}>
          {activeArticle ? (
            <ImmersionArticleReader
              article={activeArticle}
              onBackToLibrary={() => setActiveArticle(null)}
              onNotify={onNotify}
            />
          ) : (
            <ImmersionLibraryShelf
              onSelectArticle={(article) => setActiveArticle(article)}
              onSwitchToFreeImport={() => setActiveTab('byoc')}
            />
          )}
        </Suspense>
      )}

      {activeTab === 'fausa' && (
        <Suspense fallback={<div className="p-8 text-center text-xs text-[var(--ink-muted)]">加载《走遍美国》离线剧场...</div>}>
          <FamilyAlbumView
            routeActId={activeActId}
            onSelectActRoute={(actId) => onSelectFausaAct(actId)}
            onCompletedCountChange={(_done, total) => {
              if (total > 0) setFausaTotalActs(total);
            }}
            onFallbackToArticles={() => {
              setActiveArticle(null);
              setActiveTab('articles');
              navigateHash('#/foundation/immersion?sub=articles');
            }}
            onNotify={onNotify}
          />
        </Suspense>
      )}

      {activeTab === 'byoc' && (
        <Suspense fallback={<div className="p-8 text-center text-xs text-[var(--ink-muted)]">加载自由导入工作台...</div>}>
          <ByocWorkbenchView onNotify={onNotify} />
        </Suspense>
      )}
    </div>
  );
};
