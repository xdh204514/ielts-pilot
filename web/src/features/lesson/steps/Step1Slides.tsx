import React, { useEffect, useMemo, useRef, useState } from 'react';
import { LookupText } from '../../../components/LookupText';
import { playPronunciation, stopAllAudio } from '../../../engine/audioEngine';
import { shuffleOptions } from '../../../engine/shuffle';
import { playErrorThud, playKeyClick, playSuccessDing } from '../../../engine/soundEffects';
import type { InteractiveLesson } from '../../../types/curriculum';
import { SlideTutorDrawer } from './SlideTutorDrawer';

const ROLE_CHIP_STYLES: Record<string, string> = {
  subject: 'bg-blue-600/12 text-blue-700 dark:text-blue-300 border-blue-500/35',
  verb: 'bg-emerald-600/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/35',
  object: 'bg-indigo-600/12 text-indigo-700 dark:text-indigo-300 border-indigo-500/35',
  modifier: 'bg-amber-500/12 text-amber-800 dark:text-amber-300 border-amber-500/35 border-dashed',
  signal: 'bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/35',
};

interface Step1SlidesProps {
  lesson: InteractiveLesson;
  attemptSeed: string;
  isStepAlreadyDone: boolean;
  onStepComplete: () => void;
  onNotify: (msg: string) => void;
}

export const Step1Slides: React.FC<Step1SlidesProps> = ({
  lesson,
  attemptSeed,
  isStepAlreadyDone,
  onStepComplete,
  onNotify,
}) => {
  const [slideIdx, setSlideIdx] = useState(0);
  const [passedSlides, setPassedSlides] = useState<Record<string, boolean>>({});
  const [wrongPicks, setWrongPicks] = useState<Record<string, number[]>>({});
  const [retryCounter, setRetryCounter] = useState<Record<string, number>>({});
  const [shakeQuickCheck, setShakeQuickCheck] = useState(false);
  const quickCheckRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    stopAllAudio();
    setShakeQuickCheck(false);
  }, [slideIdx, lesson.lessonId]);

  const spotlightUnansweredQuickCheck = (msg: string) => {
    playErrorThud();
    onNotify(msg);
    setShakeQuickCheck(false);
    window.requestAnimationFrame(() => {
      setShakeQuickCheck(true);
      quickCheckRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    window.setTimeout(() => setShakeQuickCheck(false), 750);
  };

  useEffect(() => {
    setSlideIdx(0);
    if (isStepAlreadyDone) {
      const init: Record<string, boolean> = {};
      lesson.slides.forEach((s) => {
        if (s.quickCheck) init[s.slideId] = true;
      });
      setPassedSlides(init);
    } else {
      setPassedSlides({});
    }
    setWrongPicks({});
    setRetryCounter({});
  }, [lesson.lessonId, isStepAlreadyDone]);

  const currentSlide = lesson.slides[slideIdx] || lesson.slides[0];

  const shuffledQuickCheck = useMemo(() => {
    if (!currentSlide?.quickCheck) return null;
    const rc = retryCounter[currentSlide.slideId] || 0;
    return shuffleOptions(
      currentSlide.quickCheck.options,
      currentSlide.quickCheck.correctIndex,
      `${lesson.lessonId}:slide:${currentSlide.slideId}:${attemptSeed}:r${rc}`
    );
  }, [currentSlide, lesson.lessonId, attemptSeed, retryCounter]);

  const handleFinishStep1 = () => {
    const firstUnpassedIdx = lesson.slides.findIndex(
      (s) => s.quickCheck && !passedSlides[s.slideId]
    );
    if (firstUnpassedIdx >= 0) {
      if (firstUnpassedIdx !== slideIdx) {
        setSlideIdx(firstUnpassedIdx);
      }
      spotlightUnansweredQuickCheck(
        `请先答对第 ${firstUnpassedIdx + 1} 张教案卡的快问快答，再进入第 2 步`
      );
      return;
    }
    playSuccessDing();
    onStepComplete();
  };

  if (!currentSlide) return null;
  const slidePassed = Boolean(passedSlides[currentSlide.slideId]);
  const slideWrongs = wrongPicks[currentSlide.slideId] || [];

  return (
    <div className="p-5 sm:p-7 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs space-y-5">
      <div className="flex items-center justify-between gap-2">
        <span className="px-3 py-1 rounded-full bg-blue-600/10 text-blue-600 dark:text-blue-400 text-xs font-extrabold">
          {currentSlide.badge} · 卡片 {slideIdx + 1} / {lesson.slides.length}
        </span>
        <div className="flex items-center gap-1.5">
          {lesson.slides.map((s, idx) => {
            const done = !s.quickCheck || passedSlides[s.slideId];
            return (
              <button
                key={s.slideId}
                type="button"
                onClick={() => setSlideIdx(idx)}
                className={`h-2.5 rounded-full transition-all ${
                  idx === slideIdx
                    ? 'w-7 bg-blue-600'
                    : done
                      ? 'w-2.5 bg-emerald-500'
                      : 'w-2.5 bg-slate-300 dark:bg-slate-700'
                }`}
                aria-label={`切换到第 ${idx + 1} 张教案卡`}
              />
            );
          })}
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-base sm:text-xl font-extrabold leading-snug">
          <LookupText text={currentSlide.headline} />
        </h3>
        <div className="text-sm sm:text-[15px] text-slate-700 dark:text-slate-200 whitespace-pre-line leading-7 bg-slate-50/80 dark:bg-slate-950 p-4 sm:p-5 rounded-2xl border border-slate-200/70 dark:border-slate-800">
          <LookupText text={currentSlide.explanation} />
        </div>

        <SlideTutorDrawer
          lessonTitle={`${lesson.lessonId} ${lesson.title}`}
          slide={currentSlide}
          onNotify={onNotify}
        />
      </div>

      {currentSlide.visualExample && (
        <div className="p-4 sm:p-5 rounded-2xl border border-blue-500/25 bg-blue-600/5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-blue-700 dark:text-blue-300">
              🔬 结构透视例句（点击任意单词查词）
            </span>
            <button
              type="button"
              onClick={() =>
                playPronunciation({
                  text: currentSlide.visualExample?.sentence || '',
                  rate: 0.96,
                  accent: 'en-GB',
                })
              }
              className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-bold"
            >
              🔊 听例句朗读
            </button>
          </div>

          <div className="text-base sm:text-lg font-serif font-medium leading-relaxed text-slate-900 dark:text-white">
            <LookupText text={currentSlide.visualExample.sentence} />
          </div>

          {currentSlide.visualExample.highlights.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {currentSlide.visualExample.highlights.map((h, i) => (
                <div
                  key={`${h.text}_${i}`}
                  className={`px-3 py-1.5 rounded-xl border text-xs flex items-center gap-1.5 ${
                    ROLE_CHIP_STYLES[h.role] || ROLE_CHIP_STYLES.subject
                  }`}
                >
                  <span className="font-extrabold">[{h.label}]</span>
                  <span className="font-serif">
                    <LookupText text={h.text} />
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="text-xs text-slate-500 dark:text-slate-400">
            译文：{currentSlide.visualExample.zhTranslation}
          </div>
        </div>
      )}

      {currentSlide.quickCheck && shuffledQuickCheck && (
        <div
          ref={quickCheckRef}
          className={`p-4 sm:p-5 rounded-2xl border bg-slate-50/70 dark:bg-slate-950 space-y-3 transition-shadow ${
            shakeQuickCheck
              ? 'animate-shake border-amber-500 ring-2 ring-amber-400/50'
              : 'border-slate-200 dark:border-slate-800'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="text-xs sm:text-sm font-extrabold">
              ❓ 10 秒快问快答：<LookupText text={currentSlide.quickCheck.question} />
            </div>
            {slidePassed && (
              <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 shrink-0">
                ✓ 已答对
              </span>
            )}
          </div>
          <div className="space-y-2">
            {shuffledQuickCheck.options.map((opt, oIdx) => {
              const isRight = shuffledQuickCheck.correctIndex === oIdx;
              const wasWrong = slideWrongs.includes(oIdx);
              let cls = 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900';
              if (slidePassed && isRight) {
                cls =
                  'border-emerald-500 bg-emerald-500/12 text-emerald-800 dark:text-emerald-300 font-bold';
              } else if (wasWrong) {
                cls = 'border-rose-500 bg-rose-500/12 text-rose-700 dark:text-rose-300';
              }

              return (
                <button
                  key={`${currentSlide.slideId}_${oIdx}`}
                  type="button"
                  disabled={slidePassed || wasWrong}
                  onClick={() => {
                    if (isRight) {
                      playSuccessDing();
                      setPassedSlides((prev) => ({ ...prev, [currentSlide.slideId]: true }));
                    } else {
                      playErrorThud();
                      setWrongPicks((prev) => ({
                        ...prev,
                        [currentSlide.slideId]: [...(prev[currentSlide.slideId] || []), oIdx],
                      }));
                    }
                  }}
                  className={`w-full p-3 rounded-xl border text-left text-xs sm:text-sm transition ${cls}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {!slidePassed && slideWrongs.length > 0 && (
            <div className="flex items-center justify-between text-xs text-amber-800 dark:text-amber-300 bg-amber-500/10 border border-amber-500/25 p-2.5 rounded-xl">
              <span>⚠️ 再对照上方卡片核心规律选一次（答对后解锁点拨）</span>
              <button
                type="button"
                onClick={() => {
                  setWrongPicks((prev) => ({ ...prev, [currentSlide.slideId]: [] }));
                  setRetryCounter((prev) => ({
                    ...prev,
                    [currentSlide.slideId]: (prev[currentSlide.slideId] || 0) + 1,
                  }));
                }}
                className="font-extrabold underline ml-2"
              >
                重新洗牌再答
              </button>
            </div>
          )}

          {slidePassed && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-xs sm:text-sm leading-relaxed">
              💡 <strong>点拨：</strong>
              <LookupText text={currentSlide.quickCheck.why} />
            </div>
          )}
        </div>
      )}

      <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <button
          type="button"
          disabled={slideIdx === 0}
          onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
          className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold disabled:opacity-35"
        >
          ← 上一张卡片
        </button>

        {slideIdx + 1 < lesson.slides.length ? (
          <button
            type="button"
            onClick={() => {
              if (currentSlide.quickCheck && !slidePassed) {
                spotlightUnansweredQuickCheck('请先答对上方「10 秒快问快答」，再翻到下一张卡片');
                return;
              }
              playKeyClick();
              setSlideIdx((i) => i + 1);
            }}
            className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-extrabold shadow-xs"
          >
            下一张卡片 ({slideIdx + 1}/{lesson.slides.length}) →
          </button>
        ) : (
          <button
            type="button"
            onClick={handleFinishStep1}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold shadow-xs"
          >
            学懂了！进入第 2 步：音节积木拆词 →
          </button>
        )}
      </div>
    </div>
  );
};
