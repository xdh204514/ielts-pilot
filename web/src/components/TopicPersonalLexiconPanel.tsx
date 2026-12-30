import React, { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { BookMarked, Check, ChevronDown, ChevronUp, Volume2 } from 'lucide-react';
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
      className="rounded-2xl border border-emerald-500/30 bg-emerald-50/40 dark:bg-emerald-950/15 overflow-hidden text-xs"
    >
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-emerald-500/8 transition"
      >
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <BookMarked className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span className="font-extrabold text-emerald-900 dark:text-emerald-200">
            调出本主题已学常用搭配与同义表达
          </span>
          <span className="px-2 py-0.5 rounded-full bg-emerald-600/12 text-emerald-700 dark:text-emerald-300 font-bold text-[10px]">
            #{topicLabel}
          </span>
          {!expanded && (
            <span className="text-[11px] text-slate-500">（默认折叠防透题，按需点开）</span>
          )}
        </div>
        {expanded ? (
          <ChevronUp className="w-4 h-4 text-emerald-700 dark:text-emerald-300 shrink-0" />
        ) : (
          <ChevronDown className="w-4 h-4 text-emerald-700 dark:text-emerald-300 shrink-0" />
        )}
      </button>

      {expanded && (
        <div className="px-3.5 pb-3.5 pt-2 border-t border-emerald-500/20 space-y-3 bg-white/80 dark:bg-slate-900/70">
          {/* 1. Enrolled Personal Collocations & Words */}
          <div className="space-y-1.5">
            <div className="font-bold text-slate-700 dark:text-slate-200 flex items-center justify-between">
              <span>🎯 我已收藏的「{topicLabel}」常用搭配与词汇</span>
              <span className="font-mono text-[10px] text-slate-400">
                短语 {personalMatches.collocs.length} · 词卡 {personalMatches.words.length}
              </span>
            </div>
            {personalMatches.collocs.length === 0 && personalMatches.words.length === 0 ? (
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-dashed border-slate-200 dark:border-slate-800 text-slate-500 text-[11px]">
                你的复习本尚未收录「{topicLabel}」主题短语搭配。可前往「英语基础 → 分级词库」按该主题挑选加入，或先参考下方同义替换表达。
              </div>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {[...personalMatches.collocs, ...personalMatches.words].map((c) => {
                  const used = Boolean(usedMarks[c.cardId]);
                  const mastered = c.reps > 0 && c.stability >= FSRS_MASTERED_STABILITY_DAYS;
                  const tokenCls =
                    c.cardType === 'colloc'
                      ? SEMANTIC_TOKENS.collocation.badgeCls
                      : SEMANTIC_TOKENS.core_word.badgeCls;
                  return (
                    <div
                      key={c.cardId}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border transition ${
                        used
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : `${tokenCls} bg-white dark:bg-slate-900`
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => playPronunciation({ text: c.snapshot.word, rate: 1.0, accent })}
                        title="点击发音"
                        className="opacity-75 hover:opacity-100"
                      >
                        <Volume2 className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleUsed(c.cardId)}
                        className="font-mono font-bold text-left"
                        title={`${c.snapshot.prompt}${mastered ? '（FSRS 已稳固掌握）' : ''}`}
                      >
                        {c.snapshot.word}
                      </button>
                      {used && <Check className="w-3 h-3" />}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* 2. Matching Paraphrase Expressions */}
          {synonymMatches.length > 0 && (
            <div className="space-y-1.5">
              <div className="font-bold text-slate-700 dark:text-slate-200">
                🔄 同主题 / 学术高分同义替换表达（避免重复用词）：
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {synonymMatches.map((p) => {
                  const used = Boolean(usedMarks[p.pairId]);
                  return (
                    <button
                      key={p.pairId}
                      type="button"
                      onClick={() => toggleUsed(p.pairId)}
                      className={`p-2 rounded-xl border text-left transition flex items-center justify-between gap-2 ${
                        used
                          ? 'border-emerald-500 bg-emerald-500/10'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 hover:border-blue-400'
                      }`}
                    >
                      <div className="min-w-0">
                        <div
                          className="font-mono font-bold text-slate-900 dark:text-white truncate"
                          title={`${p.stem} ⇄ ${p.paraphrase}`}
                        >
                          {p.stem} ⇄ {p.paraphrase}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate" title={p.zh}>
                          {p.zh}
                        </div>
                      </div>
                      {used && <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
