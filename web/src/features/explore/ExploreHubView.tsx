import React, { Suspense, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { FolderHeart, Headphones } from 'lucide-react';
import { lazyWithRetry } from '../../app/lazyWithRetry';
import type { ExploreTabId } from '../../app/Router';
import { db } from '../../db/db';
import { BookmarkVaultView } from '../../modules/BookmarkVaultView';
import type { CurriculumManifestV6 } from '../../types/curriculum';
import { readFausaProgress } from '../fausa/fausaStore';

const FamilyAlbumView = lazyWithRetry(() =>
  import('../fausa/FamilyAlbumView').then((m) => ({ default: m.FamilyAlbumView }))
);

interface ExploreHubViewProps {
  tab: ExploreTabId;
  fausaActId?: string;
  curriculum: CurriculumManifestV6 | null;
  onSelectTab: (tab: ExploreTabId, actId?: string) => void;
  onNotify: (msg: string) => void;
}

const EXPLORE_TABS: Array<{
  id: ExploreTabId;
  Icon: React.ComponentType<{ className?: string }>;
  label: string;
}> = [
  { id: 'fausa', Icon: Headphones, label: '《走遍美国》情景剧' },
  { id: 'vault', Icon: FolderHeart, label: '外部学习资料夹' },
];

export const ExploreHubView: React.FC<ExploreHubViewProps> = ({
  tab,
  fausaActId,
  curriculum,
  onSelectTab,
  onNotify,
}) => {
  const [fausaDoneActs, setFausaDoneActs] = useState<number>(
    () => readFausaProgress().completedActIds.length
  );
  const bookmarkCount = useLiveQuery(() => db.resourceBookmarks.count(), []) ?? 0;

  return (
    <div className="space-y-5">
      {/* Pure External Extensions Tab Bar (100% separated from self-authored IELTS course & banks) */}
      <div className="border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 overflow-x-auto min-w-0">
          {EXPLORE_TABS.map((t) => {
            const active = tab === t.id;
            const TabIcon = t.Icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onSelectTab(t.id)}
                className={`px-3.5 py-3 text-sm font-bold flex items-center gap-2 border-b-2 -mb-px transition whitespace-nowrap ${
                  active
                    ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <TabIcon className="w-4 h-4" />
                <span>{t.label}</span>
                {t.id === 'fausa' && (
                  <span className="px-1.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-mono">
                    {fausaDoneActs}/78
                  </span>
                )}
                {t.id === 'vault' && bookmarkCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-mono">
                    {bookmarkCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="pb-2">
          <span className="px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 text-xs font-bold">
            课外泛听与外链收藏 · 独立于主线课程星级与每日必做任务
          </span>
        </div>
      </div>

      {tab === 'fausa' && (
        <Suspense
          fallback={
            <div className="p-12 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 text-center text-xs text-slate-400">
              正在打开《走遍美国》点读剧场...
            </div>
          }
        >
          <FamilyAlbumView
            routeActId={fausaActId}
            onSelectActRoute={(aid) => onSelectTab('fausa', aid)}
            onCompletedCountChange={(done) => setFausaDoneActs(done)}
            onNotify={onNotify}
          />
        </Suspense>
      )}

      {tab === 'vault' && curriculum && (
        <BookmarkVaultView curriculum={curriculum} onNotify={onNotify} />
      )}
    </div>
  );
};
