import type { CefrLevelNum } from '../types/curriculum';
import type { WritingDictoglossBlank, WritingModelParagraph } from '../types/pack';
import type {
  ImmersionCefr,
  ImmersionCue,
  RootLookupEntry,
  TargetLevelV8,
  V8RootLookupIndex,
} from '../types/v8';
import {
  isMisspellingLookupEntry,
  resolveRootInfoSync,
  resolveWordSync,
  sanitizeLookupToken,
  type LookupDictPack,
} from './wordLookup';

export const MAX_BYOC_CHUNK_CHARS = 24_000;
export const BYOC_OOV_PLACEHOLDER_ZH = '（暂未命中离线词典，请先补充释义后再加入复习本）';

const OOV_PLACEHOLDER_RE =
  /暂未命中离线词典|未收录本地核心词典|未收录在?本地|暂无释义|^语境核心词$|^oov$/i;

export function isByocPlaceholderDefinition(
  zh?: string | null,
  headword?: string | null
): boolean {
  const clean = (zh || '').trim();
  if (!clean) return true;
  if (OOV_PLACEHOLDER_RE.test(clean)) return true;
  const stripped = clean.replace(/^[\s()（）[\]【】.,;:'"-]+|[\s()（）[\]【】.,;:'"-]+$/g, '');
  if (!stripped) return true;
  if (headword && stripped.toLowerCase() === headword.trim().toLowerCase()) {
    return true;
  }
  return false;
}

export function canEnrollByocWordToFsrs(params: {
  headword: string;
  zh?: string | null;
  customZh?: string | null;
  pos?: string | null;
}): { ok: boolean; effectiveZh: string; reason?: string } {
  if (isMisspellingLookupEntry({ pos: params.pos })) {
    return {
      ok: false,
      effectiveZh: '',
      reason: '常见错拼提示词条不能加入复习本',
    };
  }
  const customClean = (params.customZh || '').trim();
  if (customClean && !isByocPlaceholderDefinition(customClean, params.headword)) {
    return { ok: true, effectiveZh: customClean };
  }
  const baseClean = (params.zh || '').trim();
  if (baseClean && !isByocPlaceholderDefinition(baseClean, params.headword)) {
    return { ok: true, effectiveZh: baseClean };
  }
  return {
    ok: false,
    effectiveZh: '',
    reason: '未收录词缺少真实释义，请先补充中文释义后再加入复习本',
  };
}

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
  isOov?: boolean;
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
      .replace(/([.!?])\s+(?=[A-Z"“‘(0-9])/g, '$1\n')
      .split('\n')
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
  'B2+': 4,
  B2: 4,
  B1: 3,
  A2: 2,
  A1: 1,
};

export function normalizeCefrLevel(raw?: string): string {
  const clean = (raw || '').trim().toUpperCase();
  if (clean === 'B2+') return 'B2';
  return clean;
}

/**
 * Maps CAT 4D vocab dimension level (`CefrLevelNum`: 0..4) to the learner's default
 * known-word CEFR baseline for i+1 lexical coverage calculation.
 * - undefined / 1 -> 'A2'
 * - 0 -> 'A1'
 * - 2 -> 'B1'
 * - 3 -> 'B2'
 * - 4 -> 'C1'
 */
export function vocabDimLevelToBaselineCefr(
  vocabLevel?: CefrLevelNum | number | null
): 'A1' | 'A2' | 'B1' | 'B2' | 'C1' {
  if (typeof vocabLevel !== 'number' || !Number.isFinite(vocabLevel)) return 'A2';
  if (vocabLevel <= 0) return 'A1';
  if (vocabLevel === 1) return 'A2';
  if (vocabLevel === 2) return 'B1';
  if (vocabLevel === 3) return 'B2';
  return 'C1';
}

export function analyzeByocCorpus(params: {
  rawText: string;
  dict: LookupDictPack | null;
  rootIndex: V8RootLookupIndex | null;
  knownWords: ReadonlySet<string>;
  enrolledWords: ReadonlySet<string>;
  baselineCefr?: string;
  chunkIndex?: number;
  maxChunkChars?: number;
}): ByocCorpusAnalysis {
  const baselineRank = CEFR_RANK[normalizeCefrLevel(params.baselineCefr || 'A2')] ?? 2;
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

      const cefr = normalizeCefrLevel(resolved?.cefr);
      const wordRank = CEFR_RANK[cefr] || 0;
      const isEnrolled =
        params.enrolledWords.has(headword) || params.enrolledWords.has(lower);
      const isKnown =
        params.knownWords.has(headword) ||
        params.knownWords.has(lower) ||
        wordRank === 1 ||
        (wordRank > 1 && wordRank <= baselineRank && !isEnrolled);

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
      const isOovWord = !resolved || isMisspellingLookupEntry(resolved);
      if (existing) {
        existing.count += 1;
      } else {
        wordMap.set(headword, {
          headword,
          surface: clean,
          count: 1,
          cefr,
          pos: isMisspellingLookupEntry(resolved) ? '' : resolved?.pos || '',
          zh:
            resolved && !isMisspellingLookupEntry(resolved) && resolved.zh?.trim()
              ? resolved.zh
              : BYOC_OOV_PLACEHOLDER_ZH,
          phonetic: resolved?.phonetic || '',
          isOov: isOovWord,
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

export type CoverageBandId = 'i_plus_1' | 'fluency' | 'challenge';

export interface CoverageClassification {
  coveragePct: number;
  band: CoverageBandId;
  shortLabel: string;
  badgeText: string;
  tone: 'emerald' | 'slate' | 'amber';
}

/**
 * Classifies lexical coverage percentage into the 3 comprehensible-input tiers:
 * - 92%–97%: optimal i+1 intensive reading zone (emerald)
 * - >=98%: high-familiarity fluency / blind-listening zone (slate/blue)
 * - <92%: high unknown-word density challenge zone (amber)
 */
export function classifyCoverageBand(coveragePct: number): CoverageClassification {
  const pct = Math.max(0, Math.min(100, Math.round(coveragePct)));
  if (pct >= 98) {
    return {
      coveragePct: pct,
      band: 'fluency',
      shortLabel: '适合盲听流利度',
      badgeText: `${pct}% 熟悉 · 适合盲听流利度`,
      tone: 'slate',
    };
  }
  if (pct >= 92) {
    return {
      coveragePct: pct,
      band: 'i_plus_1',
      shortLabel: '最佳精读区 (i+1)',
      badgeText: `${pct}% 熟悉 · 最佳精读区 (i+1)`,
      tone: 'emerald',
    };
  }
  return {
    coveragePct: pct,
    band: 'challenge',
    shortLabel: '生词较多，挑战级',
    badgeText: `${pct}% 熟悉 · 生词较多，挑战级`,
    tone: 'amber',
  };
}

/**
 * Maps learner target level (`profile.targetLevel`) to recommended CEFR tiers in the immersion shelf.
 */
export function getRecommendedCefrsForTargetLevel(
  targetLevel?: TargetLevelV8 | string
): ReadonlyArray<ImmersionCefr> {
  if (targetLevel === 'rehab_55') return ['A2', 'B1'];
  if (targetLevel === 'mastery_75_plus') return ['B2', 'C1'];
  return ['B1', 'B2'];
}

/**
 * Lightweight lexical coverage evaluator reusing `analyzeByocCorpus` for immersion library cards.
 */
export function evaluateImmersionCoverage(params: {
  text: string;
  dict: LookupDictPack | null;
  knownWords: ReadonlySet<string>;
  enrolledWords: ReadonlySet<string>;
  baselineCefr?: string;
}): CoverageClassification & { unknownCount: number; totalWords: number } {
  const res = analyzeByocCorpus({
    rawText: params.text,
    dict: params.dict,
    rootIndex: null,
    knownWords: params.knownWords,
    enrolledWords: params.enrolledWords,
    baselineCefr: params.baselineCefr,
  });
  return {
    ...classifyCoverageBand(res.estimatedCoveragePct),
    unknownCount: res.unknownWords.length,
    totalWords: res.totalWords,
  };
}

function parseSubtitleTimestampSec(raw: string): number | null {
  const clean = (raw || '').trim().replace(',', '.');
  const m = clean.match(/^(?:(\d{1,2}):)?(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?$/);
  if (!m) return null;
  const hrs = m[1] ? Number(m[1]) : 0;
  const mins = Number(m[2]);
  const secs = Number(m[3]);
  const msStr = (m[4] || '0').padEnd(3, '0').slice(0, 3);
  const ms = Number(msStr);
  if (!Number.isFinite(hrs) || !Number.isFinite(mins) || !Number.isFinite(secs) || !Number.isFinite(ms)) {
    return null;
  }
  if (mins >= 60 || secs >= 60) return null;
  return Math.round((hrs * 3600 + mins * 60 + secs + ms / 1000) * 1000) / 1000;
}

/**
 * Pure WebVTT / SRT cue parser for local audio + subtitle synced playback.
 * Leaves `cleanByocRawText` untouched for plain-text corpus mode.
 */
export function parseSubtitleCues(raw: string): ImmersionCue[] {
  const normalized = (raw || '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').trim();
  if (!normalized) return [];

  const blocks = normalized.split(/\n{2,}/);
  const tsLineRe =
    /^((?:\d{1,2}:)?\d{1,2}:\d{2}[.,]\d{1,3})\s*-->\s*((?:\d{1,2}:)?\d{1,2}:\d{2}[.,]\d{1,3})(?:\s+.*)?$/;

  const parsed: Array<{ startSec: number; endSec: number; text: string }> = [];

  for (const block of blocks) {
    const lines = block
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 0);
    if (lines.length === 0) continue;

    // Skip WebVTT header / NOTE / STYLE / REGION metadata blocks
    const first = lines[0];
    if (/^(?:WEBVTT|NOTE\b|STYLE\b|REGION\b)/i.test(first)) {
      continue;
    }

    let tsIdx = -1;
    let tsMatch: RegExpMatchArray | null = null;
    for (let i = 0; i < Math.min(2, lines.length); i++) {
      const m = lines[i].match(tsLineRe);
      if (m) {
        tsIdx = i;
        tsMatch = m;
        break;
      }
    }
    if (tsIdx < 0 || !tsMatch) continue;

    const startSec = parseSubtitleTimestampSec(tsMatch[1]);
    const endSec = parseSubtitleTimestampSec(tsMatch[2]);
    if (startSec === null || endSec === null || endSec <= startSec) continue;

    const textLines = lines
      .slice(tsIdx + 1)
      .map((line) =>
        line
          .replace(/<\d{1,2}:\d{2}(?::\d{2})?[.,]\d{3}>/g, '')
          .replace(/<\/?(?:i|b|u|font|c|v|lang|ruby|rt)[^>]*>/gi, '')
          .replace(/\{\\[^}]+\}/g, '')
          .trim()
      )
      .filter(Boolean);

    const cueText = textLines.join(' ').replace(/\s+/g, ' ').trim();
    if (!cueText) continue;

    parsed.push({ startSec, endSec, text: cueText });
  }

  parsed.sort((a, b) => a.startSec - b.startSec || a.endSec - b.endSec);
  return parsed.map((c, idx) => ({
    idx,
    startSec: c.startSec,
    endSec: c.endSec,
    text: c.text,
  }));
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
    const cefr = normalizeCefrLevel(resolved?.cefr);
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
    zhSummary: `个人文章原文挖空复原（${chosen.length} 句，${blanks.length} 空）`,
    blanks,
  };
}
