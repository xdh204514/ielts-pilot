import React, { useEffect, useMemo, useState } from 'react';
import {
  advanceCatSession,
  cefrLevelToTier,
  computeCatProfileV8,
  createInitialCatSession,
  DIMENSION_LABELS,
  DIMENSIONS,
  getCatProfileCefrLabel,
  pickCurrentCatQuestion,
  PURE_ENGLISH_DIMENSIONS,
  type CatSessionState,
} from '../../engine/catPlacementEngine';
import { loadV8CatPlacement } from '../../db/db';
import type { PlacementQuestion } from '../../types/curriculum';
import type { CatProfileV8, V8Manifest } from '../../types/v8';
import { CatPlacementRunner } from './CatPlacementRunner';

interface FirstDayPlacementCardProps {
  manifest: V8Manifest;
  pureEnglishMode?: boolean;
  initialBank?: PlacementQuestion[];
  autoStartQuiz?: boolean;
  onSkipPlacement: () => Promise<void>;
  onCompletePlacement: (catProfile: CatProfileV8) => Promise<void>;
}

/**
 * V9 First-Day 4D CAT Placement Card:
 * - Delegates quiz rendering, multi-speaker audio sprite playback, seed-locked shuffling & grading
 *   to shared `<CatPlacementRunner />`.
 * - Explicitly tracks `untestedDimensions` (e.g. `['logic']` in 3D mode) without fabricating fake scores.
 */
export const FirstDayPlacementCard: React.FC<FirstDayPlacementCardProps> = ({
  manifest,
  pureEnglishMode = false,
  initialBank,
  autoStartQuiz = false,
  onSkipPlacement,
  onCompletePlacement,
}) => {
  const activeDimensions = useMemo(
    () => (pureEnglishMode ? PURE_ENGLISH_DIMENSIONS : DIMENSIONS),
    [pureEnglishMode]
  );
  const [bank, setBank] = useState<PlacementQuestion[]>(() => initialBank || []);
  const [quizActive, setQuizActive] = useState(() => Boolean(autoStartQuiz));
  const [completedProfile, setCompletedProfile] = useState<CatProfileV8 | null>(null);
  const [catState, setCatState] = useState<CatSessionState>(() =>
    createInitialCatSession(undefined, activeDimensions)
  );

  useEffect(() => {
    if (autoStartQuiz && !completedProfile && !quizActive) {
      setCatState(createInitialCatSession(undefined, activeDimensions));
      setQuizActive(true);
    }
  }, [activeDimensions, autoStartQuiz, completedProfile, quizActive]);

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

  const handleAnswerEvaluated = ({
    isCorrect,
    isUnsure,
  }: {
    isCorrect: boolean;
    isUnsure: boolean;
  }) => {
    if (!currentCatQ) return;
    const nextState = advanceCatSession(
      catState,
      currentCatQ,
      isCorrect,
      isUnsure,
      activeDimensions
    );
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
    const untested = completedProfile.untestedDimensions ?? [];
    return (
      <div
        data-placement-result-card="true"
        className="rounded-2xl surface-card p-6 sm:p-8 space-y-5 animate-fade-up"
      >
        <div className="space-y-1.5">
          <span className="inline-block px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-[var(--status-success)] text-xs font-medium">
            {pureEnglishMode ? '三项英语基础定级完成' : '四项水平定级完成'}
          </span>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--ink-primary)]">
            {pureEnglishMode
              ? `当前综合等级：CEFR ${overallCefr}`
              : `当前综合估分：${completedProfile.estimatedBand}（CEFR ${overallCefr}）`}
          </h2>
          <p className="text-xs sm:text-sm leading-relaxed text-[var(--ink-secondary)]">
            薄弱维提示：
            <strong className="text-[var(--ink-primary)] font-semibold">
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
                className={`p-3.5 rounded-[10px] bg-[var(--surface-inset)] space-y-1 ${
                  isWeak ? 'border-l-2 border-[var(--brand-primary)]' : ''
                }`}
              >
                <div className="text-xs text-[var(--ink-secondary)]">
                  {DIMENSION_LABELS[dim]}
                </div>
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono text-base font-bold text-[var(--ink-primary)]">
                    {tier}
                  </span>
                  {isWeak && (
                    <span className="px-1.5 py-0.5 rounded-md bg-[var(--brand-subtle)] text-[var(--brand-text)] text-xs font-medium">
                      优先巩固
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {untested.length > 0 && (
          <div className="text-xs text-[var(--ink-muted)]">
            未测维度：{untested.map((d) => DIMENSION_LABELS[d]).join('、')}（未计入综合均值，可随时在设置中补测）。
          </div>
        )}

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={() => void onCompletePlacement(completedProfile)}
            className="min-h-[44px] px-6 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs sm:text-sm font-medium active:scale-[0.99] transition"
          >
            应用定级并进入 10 词快筛体验 →
          </button>
        </div>
      </div>
    );
  }

  if (!quizActive) {
    return (
      <div className="rounded-2xl surface-card p-6 sm:p-8 space-y-6 animate-fade-up">
        <div className="space-y-2">
          <span className="inline-block px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-[var(--brand-text)] text-xs font-medium">
            {pureEnglishMode ? '第 2 步 · 3 分钟三项英语定级（可选）' : '第 2 步 · 3 分钟四项水平测试（可选）'}
          </span>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--ink-primary)]">
            {pureEnglishMode
              ? '测一下当前词汇 / 句法 / 听辨水平，已达标项直接跳过'
              : '测一下当前四项水平，已达标的基础项直接跳过'}
          </h2>
          <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
            {pureEnglishMode
              ? '底子较薄或想直接体验可点左侧跳过；若已有一定英语基础，花 3 分钟做 9~12 道自适应题（自动跳过语篇逻辑维），测出国际通用 CEFR 等级并将已掌握基础项标为达标。'
              : '底子较薄或想直接体验可点左侧跳过；若已有一定英语基础，花 3 分钟做 12~16 道自适应题，即可把已掌握的基础项自动标为已达标。'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => void onSkipPlacement()}
            className="p-5 rounded-[10px] border border-[var(--brand-primary)] bg-[var(--brand-subtle)] text-left space-y-1.5 hover:opacity-95 transition"
          >
            <div className="text-base font-semibold text-[var(--brand-text)]">
              跳过定级，直接起步 →
            </div>
            <div className="text-xs text-[var(--ink-secondary)]">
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
            className="p-5 rounded-[10px] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-inset)]/60 text-left space-y-1.5 transition disabled:opacity-40"
          >
            <div className="text-base font-semibold text-[var(--ink-primary)]">
              {pureEnglishMode ? '开始三项英语定级（约 3 分钟）' : '开始四项水平测试（约 3 分钟）'}
            </div>
            <div className="text-xs text-[var(--ink-secondary)]">
              {pureEnglishMode
                ? '精准评估词汇 / 句法 / 听辨（未测维度不伪造均值），达标项自动免修'
                : '精准评估词汇 / 句法 / 听辨 / 逻辑，达标项自动免修'}
            </div>
          </button>
        </div>
      </div>
    );
  }

  if (!currentCatQ) {
    return (
      <div className="rounded-2xl surface-card p-6 sm:p-8 text-center text-sm text-[var(--ink-muted)]">
        正在准备自适应水平测试题库...
      </div>
    );
  }

  return (
    <div className="rounded-2xl surface-card p-6 sm:p-8 space-y-5 animate-fade-up">
      <CatPlacementRunner
        question={currentCatQ}
        catState={catState}
        activeDimensions={activeDimensions}
        onSubmitAnswer={handleAnswerEvaluated}
        onSkipRemaining={onSkipPlacement}
        submitChoiceLabel="下一题 →"
      />
    </div>
  );
};
