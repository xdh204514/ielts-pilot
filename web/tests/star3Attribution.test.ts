import { beforeEach, describe, expect, it } from 'vitest';
import {
  completeInteractiveLesson,
  db,
  evaluateStar3,
  recordItemOutcome,
  selfReportCambridgeStar3,
} from '../src/db/db';
import { gradeFsrsCard } from '../src/engine/fsrsScheduler';
import type { ArenaJumpModule, InteractiveLesson, StageId } from '../src/types/curriculum';

function makeFixtureLesson(
  lessonId: string,
  arenaJumpModule: ArenaJumpModule,
  stageId: StageId = 'stage_2'
): InteractiveLesson {
  return {
    lessonId,
    stageId,
    order: 1,
    skillTag: 'listening',
    title: `测试课程 ${lessonId}`,
    subtitle: '副标题',
    estimatedMinutes: 30,
    practiceMinutes: 90,
    star3Homework: '完成专项练习',
    arenaJumpModule,
    slides: [
      {
        slideId: `${lessonId}_s1`,
        badge: '概念',
        headline: '核心规律',
        explanation: '解释',
      },
      {
        slideId: `${lessonId}_s2`,
        badge: '应用',
        headline: '实战步骤',
        explanation: '解释',
      },
    ],
    vocabDrills: [
      { itemId: `${lessonId}_v1`, word: 'schedule', syllables: ['sched', 'ule'], morphemeTip: '', phonetic: '', pos: 'n.', zh: '日程' },
      { itemId: `${lessonId}_v2`, word: 'commute', syllables: ['com', 'mute'], morphemeTip: '', phonetic: '', pos: 'v.', zh: '通勤' },
      { itemId: `${lessonId}_v3`, word: 'facility', syllables: ['fa', 'cil', 'i', 'ty'], morphemeTip: '', phonetic: '', pos: 'n.', zh: '设施' },
      { itemId: `${lessonId}_v4`, word: 'resident', syllables: ['res', 'i', 'dent'], morphemeTip: '', phonetic: '', pos: 'n.', zh: '居民' },
      { itemId: `${lessonId}_v5`, word: 'priority', syllables: ['pri', 'or', 'i', 'ty'], morphemeTip: '', phonetic: '', pos: 'n.', zh: '优先项' },
    ],
    microReading: {
      title: 'Transit Upgrade',
      segments: [
        { text: 'Local residents', grammarRole: 'subject', isTargetVocab: true, vocabWord: 'resident' },
        { text: 'welcomed', grammarRole: 'verb', isTargetVocab: false, vocabWord: '' },
        { text: 'the new schedule.', grammarRole: 'object', isTargetVocab: true, vocabWord: 'schedule' },
      ],
      fullZhTranslation: '当地居民欢迎新时刻表。',
      comprehensionCheck: {
        question: 'What did residents welcome?',
        options: ['New schedule', 'Higher fares', 'Road closures'],
        correctIndex: 0,
        explanation: 'welcomed the new schedule',
      },
    },
    scaffoldedDrills: [
      {
        kind: 'dual_mode_sentence_builder',
        zhPrompt: '当地居民欢迎新设施。',
        grammarHint: 'SVO',
        chunks: ['local residents', 'welcomed', 'the new facility'],
        distractorChunks: [],
        fullSentence: 'Local residents welcomed the new facility.',
      },
      {
        kind: 'guided_listening_cloze',
        grammarTip: '单数名词',
        contextBefore: 'Check the',
        contextAfter: 'online.',
        answers: ['schedule'],
        speakText: 'Check the schedule online.',
      },
    ],
    optionalSearchKeywords: [],
  };
}

async function seedTwoStarLesson(
  lessonId: string,
  mod: ArenaJumpModule,
  stageId: StageId = 'stage_2'
) {
  const lesson = makeFixtureLesson(lessonId, mod, stageId);
  return await completeInteractiveLesson(lesson, {
    attemptId: `att_${lessonId}`,
    startedAt: Date.now() - 60_000,
    finishedAt: Date.now(),
    stepsDoneMask: 15,
    earnedStars: 2,
    solvedRatio: 1,
    solvedSentenceIndices: [0],
    drillResults: [
      { drillIndex: 0, kind: 'dual_mode_sentence_builder', correct: true, attempts: 1, hintsUsed: 0, revealed: false, solved: true },
      { drillIndex: 1, kind: 'guided_listening_cloze', correct: true, attempts: 1, hintsUsed: 0, revealed: false, solved: true },
    ],
  });
}

describe('B5 & D7 Honest Lesson Settlement and Per-Lesson 3-Star Attribution', () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
  });

  it('0-star attempt does NOT mark lesson completed, awards 0 stars, and enrolls 0 FSRS cards', async () => {
    const lesson = makeFixtureLesson('L1.1', 'listening');
    const res = await completeInteractiveLesson(lesson, {
      attemptId: 'att_zero',
      startedAt: Date.now() - 10_000,
      finishedAt: Date.now(),
      stepsDoneMask: 15,
      earnedStars: 0,
      solvedRatio: 0,
      solvedSentenceIndices: [],
      drillResults: [],
    });
    expect(res.stars).toBe(0);
    expect(res.newlyEnrolledCards).toBe(0);
    const prog = await db.lessonProgress.get('L1.1');
    expect(prog?.status).toBe('in_progress');
    expect(prog?.stars).toBe(0);
    expect(await db.fsrsCards.count()).toBe(0);
    expect(await db.lessonAttempts.count()).toBe(1);
  });

  it('D7: 2-star attempt enrolls both vocab cards and solved sentence_build FSRS cards', async () => {
    const res = await seedTwoStarLesson('L1.2', 'listening');
    expect(res.stars).toBe(2);
    expect(res.newlyEnrolledCards).toBe(6); // 5 vocab + 1 sentence_build
    const sentCard = await db.fsrsCards.get('card:sent_L1.2_d0');
    expect(sentCard?.snapshot.cardKind).toBe('sentence_build');
    expect(sentCard?.snapshot.answers[0]).toBe('Local residents welcomed the new facility.');
  });

  it('B5 anti-double-count: 5 listening lessons + free practice without lessonId -> 0 lessons reach 3★; attributed practice -> ONLY target lesson reaches 3★', async () => {
    const ids = ['L2.7', 'L2.8', 'L2.9', 'L2.10', 'L2.11'];
    for (const id of ids) {
      await seedTwoStarLesson(id, 'listening');
    }

    // 1) 15 items WITHOUT lessonId (free practice)
    for (let i = 0; i < 15; i++) {
      await recordItemOutcome({
        itemId: `free_lis_${i}`,
        module: 'listening',
        chapterId: 'scene_accommodation',
        isCorrect: true,
      });
    }
    for (const id of ids) {
      expect(await evaluateStar3(id)).toBe(false);
      expect((await db.lessonProgress.get(id))?.stars).toBe(2);
    }

    // 2) 15 items attributed to L2.7 (12 right = 80%)
    for (let i = 0; i < 15; i++) {
      await recordItemOutcome({
        itemId: `l27_lis_${i}`,
        module: 'listening',
        chapterId: 'scene_accommodation',
        isCorrect: i < 12,
        lessonId: 'L2.7',
      });
    }
    expect((await db.lessonProgress.get('L2.7'))?.stars).toBe(3);
    for (const other of ['L2.8', 'L2.9', 'L2.10', 'L2.11']) {
      expect((await db.lessonProgress.get(other))?.stars).toBe(2);
    }

    // Negative case on L2.8: 15 items but only 11/15 (73.3%) right -> stays 2★
    for (let i = 0; i < 15; i++) {
      await recordItemOutcome({
        itemId: `l28_lis_${i}`,
        module: 'listening',
        chapterId: 'scene_accommodation',
        isCorrect: i < 11,
        lessonId: 'L2.8',
      });
    }
    expect((await db.lessonProgress.get('L2.8'))?.stars).toBe(2);
  });

  it('B5 evaluateStar3 positive and negative cases for reading, paraphrase, sentences100, writing_task1/2, speaking, fsrs_review, and cambridge', async () => {
    // Reading: 1 item -> false, 2 items -> true
    await seedTwoStarLesson('LR', 'reading');
    await recordItemOutcome({ itemId: 'r1', module: 'reading', chapterId: 'tfng', isCorrect: true, lessonId: 'LR' });
    expect((await db.lessonProgress.get('LR'))?.stars).toBe(2);
    await recordItemOutcome({ itemId: 'r2', module: 'reading', chapterId: 'tfng', isCorrect: true, lessonId: 'LR' });
    expect((await db.lessonProgress.get('LR'))?.stars).toBe(3);

    // Paraphrase: <80% -> false, >=80% -> true
    await seedTwoStarLesson('LP', 'paraphrase');
    await recordItemOutcome({ itemId: 'p1', module: 'paraphrase', chapterId: 'u1', isCorrect: false, lessonId: 'LP' });
    expect((await db.lessonProgress.get('LP'))?.stars).toBe(2);
    await recordItemOutcome({ itemId: 'p2', module: 'paraphrase', chapterId: 'u1', isCorrect: true, lessonId: 'LP' });
    expect((await db.lessonProgress.get('LP'))?.stars).toBe(3);

    // Sentences100: 4 -> false, 5 -> true
    await seedTwoStarLesson('LS100', 'sentences100');
    for (let i = 1; i <= 4; i++) {
      await recordItemOutcome({ itemId: `s${i}`, module: 'sentences100', chapterId: 'c1', isCorrect: true, lessonId: 'LS100' });
    }
    expect((await db.lessonProgress.get('LS100'))?.stars).toBe(2);
    await recordItemOutcome({ itemId: 's5', module: 'sentences100', chapterId: 'c1', isCorrect: true, lessonId: 'LS100' });
    expect((await db.lessonProgress.get('LS100'))?.stars).toBe(3);

    // Stage 5 Writing Task 1 (min 150 words + selfCheckPassed + revision === 2) & Task 2 (min 250 words + selfCheckPassed + revision === 2)
    await seedTwoStarLesson('LW1', 'writing_task1', 'stage_5');
    await db.writingDrafts.put({
      draftId: 'd_short',
      taskType: 'task1',
      lessonId: 'LW1',
      promptTitle: 'Chart',
      content: 'too short',
      wordCount: 120,
      selfCheckPassed: true,
      revision: 2,
      updatedAt: Date.now(),
    });
    expect(await evaluateStar3('LW1')).toBe(false);
    // revision 1 alone must NOT award 3★ in V7.7 F-B
    await db.writingDrafts.put({
      draftId: 'd_v1_only',
      taskType: 'task1',
      lessonId: 'LW1',
      promptTitle: 'Chart',
      content: 'long enough v1',
      wordCount: 165,
      selfCheckPassed: true,
      revision: 1,
      updatedAt: Date.now(),
    });
    expect(await evaluateStar3('LW1')).toBe(false);
    await db.writingDrafts.put({
      draftId: 'd_ok1:v2',
      taskType: 'task1',
      lessonId: 'LW1',
      promptTitle: 'Chart',
      content: 'long enough v2',
      wordCount: 165,
      selfCheckPassed: true,
      revision: 2,
      updatedAt: Date.now(),
    });
    expect(await evaluateStar3('LW1')).toBe(true);

    await seedTwoStarLesson('LW2', 'writing_task2', 'stage_5');
    await db.writingDrafts.put({
      draftId: 'd_w2_short',
      taskType: 'task2',
      lessonId: 'LW2',
      promptTitle: 'Essay',
      content: 'under 250',
      wordCount: 220,
      selfCheckPassed: true,
      revision: 2,
      updatedAt: Date.now(),
    });
    expect(await evaluateStar3('LW2')).toBe(false);
    await db.writingDrafts.put({
      draftId: 'd_w2_v1_only',
      taskType: 'task2',
      lessonId: 'LW2',
      promptTitle: 'Essay',
      content: 'full essay v1 only',
      wordCount: 268,
      selfCheckPassed: true,
      revision: 1,
      updatedAt: Date.now(),
    });
    expect(await evaluateStar3('LW2')).toBe(false);
    await db.writingDrafts.put({
      draftId: 'd_w2_ok:v2',
      taskType: 'task2',
      lessonId: 'LW2',
      promptTitle: 'Essay',
      content: 'full essay v2 revised',
      wordCount: 268,
      selfCheckPassed: true,
      revision: 2,
      updatedAt: Date.now(),
    });
    expect(await evaluateStar3('LW2')).toBe(true);

    // Speaking: short take (<60%) -> false, full set (part2>=72s, q1>=27s, q2>=27s) -> true
    await seedTwoStarLesson('LSP', 'speaking');
    await db.speakingTakes.bulkPut([
      { takeId: 't1', topicId: 'sp_01', slotKey: 'part2', lessonId: 'LSP', mimeType: 'audio/webm', durationSec: 30, recordedAt: Date.now() },
      { takeId: 't2', topicId: 'sp_01', slotKey: 'part3_q1', lessonId: 'LSP', mimeType: 'audio/webm', durationSec: 30, recordedAt: Date.now() },
      { takeId: 't3', topicId: 'sp_01', slotKey: 'part3_q2', lessonId: 'LSP', mimeType: 'audio/webm', durationSec: 30, recordedAt: Date.now() },
    ]);
    expect(await evaluateStar3('LSP')).toBe(false);
    await db.speakingTakes.put({
      takeId: 't1_long',
      topicId: 'sp_01',
      slotKey: 'part2',
      lessonId: 'LSP',
      mimeType: 'audio/webm',
      durationSec: 75,
      recordedAt: Date.now(),
    });
    expect(await evaluateStar3('LSP')).toBe(true);

    // FSRS review: all lesson cards reviewed >= Good (non-practiceOnly)
    await db.fsrsCards.clear();
    await seedTwoStarLesson('LFSRS', 'fsrs_review');
    const lessonCards = await db.fsrsCards.toArray();
    expect(lessonCards.length).toBe(6);
    // Grade 5 of 6 -> still false
    for (const c of lessonCards.slice(0, 5)) {
      await gradeFsrsCard(c, 3, undefined, { lessonId: 'LFSRS', now: new Date(c.due + 1000) });
    }
    expect(await evaluateStar3('LFSRS')).toBe(false);
    // Grade 6th with Hard (2) -> still false!
    await gradeFsrsCard(lessonCards[5], 2, undefined, { lessonId: 'LFSRS', now: new Date(lessonCards[5].due + 1000) });
    expect(await evaluateStar3('LFSRS')).toBe(false);
    // Grade 6th again with Good (3) -> true!
    const refreshed6th = (await db.fsrsCards.get(lessonCards[5].cardId))!;
    await gradeFsrsCard(refreshed6th, 3, undefined, { lessonId: 'LFSRS', now: new Date(refreshed6th.due + 1000) });
    expect(await evaluateStar3('LFSRS')).toBe(true);

    // Cambridge: evaluateStar3 returns false; selfReportCambridgeStar3 marks star3SelfReported: true
    await seedTwoStarLesson('LCAM', 'cambridge');
    expect(await evaluateStar3('LCAM')).toBe(false);
    expect(await selfReportCambridgeStar3('LCAM')).toBe(true);
    const camProg = await db.lessonProgress.get('LCAM');
    expect(camProg?.stars).toBe(3);
    expect(camProg?.star3SelfReported).toBe(true);
  });
});
