import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  addOrGetFsrsCard,
  db,
  streamReadingVocabIfNeeded,
  syncStagePackErrata,
  upsertCorpusPack,
  upsertReadingVocabPack,
} from '../src/db/db';
import { gradeFsrsCard } from '../src/engine/fsrsScheduler';
import type { StagePackV6 } from '../src/types/curriculum';
import type { CorpusPack } from '../src/types/pack';

function makeStarterPack(version: string, zhText: string, collocZh: string): CorpusPack {
  return {
    packId: 'starter_public_v4_0',
    packName: 'IELTS Pilot 核心题库',
    version,
    listening: [
      {
        itemId: 'lis_001',
        module: 'listening',
        chapterId: 'scene_accommodation',
        chapterTitle: '租房场景',
        word: 'deposit',
        answers: ['deposit'],
        pos: 'n.',
        phonetic: '/dɪˈpɒzɪt/',
        zh: zhText,
        contextBefore: 'pay a',
        contextAfter: 'in advance',
        wordLimit: 'ONE WORD ONLY',
        speakText: 'pay a deposit in advance',
        tags: ['accommodation'],
        contentHash: 'h1',
      },
    ],
    collocations: [
      {
        itemId: 'col_001',
        tier: 'collocation',
        chapterId: 'colloc_01',
        chapterTitle: '环境话题',
        phrase: 'mitigate climate change',
        zh: collocZh,
      },
    ],
    reading: [],
    writing: [],
    speaking: [],
  };
}

describe('F1 Content Version Migration & Errata Sync Without Mutating FSRS Scheduling', () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('updates FSRS card snapshot definition when v2 pack has same item count, preserving FSRS due & stability', async () => {
    // 1) Import v1 pack
    const v1 = makeStarterPack('7.0.0-v1hash0000000001', '押金（旧释义）', '缓解气候变化（旧）');
    await upsertCorpusPack(v1);

    // Enroll listening card + collocation card and grade them so due/stability are non-trivial
    const { card: lisCard } = await addOrGetFsrsCard({
      itemId: 'lis_001',
      source: '租房场景',
      snapshot: {
        word: 'deposit',
        cardKind: 'listening_spell',
        prompt: 'n. 押金（旧释义）',
        answers: ['deposit'],
        phonetic: '/dɪˈpɒzɪt/',
        pos: 'n.',
        zhHint: '押金（旧释义）',
        detail: '押金（旧释义）',
      },
    });
    const { card: colCard } = await addOrGetFsrsCard({
      itemId: 'col_001',
      source: '词伙',
      snapshot: {
        word: 'mitigate climate change',
        cardKind: 'writing_collocation',
        prompt: '缓解气候变化（旧）',
        answers: ['mitigate climate change'],
        detail: 'mitigate climate change — 缓解气候变化（旧）',
      },
    });

    await gradeFsrsCard(lisCard, 3, undefined, { now: new Date(lisCard.due + 1000) });
    await gradeFsrsCard(colCard, 4, undefined, { now: new Date(colCard.due + 1000) });

    const beforeLis = (await db.fsrsCards.get(lisCard.cardId))!;
    const beforeCol = (await db.fsrsCards.get(colCard.cardId))!;
    expect(beforeLis.stability).toBeGreaterThan(0);

    // 2) Import v2 pack with IDENTICAL item count, only updated definitions
    const v2 = makeStarterPack('7.0.0-v2hash0000000002', '押金；定金（勘误修订）', '缓解气候变化（勘误修订）');
    const upRes = await upsertCorpusPack(v2);
    expect(upRes.errataUpdatedCards).toBe(2);

    const afterLis = (await db.fsrsCards.get(lisCard.cardId))!;
    const afterCol = (await db.fsrsCards.get(colCard.cardId))!;

    // Definitions updated
    expect(afterLis.snapshot.zhHint).toBe('押金；定金（勘误修订）');
    expect(afterCol.snapshot.prompt).toBe('缓解气候变化（勘误修订）');

    // FSRS scheduling fields strictly untouched!
    expect(afterLis.due).toBe(beforeLis.due);
    expect(afterLis.stability).toBe(beforeLis.stability);
    expect(afterLis.difficulty).toBe(beforeLis.difficulty);
    expect(afterLis.reps).toBe(beforeLis.reps);
    expect(afterCol.due).toBe(beforeCol.due);
    expect(afterCol.stability).toBe(beforeCol.stability);
  });

  it('re-imports reading_vocab_core and writes importedPacks entry when missing from importedPacks even if items exist', async () => {
    // Simulate a DB that already has readingVocabItems rows (>0) but NO reading_vocab_core entry in profile.importedPacks
    await db.readingVocabItems.put({
      itemId: 'rv_01',
      tier: 'reading_vocab',
      chapterId: 'rv_u01',
      chapterTitle: 'Unit 1',
      word: 'abundant',
      phonetic: '/əˈbʌndənt/',
      pos: 'adj.',
      zh: '旧释义',
      ieltsFocus: true,
    });
    await db.profile.put({
      id: 'singleton',
      targetPreset: '6.5',
      defaultSpeed: 1.2,
      accent: 'en-GB',
      importedPacks: [],
      streakDays: 0,
      lastActiveDayKey: '2026-12-24',
    });

    const mockFetch = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          packId: 'reading_vocab_core',
          version: '7.0.0-rvnewversion1234',
          units: [
            {
              chapterId: 'rv_u01',
              tier: 'reading_vocab',
              title: 'Unit 1',
              subtitle: '',
              itemCount: 1,
            },
          ],
          items: [
            {
              itemId: 'rv_01',
              tier: 'reading_vocab',
              chapterId: 'rv_u01',
              chapterTitle: 'Unit 1',
              word: 'abundant',
              phonetic: '/əˈbʌndənt/',
              pos: 'adj.',
              zh: '丰富的；充裕的',
              ieltsFocus: true,
            },
          ],
        }),
        { status: 200 }
      )
    );

    await streamReadingVocabIfNeeded('7.0.0-rvnewversion1234');
    expect(mockFetch).toHaveBeenCalledTimes(1);

    const updatedItem = await db.readingVocabItems.get('rv_01');
    expect(updatedItem?.zh).toBe('丰富的；充裕的');

    const prof = await db.profile.get('singleton');
    const packRecord = prof?.importedPacks.find((p) => p.packId === 'reading_vocab_core');
    expect(packRecord?.version).toBe('7.0.0-rvnewversion1234');
    expect(packRecord?.packName).toBeTruthy();

    // Calling again with same version does NOT re-fetch!
    await streamReadingVocabIfNeeded('7.0.0-rvnewversion1234');
    expect(mockFetch).toHaveBeenCalledTimes(1);

    // Also verify reading_vocab FSRS card errata sync via upsertReadingVocabPack
    await addOrGetFsrsCard({
      itemId: 'rv_01',
      source: '阅读核心词',
      snapshot: {
        word: 'abundant',
        cardKind: 'reading_synonym',
        prompt: 'abundant',
        answers: ['丰富的；充裕的'],
        detail: 'adj. 丰富的；充裕的',
      },
    });
    const res2 = await upsertReadingVocabPack({
      packId: 'reading_vocab_core',
      version: '7.0.0-rvnewversion5678',
      units: [],
      items: [
        {
          itemId: 'rv_01',
          tier: 'reading_vocab',
          chapterId: 'rv_u01',
          chapterTitle: 'Unit 1',
          word: 'abundant',
          phonetic: '/əˈbʌndənt/',
          pos: 'adj.',
          zh: '大量存在的；充足的',
          ieltsFocus: true,
        },
      ],
    });
    expect(res2.errataUpdatedCards).toBe(1);
    expect((await db.fsrsCards.get('card:rv_01'))?.snapshot.answers[0]).toBe('大量存在的；充足的');
  });

  it('syncStagePackErrata updates lesson vocab card morphemeTip without touching FSRS fields', async () => {
    const { card } = await addOrGetFsrsCard({
      itemId: 'L1.2_v1',
      source: '主线课 L1.2',
      snapshot: {
        word: 'alternative',
        cardKind: 'listening_spell',
        prompt: 'n. 替代方案',
        answers: ['alternative'],
        pos: 'n.',
        zhHint: '替代方案',
        morphemeTip: 'alter + native',
        detail: 'n. 替代方案 ｜ 💡 alter + native',
      },
    });
    const origDue = card.due;
    const origStability = card.stability;

    const stagePack: StagePackV6 = {
      packId: 'stage_1',
      version: '7.0.0-s1',
      stageId: 'stage_1',
      lessons: [
        {
          lessonId: 'L1.2',
          stageId: 'stage_1',
          order: 2,
          skillTag: 'grammar_vocab',
          title: 'L1.2',
          subtitle: '',
          estimatedMinutes: 30,
          practiceMinutes: 60,
          star3Homework: '',
          arenaJumpModule: 'listening',
          slides: [
            { slideId: 's1', badge: '1', headline: 'h1', explanation: 'e1' },
            { slideId: 's2', badge: '2', headline: 'h2', explanation: 'e2' },
          ],
          vocabDrills: [
            { itemId: 'L1.2_v1', word: 'alternative', syllables: ['al', 'ter', 'na', 'tive'], morphemeTip: '来自拉丁语 alternus + -ative，与 native 无关', phonetic: '', pos: 'n.', zh: '替代方案' },
            { itemId: 'L1.2_v2', word: 'schedule', syllables: ['sched', 'ule'], morphemeTip: '', phonetic: '', pos: 'n.', zh: '日程' },
            { itemId: 'L1.2_v3', word: 'commute', syllables: ['com', 'mute'], morphemeTip: '', phonetic: '', pos: 'v.', zh: '通勤' },
            { itemId: 'L1.2_v4', word: 'resident', syllables: ['res', 'i', 'dent'], morphemeTip: '', phonetic: '', pos: 'n.', zh: '居民' },
            { itemId: 'L1.2_v5', word: 'facility', syllables: ['fa', 'cil', 'i', 'ty'], morphemeTip: '', phonetic: '', pos: 'n.', zh: '设施' },
          ],
          microReading: {
            title: 't',
            segments: [
              { text: 'A', grammarRole: 'subject', isTargetVocab: false, vocabWord: '' },
              { text: 'is', grammarRole: 'verb', isTargetVocab: false, vocabWord: '' },
              { text: 'B.', grammarRole: 'object', isTargetVocab: false, vocabWord: '' },
            ],
            fullZhTranslation: '译文',
            comprehensionCheck: { question: 'q', options: ['a', 'b'], correctIndex: 0, explanation: 'e' },
          },
          scaffoldedDrills: [
            { kind: 'svo_spotter', prompt: 'p', tokens: ['a', 'b', 'c'], targetIndices: [0], explanation: 'e' },
            { kind: 'svo_spotter', prompt: 'p2', tokens: ['a', 'b', 'c'], targetIndices: [1], explanation: 'e' },
          ],
          optionalSearchKeywords: [],
        },
      ],
    };

    const count = await syncStagePackErrata(stagePack);
    expect(count).toBe(1);
    const updated = (await db.fsrsCards.get(card.cardId))!;
    expect(updated.snapshot.morphemeTip).toContain('拉丁语 alternus');
    expect(updated.due).toBe(origDue);
    expect(updated.stability).toBe(origStability);
  });
});
