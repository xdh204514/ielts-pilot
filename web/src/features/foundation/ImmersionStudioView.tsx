import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { BookOpen, FilePlus2, Film } from 'lucide-react';
import { lazyWithRetry } from '../../app/lazyWithRetry';
import { LiquidMorphBox, SpringUnderlineTabs } from '../../components/FluidMotion';
import { navigateHash } from '../../app/Router';
import { db, loadV8ImmersionLibrary } from '../../db/db';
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

const TAB_ORDER: readonly ImmersionStudioTabId[] = ['articles', 'fausa', 'byoc'];

export interface ImmersionStudioViewProps {
  initialSub?: string;
  activeActId?: string;
  onSelectFausaAct: (actId?: string) => void;
  onSubTitleChange?: (subTitle?: string) => void;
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
  onSubTitleChange,
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<ImmersionStudioTabId>(() =>
    resolveImmersionTab(initialSub, activeActId)
  );
  const [tabDir, setTabDir] = useState<1 | -1>(1);
  const [activeArticle, setActiveArticle] = useState<ImmersionArticle | null>(null);
  const [libraryArticles, setLibraryArticles] = useState<readonly ImmersionArticle[]>([]);
  const [fausaTotalActs, setFausaTotalActs] = useState<number>(() => getCachedFausaTotalActs());

  useEffect(() => {
    let alive = true;
    void loadV8ImmersionLibrary()
      .then((p) => {
        if (alive && p?.articles) setLibraryArticles(p.articles);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    onSubTitleChange?.(
      activeTab === 'articles' && activeArticle
        ? activeArticle.zhTitle || activeArticle.title
        : undefined
    );
  }, [activeArticle, activeTab, onSubTitleChange]);

  useEffect(() => () => onSubTitleChange?.(undefined), [onSubTitleChange]);

  const nextArticle = useMemo(() => {
    if (!activeArticle || libraryArticles.length <= 1) return null;
    const idx = libraryArticles.findIndex((a) => a.articleId === activeArticle.articleId);
    return idx >= 0 && idx + 1 < libraryArticles.length ? libraryArticles[idx + 1] : null;
  }, [activeArticle, libraryArticles]);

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
      <SpringUnderlineTabs
        items={tabs.map((tab) => {
          const TabIcon = tab.Icon;
          return {
            id: tab.id,
            label: tab.label,
            icon: <TabIcon className="w-4 h-4 stroke-[1.75] shrink-0" aria-hidden="true" />,
            className: 'whitespace-nowrap tabular-nums',
            dataAttrs: { 'data-immersion-studio-tab': tab.id },
          };
        })}
        value={activeTab}
        onChange={(id) => {
          if (id !== 'articles') setActiveArticle(null);
          setTabDir(TAB_ORDER.indexOf(id) >= TAB_ORDER.indexOf(activeTab) ? 1 : -1);
          setActiveTab(id);
        }}
        ariaLabel="分级精读与视听馆分区"
      />

      <LiquidMorphBox stageKey={activeTab === 'articles' && activeArticle ? `articles:${activeArticle.articleId ?? 'reader'}` : activeTab} direction={tabDir}>
      {activeTab === 'articles' && (
        <Suspense fallback={<div className="p-8 text-center text-xs text-[var(--ink-muted)]">加载多体裁专栏精读...</div>}>
          {activeArticle ? (
            <ImmersionArticleReader
              article={activeArticle}
              nextArticleTitle={nextArticle ? nextArticle.zhTitle : undefined}
              onNextArticle={nextArticle ? () => setActiveArticle(nextArticle) : undefined}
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
      </LiquidMorphBox>
    </div>
  );
};
