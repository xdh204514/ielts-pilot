/**
 * Pure-Local Speaking Transcript Diagnostics (§2 Stage 6).
 *
 * Computes objective fluency & lexical indicators from a speaking transcript:
 *   - Word count
 *   - Speech rate (WPM = words per minute, using actual recording duration)
 *   - Filler words count & list (um, uh, er, ah, you know, I mean, kind of, sort of, basically, actually)
 *   - Repeated content words (>= 4 occurrences, excluding stopwords)
 *
 * Strictly NEVER outputs a pronunciation score (cannot evaluate pronunciation from text).
 */

export interface SpeakingTranscriptMetrics {
  wordCount: number;
  wpm: number | null;
  paceLabel: string;
  fillerTotal: number;
  /** Objective filler/hesitation density per 100 spoken words (proxy for pause/filler rate). */
  fillerRatePer100Words: number;
  fillersFound: Array<{ phrase: string; count: number }>;
  repeatedContentWords: Array<{ word: string; count: number }>;
}

export interface Fluency432RoundInput {
  roundIndex: 1 | 2 | 3;
  roundLabel: string;
  targetSec: number;
  durationSec: number;
  transcript: string;
}

export interface Fluency432RoundReport extends Fluency432RoundInput {
  metrics: SpeakingTranscriptMetrics;
}

export interface Fluency432Comparison {
  rounds: Fluency432RoundReport[];
  wpmDeltaFirstToLast: number | null;
  fillerRateDeltaFirstToLast: number | null;
  repeatedWordsDeltaFirstToLast: number | null;
  summaryText: string;
}

const FILLER_PHRASES = [
  'you know',
  'i mean',
  'kind of',
  'sort of',
  'um',
  'uh',
  'er',
  'erm',
  'ah',
  'hmm',
  'basically',
  'actually',
  'literally',
];

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'so', 'if', 'as', 'at', 'by', 'for', 'from', 'in', 'into',
  'of', 'on', 'out', 'over', 'to', 'up', 'with', 'about', 'after', 'before', 'between', 'during',
  'is', 'am', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did',
  'will', 'would', 'shall', 'should', 'can', 'could', 'may', 'might', 'must',
  'i', 'me', 'my', 'we', 'us', 'our', 'you', 'your', 'he', 'him', 'his', 'she', 'her', 'it', 'its',
  'they', 'them', 'their', 'this', 'that', 'these', 'those', 'there', 'here', 'what', 'which', 'who',
  'when', 'where', 'why', 'how', 'not', 'no', 'yes', 'very', 'just', 'also', 'really', 'then', 'than',
  'more', 'most', 'some', 'any', 'all', 'one', 'two', 'get', 'got', 'going', 'think',
]);

export function analyzeSpeakingTranscript(
  transcript: string,
  durationSec?: number
): SpeakingTranscriptMetrics {
  const raw = (transcript || '').trim();
  const tokens = raw.match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g) || [];
  const wordCount = tokens.length;

  let wpm: number | null = null;
  let paceLabel = '需补充转写文本后测算语速';
  if (wordCount > 0 && durationSec && durationSec >= 3) {
    wpm = Math.round((wordCount / durationSec) * 60);
    if (wpm < 100) paceLabel = '偏慢（停顿较多，可适当提升连贯度）';
    else if (wpm <= 165) paceLabel = '自然适中（接近雅思 6.5–7.5 常态语速）';
    else paceLabel = '偏快（注意句间换气与清晰度）';
  }

  const lower = raw.toLowerCase();
  const fillersFound: Array<{ phrase: string; count: number }> = [];
  let fillerTotal = 0;
  for (const phrase of FILLER_PHRASES) {
    const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`(?:^|[^a-z])${escaped}(?![a-z])`, 'g');
    const matches = lower.match(re);
    if (matches && matches.length > 0) {
      fillersFound.push({ phrase, count: matches.length });
      fillerTotal += matches.length;
    }
  }
  fillersFound.sort((a, b) => b.count - a.count);

  const counts = new Map<string, number>();
  for (const tok of tokens) {
    const w = tok.toLowerCase().replace(/^'+|'+$/g, '');
    if (w.length < 3 || STOP_WORDS.has(w)) continue;
    counts.set(w, (counts.get(w) || 0) + 1);
  }
  const repeatedContentWords = Array.from(counts.entries())
    .filter(([, c]) => c >= 4)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([word, count]) => ({ word, count }));

  const fillerRatePer100Words =
    wordCount > 0 ? Math.round((fillerTotal / wordCount) * 1000) / 10 : 0;

  return {
    wordCount,
    wpm,
    paceLabel,
    fillerTotal,
    fillerRatePer100Words,
    fillersFound,
    repeatedContentWords,
  };
}

/**
 * Pure-local comparison for Nation's 4-3-2 Fluency Retelling (3 decreasing-time rounds).
 * Strictly reports deterministic WPM, filler/hesitation rate, and content-word repetition deltas.
 */
export function compareFluency432Rounds(
  inputs: readonly Fluency432RoundInput[]
): Fluency432Comparison {
  const rounds: Fluency432RoundReport[] = inputs.map((r) => ({
    ...r,
    metrics: analyzeSpeakingTranscript(r.transcript, r.durationSec),
  }));

  if (rounds.length < 2) {
    return {
      rounds,
      wpmDeltaFirstToLast: null,
      fillerRateDeltaFirstToLast: null,
      repeatedWordsDeltaFirstToLast: null,
      summaryText: '完成至少 2 轮递减复述并补充转写文本后，将自动对比语速与停顿/填充词率变化。',
    };
  }

  const first = rounds[0];
  const last = rounds[rounds.length - 1];
  const wpmDelta =
    first.metrics.wpm !== null && last.metrics.wpm !== null
      ? last.metrics.wpm - first.metrics.wpm
      : null;
  const fillerRateDelta =
    first.metrics.wordCount > 0 && last.metrics.wordCount > 0
      ? Math.round((last.metrics.fillerRatePer100Words - first.metrics.fillerRatePer100Words) * 10) / 10
      : null;
  const repeatedDelta =
    last.metrics.repeatedContentWords.length - first.metrics.repeatedContentWords.length;

  const parts: string[] = [];
  if (wpmDelta !== null) {
    parts.push(wpmDelta >= 0 ? `语速提升 +${wpmDelta} WPM` : `语速变化 ${wpmDelta} WPM`);
  }
  if (fillerRateDelta !== null) {
    parts.push(
      fillerRateDelta <= 0
        ? `填充/停顿词率下降 ${Math.abs(fillerRateDelta)} /百词`
        : `填充/停顿词率上升 +${fillerRateDelta} /百词`
    );
  }
  const summaryText =
    parts.length > 0
      ? `第 ${first.roundIndex} 轮 → 第 ${last.roundIndex} 轮客观对比：${parts.join('，')}。`
      : '已录制多轮音频；补充各轮转写文本后即可量化语速与停顿率变化。';

  return {
    rounds,
    wpmDeltaFirstToLast: wpmDelta,
    fillerRateDeltaFirstToLast: fillerRateDelta,
    repeatedWordsDeltaFirstToLast: repeatedDelta,
    summaryText,
  };
}
