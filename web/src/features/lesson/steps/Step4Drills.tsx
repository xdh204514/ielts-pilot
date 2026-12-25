import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Keyboard, RotateCcw } from 'lucide-react';
import { Tooltip } from '../../../components/Tooltip';
import { stopAllAudio } from '../../../engine/audioEngine';
import type {
  DrillResult,
  InteractiveLesson,
  LessonIndexEntry,
  ScaffoldedDrill,
} from '../../../types/curriculum';
import { DRILL_KIND_LABELS, ScaffoldedDrillRenderer } from '../drills/registry';
import { isDrillSolved, type LessonStarsComputation } from '../grading';
import type { BlindRetypeEntry, RetryQueueEntry } from '../useLessonAttempt';
import { Step4SettleCard } from './Step4SettleCard';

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
  onWideDrillChange?: (wide: boolean) => void;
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

type StageQueueItem =
  | { key: string; phase: 'primary'; drillIndex: number; label: string }
  | { key: string; phase: 'retry'; entry: RetryQueueEntry; label: string }
  | { key: string; phase: 'blind'; entry: BlindRetypeEntry; label: string }
  | { key: 'settle'; phase: 'settle'; label: string };

function isPrimaryDrillFinished(res?: DrillResult): boolean {
  if (!res) return false;
  return Boolean(res.correct || res.revealed || res.skipped);
}

export const Step4Drills: React.FC<Step4DrillsProps> = ({
  lesson,
  nextLesson,
  previewOnly = false,
  externalKeyboardDetected = false,
  drillResults,
  retryQueue,
  blindRetypeQueue,
  liveStarsCalc,
  completing,
  completionInfo,
  onWideDrillChange,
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
  const [cursorKey, setCursorKey] = useState<string>('primary_0');
  const [visitedPrimary, setVisitedPrimary] = useState<Record<number, boolean>>({ 0: true });
  const [attemptEpoch, setAttemptEpoch] = useState(0);

  useEffect(() => {
    setCursorKey('primary_0');
    setVisitedPrimary({ 0: true });
    setAttemptEpoch((e) => e + 1);
  }, [lesson.lessonId]);

  useEffect(() => {
    stopAllAudio();
  }, [cursorKey]);

  const queue: StageQueueItem[] = useMemo(() => {
    const list: StageQueueItem[] = lesson.scaffoldedDrills.map((_, idx) => ({
      key: `primary_${idx}`,
      phase: 'primary',
      drillIndex: idx,
      label: `${idx + 1}`,
    }));
    for (const r of retryQueue) {
      list.push({
        key: `retry_${r.retryId}`,
        phase: 'retry',
        entry: r,
        label: `复现 ${r.drillIndex + 1}`,
      });
    }
    for (const b of blindRetypeQueue) {
      list.push({
        key: `blind_${b.drillIndex}`,
        phase: 'blind',
        entry: b,
        label: `盲敲 ${b.drillIndex + 1}`,
      });
    }
    list.push({ key: 'settle', phase: 'settle', label: '结算' });
    return list;
  }, [lesson.scaffoldedDrills, retryQueue, blindRetypeQueue]);

  const activeIndex = useMemo(() => {
    const idx = queue.findIndex((q) => q.key === cursorKey);
    return idx === -1 ? 0 : idx;
  }, [queue, cursorKey]);

  const activeItem = queue[activeIndex] || queue[0];

  const activeDrill: ScaffoldedDrill | null =
    activeItem.phase === 'primary'
      ? lesson.scaffoldedDrills[activeItem.drillIndex]
      : activeItem.phase === 'retry' || activeItem.phase === 'blind'
        ? lesson.scaffoldedDrills[activeItem.entry.drillIndex]
        : null;

  useEffect(() => {
    if (activeItem.phase === 'primary') {
      setVisitedPrimary((prev) =>
        prev[activeItem.drillIndex] ? prev : { ...prev, [activeItem.drillIndex]: true }
      );
    }
  }, [activeItem]);

  useEffect(() => {
    onWideDrillChange?.(activeDrill?.kind === 'reading_endurance_sprint');
    return () => onWideDrillChange?.(false);
  }, [activeDrill?.kind, onWideDrillChange]);

  const isItemCompleted = (item: StageQueueItem): boolean => {
    if (item.phase === 'primary') return isPrimaryDrillFinished(drillResults[item.drillIndex]);
    if (item.phase === 'retry') return item.entry.cleared;
    if (item.phase === 'blind') return item.entry.cleared;
    return Boolean(completionInfo);
  };

  const currentDone = isItemCompleted(activeItem);
  const completedDrillsCount = queue
    .filter((q) => q.phase !== 'settle')
    .filter((q) => isItemCompleted(q)).length;
  const totalDrillsCount = Math.max(1, queue.length - 1);
  const progressPct = Math.min(100, Math.round((completedDrillsCount / totalDrillsCount) * 100));

  const goNext = () => {
    if (activeIndex + 1 < queue.length) {
      setCursorKey(queue[activeIndex + 1].key);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const goPrev = () => {
    if (activeIndex > 0) setCursorKey(queue[activeIndex - 1].key);
  };

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Focused Single-Question Progress Header */}
      <div className="p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
          <div className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200">
            {activeItem.phase === 'primary' && (
              <span>
                随堂微练 · 第 <strong>{activeItem.drillIndex + 1}</strong> /{' '}
                {lesson.scaffoldedDrills.length} 题
              </span>
            )}
            {activeItem.phase === 'retry' && (
              <span className="inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-400 font-bold">
                <RotateCcw className="w-3.5 h-3.5" />
                错题独立复现（清空后可冲击 2 星）
              </span>
            )}
            {activeItem.phase === 'blind' && (
              <span className="inline-flex items-center gap-1.5 text-indigo-700 dark:text-indigo-400 font-bold">
                <Keyboard className="w-3.5 h-3.5" />
                脱离语块 · 整句盲敲巩固
              </span>
            )}
            {activeItem.phase === 'settle' && <span className="font-bold">本课掌握度结算</span>}
          </div>
          <span className="font-mono text-xs text-slate-400">
            总进度 {completedDrillsCount} / {totalDrillsCount}（{progressPct}%）
          </span>
        </div>

        <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-blue-600 transition-all duration-300"
            style={{ width: `${Math.max(4, progressPct)}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {queue.map((item, idx) => {
            const isCurrent = idx === activeIndex;
            const done = isItemCompleted(item);
            const solvedClean =
              item.phase === 'primary' &&
              drillResults[item.drillIndex] &&
              isDrillSolved(lesson.scaffoldedDrills[item.drillIndex], drillResults[item.drillIndex]);

            let cls =
              'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-500';
            if (isCurrent) {
              cls = 'border-blue-600 bg-blue-600 text-white font-bold shadow-2xs';
            } else if (done) {
              cls =
                item.phase === 'primary' && !solvedClean
                  ? 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300 font-semibold'
                  : 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-semibold';
            }

            const pillDrill =
              item.phase === 'primary'
                ? lesson.scaffoldedDrills[item.drillIndex]
                : item.phase === 'retry' || item.phase === 'blind'
                  ? lesson.scaffoldedDrills[item.entry.drillIndex]
                  : null;
            const kindLabel = pillDrill ? DRILL_KIND_LABELS[pillDrill.kind] : '本课掌握度结算';
            const statusText =
              item.phase === 'settle'
                ? completionInfo
                  ? `已结算（${completionInfo.stars}★）`
                  : '点击查看星级掌握度并提交'
                : !done
                  ? '尚未完成'
                  : item.phase === 'primary'
                    ? solvedClean
                      ? '首轮独立答对'
                      : '已揭晓/曾用提示（需完成复现）'
                    : '已完成复现';

            return (
              <Tooltip
                key={item.key}
                side="top"
                content={`${item.phase === 'primary' ? `第 ${item.drillIndex + 1} 题` : item.label} · ${kindLabel}（${statusText}）`}
              >
                <button
                  type="button"
                  onClick={() => setCursorKey(item.key)}
                  className={`px-2.5 py-1 rounded-lg border text-xs transition inline-flex items-center gap-1 ${cls}`}
                >
                  {done && !isCurrent && <Check className="w-3 h-3" />}
                  <span>{item.label}</span>
                </button>
              </Tooltip>
            );
          })}
        </div>
      </div>

      {/* Keep-Alive Primary Drills (preserves selections & explanations on prev/next review) */}
      {lesson.scaffoldedDrills.map((drill, idx) => {
        const isCurrentPrimary = activeItem.phase === 'primary' && activeItem.drillIndex === idx;
        if (!isCurrentPrimary && !visitedPrimary[idx]) return null;
        return (
          <div
            key={`${lesson.lessonId}_primary_${idx}_ep_${attemptEpoch}`}
            className={isCurrentPrimary ? 'block' : 'hidden'}
          >
            <ScaffoldedDrillRenderer
              drill={drill}
              drillIndex={idx}
              lessonId={lesson.lessonId}
              attemptNumber={1}
              isActive={isCurrentPrimary}
              externalKeyboardDetected={externalKeyboardDetected}
              onResult={(res) => onDrillResult(idx, res)}
            />
          </div>
        );
      })}

      {activeItem.phase === 'retry' && activeDrill && (
        <div className="space-y-3">
          {activeItem.entry.cleared ? (
            <div className="p-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/8 text-sm font-bold text-emerald-700 dark:text-emerald-300">
              本题重练已独立通关，点击下方「下一题」继续。
            </div>
          ) : (
            <ScaffoldedDrillRenderer
              key={activeItem.entry.retryId}
              drill={activeDrill}
              drillIndex={activeItem.entry.drillIndex}
              lessonId={lesson.lessonId}
              attemptNumber={activeItem.entry.attemptNumber}
              externalKeyboardDetected={externalKeyboardDetected}
              onResult={(res) =>
                onRetryResult(activeItem.entry.retryId, activeItem.entry.drillIndex, res)
              }
            />
          )}
        </div>
      )}

      {activeItem.phase === 'blind' && activeDrill && activeDrill.kind === 'dual_mode_sentence_builder' && (
        <div className="space-y-3">
          {activeItem.entry.cleared ? (
            <div className="p-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/8 text-sm font-bold text-emerald-700 dark:text-emerald-300">
              整句盲敲复现已完成：{activeDrill.fullSentence}
            </div>
          ) : (
            <ScaffoldedDrillRenderer
              key={`blind_${activeItem.entry.drillIndex}_${activeItem.entry.attemptNumber}`}
              drill={activeDrill}
              drillIndex={activeItem.entry.drillIndex}
              lessonId={lesson.lessonId}
              attemptNumber={activeItem.entry.attemptNumber}
              forceKeyboardOnly
              onResult={(res) => onBlindRetypeResult(activeItem.entry.drillIndex, res)}
            />
          )}
        </div>
      )}

      {activeItem.phase === 'settle' && (
        <Step4SettleCard
          lesson={lesson}
          nextLesson={nextLesson}
          previewOnly={previewOnly}
          liveStarsCalc={liveStarsCalc}
          completing={completing}
          completionInfo={completionInfo}
          onOpenLessonBookmarks={onOpenLessonBookmarks}
          onSettleLesson={onSettleLesson}
          onRestartAndResetCursor={() => {
            onRestartAttempt();
            setVisitedPrimary({ 0: true });
            setAttemptEpoch((e) => e + 1);
            setCursorKey('primary_0');
          }}
          onJumpArenaModule={onJumpArenaModule}
          onGoNextLesson={onGoNextLesson}
          onBackToMap={onBackToMap}
        />
      )}

      {/* Focused Bottom Navigation Bar */}
      {activeItem.phase !== 'settle' && (
        <div className="p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={activeIndex === 0}
            onClick={goPrev}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold disabled:opacity-35"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>上一题</span>
          </button>

          <span className="text-xs text-slate-400 hidden sm:inline">
            {currentDone ? '本题已完成作答，可进入下一题' : '完成本题作答并核对后进入下一题'}
          </span>

          <button
            type="button"
            onClick={goNext}
            className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition ${
              currentDone || previewOnly
                ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <span>
              {activeIndex + 1 === queue.length - 1
                ? '进入本课结算'
                : currentDone || previewOnly
                  ? '下一题'
                  : '先看下一题'}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
