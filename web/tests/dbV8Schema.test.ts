import { beforeEach, describe, expect, it } from 'vitest';
import {
  addOrGetFsrsCard,
  aggregateDailyActivities,
  appendWordEncounter,
  applyCatExemptionsToAtoms,
  computeRealtimeAtomWeakWeights,
  db,
  enrollClinicRuleCards,
  ensureDefaultProfileV8,
  findVocabCardByHeadword,
  getDueFsrsStats,
  nextMonotonicTimestamp,
  recordAtomProgress,
  recordMistakeEvent,
  recordVocabScreening,
  setAtomCooldown,
  undoVocabScreeningKnown,
  updateCardMySentence,
} from '../src/db/db';
import type { V8ClinicAtomRegistryEntry } from '../src/types/v8';

describe('IeltsPilotDB_V8 Schema, Prefix Isolation, Atom Weak-Weights & Screening Undo', () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
  });

  it('uses database name IeltsPilotDB_V8 (version 3) with cloud-sync-ready tables and ZERO obsolete V7 lesson tables', async () => {
    expect(db.name).toBe('IeltsPilotDB_V8');
    expect(db.verno).toBe(3);
    const tableNames = db.tables.map((t) => t.name);
    expect(tableNames).not.toContain('lessonProgress');
    expect(tableNames).not.toContain('lessonAttempts');
    expect(tableNames).toContain('atomProgress');
    expect(tableNames).toContain('vocabScreening');
    expect(tableNames).toContain('fsrsCards');
    expect(tableNames).toContain('dailyActivityShards');
    expect(tableNames).toContain('audioBlobs');
    expect(tableNames).toContain('examAttempts');
    expect(tableNames).toContain('byocDocuments');
    expect(tableNames).toContain('syncOutbox');

    const prof = await ensureDefaultProfileV8();
    expect(prof.userId).toBe('local_default');
    expect(prof.deviceId).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    );
    expect(typeof prof.updatedAt).toBe('number');
    expect(nextMonotonicTimestamp(9_999_999_999_999, 1_700_000_000_000)).toBe(10_000_000_000_000);

    const agg = aggregateDailyActivities([
      {
        dayKey: '2026-12-29',
        deviceId: 'mac',
        reviewsCount: 10,
        listeningCount: 2,
        readingCount: 1,
        outputCount: 0,
        completedSteps: ['step_fsrs_2026-12-29'],
        updatedAt: 100,
      },
      {
        dayKey: '2026-12-29',
        deviceId: 'ipad',
        reviewsCount: 5,
        listeningCount: 0,
        readingCount: 2,
        outputCount: 1,
        completedSteps: ['step_fsrs_2026-12-29', 'step_reading_2026-12-29'],
        updatedAt: 200,
      },
    ]);
    expect(agg).toEqual([
      {
        dayKey: '2026-12-29',
        reviewsCount: 15,
        listeningCount: 2,
        readingCount: 3,
        outputCount: 1,
        completedSteps: ['step_fsrs_2026-12-29', 'step_reading_2026-12-29'],
      },
    ]);
  });

  it('enforces strict (cardType, key) prefix isolation so homograph words & roots NEVER collide', async () => {
    const homographs = ['port', 'act', 'form', 'sign'];
    for (const w of homographs) {
      const vocabRes = await addOrGetFsrsCard({
        itemId: w,
        source: '词汇阶梯',
        cardType: 'vocab',
        snapshot: {
          word: w,
          cardKind: 'reading_synonym',
          prompt: w,
          answers: [`词义_${w}`],
        },
      });
      const rootRes = await addOrGetFsrsCard({
        itemId: w,
        source: '词根工坊',
        cardType: 'root',
        snapshot: {
          word: `-${w}-`,
          cardKind: 'root',
          prompt: `词根 ${w}`,
          answers: [`根义_${w}`],
        },
      });
      expect(vocabRes.created).toBe(true);
      expect(rootRes.created).toBe(true);
      expect(vocabRes.card.cardId).toBe(`vocab:${w}`);
      expect(vocabRes.card.headword).toBe(w);
      expect(typeof vocabRes.card.updatedAt).toBe('number');
      expect(rootRes.card.cardId).toBe(`root:${w}`);
      expect(vocabRes.card.cardId).not.toBe(rootRes.card.cardId);
      const indexedHit = await findVocabCardByHeadword(w.toUpperCase());
      expect(indexedHit?.cardId).toBe(`vocab:${w}`);
    }

    expect(await db.fsrsCards.count()).toBe(homographs.length * 2);

    // Calling again deduplicates cleanly per cardType
    const dupVocab = await addOrGetFsrsCard({
      itemId: 'port',
      source: '查词',
      cardType: 'vocab',
      snapshot: { word: 'port', cardKind: 'reading_synonym', prompt: 'port', answers: ['港口'] },
    });
    expect(dupVocab.created).toBe(false);
    expect(await db.fsrsCards.count()).toBe(homographs.length * 2);
  });

  it('preserves Word Passport encounters (capped at 5) and personal mySentence on FsrsCardRecord', async () => {
    const { card } = await addOrGetFsrsCard({
      itemId: 'resilient',
      source: '阅读查词',
      cardType: 'vocab',
      snapshot: {
        word: 'resilient',
        cardKind: 'reading_synonym',
        prompt: 'resilient',
        answers: ['有韧性的'],
      },
    });

    for (let i = 1; i <= 7; i++) {
      await appendWordEncounter(card.cardId, {
        sourceLabel: '阅读专项',
        sentence: `Encounter sentence #${i} with resilient ecosystems.`,
      });
    }
    await updateCardMySentence(card.cardId, 'Coastal wetlands remain resilient during storms.');

    const stored = (await db.fsrsCards.get(card.cardId))!;
    expect(stored.snapshot.encounters).toHaveLength(5);
    expect(stored.snapshot.encounters![4].sentence).toContain('#7');
    expect(stored.snapshot.mySentence).toBe('Coastal wetlands remain resilient during storms.');

    const stats = await getDueFsrsStats(Date.now() + 60_000);
    expect(stats.total).toBe(1);
    expect(stats.byType.vocab).toBe(1);
  });

  it('applies CAT exempt_by_cat without downgrading already mastered atoms', async () => {
    const registry: V8ClinicAtomRegistryEntry[] = [
      {
        atomId: 'atom:clinic:spell_double_consonant',
        domain: 'clinic',
        group: 'spelling_redline',
        title: '双写辅音',
        catExemptDim: 'listening',
        catExemptMinCefr: 3,
      },
      {
        atomId: 'atom:clinic:out_tense_passive',
        domain: 'clinic',
        group: 'output_redline',
        title: '时态与被动',
        catExemptDim: 'grammar',
        catExemptMinCefr: 3,
      },
    ];

    // Pre-mark one atom as mastered
    await recordAtomProgress({
      atomId: 'atom:clinic:spell_double_consonant',
      domain: 'clinic',
      score: 100,
      markMastered: true,
    });

    const exempted = await applyCatExemptionsToAtoms(
      { vocab: 3, grammar: 3, listening: 3, logic: 3 },
      registry
    );
    expect(exempted).toContain('atom:clinic:out_tense_passive');
    expect((await db.atomProgress.get('atom:clinic:spell_double_consonant'))?.status).toBe('mastered');
    expect((await db.atomProgress.get('atom:clinic:out_tense_passive'))?.status).toBe('exempt_by_cat');
  });

  it('computes realtime atom weak weights with >=2 distinct items threshold and 7-day cooldown suppression', async () => {
    // 1 single mistake -> NOT eligible for reflow
    await recordMistakeEvent({
      module: 'listening',
      itemId: 'item_a',
      target: 'committee',
      userInput: 'comittee',
      errorTags: ['double_consonant'],
      deviceType: 'desktop-kb',
    });
    let weights = await computeRealtimeAtomWeakWeights();
    expect(weights[0].atomId).toBe('atom:clinic:spell_double_consonant');
    expect(weights[0].eligibleForReflow).toBe(false);

    // 2nd distinct item -> weight >= 1.8 & distinctItems >= 2 -> eligible!
    await recordMistakeEvent({
      module: 'listening',
      itemId: 'item_b',
      target: 'recommend',
      userInput: 'recomend',
      errorTags: ['double_consonant'],
      deviceType: 'desktop-kb',
    });
    weights = await computeRealtimeAtomWeakWeights();
    expect(weights[0].eligibleForReflow).toBe(true);

    // Setting 7-day cooldown suppresses reflow immediately
    await setAtomCooldown('atom:clinic:spell_double_consonant', 'clinic', 7);
    weights = await computeRealtimeAtomWeakWeights();
    expect(weights[0].inCooldown).toBe(true);
    expect(weights[0].eligibleForReflow).toBe(false);
  });

  it('tracks vocabScreening known separately and supports Z-undo into forgot + FSRS', async () => {
    await recordVocabScreening('rv_001', 'rehab', 'known');
    expect((await db.vocabScreening.get('rv_001'))?.decision).toBe('known');
    expect(await db.fsrsCards.count()).toBe(0);

    await undoVocabScreeningKnown('rv_001', 'rehab');
    await addOrGetFsrsCard({
      itemId: 'rv_001',
      source: '30秒快筛撤回',
      cardType: 'vocab',
      snapshot: {
        word: 'allocate',
        cardKind: 'reading_synonym',
        prompt: 'allocate',
        answers: ['分配；拨款'],
      },
    });
    expect((await db.vocabScreening.get('rv_001'))?.decision).toBe('forgot');
    expect(await db.fsrsCards.get('vocab:rv_001')).toBeDefined();

    // Enrolling rule card creates rule: card cleanly
    const enrolledRules = await enrollClinicRuleCards({
      atomId: 'atom:clinic:test',
      badgeTitle: '测试诊所',
      rules: [
        {
          ruleIdx: 1,
          headline: '规则测试',
          question: '选出正确拼写',
          options: ['accommodation', 'acommodation'],
          correctIndex: 0,
          why: '双 c 双 m',
        },
      ],
    });
    expect(enrolledRules).toBe(1);
    expect(await db.fsrsCards.get('rule:atom:clinic:test:1')).toBeDefined();
  });
});
