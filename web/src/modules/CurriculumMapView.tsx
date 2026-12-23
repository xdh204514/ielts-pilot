import React, { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { BookmarkDrawerModal } from '../components/BookmarkDrawerModal';
import { LessonPlayerView } from '../components/LessonPlayerView';
import { completeInteractiveLesson, db } from '../db/db';
import type {
  BookmarkScopeStageId,
  CurriculumPackV5,
  InteractiveLesson,
  StageId,
} from '../types/curriculum';
import type { UserProfileRecord } from '../types/pack';

interface CurriculumMapViewProps {
  curriculum: CurriculumPackV5;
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
  listening: '听力辨音',
  reading: '阅读方法',
  writing: '写作造句',
  speaking: '口语表达',
  overview: '综合冲刺',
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
  const [drawerContext, setDrawerContext] = useState<{
    open: boolean;
    stageId: BookmarkScopeStageId;
    lessonId?: string;
  }>({ open: false, stageId: selectedStageId });

  const lessonProgressRows = useLiveQuery(() => db.lessonProgress.toArray(), []) ?? [];
  const allBookmarks = useLiveQuery(() => db.resourceBookmarks.toArray(), []) ?? [];

  const completedSet = useMemo(
    () => new Set(lessonProgressRows.filter((r) => r.status === 'completed').map((r) => r.lessonId)),
    [lessonProgressRows]
  );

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

  const stageLessons = useMemo(
    () => curriculum.lessons.filter((l) => l.stageId === activeStage.stageId),
    [curriculum.lessons, activeStage.stageId]
  );

  // Default preview row inside the selected stage to the first unfinished lesson in this stage
  useEffect(() => {
    const firstUnfinished = stageLessons.find((l) => !completedSet.has(l.lessonId));
    setPreviewLessonId((firstUnfinished || stageLessons[0])?.lessonId || null);
  }, [activeStage.stageId, stageLessons.length]);

  const previewLesson = useMemo(
    () => stageLessons.find((l) => l.lessonId === previewLessonId) || stageLessons[0],
    [stageLessons, previewLessonId]
  );

  const activeLesson = useMemo(
    () => (activeLessonId ? curriculum.lessons.find((l) => l.lessonId === activeLessonId) || null : null),
    [curriculum.lessons, activeLessonId]
  );

  const nextLessonAfterActive = useMemo(() => {
    if (!activeLesson) return undefined;
    return curriculum.lessons.find((l) => l.order === activeLesson.order + 1);
  }, [curriculum.lessons, activeLesson]);

  // ==================== IMMERSIVE LESSON PLAYER MODE ====================
  if (activeLesson) {
    const lessonBmCount = allBookmarks.filter(
      (b) =>
        b.lessonId === activeLesson.lessonId ||
        (b.stageId === activeLesson.stageId && !b.lessonId)
    ).length;

    return (
      <>
        <LessonPlayerView
          lesson={activeLesson}
          nextLesson={nextLessonAfterActive}
          bookmarkCount={lessonBmCount}
          isCompletedBefore={completedSet.has(activeLesson.lessonId)}
          onBackToMap={() => onSetActiveLessonId(null)}
          onOpenLessonBookmarks={() =>
            setDrawerContext({
              open: true,
              stageId: activeLesson.stageId,
              lessonId: activeLesson.lessonId,
            })
          }
          onCompleteLesson={async (les) => await completeInteractiveLesson(les)}
          onGoNextLesson={(nxt) => {
            if (nxt.stageId !== selectedStageId) {
              onSelectStageId(nxt.stageId);
            }
            onSetActiveLessonId(nxt.lessonId);
          }}
          onJumpArenaModule={(mod) => onJumpArenaModule(mod)}
          onNotify={onNotify}
        />

        <BookmarkDrawerModal
          open={drawerContext.open}
          onClose={() => setDrawerContext((p) => ({ ...p, open: false }))}
          defaultStageId={drawerContext.stageId}
          defaultLessonId={drawerContext.lessonId}
          stages={curriculum.stages}
          lessons={curriculum.lessons}
          onNotify={onNotify}
        />
      </>
    );
  }

  // ==================== FOCUSED SINGLE-STAGE MASTER-DETAIL WORKSPACE ====================
  const doneInStage = stageLessons.filter((l) => completedSet.has(l.lessonId)).length;
  const isStageExempt = exemptStages.has(activeStage.stageId);
  const stageCollectionCount = allBookmarks.filter(
    (b) => b.stageId === activeStage.stageId && !b.lessonId
  ).length;
  const previewBookmarks = previewLesson
    ? allBookmarks.filter((b) => b.lessonId === previewLesson.lessonId)
    : [];

  return (
    <div className="space-y-5">
      {/* Compact Horizontal Stage Tabs (helpful when sidebar is collapsed or on narrow screens) */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {curriculum.stages.map((st) => {
          const active = st.stageId === activeStage.stageId;
          const stLessons = curriculum.lessons.filter((l) => l.stageId === st.stageId);
          const stDone = exemptStages.has(st.stageId)
            ? stLessons.length
            : stLessons.filter((l) => completedSet.has(l.lessonId)).length;

          return (
            <button
              key={st.stageId}
              type="button"
              onClick={() => onSelectStageId(st.stageId)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-2 transition ${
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

      {/* Calm Single-Stage Header Card */}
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
            进度 {isStageExempt ? stageLessons.length : doneInStage} / {stageLessons.length}
          </div>
        </div>
      </div>

      {/* Master-Detail Split: Left Syllabus List (5 cols) + Right Lesson Preview Inspector (7 cols) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
        {/* Left Column: Clean Vertical Lesson Directory List (Zero tiled card clutter!) */}
        <div className="md:col-span-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800/80">
          <div className="px-4 py-3 bg-slate-50/70 dark:bg-slate-950/60 flex items-center justify-between text-[11px] font-bold text-slate-400">
            <span>本阶课表目录（点击切换预览）</span>
            <span>双击直接开课</span>
          </div>

          {stageLessons.map((les) => {
            const isSelected = previewLesson?.lessonId === les.lessonId;
            const isDone = completedSet.has(les.lessonId);
            const isDiag = highlightedLessons.has(les.lessonId);

            return (
              <button
                key={les.lessonId}
                type="button"
                onClick={() => setPreviewLessonId(les.lessonId)}
                onDoubleClick={() => onSetActiveLessonId(les.lessonId)}
                className={`w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 transition ${
                  isSelected
                    ? 'bg-blue-600/8 dark:bg-blue-500/12 border-l-4 border-l-blue-600'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-mono font-extrabold shrink-0 ${
                      isDone
                        ? 'bg-emerald-500 text-white'
                        : isSelected
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                    }`}
                  >
                    {isDone ? '✓' : les.lessonId.split('.')[1]}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-[11px] font-bold text-slate-400">
                        {les.lessonId}
                      </span>
                      {isDiag && !isDone && (
                        <span className="px-1.5 py-0.2 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10px] font-bold">
                          短板重点
                        </span>
                      )}
                    </div>
                    <div className="text-xs sm:text-sm font-bold truncate mt-0.5">{les.title}</div>
                  </div>
                </div>

                <span className="text-[11px] text-slate-400 shrink-0">{les.estimatedMinutes}m</span>
              </button>
            );
          })}
        </div>

        {/* Right Column: Calm Single-Lesson Detail & Launch Card */}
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
                  {completedSet.has(previewLesson.lessonId) && (
                    <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                      ✓ 已通关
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

            {/* Clean 3-Point Lesson Syllabus Outline */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 space-y-3 text-xs">
              <div className="font-bold text-slate-700 dark:text-slate-200">
                📋 本课 {previewLesson.estimatedMinutes} 分钟四步学习内容：
              </div>
              <ul className="space-y-2 text-slate-600 dark:text-slate-300">
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold shrink-0">1. 精讲：</span>
                  <span>{previewLesson.slides.map((s) => s.headline).join(' ； ')}</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold shrink-0">2. 拆词：</span>
                  <div className="flex flex-wrap gap-1.5">
                    {previewLesson.vocabDrills.map((v) => (
                      <span
                        key={v.word}
                        className="px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-mono text-[11px]"
                      >
                        {v.syllables.join('·')}
                      </span>
                    ))}
                  </div>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold shrink-0">3. 微读：</span>
                  <span>《{previewLesson.microReading.title}》（支持一键拆解句子主谓宾主干）</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold shrink-0">4. 微练：</span>
                  <span>{previewLesson.scaffoldedDrills.length} 组搭梯子互动巩固练习（通关自动排入复习曲线）</span>
                </li>
              </ul>
            </div>

            {/* Attached Bookmarks Quick Links if any */}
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
              <button
                type="button"
                onClick={() => onOpenStageZeroGuide('guide')}
                className="text-xs text-slate-400 hover:text-slate-600 font-medium"
              >
                查看雅思算分与五阶全貌
              </button>

              <button
                type="button"
                onClick={() => onSetActiveLessonId(previewLesson.lessonId)}
                className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-extrabold shadow-sm transition"
              >
                {completedSet.has(previewLesson.lessonId)
                  ? `↻ 重新复习 ${previewLesson.lessonId}`
                  : `▶ 开始学习 ${previewLesson.lessonId}（约 ${previewLesson.estimatedMinutes} 分钟）`}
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
        lessons={curriculum.lessons}
        onNotify={onNotify}
      />
    </div>
  );
};
