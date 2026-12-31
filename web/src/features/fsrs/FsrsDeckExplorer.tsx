import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Check, ChevronDown, ChevronUp, PenLine, RotateCcw, Search, X } from 'lucide-react';
import { navigateHash } from '../../app/Router';
import { HydraulicCollapse } from '../../components/FluidMotion';
import { LocalGrammarHintsPanel } from '../../components/LocalGrammarHintsPanel';
import { updateCardMySentence } from '../../db/db';
import {
  formatUnifiedTopicLabel,
  SEMANTIC_TOKENS,
  UNIFIED_TOPIC_LIST,
  type SemanticTokenSpec,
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

export function resolveDeckCardSemanticToken(
  card: Pick<FsrsCardRecord, 'cardType' | 'snapshot'>
): SemanticTokenSpec {
  if (card.cardType === 'colloc') return SEMANTIC_TOKENS.collocation;
  if (card.cardType === 'rule') return SEMANTIC_TOKENS.sentence_pattern;
  if (card.cardType === 'sentence') {
    return card.snapshot.cardKind === 'sentence_build'
      ? SEMANTIC_TOKENS.sentence_pattern
      : SEMANTIC_TOKENS.syntax_breakdown;
  }
  return SEMANTIC_TOKENS.core_word;
}

export interface FsrsDeckExplorerProps {
  allCards: FsrsCardRecord[];
  nowCutoff: number;
  initialTypeFilter?: DeckCardTypeFilter;
  onGoVocabLadder?: () => void;
  onNotify: (msg: string) => void;
}

export const FsrsDeckExplorer: React.FC<FsrsDeckExplorerProps> = ({
  allCards,
  nowCutoff,
  initialTypeFilter,
  onGoVocabLadder,
  onNotify,
}) => {
  const [typeFilter, setTypeFilter] = useState<DeckCardTypeFilter>(initialTypeFilter || 'all');
  const [topicFilter, setTopicFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState<number>(DECK_PAGE_SIZE);
  const [expandedDeckCardId, setExpandedDeckCardId] = useState<string | null>(null);
  const [draftsByCardId, setDraftsByCardId] = useState<Record<string, string>>({});
  const [savingCardId, setSavingCardId] = useState<string | null>(null);

  useEffect(() => {
    if (initialTypeFilter) setTypeFilter(initialTypeFilter);
  }, [initialTypeFilter]);

  useEffect(() => {
    setVisibleCount(DECK_PAGE_SIZE);
  }, [searchQuery, topicFilter, typeFilter]);

  const searchIndexByCardId = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of allCards) {
      map.set(
        c.cardId,
        [
          c.snapshot.word,
          c.snapshot.prompt,
          c.snapshot.answers[0] || '',
          c.snapshot.zhHint || '',
          c.snapshot.detail || '',
          c.snapshot.topicTag || '',
        ]
          .join('\n')
          .toLowerCase()
      );
    }
    return map;
  }, [allCards]);

  const matchingCards = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allCards
      .filter((c) => typeFilter === 'all' || c.cardType === typeFilter)
      .filter((c) => topicFilter === 'all' || c.snapshot.topicTag === topicFilter)
      .filter((c) => !q || (searchIndexByCardId.get(c.cardId)?.includes(q) ?? false));
  }, [allCards, searchIndexByCardId, searchQuery, topicFilter, typeFilter]);

  const pagedCards = useMemo(
    () => matchingCards.slice(0, visibleCount),
    [matchingCards, visibleCount]
  );

  const hasMore = visibleCount < matchingCards.length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap gap-1.5 text-xs">
          {(['all', 'vocab', 'spell', 'colloc', 'root', 'rule', 'sentence'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`px-2.5 py-1.5 rounded-md font-medium transition ${
                typeFilter === t
                  ? 'bg-[var(--brand-subtle)] text-[var(--brand-text)]'
                  : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {t === 'all' ? '全部已入库' : CARD_TYPE_LABELS[t]}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search
            className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && searchQuery) {
                e.preventDefault();
                e.stopPropagation();
                setSearchQuery('');
              }
            }}
            placeholder="搜索已入库卡片、中文或主题..."
            className="min-h-[40px] pl-8 pr-9 py-1.5 rounded-[10px] border border-[var(--border-hairline)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]/40 focus:border-[var(--brand-primary)] bg-[var(--surface-card)] text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] w-full [&::-webkit-search-cancel-button]:hidden"
          />
          {searchQuery.length > 0 && (
            <button
              type="button"
              aria-label="清空搜索"
              title="清空搜索 (Esc)"
              onClick={() => setSearchQuery('')}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-md text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-inset)] inline-flex items-center justify-center transition-colors"
            >
              <X className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <div data-deck-topic-filter="true" className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[var(--ink-muted)] font-medium mr-0.5">主题：</span>
          <button
            type="button"
            onClick={() => setTopicFilter('all')}
            className={`px-2.5 py-1 rounded-md font-medium transition ${
              topicFilter === 'all'
                ? 'bg-[var(--brand-subtle)] text-[var(--brand-text)]'
                : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            全部主题
          </button>
          {UNIFIED_TOPIC_LIST.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setTopicFilter(tag)}
              className={`px-2.5 py-1 rounded-md font-medium transition ${
                topicFilter === tag
                  ? 'bg-[var(--brand-subtle)] text-[var(--brand-text)]'
                  : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {formatUnifiedTopicLabel(tag)}
            </button>
          ))}
        </div>

        {matchingCards.length > 0 && (
          <span
            data-deck-pagination="true"
            className="font-mono text-xs tabular-nums text-[var(--ink-muted)] shrink-0"
          >
            已显示 {pagedCards.length} / {matchingCards.length} 张
          </span>
        )}
      </div>

      {matchingCards.length === 0 ? (
        <div className="surface-card rounded-2xl p-8 text-center space-y-3.5">
          <p className="text-sm text-[var(--ink-secondary)]">
            {allCards.length === 0
              ? '复习本中还没有已收录词卡。去词汇工坊快速筛词，或在阅读中双击查词一键入库。'
              : '当前搜索或筛选条件下没有匹配的已收录卡片。'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {allCards.length === 0 ? (
              <button
                type="button"
                onClick={() =>
                  onGoVocabLadder ? onGoVocabLadder() : navigateHash('#/foundation/vocab')
                }
                className="min-h-[44px] px-4 py-2.5 text-sm btn-editorial-primary inline-flex items-center gap-1.5"
              >
                <span>前往词汇与词块工坊</span>
                <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setTypeFilter('all');
                    setTopicFilter('all');
                  }}
                  className="min-h-[44px] px-4 py-2.5 text-sm btn-editorial-primary inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>清空搜索与筛选</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onGoVocabLadder ? onGoVocabLadder() : navigateHash('#/foundation/vocab')
                  }
                  className="min-h-[44px] px-4 py-2.5 text-sm btn-editorial-secondary inline-flex items-center gap-1.5"
                >
                  <span>前往词汇与词块工坊</span>
                  <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                </button>
              </>
            )}
          </div>
        </div>
      ) : (
        <>
          <div
            data-deck-card-grid="true"
            className="surface-card rounded-2xl divide-y divide-[var(--border-hairline)] overflow-hidden"
          >
            {pagedCards.map((c) => {
              const st = classifyVocabRowStatus(c);
              const isExpanded = expandedDeckCardId === c.cardId;
              const currentDraft = draftsByCardId[c.cardId] ?? (c.snapshot.mySentence || '');
              const isSavingDraft = savingCardId === c.cardId;
              const encounterCount = c.snapshot.encounters?.length || 0;
              const semanticToken = resolveDeckCardSemanticToken(c);
              const meaningSummary =
                c.snapshot.prompt.trim().toLowerCase() === c.snapshot.word.trim().toLowerCase()
                  ? c.snapshot.zhHint || c.snapshot.answers[0] || c.snapshot.detail || c.snapshot.prompt
                  : c.snapshot.prompt;
              const hasCjkHeadword = /[\u4e00-\u9fff]/.test(c.snapshot.word);
              return (
                <div
                  key={c.cardId}
                  data-deck-card-row={c.cardId}
                  className="px-4 sm:px-5 py-3.5 space-y-2.5 text-xs"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`${
                            hasCjkHeadword
                              ? 'text-sm sm:text-base font-semibold'
                              : 'font-editorial-serif text-lg font-semibold'
                          } text-[var(--ink-primary)] truncate max-w-[260px] sm:max-w-sm`}
                          title={c.snapshot.word}
                        >
                          {c.snapshot.word}
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
                          <span
                            className={`w-1.5 h-1.5 rounded-full shrink-0 ${semanticToken.dotCls}`}
                            aria-hidden="true"
                          />
                          <span>{CARD_TYPE_LABELS[c.cardType]}</span>
                        </span>
                        {c.snapshot.topicTag && (
                          <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
                            {formatUnifiedTopicLabel(c.snapshot.topicTag)}
                          </span>
                        )}
                        {encounterCount > 0 && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
                            <BookOpen className="w-3 h-3 stroke-[1.75]" aria-hidden="true" />
                            <span>{encounterCount} 语境</span>
                          </span>
                        )}
                        {c.snapshot.mySentence && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
                            <PenLine className="w-3 h-3 stroke-[1.75]" aria-hidden="true" />
                            <span>已造句</span>
                          </span>
                        )}
                      </div>
                      <div
                        className="text-sm text-[var(--ink-secondary)] line-clamp-1"
                        title={meaningSummary}
                      >
                        {meaningSummary}
                      </div>
                    </div>
                    <div className="shrink-0 text-right space-y-1">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-xs font-medium ${
                          st === 'mastered'
                            ? 'text-[var(--status-success)]'
                            : 'text-[var(--ink-secondary)]'
                        }`}
                      >
                        {st === 'mastered' && (
                          <Check className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        )}
                        {st === 'mastered'
                          ? `已稳固 (${Math.round(c.stability)}d)`
                          : `复习中 (S=${Math.round(c.stability)}d)`}
                      </span>
                      <div className="text-xs text-[var(--ink-muted)] tabular-nums">
                        {c.due <= nowCutoff ? '今日到期' : formatNextDueLabel(c.due, nowCutoff)}
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() => {
                        setExpandedDeckCardId((prev) => (prev === c.cardId ? null : c.cardId));
                      }}
                      className="min-h-[36px] px-2 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--brand-text)] inline-flex items-center gap-1 transition-colors"
                    >
                      <span>{isExpanded ? '收起例句记录' : '例句记录 / 造句'}</span>
                      {isExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                      )}
                    </button>
                  </div>

                  <HydraulicCollapse open={isExpanded} itemKey={c.cardId}>
                    <div className="pt-3 border-t border-[var(--border-hairline)] space-y-3">
                      {c.snapshot.encounters && c.snapshot.encounters.length > 0 ? (
                        <div className="space-y-1.5">
                          <div className="inline-flex items-center gap-1.5 font-medium text-[var(--ink-secondary)] text-xs">
                            <BookOpen
                              className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-muted)]"
                              aria-hidden="true"
                            />
                            <span>偶遇语境（{c.snapshot.encounters.length} / 5）</span>
                          </div>
                          <div className="border-l-2 border-[var(--border-strong)] pl-3.5 space-y-1.5">
                            {c.snapshot.encounters.map((enc, idx) => (
                              <div
                                key={`${enc.addedAt}_${idx}`}
                                className="text-xs text-[var(--ink-secondary)] leading-relaxed"
                              >
                                <span className="font-medium text-[var(--ink-muted)] mr-1.5">
                                  [{enc.sourceLabel}]
                                </span>
                                <span className="font-editorial-serif italic text-[15px]">
                                  {enc.sentence}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="text-xs text-[var(--ink-muted)]">
                          暂无跨模块偶遇原句记录。
                        </div>
                      )}

                      <div className="space-y-2">
                        <div className="inline-flex items-center gap-1.5 font-medium text-[var(--ink-secondary)] text-xs">
                          <PenLine
                            className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-muted)]"
                            aria-hidden="true"
                          />
                          <span>顺手造一句（可选）</span>
                        </div>
                        <textarea
                          rows={2}
                          value={currentDraft}
                          onChange={(e) => {
                            const val = e.target.value;
                            setDraftsByCardId((prev) => ({
                              ...prev,
                              [c.cardId]: val,
                            }));
                          }}
                          placeholder={`用 "${c.snapshot.word}" 写一句你自己的英文例句...`}
                          className="w-full p-2.5 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] font-editorial-serif text-base text-[var(--ink-primary)] placeholder:font-sans placeholder:text-xs placeholder:text-[var(--ink-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]/40 focus:border-[var(--brand-primary)]"
                        />
                        <div className="flex justify-end">
                          <button
                            type="button"
                            disabled={isSavingDraft}
                            onClick={async () => {
                              setSavingCardId(c.cardId);
                              try {
                                await updateCardMySentence(c.cardId, currentDraft);
                                setDraftsByCardId((prev) => {
                                  const next = { ...prev };
                                  delete next[c.cardId];
                                  return next;
                                });
                                onNotify(`已更新「${c.snapshot.word}」的自造例句`);
                              } finally {
                                setSavingCardId((cur) => (cur === c.cardId ? null : cur));
                              }
                            }}
                            className="min-h-[38px] px-3.5 py-1.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium text-xs transition-colors disabled:opacity-40"
                          >
                            {isSavingDraft ? '保存中...' : '保存例句'}
                          </button>
                        </div>
                        <LocalGrammarHintsPanel
                          key={`deck_harper_${c.cardId}`}
                          text={currentDraft}
                          compact
                          buttonLabel="Harper 检查我的造句"
                        />
                      </div>
                    </div>
                  </HydraulicCollapse>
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
                className="min-h-[44px] px-5 py-2.5 rounded-[10px] bg-[var(--surface-card)] border border-[var(--border-strong)] hover:border-[var(--brand-text)] hover:bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-primary)] transition"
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
