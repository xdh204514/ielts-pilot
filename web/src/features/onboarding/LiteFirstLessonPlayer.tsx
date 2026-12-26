import React, { useMemo, useState } from 'react';
import { Check, Volume2 } from 'lucide-react';
import { LookupText } from '../../components/LookupText';
import { playPronunciation } from '../../engine/audioEngine';
import {
  selectLiteFirstLessonDrills,
  type SynthesizedChoiceDrill,
} from '../../engine/firstDayFlow';
import { shuffleOptions } from '../../engine/shuffle';
import { playErrorThud, playMilestoneChord, playSuccessDing } from '../../engine/soundEffects';
import type { DrillResult, InteractiveLesson } from '../../types/curriculum';
import { ScaffoldedDrillRenderer } from '../lesson/drills/registry';

interface LiteFirstLessonPlayerProps {
  lesson: InteractiveLesson;
  accent?: 'en-GB' | 'en-AU';
  externalKeyboardDetected?: boolean;
  onFinished: () => Promise<void>;
}

const LiteChoiceCard: React.FC<{
  item: SynthesizedChoiceDrill;
  seed: string;
  onDone: () => void;
}> = ({ item, seed, onDone }) => {
  const [picked, setPicked] = useState<number | null>(null);
  const shuffled = useMemo(
    () => shuffleOptions(item.options, item.correctIndex, seed),
    [item.correctIndex, item.options, seed]
  );
  const answered = picked !== null;
  const isRight = answered && picked === shuffled.correctIndex;

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
      <div className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-relaxed">
        <LookupText text={item.question} />
      </div>
      <div className="space-y-2">
        {shuffled.options.map((opt, idx) => {
          const isAns = idx === shuffled.correctIndex;
          let cls =
            'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 hover:border-blue-500';
          if (answered) {
            if (isAns) {
              cls = 'border-emerald-500 bg-emerald-500/12 text-emerald-900 dark:text-emerald-200 font-bold';
            } else if (idx === picked) {
              cls = 'border-rose-500 bg-rose-500/12 text-rose-800 dark:text-rose-200 line-through';
            } else {
              cls = 'border-slate-200 dark:border-slate-800 opacity-50';
            }
          }
          return (
            <button
              key={idx}
              type="button"
              disabled={answered}
              onClick={() => {
                setPicked(idx);
                if (idx === shuffled.correctIndex) {
                  playSuccessDing();
                } else {
                  playErrorThud();
                }
              }}
              className={`w-full p-3.5 rounded-xl border text-left text-xs sm:text-sm transition flex items-start gap-2.5 ${cls}`}
            >
              <span className="font-mono font-bold shrink-0">{String.fromCharCode(65 + idx)}.</span>
              <span>{opt}</span>
            </button>
          );
        })}
      </div>

      {answered && (
        <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            <strong className={isRight ? 'text-emerald-600' : 'text-amber-600'}>
              {isRight ? '✓ 答对了！' : '已记住要点：'}
            </strong>{' '}
            {item.why}
          </div>
          <button
            type="button"
            onClick={onDone}
            className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm transition"
          >
            继续下一题 →
          </button>
        </div>
      )}
    </div>
  );
};

export const LiteFirstLessonPlayer: React.FC<LiteFirstLessonPlayerProps> = ({
  lesson,
  accent = 'en-GB',
  externalKeyboardDetected = false,
  onFinished,
}) => {
  const plan = useMemo(() => selectLiteFirstLessonDrills(lesson), [lesson]);
  const [stage, setStage] = useState<'slide' | 'drills'>('slide');
  const [slidePicked, setSlidePicked] = useState<number | null>(null);
  const [drillCursor, setDrillCursor] = useState(0);
  const [doneFlags, setDoneFlags] = useState<boolean[]>([false, false, false]);
  const [finishing, setFinishing] = useState(false);

  const slide = plan.slide;
  const slideQc = slide.quickCheck;
  const shuffledSlideQc = useMemo(
    () =>
      slideQc
        ? shuffleOptions(slideQc.options, slideQc.correctIndex, `first_day_${slide.slideId}`)
        : null,
    [slide.slideId, slideQc]
  );

  const activeDrillItem = plan.drills[drillCursor];
  const currentDrillCompleted = Boolean(doneFlags[drillCursor]);
  const allThreeDone = doneFlags.every(Boolean);

  const markCurrentDrillDone = () => {
    setDoneFlags((prev) => prev.map((v, i) => (i === drillCursor ? true : v)));
    if (drillCursor < plan.drills.length - 1) {
      setDrillCursor((c) => c + 1);
    }
  };

  const handleDrillResult = (res: DrillResult) => {
    if (res.correct) {
      playSuccessDing();
    }
    setDoneFlags((prev) => prev.map((v, i) => (i === drillCursor ? true : v)));
  };

  const handleCompleteTrial = async () => {
    if (!allThreeDone || finishing) return;
    setFinishing(true);
    playMilestoneChord();
    await onFinished();
  };

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Compact 4-Step Progress Bar (1 Slide + 3 Drills) */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2 text-xs">
            <span className="px-2 py-0.5 rounded-md bg-blue-600 text-white font-mono font-bold">
              {lesson.lessonId}
            </span>
            <span className="font-bold text-blue-600 dark:text-blue-400">
              首日精简体验（约 8 分钟）
            </span>
          </div>
          <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
            {lesson.title}
          </h2>
        </div>

        <div className="flex items-center gap-1.5 text-xs font-bold">
          <span
            className={`px-2.5 py-1 rounded-lg ${
              stage === 'slide'
                ? 'bg-blue-600 text-white'
                : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
            }`}
          >
            {stage === 'drills' ? '✓ 1 张要点卡' : '1. 要点卡'}
          </span>
          {plan.drills.map((d, idx) => (
            <span
              key={d.slotLabel}
              className={`px-2.5 py-1 rounded-lg ${
                doneFlags[idx]
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : stage === 'drills' && drillCursor === idx
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
              }`}
            >
              {doneFlags[idx] ? `✓ ${idx + 1}` : `题 ${idx + 1}`}
            </span>
          ))}
        </div>
      </div>

      {/* STEP 1: Single Core Board Slide (slides[0]) */}
      {stage === 'slide' && (
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5 shadow-xs">
          <div className="space-y-2">
            <span className="px-2.5 py-1 rounded-full bg-blue-600/10 text-blue-700 dark:text-blue-300 text-xs font-bold">
              {slide.badge}
            </span>
            <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white leading-snug">
              {slide.headline}
            </h3>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {slide.explanation}
            </p>
          </div>

          {slide.visualExample && (
            <div className="p-4 rounded-2xl bg-blue-600/5 border border-blue-500/20 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-blue-700 dark:text-blue-300">看懂这个例句</span>
                <button
                  type="button"
                  onClick={() =>
                    playPronunciation({
                      text: slide.visualExample!.sentence,
                      rate: 0.95,
                      accent,
                    })
                  }
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold inline-flex items-center gap-1"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>听朗读</span>
                </button>
              </div>
              <div className="font-serif text-base text-slate-900 dark:text-white leading-relaxed">
                <LookupText text={slide.visualExample.sentence} />
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {slide.visualExample.zhTranslation}
              </div>
            </div>
          )}

          {slideQc && shuffledSlideQc && (
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200">
                随堂确认：{slideQc.question}
              </div>
              <div className="space-y-2">
                {shuffledSlideQc.options.map((opt, idx) => {
                  const answered = slidePicked !== null;
                  const isAns = idx === shuffledSlideQc.correctIndex;
                  const cls = !answered
                    ? 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-500'
                    : isAns
                      ? 'border-emerald-500 bg-emerald-500/12 font-bold text-emerald-900 dark:text-emerald-200'
                      : idx === slidePicked
                        ? 'border-rose-500 bg-rose-500/12 text-rose-700 dark:text-rose-200'
                        : 'border-slate-200 dark:border-slate-800 opacity-50';
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={answered}
                      onClick={() => {
                        setSlidePicked(idx);
                        if (idx === shuffledSlideQc.correctIndex) playSuccessDing();
                        else playErrorThud();
                      }}
                      className={`w-full p-3 rounded-xl border text-left text-xs sm:text-sm transition ${cls}`}
                    >
                      {String.fromCharCode(65 + idx)}. {opt}
                    </button>
                  );
                })}
              </div>
              {slidePicked !== null && (
                <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  解析：{slideQc.why}
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            disabled={Boolean(slideQc && slidePicked === null)}
            onClick={() => setStage('drills')}
            className="w-full py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm disabled:opacity-40 transition"
          >
            要点已看懂，去做 3 道小练习 →
          </button>
        </div>
      )}

      {/* STEP 2: 3 Ordered Drills (Choice -> Sentence Builder -> Dictation) */}
      {stage === 'drills' && activeDrillItem && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300">
            <span>{activeDrillItem.slotLabel}</span>
            <span>
              已完成 {doneFlags.filter(Boolean).length} / {plan.drills.length} 题
            </span>
          </div>

          {activeDrillItem.drill.kind === 'lite_choice' ? (
            <LiteChoiceCard
              key={`lite_choice_${drillCursor}`}
              item={activeDrillItem.drill}
              seed={`first_day_choice_${lesson.lessonId}`}
              onDone={markCurrentDrillDone}
            />
          ) : (
            <div className="space-y-3">
              <ScaffoldedDrillRenderer
                key={`lite_drill_${drillCursor}`}
                drill={activeDrillItem.drill}
                drillIndex={Math.max(0, activeDrillItem.originalIndex)}
                lessonId={lesson.lessonId}
                isActive
                externalKeyboardDetected={externalKeyboardDetected}
                onResult={handleDrillResult}
              />

              {currentDrillCompleted && drillCursor < plan.drills.length - 1 && (
                <button
                  type="button"
                  onClick={() => setDrillCursor((c) => c + 1)}
                  className="w-full py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm transition"
                >
                  下一题 ({drillCursor + 2} / {plan.drills.length}) →
                </button>
              )}
            </div>
          )}

          {allThreeDone && (
            <button
              type="button"
              disabled={finishing}
              onClick={() => void handleCompleteTrial()}
              className="w-full py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm sm:text-base inline-flex items-center justify-center gap-2 shadow-sm transition"
            >
              <Check className="w-5 h-5" />
              <span>{finishing ? '正在点亮第 1 颗星...' : '完成第一课体验，点亮第 1 颗星 →'}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
