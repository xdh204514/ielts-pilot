import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { BookmarkDrawerModal } from '../components/BookmarkDrawerModal';
import { LessonPlayerView } from '../components/LessonPlayerView';
import { completeInteractiveLesson, db } from '../db/db';
import { DIMENSION_LABELS } from '../engine/catPlacementEngine';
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
  dueCount: number;
  onOpenStageZeroGuide: (mode: 'guide' | 'cat_quiz') => void;
  onSwitchToArenaTrack: () => void;
  onJumpArenaModule: (
    mod: NonNullable<InteractiveLesson['arenaJumpModule']> | 'fsrs_review'
  ) => void;
  onNotify: (msg: string) => void;
}

const SKILL_BADGE_LABELS: Record<string, { label: string; cls: string }> = {
  grammar_vocab: {
    label: '词句筑基',
    cls: 'bg-blue-600/10 text-blue-600 dark:text-blue-400',
  },
  listening: {
    label: '听力辨音',
    cls: 'bg-indigo-600/10 text-indigo-600 dark:text-indigo-400',
  },
  reading: {
    label: '阅读方法',
    cls: 'bg-emerald-600/10 text-emerald-700 dark:text-emerald-400',
  },
  writing: {
    label: '写作造句',
    cls: 'bg-purple-600/10 text-purple-700 dark:text-purple-400',
  },
  speaking: {
    label: '口语开口',
    cls: 'bg-rose-600/10 text-rose-600 dark:text-rose-400',
  },
  overview: {
    label: '综合冲刺',
    cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  },
};

export const CurriculumMapView: React.FC<CurriculumMapViewProps> = ({
  curriculum,
  profile,
  dueCount,
  onOpenStageZeroGuide,
  onSwitchToArenaTrack,
  onJumpArenaModule,
  onNotify,
}) => {
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [drawerContext, setDrawerContext] = useState<{
    open: boolean;
    stageId: BookmarkScopeStageId;
    lessonId?: string;
  }>({ open: false, stageId: 'stage_1' });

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

  // Determine the next recommended lesson along the user's personalized roadmap
  const recommendedLesson = useMemo(() => {
    const firstNonExemptUnfinished = curriculum.lessons.find(
      (les) => !exemptStages.has(les.stageId) && !completedSet.has(les.lessonId)
    );
    if (firstNonExemptUnfinished) return firstNonExemptUnfinished;
    return curriculum.lessons.find((les) => !completedSet.has(les.lessonId)) || curriculum.lessons[0];
  }, [curriculum.lessons, exemptStages, completedSet]);

  const effectiveCompletedCount = useMemo(() => {
    let cnt = 0;
    for (const les of curriculum.lessons) {
      if (completedSet.has(les.lessonId) || exemptStages.has(les.stageId)) cnt++;
    }
    return cnt;
  }, [curriculum.lessons, completedSet, exemptStages]);

  const activeLesson = useMemo(
    () => curriculum.lessons.find((l) => l.lessonId === activeLessonId) || null,
    [curriculum.lessons, activeLessonId]
  );

  const nextLessonAfterActive = useMemo(() => {
    if (!activeLesson) return undefined;
    return curriculum.lessons.find((l) => l.order === activeLesson.order + 1);
  }, [curriculum.lessons, activeLesson]);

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
          onBackToMap={() => setActiveLessonId(null)}
          onOpenLessonBookmarks={() =>
            setDrawerContext({
              open: true,
              stageId: activeLesson.stageId,
              lessonId: activeLesson.lessonId,
            })
          }
          onCompleteLesson={async (les) => {
            const res = await completeInteractiveLesson(les);
            return res;
          }}
          onGoNextLesson={(nxt) => setActiveLessonId(nxt.lessonId)}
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

  const roadmap = profile?.roadmap;
  const pct = Math.round((effectiveCompletedCount / curriculum.lessons.length) * 100);

  return (
    <div className="space-y-5">
      {/* Top Hero Banner: Personalized Roadmap + Today's Next Lesson CTA */}
      <div className="p-5 sm:p-6 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-blue-600/10 text-blue-600 dark:text-blue-400 text-xs font-extrabold">
                🌱 五阶螺旋带教主线 · 100% 自包含互动课堂
              </span>
              {roadmap && (
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                  起点 {roadmap.estimatedBand} ➔ 目标 {roadmap.targetBand}（预计 {roadmap.estimatedWeeksToComplete} 周）
                </span>
              )}
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold">
              一步步先学透方法与音节拆词，再读文章、搭梯子造句
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {roadmap
                ? `当前重点补强维度：「${DIMENSION_LABELS[roadmap.weakestDimension]}」· 每通关 1 课自动将新词汇入你的遗忘曲线`
                : '零基础无需到处找网课拼凑——每课 15 分钟走完「精讲卡片 ➔ 音节拆词 ➔ 主干微阅读 ➔ 搭梯微练」闭环'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenStageZeroGuide('guide')}
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-extrabold hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              📘 3分钟看懂雅思导览
            </button>
            <button
              type="button"
              onClick={() => onOpenStageZeroGuide('cat_quiz')}
              className="px-3.5 py-2 rounded-xl border border-blue-500/35 bg-blue-600/8 text-blue-700 dark:text-blue-300 text-xs font-extrabold hover:bg-blue-600/15"
            >
              🧭 {roadmap ? '重新摸底定级' : '3分钟摸底智能跳级'}
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-600 dark:text-slate-300">
              五阶通关总进度：{effectiveCompletedCount} / {curriculum.lessons.length} 课（含免修点亮）
            </span>
            <span className="font-mono font-extrabold text-blue-600 dark:text-blue-400">{pct}%</span>
          </div>
          <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-blue-600 transition-all duration-500"
              style={{ width: `${Math.max(3, pct)}%` }}
            />
          </div>
        </div>

        {/* Primary Action Strip: Next Lesson + Due FSRS Review */}
        <div className="grid sm:grid-cols-3 gap-3 pt-1">
          {recommendedLesson && (
            <div className="sm:col-span-2 p-4 rounded-2xl border-2 border-blue-600/45 bg-blue-600/6 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5 min-w-0">
                <div className="text-[11px] font-extrabold text-blue-600 dark:text-blue-400">
                  ★ 今日推荐主线课（约 {recommendedLesson.estimatedMinutes} 分钟）
                </div>
                <div className="text-sm sm:text-base font-extrabold truncate">
                  {recommendedLesson.lessonId} · {recommendedLesson.title}
                </div>
                <div className="text-xs text-slate-500 truncate">{recommendedLesson.subtitle}</div>
              </div>
              <button
                type="button"
                onClick={() => setActiveLessonId(recommendedLesson.lessonId)}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-extrabold shadow-xs shrink-0"
              >
                ▶ 立即开课
              </button>
            </div>
          )}

          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex flex-col justify-between gap-2">
            <div>
              <div className="text-[11px] font-bold text-slate-500">课后巩固 & 自由刷题场</div>
              <div className="text-sm font-extrabold mt-0.5">
                待复习记忆卡：{dueCount} 张
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onJumpArenaModule('fsrs_review')}
                className="px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-extrabold"
              >
                去复习闪卡
              </button>
              <button
                type="button"
                onClick={onSwitchToArenaTrack}
                className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300"
              >
                ⚡ 自由训练场
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 5 Stages Spiral Curriculum Roadmap */}
      <div className="space-y-4">
        {curriculum.stages.map((stage) => {
          const stageLessons = curriculum.lessons.filter((l) => l.stageId === stage.stageId);
          const doneInStage = stageLessons.filter((l) => completedSet.has(l.lessonId)).length;
          const isExempt = exemptStages.has(stage.stageId);
          const stageCollectionBookmarks = allBookmarks.filter(
            (b) => b.stageId === stage.stageId && !b.lessonId
          );

          return (
            <section
              key={stage.stageId}
              className="p-5 sm:p-6 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs space-y-4"
            >
              {/* Stage Header */}
              <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-200/80 dark:border-slate-800">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-lg">{stage.icon}</span>
                    <span className="px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-extrabold">
                      {stage.badge}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">{stage.recommendedPeriod}</span>
                    {isExempt && (
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[11px] font-extrabold">
                        ✓ 测评已掌握 · 免修点亮（随时可点开回看）
                      </span>
                    )}
                  </div>
                  <h3 className="text-base sm:text-lg font-extrabold">{stage.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{stage.subtitle}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setDrawerContext({ open: true, stageId: stage.stageId, lessonId: undefined })
                    }
                    className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-bold hover:border-blue-500"
                  >
                    📎 本阶合集资料 ({stageCollectionBookmarks.length})
                  </button>
                  <span className="px-3 py-1.5 rounded-xl bg-blue-600/10 text-blue-700 dark:text-blue-300 font-mono text-xs font-extrabold">
                    {isExempt ? `${stageLessons.length}/${stageLessons.length}` : `${doneInStage}/${stageLessons.length}`}
                  </span>
                </div>
              </div>

              {/* Lesson Cards Grid */}
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {stageLessons.map((les) => {
                  const isDone = completedSet.has(les.lessonId);
                  const isRecommended = recommendedLesson?.lessonId === les.lessonId;
                  const isHighlighted = highlightedLessons.has(les.lessonId);
                  const skillBadge = SKILL_BADGE_LABELS[les.skillTag] || SKILL_BADGE_LABELS.grammar_vocab;
                  const lesBookmarks = allBookmarks.filter((b) => b.lessonId === les.lessonId).length;

                  return (
                    <div
                      key={les.lessonId}
                      onClick={() => setActiveLessonId(les.lessonId)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') setActiveLessonId(les.lessonId);
                      }}
                      className={`p-4 rounded-2xl border text-left flex flex-col justify-between gap-3 cursor-pointer transition hover:-translate-y-0.5 ${
                        isRecommended
                          ? 'border-2 border-blue-600 bg-blue-600/6 shadow-sm'
                          : isDone
                            ? 'border-emerald-500/40 bg-emerald-500/5'
                            : isHighlighted
                              ? 'border-amber-500/50 bg-amber-500/6'
                              : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 hover:border-blue-500/50'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-1.5">
                          <div className="flex items-center gap-1.5">
                            <span className="px-2 py-0.5 rounded-md bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-mono text-[11px] font-extrabold">
                              {les.lessonId}
                            </span>
                            <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${skillBadge.cls}`}>
                              {skillBadge.label}
                            </span>
                          </div>

                          {isDone ? (
                            <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                              ✓ 已学
                            </span>
                          ) : isRecommended ? (
                            <span className="px-2 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-extrabold">
                              当前主攻
                            </span>
                          ) : isHighlighted ? (
                            <span className="px-2 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-extrabold">
                              🎯 短板必看
                            </span>
                          ) : isExempt ? (
                            <span className="text-[11px] font-semibold text-emerald-600/80">免修可看</span>
                          ) : null}
                        </div>

                        <div className="text-xs sm:text-sm font-extrabold leading-snug">{les.title}</div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                          {les.subtitle}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500">
                        <span>🧩 {les.vocabDrills.length} 词 · ⏱️ {les.estimatedMinutes}m</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDrawerContext({
                              open: true,
                              stageId: les.stageId,
                              lessonId: les.lessonId,
                            });
                          }}
                          className={`px-2 py-0.5 rounded-md font-bold transition ${
                            lesBookmarks > 0
                              ? 'bg-blue-600/12 text-blue-600 dark:text-blue-400'
                              : 'hover:bg-slate-200/70 dark:hover:bg-slate-800'
                          }`}
                        >
                          📎 {lesBookmarks > 0 ? `${lesBookmarks}条资料` : '+挂资料'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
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
