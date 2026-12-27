import React, { useEffect, useMemo, useState } from 'react';
import { playPronunciation } from '../../engine/audioEngine';
import {
  advanceCatSession,
  cefrLevelToTier,
  computeCatProfileV8,
  createInitialCatSession,
  DIMENSION_LABELS,
  DIMENSIONS,
  evaluateCatQuestionInput,
  getCatProfileCefrLabel,
  getCatSessionProgress,
  pickCurrentCatQuestion,
  prepareCatChoiceOptions,
  PURE_ENGLISH_DIMENSIONS,
  type CatSessionState,
} from '../../engine/catPlacementEngine';
import { loadV8CatPlacement } from '../../db/db';
import type { PlacementQuestion } from '../../types/curriculum';
import type { CatProfileV8, V8Manifest } from '../../types/v8';

interface FirstDayPlacementCardProps {
  manifest: V8Manifest;
  pureEnglishMode?: boolean;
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
  pureEnglishMode = false,
  initialBank,
  onSkipPlacement,
  onCompletePlacement,
}) => {
  const activeDimensions = useMemo(
    () => (pureEnglishMode ? PURE_ENGLISH_DIMENSIONS : DIMENSIONS),
    [pureEnglishMode]
  );
  const [bank, setBank] = useState<PlacementQuestion[]>(() => initialBank || []);
  const [quizActive, setQuizActive] = useState(false);
  const [completedProfile, setCompletedProfile] = useState<CatProfileV8 | null>(null);
  const [catState, setCatState] = useState<CatSessionState>(() =>
    createInitialCatSession(undefined, activeDimensions)
  );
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
    () =>
      quizActive && bank.length > 0
        ? pickCurrentCatQuestion(bank, catState, activeDimensions)
        : null,
    [activeDimensions, bank, catState, quizActive]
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
    const nextState = advanceCatSession(
      catState,
      currentCatQ,
      isCorrect,
      unsureFlag,
      activeDimensions
    );
    setSelectedChoice(null);
    setTypedSpell('');
    if (nextState.finished) {
      const catProfile = computeCatProfileV8({
        answers: nextState.answers,
        clinicAtomRegistry: manifest.clinicAtomRegistry,
        activeDimensions,
      });
      setQuizActive(false);
      setCompletedProfile(catProfile);
    } else {
      setCatState(nextState);
    }
  };

  if (completedProfile) {
    const overallCefr = getCatProfileCefrLabel(completedProfile, pureEnglishMode);
    return (
      <div
        data-placement-result-card="true"
        className="rounded-3xl border border-emerald-500/35 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-5 shadow-xs animate-fade-up"
      >
        <div className="space-y-1.5">
          <span className="px-3 py-1 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
            {pureEnglishMode ? '三项英语基础定级完成' : '四项水平定级完成'}
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold">
            {pureEnglishMode
              ? `当前综合等级：CEFR ${overallCefr}`
              : `当前综合估分：${completedProfile.estimatedBand}（CEFR ${overallCefr}）`}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            薄弱维提示：
            <strong className="text-slate-900 dark:text-white">
              {DIMENSION_LABELS[completedProfile.weakestDimension]}
            </strong>
            （系统将在首周排课中优先往前加权巩固，并自动跳过已达标的 {completedProfile.exemptedAtomIds.length} 项基础练习）。
          </p>
        </div>

        <div className={`grid grid-cols-1 ${pureEnglishMode ? 'sm:grid-cols-3' : 'sm:grid-cols-4'} gap-2.5 text-xs`}>
          {activeDimensions.map((dim) => {
            const isWeak = dim === completedProfile.weakestDimension;
            const tier = cefrLevelToTier(completedProfile.dimLevels[dim]);
            return (
              <div
                key={dim}
                className={`p-3 rounded-2xl border space-y-1 ${
                  isWeak
                    ? 'border-amber-500/45 bg-amber-50/70 dark:bg-amber-950/20'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50'
                }`}
              >
                <div className="text-[11px] text-slate-500">{DIMENSION_LABELS[dim]}</div>
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono text-base font-extrabold text-slate-900 dark:text-white">
                    {tier}
                  </span>
                  {isWeak && (
                    <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-800 dark:text-amber-200 text-[10px] font-bold">
                      优先巩固
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={() => void onCompletePlacement(completedProfile)}
            className="px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-extrabold transition"
          >
            应用定级并进入 10 词快筛体验 →
          </button>
        </div>
      </div>
    );
  }

  if (!quizActive) {
    return (
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6 shadow-xs animate-fade-up">
        <div className="space-y-2">
          <span className="px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 text-xs font-bold">
            {pureEnglishMode ? '第 2 步 · 3 分钟三项英语定级（可选）' : '第 2 步 · 3 分钟四项水平测试（可选）'}
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold">
            {pureEnglishMode
              ? '测一下当前词汇 / 句法 / 听辨水平，已达标项直接跳过'
              : '测一下当前四项水平，已达标的基础项直接跳过'}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {pureEnglishMode
              ? '底子较薄或想直接体验可点左侧跳过；若已有一定英语基础，花 3 分钟做 9~12 道自适应题（自动跳过考法题），测出国际通用 CEFR 等级并将已掌握基础项标为达标。'
              : '底子较薄或想直接体验可点左侧跳过；若已有一定英语基础，花 3 分钟做 12~16 道自适应题，即可把已掌握的基础项自动标为已达标。'}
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
              立刻体验 10 词快速筛选 + 3 分钟专项练习
            </div>
          </button>

          <button
            type="button"
            disabled={bank.length === 0}
            onClick={() => {
              setCompletedProfile(null);
              setCatState(createInitialCatSession(undefined, activeDimensions));
              setQuizActive(true);
            }}
            className="p-5 rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-blue-500 text-left space-y-1.5 transition disabled:opacity-40"
          >
            <div className="text-base font-extrabold text-slate-900 dark:text-white">
              {pureEnglishMode ? '开始三项英语定级（约 3 分钟）' : '开始四项水平测试（约 3 分钟）'}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400">
              {pureEnglishMode
                ? '精准评估词汇 / 句法 / 听辨（自动跳过考试逻辑题），达标项自动免修'
                : '精准评估词汇 / 句法 / 听辨 / 逻辑，达标项自动免修'}
            </div>
          </button>
        </div>
      </div>
    );
  }

  if (!currentCatQ) return null;
  const progress = getCatSessionProgress(catState, activeDimensions);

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
