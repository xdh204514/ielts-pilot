import React, { useMemo, useState } from 'react';
import { playPronunciation } from '../../engine/audioEngine';
import {
  advanceCatSession,
  computeRoadmapFromCatAnswers,
  createInitialCatSession,
  evaluateCatQuestionInput,
  pickCurrentCatQuestion,
  prepareCatChoiceOptions,
  type CatSessionState,
} from '../../engine/catPlacementEngine';
import type {
  CurriculumManifestV6,
  PersonalizedStudyRoadmap,
} from '../../types/curriculum';

interface FirstDayPlacementCardProps {
  curriculum: CurriculumManifestV6;
  dailyMinutes: 15 | 30 | 60;
  onSkipPlacement: () => Promise<void>;
  onCompletePlacement: (roadmap: PersonalizedStudyRoadmap) => Promise<void>;
}

export const FirstDayPlacementCard: React.FC<FirstDayPlacementCardProps> = ({
  curriculum,
  dailyMinutes,
  onSkipPlacement,
  onCompletePlacement,
}) => {
  const [quizActive, setQuizActive] = useState(false);
  const [catState, setCatState] = useState<CatSessionState>(() => createInitialCatSession());
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [typedSpell, setTypedSpell] = useState('');

  const currentCatQ = useMemo(
    () => (quizActive ? pickCurrentCatQuestion(curriculum.placementBank, catState) : null),
    [catState, curriculum.placementBank, quizActive]
  );

  const preparedCatChoices = useMemo(
    () =>
      currentCatQ && currentCatQ.kind === 'choice'
        ? prepareCatChoiceOptions(currentCatQ, catState.sessionSeed)
        : null,
    [catState.sessionSeed, currentCatQ]
  );

  const handleSubmitAnswer = async (isUnsure = false) => {
    if (!currentCatQ) return;
    const { isCorrect, isUnsure: unsureFlag } = evaluateCatQuestionInput(
      currentCatQ,
      {
        selectedIndex: selectedChoice ?? undefined,
        typedText: typedSpell,
        isUnsureClick: isUnsure,
      },
      preparedCatChoices?.correctDisplayIndex
    );
    const nextState = advanceCatSession(catState, currentCatQ, isCorrect, unsureFlag);
    setSelectedChoice(null);
    setTypedSpell('');
    if (nextState.finished) {
      const roadmap = computeRoadmapFromCatAnswers({
        answers: nextState.answers,
        targetBand: '6.5',
        dailyMinutes: dailyMinutes === 15 ? 30 : dailyMinutes,
        stages: curriculum.stages,
        lessonIndex: curriculum.lessonIndex,
        ledger: curriculum.studyHoursLedger,
      });
      setQuizActive(false);
      await onCompletePlacement(roadmap);
    } else {
      setCatState(nextState);
    }
  };

  if (!quizActive) {
    return (
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6 shadow-xs animate-fade-up">
        <div className="space-y-2">
          <span className="px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 text-xs font-bold">
            第 2 步 · 寻找最舒适的起点
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold">
            想花 3 分钟测一下当前基础吗？
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            如果你刚起步或不想做题，直接跳过从第 1 阶第 1 课开始就好；有英语基础的话，测几道题可以帮你跳过已经会的内容。
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => void onSkipPlacement()}
            className="p-5 rounded-2xl border-2 border-blue-600 bg-blue-50/60 dark:bg-blue-950/30 text-left space-y-1.5 hover:bg-blue-50 dark:hover:bg-blue-950/50 transition"
          >
            <div className="text-base font-extrabold text-blue-700 dark:text-blue-300">
              跳过定级，直接起步 →
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400">
              从第 1 阶第 1 课（L1.1）开始，零基础最省心
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setCatState(createInitialCatSession());
              setQuizActive(true);
            }}
            className="p-5 rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-blue-500 text-left space-y-1.5 transition"
          >
            <div className="text-base font-extrabold text-slate-900 dark:text-white">
              做几道快速摸底题（约 3 分钟）
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400">
              有四六级或英语基础，想跳过太简单的入门课
            </div>
          </button>
        </div>
      </div>
    );
  }

  if (!currentCatQ) return null;

  return (
    <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5 shadow-xs">
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span className="font-bold">快速起步小测 · 第 {catState.answers.length + 1} 题</span>
        <button
          type="button"
          onClick={() => void onSkipPlacement()}
          className="text-blue-600 dark:text-blue-400 font-bold hover:underline"
        >
          跳过测评，直接从第 1 阶开始
        </button>
      </div>

      <div className="text-base font-bold leading-relaxed">{currentCatQ.prompt}</div>

      {currentCatQ.kind === 'choice' && preparedCatChoices ? (
        <div className="space-y-2">
          {preparedCatChoices.displayOptions.map((opt, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setSelectedChoice(idx)}
              className={`w-full p-3.5 rounded-xl border text-left text-sm transition ${
                selectedChoice === idx
                  ? 'border-2 border-blue-600 bg-blue-50/60 dark:bg-blue-950/40 font-bold'
                  : 'border-slate-200 dark:border-slate-800 hover:border-blue-400'
              }`}
            >
              {String.fromCharCode(65 + idx)}. {opt}
            </button>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          <button
            type="button"
            onClick={() =>
              playPronunciation({ text: currentCatQ.speakText || currentCatQ.prompt })
            }
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold"
          >
            🔊 播放录音
          </button>
          <input
            type="text"
            value={typedSpell}
            onChange={(e) => setTypedSpell(e.target.value)}
            placeholder="听音输入听到的英文单词..."
            className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm"
          />
        </div>
      )}

      <div className="flex items-center justify-between gap-2 pt-2">
        <button
          type="button"
          onClick={() => void handleSubmitAnswer(true)}
          className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-500"
        >
          这题不确定
        </button>
        <button
          type="button"
          disabled={
            currentCatQ.kind === 'choice' ? selectedChoice === null : !typedSpell.trim()
          }
          onClick={() => void handleSubmitAnswer(false)}
          className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs sm:text-sm font-bold disabled:opacity-40"
        >
          下一题 →
        </button>
      </div>
    </div>
  );
};
