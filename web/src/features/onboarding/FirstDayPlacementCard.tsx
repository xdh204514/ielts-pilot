import React, { useEffect, useMemo, useState } from 'react';
import { playPronunciation } from '../../engine/audioEngine';
import {
  advanceCatSession,
  computeCatProfileV8,
  createInitialCatSession,
  DIMENSION_LABELS,
  evaluateCatQuestionInput,
  getCatSessionProgress,
  pickCurrentCatQuestion,
  prepareCatChoiceOptions,
  type CatSessionState,
} from '../../engine/catPlacementEngine';
import { loadV8CatPlacement } from '../../db/db';
import type { PlacementQuestion } from '../../types/curriculum';
import type { CatProfileV8, V8Manifest } from '../../types/v8';

interface FirstDayPlacementCardProps {
  manifest: V8Manifest;
  initialBank?: PlacementQuestion[];
  onSkipPlacement: () => Promise<void>;
  onCompletePlacement: (catProfile: CatProfileV8) => Promise<void>;
}

/**
 * V8.0 First-Day 4D CAT Placement Card:
 * - Loads `v8/cat_placement.json` (48 questions) directly.
 * - Renders EVERY non-empty data field (`subText`, `speakText`, `prompt`, `options`).
 * - Shares exact `catState.sessionSeed` across shuffle & grading (Guardrails §1.4).
 * - Displays live `x / y` progress bar (`getCatSessionProgress`).
 */
export const FirstDayPlacementCard: React.FC<FirstDayPlacementCardProps> = ({
  manifest,
  initialBank,
  onSkipPlacement,
  onCompletePlacement,
}) => {
  const [bank, setBank] = useState<PlacementQuestion[]>(() => initialBank || []);
  const [quizActive, setQuizActive] = useState(false);
  const [catState, setCatState] = useState<CatSessionState>(() => createInitialCatSession());
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [typedSpell, setTypedSpell] = useState('');

  useEffect(() => {
    if (initialBank && initialBank.length > 0) return;
    let alive = true;
    void loadV8CatPlacement().then((pack) => {
      if (alive) setBank(pack.questions);
    });
    return () => {
      alive = false;
    };
  }, [initialBank]);

  const currentCatQ = useMemo(
    () => (quizActive && bank.length > 0 ? pickCurrentCatQuestion(bank, catState) : null),
    [bank, catState, quizActive]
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
      catState.sessionSeed
    );
    const nextState = advanceCatSession(catState, currentCatQ, isCorrect, unsureFlag);
    setSelectedChoice(null);
    setTypedSpell('');
    if (nextState.finished) {
      const catProfile = computeCatProfileV8({
        answers: nextState.answers,
        clinicAtomRegistry: manifest.clinicAtomRegistry,
      });
      setQuizActive(false);
      await onCompletePlacement(catProfile);
    } else {
      setCatState(nextState);
    }
  };

  if (!quizActive) {
    return (
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6 shadow-xs animate-fade-up">
        <div className="space-y-2">
          <span className="px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 text-xs font-bold">
            第 2 步 · 3 分钟 4D CEFR 摸底定级（可选）
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold">
            测一下当前四维水平，已达标的基础诊所直接免修
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            底子较薄或想直接体验可点左侧跳过；若已有一定英语基础，花 3 分钟做 12~16 道自适应题即可把已过关诊所标为 <code className="font-mono">exempt_by_cat</code> 直通进阶。
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => void onSkipPlacement()}
            className="p-5 rounded-2xl border-2 border-blue-600 bg-blue-50/60 dark:bg-blue-950/30 text-left space-y-1.5 hover:bg-blue-50 transition"
          >
            <div className="text-base font-extrabold text-blue-700 dark:text-blue-300">
              跳过定级，直接起步 →
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400">
              立刻体验 10 词快筛唤醒器 + 3 分钟微诊所
            </div>
          </button>

          <button
            type="button"
            disabled={bank.length === 0}
            onClick={() => {
              setCatState(createInitialCatSession());
              setQuizActive(true);
            }}
            className="p-5 rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-blue-500 text-left space-y-1.5 transition disabled:opacity-40"
          >
            <div className="text-base font-extrabold text-slate-900 dark:text-white">
              开始 4D 自适应摸底（约 3 分钟）
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400">
              精准评估词汇 / 句法 / 听辨 / 逻辑，达标项自动免修
            </div>
          </button>
        </div>
      </div>
    );
  }

  if (!currentCatQ) return null;
  const progress = getCatSessionProgress(catState);

  return (
    <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-5 shadow-xs animate-fade-up">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span className="font-bold text-indigo-600 dark:text-indigo-400">
            维度 {progress.dimNumber}/{progress.dimTotal} · {DIMENSION_LABELS[currentCatQ.dimension]}
          </span>
          <span className="font-mono font-bold">
            第 {progress.current} / {progress.totalLabel} 题
          </span>
        </div>
        <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div className="h-full bg-blue-600 transition-all" style={{ width: `${progress.percent}%` }} />
        </div>
      </div>

      <div className="space-y-2.5">
        <h3 className="text-base sm:text-lg font-extrabold leading-snug">{currentCatQ.prompt}</h3>
        {currentCatQ.subText && (
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-serif text-sm sm:text-base">
            {currentCatQ.subText}
          </div>
        )}
        {currentCatQ.speakText && (
          <button
            type="button"
            onClick={() => playPronunciation({ text: currentCatQ.speakText!, rate: 0.95, accent: 'en-GB' })}
            className="px-3.5 py-2 rounded-xl bg-blue-600/10 text-blue-700 dark:text-blue-300 text-xs font-bold"
          >
            🔊 播放原音朗读
          </button>
        )}
      </div>

      {currentCatQ.kind === 'choice' && preparedCatChoices ? (
        <div className="space-y-2">
          {preparedCatChoices.displayOptions.map((opt, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setSelectedChoice(idx)}
              className={`w-full p-3.5 rounded-xl border text-left text-xs sm:text-sm transition ${
                selectedChoice === idx
                  ? 'border-blue-600 bg-blue-600/10 font-bold'
                  : 'border-slate-200 dark:border-slate-800 hover:border-blue-400'
              }`}
            >
              {opt}
            </button>
          ))}
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => void onSkipPlacement()}
              className="text-xs text-slate-400 hover:text-slate-600 underline"
            >
              跳过剩余题目
            </button>
            <button
              type="button"
              disabled={selectedChoice === null}
              onClick={() => void handleSubmitAnswer(false)}
              className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs sm:text-sm font-extrabold disabled:opacity-40"
            >
              下一题 →
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <input
            type="text"
            value={typedSpell}
            onChange={(e) => setTypedSpell(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && typedSpell.trim()) void handleSubmitAnswer(false);
            }}
            placeholder="听音输入英文拼写（回车提交）..."
            className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm"
          />
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => void handleSubmitAnswer(true)}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold"
            >
              不确定 / 没听清
            </button>
            <button
              type="button"
              disabled={!typedSpell.trim()}
              onClick={() => void handleSubmitAnswer(false)}
              className="px-5 py-2 rounded-xl bg-blue-600 text-white text-xs font-extrabold disabled:opacity-40"
            >
              提交拼写 →
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
