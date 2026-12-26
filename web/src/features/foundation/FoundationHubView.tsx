import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { BookOpen, Headphones, Sparkles, Stethoscope } from 'lucide-react';
import { lazyWithRetry } from '../../app/lazyWithRetry';
import type { FoundationTabId } from '../../app/Router';
import {
  db,
  enrollUnitToFsrs,
  loadV8ClinicOutputCards,
  loadV8ClinicSpellingUnits,
} from '../../db/db';
import {
  formatUnifiedTopicLabel,
  SEMANTIC_TOKENS,
  UNIFIED_TOPIC_LIST,
  type UnifiedTopicTag,
} from '../../engine/semanticTokens';
import type { ClinicOutputCard, ClinicSpellingUnit } from '../../types/v8';

const ParaphraseReflexView = lazyWithRetry(() =>
  import('../../modules/ParaphraseReflexView').then((m) => ({ default: m.ParaphraseReflexView }))
);
const HundredSentencesView = lazyWithRetry(() =>
  import('../../modules/HundredSentencesView').then((m) => ({ default: m.HundredSentencesView }))
);
const FamilyAlbumView = lazyWithRetry(() =>
  import('../fausa/FamilyAlbumView').then((m) => ({ default: m.FamilyAlbumView }))
);
const BookmarkVaultView = lazyWithRetry(() =>
  import('../../modules/BookmarkVaultView').then((m) => ({ default: m.BookmarkVaultView }))
);
const QuickVocabScreener = lazyWithRetry(() =>
  import('./QuickVocabScreener').then((m) => ({ default: m.QuickVocabScreener }))
);
const RootsWorkshopView = lazyWithRetry(() =>
  import('./RootsWorkshopView').then((m) => ({ default: m.RootsWorkshopView }))
);
const ByocStudioView = lazyWithRetry(() =>
  import('./ByocStudioView').then((m) => ({ default: m.ByocStudioView }))
);
const PhoneticsClinicPanel = lazyWithRetry(() =>
  import('./PhoneticsClinicPanel').then((m) => ({ default: m.PhoneticsClinicPanel }))
);

interface FoundationHubViewProps {
  tab: FoundationTabId;
  sub?: string;
  activeActId?: string;
  onSelectTab: (tab: FoundationTabId) => void;
  onOpenClinicAtom: (atomId: string) => void;
  onSelectFausaAct: (actId?: string) => void;
  onNotify: (msg: string) => void;
}

const FOUNDATION_TABS: Array<{
  id: FoundationTabId;
  Icon: React.ComponentType<{ className?: string }>;
  label: string;
  desc: string;
}> = [
  { id: 'vocab', Icon: BookOpen, label: '词汇阶梯', desc: 'NGSL→NAWL 三阶选词进水口 · 快筛唤醒 · 词根 · 同义 · 词伙' },
  { id: 'clinic', Icon: Stethoscope, label: '听辨与句法诊所', desc: '6 拼写红线 · 14 组辨音与重音卡 · 百句剥壳树 · 5 排雷卡' },
  { id: 'immersion', Icon: Headphones, label: '真实语境输入', desc: '《走遍美国》情景剧场 · 个人英文书签库 · BYOC 语料吸收台' },
];

/**
 * L2 Universal Core Hub (ADR-02 / ADR-04 / ADR-09):
 * Strictly 3 action-oriented sub-tabs (`词汇阶梯` | `听辨与句法诊所` | `真实语境输入`),
 * zero reverse dependency on IELTS.
 */
export const FoundationHubView: React.FC<FoundationHubViewProps> = ({
  tab,
  sub,
  activeActId,
  onSelectTab,
  onOpenClinicAtom,
  onSelectFausaAct,
  onNotify,
}) => {
  const [vocabPane, setVocabPane] = useState<'ladder' | 'screener' | 'roots' | 'paraphrase' | 'collocations'>(
    sub === 'screener'
      ? 'screener'
      : sub === 'roots'
        ? 'roots'
        : sub === 'paraphrase'
          ? 'paraphrase'
          : sub === 'collocations'
            ? 'collocations'
            : 'ladder'
  );
  const [screenerChapterId, setScreenerChapterId] = useState<string | undefined>(undefined);
  const [ladderTier, setLadderTier] = useState<'rehab' | 'core' | 'mastery'>('rehab');
  const [topicFilter, setTopicFilter] = useState<'all' | UnifiedTopicTag>('all');

  useEffect(() => {
    if (sub === 'screener' || sub === 'roots' || sub === 'paraphrase' || sub === 'collocations' || sub === 'ladder') {
      setVocabPane(sub);
    }
  }, [sub]);
  const [immersionPane, setImmersionPane] = useState<'fausa' | 'vault' | 'byoc'>(
    sub === 'byoc' ? 'byoc' : sub === 'vault' ? 'vault' : 'fausa'
  );
  useEffect(() => {
    if (sub === 'byoc' || sub === 'vault' || sub === 'fausa') {
      setImmersionPane(sub);
    }
  }, [sub]);
  const [clinicView, setClinicView] = useState<'overview' | 'phonetics' | 'sentences100'>(
    sub === 'phonetics' ? 'phonetics' : sub === 'sentences100' ? 'sentences100' : 'overview'
  );
  useEffect(() => {
    if (sub === 'phonetics' || sub === 'sentences100' || sub === 'overview') {
      setClinicView(sub);
    }
  }, [sub]);

  const [spellingUnits, setSpellingUnits] = useState<ClinicSpellingUnit[]>([]);
  const [outputCards, setOutputCards] = useState<ClinicOutputCard[]>([]);

  const chapters = useLiveQuery(() => db.chapterMeta.where('tier').equals('reading_vocab').toArray(), []) ?? [];
  const collocChapters = useLiveQuery(() => db.chapterMeta.where('tier').equals('collocation').toArray(), []) ?? [];
  const topicCollocItems = useLiveQuery(
    () => (topicFilter === 'all' ? [] : db.collocationItems.toArray()),
    [topicFilter]
  ) ?? [];
  const topicListeningItems = useLiveQuery(
    () => (topicFilter === 'all' ? [] : db.listeningItems.toArray()),
    [topicFilter]
  ) ?? [];
  const atomRows = useLiveQuery(() => db.atomProgress.toArray(), []) ?? [];
  const screenedKnownCount =
    useLiveQuery(() => db.vocabScreening.where('decision').equals('known').count(), []) ?? 0;

  useEffect(() => {
    let alive = true;
    void loadV8ClinicSpellingUnits()
      .then((p) => {
        if (alive) setSpellingUnits(p.units);
      })
      .catch(() => {});
    void loadV8ClinicOutputCards()
      .then((p) => {
        if (alive && p) setOutputCards(p.cards);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const atomStatusMap = useMemo(
    () => new Map(atomRows.map((a) => [a.atomId, a])),
    [atomRows]
  );

  const tierUnits = useMemo(() => {
    const filtered = chapters.filter((c) => (c.ladderTier || 'rehab') === ladderTier);
    return filtered.sort((a, b) => a.title.localeCompare(b.title, 'en', { numeric: true }));
  }, [chapters, ladderTier]);

  const filteredCollocChapters = useMemo(() => {
    if (topicFilter === 'all') return collocChapters;
    return collocChapters.filter((c) => c.topicTag === topicFilter);
  }, [collocChapters, topicFilter]);

  const topicMatchedCollocs = useMemo(() => {
    if (topicFilter === 'all') return [];
    return topicCollocItems.filter((i) => i.topicTag === topicFilter).slice(0, 18);
  }, [topicCollocItems, topicFilter]);

  const topicMatchedListen = useMemo(() => {
    if (topicFilter === 'all') return [];
    return topicListeningItems.filter((i) => i.topicTag === topicFilter).slice(0, 18);
  }, [topicListeningItems, topicFilter]);

  return (
    <div className="space-y-6">
      {/* 3 Action-Oriented Sub-Tabs */}
      <div className="border-b border-slate-200 dark:border-slate-800 overflow-x-auto">
        <div className="flex items-center gap-1 min-w-max">
          {FOUNDATION_TABS.map((t) => {
            const active = tab === t.id;
            const TabIcon = t.Icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onSelectTab(t.id)}
                className={`px-4 py-3 text-sm font-bold flex items-center gap-2 border-b-2 -mb-px transition whitespace-nowrap ${
                  active
                    ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <TabIcon className="w-4 h-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 1. VOCAB LADDER (Unique Intake per ADR-09) */}
      {tab === 'vocab' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap rounded-xl bg-slate-100 dark:bg-slate-800 p-1 text-xs font-bold gap-0.5">
              {(
                [
                  { id: 'ladder', label: '三阶词表' },
                  { id: 'screener', label: '⚡ 30秒快筛' },
                  { id: 'roots', label: '🧬 45词根工坊' },
                  { id: 'paraphrase', label: '336 同义替换' },
                  { id: 'collocations', label: '304 词伙' },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setVocabPane(p.id)}
                  className={`px-3 py-1.5 rounded-lg transition ${
                    vocabPane === p.id ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs' : 'text-slate-500'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className={`px-2 py-0.5 rounded-full border ${SEMANTIC_TOKENS.core_word.badgeCls}`}>
                核心词
              </span>
              <span className={`px-2 py-0.5 rounded-full border ${SEMANTIC_TOKENS.collocation.badgeCls}`}>
                固定搭配
              </span>
              {screenedKnownCount > 0 && (
                <span className="font-mono font-bold text-slate-600 dark:text-slate-300">
                  已快筛秒认 {screenedKnownCount} 词
                </span>
              )}
            </div>
          </div>

          {/* Unified 9-Value topicTag Cross-Link Filter Bar (V8.1) */}
          {(vocabPane === 'ladder' || vocabPane === 'collocations' || vocabPane === 'paraphrase') && (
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
              {UNIFIED_TOPIC_LIST.map((tag) => (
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

          {vocabPane === 'ladder' && (
            <div className="space-y-4">
              {topicFilter !== 'all' && (
                <div className="p-4 rounded-2xl border border-emerald-500/30 bg-emerald-50/40 dark:bg-emerald-950/15 space-y-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-extrabold text-emerald-900 dark:text-emerald-200">
                      🏷️「{formatUnifiedTopicLabel(topicFilter)}」横向主题语料（词伙 {topicMatchedCollocs.length} · 听力场景词 {topicMatchedListen.length}）
                    </div>
                    <button
                      type="button"
                      onClick={() => setTopicFilter('all')}
                      className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 underline font-bold"
                    >
                      返回全部三阶词表
                    </button>
                  </div>
                  {topicMatchedCollocs.length > 0 && (
                    <div className="space-y-1">
                      <div className="font-bold text-slate-600 dark:text-slate-300">主题核心词伙：</div>
                      <div className="flex flex-wrap gap-1.5">
                        {topicMatchedCollocs.map((it) => (
                          <span
                            key={it.itemId}
                            title={it.zh}
                            className={`px-2.5 py-1 rounded-lg border font-mono ${SEMANTIC_TOKENS.collocation.badgeCls}`}
                          >
                            {it.phrase}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {topicMatchedListen.length > 0 && (
                    <div className="space-y-1">
                      <div className="font-bold text-slate-600 dark:text-slate-300">主题高频听力必拼词：</div>
                      <div className="flex flex-wrap gap-1.5">
                        {topicMatchedListen.map((it) => (
                          <span
                            key={it.itemId}
                            title={it.zh}
                            className={`px-2.5 py-1 rounded-lg border font-mono ${SEMANTIC_TOKENS.core_word.badgeCls}`}
                          >
                            {it.word}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                {(
                  [
                    { id: 'rehab', title: '第 1 阶 · 复健层', sub: '1,500 → 3,000 词（NGSL A2 + B1 置顶）' },
                    { id: 'core', title: '第 2 阶 · 核心层', sub: '3,000 → 5,000 词（NGSL B2 + NAWL 聚焦）' },
                    { id: 'mastery', title: '第 3 阶 · 高阶层', sub: '5,000+ 词（NAWL 学术扩展）' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setLadderTier(t.id)}
                    className={`p-3.5 rounded-2xl border text-left transition ${
                      ladderTier === t.id
                        ? 'border-blue-600 bg-blue-600/8 text-blue-800 dark:text-blue-200'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                    }`}
                  >
                    <div className="font-extrabold text-sm">{t.title}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{t.sub}</div>
                  </button>
                ))}
              </div>

              {ladderTier === 'rehab' && (
                <div className="p-4 rounded-2xl border border-blue-500/30 bg-blue-50/60 dark:bg-blue-950/25 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="space-y-0.5">
                    <div className="font-extrabold text-blue-800 dark:text-blue-200">
                      ⚡ 复健层推荐：先用 30 秒快筛唤醒器秒过熟词，只把真遗忘缺口送入 FSRS
                    </div>
                    <div className="text-slate-600 dark:text-slate-300">
                      每次 40 词小块无压力推进；快筛秒认与 FSRS 稳定掌握独立计数，误点可按 Z 键撤回。
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setScreenerChapterId(tierUnits[0]?.chapterId);
                      setVocabPane('screener');
                    }}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold shrink-0"
                  >
                    立即开始 30 秒快筛 →
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {tierUnits.map((u) => (
                  <div
                    key={u.chapterId}
                    className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between gap-3 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="font-extrabold text-slate-900 dark:text-white line-clamp-1" title={u.title}>
                        {u.title}
                      </div>
                      <div className="text-slate-500 line-clamp-2">{u.subtitle}</div>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-slate-500">本组 {u.itemCount} 词</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setScreenerChapterId(u.chapterId);
                            setVocabPane('screener');
                          }}
                          className="px-2.5 py-1.5 rounded-xl border border-blue-500/40 text-blue-700 dark:text-blue-300 font-bold hover:bg-blue-600/10"
                        >
                          ⚡ 快筛
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            const added = await enrollUnitToFsrs('reading_vocab', u.chapterId, 25);
                            onNotify(
                              added > 0
                                ? `已从「${u.title}」加入 ${added} 张新词卡到复习牌组！`
                                : `「${u.title}」前批词汇已全部在复习牌组中。`
                            );
                          }}
                          className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold"
                        >
                          + 25 词
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {vocabPane === 'screener' && (
            <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">加载 30 秒快筛唤醒器...</div>}>
              <QuickVocabScreener
                tier={ladderTier}
                initialChapterId={screenerChapterId}
                onNotify={onNotify}
                onExit={() => setVocabPane('ladder')}
              />
            </Suspense>
          )}

          {vocabPane === 'roots' && (
            <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">加载 45 词根工坊...</div>}>
              <RootsWorkshopView onNotify={onNotify} />
            </Suspense>
          )}

          {vocabPane === 'paraphrase' && (
            <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">加载同义替换网...</div>}>
              <ParaphraseReflexView
                topicFilter={topicFilter === 'all' ? undefined : topicFilter}
                onNotify={onNotify}
              />
            </Suspense>
          )}

          {vocabPane === 'collocations' && (
            filteredCollocChapters.length === 0 ? (
              <div className="p-8 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-xs text-slate-500">
                当前主题「{formatUnifiedTopicLabel(topicFilter)}」暂无独立词伙章（可切回全部主题查看全部 304 组词伙）。
              </div>
            ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredCollocChapters.map((c) => (
                <div
                  key={c.chapterId}
                  className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="font-extrabold text-slate-900 dark:text-white truncate" title={c.title}>
                      {c.title}
                    </div>
                    <div className="text-slate-500">本主题 {c.itemCount} 组地道搭配</div>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      const added = await enrollUnitToFsrs('collocation', c.chapterId, 20);
                      onNotify(
                        added > 0
                          ? `已加入 ${added} 组「${c.title.split('（')[0]}」词伙卡到复习牌组！`
                          : '该主题首批词伙已全部在复习牌组中。'
                      );
                    }}
                    className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shrink-0"
                  >
                    + 加入复习
                  </button>
                </div>
              ))}
            </div>
            )
          )}
        </div>
      )}

      {/* 2. LISTENING & SYNTAX CLINIC (<= 20 Micro-Units per ADR-04) */}
      {tab === 'clinic' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex flex-wrap rounded-xl bg-slate-100 dark:bg-slate-800 p-1 text-xs font-bold gap-0.5">
              <button
                type="button"
                onClick={() => setClinicView('overview')}
                className={`px-3 py-1.5 rounded-lg ${
                  clinicView === 'overview' ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs' : 'text-slate-500'
                }`}
              >
                红线诊所总览（{spellingUnits.length + outputCards.length + 1} 微单元）
              </button>
              <button
                type="button"
                onClick={() => setClinicView('phonetics')}
                className={`px-3 py-1.5 rounded-lg ${
                  clinicView === 'phonetics' ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs' : 'text-slate-500'
                }`}
              >
                🎧 辨音与重音速查（14 组 + 4 律）
              </button>
              <button
                type="button"
                onClick={() => setClinicView('sentences100')}
                className={`px-3 py-1.5 rounded-lg ${
                  clinicView === 'sentences100' ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs' : 'text-slate-500'
                }`}
              >
                百句 6 级剥壳树（100 句）
              </button>
            </div>
          </div>

          {clinicView === 'overview' ? (
            <div className="space-y-6">
              <div className="space-y-3">
                <div className="text-sm font-extrabold flex items-center gap-2">
                  <span>🎧 听辨与拼写红线诊所（6 拼写微单元 + 最小对立音与重音速查）</span>
                </div>
                {/* V8.2 Phonetics Depth Entry Card */}
                <div className="p-4 rounded-2xl border border-violet-500/35 bg-violet-50/50 dark:bg-violet-950/20 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-sm text-violet-900 dark:text-violet-200">
                        最小对立音辨音与重音速查（14 组辨音 + 4 条重音律）
                      </span>
                      {atomStatusMap.get('atom:clinic:phonetics_minimal_pairs')?.status === 'mastered' && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 font-bold text-[10px]">
                          已通关
                        </span>
                      )}
                    </div>
                    <p className="text-slate-600 dark:text-slate-300">
                      精准攻克 /iː/ vs /ɪ/、/æ/ vs /e/、/θ/ vs /s/、/v/ vs /w/、-teen vs -ty 等 14 组高频辨音痛点，附 4 条音节重音速查卡。
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setClinicView('phonetics')}
                    className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-extrabold shrink-0"
                  >
                    进入辨音与重音诊所 →
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {spellingUnits.map((u) => {
                    const prog = atomStatusMap.get(u.atomId);
                    return (
                      <div
                        key={u.atomId}
                        className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between gap-3 text-xs"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-extrabold text-sm text-slate-900 dark:text-white">
                              {u.title}
                            </span>
                            {prog?.status === 'exempt_by_cat' && (
                              <span className="px-2 py-0.5 rounded-full bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 font-bold text-[10px]">
                                CAT 免修（可重练）
                              </span>
                            )}
                            {prog?.status === 'mastered' && (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 font-bold text-[10px]">
                                已通关
                              </span>
                            )}
                          </div>
                          <p className="text-slate-500 leading-relaxed">{u.subtitle}</p>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-slate-400">关联 {u.itemCount} 个高频听力词</span>
                          <button
                            type="button"
                            onClick={() => onOpenClinicAtom(u.atomId)}
                            className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold"
                          >
                            开始 5 分钟诊所 →
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {outputCards.length > 0 && (
                <div className="space-y-3">
                  <div className="text-sm font-extrabold flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    <span>✍️ 中式输出排雷急救箱（5 张高杠杆诊所卡）</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {outputCards.map((c) => {
                      const prog = atomStatusMap.get(c.atomId);
                      return (
                        <div
                          key={c.atomId}
                          className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between gap-3 text-xs"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-extrabold text-sm">{c.title}</span>
                              {prog?.status === 'mastered' && (
                                <span className="px-2 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 text-[10px] font-bold">
                                  已通关
                                </span>
                              )}
                            </div>
                            <p className="text-slate-500">{c.subtitle}</p>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-slate-400">{c.questions.length} 道靶向改错题</span>
                            <button
                              type="button"
                              onClick={() => onOpenClinicAtom(c.atomId)}
                              className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold"
                            >
                              进入排雷 →
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : clinicView === 'phonetics' ? (
            <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">加载辨音与重音诊所...</div>}>
              <PhoneticsClinicPanel
                onBack={() => setClinicView('overview')}
                onNotify={onNotify}
              />
            </Suspense>
          ) : (
            <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">加载百句长难句树...</div>}>
              <HundredSentencesView />
            </Suspense>
          )}
        </div>
      )}

      {/* 3. AUTHENTIC IMMERSION (FAUSA + Bookmark Vault + BYOC Studio) */}
      {tab === 'immersion' && (
        <div className="space-y-4">
          <div className="inline-flex flex-wrap rounded-xl bg-slate-100 dark:bg-slate-800 p-1 text-xs font-bold gap-0.5">
            <button
              type="button"
              onClick={() => setImmersionPane('fausa')}
              className={`px-3.5 py-1.5 rounded-lg ${
                immersionPane === 'fausa' ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs' : 'text-slate-500'
              }`}
            >
              《走遍美国》情景剧场（全 26 集）
            </button>
            <button
              type="button"
              onClick={() => setImmersionPane('byoc')}
              className={`px-3.5 py-1.5 rounded-lg ${
                immersionPane === 'byoc' ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs' : 'text-slate-500'
              }`}
            >
              ✨ BYOC 个人语料吸收台
            </button>
            <button
              type="button"
              onClick={() => setImmersionPane('vault')}
              className={`px-3.5 py-1.5 rounded-lg ${
                immersionPane === 'vault' ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs' : 'text-slate-500'
              }`}
            >
              个人英文书签库
            </button>
          </div>

          <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">加载拓展语境模块...</div>}>
            {immersionPane === 'fausa' ? (
              <FamilyAlbumView
                routeActId={activeActId}
                onSelectActRoute={(actId) => onSelectFausaAct(actId)}
                onNotify={onNotify}
              />
            ) : immersionPane === 'byoc' ? (
              <ByocStudioView onNotify={onNotify} />
            ) : (
              <BookmarkVaultView onNotify={onNotify} />
            )}
          </Suspense>
        </div>
      )}
    </div>
  );
};
