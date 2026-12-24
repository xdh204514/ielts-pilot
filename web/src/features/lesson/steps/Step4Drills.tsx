import React from 'react';
import type {
  DrillResult,
  InteractiveLesson,
  LessonIndexEntry,
} from '../../../types/curriculum';
import { ScaffoldedDrillRenderer } from '../drills/registry';
import type { LessonStarsComputation } from '../grading';
import type { BlindRetypeEntry, RetryQueueEntry } from '../useLessonAttempt';

interface Step4DrillsProps {
  lesson: InteractiveLesson;
  nextLesson?: LessonIndexEntry;
  previewOnly?: boolean;
  externalKeyboardDetected?: boolean;
  drillResults: Record<number, DrillResult>;
  retryQueue: RetryQueueEntry[];
  blindRetypeQueue: BlindRetypeEntry[];
  liveStarsCalc: LessonStarsComputation;
  completing: boolean;
  completionInfo: {
    newlyEnrolledCards: number;
    stars: 0 | 1 | 2 | 3;
  } | null;
  onDrillResult: (drillIndex: number, result: DrillResult) => void;
  onRetryResult: (retryId: string, drillIndex: number, result: DrillResult) => void;
  onBlindRetypeResult: (drillIndex: number, result: DrillResult) => void;
  onOpenLessonBookmarks: () => void;
  onSettleLesson: () => void;
  onRestartAttempt: () => void;
  onJumpArenaModule?: (
    arenaModule: NonNullable<InteractiveLesson['arenaJumpModule']>,
    lessonId: string
  ) => void;
  onGoNextLesson: (next: LessonIndexEntry) => void;
  onBackToMap: () => void;
}

export const Step4Drills: React.FC<Step4DrillsProps> = ({
  lesson,
  nextLesson,
  previewOnly = false,
  externalKeyboardDetected = false,
  retryQueue,
  blindRetypeQueue,
  liveStarsCalc,
  completing,
  completionInfo,
  onDrillResult,
  onRetryResult,
  onBlindRetypeResult,
  onOpenLessonBookmarks,
  onSettleLesson,
  onRestartAttempt,
  onJumpArenaModule,
  onGoNextLesson,
  onBackToMap,
}) => {
  const pendingRetries = retryQueue.filter((r) => !r.cleared);
  const pendingBlindRetypes = blindRetypeQueue.filter((b) => !b.cleared);

  return (
    <div className="space-y-4">
      {lesson.scaffoldedDrills.map((drill, dIdx) => (
        <ScaffoldedDrillRenderer
          key={`${lesson.lessonId}_drill_${dIdx}`}
          drill={drill}
          drillIndex={dIdx}
          lessonId={lesson.lessonId}
          attemptNumber={1}
          externalKeyboardDetected={externalKeyboardDetected}
          onResult={(res) => onDrillResult(dIdx, res)}
        />
      ))}

      {/* B3: End-of-Lesson Retry Queue for Revealed / Excess-Hint Drills */}
      {retryQueue.length > 0 && (
        <div className="p-5 rounded-3xl border-2 border-amber-500/40 bg-amber-500/5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-sm font-extrabold text-amber-800 dark:text-amber-300">
                🔄 课末错题与超额提示重练队列（清空后方可冲击 ⭐⭐ 二星）
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                凡查看过标准答案或使用提示超限的题目，已重新洗牌供你独立复现一次。
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-xl bg-amber-500/15 text-amber-800 dark:text-amber-300 text-xs font-extrabold">
              待清空 {pendingRetries.length} / {retryQueue.length}
            </span>
          </div>

          {retryQueue.map((entry) =>
            entry.cleared ? (
              <div
                key={entry.retryId}
                className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-xs font-extrabold text-emerald-700 dark:text-emerald-300"
              >
                ✓ 微练 {entry.drillIndex + 1} 重练已独立通关！
              </div>
            ) : (
              <ScaffoldedDrillRenderer
                key={entry.retryId}
                drill={lesson.scaffoldedDrills[entry.drillIndex]}
                drillIndex={entry.drillIndex}
                lessonId={lesson.lessonId}
                attemptNumber={entry.attemptNumber}
                externalKeyboardDetected={externalKeyboardDetected}
                onResult={(res) => onRetryResult(entry.retryId, entry.drillIndex, res)}
              />
            )
          )}
        </div>
      )}

      {/* D7: Earthworm End-of-Lesson Blind Keyboard Retype Queue */}
      {blindRetypeQueue.length > 0 && (
        <div className="p-5 rounded-3xl border-2 border-indigo-500/35 bg-indigo-600/5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-sm font-extrabold text-indigo-800 dark:text-indigo-300">
                ⌨️ 课末脱离语块 · 整句盲敲巩固（只看中文复现英文句型）
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                刚才拼对的句子已隐藏语块，敲完后将同步录入个人 FSRS 整句记忆库。
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-xl bg-indigo-500/15 text-indigo-800 dark:text-indigo-300 text-xs font-extrabold">
              待复现 {pendingBlindRetypes.length} / {blindRetypeQueue.length}
            </span>
          </div>

          {blindRetypeQueue.map((item) => {
            const drill = lesson.scaffoldedDrills[item.drillIndex];
            if (drill.kind !== 'dual_mode_sentence_builder') return null;
            return item.cleared ? (
              <div
                key={`blind_${item.drillIndex}`}
                className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-xs font-extrabold text-emerald-700 dark:text-emerald-300"
              >
                ✓ 盲敲复现完成：{drill.fullSentence}
              </div>
            ) : (
              <ScaffoldedDrillRenderer
                key={`blind_${item.drillIndex}_${item.attemptNumber}`}
                drill={drill}
                drillIndex={item.drillIndex}
                lessonId={lesson.lessonId}
                attemptNumber={item.attemptNumber}
                forceKeyboardOnly
                onResult={(res) => onBlindRetypeResult(item.drillIndex, res)}
              />
            );
          })}
        </div>
      )}

      {lesson.optionalSearchKeywords.length > 0 && (
        <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5 text-slate-500">
            <span>💡 外部拓展检索关键词：</span>
            {lesson.optionalSearchKeywords.map((kw) => (
              <span
                key={kw}
                className="px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold"
              >
                {kw}
              </span>
            ))}
          </div>
          <button
            type="button"
            onClick={onOpenLessonBookmarks}
            className="text-blue-600 dark:text-blue-400 font-extrabold"
          >
            + 收藏视频到本课资料夹
          </button>
        </div>
      )}

      {/* B5 / B6 Settlement Card */}
      {previewOnly ? (
        <div className="p-6 rounded-3xl border border-slate-300 dark:border-slate-700 bg-slate-100/80 dark:bg-slate-900 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-sm font-extrabold text-slate-800 dark:text-slate-200">
              👁️ 当前为未解锁课程预览模式（不计星级、不写入复习卡片）
            </div>
            <p className="text-xs text-slate-500">
              请先将上一课学习至 ⭐ 1 星及以上，即可解锁本课正式学习与计星。
            </p>
          </div>
          <button
            type="button"
            onClick={onBackToMap}
            className="px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-extrabold"
          >
            返回课程地图
          </button>
        </div>
      ) : !completionInfo ? (
        <div className="p-6 rounded-3xl border-2 border-emerald-500/40 bg-emerald-500/8 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-sm sm:text-base font-extrabold text-emerald-800 dark:text-emerald-300">
              🏁 结算本课真实掌握度 · {lesson.lessonId}《{lesson.title}》
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              首轮独立解出{' '}
              <strong>
                {liveStarsCalc.solvedCount} / {liveStarsCalc.effectiveTotal}
              </strong>{' '}
              题（{Math.round(liveStarsCalc.solvedRatio * 100)}%）：达 50% 点亮{' '}
              <strong>⭐ 1 星</strong>，达 80% 且清空重练队列点亮 <strong>⭐⭐ 2 星</strong>。
            </p>
          </div>
          <button
            type="button"
            disabled={completing}
            onClick={onSettleLesson}
            className="px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-extrabold shadow-md disabled:opacity-45"
          >
            {liveStarsCalc.stars >= 1
              ? `🎉 结算点亮 ${'⭐'.repeat(liveStarsCalc.stars)} 并录入复习库`
              : '提交本次作答记录'}
          </button>
        </div>
      ) : completionInfo.stars === 0 ? (
        <div className="p-6 rounded-3xl border-2 border-amber-500/45 bg-amber-500/8 space-y-3">
          <div className="text-base font-extrabold text-amber-800 dark:text-amber-300">
            ⚠️ 本次独立正确率不足 50%，暂未获得星级
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            为确保每一颗星都代表真实掌握，至少需完成前三步并独立答对 50% 以上的随堂微练。建议立即重新挑战一次！
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onRestartAttempt}
              className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-extrabold"
            >
              ↻ 重新挑战本课微练（题目重新洗牌）
            </button>
            <button
              type="button"
              onClick={onBackToMap}
              className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold"
            >
              返回阶段课表
            </button>
          </div>
        </div>
      ) : (
        <div className="p-6 rounded-3xl border-2 border-blue-600/45 bg-blue-600/8 space-y-4">
          <div className="space-y-1.5">
            <div className="text-base sm:text-lg font-extrabold text-blue-700 dark:text-blue-300">
              🎉 已点亮 {'⭐'.repeat(completionInfo.stars)}（{completionInfo.stars} / 3 星）！
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {completionInfo.newlyEnrolledCards > 0
                ? `已将本课 ${completionInfo.newlyEnrolledCards} 张词汇与整句卡片录入 FSRS 记忆曲线。`
                : '本课核心词汇与句型已在你的 FSRS 记忆复习库中持续追踪。'}
            </p>
            {lesson.star3Homework && (
              <div className="p-3 rounded-xl bg-white/80 dark:bg-slate-900 border border-amber-500/30 text-xs text-slate-700 dark:text-slate-200">
                ⭐⭐⭐ <strong>三星能运用达标任务（达 2 星后完成归属本课的专项训练自动点亮）：</strong>
                {lesson.star3Homework}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {lesson.arenaJumpModule && onJumpArenaModule && completionInfo.stars >= 2 && (
              <button
                type="button"
                onClick={() => onJumpArenaModule(lesson.arenaJumpModule!, lesson.lessonId)}
                className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs sm:text-sm font-extrabold shadow-xs"
              >
                ⭐⭐⭐ 去完成本课三星专项任务 →
              </button>
            )}

            {completionInfo.stars < 2 && (
              <button
                type="button"
                onClick={onRestartAttempt}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs sm:text-sm font-extrabold shadow-xs"
              >
                ↻ 再刷一轮冲击 ⭐⭐ 二星
              </button>
            )}

            {nextLesson && (
              <button
                type="button"
                onClick={() => onGoNextLesson(nextLesson)}
                className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs sm:text-sm font-extrabold shadow-xs"
              >
                继续下一课：{nextLesson.lessonId} {nextLesson.title} →
              </button>
            )}

            <button
              type="button"
              onClick={onBackToMap}
              className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold"
            >
              返回阶段课表
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
