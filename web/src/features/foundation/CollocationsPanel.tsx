import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowRight, CheckCircle2, ChevronDown, ChevronUp, Volume2, X } from 'lucide-react';
import { lazyWithRetry } from '../../app/lazyWithRetry';
import { addOrGetFsrsCard, buildClozePattern, db, enrollUnitToFsrs } from '../../db/db';
import { playPronunciation } from '../../engine/audioEngine';
import {
  formatUnifiedTopicLabel,
  UNIFIED_TOPIC_LIST,
  type UnifiedTopicTag,
} from '../../engine/semanticTokens';

const ParaphraseReflexView = lazyWithRetry(() =>
  import('../../modules/ParaphraseReflexView').then((m) => ({ default: m.ParaphraseReflexView }))
);

export interface CollocationsPanelProps {
  initialMode?: 'collocations' | 'paraphrase';
  pureEnglishMode?: boolean;
  onGoDeck?: () => void;
  onNotify: (msg: string) => void;
}

/**
 * V8.4a Independent Focused Studio: Collocations & Paraphrase Reflex (`collocations`).
 * - Respects `pureEnglishMode`: hides `examScope === 'ielts'` chapters (e.g. `wcolloc_d01` Task 1 charts) by default.
 * - Dynamically computes counts from IndexedDB (zero hardcoded `304`).
 */
export const CollocationsPanel: React.FC<CollocationsPanelProps> = ({
  initialMode = 'collocations',
  pureEnglishMode = false,
  onGoDeck,
  onNotify,
}) => {
  const [mode, setMode] = useState<'collocations' | 'paraphrase'>(initialMode);
  const [topicFilter, setTopicFilter] = useState<'all' | UnifiedTopicTag>('all');
  const [expandedChapterId, setExpandedChapterId] = useState<string | null>(null);
  const [recentEnrollBanner, setRecentEnrollBanner] = useState<{
    message: string;
    added: number;
  } | null>(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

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

  const visibleChapters = useMemo(() => {
    return rawCollocChapters.filter((c) => {
      if (pureEnglishMode && c.examScope === 'ielts') return false;
      return true;
    });
  }, [rawCollocChapters, pureEnglishMode]);

  const totalVisibleCollocCount = useMemo(
    () => visibleChapters.reduce((sum, c) => sum + c.itemCount, 0),
    [visibleChapters]
  );

  const visibleTopicChips = useMemo(
    () =>
      pureEnglishMode
        ? UNIFIED_TOPIC_LIST.filter((t) => t !== 'data_process')
        : UNIFIED_TOPIC_LIST,
    [pureEnglishMode]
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

  return (
    <div data-collocations-studio="true" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 text-xs font-bold gap-0.5">
          <button
            type="button"
            onClick={() => setMode('collocations')}
            className={`px-3.5 py-1.5 rounded-lg transition ${
              mode === 'collocations'
                ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs'
                : 'text-slate-500'
            }`}
          >
            短语搭配（{totalVisibleCollocCount} 组）
          </button>
          <button
            type="button"
            onClick={() => setMode('paraphrase')}
            className={`px-3.5 py-1.5 rounded-lg transition ${
              mode === 'paraphrase'
                ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs'
                : 'text-slate-500'
            }`}
          >
            英英同义替换
          </button>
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

      {/* Unified Topic Filter Bar */}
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

      {mode === 'paraphrase' ? (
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
                      <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 space-y-1.5 max-h-64 overflow-y-auto">
                        {chapterPhrases.map((it) => {
                          const already = enrolledCollocItemIds.has(it.itemId);
                          return (
                            <div
                              key={it.itemId}
                              className="p-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-2"
                            >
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
                                        topicTag: it.topicTag,
                                        detail: c.title,
                                      },
                                    });
                                    onNotify(`已收录短语「${it.phrase}」到复习本！`);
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
