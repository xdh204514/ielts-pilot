/**
 * Pure target-phrase / answer masker for FSRS front cloze sentences (`Guardrail §1.3`).
 * Extracted into a zero-dependency engine module so both `FsrsReviewStage` and V10
 * `BeforeAfterCritique` (`reusableChunks` `colloc:` deposits) share it without pulling
 * heavy view chunks. Zero JS regex lookbehind for Safari compatibility.
 */
function buildEnglishInflectionRegex(word: string): RegExp | null {
  if (!/^[A-Za-z]{4,}$/.test(word)) return null;
  const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const lower = word.toLowerCase();
  if (lower.endsWith('e') && word.length >= 5) {
    const stem = esc(word.slice(0, -1));
    return new RegExp(`\\b${stem}(?:e|es|ed|ing|er|ers|able|ation|ion)?\\b`, 'gi');
  }
  if (lower.endsWith('y') && word.length >= 4 && !/[aeiou]y$/i.test(lower)) {
    const stem = esc(word.slice(0, -1));
    return new RegExp(`\\b${stem}(?:y|ies|ied|ying|ier|iest)\\b`, 'gi');
  }
  const base = esc(word);
  const last = esc(word.slice(-1));
  return new RegExp(`\\b${base}(?:s|es|ed|ing|er|ers|ly|${last}(?:ed|ing|er|est))?\\b`, 'gi');
}

export function maskAnswerInContextSentence(
  sentence: string,
  answers: readonly string[],
  fallbackWord?: string
): string {
  const candidates = [...answers, ...(fallbackWord ? [fallbackWord] : [])]
    .map((s) => s.replace(/^\([^)]+\)\s*/, '').trim())
    .filter((s) => s.length >= 2)
    .sort((a, b) => b.length - a.length);
  if (candidates.length === 0) return sentence;
  let out = sentence;
  for (const cand of candidates) {
    const escaped = cand.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const lead = /^\w/.test(cand) ? '\\b' : '';
    const trail = /\w$/.test(cand) ? '\\b' : '';
    const re = new RegExp(`${lead}${escaped}${trail}`, 'gi');
    out = out.replace(re, '________');
  }
  if (out !== sentence) return out;

  // Pass 2: mask placeholder collocation fragments (sth./sb./one's) and common >=4-letter English inflections.
  for (const cand of candidates) {
    if (/\b(?:sth\.?|sb\.?|one's|someone|something)\b/i.test(cand)) {
      const segments = cand
        .split(/\b(?:sth\.?|sb\.?|one's|someone|something)\b/i)
        .map((seg) => seg.trim())
        .filter((seg) => seg.length >= 3);
      for (const seg of segments) {
        const segEsc = seg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const segRe = new RegExp(`\\b${segEsc}\\b`, 'gi');
        out = out.replace(segRe, '________');
        if (out === sentence && /^[A-Za-z]{4,}$/.test(seg)) {
          const infRe = buildEnglishInflectionRegex(seg);
          if (infRe) out = out.replace(infRe, '________');
        }
      }
    } else {
      const infRe = buildEnglishInflectionRegex(cand);
      if (infRe) {
        out = out.replace(infRe, '________');
      } else if (cand.includes(' ')) {
        const tokens = cand.split(/\s+/).filter((t) => /^[A-Za-z]{4,}$/.test(t));
        for (const tok of tokens) {
          const tokRe = buildEnglishInflectionRegex(tok);
          if (tokRe) out = out.replace(tokRe, '________');
        }
      }
    }
  }
  return out;
}
