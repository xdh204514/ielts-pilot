import React, { useEffect, useMemo, useState } from 'react';
import { Check, ChevronDown, ChevronUp } from 'lucide-react';
import { LocalGrammarHintsPanel } from '../../components/LocalGrammarHintsPanel';
import { updateCardMySentence } from '../../db/db';
import {
  formatUnifiedTopicLabel,
  UNIFIED_TOPIC_LIST,
} from '../../engine/semanticTokens';
import {
  classifyVocabRowStatus,
  formatNextDueLabel,
  type DeckCardTypeFilter,
} from '../vocab/vocabCatalogHelpers';
import type { FsrsCardRecord } from '../../types/pack';
import type { FsrsCardTypeV8 } from '../../types/v8';

export const DECK_PAGE_SIZE = 40;

export const CARD_TYPE_LABELS: Record<FsrsCardTypeV8, string> = {
  vocab: '核心词',
  spell: '听力拼写',
  colloc: '固定搭配',
  root: '词根家族',
  rule: '语法与拼写要点',
  sentence: '长难句',
};

export interface FsrsDeckExplorerProps {
  allCards: FsrsCardRecord[];
  nowCutoff: number;
  initialTypeFilter?: DeckCardTypeFilter;
  onNotify: (msg: string) => void;
}

export const FsrsDeckExplorer: React.FC<FsrsDeckExplorerProps> = ({
  allCards,
  nowCutoff,
  initialTypeFilter,
  onNotify,
}) => {
  const [typeFilter, setTypeFilter] = useState<DeckCardTypeFilter>(initialTypeFilter || 'all');
  const [topicFilter, setTopicFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState<number>(DECK_PAGE_SIZE);
  const [expandedDeckCardId, setExpandedDeckCardId] = useState<string | null>(null);
  const [deckSentenceDraft, setDeckSentenceDraft] = useState('');
  const [savingDeckSentence, setSavingDeckSentence] = useState(false);

  useEffect(() => {
    if (initialTypeFilter) setTypeFilter(initialTypeFilter);
  }, [initialTypeFilter]);

  useEffect(() => {
    setVisibleCount(DECK_PAGE_SIZE);
  }, [searchQuery, topicFilter, typeFilter]);

  const matchingCards = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allCards
      .filter((c) => typeFilter === 'all' || c.cardType === typeFilter)
      .filter((c) => topicFilter === 'all' || c.snapshot.topicTag === topicFilter)
      .filter((c) => {
        if (!q) return true;
        return (
          c.snapshot.word.toLowerCase().includes(q) ||
          c.snapshot.prompt.toLowerCase().includes(q) ||
          (c.snapshot.answers[0] || '').toLowerCase().includes(q) ||
          (c.snapshot.zhHint || '').toLowerCase().includes(q) ||
          (c.snapshot.detail || '').toLowerCase().includes(q) ||
          (c.snapshot.topicTag || '').toLowerCase().includes(q)
        );
      });
  }, [allCards, searchQuery, topicFilter, typeFilter]);

  const pagedCards = useMemo(
    () => matchingCards.slice(0, visibleCount),
    [matchingCards, visibleCount]
  );

  const hasMore = visibleCount < matchingCards.length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5 text-xs">
          {(['all', 'vocab', 'spell', 'colloc', 'root', 'rule', 'sentence'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-1.5 rounded-xl font-bold transition ${
                typeFilter === t
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {t === 'all' ? '全部已入库' : CARD_TYPE_LABELS[t]}
            </button>
          ))}
        </div>
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="搜索已入库卡片、中文或主题..."
          className="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs w-full sm:w-64"
        />
      </div>

      <div data-deck-topic-filter="true" className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-slate-500 font-bold mr-0.5">主题：</span>
          <button
            type="button"
            onClick={() => setTopicFilter('all')}
            className={`px-2.5 py-1 rounded-full font-bold transition ${
              topicFilter === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            全部主题
          </button>
          {UNIFIED_TOPIC_LIST.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setTopicFilter(tag)}
              className={`px-2.5 py-1 rounded-full font-bold transition ${
                topicFilter === tag
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {formatUnifiedTopicLabel(tag)}
            </button>
          ))}
        </div>

        {matchingCards.length > 0 && (
          <span
            data-deck-pagination="true"
            className="font-mono text-[11px] text-slate-500 dark:text-slate-400 shrink-0"
          >
            已显示 {pagedCards.length} / {matchingCards.length} 张
          </span>
        )}
      </div>

      {matchingCards.length === 0 ? (
        <div className="p-8 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-xs text-slate-500">
          当前筛选下没有已收录卡片。去「英语基础 → 词汇与词块工坊」挑选并加入复习本。
        </div>
      ) : (
        <>
          <div data-deck-card-grid="true" className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {pagedCards.map((c) => {
              const st = classifyVocabRowStatus(c);
              const isExpanded = expandedDeckCardId === c.cardId;
              const encounterCount = c.snapshot.encounters?.length || 0;
              return (
                <div
                  key={c.cardId}
                  data-deck-card-row={c.cardId}
                  className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2.5 text-xs"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className="font-extrabold text-sm text-slate-900 dark:text-white truncate"
                          title={c.snapshot.word}
                        >
                          {c.snapshot.word}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-500">
                          {CARD_TYPE_LABELS[c.cardType]}
                        </span>
                        {c.snapshot.topicTag && (
                          <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-[10px] font-semibold">
                            {formatUnifiedTopicLabel(c.snapshot.topicTag)}
                          </span>
                        )}
                        {encounterCount > 0 && (
                          <span className="px-1.5 py-0.5 rounded bg-blue-600/10 text-blue-700 dark:text-blue-300 text-[10px] font-semibold">
                            🛂 {encounterCount} 语境
                          </span>
                        )}
                        {c.snapshot.mySentence && (
                          <span className="px-1.5 py-0.5 rounded bg-emerald-600/10 text-emerald-700 dark:text-emerald-300 text-[10px] font-semibold">
                            ✍️ 已造句
                          </span>
                        )}
                      </div>
                      <div
                        className="text-slate-600 dark:text-slate-300 line-clamp-1"
                        title={
                          c.snapshot.prompt.trim().toLowerCase() === c.snapshot.word.trim().toLowerCase()
                            ? c.snapshot.zhHint || c.snapshot.answers[0] || c.snapshot.detail || c.snapshot.prompt
                            : c.snapshot.prompt
                        }
                      >
                        {c.snapshot.prompt.trim().toLowerCase() === c.snapshot.word.trim().toLowerCase()
                          ? c.snapshot.zhHint || c.snapshot.answers[0] || c.snapshot.detail || c.snapshot.prompt
                          : c.snapshot.prompt}
                      </div>
                    </div>
                    <div className="shrink-0 text-right space-y-1">
                      <span
                        className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          st === 'mastered'
                            ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                            : 'bg-blue-600/10 text-blue-700 dark:text-blue-300'
                        }`}
                      >
                        {st === 'mastered' && <Check className="w-3 h-3" />}
                        {st === 'mastered'
                          ? `已稳固 (${Math.round(c.stability)}d)`
                          : `复习中 (S=${Math.round(c.stability)}d)`}
                      </span>
                      <div className="text-[10px] text-slate-400">
                        {c.due <= nowCutoff ? '今日到期' : formatNextDueLabel(c.due, nowCutoff)}
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        if (isExpanded) {
                          setExpandedDeckCardId(null);
                        } else {
                          setExpandedDeckCardId(c.cardId);
                          setDeckSentenceDraft(c.snapshot.mySentence || '');
                        }
                      }}
                      className="text-[11px] font-bold text-blue-600 dark:text-blue-400 inline-flex items-center gap-1 hover:underline"
                    >
                      <span>{isExpanded ? '收起例句记录' : '例句记录 / 造句'}</span>
                      {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800 space-y-2.5">
                      {c.snapshot.encounters && c.snapshot.encounters.length > 0 ? (
                        <div className="space-y-1">
                          <div className="font-bold text-slate-600 dark:text-slate-300 text-[11px]">
                            🛂 偶遇语境（{c.snapshot.encounters.length} / 5）
                          </div>
                          {c.snapshot.encounters.map((enc, idx) => (
                            <div
                              key={`${enc.addedAt}_${idx}`}
                              className="p-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 text-[11px] text-slate-700 dark:text-slate-200"
                            >
                              <span className="font-semibold text-blue-600 dark:text-blue-400">
                                [{enc.sourceLabel}]
                              </span>{' '}
                              {enc.sentence}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-[11px] text-slate-400">
                          暂无跨模块偶遇原句记录。
                        </div>
                      )}

                      <div className="space-y-2">
                        <div className="font-bold text-slate-600 dark:text-slate-300 text-[11px]">
                          ✍️ 顺手造一句（可选）
                        </div>
                        <textarea
                          rows={2}
                          value={deckSentenceDraft}
                          onChange={(e) => setDeckSentenceDraft(e.target.value)}
                          placeholder={`用 "${c.snapshot.word}" 写一句你自己的英文例句...`}
                          className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                        />
                        <div className="flex justify-end">
                          <button
                            type="button"
                            disabled={savingDeckSentence}
                            onClick={async () => {
                              setSavingDeckSentence(true);
                              try {
                                await updateCardMySentence(c.cardId, deckSentenceDraft);
                                onNotify(`已更新「${c.snapshot.word}」的自造例句`);
                              } finally {
                                setSavingDeckSentence(false);
                              }
                            }}
                            className="px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] disabled:opacity-40"
                          >
                            {savingDeckSentence ? '保存中...' : '保存例句'}
                          </button>
                        </div>
                        <LocalGrammarHintsPanel
                          key={`deck_harper_${c.cardId}`}
                          text={deckSentenceDraft}
                          compact
                          buttonLabel="🔍 Harper 检查我的造句"
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {hasMore && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                data-deck-load-more="true"
                onClick={() => setVisibleCount((prev) => prev + DECK_PAGE_SIZE)}
                className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-blue-500 text-xs font-extrabold text-slate-700 dark:text-slate-200 transition"
              >
                加载更多（剩余 {matchingCards.length - visibleCount} 张，每页 +{DECK_PAGE_SIZE}）
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
