import type { WritingDictoglossBlank, WritingModelParagraph } from '../types/pack';
import type { RootLookupEntry, V8RootLookupIndex } from '../types/v8';
import {
  resolveRootInfoSync,
  resolveWordSync,
  sanitizeLookupToken,
  type LookupDictPack,
} from './wordLookup';

export const MAX_BYOC_CHUNK_CHARS = 24_000;

const COMMON_STOPWORDS = new Set<string>([
  'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'i', 'it', 'for', 'not', 'on', 'with',
  'he', 'as', 'you', 'do', 'at', 'this', 'but', 'his', 'by', 'from', 'they', 'we', 'say', 'her',
  'she', 'or', 'an', 'will', 'my', 'one', 'all', 'would', 'there', 'their', 'what', 'so', 'up',
  'out', 'if', 'about', 'who', 'get', 'which', 'go', 'me', 'when', 'make', 'can', 'like', 'time',
  'no', 'just', 'him', 'know', 'take', 'into', 'year', 'your', 'good', 'some', 'could', 'them',
  'see', 'other', 'than', 'then', 'now', 'look', 'only', 'come', 'its', 'over', 'think', 'also',
  'back', 'after', 'use', 'two', 'how', 'our', 'work', 'first', 'well', 'way', 'even', 'new',
  'want', 'because', 'any', 'these', 'give', 'day', 'most', 'us', 'are', 'was', 'were', 'been',
  'has', 'had', 'did', 'does', 'more', 'very', 'much', 'many', 'such', 'each', 'both', 'few',
  'may', 'might', 'must', 'shall', 'should', 'here', 'where', 'why', 'while', 'still', 'those',
  'between', 'through', 'during', 'before', 'under', 'around', 'without', 'within', 'along',
]);

const CLAUSE_MARKERS = new Set<string>([
  'which', 'although', 'though', 'whereas', 'while', 'because', 'since', 'unless', 'however',
  'nevertheless', 'furthermore', 'moreover', 'therefore', 'consequently', 'despite', 'whether',
  'whereby', 'wherein', 'notwithstanding', 'provided', 'assuming', 'whose', 'whom', 'that',
]);

const COHESION_MARKERS = new Set<string>([
  'however', 'whereas', 'although', 'nevertheless', 'furthermore', 'moreover', 'therefore',
  'consequently', 'meanwhile', 'despite', 'instead', 'otherwise', 'nonetheless', 'subsequently',
  'accordingly', 'specifically', 'particularly', 'conversely', 'ultimately', 'significantly',
]);

export interface ByocWordItem {
  headword: string;
  surface: string;
  count: number;
  cefr: string;
  pos: string;
  zh: string;
  phonetic: string;
  status: 'known' | 'enrolled' | 'unknown';
  rootInfo?: RootLookupEntry;
  sampleSentence: string;
}

export interface ByocSentence {
  id: string;
  index: number;
  text: string;
  wordCount: number;
  isLongSentence: boolean;
  clauseMarkers: string[];
  unknownHeadwords: string[];
  rootHeadwords: string[];
}

export interface ByocCorpusAnalysis {
  cleanedText: string;
  chunkIndex: number;
  totalChunks: number;
  wasSubtitleCleaned: boolean;
  totalWords: number;
  uniqueWords: number;
  sentenceCount: number;
  longSentenceCount: number;
  unknownWords: ByocWordItem[];
  rootWords: ByocWordItem[];
  allAnalyzedWords: ByocWordItem[];
  sentences: ByocSentence[];
  estimatedCoveragePct: number;
}

/**
 * Strips SRT / WebVTT subtitle headers, sequence numbers, and timestamp lines so
 * learners can paste raw podcast / YouTube / movie transcripts directly.
 */
export function cleanByocRawText(raw: string): { text: string; wasSubtitleCleaned: boolean } {
  const normalized = (raw || '').replace(/\r\n?/g, '\n');
  const subtitleTsRe = /^\d{1,2}:\d{2}(?::\d{2})?[.,]\d{3}\s*-->\s*\d{1,2}:\d{2}(?::\d{2})?[.,]\d{3}.*$/;
  const lines = normalized.split('\n');
  let strippedCount = 0;
  const kept: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      kept.push('');
      continue;
    }
    if (/^WEBVTT/i.test(trimmed) || subtitleTsRe.test(trimmed)) {
      strippedCount++;
      continue;
    }
    if (/^\d{1,5}$/.test(trimmed) && strippedCount > 0) {
      strippedCount++;
      continue;
    }
    // Strip inline HTML subtitle tags like <i>...</i> or <font ...>
    const withoutTags = trimmed.replace(/<\/?(?:i|b|u|font|c)[^>]*>/gi, '').trim();
    if (withoutTags !== trimmed) strippedCount++;
    if (withoutTags) kept.push(withoutTags);
  }

  const joined = kept
    .join(strippedCount >= 2 ? ' ' : '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  return { text: joined, wasSubtitleCleaned: strippedCount >= 2 };
}

/**
 * Splits oversized pasted documents into bounded character chunks along paragraph/sentence boundaries
 * to guarantee instant, jank-free local analysis even on 10,000+ word articles.
 */
export function sliceByocChunks(text: string, maxChars: number = MAX_BYOC_CHUNK_CHARS): string[] {
  if (!text) return [''];
  if (text.length <= maxChars) return [text];

  const chunks: string[] = [];
  let cursor = 0;
  while (cursor < text.length) {
    let end = Math.min(text.length, cursor + maxChars);
    if (end < text.length) {
      const breakIdx = Math.max(
        text.lastIndexOf('\n\n', end),
        text.lastIndexOf('. ', end),
        text.lastIndexOf('! ', end),
        text.lastIndexOf('? ', end)
      );
      if (breakIdx > cursor + Math.floor(maxChars * 0.5)) {
        end = breakIdx + 1;
      }
    }
    chunks.push(text.slice(cursor, end).trim());
    cursor = end;
    while (cursor < text.length && /\s/.test(text[cursor])) cursor++;
  }
  return chunks.filter(Boolean);
}

const WORD_TOKEN_RE = /[A-Za-z][A-Za-z'’-]{1,28}/g;

function splitByocSentences(text: string): string[] {
  const rawParas = text
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const out: string[] = [];
  for (const para of rawParas) {
    const segs = para
      .split(/(?<=[.!?])\s+(?=[A-Z"“‘(0-9])/)
      .map((s) => s.trim())
      .filter(Boolean);
    for (const seg of segs) {
      if (seg.length >= 4) out.push(seg);
    }
  }
  return out;
}

const CEFR_RANK: Record<string, number> = {
  C2: 6,
  C1: 5,
  B2: 4,
  B1: 3,
  A2: 2,
  A1: 1,
};

export function analyzeByocCorpus(params: {
  rawText: string;
  dict: LookupDictPack | null;
  rootIndex: V8RootLookupIndex | null;
  knownWords: ReadonlySet<string>;
  enrolledWords: ReadonlySet<string>;
  chunkIndex?: number;
  maxChunkChars?: number;
}): ByocCorpusAnalysis {
  const { text: fullCleaned, wasSubtitleCleaned } = cleanByocRawText(params.rawText);
  const chunks = sliceByocChunks(fullCleaned, params.maxChunkChars ?? MAX_BYOC_CHUNK_CHARS);
  const safeChunkIdx = Math.max(0, Math.min(chunks.length - 1, params.chunkIndex ?? 0));
  const activeText = chunks[safeChunkIdx] || '';

  const rawSentences = splitByocSentences(activeText);
  const wordMap = new Map<string, ByocWordItem>();
  const sentences: ByocSentence[] = [];
  let totalWords = 0;
  let coveredWordOccurrences = 0;

  for (let sIdx = 0; sIdx < rawSentences.length; sIdx++) {
    const sText = rawSentences[sIdx];
    const matches = sText.match(WORD_TOKEN_RE) || [];
    const wc = matches.length;
    totalWords += wc;

    const clauseHits: string[] = [];
    const unknownSet = new Set<string>();
    const rootSet = new Set<string>();

    for (const rawTok of matches) {
      const clean = sanitizeLookupToken(rawTok);
      if (!clean || clean.length < 2) continue;
      const lower = clean.toLowerCase();

      if (CLAUSE_MARKERS.has(lower) && !clauseHits.includes(lower)) {
        clauseHits.push(lower);
      }

      if (COMMON_STOPWORDS.has(lower) || lower.length < 3) {
        coveredWordOccurrences++;
        continue;
      }

      const resolved = params.dict ? resolveWordSync(clean, params.dict) : null;
      const headword = (resolved?.headword || lower).toLowerCase();
      const rootInfo =
        resolveRootInfoSync(headword, params.rootIndex) ||
        resolveRootInfoSync(lower, params.rootIndex);

      const cefr = resolved?.cefr || '';
      const isKnown =
        params.knownWords.has(headword) ||
        params.knownWords.has(lower) ||
        cefr === 'A1' ||
        (cefr === 'A2' && !params.enrolledWords.has(headword));
      const isEnrolled =
        params.enrolledWords.has(headword) || params.enrolledWords.has(lower);

      const status: ByocWordItem['status'] = isEnrolled
        ? 'enrolled'
        : isKnown
          ? 'known'
          : 'unknown';

      if (status !== 'unknown') {
        coveredWordOccurrences++;
      } else {
        unknownSet.add(headword);
      }

      if (rootInfo) {
        rootSet.add(headword);
      }

      const existing = wordMap.get(headword);
      if (existing) {
        existing.count += 1;
      } else {
        wordMap.set(headword, {
          headword,
          surface: clean,
          count: 1,
          cefr,
          pos: resolved?.pos || '',
          zh: resolved?.zh || '未收录本地核心词典（可点选查词或结合上下文理解）',
          phonetic: resolved?.phonetic || '',
          status,
          rootInfo,
          sampleSentence: sText.length > 220 ? `${sText.slice(0, 217).trim()}...` : sText,
        });
      }
    }

    const isLongSentence = wc >= 22 || (wc >= 16 && clauseHits.length >= 2);
    sentences.push({
      id: `byoc_s_${safeChunkIdx}_${sIdx}`,
      index: sIdx,
      text: sText,
      wordCount: wc,
      isLongSentence,
      clauseMarkers: clauseHits,
      unknownHeadwords: Array.from(unknownSet),
      rootHeadwords: Array.from(rootSet),
    });
  }

  const allAnalyzedWords = Array.from(wordMap.values()).sort((a, b) => {
    const ra = CEFR_RANK[a.cefr] || 0;
    const rb = CEFR_RANK[b.cefr] || 0;
    if (rb !== ra) return rb - ra;
    if (b.count !== a.count) return b.count - a.count;
    return a.headword.localeCompare(b.headword);
  });

  const unknownWords = allAnalyzedWords.filter((w) => w.status === 'unknown');
  const rootWords = allAnalyzedWords.filter((w) => Boolean(w.rootInfo));
  const estimatedCoveragePct =
    totalWords > 0 ? Math.min(100, Math.round((coveredWordOccurrences / totalWords) * 100)) : 100;

  return {
    cleanedText: activeText,
    chunkIndex: safeChunkIdx,
    totalChunks: chunks.length,
    wasSubtitleCleaned,
    totalWords,
    uniqueWords: allAnalyzedWords.length,
    sentenceCount: sentences.length,
    longSentenceCount: sentences.filter((s) => s.isLongSentence).length,
    unknownWords,
    rootWords,
    allAnalyzedWords,
    sentences,
    estimatedCoveragePct,
  };
}

/**
 * Generates a pure local Dictogloss cloze exercise (`WritingModelParagraph`) from selected
 * BYOC sentences so learners can practise active reconstruction using `evaluateDictoglossSubmission`.
 */
export function buildByocDictoglossParagraph(params: {
  sentences: readonly ByocSentence[];
  dict: LookupDictPack | null;
  maxBlanks?: number;
}): WritingModelParagraph | null {
  const chosen = params.sentences.filter((s) => s.wordCount >= 5).slice(0, 5);
  if (chosen.length === 0) return null;

  const fullText = chosen.map((s) => s.text.trim()).join(' ');
  const maxBlanks = Math.max(2, Math.min(8, params.maxBlanks ?? 6));

  interface TokenMatch {
    start: number;
    end: number;
    raw: string;
    lower: string;
    score: number;
    kind: WritingDictoglossBlank['kind'];
    zh: string;
  }

  const candidates: TokenMatch[] = [];
  const re = /\b([A-Za-z][A-Za-z'-]{3,24})\b/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(fullText)) !== null) {
    const raw = m[1];
    const lower = raw.toLowerCase();
    if (COMMON_STOPWORDS.has(lower)) continue;
    const resolved = params.dict ? resolveWordSync(raw, params.dict) : null;
    const cefr = resolved?.cefr || '';
    const isCohesion = COHESION_MARKERS.has(lower);
    const cefrScore = CEFR_RANK[cefr] || 2;
    const score = (isCohesion ? 10 : 0) + cefrScore * 2 + Math.min(4, Math.floor(raw.length / 3));
    candidates.push({
      start: m.index,
      end: m.index + raw.length,
      raw,
      lower,
      score,
      kind: isCohesion ? 'cohesion' : 'collocation',
      zh: resolved?.zh ? resolved.zh.split(/[；;]/)[0] : '语境核心词',
    });
  }

  if (candidates.length === 0) return null;

  // Pick top-scoring non-overlapping, deduplicated words spaced apart
  const ranked = [...candidates].sort((a, b) => b.score - a.score || a.start - b.start);
  const picked: TokenMatch[] = [];
  const usedLower = new Set<string>();

  for (const cand of ranked) {
    if (picked.length >= maxBlanks) break;
    if (usedLower.has(cand.lower)) continue;
    const tooClose = picked.some((p) => Math.abs(p.start - cand.start) < 16);
    if (tooClose) continue;
    picked.push(cand);
    usedLower.add(cand.lower);
  }

  if (picked.length === 0) {
    picked.push(ranked[0]);
  }

  picked.sort((a, b) => a.start - b.start);

  const blanks: WritingDictoglossBlank[] = picked.map((p) => ({
    start: p.start,
    end: p.end,
    answer: p.raw,
    kind: p.kind,
    zh: p.zh,
  }));

  return {
    paraId: `byoc_dg_${Date.now()}`,
    role: 'body1',
    text: fullText,
    zhSummary: `BYOC 个人语料原文挖空复原（${chosen.length} 句，${blanks.length} 空）`,
    blanks,
  };
}
