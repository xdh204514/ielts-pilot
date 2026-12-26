import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  addOrGetFsrsCard,
  db,
  streamReadingVocabIfNeeded,
  upsertCorpusPack,
  upsertReadingVocabPack,
} from '../src/db/db';
import { gradeFsrsCard } from '../src/engine/fsrsScheduler';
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

describe('F1 Content Version Migration & Errata Sync Without Mutating FSRS Scheduling (V8)', () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('updates FSRS card snapshot definition when v2 pack has same item count, preserving FSRS due & stability', async () => {
    const v1 = makeStarterPack('8.0.0-v1hash0000000001', '押金（旧释义）', '缓解气候变化（旧）');
    await upsertCorpusPack(v1);

    const { card: lisCard } = await addOrGetFsrsCard({
      itemId: 'lis_001',
      source: '租房场景',
      cardType: 'spell',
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
      cardType: 'colloc',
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

    const v2 = makeStarterPack('8.0.0-v2hash0000000002', '押金；定金（勘误修订）', '缓解气候变化（勘误修订）');
    const upRes = await upsertCorpusPack(v2);
    expect(upRes.errataUpdatedCards).toBe(2);

    const afterLis = (await db.fsrsCards.get(lisCard.cardId))!;
    const afterCol = (await db.fsrsCards.get(colCard.cardId))!;

    expect(afterLis.snapshot.zhHint).toBe('押金；定金（勘误修订）');
    expect(afterCol.snapshot.prompt).toBe('缓解气候变化（勘误修订）');

    expect(afterLis.due).toBe(beforeLis.due);
    expect(afterLis.stability).toBe(beforeLis.stability);
    expect(afterLis.difficulty).toBe(beforeLis.difficulty);
    expect(afterLis.reps).toBe(beforeLis.reps);
    expect(afterCol.due).toBe(beforeCol.due);
    expect(afterCol.stability).toBe(beforeCol.stability);
  });

  it('re-imports reading_vocab_core when missing from importedPacks and syncs vocab: card errata', async () => {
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
      targetLevel: 'ielts_65_70',
      pureEnglishMode: false,
      dailyMinutes: 30,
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
          version: '8.0.0-rvnewversion1234',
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

    await streamReadingVocabIfNeeded('8.0.0-rvnewversion1234');
    expect(mockFetch).toHaveBeenCalledTimes(1);

    const updatedItem = await db.readingVocabItems.get('rv_01');
    expect(updatedItem?.zh).toBe('丰富的；充裕的');

    const prof = await db.profile.get('singleton');
    const packRecord = prof?.importedPacks.find((p) => p.packId === 'reading_vocab_core');
    expect(packRecord?.version).toBe('8.0.0-rvnewversion1234');
    expect(packRecord?.packName).toBeTruthy();

    await streamReadingVocabIfNeeded('8.0.0-rvnewversion1234');
    expect(mockFetch).toHaveBeenCalledTimes(1);

    const { card: rvCard } = await addOrGetFsrsCard({
      itemId: 'rv_01',
      source: '阅读核心词',
      cardType: 'vocab',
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
      version: '8.0.0-rvnewversion5678',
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
    expect((await db.fsrsCards.get(rvCard.cardId))?.snapshot.answers[0]).toBe('大量存在的；充足的');
  });
});
