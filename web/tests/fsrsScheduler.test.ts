import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '../src/db/db';
import {
  getAllowedFsrsRatings,
  gradeFsrsCard,
  previewCardGrades,
  replayCardFromLogs,
  requiresMandatoryTyping,
  undoFsrsGrade,
} from '../src/engine/fsrsScheduler';
import type { FsrsCardRecord } from '../src/types/pack';

function makeFreshCard(cardId = 'spell:test_1', nowMs = 1_700_000_000_000): FsrsCardRecord {
  return {
    cardId,
    itemId: 'item:test_1',
    source: 'listening',
    cardType: 'spell',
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
    stability: 4.2,
    difficulty: 5.1,
    elapsed_days: 2,
    scheduled_days: 4,
    learning_steps: 0,
    reps: 2,
    lapses: 0,
    state: 2,
  };
}

describe('fsrsScheduler engine & B8 self-grading constraints', () => {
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

    const undoToken = await gradeFsrsCard(card, 3, undefined, { now: new Date(card.due + 1000) });
    const updated = await db.fsrsCards.get(card.cardId);
    expect(updated?.reps).toBe(3);
    expect(await db.reviewLogs.count()).toBe(1);

    await undoFsrsGrade(undoToken);
    const rolledBack = await db.fsrsCards.get(card.cardId);
    expect(rolledBack?.reps).toBe(2);
    const logsAfterUndo = await db.reviewLogs.toArray();
    expect(logsAfterUndo).toHaveLength(1);
    expect(typeof logsAfterUndo[0].revokedAt).toBe('number');
    expect(logsAfterUndo.filter((l) => !l.revokedAt)).toHaveLength(0);
  });

  it('B8: misspelled answers restrict gradeFsrsCard to 1 (Again) or 2 (Hard) only', async () => {
    const card = makeFreshCard();
    await db.fsrsCards.put(card);

    expect(getAllowedFsrsRatings({ spellOk: false })).toEqual([1, 2]);
    await expect(
      gradeFsrsCard(card, 3, undefined, { spellOk: false, now: new Date(card.due + 500) })
    ).rejects.toThrow();
    await expect(
      gradeFsrsCard(card, 4, undefined, { spellOk: false, now: new Date(card.due + 500) })
    ).rejects.toThrow();

    await gradeFsrsCard(card, 2, undefined, { spellOk: false, now: new Date(card.due + 500) });
    const afterHard = await db.fsrsCards.get(card.cardId);
    expect(afterHard?.reps).toBe(3);
  });

  it('B8: slow first-key latency (>8s) caps rating at 3 (Good) and blocks 4 (Easy)', async () => {
    const card = makeFreshCard();
    await db.fsrsCards.put(card);

    expect(getAllowedFsrsRatings({ spellOk: true, firstKeyLatencyMs: 8500 })).toEqual([1, 2, 3]);
    await expect(
      gradeFsrsCard(card, 4, undefined, {
        spellOk: true,
        firstKeyLatencyMs: 8500,
        now: new Date(card.due + 500),
      })
    ).rejects.toThrow();
  });

  it('B8 / P0-3: mandatory-typing applies strictly to listening_spell (sentence_build uses active self-rating)', () => {
    expect(requiresMandatoryTyping('listening_spell')).toBe(true);
    expect(requiresMandatoryTyping('sentence_build')).toBe(false);
    expect(requiresMandatoryTyping('reading_synonym')).toBe(false);
    expect(requiresMandatoryTyping('writing_collocation')).toBe(false);
  });

  it('B8: practice-ahead review of an unexpired card does NOT alter due or stability', async () => {
    const nowMs = 1_700_000_000_000;
    const futureDue = nowMs + 3 * 24 * 3600 * 1000;
    const card = makeFreshCard('card:ahead_1', futureDue);
    await db.fsrsCards.put(card);

    await gradeFsrsCard(card, 4, undefined, {
      spellOk: true,
      isPracticeAhead: true,
      now: new Date(nowMs),
    });

    const after = await db.fsrsCards.get(card.cardId);
    expect(after?.due).toBe(futureDue);
    expect(after?.stability).toBe(card.stability);
    expect(after?.reps).toBe(card.reps);

    const logs = await db.reviewLogs.toArray();
    expect(logs).toHaveLength(1);
    expect(logs[0].practiceOnly).toBe(true);

    // Practice-only logs must also be ignored during replayCardFromLogs
    const replayed = replayCardFromLogs(card, logs);
    expect(replayed.due).toBe(futureDue);
    expect(replayed.stability).toBe(card.stability);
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
    expect(Number.isFinite(replayed.elapsed_days)).toBe(true);
  });

  it('FSRS-6 (ts-fsrs 6.x) upgrades legacy IndexedDB cards cleanly while keeping elapsed_days schema compatibility', async () => {
    const lastReview = 1_700_000_000_000;
    const reviewNow = lastReview + 5 * 86_400_000;
    const legacyCard: FsrsCardRecord = {
      ...makeFreshCard('card:legacy_v5', reviewNow),
      last_review: lastReview,
      elapsed_days: 2,
    };
    await db.fsrsCards.put(legacyCard);

    await gradeFsrsCard(legacyCard, 3, undefined, { now: new Date(reviewNow) });
    const upgraded = await db.fsrsCards.get(legacyCard.cardId);
    expect(upgraded).toBeDefined();
    expect(upgraded?.reps).toBe(3);
    expect(upgraded?.elapsed_days).toBe(5);
    expect(upgraded?.due).toBeGreaterThan(reviewNow);
    expect(Number.isFinite(upgraded?.stability)).toBe(true);
    expect(Number.isFinite(upgraded?.difficulty)).toBe(true);
  });
});
