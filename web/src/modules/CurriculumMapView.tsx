import React, { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ArrowRight,
  Check,
  ExternalLink,
  Eye,
  HelpCircle,
  Layers,
  Lock,
  Paperclip,
  Play,
  RotateCcw,
  Star,
  X,
} from 'lucide-react';
import { BookmarkDrawerModal } from '../components/BookmarkDrawerModal';
import { ExemptionQuizModal } from '../components/ExemptionQuizModal';
import { LessonPlayerView } from '../components/LessonPlayerView';
import { Tooltip } from '../components/Tooltip';
import {
  completeInteractiveLesson,
  db,
  loadStagePackV6,
  selfReportCambridgeStar3,
} from '../db/db';
import { computeCourseUnlockState } from '../features/lesson/grading';
import type {
  BookmarkScopeStageId,
  CurriculumManifestV6,
  InteractiveLesson,
  LessonIndexEntry,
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
  onGoExplore?: () => void;
  onOpenCompanionBanks?: () => void;
  hideTopHoursHeader?: boolean;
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

const STAGE_ARENA_META: Record<
  NonNullable<InteractiveLesson['arenaJumpModule']>,
  { label: string; hint: string }
> = {
  listening: { label: '听力语境精听舱', hint: '双口音微语境盲打与场景听写' },
  reading: { label: '阅读定位与判断靶场', hint: '双栏划选证据句 + TFNG 零脑补' },
  writing_task1: { label: '小作文图表写作台', hint: 'Task 1 趋势极值对比机考仿真' },
  writing_task2: { label: '大作文论证写作台', hint: 'Task 2 逻辑链与词伙自检写作' },
  speaking: { label: '口语串题与追问室', hint: 'Part 2 藏稿独白 + Part 3 连考录音' },
  paraphrase: { label: '同义替换快反库', hint: '题干与原文英英同义改写快反' },
  sentences100: { label: '百句长难句拆解库', hint: '复合句主谓宾剥离与双模回译' },
  fsrs_review: { label: '核心词库与记忆复习', hint: '多音节核心词排期与拼写巩固' },
  cambridge: { label: '套题模考错题回流台', hint: '线下限时套题错因与生词登记' },
};

export const CurriculumMapView: React.FC<CurriculumMapViewProps> = ({
  curriculum,
  profile,
  selectedStageId,
  onSelectStageId,
  activeLessonId,
  onSetActiveLessonId,
  onGoExplore,
  onOpenCompanionBanks,
  hideTopHoursHeader = false,
  externalKeyboardDetected = false,
  onOpenStageZeroGuide,
  onJumpArenaModule,
  onRoadmapUpdated,
  onLessonCompleted,
  onNotify,
}) => {
  const [previewLessonId, setPreviewLessonId] = useState<string | null>(null);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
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

  const activeStage = useMemo(
    () => curriculum.stages.find((s) => s.stageId === selectedStageId) || curriculum.stages[0],
    [curriculum.stages, selectedStageId]
  );

  const stageLessonIndex = useMemo(
    () => curriculum.lessonIndex.filter((l) => l.stageId === activeStage.stageId),
    [curriculum.lessonIndex, activeStage.stageId]
  );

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
    setMobileSheetOpen(false);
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
    setMobileSheetOpen(false);
    onSetActiveLessonId(lessonId);
  };

  if (activeLessonId) {
    if (!activeFullLesson || loadingStage) {
      return (
        <div className="p-16 text-center text-sm text-slate-500">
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

  const renderLessonDetailContent = (lesson: LessonIndexEntry, isModal = false) => {
    const cappedVocab = lesson.vocabPreview.slice(0, 6);
    const extraVocabCount = Math.max(0, lesson.vocabPreview.length - cappedVocab.length);

    return (
      <div className="space-y-5">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-md bg-blue-600 text-white font-mono text-xs font-extrabold">
                {lesson.lessonId}
              </span>
              <span className="px-2.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300">
                {SKILL_LABELS[lesson.skillTag] || '核心课'}
              </span>
              {previewStars > 0 && (
                <span className="px-2.5 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 text-xs font-bold inline-flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                  <span>
                    已获 {previewStars} 星{previewProg?.star3SelfReported ? '（自报）' : ''}
                  </span>
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setDrawerContext({
                    open: true,
                    stageId: lesson.stageId,
                    lessonId: lesson.lessonId,
                  })
                }
                className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
              >
                <Paperclip className="w-3.5 h-3.5" />
                <span>辅助资料 ({previewBookmarks.length})</span>
              </button>
              {isModal && (
                <button
                  type="button"
                  onClick={() => setMobileSheetOpen(false)}
                  aria-label="关闭大纲预览"
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <h3 className="text-lg sm:text-xl font-extrabold leading-snug text-slate-900 dark:text-white">
            {lesson.title}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {lesson.subtitle}
          </p>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 space-y-3 text-sm">
          <div className="font-bold text-slate-800 dark:text-slate-200">
            本单元掌握度标准（正课 {lesson.estimatedMinutes} 分钟 + 实操 {lesson.practiceMinutes} 分钟）
          </div>
          <ul className="space-y-3 text-slate-600 dark:text-slate-300 leading-relaxed">
            <li className="flex items-start gap-2.5">
              <span className="px-2 py-0.5 rounded bg-blue-600/10 text-blue-700 dark:text-blue-300 text-xs font-bold shrink-0 mt-0.5">
                1★ 懂方法
              </span>
              <div className="space-y-2 min-w-0">
                <div>完成前三步并独立答对 ≥ 50% 随堂题（{lesson.slideHeadlines.join(' · ')}）</div>
                {cappedVocab.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {cappedVocab.map((vp) => (
                      <span
                        key={vp}
                        className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-mono text-xs text-slate-700 dark:text-slate-300"
                      >
                        {vp}
                      </span>
                    ))}
                    {extraVocabCount > 0 && (
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-xs text-slate-500">
                        +{extraVocabCount} 词
                      </span>
                    )}
                  </div>
                )}
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="px-2 py-0.5 rounded bg-blue-600/10 text-blue-700 dark:text-blue-300 text-xs font-bold shrink-0 mt-0.5">
                2★ 熟句型
              </span>
              <span>
                主干微读《{lesson.microReadingTitle}》 +{' '}
                <strong>{lesson.drillCount} 题</strong>随堂微练首轮答对 ≥ 80% 且清空错题重练
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-800 dark:text-amber-300 text-xs font-bold shrink-0 mt-0.5">
                3★ 能运用
              </span>
              <span>获得 2 星后完成本课归属专项任务自动点亮：{lesson.star3Homework}</span>
            </li>
          </ul>
        </div>

        {previewBookmarks.length > 0 && (
          <div className="space-y-2 text-sm">
            <div className="text-xs font-bold text-slate-500">已挂载的外部辅助视频 / 文章</div>
            <div className="flex flex-col gap-1.5">
              {previewBookmarks.map((bm) => (
                <Tooltip
                  key={bm.bookmarkId}
                  side="top"
                  maxWidthClass="max-w-md"
                  content={
                    <div className="space-y-0.5">
                      <div className="font-bold">{bm.title}</div>
                      {bm.takeawayNote && <div className="text-amber-300">笔记：{bm.takeawayNote}</div>}
                      <div className="font-mono text-[11px] text-slate-300 break-all">{bm.cleanUrl}</div>
                    </div>
                  }
                >
                  <a
                    href={bm.cleanUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-blue-500 flex items-center justify-between text-blue-600 dark:text-blue-400 font-semibold text-xs sm:text-sm"
                  >
                    <span className="truncate">{bm.title}</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0 ml-2" />
                  </a>
                </Tooltip>
              ))}
            </div>
          </div>
        )}

        <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            {lesson.arenaJumpModule && previewStars >= 2 && previewStars < 3 && (
              <>
                <button
                  type="button"
                  onClick={() => onJumpArenaModule(lesson.arenaJumpModule!, lesson.lessonId)}
                  className="text-amber-600 dark:text-amber-400 font-bold hover:underline inline-flex items-center gap-1"
                >
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <span>去完成本课三星任务 →</span>
                </button>
                {lesson.arenaJumpModule === 'cambridge' && (
                  <button
                    type="button"
                    onClick={async () => {
                      const ok = await selfReportCambridgeStar3(lesson.lessonId);
                      if (ok) {
                        onNotify(`已登记 ${lesson.lessonId} 线下限时模考完成（显示自报标记）`);
                      }
                    }}
                    className="text-slate-500 hover:text-amber-600 underline font-semibold"
                  >
                    已在线下完成限时模考（自报 3★）
                  </button>
                )}
              </>
            )}
          </div>

          {isPreviewLessonUnlocked ? (
            <button
              type="button"
              onClick={() => openLesson(lesson.lessonId, false)}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-xs inline-flex items-center gap-2 transition"
            >
              {previewStars > 0 ? (
                <RotateCcw className="w-4 h-4" />
              ) : (
                <Play className="w-4 h-4 fill-current" />
              )}
              <span>
                {previewStars > 0
                  ? `复习提星 ${lesson.lessonId}`
                  : previewProg?.status === 'in_progress'
                    ? `继续学习 ${lesson.lessonId}`
                    : `开始学习 ${lesson.lessonId}（~${lesson.estimatedMinutes}m）`}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => openLesson(lesson.lessonId, true)}
              className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-bold inline-flex items-center gap-2 transition"
            >
              <Eye className="w-4 h-4" />
              <span>预览教案 {lesson.lessonId}（上一课 ≥1★ 解锁计星）</span>
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Compact Horizontal 6-Stage Tabs + Dynamic Manifest Hours Badge */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {curriculum.stages.map((st) => {
            const active = st.stageId === activeStage.stageId;
            const stLessons = curriculum.lessonIndex.filter((l) => l.stageId === st.stageId);
            const stUnlocked = unlockState.unlockedStages.has(st.stageId);
            const stDone = exemptStages.has(st.stageId)
              ? stLessons.length
              : stLessons.filter((l) => (starsMap.get(l.lessonId) || 0) > 0).length;

            return (
              <Tooltip
                key={st.stageId}
                side="bottom"
                maxWidthClass="max-w-sm"
                content={
                  <div className="space-y-1">
                    <div className="font-bold">
                      第 {st.order} 阶 · {st.title}
                    </div>
                    <div className="text-slate-300">{st.subtitle}</div>
                    <div className="text-[11px] text-blue-300 font-medium">
                      {exemptStages.has(st.stageId)
                        ? `已通过免修验证（共 ${stLessons.length} 课，可自由复习）`
                        : stUnlocked
                          ? `当前进度：已完成 ${stDone} / ${stLessons.length} 课 · ${st.recommendedPeriod}`
                          : `尚未解锁计星：上一阶 ≥70% 课程达 1★ 后解锁（当前可自由预览）`}
                    </div>
                  </div>
                }
              >
                <button
                  type="button"
                  onClick={() => onSelectStageId(st.stageId)}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap flex items-center gap-1.5 transition ${
                    active
                      ? 'bg-blue-600 text-white shadow-2xs'
                      : 'bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-blue-400'
                  }`}
                >
                  {!stUnlocked && <Lock className="w-3.5 h-3.5 opacity-75" />}
                  <span>第 {st.order} 阶</span>
                  <span className="font-mono text-xs opacity-75">
                    {stDone}/{stLessons.length}
                  </span>
                </button>
              </Tooltip>
            );
          })}
        </div>

        {!hideTopHoursHeader && (
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span>
                总星级 {totalStarsEarned}/{maxTotalStars}
              </span>
            </span>
            <span>·</span>
            <span>
              总学时 {curriculum.studyHoursLedger.totalTargetHours}h（正课 {coreHours}h + 练习复习{' '}
              {practiceAndReviewHours}h）
            </span>
            <button
              type="button"
              onClick={() => onOpenStageZeroGuide('guide')}
              className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 inline-flex items-center gap-1 font-bold transition"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>雅思入门与算分</span>
            </button>
          </div>
        )}
      </div>

      {/* Pending Exemption Verification Banner (B1) */}
      {isStagePendingExempt && profile?.roadmap && (
        <div className="p-4 rounded-2xl border border-amber-500/40 bg-amber-500/8 flex flex-wrap items-center justify-between gap-3 text-sm">
          <div className="space-y-0.5">
            <div className="font-bold text-amber-900 dark:text-amber-200">
              本阶处于「待验证免修」状态
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              完成本阶每课各抽 1 题的实战小测（独立正确率 ≥ 80%），即可正式跳过本阶直接解锁下一阶。
            </p>
          </div>
          <button
            type="button"
            onClick={() => setExemptQuizStageId(activeStage.stageId)}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs sm:text-sm font-bold shadow-2xs"
          >
            开始免修验证小测 →
          </button>
        </div>
      )}

      {/* Single-Stage Header Card */}
      <div className="p-5 sm:p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-4 shadow-2xs">
        <div className="space-y-1.5 max-w-4xl">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-bold text-blue-600 dark:text-blue-400">{activeStage.badge}</span>
            <span className="text-slate-400">· {activeStage.recommendedPeriod}</span>
            {isStageExempt && (
              <span className="px-2 py-0.5 rounded-md bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 font-bold">
                免修已通过（可自由选课）
              </span>
            )}
            {!isStageUnlocked && (
              <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold inline-flex items-center gap-1">
                <Lock className="w-3 h-3" />
                <span>上一阶 ≥70% 课程达 1 星后解锁计星（当前可预览）</span>
              </span>
            )}
          </div>
          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
            {activeStage.title}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {activeStage.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 text-xs sm:text-sm">
          <button
            type="button"
            onClick={() =>
              setDrawerContext({ open: true, stageId: activeStage.stageId, lessonId: undefined })
            }
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-500 font-semibold inline-flex items-center gap-1.5"
          >
            <Paperclip className="w-3.5 h-3.5" />
            <span>本阶资料 ({stageCollectionCount})</span>
          </button>
          <div className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 font-mono font-bold">
            {isStageExempt ? stageLessonIndex.length : doneInStage} / {stageLessonIndex.length} 课
          </div>
        </div>
      </div>

      {/* Responsive Master-Detail Split: Direct 1-tap start on every row + sticky desktop preview + mobile bottom sheet */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800/80 shadow-2xs">
          <div className="px-4 py-3 bg-slate-50/70 dark:bg-slate-950/60 flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>本阶课表（共 {stageLessonIndex.length} 课）</span>
            <span className="lg:hidden text-blue-600 dark:text-blue-400">点行看大纲 · 点按钮直达</span>
            <span className="hidden lg:inline">1★懂方法 · 2★熟句型 · 3★能运用</span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {stageLessonIndex.map((les) => {
              const isSelected = previewLesson?.lessonId === les.lessonId;
              const stars = starsMap.get(les.lessonId) || 0;
              const prog = progressByLesson.get(les.lessonId);
              const isDiag = highlightedLessons.has(les.lessonId);
              const lesUnlocked = unlockState.unlockedLessons.has(les.lessonId);

              const starTip =
                stars >= 3
                  ? '已满 3★（懂方法 + 熟句型 + 专项运用全部达成）'
                  : stars === 2
                    ? `已获 2★ · 完成本课归属专项任务即可点亮第 3★`
                    : stars === 1
                      ? '已获 1★ · 随堂微练首轮答对 ≥80% 且清空错题复现可升至 2★'
                      : lesUnlocked
                        ? '尚未取星 · 完成前三步且随堂微练首轮 ≥50% 即可点亮 1★'
                        : '预览状态 · 上一课达到 ≥1★ 后解锁本课正式计星';

              return (
                <Tooltip
                  key={les.lessonId}
                  side="top"
                  maxWidthClass="max-w-md"
                  content={
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-[11px] text-blue-300 font-semibold">
                        <span className="font-mono font-bold">{les.lessonId}</span>
                        <span>· {SKILL_LABELS[les.skillTag] || '核心课'}</span>
                        <span>
                          · 正课 {les.estimatedMinutes}m + 实操 {les.practiceMinutes}m
                        </span>
                      </div>
                      <div className="font-bold text-[13px] text-white leading-snug">{les.title}</div>
                      <div className="text-slate-300 leading-relaxed">{les.subtitle}</div>
                      <div className="text-[11px] text-amber-300/95 pt-0.5">{starTip}</div>
                    </div>
                  }
                >
                  <div
                    title={`${les.lessonId} ${les.title}`}
                    onClick={() => {
                      setPreviewLessonId(les.lessonId);
                      if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                        setMobileSheetOpen(true);
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setPreviewLessonId(les.lessonId);
                      }
                    }}
                    className={`group w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 cursor-pointer transition ${
                      isSelected
                        ? 'lg:bg-blue-600/8 lg:dark:bg-blue-500/12 lg:border-l-4 lg:border-l-blue-600 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                        : 'hover:bg-slate-50/90 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-mono font-bold shrink-0 ${
                          stars > 0
                            ? 'bg-emerald-600 text-white'
                            : !lesUnlocked
                              ? 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                              : isSelected
                                ? 'bg-blue-600 text-white'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {stars > 0 ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : !lesUnlocked ? (
                          <Lock className="w-3.5 h-3.5" />
                        ) : (
                          les.lessonId.split('.')[1]
                        )}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-xs font-bold text-slate-500 dark:text-slate-400">
                            {les.lessonId}
                          </span>
                          <span className="text-xs text-slate-400">· {les.estimatedMinutes}m</span>
                          {stars > 0 && (
                            <span className="inline-flex items-center gap-0.5 text-amber-500">
                              {Array.from({ length: 3 }).map((_, sIdx) => (
                                <Star
                                  key={sIdx}
                                  className={`w-3 h-3 ${
                                    sIdx < stars
                                      ? 'fill-amber-400 text-amber-400'
                                      : 'text-slate-300 dark:text-slate-700'
                                  }`}
                                />
                              ))}
                            </span>
                          )}
                          {prog?.status === 'in_progress' && stars === 0 && (
                            <span className="px-1.5 py-0.5 rounded bg-blue-600/12 text-blue-600 dark:text-blue-400 text-[11px] font-bold">
                              学习中
                            </span>
                          )}
                          {isDiag && stars === 0 && (
                            <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[11px] font-bold">
                              重点补强
                            </span>
                          )}
                        </div>
                        <div className="text-sm font-bold text-slate-900 dark:text-slate-100 line-clamp-2 leading-snug mt-0.5 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {les.title}
                        </div>
                      </div>
                    </div>

                    {/* Direct 1-Tap Lesson Entry Button (Eliminates Portrait/Touch Dead-End) */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openLesson(les.lessonId, !lesUnlocked);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 inline-flex items-center gap-1 transition ${
                        !lesUnlocked
                          ? 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-blue-400'
                          : stars > 0
                            ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-blue-600 hover:text-white'
                            : 'bg-blue-600/10 text-blue-700 dark:text-blue-300 hover:bg-blue-600 hover:text-white'
                      }`}
                    >
                      <span>
                        {!lesUnlocked
                          ? '预览'
                          : stars > 0
                            ? '复习'
                            : prog?.status === 'in_progress'
                              ? '继续'
                              : '开始'}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </Tooltip>
              );
            })}
          </div>
        </div>

        {/* Desktop Sticky Right-Hand Syllabus Card */}
        {previewLesson && (
          <div className="hidden lg:block lg:col-span-7 lg:sticky lg:top-4 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xs">
            {renderLessonDetailContent(previewLesson, false)}
          </div>
        )}
      </div>

      {/* Portrait / Mobile Bottom Sheet for Lesson Syllabus Inspection */}
      {mobileSheetOpen && previewLesson && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-2xs flex items-end justify-center"
          onClick={() => setMobileSheetOpen(false)}
        >
          <div
            className="w-full max-h-[85vh] overflow-y-auto rounded-t-3xl bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 p-5 pb-8 shadow-2xl animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700 mx-auto mb-4" />
            {renderLessonDetailContent(previewLesson, true)}
          </div>
        </div>
      )}

      {/* Stage-to-Companion-Bank Explicit Mapping Card */}
      {(() => {
        const grouped = new Map<
          NonNullable<InteractiveLesson['arenaJumpModule']>,
          LessonIndexEntry[]
        >();
        for (const les of stageLessonIndex) {
          if (!les.arenaJumpModule) continue;
          const arr = grouped.get(les.arenaJumpModule) ?? [];
          arr.push(les);
          grouped.set(les.arenaJumpModule, arr);
        }
        const entries = Array.from(grouped.entries());
        if (entries.length === 0) return null;

        return (
          <div className="p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3.5 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <div className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <span>第 {activeStage.order} 阶配套专项题库（正课拿 2★ 后，在此实操点亮第 3★）</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  以下题库与本阶正课一一配套；点击可直接自由加练，若有已满 2★ 的课可一键冲刺第 3★
                </p>
              </div>
              {(onOpenCompanionBanks || onGoExplore) && (
                <button
                  type="button"
                  onClick={onOpenCompanionBanks || onGoExplore}
                  className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1"
                >
                  <span>查看全部配套专项题库</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {entries.map(([mod, linkedLessons]) => {
                const meta = STAGE_ARENA_META[mod];
                const waitingTwoStar = linkedLessons.find(
                  (l) => (starsMap.get(l.lessonId) || 0) === 2
                );
                const lessonTags = linkedLessons.map((l) => l.lessonId).join(' · ');

                return (
                  <div
                    key={mod}
                    className="p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 flex flex-col justify-between gap-2.5 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="font-extrabold text-slate-900 dark:text-white">
                        {meta.label}
                      </div>
                      <div className="text-slate-500 dark:text-slate-400">{meta.hint}</div>
                      <div className="font-mono text-[11px] text-blue-600 dark:text-blue-400 font-semibold">
                        配套：{lessonTags}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      {waitingTwoStar ? (
                        <button
                          type="button"
                          onClick={() => onJumpArenaModule(mod, waitingTwoStar.lessonId)}
                          className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold inline-flex items-center gap-1 transition"
                        >
                          <Star className="w-3 h-3 fill-current" />
                          <span>冲 {waitingTwoStar.lessonId} 3★</span>
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-400">可随时自由练</span>
                      )}
                      <button
                        type="button"
                        onClick={() => onJumpArenaModule(mod)}
                        className="font-bold text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-0.5 ml-auto"
                      >
                        <span>进入</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}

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
