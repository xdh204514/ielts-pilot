/**
 * E1: Pure-Local Deterministic IELTS Writing Self-Checker (Zero Network Required)
 *
 * Checks 6 objective dimensions:
 *  1. Word count within [minWords, maxWords]
 *  2. Target `mustUse` collocations/structures used (with inflection tolerance)
 *  3. Academic connectors count & category variety (~60 built-in connectors)
 *  4. Content-word repetition alert (same content word >= 4 occurrences)
 *  5. Sentence length variance (warns when all sentences are < 10 words)
 *  6. Low-level mechanics regex (lowercase sentence start, standalone 'i', 'a + vowel', adjacent duplicate word)
 */

export type ConnectorCategory =
  | 'contrast'
  | 'cause_effect'
  | 'addition'
  | 'example'
  | 'trend_overview'
  | 'conclusion';

export const ACADEMIC_CONNECTORS: ReadonlyArray<{
  phrase: string;
  category: ConnectorCategory;
}> = [
  // Contrast & Concession (14)
  { phrase: 'however', category: 'contrast' },
  { phrase: 'nevertheless', category: 'contrast' },
  { phrase: 'nonetheless', category: 'contrast' },
  { phrase: 'although', category: 'contrast' },
  { phrase: 'even though', category: 'contrast' },
  { phrase: 'whereas', category: 'contrast' },
  { phrase: 'while', category: 'contrast' },
  { phrase: 'by contrast', category: 'contrast' },
  { phrase: 'in contrast', category: 'contrast' },
  { phrase: 'on the other hand', category: 'contrast' },
  { phrase: 'conversely', category: 'contrast' },
  { phrase: 'despite', category: 'contrast' },
  { phrase: 'in spite of', category: 'contrast' },
  { phrase: 'admittedly', category: 'contrast' },
  // Cause & Effect (14)
  { phrase: 'therefore', category: 'cause_effect' },
  { phrase: 'consequently', category: 'cause_effect' },
  { phrase: 'as a result', category: 'cause_effect' },
  { phrase: 'as a consequence', category: 'cause_effect' },
  { phrase: 'thus', category: 'cause_effect' },
  { phrase: 'hence', category: 'cause_effect' },
  { phrase: 'thereby', category: 'cause_effect' },
  { phrase: 'because', category: 'cause_effect' },
  { phrase: 'since', category: 'cause_effect' },
  { phrase: 'due to', category: 'cause_effect' },
  { phrase: 'owing to', category: 'cause_effect' },
  { phrase: 'stemming from', category: 'cause_effect' },
  { phrase: 'leads to', category: 'cause_effect' },
  { phrase: 'results in', category: 'cause_effect' },
  // Addition & Progression (12)
  { phrase: 'furthermore', category: 'addition' },
  { phrase: 'moreover', category: 'addition' },
  { phrase: 'in addition', category: 'addition' },
  { phrase: 'additionally', category: 'addition' },
  { phrase: 'not only', category: 'addition' },
  { phrase: 'apart from', category: 'addition' },
  { phrase: 'besides', category: 'addition' },
  { phrase: 'equally important', category: 'addition' },
  { phrase: 'firstly', category: 'addition' },
  { phrase: 'secondly', category: 'addition' },
  { phrase: 'subsequently', category: 'addition' },
  { phrase: 'meanwhile', category: 'addition' },
  // Illustration & Specificity (8)
  { phrase: 'for example', category: 'example' },
  { phrase: 'for instance', category: 'example' },
  { phrase: 'such as', category: 'example' },
  { phrase: 'specifically', category: 'example' },
  { phrase: 'in particular', category: 'example' },
  { phrase: 'notably', category: 'example' },
  { phrase: 'to illustrate', category: 'example' },
  { phrase: 'namely', category: 'example' },
  // Overview & Quantitative Comparison (8)
  { phrase: 'overall', category: 'trend_overview' },
  { phrase: 'it is clear that', category: 'trend_overview' },
  { phrase: 'it is evident that', category: 'trend_overview' },
  { phrase: 'respectively', category: 'trend_overview' },
  { phrase: 'compared with', category: 'trend_overview' },
  { phrase: 'in comparison with', category: 'trend_overview' },
  { phrase: 'by comparison', category: 'trend_overview' },
  { phrase: 'proportionally', category: 'trend_overview' },
  // Conclusion & Summary (6)
  { phrase: 'in conclusion', category: 'conclusion' },
  { phrase: 'to conclude', category: 'conclusion' },
  { phrase: 'to sum up', category: 'conclusion' },
  { phrase: 'in summary', category: 'conclusion' },
  { phrase: 'ultimately', category: 'conclusion' },
  { phrase: 'on balance', category: 'conclusion' },
]; // Total: 62 connectors

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'nor', 'so', 'yet', 'for',
  'in', 'on', 'at', 'by', 'to', 'of', 'from', 'with', 'into', 'onto',
  'upon', 'over', 'under', 'between', 'among', 'through', 'during',
  'before', 'after', 'without', 'within', 'about', 'against', 'across',
  'is', 'am', 'are', 'was', 'were', 'be', 'been', 'being',
  'have', 'has', 'had', 'having', 'do', 'does', 'did',
  'will', 'would', 'shall', 'should', 'can', 'could', 'may', 'might', 'must',
  'it', 'its', 'they', 'them', 'their', 'theirs', 'we', 'us', 'our', 'ours',
  'you', 'your', 'he', 'him', 'his', 'she', 'her', 'i', 'me', 'my',
  'this', 'that', 'these', 'those', 'which', 'who', 'whom', 'whose', 'what', 'where', 'when',
  'as', 'if', 'than', 'then', 'there', 'here', 'not', 'no', 'more', 'most', 'less', 'least',
  'very', 'also', 'only', 'even', 'such', 'other', 'another', 'each', 'every', 'all', 'both',
  'some', 'any', 'many', 'much', 'few', 'several', 'own', 'same', 'per', 'cent', 'percent',
]);

// Words starting with a vowel letter that take "a" because they start with /juː/ or /w/
const CONSONANT_SOUND_VOWEL_RE =
  /^(?:univers|univer|unique|uniform|unif|union|unit(?:$|[^n])|united|use(?:$|ful|less|r|s|d)|usual|utilit|utensil|ubiquit|europ|euro|euphem|eulog|ewe|one(?:$|-[a-z]+)|once\b)/i;

// Silent-h words starting with a vowel sound (take "an", not "a")
const SILENT_H_VOWEL_SOUND_RE =
  /^(?:hour(?:$|s|ly|glass)|honest(?:$|y|ly)|honou?r(?:$|s|ed|ing|able|ably|ary)|heir(?:$|s|ess|loom))\b/i;

// Pronounceable acronyms spoken as consonant-initial words rather than letter-by-letter
const SPOKEN_WORD_ACRONYMS = new Set([
  'NASA',
  'NATO',
  'FIFA',
  'LASER',
  'RADAR',
  'SONAR',
  'SARS',
  'STEM',
  'SIM',
  'PIN',
  'RAM',
  'ROM',
  'LAN',
  'WAN',
  'UNESCO',
  'UNICEF',
]);

function startsWithVowelSound(rawWord: string): boolean {
  const clean = rawWord.replace(/^[^A-Za-z0-9]+|[^A-Za-z0-9-]+$/g, '');
  if (!clean) return false;

  // Initialisms starting with U/V (/juː/, /viː/) take "a" (e.g. "a UK", "a UN", "a US", "a USB")
  if (/^(?:UK|US|USA|UN|USB|URL|UFO|VIP)s?$/.test(clean)) {
    return false;
  }

  // Letter-by-letter initialisms starting with F, H, L, M, N, R, S, X take "an" (e.g. "an MBA", "an MSc", "an NGO", "an HR")
  if (/^(?:MSc|[FHLMNRSX][A-Z0-9]{1,4}s?|X-rays?)$/i.test(clean) && /^[A-Z]/.test(clean) && (clean === 'MSc' || /^[A-Z0-9-]+s?$/.test(clean))) {
    const baseUpper = clean.replace(/s$/, '').toUpperCase();
    if (!SPOKEN_WORD_ACRONYMS.has(baseUpper)) {
      return true;
    }
  }

  if (SILENT_H_VOWEL_SOUND_RE.test(clean)) {
    return true;
  }

  if (/^[aeiouAEIOU]/.test(clean)) {
    return !CONSONANT_SOUND_VOWEL_RE.test(clean);
  }

  return false;
}

function maskNonTerminalDots(text: string): string {
  return text
    .replace(/\b(e\.g|i\.e|etc|vs|mr|mrs|ms|dr|prof|fig|no|st|jr|sr)\./gi, (m) =>
      m.replace(/\./g, '\u00B7')
    )
    .replace(/\b(?:[A-Za-z]\.){2,}/g, (m) => m.replace(/\./g, '\u00B7'))
    .replace(/(\d)\.(\d)/g, '$1\u00B7$2');
}

export interface MechanicsIssue {
  code:
    | 'lowercase_sentence_start'
    | 'lowercase_i'
    | 'a_before_vowel'
    | 'an_before_consonant'
    | 'repeated_adjacent_word';
  snippet: string;
  message: string;
}

export interface WritingCheckInput {
  text: string;
  minWords: number;
  maxWords: number;
  mustUse: readonly string[];
}

export interface WritingCheckReport {
  wordCount: number;
  wordCountOk: boolean;
  wordCountMessage: string;

  usedMustUse: string[];
  missingMustUse: string[];
  mustUseOk: boolean;

  foundConnectors: string[];
  connectorCategories: ConnectorCategory[];
  connectorsOk: boolean;

  repeatedWords: Array<{ word: string; count: number }>;
  repetitionOk: boolean;

  sentenceCount: number;
  sentenceWordLengths: number[];
  sentenceLengthStdDev: number;
  allSentencesUnderTenWords: boolean;
  sentenceVarietyOk: boolean;

  mechanicsIssues: MechanicsIssue[];
  mechanicsOk: boolean;

  passed: boolean;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Precompile all 62 academic connector regexes once at module load (Safari-safe: zero regex lookbehinds!)
const PRECOMPILED_CONNECTORS: ReadonlyArray<{
  phrase: string;
  category: ConnectorCategory;
  regex: RegExp;
}> = ACADEMIC_CONNECTORS.map((conn) => ({
  phrase: conn.phrase,
  category: conn.category,
  regex: new RegExp(`(?:^|[^a-z])${escapeRegExp(conn.phrase)}(?![a-z])`, 'i'),
}));

function matchesMustUsePhrase(textLower: string, phrase: string): boolean {
  const cleanPhrase = phrase.trim().toLowerCase();
  if (!cleanPhrase) return true;
  if (textLower.includes(cleanPhrase)) return true;

  // Allow common verb/noun inflection on the first word of a collocation (e.g. "account for" -> "accounted for")
  const parts = cleanPhrase.split(/\s+/);
  const head = parts[0];
  if (head.length >= 3) {
    const stems = new Set<string>([head]);
    if (head.endsWith('e')) stems.add(head.slice(0, -1));
    if (head.endsWith('y') && head.length >= 4) stems.add(head.slice(0, -1) + 'i');

    const headAlternation = Array.from(stems)
      .map((st) => `${escapeRegExp(st)}(?:s|es|ed|ing|d|n)?`)
      .join('|');
    const tailPattern = parts.slice(1).map(escapeRegExp).join('\\s+');
    const fullPattern = tailPattern
      ? `\\b(?:${headAlternation})\\s+${tailPattern}\\b`
      : `\\b(?:${headAlternation})\\b`;
    if (new RegExp(fullPattern, 'i').test(textLower)) {
      return true;
    }
  }
  return false;
}

export function countWritingWords(text: string): number {
  const tokens = (text || '').trim().match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g);
  return tokens ? tokens.length : 0;
}

export function runLocalWritingCheck(input: WritingCheckInput): WritingCheckReport {
  const raw = (input.text || '').trim();
  const textLower = raw.toLowerCase();

  // 1. Word count check
  const wordCount = countWritingWords(raw);
  const wordCountOk = wordCount >= input.minWords && wordCount <= input.maxWords;
  const wordCountMessage =
    wordCount < input.minWords
      ? `当前 ${wordCount} 词，尚未达到最低要求 ${input.minWords} 词`
      : wordCount > input.maxWords
        ? `当前 ${wordCount} 词，超出本段上限 ${input.maxWords} 词，请精简冗余表达`
        : `词数达标（${wordCount} / ${input.minWords}~${input.maxWords} 词）`;

  // 2. mustUse check
  const usedMustUse: string[] = [];
  const missingMustUse: string[] = [];
  for (const item of input.mustUse) {
    if (matchesMustUsePhrase(textLower, item)) {
      usedMustUse.push(item);
    } else {
      missingMustUse.push(item);
    }
  }
  const mustUseOk = missingMustUse.length === 0;

  // 3. Connectors check (precompiled, zero lookbehind)
  const foundConnectors: string[] = [];
  const catSet = new Set<ConnectorCategory>();
  for (const conn of PRECOMPILED_CONNECTORS) {
    if (conn.regex.test(textLower)) {
      foundConnectors.push(conn.phrase);
      catSet.add(conn.category);
    }
  }
  const connectorCategories = Array.from(catSet);
  const connectorsOk = foundConnectors.length >= 1;

  // 4. Content-word repetition (>= 4 occurrences)
  const wordTokens = textLower.match(/[a-z]{3,}(?:['’-][a-z]+)*/g) || [];
  const counts = new Map<string, number>();
  for (const tok of wordTokens) {
    if (STOP_WORDS.has(tok)) continue;
    counts.set(tok, (counts.get(tok) || 0) + 1);
  }
  const repeatedWords = Array.from(counts.entries())
    .filter(([, cnt]) => cnt >= 4)
    .sort((a, b) => b[1] - a[1])
    .map(([word, count]) => ({ word, count }));
  const repetitionOk = repeatedWords.length === 0;

  // 5. Sentence length variance (protects "e.g.", "i.e.", "etc.", "Dr.", decimals from false splits)
  const dotMaskedRaw = maskNonTerminalDots(raw);
  const rawSentences = dotMaskedRaw
    .split(/[.?!]+/)
    .map((s) => s.trim())
    .filter((s) => countWritingWords(s) > 0);
  const sentenceWordLengths = rawSentences.map((s) => countWritingWords(s));
  const sentenceCount = sentenceWordLengths.length;
  let sentenceLengthStdDev = 0;
  if (sentenceCount > 1) {
    const mean = sentenceWordLengths.reduce((a, b) => a + b, 0) / sentenceCount;
    const variance =
      sentenceWordLengths.reduce((acc, len) => acc + (len - mean) ** 2, 0) / sentenceCount;
    sentenceLengthStdDev = Math.round(Math.sqrt(variance) * 100) / 100;
  }
  const allSentencesUnderTenWords =
    sentenceCount > 0 && sentenceWordLengths.every((len) => len < 10);
  const sentenceVarietyOk = sentenceCount > 0 && !allSentencesUnderTenWords;

  // 6. Mechanics checks (regex)
  const mechanicsIssues: MechanicsIssue[] = [];

  // 6a. Lowercase sentence start
  if (/^[a-z]/.test(raw)) {
    const firstWord = raw.split(/\s+/)[0];
    mechanicsIssues.push({
      code: 'lowercase_sentence_start',
      snippet: firstWord,
      message: `段首单词 "${firstWord}" 首字母未大写`,
    });
  }
  const afterPunctRegex = /[.?!]\s+([a-z][a-z']*)/g;
  let mPunct: RegExpExecArray | null;
  while ((mPunct = afterPunctRegex.exec(dotMaskedRaw)) !== null) {
    mechanicsIssues.push({
      code: 'lowercase_sentence_start',
      snippet: mPunct[1],
      message: `句末标点后的句首词 "${mPunct[1]}" 首字母未大写`,
    });
  }

  // 6b. Lowercase standalone pronoun "i" or "i'm / i've / i'd / i'll"
  const lowerIRegex = /(?:^|[\s("“'])((?:i|i'm|i've|i'd|i'll))(?=[\s.,;:!?)"”']|$)/g;
  let mI: RegExpExecArray | null;
  while ((mI = lowerIRegex.exec(raw)) !== null) {
    mechanicsIssues.push({
      code: 'lowercase_i',
      snippet: mI[1],
      message: `第一人称代词 "${mI[1]}" 必须大写为 "${mI[1][0].toUpperCase()}${mI[1].slice(1)}"`,
    });
  }

  // 6c. Phonetic "a" vs "an" check (handles "a hour", "an honest", "an university", "a MBA", "a European")
  const articlePairRegex = /\b([aA]|[aA][nN])\s+([A-Za-z][A-Za-z0-9'-]*)\b/g;
  let mArt: RegExpExecArray | null;
  while ((mArt = articlePairRegex.exec(raw)) !== null) {
    const art = mArt[1];
    const nextWord = mArt[2];
    const artLower = art.toLowerCase();
    const isVowelSound = startsWithVowelSound(nextWord);
    const isCapitalized = art[0] === 'A';

    if (artLower === 'a' && isVowelSound) {
      const pair = `${art} ${nextWord}`;
      const fixedArt = isCapitalized ? 'An' : 'an';
      mechanicsIssues.push({
        code: 'a_before_vowel',
        snippet: pair,
        message: `元音音素开头词前冠词有误："${pair}" 应改为 "${fixedArt} ${nextWord}"`,
      });
    } else if (artLower === 'an' && !isVowelSound) {
      const pair = `${art} ${nextWord}`;
      const fixedArt = isCapitalized ? 'A' : 'a';
      mechanicsIssues.push({
        code: 'an_before_consonant',
        snippet: pair,
        message: `辅音音素开头词前冠词有误："${pair}" 应改为 "${fixedArt} ${nextWord}"`,
      });
    }
  }

  // 6d. Adjacent duplicate word (e.g. "the the", "is is")
  const dupWordRegex = /\b([a-zA-Z]{2,})\s+\1\b/gi;
  let mDup: RegExpExecArray | null;
  while ((mDup = dupWordRegex.exec(raw)) !== null) {
    mechanicsIssues.push({
      code: 'repeated_adjacent_word',
      snippet: mDup[0],
      message: `检测到连续重复单词 "${mDup[0]}"`,
    });
  }

  const mechanicsOk = mechanicsIssues.length === 0;

  // Overall self-check pass: word count, mustUse, connectors, compound sentence length, and mechanics clean.
  const passed =
    wordCountOk && mustUseOk && connectorsOk && sentenceVarietyOk && mechanicsOk;

  return {
    wordCount,
    wordCountOk,
    wordCountMessage,
    usedMustUse,
    missingMustUse,
    mustUseOk,
    foundConnectors,
    connectorCategories,
    connectorsOk,
    repeatedWords,
    repetitionOk,
    sentenceCount,
    sentenceWordLengths,
    sentenceLengthStdDev,
    allSentencesUnderTenWords,
    sentenceVarietyOk,
    mechanicsIssues,
    mechanicsOk,
    passed,
  };
}
