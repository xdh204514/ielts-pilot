import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  Plus,
  Volume2,
  X,
} from 'lucide-react';
import { lazyWithRetry } from '../../app/lazyWithRetry';
import { LookupText } from '../../components/LookupText';
import {
  addOrGetFsrsCard,
  buildClozePattern,
  db,
  enrollUnitToFsrs,
  loadV8GeneralChunks,
} from '../../db/db';
import { loadV10MasteryPack } from '../../db/masteryCourseLoader';
import { playPronunciation } from '../../engine/audioEngine';
import {
  formatUnifiedTopicLabel,
  UNIFIED_TOPIC_LIST,
  type UnifiedTopicTag,
} from '../../engine/semanticTokens';
import type { V10ChunkPitfallAnnotation } from '../../types/v10MasterySchema';
import type {
  GeneralChunkGroupId,
  GeneralChunkItem,
  TargetLevelV8,
  V8GeneralChunksPack,
} from '../../types/v8';

const ParaphraseReflexView = lazyWithRetry(() =>
  import('../../modules/ParaphraseReflexView').then((m) => ({ default: m.ParaphraseReflexView }))
);

export type CollocationsStudioMode = 'general' | 'collocations' | 'paraphrase';

export interface CollocationsPanelProps {
  initialMode?: CollocationsStudioMode;
  pureEnglishMode?: boolean;
  hideParaphraseTab?: boolean;
  targetLevel?: TargetLevelV8;
  /** Optional pre-injected pack (used by unit tests) */
  initialGeneralChunksPack?: V8GeneralChunksPack;
  chunkPitfallAnnotations?: readonly V10ChunkPitfallAnnotation[];
  onGoDeck?: () => void;
  onNotify: (msg: string) => void;
}

const GENERAL_LEVELS = ['all', 'A2', 'B1', 'B2'] as const;
type GeneralLevelFilter = (typeof GENERAL_LEVELS)[number];

/**
 * V8.4c Independent Focused Studio: General Chunks, Academic Collocations & Paraphrase Reflex.
 * - Segmented switch: 「日常通用词块」 | 「学术与写作搭配」 | 「英英同义替换」
 * - Defaults to `general` when `pureEnglishMode` or `targetLevel === 'rehab_55'`.
 * - Enrolls general chunks into FSRS with explicit `frontClozeSentence` (zero spoiler before flip).
 * - Dynamically computes all counts from live pack / IndexedDB data.
 */
export const CollocationsPanel: React.FC<CollocationsPanelProps> = ({
  initialMode,
  pureEnglishMode = false,
  hideParaphraseTab = false,
  targetLevel,
  initialGeneralChunksPack,
  chunkPitfallAnnotations: externalPitfalls,
  onGoDeck,
  onNotify,
}) => {
  const defaultMode: CollocationsStudioMode =
    initialMode ??
    (pureEnglishMode || targetLevel === 'rehab_55' ? 'general' : 'collocations');

  const [mode, setMode] = useState<CollocationsStudioMode>(defaultMode);
  const [generalPack, setGeneralPack] = useState<V8GeneralChunksPack | null>(
    initialGeneralChunksPack ?? null
  );
  const [generalLoading, setGeneralLoading] = useState(!initialGeneralChunksPack);
  const [fetchedPitfalls, setFetchedPitfalls] = useState<readonly V10ChunkPitfallAnnotation[]>(
    () => externalPitfalls ?? []
  );
  const [generalGroupFilter, setGeneralGroupFilter] = useState<'all' | GeneralChunkGroupId>('all');
  const [generalLevelFilter, setGeneralLevelFilter] = useState<GeneralLevelFilter>('all');

  const [topicFilter, setTopicFilter] = useState<'all' | UnifiedTopicTag>('all');
  const [expandedChapterId, setExpandedChapterId] = useState<string | null>(null);
  const [recentEnrollBanner, setRecentEnrollBanner] = useState<{
    message: string;
    added: number;
  } | null>(null);

  useEffect(() => {
    if (initialMode) {
      setMode(initialMode);
    }
  }, [initialMode]);

  useEffect(() => {
    if (externalPitfalls) {
      setFetchedPitfalls(externalPitfalls);
    }
  }, [externalPitfalls]);

  useEffect(() => {
    if (!externalPitfalls && !initialGeneralChunksPack) {
      let alive = true;
      void loadV10MasteryPack('l2_morphology_paraphrase_course')
        .then((p) => {
          if (alive && p.chunkPitfallAnnotations && p.chunkPitfallAnnotations.length > 0) {
            setFetchedPitfalls(p.chunkPitfallAnnotations);
          }
        })
        .catch(() => {});
      return () => {
        alive = false;
      };
    }
    return undefined;
  }, [externalPitfalls, initialGeneralChunksPack]);

  const pitfallLookup = useMemo(() => {
    const byId = new Map<string, V10ChunkPitfallAnnotation>();
    const byPhrase = new Map<string, V10ChunkPitfallAnnotation>();
    for (const ann of externalPitfalls ?? fetchedPitfalls) {
      byId.set(ann.chunkId, ann);
      if (ann.phrase) {
        byPhrase.set(ann.phrase.trim().toLowerCase(), ann);
      }
    }
    return {
      find: (id: string, phrase: string): V10ChunkPitfallAnnotation | undefined =>
        byId.get(id) || byPhrase.get(phrase.trim().toLowerCase()),
    };
  }, [externalPitfalls, fetchedPitfalls]);

  useEffect(() => {
    if (initialGeneralChunksPack) {
      setGeneralPack(initialGeneralChunksPack);
      setGeneralLoading(false);
      return;
    }
    let alive = true;
    void loadV8GeneralChunks()
      .then((p) => {
        if (alive) setGeneralPack(p);
      })
      .finally(() => {
        if (alive) setGeneralLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [initialGeneralChunksPack]);

  useEffect(() => {
    if (pureEnglishMode && topicFilter === 'data_process') {
      setTopicFilter('all');
    }
  }, [pureEnglishMode, topicFilter]);

  const rawCollocChapters =
    useLiveQuery(() => db.chapterMeta.where('tier').equals('collocation').toArray(), []) ?? [];
  const allCollocItems = useLiveQuery(() => db.collocationItems.toArray(), []) ?? [];
  const enrolledCollocCards =
    useLiveQuery(() => db.fsrsCards.where('cardType').equals('colloc').toArray(), []) ?? [];

  // V9 L2 Isolation: pure IELTS Task 1 chart collocations (`wcolloc_d01` / `examScope === 'ielts'`)
  // are permanently sunk into L3-IELTS Writing (`BenchmarkArenaHub`), never shown in L2 Foundation!
  const visibleChapters = useMemo(() => {
    return rawCollocChapters.filter((c) => c.chapterId !== 'wcolloc_d01' && c.examScope !== 'ielts');
  }, [rawCollocChapters]);

  const totalVisibleCollocCount = useMemo(
    () => visibleChapters.reduce((sum, c) => sum + c.itemCount, 0),
    [visibleChapters]
  );

  const visibleTopicChips = useMemo(
    () => UNIFIED_TOPIC_LIST.filter((t) => t !== 'data_process'),
    []
  );

  const filteredChapters = useMemo(() => {
    if (topicFilter === 'all') return visibleChapters;
    return visibleChapters.filter((c) => c.topicTag === topicFilter);
  }, [visibleChapters, topicFilter]);

  const enrolledCollocItemIds = useMemo(
    () => new Set(enrolledCollocCards.map((c) => c.itemId)),
    [enrolledCollocCards]
  );

  const chapterEnrolledCount = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of allCollocItems) {
      if (enrolledCollocItemIds.has(item.itemId)) {
        map.set(item.chapterId, (map.get(item.chapterId) || 0) + 1);
      }
    }
    return map;
  }, [allCollocItems, enrolledCollocItemIds]);

  const collocItemsByChapter = useMemo(() => {
    const map = new Map<string, typeof allCollocItems>();
    for (const item of allCollocItems) {
      const list = map.get(item.chapterId);
      if (list) list.push(item);
      else map.set(item.chapterId, [item]);
    }
    return map;
  }, [allCollocItems]);

  const generalGroupTitleMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const g of generalPack?.groups ?? []) {
      map.set(g.groupId, g.title);
    }
    return map;
  }, [generalPack]);

  const filteredGeneralChunks = useMemo(() => {
    const items = generalPack?.items ?? [];
    return items.filter((ch) => {
      if (generalGroupFilter !== 'all' && ch.groupId !== generalGroupFilter) return false;
      if (generalLevelFilter !== 'all' && ch.level !== generalLevelFilter) return false;
      return true;
    });
  }, [generalPack, generalGroupFilter, generalLevelFilter]);

  const enrolledGeneralCount = useMemo(() => {
    const items = generalPack?.items ?? [];
    return items.filter((ch) => enrolledCollocItemIds.has(`gchunk:${ch.chunkId}`)).length;
  }, [generalPack, enrolledCollocItemIds]);

  const enrollGeneralChunk = async (ch: GeneralChunkItem) => {
    const groupTitle = generalGroupTitleMap.get(ch.groupId) || '日常通用词块';
    const res = await addOrGetFsrsCard({
      itemId: `gchunk:${ch.chunkId}`,
      source: `日常通用词块 · ${groupTitle}`,
      cardType: 'colloc',
      snapshot: {
        word: ch.phrase,
        cardKind: 'writing_collocation',
        prompt: ch.zh,
        answers: [ch.phrase],
        clozePattern: buildClozePattern(ch.phrase),
        contextSentence: ch.exampleEn,
        frontClozeSentence: ch.clozeSentence,
        detail: `${ch.patternNote}｜${ch.exampleZh}`,
      },
    });
    return res.created;
  };

  const handleBatchEnrollGeneral = async (chunks: GeneralChunkItem[], limit = 20) => {
    const unenrolled = chunks.filter((ch) => !enrolledCollocItemIds.has(`gchunk:${ch.chunkId}`));
    const batch = unenrolled.slice(0, limit);
    let added = 0;
    for (const ch of batch) {
      const created = await enrollGeneralChunk(ch);
      if (created) added += 1;
    }
    const label =
      generalGroupFilter === 'all'
        ? '日常通用词块'
        : generalGroupTitleMap.get(generalGroupFilter) || '日常通用词块';
    const msg =
      added > 0
        ? `已加入 ${added} 组「${label}」到复习本（翻面前自动遮罩防透题）！`
        : '当前筛选下的词块已全部在复习本中。';
    setRecentEnrollBanner({ message: msg, added });
    onNotify(msg);
  };

  const generalTotalCount = generalPack?.items.length ?? 0;

  return (
    <div data-collocations-studio="true" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex flex-wrap items-center rounded-xl bg-[var(--surface-inset)] p-1 text-xs sm:text-sm font-medium gap-1"
          role="tablist"
          aria-label="搭配与词块分区"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'general'}
            data-colloc-mode="general"
            onClick={() => setMode('general')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-[10px] transition ${
              mode === 'general'
                ? 'bg-[var(--surface-card)] text-[var(--brand-text)] font-medium shadow-2xs'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            日常通用词块{generalTotalCount > 0 ? `（${generalTotalCount} 组）` : ''}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'collocations'}
            data-colloc-mode="collocations"
            onClick={() => setMode('collocations')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-[10px] transition ${
              mode === 'collocations'
                ? 'bg-[var(--surface-card)] text-[var(--brand-text)] font-medium shadow-2xs'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            学术与写作搭配（{totalVisibleCollocCount} 组）
          </button>
          {!hideParaphraseTab && (
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'paraphrase'}
              data-colloc-mode="paraphrase"
              onClick={() => setMode('paraphrase')}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-[10px] transition ${
                mode === 'paraphrase'
                  ? 'bg-[var(--surface-card)] text-[var(--brand-text)] font-medium shadow-2xs'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              英英同义替换
            </button>
          )}
        </div>

        {onGoDeck && (
          <button
            type="button"
            onClick={onGoDeck}
            className="btn-editorial-secondary min-h-[38px] px-3.5 py-1.5 rounded-[10px] text-xs font-medium inline-flex items-center gap-1.5"
          >
            <span>搭配复习本（{enrolledCollocCards.length} 张）</span>
            <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
          </button>
        )}
      </div>

      {recentEnrollBanner && (
        <div
          data-enroll-feedback-banner="true"
          className="surface-card rounded-2xl px-4 py-3 border-l-2 border-l-[var(--status-success)] flex flex-wrap items-center justify-between gap-3 text-xs animate-fade-up"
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
                className="min-h-[36px] px-3.5 py-1.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium inline-flex items-center gap-1.5 transition"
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
              className="p-1.5 rounded-md text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-inset)] transition"
            >
              <X className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Mode-aware compact filter bar */}
      {mode === 'general' ? (
        <div
          data-general-chunks-filter="true"
          className="flex flex-wrap items-center justify-between gap-2.5 text-xs"
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[var(--ink-muted)] font-medium mr-0.5">功能分组：</span>
            <button
              type="button"
              data-gchunk-group="all"
              onClick={() => setGeneralGroupFilter('all')}
              className={`px-2.5 py-1.5 rounded-md font-medium transition ${
                generalGroupFilter === 'all'
                  ? 'bg-[var(--brand-primary)] text-white'
                  : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              全部（{generalTotalCount}）
            </button>
            {(generalPack?.groups ?? []).map((g) => {
              const cnt = (generalPack?.items ?? []).filter((it) => it.groupId === g.groupId).length;
              return (
                <button
                  key={g.groupId}
                  type="button"
                  data-gchunk-group={g.groupId}
                  onClick={() => setGeneralGroupFilter(g.groupId)}
                  className={`px-2.5 py-1.5 rounded-md font-medium transition ${
                    generalGroupFilter === g.groupId
                      ? 'bg-[var(--brand-primary)] text-white'
                      : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {g.title}（{cnt}）
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[var(--ink-muted)] font-medium">难度：</span>
            {GENERAL_LEVELS.map((lvl) => (
              <button
                key={lvl}
                type="button"
                data-gchunk-level={lvl}
                onClick={() => setGeneralLevelFilter(lvl)}
                className={`px-2.5 py-1.5 rounded-md font-mono font-medium transition ${
                  generalLevelFilter === lvl
                    ? 'bg-[var(--brand-primary)] text-white'
                    : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {lvl === 'all' ? '全部' : lvl}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div
          data-vocab-topic-filter="true"
          className="flex flex-wrap items-center gap-1.5 text-xs"
        >
          <span className="text-[var(--ink-muted)] font-medium mr-1">主题筛选：</span>
          <button
            type="button"
            onClick={() => setTopicFilter('all')}
            className={`px-2.5 py-1.5 rounded-md font-medium transition ${
              topicFilter === 'all'
                ? 'bg-[var(--brand-primary)] text-white'
                : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            全部主题
          </button>
          {visibleTopicChips.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setTopicFilter(tag)}
              className={`px-2.5 py-1.5 rounded-md font-medium transition ${
                topicFilter === tag
                  ? 'bg-[var(--brand-primary)] text-white'
                  : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {formatUnifiedTopicLabel(tag)}
            </button>
          ))}
        </div>
      )}

      {mode === 'general' ? (
        <div data-general-chunks-panel="true" className="space-y-4">
          {generalLoading ? (
            <div className="p-8 text-center text-xs text-[var(--ink-muted)]">
              正在加载日常通用词块库...
            </div>
          ) : !generalPack ? (
            <div className="surface-card rounded-2xl p-6 text-center text-xs text-[var(--ink-muted)]">
              日常通用词块包暂不可用，请刷新页面重试。
            </div>
          ) : (
            <>
              <div className="surface-card rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="space-y-1 text-[var(--ink-secondary)]">
                  <div className="text-sm font-semibold text-[var(--ink-primary)]">
                    当前显示 {filteredGeneralChunks.length} 组 · 通用词块已收录 {enrolledGeneralCount} / {generalTotalCount}
                  </div>
                  <div className="text-xs text-[var(--ink-muted)]">
                    每条词块均附带母语级例句与显式防透题挖空；加入复习本后，翻面前仅展示遮罩语境句，翻面后再核对完整原句。
                  </div>
                </div>
                <button
                  type="button"
                  data-gchunk-batch-enroll="true"
                  disabled={filteredGeneralChunks.length === 0}
                  onClick={() => void handleBatchEnrollGeneral(filteredGeneralChunks, 20)}
                  className="min-h-[44px] px-5 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] disabled:opacity-40 text-white text-sm font-medium shrink-0 transition"
                >
                  当前筛选 +20 加入复习
                </button>
              </div>

              {filteredGeneralChunks.length === 0 ? (
                <div className="surface-card rounded-2xl p-8 text-center text-xs text-[var(--ink-muted)]">
                  当前筛选条件下暂无词块，请切换分组或难度查看。
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredGeneralChunks.map((ch) => {
                    const already = enrolledCollocItemIds.has(`gchunk:${ch.chunkId}`);
                    const groupTitle = generalGroupTitleMap.get(ch.groupId) || '';
                    return (
                      <div
                        key={ch.chunkId}
                        data-gchunk-card={ch.chunkId}
                        className="surface-card rounded-2xl p-4 sm:p-5 space-y-3.5 text-xs flex flex-col justify-between"
                      >
                        <div className="space-y-3">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 space-y-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="font-editorial-serif text-[17px] font-semibold text-[var(--ink-primary)]">
                                  {ch.phrase}
                                </span>
                                <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-mono text-xs font-medium">
                                  {ch.level}
                                </span>
                                {groupTitle && (
                                  <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-muted)] text-xs font-medium">
                                    {groupTitle}
                                  </span>
                                )}
                              </div>
                              <div className="text-sm font-medium text-[var(--ink-secondary)]">
                                {ch.zh}
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                aria-label="朗读词块"
                                title="朗读词块"
                                onClick={() =>
                                  playPronunciation({
                                    text: ch.phrase.replace(/\.\.\.|sb|sth/gi, ''),
                                    rate: 0.96,
                                  })
                                }
                                className="btn-editorial-secondary p-2 rounded-[10px] text-[var(--ink-secondary)] hover:text-[var(--brand-text)]"
                              >
                                <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                data-gchunk-enroll-btn={ch.chunkId}
                                disabled={already}
                                onClick={async () => {
                                  await enrollGeneralChunk(ch);
                                  onNotify(`已收录词块「${ch.phrase}」到复习本！`);
                                }}
                                className={`px-2.5 py-1.5 rounded-[10px] text-xs font-medium inline-flex items-center gap-1 transition ${
                                  already
                                    ? 'bg-[var(--status-success)]/12 text-[var(--status-success)]'
                                    : 'bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white'
                                }`}
                              >
                                {already ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                                    <span>已收</span>
                                  </>
                                ) : (
                                  <>
                                    <Plus className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                                    <span>收录</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </div>

                          <div className="border-l-2 border-[var(--brand-text)] pl-3.5 space-y-1">
                            <div className="flex items-start justify-between gap-2">
                              <div className="font-editorial-serif text-[16px] sm:text-[17px] text-[var(--ink-primary)] leading-[1.7] min-w-0">
                                <LookupText text={ch.exampleEn} />
                              </div>
                              <button
                                type="button"
                                aria-label="朗读例句"
                                title="朗读例句"
                                onClick={() => playPronunciation({ text: ch.exampleEn, rate: 0.96 })}
                                className="p-1.5 rounded-md text-[var(--ink-muted)] hover:text-[var(--brand-text)] hover:bg-[var(--surface-inset)] shrink-0 transition"
                              >
                                <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                              </button>
                            </div>
                            <div className="text-xs text-[var(--ink-secondary)]">{ch.exampleZh}</div>
                          </div>
                        </div>

                        <div className="pt-2.5 border-t border-[var(--border-hairline)] space-y-2">
                          <div className="flex items-start gap-1.5 text-xs text-[var(--ink-secondary)] leading-relaxed">
                            <Lightbulb
                              className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-muted)] shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                            <span>{ch.patternNote}</span>
                          </div>
                          {(() => {
                            const pitfall = pitfallLookup.find(ch.chunkId, ch.phrase);
                            if (!pitfall) return null;
                            return (
                              <div
                                data-chunk-pitfall={ch.chunkId}
                                className="border-l-2 border-[var(--status-danger)] pl-3 py-0.5 space-y-0.5 text-xs"
                              >
                                <div className="flex items-center gap-1.5 text-[var(--status-danger)] font-medium">
                                  <X className="w-3.5 h-3.5 stroke-[1.75] shrink-0" aria-hidden="true" />
                                  <span className="font-editorial-serif line-through">
                                    {pitfall.pitfallWrong}
                                  </span>
                                </div>
                                <div className="text-[var(--ink-secondary)] leading-relaxed">
                                  {pitfall.pitfallTipZh}
                                </div>
                              </div>
                            );
                          })()}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      ) : mode === 'paraphrase' ? (
        <Suspense
          fallback={
            <div className="p-8 text-center text-xs text-[var(--ink-muted)]">
              加载同义替换库...
            </div>
          }
        >
          <ParaphraseReflexView
            topicFilter={topicFilter === 'all' ? undefined : topicFilter}
            onNotify={onNotify}
          />
        </Suspense>
      ) : (
        <div className="space-y-4">
          <div className="text-xs text-[var(--ink-secondary)] px-0.5 leading-relaxed">
            高频动宾短语与主题搭配（可直接嵌进句子使用，如{' '}
            <span className="font-editorial-serif text-[15px] text-[var(--ink-primary)]">
              Governments should curb greenhouse gas emissions.
            </span>
            ）· 支持按主题筛选、展开预览中文与发音，或批量加入复习本。
            {pureEnglishMode && (
              <span className="ml-1.5 text-[var(--brand-text)] font-medium">
                当前已开启纯英语模式，已自动隐藏考试专属图表趋势搭配章
              </span>
            )}
          </div>

          {filteredChapters.length === 0 ? (
            <div className="surface-card rounded-2xl p-8 text-center text-xs text-[var(--ink-muted)]">
              当前主题「{formatUnifiedTopicLabel(topicFilter)}」暂无独立短语章（可切回全部主题查看全部{' '}
              {totalVisibleCollocCount} 组短语搭配）。
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredChapters.map((c) => {
                const enrolledCnt = chapterEnrolledCount.get(c.chapterId) || 0;
                const isExpanded = expandedChapterId === c.chapterId;
                const chapterPhrases = collocItemsByChapter.get(c.chapterId) || [];
                return (
                  <div
                    key={c.chapterId}
                    data-colloc-chapter={c.chapterId}
                    className="surface-card rounded-2xl p-4 sm:p-5 space-y-3.5 text-xs"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div
                          className="text-[15px] font-semibold text-[var(--ink-primary)] truncate"
                          title={c.title}
                        >
                          {c.title}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 text-[var(--ink-muted)]">
                          <span>本主题 {c.itemCount} 组短语搭配</span>
                          {enrolledCnt > 0 && (
                            <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-mono font-medium text-xs">
                              已加入复习 {enrolledCnt}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedChapterId((prev) =>
                              prev === c.chapterId ? null : c.chapterId
                            )
                          }
                          className="btn-editorial-secondary min-h-[36px] px-3 py-1.5 rounded-[10px] font-medium inline-flex items-center gap-1"
                        >
                          <span>{isExpanded ? '收起' : '预览'}</span>
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                          )}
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
                          className="min-h-[36px] px-3 py-1.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium transition"
                        >
                          +20 加入复习
                        </button>
                      </div>
                    </div>

                    {isExpanded && chapterPhrases.length > 0 && (
                      <div className="pt-2 border-t border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)] max-h-96 overflow-y-auto">
                        {chapterPhrases.map((it) => {
                          const already = enrolledCollocItemIds.has(it.itemId);
                          return (
                            <div
                              key={it.itemId}
                              data-academic-colloc-item={it.itemId}
                              className="py-3 first:pt-1 space-y-2"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0 space-y-0.5">
                                  <div className="font-editorial-serif text-[16px] sm:text-[17px] font-semibold text-[var(--ink-primary)] leading-snug">
                                    {it.phrase}
                                  </div>
                                  <div className="text-xs text-[var(--ink-secondary)]">{it.zh}</div>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <button
                                    type="button"
                                    aria-label="朗读短语"
                                    title="朗读短语"
                                    onClick={() => playPronunciation({ text: it.phrase, rate: 0.96 })}
                                    className="btn-editorial-secondary p-2 rounded-[10px] text-[var(--ink-secondary)] hover:text-[var(--brand-text)]"
                                  >
                                    <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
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
                                          contextSentence: it.exampleEn,
                                          frontClozeSentence: it.clozeSentence,
                                          topicTag: it.topicTag,
                                          detail: it.exampleZh ? `${c.title}｜${it.exampleZh}` : c.title,
                                        },
                                      });
                                      onNotify(`已收录短语「${it.phrase}」连同双语例句到复习本！`);
                                    }}
                                    className={`px-2.5 py-1.5 rounded-[10px] text-xs font-medium inline-flex items-center gap-1 transition ${
                                      already
                                        ? 'bg-[var(--status-success)]/12 text-[var(--status-success)]'
                                        : 'bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white'
                                    }`}
                                  >
                                    {already ? (
                                      <>
                                        <Check className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                                        <span>已收</span>
                                      </>
                                    ) : (
                                      <>
                                        <Plus className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                                        <span>收录</span>
                                      </>
                                    )}
                                  </button>
                                </div>
                              </div>
                              {it.exampleEn && (
                                <div
                                  data-academic-colloc-example={it.itemId}
                                  className="border-l-2 border-[var(--brand-text)] pl-3.5 space-y-1"
                                >
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="font-editorial-serif text-[16px] text-[var(--ink-primary)] leading-[1.7] min-w-0">
                                      <LookupText text={it.exampleEn} />
                                    </div>
                                    <button
                                      type="button"
                                      aria-label="朗读例句"
                                      title="朗读例句"
                                      onClick={() => playPronunciation({ text: it.exampleEn!, rate: 0.96 })}
                                      className="p-1.5 rounded-md text-[var(--ink-muted)] hover:text-[var(--brand-text)] hover:bg-[var(--surface-inset)] shrink-0 transition"
                                    >
                                      <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                                    </button>
                                  </div>
                                  {it.exampleZh && (
                                    <div className="text-xs text-[var(--ink-secondary)]">
                                      {it.exampleZh}
                                    </div>
                                  )}
                                </div>
                              )}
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
  );
};
