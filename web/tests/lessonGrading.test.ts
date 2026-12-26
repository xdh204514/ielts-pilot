import { describe, expect, it } from 'vitest';
import { detectDefaultSentenceInputMode } from '../src/components/DualModeSentenceBuilder';
import { shuffleArray } from '../src/engine/shuffle';
import {
  checkGapWordLimit,
  computeCourseUnlockState,
  computeLessonStarsFromAttempt,
  computeUnlockedArenaModules,
  estimateShadowDuration,
  findEvidenceTokenIndices,
  formatDisplaySentence,
  isDrillSolved,
  isEvidenceSelectionMatch,
  isLessonStepUnlocked,
  maxAllowedHintsForDrill,
  normalizeSentenceForComparison,
  PRE_DRILL_STEPS_MASK,
  STEP_BIT,
  tokenizePassageWords,
} from '../src/features/drills/grading';
import type { LessonIndexEntry, ScaffoldedDrill, StageMeta } from '../src/types/curriculum';

const SAMPLE_DRILLS: Record<ScaffoldedDrill['kind'], ScaffoldedDrill> = {
  dual_mode_sentence_builder: {
    kind: 'dual_mode_sentence_builder',
    zhPrompt: '城市化改变了人们的通勤方式。',
    grammarHint: 'SVO',
    chunks: ['urbanisation', 'has transformed', 'how commuters', 'travel', 'every day', 'in major cities'],
    distractorChunks: ['transforming'],
    fullSentence: 'Urbanisation has transformed how commuters travel every day in major cities.',
  },
  minimal_pair: {
    kind: 'minimal_pair',
    title: '长短元音最小对立词辨音',
    contrastLabel: '短元音 /ɪ/ vs 长元音 /iː/',
    tip: '注意区分短促的 /ɪ/ 与拉长的 /iː/',
    audioType: 'synthetic',
    items: [
      { wordA: 'ship', ipaA: '/ʃɪp/', zhA: '船', wordB: 'sheep', ipaB: '/ʃiːp/', zhB: '绵羊', targetSide: 1 },
      { wordA: 'sit', ipaA: '/sɪt/', zhA: '坐', wordB: 'seat', ipaB: '/siːt/', zhB: '座位', targetSide: 0 },
    ],
  },
  paraphrase_reflex: {
    kind: 'paraphrase_reflex',
    title: '同义快反',
    pairs: [
      { stem: 'decline', paraphrase: 'drop sharply', zh: '下降', ruleType: '释义解释' },
      { stem: 'mandatory', paraphrase: 'compulsory', zh: '强制的', ruleType: '上下义' },
      { stem: 'prior to', paraphrase: 'before', zh: '在…之前', ruleType: '短语改写' },
    ],
  },
  sentence_dictation: {
    kind: 'sentence_dictation',
    phoneticTip: '注意连读弱读',
    speakText: 'The library opens at nine on weekdays.',
    template: 'The [0] opens at [1] on weekdays.',
    expectedWords: ['library', 'nine'],
  },
  multi_question_passage: {
    kind: 'multi_question_passage',
    title: 'Urban Trees',
    paragraphs: [
      { label: 'A', text: 'Trees cool urban streets significantly.' },
      { label: 'B', text: 'Maintenance budgets remain constrained.' },
    ],
    questions: [
      {
        qId: 'q1',
        qTypeLabel: '单选',
        prompt: 'What effect do urban trees have?',
        options: ['Cooling streets', 'Raising noise', 'Blocking transit'],
        correctIndex: 0,
        explanation: 'Paragraph A states trees cool urban streets.',
      },
      {
        qId: 'q2',
        qTypeLabel: '判断',
        prompt: 'Funding is unlimited.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correctIndex: 1,
        explanation: 'Paragraph B states budgets remain constrained.',
      },
    ],
  },
  svo_spotter: {
    kind: 'svo_spotter',
    prompt: '选出主谓宾主干',
    tokens: ['Researchers', 'at the institute', 'analysed', 'ancient samples'],
    targetIndices: [0, 2, 3],
    explanation: 'Researchers analysed ancient samples',
  },
  guided_listening_cloze: {
    kind: 'guided_listening_cloze',
    grammarTip: '空前有冠词 a，填单数可数名词',
    contextBefore: 'Please complete a short',
    contextAfter: 'before leaving.',
    answers: ['survey'],
    speakText: 'Please complete a short survey before leaving.',
  },
  tfng_guided: {
    kind: 'tfng_guided',
    passageSnippet:
      'Early solar panels were expensive to manufacture. Modern production lines cut unit costs by half within a decade.',
    evidencePhrase: 'Modern production lines cut unit costs by half',
    statement: 'Manufacturing costs fell by fifty percent.',
    answer: 'TRUE',
    step1Hint: '找到关于现代生产线成本变化的句子',
    explanation: 'cut unit costs by half = fell by fifty percent',
  },
  causal_chain_builder: {
    kind: 'causal_chain_builder',
    theme: 'Environment',
    zhChain: ['排放上升', '气温升高'],
    sentenceTemplate: 'Rising emissions [0] higher global [1].',
    wordBank: ['lead to', 'temperatures', 'prevent'],
    expectedSlots: ['lead to', 'temperatures'],
    fullModelSentence: 'Rising emissions lead to higher global temperatures.',
  },
  speaking_short_shadow: {
    kind: 'speaking_short_shadow',
    zhIdea: '周末喜欢去公园散步放松',
    shortSentences: [
      { en: 'I usually take a walk in the local park on Sundays.', zh: '周日我常去附近公园散步。' },
      { en: 'It helps me clear my mind after a busy week.', zh: '这能帮我在忙碌一周后放松大脑。' },
    ],
  },
  map_labelling: {
    kind: 'map_labelling',
    title: '听力地图方位标注',
    audioScript: [
      { speaker: 'A', text: 'From the main gate, walk north past the pond.' },
      { speaker: 'B', text: 'Right, and the café sits just opposite the pond.' },
    ],
    grid: {
      cols: 4,
      rows: 4,
      landmarks: [
        { label: 'Main Gate', x: 1, y: 3 },
        { label: 'Pond', x: 1, y: 1 },
      ],
    },
    slots: [
      { letter: 'A', x: 0, y: 1 },
      { letter: 'B', x: 2, y: 1 },
      { letter: 'C', x: 2, y: 3 },
    ],
    questions: [
      { place: 'Visitor Café', answerLetter: 'B', explanation: 'Opposite the pond.' },
      { place: 'Ticket Booth', answerLetter: 'C', explanation: 'East of main gate.' },
    ],
  },
  mcq_single: {
    kind: 'mcq_single',
    title: '听力长选项单选',
    audioScript: [
      { speaker: 'A', text: 'Did you book the conference hall?' },
      { speaker: 'B', text: 'We postponed it until coastal transport resumes.' },
    ],
    questions: [
      {
        prompt: 'Why was the seminar delayed?',
        options: ['Transit disruptions along the coast', 'Insufficient speaker funding', 'Renovation of the main hall'],
        correctIndex: 0,
        explanation: 'Speaker B cites coastal transport.',
      },
    ],
  },
  mcq_multi: {
    kind: 'mcq_multi',
    title: '听力五选二多选',
    prompt: 'Which TWO facilities are included in the membership?',
    options: [
      'Indoor swimming lanes',
      'Private locker rental',
      'Weekend yoga workshops',
      'Personal nutrition coaching',
      'Underground car parking',
    ],
    correctIndices: [0, 2],
    choose: 2,
    explanation: 'Swimming lanes and weekend workshops are included.',
  },
  matching: {
    kind: 'matching',
    title: '特征配对',
    items: ['Fieldwork module', 'Archive seminar'],
    options: ['Requires prior lab clearance', 'Held entirely online', 'Assessed via group portfolio'],
    answer: [0, 2],
    explanation: 'Fieldwork needs lab clearance; archive uses portfolio.',
  },
  matching_headings: {
    kind: 'matching_headings',
    title: '段落标题配对',
    paragraphs: [
      { label: 'A', text: 'Early lighthouses relied on open wood fires.' },
      { label: 'B', text: 'Fresnel lenses revolutionised beam concentration.' },
    ],
    items: ['Paragraph A', 'Paragraph B'],
    options: ['Primitive coastal beacons', 'Optical lens breakthroughs', 'Modern satellite navigation'],
    answer: [0, 1],
    explanation: 'A covers early fires; B covers Fresnel lenses.',
  },
  gap_completion: {
    kind: 'gap_completion',
    title: '摘要原词填空',
    variant: 'summary',
    source: 'reading',
    passage: 'Wetland reeds filter excess nitrogen from agricultural runoff.',
    wordLimit: 'ONE WORD ONLY',
    template: 'Reeds remove surplus [0] from farm water.',
    answers: [['nitrogen']],
    explanation: 'excess = surplus; nitrogen appears verbatim.',
  },
  reading_endurance_sprint: {
    kind: 'reading_endurance_sprint',
    title: '20 分钟长篇阅读耐力实战',
    timeLimitSeconds: 1200,
    attributionNote: '原创练习材料',
    paragraphs: [
      { label: 'A', text: ' Paragraph A text ' },
      { label: 'B', text: ' Paragraph B text ' },
      { label: 'C', text: ' Paragraph C text ' },
      { label: 'D', text: ' Paragraph D text ' },
    ],
    questions: Array.from({ length: 13 }, (_, i) => ({
      qId: `sq_${i}`,
      subKind: 'tfng' as const,
      statement: `Statement ${i}`,
      answer: 'TRUE' as const,
      explanation: 'Explanation',
    })),
  },
  paragraph_writing: {
    kind: 'paragraph_writing',
    title: '小作文总览段写作',
    taskType: 'task1_overview',
    prompt: 'Summarise the main trends shown in the freight table.',
    mustUse: ['account for'],
    minWords: 35,
    maxWords: 70,
    modelParagraph:
      'Overall, it is clear that rail freight capacity expanded steadily, whereas coastal shipping accounted for the largest share throughout.',
    checklist: ['未罗列具体琐碎数字', '包含了宏观对比连词'],
  },
  dictogloss: {
    kind: 'dictogloss',
    title: '小作文趋势段复原',
    taskType: 'task1',
    readSeconds: 75,
    paragraph: {
      paraId: 'sample#p1',
      role: 'overview',
      zhSummary: '总体来看，铁路货运稳步增长，而沿海航运始终占最大份额。',
      text: 'Overall, rail freight witnessed a threefold surge across two decades, whereas coastal shipping maintained an overwhelming lead throughout the surveyed period.',
      blanks: [
        { start: 0, end: 7, answer: 'Overall', kind: 'cohesion', zh: '总体来看' },
        { start: 22, end: 49, answer: 'witnessed a threefold surge', kind: 'collocation', zh: '经历了三倍激增' },
        { start: 57, end: 68, answer: 'two decades', kind: 'data', zh: '二十年' },
        { start: 70, end: 77, answer: 'whereas', kind: 'cohesion', zh: '然而/相比之下' },
        { start: 78, end: 94, answer: 'coastal shipping', kind: 'collocation', zh: '沿海航运' },
        { start: 95, end: 126, answer: 'maintained an overwhelming lead', kind: 'collocation', zh: '保持压倒性领先' },
        { start: 127, end: 137, answer: 'throughout', kind: 'cohesion', zh: '贯穿整个' },
        { start: 142, end: 157, answer: 'surveyed period', kind: 'data', zh: '调查周期' },
      ],
    },
  },
};

describe('B3/B7 Drill Honesty, Sentence Normalization & Anti-Leak Grading', () => {
  it('B7: normalizes lowercased unpunctuated chunks to match capitalized punctuated fullSentence', () => {
    expect(checkGapWordLimit('ONE WORD ONLY', 'nitrogen').withinLimit).toBe(true);
    expect(checkGapWordLimit('ONE WORD ONLY', 'well-known').withinLimit).toBe(true);
    expect(checkGapWordLimit('ONE WORD ONLY', 'two words').withinLimit).toBe(false);
    expect(checkGapWordLimit('ONE WORD AND/OR A NUMBER', '15 May').withinLimit).toBe(true);
    expect(checkGapWordLimit('ONE WORD AND/OR A NUMBER', 'early May').withinLimit).toBe(false);
    expect(checkGapWordLimit('NO MORE THAN TWO WORDS', 'coastal runoff').withinLimit).toBe(true);
    expect(checkGapWordLimit('NO MORE THAN TWO WORDS', 'heavy coastal runoff').withinLimit).toBe(false);
    const drill = SAMPLE_DRILLS.dual_mode_sentence_builder;
    if (drill.kind !== 'dual_mode_sentence_builder') throw new Error('unexpected');
    const joined = drill.chunks.join(' ');
    expect(normalizeSentenceForComparison(joined)).toBe(
      normalizeSentenceForComparison(drill.fullSentence)
    );
    expect(formatDisplaySentence(joined)).toBe(drill.fullSentence);
  });

  it('B7: shuffles chunk order differently across attemptIds while deterministic within same attemptId', () => {
    const chunks = ['urbanisation', 'has transformed', 'how commuters', 'travel', 'every day'];
    const a1First = shuffleArray(chunks, 'L1.1_d0:att_1').items;
    const a1Second = shuffleArray(chunks, 'L1.1_d0:att_1').items;
    expect(a1First).toEqual(a1Second);

    const distinctOrders = new Set<string>();
    for (let att = 1; att <= 10; att++) {
      distinctOrders.add(shuffleArray(chunks, `L1.1_d0:att_${att}`).items.join('|'));
    }
    expect(distinctOrders.size).toBeGreaterThan(1);
  });

  it('B7: defaults touch devices to chunks mode and non-touch devices to keyboard mode', () => {
    expect(detectDefaultSentenceInputMode(true)).toBe('chunks');
    expect(detectDefaultSentenceInputMode(false)).toBe('keyboard');
  });

  it('B3: every drill kind marks wrong submission or revealed answer as unsolved', () => {
    for (const drill of Object.values(SAMPLE_DRILLS)) {
      // 1) Wrong once, unrevealed -> solved === false, revealed === false
      const firstMiss = { correct: false, attempts: 1, hintsUsed: 0, revealed: false };
      expect(firstMiss.revealed).toBe(false);
      expect(isDrillSolved(drill, firstMiss)).toBe(false);

      // 2) Revealed answer -> solved === false even if correct flag were true
      expect(
        isDrillSolved(drill, { correct: true, attempts: 2, hintsUsed: 0, revealed: true })
      ).toBe(false);

      // 3) Clean solve within hint/attempt budget -> solved === true
      expect(
        isDrillSolved(drill, { correct: true, attempts: 1, hintsUsed: 0, revealed: false })
      ).toBe(true);
    }
  });

  it('B3/B7: enforces hint budget floor(chunks/3) and paraphrase mismatch budget pairs + 2', () => {
    const sb = SAMPLE_DRILLS.dual_mode_sentence_builder;
    expect(maxAllowedHintsForDrill(sb)).toBe(2); // floor(6/3) = 2
    expect(isDrillSolved(sb, { correct: true, attempts: 1, hintsUsed: 2, revealed: false })).toBe(true);
    expect(isDrillSolved(sb, { correct: true, attempts: 1, hintsUsed: 3, revealed: false })).toBe(false);

    const para = SAMPLE_DRILLS.paraphrase_reflex; // 3 pairs -> max 5 attempts
    expect(isDrillSolved(para, { correct: true, attempts: 5, hintsUsed: 0, revealed: false })).toBe(true);
    expect(isDrillSolved(para, { correct: true, attempts: 6, hintsUsed: 0, revealed: false })).toBe(false);
  });

  it('B3: TFNG evidence matcher requires hitting target evidence tokens and rejects unrelated spans', () => {
    const tfng = SAMPLE_DRILLS.tfng_guided;
    if (tfng.kind !== 'tfng_guided') throw new Error('unexpected');
    const tokens = tokenizePassageWords(tfng.passageSnippet);
    const target = findEvidenceTokenIndices(tokens, tfng.evidencePhrase);
    expect(target.length).toBeGreaterThanOrEqual(5);
    expect(isEvidenceSelectionMatch([0, 1, 2], target)).toBe(false);
    expect(isEvidenceSelectionMatch(target, target)).toBe(true);
    // Auto-highlight after 2 misses sets hintsUsed = 1 -> unsolved!
    expect(isDrillSolved(tfng, { correct: true, attempts: 1, hintsUsed: 1, revealed: false })).toBe(false);
  });

  it('B3/E5: estimates dynamic shadow duration and 60% minimum speaking threshold', () => {
    const sh = SAMPLE_DRILLS.speaking_short_shadow;
    if (sh.kind !== 'speaking_short_shadow') throw new Error('unexpected');
    const est = estimateShadowDuration(sh.shortSentences);
    expect(est.wordCount).toBe(21);
    // 21 / 2.5 = 8.4s -> 60% = 5.0s
    expect(est.minRequiredSec).toBeCloseTo(5.0, 1);
    expect(est.targetRecordSec).toBeGreaterThanOrEqual(15);
  });
});

describe('B4/B5/B6/C7 Step Gating, Honest Star Calculation & Soft Unlock', () => {
  it('B4: step gating locks Step 4 until Steps 1, 2, and 3 are completed unless in review/preview mode', () => {
    expect(isLessonStepUnlocked(1, 0, false)).toBe(true);
    expect(isLessonStepUnlocked(2, 0, false)).toBe(false);
    expect(isLessonStepUnlocked(2, STEP_BIT[1], false)).toBe(true);
    expect(isLessonStepUnlocked(4, STEP_BIT[1] | STEP_BIT[2], false)).toBe(false);
    expect(isLessonStepUnlocked(4, PRE_DRILL_STEPS_MASK, false)).toBe(true);
    expect(isLessonStepUnlocked(4, 0, true)).toBe(true);
  });

  it('B4/B5: jumping steps or solving 0 drills yields 0 stars; 50% -> 1 star; 80% + retry cleared -> 2 stars', () => {
    const drills = [
      SAMPLE_DRILLS.svo_spotter,
      SAMPLE_DRILLS.sentence_dictation,
      SAMPLE_DRILLS.guided_listening_cloze,
      SAMPLE_DRILLS.tfng_guided,
      SAMPLE_DRILLS.causal_chain_builder,
    ];
    const ok = { correct: true, attempts: 1, hintsUsed: 0, revealed: false };
    const bad = { correct: false, attempts: 2, hintsUsed: 0, revealed: true };

    // Missing Step 2 -> 0 stars even if all drills solved
    expect(
      computeLessonStarsFromAttempt({
        stepsDoneMask: STEP_BIT[1] | STEP_BIT[3],
        drillEntries: drills.map((drill) => ({ drill, result: ok })),
        retryQueueCleared: true,
      }).stars
    ).toBe(0);

    // 0 solved -> 0 stars
    expect(
      computeLessonStarsFromAttempt({
        stepsDoneMask: PRE_DRILL_STEPS_MASK,
        drillEntries: drills.map((drill) => ({ drill, result: bad })),
        retryQueueCleared: false,
      }).stars
    ).toBe(0);

    // 3/5 (60%) solved -> 1 star
    expect(
      computeLessonStarsFromAttempt({
        stepsDoneMask: PRE_DRILL_STEPS_MASK,
        drillEntries: drills.map((drill, idx) => ({ drill, result: idx < 3 ? ok : bad })),
        retryQueueCleared: true,
      }).stars
    ).toBe(1);

    // 4/5 (80%) solved, retry queue NOT cleared -> 1 star
    expect(
      computeLessonStarsFromAttempt({
        stepsDoneMask: PRE_DRILL_STEPS_MASK,
        drillEntries: drills.map((drill, idx) => ({ drill, result: idx < 4 ? ok : bad })),
        retryQueueCleared: false,
      }).stars
    ).toBe(1);

    // 4/5 (80%) solved + retry queue cleared -> 2 stars
    expect(
      computeLessonStarsFromAttempt({
        stepsDoneMask: PRE_DRILL_STEPS_MASK,
        drillEntries: drills.map((drill, idx) => ({ drill, result: idx < 4 ? ok : bad })),
        retryQueueCleared: true,
      }).stars
    ).toBe(2);
  });

  it('B3/B5: deducts at most 1 self_report shadow drill per lesson from denominator', () => {
    const sh = SAMPLE_DRILLS.speaking_short_shadow;
    const svo = SAMPLE_DRILLS.svo_spotter;
    // 3 shadow drills all self-reported + 0 other solved: only 1 deducted -> 0/2 = 0% -> 0 stars!
    const calcAllSelfReport = computeLessonStarsFromAttempt({
      stepsDoneMask: PRE_DRILL_STEPS_MASK,
      drillEntries: [
        { drill: sh, result: { correct: false, attempts: 1, hintsUsed: 0, revealed: false, skipped: 'self_report' } },
        { drill: sh, result: { correct: false, attempts: 1, hintsUsed: 0, revealed: false, skipped: 'self_report' } },
        { drill: sh, result: { correct: false, attempts: 1, hintsUsed: 0, revealed: false, skipped: 'self_report' } },
      ],
      retryQueueCleared: true,
    });
    expect(calcAllSelfReport.effectiveTotal).toBe(2);
    expect(calcAllSelfReport.stars).toBe(0);

    // 1 self-report + 1 solved svo -> effectiveTotal = 1, solved = 1 -> 100% -> 2 stars
    const calcOneSelfReport = computeLessonStarsFromAttempt({
      stepsDoneMask: PRE_DRILL_STEPS_MASK,
      drillEntries: [
        { drill: sh, result: { correct: false, attempts: 1, hintsUsed: 0, revealed: false, skipped: 'self_report' } },
        { drill: svo, result: { correct: true, attempts: 1, hintsUsed: 0, revealed: false } },
      ],
      retryQueueCleared: true,
    });
    expect(calcOneSelfReport.effectiveTotal).toBe(1);
    expect(calcOneSelfReport.stars).toBe(2);
  });

  it('B6 & C7: unlocks lessons/stages sequentially or via confirmed exemptions, and unlocks arena modules data-driven', () => {
    const stages: StageMeta[] = [
      { stageId: 'stage_1', order: 1, icon: '🌱', badge: 'S1', title: 'S1', subtitle: '', recommendedPeriod: '', lessonCount: 3 },
      { stageId: 'stage_2', order: 2, icon: '🌿', badge: 'S2', title: 'S2', subtitle: '', recommendedPeriod: '', lessonCount: 2 },
      { stageId: 'stage_3', order: 3, icon: '🌳', badge: 'S3', title: 'S3', subtitle: '', recommendedPeriod: '', lessonCount: 2 },
    ];
    const mkLesson = (lessonId: string, stageId: StageMeta['stageId'], order: number, mod: LessonIndexEntry['arenaJumpModule']): LessonIndexEntry => ({
      lessonId,
      stageId,
      order,
      skillTag: 'grammar_vocab',
      title: lessonId,
      subtitle: '',
      estimatedMinutes: 30,
      practiceMinutes: 60,
      vocabCount: 6,
      drillCount: 4,
      slideHeadlines: [],
      vocabPreview: [],
      microReadingTitle: '',
      star3Homework: '',
      arenaJumpModule: mod,
    });
    const lessonIndex: LessonIndexEntry[] = [
      mkLesson('L1.1', 'stage_1', 1, 'listening'),
      mkLesson('L1.2', 'stage_1', 2, 'listening'),
      mkLesson('L1.3', 'stage_1', 3, 'paraphrase'),
      mkLesson('L2.1', 'stage_2', 4, 'sentences100'),
      mkLesson('L2.2', 'stage_2', 5, 'listening'),
      mkLesson('L3.1', 'stage_3', 6, 'reading'),
    ];

    // Brand-new user: ONLY L1.1 unlocked
    const fresh = computeCourseUnlockState({
      stages,
      lessonIndex,
      starsByLesson: new Map(),
      confirmedExemptStages: new Set(),
    });
    expect(Array.from(fresh.unlockedStages)).toEqual(['stage_1']);
    expect(Array.from(fresh.unlockedLessons)).toEqual(['L1.1']);

    // Confirmed exempt stage_1 + stage_2 -> can start directly at L3.1
    const exempted = computeCourseUnlockState({
      stages,
      lessonIndex,
      starsByLesson: new Map(),
      confirmedExemptStages: new Set(['stage_1', 'stage_2']),
    });
    expect(exempted.unlockedStages.has('stage_3')).toBe(true);
    expect(exempted.unlockedLessons.has('L3.1')).toBe(true);

    // C7: L1.3 reaching 1 star unlocks paraphrase module
    const stars = new Map<string, number>([['L1.3', 1]]);
    const modsBefore = computeUnlockedArenaModules({
      lessonIndex,
      starsByLesson: new Map(),
      confirmedExemptStages: new Set(),
    });
    expect(modsBefore.has('paraphrase')).toBe(false);

    const modsAfter = computeUnlockedArenaModules({
      lessonIndex,
      starsByLesson: stars,
      confirmedExemptStages: new Set(),
    });
    expect(modsAfter.has('paraphrase')).toBe(true);
  });
});
