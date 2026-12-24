import React from 'react';
import { Star } from 'lucide-react';
import type { InteractiveLesson, LessonIndexEntry } from '../../../types/curriculum';
import type { LessonStarsComputation } from '../grading';

interface Step4SettleCardProps {
  lesson: InteractiveLesson;
  nextLesson?: LessonIndexEntry;
  previewOnly?: boolean;
  liveStarsCalc: LessonStarsComputation;
  completing: boolean;
  completionInfo: {
    newlyEnrolledCards: number;
    stars: 0 | 1 | 2 | 3;
  } | null;
  onOpenLessonBookmarks: () => void;
  onSettleLesson: () => void;
  onRestartAndResetCursor: () => void;
  onJumpArenaModule?: (
    arenaModule: NonNullable<InteractiveLesson['arenaJumpModule']>,
    lessonId: string
  ) => void;
  onGoNextLesson: (next: LessonIndexEntry) => void;
  onBackToMap: () => void;
}

export const Step4SettleCard: React.FC<Step4SettleCardProps> = ({
  lesson,
  nextLesson,
  previewOnly = false,
  liveStarsCalc,
  completing,
  completionInfo,
  onOpenLessonBookmarks,
  onSettleLesson,
  onRestartAndResetCursor,
  onJumpArenaModule,
  onGoNextLesson,
  onBackToMap,
}) => {
  if (previewOnly) {
    return (
      <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-base font-bold">当前为课程预览模式（不计星级）</div>
          <p className="text-sm text-slate-500">
            先将上一课学习至 1 星及以上，即可解锁本课正式计星与卡片入库。
          </p>
        </div>
        <button
          type="button"
          onClick={onBackToMap}
          className="px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-bold"
        >
          返回课程地图
        </button>
      </div>
    );
  }

  if (!completionInfo) {
    return (
      <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
        <div className="space-y-1.5">
          <div className="text-base sm:text-lg font-bold">
            结算本课掌握度 · {lesson.lessonId}《{lesson.title}》
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            首轮独立解出{' '}
            <strong>
              {liveStarsCalc.solvedCount} / {liveStarsCalc.effectiveTotal}
            </strong>{' '}
            题（{Math.round(liveStarsCalc.solvedRatio * 100)}%）。独立正确率 ≥ 50% 获得 1 星；≥ 80% 且清空重练队列获得 2 星。
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={onOpenLessonBookmarks}
            className="text-xs sm:text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline"
          >
            + 挂载外部学习视频/笔记到本课
          </button>
          <button
            type="button"
            disabled={completing}
            onClick={onSettleLesson}
            className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-xs disabled:opacity-45"
          >
            {liveStarsCalc.stars >= 1
              ? `确认结算（获得 ${liveStarsCalc.stars} 星）并录入复习库`
              : '提交本次作答记录'}
          </button>
        </div>
      </div>
    );
  }

  if (completionInfo.stars === 0) {
    return (
      <div className="p-6 rounded-2xl border border-amber-500/40 bg-amber-500/5 space-y-4">
        <div className="text-base font-bold text-amber-800 dark:text-amber-300">
          本次独立正确率未达 50%，暂未点亮星级
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          建议趁热重新挑战一轮（选项与语块将重新洗牌），确保真正吃透本课方法。
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onRestartAndResetCursor}
            className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold"
          >
            重新挑战本课微练
          </button>
          <button
            type="button"
            onClick={onBackToMap}
            className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold"
          >
            返回课表
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 rounded-2xl border border-blue-500/30 bg-white dark:bg-slate-900 space-y-4">
      <div className="flex items-center gap-2 text-lg font-bold text-blue-600 dark:text-blue-400">
        <Star className="w-5 h-5 fill-amber-500 text-amber-500" />
        <span>已点亮 {completionInfo.stars} / 3 星</span>
      </div>
      <p className="text-sm text-slate-600 dark:text-slate-300">
        {completionInfo.newlyEnrolledCards > 0
          ? `已将本课 ${completionInfo.newlyEnrolledCards} 张核心词汇与句型卡片纳入 FSRS 记忆曲线。`
          : '本课核心词汇与句型已在 FSRS 记忆库中持续追踪。'}
      </p>
      {lesson.star3Homework && (
        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-slate-700 dark:text-slate-300">
          <strong>第 3 星课后实操：</strong>
          {lesson.star3Homework}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3 pt-1">
        {lesson.arenaJumpModule && onJumpArenaModule && completionInfo.stars >= 2 && (
          <button
            type="button"
            onClick={() => onJumpArenaModule(lesson.arenaJumpModule!, lesson.lessonId)}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold"
          >
            去完成本课第 3 星实操 →
          </button>
        )}
        {completionInfo.stars < 2 && (
          <button
            type="button"
            onClick={onRestartAndResetCursor}
            className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold"
          >
            再练一轮冲击 2 星
          </button>
        )}
        {nextLesson && (
          <button
            type="button"
            onClick={() => onGoNextLesson(nextLesson)}
            className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-bold hover:border-blue-500"
          >
            下一课：{nextLesson.lessonId} {nextLesson.title} →
          </button>
        )}
        <button
          type="button"
          onClick={onBackToMap}
          className="px-4 py-2.5 rounded-xl text-sm text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 font-semibold"
        >
          返回课表
        </button>
      </div>
    </div>
  );
};
