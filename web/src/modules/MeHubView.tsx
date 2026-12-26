import React, { Suspense, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { lazyWithRetry } from '../app/lazyWithRetry';
import {
  AlertCircle,
  BarChart3,
  Brain,
  Calendar,
  Flame,
  NotebookPen,
  Play,
  RotateCcw,
  Target,
} from 'lucide-react';
import type { DeckViewId, MeSectionId } from '../app/Router';
import { Tooltip } from '../components/Tooltip';
import { db, getRecentDayKeys, getStudyDayKey } from '../db/db';
import { CoachReviewPanel } from '../features/coach/CoachReviewPanel';
import type { UserProfileRecord } from '../types/pack';

const FsrsView = lazyWithRetry(() =>
  import('./FsrsView').then((m) => ({ default: m.FsrsView }))
);
const WritingRevisionDiffGroup = lazyWithRetry(() =>
  import('../features/writing/WritingRevisionDiffGroup').then((m) => ({
    default: m.WritingRevisionDiffGroup,
  }))
);

interface MeHubViewProps {
  section: MeSectionId;
  deckView?: DeckViewId;
  activeLessonId?: string;
  onSelectSection: (section: MeSectionId) => void;
  onChangeDeckView?: (view: DeckViewId) => void;
  onClearLessonFilter?: () => void;
  onBackToCourse?: () => void;
  onAdvanceFlow?: () => void;
  profile?: UserProfileRecord;
  streakDays: number;
  useSoftKeyboard: boolean;
  onTargetPresetChange: (preset: UserProfileRecord['targetPreset']) => void;
  onUpdateExamDate: (dateStr: string) => void;
  onOpenStageZero: (mode: 'guide' | 'cat_quiz') => void;
  onOpenCambridgeModal: () => void;
  onGoAiKeySettings: () => void;
  onPlanUpdated: () => void;
  onNotify: (msg: string) => void;
}

const PROFILE_TABS: Array<{
  id: MeSectionId;
  Icon: React.ComponentType<{ className?: string }>;
  label: string;
}> = [
  { id: 'overview', Icon: BarChart3, label: '学习概览与目标' },
  { id: 'mistakes', Icon: AlertCircle, label: '错题本' },
  { id: 'deck', Icon: Brain, label: '词库' },
];

const DIM_LABELS: Record<string, string> = {
  vocab: '核心词汇量',
  grammar: '句法与长难句',
  listening: '听力语音辨识',
  logic: '阅读逻辑定位',
};

const LEVEL_NAMES = ['未达 A2', 'CEFR A2', 'CEFR B1', 'CEFR B2', 'CEFR C1'];

export const MeHubView: React.FC<MeHubViewProps> = ({
  section,
  deckView = 'review',
  activeLessonId,
  onSelectSection,
  onChangeDeckView,
  onClearLessonFilter,
  onBackToCourse,
  onAdvanceFlow,
  profile,
  streakDays,
  useSoftKeyboard,
  onTargetPresetChange,
  onUpdateExamDate,
  onOpenStageZero,
  onOpenCambridgeModal,
  onGoAiKeySettings,
  onPlanUpdated,
  onNotify,
}) => {
  const [editingDate, setEditingDate] = useState(false);

  const recent28Keys = useMemo(() => getRecentDayKeys(28), []);
  const todayKey = getStudyDayKey();
  const activityRows = useLiveQuery(() => db.dailyActivity.toArray(), []) ?? [];
  const fsrsCount = useLiveQuery(() => db.fsrsCards.count(), []) ?? 0;
  const mistakeCount = useLiveQuery(() => db.mistakeLedger.count(), []) ?? 0;
  const lessonRows = useLiveQuery(() => db.lessonProgress.toArray(), []) ?? [];

  const activityMap = useMemo(() => {
    const m = new Map<string, { score: number; row: (typeof activityRows)[number] }>();
    for (const row of activityRows) {
      const score =
        (row.reviewsCount || 0) +
        (row.listeningCount || 0) +
        (row.readingCount || 0) * 3 +
        (row.outputCount || 0) * 10;
      m.set(row.dayKey, { score, row });
    }
    return m;
  }, [activityRows]);

  const totalStars = useMemo(
    () =>
      lessonRows
        .filter((r) => r.status === 'completed')
        .reduce((s, r) => s + (r.stars ?? 0), 0),
    [lessonRows]
  );

  return (
    <div className="space-y-6">
      {/* Pure Personal Learning Tabs (Only 3 High-Cohesion Views!) */}
      <div className="border-b border-slate-200 dark:border-slate-800 overflow-x-auto">
        <div className="flex items-center gap-1 min-w-max">
          {PROFILE_TABS.map((t) => {
            const active = section === t.id;
            const TabIcon = t.Icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onSelectSection(t.id)}
                className={`px-3.5 py-3 text-sm font-bold flex items-center gap-2 border-b-2 -mb-px transition whitespace-nowrap ${
                  active
                    ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <TabIcon className="w-4 h-4" />
                <span>{t.label}</span>
                {t.id === 'mistakes' && mistakeCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-mono">
                    {mistakeCount}
                  </span>
                )}
                {t.id === 'deck' && fsrsCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-mono">
                    {fsrsCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 1. OVERVIEW: Unified Target & Placement Card + 28d Heatmap + AI Learning Review */}
      {section === 'overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left: 28-Day Heatmap & Personal Milestones */}
            <div className="lg:col-span-7 p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-5 shadow-2xs">
              <div>
                <div className="text-base sm:text-lg font-extrabold inline-flex items-center gap-2">
                  <Flame className="w-5 h-5 text-amber-500" />
                  <span>
                    连续打卡 {streakDays} 天 · 累计 {totalStars} 颗课程星
                  </span>
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  词库卡组共 {fsrsCount} 张卡片 · 累计记录 {mistakeCount} 条错题样本
                </p>
              </div>

              <div className="space-y-2.5">
                <div className="text-xs sm:text-sm font-semibold text-slate-500 dark:text-slate-400">
                  近 28 天真实练习热力图（凌晨 04:00 换日，仅打开页面不计打卡）
                </div>
                <div className="grid grid-cols-7 gap-2">
                  {recent28Keys.map((dk) => {
                    const entry = activityMap.get(dk);
                    const score = entry?.score || 0;
                    const row = entry?.row;
                    const isToday = dk === todayKey;
                    let bgCls = 'bg-slate-100 dark:bg-slate-800/80 text-slate-400';
                    if (score >= 40) bgCls = 'bg-emerald-600 text-white';
                    else if (score >= 20) bgCls = 'bg-emerald-500/80 text-white';
                    else if (score >= 8) bgCls = 'bg-emerald-400/60';
                    else if (score > 0) bgCls = 'bg-emerald-300/40';
                    return (
                      <Tooltip
                        key={dk}
                        side="top"
                        content={
                          <div className="space-y-0.5">
                            <div className="font-bold">
                              {dk} {isToday ? '（今天）' : ''}
                            </div>
                            {row && score > 0 ? (
                              <div className="text-slate-200">
                                记忆复习 {row.reviewsCount || 0} 词 · 听力 {row.listeningCount || 0} 题 · 阅读{' '}
                                {row.readingCount || 0} 篇 · 说写输出 {row.outputCount || 0} 次
                              </div>
                            ) : (
                              <div className="text-slate-400">当日暂无有效训练记录</div>
                            )}
                          </div>
                        }
                      >
                        <div
                          className={`h-9 rounded-lg flex items-center justify-center text-xs font-mono cursor-default transition hover:scale-105 hover:ring-2 hover:ring-blue-400 ${bgCls} ${
                            isToday ? 'ring-2 ring-blue-500 font-extrabold' : ''
                          }`}
                        >
                          {dk.slice(5)}
                        </div>
                      </Tooltip>
                    );
                  })}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-2.5 text-xs sm:text-sm">
                <button
                  type="button"
                  onClick={onOpenCambridgeModal}
                  className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold inline-flex items-center gap-1.5 transition"
                >
                  <NotebookPen className="w-4 h-4" />
                  <span>录入限时模考错题</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectSection('mistakes')}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-500 font-bold inline-flex items-center gap-1.5 transition"
                >
                  <AlertCircle className="w-4 h-4 text-slate-500" />
                  <span>查看错题本 ({mistakeCount})</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectSection('deck')}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-500 font-bold inline-flex items-center gap-1.5 transition"
                >
                  <Brain className="w-4 h-4 text-slate-500" />
                  <span>打开词库 ({fsrsCount})</span>
                </button>
              </div>
            </div>

            {/* Right: Unified Exam Goal (Target Score + Exam Date) + 4D CEFR Placement */}
            <div className="lg:col-span-5 p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4 shadow-2xs">
              <div className="flex items-center justify-between gap-2">
                <div className="text-base sm:text-lg font-extrabold inline-flex items-center gap-2">
                  <Target className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  <span>备考目标与能力定级</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-blue-600/10 text-blue-600 dark:text-blue-400 text-xs font-bold">
                  当前 {profile?.roadmap?.estimatedBand || '未定级'}
                </span>
              </div>

              {/* Unified Target Score + Exam Date Controls */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 space-y-3 text-xs sm:text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-700 dark:text-slate-200">目标总分</span>
                  <div className="inline-flex rounded-lg bg-slate-200/70 dark:bg-slate-800 p-0.5 gap-0.5 text-xs">
                    {(['6.0', '6.5', '7.0+'] as const).map((b) => (
                      <button
                        key={b}
                        type="button"
                        onClick={() => onTargetPresetChange(b)}
                        className={`px-2.5 py-1 rounded-md font-bold transition ${
                          (profile?.targetPreset || '6.5') === b
                            ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs'
                            : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                        }`}
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-700 dark:text-slate-200">目标考试日</span>
                  {!editingDate ? (
                    <button
                      type="button"
                      onClick={() => setEditingDate(true)}
                      className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-semibold text-xs inline-flex items-center gap-1.5 hover:border-blue-500 transition"
                    >
                      <Calendar className="w-3.5 h-3.5 text-slate-500" />
                      <span>{profile?.examDate ? profile.examDate : '点击设定日期'}</span>
                    </button>
                  ) : (
                    <input
                      type="date"
                      defaultValue={profile?.examDate || ''}
                      onChange={(e) => {
                        if (e.target.value) onUpdateExamDate(e.target.value);
                        setEditingDate(false);
                      }}
                      onBlur={() => setEditingDate(false)}
                      className="px-2 py-0.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-xs"
                    />
                  )}
                </div>
              </div>

              {profile?.roadmap ? (
                <div className="space-y-3 text-xs sm:text-sm">
                  {(['vocab', 'grammar', 'listening', 'logic'] as const).map((dim) => {
                    const lv = profile.roadmap!.levels[dim] ?? 0;
                    const pct = profile.roadmap!.radarScores[dim] ?? 0;
                    const isWeakest = profile.roadmap!.weakestDimension === dim;
                    return (
                      <div key={dim} className="space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold">
                            {DIM_LABELS[dim]}
                            {isWeakest && (
                              <span className="ml-1.5 px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[11px]">
                                优先补强
                              </span>
                            )}
                          </span>
                          <span className="font-mono text-xs font-bold text-slate-600 dark:text-slate-300">
                            {LEVEL_NAMES[lv]} ({pct}/100)
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${isWeakest ? 'bg-amber-500' : 'bg-blue-600'}`}
                            style={{ width: `${Math.max(6, pct)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  尚未完成阶梯式摸底测评。花 3 分钟测出词汇、语法、听力、逻辑四维起点等级，系统将为你自动匹配起始阶段。
                </p>
              )}

              <div className="pt-1 flex flex-wrap gap-2 text-xs sm:text-sm">
                <button
                  type="button"
                  onClick={() => onOpenStageZero('cat_quiz')}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold inline-flex items-center gap-1.5 transition"
                >
                  {profile?.roadmap ? (
                    <RotateCcw className="w-3.5 h-3.5" />
                  ) : (
                    <Play className="w-3.5 h-3.5 fill-current" />
                  )}
                  <span>{profile?.roadmap ? '重新定级测评' : '开始 3 分钟定级'}</span>
                </button>
              </div>
            </div>
          </div>

          <CoachReviewPanel
            onPlanUpdated={onPlanUpdated}
            onGoAiKeySettings={onGoAiKeySettings}
            onNotify={onNotify}
          />
        </div>
      )}

      {/* 2. MISTAKE NOTEBOOK */}
      {section === 'mistakes' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              汇总所有课内与专项训练中的真实错题，也可一键录入线下纸笔/机考模考错题
            </p>
            <button
              type="button"
              onClick={onOpenCambridgeModal}
              className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0 transition"
            >
              <NotebookPen className="w-3.5 h-3.5" />
              <span>录入模考错题</span>
            </button>
          </div>
          <Suspense fallback={null}>
            <WritingRevisionDiffGroup />
          </Suspense>
          <Suspense
            fallback={<div className="p-8 text-center text-xs text-slate-400">正在加载错题本...</div>}
          >
            <FsrsView
              embeddedMode
              profile={profile}
              initialSubView="mistakes"
              useSoftKeyboard={useSoftKeyboard}
              onNotify={onNotify}
            />
          </Suspense>
        </div>
      )}

      {/* 3. UNIFIED VOCABULARY HUB (复习 / 全部词) */}
      {section === 'deck' && (
        <Suspense
          fallback={<div className="p-8 text-center text-xs text-slate-400">正在加载词库...</div>}
        >
          <FsrsView
            embeddedMode
            profile={profile}
            initialSubView={deckView}
            activeLessonId={activeLessonId}
            useSoftKeyboard={useSoftKeyboard}
            onDeckViewChange={onChangeDeckView}
            onClearLessonFilter={onClearLessonFilter}
            onBackToCourse={onBackToCourse}
            onAdvanceFlow={onAdvanceFlow}
            onNotify={onNotify}
          />
        </Suspense>
      )}
    </div>
  );
};
