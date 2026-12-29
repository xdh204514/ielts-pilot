import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowRight, CheckCircle2, ChevronDown, ChevronUp, Volume2, X } from 'lucide-react';
import { lazyWithRetry } from '../../app/lazyWithRetry';
import { LookupText } from '../../components/LookupText';
import {
  addOrGetFsrsCard,
  buildClozePattern,
  db,
  enrollUnitToFsrs,
  loadV8GeneralChunks,
} from '../../db/db';
import { playPronunciation } from '../../engine/audioEngine';
import {
  formatUnifiedTopicLabel,
  UNIFIED_TOPIC_LIST,
  type UnifiedTopicTag,
} from '../../engine/semanticTokens';
import type {
  GeneralChunkGroupId,
  GeneralChunkItem,
  TargetLevelV8,
  V8GeneralChunksPack,
} from '../../types/v8';

const ParaphraseReflexView = lazyWithRetry(() =>
  import('../../modules/ParaphraseReflexView').then((m) => ({ default: m.ParaphraseReflexView }))
);

export type CollocationsStudioMode = 'general' | 'collocations' | 'paraphrase';

export interface CollocationsPanelProps {
  initialMode?: CollocationsStudioMode;
  pureEnglishMode?: boolean;
  hideParaphraseTab?: boolean;
  targetLevel?: TargetLevelV8;
  /** Optional pre-injected pack (used by unit tests) */
  initialGeneralChunksPack?: V8GeneralChunksPack;
  onGoDeck?: () => void;
  onNotify: (msg: string) => void;
}

const GENERAL_LEVELS = ['all', 'A2', 'B1', 'B2'] as const;
type GeneralLevelFilter = (typeof GENERAL_LEVELS)[number];

/**
 * V8.4c Independent Focused Studio: General Chunks, Academic Collocations & Paraphrase Reflex.
 * - Segmented switch: 「日常通用词块」 | 「学术与写作搭配」 | 「英英同义替换」
 * - Defaults to `general` when `pureEnglishMode` or `targetLevel === 'rehab_55'`.
 * - Enrolls general chunks into FSRS with explicit `frontClozeSentence` (zero spoiler before flip).
 * - Dynamically computes all counts from live pack / IndexedDB data.
 */
export const CollocationsPanel: React.FC<CollocationsPanelProps> = ({
  initialMode,
  pureEnglishMode = false,
  hideParaphraseTab = false,
  targetLevel,
  initialGeneralChunksPack,
  onGoDeck,
  onNotify,
}) => {
  const defaultMode: CollocationsStudioMode =
    initialMode ??
    (pureEnglishMode || targetLevel === 'rehab_55' ? 'general' : 'collocations');

  const [mode, setMode] = useState<CollocationsStudioMode>(defaultMode);
  const [generalPack, setGeneralPack] = useState<V8GeneralChunksPack | null>(
    initialGeneralChunksPack ?? null
  );
  const [generalLoading, setGeneralLoading] = useState(!initialGeneralChunksPack);
  const [generalGroupFilter, setGeneralGroupFilter] = useState<'all' | GeneralChunkGroupId>('all');
  const [generalLevelFilter, setGeneralLevelFilter] = useState<GeneralLevelFilter>('all');

  const [topicFilter, setTopicFilter] = useState<'all' | UnifiedTopicTag>('all');
  const [expandedChapterId, setExpandedChapterId] = useState<string | null>(null);
  const [recentEnrollBanner, setRecentEnrollBanner] = useState<{
    message: string;
    added: number;
  } | null>(null);

  useEffect(() => {
    if (initialMode) {
      setMode(initialMode);
    }
  }, [initialMode]);

  useEffect(() => {
    if (initialGeneralChunksPack) {
      setGeneralPack(initialGeneralChunksPack);
      setGeneralLoading(false);
      return;
    }
    let alive = true;
    void loadV8GeneralChunks()
      .then((p) => {
        if (alive) setGeneralPack(p);
      })
      .finally(() => {
        if (alive) setGeneralLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [initialGeneralChunksPack]);

  useEffect(() => {
    if (pureEnglishMode && topicFilter === 'data_process') {
      setTopicFilter('all');
    }
  }, [pureEnglishMode, topicFilter]);

  const rawCollocChapters =
    useLiveQuery(() => db.chapterMeta.where('tier').equals('collocation').toArray(), []) ?? [];
  const allCollocItems = useLiveQuery(() => db.collocationItems.toArray(), []) ?? [];
  const enrolledCollocCards =
    useLiveQuery(() => db.fsrsCards.where('cardType').equals('colloc').toArray(), []) ?? [];

  // V9 L2 Isolation: pure IELTS Task 1 chart collocations (`wcolloc_d01` / `examScope === 'ielts'`)
  // are permanently sunk into L3-IELTS Writing (`BenchmarkArenaHub`), never shown in L2 Foundation!
  const visibleChapters = useMemo(() => {
    return rawCollocChapters.filter((c) => c.chapterId !== 'wcolloc_d01' && c.examScope !== 'ielts');
  }, [rawCollocChapters]);

  const totalVisibleCollocCount = useMemo(
    () => visibleChapters.reduce((sum, c) => sum + c.itemCount, 0),
    [visibleChapters]
  );

  const visibleTopicChips = useMemo(
    () => UNIFIED_TOPIC_LIST.filter((t) => t !== 'data_process'),
    []
  );

  const filteredChapters = useMemo(() => {
    if (topicFilter === 'all') return visibleChapters;
    return visibleChapters.filter((c) => c.topicTag === topicFilter);
  }, [visibleChapters, topicFilter]);

  const enrolledCollocItemIds = useMemo(
    () => new Set(enrolledCollocCards.map((c) => c.itemId)),
    [enrolledCollocCards]
  );

  const chapterEnrolledCount = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of allCollocItems) {
      if (enrolledCollocItemIds.has(item.itemId)) {
        map.set(item.chapterId, (map.get(item.chapterId) || 0) + 1);
      }
    }
    return map;
  }, [allCollocItems, enrolledCollocItemIds]);

  const collocItemsByChapter = useMemo(() => {
    const map = new Map<string, typeof allCollocItems>();
    for (const item of allCollocItems) {
      const list = map.get(item.chapterId);
      if (list) list.push(item);
      else map.set(item.chapterId, [item]);
    }
    return map;
  }, [allCollocItems]);

  const generalGroupTitleMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const g of generalPack?.groups ?? []) {
      map.set(g.groupId, g.title);
    }
    return map;
  }, [generalPack]);

  const filteredGeneralChunks = useMemo(() => {
    const items = generalPack?.items ?? [];
    return items.filter((ch) => {
      if (generalGroupFilter !== 'all' && ch.groupId !== generalGroupFilter) return false;
      if (generalLevelFilter !== 'all' && ch.level !== generalLevelFilter) return false;
      return true;
    });
  }, [generalPack, generalGroupFilter, generalLevelFilter]);

  const enrolledGeneralCount = useMemo(() => {
    const items = generalPack?.items ?? [];
    return items.filter((ch) => enrolledCollocItemIds.has(`gchunk:${ch.chunkId}`)).length;
  }, [generalPack, enrolledCollocItemIds]);

  const enrollGeneralChunk = async (ch: GeneralChunkItem) => {
    const groupTitle = generalGroupTitleMap.get(ch.groupId) || '日常通用词块';
    const res = await addOrGetFsrsCard({
      itemId: `gchunk:${ch.chunkId}`,
      source: `日常通用词块 · ${groupTitle}`,
      cardType: 'colloc',
      snapshot: {
        word: ch.phrase,
        cardKind: 'writing_collocation',
        prompt: ch.zh,
        answers: [ch.phrase],
        clozePattern: buildClozePattern(ch.phrase),
        contextSentence: ch.exampleEn,
        frontClozeSentence: ch.clozeSentence,
        detail: `${ch.patternNote}｜${ch.exampleZh}`,
      },
    });
    return res.created;
  };

  const handleBatchEnrollGeneral = async (chunks: GeneralChunkItem[], limit = 20) => {
    const unenrolled = chunks.filter((ch) => !enrolledCollocItemIds.has(`gchunk:${ch.chunkId}`));
    const batch = unenrolled.slice(0, limit);
    let added = 0;
    for (const ch of batch) {
      const created = await enrollGeneralChunk(ch);
      if (created) added += 1;
    }
    const label =
      generalGroupFilter === 'all'
        ? '日常通用词块'
        : generalGroupTitleMap.get(generalGroupFilter) || '日常通用词块';
    const msg =
      added > 0
        ? `已加入 ${added} 组「${label}」到复习本（翻面前自动遮罩防透题）！`
        : '当前筛选下的词块已全部在复习本中。';
    setRecentEnrollBanner({ message: msg, added });
    onNotify(msg);
  };

  const generalTotalCount = generalPack?.items.length ?? 0;

  return (
    <div data-collocations-studio="true" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap rounded-xl bg-slate-100 dark:bg-slate-800 p-1 text-xs font-bold gap-0.5">
          <button
            type="button"
            data-colloc-mode="general"
            onClick={() => setMode('general')}
            className={`px-3 py-1.5 rounded-lg transition ${
              mode === 'general'
                ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs'
                : 'text-slate-500'
            }`}
          >
            日常通用词块{generalTotalCount > 0 ? `（${generalTotalCount} 组）` : ''}
          </button>
          <button
            type="button"
            data-colloc-mode="collocations"
            onClick={() => setMode('collocations')}
            className={`px-3 py-1.5 rounded-lg transition ${
              mode === 'collocations'
                ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs'
                : 'text-slate-500'
            }`}
          >
            学术与写作搭配（{totalVisibleCollocCount} 组）
          </button>
          {!hideParaphraseTab && (
            <button
              type="button"
              data-colloc-mode="paraphrase"
              onClick={() => setMode('paraphrase')}
              className={`px-3 py-1.5 rounded-lg transition ${
                mode === 'paraphrase'
                  ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs'
                  : 'text-slate-500'
              }`}
            >
              英英同义替换
            </button>
          )}
        </div>

        {onGoDeck && (
          <button
            type="button"
            onClick={onGoDeck}
            className="px-2.5 py-1 rounded-full bg-emerald-600/10 hover:bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 text-xs font-bold inline-flex items-center gap-1 transition"
          >
            <span>搭配复习本（{enrolledCollocCards.length} 张）</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        )}
      </div>

      {recentEnrollBanner && (
        <div
          data-enroll-feedback-banner="true"
          className="px-4 py-3 rounded-2xl border border-emerald-500/35 bg-emerald-50/80 dark:bg-emerald-950/25 flex flex-wrap items-center justify-between gap-3 text-xs animate-fade-up"
        >
          <div className="flex items-center gap-2 text-emerald-900 dark:text-emerald-200 font-bold">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{recentEnrollBanner.message}</span>
          </div>
          <div className="flex items-center gap-2">
            {onGoDeck && (
              <button
                type="button"
                onClick={onGoDeck}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold inline-flex items-center gap-1 transition"
              >
                <span>去复习本开背</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              aria-label="关闭提示"
              onClick={() => setRecentEnrollBanner(null)}
              className="p-1 text-emerald-700/70 hover:text-emerald-900 dark:text-emerald-300/70"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Mode-aware compact filter bar */}
      {mode === 'general' ? (
        <div
          data-general-chunks-filter="true"
          className="flex flex-wrap items-center justify-between gap-2 text-xs"
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-slate-500 font-bold mr-0.5">功能分组：</span>
            <button
              type="button"
              data-gchunk-group="all"
              onClick={() => setGeneralGroupFilter('all')}
              className={`px-2.5 py-1 rounded-full font-bold transition ${
                generalGroupFilter === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              全部（{generalTotalCount}）
            </button>
            {(generalPack?.groups ?? []).map((g) => {
              const cnt = (generalPack?.items ?? []).filter((it) => it.groupId === g.groupId).length;
              return (
                <button
                  key={g.groupId}
                  type="button"
                  data-gchunk-group={g.groupId}
                  onClick={() => setGeneralGroupFilter(g.groupId)}
                  className={`px-2.5 py-1 rounded-full font-bold transition ${
                    generalGroupFilter === g.groupId
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {g.title}（{cnt}）
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-slate-500 font-bold">难度：</span>
            {GENERAL_LEVELS.map((lvl) => (
              <button
                key={lvl}
                type="button"
                data-gchunk-level={lvl}
                onClick={() => setGeneralLevelFilter(lvl)}
                className={`px-2 py-1 rounded-lg font-mono font-bold transition ${
                  generalLevelFilter === lvl
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {lvl === 'all' ? '全部' : lvl}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div
          data-vocab-topic-filter="true"
          className="flex flex-wrap items-center gap-1.5 text-xs"
        >
          <span className="text-slate-500 font-bold mr-1">主题筛选：</span>
          <button
            type="button"
            onClick={() => setTopicFilter('all')}
            className={`px-2.5 py-1 rounded-full font-bold transition ${
              topicFilter === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            全部主题
          </button>
          {visibleTopicChips.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setTopicFilter(tag)}
              className={`px-2.5 py-1 rounded-full font-bold transition ${
                topicFilter === tag
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {formatUnifiedTopicLabel(tag)}
            </button>
          ))}
        </div>
      )}

      {mode === 'general' ? (
        <div data-general-chunks-panel="true" className="space-y-3">
          {generalLoading ? (
            <div className="p-8 text-center text-xs text-slate-500">正在加载日常通用词块库...</div>
          ) : !generalPack ? (
            <div className="p-6 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-xs text-slate-500">
              日常通用词块包暂不可用，请刷新页面重试。
            </div>
          ) : (
            <>
              <div className="p-3.5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="space-y-0.5 text-slate-600 dark:text-slate-300">
                  <div className="font-bold text-slate-900 dark:text-white">
                    当前显示 {filteredGeneralChunks.length} 组 · 通用词块已收录 {enrolledGeneralCount} / {generalTotalCount}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    每条词块均附带母语级例句与显式防透题挖空；加入复习本后，翻面前仅展示遮罩语境句，翻面后再核对完整原句。
                  </div>
                </div>
                <button
                  type="button"
                  data-gchunk-batch-enroll="true"
                  disabled={filteredGeneralChunks.length === 0}
                  onClick={() => void handleBatchEnrollGeneral(filteredGeneralChunks, 20)}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white font-extrabold shrink-0 transition"
                >
                  当前筛选 +20 加入复习
                </button>
              </div>

              {filteredGeneralChunks.length === 0 ? (
                <div className="p-8 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-xs text-slate-500">
                  当前筛选条件下暂无词块，请切换分组或难度查看。
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {filteredGeneralChunks.map((ch) => {
                    const already = enrolledCollocItemIds.has(`gchunk:${ch.chunkId}`);
                    const groupTitle = generalGroupTitleMap.get(ch.groupId) || '';
                    return (
                      <div
                        key={ch.chunkId}
                        data-gchunk-card={ch.chunkId}
                        className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2.5 text-xs flex flex-col justify-between"
                      >
                        <div className="space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 space-y-0.5">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="font-mono text-sm font-extrabold text-slate-900 dark:text-white">
                                  {ch.phrase}
                                </span>
                                <span className="px-1.5 py-0.5 rounded-md bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 font-mono text-[10px] font-bold">
                                  {ch.level}
                                </span>
                                {groupTitle && (
                                  <span className="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[10px] font-semibold">
                                    {groupTitle}
                                  </span>
                                )}
                              </div>
                              <div className="font-bold text-slate-700 dark:text-slate-200">{ch.zh}</div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                title="朗读词块"
                                onClick={() => playPronunciation({ text: ch.phrase.replace(/\.\.\.|sb|sth/gi, ''), rate: 0.96 })}
                                className="p-1.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-600 hover:text-blue-600"
                              >
                                <Volume2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                data-gchunk-enroll-btn={ch.chunkId}
                                disabled={already}
                                onClick={async () => {
                                  await enrollGeneralChunk(ch);
                                  onNotify(`已收录词块「${ch.phrase}」到复习本！`);
                                }}
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                                  already
                                    ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                                    : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                }`}
                              >
                                {already ? '✓ 已收' : '+ 收录'}
                              </button>
                            </div>
                          </div>

                          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 space-y-1">
                            <div className="flex items-start justify-between gap-2">
                              <div className="font-serif text-[13px] text-slate-800 dark:text-slate-100 leading-relaxed min-w-0">
                                <LookupText text={ch.exampleEn} />
                              </div>
                              <button
                                type="button"
                                title="朗读例句"
                                onClick={() => playPronunciation({ text: ch.exampleEn, rate: 0.96 })}
                                className="p-1 rounded-md text-slate-400 hover:text-blue-600 shrink-0"
                              >
                                <Volume2 className="w-3 h-3" />
                              </button>
                            </div>
                            <div className="text-[11px] text-slate-500">{ch.exampleZh}</div>
                          </div>
                        </div>

                        <div className="text-[11px] text-amber-800 dark:text-amber-300 bg-amber-500/8 px-2.5 py-1.5 rounded-lg leading-relaxed">
                          💡 {ch.patternNote}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      ) : mode === 'paraphrase' ? (
        <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">加载同义替换库...</div>}>
          <ParaphraseReflexView
            topicFilter={topicFilter === 'all' ? undefined : topicFilter}
            onNotify={onNotify}
          />
        </Suspense>
      ) : (
        <div className="space-y-3">
          <div className="text-[11px] text-slate-500 px-0.5">
            高频动宾短语与主题搭配（可直接嵌进句子使用，如{' '}
            <span className="font-mono">Governments should curb greenhouse gas emissions.</span>
            ）· 支持按主题筛选、展开预览中文与发音，或批量加入复习本。
            {pureEnglishMode && (
              <span className="ml-1.5 text-emerald-700 dark:text-emerald-300 font-semibold">
                （当前已开启纯英语模式，已自动隐藏考试专属图表趋势搭配章）
              </span>
            )}
          </div>

          {filteredChapters.length === 0 ? (
            <div className="p-8 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-xs text-slate-500">
              当前主题「{formatUnifiedTopicLabel(topicFilter)}」暂无独立短语章（可切回全部主题查看全部{' '}
              {totalVisibleCollocCount} 组短语搭配）。
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredChapters.map((c) => {
                const enrolledCnt = chapterEnrolledCount.get(c.chapterId) || 0;
                const isExpanded = expandedChapterId === c.chapterId;
                const chapterPhrases = collocItemsByChapter.get(c.chapterId) || [];
                return (
                  <div
                    key={c.chapterId}
                    data-colloc-chapter={c.chapterId}
                    className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3 text-xs"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div className="font-extrabold text-slate-900 dark:text-white truncate" title={c.title}>
                          {c.title}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 text-slate-500">
                          <span>本主题 {c.itemCount} 组短语搭配</span>
                          {enrolledCnt > 0 && (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 font-mono font-bold text-[11px]">
                              已加入复习 {enrolledCnt}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedChapterId((prev) =>
                              prev === c.chapterId ? null : c.chapterId
                            )
                          }
                          className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-emerald-500 text-slate-600 dark:text-slate-300 font-bold inline-flex items-center gap-1"
                        >
                          <span>{isExpanded ? '收起' : '预览'}</span>
                          {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                        </button>
                        <button
                          type="button"
                          title="将该主题短语搭配批量加入复习本，按遗忘曲线安排复习"
                          onClick={async () => {
                            const added = await enrollUnitToFsrs('collocation', c.chapterId, 20);
                            const msg =
                              added > 0
                                ? `已加入 ${added} 组「${c.title.split('（')[0]}」短语搭配到复习本！`
                                : '该主题首批短语搭配已全部在复习本中。';
                            setRecentEnrollBanner({ message: msg, added });
                            onNotify(msg);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                        >
                          +20 加入复习
                        </button>
                      </div>
                    </div>

                    {isExpanded && chapterPhrases.length > 0 && (
                      <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 space-y-2 max-h-80 overflow-y-auto">
                        {chapterPhrases.map((it) => {
                          const already = enrolledCollocItemIds.has(it.itemId);
                          return (
                            <div
                              key={it.itemId}
                              data-academic-colloc-item={it.itemId}
                              className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 space-y-1.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="min-w-0 space-y-0.5">
                                  <div className="font-mono font-bold text-slate-900 dark:text-white leading-snug">
                                    {it.phrase}
                                  </div>
                                  <div className="text-[11px] text-slate-500">{it.zh}</div>
                                </div>
                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    type="button"
                                    title="朗读短语"
                                    onClick={() => playPronunciation({ text: it.phrase, rate: 0.96 })}
                                    className="p-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 hover:text-blue-600"
                                  >
                                    <Volume2 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={already}
                                    onClick={async () => {
                                      await addOrGetFsrsCard({
                                        itemId: it.itemId,
                                        source: c.title,
                                        cardType: 'colloc',
                                        snapshot: {
                                          word: it.phrase,
                                          cardKind: 'writing_collocation',
                                          prompt: it.zh,
                                          answers: [it.phrase],
                                          clozePattern: buildClozePattern(it.phrase),
                                          contextSentence: it.exampleEn,
                                          frontClozeSentence: it.clozeSentence,
                                          topicTag: it.topicTag,
                                          detail: it.exampleZh ? `${c.title}｜${it.exampleZh}` : c.title,
                                        },
                                      });
                                      onNotify(`已收录短语「${it.phrase}」连同双语例句到复习本！`);
                                    }}
                                    className={`px-2 py-1 rounded-lg text-[11px] font-bold ${
                                      already
                                        ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                                        : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                    }`}
                                  >
                                    {already ? '✓ 已收' : '+ 收录'}
                                  </button>
                                </div>
                              </div>
                              {it.exampleEn && (
                                <div
                                  data-academic-colloc-example={it.itemId}
                                  className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 space-y-0.5"
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="font-serif text-xs text-slate-800 dark:text-slate-100 leading-relaxed min-w-0">
                                      <LookupText text={it.exampleEn} />
                                    </div>
                                    <button
                                      type="button"
                                      title="朗读例句"
                                      onClick={() => playPronunciation({ text: it.exampleEn!, rate: 0.96 })}
                                      className="p-1 rounded text-slate-400 hover:text-blue-600 shrink-0"
                                    >
                                      <Volume2 className="w-3 h-3" />
                                    </button>
                                  </div>
                                  {it.exampleZh && (
                                    <div className="text-[11px] text-slate-500">{it.exampleZh}</div>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
