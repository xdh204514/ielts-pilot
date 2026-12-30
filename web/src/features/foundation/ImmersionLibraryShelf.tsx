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

const COVERAGE_BADGE_CLS: Record<CoverageBandId, string> = {
  i_plus_1: 'bg-[var(--brand-subtle)] text-[var(--brand-text)] border-[var(--border-hairline)]',
  fluency: 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] border-[var(--border-hairline)]',
  challenge: 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] border-[var(--border-hairline)]',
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
      cls: 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] border-[var(--border-hairline)]',
    };
  }
  if (article.genre === 'stories_essays') {
    return {
      label: '文学体裁',
      cls: 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] border-[var(--border-hairline)]',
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
      <div className="surface-card rounded-2xl p-8 text-center text-xs text-[var(--ink-muted)]">
        正在加载多体裁分级精读库与个人词汇覆盖率雷达...
      </div>
    );
  }

  if (!pack || pack.articles.length === 0) {
    return (
      <div className="surface-card rounded-2xl p-8 text-center space-y-3 text-xs text-[var(--ink-secondary)]">
        <div>精读库数据包暂不可用，可先使用自由导入粘贴英文文章或字幕。</div>
        <button
          type="button"
          onClick={onSwitchToFreeImport}
          className="btn-editorial-primary px-4 py-2 text-xs inline-flex items-center gap-1.5"
        >
          <span>前往自由导入</span>
          <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <div data-immersion-library-shelf="true" className="space-y-4">
      {/* Header & 2D Filter Controls */}
      <div className="surface-card rounded-2xl p-5 sm:p-6 space-y-4 text-xs">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5 max-w-2xl">
            <h2 className="text-base font-semibold text-[var(--ink-primary)] flex items-center gap-2 tabular-nums">
              <BookOpen className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0" aria-hidden="true" />
              <span>精选多体裁分级精读库（{pack.articles.length} 篇）</span>
            </h2>
            <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
              结合当前词汇基线（<strong className="font-mono font-medium text-[var(--ink-primary)]">{baselineCefr}</strong>）与已掌握词条实时估算每篇文章的{' '}
              <strong className="font-medium text-[var(--ink-primary)]">i+1 匹配度</strong>；点开即可点句精听、离线双击查词入库与挖空复原。
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="px-2.5 py-1.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-mono tabular-nums font-medium">
              已精读 {completedArticleIds.size} / {pack.articles.length} 篇
            </span>
            <button
              type="button"
              data-immersion-byoc-entry="true"
              onClick={onSwitchToFreeImport}
              className="btn-editorial-secondary px-3.5 py-2 text-xs inline-flex items-center gap-1.5"
            >
              <FilePlus2 className="w-3.5 h-3.5 stroke-[1.75] shrink-0" aria-hidden="true" />
              <span>导入我的外刊 / 职场邮件 / 论文精读 (BYOC)</span>
              <ArrowRight className="w-3.5 h-3.5 stroke-[1.75] shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Row 1: CEFR Filter */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-[var(--border-hairline)]">
          <span className="font-medium text-[var(--ink-muted)] mr-1">难度筛选：</span>
          {CEFR_OPTIONS.map((lvl) => {
            const active = cefrFilter === lvl;
            const isRec = lvl !== 'all' && recommendedCefrs.includes(lvl);
            return (
              <button
                key={lvl}
                type="button"
                data-immersion-cefr-filter={lvl}
                onClick={() => setCefrFilter(lvl)}
                className={`px-3 py-1.5 rounded-[10px] text-xs font-medium transition inline-flex items-center gap-1.5 ${
                  active
                    ? 'bg-[var(--brand-primary)] text-[var(--brand-on-primary)]'
                    : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <span>{lvl === 'all' ? '全部难度' : lvl}</span>
                {isRec && (
                  <span className="inline-flex items-center gap-1 text-xs opacity-90">
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        active ? 'bg-white' : 'bg-[var(--brand-text)]'
                      }`}
                      aria-hidden="true"
                    />
                    <span>推荐</span>
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Row 2: Genre Filter */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-medium text-[var(--ink-muted)] mr-1">体裁筛选：</span>
          <button
            type="button"
            data-immersion-genre-filter="all"
            onClick={() => setGenreFilter('all')}
            className={`px-3 py-1.5 rounded-[10px] text-xs font-medium transition tabular-nums ${
              genreFilter === 'all'
                ? 'bg-[var(--brand-primary)] text-[var(--brand-on-primary)]'
                : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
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
              className={`px-3 py-1.5 rounded-[10px] text-xs font-medium transition ${
                genreFilter === g.genreId
                  ? 'bg-[var(--brand-primary)] text-[var(--brand-on-primary)]'
                  : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {g.title}
            </button>
          ))}
        </div>
      </div>

      {/* Article Matrix Grid */}
      {filtered.length === 0 ? (
        <div className="surface-card rounded-2xl p-8 text-center text-xs text-[var(--ink-muted)]">
          当前筛选条件下没有文章，请切换回「全部难度」或「全部体裁」。
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map(({ article, wpm, styleTag, coverage, isRecommended, isCompleted }) => (
            <div
              key={article.articleId}
              data-immersion-article-card={article.articleId}
              className="surface-card rounded-2xl p-5 flex flex-col justify-between gap-4 text-xs transition hover:border-[var(--border-strong)]"
            >
              <div className="space-y-2.5">
                {/* Top Meta Row */}
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-inset)] text-[var(--ink-primary)] font-mono font-medium text-xs">
                      {article.cefr}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium text-xs">
                      {genreLabelMap.get(article.genre) || article.genre}
                    </span>
                    {styleTag && (
                      <span
                        data-immersion-style-tag="true"
                        className={`px-2 py-0.5 rounded-md border font-medium text-xs ${styleTag.cls}`}
                      >
                        {styleTag.label}
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-muted)] text-xs font-medium">
                      {formatUnifiedTopicLabel(article.topicTag)}
                    </span>
                  </div>
                  {isCompleted ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--status-success)] font-medium text-xs">
                      <CheckCircle2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                      <span>已精读</span>
                    </span>
                  ) : isRecommended ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--brand-subtle)] text-[var(--brand-text)] font-medium text-xs">
                      <Sparkles className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                      <span>契合目标档</span>
                    </span>
                  ) : null}
                </div>

                {/* Titles & Summary */}
                <div className="space-y-1">
                  <h3
                    className="font-editorial-serif text-lg font-semibold text-[var(--ink-primary)] leading-snug line-clamp-1"
                    title={article.title}
                  >
                    {article.title}
                  </h3>
                  <div
                    className="text-xs sm:text-sm font-medium text-[var(--ink-secondary)] line-clamp-1"
                    title={article.zhTitle}
                  >
                    {article.zhTitle}
                  </div>
                </div>

                <p
                  className="text-xs sm:text-sm text-[var(--ink-secondary)] leading-relaxed line-clamp-2"
                  title={article.summaryZh}
                >
                  {article.summaryZh}
                </p>

                {/* Personal i+1 Coverage Badge */}
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <span
                    data-immersion-coverage-band={coverage.band}
                    className={`px-2 py-0.5 rounded-md border font-medium text-xs ${COVERAGE_BADGE_CLS[coverage.band]}`}
                  >
                    {coverage.badgeText}
                  </span>
                  {coverage.unknownCount > 0 && (
                    <span className="text-xs font-mono tabular-nums text-[var(--ink-muted)]">
                      疑似生词 {coverage.unknownCount} 词
                    </span>
                  )}
                </div>
              </div>

              {/* Footer Stats + Launch CTA */}
              <div className="pt-3 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2.5 text-xs text-[var(--ink-muted)] tabular-nums">
                  <span className="font-mono">{article.wordCount} 词</span>
                  {wpm !== null && (
                    <span
                      data-immersion-wpm={wpm}
                      className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-mono font-medium text-xs"
                    >
                      {wpm} WPM
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>约 {article.estimatedMinutes} 分钟</span>
                  </span>
                  <span
                    className="inline-flex items-center gap-1 text-[var(--ink-muted)]"
                    title={article.source.attribution || article.source.origin}
                  >
                    <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>{article.synthesisLabel || '合成语音（Kokoro）'}</span>
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectArticle(article)}
                  className="btn-editorial-primary px-3.5 py-2 text-xs inline-flex items-center gap-1.5 shrink-0"
                >
                  <Headphones className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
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
