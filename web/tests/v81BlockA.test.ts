// @vitest-environment happy-dom
import fs from 'node:fs';
import path from 'node:path';
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  addOrGetFsrsCard,
  applyValidatedBackupV8,
  computeRealtimeAtomWeakWeights,
  db,
  ERROR_TAG_TO_ATOM_IDS,
  exportProgressSnapshotV8,
  PARAPHRASE_BANK_REFLOW_ATOM_ID,
  parseAndValidateBackupV8,
  recordMistakeEvent,
  setAtomCooldown,
  upsertCorpusPack,
} from '../src/db/db';
import { buildOrUpdateDailyPlan } from '../src/engine/localPlannerL0';
import { compareFluency432Rounds } from '../src/engine/speakingMetrics';
import {
  computeTimeMachineDelta,
  computeTimeMachineMetrics,
  formatTimeMachineDayLabel,
  TIME_MACHINE_PROMPTS,
} from '../src/engine/timeMachineMetrics';
import { UNIFIED_TOPIC_LIST } from '../src/engine/semanticTokens';
import { TopicPersonalLexiconPanel } from '../src/components/TopicPersonalLexiconPanel';
import { groupPart2TopicsByMotherTree } from '../src/features/speaking/Part2TopicTreePanel';
import { CorpusPackSchema } from '../src/types/pack';
import { V8ManifestSchema, V8ParaphraseBankSchema } from '../src/types/v8';
import type { LookupDictPack } from '../src/engine/wordLookup';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const PACKS_DIR = path.resolve(__dirname, '../public/packs');

async function flushUi(rounds = 5): Promise<void> {
  for (let i = 0; i < rounds; i++) {
    await act(async () => {
      await new Promise((r) => setTimeout(r, 20));
    });
  }
}

describe('V8.1 Block A — Reflow Loop (A1), Topic Cross-Link (A2), Speaking 4-3-2/Tree (A3) & Time Machine (A4)', () => {
  let container: HTMLDivElement | null = null;
  let root: Root | null = null;

  beforeEach(async () => {
    await db.delete();
    await db.open();
  });

  afterEach(async () => {
    if (root) {
      await act(async () => {
        root?.unmount();
      });
      root = null;
    }
    if (container) {
      container.remove();
      container = null;
    }
  });

  it('A1: routes synonym_paraphrase strictly to paraphrase_bank (never roots), excludes writing/Harper, enforces max 1/day + 7d cooldown', async () => {
    // Verify allowlist never maps synonym_paraphrase to any root atom
    const synTargets = ERROR_TAG_TO_ATOM_IDS.synonym_paraphrase || [];
    expect(synTargets).toEqual([PARAPHRASE_BANK_REFLOW_ATOM_ID]);
    expect(synTargets.some((id) => id.startsWith('atom:root:'))).toBe(false);

    // Writing/Harper module events must NEVER trigger auto-reflow even if repeated
    await recordMistakeEvent({
      module: 'writing',
      itemId: 'essay_1',
      target: 'is',
      userInput: 'are',
      errorTags: ['plural_omission'],
      deviceType: 'desktop-kb',
    });
    await recordMistakeEvent({
      module: 'writing',
      itemId: 'essay_2',
      target: 'went',
      userInput: 'goed',
      errorTags: ['plural_omission'],
      deviceType: 'desktop-kb',
    });
    expect(await computeRealtimeAtomWeakWeights()).toHaveLength(0);

    // 2 distinct reading items with synonym_paraphrase -> triggers paraphrase_bank reflow
    await recordMistakeEvent({
      module: 'reading',
      itemId: 'read_syn_1',
      target: 'TRUE',
      userInput: 'NOT GIVEN',
      errorTags: ['synonym_paraphrase'],
      deviceType: 'desktop-kb',
    });
    await recordMistakeEvent({
      module: 'reading',
      itemId: 'read_syn_2',
      target: 'FALSE',
      userInput: 'TRUE',
      errorTags: ['synonym_paraphrase'],
      deviceType: 'desktop-kb',
    });

    const signals = await computeRealtimeAtomWeakWeights();
    expect(signals).toHaveLength(1);
    expect(signals[0].atomId).toBe(PARAPHRASE_BANK_REFLOW_ATOM_ID);
    expect(signals[0].targetRoute).toBe('paraphrase');
    expect(signals[0].eligibleForReflow).toBe(true);

    // Planner emits at most 1 remediation step routed to module: 'paraphrase'
    const starter = CorpusPackSchema.parse(
      JSON.parse(fs.readFileSync(path.join(PACKS_DIR, 'starter_public.json'), 'utf-8'))
    );
    const manifest = V8ManifestSchema.parse(
      JSON.parse(fs.readFileSync(path.join(PACKS_DIR, 'v8/manifest.json'), 'utf-8'))
    );
    await upsertCorpusPack(starter);

    // Add another eligible clinic error so 2 targets compete; planner must still cap at 1/day
    await recordMistakeEvent({
      module: 'listening',
      itemId: 'lis_dc_1',
      target: 'accommodation',
      userInput: 'acommodation',
      errorTags: ['double_consonant'],
      deviceType: 'desktop-kb',
    });
    await recordMistakeEvent({
      module: 'listening',
      itemId: 'lis_dc_2',
      target: 'committee',
      userInput: 'comittee',
      errorTags: ['double_consonant'],
      deviceType: 'desktop-kb',
    });

    const plan = await buildOrUpdateDailyPlan(undefined, { manifest, dayKey: '2026-12-27' });
    const remSteps = plan.playlist.filter((s) => s.isRemediation);
    expect(remSteps).toHaveLength(1);
    expect(remSteps[0].estimatedMinutes).toBeLessThanOrEqual(5);

    // 7-day cooldown on paraphrase_bank silences it immediately
    await setAtomCooldown(PARAPHRASE_BANK_REFLOW_ATOM_ID, 'vocab', 7);
    const afterCooldown = await computeRealtimeAtomWeakWeights();
    const paraSig = afterCooldown.find((s) => s.atomId === PARAPHRASE_BANK_REFLOW_ATOM_ID);
    expect(paraSig?.inCooldown).toBe(true);
    expect(paraSig?.eligibleForReflow).toBe(false);
  });

  it('A2: paraphrase_bank units carry unified topicTags & TopicPersonalLexiconPanel defaults collapsed and resets on prompt switch', async () => {
    const pb = V8ParaphraseBankSchema.parse(
      JSON.parse(fs.readFileSync(path.join(PACKS_DIR, 'v8/paraphrase_bank.json'), 'utf-8'))
    );
    const validTopics = new Set<string>(UNIFIED_TOPIC_LIST);
    expect(pb.units.length).toBe(12);
    for (const u of pb.units) {
      expect(u.topicTag).toBeDefined();
      expect(validTopics.has(u.topicTag!)).toBe(true);
    }

    await addOrGetFsrsCard({
      itemId: 'colloc_env_1',
      source: '词伙',
      cardType: 'colloc',
      snapshot: {
        word: 'curb carbon emissions',
        cardKind: 'writing_collocation',
        prompt: '遏制碳排放',
        answers: ['curb carbon emissions'],
        topicTag: 'environment',
      },
    });

    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);

    await act(async () => {
      root!.render(
        React.createElement(TopicPersonalLexiconPanel, {
          topicTag: 'environment',
          resetKey: 'prompt_1',
        })
      );
    });
    await flushUi();

    const panelEl = container.querySelector('[data-topic-lexicon-panel="true"]');
    expect(panelEl?.getAttribute('data-expanded')).toBe('false');
    expect(container.textContent).not.toContain('curb carbon emissions');

    // Expand explicitly
    const toggleBtn = container.querySelector('button')!;
    await act(async () => {
      toggleBtn.click();
    });
    await flushUi();
    expect(panelEl?.getAttribute('data-expanded')).toBe('true');
    expect(container.textContent).toContain('curb carbon emissions');

    // Switching prompt (resetKey) MUST collapse back to hidden (Guardrails §1.1)
    await act(async () => {
      root!.render(
        React.createElement(TopicPersonalLexiconPanel, {
          topicTag: 'environment',
          resetKey: 'prompt_2',
        })
      );
    });
    await flushUi();
    expect(panelEl?.getAttribute('data-expanded')).toBe('false');
    expect(container.textContent).not.toContain('curb carbon emissions');
  });

  it('A3: classifies all 18 Part 2 topics into 4 Mother Trees and computes 4-3-2 fluency deltas deterministically', () => {
    const starter = CorpusPackSchema.parse(
      JSON.parse(fs.readFileSync(path.join(PACKS_DIR, 'starter_public.json'), 'utf-8'))
    );
    const part2Count = starter.speaking.filter((s) => s.part !== 'part1').length;
    expect(part2Count).toBe(18);

    const branches = groupPart2TopicsByMotherTree(starter.speaking);
    expect(branches.map((b) => b.id)).toEqual(['person', 'place', 'object', 'event']);
    const groupedTotal = branches.reduce((acc, b) => acc + b.topics.length, 0);
    expect(groupedTotal).toBe(part2Count);
    for (const b of branches) {
      expect(b.topics.length).toBeGreaterThanOrEqual(3);
      expect(b.totalLinkedThemes).toBeGreaterThan(0);
    }

    const cmp = compareFluency432Rounds([
      {
        roundIndex: 1,
        roundLabel: 'R1',
        targetSec: 120,
        durationSec: 120,
        transcript:
          'Um I visited a quiet riverside library last year, uh you know it was like very peaceful and I basically read books there every weekend.',
      },
      {
        roundIndex: 2,
        roundLabel: 'R2',
        targetSec: 90,
        durationSec: 90,
        transcript:
          'Last autumn I discovered a quiet riverside library with tall glass windows and warm timber tables where local residents study comfortably.',
      },
      {
        roundIndex: 3,
        roundLabel: 'R3',
        targetSec: 60,
        durationSec: 60,
        transcript:
          'Last autumn I discovered a quiet riverside library featuring tall glass windows, warm timber desks, and a tranquil courtyard that helped me concentrate without distractions every single weekend.',
      },
    ]);

    expect(cmp.rounds).toHaveLength(3);
    expect(cmp.wpmDeltaFirstToLast).not.toBeNull();
    expect(cmp.wpmDeltaFirstToLast!).toBeGreaterThan(0);
    expect(cmp.fillerRateDeltaFirstToLast).not.toBeNull();
    expect(cmp.fillerRateDeltaFirstToLast!).toBeLessThan(0);
  });

  it('A4: computes pure-local deterministic Time Machine metrics, Day labels, deltas & V8 backup compatibility', async () => {
    expect(TIME_MACHINE_PROMPTS.length).toBeGreaterThanOrEqual(4);

    const miniDict: LookupDictPack = {
      version: 'test',
      entries: {
        remote: { zh: '远程的', cefr: 'B2' },
        congestion: { zh: '拥堵', cefr: 'C1' },
        infrastructure: { zh: '基础设施', cefr: 'C1' },
        sustainable: { zh: '可持续的', cefr: 'B2' },
        people: { zh: '人们', cefr: 'A1' },
        work: { zh: '工作', cefr: 'A1' },
      },
      inflections: {
        working: ['work', 'V-ing'],
      },
    };

    const m1 = computeTimeMachineMetrics({
      mode: 'writing',
      text: 'Remote work reduces urban congestion. People like working at home because it saves commuting time.',
      durationSec: 420,
      dict: miniDict,
      targetCollocations: ['remote work', 'urban congestion', 'commuting time'],
    });
    expect(m1.wordCount).toBe(15);
    expect(m1.sentenceCount).toBe(2);
    expect(m1.avgSentenceLength).toBe(7.5);
    expect(m1.b2c1WordCount).toBe(2); // remote (B2), congestion (C1)
    expect(m1.b2c1Ratio).toBeCloseTo(2 / 15, 2);
    expect(m1.targetCollocHits).toBe(3);
    expect(m1.wpm).toBeNull();

    const m2 = computeTimeMachineMetrics({
      mode: 'writing',
      text: 'Remote work significantly alleviates urban congestion while encouraging sustainable infrastructure investment and preserving flexible commuting time for working families.',
      durationSec: 400,
      dict: miniDict,
      targetCollocations: ['remote work', 'urban congestion', 'commuting time'],
    });
    expect(m2.b2c1WordCount).toBe(4);
    expect(m2.avgSentenceLength).toBeGreaterThan(m1.avgSentenceLength);

    const day1Ts = Date.parse('2026-10-01T08:00:00Z');
    const day30Ts = Date.parse('2026-10-30T08:00:00Z');
    const day60Ts = Date.parse('2026-11-29T08:00:00Z');
    expect(formatTimeMachineDayLabel(day1Ts, day1Ts)).toBe('Day 1');
    expect(formatTimeMachineDayLabel(day30Ts, day1Ts)).toBe('Day 30');
    expect(formatTimeMachineDayLabel(day60Ts, day1Ts)).toBe('Day 60');

    const snap1 = {
      snapshotId: 'tm_1',
      mode: 'writing' as const,
      promptId: 'tm_write_remote_work',
      promptTitle: '母题 A',
      topicTag: 'work_economy',
      createdAt: day1Ts,
      durationSec: 420,
      rawText: 'Remote work reduces urban congestion.',
      metrics: m1,
    };
    const snap2 = {
      ...snap1,
      snapshotId: 'tm_2',
      createdAt: day30Ts,
      rawText: 'Remote work significantly alleviates urban congestion...',
      metrics: m2,
    };
    const delta = computeTimeMachineDelta(snap1, snap2);
    expect(delta.b2c1RatioDeltaPct).toBeGreaterThan(0);
    expect(delta.avgSentenceLengthDelta).toBeGreaterThan(0);

    // Round-trip via DB + V8 backup
    await db.timeMachineSnapshots.bulkPut([snap1, snap2]);
    const exported = await exportProgressSnapshotV8({ includeAudio: false });
    expect(exported.timeMachineSnapshots).toHaveLength(2);

    // Backwards compatibility: V8.0 backup without `timeMachineSnapshots` key parses cleanly
    const legacyV80 = { ...exported } as Record<string, unknown>;
    delete legacyV80.timeMachineSnapshots;
    const parsedLegacy = parseAndValidateBackupV8(JSON.stringify(legacyV80));
    expect(parsedLegacy.snapshot.timeMachineSnapshots).toEqual([]);

    // Full V8.1 backup restores snapshots
    await db.timeMachineSnapshots.clear();
    const parsedV81 = parseAndValidateBackupV8(JSON.stringify(exported));
    await applyValidatedBackupV8(parsedV81);
    expect(await db.timeMachineSnapshots.count()).toBe(2);
  });
});
