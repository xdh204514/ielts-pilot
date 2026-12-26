import fs from 'node:fs';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  buildDeckHash,
  buildPracticeHash,
  canonicalHashForLegacyRoute,
  parseHashRoute,
} from '../src/app/Router';
import {
  addOrGetFsrsCard,
  cardBelongsToLesson,
  db,
  enrollLessonVocabDrills,
  evaluateStar3,
  isListeningLexicalWordItem,
} from '../src/db/db';
import { gradeFsrsCard } from '../src/engine/fsrsScheduler';
import { PRACTICE_CATALOG, PRACTICE_GROUPS } from '../src/features/course/practiceCatalog';
import {
  buildValidParaphraseBatchIds,
  computePendingHomework,
  computePracticeLessonLinkage,
  computeUnlockedListeningProgress,
  countCompletedParaphraseBatches,
} from '../src/features/course/usePendingHomework';
import {
  classifyVocabRowStatus,
  computeVocabDeckOverview,
} from '../src/features/vocab/vocabCatalogHelpers';
import type {
  CurriculumManifestV6,
  ParaphraseBankV6,
  StagePackV6,
} from '../src/types/curriculum';
import type { CorpusPack } from '../src/types/pack';

const WEB_ROOT = path.resolve(__dirname, '..');
const MANIFEST_PATH = path.join(WEB_ROOT, 'public/packs/v6/manifest.json');
const STAGE1_PATH = path.join(WEB_ROOT, 'public/packs/v6/stage_1.json');
const PARA_PATH = path.join(WEB_ROOT, 'public/packs/v6/paraphrase_bank.json');
const STARTER_PATH = path.join(WEB_ROOT, 'public/packs/starter_public.json');

describe('CR: Course & Practice Hub + Unified Vocab Hub', () => {
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf-8')) as CurriculumManifestV6;
  const stage1 = JSON.parse(fs.readFileSync(STAGE1_PATH, 'utf-8')) as StagePackV6;
  const paraBank = JSON.parse(fs.readFileSync(PARA_PATH, 'utf-8')) as ParaphraseBankV6;
  const starter = JSON.parse(fs.readFileSync(STARTER_PATH, 'utf-8')) as CorpusPack;

  beforeEach(async () => {
    await db.fsrsCards.clear();
    await db.reviewLogs.clear();
    await db.lessonProgress.clear();
    await db.itemProgress.clear();
  });

  it('keeps exactly 7 practice cards across 基本功 / 输入 / 输出 with zero hardcoded stage tags or 真人 wording', () => {
    expect(PRACTICE_GROUPS.map((g) => g.title)).toEqual(['基本功', '输入', '输出']);
    expect(PRACTICE_CATALOG).toHaveLength(7);
    expect(PRACTICE_CATALOG.map((c) => c.key)).toEqual([
      'paraphrase',
      'sentences100',
      'listening',
      'reading',
      'writing_task1',
      'writing_task2',
      'speaking',
    ]);
    for (const card of PRACTICE_CATALOG) {
      expect(card.desc).not.toContain('真人');
    }
  });

  it('computes linked lesson counts & stage labels dynamically from manifest.lessonIndex', () => {
    const paraLink = computePracticeLessonLinkage(manifest.lessonIndex, 'paraphrase');
    expect(paraLink.lessonCount).toBe(9);
    expect(paraLink.stageNumbers).toEqual([1, 3, 4]);
    expect(paraLink.label).toBe('第 1、3、4 阶共 9 课的作业');

    const sentLink = computePracticeLessonLinkage(manifest.lessonIndex, 'sentences100');
    expect(sentLink.lessonCount).toBe(8);
    expect(sentLink.stageNumbers).toEqual([1, 2]);
    expect(sentLink.label).toBe('第 1、2 阶共 8 课的作业');

    const lisLink = computePracticeLessonLinkage(manifest.lessonIndex, 'listening');
    expect(lisLink.lessonCount).toBe(15);
    expect(lisLink.label).toContain('共 15 课的作业');

    const t1Link = computePracticeLessonLinkage(manifest.lessonIndex, 'writing_task1');
    expect(t1Link.lessonCount).toBe(5);
    expect(t1Link.stageNumbers).toEqual([5]);
    expect(t1Link.label).toBe('第 5 阶共 5 课的作业');
  });

  it('computes pending 3-star homework queue & per-module badges from 2-star lessonProgress rows', () => {
    const pending = computePendingHomework(manifest.lessonIndex, [
      {
        lessonId: 'L1.1',
        stageId: 'stage_1',
        arenaJumpModule: 'listening',
        status: 'completed',
        stars: 2,
        stepsDone: 15,
        bestSolvedRatio: 0.85,
        completedSteps: 4,
        enrolledVocabCount: 7,
        updatedAt: 1000,
      },
      {
        lessonId: 'L1.4',
        stageId: 'stage_1',
        arenaJumpModule: 'sentences100',
        status: 'completed',
        stars: 2,
        stepsDone: 15,
        bestSolvedRatio: 0.9,
        completedSteps: 4,
        enrolledVocabCount: 8,
        updatedAt: 2000,
      },
      {
        lessonId: 'L1.3',
        stageId: 'stage_1',
        arenaJumpModule: 'paraphrase',
        status: 'completed',
        stars: 3,
        stepsDone: 15,
        bestSolvedRatio: 1,
        completedSteps: 4,
        enrolledVocabCount: 7,
        updatedAt: 3000,
      },
    ]);

    expect(pending.map((p) => p.lesson.lessonId)).toEqual(['L1.4', 'L1.1']);
    expect(pending[0].module).toBe('sentences100');
    expect(pending[1].module).toBe('listening');
  });

  it('tags Step 2 enrolled cards with lessonId, filters fsrs_review by lessonId, and upgrades 2★ to 3★ upon completion', async () => {
    const l12 = stage1.lessons.find((l) => l.lessonId === 'L1.2')!;
    expect(l12.arenaJumpModule).toBe('fsrs_review');

    // Pre-existing card from lookup/catalog should also receive L1.2 in lessonIds
    const firstWord = l12.vocabDrills[0];
    await addOrGetFsrsCard({
      itemId: firstWord.itemId,
      source: '词库 · 阅读学术词',
      snapshot: {
        word: firstWord.word,
        cardKind: 'listening_spell',
        prompt: firstWord.zh,
        answers: [firstWord.word],
      },
    });

    // Unrelated card from another source should NOT match L1.2 filter
    await addOrGetFsrsCard({
      itemId: 'other:card:1',
      source: '词库 · 阅读学术词',
      snapshot: {
        word: 'unaffiliated',
        cardKind: 'reading_synonym',
        prompt: 'unaffiliated',
        answers: ['无关联的'],
      },
    });

    await enrollLessonVocabDrills(l12);
    const allCards = await db.fsrsCards.toArray();
    const l12Cards = allCards.filter((c) => cardBelongsToLesson(c, 'L1.2'));
    expect(l12Cards.length).toBe(l12.vocabDrills.length);
    expect(l12Cards.some((c) => c.snapshot.word === 'unaffiliated')).toBe(false);

    await db.lessonProgress.put({
      lessonId: 'L1.2',
      stageId: 'stage_1',
      arenaJumpModule: 'fsrs_review',
      status: 'completed',
      stars: 2,
      stepsDone: 15,
      bestSolvedRatio: 0.9,
      completedSteps: 4,
      enrolledVocabCount: l12Cards.length,
      updatedAt: Date.now(),
    });

    expect(await evaluateStar3('L1.2', 'fsrs_review')).toBe(false);

    for (const card of l12Cards) {
      await gradeFsrsCard(card, 3, undefined, {
        spellOk: true,
        firstKeyLatencyMs: 1200,
        lessonId: 'L1.2',
      });
    }

    expect(await evaluateStar3('L1.2', 'fsrs_review')).toBe(true);
    const updatedProg = await db.lessonProgress.get('L1.2');
    expect(updatedProg?.stars).toBe(3);
  });

  it('excludes non-word dictation entries (digits, dates, postcodes, currency, surnames) from lexical word count', () => {
    const lexicalWords = starter.listening.filter(isListeningLexicalWordItem);
    expect(lexicalWords.length).toBeGreaterThan(450);
    expect(lexicalWords.length).toBeLessThan(starter.listening.length);

    expect(isListeningLexicalWordItem({ word: '250', tags: ['numbers'] })).toBe(false);
    expect(isListeningLexicalWordItem({ word: '14th October', tags: ['dates'] })).toBe(false);
    expect(isListeningLexicalWordItem({ word: 'SW14 8PR', tags: ['letter_spelling'] })).toBe(false);
    expect(isListeningLexicalWordItem({ word: 'Hargrave', tags: ['letter_spelling'] })).toBe(false);
    expect(isListeningLexicalWordItem({ word: 'accommodation', tags: ['double_consonant'] })).toBe(true);
    expect(isListeningLexicalWordItem({ word: 'Wednesday', tags: ['letter_spelling', 'days_months'] })).toBe(true);
  });

  it('redirects all legacy vocab & bank hashes and computes deck overview stats accurately', () => {
    expect(canonicalHashForLegacyRoute('#/course/banks')).toBe('#/course/practice');
    expect(canonicalHashForLegacyRoute('#/course/catalog')).toBe('#/me/deck?view=catalog');
    expect(canonicalHashForLegacyRoute('#/practice/fsrs?lessonId=L1.2&from=course')).toBe(
      '#/me/deck?view=review&lessonId=L1.2&from=course'
    );
    expect(buildPracticeHash({ module: 'fsrs', lessonId: 'L1.6', from: 'course' })).toBe(
      buildDeckHash({ view: 'review', lessonId: 'L1.6', from: 'course' })
    );
    expect(parseHashRoute('#/me/deck?view=catalog')).toEqual({
      top: 'me',
      section: 'deck',
      deckView: 'catalog',
      lessonId: undefined,
      from: undefined,
    });

    const now = 1_700_000_000_000;
    const overview = computeVocabDeckOverview(
      [
        {
          cardId: 'c1',
          itemId: 'i1',
          source: '词库',
          snapshot: { word: 'alpha', cardKind: 'reading_synonym', prompt: 'alpha', answers: ['甲'] },
          due: now - 1000,
          stability: 0,
          difficulty: 0,
          elapsed_days: 0,
          scheduled_days: 0,
          learning_steps: 0,
          reps: 0,
          lapses: 0,
          state: 0,
        },
        {
          cardId: 'c2',
          itemId: 'i2',
          source: '词库',
          snapshot: { word: 'beta', cardKind: 'reading_synonym', prompt: 'beta', answers: ['乙'] },
          due: now + 3600_000,
          stability: 28,
          difficulty: 4,
          elapsed_days: 10,
          scheduled_days: 28,
          learning_steps: 0,
          reps: 4,
          lapses: 0,
          state: 2,
        },
      ],
      now
    );
    expect(overview).toEqual({
      total: 2,
      dueToday: 1,
      mastered: 1,
      newCount: 1,
      conceptCount: 0,
      dueConceptToday: 0,
      nextDueMs: now + 3600_000,
    });
    expect(classifyVocabRowStatus(undefined)).toBe('unenrolled');
  });

  it('enforces unified naming across web/src with zero legacy vocab synonyms', () => {
    const forbidden = [
      '分级' + '核心词库',
      '词伙' + '总表',
      '分仓' + '词库',
      '背' + '词库',
      '四千' + '词库',
      '记忆' + '词库',
    ];
    const srcRoot = path.join(WEB_ROOT, 'src');
    const hits: string[] = [];

    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walk(full);
        } else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) {
          const content = fs.readFileSync(full, 'utf-8');
          for (const term of forbidden) {
            if (content.includes(term)) {
              hits.push(`${path.relative(WEB_ROOT, full)} -> ${term}`);
            }
          }
        }
      }
    };
    walk(srcRoot);
    expect(hits).toEqual([]);
  });

  it('counts only para_batch:* records for Paraphrase progress, scopes Listening denominator to unlocked scenes, and drops legacy explore origin', () => {
    const validBatches = buildValidParaphraseBatchIds(paraBank);
    const firstBatchId = [...validBatches][0];
    const doneBatches = countCompletedParaphraseBatches(
      [
        { itemId: firstBatchId, module: 'paraphrase', attempts: 1 },
        { itemId: 'para:p001', module: 'paraphrase', attempts: 3 },
        { itemId: 'para:p002', module: 'paraphrase', attempts: 1 },
        { itemId: 'para_batch:unknown_unit:99', module: 'paraphrase', attempts: 1 },
      ],
      validBatches
    );
    expect(doneBatches).toBe(1);

    // Stage 1 zero-base learner sees only the 2 starter survival scenes instead of the entire listening corpus
    const stage1Prog = computeUnlockedListeningProgress({
      listeningItems: starter.listening,
      progressRows: [
        { itemId: starter.listening[0].itemId, module: 'listening', attempts: 1 },
      ],
      unlockedStages: new Set(['stage_1']),
    });
    expect(stage1Prog.unlockedSceneCount).toBe(2);
    expect(stage1Prog.total).toBeLessThan(200);
    expect(stage1Prog.done).toBe(1);

    // Unlocking Stage 4 expands to all 10 scenes
    const stage4Prog = computeUnlockedListeningProgress({
      listeningItems: starter.listening,
      progressRows: [],
      unlockedStages: new Set(['stage_1', 'stage_2', 'stage_3', 'stage_4']),
    });
    expect(stage4Prog.unlockedSceneCount).toBe(10);
    expect(stage4Prog.total).toBe(starter.listening.length);

    // Legacy ?from=explore is no longer mapped to 'practice'
    expect(parseHashRoute('#/practice/reading?from=explore').top === 'practice' && parseHashRoute('#/practice/reading?from=explore')).toMatchObject({
      top: 'practice',
      module: 'reading',
      from: undefined,
    });
    expect(parseHashRoute('#/practice/reading?from=practice')).toMatchObject({
      top: 'practice',
      module: 'reading',
      from: 'practice',
    });
  });
});
