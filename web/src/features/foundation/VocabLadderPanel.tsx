import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowRight, CheckCircle2, X } from 'lucide-react';
import { lazyWithRetry } from '../../app/lazyWithRetry';
import { db, enrollUnitToFsrs } from '../../db/db';

const QuickVocabScreener = lazyWithRetry(() =>
  import('./QuickVocabScreener').then((m) => ({ default: m.QuickVocabScreener }))
);

export interface VocabLadderPanelProps {
  initialMode?: 'ladder' | 'screener';
  onGoDeck?: () => void;
  onNotify: (msg: string) => void;
}

/**
 * V8.4a Independent Focused Studio: Grader Vocab Ladder + Quick Vocab Screener (`vocab_ladder`).
 */
export const VocabLadderPanel: React.FC<VocabLadderPanelProps> = ({
  initialMode = 'ladder',
  onGoDeck,
  onNotify,
}) => {
  const [mode, setMode] = useState<'ladder' | 'screener'>(initialMode);
  const [screenerChapterId, setScreenerChapterId] = useState<string | undefined>(undefined);
  const [ladderTier, setLadderTier] = useState<'rehab' | 'core' | 'mastery'>('rehab');
  const userSelectedTierRef = useRef(false);
  const [recentEnrollBanner, setRecentEnrollBanner] = useState<{
    message: string;
    added: number;
  } | null>(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    setRecentEnrollBanner(null);
  }, [mode]);

  const profile = useLiveQuery(() => db.profile.get('singleton'), []);
  const chapters =
    useLiveQuery(() => db.chapterMeta.where('tier').equals('reading_vocab').toArray(), []) ?? [];
  const screeningRows = useLiveQuery(() => db.vocabScreening.toArray(), []) ?? [];
  const enrolledVocabCards =
    useLiveQuery(() => db.fsrsCards.where('cardType').equals('vocab').toArray(), []) ?? [];

  useEffect(() => {
    if (userSelectedTierRef.current) return;
    const vocabLevel = profile?.catProfile?.dimLevels.vocab;
    if (typeof vocabLevel !== 'number') return;
    if (vocabLevel >= 4) {
      setLadderTier('mastery');
    } else if (vocabLevel >= 3) {
      setLadderTier('core');
    }
  }, [profile?.catProfile?.dimLevels.vocab]);

  const screenedKnownCount = useMemo(
    () => screeningRows.filter((r) => r.decision === 'known').length,
    [screeningRows]
  );

  const tierUnits = useMemo(() => {
    const filtered = chapters.filter((c) => (c.ladderTier || 'rehab') === ladderTier);
    return filtered.sort((a, b) => a.title.localeCompare(b.title, 'en', { numeric: true }));
  }, [chapters, ladderTier]);

  const tierChapterIds = useMemo(() => tierUnits.map((u) => u.chapterId), [tierUnits]);
  const tierReadingItems =
    useLiveQuery(
      () =>
        mode === 'ladder' && tierChapterIds.length > 0
          ? db.readingVocabItems.where('chapterId').anyOf(tierChapterIds).toArray()
          : [],
      [mode, tierChapterIds]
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

  return (
    <div data-vocab-ladder-studio="true" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 text-xs font-bold gap-0.5">
          <button
            type="button"
            onClick={() => setMode('ladder')}
            className={`px-3.5 py-1.5 rounded-lg transition ${
              mode === 'ladder'
                ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs'
                : 'text-slate-500'
            }`}
          >
            分级词表
          </button>
          <button
            type="button"
            onClick={() => setMode('screener')}
            className={`px-3.5 py-1.5 rounded-lg transition ${
              mode === 'screener'
                ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs'
                : 'text-slate-500'
            }`}
          >
            ⚡ 快速筛词
          </button>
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
              <span>词卡复习本（{enrolledVocabCards.length} 张）</span>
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

      {mode === 'ladder' ? (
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
                onClick={() => {
                  userSelectedTierRef.current = true;
                  setLadderTier(t.id);
                }}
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
                  setMode('screener');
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
                        setMode('screener');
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
      ) : (
        <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">加载快速筛词...</div>}>
          <QuickVocabScreener
            tier={ladderTier}
            initialChapterId={screenerChapterId}
            onNotify={onNotify}
            onExit={() => setMode('ladder')}
          />
        </Suspense>
      )}
    </div>
  );
};
