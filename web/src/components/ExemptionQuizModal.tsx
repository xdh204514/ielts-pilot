import React, { useEffect, useMemo, useState } from 'react';
import { applyRoadmapAndExemptions, loadStagePackV6 } from '../db/db';
import {
  applyExemptionQuizOutcome,
  buildExemptionQuizItems,
  type ExemptionQuizQuestionItem,
} from '../engine/catPlacementEngine';
import { playErrorThud, playMilestoneChord } from '../engine/soundEffects';
import { ScaffoldedDrillRenderer } from '../features/lesson/drills/registry';
import { isDrillSolved } from '../features/lesson/grading';
import type {
  CurriculumManifestV6,
  DrillResult,
  PersonalizedStudyRoadmap,
  StageId,
} from '../types/curriculum';

interface ExemptionQuizModalProps {
  open: boolean;
  stageId: StageId | null;
  curriculum: CurriculumManifestV6;
  roadmap: PersonalizedStudyRoadmap;
  onClose: () => void;
  onRoadmapUpdated: (updated: PersonalizedStudyRoadmap, passed: boolean, ratio: number) => void;
}

export const ExemptionQuizModal: React.FC<ExemptionQuizModalProps> = ({
  open,
  stageId,
  curriculum,
  roadmap,
  onClose,
  onRoadmapUpdated,
}) => {
  const [items, setItems] = useState<ExemptionQuizQuestionItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Record<string, DrillResult>>({});
  const [settled, setSettled] = useState<{ passed: boolean; ratio: number } | null>(null);

  useEffect(() => {
    if (!open || !stageId) return;
    let mounted = true;
    setLoading(true);
    setResults({});
    setSettled(null);
    void loadStagePackV6(stageId)
      .then((pack) => {
        if (!mounted) return;
        const sampled = buildExemptionQuizItems(
          pack,
          `${roadmap.assessedAt}:exempt:${stageId}`
        );
        setItems(sampled);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [open, stageId, roadmap.assessedAt]);

  const stageMeta = useMemo(
    () => curriculum.stages.find((s) => s.stageId === stageId),
    [curriculum.stages, stageId]
  );

  if (!open || !stageId) return null;

  const answeredCount = items.filter((it) => {
    const r = results[`${it.lessonId}_${it.drillIndex}`];
    return r && (r.correct || r.revealed || r.skipped !== undefined || r.attempts >= 1);
  }).length;

  const correctCount = items.filter((it) => {
    const r = results[`${it.lessonId}_${it.drillIndex}`];
    return r ? isDrillSolved(it.drill, r) : false;
  }).length;

  const handleSubmitVerification = async () => {
    if (items.length === 0) return;
    const outcome = applyExemptionQuizOutcome({
      roadmap,
      stageId,
      correctCount,
      totalCount: items.length,
      stages: curriculum.stages,
    });
    await applyRoadmapAndExemptions(outcome.updatedRoadmap);
    if (outcome.passed) playMilestoneChord();
    else playErrorThud();
    setSettled({ passed: outcome.passed, ratio: outcome.accuracy });
    onRoadmapUpdated(outcome.updatedRoadmap, outcome.passed, outcome.accuracy);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto flex items-start justify-center">
      <div
        data-no-lookup="true"
        className="my-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-3xl w-full p-5 sm:p-7 space-y-5 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="space-y-1">
            <span className="px-2.5 py-0.5 rounded-full bg-blue-600/10 text-blue-600 dark:text-blue-400 text-xs font-extrabold">
              🧪 免修资格实战抽检（第 {stageMeta?.order ?? ''} 阶 · {stageMeta?.title ?? stageId}）
            </span>
            <h2 className="text-base sm:text-lg font-extrabold">
              从本阶每课各随机抽取 1 道核心实战题（独立正确率 ≥ 80% 即可正式免修跳过）
            </h2>
            <p className="text-xs text-slate-500">
              避免定级选择题运气波动跳过关键语法或听力地基；若未达 80%，系统将自动为你保留本阶课程。
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-xs font-bold shrink-0"
          >
            ✕
          </button>
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs text-slate-500">
            正在从 {stageId} 各课随机抽取验证题...
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((it, idx) => {
              const qKey = `${it.lessonId}_${it.drillIndex}`;
              return (
                <div key={qKey} className="space-y-1.5">
                  <div className="text-[11px] font-bold text-slate-400 px-1">
                    抽检 {idx + 1} / {items.length} · 来自 {it.lessonId}《{it.lessonTitle}》
                  </div>
                  <ScaffoldedDrillRenderer
                    drill={it.drill}
                    drillIndex={idx}
                    lessonId={it.lessonId}
                    attemptNumber={1}
                    onResult={(res) =>
                      setResults((prev) => ({ ...prev, [qKey]: res }))
                    }
                  />
                </div>
              );
            })}
          </div>
        )}

        {settled ? (
          <div
            className={`p-5 rounded-2xl border space-y-3 text-xs ${
              settled.passed
                ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-900 dark:text-emerald-200'
                : 'bg-amber-500/10 border-amber-500/35 text-amber-900 dark:text-amber-200'
            }`}
          >
            <div className="text-base font-extrabold">
              {settled.passed
                ? `🎉 免修验证通过（独立正确率 ${Math.round(settled.ratio * 100)}%）！本阶已正式免修解锁后续阶段。`
                : `📌 本次独立正确率 ${Math.round(settled.ratio * 100)}%（未达 80% 门槛），已为你保留本阶系统课程，稳扎稳打更高效。`}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-blue-600 text-white font-extrabold"
            >
              确认并返回学习
            </button>
          </div>
        ) : (
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-500">
              已作答 <strong>{answeredCount}</strong> / {items.length} 题（当前独立解出 {correctCount} 题）
            </span>
            <button
              type="button"
              disabled={loading || items.length === 0 || answeredCount < items.length}
              onClick={() => void handleSubmitVerification()}
              className="px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-extrabold disabled:opacity-40"
            >
              提交免修验证（需 ≥ {Math.ceil(items.length * 0.8)} / {items.length} 题独立正确）
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
