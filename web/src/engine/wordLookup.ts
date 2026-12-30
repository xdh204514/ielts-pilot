import { getCachedV8Manifest, loadV8Manifest } from '../db/schema';
import type {
  RootLookupEntry,
  V8RootLookupIndex,
  V8WordUsageIndexPack,
  WordUsageEntry,
} from '../types/v8';
import { APP_VERSION } from './version';

export interface LookupDictEntry {
  p?: string; // IPA phonetic, e.g. "/fəˈtɒɡrəfi/"
  s?: string; // Stressed syllable breakdown, e.g. "pho·TOG·ra·phy"
  pos?: string; // Part of speech, e.g. "n. / v."
  zh: string; // Concise Chinese definitions
  cefr?: string; // CEFR level, e.g. "A1" .. "C2"
  note?: string; // Optional usage / collocation / root tip
}

export interface LookupDictPack {
  version: string;
  entries: Record<string, LookupDictEntry>;
  inflections: Record<string, [string, string]>; // inflected -> [lemma, grammarTag]
}

export interface WordLookupResult {
  queryToken: string;
  headword: string;
  inflectionNote?: string;
  phonetic: string;
  syllables: string;
  pos: string;
  zh: string;
  cefr: string;
  note: string;
  compoundParts?: Array<{ word: string; pos: string; zh: string }>;
  rootInfo?: RootLookupEntry;
  usageInfo?: WordUsageEntry;
}

export interface GlobalWordLookupPayload {
  word: string;
  anchorRect?: {
    top: number;
    left: number;
    right: number;
    bottom: number;
    width: number;
    height: number;
  } | null;
  /** Real context sentence where the user encountered this word (for Word Passport) */
  contextSentence?: string;
  /** Human-readable module/source tag (e.g. '阅读工坊', 'BYOC 个人语料') */
  sourceLabel?: string;
  /** Hide AI sentence-context explanation in unrevealed quiz stems/options to prevent whole-stem translation spoilers */
  forbidContextAi?: boolean;
}

export const WORD_LOOKUP_USED_STORAGE_KEY = 'ielts_word_lookup_used_v9';
export const WORD_LOOKUP_USED_EVENT = 'ielts-word-lookup-used';

let memoryWordLookupUsedFallback = false;

export function hasEverUsedWordLookup(): boolean {
  if (typeof localStorage !== 'undefined' && typeof localStorage.getItem === 'function') {
    try {
      return localStorage.getItem(WORD_LOOKUP_USED_STORAGE_KEY) === '1';
    } catch {
      return memoryWordLookupUsedFallback;
    }
  }
  return memoryWordLookupUsedFallback;
}

export function markWordLookupUsed(): void {
  memoryWordLookupUsedFallback = true;
  if (typeof localStorage !== 'undefined' && typeof localStorage.setItem === 'function') {
    try {
      localStorage.setItem(WORD_LOOKUP_USED_STORAGE_KEY, '1');
    } catch {
      // Retain in-memory fallback if storage is unavailable
    }
  }
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
    try {
      window.dispatchEvent(new CustomEvent(WORD_LOOKUP_USED_EVENT));
    } catch {
      // Ignore environments without CustomEvent support
    }
  }
}

type LookupOpenListener = (payload: GlobalWordLookupPayload) => void;
const listeners = new Set<LookupOpenListener>();

export function subscribeGlobalWordLookup(fn: LookupOpenListener): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/**
 * Extracts the single English sentence containing `word` from a surrounding text block
 * so Word Passport records stay concise, authentic, and spoiler-free.
 */
export function extractSentenceContainingWord(
  blockText: string,
  word: string
): string | undefined {
  const normalized = (blockText || '').replace(/·/g, '').replace(/\s+/g, ' ').trim();
  const cleanWord = sanitizeLookupToken(word);
  if (!normalized || !cleanWord) return undefined;
  const wordCount = normalized.split(/\s+/).length;
  if (wordCount < 3) return undefined;

  const escaped = cleanWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const wordRe = new RegExp(`\\b${escaped}\\b`, 'i');

  const segments = normalized
    .replace(/([.!?。！？])\s+/g, '$1\n')
    .split(/\n+/)
    .map((s) => s.trim())
    .filter((s) => s.split(/\s+/).length >= 3);

  const match =
    segments.find((s) => wordRe.test(s)) ||
    (wordRe.test(normalized) ? normalized : undefined);

  if (!match) return undefined;
  // Exclude masked cloze lines to avoid recording broken blank placeholders
  if (match.includes('________')) return undefined;
  const trimmed = match.length > 220 ? `${match.slice(0, 217).trim()}...` : match;
  return trimmed;
}

export function inferLookupSourceLabelFromContext(
  el?: HTMLElement | null,
  hashOverride?: string
): string {
  let cur: HTMLElement | null = el ?? null;
  while (cur) {
    const explicit = cur.getAttribute('data-lookup-source');
    if (explicit && explicit.trim()) return explicit.trim();
    cur = cur.parentElement;
  }
  const hash =
    hashOverride ?? (typeof window !== 'undefined' ? window.location.hash || '' : '');
  const benchMatch = /\/benchmark\/(general|ielts|cet4|cet6)\/([a-z]+)/i.exec(hash);
  if (benchMatch) {
    const t = benchMatch[1].toLowerCase();
    const s = benchMatch[2].toLowerCase();
    const tZh = t === 'cet4' ? '四级' : t === 'cet6' ? '六级' : t === 'general' ? '综合' : '雅思';
    const sZh =
      s === 'reading'
        ? '阅读'
        : s === 'listening'
          ? '听力'
          : s === 'writing'
            ? '写作'
            : s === 'translation'
              ? '翻译'
              : s === 'speaking'
                ? '口语'
                : '实战';
    return `${tZh}${sZh}`;
  }
  if (hash.includes('/ielts/reading')) return '雅思阅读';
  if (hash.includes('/ielts/listening')) return '雅思听力';
  if (hash.includes('/ielts/writing')) return '雅思写作';
  if (hash.includes('/ielts/speaking')) return '雅思口语';
  if (hash.includes('/foundation/immersion')) return '真实语境输入';
  if (hash.includes('/foundation/clinic') || hash.includes('/clinic/')) return '发音、拼写与语法';
  if (hash.includes('/foundation/vocab')) return '分级词库';
  if (hash.includes('/me/')) return '复习本';
  return '全站查词';
}

export function openGlobalWordLookup(
  rawWord: string,
  rect?: DOMRect | GlobalWordLookupPayload['anchorRect'] | null,
  meta?: { contextSentence?: string; sourceLabel?: string; forbidContextAi?: boolean }
): void {
  const cleaned = sanitizeLookupToken(rawWord);
  if (!cleaned) return;
  const anchorRect = rect
    ? {
        top: rect.top,
        left: rect.left,
        right: rect.right,
        bottom: rect.bottom,
        width: rect.width,
        height: rect.height,
      }
    : null;
  for (const fn of listeners) {
    fn({
      word: cleaned,
      anchorRect,
      contextSentence: meta?.contextSentence,
      sourceLabel: meta?.sourceLabel,
      forbidContextAi: meta?.forbidContextAi,
    });
  }
}

export function sanitizeLookupToken(raw: string): string {
  if (!raw) return '';
  const trimmed = raw
    .trim()
    .replace(/^[“”"‘’'([<{]+|[”"’')\]>.,!?;:/]+$/g, '')
    .replace(/’/g, "'");
  if (!/^[A-Za-z][A-Za-z'-]{0,28}$/.test(trimmed)) return '';
  return trimmed;
}

let cachedDict: LookupDictPack | null = null;
let inflightLoad: Promise<LookupDictPack> | null = null;
let cachedRootIndex: V8RootLookupIndex | null = null;
let inflightRootLoad: Promise<V8RootLookupIndex | null> | null = null;
let rootIndexInjected = false;
let cachedUsageIndex: V8WordUsageIndexPack | null = null;
let cachedUsageMaps: {
  byWord: Map<string, WordUsageEntry>;
  byForm: Map<string, string>;
} | null = null;
let inflightUsageLoad: Promise<V8WordUsageIndexPack | null> | null = null;
let usageIndexInjected = false;

export function isMisspellingLookupEntry(
  entry?: { pos?: string | null; zh?: string | null } | null
): boolean {
  if (!entry) return false;
  return (entry.pos || '').trim() === '错拼提示';
}

async function resolveContentHashedPackUrl(
  relPath: string,
  manifestKey: string
): Promise<string> {
  const baseUrl =
    (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || './';
  const prefix = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
  let manifest = getCachedV8Manifest();
  if (!manifest) {
    manifest = await loadV8Manifest().catch(() => null);
  }
  const contentHash = manifest?.contentVersions?.[manifestKey];
  const ver =
    contentHash ||
    (typeof __APP_VERSION__ !== 'undefined' && __APP_VERSION__
      ? __APP_VERSION__
      : APP_VERSION);
  return `${prefix}${relPath}?v=${encodeURIComponent(ver)}`;
}

function buildUsageMaps(index: V8WordUsageIndexPack): {
  byWord: Map<string, WordUsageEntry>;
  byForm: Map<string, string>;
} {
  const byWord = new Map<string, WordUsageEntry>();
  const byForm = new Map<string, string>();
  for (const rawEntry of index.entries) {
    const key = rawEntry.word.trim().toLowerCase();
    if (!key) continue;
    const entry: WordUsageEntry = rawEntry.source
      ? rawEntry
      : { ...rawEntry, source: index.source };
    byWord.set(key, entry);
    if (entry.forms) {
      for (const f of entry.forms) {
        for (const piece of f.value.split(/[/,;\s]+/)) {
          const cleanForm = sanitizeLookupToken(piece).toLowerCase();
          if (cleanForm && cleanForm !== key && !byForm.has(cleanForm)) {
            byForm.set(cleanForm, key);
          }
        }
      }
    }
  }
  return { byWord, byForm };
}

export function injectLookupDictForTests(pack: LookupDictPack | null): void {
  cachedDict = pack;
  inflightLoad = null;
}

export function injectRootLookupIndexForTests(index: V8RootLookupIndex | null): void {
  cachedRootIndex = index;
  inflightRootLoad = null;
  rootIndexInjected = index !== null;
}

export function injectWordUsageIndexForTests(index: V8WordUsageIndexPack | null): void {
  cachedUsageIndex = index;
  cachedUsageMaps = index ? buildUsageMaps(index) : null;
  inflightUsageLoad = null;
  usageIndexInjected = index !== null;
}

export async function loadRootLookupIndex(): Promise<V8RootLookupIndex | null> {
  if (cachedRootIndex) return cachedRootIndex;
  if (rootIndexInjected) return null;
  if (inflightRootLoad) return inflightRootLoad;
  inflightRootLoad = (async () => {
    const packUrl = await resolveContentHashedPackUrl(
      'packs/v8/root_lookup_index.json',
      'root_lookup_index'
    );
    const res = await fetch(packUrl);
    if (!res.ok) return null;
    const data = (await res.json()) as V8RootLookupIndex;
    if (data && data.families && data.entries) {
      cachedRootIndex = data;
      return data;
    }
    return null;
  })()
    .catch(() => null)
    .finally(() => {
      inflightRootLoad = null;
    });
  return inflightRootLoad;
}

export async function loadWordUsageIndex(): Promise<V8WordUsageIndexPack | null> {
  if (cachedUsageIndex) return cachedUsageIndex;
  if (usageIndexInjected) return null;
  if (inflightUsageLoad) return inflightUsageLoad;
  inflightUsageLoad = (async () => {
    const packUrl = await resolveContentHashedPackUrl(
      'packs/v8/word_usage_index.json',
      'word_usage_index'
    );
    const res = await fetch(packUrl);
    if (!res.ok) return null;
    const data = (await res.json()) as V8WordUsageIndexPack;
    if (data && Array.isArray(data.entries)) {
      cachedUsageIndex = data;
      cachedUsageMaps = buildUsageMaps(data);
      return data;
    }
    return null;
  })()
    .catch(() => null)
    .finally(() => {
      inflightUsageLoad = null;
    });
  return inflightUsageLoad;
}

export function resolveWordUsageSync(
  rawToken: string,
  index: V8WordUsageIndexPack | null,
  dict?: LookupDictPack | null
): WordUsageEntry | undefined {
  if (!index || !rawToken) return undefined;
  const clean = sanitizeLookupToken(rawToken);
  if (!clean) return undefined;
  const lower = clean.toLowerCase();

  const maps =
    index === cachedUsageIndex && cachedUsageMaps ? cachedUsageMaps : buildUsageMaps(index);

  // 1. Direct headword hit
  const direct = maps.byWord.get(lower);
  if (direct) return direct;

  // 2. Direct inflected-form reverse index (e.g. suggested / occurred / equipped / laid)
  const formLemma = maps.byForm.get(lower);
  if (formLemma) {
    const hit = maps.byWord.get(formLemma);
    if (hit) return hit;
  }

  // 3. Dictionary lemma resolution (if lookup_dict is available)
  if (dict) {
    const resolved = resolveWordSync(clean, dict);
    if (resolved) {
      const hit = maps.byWord.get(resolved.headword.toLowerCase());
      if (hit) return hit;
    }
  }

  // 4. UK <-> US alternates
  for (const alt of generateUkUsAlternates(lower)) {
    const hit = maps.byWord.get(alt);
    if (hit) return hit;
    const altFormLemma = maps.byForm.get(alt);
    if (altFormLemma) {
      const formHit = maps.byWord.get(altFormLemma);
      if (formHit) return formHit;
    }
  }

  // 5. Rule-based morphological suffix stripping (handles doubled consonants e.g. occurred -> occur, equipping -> equip)
  for (const [cand] of generateSuffixCandidates(lower)) {
    const hit = maps.byWord.get(cand);
    if (hit) return hit;
    for (const alt of generateUkUsAlternates(cand)) {
      const altHit = maps.byWord.get(alt);
      if (altHit) return altHit;
    }
  }

  return undefined;
}

export function resolveRootInfoSync(
  word: string,
  index: V8RootLookupIndex | null
): RootLookupEntry | undefined {
  if (!index || !word) return undefined;
  const clean = word.trim().toLowerCase();
  const tuple = index.entries[clean];
  if (!tuple) return undefined;
  const [rootId, formula] = tuple;
  const fam = index.families[rootId];
  if (!fam) return undefined;
  const siblings = fam.siblings.filter((s) => s.toLowerCase() !== clean).slice(0, 4);
  return {
    rootId,
    root: fam.root,
    meaningZh: fam.meaningZh,
    formula,
    siblings,
  };
}

export async function lookupRootInfo(word: string): Promise<RootLookupEntry | undefined> {
  const index = await loadRootLookupIndex();
  return resolveRootInfoSync(word, index);
}

export async function loadLookupDictionary(): Promise<LookupDictPack> {
  if (cachedDict) return cachedDict;
  if (inflightLoad) return inflightLoad;
  inflightLoad = (async () => {
    const packUrl = await resolveContentHashedPackUrl('packs/lookup_dict.json', 'lookup_dict');
    const res = await fetch(packUrl);
    if (!res.ok) throw new Error(`词典包加载失败 (${res.status})`);
    const data = (await res.json()) as LookupDictPack;
    cachedDict = data;
    return data;
  })().finally(() => {
    inflightLoad = null;
  });
  return inflightLoad;
}

const CLITIC_SUFFIXES: Array<[string, string]> = [
  ["'s", '所有格 / 缩写'],
  ["s'", '复数所有格'],
  ["n't", '否定缩写'],
  ["'re", '缩写 (+are)'],
  ["'ve", '缩写 (+have)'],
  ["'ll", '缩写 (+will)'],
  ["'d", '缩写 (+would/had)'],
  ["'m", '缩写 (+am)'],
];

function generateUkUsAlternates(word: string): string[] {
  const alts: string[] = [];
  const push = (w: string) => {
    if (w && w !== word && !alts.includes(w)) alts.push(w);
  };
  if (word.endsWith('ise')) push(word.slice(0, -3) + 'ize');
  if (word.endsWith('ize')) push(word.slice(0, -3) + 'ise');
  if (word.endsWith('isation')) push(word.slice(0, -7) + 'ization');
  if (word.endsWith('ization')) push(word.slice(0, -7) + 'isation');
  if (word.endsWith('our') && word.length > 4) push(word.slice(0, -3) + 'or');
  if (word.endsWith('or') && word.length > 4) push(word.slice(0, -2) + 'our');
  if (word.endsWith('re') && word.length > 4) push(word.slice(0, -2) + 'er');
  if (word.endsWith('ogue')) push(word.slice(0, -4) + 'og');
  if (word.endsWith('amme')) push(word.slice(0, -4) + 'am');
  return alts;
}

function generateSuffixCandidates(word: string): Array<[string, string]> {
  const out: Array<[string, string]> = [];
  const add = (cand: string, note: string) => {
    if (cand.length >= 2 && !out.some((x) => x[0] === cand)) {
      out.push([cand, note]);
    }
  };

  // Clitics
  for (const [suf, label] of CLITIC_SUFFIXES) {
    if (word.endsWith(suf) && word.length > suf.length + 1) {
      add(word.slice(0, -suf.length), label);
    }
  }

  // Plurals / 3rd singular
  if (word.endsWith('ies') && word.length > 4) {
    add(word.slice(0, -3) + 'y', '复数 / 第三人称单数');
  }
  if (word.endsWith('ves') && word.length > 4) {
    add(word.slice(0, -3) + 'f', '名词复数');
    add(word.slice(0, -3) + 'fe', '名词复数');
  }
  if (word.endsWith('es') && word.length > 3) {
    add(word.slice(0, -2), '复数 / 第三人称单数');
    add(word.slice(0, -1), '复数 / 第三人称单数');
  } else if (word.endsWith('s') && !word.endsWith('ss') && word.length > 2) {
    add(word.slice(0, -1), '复数 / 第三人称单数');
  }

  // Past / participle (-ed)
  if (word.endsWith('ied') && word.length > 4) {
    add(word.slice(0, -3) + 'y', '过去式 / 过去分词');
  } else if (word.endsWith('ed') && word.length > 3) {
    const stem = word.slice(0, -2);
    add(stem, '过去式 / 过去分词');
    add(stem + 'e', '过去式 / 过去分词');
    if (stem.length >= 3 && stem[stem.length - 1] === stem[stem.length - 2]) {
      add(stem.slice(0, -1), '过去式 / 过去分词');
    }
  }

  // Present participle / gerund (-ing)
  if (word.endsWith('ing') && word.length > 4) {
    const stem = word.slice(0, -3);
    add(stem, '现在分词 / 动名词');
    add(stem + 'e', '现在分词 / 动名词');
    if (stem.length >= 3 && stem[stem.length - 1] === stem[stem.length - 2]) {
      add(stem.slice(0, -1), '现在分词 / 动名词');
    }
  }

  // Comparatives & adverbs
  if (word.endsWith('ier') && word.length > 4) add(word.slice(0, -3) + 'y', '比较级');
  if (word.endsWith('iest') && word.length > 5) add(word.slice(0, -4) + 'y', '最高级');
  if (word.endsWith('er') && word.length > 4) {
    const stem = word.slice(0, -2);
    add(stem, '比较级 / 派生词');
    add(stem + 'e', '比较级 / 派生词');
    if (stem.length >= 3 && stem[stem.length - 1] === stem[stem.length - 2]) {
      add(stem.slice(0, -1), '比较级');
    }
  }
  if (word.endsWith('est') && word.length > 5) {
    const stem = word.slice(0, -3);
    add(stem, '最高级');
    add(stem + 'e', '最高级');
  }
  if (word.endsWith('ily') && word.length > 4) {
    add(word.slice(0, -3) + 'y', '副词派生 (-ly)');
  } else if (word.endsWith('ly') && word.length > 4) {
    add(word.slice(0, -2), '副词派生 (-ly)');
  }

  return out;
}

function toResult(
  queryToken: string,
  headword: string,
  entry: LookupDictEntry,
  inflectionNote?: string
): WordLookupResult {
  return {
    queryToken,
    headword,
    inflectionNote,
    phonetic: entry.p || '',
    syllables: entry.s || headword,
    pos: entry.pos || '',
    zh: entry.zh,
    cefr: entry.cefr || '',
    note: entry.note || '',
  };
}

export function resolveWordSync(
  rawToken: string,
  dict: LookupDictPack
): WordLookupResult | null {
  const clean = sanitizeLookupToken(rawToken);
  if (!clean) return null;
  const lower = clean.toLowerCase();

  // 1. Direct exact headword match
  if (dict.entries[lower]) {
    return toResult(clean, lower, dict.entries[lower]);
  }

  // 2. Explicit irregular / precomputed inflection table
  const inf = dict.inflections[lower];
  if (inf && dict.entries[inf[0]]) {
    return toResult(
      clean,
      inf[0],
      dict.entries[inf[0]],
      inf[0] !== lower ? inf[1] : undefined
    );
  }

  // 3. UK <-> US spelling alternates
  for (const alt of generateUkUsAlternates(lower)) {
    if (dict.entries[alt]) {
      return toResult(clean, alt, dict.entries[alt], '英美拼写同源');
    }
    const altInf = dict.inflections[alt];
    if (altInf && dict.entries[altInf[0]]) {
      return toResult(clean, altInf[0], dict.entries[altInf[0]], altInf[1]);
    }
  }

  // 4. Rule-based morphological suffix stripping (plus UK/US alternates on stripped stem)
  for (const [cand, note] of generateSuffixCandidates(lower)) {
    if (dict.entries[cand]) {
      return toResult(clean, cand, dict.entries[cand], note);
    }
    for (const alt of generateUkUsAlternates(cand)) {
      if (dict.entries[alt]) {
        return toResult(clean, alt, dict.entries[alt], note);
      }
    }
  }

  // 5. Hyphenated compound decomposition (e.g. "wind-borne" -> "wind" + "borne")
  if (lower.includes('-')) {
    const parts = lower.split('-').filter(Boolean);
    const resolvedParts: Array<{ word: string; pos: string; zh: string }> = [];
    for (const p of parts) {
      const sub = resolveWordSync(p, dict);
      if (sub) {
        resolvedParts.push({ word: sub.headword, pos: sub.pos, zh: sub.zh });
      }
    }
    if (resolvedParts.length >= 1) {
      return {
        queryToken: clean,
        headword: lower,
        inflectionNote: '复合构词拆解',
        phonetic: '',
        syllables: parts.join(' · '),
        pos: '复合词',
        zh: resolvedParts.map((r) => `${r.word}（${r.zh.split(/[；;，,]/)[0]}）`).join(' + '),
        cefr: '',
        note: '连字符复合词：可按前后词素组合理解整体含义',
        compoundParts: resolvedParts,
      };
    }
  }

  return null;
}

export async function lookupEnglishWord(rawToken: string): Promise<WordLookupResult | null> {
  const clean = sanitizeLookupToken(rawToken);
  if (!clean) return null;
  const [dict, rootIndex, usageIndex] = await Promise.all([
    loadLookupDictionary(),
    loadRootLookupIndex(),
    loadWordUsageIndex(),
  ]);
  const res = resolveWordSync(clean, dict);
  if (!res) return null;
  const rootInfo =
    resolveRootInfoSync(res.headword, rootIndex) || resolveRootInfoSync(clean, rootIndex);
  const usageInfo =
    resolveWordUsageSync(res.headword, usageIndex, dict) ||
    resolveWordUsageSync(clean, usageIndex, dict);
  const mergedSyllables =
    usageInfo?.syllables && (!res.syllables || res.syllables === res.headword || !/[A-Z]/.test(res.syllables))
      ? usageInfo.syllables
      : res.syllables;
  const mergedCefr = res.cefr || usageInfo?.cefr || '';
  return {
    ...res,
    syllables: mergedSyllables,
    cefr: mergedCefr,
    ...(rootInfo ? { rootInfo } : {}),
    ...(usageInfo ? { usageInfo } : {}),
  };
}

/**
 * Looks up stressed syllable breakdown (e.g. `a·BAN·don`, `ac·CU·rate·ly`) from the cached
 * offline dictionary (`lookup_dict.json`). Returns `null` for monosyllables or unknown tokens.
 */
export async function lookupWordSyllables(rawToken: string): Promise<string | null> {
  const clean = sanitizeLookupToken(rawToken);
  if (!clean || /\s/.test(clean)) return null;
  try {
    const dict = await loadLookupDictionary();
    const res = resolveWordSync(clean, dict);
    if (res?.syllables && res.syllables.includes('·')) {
      return res.syllables;
    }
  } catch {
    // Non-critical scaffold fallback
  }
  return null;
}
