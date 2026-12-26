import React, { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { BookMarked, BookOpen, HelpCircle, Layers, Star } from 'lucide-react';
import type { CourseSubTabId, PracticeModuleId } from '../../app/Router';
import { db } from '../../db/db';
import { CurriculumMapView } from '../../modules/CurriculumMapView';
import { FsrsView } from '../../modules/FsrsView';
import type {
  CurriculumManifestV6,
  InteractiveLesson,
  PersonalizedStudyRoadmap,
  StageId,
} from '../../types/curriculum';
import type { UserProfileRecord } from '../../types/pack';
import { CompanionBanksView } from './CompanionBanksView';

interface CourseHubViewProps {
  subTab: CourseSubTabId;
  curriculum: CurriculumManifestV6;
  profile?: UserProfileRecord;
  selectedStageId: StageId;
  activeLessonId: string | null;
  useSoftKeyboard: boolean;
  externalKeyboardDetected?: boolean;
  onSelectSubTab: (tab: CourseSubTabId) => void;
  onSelectStageId: (stageId: StageId) => void;
  onSetActiveLessonId: (lessonId: string | null) => void;
  onOpenStageZeroGuide: (mode: 'guide' | 'cat_quiz') => void;
  onJumpArenaModule: (
    mod: NonNullable<InteractiveLesson['arenaJumpModule']> | 'fsrs_review',
    lessonId?: string
  ) => void;
  onOpenFreePractice: (mod: PracticeModuleId, filterTag?: string) => void;
  onOpenCambridgeReflow: () => void;
  onRoadmapUpdated?: (roadmap: PersonalizedStudyRoadmap) => void;
  onLessonCompleted?: () => void;
  onNotify: (msg: string) => void;
}

export const CourseHubView: React.FC<CourseHubViewProps> = ({
  subTab,
  curriculum,
  profile,
  selectedStageId,
  activeLessonId,
  useSoftKeyboard,
  externalKeyboardDetected = false,
  onSelectSubTab,
  onSelectStageId,
  onSetActiveLessonId,
  onOpenStageZeroGuide,
  onJumpArenaModule,
  onOpenFreePractice,
  onOpenCambridgeReflow,
  onRoadmapUpdated,
  onLessonCompleted,
  onNotify,
}) => {
  const lessonProgressRows = useLiveQuery(() => db.lessonProgress.toArray(), []) ?? [];
  const lexicalTotal =
    useLiveQuery(async () => {
      const [l, r, c] = await Promise.all([
        db.listeningItems.count(),
        db.readingVocabItems.count(),
        db.collocationItems.count(),
      ]);
      return l + r + c;
    }, []) ?? 0;

  const { completedLessonsCount, totalStarsEarned, pendingStar3Count } = useMemo(() => {
    let done = 0;
    let stars = 0;
    let pending3 = 0;
    for (const r of lessonProgressRows) {
      if (r.status === 'completed' && (r.stars ?? 0) > 0) {
        done++;
        stars += r.stars ?? 0;
        if (r.stars === 2) pending3++;
      }
    }
    return {
      completedLessonsCount: done,
      totalStarsEarned: stars,
      pendingStar3Count: pending3,
    };
  }, [lessonProgressRows]);

  // Immersive full-screen lesson player hides the outer hub tab bar
  if (subTab === 'lessons' && activeLessonId) {
    return (
      <CurriculumMapView
        curriculum={curriculum}
        profile={profile}
        selectedStageId={selectedStageId}
        onSelectStageId={onSelectStageId}
        activeLessonId={activeLessonId}
        onSetActiveLessonId={onSetActiveLessonId}
        onOpenCompanionBanks={() => onSelectSubTab('banks')}
        externalKeyboardDetected={externalKeyboardDetected}
        onOpenStageZeroGuide={onOpenStageZeroGuide}
        onJumpArenaModule={onJumpArenaModule}
        onRoadmapUpdated={onRoadmapUpdated}
        onLessonCompleted={onLessonCompleted}
        onNotify={onNotify}
      />
    );
  }

  const maxTotalStars = curriculum.lessonIndex.length * 3;
  const coreHours = curriculum.studyHoursLedger.coreLessonsHours;
  const practiceAndReviewHours =
    curriculum.studyHoursLedger.deliberatePracticeHours +
    curriculum.studyHoursLedger.fsrsAndMockHours;

  return (
    <div className="space-y-5">
      {/* Unified Single-Level Sub-Tab Bar for Self-Authored IELTS Main Course & Companion Banks */}
      <div className="border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 overflow-x-auto min-w-0">
          <button
            type="button"
            onClick={() => onSelectSubTab('lessons')}
            className={`px-3.5 py-3 text-sm font-bold flex items-center gap-2 border-b-2 -mb-px transition whitespace-nowrap ${
              subTab === 'lessons'
                ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>六阶主线正课</span>
            <span className="px-1.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-mono">
              {completedLessonsCount}/{curriculum.lessonIndex.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onSelectSubTab('banks')}
            className={`px-3.5 py-3 text-sm font-bold flex items-center gap-2 border-b-2 -mb-px transition whitespace-nowrap ${
              subTab === 'banks'
                ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>配套专项题库</span>
            {pendingStar3Count > 0 ? (
              <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 text-xs font-bold">
                {pendingStar3Count} 课待冲 3★
              </span>
            ) : (
              <span className="px-1.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-medium text-slate-500">
                3★实操 & 自由练
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onSelectSubTab('catalog')}
            className={`px-3.5 py-3 text-sm font-bold flex items-center gap-2 border-b-2 -mb-px transition whitespace-nowrap ${
              subTab === 'catalog'
                ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <BookMarked className="w-4 h-4" />
            <span>分级核心词库</span>
            {lexicalTotal > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-mono">
                {lexicalTotal}
              </span>
            )}
          </button>
        </div>

        <div className="pb-2 text-xs font-semibold text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1">
            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            <span>
              总星级 {totalStarsEarned}/{maxTotalStars}
            </span>
          </span>
          <span className="hidden sm:inline">·</span>
          <span className="hidden sm:inline">
            自研闭环 {curriculum.studyHoursLedger.totalTargetHours}h（正课 {coreHours}h + 配套实操复习{' '}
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
      </div>

      {subTab === 'lessons' && (
        <CurriculumMapView
          curriculum={curriculum}
          profile={profile}
          selectedStageId={selectedStageId}
          onSelectStageId={onSelectStageId}
          activeLessonId={null}
          onSetActiveLessonId={onSetActiveLessonId}
          onOpenCompanionBanks={() => onSelectSubTab('banks')}
          hideTopHoursHeader
          externalKeyboardDetected={externalKeyboardDetected}
          onOpenStageZeroGuide={onOpenStageZeroGuide}
          onJumpArenaModule={onJumpArenaModule}
          onRoadmapUpdated={onRoadmapUpdated}
          onLessonCompleted={onLessonCompleted}
          onNotify={onNotify}
        />
      )}

      {subTab === 'banks' && (
        <CompanionBanksView
          curriculum={curriculum}
          onOpenCatalog={() => onSelectSubTab('catalog')}
          onGoStageLesson={(sid, lid) => {
            onSelectStageId(sid);
            onSetActiveLessonId(lid ?? null);
          }}
          onStartStar3Homework={(mod, lid) => onJumpArenaModule(mod, lid)}
          onOpenFreePractice={onOpenFreePractice}
          onOpenCambridgeReflow={onOpenCambridgeReflow}
        />
      )}

      {subTab === 'catalog' && (
        <FsrsView
          embeddedMode
          profile={profile}
          initialSubView="catalog"
          useSoftKeyboard={useSoftKeyboard}
          onNotify={onNotify}
        />
      )}
    </div>
  );
};
