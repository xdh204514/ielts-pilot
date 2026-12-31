import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Check, Compass, Target, X } from 'lucide-react';
import { FluidModalShell, LiquidMorphBox } from './FluidMotion';
import {
  advanceCatSession,
  buildDirectStartCatProfileV8,
  cefrLevelToTier,
  computeCatProfileV8,
  createInitialCatSession,
  DIMENSION_LABELS,
  DIMENSIONS,
  getCatProfileCefrLabel,
  getCatSessionProgress,
  pickCurrentCatQuestion,
  PURE_ENGLISH_DIMENSIONS,
  type CatSessionState,
} from '../engine/catPlacementEngine';
import { loadV8CatPlacement, loadV8IeltsGuides } from '../db/db';
import { playKeyClick, playMilestoneChord, playSuccessDing } from '../engine/soundEffects';
import { CatPlacementRunner } from '../features/onboarding/CatPlacementRunner';
import type { AssessmentDimension, PlacementQuestion, StageZeroGuide } from '../types/curriculum';
import type { CatProfileV8, V8Manifest } from '../types/v8';

interface StageZeroAndCatModalProps {
  open: boolean;
  initialMode?: 'guide' | 'cat_quiz';
  pureEnglishMode?: boolean;
  manifest: V8Manifest;
  onClose: () => void;
  onApplyCatProfile: (catProfile: CatProfileV8) => Promise<void>;
}

const RadarChartSvg: React.FC<{
  scores: Record<AssessmentDimension, number>;
  untestedDimensions?: AssessmentDimension[];
}> = ({ scores, untestedDimensions = [] }) => {
  const untestedSet = new Set<AssessmentDimension>(untestedDimensions);
  const cx = 130;
  const cy = 120;
  const rMax = 76;
  const axes: Array<{
    key: AssessmentDimension;
    label: string;
    dx: number;
    dy: number;
    lx: number;
    ly: number;
  }> = [
    { key: 'vocab', label: '词汇辨识', dx: 0, dy: -1, lx: 130, ly: 24 },
    { key: 'grammar', label: '长难句拆解', dx: 1, dy: 0, lx: 235, ly: 124 },
    { key: 'logic', label: '语篇论证逻辑', dx: 0, dy: 1, lx: 130, ly: 222 },
    { key: 'listening', label: '听力辨音拼写', dx: -1, dy: 0, lx: 25, ly: 124 },
  ];
  const polyPoints = axes
    .map((a) => {
      const isUntested = untestedSet.has(a.key);
      const val = isUntested ? 15 : scores[a.key] || 15;
      const ratio = Math.max(0.15, Math.min(1, val / 100));
      return `${cx + a.dx * rMax * ratio},${cy + a.dy * rMax * ratio}`;
    })
    .join(' ');

  return (
    <svg viewBox="-14 0 288 242" className="w-full max-w-[276px] mx-auto select-none">
      {[0.33, 0.66, 1].map((ring) => (
        <polygon
          key={ring}
          points={axes.map((a) => `${cx + a.dx * rMax * ring},${cy + a.dy * rMax * ring}`).join(' ')}
          fill="none"
          stroke="currentColor"
          className="text-[var(--border-strong)]"
          strokeWidth="1"
        />
      ))}
      {axes.map((a) => (
        <line
          key={a.key}
          x1={cx}
          y1={cy}
          x2={cx + a.dx * rMax}
          y2={cy + a.dy * rMax}
          stroke="currentColor"
          className="text-[var(--border-strong)]"
          strokeWidth="1"
        />
      ))}
      <polygon
        points={polyPoints}
        className="fill-[#1E3A5F]/15 stroke-[#1E3A5F] dark:fill-[#93B4F8]/20 dark:stroke-[#93B4F8]"
        strokeWidth="2"
      />
      {axes.map((a) => {
        const isUntested = untestedSet.has(a.key);
        const val = isUntested ? 15 : scores[a.key] || 15;
        const ratio = Math.max(0.15, Math.min(1, val / 100));
        return (
          <g key={a.key}>
            <circle
              cx={cx + a.dx * rMax * ratio}
              cy={cy + a.dy * rMax * ratio}
              r="4"
              className={
                isUntested
                  ? 'fill-[var(--ink-muted)]'
                  : 'fill-[#1E3A5F] dark:fill-[#93B4F8]'
              }
            />
            <text
              x={a.lx}
              y={a.ly}
              textAnchor="middle"
              className="fill-[var(--ink-primary)] text-xs font-medium"
            >
              {a.label} {isUntested ? '未测' : val}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

export const StageZeroAndCatModal: React.FC<StageZeroAndCatModalProps> = ({
  open,
  initialMode = 'guide',
  pureEnglishMode = false,
  manifest,
  onClose,
  onApplyCatProfile,
}) => {
  const activeDimensions = useMemo(
    () => (pureEnglishMode ? PURE_ENGLISH_DIMENSIONS : DIMENSIONS),
    [pureEnglishMode]
  );
  const [mode, setMode] = useState<'guide' | 'cat_quiz' | 'result'>(initialMode);
  const [guideStep, setGuideStep] = useState<0 | 1 | 2>(0);
  const [targetBand, setTargetBand] = useState<'6.0' | '6.5' | '7.0' | '7.5'>('6.5');

  const [placementBank, setPlacementBank] = useState<PlacementQuestion[]>([]);
  const [stageZeroGuide, setStageZeroGuide] = useState<StageZeroGuide | null>(null);

  const [catState, setCatState] = useState<CatSessionState>(() =>
    createInitialCatSession(undefined, activeDimensions)
  );
  const [lastFeedback, setLastFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [generatedProfile, setGeneratedProfile] = useState<CatProfileV8 | null>(null);
  const [applying, setApplying] = useState(false);
  const advanceTimerRef = useRef<number | null>(null);

  const clearAdvanceTimer = useCallback(() => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    clearAdvanceTimer();
    if (!open) return;
    setMode(initialMode);
    setGuideStep(0);
    setCatState(createInitialCatSession(undefined, activeDimensions));
    setLastFeedback(null);
    setGeneratedProfile(null);

    let alive = true;
    void loadV8CatPlacement().then((p) => {
      if (alive) setPlacementBank(p.questions);
    });
    void loadV8IeltsGuides().then((g) => {
      if (alive) setStageZeroGuide(g.stageZeroGuide);
    });
    return () => {
      alive = false;
      clearAdvanceTimer();
    };
  }, [open, initialMode, activeDimensions, clearAdvanceTimer]);

  const currentQuestion = useMemo(
    () =>
      placementBank.length > 0
        ? pickCurrentCatQuestion(placementBank, catState, activeDimensions)
        : null,
    [placementBank, catState, activeDimensions]
  );

  const catProgress = getCatSessionProgress(catState, activeDimensions);
  const activeStrategy = stageZeroGuide?.tianjiStrategies[targetBand];

  const handleAnswerEvaluated = ({
    isCorrect,
    isUnsure,
  }: {
    isCorrect: boolean;
    isUnsure: boolean;
  }) => {
    if (!currentQuestion) return;
    if (isCorrect) playSuccessDing();
    else playKeyClick();

    setLastFeedback({
      ok: isCorrect,
      msg: isCorrect
        ? '回答准确！难度自适应上调 →'
        : isUnsure
          ? '已标记不确定，自动调整到基础题'
          : '本题未答对，已记录当前水平',
    });

    clearAdvanceTimer();
    advanceTimerRef.current = window.setTimeout(() => {
      advanceTimerRef.current = null;
      const next = advanceCatSession(
        catState,
        currentQuestion,
        isCorrect,
        isUnsure,
        activeDimensions
      );
      setCatState(next);
      setLastFeedback(null);
      if (next.finished) {
        const result = computeCatProfileV8({
          answers: next.answers,
          clinicAtomRegistry: manifest.clinicAtomRegistry,
          activeDimensions,
        });
        playMilestoneChord();
        setGeneratedProfile(result);
        setMode('result');
      }
    }, 550);
  };

  return (
    <FluidModalShell
      open={open}
      onClose={onClose}
      ariaLabel={mode === 'guide' ? '雅思算分与配分指南' : '英语水平自适应测试'}
      backdropClassName="bg-zinc-950/65 backdrop-blur-xs"
      panelClassName="w-full max-w-3xl rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-popover)] text-[var(--ink-primary)] shadow-[var(--shadow-popover)] overflow-hidden my-auto"
    >
      <div>
        <div className="px-5 sm:px-7 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between gap-3">
          <div className="text-sm sm:text-base font-semibold text-[var(--ink-primary)] inline-flex items-center gap-2">
            {mode === 'guide' ? (
              <>
                <BookOpen
                  className="w-4 h-4 stroke-[1.75] shrink-0 text-[var(--brand-text)]"
                  aria-hidden="true"
                />
                <span>雅思算分与田忌赛马配分指南</span>
              </>
            ) : mode === 'cat_quiz' ? (
              <>
                <Compass
                  className="w-4 h-4 stroke-[1.75] shrink-0 text-[var(--brand-text)]"
                  aria-hidden="true"
                />
                <span>
                  {pureEnglishMode
                    ? `三项英语定级 · 第 ${catProgress.current} / ${catProgress.totalLabel} 题`
                    : `四项水平测试 · 第 ${catProgress.current} / ${catProgress.totalLabel} 题`}
                </span>
              </>
            ) : (
              <>
                <Target
                  className="w-4 h-4 stroke-[1.75] shrink-0 text-[var(--brand-text)]"
                  aria-hidden="true"
                />
                <span>
                  {pureEnglishMode ? '三项英语定级结果与学习建议' : '四项水平测试结果与学习建议'}
                </span>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭测评弹窗"
            title="关闭测评弹窗"
            className="w-9 h-9 rounded-[10px] hover:bg-[var(--surface-inset)] text-[var(--ink-secondary)] flex items-center justify-center shrink-0 transition"
          >
            <X className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 sm:p-7 space-y-5 max-h-[78dvh] overflow-y-auto overscroll-contain text-sm">
          {mode === 'guide' && stageZeroGuide && (
            <div className="space-y-5">
              <div className="inline-flex flex-wrap gap-1 p-1 rounded-[10px] bg-[var(--surface-inset)] text-xs">
                {(['四科题型与时间', '0.25 进位与提分策略', '常见丢分点'] as const).map((lbl, idx) => (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() => setGuideStep(idx as 0 | 1 | 2)}
                    className={`min-h-[38px] px-3 py-1.5 rounded-md font-medium transition-colors ${
                      guideStep === idx
                        ? 'bg-[var(--surface-card)] text-[var(--ink-primary)] shadow-2xs'
                        : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              <LiquidMorphBox stageKey={String(guideStep)} clipExit>
                {guideStep === 0 && (
                  <div className="grid sm:grid-cols-2 gap-x-6 divide-y sm:divide-y-0 border-y border-[var(--border-hairline)]">
                    {stageZeroGuide.examFormatCards.map((c) => (
                      <div
                        key={c.skill}
                        className="py-3.5 border-b last:border-b-0 sm:odd:border-r sm:odd:pr-6 sm:border-[var(--border-hairline)] space-y-1"
                      >
                        <div className="font-semibold text-[var(--ink-primary)]">
                          {c.skill} · {c.duration}
                        </div>
                        <div className="text-xs text-[var(--ink-muted)]">{c.questions}</div>
                        <div className="text-sm text-[var(--ink-secondary)] pt-0.5 leading-relaxed">
                          {c.coreRule}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {guideStep === 1 && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                      {stageZeroGuide.roundingRules.map((r) => (
                        <div
                          key={r.avgRange}
                          className="px-3.5 py-2.5 rounded-[10px] bg-[var(--surface-inset)] text-sm text-[var(--ink-secondary)] leading-relaxed"
                        >
                          <strong className="font-mono font-semibold text-[var(--ink-primary)]">
                            {r.avgRange} → {r.finalBand}
                          </strong>
                          ：{r.tip}
                        </div>
                      ))}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-sm text-[var(--ink-secondary)]">
                        选择目标分数：
                      </span>
                      {(['6.0', '6.5', '7.0', '7.5'] as const).map((b) => (
                        <button
                          key={b}
                          type="button"
                          onClick={() => setTargetBand(b)}
                          className={`min-h-[38px] px-3 py-1.5 rounded-md font-mono font-medium text-xs transition-colors ${
                            targetBand === b
                              ? 'bg-[var(--brand-primary)] text-white'
                              : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                          }`}
                        >
                          {b}
                        </button>
                      ))}
                    </div>
                    {activeStrategy && (
                      <div className="border-l-2 border-[var(--brand-primary)] pl-4 py-1.5 space-y-2.5 text-sm">
                        <div className="font-semibold text-[var(--ink-primary)]">
                          {activeStrategy.targetLabel}（均分需求 {activeStrategy.requiredAvg}）
                        </div>
                        <div className="flex flex-wrap gap-1.5 text-xs">
                          {activeStrategy.recommendedCombo.map((c) => (
                            <span
                              key={c.skill}
                              className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-[var(--ink-primary)] font-mono font-medium"
                            >
                              {c.skill} {c.band} ({c.rawTarget})
                            </span>
                          ))}
                        </div>
                        <div className="text-[var(--ink-secondary)] leading-relaxed">
                          {activeStrategy.whyItWorks}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {guideStep === 2 && (
                  <div className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
                    {stageZeroGuide.pitfalls.map((p, i) => (
                      <div key={i} className="py-3.5 text-sm space-y-1.5">
                        <div className="font-semibold text-[var(--status-danger)] flex items-start gap-1.5">
                          <X className="w-4 h-4 stroke-[1.75] shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{p.badTitle}</span>
                        </div>
                        <div className="text-[var(--ink-secondary)] pl-5 leading-relaxed">{p.whyFail}</div>
                        <div className="text-[var(--ink-primary)] font-medium flex items-start gap-1.5">
                          <Check
                            className="w-4 h-4 stroke-[1.75] shrink-0 mt-0.5 text-[var(--status-success)]"
                            aria-hidden="true"
                          />
                          <span>{p.ourFix}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </LiquidMorphBox>

              <div className="flex flex-wrap justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={applying}
                  onClick={async () => {
                    setApplying(true);
                    try {
                      await onApplyCatProfile(buildDirectStartCatProfileV8());
                      onClose();
                    } finally {
                      setApplying(false);
                    }
                  }}
                  className="min-h-[44px] px-4 py-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] text-xs sm:text-sm font-medium transition"
                >
                  跳过测评，直接从基础层起步
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCatState(createInitialCatSession(undefined, activeDimensions));
                    setMode('cat_quiz');
                  }}
                  className="min-h-[44px] px-4 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs sm:text-sm font-medium transition"
                >
                  {pureEnglishMode ? '开始 3 分钟三项英语定级 →' : '开始 3 分钟四项水平测试 →'}
                </button>
              </div>
            </div>
          )}

          {mode === 'cat_quiz' && currentQuestion && (
            <CatPlacementRunner
              question={currentQuestion}
              catState={catState}
              activeDimensions={activeDimensions}
              onSubmitAnswer={handleAnswerEvaluated}
              feedback={lastFeedback}
              submitChoiceLabel="提交本题 →"
              disabled={Boolean(lastFeedback)}
            />
          )}

          {mode === 'result' && generatedProfile && (
            <div className="space-y-5">
              <div className="grid sm:grid-cols-2 gap-5 items-center">
                <RadarChartSvg
                  scores={generatedProfile.dimScores}
                  untestedDimensions={generatedProfile.untestedDimensions}
                />
                <div className="space-y-3">
                  <div className="text-lg font-semibold text-[var(--ink-primary)]">
                    {pureEnglishMode ? (
                      <>
                        当前综合等级：{' '}
                        <span className="text-[var(--brand-text)] font-mono">
                          CEFR {getCatProfileCefrLabel(generatedProfile, true)}
                        </span>
                      </>
                    ) : (
                      <>
                        综合估分：{' '}
                        <span className="text-[var(--brand-text)] font-mono">
                          {generatedProfile.estimatedBand}（CEFR{' '}
                          {getCatProfileCefrLabel(generatedProfile, false)}）
                        </span>
                      </>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {DIMENSIONS.map((dim) => {
                      const isUntested = Boolean(
                        generatedProfile.untestedDimensions?.includes(dim)
                      );
                      return (
                        <div
                          key={dim}
                          className="px-3 py-2 rounded-[10px] bg-[var(--surface-inset)] flex items-center justify-between gap-2"
                        >
                          <span
                            className="text-xs text-[var(--ink-secondary)] truncate"
                            title={DIMENSION_LABELS[dim]}
                          >
                            {DIMENSION_LABELS[dim]}
                          </span>
                          <span className="font-mono font-semibold text-[var(--ink-primary)] shrink-0">
                            {isUntested ? '未测' : cefrLevelToTier(generatedProfile.dimLevels[dim])}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <div className="text-xs text-[var(--ink-secondary)]">
                    优先补强维度：
                    <strong className="font-semibold text-[var(--ink-primary)]">
                      {DIMENSION_LABELS[generatedProfile.weakestDimension]}
                    </strong>
                  </div>
                  <div className="border-l-2 border-[var(--brand-primary)] pl-3.5 py-1 text-xs text-[var(--ink-secondary)] flex items-start gap-2 leading-relaxed">
                    <Target
                      className="w-4 h-4 stroke-[1.75] shrink-0 text-[var(--brand-text)] mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      已达标的{' '}
                      <strong className="font-semibold text-[var(--ink-primary)]">
                        {generatedProfile.exemptedAtomIds.length}
                      </strong>{' '}
                      项基础专项练习将自动标记为{' '}
                      <strong className="font-semibold text-[var(--ink-primary)]">测试已达标</strong>
                      （仍可随时手动重练，不占用「今天」学习计划）。
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex justify-end pt-2 border-t border-[var(--border-hairline)]">
                <button
                  type="button"
                  disabled={applying}
                  onClick={async () => {
                    setApplying(true);
                    try {
                      await onApplyCatProfile(generatedProfile);
                      onClose();
                    } finally {
                      setApplying(false);
                    }
                  }}
                  className="min-h-[44px] px-5 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] disabled:opacity-50 text-white font-medium text-xs sm:text-sm transition"
                >
                  保存测试结果并应用计划 →
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </FluidModalShell>
  );
};
