import React, { useEffect, useState } from 'react';
import { ArrowLeft, Check, Lock, Monitor, Moon, Paperclip, Star, Sun } from 'lucide-react';
import { Tooltip } from '../../components/Tooltip';
import { stopAllAudio } from '../../engine/audioEngine';
import { playErrorThud, playMilestoneChord } from '../../engine/soundEffects';
import type { ThemeMode } from '../../engine/theme';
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
  themeMode?: ThemeMode;
  onCycleTheme?: () => void;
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

const STEP_TABS: Array<{ id: 1 | 2 | 3 | 4; label: string; desc: string }> = [
  { id: 1, label: '1. 原理教案', desc: '互动原理拆解与随堂理解自检' },
  { id: 2, label: '2. 音节破词', desc: '重音音节切分、自然拼读与词汇认知' },
  { id: 3, label: '3. 主干微读', desc: '语境短文精读、主干透视与理解核对' },
  { id: 4, label: '4. 随堂微练', desc: '单题聚焦实战闯关与星级掌握度结算' },
];

export const LessonPlayer: React.FC<LessonPlayerProps> = ({
  lesson,
  nextLesson,
  bookmarkCount,
  currentStars,
  previewOnly = false,
  externalKeyboardDetected = false,
  themeMode = 'system',
  onCycleTheme,
  onBackToMap,
  onOpenLessonBookmarks,
  onCompleteLesson,
  onGoNextLesson,
  onJumpArenaModule,
  onNotify,
}) => {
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
  const [isWideDrillActive, setIsWideDrillActive] = useState(false);

  useEffect(() => {
    stopAllAudio();
    return () => stopAllAudio();
  }, [step, lesson.lessonId]);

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

  const wideMode = step === 4 && isWideDrillActive;

  return (
    <div className="min-h-full flex flex-col">
      {/* Sleek Single-Row Immersive Top Header (#2) */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs border-b border-slate-200/80 dark:border-slate-800 px-4 sm:px-6 py-2.5">
        <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Tooltip side="bottom" content="返回本阶课程目录（当前步骤进度会自动保存）">
              <button
                type="button"
                onClick={onBackToMap}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>退出课程</span>
              </button>
            </Tooltip>
            <span className="px-2 py-0.5 rounded-md bg-blue-600 text-white font-mono text-xs font-bold shrink-0">
              {lesson.lessonId}
            </span>
            <Tooltip
              side="bottom"
              maxWidthClass="max-w-md"
              content={
                <div className="space-y-0.5">
                  <div className="font-bold">
                    {lesson.lessonId} · {lesson.title}
                  </div>
                  <div className="text-slate-300">{lesson.subtitle}</div>
                </div>
              }
            >
              <h1 className="text-sm sm:text-base font-bold truncate max-w-[200px] sm:max-w-sm md:max-w-lg xl:max-w-2xl cursor-default">
                {lesson.title}
              </h1>
            </Tooltip>
            {previewOnly && (
              <Tooltip side="bottom" content="预览模式可自由浏览全部 4 步，但不会计入正式星级">
                <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 text-xs font-medium shrink-0 cursor-default">
                  预览模式
                </span>
              </Tooltip>
            )}
            {currentStars > 0 && (
              <Tooltip side="bottom" content={`本课当前最高已点亮 ${currentStars} / 3 颗星`}>
                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-amber-500/12 text-amber-700 dark:text-amber-400 text-xs font-bold shrink-0 cursor-default">
                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                  {currentStars}
                </span>
              </Tooltip>
            )}
          </div>

          {/* Inline 4-Step Segmented Bar */}
          <div className="order-3 lg:order-2 w-full lg:w-auto grid grid-cols-4 gap-1 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl">
            {STEP_TABS.map((t) => {
              const active = step === t.id;
              const done = (stepsDoneMask & STEP_BIT[t.id]) !== 0;
              const unlocked = isLessonStepUnlocked(t.id, stepsDoneMask, freeNavigation);
              const firstMissing =
                (stepsDoneMask & STEP_BIT[1]) === 0
                  ? 1
                  : (stepsDoneMask & STEP_BIT[2]) === 0
                    ? 2
                    : 3;
              const stepTip = !unlocked
                ? `尚未解锁：请先完成第 ${firstMissing} 步，再进入「${t.label}」`
                : done
                  ? `${t.label}（已完成）· ${t.desc}`
                  : `${t.label} · ${t.desc}`;
              return (
                <Tooltip key={t.id} side="bottom" content={stepTip}>
                  <button
                    type="button"
                    aria-disabled={!unlocked}
                    onClick={() => handleSelectStepTab(t.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center justify-center gap-1.5 whitespace-nowrap ${
                      active
                        ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 font-bold shadow-2xs'
                        : done
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : unlocked
                            ? 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                            : 'text-slate-400 dark:text-slate-600 cursor-not-allowed'
                    }`}
                  >
                    {!unlocked ? (
                      <Lock className="w-3 h-3 shrink-0" />
                    ) : done && !active ? (
                      <Check className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
                    ) : null}
                    <span className="truncate">{t.label}</span>
                  </button>
                </Tooltip>
              );
            })}
          </div>

          <div className="order-2 lg:order-3 flex items-center gap-2 shrink-0">
            <Tooltip side="bottom" content="查看或挂载本课关联的外部学习视频与笔记">
              <button
                type="button"
                onClick={onOpenLessonBookmarks}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:border-blue-500"
              >
                <Paperclip className="w-3.5 h-3.5 text-slate-500" />
                <span>资料 ({bookmarkCount})</span>
              </button>
            </Tooltip>
            {onCycleTheme && (
              <Tooltip side="bottom" content="切换外观主题（白天 / 黑夜 / 跟随系统）">
                <button
                  type="button"
                  onClick={onCycleTheme}
                  className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  {themeMode === 'light' ? (
                    <Sun className="w-3.5 h-3.5" />
                  ) : themeMode === 'dark' ? (
                    <Moon className="w-3.5 h-3.5" />
                  ) : (
                    <Monitor className="w-3.5 h-3.5" />
                  )}
                </button>
              </Tooltip>
            )}
          </div>
        </div>
      </header>

      {/* Main Focused Stage Workspace */}
      <div
        className={`flex-1 w-full mx-auto px-4 sm:px-6 py-6 ${
          wideMode ? 'max-w-[1560px]' : 'max-w-5xl xl:max-w-[1120px]'
        }`}
      >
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
            onWideDrillChange={setIsWideDrillActive}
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
    </div>
  );
};
