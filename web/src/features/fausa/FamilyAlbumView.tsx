import React, { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Check, ChevronDown, Headphones, RefreshCw, Search, Sparkles, X } from 'lucide-react';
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
  const [isLgViewport, setIsLgViewport] = useState<boolean>(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(min-width: 1024px)').matches
      : true
  );
  const [mobileDirectoryOpen, setMobileDirectoryOpen] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mql = window.matchMedia('(min-width: 1024px)');
    const sync = () => setIsLgViewport(mql.matches);
    sync();
    mql.addEventListener?.('change', sync);
    return () => mql.removeEventListener?.('change', sync);
  }, []);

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
    setMobileDirectoryOpen(false);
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
      <div className="surface-card rounded-2xl p-12 text-center text-sm text-[var(--ink-muted)]">
        正在加载《走遍美国》全 26 集 78 幕剧本与时间轴...
      </div>
    );
  }

  if (loadErr || !manifest || !currentPair) {
    return (
      <div className="surface-card rounded-2xl p-8 text-center space-y-4">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] text-xs font-medium tabular-nums">
          <Sparkles className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
          <span data-fausa-live-progress="true">
            已精听 {completedSet.size} / {totalActsCount} 幕
          </span>
        </div>
        <div className="text-sm font-medium text-[var(--status-danger)]">
          剧集资源加载失败：{loadErr || '未知错误'}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={fetchCatalog}
            className="btn-editorial-secondary px-4 py-2 text-xs inline-flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            <span>重试加载</span>
          </button>
          <button
            type="button"
            data-fausa-offline-fallback="true"
            onClick={handleFallbackToArticles}
            className="btn-editorial-primary px-4 py-2 text-xs"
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
      <div className="surface-card rounded-2xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-4xl">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-2.5 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium inline-flex items-center gap-1.5">
              <Headphones className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>情景听说剧场 · Family Album, U.S.A.</span>
            </span>
            <span className="text-[var(--ink-muted)] tabular-nums">
              全 {manifest.episodeCount} 集 · {manifest.actCount} 幕 · {manifest.lineCount} 句时间轴精校对白
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-semibold text-[var(--ink-primary)]">
            《走遍美国》沉浸点读与连读跟读剧场
          </h2>
          <p className="text-xs sm:text-sm text-[var(--ink-secondary)] leading-relaxed">
            真实家庭情景对话，支持单句循环跟读、四档字幕切换；点击任意英文单词即可离线查词并加入复习本。
          </p>
        </div>

        <div className="px-3.5 py-2 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] text-xs font-medium tabular-nums inline-flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)]" aria-hidden="true" />
          <span data-fausa-live-progress="true">
            已精听 {completedSet.size} / {totalActsCount} 幕
          </span>
        </div>
      </div>

      {/* Main Two-Column Theater Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Search + 26 Episodes / 78 Acts Directory */}
        <details
          data-fausa-episode-picker="true"
          open={isLgViewport || mobileDirectoryOpen}
          onToggle={(e) => {
            if (!isLgViewport) {
              setMobileDirectoryOpen((e.currentTarget as HTMLDetailsElement).open);
            }
          }}
          className="lg:col-span-4 surface-card rounded-2xl overflow-hidden group"
        >
          <summary
            onClick={(e) => {
              if (isLgViewport) e.preventDefault();
            }}
            className="list-none cursor-pointer lg:cursor-default min-h-[48px] px-4 py-3 border-b border-[var(--border-hairline)] bg-[var(--surface-inset)]/45 flex items-center justify-between gap-2 select-none"
          >
            <div className="min-w-0">
              <div className="text-xs font-mono font-medium text-[var(--ink-muted)] tabular-nums">
                当前剧幕 · EP {String(currentPair.episode.id).padStart(2, '0')} · {currentPair.act.label}
              </div>
              <div
                className="text-sm font-semibold text-[var(--ink-primary)] truncate"
                title={`${currentPair.episode.title} · ${currentPair.episode.titleCn}`}
              >
                {currentPair.episode.title} · {currentPair.episode.titleCn}
              </div>
            </div>
            <span className="lg:hidden inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[var(--surface-card)] border border-[var(--border-hairline)] text-xs font-medium text-[var(--ink-secondary)] shrink-0">
              <span>选集目录</span>
              <ChevronDown
                className="w-3.5 h-3.5 stroke-[1.75] transition-transform duration-200 group-open:rotate-180"
                aria-hidden="true"
              />
            </span>
          </summary>
          <div className="p-3.5 border-b border-[var(--border-hairline)] bg-[var(--surface-inset)]/30 space-y-2">
            <div className="relative">
              <Search
                className="w-4 h-4 stroke-[1.75] text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="跨全剧 26 集搜英文词组或中文..."
                className="w-full pl-9 pr-8 py-2 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] text-xs sm:text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--brand-primary)]"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="清空搜索"
                  title="清空搜索"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                >
                  <X className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {searchQuery.trim() ? (
            <div className="divide-y divide-[var(--border-hairline)] max-h-[560px] overflow-y-auto">
              <div className="px-3.5 py-2 text-xs font-medium text-[var(--ink-muted)] bg-[var(--surface-inset)]/40 tabular-nums">
                找到 {searchHits.length} 条匹配台词（点击跳至该句播放）
              </div>
              {searchHits.map((hit, idx) => (
                <button
                  key={`${hit.actId}_${hit.lineIndex}_${idx}`}
                  type="button"
                  onClick={() => handleSelectAct(hit.actId, hit.lineIndex, true)}
                  className="w-full p-3.5 text-left hover:bg-[var(--surface-inset)] space-y-1 transition"
                >
                  <div className="text-xs font-mono font-medium text-[var(--brand-text)]">
                    Ep {String(hit.episodeId).padStart(2, '0')} · {hit.actLabel} · {hit.episodeTitleCn}
                  </div>
                  <div className="font-editorial-serif text-base leading-[1.65] text-[var(--ink-primary)]">
                    <LookupText text={hit.line.en} />
                  </div>
                  <div className="text-xs text-[var(--ink-secondary)] truncate" title={hit.line.cn}>
                    {hit.line.cn}
                  </div>
                </button>
              ))}
              {searchHits.length === 0 && (
                <div className="p-8 text-center text-xs text-[var(--ink-muted)]">未找到匹配的台词</div>
              )}
            </div>
          ) : (
            <div className="divide-y divide-[var(--border-hairline)] max-h-[calc(100vh-18rem)] min-h-[420px] overflow-y-auto">
              {manifest.episodes.map((ep) => {
                const isEpSelected = ep.id === currentPair.episode.id;
                const epDoneCount = ep.acts.filter((a) => completedSet.has(a.actId)).length;
                return (
                  <div
                    key={ep.id}
                    className={`p-3.5 space-y-2 transition ${
                      isEpSelected ? 'bg-[var(--brand-subtle)]/55' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-mono font-medium text-[var(--ink-muted)] tabular-nums">
                          EPISODE {String(ep.id).padStart(2, '0')} · {epDoneCount}/3 幕
                        </div>
                        <div
                          className="text-sm font-medium text-[var(--ink-primary)] truncate"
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
                            data-fausa-act={act.actId}
                            onClick={() => handleSelectAct(act.actId, 0, false)}
                            className={`min-h-[38px] px-2.5 py-1.5 rounded-[10px] border text-xs font-medium inline-flex items-center justify-center gap-1 transition-colors ${
                              isActCurrent
                                ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-[var(--brand-on-primary)]'
                                : done
                                  ? 'border-[var(--border-hairline)] bg-[var(--surface-inset)] text-[var(--ink-primary)]'
                                  : 'border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-secondary)] hover:bg-[var(--surface-inset)] hover:text-[var(--ink-primary)]'
                            }`}
                          >
                            {done && !isActCurrent && (
                              <Check
                                className="w-3 h-3 stroke-[1.75] text-[var(--status-success)] shrink-0"
                                aria-hidden="true"
                              />
                            )}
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
        </details>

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
