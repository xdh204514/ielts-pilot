import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { FoundationCourseId } from '../../app/Router';
import {
  findFoundationCourseMeta,
  FOUNDATION_COURSE_GROUPS,
} from './CourseStudioShell';

export interface FoundationCourseMetric {
  metaText: string;
  progressPct: number;
}

export interface FoundationShelfViewProps {
  lastCourseId: FoundationCourseId;
  metrics: Partial<Record<FoundationCourseId, FoundationCourseMetric>>;
  onOpenCourse: (courseId: FoundationCourseId) => void;
  onGoDeck?: () => void;
  totalDeckCardsCount?: number;
}

/**
 * V8.4a Foundation Course Shelf Lobby (`#/foundation`):
 * Clean 1-line Resume Strip + 4 Course Groups (12 focused course cards, zero nested tab stacks).
 */
export const FoundationShelfView: React.FC<FoundationShelfViewProps> = ({
  lastCourseId,
  metrics,
  onOpenCourse,
  onGoDeck,
  totalDeckCardsCount = 0,
}) => {
  const resumeCourse = findFoundationCourseMeta(lastCourseId) || FOUNDATION_COURSE_GROUPS[2].courses[0];
  const resumeMetric = metrics[resumeCourse.id];

  return (
    <div data-foundation-shelf="true" className="space-y-7 animate-fade-up">
      {/* Top Resume Banner */}
      <section
        data-foundation-resume-bar="true"
        className="rounded-2xl border border-blue-500/25 bg-white dark:bg-slate-900 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 shadow-2xs"
      >
        <div className="space-y-1 min-w-0">
          <div className="text-xs font-bold text-blue-600 dark:text-blue-400">
            上次学到 · 点击任意课程卡进入独立专注学习页
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white truncate">
              {resumeCourse.icon} {resumeCourse.title}
            </h1>
            {resumeMetric?.metaText && (
              <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[11px] font-mono font-bold text-slate-600 dark:text-slate-300">
                {resumeMetric.metaText}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onGoDeck && (
            <button
              type="button"
              onClick={onGoDeck}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-500 text-xs font-bold text-slate-700 dark:text-slate-200 transition"
            >
              复习本（{totalDeckCardsCount} 张）
            </button>
          )}
          <button
            type="button"
            data-foundation-resume-btn={resumeCourse.id}
            onClick={() => onOpenCourse(resumeCourse.id)}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 transition"
          >
            <span>继续学习</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* 4 Clean Course Shelf Groups (12 cards total) */}
      <div className="space-y-6">
        {FOUNDATION_COURSE_GROUPS.map((group) => {
          const gridCols =
            group.courses.length === 4
              ? 'lg:grid-cols-4'
              : group.courses.length === 2
                ? 'lg:grid-cols-2'
                : 'lg:grid-cols-3';

          return (
            <section key={group.id} data-shelf-group={group.id} className="space-y-3">
              <div className="flex items-baseline justify-between gap-3">
                <div className="flex items-baseline gap-2.5 min-w-0">
                  <span className="text-xs font-mono font-extrabold text-blue-600 dark:text-blue-400 shrink-0">
                    {group.index}
                  </span>
                  <h2 className="text-sm font-extrabold text-slate-900 dark:text-white shrink-0">
                    {group.title}
                  </h2>
                  <span className="text-xs text-slate-500 dark:text-slate-400 hidden sm:inline truncate">
                    {group.subtitle}
                  </span>
                </div>
                <span className="text-xs text-slate-400 font-mono shrink-0">
                  {group.courses.length} 门课
                </span>
              </div>

              <div className={`grid grid-cols-1 sm:grid-cols-2 ${gridCols} gap-3.5`}>
                {group.courses.map((course) => {
                  const metric = metrics[course.id];
                  const pct = Math.max(0, Math.min(100, metric?.progressPct ?? 0));
                  return (
                    <button
                      key={course.id}
                      type="button"
                      data-shelf-course-card={course.id}
                      onClick={() => onOpenCourse(course.id)}
                      className="text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-500 hover:shadow-sm p-4 flex flex-col justify-between gap-4 transition group"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <span className="w-9 h-9 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center text-base shrink-0">
                            {course.icon}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                              course.highlight
                                ? 'bg-blue-600/10 text-blue-700 dark:text-blue-300'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {course.tag}
                          </span>
                        </div>
                        <div className="space-y-1">
                          <div
                            className="text-sm font-extrabold text-slate-900 dark:text-white leading-snug group-hover:text-blue-600 dark:group-hover:text-blue-400 transition"
                            title={course.title}
                          >
                            {course.title}
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2">
                            {course.desc}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-1.5 pt-2.5 border-t border-slate-100 dark:border-slate-800">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="text-slate-500 dark:text-slate-400 font-mono truncate">
                            {metric?.metaText || '随时开始'}
                          </span>
                          <span className="font-extrabold text-blue-600 dark:text-blue-400 shrink-0">
                            进入 →
                          </span>
                        </div>
                        {pct > 0 && (
                          <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-blue-600 dark:bg-blue-400 transition-all"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
