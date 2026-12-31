import {
  createEmptyCard,
  fsrs,
  generatorParameters,
  Rating,
  type Card,
  type Grade,
  type State,
} from 'ts-fsrs';
import {
  aggregateDailyActivityForDay,
  db,
  generateUuidV7,
  getStudyDayKey,
  nextMonotonicTimestamp,
  normalizeFsrsHeadword,
} from '../db/db';
import { shuffleOptions } from './shuffle';
import { advanceSpellingRamp } from './spellingRamp';
import type { CardKind, FsrsCardRecord, ReviewLogRecord } from '../types/pack';

export const MAX_CONCEPT_CARDS_PER_BATCH = 4;

export function isConceptFsrsCard(rec: Pick<FsrsCardRecord, 'cardType' | 'snapshot'>): boolean {
  return (
    rec.cardType === 'root' ||
    rec.cardType === 'rule' ||
    rec.snapshot.cardKind === 'concept' ||
    rec.snapshot.cardKind === 'root' ||
    rec.snapshot.cardKind === 'rule'
  );
}

/**
 * V9 Concept Card Rating Cap: MCQ concept cards (`root` / `rule` / `concept`)
 * answered right strictly cap at `Good (3)` (never `Easy (4)`), and wrong answers map to `Again (1)`.
 */
export function computeConceptAutoRating(isCorrect: boolean, _elapsedMs?: number): 1 | 3 {
  return isCorrect ? 3 : 1;
}

/**
 * F-A: Mixes due vocab/collocation/sentence cards with concept cards so that
 * any single batch of `batchSize` (15) contains AT MOST `maxConceptPerBatch` (4) concept cards.
 */
export function buildMixedFsrsBatchQueue(
  dueCards: readonly FsrsCardRecord[],
  batchSize = 15,
  maxConceptPerBatch = MAX_CONCEPT_CARDS_PER_BATCH
): FsrsCardRecord[] {
  if (dueCards.length === 0 || batchSize <= 0) return [];
  const capConcept = Math.max(0, Math.min(batchSize, maxConceptPerBatch));
  const concepts: FsrsCardRecord[] = [];
  const others: FsrsCardRecord[] = [];

  for (const c of dueCards) {
    if (isConceptFsrsCard(c)) {
      concepts.push(c);
    } else {
      others.push(c);
    }
  }

  const pickedConcepts = concepts.slice(0, capConcept);
  const pickedOthers = others.slice(0, Math.max(0, batchSize - pickedConcepts.length));

  if (pickedConcepts.length === 0) return pickedOthers;
  if (pickedOthers.length === 0) return pickedConcepts;

  // Interleave concept cards evenly among vocab cards so a batch never feels clumped
  const mixed: FsrsCardRecord[] = [];
  const stride = Math.max(1, Math.floor(pickedOthers.length / pickedConcepts.length));
  let cIdx = 0;
  for (let oIdx = 0; oIdx < pickedOthers.length; oIdx++) {
    mixed.push(pickedOthers[oIdx]);
    if ((oIdx + 1) % stride === 0 && cIdx < pickedConcepts.length) {
      mixed.push(pickedConcepts[cIdx++]);
    }
  }
  while (cIdx < pickedConcepts.length) {
    mixed.push(pickedConcepts[cIdx++]);
  }
  return mixed;
}

/**
 * F-A: Shuffles concept card options on every review and guarantees the resulting order
 * differs from `previousOrder` whenever `options.length >= 2`.
 */
export function shuffleConceptOptionsForReview(
  options: readonly string[],
  correctIndex: number,
  seed: string,
  previousOrder?: readonly string[]
): { options: string[]; correctIndex: number; rawIndices: number[] } {
  if (options.length < 2) {
    return {
      options: [...options],
      correctIndex,
      rawIndices: options.map((_, i) => i),
    };
  }
  const base = shuffleOptions([...options], correctIndex, seed);
  const compareAgainst =
    previousOrder && previousOrder.length === options.length ? previousOrder : null;

  if (
    compareAgainst &&
    base.options.every((opt, idx) => opt === compareAgainst[idx])
  ) {
    // Deterministically rotate by 1 slot (and rawIndices in lockstep!) so consecutive reviews NEVER repeat the same order
    const rotated = [...base.options.slice(1), base.options[0]];
    const rotatedRawIndices = [...base.map.slice(1), base.map[0]];
    const nextCorrect = (base.correctIndex - 1 + rotated.length) % rotated.length;
    return { options: rotated, correctIndex: nextCorrect, rawIndices: rotatedRawIndices };
  }
  return { options: base.options, correctIndex: base.correctIndex, rawIndices: base.map };
}

export function requiresMandatoryTyping(cardKind: CardKind): boolean {
  return cardKind === 'listening_spell';
}

export function getAllowedFsrsRatings(params: {
  spellOk: boolean;
  firstKeyLatencyMs?: number | null;
  isConceptCard?: boolean;
}): Array<1 | 2 | 3 | 4> {
  if (!params.spellOk) {
    return [1, 2];
  }
  if (params.isConceptCard) {
    return [1, 2, 3];
  }
  if (
    typeof params.firstKeyLatencyMs === 'number' &&
    Number.isFinite(params.firstKeyLatencyMs) &&
    params.firstKeyLatencyMs > 8000
  ) {
    return [1, 2, 3];
  }
  return [1, 2, 3, 4];
}

export const FSRS_PARAMETERS = generatorParameters({
  enable_fuzz: true,
  enable_short_term: true,
});

const scheduler = fsrs(FSRS_PARAMETERS);

const MS_PER_DAY = 86_400_000;

function computeElapsedDays(lastReviewMs: number | undefined, nowMs: number): number {
  if (typeof lastReviewMs !== 'number' || !Number.isFinite(lastReviewMs)) return 0;
  return Math.max(0, Math.round((nowMs - lastReviewMs) / MS_PER_DAY));
}

export function toTsFsrsCard(rec: FsrsCardRecord): Card {
  return {
    due: new Date(rec.due),
    stability: rec.stability,
    difficulty: rec.difficulty,
    scheduled_days: rec.scheduled_days,
    learning_steps: rec.learning_steps ?? 0,
    reps: rec.reps,
    lapses: rec.lapses,
    state: (rec.state >= 0 && rec.state <= 3 ? rec.state : 0) as State,
    last_review: rec.last_review ? new Date(rec.last_review) : undefined,
  };
}

export function formatIntervalDiff(fromMs: number, toMs: number): string {
  const diffMin = Math.max(1, Math.round((toMs - fromMs) / 60000));
  if (diffMin < 60) return `${diffMin} 分钟后`;
  const diffHours = Math.round(diffMin / 60);
  if (diffHours < 24) return `${diffHours} 小时后`;
  const diffDays = Math.round(diffHours / 24);
  if (diffDays < 30) return `${diffDays} 天后`;
  const diffMonths = (diffDays / 30).toFixed(1);
  return `${diffMonths} 个月后`;
}

export interface GradePreviewOption {
  grade: Grade;
  ratingNum: 1 | 2 | 3 | 4;
  keyHint: '1' | '2' | '3' | '4';
  label: string;
  intervalText: string;
}

export function previewCardGrades(rec: FsrsCardRecord, now: Date = new Date()): GradePreviewOption[] {
  const card = toTsFsrsCard(rec);
  const outcomes = scheduler.repeat(card, now);
  const nowMs = now.getTime();

  return [
    {
      grade: Rating.Again,
      ratingNum: 1,
      keyHint: '1',
      label: '忘了重来',
      intervalText: formatIntervalDiff(nowMs, outcomes[Rating.Again].card.due.getTime()),
    },
    {
      grade: Rating.Hard,
      ratingNum: 2,
      keyHint: '2',
      label: '有点吃力',
      intervalText: formatIntervalDiff(nowMs, outcomes[Rating.Hard].card.due.getTime()),
    },
    {
      grade: Rating.Good,
      ratingNum: 3,
      keyHint: '3',
      label: '记得良好',
      intervalText: formatIntervalDiff(nowMs, outcomes[Rating.Good].card.due.getTime()),
    },
    {
      grade: Rating.Easy,
      ratingNum: 4,
      keyHint: '4',
      label: '瞬间秒答',
      intervalText: formatIntervalDiff(nowMs, outcomes[Rating.Easy].card.due.getTime()),
    },
  ];
}

export interface FsrsUndoToken {
  previousCard: FsrsCardRecord;
  reviewEventId: string;
  mistakeEventId?: string;
  practiceOnly?: boolean;
  countedAsCorrect?: boolean;
}

export interface GradeFsrsOptions {
  spellOk?: boolean;
  typedPractice?: boolean;
  countedAsCorrect?: boolean;
  firstKeyLatencyMs?: number | null;
  isPracticeAhead?: boolean;
  lastOptionOrder?: string[];
  now?: Date;
}

export async function gradeFsrsCard(
  rec: FsrsCardRecord,
  ratingNum: 1 | 2 | 3 | 4,
  mistakeEventId?: string,
  options?: GradeFsrsOptions
): Promise<FsrsUndoToken> {
  const allowed = getAllowedFsrsRatings({
    spellOk: options?.spellOk ?? true,
    firstKeyLatencyMs: options?.firstKeyLatencyMs,
    isConceptCard: isConceptFsrsCard(rec),
  });
  if (!allowed.includes(ratingNum)) {
    throw new Error(
      `FSRS rating ${ratingNum} is not permitted (allowed: ${allowed.join(',')})`
    );
  }

  const now = options?.now ?? new Date();
  const nowMs = now.getTime();
  const reviewEventId = generateUuidV7(nowMs);
  const isPracticeOnly = Boolean(options?.isPracticeAhead && rec.due > nowMs);
  const countedAsCorrect =
    options?.countedAsCorrect ?? Boolean((options?.spellOk ?? true) && ratingNum >= 3);

  if (isPracticeOnly) {
    // B8: Unexpired practice-ahead cards MUST NOT mutate FSRS scheduling fields!
    await db.reviewLogs.put({
      eventId: reviewEventId,
      cardId: rec.cardId,
      rating: ratingNum,
      practiceOnly: true,
      clientTs: nowMs,
      synced: 0,
    });
    return {
      previousCard: rec,
      reviewEventId,
      mistakeEventId,
      practiceOnly: true,
      countedAsCorrect,
    };
  }

  const gradeMap: Record<1 | 2 | 3 | 4, Grade> = {
    1: Rating.Again,
    2: Rating.Hard,
    3: Rating.Good,
    4: Rating.Easy,
  };
  const next = scheduler.next(toTsFsrsCard(rec), now, gradeMap[ratingNum]).card;
  const shouldAdvanceRamp =
    rec.snapshot.cardKind === 'listening_spell' ||
    (rec.cardType === 'colloc' && Boolean(options?.typedPractice));
  const nextRamp = shouldAdvanceRamp
    ? advanceSpellingRamp(
        { tier: rec.spellingTier, consecutiveCorrect: rec.spellingStreak },
        Boolean((options?.spellOk ?? true) && ratingNum >= 3)
      )
    : null;

  const nextTotalWrong =
    ratingNum === 1 ? (rec.totalWrongCount ?? 0) + 1 : rec.totalWrongCount;
  const nextConsecutiveWrong =
    ratingNum === 1
      ? (rec.consecutiveWrongCount ?? 0) + 1
      : ratingNum >= 3
        ? 0
        : rec.consecutiveWrongCount;

  const updatedRecord: FsrsCardRecord = {
    ...rec,
    headword: rec.headword || normalizeFsrsHeadword(rec.snapshot.word, rec.snapshot.answers?.[0]),
    errataUpdated: false,
    lastOptionOrder: options?.lastOptionOrder ?? rec.lastOptionOrder,
    spellingTier: nextRamp ? nextRamp.tier : rec.spellingTier,
    spellingStreak: nextRamp ? nextRamp.consecutiveCorrect : rec.spellingStreak,
    due: next.due.getTime(),
    stability: next.stability,
    difficulty: next.difficulty,
    elapsed_days: computeElapsedDays(rec.last_review, nowMs),
    scheduled_days: next.scheduled_days,
    learning_steps: next.learning_steps ?? 0,
    reps: next.reps,
    lapses: next.lapses,
    ...(nextTotalWrong !== undefined ? { totalWrongCount: nextTotalWrong } : {}),
    ...(nextConsecutiveWrong !== undefined ? { consecutiveWrongCount: nextConsecutiveWrong } : {}),
    state: next.state,
    last_review: next.last_review ? next.last_review.getTime() : nowMs,
    updatedAt: nextMonotonicTimestamp(rec.updatedAt, nowMs),
  };

  await db.transaction('rw', [db.fsrsCards, db.reviewLogs], async () => {
    await db.fsrsCards.put(updatedRecord);
    await db.reviewLogs.put({
      eventId: reviewEventId,
      cardId: rec.cardId,
      rating: ratingNum,
      clientTs: nowMs,
      synced: 0,
    });
  });

  return {
    previousCard: rec,
    reviewEventId,
    mistakeEventId,
    practiceOnly: false,
    countedAsCorrect,
  };
}

// Idempotent Cmd+Z Soft-Revoke Undo: rolls back FSRS card state, marks reviewLogs/mistakeLedger with revokedAt (NEVER physical delete), and decrements shard/summary activity!
export async function undoFsrsGrade(token: FsrsUndoToken): Promise<void> {
  const revokedAt = Date.now();
  await db.transaction(
    'rw',
    [
      db.fsrsCards,
      db.reviewLogs,
      db.mistakeLedger,
      db.dailyActivity,
      db.dailyActivityShards,
      db.profile,
    ],
    async () => {
      const existingLog = await db.reviewLogs.get(token.reviewEventId);
      const curCard = await db.fsrsCards.get(token.previousCard.cardId);
      const rolledBackCard: FsrsCardRecord = {
        ...token.previousCard,
        headword:
          token.previousCard.headword ||
          normalizeFsrsHeadword(
            token.previousCard.snapshot.word,
            token.previousCard.snapshot.answers?.[0]
          ),
        updatedAt: nextMonotonicTimestamp(
          Math.max(curCard?.updatedAt ?? 0, token.previousCard.updatedAt ?? 0),
          revokedAt
        ),
      };
      await db.fsrsCards.put(rolledBackCard);

      const wasNewlyRevoked = Boolean(existingLog && !existingLog.revokedAt);
      if (existingLog && !existingLog.revokedAt) {
        await db.reviewLogs.update(token.reviewEventId, { revokedAt });
      }
      if (token.mistakeEventId) {
        const existingMistake = await db.mistakeLedger.get(token.mistakeEventId);
        if (existingMistake && !existingMistake.revokedAt) {
          await db.mistakeLedger.update(token.mistakeEventId, { revokedAt });
        }
      }

      if (wasNewlyRevoked && existingLog) {
        const logDayKey = getStudyDayKey(new Date(existingLog.clientTs));
        const todayDayKey = getStudyDayKey();
        const prof = await db.profile.get('singleton');
        const deviceId = prof?.deviceId;
        if (deviceId) {
          let targetDayKey = logDayKey;
          let shard = await db.dailyActivityShards.get([targetDayKey, deviceId]);
          if ((!shard || shard.reviewsCount <= 0) && todayDayKey !== logDayKey) {
            targetDayKey = todayDayKey;
            shard = await db.dailyActivityShards.get([targetDayKey, deviceId]);
          }
          if (shard && shard.reviewsCount > 0) {
            await db.dailyActivityShards.put({
              ...shard,
              reviewsCount: Math.max(0, shard.reviewsCount - 1),
              updatedAt: nextMonotonicTimestamp(shard.updatedAt, revokedAt),
            });
            const allDayShards = await db.dailyActivityShards
              .where('dayKey')
              .equals(targetDayKey)
              .toArray();
            await db.dailyActivity.put(aggregateDailyActivityForDay(targetDayKey, allDayShards));
          }
        }
      }
    }
  );
}

// Multi-device Event-Sourced Monotonic Replay (ignores practiceOnly & revokedAt tombstones, clamps clock skew via Math.max(lastTs + 1, log.clientTs))
export function replayCardFromLogs(baseRec: FsrsCardRecord, logs: ReviewLogRecord[]): FsrsCardRecord {
  const scheduledLogs = logs.filter((l) => !l.practiceOnly && !l.revokedAt);
  if (scheduledLogs.length === 0) return baseRec;
  const sorted = [...scheduledLogs].sort((a, b) => a.clientTs - b.clientTs);
  let card = createEmptyCard(new Date(sorted[0].clientTs));
  let lastTs = sorted[0].clientTs - 1;

  const gradeMap: Record<1 | 2 | 3 | 4, Grade> = {
    1: Rating.Again,
    2: Rating.Hard,
    3: Rating.Good,
    4: Rating.Easy,
  };

  let prevReviewMs: number | undefined;
  for (const log of sorted) {
    const clampedTs = Math.max(lastTs + 1, log.clientTs);
    prevReviewMs = card.last_review ? card.last_review.getTime() : undefined;
    lastTs = clampedTs;
    card = scheduler.next(card, new Date(clampedTs), gradeMap[log.rating]).card;
  }

  return {
    ...baseRec,
    due: card.due.getTime(),
    stability: card.stability,
    difficulty: card.difficulty,
    elapsed_days: computeElapsedDays(prevReviewMs, lastTs),
    scheduled_days: card.scheduled_days,
    learning_steps: card.learning_steps ?? 0,
    reps: card.reps,
    lapses: card.lapses,
    state: card.state,
    last_review: card.last_review ? card.last_review.getTime() : lastTs,
  };
}
