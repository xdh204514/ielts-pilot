import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '../src/db/db';
import {
  gradeFsrsCard,
  previewCardGrades,
  replayCardFromLogs,
  undoFsrsGrade,
} from '../src/engine/fsrsScheduler';
import type { FsrsCardRecord } from '../src/types/pack';

function makeFreshCard(cardId = 'card:test_1', nowMs = 1_700_000_000_000): FsrsCardRecord {
  return {
    cardId,
    itemId: 'item:test_1',
    source: 'listening',
    snapshot: {
      cardKind: 'listening_spell',
      word: 'accommodation',
      prompt: '住宿',
      answers: ['accommodation'],
      phonetic: '/əˌkɒməˈdeɪʃn/',
      pos: 'n.',
      zhHint: '住宿',
      contextSentence: 'Campus accommodation is guaranteed.',
    },
    due: nowMs,
    stability: 0,
    difficulty: 0,
    elapsed_days: 0,
    scheduled_days: 0,
    learning_steps: 0,
    reps: 0,
    lapses: 0,
    state: 0,
  };
}

describe('fsrsScheduler engine', () => {
  beforeEach(async () => {
    await db.fsrsCards.clear();
    await db.reviewLogs.clear();
    await db.mistakeLedger.clear();
  });

  it('previews 4 distinct rating options and persists + undoes a grade transactionally', async () => {
    const card = makeFreshCard();
    await db.fsrsCards.put(card);

    const previews = previewCardGrades(card, new Date(card.due));
    expect(previews.map((p) => p.ratingNum)).toEqual([1, 2, 3, 4]);

    const undoToken = await gradeFsrsCard(card, 3);
    const updated = await db.fsrsCards.get(card.cardId);
    expect(updated?.reps).toBe(1);
    expect(await db.reviewLogs.count()).toBe(1);

    await undoFsrsGrade(undoToken);
    const rolledBack = await db.fsrsCards.get(card.cardId);
    expect(rolledBack?.reps).toBe(0);
    expect(await db.reviewLogs.count()).toBe(0);
  });

  it('clamps out-of-order / duplicate timestamps monotonically during log replay', () => {
    const base = makeFreshCard();
    const t0 = 1_700_000_000_000;
    const replayed = replayCardFromLogs(base, [
      { eventId: 'e2', cardId: base.cardId, rating: 3, clientTs: t0, synced: 0 },
      { eventId: 'e1', cardId: base.cardId, rating: 1, clientTs: t0, synced: 0 },
    ]);
    expect(replayed.reps).toBe(2);
    expect(replayed.due).toBeGreaterThan(t0);
  });
});
