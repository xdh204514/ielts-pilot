import React, { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { BookmarkDrawerModal } from '../components/BookmarkDrawerModal';
import { ExemptionQuizModal } from '../components/ExemptionQuizModal';
import { LessonPlayerView } from '../components/LessonPlayerView';
import {
  completeInteractiveLesson,
  db,
  loadStagePackV6,
  selfReportCambridgeStar3,
} from '../db/db';
import {
  computeCourseUnlockState,
  computeUnlockedArenaModules,
} from '../features/lesson/grading';
import type {
  ArenaJumpModule,
  BookmarkScopeStageId,
  CurriculumManifestV6,
  InteractiveLesson,
  PersonalizedStudyRoadmap,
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
  externalKeyboardDetected?: boolean;
  onOpenStageZeroGuide: (mode: 'guide' | 'cat_quiz') => void;
  onJumpArenaModule: (
    mod: NonNullable<InteractiveLesson['arenaJumpModule']> | 'fsrs_review',
    lessonId?: string
  ) => void;
  onRoadmapUpdated?: (roadmap: PersonalizedStudyRoadmap) => void;
  onLessonCompleted?: () => void;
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

const ARENA_MODULE_LABELS: Record<NonNullable<ArenaJumpModule>, { icon: string; label: string }> = {
  listening: { icon: '🎧', label: '听力专项精听' },
  reading: { icon: '📖', label: '阅读真题定位' },
  writing_task1: { icon: '📊', label: '小作文图表写作' },
  writing_task2: { icon: '✍️', label: '大作文论证写作' },
  speaking: { icon: '🎙️', label: '口语限时录音' },
  paraphrase: { icon: '⚡', label: '同义替换快反' },
  sentences100: { icon: '🦴', label: '百句长难句拆解' },
  fsrs_review: { icon: '🧠', label: 'FSRS 记忆复习' },
  cambridge: { icon: '📓', label: '剑桥模考错题回流' },
};

export const CurriculumMapView: React.FC<CurriculumMapViewProps> = ({
  curriculum,
  profile,
  selectedStageId,
  onSelectStageId,
  activeLessonId,
  onSetActiveLessonId,
  externalKeyboardDetected = false,
  onOpenStageZeroGuide,
  onJumpArenaModule,
  onRoadmapUpdated,
  onLessonCompleted,
  onNotify,
}) => {
  const [previewLessonId, setPreviewLessonId] = useState<string | null>(null);
  const [previewModeOnly, setPreviewModeOnly] = useState(false);
  const [loadedStagePack, setLoadedStagePack] = useState<StagePackV6 | null>(null);
  const [loadingStage, setLoadingStage] = useState(false);
  const [exemptQuizStageId, setExemptQuizStageId] = useState<StageId | null>(null);

  const [drawerContext, setDrawerContext] = useState<{
    open: boolean;
    stageId: BookmarkScopeStageId;
    lessonId?: string;
  }>({ open: false, stageId: selectedStageId });

  const lessonProgressRows = useLiveQuery(() => db.lessonProgress.toArray(), []) ?? [];
  const allBookmarks = useLiveQuery(() => db.resourceBookmarks.toArray(), []) ?? [];

  const progressByLesson = useMemo(() => {
    const m = new Map<string, (typeof lessonProgressRows)[number]>();
    for (const r of lessonProgressRows) m.set(r.lessonId, r);
    return m;
  }, [lessonProgressRows]);

  const starsMap = useMemo(() => {
    const m = new Map<string, 0 | 1 | 2 | 3>();
    for (const r of lessonProgressRows) {
      if (r.status === 'completed' && (r.stars ?? 0) > 0) {
        m.set(r.lessonId, (r.stars ?? 0) as 0 | 1 | 2 | 3);
      }
    }
    return m;
  }, [lessonProgressRows]);

  const exemptStages = useMemo(
    () => new Set<StageId>(profile?.roadmap?.exemptStageIds || []),
    [profile?.roadmap?.exemptStageIds]
  );

  const pendingExemptStages = useMemo(
    () => new Set<StageId>(profile?.roadmap?.pendingExemptStageIds || []),
    [profile?.roadmap?.pendingExemptStageIds]
  );

  const highlightedLessons = useMemo(
    () => new Set<string>(profile?.roadmap?.highlightedLessonIds || []),
    [profile?.roadmap?.highlightedLessonIds]
  );

  // B6: Soft-lock unlock state across stages and lessons
  const unlockState = useMemo(
    () =>
      computeCourseUnlockState({
        stages: curriculum.stages,
        lessonIndex: curriculum.lessonIndex,
        starsByLesson: starsMap,
        confirmedExemptStages: exemptStages,
      }),
    [curriculum.stages, curriculum.lessonIndex, starsMap, exemptStages]
  );

  // C7: Data-driven practice module unlock
  const unlockedModules = useMemo(
    () =>
      computeUnlockedArenaModules({
        lessonIndex: curriculum.lessonIndex,
        starsByLesson: starsMap,
        confirmedExemptStages: exemptStages,
        showAll: profile?.showAllArenaEntrances,
      }),
    [curriculum.lessonIndex, starsMap, exemptStages, profile?.showAllArenaEntrances]
  );

  const activeStage = useMemo(
    () => curriculum.stages.find((s) => s.stageId === selectedStageId) || curriculum.stages[0],
    [curriculum.stages, selectedStageId]
  );

  const stageLessonIndex = useMemo(
    () => curriculum.lessonIndex.filter((l) => l.stageId === activeStage.stageId),
    [curriculum.lessonIndex, activeStage.stageId]
  );

  // Stage-specific unlocked practice entrances (C7)
  const stageArenaModules = useMemo(() => {
    const mods = new Set<NonNullable<ArenaJumpModule>>();
    for (const l of stageLessonIndex) {
      if (l.arenaJumpModule && unlockedModules.has(l.arenaJumpModule)) {
        mods.add(l.arenaJumpModule);
      }
    }
    return Array.from(mods);
  }, [stageLessonIndex, unlockedModules]);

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
  }, [activeStage.stageId, stageLessonIndex.length]); // eslint-disable-line react-hooks/exhaustive-deps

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

  const openLesson = (lessonId: string, forcePreviewOnly?: boolean) => {
    const isUnlocked = unlockState.unlockedLessons.has(lessonId);
    setPreviewModeOnly(forcePreviewOnly ?? !isUnlocked);
    onSetActiveLessonId(lessonId);
  };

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

    const isLessonUnlocked = unlockState.unlockedLessons.has(activeFullLesson.lessonId);

    return (
      <>
        <LessonPlayerView
          lesson={activeFullLesson}
          nextLesson={nextLessonEntry}
          bookmarkCount={lessonBmCount}
          currentStars={starsMap.get(activeFullLesson.lessonId) || 0}
          previewOnly={previewModeOnly || !isLessonUnlocked}
          externalKeyboardDetected={externalKeyboardDetected}
          onBackToMap={() => {
            setPreviewModeOnly(false);
            onSetActiveLessonId(null);
          }}
          onOpenLessonBookmarks={() =>
            setDrawerContext({
              open: true,
              stageId: activeFullLesson.stageId,
              lessonId: activeFullLesson.lessonId,
            })
          }
          onCompleteLesson={async (les, summary) => {
            const res = await completeInteractiveLesson(les, summary);
            if (res.stars >= 1) {
              onLessonCompleted?.();
            }
            return res;
          }}
          onGoNextLesson={(nxt) => {
            if (nxt.stageId !== selectedStageId) {
              onSelectStageId(nxt.stageId);
            }
            setPreviewModeOnly(false);
            onSetActiveLessonId(nxt.lessonId);
          }}
          onJumpArenaModule={(mod, lessonId) => {
            onJumpArenaModule(mod, lessonId);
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

  const doneInStage = stageLessonIndex.filter((l) => (starsMap.get(l.lessonId) || 0) > 0).length;
  const totalStarsEarned = Array.from(starsMap.values()).reduce<number>((s, v) => s + v, 0);
  const maxTotalStars = curriculum.lessonIndex.length * 3;
  const isStageExempt = exemptStages.has(activeStage.stageId);
  const isStagePendingExempt = pendingExemptStages.has(activeStage.stageId);
  const isStageUnlocked = unlockState.unlockedStages.has(activeStage.stageId);

  const stageCollectionCount = allBookmarks.filter(
    (b) => b.stageId === activeStage.stageId && !b.lessonId
  ).length;
  const previewBookmarks = previewLesson
    ? allBookmarks.filter((b) => b.lessonId === previewLesson.lessonId)
    : [];
  const previewProg = previewLesson ? progressByLesson.get(previewLesson.lessonId) : undefined;
  const previewStars = previewLesson ? starsMap.get(previewLesson.lessonId) || 0 : 0;
  const isPreviewLessonUnlocked = previewLesson
    ? unlockState.unlockedLessons.has(previewLesson.lessonId)
    : false;

  const coreHours = curriculum.studyHoursLedger.coreLessonsHours;
  const practiceAndReviewHours =
    curriculum.studyHoursLedger.deliberatePracticeHours +
    curriculum.studyHoursLedger.fsrsAndMockHours;

  return (
    <div className="space-y-4">
      {/* Compact Horizontal 6-Stage Tabs + Dynamic Manifest Hours Badge */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {curriculum.stages.map((st) => {
            const active = st.stageId === activeStage.stageId;
            const stLessons = curriculum.lessonIndex.filter((l) => l.stageId === st.stageId);
            const stUnlocked = unlockState.unlockedStages.has(st.stageId);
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
                <span>{stUnlocked ? st.icon : '🔒'}</span>
                <span>第{st.order}阶</span>
                <span className="font-mono text-[10px] opacity-70">
                  {stDone}/{stLessons.length}
                </span>
              </button>
            );
          })}
        </div>

        <div className="text-[11px] font-semibold text-slate-500 flex items-center gap-2">
          <span>
            ⭐ 总星级 {totalStarsEarned}/{maxTotalStars}
          </span>
          <span>·</span>
          <span>
            体系总学时 {curriculum.studyHoursLedger.totalTargetHours}h（正课 {coreHours}h + 刻意练习与复习{' '}
            {practiceAndReviewHours}h）
          </span>
        </div>
      </div>

      {/* Pending Exemption Verification Banner (B1) */}
      {isStagePendingExempt && profile?.roadmap && (
        <div className="p-4 rounded-2xl border-2 border-amber-500/40 bg-amber-500/8 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="space-y-0.5">
            <div className="font-extrabold text-amber-900 dark:text-amber-200">
              🧪 本阶处于「待验证免修」状态
            </div>
            <p className="text-slate-600 dark:text-slate-300">
              完成本阶每课各抽 1 题的实战小测（独立正确率 ≥ 80%），即可正式跳过本阶直接解锁下一阶。
            </p>
          </div>
          <button
            type="button"
            onClick={() => setExemptQuizStageId(activeStage.stageId)}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold shadow-2xs"
          >
            立即开始免修验证小测 →
          </button>
        </div>
      )}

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
                ✓ 免修验证已通过（可自由选课复习）
              </span>
            )}
            {!isStageUnlocked && (
              <span className="px-2 py-0.5 rounded-md bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[11px] font-bold">
                🔒 上一阶 ≥70% 课程达 1 星后解锁正式学习（当前可自由预览）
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

      {/* Master-Detail Split */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
        <div className="md:col-span-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800/80">
          <div className="px-4 py-3 bg-slate-50/70 dark:bg-slate-950/60 flex items-center justify-between text-[11px] font-bold text-slate-400">
            <span>本阶课表目录（共 {stageLessonIndex.length} 课）</span>
            <span>⭐1懂方法 · ⭐2熟句型 · ⭐3能运用</span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/80 max-h-[560px] overflow-y-auto">
            {stageLessonIndex.map((les) => {
              const isSelected = previewLesson?.lessonId === les.lessonId;
              const stars = starsMap.get(les.lessonId) || 0;
              const prog = progressByLesson.get(les.lessonId);
              const isDiag = highlightedLessons.has(les.lessonId);
              const lesUnlocked = unlockState.unlockedLessons.has(les.lessonId);

              return (
                <button
                  key={les.lessonId}
                  type="button"
                  onClick={() => setPreviewLessonId(les.lessonId)}
                  onDoubleClick={() => openLesson(les.lessonId)}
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
                          : !lesUnlocked
                            ? 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                            : isSelected
                              ? 'bg-blue-600 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                      }`}
                    >
                      {stars > 0 ? '✓' : !lesUnlocked ? '🔒' : les.lessonId.split('.')[1]}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[11px] font-bold text-slate-400">
                          {les.lessonId}
                        </span>
                        {prog?.status === 'in_progress' && stars === 0 && (
                          <span className="px-1.5 py-0.2 rounded bg-blue-600/12 text-blue-600 dark:text-blue-400 text-[10px] font-bold">
                            学习中
                          </span>
                        )}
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
                        {prog?.star3SelfReported && (
                          <span className="ml-0.5 text-[9px] text-amber-600 font-bold">自报</span>
                        )}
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

        {/* Right Column: Selected Lesson Detail & Honest 3-Star Roadmap */}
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
                      {previewProg?.star3SelfReported ? '（自报）' : ''}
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

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 space-y-3 text-xs">
              <div className="font-bold text-slate-700 dark:text-slate-200">
                📋 本单元「正课 {previewLesson.estimatedMinutes}m + 三星实操 {previewLesson.practiceMinutes}m」掌握度标准：
              </div>
              <ul className="space-y-2.5 text-slate-600 dark:text-slate-300">
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 font-bold shrink-0">⭐ 1星 · 懂方法：</span>
                  <div className="space-y-1.5">
                    <div>完成前三步并独立答对 ≥ 50% 随堂题（{previewLesson.slideHeadlines.join(' ； ')}）</div>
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
                  <span className="text-blue-600 font-bold shrink-0">⭐⭐ 2星 · 熟句型：</span>
                  <span>
                    主干微读《{previewLesson.microReadingTitle}》 +{' '}
                    <strong>{previewLesson.drillCount} 组</strong>随堂微练独立答对 ≥ 80% 且清空重练队列
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-600 dark:text-amber-400 font-bold shrink-0">
                    ⭐⭐⭐ 3星 · 能运用：
                  </span>
                  <span>
                    获得 2 星后完成归属本课的专项任务达标自动点亮：{previewLesson.star3Homework}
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
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <button
                  type="button"
                  onClick={() => onOpenStageZeroGuide('guide')}
                  className="text-slate-400 hover:text-slate-600 font-medium"
                >
                  雅思算分与学时说明
                </button>

                {previewLesson.arenaJumpModule && previewStars >= 2 && previewStars < 3 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        onJumpArenaModule(previewLesson.arenaJumpModule!, previewLesson.lessonId)
                      }
                      className="text-amber-600 dark:text-amber-400 font-extrabold hover:underline"
                    >
                      ⭐⭐⭐ 去完成本课三星任务 →
                    </button>
                    {previewLesson.arenaJumpModule === 'cambridge' && (
                      <button
                        type="button"
                        onClick={async () => {
                          const ok = await selfReportCambridgeStar3(previewLesson.lessonId);
                          if (ok) {
                            onNotify(`已登记 ${previewLesson.lessonId} 线下剑桥真题完成（显示自报标记）`);
                          }
                        }}
                        className="text-slate-500 hover:text-amber-600 underline font-semibold"
                      >
                        ✓ 已在线下完成剑桥模考（自报 3★）
                      </button>
                    )}
                  </>
                )}
              </div>

              {isPreviewLessonUnlocked ? (
                <button
                  type="button"
                  onClick={() => openLesson(previewLesson.lessonId, false)}
                  className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-extrabold shadow-sm transition"
                >
                  {previewStars > 0
                    ? `↻ 复习提升星级 ${previewLesson.lessonId}`
                    : previewProg?.status === 'in_progress'
                      ? `▶ 继续上次进度 ${previewLesson.lessonId}`
                      : `▶ 正式学习 ${previewLesson.lessonId}（~${previewLesson.estimatedMinutes}m）`}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => openLesson(previewLesson.lessonId, true)}
                  className="px-5 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-extrabold transition"
                >
                  👁️ 预览教案 {previewLesson.lessonId}（上一课 ≥1★ 解锁计星）
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* C7: Stage-Level Unlocked Deliberate Practice Section ("本阶专项练习") */}
      {stageArenaModules.length > 0 && (
        <div className="p-4 sm:p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
              🎯 本阶已解锁专项练习（自由刷题巩固，三星任务请从对应课内入口进入）
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {stageArenaModules.map((mod) => {
              const meta = ARENA_MODULE_LABELS[mod];
              return (
                <button
                  key={mod}
                  type="button"
                  onClick={() => onJumpArenaModule(mod)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:border-blue-500 text-xs font-bold flex items-center gap-1.5 transition"
                >
                  <span>{meta.icon}</span>
                  <span>{meta.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <BookmarkDrawerModal
        open={drawerContext.open}
        onClose={() => setDrawerContext((p) => ({ ...p, open: false }))}
        defaultStageId={drawerContext.stageId}
        defaultLessonId={drawerContext.lessonId}
        stages={curriculum.stages}
        lessons={curriculum.lessonIndex}
        onNotify={onNotify}
      />

      {profile?.roadmap && (
        <ExemptionQuizModal
          open={Boolean(exemptQuizStageId)}
          stageId={exemptQuizStageId}
          curriculum={curriculum}
          roadmap={profile.roadmap}
          onClose={() => setExemptQuizStageId(null)}
          onRoadmapUpdated={(updated, passed, ratio) => {
            onRoadmapUpdated?.(updated);
            onNotify(
              passed
                ? `🎉 免修抽检通过（${Math.round(ratio * 100)}%）！该阶段已正式免修`
                : `📌 免修抽检正确率 ${Math.round(ratio * 100)}%（未达 80%），已保留本阶系统课程`
            );
          }}
        />
      )}
    </div>
  );
};
