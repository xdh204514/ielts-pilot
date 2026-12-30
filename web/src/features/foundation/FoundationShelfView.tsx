import React, { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  Headphones,
  Layers,
  PenLine,
} from 'lucide-react';
import type { FoundationStudioId } from '../../app/Router';
import { db } from '../../db/db';
import { getCachedFausaTotalActs } from '../fausa/fausaStore';
import {
  findFoundationCourseMeta,
  FOUNDATION_STUDIOS,
} from './CourseStudioShell';

const STUDIO_ICON_MAP: Record<
  FoundationStudioId,
  React.ComponentType<{ className?: string }>
> = {
  vocab: BookOpen,
  sound_spelling: Headphones,
  grammar: Layers,
  sentences: PenLine,
  immersion: BookMarked,
};

export interface FoundationCourseMetric {
  metaText: string;
  progressPct: number;
}

export interface FoundationShelfViewProps {
  lastCourseId: FoundationStudioId;
  metrics: Partial<Record<FoundationStudioId, FoundationCourseMetric>>;
  onOpenCourse: (studioId: FoundationStudioId) => void;
  onGoDeck?: () => void;
  totalDeckCardsCount?: number;
}

/**
 * V9 L2 Foundation 5 Unified Studios Lobby (`#/foundation`):
 * Clean 1-line Resume Strip + 5 Unified Studios Grid (`12 → 5` consolidation).
 */
export const FoundationShelfView: React.FC<FoundationShelfViewProps> = ({
  lastCourseId,
  metrics,
  onOpenCourse,
}) => {
  const fausaProgressRows =
    useLiveQuery(() => db.itemProgress.where('module').equals('fausa').toArray(), []) ?? [];
  const liveFausaDone = useMemo(
    () => fausaProgressRows.filter((r) => r.status === 'mastered').length,
    [fausaProgressRows]
  );
  const fausaTotalActs = getCachedFausaTotalActs();

  const effectiveMetrics = useMemo<
    Partial<Record<FoundationStudioId, FoundationCourseMetric>>
  >(() => {
    if (metrics.immersion) return metrics;
    return {
      ...metrics,
      immersion: {
        metaText: `剧场 ${liveFausaDone} / ${fausaTotalActs} 幕`,
        progressPct: Math.min(100, Math.round((liveFausaDone / fausaTotalActs) * 100)),
      },
    };
  }, [fausaTotalActs, liveFausaDone, metrics]);

  const resumeStudio = findFoundationCourseMeta(lastCourseId) || FOUNDATION_STUDIOS[2];
  const resumeMetric = effectiveMetrics[resumeStudio.id];
  const ResumeIcon = STUDIO_ICON_MAP[resumeStudio.id] || BookOpen;

  return (
    <div data-foundation-shelf="true" className="space-y-6 animate-fade-up">
      {/* Top Resume Banner */}
      <section
        data-foundation-resume-bar="true"
        className="rounded-2xl border border-blue-500/25 bg-[var(--surface-card)] shadow-[var(--shadow-card)] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3"
      >
        <div className="space-y-1 min-w-0">
          <div className="text-xs font-semibold text-blue-600 dark:text-blue-400">
            上次学到 · 五大通用英语底座工坊（跨雅思 / 四六级 / 综合实战 100% 共享记忆库）
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[var(--surface-inset)] text-blue-600 dark:text-blue-400 shrink-0">
              <ResumeIcon className="w-4 h-4 stroke-[1.85]" />
            </span>
            <span className="text-xs font-mono tabular-nums font-bold text-blue-600 dark:text-blue-400">
              {resumeStudio.groupIndex}
            </span>
            <h1
              className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white truncate"
              title={resumeStudio.title}
            >
              {resumeStudio.title}
            </h1>
            {resumeMetric?.metaText && (
              <span
                className="px-2.5 py-0.5 rounded-full bg-[var(--surface-inset)] text-[11px] font-mono tabular-nums font-semibold text-slate-600 dark:text-slate-300 truncate max-w-[220px]"
                title={resumeMetric.metaText}
              >
                {resumeMetric.metaText}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            data-foundation-resume-btn={resumeStudio.id}
            onClick={() => onOpenCourse(resumeStudio.id)}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition"
          >
            <span>继续学习</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* 5 Unified L2 Studios Grid */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between gap-3">
          <div className="flex items-baseline gap-2.5 min-w-0">
            <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white shrink-0">
              五大通用英语工坊
            </h2>
            <span
              className="text-xs text-slate-500 dark:text-slate-400 hidden sm:inline truncate"
              title="去考试专属噪音 · 从词块、语音、句法骨架到句子输出与分级精读一气呵成"
            >
              去考试专属噪音 · 从词块、语音、句法骨架到句子输出与分级精读一气呵成
            </span>
          </div>
          <span className="text-xs text-slate-400 font-mono tabular-nums shrink-0">
            {FOUNDATION_STUDIOS.length} 大工坊
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {FOUNDATION_STUDIOS.map((studio) => {
            const metric = effectiveMetrics[studio.id];
            const pct = Math.max(0, Math.min(100, metric?.progressPct ?? 0));
            const StudioIcon = STUDIO_ICON_MAP[studio.id] || BookOpen;
            const metaText = metric?.metaText || '随时开始';
            return (
              <button
                key={studio.id}
                type="button"
                data-shelf-course-card={studio.id}
                data-shelf-studio-card={studio.id}
                onClick={() => onOpenCourse(studio.id)}
                className="text-left rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] shadow-[var(--shadow-card)] hover:border-blue-500/60 p-5 flex flex-col justify-between gap-4 transition group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="w-10 h-10 rounded-xl bg-[var(--surface-inset)] text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                        <StudioIcon className="w-4 h-4 stroke-[1.85]" />
                      </span>
                      <span className="text-xs font-mono tabular-nums font-bold text-blue-600 dark:text-blue-400">
                        {studio.groupIndex}
                      </span>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        studio.highlight
                          ? 'bg-blue-600/10 text-blue-700 dark:text-blue-300'
                          : 'bg-[var(--surface-inset)] text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {studio.tag}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <div
                      className="text-base font-bold text-slate-900 dark:text-white leading-snug group-hover:text-blue-600 dark:group-hover:text-blue-400 transition truncate"
                      title={studio.title}
                    >
                      {studio.title}
                    </div>
                    <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">
                      {studio.desc}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800/80">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span
                      className="text-slate-500 dark:text-slate-400 font-mono tabular-nums truncate"
                      title={metaText}
                    >
                      {metaText}
                    </span>
                    <span className="font-semibold text-blue-600 dark:text-blue-400 inline-flex items-center gap-1 shrink-0">
                      <span>进入工坊</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[var(--surface-inset)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-blue-600 dark:bg-blue-400 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
