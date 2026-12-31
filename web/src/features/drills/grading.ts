import type {
  DrillResult,
  GapWordLimit,
  ScaffoldedDrill,
} from '../../types/curriculum';

export function normalizeSentenceForComparison(raw: string): string {
  return (raw || '')
    .trim()
    .replace(/[.?!]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export function formatDisplaySentence(raw: string): string {
  const collapsed = (raw || '').trim().replace(/\s+/g, ' ');
  if (!collapsed) return '';
  const capitalized = collapsed[0].toUpperCase() + collapsed.slice(1);
  return /[.?!]$/.test(capitalized) ? capitalized : `${capitalized}.`;
}

export function checkGapWordLimit(
  wordLimit: GapWordLimit,
  userInput: string
): { withinLimit: boolean; wordCount: number; maxWords: number } {
  const trimmed = (userInput || '').trim();
  if (!trimmed) {
    return { withinLimit: true, wordCount: 0, maxWords: 1 };
  }
  // P0-10: Merge standard UK two-part postcodes (e.g. "SW1A 2AA", "EC1A 1BB", "M1 1AE") into 1 word token before counting
  const collapsedPostcodes = trimmed.replace(
    /\b([A-Za-z]{1,2}\d[A-Za-z\d]?)\s+(\d[A-Za-z]{2})\b/g,
    '$1_$2'
  );
  const tokens = collapsedPostcodes.split(/\s+/).filter(Boolean);
  const wordCount = tokens.length;

  if (wordLimit === 'ONE WORD ONLY') {
    return { withinLimit: wordCount <= 1, wordCount, maxWords: 1 };
  }
  if (wordLimit === 'ONE WORD AND/OR A NUMBER') {
    const nonNumberTokens = tokens.filter(
      (t) => !/^(?:\$?£?€?\d+(?:[.,:/-]\d+)*%?|\d+(?:st|nd|rd|th))$/i.test(t)
    );
    const withinLimit = wordCount <= 2 && nonNumberTokens.length <= 1;
    return { withinLimit, wordCount, maxWords: 2 };
  }
  if (wordLimit === 'NO MORE THAN TWO WORDS') {
    return { withinLimit: wordCount <= 2, wordCount, maxWords: 2 };
  }
  return { withinLimit: wordCount <= 3, wordCount, maxWords: 3 };
}

export function maxAllowedHintsForDrill(drill: ScaffoldedDrill): number {
  if (drill.kind === 'dual_mode_sentence_builder') {
    return Math.floor(drill.chunks.length / 3);
  }
  return 0;
}

export function isDrillSolved(drill: ScaffoldedDrill, result: DrillResult): boolean {
  if (result.skipped) return false;
  if (!result.correct || result.revealed) return false;
  if (drill.kind === 'paraphrase_reflex') {
    return result.attempts <= drill.pairs.length + 2;
  }
  return result.hintsUsed <= maxAllowedHintsForDrill(drill);
}

export function estimateShadowDuration(shortSentences: ReadonlyArray<{ en: string }>): {
  wordCount: number;
  targetRecordSec: number;
  minRequiredSec: number;
} {
  const allText = shortSentences.map((s) => s.en).join(' ');
  const words = allText.match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g) || [];
  const wordCount = words.length;
  const estNaturalSec = wordCount / 2.5;
  const minRequiredSec = Math.max(1.5, Math.round(estNaturalSec * 0.6 * 10) / 10);
  const targetRecordSec = Math.max(8, Math.min(35, Math.ceil(estNaturalSec * 1.8)));
  return { wordCount, targetRecordSec, minRequiredSec };
}

export function tokenizePassageWords(text: string): string[] {
  return (text || '').trim().split(/\s+/).filter(Boolean);
}

export function findEvidenceTokenIndices(tokens: readonly string[], evidencePhrase: string): number[] {
  const evTokens = tokenizePassageWords(evidencePhrase);
  if (tokens.length === 0 || evTokens.length === 0) return [];
  const clean = (s: string) => s.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, '').toLowerCase();
  const cleanPassage = tokens.map(clean);
  const cleanEv = evTokens.map(clean).filter(Boolean);
  if (cleanEv.length === 0) return [];

  const m = cleanEv.length;
  for (let start = 0; start <= cleanPassage.length - m; start++) {
    let ok = true;
    for (let j = 0; j < m; j++) {
      if (cleanPassage[start + j] !== cleanEv[j]) {
        ok = false;
        break;
      }
    }
    if (ok) {
      return Array.from({ length: m }, (_, j) => start + j);
    }
  }

  const evSet = new Set(cleanEv.filter((w) => w.length >= 4));
  const fallback: number[] = [];
  cleanPassage.forEach((tok, idx) => {
    if (evSet.has(tok)) fallback.push(idx);
  });
  return fallback;
}

export function isEvidenceSelectionMatch(
  selectedIndices: readonly number[],
  targetIndices: readonly number[]
): boolean {
  if (targetIndices.length === 0) return selectedIndices.length > 0;
  if (selectedIndices.length === 0) return false;
  const selSet = new Set(selectedIndices);
  const tgtSet = new Set(targetIndices);
  let inter = 0;
  for (const idx of selSet) {
    if (tgtSet.has(idx)) inter++;
  }
  const union = selSet.size + tgtSet.size - inter;
  const iou = union > 0 ? inter / union : 0;
  const recall = inter / tgtSet.size;
  return iou >= 0.35 || (recall >= 0.6 && selSet.size <= Math.max(tgtSet.size * 2.2, tgtSet.size + 6));
}
