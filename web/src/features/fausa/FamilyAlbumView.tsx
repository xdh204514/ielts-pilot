import React, { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Check, Headphones, RefreshCw, Search, Sparkles, X } from 'lucide-react';
import { navigateHash } from '../../app/Router';
import { LookupText } from '../../components/LookupText';
import { db } from '../../db/db';
import { FamilyAlbumStage } from './FamilyAlbumStage';
import {
  FAUSA_TOTAL_ACTS,
  loadFausaManifest,
  loadFausaProgressFromDb,
  readFausaProgress,
  searchFausaLines,
  setFausaActCompleted,
  writeFausaProgress,
} from './fausaStore';
import type { FausaAct, FausaEpisode, FausaManifest, FausaProgressState } from './types';

interface FamilyAlbumViewProps {
  routeActId?: string;
  onSelectActRoute: (actId: string) => void;
  onCompletedCountChange?: (doneActs: number, totalActs: number) => void;
  onFallbackToArticles?: () => void;
  onNotify: (msg: string) => void;
}

export const FamilyAlbumView: React.FC<FamilyAlbumViewProps> = ({
  routeActId,
  onSelectActRoute,
  onCompletedCountChange,
  onFallbackToArticles,
  onNotify,
}) => {
  const [manifest, setManifest] = useState<FausaManifest | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadErr, setLoadErr] = useState<string | null>(null);

  const [progress, setProgress] = useState<FausaProgressState>(() => readFausaProgress());
  const [searchQuery, setSearchQuery] = useState('');
  const [jumpLineIdx, setJumpLineIdx] = useState<number>(() => readFausaProgress().lastLineIndex);
  const [jumpNonce, setJumpNonce] = useState(0);

  const liveFausaRows = useLiveQuery(
    () => db.itemProgress.where('module').equals('fausa').toArray(),
    []
  );
  const liveMasteredActIds = useMemo(
    () =>
      liveFausaRows !== undefined
        ? Array.from(
            new Set(
              liveFausaRows
                .filter((r) => r.status === 'mastered')
                .map((r) => r.itemId.replace(/^fausa:/, '').trim())
                .filter(Boolean)
            )
          )
        : null,
    [liveFausaRows]
  );

  const totalActsCount = manifest?.actCount || FAUSA_TOTAL_ACTS;
  const effectiveCompletedIds = liveMasteredActIds ?? progress.completedActIds;

  useEffect(() => {
    onCompletedCountChange?.(effectiveCompletedIds.length, totalActsCount);
  }, [effectiveCompletedIds.length, totalActsCount, onCompletedCountChange]);

  const handleFallbackToArticles = () => {
    navigateHash('#/foundation/immersion?sub=articles');
    onFallbackToArticles?.();
  };

  const fetchCatalog = () => {
    setLoading(true);
    setLoadErr(null);
    void loadFausaManifest()
      .then((m) => {
        setManifest(m);
        onCompletedCountChange?.(readFausaProgress().completedActIds.length, m.actCount);
      })
      .catch((err) => {
        setLoadErr(err instanceof Error ? err.message : String(err));
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    let alive = true;
    void loadFausaProgressFromDb().then((hydrated) => {
      if (!alive) return;
      setProgress(hydrated);
      setJumpLineIdx(hydrated.lastLineIndex);
    });
    fetchCatalog();
    return () => {
      alive = false;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const flatActs = useMemo(() => {
    if (!manifest) return [] as Array<{ episode: FausaEpisode; act: FausaAct }>;
    const list: Array<{ episode: FausaEpisode; act: FausaAct }> = [];
    for (const ep of manifest.episodes) {
      for (const act of ep.acts) {
        list.push({ episode: ep, act });
      }
    }
    return list;
  }, [manifest]);

  const activeActId = routeActId || progress.lastActId || 'e01_a1';
  const activeFlatIdx = useMemo(() => {
    const idx = flatActs.findIndex((x) => x.act.actId === activeActId);
    return idx >= 0 ? idx : 0;
  }, [flatActs, activeActId]);

  const currentPair = flatActs[activeFlatIdx];
  const completedSet = useMemo(
    () => new Set(effectiveCompletedIds),
    [effectiveCompletedIds]
  );

  const searchHits = useMemo(() => {
    if (!manifest || !searchQuery.trim()) return [];
    return searchFausaLines(manifest, searchQuery, 50);
  }, [manifest, searchQuery]);

  const handleSelectAct = (actId: string, lineIdx = 0, autoPlayJump = false) => {
    const next = writeFausaProgress({ lastActId: actId, lastLineIndex: lineIdx });
    setProgress(next);
    setJumpLineIdx(lineIdx);
    if (autoPlayJump) setJumpNonce((n) => n + 1);
    onSelectActRoute(actId);
  };

  const handleToggleActCompleted = (actId: string) => {
    const exists = completedSet.has(actId);
    const nextCompleted = !exists;
    void setFausaActCompleted(actId, nextCompleted).then(({ state }) => {
      setProgress(state);
      onCompletedCountChange?.(state.completedActIds.length, totalActsCount);
    });
    onNotify(exists ? '已取消本幕精听标记' : '已标记本幕完成精听！');
  };

  if (loading) {
    return (
      <div className="p-12 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 text-center text-sm text-slate-500">
        正在加载《走遍美国》全 26 集 78 幕剧本与时间轴...
      </div>
    );
  }

  if (loadErr || !manifest || !currentPair) {
    return (
      <div className="p-8 rounded-2xl border border-rose-500/30 bg-white dark:bg-slate-900 text-center space-y-3.5">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 text-xs font-bold">
          <Sparkles className="w-3.5 h-3.5" />
          <span data-fausa-live-progress="true">
            已精听 {completedSet.size} / {totalActsCount} 幕
          </span>
        </div>
        <div className="text-sm font-bold text-rose-600">
          剧集资源加载失败：{loadErr || '未知错误'}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={fetchCatalog}
            className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold inline-flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>重试加载</span>
          </button>
          <button
            type="button"
            data-fausa-offline-fallback="true"
            onClick={handleFallbackToArticles}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold transition"
          >
            离线未缓存？一键切换内置专栏精读完成今日输入
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="p-5 sm:p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-4 shadow-2xs">
        <div className="space-y-1 max-w-4xl">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-2.5 py-0.5 rounded-md bg-indigo-600/12 text-indigo-700 dark:text-indigo-300 font-bold inline-flex items-center gap-1">
              <Headphones className="w-3.5 h-3.5" />
              <span>情景听说拓展剧场 · Family Album, U.S.A.</span>
            </span>
            <span className="text-slate-400">
              全 {manifest.episodeCount} 集 · {manifest.actCount} 幕 · {manifest.lineCount} 句原声时间轴精校对白
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
            《走遍美国》沉浸点读与连读跟读剧场
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            真实家庭情景对话，适合练习日常口语反应与连读听力。支持单句循环跟读、四档字幕显示切换，点击任意英文单词即可查词并一键加入复习本。
          </p>
        </div>

        <div className="px-3.5 py-2 rounded-xl bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 text-xs font-bold inline-flex items-center gap-1.5">
          <Sparkles className="w-4 h-4" />
          <span data-fausa-live-progress="true">
            已精听 {completedSet.size} / {totalActsCount} 幕
          </span>
        </div>
      </div>

      {/* Main Two-Column Theater Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Search + 26 Episodes / 78 Acts Directory */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-2xs flex flex-col">
          <div className="p-3.5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 space-y-2">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="跨全剧 26 集搜英文词组或中文..."
                className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm focus:outline-none focus:border-indigo-500"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {searchQuery.trim() ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[560px] overflow-y-auto">
              <div className="px-3.5 py-2 text-[11px] font-bold text-slate-400 bg-slate-50/50 dark:bg-slate-950/30">
                找到 {searchHits.length} 条匹配台词（点击跳至该句播放）
              </div>
              {searchHits.map((hit, idx) => (
                <button
                  key={`${hit.actId}_${hit.lineIndex}_${idx}`}
                  type="button"
                  onClick={() => handleSelectAct(hit.actId, hit.lineIndex, true)}
                  className="w-full p-3.5 text-left hover:bg-indigo-50/60 dark:hover:bg-indigo-950/25 space-y-1 transition"
                >
                  <div className="text-[11px] font-mono font-bold text-indigo-600 dark:text-indigo-400">
                    Ep {String(hit.episodeId).padStart(2, '0')} · {hit.actLabel} · {hit.episodeTitleCn}
                  </div>
                  <div className="text-xs sm:text-sm font-serif font-semibold text-slate-800 dark:text-slate-100">
                    <LookupText text={hit.line.en} />
                  </div>
                  <div className="text-xs text-slate-500 truncate" title={hit.line.cn}>
                    {hit.line.cn}
                  </div>
                </button>
              ))}
              {searchHits.length === 0 && (
                <div className="p-8 text-center text-xs text-slate-400">未找到匹配的台词</div>
              )}
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80 max-h-[calc(100vh-18rem)] min-h-[420px] overflow-y-auto">
              {manifest.episodes.map((ep) => {
                const isEpSelected = ep.id === currentPair.episode.id;
                const epDoneCount = ep.acts.filter((a) => completedSet.has(a.actId)).length;
                return (
                  <div
                    key={ep.id}
                    className={`p-3.5 space-y-2 transition ${
                      isEpSelected ? 'bg-indigo-50/45 dark:bg-indigo-950/20' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-mono font-bold text-slate-400">
                          EPISODE {String(ep.id).padStart(2, '0')} · {epDoneCount}/3 幕
                        </div>
                        <div
                          className="text-sm font-bold text-slate-800 dark:text-slate-100 truncate"
                          title={`${ep.title} · ${ep.titleCn}`}
                        >
                          {ep.title} · {ep.titleCn}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5">
                      {ep.acts.map((act) => {
                        const isActCurrent = act.actId === currentPair.act.actId;
                        const done = completedSet.has(act.actId);
                        return (
                          <button
                            key={act.actId}
                            type="button"
                            onClick={() => handleSelectAct(act.actId, 0, false)}
                            className={`px-2.5 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1 transition ${
                              isActCurrent
                                ? 'border-indigo-600 bg-indigo-600 text-white shadow-2xs'
                                : done
                                  ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 hover:border-indigo-400'
                            }`}
                          >
                            {done && !isActCurrent && <Check className="w-3 h-3 shrink-0" />}
                            <span>{act.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Synchronized Audio & Bilingual Click-to-Lookup Transcript */}
        <div className="lg:col-span-8">
          <FamilyAlbumStage
            episode={currentPair.episode}
            act={currentPair.act}
            initialLineIndex={jumpLineIdx}
            jumpNonce={jumpNonce}
            isCompleted={completedSet.has(currentPair.act.actId)}
            subtitleMode={progress.subtitleMode}
            playbackRate={progress.playbackRate}
            hasPrevAct={activeFlatIdx > 0}
            hasNextAct={activeFlatIdx + 1 < flatActs.length}
            onToggleCompleted={() => handleToggleActCompleted(currentPair.act.actId)}
            onSubtitleModeChange={(subtitleMode) =>
              setProgress(writeFausaProgress({ subtitleMode }))
            }
            onPlaybackRateChange={(playbackRate) =>
              setProgress(writeFausaProgress({ playbackRate }))
            }
            onActiveLineChange={(lastLineIndex) => {
              writeFausaProgress({ lastActId: currentPair.act.actId, lastLineIndex });
            }}
            onFallbackToArticles={handleFallbackToArticles}
            onPrevAct={() => {
              if (activeFlatIdx > 0) {
                handleSelectAct(flatActs[activeFlatIdx - 1].act.actId, 0, false);
              }
            }}
            onNextAct={() => {
              if (activeFlatIdx + 1 < flatActs.length) {
                handleSelectAct(flatActs[activeFlatIdx + 1].act.actId, 0, false);
              }
            }}
          />
        </div>
      </div>
    </div>
  );
};
