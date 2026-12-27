import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Headphones,
  Info,
  Sparkles,
  Stethoscope,
  Volume2,
  X,
} from 'lucide-react';
import { lazyWithRetry } from '../../app/lazyWithRetry';
import type { FoundationTabId } from '../../app/Router';
import {
  addOrGetFsrsCard,
  buildClozePattern,
  db,
  enrollUnitToFsrs,
  loadV8ClinicOutputCards,
  loadV8ClinicSpellingUnits,
} from '../../db/db';
import { playPronunciation } from '../../engine/audioEngine';
import {
  formatUnifiedTopicLabel,
  SEMANTIC_TOKENS,
  UNIFIED_TOPIC_LIST,
  type UnifiedTopicTag,
} from '../../engine/semanticTokens';
import type { ClinicOutputCard, ClinicSpellingUnit, ImmersionArticle } from '../../types/v8';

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
const ImmersionLibraryShelf = lazyWithRetry(() =>
  import('./ImmersionLibraryShelf').then((m) => ({ default: m.ImmersionLibraryShelf }))
);
const PhoneticsClinicPanel = lazyWithRetry(() =>
  import('./PhoneticsClinicPanel').then((m) => ({ default: m.PhoneticsClinicPanel }))
);
const SentenceBuilderView = lazyWithRetry(() =>
  import('./SentenceBuilderView').then((m) => ({ default: m.SentenceBuilderView }))
);

interface FoundationHubViewProps {
  tab: FoundationTabId;
  sub?: string;
  activeActId?: string;
  onSelectTab: (tab: FoundationTabId) => void;
  onOpenClinicAtom: (atomId: string) => void;
  onSelectFausaAct: (actId?: string) => void;
  onGoDeck?: () => void;
  onNotify: (msg: string) => void;
}

const FOUNDATION_GUIDE_DISMISSED_KEY = 'ielts_pilot_foundation_guide_dismissed_v8';

function readDismissedGuideTabs(): Partial<Record<FoundationTabId, boolean>> {
  try {
    const raw = localStorage.getItem(FOUNDATION_GUIDE_DISMISSED_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<Record<FoundationTabId, boolean>>;
  } catch {
    return {};
  }
}

const TAB_GUIDE_CONTENT: Record<
  FoundationTabId,
  {
    headline: string;
    steps: Array<{ title: string; body: string }>;
    showColorLegend?: boolean;
  }
> = {
  vocab: {
    headline: '分级词库怎么用？3 步看懂怎么选词和复习',
    steps: [
      {
        title: '① 选词加入复习（二选一）',
        body: '「⚡ 先筛再收」只看英文快速跳过认识的词，只把不熟的加入复习本；「+25 加入复习」跳过筛选，直接批量加入本组词。',
      },
      {
        title: '② 词根 / 同义替换 / 短语搭配',
        body: '把零散单词按词根、英英同义替换与写作/口语常用搭配串起来记（同义替换与短语搭配支持按 9 大话题筛选）。',
      },
      {
        title: '③ 加入之后去哪了？',
        body: '所有收录的词卡都会汇总到「我的档案 → 复习本」，按遗忘曲线自动安排复习时间，可随时查看或撤回。',
      },
    ],
    showColorLegend: true,
  },
  clinic: {
    headline: '发音、拼写与语法怎么用？挑薄弱项 5 分钟针对练',
    steps: [
      {
        title: '① 按薄弱项挑选',
        body: '包含拼写与中式表达纠错、辨音与真实语流微课、句子骨架 9 讲 + 100 句长难句拆解，以及 60 句核心微造句，按需切换即可。',
      },
      {
        title: '② 5 分钟三步练习',
        body: '点开即练「先看要点 → 6~8 题练习 → 总结入库」；水平测试已达标的项会标为已达标，仍可随时重练。',
      },
      {
        title: '③ 练完后会怎样？',
        body: '自动把 1~2 张要点巩固卡加入「复习本」防遗忘，并让该类错题在 7 天内不再反复提醒打扰。',
      },
    ],
  },
  immersion: {
    headline: '真实语境输入怎么用？精读库 + 看剧 + 自带音视频一步到位',
    steps: [
      {
        title: '① 选择真实材料',
        body: '可在 16 篇分级精读库按个人 i+1 匹配度点句精听，也可看《走遍美国》或粘贴文章/挂载本地音频与 .vtt/.srt 字幕。',
      },
      {
        title: '② 点词即查即收',
        body: '台词和文章里点任意英文词都能离线看释义、听发音，一键加入复习本。',
      },
      {
        title: '③ 收录后会怎样？',
        body: '系统会自动把当前原句存进该词的「例句记录」（最多保留 5 条真实出处），复习翻面时一眼就能回想起语境。',
      },
    ],
  },
};

const FOUNDATION_TABS: Array<{
  id: FoundationTabId;
  Icon: React.ComponentType<{ className?: string }>;
  label: string;
  desc: string;
}> = [
  { id: 'vocab', Icon: BookOpen, label: '分级词库', desc: '三档词表 · 快速筛词 · 词根记词 · 同义替换 · 短语搭配' },
  { id: 'clinic', Icon: Stethoscope, label: '发音、拼写与语法', desc: '拼写与改错 · 辨音与语流 · 句子骨架与长难句 · 60 句核心微造句' },
  { id: 'immersion', Icon: Headphones, label: '真实语境输入', desc: '《走遍美国》情景对话 · 16 篇精选精读库与自由导入 · 个人英文书签' },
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
  onGoDeck,
  onNotify,
}) => {
  const [dismissedGuides, setDismissedGuides] = useState<Partial<Record<FoundationTabId, boolean>>>(
    () => readDismissedGuideTabs()
  );
  const [recentEnrollBanner, setRecentEnrollBanner] = useState<{
    message: string;
    added: number;
  } | null>(null);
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
  const [expandedCollocChapterId, setExpandedCollocChapterId] = useState<string | null>(null);

  useEffect(() => {
    if (sub === 'screener' || sub === 'roots' || sub === 'paraphrase' || sub === 'collocations' || sub === 'ladder') {
      setVocabPane(sub);
    }
  }, [sub]);
  const [immersionPane, setImmersionPane] = useState<'fausa' | 'vault' | 'byoc'>(
    sub === 'byoc' ? 'byoc' : sub === 'vault' ? 'vault' : 'fausa'
  );
  const [byocSubView, setByocSubView] = useState<'library' | 'free'>('library');
  const [activeImmersionArticle, setActiveImmersionArticle] = useState<ImmersionArticle | null>(null);
  useEffect(() => {
    if (sub === 'byoc' || sub === 'vault' || sub === 'fausa') {
      setImmersionPane(sub);
    }
  }, [sub]);
  const [clinicView, setClinicView] = useState<'overview' | 'phonetics' | 'sentences100' | 'builder'>(
    sub === 'phonetics'
      ? 'phonetics'
      : sub === 'sentences100'
        ? 'sentences100'
        : sub === 'builder'
          ? 'builder'
          : 'overview'
  );
  const [activeSpineLessonId, setActiveSpineLessonId] = useState<string | undefined>(undefined);
  const [activeBuilderGroupId, setActiveBuilderGroupId] = useState<string | undefined>(undefined);
  useEffect(() => {
    if (sub === 'phonetics' || sub === 'sentences100' || sub === 'overview' || sub === 'builder') {
      setClinicView(sub);
    }
  }, [sub]);

  const [spellingUnits, setSpellingUnits] = useState<ClinicSpellingUnit[]>([]);
  const [outputCards, setOutputCards] = useState<ClinicOutputCard[]>([]);

  const chapters = useLiveQuery(() => db.chapterMeta.where('tier').equals('reading_vocab').toArray(), []) ?? [];
  const collocChapters = useLiveQuery(() => db.chapterMeta.where('tier').equals('collocation').toArray(), []) ?? [];
  const atomRows = useLiveQuery(() => db.atomProgress.toArray(), []) ?? [];
  const screeningRows = useLiveQuery(() => db.vocabScreening.toArray(), []) ?? [];
  const enrolledVocabCards =
    useLiveQuery(() => db.fsrsCards.where('cardType').equals('vocab').toArray(), []) ?? [];
  const enrolledCollocCards =
    useLiveQuery(() => db.fsrsCards.where('cardType').equals('colloc').toArray(), []) ?? [];
  const screenedKnownCount = useMemo(
    () => screeningRows.filter((r) => r.decision === 'known').length,
    [screeningRows]
  );

  const toggleTabGuide = (targetTab: FoundationTabId, nextOpen: boolean) => {
    setDismissedGuides((prev) => {
      const next = { ...prev, [targetTab]: !nextOpen };
      try {
        localStorage.setItem(FOUNDATION_GUIDE_DISMISSED_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  useEffect(() => {
    setRecentEnrollBanner(null);
  }, [tab, vocabPane]);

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

  const tierChapterIds = useMemo(() => tierUnits.map((u) => u.chapterId), [tierUnits]);
  const tierReadingItems =
    useLiveQuery(
      () =>
        tab === 'vocab' && vocabPane === 'ladder' && tierChapterIds.length > 0
          ? db.readingVocabItems.where('chapterId').anyOf(tierChapterIds).toArray()
          : [],
      [tab, vocabPane, tierChapterIds]
    ) ?? [];

  const allCollocItemsForCount =
    useLiveQuery(
      () =>
        tab === 'vocab' && vocabPane === 'collocations'
          ? db.collocationItems.toArray()
          : [],
      [tab, vocabPane]
    ) ?? [];

  const chapterVocabStats = useMemo(() => {
    const enrolledItemIds = new Set(enrolledVocabCards.map((c) => c.itemId));
    const enrolledWords = new Set(
      enrolledVocabCards.map((c) => (c.snapshot.word || '').trim().toLowerCase()).filter(Boolean)
    );
    const knownItemIds = new Set(
      screeningRows.filter((r) => r.decision === 'known').map((r) => r.itemId)
    );
    const map = new Map<string, { enrolled: number; known: number }>();
    for (const item of tierReadingItems) {
      let stat = map.get(item.chapterId);
      if (!stat) {
        stat = { enrolled: 0, known: 0 };
        map.set(item.chapterId, stat);
      }
      if (enrolledItemIds.has(item.itemId) || enrolledWords.has(item.word.trim().toLowerCase())) {
        stat.enrolled++;
      }
      if (knownItemIds.has(item.itemId)) {
        stat.known++;
      }
    }
    return map;
  }, [enrolledVocabCards, screeningRows, tierReadingItems]);

  const enrolledCollocItemIds = useMemo(
    () => new Set(enrolledCollocCards.map((c) => c.itemId)),
    [enrolledCollocCards]
  );

  const chapterCollocEnrolledCount = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of allCollocItemsForCount) {
      if (enrolledCollocItemIds.has(item.itemId)) {
        map.set(item.chapterId, (map.get(item.chapterId) || 0) + 1);
      }
    }
    return map;
  }, [allCollocItemsForCount, enrolledCollocItemIds]);

  const filteredCollocChapters = useMemo(() => {
    if (topicFilter === 'all') return collocChapters;
    return collocChapters.filter((c) => c.topicTag === topicFilter);
  }, [collocChapters, topicFilter]);

  const collocItemsByChapter = useMemo(() => {
    const map = new Map<string, typeof allCollocItemsForCount>();
    for (const item of allCollocItemsForCount) {
      const list = map.get(item.chapterId);
      if (list) list.push(item);
      else map.set(item.chapterId, [item]);
    }
    return map;
  }, [allCollocItemsForCount]);

  const isGuideOpen = !dismissedGuides[tab];
  const activeGuideContent = TAB_GUIDE_CONTENT[tab];

  return (
    <div className="space-y-6">
      {/* 3 Action-Oriented Sub-Tabs + Subtle Guide Toggle */}
      <div className="border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 overflow-x-auto">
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
        <button
          type="button"
          data-foundation-guide-toggle="true"
          onClick={() => toggleTabGuide(tab, !isGuideOpen)}
          className="px-2.5 py-1.5 rounded-lg text-xs font-bold text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 inline-flex items-center gap-1 shrink-0 transition"
        >
          <Info className="w-3.5 h-3.5" />
          <span>使用说明</span>
          {isGuideOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Unified Collapsible Tab Guide (Dismissible per tab, zero '?' icon clutter) */}
      {isGuideOpen && (
        <div
          data-foundation-guide-card={tab}
          className="p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/70 space-y-3 text-xs animate-fade-up"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
              <Info className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
              <span>{activeGuideContent.headline}</span>
            </div>
            <button
              type="button"
              onClick={() => toggleTabGuide(tab, false)}
              className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:border-blue-500 transition"
            >
              知道了，收起
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {activeGuideContent.steps.map((s) => (
              <div
                key={s.title}
                className="p-3 rounded-xl bg-white dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800 space-y-1"
              >
                <div className="font-extrabold text-slate-900 dark:text-white">{s.title}</div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">{s.body}</p>
              </div>
            ))}
          </div>
          {activeGuideContent.showColorLegend && (
            <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[11px] text-slate-500">
              <span>颜色图例：</span>
              <span className={`px-2 py-0.5 rounded-full border font-semibold ${SEMANTIC_TOKENS.core_word.badgeCls}`}>
                核心词（阅读/听力词）
              </span>
              <span className={`px-2 py-0.5 rounded-full border font-semibold ${SEMANTIC_TOKENS.collocation.badgeCls}`}>
                固定搭配（写作/口语短语）
              </span>
            </div>
          )}
        </div>
      )}

      {/* 1. VOCAB LADDER (Unique Intake per ADR-09) */}
      {tab === 'vocab' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap rounded-xl bg-slate-100 dark:bg-slate-800 p-1 text-xs font-bold gap-0.5">
              {(
                [
                  { id: 'ladder', label: '分级词表' },
                  { id: 'screener', label: '⚡ 快速筛词' },
                  { id: 'roots', label: '🧬 45 词根记词' },
                  { id: 'paraphrase', label: '336 同义替换' },
                  { id: 'collocations', label: '304 短语搭配' },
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
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              {screenedKnownCount > 0 && (
                <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 font-mono font-bold text-slate-600 dark:text-slate-300">
                  已筛过熟词 {screenedKnownCount} 词
                </span>
              )}
              {onGoDeck && (
                <button
                  type="button"
                  onClick={onGoDeck}
                  className="px-2.5 py-1 rounded-full bg-blue-600/10 hover:bg-blue-600/15 text-blue-700 dark:text-blue-300 font-bold inline-flex items-center gap-1 transition"
                >
                  <span>复习本（{enrolledVocabCards.length + enrolledCollocCards.length} 张）</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              )}
            </div>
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

          {/* Unified 9-Value topicTag Filter Bar — shown strictly on topic-indexed panes (Paraphrase & Collocations) */}
          {(vocabPane === 'collocations' || vocabPane === 'paraphrase') && (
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
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                {(
                  [
                    { id: 'rehab', title: '第 1 档 · 基础层', sub: '日常高频词（1,500 → 3,000 词）' },
                    { id: 'core', title: '第 2 档 · 核心层', sub: '进阶与学术常用词（3,000 → 5,000 词）' },
                    { id: 'mastery', title: '第 3 档 · 高阶层', sub: '高阶学术拓展词（5,000+ 词）' },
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
                      ⚡ 基础层推荐：先用「快速筛词」跳过认识的词，只把不熟的加入复习本
                    </div>
                    <div className="text-slate-600 dark:text-slate-300">
                      每次 40 词轻松推进；筛过的熟词与复习本里牢记的词分开统计，点错了可按 Z 键撤回。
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
                    立即开始快速筛词 →
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 px-0.5">
                <span>
                  选词加入复习（二选一）：<strong className="text-slate-700 dark:text-slate-200">⚡ 先筛再收</strong>（快速扫一遍，只把不熟词加入复习本）或{' '}
                  <strong className="text-slate-700 dark:text-slate-200">+25 加入复习</strong>（跳过筛选，直接批量加入并按遗忘曲线排期）
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {tierUnits.map((u) => {
                  const unitStats = chapterVocabStats.get(u.chapterId);
                  const enrolledCnt = unitStats?.enrolled || 0;
                  const knownCnt = unitStats?.known || 0;
                  return (
                    <div
                      key={u.chapterId}
                      className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1.5">
                        <div className="font-extrabold text-slate-900 dark:text-white line-clamp-1" title={u.title}>
                          {u.title}
                        </div>
                        <div className="text-slate-500 line-clamp-2">{u.subtitle}</div>
                        <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-[11px] font-mono">
                          <span className="text-slate-500">本组 {u.itemCount} 词</span>
                          {enrolledCnt > 0 && (
                            <span
                              data-unit-enrolled-badge={u.chapterId}
                              className="px-2 py-0.5 rounded-full bg-blue-600/10 text-blue-700 dark:text-blue-300 font-bold"
                            >
                              已加入复习 {enrolledCnt}
                            </span>
                          )}
                          {knownCnt > 0 && (
                            <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold">
                              已跳过熟词 {knownCnt}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          title="快速浏览英文，熟词直接跳过，只把不熟词加入复习本"
                          onClick={() => {
                            setScreenerChapterId(u.chapterId);
                            setVocabPane('screener');
                          }}
                          className="px-2.5 py-1.5 rounded-xl border border-blue-500/40 text-blue-700 dark:text-blue-300 font-bold hover:bg-blue-600/10 transition"
                        >
                          ⚡ 先筛再收
                        </button>
                        <button
                          type="button"
                          title="跳过筛选，直接把本组前 25 个词加入复习本，按遗忘曲线安排复习"
                          onClick={async () => {
                            const added = await enrollUnitToFsrs('reading_vocab', u.chapterId, 25);
                            const msg =
                              added > 0
                                ? `已从「${u.title}」加入 ${added} 张新词卡到复习本（已同步今日待复习）`
                                : `「${u.title}」前批词汇已全部在复习本中。`;
                            setRecentEnrollBanner({ message: msg, added });
                            onNotify(msg);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition"
                        >
                          +25 加入复习
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {vocabPane === 'screener' && (
            <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">加载快速筛词...</div>}>
              <QuickVocabScreener
                tier={ladderTier}
                initialChapterId={screenerChapterId}
                onNotify={onNotify}
                onExit={() => setVocabPane('ladder')}
              />
            </Suspense>
          )}

          {vocabPane === 'roots' && (
            <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">加载 45 词根记词...</div>}>
              <RootsWorkshopView onNotify={onNotify} />
            </Suspense>
          )}

          {vocabPane === 'paraphrase' && (
            <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">加载同义替换库...</div>}>
              <ParaphraseReflexView
                topicFilter={topicFilter === 'all' ? undefined : topicFilter}
                onNotify={onNotify}
              />
            </Suspense>
          )}

          {vocabPane === 'collocations' && (
            <div className="space-y-3">
              <div className="text-[11px] text-slate-500 px-0.5">
                写作 / 口语高分动宾短语搭配（可直接嵌进句子使用，如 <span className="font-mono">Governments should curb greenhouse gas emissions.</span>）· 支持按上方 9 大话题筛选、展开预览中文与发音，或批量加入复习本。
              </div>
              {filteredCollocChapters.length === 0 ? (
                <div className="p-8 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-xs text-slate-500">
                  当前主题「{formatUnifiedTopicLabel(topicFilter)}」暂无独立短语章（可切回全部主题查看全部 304 组短语搭配）。
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {filteredCollocChapters.map((c) => {
                    const enrolledCollocCnt = chapterCollocEnrolledCount.get(c.chapterId) || 0;
                    const isExpanded = expandedCollocChapterId === c.chapterId;
                    const chapterPhrases = collocItemsByChapter.get(c.chapterId) || [];
                    return (
                      <div
                        key={c.chapterId}
                        className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3 text-xs"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1 min-w-0">
                            <div className="font-extrabold text-slate-900 dark:text-white truncate" title={c.title}>
                              {c.title}
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5 text-slate-500">
                              <span>本主题 {c.itemCount} 组短语搭配</span>
                              {enrolledCollocCnt > 0 && (
                                <span className="px-2 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 font-mono font-bold text-[11px]">
                                  已加入复习 {enrolledCollocCnt}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedCollocChapterId((prev) =>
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
      )}

      {/* 2. PRONUNCIATION, SPELLING & GRAMMAR (4 Peer Sub-Tabs, Zero Deep Nesting) */}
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
                拼写与改错（{spellingUnits.length + outputCards.length} 组）
              </button>
              <button
                type="button"
                onClick={() => setClinicView('phonetics')}
                className={`px-3 py-1.5 rounded-lg ${
                  clinicView === 'phonetics' ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs' : 'text-slate-500'
                }`}
              >
                🎧 辨音与语流（14 组 + 8 条 + 3 卡）
              </button>
              <button
                type="button"
                onClick={() => setClinicView('sentences100')}
                className={`px-3 py-1.5 rounded-lg ${
                  clinicView === 'sentences100' ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs' : 'text-slate-500'
                }`}
              >
                🦴 句子骨架与长难句（9 讲 + 100 句）
              </button>
              <button
                type="button"
                data-clinic-builder-tab="true"
                onClick={() => setClinicView('builder')}
                className={`px-3 py-1.5 rounded-lg ${
                  clinicView === 'builder' ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs' : 'text-slate-500'
                }`}
              >
                ✍️ 核心微造句（60 句）
              </button>
            </div>
          </div>

          {clinicView === 'overview' ? (
            <div className="space-y-6">
              <div className="space-y-3">
                <div className="text-sm font-extrabold flex items-center gap-2">
                  <span>🎧 听力常见拼写易错点（{spellingUnits.length} 组专项练习）</span>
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
                                测试已达标（可重练）
                              </span>
                            )}
                            {prog?.status === 'mastered' && (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 font-bold text-[10px]">
                                已完成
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
                            开始 5 分钟练习 →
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
                    <span>✍️ 常见中式表达纠错（{outputCards.length} 组核心语法）</span>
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
                                  已完成
                                </span>
                              )}
                            </div>
                            <p className="text-slate-500">{c.subtitle}</p>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-slate-400">{c.questions.length} 道改错练习题</span>
                            <button
                              type="button"
                              onClick={() => onOpenClinicAtom(c.atomId)}
                              className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold"
                            >
                              开始改错练习 →
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Natural CTA from Overview to Micro Sentence Builder */}
              <div className="p-4 rounded-2xl border border-emerald-500/30 bg-emerald-50/60 dark:bg-emerald-950/20 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="space-y-0.5">
                  <div className="font-extrabold text-emerald-900 dark:text-emerald-200">
                    ✍️ 练完拼写与改错？去「核心微造句」把中文意图亲手拼成地道英文
                  </div>
                  <div className="text-slate-600 dark:text-slate-300">
                    6 组共 60 句高频骨架实操（动介铁搭 / 时态被动 / 后置定语 / 让步对比 / 职场表达），纯本地实时核对，练完一键收进复习本。
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setClinicView('builder')}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold inline-flex items-center gap-1 shrink-0 transition"
                >
                  <span>去练核心微造句</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : clinicView === 'phonetics' ? (
            <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">加载辨音与语流微课...</div>}>
              <PhoneticsClinicPanel onNotify={onNotify} />
            </Suspense>
          ) : clinicView === 'builder' ? (
            <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">加载 60 句核心微造句...</div>}>
              <SentenceBuilderView
                initialGroupId={activeBuilderGroupId}
                onJumpToSpine={(lessonId) => {
                  setActiveSpineLessonId(lessonId);
                  setClinicView('sentences100');
                }}
                onNotify={onNotify}
              />
            </Suspense>
          ) : (
            <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">加载句子骨架与 100 句长难句拆解...</div>}>
              <HundredSentencesView
                initialSpineLessonId={activeSpineLessonId}
                onJumpToBuilderGroup={(groupId) => {
                  setActiveBuilderGroupId(groupId);
                  setClinicView('builder');
                }}
                onNotify={onNotify}
              />
            </Suspense>
          )}
        </div>
      )}

      {/* 3. AUTHENTIC IMMERSION (FAUSA + Personal Articles + Bookmark Vault) */}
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
              《走遍美国》情景对话（全 26 集）
            </button>
            <button
              type="button"
              onClick={() => setImmersionPane('byoc')}
              className={`px-3.5 py-1.5 rounded-lg ${
                immersionPane === 'byoc' ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs' : 'text-slate-500'
              }`}
            >
              ✨ 精选精读库与自由导入
            </button>
            <button
              type="button"
              onClick={() => setImmersionPane('vault')}
              className={`px-3.5 py-1.5 rounded-lg ${
                immersionPane === 'vault' ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs' : 'text-slate-500'
              }`}
            >
              个人英文书签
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
              <div className="space-y-4">
                {/* Lightweight 2-view toggle: 16-Article Graded Library (default) vs Free Import */}
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <button
                    type="button"
                    data-byoc-subview-btn="library"
                    onClick={() => {
                      setByocSubView('library');
                      setActiveImmersionArticle(null);
                    }}
                    className={`px-3.5 py-2 rounded-xl border font-extrabold transition ${
                      byocSubView === 'library'
                        ? 'border-blue-600 bg-blue-600/8 text-blue-700 dark:text-blue-300'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    📚 精选分级精读库（16 篇）
                  </button>
                  <button
                    type="button"
                    data-byoc-subview-btn="free"
                    onClick={() => {
                      setByocSubView('free');
                      setActiveImmersionArticle(null);
                    }}
                    className={`px-3.5 py-2 rounded-xl border font-extrabold transition ${
                      byocSubView === 'free'
                        ? 'border-blue-600 bg-blue-600/8 text-blue-700 dark:text-blue-300'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    📋 自由导入（粘贴文章 / 拖入本地音频与字幕）
                  </button>
                </div>

                {byocSubView === 'library' && !activeImmersionArticle ? (
                  <ImmersionLibraryShelf
                    onSelectArticle={(article) => setActiveImmersionArticle(article)}
                    onSwitchToFreeImport={() => {
                      setActiveImmersionArticle(null);
                      setByocSubView('free');
                    }}
                  />
                ) : (
                  <ByocStudioView
                    initialArticle={activeImmersionArticle}
                    onBackToLibrary={
                      activeImmersionArticle ? () => setActiveImmersionArticle(null) : undefined
                    }
                    onNotify={onNotify}
                  />
                )}
              </div>
            ) : (
              <BookmarkVaultView onNotify={onNotify} />
            )}
          </Suspense>
        </div>
      )}
    </div>
  );
};
