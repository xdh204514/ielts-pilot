import React, { useEffect, useMemo, useState } from 'react';
import { playPronunciation } from '../engine/audioEngine';
import {
  advanceCatSession,
  buildDirectStartCatProfileV8,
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
} from '../engine/catPlacementEngine';
import { loadV8CatPlacement, loadV8IeltsGuides } from '../db/db';
import { playKeyClick, playMilestoneChord, playSuccessDing } from '../engine/soundEffects';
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

const RadarChartSvg: React.FC<{ scores: Record<AssessmentDimension, number> }> = ({ scores }) => {
  const cx = 130;
  const cy = 120;
  const rMax = 76;
  const axes: Array<{ key: AssessmentDimension; label: string; dx: number; dy: number; lx: number; ly: number }> = [
    { key: 'vocab', label: '词汇辨识', dx: 0, dy: -1, lx: 130, ly: 24 },
    { key: 'grammar', label: '长难句拆解', dx: 1, dy: 0, lx: 235, ly: 124 },
    { key: 'logic', label: '阅读写作逻辑', dx: 0, dy: 1, lx: 130, ly: 222 },
    { key: 'listening', label: '听力拼写', dx: -1, dy: 0, lx: 25, ly: 124 },
  ];
  const polyPoints = axes
    .map((a) => {
      const ratio = Math.max(0.15, Math.min(1, (scores[a.key] || 30) / 100));
      return `${cx + a.dx * rMax * ratio},${cy + a.dy * rMax * ratio}`;
    })
    .join(' ');

  return (
    <svg viewBox="0 0 260 238" className="w-full max-w-[270px] mx-auto select-none">
      {[0.33, 0.66, 1].map((ring) => (
        <polygon
          key={ring}
          points={axes.map((a) => `${cx + a.dx * rMax * ring},${cy + a.dy * rMax * ring}`).join(' ')}
          fill="none"
          stroke="currentColor"
          className="text-slate-200 dark:text-slate-700"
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
          className="text-slate-200 dark:text-slate-700"
          strokeWidth="1"
        />
      ))}
      <polygon
        points={polyPoints}
        className="fill-blue-600/20 stroke-blue-600 dark:fill-blue-400/25 dark:stroke-blue-400"
        strokeWidth="2.5"
      />
      {axes.map((a) => {
        const val = scores[a.key] || 30;
        const ratio = Math.max(0.15, Math.min(1, val / 100));
        return (
          <g key={a.key}>
            <circle cx={cx + a.dx * rMax * ratio} cy={cy + a.dy * rMax * ratio} r="4.5" className="fill-blue-600 dark:fill-blue-400" />
            <text x={a.lx} y={a.ly} textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[10px] font-bold">
              {a.label} {val}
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
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [typedSpell, setTypedSpell] = useState('');
  const [lastFeedback, setLastFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [generatedProfile, setGeneratedProfile] = useState<CatProfileV8 | null>(null);
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    if (!open) return;
    setMode(initialMode);
    setGuideStep(0);
    setCatState(createInitialCatSession(undefined, activeDimensions));
    setSelectedChoice(null);
    setTypedSpell('');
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
    };
  }, [open, initialMode, activeDimensions]);

  const currentQuestion = useMemo(
    () =>
      placementBank.length > 0
        ? pickCurrentCatQuestion(placementBank, catState, activeDimensions)
        : null,
    [placementBank, catState, activeDimensions]
  );

  const preparedChoices = useMemo(
    () =>
      currentQuestion && currentQuestion.kind === 'choice'
        ? prepareCatChoiceOptions(currentQuestion, catState.sessionSeed)
        : null,
    [currentQuestion, catState.sessionSeed]
  );

  if (!open) return null;

  const catProgress = getCatSessionProgress(catState, activeDimensions);
  const activeStrategy = stageZeroGuide?.tianjiStrategies[targetBand];

  const handleSubmitCatAnswer = (isUnsureClick = false) => {
    if (!currentQuestion) return;
    const { isCorrect, isUnsure } = evaluateCatQuestionInput(
      currentQuestion,
      {
        selectedIndex: selectedChoice ?? undefined,
        typedText: typedSpell,
        isUnsureClick,
      },
      catState.sessionSeed
    );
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

    window.setTimeout(() => {
      const next = advanceCatSession(
        catState,
        currentQuestion,
        isCorrect,
        isUnsure,
        activeDimensions
      );
      setCatState(next);
      setSelectedChoice(null);
      setTypedSpell('');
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
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="w-full max-w-3xl rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden my-auto">
        <div className="px-5 sm:px-7 py-4 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold text-blue-600 dark:text-blue-400">
              {mode === 'guide'
                ? '📖 雅思算分与田忌赛马配分指南'
                : mode === 'cat_quiz'
                  ? pureEnglishMode
                    ? `🧭 三项英语定级 · 第 ${catProgress.current} / ${catProgress.totalLabel} 题`
                    : `🧭 四项水平测试 · 第 ${catProgress.current} / ${catProgress.totalLabel} 题`
                  : pureEnglishMode
                    ? '🎯 三项英语定级结果与学习建议'
                    : '🎯 四项水平测试结果与学习建议'}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-200/70 dark:bg-slate-800 flex items-center justify-center font-bold text-xs"
          >
            ✕
          </button>
        </div>

        <div className="p-5 sm:p-7 space-y-5 max-h-[78vh] overflow-y-auto text-xs sm:text-sm">
          {mode === 'guide' && stageZeroGuide && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5 text-xs">
                {(['四科题型与时间', '0.25 进位与提分策略', '常见丢分点'] as const).map((lbl, idx) => (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() => setGuideStep(idx as 0 | 1 | 2)}
                    className={`px-3 py-1.5 rounded-xl font-bold ${
                      guideStep === idx
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              {guideStep === 0 && (
                <div className="grid sm:grid-cols-2 gap-3">
                  {stageZeroGuide.examFormatCards.map((c) => (
                    <div
                      key={c.skill}
                      className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 space-y-1"
                    >
                      <div className="font-extrabold">{c.skill} · {c.duration}</div>
                      <div className="text-xs text-slate-500">{c.questions}</div>
                      <div className="text-xs text-slate-700 dark:text-slate-200 pt-1">{c.coreRule}</div>
                    </div>
                  ))}
                </div>
              )}

              {guideStep === 1 && (
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    {stageZeroGuide.roundingRules.map((r) => (
                      <div key={r.avgRange} className="px-3 py-2 rounded-xl bg-blue-600/8 border border-blue-500/20 text-xs">
                        <strong className="font-mono">{r.avgRange} → {r.finalBand}</strong>：{r.tip}
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs">选择目标分数：</span>
                    {(['6.0', '6.5', '7.0', '7.5'] as const).map((b) => (
                      <button
                        key={b}
                        type="button"
                        onClick={() => setTargetBand(b)}
                        className={`px-3 py-1 rounded-lg font-mono font-bold text-xs ${
                          targetBand === b ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800'
                        }`}
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                  {activeStrategy && (
                    <div className="p-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/8 space-y-2 text-xs">
                      <div className="font-extrabold text-emerald-800 dark:text-emerald-200">
                        {activeStrategy.targetLabel}（均分需求 {activeStrategy.requiredAvg}）
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {activeStrategy.recommendedCombo.map((c) => (
                          <span
                            key={c.skill}
                            className="px-2.5 py-1 rounded-lg bg-white/80 dark:bg-slate-900 border border-emerald-500/20 font-mono"
                          >
                            {c.skill} {c.band} ({c.rawTarget})
                          </span>
                        ))}
                      </div>
                      <div className="text-slate-600 dark:text-slate-300">{activeStrategy.whyItWorks}</div>
                    </div>
                  )}
                </div>
              )}

              {guideStep === 2 && (
                <div className="space-y-2">
                  {stageZeroGuide.pitfalls.map((p, i) => (
                    <div key={i} className="p-3.5 rounded-xl bg-rose-500/6 border border-rose-500/20 text-xs space-y-1">
                      <div className="font-bold text-rose-700 dark:text-rose-300">❌ {p.badTitle}</div>
                      <div className="text-slate-600 dark:text-slate-300">{p.whyFail}</div>
                      <div className="text-slate-700 dark:text-slate-200 font-semibold">✅ {p.ourFix}</div>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap justify-end gap-2 pt-2">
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
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold"
                >
                  跳过测评，直接从基础层起步
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCatState(createInitialCatSession(undefined, activeDimensions));
                    setMode('cat_quiz');
                  }}
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-extrabold"
                >
                  开始 3 分钟四项水平测试 →
                </button>
              </div>
            </div>
          )}

          {mode === 'cat_quiz' && currentQuestion && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>
                    维度 {catProgress.dimNumber}/{catProgress.dimTotal}：{DIMENSION_LABELS[currentQuestion.dimension]}
                  </span>
                  <span className="font-mono font-bold">
                    {catProgress.current} / {catProgress.totalLabel}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full bg-blue-600 transition-all" style={{ width: `${catProgress.percent}%` }} />
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-base font-extrabold">{currentQuestion.prompt}</div>
                {currentQuestion.subText && (
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-serif text-sm">
                    {currentQuestion.subText}
                  </div>
                )}
                {currentQuestion.speakText && (
                  <button
                    type="button"
                    onClick={() => playPronunciation({ text: currentQuestion.speakText!, rate: 0.95, accent: 'en-GB' })}
                    className="px-3.5 py-2 rounded-xl bg-blue-600/10 text-blue-700 dark:text-blue-300 text-xs font-bold"
                  >
                    🔊 播放本题原音
                  </button>
                )}
              </div>

              {currentQuestion.kind === 'choice' && preparedChoices ? (
                <div className="space-y-2">
                  {preparedChoices.displayOptions.map((opt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedChoice(idx)}
                      className={`w-full p-3.5 rounded-xl border text-left transition ${
                        selectedChoice === idx
                          ? 'border-blue-600 bg-blue-600/10 font-bold'
                          : 'border-slate-200 dark:border-slate-800 hover:border-blue-400'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      disabled={selectedChoice === null}
                      onClick={() => handleSubmitCatAnswer(false)}
                      className="px-5 py-2.5 rounded-xl bg-blue-600 text-white font-extrabold text-xs disabled:opacity-40"
                    >
                      提交本题 →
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
                      if (e.key === 'Enter' && typedSpell.trim()) handleSubmitCatAnswer(false);
                    }}
                    placeholder="听音输入拼写（回车提交）..."
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => handleSubmitCatAnswer(true)}
                      className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold"
                    >
                      不确定 / 没听清
                    </button>
                    <button
                      type="button"
                      disabled={!typedSpell.trim()}
                      onClick={() => handleSubmitCatAnswer(false)}
                      className="px-5 py-2 rounded-xl bg-blue-600 text-white text-xs font-extrabold disabled:opacity-40"
                    >
                      提交拼写 →
                    </button>
                  </div>
                </div>
              )}

              {lastFeedback && (
                <div
                  className={`p-3 rounded-xl text-xs font-bold ${
                    lastFeedback.ok
                      ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                      : 'bg-amber-500/12 text-amber-800 dark:text-amber-300'
                  }`}
                >
                  {lastFeedback.msg}
                </div>
              )}
            </div>
          )}

          {mode === 'result' && generatedProfile && (
            <div className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4 items-center">
                <RadarChartSvg scores={generatedProfile.dimScores} />
                <div className="space-y-2.5">
                  <div className="text-lg font-extrabold">
                    {pureEnglishMode ? (
                      <>
                        当前综合等级：
                        <span className="text-blue-600 font-mono">
                          CEFR {getCatProfileCefrLabel(generatedProfile, true)}
                        </span>
                      </>
                    ) : (
                      <>
                        综合估分：
                        <span className="text-blue-600 font-mono">{generatedProfile.estimatedBand}</span>
                      </>
                    )}
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300">
                    优先补强维度：<strong>{DIMENSION_LABELS[generatedProfile.weakestDimension]}</strong>
                  </div>
                  <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/25 text-xs text-indigo-800 dark:text-indigo-200">
                    🎯 已达标的 <strong>{generatedProfile.exemptedAtomIds.length}</strong> 项基础专项练习将自动标记为{' '}
                    <strong>测试已达标</strong>（仍可随时手动重练，不占用「今天」学习计划）。
                  </div>
                </div>
              </div>
              <div className="flex justify-end">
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
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs"
                >
                  保存测试结果并应用计划 →
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
