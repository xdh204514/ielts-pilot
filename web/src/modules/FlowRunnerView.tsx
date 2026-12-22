import React from 'react';
import type { PlaylistStep, StudyPlanRecord } from '../types/pack';

interface FlowRunnerViewProps {
  plan: StudyPlanRecord | null;
  corpusCounts: { listening: number; reading: number; writing: number; speaking: number; fsrsTotal: number };
  onStartStep: (step: PlaylistStep, stepIndex: number) => void;
  onRefreshL0Plan: () => void;
  onGoSync: () => void;
}

const SOURCE_LABELS: Record<StudyPlanRecord['source'], string> = {
  L0_LOCAL: '⚙️ L0 本地确定性引擎 (零配置保底)',
  L1_API: '✨ L1 个人模型 API 深度定制',
  L1_CLIPBOARD: '📋 网页免费 AI 复盘回填 (经 jsonrepair 校验)',
};

export const FlowRunnerView: React.FC<FlowRunnerViewProps> = ({
  plan,
  corpusCounts,
  onStartStep,
  onRefreshL0Plan,
  onGoSync,
}) => {
  if (!plan) {
    return (
      <div className="p-8 text-center text-sm text-slate-500">正在按本地 04:00 切日规则计算今日四科心流课表...</div>
    );
  }

  const totalMinutes = plan.playlist.reduce((acc, s) => acc + s.estimatedMinutes, 0);

  return (
    <div className="space-y-4">
      {/* Coach Card & Anti-Avalanche Guardrail */}
      <div className="rounded-2xl border-2 border-blue-600/80 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-blue-600 text-white font-bold">
              课表 v{plan.version} · {SOURCE_LABELS[plan.source]}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold">
              🛡️ 防雪崩护栏：到期旧卡锁定 {plan.dueLockedCount} 张 | 今日新卡配额 {plan.newCardsQuota}/10
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onRefreshL0Plan}
              className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 font-medium"
            >
              🔄 重算课表
            </button>
            <button type="button" onClick={onGoSync} className="text-blue-600 dark:text-blue-400 font-semibold">
              AI 复盘 / 导题包 →
            </button>
          </div>
        </div>

        <div className="text-sm sm:text-base font-bold leading-snug">{plan.headline}</div>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{plan.summary}</p>
      </div>

      {/* 4-Skill Playlist Cards */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm sm:text-base font-bold">▶️ 今日 {totalMinutes} 分钟四科全闭环训练流</h2>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              内置题库已就绪：听力 {corpusCounts.listening} 词 · 阅读 TFNG {corpusCounts.reading} 篇 · 写作{' '}
              {corpusCounts.writing} 套 · 口语串题 {corpusCounts.speaking} 组 · 记忆库 {corpusCounts.fsrsTotal} 张
            </div>
          </div>
          {plan.playlist[0] && (
            <button
              type="button"
              onClick={() => onStartStep(plan.playlist[0], 0)}
              className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold shadow-xs transition"
            >
              ▶️ 一键开启今日第 1 节
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {plan.playlist.map((step, idx) => (
            <button
              key={step.stepId}
              type="button"
              onClick={() => onStartStep(step, idx)}
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 hover:border-blue-500 text-left space-y-1.5 transition group"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-500 dark:text-slate-400">{step.badge}</span>
                <span className="px-2 py-0.5 rounded-full bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono">
                  约 {step.estimatedMinutes} 分钟
                </span>
              </div>
              <div className="text-xs sm:text-sm font-bold group-hover:text-blue-600 dark:group-hover:text-blue-400 transition">
                {idx + 1}. {step.title}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{step.description}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
