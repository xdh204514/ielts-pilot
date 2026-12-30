import React, { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  FilePlus2,
  Headphones,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { db, FSRS_MASTERED_STABILITY_DAYS, loadV8ImmersionLibrary } from '../../db/db';
import {
  evaluateImmersionCoverage,
  getRecommendedCefrsForTargetLevel,
  vocabDimLevelToBaselineCefr,
  type CoverageBandId,
} from '../../engine/byocEngine';
import { formatUnifiedTopicLabel } from '../../engine/semanticTokens';
import { loadLookupDictionary, type LookupDictPack } from '../../engine/wordLookup';
import type {
  ImmersionArticle,
  ImmersionCefr,
  ImmersionGenreId,
  V8ImmersionLibraryPack,
} from '../../types/v8';

interface ImmersionLibraryShelfProps {
  onSelectArticle: (article: ImmersionArticle) => void;
  onSwitchToFreeImport: () => void;
}

const CEFR_OPTIONS: ReadonlyArray<'all' | ImmersionCefr> = ['all', 'A2', 'B1', 'B2', 'C1'];

const CEFR_BADGE_CLS: Record<ImmersionCefr, string> = {
  A2: 'bg-sky-500/12 text-sky-700 dark:text-sky-300 border-sky-500/30',
  B1: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  B2: 'bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 border-indigo-500/30',
  C1: 'bg-violet-500/12 text-violet-700 dark:text-violet-300 border-violet-500/30',
};

const COVERAGE_BADGE_CLS: Record<CoverageBandId, string> = {
  i_plus_1:
    'bg-emerald-500/12 text-emerald-800 dark:text-emerald-200 border-emerald-500/35',
  fluency:
    'bg-slate-500/12 text-slate-700 dark:text-slate-300 border-slate-400/35',
  challenge:
    'bg-amber-500/15 text-amber-800 dark:text-amber-200 border-amber-500/35',
};

function computeArticleWpm(article: ImmersionArticle): number | null {
  const durSec =
    article.durationSec && article.durationSec > 0
      ? article.durationSec
      : article.cues && article.cues.length > 0
        ? article.cues[article.cues.length - 1].endSec
        : 0;
  if (!durSec || durSec <= 0 || !article.wordCount) return null;
  return Math.round((article.wordCount / durSec) * 60);
}

function getArticleStyleTag(
  article: ImmersionArticle
): { label: string; cls: string } | null {
  if (
    article.genre === 'speeches_opinion' &&
    (/speech|1[89]\d{2}/i.test(article.source.origin || '') || /\(1[89]\d{2}\)/.test(article.title))
  ) {
    return {
      label: '历史演讲',
      cls: 'bg-amber-500/12 text-amber-800 dark:text-amber-300 border-amber-500/30',
    };
  }
  if (article.genre === 'stories_essays') {
    return {
      label: '文学体裁',
      cls: 'bg-rose-500/12 text-rose-800 dark:text-rose-300 border-rose-500/30',
    };
  }
  return null;
}

export const ImmersionLibraryShelf: React.FC<ImmersionLibraryShelfProps> = ({
  onSelectArticle,
  onSwitchToFreeImport,
}) => {
  const [pack, setPack] = useState<V8ImmersionLibraryPack | null>(null);
  const [dict, setDict] = useState<LookupDictPack | null>(null);
  const [loading, setLoading] = useState(true);
  const [cefrFilter, setCefrFilter] = useState<'all' | ImmersionCefr>('all');
  const [genreFilter, setGenreFilter] = useState<'all' | ImmersionGenreId>('all');

  const profile = useLiveQuery(() => db.profile.get('singleton'), []);
  const fsrsCards = useLiveQuery(() => db.fsrsCards.toArray(), []) ?? [];
  const screenedKnown =
    useLiveQuery(() => db.vocabScreening.where('decision').equals('known').toArray(), []) ?? [];
  const completedRows =
    useLiveQuery(
      () => db.itemProgress.where('module').equals('immersion_library').toArray(),
      []
    ) ?? [];

  useEffect(() => {
    let alive = true;
    void Promise.all([
      loadV8ImmersionLibrary().catch(() => null),
      loadLookupDictionary().catch(() => null),
    ]).then(([lib, d]) => {
      if (!alive) return;
      setPack(lib);
      setDict(d);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, []);

  const recommendedCefrs = useMemo(
    () => getRecommendedCefrsForTargetLevel(profile?.targetLevel),
    [profile?.targetLevel]
  );

  const completedArticleIds = useMemo(() => {
    const set = new Set<string>();
    for (const row of completedRows) {
      if (row.status === 'mastered') {
        set.add(row.itemId.replace(/^immersion:/, ''));
      }
    }
    return set;
  }, [completedRows]);

  const { knownWords, enrolledWords } = useMemo(() => {
    const known = new Set<string>();
    const enrolled = new Set<string>();
    for (const c of fsrsCards) {
      if (c.cardType === 'vocab' || c.cardType === 'spell') {
        const w = (c.snapshot.word || '').trim().toLowerCase();
        if (w) {
          enrolled.add(w);
          if (c.reps > 0 && c.stability >= FSRS_MASTERED_STABILITY_DAYS) {
            known.add(w);
          }
        }
      }
    }
    for (const s of screenedKnown) {
      const m = s.itemId.match(/([a-z][a-z'-]+)$/i);
      if (m) known.add(m[1].toLowerCase());
    }
    return { knownWords: known, enrolledWords: enrolled };
  }, [fsrsCards, screenedKnown]);

  const genreLabelMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const g of pack?.genres ?? []) {
      map.set(g.genreId, g.title);
    }
    return map;
  }, [pack]);

  const baselineCefr = useMemo(
    () => vocabDimLevelToBaselineCefr(profile?.catProfile?.dimLevels.vocab),
    [profile?.catProfile?.dimLevels.vocab]
  );

  const enrichedArticles = useMemo(() => {
    if (!pack) return [];
    return pack.articles.map((article) => ({
      article,
      wpm: computeArticleWpm(article),
      styleTag: getArticleStyleTag(article),
      coverage: evaluateImmersionCoverage({
        text: article.text,
        dict,
        knownWords,
        enrolledWords,
        baselineCefr,
      }),
      isRecommended: recommendedCefrs.includes(article.cefr),
      isCompleted: completedArticleIds.has(article.articleId),
    }));
  }, [pack, dict, knownWords, enrolledWords, baselineCefr, recommendedCefrs, completedArticleIds]);

  const filtered = useMemo(() => {
    return enrichedArticles.filter(({ article }) => {
      if (cefrFilter !== 'all' && article.cefr !== cefrFilter) return false;
      if (genreFilter !== 'all' && article.genre !== genreFilter) return false;
      return true;
    });
  }, [enrichedArticles, cefrFilter, genreFilter]);

  if (loading) {
    return (
      <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center text-xs text-slate-500">
        正在加载 16 篇多体裁分级精读库与个人词汇覆盖率雷达...
      </div>
    );
  }

  if (!pack || pack.articles.length === 0) {
    return (
      <div className="p-8 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-3 text-xs text-slate-500">
        <div>精读库数据包暂不可用，可先使用自由导入粘贴英文文章或字幕。</div>
        <button
          type="button"
          onClick={onSwitchToFreeImport}
          className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold"
        >
          前往自由导入 →
        </button>
      </div>
    );
  }

  return (
    <div data-immersion-library-shelf="true" className="space-y-4">
      {/* Header & 2D Filter Controls */}
      <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3.5 text-xs">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1 max-w-2xl">
            <div className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2 tabular-nums">
              <BookOpen className="w-4 h-4 text-blue-600 shrink-0" />
              <span>精选多体裁分级精读库（{pack.articles.length} 篇 · 全配句级音频）</span>
            </div>
            <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">
              4 大体裁 × 4 档难度（A2–C1），结合你当前词汇基线（<strong className="font-mono text-slate-800 dark:text-slate-200">{baselineCefr}</strong>）与已掌握词汇实时计算每篇文章的个人{' '}
              <strong className="text-emerald-700 dark:text-emerald-300">i+1 匹配度</strong>；点开即可点句精听、离线双击查词入复习库与挖空复原。
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-mono tabular-nums font-bold">
              已精读 {completedArticleIds.size} / {pack.articles.length} 篇
            </span>
            <button
              type="button"
              data-immersion-byoc-entry="true"
              onClick={onSwitchToFreeImport}
              className="px-3.5 py-2 rounded-xl border border-indigo-500/35 bg-indigo-500/10 hover:bg-indigo-500/15 hover:border-indigo-500/60 font-semibold text-indigo-700 dark:text-indigo-300 inline-flex items-center gap-1.5 transition"
            >
              <FilePlus2 className="w-3.5 h-3.5 shrink-0" />
              <span>导入我的外刊 / 职场邮件 / 论文精读 (BYOC)</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          </div>
        </div>

        {/* Row 1: CEFR Filter */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-bold text-slate-500 mr-1">难度筛选：</span>
          {CEFR_OPTIONS.map((lvl) => {
            const active = cefrFilter === lvl;
            const isRec = lvl !== 'all' && recommendedCefrs.includes(lvl);
            return (
              <button
                key={lvl}
                type="button"
                data-immersion-cefr-filter={lvl}
                onClick={() => setCefrFilter(lvl)}
                className={`px-2.5 py-1 rounded-full font-bold transition inline-flex items-center gap-1 ${
                  active
                    ? 'bg-blue-600 text-white'
                    : isRec
                      ? 'bg-emerald-500/10 text-emerald-800 dark:text-emerald-200 border border-emerald-500/35 hover:bg-emerald-500/20'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <span>{lvl === 'all' ? '全部难度' : lvl}</span>
                {isRec && (
                  <span
                    className={`text-[10px] px-1 rounded ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-emerald-600/15 text-emerald-700 dark:text-emerald-300'
                    }`}
                  >
                    推荐
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Row 2: Genre Filter */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-bold text-slate-500 mr-1">体裁筛选：</span>
          <button
            type="button"
            data-immersion-genre-filter="all"
            onClick={() => setGenreFilter('all')}
            className={`px-2.5 py-1 rounded-full font-bold transition ${
              genreFilter === 'all'
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            全部体裁（{pack.articles.length}）
          </button>
          {pack.genres.map((g) => (
            <button
              key={g.genreId}
              type="button"
              data-immersion-genre-filter={g.genreId}
              onClick={() => setGenreFilter(g.genreId)}
              title={g.subtitle}
              className={`px-2.5 py-1 rounded-full font-bold transition ${
                genreFilter === g.genreId
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {g.title}
            </button>
          ))}
        </div>
      </div>

      {/* Article Matrix Grid */}
      {filtered.length === 0 ? (
        <div className="p-8 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-xs text-slate-500">
          当前筛选条件下没有文章，请切换回「全部难度」或「全部体裁」。
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filtered.map(({ article, wpm, styleTag, coverage, isRecommended, isCompleted }) => (
            <div
              key={article.articleId}
              data-immersion-article-card={article.articleId}
              className={`p-4 rounded-2xl border bg-white dark:bg-slate-900 flex flex-col justify-between gap-3 text-xs transition hover:border-blue-500/60 ${
                isRecommended
                  ? 'border-emerald-500/35 shadow-2xs'
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="space-y-2">
                {/* Top Meta Row */}
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`px-2 py-0.5 rounded-md border font-mono font-extrabold text-[11px] ${CEFR_BADGE_CLS[article.cefr]}`}
                    >
                      {article.cefr}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold text-[11px]">
                      {genreLabelMap.get(article.genre) || article.genre}
                    </span>
                    {styleTag && (
                      <span
                        data-immersion-style-tag="true"
                        className={`px-2 py-0.5 rounded-md border font-bold text-[10px] ${styleTag.cls}`}
                      >
                        {styleTag.label}
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 text-[10px] font-medium">
                      {formatUnifiedTopicLabel(article.topicTag)}
                    </span>
                  </div>
                  {isCompleted ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 font-bold text-[11px]">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>已精读</span>
                    </span>
                  ) : isRecommended ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-600/10 text-blue-700 dark:text-blue-300 font-bold text-[10px]">
                      <Sparkles className="w-3 h-3" />
                      <span>契合目标档</span>
                    </span>
                  ) : null}
                </div>

                {/* Titles & Summary */}
                <div className="space-y-0.5">
                  <h3
                    className="text-sm font-extrabold text-slate-900 dark:text-white leading-snug line-clamp-1"
                    title={article.title}
                  >
                    {article.title}
                  </h3>
                  <div
                    className="text-xs font-bold text-slate-600 dark:text-slate-300 line-clamp-1"
                    title={article.zhTitle}
                  >
                    {article.zhTitle}
                  </div>
                </div>

                <p
                  className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-6 line-clamp-2"
                  title={article.summaryZh}
                >
                  {article.summaryZh}
                </p>

                {/* Personal i+1 Coverage Badge */}
                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  <span
                    data-immersion-coverage-band={coverage.band}
                    className={`px-2.5 py-0.5 rounded-full border font-bold text-[11px] ${COVERAGE_BADGE_CLS[coverage.band]}`}
                  >
                    {coverage.badgeText}
                  </span>
                  {coverage.unknownCount > 0 && (
                    <span className="text-[11px] font-mono text-slate-400">
                      疑似生词 {coverage.unknownCount} 词
                    </span>
                  )}
                </div>
              </div>

              {/* Footer Stats + Launch CTA */}
              <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-slate-500">
                  <span className="font-mono">{article.wordCount} 词</span>
                  {wpm !== null && (
                    <span
                      data-immersion-wpm={wpm}
                      className={`px-1.5 py-0.5 rounded font-mono font-bold ${
                        wpm >= 165
                          ? 'bg-amber-500/12 text-amber-800 dark:text-amber-300'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {wpm} WPM
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>约 {article.estimatedMinutes} 分钟</span>
                  </span>
                  <span
                    className="inline-flex items-center gap-1 text-slate-400"
                    title={article.source.attribution || article.source.origin}
                  >
                    <Volume2 className="w-3 h-3" />
                    <span>{article.synthesisLabel || '合成语音（Kokoro）'}</span>
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectArticle(article)}
                  className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold inline-flex items-center gap-1.5 transition shrink-0"
                >
                  <Headphones className="w-3.5 h-3.5" />
                  <span>{isCompleted ? '重温精读' : '开始精读精听'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
