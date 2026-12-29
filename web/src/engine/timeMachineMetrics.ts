import { analyzeSpeakingTranscript } from './speakingMetrics';
import { countWritingWords } from './writingCheck';
import type { LookupDictPack } from './wordLookup';
import type { BaseCefrLevel, BenchmarkTrackId, UserProfileRecord } from '../types/pack';
import type { TimeMachineMetrics, TimeMachineSnapshotRecord } from '../types/v8';

export interface TimeMachinePromptSpec {
  promptId: string;
  mode: 'writing' | 'speaking';
  title: string;
  topicTag: string;
  durationSec: number;
  promptEn: string;
  instructionsZh: string;
  benchmarkCollocations: string[];
}

/**
 * Fixed evergreen monthly bare-test prompts (Day 1 / Day 30 / Day 60 apples-to-apples tracking).
 * Learners write/speak WITHOUT dictionary, hints, or editing scaffolds so progress is objectively measurable.
 */
export const TIME_MACHINE_PROMPTS: readonly TimeMachinePromptSpec[] = [
  {
    promptId: 'tm_write_remote_work',
    mode: 'writing',
    title: '月度裸写母题 A · 远程办公与职场生态（10 分钟）',
    topicTag: 'work_economy',
    durationSec: 600,
    promptEn:
      'Many companies now allow employees to work remotely for part or all of the week. Do the advantages of remote work outweigh the disadvantages for working adults and urban communities?',
    instructionsZh:
      '10 分钟不查词典、不看提示裸写一段 120~200 词观点段落（明确立场 + 1~2 个具体论据）。',
    benchmarkCollocations: [
      'work-life balance',
      'commuting time',
      'flexible schedule',
      'face-to-face collaboration',
      'sense of isolation',
      'remote work',
      'urban congestion',
      'career progression',
    ],
  },
  {
    promptId: 'tm_write_urban_green',
    mode: 'writing',
    title: '月度裸写母题 B · 城市绿地与公共交通（10 分钟）',
    topicTag: 'environment',
    durationSec: 600,
    promptEn:
      'Some argue that city governments should invest more in public parks and cycling lanes rather than building wider roads for private cars. To what extent do you agree or disagree?',
    instructionsZh:
      '10 分钟不查词典、不看提示裸写一段 120~200 词论证段落，测试真实活跃词汇与句长控制力。',
    benchmarkCollocations: [
      'public transport',
      'carbon emissions',
      'traffic congestion',
      'green space',
      'quality of life',
      'urban planning',
      'private vehicles',
      'sustainable development',
    ],
  },
  {
    promptId: 'tm_speak_skill_learned',
    mode: 'speaking',
    title: '月度裸说母题 A · 一项改变了生活节奏的实用技能（2 分钟）',
    topicTag: 'education',
    durationSec: 120,
    promptEn:
      'Describe a practical skill or daily habit you learned recently that noticeably improved your routine. Say what it is, how you picked it up, what difficulties you faced at first, and how it helps you now.',
    instructionsZh:
      '不看参考词裸说 90~120 秒（可录音并同步转写/听写），用于对比 Day 1 / Day 30 / Day 60 语速与停顿率。',
    benchmarkCollocations: [
      'daily routine',
      'steep learning curve',
      'step out of my comfort zone',
      'stick to a schedule',
      'noticeable difference',
      'time management',
    ],
  },
  {
    promptId: 'tm_speak_city_change',
    mode: 'speaking',
    title: '月度裸说母题 B · 居住城市近年的真实变化（2 分钟）',
    topicTag: 'city_housing',
    durationSec: 120,
    promptEn:
      'Talk about a noticeable change in the city or neighbourhood where you live. Explain what changed, why it happened, how local residents reacted, and whether you think it is positive overall.',
    instructionsZh:
      '不看参考词裸说 90~120 秒，记录真实停顿/填充词率、语速（WPM）与 B2/C1 词占比。',
    benchmarkCollocations: [
      'public facilities',
      'cost of living',
      'urban renewal',
      'sense of community',
      'local residents',
      'green spaces',
    ],
  },
];

export const TRACK_TIME_MACHINE_PROMPTS: Readonly<
  Record<BenchmarkTrackId, readonly TimeMachinePromptSpec[]>
> = {
  ielts: TIME_MACHINE_PROMPTS,
  cet4: [
    {
      promptId: 'tm_cet4_write_campus_bike',
      mode: 'writing',
      title: '四级裸写母题 A · 校园绿色出行与单车停放倡议（10 分钟）',
      topicTag: 'environment',
      durationSec: 600,
      promptEn:
        'Suppose you are writing a proposal letter to your university facilities office about disorganized bicycle parking outside teaching buildings. Describe the current inconvenience and propose two practical improvements (120–180 words).',
      instructionsZh:
        '10 分钟不查词典、不看提示裸写一篇 120~180 词四级倡议短文，检验应用文衔接与高频词伙掌控力。',
      benchmarkCollocations: [
        'morning congestion',
        'parking racks',
        'green commuting',
        'practical suggestions',
        'orderly environment',
        'pedestrian walkways',
      ],
    },
    {
      promptId: 'tm_cet4_write_deep_reading',
      mode: 'writing',
      title: '四级裸写母题 B · 碎片化浏览与整书深度阅读（10 分钟）',
      topicTag: 'education',
      durationSec: 600,
      promptEn:
        'Many college students spend hours scrolling short mobile posts while rarely finishing a complete book. Analyse why deep reading remains important and suggest how students can balance digital news with book reading (120–180 words).',
      instructionsZh:
        '10 分钟不查词典、不看提示裸写 120~180 词四级现象评述短文，记录真实词汇多样性与句长表现。',
      benchmarkCollocations: [
        'critical thinking',
        'fragmented information',
        'strike a balance',
        'reading habits',
        'distraction-free time',
        'deep reading',
      ],
    },
    {
      promptId: 'tm_cet4_speak_workshop',
      mode: 'speaking',
      title: '四级裸说母题 A · 报名一项大学周末实用技能工坊（2 分钟）',
      topicTag: 'education',
      durationSec: 120,
      promptEn:
        'Your university offers free weekend workshops on Public Speaking, Basic First Aid, and Data Analysis. Explain which one you would join, why you need it, and how it will help your future studies or career.',
      instructionsZh:
        '不看提示词裸说 90~120 秒四级校园个人陈述，对比 Day 1 / Day 30 / Day 60 语速与停顿率变化。',
      benchmarkCollocations: [
        'step out of my comfort zone',
        'practical skills',
        'group discussions',
        'future career',
        'public speaking',
        'build confidence',
      ],
    },
    {
      promptId: 'tm_cet4_speak_trip',
      mode: 'speaking',
      title: '四级裸说母题 B · 规划一次低预算周末文化短途游（2 分钟）',
      topicTag: 'transport_travel',
      durationSec: 120,
      promptEn:
        'Plan an affordable two-day weekend trip to a nearby historic town with your classmates. Talk about how you will travel, where you will stay, and what local cultural activities you want to experience.',
      instructionsZh:
        '不看提示词裸说 90~120 秒四级情景交流话题，客观记录真实发声流利度与高阶词占比。',
      benchmarkCollocations: [
        'high-speed rail',
        'travel expenses',
        'youth hostel',
        'local customs',
        'historic town',
        'traditional crafts',
      ],
    },
  ],
  cet6: [
    {
      promptId: 'tm_cet6_write_ai_judgment',
      mode: 'writing',
      title: '六级裸写母题 A · 智能工具时代的独立思考与审辨力（10 分钟）',
      topicTag: 'technology',
      durationSec: 600,
      promptEn:
        'As automated writing and search assistants become effortless to use, some worry that university students may rely less on independent reasoning. Discuss the relationship between smart tools and human critical judgment (150–200 words).',
      instructionsZh:
        '10 分钟不查词典、不看提示裸写 150~200 词六级议论短文，检验复杂从句骨架与学术论证词汇密度。',
      benchmarkCollocations: [
        'independent reasoning',
        'critical judgment',
        'intellectual curiosity',
        'verify evidence',
        'technological convenience',
        'analytical depth',
      ],
    },
    {
      promptId: 'tm_cet6_write_heritage_vitality',
      mode: 'writing',
      title: '六级裸写母题 B · 传统手工艺保护与现代设计焕新（10 分钟）',
      topicTag: 'society_culture',
      durationSec: 600,
      promptEn:
        'Some believe traditional folk crafts should be preserved strictly in their original forms, while others argue that adapting them to modern daily life keeps heritage alive. State your view with concrete reasons (150–200 words).',
      instructionsZh:
        '10 分钟不查词典、不看提示裸写 150~200 词六级文化评论段落，沉淀跨周期用词丰富度对比数据。',
      benchmarkCollocations: [
        'cultural heritage',
        'modern aesthetics',
        'traditional craftsmanship',
        'commercial vitality',
        'younger generations',
        'sustainable preservation',
      ],
    },
    {
      promptId: 'tm_cet6_speak_interdisciplinary',
      mode: 'speaking',
      title: '六级裸说母题 A · 跨学科视野对解决现实难题的价值（2 分钟）',
      topicTag: 'education',
      durationSec: 120,
      promptEn:
        'Explain why combining knowledge across different disciplines—such as engineering, economics, and psychology—has become essential for solving modern social problems.',
      instructionsZh:
        '不看提示词裸说 90~120 秒六级深度评述话题，追踪语速（WPM）、填充词率与 B2–C1 词汇占比。',
      benchmarkCollocations: [
        'different disciplines',
        'complex challenges',
        'broader perspective',
        'real-world problems',
        'collaborative innovation',
        'narrow specialization',
      ],
    },
    {
      promptId: 'tm_cet6_speak_civic_space',
      mode: 'speaking',
      title: '六级裸说母题 B · 城市公共文化空间如何促进社区联结（2 分钟）',
      topicTag: 'city_housing',
      durationSec: 120,
      promptEn:
        'Discuss how upgraded public libraries, community museums, and neighbourhood pocket parks strengthen social bonds across different generations in modern cities.',
      instructionsZh:
        '不看提示词裸说 90~120 秒六级社会观察话题，客观衡量高阶表达与口语连贯度成长。',
      benchmarkCollocations: [
        'public libraries',
        'social bonds',
        'different generations',
        'digital divide',
        'civic spaces',
        'community participation',
      ],
    },
  ],
  general: [
    {
      promptId: 'tm_gen_write_launch_sync',
      mode: 'writing',
      title: '职场裸写母题 A · 跨部门版本顺延与排期对齐邮件（10 分钟）',
      topicTag: 'work_economy',
      durationSec: 600,
      promptEn:
        'Write a clear, professional workplace email to your Marketing and Customer Support colleagues explaining a five-day product release adjustment due to a security update. State the new timeline, outline team impact, and propose next steps (120–200 words).',
      instructionsZh:
        '10 分钟不查词典、不看提示裸写一封跨部门工作对齐邮件，检验结论先行（BLUF）结构与职场得体表达。',
      benchmarkCollocations: [
        'release window',
        'security update',
        'revised schedule',
        'next steps',
        'scheduling conflicts',
        'customer support',
      ],
    },
    {
      promptId: 'tm_gen_write_async_workflow',
      mode: 'writing',
      title: '职场裸写母题 B · 远程与跨时区团队的异步协作实践（10 分钟）',
      topicTag: 'technology',
      durationSec: 600,
      promptEn:
        'Back-to-back video meetings often leave distributed teams with little uninterrupted focus time. Write a short workplace memo proposing how written decision briefs and protected focus blocks can improve team productivity (120–200 words).',
      instructionsZh:
        '10 分钟不查词典、不看提示裸写一段团队协作改进建议简报，对比跨周期商务/技术词汇进步。',
      benchmarkCollocations: [
        'focus time',
        'decision briefs',
        'asynchronous collaboration',
        'action items',
        'working hours',
        'team productivity',
      ],
    },
    {
      promptId: 'tm_gen_speak_weekly_status',
      mode: 'speaking',
      title: '职场裸说母题 A · 两分钟周例会进展与外部卡点汇报（2 分钟）',
      topicTag: 'work_economy',
      durationSec: 120,
      promptEn:
        'Deliver a two-minute weekly work update to your cross-functional team. Summarize one milestone you completed this week, explain one current blocker or risk, and state the specific help you need from teammates.',
      instructionsZh:
        '不看提示词裸说 90~120 秒工作周报，客观对比 Day 1 / Day 30 / Day 60 汇报语速、停顿率与职场词块命中数。',
      benchmarkCollocations: [
        'completed milestone',
        'dependency blocker',
        'on track',
        'in parallel',
        'follow up',
        'next sprint',
      ],
    },
    {
      promptId: 'tm_gen_speak_scope_tradeoff',
      mode: 'speaking',
      title: '日常实战裸说母题 B · 临时需求变更下的排期沟通与折中方案（2 分钟）',
      topicTag: 'work_economy',
      durationSec: 120,
      promptEn:
        'A partner or client asks for an urgent extra feature right before a planned delivery date. Explain empathetically why rushing it carries quality risk, and propose a practical two-step delivery plan.',
      instructionsZh:
        '不看提示词裸说 90~120 秒沟通应对方案，记录真实口语流利度与高阶沟通表达占比。',
      benchmarkCollocations: [
        'quality assurance',
        'two-phase approach',
        'on schedule',
        'real value',
        'trade-off',
        'practical solution',
      ],
    },
  ],
};

export function getTimeMachinePromptsForTrack(
  trackId: BenchmarkTrackId = 'ielts'
): readonly TimeMachinePromptSpec[] {
  return TRACK_TIME_MACHINE_PROMPTS[trackId] || TIME_MACHINE_PROMPTS;
}

/**
 * Computes a deterministic, zero-leakage proficiency / level estimate badge across all 4 tracks:
 * - `ielts`: `IELTS Band ...` (e.g. `IELTS Band 6.0–6.5`)
 * - `cet4`: `CET-4 预估分档 ...` (e.g. `CET-4 预估分档 500+`)
 * - `cet6`: `CET-6 预估分档 ...` (e.g. `CET-6 预估分档 500+`)
 * - `general`: `CEFR B2 综合达成度 ...%` (zero IELTS wording!)
 */
export function formatTrackProficiencyBadge(params: {
  trackId: BenchmarkTrackId;
  profile?: UserProfileRecord;
  latestMetrics?: TimeMachineMetrics | null;
}): string {
  const { trackId, profile, latestMetrics } = params;
  const cat = profile?.catProfile;
  const baseCefr: BaseCefrLevel =
    profile?.baseCefr ||
    (profile?.targetLevel === 'rehab_55'
      ? 'A2'
      : profile?.targetLevel === 'mastery_75_plus'
        ? 'B2'
        : 'B1');

  let catAvg: number | null = null;
  if (cat && cat.mode === 'cat_assessed') {
    const untested = new Set(cat.untestedDimensions || []);
    const allDims = ['vocab', 'grammar', 'listening', 'logic'] as const;
    const dims = allDims.filter((d) => !untested.has(d));
    const activeDims = dims.length > 0 ? dims : [...allDims];
    const total = activeDims.reduce<number>((sum, d) => sum + (cat.dimScores[d] ?? 0), 0);
    catAvg = Math.round(total / activeDims.length);
  }

  const hasValidMetrics = Boolean(latestMetrics && latestMetrics.wordCount >= 20);

  if (trackId === 'ielts') {
    if (cat?.mode === 'cat_assessed' && cat.estimatedBand) {
      return `IELTS Band ${cat.estimatedBand.replace('-', '–')}`;
    }
    if (hasValidMetrics && latestMetrics) {
      if (latestMetrics.b2c1Ratio >= 0.22 && (latestMetrics.rootTtr ?? 0) >= 7.2) {
        return 'IELTS Band 6.5–7.0';
      }
      if (latestMetrics.b2c1Ratio >= 0.14) {
        return 'IELTS Band 6.0–6.5';
      }
      return 'IELTS Band 5.0–5.5';
    }
    if (baseCefr === 'C1') return 'IELTS Band 7.0+';
    if (baseCefr === 'B2') return 'IELTS Band 6.0–6.5';
    if (baseCefr === 'A2' || baseCefr === 'Pre-A2') return 'IELTS Band 4.5–5.0';
    return 'IELTS Band 5.5–6.0';
  }

  if (trackId === 'cet4') {
    let tier = '425+';
    if (catAvg !== null) {
      tier = catAvg >= 80 ? '550+' : catAvg >= 65 ? '500+' : catAvg >= 50 ? '425+' : '380–425';
    } else if (hasValidMetrics && latestMetrics) {
      tier =
        latestMetrics.b2c1Ratio >= 0.2
          ? '550+'
          : latestMetrics.b2c1Ratio >= 0.12
            ? '500+'
            : '425+';
    } else if (baseCefr === 'C1') {
      tier = '550+';
    } else if (baseCefr === 'B2') {
      tier = '500+';
    } else if (baseCefr === 'A2' || baseCefr === 'Pre-A2') {
      tier = '380–425';
    }
    return `CET-4 预估分档 ${tier}`;
  }

  if (trackId === 'cet6') {
    let tier = '425+';
    if (catAvg !== null) {
      tier = catAvg >= 84 ? '550+' : catAvg >= 70 ? '500+' : catAvg >= 56 ? '425+' : '380–425';
    } else if (hasValidMetrics && latestMetrics) {
      tier =
        latestMetrics.b2c1Ratio >= 0.24
          ? '550+'
          : latestMetrics.b2c1Ratio >= 0.15
            ? '500+'
            : '425+';
    } else if (baseCefr === 'C1') {
      tier = '550+';
    } else if (baseCefr === 'B2') {
      tier = '500+';
    } else if (baseCefr === 'A2' || baseCefr === 'Pre-A2') {
      tier = '380–425';
    }
    return `CET-6 预估分档 ${tier}`;
  }

  // trackId === 'general' — strictly zero IELTS wording!
  let achievementPct = 68;
  if (catAvg !== null) {
    achievementPct = Math.max(35, Math.min(96, catAvg));
  } else if (hasValidMetrics && latestMetrics) {
    achievementPct = Math.max(
      40,
      Math.min(
        95,
        Math.round(
          46 + latestMetrics.b2c1Ratio * 135 + Math.min(18, (latestMetrics.rootTtr ?? 5) * 2)
        )
      )
    );
  } else if (baseCefr === 'C1') {
    achievementPct = 92;
  } else if (baseCefr === 'B2') {
    achievementPct = 78;
  } else if (baseCefr === 'B1') {
    achievementPct = 65;
  } else if (baseCefr === 'A2') {
    achievementPct = 50;
  } else {
    achievementPct = 38;
  }
  return `CEFR B2 综合达成度 ${achievementPct}%`;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchesPhraseWithInflection(textLower: string, phrase: string): boolean {
  const clean = phrase.trim().toLowerCase();
  if (!clean) return false;
  if (textLower.includes(clean)) return true;
  const parts = clean.split(/\s+/);
  const head = parts[0];
  if (head.length < 3) return false;
  const stems = new Set<string>([head]);
  if (head.endsWith('e')) stems.add(head.slice(0, -1));
  if (head.endsWith('y') && head.length >= 4) stems.add(head.slice(0, -1) + 'i');
  const headAlt = Array.from(stems)
    .map((st) => `${escapeRegExp(st)}(?:s|es|ed|ing|d|n)?`)
    .join('|');
  const tail = parts.slice(1).map(escapeRegExp).join('\\s+');
  const pattern = tail ? `\\b(?:${headAlt})\\s+${tail}\\b` : `\\b(?:${headAlt})\\b`;
  return new RegExp(pattern, 'i').test(textLower);
}

function resolveCefrLevel(tokenLower: string, dict: LookupDictPack | null): string | undefined {
  if (!dict) return undefined;
  const direct = dict.entries[tokenLower];
  if (direct?.cefr) return direct.cefr;
  const infl = dict.inflections?.[tokenLower];
  if (infl && infl[0]) {
    const lemmaEntry = dict.entries[infl[0].toLowerCase()];
    if (lemmaEntry?.cefr) return lemmaEntry.cefr;
  }
  // Light suffix fallback for regular plurals/past/gerunds when not in inflections table
  for (const suffix of ['ies', 'es', 's', 'ed', 'ing']) {
    if (tokenLower.length > suffix.length + 2 && tokenLower.endsWith(suffix)) {
      const stem =
        suffix === 'ies'
          ? tokenLower.slice(0, -3) + 'y'
          : tokenLower.slice(0, -suffix.length);
      const hit = dict.entries[stem] || dict.entries[stem + 'e'];
      if (hit?.cefr) return hit.cefr;
    }
  }
  return undefined;
}

/**
 * Pure-local deterministic Time Machine metrics calculator (V8.1).
 * Computes:
 *  - Lexical diversity (TTR & Root-TTR)
 *  - Average sentence length
 *  - B2/C1(+C2) vocabulary ratio using offline `lookup_dict.json` CEFR annotations
 *  - Target collocation hit count (benchmark + learner's enrolled collocations)
 *  - Speaking WPM & filler/hesitation rate (when `mode === 'speaking'`)
 * Strictly NEVER outputs a subjective AI band score.
 */
export function computeTimeMachineMetrics(params: {
  mode: 'writing' | 'speaking';
  text: string;
  durationSec: number;
  dict: LookupDictPack | null;
  targetCollocations: readonly string[];
}): TimeMachineMetrics {
  const raw = (params.text || '').trim();
  const alphaTokens = (raw.toLowerCase().match(/[a-z]+(?:['’-][a-z]+)*/g) || []).map((t) =>
    t.replace(/^'+|'+$/g, '')
  );
  const wordCount = alphaTokens.length;
  const uniqueSet = new Set(alphaTokens);
  const uniqueWords = uniqueSet.size;
  const ttr = wordCount > 0 ? Math.round((uniqueWords / wordCount) * 1000) / 1000 : 0;
  const rootTtr = wordCount > 0 ? Math.round((uniqueWords / Math.sqrt(wordCount)) * 100) / 100 : 0;

  const sentences = raw
    .split(/[.?!]+/)
    .map((s) => s.trim())
    .filter((s) => countWritingWords(s) > 0);
  const sentenceCount = sentences.length;
  const avgSentenceLength =
    sentenceCount > 0
      ? Math.round((sentences.reduce((acc, s) => acc + countWritingWords(s), 0) / sentenceCount) * 10) / 10
      : 0;

  let b2c1WordCount = 0;
  if (params.dict) {
    for (const tok of alphaTokens) {
      if (tok.length < 3) continue;
      const cefr = resolveCefrLevel(tok, params.dict);
      if (cefr === 'B2' || cefr === 'C1' || cefr === 'C2') {
        b2c1WordCount++;
      }
    }
  }
  const b2c1Ratio = wordCount > 0 ? Math.round((b2c1WordCount / wordCount) * 1000) / 1000 : 0;

  const textLower = raw.toLowerCase();
  const dedupTargets = Array.from(
    new Set(params.targetCollocations.map((c) => c.trim()).filter((c) => c.length >= 3))
  );
  const matchedCollocs: string[] = [];
  for (const phrase of dedupTargets) {
    if (matchesPhraseWithInflection(textLower, phrase)) {
      matchedCollocs.push(phrase);
    }
  }

  const speakingDiag = analyzeSpeakingTranscript(raw, params.durationSec);

  return {
    wordCount,
    uniqueWords,
    ttr,
    rootTtr,
    sentenceCount,
    avgSentenceLength,
    b2c1WordCount,
    b2c1Ratio,
    targetCollocHits: matchedCollocs.length,
    matchedCollocs,
    wpm: params.mode === 'speaking' ? speakingDiag.wpm : null,
    fillerTotal: params.mode === 'speaking' ? speakingDiag.fillerTotal : 0,
    fillerRatePer100Words: params.mode === 'speaking' ? speakingDiag.fillerRatePer100Words : 0,
  };
}

export function formatTimeMachineDayLabel(
  snapshotCreatedAt: number,
  baselineCreatedAt: number
): string {
  const diffDays = Math.max(
    0,
    Math.floor((snapshotCreatedAt - baselineCreatedAt) / (24 * 3600 * 1000))
  );
  return `Day ${diffDays + 1}`;
}

export interface TimeMachineDeltaSummary {
  ttrDelta: number;
  rootTtrDelta: number;
  avgSentenceLengthDelta: number;
  b2c1RatioDeltaPct: number;
  targetCollocHitsDelta: number;
  wpmDelta: number | null;
  fillerRateDelta: number | null;
}

export function computeTimeMachineDelta(
  earlier: TimeMachineSnapshotRecord,
  later: TimeMachineSnapshotRecord
): TimeMachineDeltaSummary {
  return {
    ttrDelta: Math.round((later.metrics.ttr - earlier.metrics.ttr) * 1000) / 1000,
    rootTtrDelta:
      Math.round(((later.metrics.rootTtr ?? 0) - (earlier.metrics.rootTtr ?? 0)) * 100) / 100,
    avgSentenceLengthDelta:
      Math.round((later.metrics.avgSentenceLength - earlier.metrics.avgSentenceLength) * 10) / 10,
    b2c1RatioDeltaPct:
      Math.round((later.metrics.b2c1Ratio - earlier.metrics.b2c1Ratio) * 1000) / 10,
    targetCollocHitsDelta: later.metrics.targetCollocHits - earlier.metrics.targetCollocHits,
    wpmDelta:
      earlier.metrics.wpm !== null && later.metrics.wpm !== null
        ? later.metrics.wpm - earlier.metrics.wpm
        : null,
    fillerRateDelta:
      earlier.mode === 'speaking' && later.mode === 'speaking'
        ? Math.round(
            (later.metrics.fillerRatePer100Words - earlier.metrics.fillerRatePer100Words) * 10
          ) / 10
        : null,
  };
}
