import React, { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowRight, BookOpen, Layers } from 'lucide-react';
import type { FoundationStudioId } from '../../app/Router';
import { db } from '../../db/db';
import { getCachedFausaTotalActs } from '../fausa/fausaStore';
import {
  findFoundationCourseMeta,
  FOUNDATION_STUDIO_ICON_MAP,
  FOUNDATION_STUDIOS,
} from './CourseStudioShell';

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
  onGoDeck,
  totalDeckCardsCount,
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
  const ResumeIcon = FOUNDATION_STUDIO_ICON_MAP[resumeStudio.id] || BookOpen;

  return (
    <div data-foundation-shelf="true" className="space-y-6">
      {/* Top Resume Banner */}
      <section
        data-foundation-resume-bar="true"
        className="surface-card rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4"
      >
        <div className="space-y-1.5 min-w-0">
          <div className="text-xs font-medium text-[var(--ink-muted)]">
            上次学到 · 英语基础工坊
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-[10px] bg-[var(--surface-inset)] text-[var(--ink-secondary)] shrink-0">
              <ResumeIcon className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
            </span>
            <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] text-xs font-medium font-mono tabular-nums shrink-0">
              {resumeStudio.groupIndex}
            </span>
            <h1
              className="text-base sm:text-lg font-bold text-[var(--ink-primary)] truncate"
              title={resumeStudio.title}
            >
              {resumeStudio.title}
            </h1>
            {resumeMetric?.metaText && (
              <span
                className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-xs font-mono tabular-nums font-medium text-[var(--ink-secondary)] truncate max-w-[240px]"
                title={resumeMetric.metaText}
              >
                {resumeMetric.metaText}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onGoDeck && (totalDeckCardsCount ?? 0) > 0 && (
            <button
              type="button"
              data-foundation-go-deck="true"
              onClick={onGoDeck}
              className="btn-editorial-secondary min-h-[44px] px-4 py-2 rounded-[10px] text-sm font-medium inline-flex items-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
            >
              <Layers className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              <span>复习库（{totalDeckCardsCount}）</span>
            </button>
          )}
          <button
            type="button"
            data-foundation-resume-btn={resumeStudio.id}
            onClick={() => onOpenCourse(resumeStudio.id)}
            className="min-h-[44px] px-4 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium inline-flex items-center gap-1.5 active:scale-[0.99] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
          >
            <span>继续学习</span>
            <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* 5 Unified L2 Studios Grid */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-[var(--ink-primary)]">
            五大通用英语工坊
          </h2>
          <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] text-xs font-medium font-mono tabular-nums shrink-0">
            {FOUNDATION_STUDIOS.length} 大工坊
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {FOUNDATION_STUDIOS.map((studio) => {
            const metric = effectiveMetrics[studio.id];
            const pct = Math.max(0, Math.min(100, metric?.progressPct ?? 0));
            const StudioIcon = FOUNDATION_STUDIO_ICON_MAP[studio.id] || BookOpen;
            const metaText = metric?.metaText || '随时开始';
            return (
              <button
                key={studio.id}
                type="button"
                data-shelf-course-card={studio.id}
                data-shelf-studio-card={studio.id}
                onClick={() => onOpenCourse(studio.id)}
                className="text-left surface-card rounded-2xl hover:border-[var(--border-strong)] hover:-translate-y-0.5 hover:shadow-[0_6px_20px_-12px_rgba(15,23,42,0.18)] p-5 flex flex-col justify-between gap-4 active:translate-y-0 active:scale-[0.985] transition-[transform,scale,box-shadow,border-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-9 h-9 rounded-[10px] bg-[var(--surface-inset)] text-[var(--ink-secondary)] group-hover:text-[var(--brand-text)] flex items-center justify-center shrink-0 transition">
                        <StudioIcon className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] text-xs font-medium font-mono tabular-nums">
                        {studio.groupIndex}
                      </span>
                    </div>
                    <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] text-xs font-medium">
                      {studio.tag}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <div
                      className="text-base font-semibold text-[var(--ink-primary)] leading-snug group-hover:text-[var(--brand-text)] transition truncate"
                      title={studio.title}
                    >
                      {studio.title}
                    </div>
                    <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                      {studio.desc}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 pt-3 border-t border-[var(--border-hairline)]">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span
                      className="text-[var(--ink-muted)] font-mono tabular-nums truncate"
                      title={metaText}
                    >
                      {metaText}
                    </span>
                    <span className="font-medium text-[var(--ink-secondary)] group-hover:text-[var(--brand-text)] inline-flex items-center gap-1 shrink-0 transition">
                      <span>进入工坊</span>
                      <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[var(--surface-inset)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--brand-primary)] transition-[width] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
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
