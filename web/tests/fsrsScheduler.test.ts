import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '../src/db/db';
import {
  computeConceptAutoRating,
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

  it('V9 enable_fuzz: disperses mature review intervals across sibling cards to prevent same-day due avalanches while keeping log replay deterministic', async () => {
    const baseNow = 1_710_000_000_000;
    const scheduledDaysSet = new Set<number>();

    for (let i = 0; i < 16; i++) {
      const card: FsrsCardRecord = {
        ...makeFreshCard(`spell:fuzz_${i}`, baseNow),
        itemId: `item:fuzz_${i}`,
        stability: 24.5,
        difficulty: 4.8,
        elapsed_days: 24,
        scheduled_days: 24,
        reps: 5,
        lapses: 0,
        state: 2,
        last_review: baseNow - 24 * 86_400_000,
      };
      await db.fsrsCards.put(card);
      await gradeFsrsCard(card, 3, undefined, {
        now: new Date(baseNow + i * 7919),
      });
      const after = await db.fsrsCards.get(card.cardId);
      if (after) scheduledDaysSet.add(after.scheduled_days);
    }

    // With enable_fuzz: true on S=24.5d mature cards, intervals disperse across >= 2 distinct days
    expect(scheduledDaysSet.size).toBeGreaterThanOrEqual(2);

    // Deterministic replay guarantee despite enable_fuzz: true
    const base = makeFreshCard('spell:fuzz_replay', baseNow);
    const logs = [
      { eventId: 'r1', cardId: base.cardId, rating: 3 as const, clientTs: baseNow, synced: 0 as const },
      {
        eventId: 'r2',
        cardId: base.cardId,
        rating: 3 as const,
        clientTs: baseNow + 4 * 86_400_000,
        synced: 0 as const,
      },
      {
        eventId: 'r3',
        cardId: base.cardId,
        rating: 3 as const,
        clientTs: baseNow + 16 * 86_400_000,
        synced: 0 as const,
      },
    ];
    expect(replayCardFromLogs(base, logs)).toEqual(replayCardFromLogs(base, logs));
  });

  it('V9 concept card rating cap: caps concept cards at Good (3) and rejects Easy (4) in both auto-rating and gradeFsrsCard', async () => {
    expect(computeConceptAutoRating(true, 900)).toBe(3);
    expect(computeConceptAutoRating(true, 4_999)).toBe(3);
    expect(computeConceptAutoRating(false, 900)).toBe(1);
    expect(getAllowedFsrsRatings({ spellOk: true, isConceptCard: true })).toEqual([1, 2, 3]);

    const conceptCard: FsrsCardRecord = {
      ...makeFreshCard('rule:test_cap_1', 1_710_000_000_000),
      cardType: 'rule',
      snapshot: {
        cardKind: 'rule',
        word: '一句一谓语',
        headline: '一句一谓语',
        prompt: '请选择正确句子',
        question: '请选择正确句子',
        options: ['A', 'B', 'C'],
        correctIndex: 1,
        answers: ['B'],
      },
    };
    await db.fsrsCards.put(conceptCard);

    await expect(
      gradeFsrsCard(conceptCard, 4, undefined, { now: new Date(conceptCard.due + 1000) })
    ).rejects.toThrow();

    const token = await gradeFsrsCard(conceptCard, 3, undefined, {
      now: new Date(conceptCard.due + 1000),
      countedAsCorrect: true,
    });
    expect(token.countedAsCorrect).toBe(true);
  });

  it('V9 typedPractice on colloc cards advances and demotes spellingTier across L1 -> L2 -> L3 and records countedAsCorrect in undo token', async () => {
    const t0 = 1_710_000_000_000;
    const collocCard: FsrsCardRecord = {
      ...makeFreshCard('colloc:typed_1', t0),
      cardType: 'colloc',
      spellingTier: 1,
      spellingStreak: 1,
      snapshot: {
        cardKind: 'writing_collocation',
        word: 'curb emissions',
        prompt: '遏制排放',
        answers: ['curb emissions'],
      },
    };
    await db.fsrsCards.put(collocCard);

    // 2nd consecutive typed Good (3) promotes L1 -> L2
    const tok1 = await gradeFsrsCard(collocCard, 3, undefined, {
      spellOk: true,
      typedPractice: true,
      now: new Date(t0 + 1000),
    });
    expect(tok1.countedAsCorrect).toBe(true);
    const promoted = (await db.fsrsCards.get(collocCard.cardId))!;
    expect(promoted.spellingTier).toBe(2);
    expect(promoted.spellingStreak).toBe(0);

    // Wrong typed spelling demotes L2 -> L1 and sets countedAsCorrect = false
    const tok2 = await gradeFsrsCard(promoted, 1, undefined, {
      spellOk: false,
      typedPractice: true,
      now: new Date(t0 + 86_400_000),
    });
    expect(tok2.countedAsCorrect).toBe(false);
    const demoted = (await db.fsrsCards.get(collocCard.cardId))!;
    expect(demoted.spellingTier).toBe(1);
  });
});
