import React, { useState } from 'react';
import { playErrorThud, playMilestoneChord } from '../../engine/soundEffects';
import type { InteractiveLesson, LessonIndexEntry } from '../../types/curriculum';
import { isLessonStepUnlocked, STEP_BIT } from './grading';
import { Step1Slides } from './steps/Step1Slides';
import { Step2Syllables } from './steps/Step2Syllables';
import { Step3MicroReading } from './steps/Step3MicroReading';
import { Step4Drills } from './steps/Step4Drills';
import { useLessonAttempt, type LessonAttemptSummary } from './useLessonAttempt';

export interface LessonPlayerProps {
  lesson: InteractiveLesson;
  nextLesson?: LessonIndexEntry;
  bookmarkCount: number;
  currentStars: 0 | 1 | 2 | 3;
  previewOnly?: boolean;
  externalKeyboardDetected?: boolean;
  onBackToMap: () => void;
  onOpenLessonBookmarks: () => void;
  onCompleteLesson: (
    lesson: InteractiveLesson,
    summary: LessonAttemptSummary
  ) => Promise<{ newlyEnrolledCards: number; stars: 0 | 1 | 2 | 3 }>;
  onGoNextLesson: (next: LessonIndexEntry) => void;
  onJumpArenaModule?: (
    arenaModule: NonNullable<InteractiveLesson['arenaJumpModule']>,
    lessonId: string
  ) => void;
  onNotify: (msg: string) => void;
}

const STEP_TABS: Array<{ id: 1 | 2 | 3 | 4; label: string; icon: string }> = [
  { id: 1, icon: '💡', label: '1. 互动教案' },
  { id: 2, icon: '🧩', label: '2. 音节破词' },
  { id: 3, icon: '🦴', label: '3. 主干微阅读' },
  { id: 4, icon: '🪜', label: '4. 搭梯微练' },
];

export const LessonPlayer: React.FC<LessonPlayerProps> = ({
  lesson,
  nextLesson,
  bookmarkCount,
  currentStars,
  previewOnly = false,
  externalKeyboardDetected = false,
  onBackToMap,
  onOpenLessonBookmarks,
  onCompleteLesson,
  onGoNextLesson,
  onJumpArenaModule,
  onNotify,
}) => {
  // B4: Once a lesson has >= 1 star (review mode) or is previewOnly, all 4 step tabs are freely switchable
  const freeNavigation = currentStars >= 1 || previewOnly;

  const {
    attemptId,
    step,
    setStep,
    stepsDoneMask,
    persistStepBit,
    drillResults,
    retryQueue,
    blindRetypeQueue,
    liveStarsCalc,
    handleDrillResult,
    handleRetryResult,
    handleBlindRetypeResult,
    buildAttemptSummary,
    restartDrillsAttempt,
  } = useLessonAttempt({ lesson, currentStars, previewOnly });

  const [completing, setCompleting] = useState(false);
  const [completionInfo, setCompletionInfo] = useState<{
    newlyEnrolledCards: number;
    stars: 0 | 1 | 2 | 3;
  } | null>(null);

  const handleSelectStepTab = (target: 1 | 2 | 3 | 4) => {
    if (isLessonStepUnlocked(target, stepsDoneMask, freeNavigation)) {
      setStep(target);
      return;
    }
    playErrorThud();
    const firstMissing =
      (stepsDoneMask & STEP_BIT[1]) === 0 ? 1 : (stepsDoneMask & STEP_BIT[2]) === 0 ? 2 : 3;
    onNotify(`请先完成第 ${firstMissing} 步，再进入第 ${target} 步`);
  };

  const handleSettleLesson = async () => {
    if (previewOnly) return;
    setCompleting(true);
    try {
      await persistStepBit(4);
      const summary = buildAttemptSummary();
      const res = await onCompleteLesson(lesson, summary);
      if (res.stars >= 1) {
        playMilestoneChord();
      } else {
        playErrorThud();
      }
      setCompletionInfo(res);
    } finally {
      setCompleting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="p-4 sm:p-5 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onBackToMap}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-bold shrink-0 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              ← 六阶课程地图
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md bg-blue-600 text-white font-mono text-[11px] font-extrabold">
                  {lesson.lessonId}
                </span>
                <h2 className="text-sm sm:text-base font-extrabold truncate">{lesson.title}</h2>
                {previewOnly && (
                  <span className="px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[11px] font-bold shrink-0">
                    👁️ 预览不计星
                  </span>
                )}
                {currentStars > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[11px] font-bold shrink-0">
                    {'⭐'.repeat(currentStars)}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 truncate mt-0.5">{lesson.subtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenLessonBookmarks}
            className="px-3.5 py-1.5 rounded-xl border border-blue-500/35 bg-blue-600/8 text-blue-700 dark:text-blue-300 text-xs font-extrabold shrink-0 hover:bg-blue-600/15"
          >
            📎 本课辅助资料 ({bookmarkCount})
          </button>
        </div>

        {/* 4-Step Gated Progress Bar (B4) */}
        <div className="grid grid-cols-4 gap-1.5">
          {STEP_TABS.map((t) => {
            const active = step === t.id;
            const done = (stepsDoneMask & STEP_BIT[t.id]) !== 0;
            const unlocked = isLessonStepUnlocked(t.id, stepsDoneMask, freeNavigation);
            return (
              <button
                key={t.id}
                type="button"
                aria-disabled={!unlocked}
                onClick={() => handleSelectStepTab(t.id)}
                className={`py-2 px-2 rounded-2xl text-xs font-extrabold transition flex items-center justify-center gap-1.5 ${
                  active
                    ? 'bg-blue-600 text-white shadow-xs'
                    : done
                      ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25'
                      : unlocked
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                        : 'bg-slate-100/60 dark:bg-slate-900 text-slate-400 dark:text-slate-600 cursor-not-allowed'
                }`}
              >
                <span>{unlocked ? t.icon : '🔒'}</span>
                <span className="truncate">{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {step === 1 && (
        <Step1Slides
          lesson={lesson}
          attemptSeed={attemptId}
          isStepAlreadyDone={(stepsDoneMask & STEP_BIT[1]) !== 0}
          onStepComplete={() => {
            void persistStepBit(1);
            setStep(2);
          }}
          onNotify={onNotify}
        />
      )}

      {step === 2 && (
        <Step2Syllables
          lesson={lesson}
          attemptSeed={attemptId}
          isStepAlreadyDone={(stepsDoneMask & STEP_BIT[2]) !== 0}
          onBackStep1={() => setStep(1)}
          onStepComplete={() => {
            void persistStepBit(2);
            setStep(3);
          }}
          onNotify={onNotify}
        />
      )}

      {step === 3 && (
        <Step3MicroReading
          lesson={lesson}
          attemptSeed={attemptId}
          isStepAlreadyDone={(stepsDoneMask & STEP_BIT[3]) !== 0}
          onBackStep2={() => setStep(2)}
          onStepComplete={() => {
            void persistStepBit(3);
            setStep(4);
          }}
          onNotify={onNotify}
        />
      )}

      {step === 4 && (
        <Step4Drills
          lesson={lesson}
          nextLesson={nextLesson}
          previewOnly={previewOnly}
          externalKeyboardDetected={externalKeyboardDetected}
          drillResults={drillResults}
          retryQueue={retryQueue}
          blindRetypeQueue={blindRetypeQueue}
          liveStarsCalc={liveStarsCalc}
          completing={completing}
          completionInfo={completionInfo}
          onDrillResult={handleDrillResult}
          onRetryResult={handleRetryResult}
          onBlindRetypeResult={handleBlindRetypeResult}
          onOpenLessonBookmarks={onOpenLessonBookmarks}
          onSettleLesson={() => void handleSettleLesson()}
          onRestartAttempt={() => {
            setCompletionInfo(null);
            restartDrillsAttempt();
          }}
          onJumpArenaModule={onJumpArenaModule}
          onGoNextLesson={(nxt) => {
            setCompletionInfo(null);
            onGoNextLesson(nxt);
          }}
          onBackToMap={onBackToMap}
        />
      )}
    </div>
  );
};
