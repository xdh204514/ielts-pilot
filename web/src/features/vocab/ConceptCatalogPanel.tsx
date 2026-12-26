import React, { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { LookupText } from '../../components/LookupText';
import {
  buildConceptSnapshotFromSlide,
  db,
  enrollStageConceptCards,
  loadStagePackV6,
  serializeEmptyFsrsCard,
} from '../../db/db';
import { playPronunciation } from '../../engine/audioEngine';
import { playSuccessDing } from '../../engine/soundEffects';
import type { InteractiveLesson, LessonSlide, StageId, StagePackV6 } from '../../types/curriculum';
import type { FsrsCardRecord } from '../../types/pack';
import { renderHighlightedExampleSentence } from './ConceptCardReviewStage';
import {
  classifyVocabRowStatus,
  type VocabStageFilter,
  type VocabStatusFilter,
  type VocabStatusKind,
} from './vocabCatalogHelpers';

const ALL_STAGE_IDS: StageId[] = ['stage_1', 'stage_2', 'stage_3', 'stage_4', 'stage_5', 'stage_6'];

const STATUS_BADGE_MAP: Record<VocabStatusKind, { label: string; cls: string }> = {
  unenrolled: { label: '未加入', cls: 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400' },
  learning: { label: '学习中', cls: 'bg-blue-600/10 text-blue-700 dark:text-blue-300' },
  mastered: { label: '已掌握', cls: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300' },
};

interface ConceptCatalogPanelProps {
  allCards: readonly FsrsCardRecord[];
  stageFilter: VocabStageFilter;
  statusFilter: VocabStatusFilter;
  searchQuery: string;
  accent?: 'en-GB' | 'en-AU';
  onEnrolledChange: () => void;
  onNotify: (msg: string) => void;
}

interface ConceptRowItem {
  cardId: string;
  stageId: StageId;
  lesson: InteractiveLesson;
  slide: LessonSlide;
  status: VocabStatusKind;
}

export const ConceptCatalogPanel: React.FC<ConceptCatalogPanelProps> = ({
  allCards,
  stageFilter,
  statusFilter,
  searchQuery,
  accent = 'en-GB',
  onEnrolledChange,
  onNotify,
}) => {
  const [stagePacks, setStagePacks] = useState<StagePackV6[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLessonId, setSelectedLessonId] = useState<string>('__ALL__');
  const [previewItem, setPreviewItem] = useState<ConceptRowItem | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    const targets = stageFilter === 'all' ? ALL_STAGE_IDS : [stageFilter];
    void Promise.all(targets.map((sid) => loadStagePackV6(sid)))
      .then((packs) => {
        if (!mounted) return;
        setStagePacks(packs);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [stageFilter]);

  useEffect(() => {
      setSelectedLessonId('__ALL__');
  }, [stageFilter]);

  const cardById = useMemo(() => new Map(allCards.map((c) => [c.cardId, c])), [allCards]);
  const lessonsInScope = useMemo(() => stagePacks.flatMap((p) => p.lessons), [stagePacks]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const rows: ConceptRowItem[] = [];
    for (const pack of stagePacks) {
      for (const lesson of pack.lessons) {
        if (selectedLessonId !== '__ALL__' && !q && lesson.lessonId !== selectedLessonId) {
          continue;
        }
        for (const slide of lesson.slides) {
          if (!slide.quickCheck) continue;
          const cid = `concept:${slide.slideId}`;
          const status = classifyVocabRowStatus(cardById.get(cid));
          if (statusFilter !== 'all' && status !== statusFilter) continue;
          if (q) {
            const hay = `${lesson.lessonId} ${lesson.title} ${slide.badge} ${slide.headline} ${slide.quickCheck.question}`.toLowerCase();
            if (!hay.includes(q)) continue;
          }
          rows.push({
            cardId: cid,
            stageId: pack.stageId,
            lesson,
            slide,
            status,
          });
        }
      }
    }
    return rows;
  }, [cardById, searchQuery, selectedLessonId, stagePacks, statusFilter]);

  const handleEnrollSingleSlide = async (item: ConceptRowItem) => {
    if (cardById.has(item.cardId)) return;
    const snap = buildConceptSnapshotFromSlide(item.lesson, item.slide);
    if (!snap) return;
    const rec = serializeEmptyFsrsCard({
      cardId: item.cardId,
      itemId: item.cardId,
      source: `课程要点 · ${item.lesson.lessonId} ${item.lesson.title}`,
      cardType: 'concept',
      lessonId: item.lesson.lessonId,
      lessonIds: [item.lesson.lessonId],
      snapshot: snap,
    });
    await db.fsrsCards.put(rec);
    playSuccessDing();
    onEnrolledChange();
    onNotify(`已将要点「${item.slide.headline}」加入复习`);
  };

  const handleEnrollStagePack = async (pack: StagePackV6) => {
    const added = await enrollStageConceptCards(pack);
    if (added > 0) {
      playSuccessDing();
      onEnrolledChange();
      onNotify(`已将第 ${pack.stageId.replace('stage_', '')} 阶 ${added} 个课程要点加入复习`);
    } else {
      onNotify('本阶全部课程要点已在卡组中');
    }
  };

  if (loading) {
    return (
      <div className="p-10 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center text-xs text-slate-400">
        正在加载课程要点目录...
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Left: Grouped by Stage & Lesson */}
      <div className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-2 max-h-[560px] overflow-y-auto">
        <div className="px-2 py-1 text-xs font-bold text-slate-500 flex items-center justify-between">
          <span>按阶与课筛选（共 {lessonsInScope.length} 课）</span>
          {selectedLessonId !== '__ALL__' && (
            <button
              type="button"
              onClick={() => setSelectedLessonId('__ALL__')}
              className="text-blue-600 dark:text-blue-400 hover:underline"
            >
              全部课程
            </button>
          )}
        </div>

        {stagePacks.map((pack) => {
          const stNum = pack.stageId.replace('stage_', '');
          return (
            <div key={pack.stageId} className="space-y-1">
              <div className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950 flex items-center justify-between text-xs">
                <span className="font-extrabold text-slate-700 dark:text-slate-200">
                  第 {stNum} 阶（{pack.lessons.length} 课）
                </span>
                <button
                  type="button"
                  onClick={() => void handleEnrollStagePack(pack)}
                  className="text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  + 本阶要点入组
                </button>
              </div>
              {pack.lessons.map((les) => {
                const active = selectedLessonId === les.lessonId && !searchQuery.trim();
                return (
                  <button
                    key={les.lessonId}
                    type="button"
                    onClick={() => setSelectedLessonId(les.lessonId)}
                    className={`w-full px-3 py-2 rounded-xl text-left text-xs transition flex items-center justify-between gap-2 ${
                      active
                        ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-bold border border-blue-500/40'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <span className="truncate">
                      <span className="font-mono font-bold mr-1.5">{les.lessonId}</span>
                      {les.title}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400 shrink-0">
                      {les.slides.length}
                    </span>
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Right: Concept Cards List + Click-to-Preview */}
      <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 max-h-[560px] overflow-y-auto">
        <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-200 dark:border-slate-800">
          <span className="font-bold">
            课程要点（共 {filteredItems.length} 条 · 点击任意要点可预览快问快答与例句）
          </span>
        </div>

        {filteredItems.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-500">
            当前筛选条件下暂无匹配的课程要点
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {filteredItems.map((item) => {
              const inDeck = item.status !== 'unenrolled';
              const sb = STATUS_BADGE_MAP[item.status];
              return (
                <div
                  key={item.cardId}
                  className="py-3 px-2.5 -mx-2.5 rounded-xl hover:bg-slate-50/90 dark:hover:bg-slate-800/40 flex items-center justify-between gap-3 text-xs sm:text-sm transition"
                >
                  <button
                    type="button"
                    onClick={() => setPreviewItem(item)}
                    className="min-w-0 flex-1 text-left space-y-1"
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-md bg-blue-600/10 text-blue-700 dark:text-blue-300 font-mono text-[11px] font-bold">
                        {item.lesson.lessonId}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                        {item.slide.badge}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${sb.cls}`}>
                        {sb.label}
                      </span>
                    </div>
                    <div className="font-bold text-slate-900 dark:text-white leading-snug hover:text-blue-600 dark:hover:text-blue-400">
                      {item.slide.headline}
                    </div>
                    {item.slide.quickCheck && (
                      <div className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                        问：{item.slide.quickCheck.question}
                      </div>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={inDeck}
                    onClick={() => void handleEnrollSingleSlide(item)}
                    className={`px-2.5 py-1 rounded-lg font-semibold shrink-0 text-xs ${
                      inDeck
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                        : 'border border-blue-600/40 text-blue-600 dark:text-blue-400 hover:bg-blue-600 hover:text-white transition'
                    }`}
                  >
                    {inDeck ? '✓ 已在卡组' : '+ 加入复习'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Preview Modal */}
      {previewItem && previewItem.slide.quickCheck && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-2xs p-4 flex items-center justify-center"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="max-w-xl w-full rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-2xl text-xs sm:text-sm"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs">
                  <span className="px-2 py-0.5 rounded bg-blue-600 text-white font-mono font-bold">
                    {previewItem.lesson.lessonId}
                  </span>
                  <span className="font-bold text-blue-600 dark:text-blue-400">
                    {previewItem.slide.badge}
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                  {previewItem.slide.headline}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="font-bold">
                <LookupText text={previewItem.slide.quickCheck.question} />
              </div>
              <ul className="space-y-1.5">
                {previewItem.slide.quickCheck.options.map((opt, idx) => {
                  const isAns = idx === previewItem.slide.quickCheck!.correctIndex;
                  return (
                    <li
                      key={idx}
                      className={`px-3 py-2 rounded-xl border ${
                        isAns
                          ? 'border-emerald-500 bg-emerald-500/10 font-bold text-emerald-800 dark:text-emerald-200'
                          : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {String.fromCharCode(65 + idx)}. {opt}
                    </li>
                  );
                })}
              </ul>
              <div className="text-xs text-slate-600 dark:text-slate-300 pt-1">
                <strong>解析：</strong>
                <LookupText text={previewItem.slide.quickCheck.why} />
              </div>
            </div>

            {previewItem.slide.visualExample && (
              <div className="p-3.5 rounded-2xl border border-blue-500/25 bg-blue-600/5 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-blue-700 dark:text-blue-300">板书例句</span>
                  <button
                    type="button"
                    onClick={() =>
                      playPronunciation({
                        text: previewItem.slide.visualExample!.sentence,
                        rate: 0.96,
                        accent,
                      })
                    }
                    className="px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-bold"
                  >
                    🔊 朗读
                  </button>
                </div>
                <div className="font-serif text-sm sm:text-base leading-relaxed">
                  {renderHighlightedExampleSentence(
                    previewItem.slide.visualExample.sentence,
                    previewItem.slide.visualExample.highlights
                  )}
                </div>
                <div className="text-xs text-slate-500">
                  译文：{previewItem.slide.visualExample.zhTranslation}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-1">
              {!cardById.has(previewItem.cardId) ? (
                <button
                  type="button"
                  onClick={() => void handleEnrollSingleSlide(previewItem)}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold"
                >
                  + 加入复习
                </button>
              ) : (
                <span className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 font-bold">
                  ✓ 已在卡组
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
