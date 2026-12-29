import type { ErrorTag } from '../types/pack';

export interface DiffSegment {
  type: 'eq' | 'missing' | 'extra';
  ch: string;
}

export interface PureSpellDiffResult {
  segments: DiffSegment[];
  reasons: string[];
  errorTags: ErrorTag[];
}

export function normalizeAnswerToken(raw: string): string {
  return (raw || '')
    .toLowerCase()
    .replace(/[-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Expands official Cambridge IELTS optional bracket notation, e.g.
// "(a) youth hostel" -> ["youth hostel", "a youth hostel"]
export function expandOptionalBrackets(pattern: string): string[] {
  const match = pattern.match(/\(([^)]+)\)/);
  if (!match) {
    return [normalizeAnswerToken(pattern)];
  }
  const withoutOpt = pattern.replace(match[0], '');
  const withOpt = pattern.replace(match[0], match[1]);
  return Array.from(new Set([...expandOptionalBrackets(withoutOpt), ...expandOptionalBrackets(withOpt)])).filter(
    Boolean
  );
}

export function isAnswerAccepted(acceptedAnswers: string[], userInput: string): boolean {
  const normUser = normalizeAnswerToken(userInput);
  if (!normUser) return false;
  for (const candidate of acceptedAnswers) {
    const variants = expandOptionalBrackets(candidate);
    if (variants.includes(normUser)) {
      return true;
    }
  }
  return false;
}

export function stripLeadingOptionalBracket(s: string): string {
  return (s || '').replace(/^\([^)]+\)\s*/, '').trim();
}

function isSilentLetterAt(tl: string, idx: number): boolean {
  const ch = tl[idx];
  const prev = idx > 0 ? tl[idx - 1] : '';
  const next = idx + 1 < tl.length ? tl[idx + 1] : '';
  const next2 = idx + 2 < tl.length ? tl[idx + 2] : '';

  if (ch === 'p' && (next === 't' || next === 's' || next === 'n' || next === 'b')) return true;
  if (ch === 'b' && (prev === 'm' || next === 't')) return true;
  if (ch === 'n' && (prev === 'm' || next === 'm')) return true;
  if (ch === 'k' && idx === 0 && next === 'n') return true;
  if (ch === 'w' && (next === 'r' || (prev === 's' && next === 'o'))) return true;
  if (ch === 'g' && (next === 'n' || (next === 'h' && /[aeiou]/.test(prev)))) return true;
  if (
    ch === 'h' &&
    (prev === 'r' ||
      prev === 'g' ||
      prev === 'w' ||
      prev === 'x' ||
      prev === 'c' ||
      prev === 'k' ||
      (prev === 'e' && next === 'i') ||
      (idx === 0 && /^(?:heir|hour|honest|honour|honor)/.test(tl)))
  ) {
    return true;
  }
  if (
    ch === 't' &&
    ((prev === 's' && (next === 'l' || next === 'e')) ||
      (prev === 'r' && next === 'g') ||
      (prev === 'f' && next === 'e') ||
      (prev === 's' && next === 'h' && next2 === 'm'))
  ) {
    return true;
  }
  if (ch === 'c' && prev === 's' && (next === 'e' || next === 'i' || next === 'y' || next === 'l')) {
    return true;
  }
  if (ch === 'd' && (next === 'n' || next === 'g' || next === 'j')) return true;
  if (ch === 'l' && /[aou]/.test(prev) && (next === 'm' || next === 'k' || next === 'f' || next === 'd')) {
    return true;
  }
  if (ch === 's' && ((prev === 'i' && next === 'l') || (idx === tl.length - 1 && prev === 'i'))) {
    return true;
  }
  if (ch === 'r' && prev === 'b' && next === 'u') return true;
  if (ch === 'u' && prev === 'g' && /[aeioy]/.test(next)) return true;
  if (ch === 'e' && idx === tl.length - 1 && tl.length >= 4 && prev !== 'e') return true;
  return false;
}

// 100% Pure, Side-Effect-Free Dynamic Programming LCS Character Diff & IELTS Error Classifier
export function computePureCharDiff(rawTarget: string, rawInput: string): PureSpellDiffResult {
  const a = stripLeadingOptionalBracket(rawTarget);
  const b = (rawInput || '').trim();
  const m = a.length;
  const n = b.length;

  const dp: number[][] = Array.from({ length: m + 1 }, () => Array<number>(n + 1).fill(0));
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (a[i - 1].toLowerCase() === b[j - 1].toLowerCase()) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  const ops: Array<{ type: 'eq' | 'missing' | 'extra'; ch: string; idxInTarget?: number }> = [];
  let i = m;
  let j = n;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && a[i - 1].toLowerCase() === b[j - 1].toLowerCase()) {
      ops.unshift({ type: 'eq', ch: a[i - 1] });
      i--;
      j--;
    } else if (i > 0 && (j === 0 || dp[i - 1][j] >= dp[i][j - 1])) {
      ops.unshift({ type: 'missing', ch: a[i - 1], idxInTarget: i - 1 });
      i--;
    } else {
      ops.unshift({ type: 'extra', ch: b[j - 1] });
      j--;
    }
  }

  const reasons: string[] = [];
  const errorTags: ErrorTag[] = [];
  const tl = a.toLowerCase();
  const ul = b.toLowerCase();

  // 1. Plural suffix omission / distortion (-s / -es / -ies)
  const isPluralMiss =
    (tl.endsWith('ies') && (ul.endsWith('y') || ul.endsWith('ie'))) ||
    (tl.endsWith('es') && (ul === tl.slice(0, -2) || ul === tl.slice(0, -1))) ||
    (tl.endsWith('s') && !tl.endsWith('ss') && ul === tl.slice(0, -1));

  if (isPluralMiss) {
    reasons.push('名词复数尾音漏写 (-s/-es/-ies)');
    errorTags.push('plural_omission');
  }

  // 2. Double consonant / double letter omission (properly deduplicated!)
  const missedPairs: string[] = [];
  for (const op of ops) {
    if (op.type === 'missing' && typeof op.idxInTarget === 'number') {
      const idx = op.idxInTarget;
      const ch = tl[idx];
      if ((idx > 0 && tl[idx - 1] === ch) || (idx < tl.length - 1 && tl[idx + 1] === ch)) {
        const pair = `${ch}${ch}`;
        if (!missedPairs.includes(pair)) {
          missedPairs.push(pair);
        }
      }
    }
  }
  if (missedPairs.length > 0) {
    reasons.push(`双写字母漏写 (漏了 ${missedPairs.map((p) => `"${p}"`).join(' / ')})`);
    errorTags.push('double_consonant');
  }

  // 3. Word-limit excess check (e.g. added extra article when ONE WORD ONLY)
  if (ul.split(/\s+/).filter(Boolean).length > tl.split(/\s+/).filter(Boolean).length) {
    reasons.push('词数超出标准答案上限');
    errorTags.push('listening_wordlimit');
  }

  // 4. Silent-letter omission check (only when user typed a real word attempt without double-letter hit)
  if (ul.length >= 2 && !errorTags.includes('double_consonant') && !errorTags.includes('plural_omission')) {
    const missedSilent: string[] = [];
    for (let k = 0; k < ops.length; k++) {
      const op = ops[k];
      if (op.type !== 'missing' || typeof op.idxInTarget !== 'number') continue;
      const adjExtra =
        (k > 0 && ops[k - 1].type === 'extra') ||
        (k + 1 < ops.length && ops[k + 1].type === 'extra');
      if (adjExtra) continue;
      const idx = op.idxInTarget;
      const ch = tl[idx];
      if ((idx > 0 && tl[idx - 1] === ch) || (idx + 1 < tl.length && tl[idx + 1] === ch)) continue;
      if (isSilentLetterAt(tl, idx) && !missedSilent.includes(ch)) {
        missedSilent.push(ch);
      }
    }
    if (missedSilent.length > 0) {
      reasons.push(`哑音字母漏写 (漏了 ${missedSilent.map((c) => `"${c}"`).join(' / ')})`);
      errorTags.push('silent_letter');
    }
  }

  // 5. Fallback vowel / order confusion
  if (errorTags.length === 0) {
    reasons.push('元音字母混淆或拼写顺序偏差');
    errorTags.push('vowel_order');
  }

  return {
    segments: ops.map(({ type, ch }) => ({ type, ch })),
    reasons,
    errorTags,
  };
}
