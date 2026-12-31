import React, { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowLeftRight, BookMarked, Check, ChevronDown, ChevronUp, Volume2 } from 'lucide-react';
import { HydraulicCollapse } from './FluidMotion';
import { db, FSRS_MASTERED_STABILITY_DAYS, loadV8ParaphraseBank } from '../db/db';
import { playPronunciation } from '../engine/audioEngine';
import { formatUnifiedTopicLabel, SEMANTIC_TOKENS } from '../engine/semanticTokens';
import type { ParaphrasePairEntry } from '../types/curriculum';
import type { V8ParaphraseBank } from '../types/v8';

interface TopicPersonalLexiconPanelProps {
  topicTag?: string;
  resetKey: string;
  accent?: 'en-GB' | 'en-US' | 'en-AU';
  onNotify?: (msg: string) => void;
}

/**
 * V8.1 Cross-Module Topic Bridge (Writing & Speaking Output Workshops):
 * - STRICTLY anti-spoiler (Guardrails §1.1): collapsed by default (`expanded === false`)
 *   and resets to collapsed on every prompt/topic switch (`resetKey`).
 * - Surfaces ONLY the learner's enrolled personal collocations/words for this `topicTag`
 *   plus matching English-to-English synonym pairs from `paraphrase_bank`.
 */
export const TopicPersonalLexiconPanel: React.FC<TopicPersonalLexiconPanelProps> = ({
  topicTag,
  resetKey,
  accent = 'en-GB',
  onNotify,
}) => {
  const [expanded, setExpanded] = useState(false);
  const [usedMarks, setUsedMarks] = useState<Record<string, boolean>>({});
  const [paraBank, setParaBank] = useState<V8ParaphraseBank | null>(null);

  // Hard anti-spoiler reset on item/prompt switch
  useEffect(() => {
    setExpanded(false);
    setUsedMarks({});
  }, [resetKey]);

  // Lazy load paraphrase bank only after user explicitly expands the panel
  useEffect(() => {
    if (!expanded || paraBank) return;
    let alive = true;
    void loadV8ParaphraseBank()
      .then((b) => {
        if (alive) setParaBank(b);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [expanded, paraBank]);

  const enrolledCards = useLiveQuery(
    () => (expanded && topicTag ? db.fsrsCards.toArray() : []),
    [expanded, topicTag]
  );

  const personalMatches = useMemo(() => {
    if (!topicTag || !enrolledCards) return { collocs: [], words: [] };
    const matched = enrolledCards.filter((c) => c.snapshot.topicTag === topicTag);
    const collocs = matched.filter((c) => c.cardType === 'colloc').slice(0, 12);
    const words = matched.filter((c) => c.cardType === 'vocab' || c.cardType === 'spell').slice(0, 12);
    return { collocs, words };
  }, [enrolledCards, topicTag]);

  const synonymMatches = useMemo<ParaphrasePairEntry[]>(() => {
    if (!paraBank || !topicTag) return [];
    const directUnits = paraBank.units.filter((u) => u.topicTag === topicTag);
    const sourceUnits = directUnits.length > 0 ? directUnits : paraBank.units.slice(0, 2);
    return sourceUnits.flatMap((u) => u.pairs).slice(0, 8);
  }, [paraBank, topicTag]);

  if (!topicTag) return null;

  const topicLabel = formatUnifiedTopicLabel(topicTag);

  const toggleUsed = (key: string) => {
    setUsedMarks((prev) => {
      const next = !prev[key];
      if (next && onNotify) onNotify('已勾选本次输出复用的表达');
      return { ...prev, [key]: next };
    });
  };

  return (
    <div
      data-topic-lexicon-panel="true"
      data-expanded={expanded ? 'true' : 'false'}
      className="rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-inset)]/45 text-xs"
    >
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="w-full min-h-[46px] px-4 py-3 flex items-center justify-between gap-2 text-left rounded-[10px] hover:bg-[var(--surface-inset)] transition-colors"
      >
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <BookMarked className="w-4 h-4 stroke-[1.75] text-[var(--ink-secondary)] shrink-0" aria-hidden="true" />
          <span className="text-sm font-medium text-[var(--ink-primary)]">
            调出本主题已学常用搭配与同义表达
          </span>
          <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium text-xs">
            #{topicLabel}
          </span>
          {!expanded && (
            <span className="text-xs text-[var(--ink-muted)]">按需展开</span>
          )}
        </div>
        {expanded ? (
          <ChevronUp className="w-4 h-4 stroke-[1.75] text-[var(--ink-muted)] shrink-0" aria-hidden="true" />
        ) : (
          <ChevronDown className="w-4 h-4 stroke-[1.75] text-[var(--ink-muted)] shrink-0" aria-hidden="true" />
        )}
      </button>

      <HydraulicCollapse open={expanded} itemKey={resetKey}>
        <div className="px-4 pb-4 pt-3.5 border-t border-[var(--border-hairline)] space-y-4">
          {/* 1. Enrolled Personal Collocations & Words */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--ink-primary)]">
                我已收藏的「{topicLabel}」常用搭配与词汇
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)] tabular-nums">
                  <span
                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${SEMANTIC_TOKENS.collocation.dotCls}`}
                    aria-hidden="true"
                  />
                  <span>{SEMANTIC_TOKENS.collocation.label} {personalMatches.collocs.length}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)] tabular-nums">
                  <span
                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${SEMANTIC_TOKENS.core_word.dotCls}`}
                    aria-hidden="true"
                  />
                  <span>{SEMANTIC_TOKENS.core_word.label} {personalMatches.words.length}</span>
                </span>
              </div>
            </div>
            {personalMatches.collocs.length === 0 && personalMatches.words.length === 0 ? (
              <div className="p-3 rounded-[10px] bg-[var(--surface-inset)] text-[var(--ink-secondary)] text-xs leading-relaxed">
                你的复习本尚未收录「{topicLabel}」主题短语搭配。可前往「英语基础 / 分级词库」按该主题挑选加入，或先参考下方同义替换表达。
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {[...personalMatches.collocs, ...personalMatches.words].map((c) => {
                  const used = Boolean(usedMarks[c.cardId]);
                  const mastered = c.reps > 0 && c.stability >= FSRS_MASTERED_STABILITY_DAYS;
                  const token =
                    c.cardType === 'colloc'
                      ? SEMANTIC_TOKENS.collocation
                      : SEMANTIC_TOKENS.core_word;
                  return (
                    <div
                      key={c.cardId}
                      className={`min-h-[42px] inline-flex items-center gap-2 px-3 py-1.5 rounded-[10px] border transition ${
                        used
                          ? 'bg-[var(--brand-subtle)] border-[var(--brand-text)] text-[var(--ink-primary)]'
                          : `${token.surfaceCls} border-[var(--border-strong)] hover:border-[var(--brand-text)] text-[var(--ink-primary)]`
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${token.dotCls}`}
                          aria-hidden="true"
                        />
                        <span>{token.label}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => playPronunciation({ text: c.snapshot.word, rate: 1.0, accent })}
                        aria-label={`朗读 ${c.snapshot.word}`}
                        title="点击发音"
                        className="p-1 rounded-md text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-inset)] transition"
                      >
                        <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleUsed(c.cardId)}
                        className="font-editorial-serif text-[15.5px] font-medium text-left text-[var(--ink-primary)]"
                        title={`${c.snapshot.prompt}${mastered ? '（FSRS 已稳固掌握）' : ''}`}
                      >
                        {c.snapshot.word}
                      </button>
                      {used && (
                        <Check className="w-3.5 h-3.5 stroke-[1.75] text-[var(--brand-text)]" aria-hidden="true" />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* 2. Matching Paraphrase Expressions */}
          {synonymMatches.length > 0 && (
            <div className="space-y-2.5 pt-3 border-t border-[var(--border-hairline)]">
              <div className="text-xs font-semibold text-[var(--ink-primary)] flex items-center gap-1.5">
                <ArrowLeftRight className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-secondary)]" aria-hidden="true" />
                <span>同主题学术高分同义替换表达：</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {synonymMatches.map((p) => {
                  const used = Boolean(usedMarks[p.pairId]);
                  const pairLabel = `${p.stem} — ${p.paraphrase}`;
                  return (
                    <button
                      key={p.pairId}
                      type="button"
                      onClick={() => toggleUsed(p.pairId)}
                      className={`min-h-[46px] px-3.5 py-2.5 rounded-[10px] border text-left transition flex items-center justify-between gap-2 active:scale-[0.99] ${
                        used
                          ? 'border-[var(--brand-text)] bg-[var(--brand-subtle)]'
                          : 'border-[var(--border-strong)] bg-[var(--surface-card)] hover:border-[var(--brand-text)]'
                      }`}
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div
                          className="font-editorial-serif text-[15.5px] font-medium text-[var(--ink-primary)] truncate"
                          title={pairLabel}
                        >
                          {pairLabel}
                        </div>
                        <div className="text-xs text-[var(--ink-muted)] truncate" title={p.zh}>
                          {p.zh}
                        </div>
                      </div>
                      {used && (
                        <Check className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </HydraulicCollapse>
    </div>
  );
};
