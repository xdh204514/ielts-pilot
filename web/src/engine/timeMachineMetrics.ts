import { analyzeSpeakingTranscript } from './speakingMetrics';
import { countWritingWords } from './writingCheck';
import type { LookupDictPack } from './wordLookup';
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
