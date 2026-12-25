/**
 * Pure-Local Speaking Transcript Diagnostics (§2 Stage 6).
 *
 * Computes objective fluency & lexical indicators from a speaking transcript:
 *   - Word count
 *   - Speech rate (WPM = words per minute, using actual recording duration)
 *   - Filler words count & list (um, uh, er, ah, like, you know, I mean, basically, actually)
 *   - Repeated content words (>= 4 occurrences, excluding stopwords)
 *
 * Strictly NEVER outputs a pronunciation score (cannot evaluate pronunciation from text).
 */

export interface SpeakingTranscriptMetrics {
  wordCount: number;
  wpm: number | null;
  paceLabel: string;
  fillerTotal: number;
  fillersFound: Array<{ phrase: string; count: number }>;
  repeatedContentWords: Array<{ word: string; count: number }>;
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
  'like',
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
    const re = new RegExp(`(?<![a-z])${escaped}(?![a-z])`, 'g');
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

  return {
    wordCount,
    wpm,
    paceLabel,
    fillerTotal,
    fillersFound,
    repeatedContentWords,
  };
}
