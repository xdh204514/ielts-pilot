import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowRight, CheckCircle2, Eye, Search, Volume2, X } from 'lucide-react';
import { lazyWithRetry } from '../../app/lazyWithRetry';
import {
  addOrGetFsrsCard,
  db,
  enrollUnitToFsrs,
  FSRS_MASTERED_STABILITY_DAYS,
  getStudyDayKey,
  hydrateProfileV9Defaults,
  loadV8GeneralChunks,
} from '../../db/db';
import { playPronunciation } from '../../engine/audioEngine';
import { FSRS_BACKLOG_OVERLOAD_THRESHOLD } from '../../engine/localPlannerL0';
import type {
  BenchmarkTrackId,
  ChapterMeta,
  ExamSyllabusTag,
  FsrsCardRecord,
  ReadingVocabItem,
} from '../../types/pack';
import type { GeneralChunkItem } from '../../types/v8';

const QuickVocabScreener = lazyWithRetry(() =>
  import('./QuickVocabScreener').then((m) => ({ default: m.QuickVocabScreener }))
);

export interface VocabLadderPanelProps {
  initialMode?: 'ladder' | 'screener';
  onGoDeck?: () => void;
  onNotify: (msg: string) => void;
}

export function hasExamSyllabusTag(
  item: {
    examTags?: readonly ExamSyllabusTag[];
    ieltsCore?: boolean;
    cet4Core?: boolean;
    cet6Core?: boolean;
  },
  tag: ExamSyllabusTag
): boolean {
  if (Array.isArray(item.examTags) && item.examTags.length > 0) {
    return item.examTags.includes(tag);
  }
  if (tag === 'cet4') return Boolean(item.cet4Core);
  if (tag === 'cet6') return Boolean(item.cet6Core);
  return Boolean(item.ieltsCore);
}

export interface SyllabusTrackCoverageEntry {
  trackId: BenchmarkTrackId;
  syllabusLabelZh: string;
  syllabusTargetWords: number;
  totalCoreItems: number;
  masteredCount: number;
  inProgressFsrsCount: number;
  activeCoveredCount: number;
  masteredPct: number;
  activeCoveredPct: number;
}

export interface MultiTrackSyllabusCoverageReport {
  uniqueVocabAndCollocCardIds: number;
  duplicateCardIdsDetected: number;
  byTrack: Record<BenchmarkTrackId, SyllabusTrackCoverageEntry>;
}

/**
 * Computes live multi-syllabus vocabulary & chunk coverage across CET-4 (4,500-word core),
 * CET-6 (6,000-word core), IELTS core, and General foundation from a single shared set of
 * Quick-Screened (`decision === 'known'`) items and FSRS cards — zero duplicate card creation.
 */
export function computeMultiTrackSyllabusCoverage(params: {
  vocabItems: readonly Pick<
    ReadingVocabItem,
    'itemId' | 'word' | 'examTags' | 'ieltsCore' | 'cet4Core' | 'cet6Core'
  >[];
  generalChunks?: readonly Pick<GeneralChunkItem, 'chunkId' | 'phrase' | 'examTags'>[];
  screeningRows: readonly { itemId: string; decision: string }[];
  fsrsCards: readonly Pick<FsrsCardRecord, 'cardId' | 'itemId' | 'cardType' | 'stability' | 'snapshot'>[];
}): MultiTrackSyllabusCoverageReport {
  const { vocabItems, generalChunks = [], screeningRows, fsrsCards } = params;
  const knownItemIds = new Set(
    screeningRows.filter((r) => r.decision === 'known').map((r) => r.itemId)
  );

  const relevantCards = fsrsCards.filter(
    (c) => c.cardType === 'vocab' || c.cardType === 'colloc'
  );
  const seenCardIds = new Set<string>();
  let duplicateCardIdsDetected = 0;
  const masteredCardItemIds = new Set<string>();
  const masteredHeadwords = new Set<string>();
  const enrolledCardItemIds = new Set<string>();
  const enrolledHeadwords = new Set<string>();

  for (const c of relevantCards) {
    if (seenCardIds.has(c.cardId)) {
      duplicateCardIdsDetected++;
    } else {
      seenCardIds.add(c.cardId);
    }
    enrolledCardItemIds.add(c.itemId);
    const hw = (c.snapshot.word || '').trim().toLowerCase();
    if (hw) enrolledHeadwords.add(hw);
    if (c.stability >= FSRS_MASTERED_STABILITY_DAYS) {
      masteredCardItemIds.add(c.itemId);
      if (hw) masteredHeadwords.add(hw);
    }
  }

  const buildEntry = (
    trackId: BenchmarkTrackId,
    syllabusLabelZh: string,
    syllabusTargetWords: number
  ): SyllabusTrackCoverageEntry => {
    let totalCoreItems = 0;
    let masteredCount = 0;
    let inProgressFsrsCount = 0;

    for (const v of vocabItems) {
      const included =
        trackId === 'general' ? true : hasExamSyllabusTag(v, trackId);
      if (!included) continue;
      totalCoreItems++;
      const wLow = v.word.trim().toLowerCase();
      const isMastered =
        knownItemIds.has(v.itemId) ||
        masteredCardItemIds.has(v.itemId) ||
        (Boolean(wLow) && masteredHeadwords.has(wLow));
      if (isMastered) {
        masteredCount++;
      } else if (
        enrolledCardItemIds.has(v.itemId) ||
        (Boolean(wLow) && enrolledHeadwords.has(wLow))
      ) {
        inProgressFsrsCount++;
      }
    }

    for (const ch of generalChunks) {
      const included =
        trackId === 'general'
          ? true
          : Array.isArray(ch.examTags) && ch.examTags.includes(trackId);
      if (!included) continue;
      totalCoreItems++;
      const gItemId = `gchunk:${ch.chunkId}`;
      const pLow = ch.phrase.trim().toLowerCase();
      if (masteredCardItemIds.has(gItemId) || (Boolean(pLow) && masteredHeadwords.has(pLow))) {
        masteredCount++;
      } else if (
        enrolledCardItemIds.has(gItemId) ||
        (Boolean(pLow) && enrolledHeadwords.has(pLow))
      ) {
        inProgressFsrsCount++;
      }
    }

    const denom = Math.max(1, totalCoreItems);
    const activeCoveredCount = masteredCount + inProgressFsrsCount;
    return {
      trackId,
      syllabusLabelZh,
      syllabusTargetWords,
      totalCoreItems,
      masteredCount,
      inProgressFsrsCount,
      activeCoveredCount,
      masteredPct: Math.min(100, Math.round((masteredCount / denom) * 100)),
      activeCoveredPct: Math.min(100, Math.round((activeCoveredCount / denom) * 100)),
    };
  };

  return {
    uniqueVocabAndCollocCardIds: seenCardIds.size,
    duplicateCardIdsDetected,
    byTrack: {
      cet4: buildEntry('cet4', '四级 4,500 词纲核心', 4500),
      cet6: buildEntry('cet6', '六级 6,000 词纲核心', 6000),
      ielts: buildEntry('ielts', '雅思核心学术词库', 5000),
      general: buildEntry('general', '通用高频核心词块库', 3500),
    },
  };
}

function getTrackCoreCoverage(
  trackId: BenchmarkTrackId,
  meta: Pick<ChapterMeta, 'itemCount' | 'ieltsCoreCount' | 'cet4CoreCount' | 'cet6CoreCount'>,
  items: readonly ReadingVocabItem[]
): { label: string; count: number; total: number; pct: number } {
  const total = Math.max(1, meta.itemCount || items.length || 1);
  if (trackId === 'cet4') {
    const count =
      items.length > 0
        ? items.filter((it) => hasExamSyllabusTag(it, 'cet4')).length
        : (meta.cet4CoreCount ?? 0);
    const pct = Math.min(100, Math.round((count / total) * 100));
    return { label: `四级核心覆盖 ${pct}%`, count, total, pct };
  }
  if (trackId === 'cet6') {
    const count =
      items.length > 0
        ? items.filter((it) => hasExamSyllabusTag(it, 'cet6')).length
        : (meta.cet6CoreCount ?? 0);
    const pct = Math.min(100, Math.round((count / total) * 100));
    return { label: `六级核心覆盖 ${pct}%`, count, total, pct };
  }
  if (trackId === 'ielts') {
    const count =
      items.length > 0
        ? items.filter((it) => hasExamSyllabusTag(it, 'ielts')).length
        : (meta.ieltsCoreCount ?? 0);
    const pct = Math.min(100, Math.round((count / total) * 100));
    return { label: `雅思核心覆盖 ${pct}%`, count, total, pct };
  }
  return { label: `通用高频核心 ${meta.itemCount || items.length} 词`, count: total, total, pct: 100 };
}

/**
 * V9 Vocab Ladder + Quick Screener + Unit Word-List Preview Drawer (`VocabStudioView` Tab 1):
 * - De-IELTSified tier & unit labels with dynamic `ieltsCore / cet4Core / cet6Core` track coverage badges.
 * - Unit word-list drawer preview + manual checkbox enrollment into FSRS.
 * - Consumes `StudyPlanRecord.newCardsQuota` and pauses batch enrollment advice when `dueCount > 80`.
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

  // Unit word-list drawer state (strictly default closed per Guardrails §1.1)
  const [previewChapterId, setPreviewChapterId] = useState<string | null>(null);
  const [drawerQuery, setDrawerQuery] = useState('');
  const [checkedItemIds, setCheckedItemIds] = useState<Record<string, boolean>>({});
  const [enrollingDrawer, setEnrollingDrawer] = useState(false);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    setRecentEnrollBanner(null);
  }, [mode]);

  useEffect(() => {
    setDrawerQuery('');
    setCheckedItemIds({});
  }, [previewChapterId]);

  const profile = useLiveQuery(() => db.profile.get('singleton'), []);
  const activeTrackId: BenchmarkTrackId = hydrateProfileV9Defaults(profile).activeTrackId || 'ielts';
  const todayKey = useMemo(() => getStudyDayKey(), []);
  const todayPlan = useLiveQuery(() => db.studyPlans.get(todayKey), [todayKey]);
  const dueTodayCount =
    useLiveQuery(() => db.fsrsCards.where('due').belowOrEqual(Date.now()).count(), []) ?? 0;

  const chapters =
    useLiveQuery(() => db.chapterMeta.where('tier').equals('reading_vocab').toArray(), []) ?? [];
  const allReadingVocabItems = useLiveQuery(() => db.readingVocabItems.toArray(), []) ?? [];
  const screeningRows = useLiveQuery(() => db.vocabScreening.toArray(), []) ?? [];
  const enrolledVocabCards =
    useLiveQuery(() => db.fsrsCards.where('cardType').equals('vocab').toArray(), []) ?? [];
  const enrolledCollocCards =
    useLiveQuery(() => db.fsrsCards.where('cardType').equals('colloc').toArray(), []) ?? [];
  const [generalChunksItems, setGeneralChunksItems] = useState<readonly GeneralChunkItem[]>([]);

  useEffect(() => {
    let alive = true;
    void loadV8GeneralChunks()
      .then((pack) => {
        if (alive && pack?.items) setGeneralChunksItems(pack.items);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const liveSyllabusCoverage = useMemo(
    () =>
      computeMultiTrackSyllabusCoverage({
        vocabItems: allReadingVocabItems,
        generalChunks: generalChunksItems,
        screeningRows,
        fsrsCards: [...enrolledVocabCards, ...enrolledCollocCards],
      }),
    [allReadingVocabItems, enrolledCollocCards, enrolledVocabCards, generalChunksItems, screeningRows]
  );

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

  const isBacklogOverloaded =
    dueTodayCount > FSRS_BACKLOG_OVERLOAD_THRESHOLD ||
    (todayPlan !== undefined && todayPlan.newCardsQuota === 0 && dueTodayCount > 0);
  const effectiveQuota = isBacklogOverloaded ? 0 : (todayPlan?.newCardsQuota ?? 12);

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

  const enrolledLookup = useMemo(() => {
    const itemIds = new Set(enrolledVocabCards.map((c) => c.itemId));
    const words = new Set(
      enrolledVocabCards.map((c) => (c.snapshot.word || '').trim().toLowerCase()).filter(Boolean)
    );
    return { itemIds, words };
  }, [enrolledVocabCards]);

  const knownItemIdSet = useMemo(
    () => new Set(screeningRows.filter((r) => r.decision === 'known').map((r) => r.itemId)),
    [screeningRows]
  );

  const itemsByChapter = useMemo(() => {
    const map = new Map<string, ReadingVocabItem[]>();
    for (const item of tierReadingItems) {
      const list = map.get(item.chapterId);
      if (list) list.push(item);
      else map.set(item.chapterId, [item]);
    }
    return map;
  }, [tierReadingItems]);

  const chapterVocabStats = useMemo(() => {
    const map = new Map<string, { enrolled: number; known: number }>();
    for (const item of tierReadingItems) {
      let stat = map.get(item.chapterId);
      if (!stat) {
        stat = { enrolled: 0, known: 0 };
        map.set(item.chapterId, stat);
      }
      if (
        enrolledLookup.itemIds.has(item.itemId) ||
        enrolledLookup.words.has(item.word.trim().toLowerCase())
      ) {
        stat.enrolled++;
      }
      if (knownItemIdSet.has(item.itemId)) {
        stat.known++;
      }
    }
    return map;
  }, [enrolledLookup, knownItemIdSet, tierReadingItems]);

  const tierCoverageSummary = useMemo(() => {
    const total = tierUnits.reduce((sum, u) => sum + u.itemCount, 0);
    if (total === 0) return null;
    if (activeTrackId === 'general') {
      return `通用英语底座 · 本档共 ${total} 核心词`;
    }
    const covered = tierUnits.reduce((sum, u) => {
      const items = itemsByChapter.get(u.chapterId) || [];
      return sum + getTrackCoreCoverage(activeTrackId, u, items).count;
    }, 0);
    const pct = Math.min(100, Math.round((covered / total) * 100));
    const trackLabel =
      activeTrackId === 'cet4' ? '四级核心' : activeTrackId === 'cet6' ? '六级核心' : '雅思核心';
    return `${trackLabel}覆盖 ${covered} / ${total} 词（${pct}%）`;
  }, [activeTrackId, itemsByChapter, tierUnits]);

  const previewChapter = useMemo(
    () => chapters.find((c) => c.chapterId === previewChapterId) || null,
    [chapters, previewChapterId]
  );

  const previewItems =
    useLiveQuery(
      () =>
        previewChapterId
          ? db.readingVocabItems.where('chapterId').equals(previewChapterId).toArray()
          : [],
      [previewChapterId]
    ) ?? [];

  const filteredPreviewItems = useMemo(() => {
    const q = drawerQuery.trim().toLowerCase();
    if (!q) return previewItems;
    return previewItems.filter(
      (it) =>
        it.word.toLowerCase().includes(q) ||
        it.zh.toLowerCase().includes(q) ||
        (it.pos || '').toLowerCase().includes(q)
    );
  }, [drawerQuery, previewItems]);

  const selectedDrawerItems = useMemo(
    () =>
      previewItems.filter(
        (it) =>
          checkedItemIds[it.itemId] &&
          !enrolledLookup.itemIds.has(it.itemId) &&
          !enrolledLookup.words.has(it.word.trim().toLowerCase())
      ),
    [checkedItemIds, enrolledLookup, previewItems]
  );

  const handleEnrollSelectedDrawerWords = async () => {
    if (!previewChapter || selectedDrawerItems.length === 0) return;
    setEnrollingDrawer(true);
    try {
      let added = 0;
      for (const item of selectedDrawerItems) {
        const res = await addOrGetFsrsCard({
          itemId: item.itemId,
          source: previewChapter.title,
          cardType: 'vocab',
          snapshot: {
            word: item.word,
            cardKind: 'reading_synonym',
            prompt: item.word,
            answers: [item.zh],
            phonetic: item.phonetic,
            pos: item.pos,
            zhHint: item.zh,
            contextSentence: item.exampleEn,
            topicTag: previewChapter.topicTag,
            detail: previewChapter.title,
          },
        });
        if (res.created) added++;
      }
      const msg =
        added > 0
          ? `已从「${previewChapter.title}」手动勾选入库 ${added} 张新词卡！`
          : '所选词汇均已在复习本中。';
      setCheckedItemIds({});
      setRecentEnrollBanner({ message: msg, added });
      onNotify(msg);
    } finally {
      setEnrollingDrawer(false);
    }
  };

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
          {tierCoverageSummary && (
            <span
              data-track-coverage-badge={activeTrackId}
              className="px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 font-bold"
            >
              🎯 {tierCoverageSummary}
            </span>
          )}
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

      {allReadingVocabItems.length > 0 && (
        <div
          data-live-syllabus-coverage={activeTrackId}
          className="px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 flex flex-wrap items-center justify-between gap-2.5 text-[11px]"
        >
          <div className="font-bold text-slate-700 dark:text-slate-200">
            🔗 一词多纲实时折算（零重复建卡）：当前【{liveSyllabusCoverage.byTrack[activeTrackId].syllabusLabelZh}】已掌握{' '}
            <span className="font-mono text-blue-600 dark:text-blue-400">
              {liveSyllabusCoverage.byTrack[activeTrackId].masteredCount} /{' '}
              {liveSyllabusCoverage.byTrack[activeTrackId].totalCoreItems}
            </span>{' '}
            （{liveSyllabusCoverage.byTrack[activeTrackId].masteredPct}%）
            {liveSyllabusCoverage.byTrack[activeTrackId].inProgressFsrsCount > 0 && (
              <span className="text-slate-500">
                {' '}· 复习中 +{liveSyllabusCoverage.byTrack[activeTrackId].inProgressFsrsCount}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
            {(['cet4', 'cet6', 'ielts'] as const).map((tid) => {
              const row = liveSyllabusCoverage.byTrack[tid];
              const isCur = tid === activeTrackId;
              const shortName = tid === 'cet4' ? 'CET-4' : tid === 'cet6' ? 'CET-6' : 'IELTS';
              return (
                <span
                  key={tid}
                  data-syllabus-pill={tid}
                  className={`px-2 py-0.5 rounded-full border ${
                    isCur
                      ? 'border-blue-500/40 bg-blue-500/10 text-blue-700 dark:text-blue-300 font-extrabold'
                      : 'border-slate-200 dark:border-slate-700 text-slate-500'
                  }`}
                >
                  {shortName} {row.masteredCount}/{row.totalCoreItems} ({row.masteredPct}%)
                </span>
              );
            })}
          </div>
        </div>
      )}

      {isBacklogOverloaded && (
        <div
          data-vocab-quota-paused="true"
          className="px-4 py-2.5 rounded-2xl border border-amber-500/40 bg-amber-50/70 dark:bg-amber-950/20 text-xs text-amber-900 dark:text-amber-200 font-semibold"
        >
          ⚠️ 当前复习本逾期积压 {dueTodayCount} 张（超过 {FSRS_BACKLOG_OVERLOAD_THRESHOLD} 张保护线）：今日新卡配额已自动暂停为 0 张，建议优先清空到期复习或仅用「⚡ 快速筛词」跳过熟词。
        </div>
      )}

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
                {
                  id: 'rehab',
                  title: '第 1 档 · 通用基础层（A2 → B1）',
                  sub: '日常高频核心词（NGSL 基础频段 · 1,500 → 3,000 词）',
                },
                {
                  id: 'core',
                  title: '第 2 档 · 进阶桥梁层（B1 → B2）',
                  sub: '跨场景通用进阶与书面高频词（3,000 → 5,000 词）',
                },
                {
                  id: 'mastery',
                  title: '第 3 档 · 学术拓展层（B2 → C1）',
                  sub: '学术阅读与原版高阶拓展词（NAWL · 5,000+ 词）',
                },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                data-vocab-tier-btn={t.id}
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
              选词方式：<strong className="text-slate-700 dark:text-slate-200">预览词表</strong>（抽屉勾选任意生词入库）、{' '}
              <strong className="text-slate-700 dark:text-slate-200">⚡ 先筛再收</strong>（快速跳过熟词）或{' '}
              <strong className="text-slate-700 dark:text-slate-200">+25 加入复习</strong>（今日建议新卡配额：{effectiveQuota} 张）
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {tierUnits.map((u) => {
              const unitStats = chapterVocabStats.get(u.chapterId);
              const enrolledCnt = unitStats?.enrolled || 0;
              const knownCnt = unitStats?.known || 0;
              const unitItems = itemsByChapter.get(u.chapterId) || [];
              const cov = getTrackCoreCoverage(activeTrackId, u, unitItems);
              return (
                <div
                  key={u.chapterId}
                  data-vocab-unit-card={u.chapterId}
                  className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between gap-3 text-xs"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-extrabold text-slate-900 dark:text-white line-clamp-1" title={u.title}>
                        {u.title}
                      </div>
                      <span
                        data-unit-track-badge={u.chapterId}
                        className="px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 font-bold text-[10px] shrink-0"
                      >
                        {cov.label}
                      </span>
                    </div>
                    <div className="text-slate-500 line-clamp-2" title={u.subtitle}>
                      {u.subtitle}
                    </div>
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
                  <div className="flex flex-wrap items-center justify-end gap-1.5">
                    <button
                      type="button"
                      data-unit-preview-btn={u.chapterId}
                      onClick={() => setPreviewChapterId(u.chapterId)}
                      className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-500 text-slate-700 dark:text-slate-200 font-bold inline-flex items-center gap-1 transition"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>预览词表</span>
                    </button>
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
                    {!isBacklogOverloaded && (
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
                    )}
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

      {/* Unit Word-List Drawer Preview + Manual Checkbox FSRS Enrollment */}
      {previewChapter && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex justify-end">
          <div
            data-unit-wordlist-drawer={previewChapter.chapterId}
            className="w-full max-w-xl h-full bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col text-xs"
          >
            <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <div
                  className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white truncate"
                  title={previewChapter.title}
                >
                  📋 {previewChapter.title}
                </div>
                <p className="text-slate-500">
                  共 {previewItems.length} 词 · 手动勾选需要重点背诵的生词一键加入 FSRS 复习本
                </p>
              </div>
              <button
                type="button"
                data-drawer-close-btn="true"
                aria-label="关闭词表抽屉"
                onClick={() => setPreviewChapterId(null)}
                className="p-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-50/70 dark:bg-slate-950/50">
              <div className="relative flex-1 min-w-[160px]">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  data-drawer-word-search="true"
                  value={drawerQuery}
                  onChange={(e) => setDrawerQuery(e.target.value)}
                  placeholder="搜索本单元单词或释义..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                />
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  data-drawer-select-all="true"
                  onClick={() => {
                    const next: Record<string, boolean> = { ...checkedItemIds };
                    for (const it of filteredPreviewItems) {
                      const already =
                        enrolledLookup.itemIds.has(it.itemId) ||
                        enrolledLookup.words.has(it.word.trim().toLowerCase());
                      if (!already) next[it.itemId] = true;
                    }
                    setCheckedItemIds(next);
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-blue-500 font-bold"
                >
                  全选未入库
                </button>
                {Object.values(checkedItemIds).some(Boolean) && (
                  <button
                    type="button"
                    onClick={() => setCheckedItemIds({})}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 font-bold"
                  >
                    清空
                  </button>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 px-4">
              {filteredPreviewItems.map((it) => {
                const isEnrolled =
                  enrolledLookup.itemIds.has(it.itemId) ||
                  enrolledLookup.words.has(it.word.trim().toLowerCase());
                const isKnown = knownItemIdSet.has(it.itemId);
                const checked = isEnrolled || Boolean(checkedItemIds[it.itemId]);
                const matchesActiveTrack =
                  activeTrackId === 'cet4'
                    ? hasExamSyllabusTag(it, 'cet4')
                    : activeTrackId === 'cet6'
                      ? hasExamSyllabusTag(it, 'cet6')
                      : activeTrackId === 'ielts'
                        ? hasExamSyllabusTag(it, 'ielts')
                        : false;

                return (
                  <label
                    key={it.itemId}
                    data-drawer-word-row={it.word}
                    className={`py-2.5 flex items-start justify-between gap-3 ${
                      isEnrolled ? 'opacity-70' : 'cursor-pointer hover:bg-slate-50/70 dark:hover:bg-slate-800/30'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <input
                        type="checkbox"
                        data-drawer-word-checkbox={it.itemId}
                        disabled={isEnrolled}
                        checked={checked}
                        onChange={(e) =>
                          setCheckedItemIds((prev) => ({
                            ...prev,
                            [it.itemId]: e.target.checked,
                          }))
                        }
                        className="mt-1 rounded border-slate-300"
                      />
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono font-extrabold text-sm text-slate-900 dark:text-white">
                            {it.word}
                          </span>
                          {it.phonetic && (
                            <span className="font-mono text-[11px] text-slate-400">{it.phonetic}</span>
                          )}
                          {it.pos && (
                            <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-mono text-slate-500">
                              {it.pos}
                            </span>
                          )}
                          {matchesActiveTrack && (
                            <span className="px-1.5 py-0.5 rounded bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 text-[10px] font-bold">
                              {activeTrackId === 'cet4'
                                ? '四级核心'
                                : activeTrackId === 'cet6'
                                  ? '六级核心'
                                  : '雅思核心'}
                            </span>
                          )}
                        </div>
                        <div className="text-slate-600 dark:text-slate-300 leading-snug">{it.zh}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        aria-label={`朗读 ${it.word}`}
                        onClick={(e) => {
                          e.preventDefault();
                          playPronunciation({ text: it.word, wordOnly: it.word });
                        }}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-blue-600"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                      {isEnrolled ? (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 font-bold text-[10px]">
                          已在复习本
                        </span>
                      ) : isKnown ? (
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 font-semibold text-[10px]">
                          已标熟词
                        </span>
                      ) : null}
                    </div>
                  </label>
                );
              })}
            </div>

            <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 bg-white dark:bg-slate-900">
              <span className="text-slate-500">
                已勾选 <strong className="font-mono text-slate-900 dark:text-white">{selectedDrawerItems.length}</strong> 个新词
              </span>
              <button
                type="button"
                data-drawer-enroll-selected="true"
                disabled={selectedDrawerItems.length === 0 || enrollingDrawer}
                onClick={() => void handleEnrollSelectedDrawerWords()}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white font-extrabold transition"
              >
                {enrollingDrawer
                  ? '入库中...'
                  : `将已勾选 ${selectedDrawerItems.length} 词加入复习本`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
