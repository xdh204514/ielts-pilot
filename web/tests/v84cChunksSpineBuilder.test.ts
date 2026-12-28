// @vitest-environment happy-dom
import fs from 'node:fs';
import path from 'node:path';
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  addOrGetFsrsCard,
  buildClozePattern,
  clearV8MemoryCaches,
  db,
  ensureDefaultProfileV8,
} from '../src/db/db';
import { buildOrUpdateDailyPlan } from '../src/engine/localPlannerL0';
import { evaluateSentenceBuilderInput, groupFoundationGuidesByLesson } from '../src/engine/sentenceBuilderEngine';
import { CollocationsPanel } from '../src/features/foundation/CollocationsPanel';
import { SentenceBuilderView } from '../src/features/foundation/SentenceBuilderView';
import { FsrsView } from '../src/modules/FsrsView';
import {
  V8FoundationSpinePackSchema,
  V8GeneralChunksPackSchema,
  V8IeltsGuidesPackSchema,
  V8ManifestSchema,
  V8SentenceBuilderPackSchema,
  type V8GeneralChunksPack,
  type V8Manifest,
  type V8SentenceBuilderPack,
} from '../src/types/v8';

const V8_DIR = path.resolve(__dirname, '../public/packs/v8');

function readV8(file: string): unknown {
  return JSON.parse(fs.readFileSync(path.join(V8_DIR, file), 'utf-8'));
}

async function flushUi(rounds = 4): Promise<void> {
  for (let i = 0; i < rounds; i++) {
    await act(async () => {
      await new Promise((r) => setTimeout(r, 15));
    });
  }
}

describe('V8.4c — General Chunks, Anti-Spoiler FSRS Cloze, G10-G12 Spine & 80 Sentence Builder', () => {
  let host: HTMLDivElement;
  let root: Root | null = null;
  let manifest: V8Manifest;
  let chunksPack: V8GeneralChunksPack;
  let sbPack: V8SentenceBuilderPack;

  beforeEach(async () => {
    clearV8MemoryCaches();
    await db.fsrsCards.clear();
    await db.itemProgress.clear();
    await db.atomProgress.clear();
    await db.profile.clear();
    await db.studyPlans.clear();

    manifest = V8ManifestSchema.parse(readV8('manifest.json'));
    chunksPack = V8GeneralChunksPackSchema.parse(readV8('general_chunks.json'));
    sbPack = V8SentenceBuilderPackSchema.parse(readV8('sentence_builder.json'));

    host = document.createElement('div');
    document.body.appendChild(host);
  });

  afterEach(async () => {
    if (root) {
      await act(async () => {
        root!.unmount();
      });
      root = null;
    }
    host.remove();
    vi.restoreAllMocks();
  });

  it('1) Validates general_chunks.json (120~150 items, 4 groups, explicit anti-spoiler cloze) and manifest registration', () => {
    expect(manifest.contentVersions.general_chunks).toBeTruthy();
    expect(chunksPack.totalGroups).toBe(4);
    expect(chunksPack.items.length).toBeGreaterThanOrEqual(120);
    expect(chunksPack.items.length).toBeLessThanOrEqual(150);
    expect(chunksPack.totalItems).toBe(chunksPack.items.length);

    const groupIds = new Set(chunksPack.groups.map((g) => g.groupId));
    expect(groupIds).toEqual(
      new Set([
        'gchunk_phrasal_verbs',
        'gchunk_core_verbs',
        'gchunk_verb_patterns',
        'gchunk_workplace_daily',
      ])
    );

    const seenPhrases = new Set<string>();
    for (const ch of chunksPack.items) {
      expect(seenPhrases.has(ch.phrase.toLowerCase())).toBe(false);
      seenPhrases.add(ch.phrase.toLowerCase());
      expect(ch.clozeSentence).toContain('________');
      expect(ch.source.origin).toBeTruthy();
      expect(ch.source.license).toBeTruthy();
    }
  });

  it('2) buildClozePattern skips placeholders (..., sb, sth) while masking real content words', () => {
    expect(buildClozePattern('take ... for granted')).toBe('t___ ... for g______');
    expect(buildClozePattern('prevent sb from doing')).toBe('p______ sb from d____');
    expect(buildClozePattern('depend on sth')).toBe('d_____ on sth');
    expect(buildClozePattern('give sb a hand')).toBe('g___ sb a h___');
    expect(buildClozePattern('figure out')).toBe('f_____ o__');
  });

  it('3) FsrsView prefers explicit frontClozeSentence before flip (0 spoiler on separated/inflected chunks) and reveals full contextSentence after flip', async () => {
    const grantedChunk = chunksPack.items.find((c) => c.phrase === 'take ... for granted')!;
    expect(grantedChunk).toBeDefined();

    await addOrGetFsrsCard({
      itemId: `gchunk:${grantedChunk.chunkId}`,
      source: '日常通用词块 · 核心小词实用搭配',
      cardType: 'colloc',
      dueOffsetMs: -60_000,
      snapshot: {
        word: grantedChunk.phrase,
        cardKind: 'writing_collocation',
        prompt: grantedChunk.zh,
        answers: [grantedChunk.phrase],
        clozePattern: buildClozePattern(grantedChunk.phrase),
        contextSentence: grantedChunk.exampleEn,
        frontClozeSentence: grantedChunk.clozeSentence,
        detail: `${grantedChunk.patternNote}｜${grantedChunk.exampleZh}`,
      },
    });

    root = createRoot(host);
    await act(async () => {
      root!.render(
        React.createElement(FsrsView, {
          useSoftKeyboard: false,
          onNotify: () => {},
        })
      );
    });
    await flushUi(5);

    const ctxBefore = host.querySelector('[data-fsrs-context-sentence="true"]');
    expect(ctxBefore?.textContent).toContain('________');
    expect(ctxBefore?.textContent?.toLowerCase()).not.toContain('granted');
    expect(ctxBefore?.textContent?.toLowerCase()).not.toContain('took');

    // Flip card -> reveals full unmasked contextSentence
    const flipBtn = Array.from(host.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('翻面核对答案')
    );
    expect(flipBtn).toBeDefined();
    await act(async () => {
      flipBtn!.click();
    });
    await flushUi(3);

    const ctxAfter = host.querySelector('[data-fsrs-context-sentence="true"]');
    expect(ctxAfter?.textContent).toContain('granted');
    expect(ctxAfter?.textContent).not.toContain('________');
  });

  it('4) CollocationsPanel defaults to general chunks for pureEnglishMode & rehab_55, shows 4-group + CEFR filters, and enrolls with frontClozeSentence', async () => {
    root = createRoot(host);
    await act(async () => {
      root!.render(
        React.createElement(CollocationsPanel, {
          pureEnglishMode: true,
          initialGeneralChunksPack: chunksPack,
          onNotify: () => {},
        })
      );
    });
    await flushUi(4);

    // Defaults to general chunks mode with 4-group + CEFR filter bar (no 9-topic IELTS bar)
    expect(host.querySelector('[data-general-chunks-panel="true"]')).not.toBeNull();
    expect(host.querySelector('[data-general-chunks-filter="true"]')).not.toBeNull();
    expect(host.querySelector('[data-vocab-topic-filter="true"]')).toBeNull();

    // Also defaults to general when targetLevel === 'rehab_55' even if pureEnglishMode === false
    await act(async () => {
      root!.unmount();
    });
    root = createRoot(host);
    await act(async () => {
      root!.render(
        React.createElement(CollocationsPanel, {
          pureEnglishMode: false,
          targetLevel: 'rehab_55',
          initialGeneralChunksPack: chunksPack,
          onNotify: () => {},
        })
      );
    });
    await flushUi(4);
    expect(host.querySelector('[data-general-chunks-panel="true"]')).not.toBeNull();

    // Filter by group `gchunk_verb_patterns` + level `B2`
    const groupBtn = host.querySelector<HTMLButtonElement>('[data-gchunk-group="gchunk_verb_patterns"]');
    const levelBtn = host.querySelector<HTMLButtonElement>('[data-gchunk-level="B2"]');
    expect(groupBtn).not.toBeNull();
    expect(levelBtn).not.toBeNull();
    await act(async () => {
      groupBtn!.click();
      levelBtn!.click();
    });
    await flushUi(2);

    const expectedFiltered = chunksPack.items.filter(
      (c) => c.groupId === 'gchunk_verb_patterns' && c.level === 'B2'
    );
    expect(host.querySelectorAll('[data-gchunk-card]').length).toBe(expectedFiltered.length);

    // Enroll first filtered chunk -> persists frontClozeSentence & contextSentence to fsrsCards
    const targetChunk = expectedFiltered[0];
    const enrollBtn = host.querySelector<HTMLButtonElement>(
      `[data-gchunk-enroll-btn="${targetChunk.chunkId}"]`
    );
    expect(enrollBtn).not.toBeNull();
    await act(async () => {
      enrollBtn!.click();
    });
    await flushUi(3);

    const cards = await db.fsrsCards.where('cardType').equals('colloc').toArray();
    const saved = cards.find((c) => c.itemId === `gchunk:${targetChunk.chunkId}`);
    expect(saved).toBeDefined();
    expect(saved?.snapshot.frontClozeSentence).toBe(targetChunk.clozeSentence);
    expect(saved?.snapshot.contextSentence).toBe(targetChunk.exampleEn);
  });

  it('5) Validates G10-G12 grammar spine (39 cards, 12 lectures, zero L2.7-L2.9 / ielts_guides conflict) and manifest atoms', () => {
    const spinePack = V8FoundationSpinePackSchema.parse(readV8('foundation_spine.json'));
    const ieltsGuides = V8IeltsGuidesPackSchema.parse(readV8('ielts_guides.json'));

    expect(spinePack.totalCards).toBe(39);
    expect(spinePack.cards).toHaveLength(39);

    const ieltsLessons = new Set<string>();
    for (const list of Object.values(ieltsGuides.skillGuides)) {
      for (const c of list) ieltsLessons.add(c.sourceLessonId);
    }
    for (const c of spinePack.cards) {
      expect(ieltsLessons.has(c.sourceLessonId)).toBe(false);
    }

    const lectures = groupFoundationGuidesByLesson(spinePack.cards, 'syntax_spine');
    expect(lectures).toHaveLength(12);
    expect(lectures.slice(-3).map((l) => l.lessonId)).toEqual(['G10', 'G11', 'G12']);

    for (const atomId of [
      'atom:clinic:spine_g10',
      'atom:clinic:spine_g11',
      'atom:clinic:spine_g12',
    ]) {
      const entry = manifest.clinicAtomRegistry.find((a) => a.atomId === atomId);
      expect(entry).toBeDefined();
      expect(entry?.catExemptDim).toBe('grammar');
      expect(entry?.catExemptMinCefr).toBe(4);
    }
  });

  it('6) Validates 80 sentence builder items, highlights FSRS enroll on non-hit submission, and uses dynamic denominator in planner', async () => {
    expect(sbPack.totalGroups).toBe(8);
    expect(sbPack.totalItems).toBe(80);
    const valencyItems = sbPack.items.filter((i) => i.groupId === 'sb_modals_valency');
    const condItems = sbPack.items.filter((i) => i.groupId === 'sb_cond_compare');
    expect(valencyItems).toHaveLength(10);
    expect(condItems).toHaveLength(10);

    for (const item of [...valencyItems, ...condItems]) {
      expect(evaluateSentenceBuilderInput(item.naturalRef, item).tier).toBe('hit');
      expect(evaluateSentenceBuilderInput(item.formalRef, item).tier).toBe('hit');
    }

    // SentenceBuilderView highlights enroll button when evalResult.tier !== 'hit'
    root = createRoot(host);
    await act(async () => {
      root!.render(
        React.createElement(SentenceBuilderView, {
          initialPack: sbPack,
          initialGroupId: 'sb_modals_valency',
          onNotify: () => {},
        })
      );
    });
    await flushUi(3);
    expect(host.textContent).toContain('8 组');
    expect(host.textContent).toContain('共 80 句');

    // Submit a non-hit attempt -> highlights enroll recommendation
    const giveUpBtn = Array.from(host.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('直接看双版参考')
    );
    expect(giveUpBtn).toBeDefined();
    await act(async () => {
      giveUpBtn!.click();
    });
    await flushUi(3);

    expect(host.querySelector('[data-sb-recommend-enroll="true"]')).not.toBeNull();
    expect(host.querySelector('[data-sb-enroll-highlighted="true"]')).not.toBeNull();

    // Planner uses dynamic manifest.stats.sentenceBuilderItems (no hardcoded 60/6 cap)
    await ensureDefaultProfileV8();
    await db.profile.update('singleton', {
      targetLevel: 'rehab_55',
      pureEnglishMode: true,
      dailyMinutes: 30,
      firstDayCompletedAt: Date.now() - 86400_000,
    });
    const mastered65 = Array.from({ length: 65 }, (_, idx) => ({
      itemId: `sb:item_${idx}`,
      module: 'sentence_builder' as const,
      chapterId: 'sb_core_verbs',
      status: 'mastered' as const,
      attempts: 1,
      correctCount: 1,
      updatedAt: Date.now(),
    }));
    await db.itemProgress.bulkPut(mastered65);

    const plans = [];
    for (let d = 1; d <= 10; d++) {
      plans.push(
        await buildOrUpdateDailyPlan(undefined, {
          manifest,
          dayKey: `2026-12-${String(d).padStart(2, '0')}`,
        })
      );
    }
    const sbStep = plans.flatMap((p) => p.playlist).find((s) => s.module === 'sentence_builder');
    expect(sbStep).toBeDefined();
    expect(sbStep!.title).toContain('第 7 组');
    expect(sbStep!.title).toContain('65 句');
    expect(sbStep!.title).toContain('80 句');
  });
});
