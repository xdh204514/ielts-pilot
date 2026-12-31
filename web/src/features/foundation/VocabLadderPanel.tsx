import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Eye,
  Layers,
  Search,
  Target,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import { FluidModalShell, OpticalClipTabs } from '../../components/FluidMotion';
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

  const tierLabelShort =
    ladderTier === 'rehab'
      ? '第 1 档基础层'
      : ladderTier === 'core'
        ? '第 2 档进阶层'
        : '第 3 档拓展层';

  const tierChapterIdSet = useMemo(() => new Set(tierChapterIds), [tierChapterIds]);
  const activeTierProgress = useMemo(() => {
    let total = 0;
    let covered = 0;
    for (const item of allReadingVocabItems) {
      if (!tierChapterIdSet.has(item.chapterId)) continue;
      total++;
      const wLow = item.word.trim().toLowerCase();
      if (
        knownItemIdSet.has(item.itemId) ||
        enrolledLookup.itemIds.has(item.itemId) ||
        (Boolean(wLow) && enrolledLookup.words.has(wLow))
      ) {
        covered++;
      }
    }
    const fallbackTotal = total || tierUnits.reduce((s, u) => s + u.itemCount, 0);
    return { covered, total: fallbackTotal };
  }, [allReadingVocabItems, enrolledLookup, knownItemIdSet, tierChapterIdSet, tierUnits]);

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
    <div data-vocab-ladder-studio="true" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <OpticalClipTabs
          items={[
            { id: 'ladder', label: '分级词表' },
            {
              id: 'screener',
              label: '快速筛词',
              icon: <Zap className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />,
            },
          ]}
          value={mode}
          onChange={(id) => setMode(id as 'ladder' | 'screener')}
          variant="elevated-card"
          ariaLabel="词梯模式"
        />

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {tierCoverageSummary && (
            <span
              data-track-coverage-badge={activeTrackId}
              className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium inline-flex items-center gap-1.5"
            >
              <Target className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>{tierCoverageSummary}</span>
            </span>
          )}
          {screenedKnownCount > 0 && (
            <span className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] font-mono tabular-nums font-medium text-[var(--ink-secondary)]">
              已筛过熟词 {screenedKnownCount} 词
            </span>
          )}
          {onGoDeck && (
            <button
              type="button"
              onClick={onGoDeck}
              className="min-h-[44px] sm:min-h-[38px] px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] font-medium inline-flex items-center gap-1.5 transition-colors"
            >
              <span>词卡复习本（{enrolledVocabCards.length} 张）</span>
              <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {allReadingVocabItems.length > 0 && (
        <details
          data-live-syllabus-coverage={activeTrackId}
          className="group rounded-xl bg-[var(--surface-inset)]/70 px-3.5 py-2 text-xs"
        >
          <summary className="list-none cursor-pointer min-h-[36px] flex flex-wrap items-center justify-between gap-2 select-none text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors">
            <span className="font-medium inline-flex flex-wrap items-center gap-1.5">
              <Layers
                className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-muted)] shrink-0"
                aria-hidden="true"
              />
              <span>
                当前{tierLabelShort}已推进{' '}
                <strong className="font-mono tabular-nums font-semibold text-[var(--ink-primary)]">
                  {activeTierProgress.covered} / {activeTierProgress.total}
                </strong>{' '}
                词
                {enrolledVocabCards.length > 0 && (
                  <span className="text-[var(--ink-muted)]">
                    {' '}· 复习库词卡 {enrolledVocabCards.length} 张
                  </span>
                )}
              </span>
            </span>
            <span className="inline-flex items-center gap-1 text-[var(--ink-muted)] group-hover:text-[var(--ink-primary)] font-medium">
              <span>多考纲折算总览</span>
              <ChevronDown
                className="w-3.5 h-3.5 stroke-[1.75] transition-transform duration-200 group-open:rotate-180 shrink-0"
                aria-hidden="true"
              />
            </span>
          </summary>

          <div className="pt-2.5 mt-2 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2.5">
            <div className="font-medium text-[var(--ink-secondary)] inline-flex flex-wrap items-center gap-1.5">
              <span>
                一词多纲实时折算：当前【{liveSyllabusCoverage.byTrack[activeTrackId].syllabusLabelZh}】已掌握{' '}
                <span className="font-mono tabular-nums font-semibold text-[var(--ink-primary)]">
                  {liveSyllabusCoverage.byTrack[activeTrackId].masteredCount} /{' '}
                  {liveSyllabusCoverage.byTrack[activeTrackId].totalCoreItems}
                </span>{' '}
                （{liveSyllabusCoverage.byTrack[activeTrackId].masteredPct}%）
                {liveSyllabusCoverage.byTrack[activeTrackId].inProgressFsrsCount > 0 && (
                  <span className="text-[var(--ink-muted)]">
                    {' '}· 复习中 +{liveSyllabusCoverage.byTrack[activeTrackId].inProgressFsrsCount}
                  </span>
                )}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 font-mono tabular-nums text-xs">
              {(['cet4', 'cet6', 'ielts'] as const).map((tid) => {
                const row = liveSyllabusCoverage.byTrack[tid];
                const isCur = tid === activeTrackId;
                const shortName = tid === 'cet4' ? 'CET-4' : tid === 'cet6' ? 'CET-6' : 'IELTS';
                return (
                  <span
                    key={tid}
                    data-syllabus-pill={tid}
                    className={`px-2 py-0.5 rounded-md font-medium ${
                      isCur
                        ? 'bg-[var(--brand-subtle)] text-[var(--brand-text)]'
                        : 'bg-[var(--surface-card)] text-[var(--ink-secondary)]'
                    }`}
                  >
                    {shortName} {row.masteredCount}/{row.totalCoreItems} ({row.masteredPct}%)
                  </span>
                );
              })}
            </div>
          </div>
        </details>
      )}

      {isBacklogOverloaded && (
        <div
          data-vocab-quota-paused="true"
          className="border-l-2 border-[var(--status-warning)] pl-4 py-1.5 flex items-start gap-2.5 text-xs sm:text-sm text-[var(--ink-secondary)] leading-relaxed"
        >
          <AlertTriangle
            className="w-4 h-4 stroke-[1.75] text-[var(--status-warning)] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div>
            当前复习本逾期积压{' '}
            <span className="font-mono tabular-nums font-medium text-[var(--ink-primary)]">
              {dueTodayCount}
            </span>{' '}
            张（超过 {FSRS_BACKLOG_OVERLOAD_THRESHOLD} 张保护线）：今日新卡配额已自动暂停为 0 张，建议优先清空到期复习或仅用
            <span className="inline-flex items-center gap-0.5 font-medium text-[var(--ink-primary)] mx-1">
              <Zap className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>快速筛词</span>
            </span>
            跳过熟词。
          </div>
        </div>
      )}

      {recentEnrollBanner && (
        <div
          data-enroll-feedback-banner="true"
          className="px-4 py-3 rounded-2xl surface-card border-l-2 border-l-[var(--status-success)] flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm animate-fade-up"
        >
          <div className="flex items-center gap-2 text-[var(--ink-primary)] font-medium">
            <CheckCircle2
              className="w-4 h-4 stroke-[1.75] text-[var(--status-success)] shrink-0"
              aria-hidden="true"
            />
            <span>{recentEnrollBanner.message}</span>
          </div>
          <div className="flex items-center gap-2">
            {onGoDeck && (
              <button
                type="button"
                onClick={onGoDeck}
                className="min-h-[44px] sm:min-h-[38px] px-3.5 py-1.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs font-medium inline-flex items-center gap-1.5 active:scale-[0.99] transition-colors"
              >
                <span>去复习本开背</span>
                <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              aria-label="关闭提示"
              title="关闭提示"
              onClick={() => setRecentEnrollBanner(null)}
              className="min-h-[44px] min-w-[44px] sm:min-h-[38px] sm:min-w-[38px] inline-flex items-center justify-center rounded-[10px] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-inset)] transition-colors"
            >
              <X className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {mode === 'ladder' ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 rounded-2xl bg-[var(--surface-inset)] p-1.5">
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
                className={`min-h-[44px] p-3.5 rounded-xl text-left active:scale-[0.99] transition-colors ${
                  ladderTier === t.id
                    ? 'bg-[var(--surface-card)] shadow-[var(--shadow-card)] text-[var(--ink-primary)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-card)]/55'
                }`}
              >
                <div className="font-semibold text-sm text-[var(--ink-primary)]">{t.title}</div>
                <div className="text-xs text-[var(--ink-secondary)] mt-1">{t.sub}</div>
              </button>
            ))}
          </div>

          {ladderTier === 'rehab' && (
            <div className="border-l-2 border-[var(--brand-primary)] pl-4 py-2 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <div className="text-sm font-medium text-[var(--ink-primary)] flex items-center gap-1.5">
                  <Zap
                    className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0"
                    aria-hidden="true"
                  />
                  <span>基础层推荐：先用「快速筛词」跳过认识的词，只把不熟的加入复习本</span>
                </div>
                <div className="text-xs text-[var(--ink-secondary)]">
                  每次 40 词推进；筛过的熟词与复习本里牢记的词分开统计，点错可按 Z 键撤回。
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setScreenerChapterId(tierUnits[0]?.chapterId);
                  setMode('screener');
                }}
                className="min-h-[44px] sm:min-h-[38px] px-4 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 shrink-0 active:scale-[0.99] transition-colors"
              >
                <span>立即开始快速筛词</span>
                <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-secondary)] px-0.5">
            <span>
              选词方式：<strong className="font-medium text-[var(--ink-primary)]">预览词表</strong>（勾选生词入库）、{' '}
              <strong className="font-medium text-[var(--ink-primary)]">先筛再收</strong>（快速跳过熟词）或{' '}
              <strong className="font-medium text-[var(--ink-primary)]">+25 加入复习</strong>（今日建议新卡配额：{effectiveQuota} 张）
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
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
                  className="p-4 sm:p-5 rounded-2xl surface-card flex flex-col justify-between gap-3.5"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div
                        className="text-[15px] font-semibold text-[var(--ink-primary)] line-clamp-1"
                        title={u.title}
                      >
                        {u.title}
                      </div>
                      <span
                        data-unit-track-badge={u.chapterId}
                        className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium text-xs shrink-0"
                      >
                        {cov.label}
                      </span>
                    </div>
                    <div
                      className="text-xs text-[var(--ink-secondary)] line-clamp-2 leading-relaxed"
                      title={u.subtitle}
                    >
                      {u.subtitle}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-xs font-mono tabular-nums">
                      <span className="text-[var(--ink-muted)]">本组 {u.itemCount} 词</span>
                      {enrolledCnt > 0 && (
                        <span
                          data-unit-enrolled-badge={u.chapterId}
                          className="px-2 py-0.5 rounded-md bg-[var(--brand-subtle)] text-[var(--brand-text)] font-medium"
                        >
                          已加入复习 {enrolledCnt}
                        </span>
                      )}
                      {knownCnt > 0 && (
                        <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium">
                          已跳过熟词 {knownCnt}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center justify-end gap-1.5 pt-3 border-t border-[var(--border-hairline)] text-xs">
                    <button
                      type="button"
                      data-unit-preview-btn={u.chapterId}
                      onClick={() => setPreviewChapterId(u.chapterId)}
                      className="min-h-[44px] sm:min-h-[38px] px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] font-medium inline-flex items-center gap-1 transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                      <span>预览词表</span>
                    </button>
                    <button
                      type="button"
                      title="快速浏览英文，熟词直接跳过，只把不熟词加入复习本"
                      onClick={() => {
                        setScreenerChapterId(u.chapterId);
                        setMode('screener');
                      }}
                      className="min-h-[44px] sm:min-h-[38px] px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] font-medium inline-flex items-center gap-1 transition-colors"
                    >
                      <Zap className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                      <span>先筛再收</span>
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
                        className="min-h-[44px] sm:min-h-[38px] px-3 py-1.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium active:scale-[0.99] transition-colors"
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
        <Suspense
          fallback={
            <div className="p-8 text-center text-sm text-[var(--ink-muted)]">
              加载快速筛词...
            </div>
          }
        >
          <QuickVocabScreener
            tier={ladderTier}
            initialChapterId={screenerChapterId}
            onNotify={onNotify}
            onExit={() => setMode('ladder')}
          />
        </Suspense>
      )}

      {/* Unit Word-List Drawer Preview + Manual Checkbox FSRS Enrollment */}
      <FluidModalShell
        open={Boolean(previewChapter)}
        onClose={() => setPreviewChapterId(null)}
        variant="drawer-right"
        ariaLabel={previewChapter ? `${previewChapter.title} 词表预览` : '词表预览'}
        backdropClassName="bg-black/50 backdrop-blur-xs"
        panelClassName="w-full max-w-xl h-full"
      >
        {previewChapter && (
          <div
            data-unit-wordlist-drawer={previewChapter.chapterId}
            className="w-full h-full bg-[var(--surface-popover)] border-l border-[var(--border-strong)] shadow-[var(--shadow-popover)] flex flex-col text-xs"
          >
            <div className="p-4 sm:p-5 border-b border-[var(--border-hairline)] flex items-start justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 min-w-0">
                  <BookOpen
                    className="w-4 h-4 stroke-[1.75] text-[var(--ink-secondary)] shrink-0"
                    aria-hidden="true"
                  />
                  <h3
                    className="text-base font-semibold text-[var(--ink-primary)] truncate"
                    title={previewChapter.title}
                  >
                    {previewChapter.title}
                  </h3>
                </div>
                <p className="text-xs text-[var(--ink-secondary)]">
                  共 {previewItems.length} 词 · 勾选生词一键加入复习本
                </p>
              </div>
              <button
                type="button"
                data-drawer-close-btn="true"
                aria-label="关闭词表抽屉"
                title="关闭词表抽屉"
                onClick={() => setPreviewChapterId(null)}
                className="min-h-[44px] min-w-[44px] sm:min-h-[38px] sm:min-w-[38px] inline-flex items-center justify-center rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors"
              >
                <X className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              </button>
            </div>

            <div className="px-4 py-3 border-b border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2 bg-[var(--surface-inset)]/50">
              <div className="relative flex-1 min-w-[160px]">
                <Search
                  className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  data-drawer-word-search="true"
                  value={drawerQuery}
                  onChange={(e) => setDrawerQuery(e.target.value)}
                  placeholder="搜索本单元单词或释义..."
                  className="w-full min-h-[44px] sm:min-h-[38px] pl-8 pr-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] focus:border-[var(--brand-text)] focus:outline-none bg-[var(--surface-card)] text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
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
                  className="min-h-[44px] sm:min-h-[38px] px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] font-medium transition-colors"
                >
                  全选未入库
                </button>
                {Object.values(checkedItemIds).some(Boolean) && (
                  <button
                    type="button"
                    onClick={() => setCheckedItemIds({})}
                    className="min-h-[44px] sm:min-h-[38px] px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium transition-colors"
                  >
                    清空
                  </button>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-[var(--border-hairline)] px-4">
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
                    className={`py-3 flex items-start justify-between gap-3 ${
                      isEnrolled ? 'opacity-70' : 'cursor-pointer hover:bg-[var(--surface-inset)]/50'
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
                        className="mt-1.5 rounded border-[var(--border-strong)]"
                      />
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex flex-wrap items-baseline gap-2">
                          <span className="font-editorial-serif font-semibold text-[18px] text-[var(--ink-primary)]">
                            {it.word}
                          </span>
                          {it.phonetic && (
                            <span className="font-mono text-xs text-[var(--ink-muted)]">
                              {it.phonetic}
                            </span>
                          )}
                          {it.pos && (
                            <span className="px-1.5 py-0.5 rounded-md bg-[var(--surface-inset)] text-xs font-mono text-[var(--ink-secondary)]">
                              {it.pos}
                            </span>
                          )}
                          {matchesActiveTrack && (
                            <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] text-xs font-medium">
                              {activeTrackId === 'cet4'
                                ? '四级核心'
                                : activeTrackId === 'cet6'
                                  ? '六级核心'
                                  : '雅思核心'}
                            </span>
                          )}
                        </div>
                        <div className="text-sm text-[var(--ink-secondary)] leading-snug">
                          {it.zh}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        aria-label={`朗读 ${it.word}`}
                        title={`朗读 ${it.word}`}
                        onClick={(e) => {
                          e.preventDefault();
                          playPronunciation({ text: it.word, wordOnly: it.word });
                        }}
                        className="min-h-[44px] min-w-[44px] sm:min-h-[38px] sm:min-w-[38px] inline-flex items-center justify-center rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-secondary)] hover:text-[var(--brand-text)] hover:bg-[var(--surface-inset)] transition-colors"
                      >
                        <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                      </button>
                      {isEnrolled ? (
                        <span className="px-2 py-0.5 rounded-md bg-[var(--status-success)]/10 text-[var(--status-success)] font-medium text-xs">
                          已在复习本
                        </span>
                      ) : isKnown ? (
                        <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-muted)] font-medium text-xs">
                          已标熟词
                        </span>
                      ) : null}
                    </div>
                  </label>
                );
              })}
            </div>

            <div className="p-4 border-t border-[var(--border-hairline)] flex items-center justify-between gap-3 bg-[var(--surface-popover)]">
              <span className="text-xs text-[var(--ink-secondary)]">
                已勾选{' '}
                <strong className="font-mono tabular-nums text-[var(--ink-primary)]">
                  {selectedDrawerItems.length}
                </strong>{' '}
                个新词
              </span>
              <button
                type="button"
                data-drawer-enroll-selected="true"
                disabled={selectedDrawerItems.length === 0 || enrollingDrawer}
                onClick={() => void handleEnrollSelectedDrawerWords()}
                className="min-h-[44px] px-4 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] disabled:opacity-40 text-white text-sm font-medium active:scale-[0.99] transition"
              >
                {enrollingDrawer
                  ? '入库中...'
                  : `将已勾选 ${selectedDrawerItems.length} 词加入复习本`}
              </button>
            </div>
          </div>
        )}
      </FluidModalShell>
    </div>
  );
};
