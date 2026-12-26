import React, { useMemo, useState } from 'react';
import { playPronunciation } from '../engine/audioEngine';
import {
  advanceCatSession,
  buildZeroBaseDirectRoadmap,
  computeRoadmapFromCatAnswers,
  createInitialCatSession,
  DIMENSION_LABELS,
  evaluateCatQuestionInput,
  getCatSessionProgress,
  pickCurrentCatQuestion,
  prepareCatChoiceOptions,
  type CatSessionState,
} from '../engine/catPlacementEngine';
import { playKeyClick, playMilestoneChord, playSuccessDing } from '../engine/soundEffects';
import type {
  AssessmentDimension,
  CurriculumManifestV6,
  PersonalizedStudyRoadmap,
} from '../types/curriculum';

interface StageZeroAndCatModalProps {
  open: boolean;
  initialMode?: 'guide' | 'cat_quiz';
  curriculum: CurriculumManifestV6;
  onClose: () => void;
  onApplyRoadmap: (roadmap: PersonalizedStudyRoadmap) => Promise<void>;
}

const TIER_FRIENDLY_BADGES: Record<string, string> = {
  A2: '基础热身阶梯',
  B1: '核心实力阶梯',
  B2: '高分进阶阶梯',
  C1: '学术拔高阶梯',
};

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
            <circle
              cx={cx + a.dx * rMax * ratio}
              cy={cy + a.dy * rMax * ratio}
              r="4.5"
              className="fill-blue-600 dark:fill-blue-400"
            />
            <text
              x={a.lx}
              y={a.ly}
              textAnchor="middle"
              className="fill-slate-700 dark:fill-slate-200 text-[10px] font-bold"
            >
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
  curriculum,
  onClose,
  onApplyRoadmap,
}) => {
  const [mode, setMode] = useState<'guide' | 'cat_quiz' | 'result'>(initialMode);
  const [guideStep, setGuideStep] = useState<0 | 1 | 2 | 3>(0);
  const [targetBand, setTargetBand] = useState<'6.0' | '6.5' | '7.0' | '7.5'>('6.5');
  const [dailyMinutes, setDailyMinutes] = useState<30 | 60 | 90>(60);

  // CAT Quiz state
  const [catState, setCatState] = useState<CatSessionState>(() => createInitialCatSession());
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [typedSpell, setTypedSpell] = useState('');
  const [lastFeedback, setLastFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [generatedRoadmap, setGeneratedRoadmap] = useState<PersonalizedStudyRoadmap | null>(null);
  const [applying, setApplying] = useState(false);

  React.useEffect(() => {
    if (open) {
      setMode(initialMode);
      setGuideStep(0);
      setCatState(createInitialCatSession());
      setSelectedChoice(null);
      setTypedSpell('');
      setLastFeedback(null);
      setGeneratedRoadmap(null);
    }
  }, [open, initialMode]);

  const stageLabelMap = useMemo(() => {
    const out: Record<string, string> = {};
    for (const st of curriculum.stages) {
      out[st.stageId] = `${st.icon} ${st.badge}（${st.lessonCount}课）`;
    }
    return out;
  }, [curriculum.stages]);

  const currentQuestion = useMemo(
    () => pickCurrentCatQuestion(curriculum.placementBank, catState),
    [curriculum.placementBank, catState]
  );

  const preparedChoices = useMemo(
    () =>
      currentQuestion && currentQuestion.kind === 'choice'
        ? prepareCatChoiceOptions(currentQuestion, catState.sessionSeed)
        : null,
    [currentQuestion, catState.sessionSeed]
  );

  if (!open) return null;

  const catProgress = getCatSessionProgress(catState);
  const guide = curriculum.stageZeroGuide;
  const activeStrategy = guide.tianjiStrategies[targetBand] || guide.tianjiStrategies['6.5'];

  const handleStartDirectZeroBase = async () => {
    setApplying(true);
    try {
      const roadmap = buildZeroBaseDirectRoadmap({
        targetBand,
        dailyMinutes,
        stages: curriculum.stages,
        ledger: curriculum.studyHoursLedger,
      });
      playMilestoneChord();
      await onApplyRoadmap(roadmap);
      onClose();
    } finally {
      setApplying(false);
    }
  };

  const handleStartCatAssessment = () => {
    setCatState(createInitialCatSession());
    setSelectedChoice(null);
    setTypedSpell('');
    setLastFeedback(null);
    setMode('cat_quiz');
  };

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
    if (isCorrect) {
      playSuccessDing();
    } else {
      playKeyClick();
    }

    setLastFeedback({
      ok: isCorrect,
      msg: isCorrect
        ? '回答准确！难度阶梯自动上调 →'
        : isUnsure
          ? `已记录为不确定，自适应调回基础阶梯（关联课节 ${currentQuestion.diagnosticTag}）`
          : `本题未命中，系统已记录对应补强课 ${currentQuestion.diagnosticTag}`,
    });

    window.setTimeout(() => {
      const next = advanceCatSession(catState, currentQuestion, isCorrect, isUnsure);
      setCatState(next);
      setSelectedChoice(null);
      setTypedSpell('');
      setLastFeedback(null);
      if (next.finished) {
        const roadmap = computeRoadmapFromCatAnswers({
          answers: next.answers,
          targetBand,
          dailyMinutes,
          stages: curriculum.stages,
          ledger: curriculum.studyHoursLedger,
          lessonIndex: curriculum.lessonIndex,
        });
        playMilestoneChord();
        setGeneratedRoadmap(roadmap);
        setMode('result');
      }
    }, 650);
  };

  const handleConfirmCatRoadmap = async () => {
    if (!generatedRoadmap) return;
    setApplying(true);
    try {
      await onApplyRoadmap(generatedRoadmap);
      onClose();
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="w-full max-w-3xl rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden my-auto">
        {/* Modal Header */}
        <div className="px-5 sm:px-7 py-4 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold text-blue-600 dark:text-blue-400">
              {mode === 'guide'
                ? '📘 Stage 0 · 3 分钟看懂雅思作战地图'
                : mode === 'cat_quiz'
                  ? '🧭 纯本地自适应英语摸底定级（动态升降档）'
                  : '🎯 你的个人专属雅思六阶通关方案'}
            </div>
            <h2 className="text-base sm:text-lg font-extrabold mt-0.5">
              {mode === 'guide'
                ? ['一图看懂雅思规则与进位福利', '中国考生的「田忌赛马」拿分真相', '零基础三大致命弯路避坑指南', '六阶通关全景图与起点选择'][
                    guideStep
                  ]
                : mode === 'cat_quiz'
                  ? `第 ${catProgress.current} / ${catProgress.totalLabel} 题 · ${currentQuestion ? DIMENSION_LABELS[currentQuestion.dimension] : ''}`
                  : '能力画像已完成 · 智能免修跳级与每日配速'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white"
          >
            先逛逛 ✕
          </button>
        </div>

        {/* ==================== MODE 1: 4-CARD STAGE 0 GUIDE ==================== */}
        {mode === 'guide' && (
          <div className="p-5 sm:p-7 space-y-5 max-h-[78vh] overflow-y-auto">
            {/* Stepper Pills */}
            <div className="grid grid-cols-4 gap-1.5">
              {['1. 考什么 & 进位', '2. 田忌赛马算分', '3. 三大避坑指南', '4. 选起点开练'].map((lbl, idx) => (
                <button
                  key={lbl}
                  type="button"
                  onClick={() => setGuideStep(idx as 0 | 1 | 2 | 3)}
                  className={`py-2 px-2 rounded-xl text-[11px] sm:text-xs font-bold transition truncate ${
                    guideStep === idx
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>

            {guideStep === 0 && (
              <div className="space-y-4">
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  留学申请通常考 <strong>A 类（学术类 Academic）机考</strong>，总分 0~9 分（取听说读写四科平均分）。先摸清下面四块拼图，陌生感立刻消失一半：
                </p>
                <div className="grid sm:grid-cols-2 gap-3">
                  {guide.examFormatCards.map((c) => (
                    <div
                      key={c.skill}
                      className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-extrabold">{c.skill}</span>
                        <span className="px-2 py-0.5 rounded-lg bg-blue-600/10 text-blue-600 dark:text-blue-400 text-[11px] font-bold">
                          {c.questions}
                        </span>
                      </div>
                      <div className="text-[11px] font-semibold text-slate-500">⏱️ {c.duration}</div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{c.coreRule}</p>
                    </div>
                  ))}
                </div>
                <div className="p-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 space-y-2">
                  <div className="text-xs font-extrabold text-emerald-700 dark:text-emerald-400">
                    🎁 新手必知：雅思 0.25 / 0.75「四舍五入进位福利」
                  </div>
                  <div className="grid sm:grid-cols-3 gap-2">
                    {guide.roundingRules.map((r) => (
                      <div
                        key={r.avgRange}
                        className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-emerald-500/20 text-xs space-y-0.5"
                      >
                        <div className="font-mono font-bold text-slate-700 dark:text-slate-200">
                          均分 {r.avgRange} ➔ <span className="text-emerald-600 dark:text-emerald-400 text-sm">{r.finalBand}</span>
                        </div>
                        <div className="text-[11px] text-slate-500">{r.tip}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {guideStep === 1 && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                    点击切换你的目标总分，查看最省力的四科小分拆解：
                  </span>
                  <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 gap-1">
                    {(['6.0', '6.5', '7.0', '7.5'] as const).map((b) => (
                      <button
                        key={b}
                        type="button"
                        onClick={() => setTargetBand(b)}
                        className={`px-3 py-1 rounded-lg text-xs font-extrabold transition ${
                          targetBand === b
                            ? 'bg-blue-600 text-white shadow-2xs'
                            : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {b} 分
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-2xl border border-blue-500/30 bg-blue-600/5 space-y-3">
                  <div>
                    <div className="text-sm font-extrabold text-blue-700 dark:text-blue-300">
                      {activeStrategy.targetLabel}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">{activeStrategy.requiredAvg}</div>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    {activeStrategy.recommendedCombo.map((item) => (
                      <div
                        key={item.skill}
                        className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{item.skill}</span>
                          <span className="px-2.5 py-0.5 rounded-full bg-blue-600 text-white font-mono text-xs font-extrabold">
                            {item.band}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                          {item.rawTarget}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
                    💡 <strong>策略点睛：</strong>
                    {activeStrategy.whyItWorks}
                  </div>
                </div>
              </div>
            )}

            {guideStep === 2 && (
              <div className="space-y-3">
                {guide.pitfalls.map((p) => (
                  <div
                    key={p.badTitle}
                    className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 space-y-2"
                  >
                    <div className="text-xs sm:text-sm font-extrabold text-rose-600 dark:text-rose-400">
                      {p.badTitle}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      <strong>为什么必败：</strong>
                      {p.whyFail}
                    </p>
                    <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-800 dark:text-emerald-300 font-medium leading-relaxed">
                      {p.ourFix}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {guideStep === 3 && (
              <div className="space-y-4">
                <div className="p-3.5 rounded-2xl border border-blue-500/25 bg-blue-600/5 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                  📊 <strong>真实 180 小时科学学时账本（告别速成幻觉）：</strong>
                  共 <strong>60 节全题型互动正课（~31h）</strong> + <strong>三星绑定专项刻意训练（~100h：词库 · 同义快反 · 百句长难句 · 四科靶场）</strong> + <strong>遗忘曲线滚动复习与模考错题回流（~49h）</strong>。
                </div>

                <div className="grid sm:grid-cols-3 gap-2">
                  {curriculum.stages.map((st) => (
                    <div
                      key={st.stageId}
                      className="p-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-1"
                    >
                      <div className="text-[11px] font-extrabold text-blue-600 dark:text-blue-400">
                        {st.icon} {st.badge}
                      </div>
                      <div className="text-xs font-bold leading-snug">{st.title}</div>
                      <div className="text-[11px] text-slate-400">{st.recommendedPeriod}</div>
                    </div>
                  ))}
                </div>

                {/* Target Band + Daily Time Budget Selector (Zero <select>!) */}
                <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-[11px] font-bold text-slate-500">你的目标总分</div>
                    <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 gap-1">
                      {(['6.0', '6.5', '7.0', '7.5'] as const).map((b) => (
                        <button
                          key={b}
                          type="button"
                          onClick={() => setTargetBand(b)}
                          className={`px-3 py-1 rounded-lg text-xs font-bold ${
                            targetBand === b ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {b}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-[11px] font-bold text-slate-500">每天可投入学习时长</div>
                    <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 gap-1">
                      {([60, 90, 120] as const).map((mins) => (
                        <button
                          key={mins}
                          type="button"
                          onClick={() => setDailyMinutes(mins as 30 | 60 | 90)}
                          className={`px-3 py-1 rounded-lg text-xs font-bold ${
                            dailyMinutes === mins ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {mins} 分钟/天
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Stress-Free Dual Routing CTA */}
                <div className="grid sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    disabled={applying}
                    onClick={() => void handleStartDirectZeroBase()}
                    className="p-4 rounded-2xl border-2 border-emerald-500/50 hover:border-emerald-500 bg-emerald-500/8 text-left space-y-1.5 transition group"
                  >
                    <div className="text-sm font-extrabold text-emerald-700 dark:text-emerald-300 flex items-center justify-between">
                      <span>🌱 我是零基础 / 很久没碰英语</span>
                      <span className="group-hover:translate-x-0.5 transition">→</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      <strong>免测试零压力！</strong>直接从第一阶 L1.1「看穿句子主谓宾 & 切音节认词」手把手带你起步。
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={handleStartCatAssessment}
                    className="p-4 rounded-2xl border-2 border-blue-600/60 hover:border-blue-600 bg-blue-600/8 text-left space-y-1.5 transition group"
                  >
                    <div className="text-sm font-extrabold text-blue-700 dark:text-blue-300 flex items-center justify-between">
                      <span>🧭 我有一点四六级底子（3分钟摸底）</span>
                      <span className="group-hover:translate-x-0.5 transition">→</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      <strong>12~16 道自适应微题</strong>测出四维能力雷达，<strong>智能免修跳过</strong>已掌握阶段并定制每日补强权重。
                    </p>
                  </button>
                </div>
              </div>
            )}

            {/* Footer Next/Prev */}
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <button
                type="button"
                disabled={guideStep === 0}
                onClick={() => setGuideStep((s) => Math.max(0, s - 1) as 0 | 1 | 2 | 3)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold disabled:opacity-35"
              >
                ← 上一页
              </button>
              {guideStep < 3 ? (
                <button
                  type="button"
                  onClick={() => setGuideStep((s) => Math.min(3, s + 1) as 0 | 1 | 2 | 3)}
                  className="px-5 py-2 rounded-xl bg-blue-600 text-white text-xs font-extrabold shadow-xs"
                >
                  下一页 ({guideStep + 1}/4) →
                </button>
              ) : (
                <span className="text-xs text-slate-400">👆 请在上方选择最适合你的起点通道</span>
              )}
            </div>
          </div>
        )}

        {/* ==================== MODE 2: PURE-LOCAL CAT ADAPTIVE QUIZ ==================== */}
        {mode === 'cat_quiz' && currentQuestion && (
          <div data-no-lookup="true" className="p-5 sm:p-7 space-y-5">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-blue-600/10 text-blue-600 dark:text-blue-400 font-bold">
                    维度 {catProgress.dimNumber}/{catProgress.dimTotal} · {DIMENSION_LABELS[currentQuestion.dimension]}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono font-bold">
                    进度 {catProgress.current} / {catProgress.totalLabel} 题
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold">
                    {TIER_FRIENDLY_BADGES[currentQuestion.tier]}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMode('guide')}
                  className="text-slate-400 hover:text-slate-600 font-semibold"
                >
                  返回导览
                </button>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-blue-600 transition-all duration-300"
                  style={{ width: `${catProgress.percent}%` }}
                />
              </div>
            </div>

            <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950 space-y-3">
              <div className="text-sm sm:text-base font-extrabold leading-relaxed">{currentQuestion.prompt}</div>

              {currentQuestion.subText && (
                <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-xs sm:text-sm font-serif whitespace-pre-line leading-relaxed text-slate-700 dark:text-slate-200">
                  {currentQuestion.subText}
                </div>
              )}

              {currentQuestion.speakText && (
                <button
                  type="button"
                  onClick={() =>
                    playPronunciation({
                      text: currentQuestion.speakText || '',
                      rate: 1.0,
                      accent: 'en-GB',
                    })
                  }
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-extrabold inline-flex items-center gap-2 shadow-xs"
                >
                  🔊 点击播放原音（可重听）
                </button>
              )}

              {currentQuestion.kind === 'choice' && preparedChoices && (
                <div className="space-y-2 pt-1">
                  {preparedChoices.displayOptions.map((opt, idx) => {
                    const isUnsureOpt = idx === preparedChoices.unsureDisplayIndex;
                    return (
                      <button
                        key={`${currentQuestion.questionId}_opt_${idx}`}
                        type="button"
                        disabled={Boolean(lastFeedback)}
                        onClick={() => setSelectedChoice(idx)}
                        className={`w-full p-3.5 rounded-xl border text-left text-xs sm:text-sm font-medium transition ${
                          selectedChoice === idx
                            ? 'border-blue-600 bg-blue-600/10 text-blue-700 dark:text-blue-300 font-bold'
                            : isUnsureOpt
                              ? 'border-dashed border-slate-300 dark:border-slate-700 bg-slate-100/70 dark:bg-slate-900/60 text-slate-500'
                              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                        }`}
                      >
                        <span className="font-mono mr-2 opacity-60">
                          {isUnsureOpt ? '?' : `${String.fromCharCode(65 + idx)}.`}
                        </span>
                        {opt}
                      </button>
                    );
                  })}
                </div>
              )}

              {currentQuestion.kind === 'audio_spell' && (
                <div className="pt-1 space-y-2">
                  <input
                    type="text"
                    value={typedSpell}
                    disabled={Boolean(lastFeedback)}
                    onChange={(e) => setTypedSpell(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !lastFeedback) {
                        handleSubmitCatAnswer();
                      }
                    }}
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    placeholder="听音输入英文单词拼写（回车提交）..."
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm focus:outline-none focus:border-blue-600"
                  />
                </div>
              )}
            </div>

            {lastFeedback && (
              <div
                className={`p-3.5 rounded-2xl text-xs font-bold ${
                  lastFeedback.ok
                    ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                    : 'bg-amber-500/12 text-amber-800 dark:text-amber-200 border border-amber-500/30'
                }`}
              >
                {lastFeedback.ok ? '✅ ' : '💡 '}
                {lastFeedback.msg}
              </div>
            )}

            <div className="flex items-center justify-between">
              {currentQuestion.kind === 'audio_spell' ? (
                <button
                  type="button"
                  disabled={Boolean(lastFeedback)}
                  onClick={() => handleSubmitCatAnswer(true)}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  没听清 / 留空跳过
                </button>
              ) : (
                <span className="text-[11px] text-slate-400">拿不准请选「不确定 / 没听清」，勿盲猜</span>
              )}

              <button
                type="button"
                disabled={
                  Boolean(lastFeedback) ||
                  (currentQuestion.kind === 'choice' && selectedChoice === null)
                }
                onClick={() => handleSubmitCatAnswer(false)}
                className="px-6 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-extrabold disabled:opacity-40 shadow-xs"
              >
                确认提交 →
              </button>
            </div>
          </div>
        )}

        {/* ==================== MODE 3: 4D RADAR & PERSONALIZED ROADMAP ==================== */}
        {mode === 'result' && generatedRoadmap && (
          <div className="p-5 sm:p-7 space-y-5 max-h-[80vh] overflow-y-auto">
            <div className="grid sm:grid-cols-2 gap-4 items-center">
              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                <RadarChartSvg scores={generatedRoadmap.radarScores} />
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-4 rounded-2xl border border-blue-500/30 bg-blue-600/8 space-y-1.5">
                  <div className="text-[11px] font-bold text-blue-600 dark:text-blue-400">当前综合估算起点</div>
                  <div className="text-xl font-extrabold">
                    雅思 {generatedRoadmap.estimatedBand} 分档 ➔ 目标 {generatedRoadmap.targetBand} 分
                  </div>
                  <div className="text-slate-600 dark:text-slate-300 leading-relaxed">
                    按每天 <strong>{generatedRoadmap.dailyMinutes} 分钟</strong> 推进，预计{' '}
                    <strong className="text-blue-600 dark:text-blue-400">
                      {generatedRoadmap.estimatedWeeksToComplete} 周
                    </strong>{' '}
                    完成核心主线进入全真模考。
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 space-y-1.5">
                  <div className="font-extrabold text-slate-800 dark:text-slate-100">
                    🚀 推荐上车起点：{stageLabelMap[generatedRoadmap.entryStageId] || generatedRoadmap.entryStageId}
                  </div>
                  {generatedRoadmap.pendingExemptStageIds.length > 0 ? (
                    <p className="text-amber-700 dark:text-amber-300 leading-relaxed">
                      ⏳ 已获得{' '}
                      <strong>{generatedRoadmap.pendingExemptStageIds.length} 个基础阶段待确认免修资格</strong>
                      ：今日清单将优先派发「免修验证小测（正确率 ≥ 80% 即可正式跳过）」，确保语法与听写地基零盲区。
                    </p>
                  ) : (
                    <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                      从第一阶 L1.1 稳扎稳打起步，先把语音连读、音节拆词与简单句主谓宾打牢。
                    </p>
                  )}
                </div>

                <div className="p-3.5 rounded-2xl border border-amber-500/30 bg-amber-500/8 space-y-1">
                  <div className="font-extrabold text-amber-800 dark:text-amber-300">
                    🎯 每日偏科补丁重点：{DIMENSION_LABELS[generatedRoadmap.weakestDimension]}
                  </div>
                  {generatedRoadmap.highlightedLessonIds.length > 0 && (
                    <div className="text-slate-600 dark:text-slate-300">
                      优先标记攻克课节：{' '}
                      <span className="font-mono font-bold">
                        {generatedRoadmap.highlightedLessonIds.join(' · ')}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={handleStartCatAssessment}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold"
              >
                重新测评
              </button>
              <button
                type="button"
                disabled={applying}
                onClick={() => void handleConfirmCatRoadmap()}
                className="px-6 py-2.5 rounded-xl bg-blue-600 text-white text-xs sm:text-sm font-extrabold shadow-md"
              >
                🎉 应用专属定制方案 · 开始学习 →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
