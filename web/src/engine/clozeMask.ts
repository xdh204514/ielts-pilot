/**
 * Pure target-phrase / answer masker for FSRS front cloze sentences (`Guardrail §1.3`).
 * Extracted into a zero-dependency engine module so both `FsrsReviewStage` and V10
 * `BeforeAfterCritique` (`reusableChunks` `colloc:` deposits) share it without pulling
 * heavy view chunks. Zero JS regex lookbehind for Safari compatibility.
 */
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
  return out;
}
