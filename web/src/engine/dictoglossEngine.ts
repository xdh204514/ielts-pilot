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

/**
 * F-B (B1): Lenient dictogloss blank grading:
 *  - Ignores case and leading/trailing/extra spaces;
 *  - Exact match (`distance === 0`): accepted, green (`closeSpelling: false`);
 *  - 1-letter spelling error (`distance === 1`, input non-empty & target >= 3 chars):
 *    accepted, yellow warning (`closeSpelling: true`, "拼写接近");
 *  - `distance >= 2` or empty: rejected.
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

  if (distance === 1 && normTarget.length >= 3) {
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

export function evaluateDictoglossSubmission(
  paragraph: WritingModelParagraph,
  userInputs: readonly string[],
  fallbackCollocationZh?: ReadonlyMap<string, string>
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
      } else {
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
            `写作学术词伙：${blank.answer}`;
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
      cardType: 'collocation',
      lessonId: params.lessonId,
      snapshot: {
        word: item.answer,
        cardKind: 'writing_collocation',
        prompt: item.zh,
        answers: [item.answer],
        clozePattern: buildClozePattern(item.answer),
        contextSentence: item.maskedSentence,
        exampleSentence: item.fullSentence,
        detail: `范文原句：${item.fullSentence}`,
      },
    });
    enrolled.push(card);
  }
  return enrolled;
}
