import { addOrGetFsrsCard, buildClozePattern } from '../db/db';
import type {
  FsrsCardRecord,
  WritingDictoglossBlank,
  WritingModelParagraph,
} from '../types/pack';

export interface DictoglossBlankGrade {
  blankIndex: number;
  blank: WritingDictoglossBlank;
  userInput: string;
  accepted: boolean;
  exact: boolean;
  closeSpelling: boolean;
  distance: number;
}

export interface MissedCollocationItem {
  answer: string;
  zh: string;
  fullSentence: string;
  maskedSentence: string;
}

export interface DictoglossEvaluationReport {
  outcomes: DictoglossBlankGrade[];
  totalBlanks: number;
  acceptedCount: number;
  closeSpellingCount: number;
  cohesionTotal: number;
  cohesionCorrect: number;
  cohesionAccuracy: number | null;
  collocationTotal: number;
  collocationCorrect: number;
  collocationAccuracy: number | null;
  dataTotal: number;
  dataCorrect: number;
  dataAccuracy: number | null;
  missedCollocations: MissedCollocationItem[];
}

export function normalizeDictoglossInput(raw: string): string {
  return (raw || '')
    .replace(/[’‘]/g, "'")
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

/**
 * Formats a dictogloss blank clue showing each word's first alphanumeric character,
 * exact letter-count underscores, and `(wordCount)` — e.g. `"whereas"` -> `"w______ (1)"`,
 * `"as a result"` -> `"a_ a r_____ (3)"`.
 */
export function formatDictoglossBlankHint(answer: string): string {
  const words = answer
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const masked = words.map((w) => {
    let seenFirst = false;
    let out = '';
    for (const ch of w) {
      if (/[A-Za-z0-9]/.test(ch)) {
        if (!seenFirst) {
          out += ch.toLowerCase();
          seenFirst = true;
        } else {
          out += '_';
        }
      } else {
        out += ch;
      }
    }
    return out;
  });
  return `${masked.join(' ')} (${words.length})`;
}

export function computeLevenshteinDistance(a: string, b: string): number {
  if (a === b) return 0;
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const curr = new Array<number>(n + 1);
    curr[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    prev = curr;
  }
  return prev[n];
}

const IRREGULAR_TENSE_PAIRS = new Set<string>([
  'rise|rose',
  'grow|grew',
  'draw|drew',
  'know|knew',
  'blow|blew',
  'throw|threw',
  'fall|fell',
  'hold|held',
  'lead|led',
  'feed|fed',
  'meet|met',
  'run|ran',
  'come|came',
  'become|became',
  'begin|began',
  'sing|sang',
  'sink|sank',
  'drink|drank',
  'swim|swam',
  'ring|rang',
  'sit|sat',
  'give|gave',
  'win|won',
  'drive|drove',
  'write|wrote',
  'ride|rode',
  'stride|strode',
  'speak|spoke',
  'break|broke',
  'choose|chose',
  'spend|spent',
  'send|sent',
  'lend|lent',
  'build|built',
  'bend|bent',
  'get|got',
  'make|made',
  'find|found',
  'have|had',
  'say|said',
  'pay|paid',
  'lay|laid',
  'see|saw',
  'eat|ate',
  'take|took',
  'keep|kept',
  'feel|felt',
  'leave|left',
  'mean|meant',
  'deal|dealt',
  'hear|heard',
  'bear|bore',
  'wear|wore',
  'tear|tore',
  'is|was',
  'are|were',
]);

function isMorphologicalOrTenseChange(wordA: string, wordB: string): boolean {
  const pair1 = `${wordA}|${wordB}`;
  const pair2 = `${wordB}|${wordA}`;
  if (IRREGULAR_TENSE_PAIRS.has(pair1) || IRREGULAR_TENSE_PAIRS.has(pair2)) {
    return true;
  }
  const [shorter, longer] = wordA.length <= wordB.length ? [wordA, wordB] : [wordB, wordA];
  if (longer.length === shorter.length + 1 && longer.startsWith(shorter)) {
    const added = longer[longer.length - 1];
    // Regular past tense (-d on -e verbs like use/used, rise/rised) or 3rd-person/plural (-s)
    if (added === 'd' || added === 's' || added === 't') {
      return true;
    }
  }
  // Same stem differing only in final inflectional suffix letter (e.g. used vs uses, built vs build)
  if (
    wordA.length === wordB.length &&
    wordA.length >= 3 &&
    wordA.slice(0, -1) === wordB.slice(0, -1)
  ) {
    const lastA = wordA[wordA.length - 1];
    const lastB = wordB[wordB.length - 1];
    const inflectSet = new Set(['d', 's', 't']);
    if (inflectSet.has(lastA) && inflectSet.has(lastB)) {
      return true;
    }
  }
  return false;
}

function isPureSingleLetterTypo(normTarget: string, normInput: string): boolean {
  // Never tolerate any digit difference (e.g., 19 vs 18, 2020 vs 2024, 50% vs 60%)
  const targetDigits = (normTarget.match(/\d+/g) || []).join(',');
  const inputDigits = (normInput.match(/\d+/g) || []).join(',');
  if (targetDigits !== inputDigits) return false;

  const targetWords = normTarget.split(' ');
  const inputWords = normInput.split(' ');
  if (targetWords.length !== inputWords.length) return false;

  let diffIdx = -1;
  for (let i = 0; i < targetWords.length; i++) {
    if (targetWords[i] !== inputWords[i]) {
      if (diffIdx !== -1) return false;
      diffIdx = i;
    }
  }
  if (diffIdx === -1) return false;

  const tw = targetWords[diffIdx];
  const iw = inputWords[diffIdx];
  // Require purely alphabetic words (>= 3 chars) so numbers/punctuation tokens are never fuzzy-matched
  if (!/^[a-z'-]{3,}$/.test(tw) || !/^[a-z'-]{2,}$/.test(iw)) return false;
  if (computeLevenshteinDistance(tw, iw) !== 1) return false;
  if (isMorphologicalOrTenseChange(tw, iw)) return false;
  return true;
}

/**
 * F-B (B1): Lenient dictogloss blank grading:
 *  - Ignores case and leading/trailing/extra spaces;
 *  - Exact match (`distance === 0`): accepted, green (`closeSpelling: false`);
 *  - Pure 1-letter spelling typo (NOT verb tense/inflection change and NOT digit difference):
 *    accepted, yellow warning (`closeSpelling: true`, "拼写接近");
 *  - All other inputs: rejected.
 */
export function gradeDictoglossBlank(
  targetAnswer: string,
  userInput: string,
  blankIndex = 0,
  blankMeta?: WritingDictoglossBlank
): DictoglossBlankGrade {
  const normTarget = normalizeDictoglossInput(targetAnswer);
  const normInput = normalizeDictoglossInput(userInput);
  const blank: WritingDictoglossBlank = blankMeta ?? {
    start: 0,
    end: targetAnswer.length,
    answer: targetAnswer,
    kind: 'collocation',
  };

  if (!normInput) {
    return {
      blankIndex,
      blank,
      userInput,
      accepted: false,
      exact: false,
      closeSpelling: false,
      distance: normTarget.length,
    };
  }

  const distance = computeLevenshteinDistance(normTarget, normInput);
  if (distance === 0) {
    return {
      blankIndex,
      blank,
      userInput,
      accepted: true,
      exact: true,
      closeSpelling: false,
      distance: 0,
    };
  }

  if (distance === 1 && normTarget.length >= 3 && isPureSingleLetterTypo(normTarget, normInput)) {
    return {
      blankIndex,
      blank,
      userInput,
      accepted: true,
      exact: false,
      closeSpelling: true,
      distance: 1,
    };
  }

  return {
    blankIndex,
    blank,
    userInput,
    accepted: false,
    exact: false,
    closeSpelling: false,
    distance,
  };
}

export function extractSentenceForBlank(
  paragraphText: string,
  start: number,
  end: number
): { fullSentence: string; maskedSentence: string } {
  const isSentenceEnd = (idx: number): boolean => {
    const ch = paragraphText[idx];
    if (ch !== '.' && ch !== '?' && ch !== '!') return false;
    // Do not split decimal numbers like 34.5%
    const prev = idx > 0 ? paragraphText[idx - 1] : '';
    const next = idx + 1 < paragraphText.length ? paragraphText[idx + 1] : '';
    if (ch === '.' && /\d/.test(prev) && /\d/.test(next)) return false;
    return next === '' || /\s/.test(next);
  };

  let sentStart = 0;
  for (let i = Math.max(0, start - 1); i >= 0; i--) {
    if (isSentenceEnd(i)) {
      sentStart = i + 1;
      break;
    }
  }

  let sentEnd = paragraphText.length;
  for (let i = Math.min(paragraphText.length - 1, end); i < paragraphText.length; i++) {
    if (isSentenceEnd(i)) {
      sentEnd = i + 1;
      break;
    }
  }

  const rawBefore = paragraphText.slice(sentStart, start);
  const rawTarget = paragraphText.slice(start, end);
  const rawAfter = paragraphText.slice(end, sentEnd);
  const fullSentence = `${rawBefore}${rawTarget}${rawAfter}`.trim();
  const maskedSentence = `${rawBefore}________${rawAfter}`.trim();

  return { fullSentence, maskedSentence };
}

const COLLOC_STOPWORDS = new Set([
  'a', 'an', 'the', 'of', 'to', 'in', 'on', 'for', 'as', 'by', 'at', 'from',
  'into', 'over', 'with', 'and', 'or', 'be', 'is', 'are', 'was', 'were',
  'its', 'their', 'between', 'among', 'against', 'across', 'all', 'more', 'than',
]);

function stemCollocWord(word: string): string {
  const w = word.toLowerCase().replace(/-/g, '');
  for (const suf of ['ing', 'ied', 'ies', 'ed', 'es', 's'] as const) {
    if (w.length > suf.length + 2 && w.endsWith(suf)) {
      if (suf === 'ied' || suf === 'ies') return `${w.slice(0, -3)}y`;
      return w.slice(0, -suf.length);
    }
  }
  return w;
}

function extractCollocStems(text: string): Set<string> {
  const words = text.match(/[A-Za-z]+(?:-[A-Za-z]+)*/g) || [];
  const out = new Set<string>();
  for (const w of words) {
    const low = w.toLowerCase();
    if (COLLOC_STOPWORDS.has(low)) continue;
    out.add(stemCollocWord(low));
  }
  return out;
}

export function blankMatchesPromptCollocations(
  answer: string,
  promptCollocations?: readonly { phrase: string }[]
): boolean {
  if (!promptCollocations || promptCollocations.length === 0) return true;
  const bStems = extractCollocStems(answer);
  if (bStems.size === 0) return false;
  for (const col of promptCollocations) {
    const cStems = extractCollocStems(col.phrase);
    let overlap = 0;
    let matchedWord = '';
    for (const s of bStems) {
      if (cStems.has(s)) {
        overlap += 1;
        matchedWord = s;
      }
    }
    if (overlap >= 2) return true;
    if (bStems.size === 1 && overlap === 1 && matchedWord.length >= 6) return true;
  }
  return false;
}

export function evaluateDictoglossSubmission(
  paragraph: WritingModelParagraph,
  userInputs: readonly string[],
  fallbackCollocationZh?: ReadonlyMap<string, string>,
  promptCollocations?: readonly { phrase: string }[]
): DictoglossEvaluationReport {
  const outcomes: DictoglossBlankGrade[] = [];
  let acceptedCount = 0;
  let closeSpellingCount = 0;

  let cohesionTotal = 0;
  let cohesionCorrect = 0;
  let collocationTotal = 0;
  let collocationCorrect = 0;
  let dataTotal = 0;
  let dataCorrect = 0;

  const missedCollocations: MissedCollocationItem[] = [];
  const seenMissed = new Set<string>();

  paragraph.blanks.forEach((blank, idx) => {
    const rawIn = userInputs[idx] ?? '';
    const grade = gradeDictoglossBlank(blank.answer, rawIn, idx, blank);
    outcomes.push(grade);

    if (grade.accepted) {
      acceptedCount += 1;
      if (grade.closeSpelling) closeSpellingCount += 1;
    }

    if (blank.kind === 'cohesion') {
      cohesionTotal += 1;
      if (grade.accepted) cohesionCorrect += 1;
    } else if (blank.kind === 'collocation') {
      collocationTotal += 1;
      if (grade.accepted) {
        collocationCorrect += 1;
      } else if (blankMatchesPromptCollocations(blank.answer, promptCollocations)) {
        const key = normalizeDictoglossInput(blank.answer);
        if (!seenMissed.has(key)) {
          seenMissed.add(key);
          const { fullSentence, maskedSentence } = extractSentenceForBlank(
            paragraph.text,
            blank.start,
            blank.end
          );
          const zh =
            blank.zh?.trim() ||
            fallbackCollocationZh?.get(key) ||
            `写作常用搭配：${blank.answer}`;
          missedCollocations.push({
            answer: blank.answer,
            zh,
            fullSentence,
            maskedSentence,
          });
        }
      }
    } else {
      dataTotal += 1;
      if (grade.accepted) dataCorrect += 1;
    }
  });

  return {
    outcomes,
    totalBlanks: paragraph.blanks.length,
    acceptedCount,
    closeSpellingCount,
    cohesionTotal,
    cohesionCorrect,
    cohesionAccuracy: cohesionTotal > 0 ? cohesionCorrect / cohesionTotal : null,
    collocationTotal,
    collocationCorrect,
    collocationAccuracy: collocationTotal > 0 ? collocationCorrect / collocationTotal : null,
    dataTotal,
    dataCorrect,
    dataAccuracy: dataTotal > 0 ? dataCorrect / dataTotal : null,
    missedCollocations,
  };
}

/**
 * F-B (B1 Step 4 入库): Enrolls missed dictogloss collocations into FSRS with
 * `cardType: 'collocation'` and the Band 7 model sentence as context.
 */
export async function enrollMissedDictoglossCollocations(params: {
  missed: readonly MissedCollocationItem[];
  sourceTitle: string;
  lessonId?: string;
}): Promise<FsrsCardRecord[]> {
  const enrolled: FsrsCardRecord[] = [];
  for (const item of params.missed) {
    const slug = normalizeDictoglossInput(item.answer).replace(/[^a-z0-9]+/g, '_');
    const itemId = `dictogloss_colloc:${slug}`;
    const { card } = await addOrGetFsrsCard({
      itemId,
      source: `范文复原 · ${params.sourceTitle}`,
      cardType: 'colloc',
      snapshot: {
        word: item.answer,
        cardKind: 'writing_collocation',
        prompt: item.zh,
        answers: [item.answer],
        clozePattern: buildClozePattern(item.answer),
        contextSentence: item.fullSentence,
        frontClozeSentence: item.maskedSentence,
        exampleSentence: item.fullSentence,
        detail: `范文原句：${item.fullSentence}`,
      },
    });
    enrolled.push(card);
  }
  return enrolled;
}
