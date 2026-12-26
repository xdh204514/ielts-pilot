import fs from 'node:fs';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { db, recordMistakeEvent, upsertCorpusPack } from '../src/db/db';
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
});
