import React, { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowRight, Star } from 'lucide-react';
import type { PracticeModuleId } from '../../app/Router';
import { db, loadHundredSentencesV6, loadParaphraseBankV6 } from '../../db/db';
import type { CurriculumManifestV6, InteractiveLesson } from '../../types/curriculum';
import {
  PRACTICE_CATALOG,
  PRACTICE_GROUPS,
  type PracticeCardMeta,
} from './practiceCatalog';
import {
  computePracticeLessonLinkage,
  usePendingHomework,
} from './usePendingHomework';

interface PracticeHubViewProps {
  curriculum: CurriculumManifestV6;
  onStartHomework: (
    mod: NonNullable<InteractiveLesson['arenaJumpModule']>,
    lessonId: string
  ) => void;
  onOpenFreePractice: (
    mod: Exclude<PracticeModuleId, 'fsrs'>,
    filterTag?: string
  ) => void;
}

export const PracticeHubView: React.FC<PracticeHubViewProps> = ({
  curriculum,
  onStartHomework,
  onOpenFreePractice,
}) => {
  const { pendingByModule } = usePendingHomework(curriculum);

  const [packTotals, setPackTotals] = useState<{
    paraphraseBatches: number;
    sentencesTotal: number;
  } | null>(null);

  useEffect(() => {
    let mounted = true;
    void Promise.all([loadParaphraseBankV6(), loadHundredSentencesV6()])
      .then(([paraBank, sentPack]) => {
        if (!mounted) return;
        const paraphraseBatches = paraBank.units.reduce(
          (sum, u) => sum + Math.ceil(u.pairs.length / 5),
          0
        );
        setPackTotals({
          paraphraseBatches,
          sentencesTotal: sentPack.sentences.length,
        });
      })
      .catch(() => {
        if (mounted) setPackTotals({ paraphraseBatches: 0, sentencesTotal: 0 });
      });
    return () => {
      mounted = false;
    };
  }, []);

  const dbStats = useLiveQuery(async () => {
    const [
      listeningTotal,
      readingTotal,
      writingItems,
      speakingTotal,
      itemProgress,
      writingDrafts,
      speakingTakes,
    ] = await Promise.all([
      db.listeningItems.count(),
      db.readingItems.count(),
      db.writingItems.toArray(),
      db.speakingItems.count(),
      db.itemProgress.toArray(),
      db.writingDrafts.toArray(),
      db.speakingTakes.toArray(),
    ]);

    const task1Ids = new Set(
      writingItems.filter((w) => w.taskType === 'task1').map((w) => w.itemId)
    );
    const task2Ids = new Set(
      writingItems.filter((w) => w.taskType === 'task2').map((w) => w.itemId)
    );

    const doneByModule = {
      paraphrase: new Set<string>(),
      sentences100: new Set<string>(),
      listening: new Set<string>(),
      reading: new Set<string>(),
    };

    for (const row of itemProgress) {
      if (row.attempts <= 0) continue;
      if (row.module === 'paraphrase') doneByModule.paraphrase.add(row.itemId);
      else if (row.module === 'sentences100') doneByModule.sentences100.add(row.itemId);
      else if (row.module === 'listening') doneByModule.listening.add(row.itemId);
      else if (row.module === 'reading') doneByModule.reading.add(row.itemId);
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
      if (!take.topicId.includes('#d') && take.durationSec > 0) {
        doneSpeaking.add(take.topicId);
      }
    }

    return {
      listening: { done: doneByModule.listening.size, total: listeningTotal },
      reading: { done: doneByModule.reading.size, total: readingTotal },
      writing_task1: { done: doneTask1.size, total: task1Ids.size },
      writing_task2: { done: doneTask2.size, total: task2Ids.size },
      speaking: { done: doneSpeaking.size, total: speakingTotal },
      paraphraseDone: doneByModule.paraphrase.size,
      sentencesDone: doneByModule.sentences100.size,
    };
  }, []);

  const getCardCountText = (card: PracticeCardMeta): string => {
    if (card.key === 'paraphrase') {
      if (!packTotals || !dbStats) return '加载中…';
      return `已做 ${Math.min(dbStats.paraphraseDone, packTotals.paraphraseBatches)} / ${packTotals.paraphraseBatches} ${card.unitSuffix}`;
    }
    if (card.key === 'sentences100') {
      if (!packTotals || !dbStats) return '加载中…';
      return `已做 ${Math.min(dbStats.sentencesDone, packTotals.sentencesTotal)} / ${packTotals.sentencesTotal} ${card.unitSuffix}`;
    }
    if (!dbStats) return '加载中…';
    const pair = dbStats[card.key];
    return `已做 ${Math.min(pair.done, pair.total)} / ${pair.total} ${card.unitSuffix}`;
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

          <button
            type="button"
            onClick={() => onOpenFreePractice(card.practiceModule, card.filterTag)}
            className="px-3.5 py-1.5 rounded-xl bg-blue-600/10 hover:bg-blue-600 text-blue-700 dark:text-blue-300 hover:text-white text-xs font-bold inline-flex items-center gap-1 transition ml-auto"
          >
            <span>自由练习</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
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
