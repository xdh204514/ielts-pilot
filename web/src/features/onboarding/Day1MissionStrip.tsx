import React, { useCallback, useEffect, useState } from 'react';
import { Check, Circle, Cloud, Compass, Sparkles, X } from 'lucide-react';
import { lazyWithRetry } from '../../app/lazyWithRetry';
import {
  hasEverUsedWordLookup,
  WORD_LOOKUP_USED_EVENT,
} from '../../engine/wordLookup';
import { useAiCapabilityStatus } from '../../hooks/useAiCapabilityStatus';
import type { UserProfileRecord } from '../../types/pack';

export const DAY1_MISSION_DISMISSED_KEY = 'ielts_day1_mission_dismissed_v9';
export const DAY1_MISSION_REPLAY_KEY = 'ielts_day1_mission_replay_v9';
export const GUIDE_VISITED_STORAGE_KEY = 'ielts_guide_visited_v9';
export const DAY1_MISSION_UPDATE_EVENT = 'ielts-day1-mission-update';

const DAY1_WINDOW_MS = 72 * 3600_000;
const CELEBRATION_DURATION_MS = 3_000;

const QuickCloudAuthSheet = lazyWithRetry(() =>
  import('../../components/QuickCloudAuthSheet').then((m) => ({
    default: m.QuickCloudAuthSheet,
  }))
);

export interface Day1MissionStripProps {
  profile?: UserProfileRecord;
  firstTaskCompleted: boolean;
  onOpenGuide?: () => void;
  onOpenQuickAuth?: () => void;
}

function safeReadFlag(key: string): boolean {
  if (typeof localStorage === 'undefined' || typeof localStorage.getItem !== 'function') {
    return false;
  }
  try {
    return localStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

function safeWriteDismissed(): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(DAY1_MISSION_DISMISSED_KEY, '1');
    localStorage.removeItem(DAY1_MISSION_REPLAY_KEY);
  } catch {
    // Non-blocking storage persistence
  }
}

export const Day1MissionStrip: React.FC<Day1MissionStripProps> = ({
  profile,
  firstTaskCompleted,
  onOpenGuide,
  onOpenQuickAuth,
}) => {
  const aiStatus = useAiCapabilityStatus();

  const [dismissed, setDismissed] = useState<boolean>(() =>
    safeReadFlag(DAY1_MISSION_DISMISSED_KEY)
  );
  const [replayActive, setReplayActive] = useState<boolean>(() =>
    safeReadFlag(DAY1_MISSION_REPLAY_KEY)
  );
  const [wordLookupUsed, setWordLookupUsed] = useState<boolean>(() =>
    hasEverUsedWordLookup()
  );
  const [guideVisited, setGuideVisited] = useState<boolean>(() =>
    safeReadFlag(GUIDE_VISITED_STORAGE_KEY)
  );
  const [fallbackAuthOpen, setFallbackAuthOpen] = useState(false);

  const syncFromStorage = useCallback(() => {
    setDismissed(safeReadFlag(DAY1_MISSION_DISMISSED_KEY));
    setReplayActive(safeReadFlag(DAY1_MISSION_REPLAY_KEY));
    setWordLookupUsed(hasEverUsedWordLookup());
    setGuideVisited(safeReadFlag(GUIDE_VISITED_STORAGE_KEY));
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleLookupUsed = () => {
      setWordLookupUsed(true);
    };
    const handleMissionUpdate = () => {
      syncFromStorage();
    };
    const handleStorage = (e: StorageEvent) => {
      if (
        !e.key ||
        e.key === DAY1_MISSION_DISMISSED_KEY ||
        e.key === DAY1_MISSION_REPLAY_KEY ||
        e.key === GUIDE_VISITED_STORAGE_KEY
      ) {
        syncFromStorage();
      }
    };

    window.addEventListener(WORD_LOOKUP_USED_EVENT, handleLookupUsed);
    window.addEventListener(DAY1_MISSION_UPDATE_EVENT, handleMissionUpdate);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(WORD_LOOKUP_USED_EVENT, handleLookupUsed);
      window.removeEventListener(DAY1_MISSION_UPDATE_EVENT, handleMissionUpdate);
      window.removeEventListener('storage', handleStorage);
    };
  }, [syncFromStorage]);

  const isWithin72hWindow = Boolean(
    profile?.firstDayCompletedAt &&
      Date.now() - profile.firstDayCompletedAt <= DAY1_WINDOW_MS
  );
  const shouldShow = (isWithin72hWindow || replayActive) && !dismissed;

  const goal1Done = Boolean(firstTaskCompleted);
  const goal2Done = Boolean(wordLookupUsed);
  const goal3Done = Boolean(guideVisited || aiStatus.isCloudLoggedIn);
  const completedCount =
    (goal1Done ? 1 : 0) + (goal2Done ? 1 : 0) + (goal3Done ? 1 : 0);
  const allCompleted = goal1Done && goal2Done && goal3Done;

  const handlePermanentDismiss = useCallback(() => {
    safeWriteDismissed();
    setReplayActive(false);
    setDismissed(true);
  }, []);

  useEffect(() => {
    if (!shouldShow || !allCompleted) return;
    const timer = window.setTimeout(() => {
      safeWriteDismissed();
      setReplayActive(false);
      setDismissed(true);
    }, CELEBRATION_DURATION_MS);
    return () => {
      window.clearTimeout(timer);
    };
  }, [allCompleted, shouldShow]);

  if (!shouldShow) {
    return null;
  }

  const handleGuideClick = () => {
    if (onOpenGuide) {
      onOpenGuide();
      return;
    }
    if (typeof window !== 'undefined') {
      window.location.hash = '#/me/guide';
    }
  };

  const handleAuthClick = () => {
    if (onOpenQuickAuth) {
      onOpenQuickAuth();
      return;
    }
    setFallbackAuthOpen(true);
  };

  return (
    <section
      data-day1-mission-strip="true"
      data-day1-mission-celebrating={allCompleted ? 'true' : undefined}
      aria-label="首日 3 步渐进探索"
      className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3 shadow-xs"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-7 h-7 rounded-lg bg-blue-600/10 text-blue-600 dark:text-blue-400 inline-flex items-center justify-center shrink-0">
            {allCompleted ? (
              <Sparkles className="w-4 h-4" />
            ) : (
              <Compass className="w-4 h-4" />
            )}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {allCompleted
                  ? '首日 3 步探索已全部解锁！'
                  : '新手 3 步快速熟悉闭环'}
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold tabular-nums">
                {completedCount} / 3
              </span>
            </div>
            {allCompleted && (
              <p className="text-xs text-emerald-700 dark:text-emerald-300 mt-0.5">
                你已解锁核心学习、随文查词与指南体系，本探索条将自动收起。
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          data-day1-mission-dismiss="true"
          onClick={handlePermanentDismiss}
          aria-label="关闭首日探索提示"
          title="永久关闭此探索提示"
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <ul className="space-y-2 text-sm leading-6">
        <li
          data-day1-mission-item="first_task"
          data-completed={goal1Done ? 'true' : 'false'}
          className="rounded-xl bg-slate-100/75 dark:bg-slate-800/55 px-3 py-2 flex items-center gap-2.5"
        >
          <span
            className={`w-5 h-5 rounded-full inline-flex items-center justify-center shrink-0 ${
              goal1Done
                ? 'bg-emerald-600 text-white'
                : 'text-slate-400 dark:text-slate-500'
            }`}
          >
            {goal1Done ? (
              <Check className="w-3.5 h-3.5" />
            ) : (
              <Circle className="w-4 h-4" />
            )}
          </span>
          <span
            className={
              goal1Done
                ? 'text-slate-500 dark:text-slate-400 line-through'
                : 'text-slate-800 dark:text-slate-200'
            }
          >
            完成今日第 1 个主任务
          </span>
        </li>

        <li
          data-day1-mission-item="word_lookup"
          data-completed={goal2Done ? 'true' : 'false'}
          className="rounded-xl bg-slate-100/75 dark:bg-slate-800/55 px-3 py-2 flex items-center gap-2.5"
        >
          <span
            className={`w-5 h-5 rounded-full inline-flex items-center justify-center shrink-0 ${
              goal2Done
                ? 'bg-emerald-600 text-white'
                : 'text-slate-400 dark:text-slate-500'
            }`}
          >
            {goal2Done ? (
              <Check className="w-3.5 h-3.5" />
            ) : (
              <Circle className="w-4 h-4" />
            )}
          </span>
          <span
            className={
              goal2Done
                ? 'text-slate-500 dark:text-slate-400 line-through'
                : 'text-slate-800 dark:text-slate-200'
            }
          >
            在任意英文词上双击（触屏长按）体验离线查词与语境精解
          </span>
        </li>

        <li
          data-day1-mission-item="guide_or_ai"
          data-completed={goal3Done ? 'true' : 'false'}
          className="rounded-xl bg-slate-100/75 dark:bg-slate-800/55 px-3 py-2 flex flex-wrap items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className={`w-5 h-5 rounded-full inline-flex items-center justify-center shrink-0 ${
                goal3Done
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-400 dark:text-slate-500'
              }`}
            >
              {goal3Done ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Circle className="w-4 h-4" />
              )}
            </span>
            <span
              className={
                goal3Done
                  ? 'text-slate-500 dark:text-slate-400 line-through'
                  : 'text-slate-800 dark:text-slate-200'
              }
            >
              浏览 2 分钟《上手指南》或连接云端 AI
            </span>
          </div>

          {!goal3Done && (
            <div className="flex items-center gap-2 pl-7 sm:pl-0 text-xs font-semibold">
              <button
                type="button"
                data-day1-open-guide="true"
                onClick={handleGuideClick}
                className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-300 transition"
              >
                上手指南 →
              </button>
              <button
                type="button"
                data-day1-open-auth="true"
                onClick={handleAuthClick}
                className="px-2.5 py-1 rounded-lg border border-indigo-500/35 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-600/10 inline-flex items-center gap-1 transition"
              >
                <Cloud className="w-3.5 h-3.5" />
                <span>连接云端 AI</span>
              </button>
            </div>
          )}
        </li>
      </ul>

      {fallbackAuthOpen && (
        <React.Suspense fallback={null}>
          <QuickCloudAuthSheet
            open={fallbackAuthOpen}
            onClose={() => setFallbackAuthOpen(false)}
            contextHint="登录后即可跨设备无损同步词卡进度，并免 Key 直享官方 AI 精批与语境查词。"
          />
        </React.Suspense>
      )}
    </section>
  );
};

export default Day1MissionStrip;
