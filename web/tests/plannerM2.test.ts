import fs from 'node:fs';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { buildClinicHash, parseHashRoute } from '../src/app/Router';
import {
  addOrGetFsrsCard,
  buildFlowStepId,
  db,
  getStudyDayKey,
  isFlowStepCompleted,
  recordAtomProgress,
  recordMistakeEvent,
  recordVocabScreening,
  upsertCorpusPack,
} from '../src/db/db';
import { pickItems } from '../src/engine/itemPicker';
import {
  buildOrUpdateDailyPlan,
  resolveThirtyMinRotationSlot,
  summarizeMistakeLedger,
} from '../src/engine/localPlannerL0';
import { CorpusPackSchema } from '../src/types/pack';
import { V8ManifestSchema } from '../src/types/v8';

const PACKS_DIR = path.resolve(__dirname, '../public/packs');

describe('V8 Planner (15m/30m Cross-Day Rotation, 60m/90m Dual-Track, pureEnglishMode & Non-Intrusive Remediation)', () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
  });

  it('C2: pickItems prioritizes unseen > mistake >= 2 days > oldest mastered > recent mistake', () => {
    const now = 1_700_000_000_000;
    const pool = [
      { itemId: 'mastered_new' },
      { itemId: 'mastered_old' },
      { itemId: 'err_recent' },
      { itemId: 'err_mature' },
      { itemId: 'unseen_1' },
    ];
    const map = new Map([
      ['mastered_new', { status: 'mastered' as const, updatedAt: now - 1 * 86400_000 }],
      ['mastered_old', { status: 'mastered' as const, updatedAt: now - 10 * 86400_000 }],
      ['err_recent', { status: 'mistake' as const, updatedAt: now - 6 * 3600_000 }],
      ['err_mature', { status: 'mistake' as const, updatedAt: now - 3 * 86400_000 }],
    ]);

    const picked = pickItems(pool, map, 4, now, 'seed_1');
    expect(picked.map((x) => x.itemId)).toEqual([
      'unseen_1',
      'err_mature',
      'mastered_old',
      'mastered_new',
    ]);
  });

  it('C3: exponential mistake decay weights yesterday higher than 10 old errors 30 days ago and deduplicates same-day repeats', async () => {
    const now = 1_700_000_000_000;
    for (let i = 0; i < 10; i++) {
      await db.mistakeLedger.put({
        eventId: `old_${i}`,
        dayKey: '2026-11-01',
        ts: now - 30 * 86400_000 + 1000,
        module: 'listening',
        itemId: `old_item_${i}`,
        target: 'books',
        userInput: 'book',
        errorTags: ['plural_omission'],
        atomIds: ['atom:clinic:spell_plural_s_es'],
        deviceType: 'desktop-kb',
        synced: 0,
      });
    }

    for (let r = 0; r < 5; r++) {
      await db.mistakeLedger.put({
        eventId: `yest_${r}`,
        dayKey: '2026-11-30',
        ts: now - 1 * 86400_000,
        module: 'listening',
        itemId: 'same_item_dc',
        target: 'accommodation',
        userInput: 'acommodation',
        errorTags: ['double_consonant'],
        atomIds: ['atom:clinic:spell_double_consonant'],
        deviceType: 'desktop-kb',
        synced: 0,
      });
    }

    const ledger = await summarizeMistakeLedger(now);
    expect(ledger.counts.double_consonant).toBeCloseTo(Math.exp(-1 / 7), 3);
    expect(ledger.counts.double_consonant).toBeGreaterThan(ledger.counts.plural_omission);
  });

  it('enforces §6.4 30m cross-day rotation ratios (rehab_55 4:1, ielts_65_70 2:3, mastery 1:4, pureEnglishMode 100% foundation)', () => {
    const days5 = ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05'];

    const rehabSlots = days5.map((d) =>
      resolveThirtyMinRotationSlot({ dayKey: d, targetLevel: 'rehab_55', pureEnglishMode: false }).slot
    );
    expect(rehabSlots.filter((s) => s === 'foundation')).toHaveLength(4);
    expect(rehabSlots.filter((s) => s === 'ielts')).toHaveLength(1);

    const ieltsSlots = days5.map((d) =>
      resolveThirtyMinRotationSlot({ dayKey: d, targetLevel: 'ielts_65_70', pureEnglishMode: false }).slot
    );
    expect(ieltsSlots.filter((s) => s === 'foundation')).toHaveLength(2);
    expect(ieltsSlots.filter((s) => s === 'ielts')).toHaveLength(3);

    const masterySlots = days5.map((d) =>
      resolveThirtyMinRotationSlot({ dayKey: d, targetLevel: 'mastery_75_plus', pureEnglishMode: false }).slot
    );
    expect(masterySlots.filter((s) => s === 'foundation')).toHaveLength(1);
    expect(masterySlots.filter((s) => s === 'ielts')).toHaveLength(4);

    const pureSlots = days5.map((d) =>
      resolveThirtyMinRotationSlot({ dayKey: d, targetLevel: 'ielts_65_70', pureEnglishMode: true }).slot
    );
    expect(pureSlots.every((s) => s === 'foundation')).toBe(true);
  });

  it('builds 15m/30m/60m/90m plans with >=15m focused main blocks, pureEnglishMode zero IELTS steps, and non-intrusive <=5m remediation', async () => {
    const starter = CorpusPackSchema.parse(
      JSON.parse(fs.readFileSync(path.join(PACKS_DIR, 'starter_public.json'), 'utf-8'))
    );
    const manifest = V8ManifestSchema.parse(
      JSON.parse(fs.readFileSync(path.join(PACKS_DIR, 'v8/manifest.json'), 'utf-8'))
    );
    await upsertCorpusPack(starter);

    // 1) 15m plan: FSRS + 1 concise step
    await db.profile.update('singleton', {
      targetLevel: 'ielts_65_70',
      pureEnglishMode: false,
      dailyMinutes: 15,
      onboardingDone: true,
      onboardingStage: 'done',
    });
    const plan15 = await buildOrUpdateDailyPlan(undefined, { manifest, dayKey: '2026-12-01' });
    expect(plan15.playlist.length).toBeLessThanOrEqual(3);
    expect(plan15.playlist[0].module).toBe('fsrs');

    // 2) 30m plan: FSRS + 1 focused block (>= 15m) — NO fragmentation
    await db.profile.update('singleton', { dailyMinutes: 30 });
    const plan30 = await buildOrUpdateDailyPlan(undefined, { manifest, dayKey: '2026-12-03' });
    const nonFsrs30 = plan30.playlist.filter((s) => s.module !== 'fsrs');
    expect(nonFsrs30).toHaveLength(1);
    expect(nonFsrs30[0].estimatedMinutes).toBeGreaterThanOrEqual(15);

    // 3) pureEnglishMode === true at 60m -> zero IELTS steps scheduled!
    await db.profile.update('singleton', { pureEnglishMode: true, dailyMinutes: 60 });
    const planPure = await buildOrUpdateDailyPlan(undefined, { manifest, dayKey: '2026-12-04' });
    const ieltsModules = new Set(['listening', 'reading', 'writing', 'speaking']);
    expect(planPure.playlist.some((s) => ieltsModules.has(s.module))).toBe(false);

    // 4) Non-intrusive <=5m remediation chip triggers ONLY when >=2 distinct items/days reach decayed weight >= 1.8
    await db.profile.update('singleton', { pureEnglishMode: false, dailyMinutes: 60 });
    await recordMistakeEvent({
      module: 'listening',
      itemId: 'lis_err_1',
      target: 'accommodation',
      userInput: 'acommodation',
      errorTags: ['double_consonant'],
      deviceType: 'desktop-kb',
    });
    await recordMistakeEvent({
      module: 'listening',
      itemId: 'lis_err_2',
      target: 'recommend',
      userInput: 'recomend',
      errorTags: ['double_consonant'],
      deviceType: 'desktop-kb',
    });

    const planWithRemediation = await buildOrUpdateDailyPlan(undefined, {
      manifest,
      dayKey: '2026-12-05',
    });
    const remStep = planWithRemediation.playlist.find((s) => s.isRemediation);
    expect(remStep).toBeDefined();
    expect(remStep!.estimatedMinutes).toBeLessThanOrEqual(5);
    expect(remStep!.atomId).toBe('atom:clinic:spell_double_consonant');
  });

  const seedProfile = async (
    overrides: Partial<import('../src/types/pack').UserProfileRecord> = {}
  ) => {
    const existing = await db.profile.get('singleton');
    await db.profile.put({
      id: 'singleton',
      targetLevel: 'ielts_65_70',
      pureEnglishMode: false,
      dailyMinutes: 30,
      defaultSpeed: 1.2,
      accent: 'en-GB',
      importedPacks: [],
      streakDays: 0,
      lastActiveDayKey: '2026-12-01',
      onboardingDone: true,
      onboardingStage: 'done',
      ...(existing || {}),
      ...overrides,
    });
  };

  it('V8.3: rotates all 6 foundation modules including sentence_builder & immersion_library with dynamic progress', async () => {
    const starter = CorpusPackSchema.parse(
      JSON.parse(fs.readFileSync(path.join(PACKS_DIR, 'starter_public.json'), 'utf-8'))
    );
    const manifest = V8ManifestSchema.parse(
      JSON.parse(fs.readFileSync(path.join(PACKS_DIR, 'v8/manifest.json'), 'utf-8'))
    );
    await upsertCorpusPack(starter);

    await seedProfile({
      targetLevel: 'rehab_55',
      pureEnglishMode: true,
      dailyMinutes: 30,
    });

    // Seed 12 mastered sentence_builder items & 3 mastered immersion_library articles
    const now = Date.now();
    await db.itemProgress.bulkPut([
      ...Array.from({ length: 12 }, (_, idx) => ({
        itemId: `sb:sb_${idx + 1}`,
        module: 'sentence_builder' as const,
        chapterId: idx < 10 ? 'sb_g1' : 'sb_g2',
        status: 'mastered' as const,
        attempts: 1,
        correctCount: 1,
        updatedAt: now,
      })),
      ...Array.from({ length: 3 }, (_, idx) => ({
        itemId: `immersion:art_${idx + 1}`,
        module: 'immersion_library' as const,
        chapterId: 'daily_life',
        status: 'mastered' as const,
        attempts: 1,
        correctCount: 1,
        updatedAt: now,
      })),
    ]);

    const days6 = [
      '2026-12-01',
      '2026-12-02',
      '2026-12-03',
      '2026-12-04',
      '2026-12-05',
      '2026-12-06',
    ];
    const plans = await Promise.all(
      days6.map((dayKey) => buildOrUpdateDailyPlan(undefined, { manifest, dayKey }))
    );

    const mainModules = plans.map((p) => p.playlist[1].module);
    expect(new Set(mainModules)).toEqual(
      new Set([
        'vocab_screener',
        'clinic',
        'sentences100',
        'sentence_builder',
        'immersion_library',
        'fausa',
      ])
    );

    const sbStep = plans.map((p) => p.playlist[1]).find((s) => s.module === 'sentence_builder');
    expect(sbStep).toBeDefined();
    expect(sbStep!.badge).toContain('核心微造句');
    expect(sbStep!.title).toContain('第 2 组');
    expect(sbStep!.title).toContain('12 句');

    const immStep = plans.map((p) => p.playlist[1]).find((s) => s.module === 'immersion_library');
    expect(immStep).toBeDefined();
    expect(immStep!.badge).toContain('精选精读库');
    expect(immStep!.title).toContain('已精读 3 篇');
    expect(immStep!.title).toContain('A2–B1');
  });

  it('ranks reading error traps dynamically from mistakeLedger and alternates writing task1/task2 by day parity', async () => {
    const starter = CorpusPackSchema.parse(
      JSON.parse(fs.readFileSync(path.join(PACKS_DIR, 'starter_public.json'), 'utf-8'))
    );
    const manifest = V8ManifestSchema.parse(
      JSON.parse(fs.readFileSync(path.join(PACKS_DIR, 'v8/manifest.json'), 'utf-8'))
    );
    await upsertCorpusPack(starter);

    // Isolate reading in IELTS slot to inspect filterTag deterministically
    await seedProfile({
      targetLevel: 'ielts_65_70',
      pureEnglishMode: false,
      dailyMinutes: 60,
      mutedPlanModules: ['listening', 'writing', 'speaking'],
    });

    // No mistakes yet -> fallback default comparative_unmentioned
    const basePlan = await buildOrUpdateDailyPlan(undefined, { manifest, dayKey: '2026-12-01' });
    const baseRead = basePlan.playlist.find((s) => s.module === 'reading');
    expect(baseRead?.filterTag).toBe('comparative_unmentioned');

    // Add absolute_modifier mistakes -> preferredReadTrap switches to absolute_modifier
    await recordMistakeEvent({
      module: 'reading',
      itemId: 'rd_abs_1',
      target: 'FALSE',
      userInput: 'TRUE',
      errorTags: ['absolute_modifier'],
      deviceType: 'desktop-kb',
    });
    const absPlan = await buildOrUpdateDailyPlan(undefined, {
      manifest,
      dayKey: '2026-12-01',
      forceRebuild: true,
    });
    expect(absPlan.playlist.find((s) => s.module === 'reading')?.filterTag).toBe('absolute_modifier');

    // Add heavier synonym_paraphrase mistakes -> preferredReadTrap switches to synonym_paraphrase
    await recordMistakeEvent({
      module: 'reading',
      itemId: 'rd_syn_1',
      target: 'TRUE',
      userInput: 'NOT GIVEN',
      errorTags: ['synonym_paraphrase'],
      deviceType: 'desktop-kb',
    });
    await recordMistakeEvent({
      module: 'reading',
      itemId: 'rd_syn_2',
      target: 'TRUE',
      userInput: 'FALSE',
      errorTags: ['synonym_paraphrase'],
      deviceType: 'desktop-kb',
    });
    const synPlan = await buildOrUpdateDailyPlan(undefined, {
      manifest,
      dayKey: '2026-12-01',
      forceRebuild: true,
    });
    expect(synPlan.playlist.find((s) => s.module === 'reading')?.filterTag).toBe('synonym_paraphrase');

    // Writing task1 / task2 alternates on consecutive days without aiOverride
    await seedProfile({
      mutedPlanModules: ['listening', 'reading', 'speaking'],
    });
    const writeDayA = await buildOrUpdateDailyPlan(undefined, {
      manifest,
      dayKey: '2026-12-01',
      forceRebuild: true,
    });
    const writeDayB = await buildOrUpdateDailyPlan(undefined, {
      manifest,
      dayKey: '2026-12-02',
      forceRebuild: true,
    });
    const modeA = writeDayA.playlist.find((s) => s.module === 'writing')?.filterTag;
    const modeB = writeDayB.playlist.find((s) => s.module === 'writing')?.filterTag;
    expect(new Set([modeA, modeB])).toEqual(new Set(['task1', 'task2']));
  });

  it('supports mutedPlanModules filtering with full-mute graceful fallback and pinnedPlanModule even-day priority', async () => {
    const starter = CorpusPackSchema.parse(
      JSON.parse(fs.readFileSync(path.join(PACKS_DIR, 'starter_public.json'), 'utf-8'))
    );
    const manifest = V8ManifestSchema.parse(
      JSON.parse(fs.readFileSync(path.join(PACKS_DIR, 'v8/manifest.json'), 'utf-8'))
    );
    await upsertCorpusPack(starter);

    // 1) Muted modules are excluded; FSRS remains locked as Step 1
    await seedProfile({
      targetLevel: 'ielts_65_70',
      pureEnglishMode: true,
      dailyMinutes: 30,
      mutedPlanModules: ['fausa', 'sentences100'],
      pinnedPlanModule: undefined,
    });
    for (const dayKey of ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06']) {
      const p = await buildOrUpdateDailyPlan(undefined, { manifest, dayKey });
      expect(p.playlist[0].module).toBe('fsrs');
      expect(p.playlist.some((s) => s.module === 'fausa' || s.module === 'sentences100')).toBe(false);
    }

    // 2) All 6 foundation modules muted (non-pure) -> falls back to IELTS pool
    await seedProfile({
      pureEnglishMode: false,
      dailyMinutes: 30,
      mutedPlanModules: [
        'vocab_screener',
        'clinic',
        'sentences100',
        'sentence_builder',
        'immersion_library',
        'fausa',
      ],
    });
    const fallbackToIelts = await buildOrUpdateDailyPlan(undefined, {
      manifest,
      dayKey: '2026-12-01',
      forceRebuild: true,
    });
    expect(fallbackToIelts.playlist.length).toBeGreaterThanOrEqual(2);
    expect(['listening', 'reading', 'writing', 'speaking']).toContain(fallbackToIelts.playlist[1].module);

    // 3) All 10 modules muted -> gracefully falls back to default foundation pool, never empty
    await seedProfile({
      pureEnglishMode: true,
      dailyMinutes: 30,
      mutedPlanModules: [
        'vocab_screener',
        'clinic',
        'sentences100',
        'sentence_builder',
        'immersion_library',
        'fausa',
        'listening',
        'reading',
        'writing',
        'speaking',
      ],
    });
    const allMutedPure = await buildOrUpdateDailyPlan(undefined, {
      manifest,
      dayKey: '2026-12-01',
      forceRebuild: true,
    });
    expect(allMutedPure.playlist.length).toBeGreaterThanOrEqual(2);
    expect(['listening', 'reading', 'writing', 'speaking']).not.toContain(allMutedPure.playlist[1].module);

    // 4) pinnedPlanModule takes priority on even dayIdx with badge marker, not forced on odd dayIdx
    // 2026-12-01 -> dayIdx = 20788 (even); 2026-12-02 -> dayIdx = 20789 (odd)
    await seedProfile({
      pureEnglishMode: false,
      dailyMinutes: 30,
      mutedPlanModules: [],
      pinnedPlanModule: 'sentence_builder',
    });
    const evenDayPlan = await buildOrUpdateDailyPlan(undefined, {
      manifest,
      dayKey: '2026-12-01',
      forceRebuild: true,
    });
    expect(evenDayPlan.playlist[1].module).toBe('sentence_builder');
    expect(evenDayPlan.playlist[1].badge).toContain('本周主攻');

    const oddDayPlan = await buildOrUpdateDailyPlan(undefined, {
      manifest,
      dayKey: '2026-12-02',
      forceRebuild: true,
    });
    expect(oddDayPlan.playlist[1].module).not.toBe('sentence_builder');

    // 5) Pinned IELTS module is NEVER forced when pureEnglishMode === true
    await seedProfile({
      pureEnglishMode: true,
      dailyMinutes: 30,
      mutedPlanModules: [],
      pinnedPlanModule: 'writing',
    });
    const purePinnedIelts = await buildOrUpdateDailyPlan(undefined, {
      manifest,
      dayKey: '2026-12-01',
      forceRebuild: true,
    });
    expect(purePinnedIelts.playlist.some((s) => s.module === 'writing')).toBe(false);
  });

  it('Batch A: 14-day monotonic IELTS rotation (zero +2 skip), staggered 60m/90m pairing, and empty-ledger tag rotation', async () => {
    const starter = CorpusPackSchema.parse(
      JSON.parse(fs.readFileSync(path.join(PACKS_DIR, 'starter_public.json'), 'utf-8'))
    );
    const manifest = V8ManifestSchema.parse(
      JSON.parse(fs.readFileSync(path.join(PACKS_DIR, 'v8/manifest.json'), 'utf-8'))
    );
    await upsertCorpusPack(starter);

    const days14 = Array.from({ length: 14 }, (_, i) => `2026-12-${String(i + 1).padStart(2, '0')}`);

    // 1) 30m ielts_65_70 & mastery_75_plus IELTS subIndex advances monotonically (+1 mod 4) with zero skipping
    for (const level of ['ielts_65_70', 'mastery_75_plus'] as const) {
      const ieltsIndices = days14
        .map((dayKey) =>
          resolveThirtyMinRotationSlot({
            dayKey,
            targetLevel: level,
            pureEnglishMode: false,
            startDayKey: '2026-12-01',
          })
        )
        .filter((r) => r.slot === 'ielts')
        .map((r) => r.subIndex);

      expect(new Set(ieltsIndices)).toEqual(new Set([0, 1, 2, 3]));
      for (let i = 1; i < ieltsIndices.length; i++) {
        expect(ieltsIndices[i]).toBe((ieltsIndices[i - 1] + 1) % 4);
      }
    }

    // 2) 60m dual-track breaks gcd(6,4)=2 fixed-pairing deadlock over 14 days
    await seedProfile({
      targetLevel: 'ielts_65_70',
      pureEnglishMode: false,
      dailyMinutes: 60,
      firstDayCompletedAt: Date.parse('2026-12-01T12:00:00+08:00'),
      mutedPlanModules: [],
      pinnedPlanModule: undefined,
      pinnedAtDayKey: undefined,
      catProfile: undefined,
    });
    const plans60 = await Promise.all(
      days14.map((dayKey) => buildOrUpdateDailyPlan(undefined, { manifest, dayKey }))
    );
    const vocabPairs = new Set(
      plans60
        .filter((p) => p.playlist[1]?.module === 'vocab_screener')
        .map((p) => p.playlist[2]?.module)
    );
    expect(vocabPairs.size).toBeGreaterThanOrEqual(2);
    expect(new Set(plans60.map((p) => p.playlist[1]?.module)).size).toBe(6);
    expect(new Set(plans60.map((p) => p.playlist[2]?.module)).size).toBe(4);

    // 3) 90m sprint track rotates all 6 foundation + all 4 IELTS skills without fixed pairing
    await seedProfile({ dailyMinutes: 90 });
    const plans90 = await Promise.all(
      days14.map((dayKey) =>
        buildOrUpdateDailyPlan(undefined, { manifest, dayKey, forceRebuild: true })
      )
    );
    expect(new Set(plans90.map((p) => p.playlist[1]?.module)).size).toBe(6);
    const ielts90Seen = new Set(
      plans90.flatMap((p) => [p.playlist[2]?.module, p.playlist[3]?.module])
    );
    expect(ielts90Seen).toEqual(new Set(['listening', 'reading', 'writing', 'speaking']));

    // 4) Empty mistakeLedger rotates listening tags & reading traps across 4 consecutive days
    await seedProfile({
      dailyMinutes: 60,
      mutedPlanModules: ['reading', 'writing', 'speaking'],
    });
    const listenTags = await Promise.all(
      days14.slice(0, 4).map(async (dayKey) => {
        const p = await buildOrUpdateDailyPlan(undefined, { manifest, dayKey, forceRebuild: true });
        return p.playlist.find((s) => s.module === 'listening')?.filterTag;
      })
    );
    expect(new Set(listenTags).size).toBe(4);

    await seedProfile({
      dailyMinutes: 60,
      mutedPlanModules: ['listening', 'writing', 'speaking'],
    });
    const readTraps = await Promise.all(
      days14.slice(0, 4).map(async (dayKey) => {
        const p = await buildOrUpdateDailyPlan(undefined, { manifest, dayKey, forceRebuild: true });
        return p.playlist.find((s) => s.module === 'reading')?.filterTag;
      })
    );
    expect(new Set(readTraps).size).toBe(4);
  });

  it('Batch A: pinnedAtDayKey takes immediate effect on odd day, 3-tier starting points, and unified step completion matching', async () => {
    const starter = CorpusPackSchema.parse(
      JSON.parse(fs.readFileSync(path.join(PACKS_DIR, 'starter_public.json'), 'utf-8'))
    );
    const manifest = V8ManifestSchema.parse(
      JSON.parse(fs.readFileSync(path.join(PACKS_DIR, 'v8/manifest.json'), 'utf-8'))
    );
    await upsertCorpusPack(starter);

    // 1) pinnedAtDayKey on odd day (2026-12-02) takes effect IMMEDIATELY that day, alternates off next day
    await seedProfile({
      targetLevel: 'ielts_65_70',
      pureEnglishMode: false,
      dailyMinutes: 30,
      mutedPlanModules: [],
      pinnedPlanModule: 'sentence_builder',
      pinnedAtDayKey: '2026-12-02',
    });
    const pinDay0 = await buildOrUpdateDailyPlan(undefined, { manifest, dayKey: '2026-12-02' });
    expect(pinDay0.playlist[1].module).toBe('sentence_builder');
    expect(pinDay0.playlist[1].badge).toContain('本周主攻');

    const pinDay1 = await buildOrUpdateDailyPlan(undefined, { manifest, dayKey: '2026-12-03' });
    expect(pinDay1.playlist[1].module).not.toBe('sentence_builder');

    const pinDay2 = await buildOrUpdateDailyPlan(undefined, { manifest, dayKey: '2026-12-04' });
    expect(pinDay2.playlist[1].module).toBe('sentence_builder');

    // 2) rehab_55 / CAT A2 with firstDayCompletedAt: Day 0 vocab_screener (no writing/sentences100), Day 1 clinic
    await seedProfile({
      targetLevel: 'rehab_55',
      pureEnglishMode: false,
      dailyMinutes: 30,
      firstDayCompletedAt: new Date(2026, 11, 10, 10, 0, 0).getTime(),
      pinnedPlanModule: undefined,
      pinnedAtDayKey: undefined,
      catProfile: {
        assessedAt: Date.now(),
        mode: 'cat_assessed',
        dimLevels: { vocab: 1, grammar: 1, listening: 1, logic: 1 },
        dimScores: { vocab: 34, grammar: 34, listening: 34, logic: 34 },
        estimatedBand: '4.0',
        weakestDimension: 'vocab',
        exemptedAtomIds: [],
      },
    });
    const rehabD0 = await buildOrUpdateDailyPlan(undefined, { manifest, dayKey: '2026-12-10' });
    const rehabD1 = await buildOrUpdateDailyPlan(undefined, { manifest, dayKey: '2026-12-11' });
    expect(rehabD0.playlist[1].module).toBe('vocab_screener');
    expect(rehabD1.playlist[1].module).toBe('clinic');
    expect(rehabD0.playlist.some((s) => s.module === 'writing' || s.module === 'sentences100')).toBe(
      false
    );

    // 3) CAT vocab >= B2 (3) directs vocab copy to high-level collocations/paraphrase + first-week weakestDimension 1-time boost
    await seedProfile({
      targetLevel: 'ielts_65_70',
      pureEnglishMode: false,
      dailyMinutes: 30,
      firstDayCompletedAt: new Date(2026, 11, 10, 10, 0, 0).getTime(),
      catProfile: {
        assessedAt: Date.now(),
        mode: 'cat_assessed',
        dimLevels: { vocab: 3, grammar: 3, listening: 2, logic: 3 },
        dimScores: { vocab: 82, grammar: 80, listening: 56, logic: 80 },
        estimatedBand: '5.5-6.5',
        weakestDimension: 'listening',
        exemptedAtomIds: [],
      },
    });
    const boostD0 = await buildOrUpdateDailyPlan(undefined, {
      manifest,
      dayKey: '2026-12-10',
      forceRebuild: true,
    });
    expect(boostD0.playlist[1].module).toBe('listening');

    await seedProfile({ dailyMinutes: 60 });
    const highVocab60 = await buildOrUpdateDailyPlan(undefined, {
      manifest,
      dayKey: '2026-12-10',
      forceRebuild: true,
    });
    const vocabStep = highVocab60.playlist.find((s) => s.module === 'vocab_screener');
    expect(vocabStep?.title).toContain('搭配');
    expect(vocabStep?.title).toContain('同义替换');

    // 4) Unified step completion matching handles exact stepId and module-prefix fallback
    expect(
      isFlowStepCompleted(
        { stepId: 'step_vocab_screen_2026-12-27', module: 'vocab_screener' },
        ['step_vocab_screener_2026-12-27']
      )
    ).toBe(true);
    expect(
      isFlowStepCompleted(
        { stepId: 'step_ielts_listen_2026-12-27', module: 'listening' },
        ['step_listening_2026-12-27']
      )
    ).toBe(true);
    expect(
      isFlowStepCompleted(
        { stepId: 'step_clinic_2026-12-27', module: 'clinic' },
        ['step_fausa_2026-12-27']
      )
    ).toBe(false);

    // 5) Phonetics & spine clinic atoms route symmetrically to Foundation V9 unified studios
    expect(buildClinicHash('atom:clinic:phonetics_l1_1', 'today')).toBe(
      '#/foundation/sound_spelling?sub=connected&ptab=connected&from=today'
    );
    expect(parseHashRoute('#/clinic/atom%3Aclinic%3Aphonetics_minimal_pairs')).toEqual({
      top: 'foundation',
      tab: 'clinic',
      studio: 'sound_spelling',
      course: 'sound_spelling',
      sub: 'phonetics',
      ptab: 'pairs',
      actId: undefined,
    });

    const allClinicAtoms = manifest.clinicAtomRegistry.filter((a) => a.domain === 'clinic');
    await db.atomProgress.bulkPut(
      allClinicAtoms.map((a) => ({
        atomId: a.atomId,
        domain: 'clinic' as const,
        status: 'exempt_by_cat' as const,
        masteryScore: 85,
        attempts: 0,
        lastPracticedAt: Date.now(),
      }))
    );
    await seedProfile({
      dailyMinutes: 30,
      pinnedPlanModule: 'clinic',
      pinnedAtDayKey: '2026-12-27',
    });
    const clinicFallbackPlan = await buildOrUpdateDailyPlan(undefined, {
      manifest,
      dayKey: '2026-12-27',
    });
    const clinicStep = clinicFallbackPlan.playlist.find((s) => s.module === 'clinic');
    expect(clinicStep?.atomId).toBeTruthy();
    expect(clinicStep?.atomId?.startsWith('atom:clinic:phonetics_')).toBe(false);
    expect(clinicStep?.stepId).toBe(
      buildFlowStepId('clinic', '2026-12-27', clinicStep?.atomId)
    );
  });

  it('V9 PR-1.4: locks daily plan snapshot mid-day (preserving atomId/itemIds & L1_API/L1_CLIPBOARD source), rebuilds only on forceRebuild, encodes 1:1 clinic step IDs, and auto-checks zero-due FSRS after >=10 screened/enrolled words', async () => {
    const starter = CorpusPackSchema.parse(
      JSON.parse(fs.readFileSync(path.join(PACKS_DIR, 'starter_public.json'), 'utf-8'))
    );
    const manifest = V8ManifestSchema.parse(
      JSON.parse(fs.readFileSync(path.join(PACKS_DIR, 'v8/manifest.json'), 'utf-8'))
    );
    await upsertCorpusPack(starter);

    // 1) Initial morning plan with clinic + listening main steps
    await seedProfile({
      targetLevel: 'ielts_65_70',
      pureEnglishMode: false,
      dailyMinutes: 60,
      pinnedPlanModule: 'clinic',
      pinnedAtDayKey: '2026-12-29',
      mutedPlanModules: ['reading', 'writing', 'speaking'],
    });
    const morningPlan = await buildOrUpdateDailyPlan(undefined, {
      manifest,
      dayKey: '2026-12-29',
    });
    const morningClinic = morningPlan.playlist.find(
      (s) => s.module === 'clinic' && !s.isRemediation
    )!;
    const morningListen = morningPlan.playlist.find((s) => s.module === 'listening')!;
    expect(morningClinic.atomId).toBeTruthy();
    expect(morningClinic.stepId).toBe(
      `step_clinic_${morningClinic.atomId}_2026-12-29`
    );
    expect(morningListen.itemIds?.length).toBeGreaterThan(0);

    // Mid-day: learner masters morningClinic.atomId AND makes new listening mistakes
    await recordAtomProgress({
      atomId: morningClinic.atomId!,
      domain: 'clinic',
      score: 100,
      markMastered: true,
    });
    await recordMistakeEvent({
      module: 'listening',
      itemId: 'midday_lis_1',
      target: 'accommodation',
      userInput: 'acommodation',
      errorTags: ['double_consonant'],
      deviceType: 'desktop-kb',
    });

    // Mid-day refresh WITHOUT forceRebuild MUST preserve main steps' atomId & itemIds 100%!
    const middayRefreshed = await buildOrUpdateDailyPlan(undefined, {
      manifest,
      dayKey: '2026-12-29',
    });
    const refreshedClinic = middayRefreshed.playlist.find(
      (s) => s.module === 'clinic' && !s.isRemediation
    )!;
    const refreshedListen = middayRefreshed.playlist.find((s) => s.module === 'listening')!;
    expect(refreshedClinic.atomId).toBe(morningClinic.atomId);
    expect(refreshedClinic.stepId).toBe(morningClinic.stepId);
    expect(refreshedListen.itemIds).toEqual(morningListen.itemIds);
    expect(refreshedListen.filterTag).toBe(morningListen.filterTag);

    // 1:1 Clinic step matching: completing an UNRELATED clinic atom does NOT mark morningClinic done!
    expect(
      isFlowStepCompleted(refreshedClinic, [
        'step_clinic_atom:clinic:out_punctuation_splice_2026-12-29',
      ])
    ).toBe(false);
    expect(
      isFlowStepCompleted(refreshedClinic, [
        `step_clinic_${morningClinic.atomId}_2026-12-29`,
      ])
    ).toBe(true);

    // 2) Applying L1_API / L1_CLIPBOARD plan and then calling mid-day refresh MUST NOT overwrite source back to L0_LOCAL!
    const aiPlan = await buildOrUpdateDailyPlan(
      {
        source: 'L1_CLIPBOARD',
        payload: {
          encouragementHeadline: 'AI 定制冲刺课表',
          encouragementSummary: '优先扫清双写与同义改写盲区',
          newCardsQuota: 8,
          focusListeningTag: 'double_consonant',
          focusReadingTrap: 'synonym_paraphrase',
          recommendedOutputMode: 'writing_task2',
        },
      },
      { manifest, dayKey: '2026-12-29' }
    );
    expect(aiPlan.source).toBe('L1_CLIPBOARD');
    expect(aiPlan.headline).toBe('AI 定制冲刺课表');

    const afterMiddayRefresh = await buildOrUpdateDailyPlan(undefined, {
      manifest,
      dayKey: '2026-12-29',
    });
    expect(afterMiddayRefresh.source).toBe('L1_CLIPBOARD');
    expect(afterMiddayRefresh.headline).toBe('AI 定制冲刺课表');
    expect(afterMiddayRefresh.newCardsQuota).toBe(8);

    // 3) Explicit user click "重新生成今日清单" (forceRebuild: true) DOES rebuild from scratch
    const rebuiltPlan = await buildOrUpdateDailyPlan(undefined, {
      manifest,
      dayKey: '2026-12-29',
      forceRebuild: true,
    });
    expect(rebuiltPlan.source).toBe('L0_LOCAL');
    const rebuiltClinic = rebuiltPlan.playlist.find(
      (s) => s.module === 'clinic' && !s.isRemediation
    )!;
    expect(rebuiltClinic.atomId).not.toBe(morningClinic.atomId);

    // 4) Zero due cards + screening/enrolling >= 10 words automatically checks off today's FSRS step
    const todayKey = getStudyDayKey();
    for (let i = 1; i <= 9; i++) {
      await recordVocabScreening(`rv_auto_${i}`, 'rehab', 'known');
    }
    expect((await db.dailyActivity.get(todayKey))?.completedSteps || []).not.toContain(
      buildFlowStepId('fsrs', todayKey)
    );
    await addOrGetFsrsCard({
      itemId: 'rv_auto_10',
      source: '分级词库',
      cardType: 'vocab',
      snapshot: {
        word: 'resilient',
        cardKind: 'reading_synonym',
        prompt: 'resilient',
        answers: ['有韧性的'],
      },
    });
    expect((await db.dailyActivity.get(todayKey))?.completedSteps || []).toContain(
      buildFlowStepId('fsrs', todayKey)
    );
  });

  it('V10 §3.4: prioritizes half-finished L2 4-stage units (0 < completedStagesMask < 0b1111), excludes atom:ielts:*, and surfaces FSRS concept remediation CTA on lapses >= 2', async () => {
    const manifest = V8ManifestSchema.parse(
      JSON.parse(fs.readFileSync(path.join(PACKS_DIR, 'v8/manifest.json'), 'utf-8'))
    );
    await db.atomProgress.put({
      atomId: 'atom:clinic:grammar_g01',
      domain: 'clinic',
      status: 'in_progress',
      masteryScore: 25,
      attempts: 1,
      completedStagesMask: 0b0011,
      lastStageIndex: 3,
      lastPracticedAt: Date.now(),
    });
    // Also inject a half-finished IELTS atom to verify zero leakage into L2 foundation scheduler
    await db.atomProgress.put({
      atomId: 'atom:ielts:listening_il01',
      domain: 'clinic',
      status: 'in_progress',
      masteryScore: 25,
      attempts: 1,
      completedStagesMask: 0b0001,
      lastStageIndex: 2,
      lastPracticedAt: Date.now() + 5000,
    });

    await seedProfile({
      targetLevel: 'rehab_55',
      pureEnglishMode: false,
      dailyMinutes: 30,
      pinnedPlanModule: 'clinic',
      pinnedAtDayKey: '2026-12-30',
    });

    // Inject a due FSRS concept card with lapses >= 2 and remediationRoute
    await db.fsrsCards.put({
      cardId: 'rule:atom:clinic:grammar_g01:1',
      itemId: 'rule:atom:clinic:grammar_g01:1',
      source: 'V10',
      cardType: 'rule',
      due: Date.now() - 10_000,
      stability: 1,
      difficulty: 6,
      elapsed_days: 1,
      scheduled_days: 1,
      learning_steps: 0,
      reps: 3,
      lapses: 2,
      consecutiveWrongCount: 2,
      totalWrongCount: 2,
      state: 2,
      snapshot: {
        word: 'There be 双谓语禁令',
        cardKind: 'rule',
        prompt: '请选择无双谓语病灶的一项',
        answers: ['There are thousands of tourists visiting...'],
        remediationRoute: {
          unitId: 'G01',
          atomId: 'atom:clinic:grammar_g01',
          stageIndex: 2,
          sliceId: 'g01_sl2_there_be',
          targetHash: '#/foundation/grammar?unit=G01&stage=2',
          labelZh: '回看 G01 There be 双谓语拆解切片',
        },
      },
    });

    const plan = await buildOrUpdateDailyPlan(undefined, {
      manifest,
      dayKey: '2026-12-30',
    });
    const clinicMain = plan.playlist.find((s) => s.module === 'clinic' && !s.isRemediation)!;
    expect(clinicMain.atomId).toBe('atom:clinic:grammar_g01');
    expect(clinicMain.stageIndex).toBe(3);
    expect(clinicMain.stepId).toBe('step_clinic_atom:clinic:grammar_g01_s3_2026-12-30');
    expect(clinicMain.badge).toContain('Stage 3 / 4（约 6 分钟）');
    expect(clinicMain.targetHash).toBe('#/foundation/grammar?unit=G01&stage=3&from=today');

    const remStep = plan.playlist.find((s) => s.isRemediation)!;
    expect(remStep).toBeDefined();
    expect(remStep.estimatedMinutes).toBe(5);
    expect(remStep.targetHash).toBe('#/foundation/grammar?unit=G01&stage=2');
  });
});
