import { useCallback, useEffect, useMemo, useState } from 'react';
import { db, generateUuidV7 } from '../../db/db';
import type { DrillResult, InteractiveLesson } from '../../types/curriculum';
import {
  computeLessonStarsFromAttempt,
  isDrillSolved,
  PRE_DRILL_STEPS_MASK,
  STEP_BIT,
} from './grading';

export interface RetryQueueEntry {
  retryId: string;
  drillIndex: number;
  attemptNumber: number;
  cleared: boolean;
}

export interface BlindRetypeEntry {
  drillIndex: number;
  attemptNumber: number;
  cleared: boolean;
}

export interface LessonAttemptSummary {
  attemptId: string;
  startedAt: number;
  finishedAt: number;
  stepsDoneMask: number;
  earnedStars: 0 | 1 | 2;
  solvedRatio: number;
  solvedSentenceIndices: number[];
  drillResults: Array<DrillResult & { drillIndex: number; kind: string; solved: boolean }>;
}

export function useLessonAttempt(params: {
  lesson: InteractiveLesson;
  currentStars: 0 | 1 | 2 | 3;
  previewOnly?: boolean;
}) {
  const { lesson, currentStars, previewOnly = false } = params;
  const [attemptId, setAttemptId] = useState(() => generateUuidV7());
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [stepsDoneMask, setStepsDoneMask] = useState<number>(
    currentStars >= 1 ? PRE_DRILL_STEPS_MASK | STEP_BIT[4] : 0
  );
  const [drillResults, setDrillResults] = useState<Record<number, DrillResult>>({});
  const [retryQueue, setRetryQueue] = useState<RetryQueueEntry[]>([]);
  const [blindRetypeQueue, setBlindRetypeQueue] = useState<BlindRetypeEntry[]>([]);

  // Restore unfinished step progress from db.lessonProgress (B4)
  useEffect(() => {
    let active = true;
    setAttemptId(generateUuidV7());
    setStartedAt(Date.now());
    setDrillResults({});
    setRetryQueue([]);
    setBlindRetypeQueue([]);

    if (previewOnly) {
      // Preview mode keeps freeNavigation unlocked across all tabs without pre-solving steps 1~3
      setStepsDoneMask(0);
      setStep(1);
      return;
    }

    if (currentStars >= 1) {
      setStepsDoneMask(PRE_DRILL_STEPS_MASK | STEP_BIT[4]);
      setStep(1);
      return;
    }

    void db.lessonProgress
      .get(lesson.lessonId)
      .then((row) => {
        if (!active) return;
        const mask = row?.stepsDone ?? 0;
        setStepsDoneMask(mask);
        if ((mask & STEP_BIT[1]) === 0) setStep(1);
        else if ((mask & STEP_BIT[2]) === 0) setStep(2);
        else if ((mask & STEP_BIT[3]) === 0) setStep(3);
        else setStep(4);
      })
      .catch(() => {
        if (active) {
          setStepsDoneMask(0);
          setStep(1);
        }
      });

    return () => {
      active = false;
    };
  }, [lesson.lessonId, currentStars, previewOnly]);

  const persistStepBit = useCallback(
    async (bit: 1 | 2 | 3 | 4) => {
      const nextMask = stepsDoneMask | STEP_BIT[bit];
      setStepsDoneMask(nextMask);
      if (previewOnly) return nextMask;

      const now = Date.now();
      const completedCount =
        ((nextMask & STEP_BIT[1]) ? 1 : 0) +
        ((nextMask & STEP_BIT[2]) ? 1 : 0) +
        ((nextMask & STEP_BIT[3]) ? 1 : 0) +
        ((nextMask & STEP_BIT[4]) ? 1 : 0);

      try {
        const prev = await db.lessonProgress.get(lesson.lessonId);
        await db.lessonProgress.put({
          lessonId: lesson.lessonId,
          stageId: lesson.stageId,
          status: prev?.status === 'completed' ? 'completed' : 'in_progress',
          stars: prev?.stars ?? 0,
          stepsDone: (prev?.stepsDone ?? 0) | nextMask,
          bestSolvedRatio: prev?.bestSolvedRatio,
          star3EvidenceAt: prev?.star3EvidenceAt,
          star3SelfReported: prev?.star3SelfReported,
          completedSteps: Math.max(prev?.completedSteps ?? 0, completedCount),
          enrolledVocabCount: prev?.enrolledVocabCount ?? 0,
          completedAt: prev?.completedAt,
          updatedAt: now,
        });
      } catch {
        // Non-blocking in unit test / memory environments
      }
      return nextMask;
    },
    [lesson.lessonId, lesson.stageId, previewOnly, stepsDoneMask]
  );

  const handleDrillResult = useCallback(
    (drillIndex: number, result: DrillResult) => {
      setDrillResults((prev) => ({ ...prev, [drillIndex]: result }));
      const drill = lesson.scaffoldedDrills[drillIndex];
      if (!drill) return;

      const isFinalAttempt =
        result.correct || result.revealed || result.skipped !== undefined;
      if (!isFinalAttempt) return;

      const solved = isDrillSolved(drill, result);
      if (!solved && !result.skipped) {
        // Enqueue into end-of-lesson retry queue if not already queued
        setRetryQueue((prev) => {
          if (prev.some((x) => x.drillIndex === drillIndex && !x.cleared)) return prev;
          return [
            ...prev,
            {
              retryId: `${lesson.lessonId}_retry_${drillIndex}_${prev.length + 2}`,
              drillIndex,
              attemptNumber: prev.filter((x) => x.drillIndex === drillIndex).length + 2,
              cleared: false,
            },
          ];
        });
      } else if (solved && drill.kind === 'dual_mode_sentence_builder') {
        // D7: Solved sentence builder gets queued once for blind keyboard retype
        setBlindRetypeQueue((prev) => {
          if (prev.some((x) => x.drillIndex === drillIndex)) return prev;
          return [...prev, { drillIndex, attemptNumber: 100, cleared: false }];
        });
      }
    },
    [lesson.lessonId, lesson.scaffoldedDrills]
  );

  const handleRetryResult = useCallback(
    (retryId: string, drillIndex: number, result: DrillResult) => {
      const drill = lesson.scaffoldedDrills[drillIndex];
      if (!drill) return;
      if (isDrillSolved(drill, result)) {
        setRetryQueue((prev) =>
          prev.map((r) => (r.retryId === retryId ? { ...r, cleared: true } : r))
        );
      } else if (result.revealed || (result.correct && !isDrillSolved(drill, result))) {
        // Still needed reveal/hints: bump attemptNumber so they can retry clean once more
        setRetryQueue((prev) =>
          prev.map((r) =>
            r.retryId === retryId ? { ...r, attemptNumber: r.attemptNumber + 1 } : r
          )
        );
      }
    },
    [lesson.scaffoldedDrills]
  );

  const handleBlindRetypeResult = useCallback(
    (drillIndex: number, result: DrillResult) => {
      const drill = lesson.scaffoldedDrills[drillIndex];
      if (!drill) return;
      if (result.correct && !result.revealed) {
        setBlindRetypeQueue((prev) =>
          prev.map((b) => (b.drillIndex === drillIndex ? { ...b, cleared: true } : b))
        );
      } else if (result.revealed) {
        setBlindRetypeQueue((prev) =>
          prev.map((b) =>
            b.drillIndex === drillIndex ? { ...b, attemptNumber: b.attemptNumber + 1 } : b
          )
        );
      }
    },
    [lesson.scaffoldedDrills]
  );

  const retryQueueCleared = retryQueue.every((r) => r.cleared);

  const liveStarsCalc = useMemo(() => {
    const entries = lesson.scaffoldedDrills.map((drill, idx) => ({
      drill,
      result: drillResults[idx],
    }));
    return computeLessonStarsFromAttempt({
      stepsDoneMask,
      drillEntries: entries,
      retryQueueCleared,
    });
  }, [lesson.scaffoldedDrills, drillResults, stepsDoneMask, retryQueueCleared]);

  const buildAttemptSummary = useCallback((): LessonAttemptSummary => {
    const solvedSentenceIndices: number[] = [];
    const serialized = lesson.scaffoldedDrills.map((drill, idx) => {
      const r: DrillResult = drillResults[idx] ?? {
        correct: false,
        attempts: 0,
        hintsUsed: 0,
        revealed: false,
      };
      const solved = isDrillSolved(drill, r);
      if (solved && drill.kind === 'dual_mode_sentence_builder') {
        solvedSentenceIndices.push(idx);
      }
      return {
        ...r,
        drillIndex: idx,
        kind: drill.kind,
        solved,
      };
    });

    return {
      attemptId,
      startedAt,
      finishedAt: Date.now(),
      stepsDoneMask: stepsDoneMask | STEP_BIT[4],
      earnedStars: liveStarsCalc.stars,
      solvedRatio: liveStarsCalc.solvedRatio,
      solvedSentenceIndices,
      drillResults: serialized,
    };
  }, [attemptId, startedAt, stepsDoneMask, liveStarsCalc, lesson.scaffoldedDrills, drillResults]);

  const restartDrillsAttempt = useCallback(() => {
    setAttemptId(generateUuidV7());
    setStartedAt(Date.now());
    setDrillResults({});
    setRetryQueue([]);
    setBlindRetypeQueue([]);
  }, []);

  return {
    attemptId,
    step,
    setStep,
    stepsDoneMask,
    persistStepBit,
    drillResults,
    retryQueue,
    blindRetypeQueue,
    liveStarsCalc,
    handleDrillResult,
    handleRetryResult,
    handleBlindRetypeResult,
    buildAttemptSummary,
    restartDrillsAttempt,
  };
}
