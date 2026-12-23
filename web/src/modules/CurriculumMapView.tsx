import React, { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { BookmarkDrawerModal } from '../components/BookmarkDrawerModal';
import { LessonPlayerView } from '../components/LessonPlayerView';
import {
  completeInteractiveLesson,
  db,
  loadStagePackV6,
  markLessonStar3Achieved,
} from '../db/db';
import type {
  BookmarkScopeStageId,
  CurriculumManifestV6,
  InteractiveLesson,
  StageId,
  StagePackV6,
} from '../types/curriculum';
import type { UserProfileRecord } from '../types/pack';

interface CurriculumMapViewProps {
  curriculum: CurriculumManifestV6;
  profile?: UserProfileRecord;
  selectedStageId: StageId;
  onSelectStageId: (stageId: StageId) => void;
  activeLessonId: string | null;
  onSetActiveLessonId: (lessonId: string | null) => void;
  onOpenStageZeroGuide: (mode: 'guide' | 'cat_quiz') => void;
  onJumpArenaModule: (
    mod: NonNullable<InteractiveLesson['arenaJumpModule']> | 'fsrs_review'
  ) => void;
  onNotify: (msg: string) => void;
}

const SKILL_LABELS: Record<string, string> = {
  grammar_vocab: '词句筑基',
  listening: '听力精听',
  reading: '阅读方法',
  writing: '写作造句',
  speaking: '口语表达',
  overview: '模考冲刺',
};

export const CurriculumMapView: React.FC<CurriculumMapViewProps> = ({
  curriculum,
  profile,
  selectedStageId,
  onSelectStageId,
  activeLessonId,
  onSetActiveLessonId,
  onOpenStageZeroGuide,
  onJumpArenaModule,
  onNotify,
}) => {
  const [previewLessonId, setPreviewLessonId] = useState<string | null>(null);
  const [loadedStagePack, setLoadedStagePack] = useState<StagePackV6 | null>(null);
  const [loadingStage, setLoadingStage] = useState(false);

  const [drawerContext, setDrawerContext] = useState<{
    open: boolean;
    stageId: BookmarkScopeStageId;
    lessonId?: string;
  }>({ open: false, stageId: selectedStageId });

  const lessonProgressRows = useLiveQuery(() => db.lessonProgress.toArray(), []) ?? [];
  const allBookmarks = useLiveQuery(() => db.resourceBookmarks.toArray(), []) ?? [];

  const starsMap = useMemo(() => {
    const m = new Map<string, 0 | 1 | 2 | 3>();
    for (const r of lessonProgressRows) {
      if (r.status === 'completed') {
        m.set(r.lessonId, r.stars ?? 2);
      }
    }
    return m;
  }, [lessonProgressRows]);

  const exemptStages = useMemo(
    () => new Set<StageId>(profile?.roadmap?.exemptStageIds || []),
    [profile?.roadmap?.exemptStageIds]
  );

  const highlightedLessons = useMemo(
    () => new Set<string>(profile?.roadmap?.highlightedLessonIds || []),
    [profile?.roadmap?.highlightedLessonIds]
  );

  const activeStage = useMemo(
    () => curriculum.stages.find((s) => s.stageId === selectedStageId) || curriculum.stages[0],
    [curriculum.stages, selectedStageId]
  );

  const stageLessonIndex = useMemo(
    () => curriculum.lessonIndex.filter((l) => l.stageId === activeStage.stageId),
    [curriculum.lessonIndex, activeStage.stageId]
  );

  // Preload active stage's full InteractiveLesson pack smoothly in the background
  useEffect(() => {
    let mounted = true;
    setLoadingStage(true);
    void loadStagePackV6(activeStage.stageId)
      .then((pack) => {
        if (mounted) setLoadedStagePack(pack);
      })
      .finally(() => {
        if (mounted) setLoadingStage(false);
      });
    return () => {
      mounted = false;
    };
  }, [activeStage.stageId]);

  // Also ensure that if activeLessonId belongs to a different stage, switch & load that stage
  useEffect(() => {
    if (!activeLessonId) return;
    const entry = curriculum.lessonIndex.find((x) => x.lessonId === activeLessonId);
    if (entry && entry.stageId !== selectedStageId) {
      onSelectStageId(entry.stageId);
    }
  }, [activeLessonId, curriculum.lessonIndex, selectedStageId, onSelectStageId]);

  useEffect(() => {
    const firstUnfinished = stageLessonIndex.find((l) => (starsMap.get(l.lessonId) || 0) === 0);
    setPreviewLessonId((firstUnfinished || stageLessonIndex[0])?.lessonId || null);
  }, [activeStage.stageId, stageLessonIndex.length]);

  const previewLesson = useMemo(
    () => stageLessonIndex.find((l) => l.lessonId === previewLessonId) || stageLessonIndex[0],
    [stageLessonIndex, previewLessonId]
  );

  const activeFullLesson = useMemo(() => {
    if (!activeLessonId || !loadedStagePack) return null;
    return loadedStagePack.lessons.find((l) => l.lessonId === activeLessonId) || null;
  }, [activeLessonId, loadedStagePack]);

  const nextLessonEntry = useMemo(() => {
    if (!activeLessonId) return undefined;
    const cur = curriculum.lessonIndex.find((l) => l.lessonId === activeLessonId);
    if (!cur) return undefined;
    return curriculum.lessonIndex.find((l) => l.order === cur.order + 1);
  }, [curriculum.lessonIndex, activeLessonId]);

  // ==================== IMMERSIVE LESSON PLAYER MODE ====================
  if (activeLessonId) {
    if (!activeFullLesson || loadingStage) {
      return (
        <div className="p-12 text-center text-xs text-slate-500">
          正在加载 {activeLessonId} 完整互动教案与训练题组...
        </div>
      );
    }

    const lessonBmCount = allBookmarks.filter(
      (b) =>
        b.lessonId === activeFullLesson.lessonId ||
        (b.stageId === activeFullLesson.stageId && !b.lessonId)
    ).length;

    return (
      <>
        <LessonPlayerView
          lesson={activeFullLesson}
          nextLesson={nextLessonEntry}
          bookmarkCount={lessonBmCount}
          currentStars={starsMap.get(activeFullLesson.lessonId) || 0}
          onBackToMap={() => onSetActiveLessonId(null)}
          onOpenLessonBookmarks={() =>
            setDrawerContext({
              open: true,
              stageId: activeFullLesson.stageId,
              lessonId: activeFullLesson.lessonId,
            })
          }
          onCompleteLesson={async (les, stars) => await completeInteractiveLesson(les, stars)}
          onGoNextLesson={(nxt) => {
            if (nxt.stageId !== selectedStageId) {
              onSelectStageId(nxt.stageId);
            }
            onSetActiveLessonId(nxt.lessonId);
          }}
          onJumpArenaModule={(mod, markStar3) => {
            if (markStar3) {
              void markLessonStar3Achieved(activeFullLesson.lessonId, activeFullLesson.stageId);
            }
            onJumpArenaModule(mod);
          }}
          onNotify={onNotify}
        />

        <BookmarkDrawerModal
          open={drawerContext.open}
          onClose={() => setDrawerContext((p) => ({ ...p, open: false }))}
          defaultStageId={drawerContext.stageId}
          defaultLessonId={drawerContext.lessonId}
          stages={curriculum.stages}
          lessons={curriculum.lessonIndex}
          onNotify={onNotify}
        />
      </>
    );
  }

  // ==================== FOCUSED SINGLE-STAGE MASTER-DETAIL WORKSPACE ====================
  const doneInStage = stageLessonIndex.filter((l) => (starsMap.get(l.lessonId) || 0) > 0).length;
  const totalStarsEarned = Array.from(starsMap.values()).reduce<number>((s, v) => s + v, 0);
  const maxTotalStars = curriculum.lessonIndex.length * 3;
  const isStageExempt = exemptStages.has(activeStage.stageId);
  const stageCollectionCount = allBookmarks.filter(
    (b) => b.stageId === activeStage.stageId && !b.lessonId
  ).length;
  const previewBookmarks = previewLesson
    ? allBookmarks.filter((b) => b.lessonId === previewLesson.lessonId)
    : [];
  const previewStars = previewLesson ? starsMap.get(previewLesson.lessonId) || 0 : 0;

  return (
    <div className="space-y-4">
      {/* Compact Horizontal 6-Stage Tabs + Realistic 180h Badge */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {curriculum.stages.map((st) => {
            const active = st.stageId === activeStage.stageId;
            const stLessons = curriculum.lessonIndex.filter((l) => l.stageId === st.stageId);
            const stDone = exemptStages.has(st.stageId)
              ? stLessons.length
              : stLessons.filter((l) => (starsMap.get(l.lessonId) || 0) > 0).length;

            return (
              <button
                key={st.stageId}
                type="button"
                onClick={() => onSelectStageId(st.stageId)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition ${
                  active
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-2xs'
                    : 'bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-400'
                }`}
              >
                <span>{st.icon}</span>
                <span>第{st.order}阶</span>
                <span className="font-mono text-[10px] opacity-70">
                  {stDone}/{stLessons.length}
                </span>
              </button>
            );
          })}
        </div>

        <div className="text-[11px] font-semibold text-slate-500 flex items-center gap-2">
          <span>⭐ 总星级 {totalStarsEarned}/{maxTotalStars}</span>
          <span>·</span>
          <span>体系总学时 {curriculum.studyHoursLedger.totalTargetHours}h（正课31h+实操149h）</span>
        </div>
      </div>

      {/* Single-Stage Header Card */}
      <div className="p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-extrabold text-blue-600 dark:text-blue-400">
              {activeStage.icon} {activeStage.badge}
            </span>
            <span className="text-slate-400">· {activeStage.recommendedPeriod}</span>
            {isStageExempt && (
              <span className="px-2 py-0.5 rounded-md bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
                ✓ 测评免修已点亮（可随时选课回看）
              </span>
            )}
          </div>
          <h2 className="text-base sm:text-lg font-extrabold">{activeStage.title}</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            {activeStage.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 text-xs">
          <button
            type="button"
            onClick={() =>
              setDrawerContext({ open: true, stageId: activeStage.stageId, lessonId: undefined })
            }
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-500 font-semibold"
          >
            📎 本阶合集资料 ({stageCollectionCount})
          </button>
          <div className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 font-mono font-bold">
            进度 {isStageExempt ? stageLessonIndex.length : doneInStage} / {stageLessonIndex.length}
          </div>
        </div>
      </div>

      {/* Master-Detail Split: Left Syllabus List (5 cols) + Right Lesson Inspector (7 cols) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
        <div className="md:col-span-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800/80">
          <div className="px-4 py-3 bg-slate-50/70 dark:bg-slate-950/60 flex items-center justify-between text-[11px] font-bold text-slate-400">
            <span>本阶课表目录（共 {stageLessonIndex.length} 课）</span>
            <span>⭐1懂方法 · ⭐2熟句型 · ⭐3满实操</span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/80 max-h-[560px] overflow-y-auto">
            {stageLessonIndex.map((les) => {
              const isSelected = previewLesson?.lessonId === les.lessonId;
              const stars = starsMap.get(les.lessonId) || 0;
              const isDiag = highlightedLessons.has(les.lessonId);

              return (
                <button
                  key={les.lessonId}
                  type="button"
                  onClick={() => setPreviewLessonId(les.lessonId)}
                  onDoubleClick={() => onSetActiveLessonId(les.lessonId)}
                  className={`w-full px-4 py-3 text-left flex items-center justify-between gap-2.5 transition ${
                    isSelected
                      ? 'bg-blue-600/8 dark:bg-blue-500/12 border-l-4 border-l-blue-600'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-mono font-extrabold shrink-0 ${
                        stars > 0
                          ? 'bg-emerald-500 text-white'
                          : isSelected
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                      }`}
                    >
                      {stars > 0 ? '✓' : les.lessonId.split('.')[1]}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[11px] font-bold text-slate-400">
                          {les.lessonId}
                        </span>
                        {isDiag && stars === 0 && (
                          <span className="px-1.5 py-0.2 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10px] font-bold">
                            短板重点
                          </span>
                        )}
                      </div>
                      <div className="text-xs sm:text-sm font-bold truncate mt-0.5">{les.title}</div>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    {stars > 0 ? (
                      <span className="text-[10px] tracking-tighter">
                        {'⭐'.repeat(stars)}
                        {'☆'.repeat(3 - stars)}
                      </span>
                    ) : (
                      <span className="text-[11px] text-slate-400">{les.estimatedMinutes}m</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Selected Lesson Detail & 3-Star Roadmap */}
        {previewLesson && (
          <div className="md:col-span-7 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-md bg-blue-600 text-white font-mono text-xs font-extrabold">
                    {previewLesson.lessonId}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {SKILL_LABELS[previewLesson.skillTag] || '核心课'}
                  </span>
                  {previewStars > 0 && (
                    <span className="px-2.5 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 text-xs font-bold">
                      {'⭐'.repeat(previewStars)} 已获 {previewStars} 星
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setDrawerContext({
                      open: true,
                      stageId: previewLesson.stageId,
                      lessonId: previewLesson.lessonId,
                    })
                  }
                  className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  📎 辅助资料 ({previewBookmarks.length})
                </button>
              </div>

              <h3 className="text-lg sm:text-xl font-extrabold leading-snug">{previewLesson.title}</h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                {previewLesson.subtitle}
              </p>
            </div>

            {/* 3-Star Syllabus Breakdown */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 space-y-3 text-xs">
              <div className="font-bold text-slate-700 dark:text-slate-200">
                📋 本单元「正课 {previewLesson.estimatedMinutes}m + 三星实操 {previewLesson.practiceMinutes}m」完整闭环：
              </div>
              <ul className="space-y-2.5 text-slate-600 dark:text-slate-300">
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold shrink-0">⭐ 1星 · 精讲与拆词：</span>
                  <div className="space-y-1.5">
                    <div>{previewLesson.slideHeadlines.join(' ； ')}</div>
                    <div className="flex flex-wrap gap-1">
                      {previewLesson.vocabPreview.map((vp) => (
                        <span
                          key={vp}
                          className="px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-mono text-[11px]"
                        >
                          {vp}
                        </span>
                      ))}
                    </div>
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold shrink-0">⭐⭐ 2星 · 高密实操：</span>
                  <span>
                    主干拆解微读《{previewLesson.microReadingTitle}》 +{' '}
                    <strong>{previewLesson.drillCount} 组</strong>渐进互动题（含双模连词成句 / 同义快反 / 逐句精听）
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-600 dark:text-amber-400 font-bold shrink-0">
                    ⭐⭐⭐ 3星 · 刻意练习：
                  </span>
                  <span>
                    {previewLesson.star3Homework}（不硬锁死下一课，可穿插在每日课表滚动点亮）
                  </span>
                </li>
              </ul>
            </div>

            {previewBookmarks.length > 0 && (
              <div className="space-y-1.5 text-xs">
                <div className="font-bold text-slate-500">已挂载的外部辅助视频 / 文章：</div>
                <div className="flex flex-col gap-1.5">
                  {previewBookmarks.map((bm) => (
                    <a
                      key={bm.bookmarkId}
                      href={bm.cleanUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-blue-500 flex items-center justify-between text-blue-600 dark:text-blue-400 font-semibold"
                    >
                      <span className="truncate">{bm.title}</span>
                      <span className="shrink-0 ml-2">打开 ↗</span>
                    </a>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 text-xs">
                <button
                  type="button"
                  onClick={() => onOpenStageZeroGuide('guide')}
                  className="text-slate-400 hover:text-slate-600 font-medium"
                >
                  雅思算分与 180h 学时说明
                </button>
                {previewLesson.arenaJumpModule && (
                  <button
                    type="button"
                    onClick={() => {
                      if (previewStars >= 1) {
                        void markLessonStar3Achieved(previewLesson.lessonId, previewLesson.stageId);
                      }
                      onJumpArenaModule(previewLesson.arenaJumpModule!);
                    }}
                    className="text-amber-600 dark:text-amber-400 font-bold hover:underline"
                  >
                    直达 3 星靶场 →
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => onSetActiveLessonId(previewLesson.lessonId)}
                className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-extrabold shadow-sm transition"
              >
                {previewStars > 0
                  ? `↻ 复习提升星级 ${previewLesson.lessonId}`
                  : `▶ 开始学习 ${previewLesson.lessonId}（正课 ~${previewLesson.estimatedMinutes}m）`}
              </button>
            </div>
          </div>
        )}
      </div>

      <BookmarkDrawerModal
        open={drawerContext.open}
        onClose={() => setDrawerContext((p) => ({ ...p, open: false }))}
        defaultStageId={drawerContext.stageId}
        defaultLessonId={drawerContext.lessonId}
        stages={curriculum.stages}
        lessons={curriculum.lessonIndex}
        onNotify={onNotify}
      />
    </div>
  );
};
