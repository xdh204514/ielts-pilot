import React, { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowRight, Star } from 'lucide-react';
import type { PracticeModuleId } from '../../app/Router';
import { db, loadHundredSentencesV6, loadParaphraseBankV6 } from '../../db/db';
import type {
  CurriculumManifestV6,
  InteractiveLesson,
  StageId,
} from '../../types/curriculum';
import type { UserProfileRecord } from '../../types/pack';
import { computeCourseUnlockState } from '../lesson/grading';
import {
  PRACTICE_CATALOG,
  PRACTICE_GROUPS,
  type PracticeCardMeta,
} from './practiceCatalog';
import {
  buildValidParaphraseBatchIds,
  computePracticeLessonLinkage,
  computeUnlockedListeningProgress,
  countCompletedParaphraseBatches,
  usePendingHomework,
} from './usePendingHomework';

interface PracticeHubViewProps {
  curriculum: CurriculumManifestV6;
  profile?: UserProfileRecord;
  onStartHomework: (
    mod: NonNullable<InteractiveLesson['arenaJumpModule']>,
    lessonId: string
  ) => void;
  onOpenFreePractice: (
    mod: Exclude<PracticeModuleId, 'fsrs'>,
    filterTag?: string,
    writingMode?: 'desk' | 'dictogloss'
  ) => void;
}

export const PracticeHubView: React.FC<PracticeHubViewProps> = ({
  curriculum,
  profile,
  onStartHomework,
  onOpenFreePractice,
}) => {
  const { progressRows, pendingByModule } = usePendingHomework(curriculum);

  const unlockedStages = useMemo(() => {
    const starsByLesson = new Map<string, 0 | 1 | 2 | 3>();
    for (const r of progressRows) {
      if (r.status === 'completed' && (r.stars ?? 0) > 0) {
        starsByLesson.set(r.lessonId, (r.stars ?? 0) as 0 | 1 | 2 | 3);
      }
    }
    const confirmedExempt = new Set<StageId>(profile?.roadmap?.exemptStageIds || []);
    return computeCourseUnlockState({
      stages: curriculum.stages,
      lessonIndex: curriculum.lessonIndex,
      starsByLesson,
      confirmedExemptStages: confirmedExempt,
    }).unlockedStages;
  }, [curriculum.lessonIndex, curriculum.stages, profile?.roadmap?.exemptStageIds, progressRows]);

  const [packTotals, setPackTotals] = useState<{
    paraphraseBatchIds: Set<string>;
    sentenceIds: Set<string>;
  } | null>(null);

  useEffect(() => {
    let mounted = true;
    void Promise.all([loadParaphraseBankV6(), loadHundredSentencesV6()])
      .then(([paraBank, sentPack]) => {
        if (!mounted) return;
        setPackTotals({
          paraphraseBatchIds: buildValidParaphraseBatchIds(paraBank),
          sentenceIds: new Set(sentPack.sentences.map((s) => s.sentenceId)),
        });
      })
      .catch(() => {
        if (mounted) {
          setPackTotals({
            paraphraseBatchIds: new Set(),
            sentenceIds: new Set(),
          });
        }
      });
    return () => {
      mounted = false;
    };
  }, []);

  const dbStats = useLiveQuery(async () => {
    const [
      listeningItems,
      readingItems,
      writingItems,
      speakingItems,
      itemProgress,
      writingDrafts,
      speakingTakes,
    ] = await Promise.all([
      db.listeningItems.toArray(),
      db.readingItems.toArray(),
      db.writingItems.toArray(),
      db.speakingItems.toArray(),
      db.itemProgress.toArray(),
      db.writingDrafts.toArray(),
      db.speakingTakes.toArray(),
    ]);

    const readingIds = new Set(readingItems.map((r) => r.itemId));
    const speakingIds = new Set(speakingItems.map((s) => s.itemId));
    const task1Ids = new Set(
      writingItems.filter((w) => w.taskType === 'task1').map((w) => w.itemId)
    );
    const task2Ids = new Set(
      writingItems.filter((w) => w.taskType === 'task2').map((w) => w.itemId)
    );

    const doneReading = new Set<string>();
    const doneSentencesRaw = new Set<string>();
    for (const row of itemProgress) {
      if (row.attempts <= 0) continue;
      if (row.module === 'reading' && readingIds.has(row.itemId)) {
        doneReading.add(row.itemId);
      } else if (row.module === 'sentences100') {
        doneSentencesRaw.add(row.itemId);
      }
    }

    const doneTask1 = new Set<string>();
    const doneTask2 = new Set<string>();
    for (const draft of writingDrafts) {
      if (draft.wordCount <= 0) continue;
      const basePromptId = draft.draftId.split(':')[0];
      if (draft.taskType === 'task1' && task1Ids.has(basePromptId)) {
        doneTask1.add(basePromptId);
      } else if (draft.taskType === 'task2' && task2Ids.has(basePromptId)) {
        doneTask2.add(basePromptId);
      }
    }

    const doneSpeaking = new Set<string>();
    for (const take of speakingTakes) {
      if (!take.topicId.includes('#d') && take.durationSec > 0 && speakingIds.has(take.topicId)) {
        doneSpeaking.add(take.topicId);
      }
    }

    return {
      listeningItems,
      itemProgress,
      reading: { done: doneReading.size, total: readingIds.size },
      writing_task1: { done: doneTask1.size, total: task1Ids.size },
      writing_task2: { done: doneTask2.size, total: task2Ids.size },
      speaking: { done: doneSpeaking.size, total: speakingIds.size },
      doneSentencesRaw,
    };
  }, []);

  const getCardCountText = (card: PracticeCardMeta): string => {
    if (!dbStats) return '加载中…';

    if (card.key === 'paraphrase') {
      if (!packTotals) return '加载中…';
      const doneBatches = countCompletedParaphraseBatches(
        dbStats.itemProgress,
        packTotals.paraphraseBatchIds
      );
      return `已做 ${doneBatches} / ${packTotals.paraphraseBatchIds.size} ${card.unitSuffix}`;
    }

    if (card.key === 'sentences100') {
      if (!packTotals) return '加载中…';
      let doneSentences = 0;
      for (const sid of dbStats.doneSentencesRaw) {
        if (packTotals.sentenceIds.has(sid)) doneSentences++;
      }
      return `已做 ${doneSentences} / ${packTotals.sentenceIds.size} ${card.unitSuffix}`;
    }

    if (card.key === 'listening') {
      const lisProg = computeUnlockedListeningProgress({
        listeningItems: dbStats.listeningItems,
        progressRows: dbStats.itemProgress,
        unlockedStages,
      });
      return `已解锁场景已做 ${lisProg.done} / ${lisProg.total} ${card.unitSuffix}`;
    }

    const pair = dbStats[card.key];
    return `已做 ${pair.done} / ${pair.total} ${card.unitSuffix}`;
  };

  const renderCard = (card: PracticeCardMeta) => {
    const CardIcon = card.Icon;
    const linkage = computePracticeLessonLinkage(curriculum.lessonIndex, card.arenaModule);
    const pendingList = pendingByModule.get(card.arenaModule) ?? [];

    return (
      <div
        key={card.key}
        className="p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between gap-4 shadow-2xs hover:border-blue-400 dark:hover:border-blue-500/70 transition"
      >
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className={`w-9 h-9 rounded-xl flex items-center justify-center ${card.accentClass}`}>
              <CardIcon className="w-5 h-5" />
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[11px] font-mono font-bold text-slate-600 dark:text-slate-300">
              {getCardCountText(card)}
            </span>
          </div>

          <div>
            <div className="text-xs font-bold text-blue-600 dark:text-blue-400">
              {linkage.label}
            </div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white mt-0.5">
              {card.title}
            </h3>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {card.desc}
          </p>
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800/80">
          {pendingList.length > 0 ? (
            <div className="flex flex-wrap items-center gap-1.5">
              {pendingList.slice(0, 2).map((entry) => (
                <button
                  key={entry.lesson.lessonId}
                  type="button"
                  onClick={() => onStartHomework(card.arenaModule, entry.lesson.lessonId)}
                  className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500 text-amber-800 dark:text-amber-300 hover:text-slate-950 text-xs font-extrabold inline-flex items-center gap-1 transition"
                >
                  <Star className="w-3 h-3 fill-current" />
                  <span>{entry.lesson.lessonId} 待完成</span>
                </button>
              ))}
            </div>
          ) : (
            <span className="text-[11px] text-slate-400">随时加练不改星级</span>
          )}

          {card.key === 'writing_task1' || card.key === 'writing_task2' ? (
            <div className="flex items-center gap-1.5 ml-auto">
              <button
                type="button"
                onClick={() =>
                  onOpenFreePractice(card.practiceModule, card.filterTag, 'dictogloss')
                }
                className="px-3 py-1.5 rounded-xl bg-violet-600/12 hover:bg-violet-600 text-violet-700 dark:text-violet-300 hover:text-white text-xs font-bold transition"
              >
                范文复原
              </button>
              <button
                type="button"
                onClick={() =>
                  onOpenFreePractice(card.practiceModule, card.filterTag, 'desk')
                }
                className="px-3 py-1.5 rounded-xl bg-blue-600/10 hover:bg-blue-600 text-blue-700 dark:text-blue-300 hover:text-white text-xs font-bold inline-flex items-center gap-1 transition"
              >
                <span>写作台</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onOpenFreePractice(card.practiceModule, card.filterTag)}
              className="px-3.5 py-1.5 rounded-xl bg-blue-600/10 hover:bg-blue-600 text-blue-700 dark:text-blue-300 hover:text-white text-xs font-bold inline-flex items-center gap-1 transition ml-auto"
            >
              <span>自由练习</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
        这里是各课作业的题池，也可以随时自由加练，不影响课程星级。
      </p>

      {PRACTICE_GROUPS.map((group) => {
        const cards = PRACTICE_CATALOG.filter((c) => c.group === group.key);
        return (
          <section key={group.key} className="space-y-3">
            <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
              {group.title}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {cards.map(renderCard)}
            </div>
          </section>
        );
      })}
    </div>
  );
};
