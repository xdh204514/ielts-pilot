import { db, evaluateStar3, recordPracticeActivity } from '../db/db';
import type { HarperGrammarHint } from './harperBrowser';
import {
  ACADEMIC_CONNECTORS,
  countWritingWords,
  runLocalWritingCheck,
  type WritingCheckReport,
} from './writingCheck';
import type {
  AiEssayReview,
  RevisionIssueTag,
  WritingDraftRecord,
  WritingSentenceRevision,
} from '../types/pack';

export interface SplitSentenceSpan {
  sentenceIndex: number;
  paragraphIndex: number;
  text: string;
  start: number;
  end: number;
}

export interface RevisionCandidateItem {
  sentenceIndex: number;
  before: string;
  after: string;
  issueTags: RevisionIssueTag[];
  issueMessages: string[];
  targetRepeatedWords: string[];
  keptOriginal: boolean;
  keepReason: string;
  checkedOnce: boolean;
  resolved: boolean;
}

export interface WordDiffSegment {
  type: 'eq' | 'removed' | 'added';
  text: string;
}

const SEVERITY_WEIGHT: Record<RevisionIssueTag, number> = {
  grammar: 400,
  repetition: 300,
  missing_cohesion: 200,
  overlong_sentence: 100,
};

export const REVISION_ISSUE_LABELS: Record<RevisionIssueTag, string> = {
  grammar: '语法与书写错误',
  repetition: '重复用词',
  missing_cohesion: '缺少衔接手段',
  overlong_sentence: '句子过长',
};

const COHESIVE_REFERENCE_RE =
  /\b(this|these|those|such|the former|the latter|doing so|in doing so)\b/i;

export function splitEssayIntoSentences(rawText: string): SplitSentenceSpan[] {
  const spans: SplitSentenceSpan[] = [];
  if (!rawText.trim()) return spans;

  let paragraphIndex = 0;
  let cursor = 0;
  const n = rawText.length;

  while (cursor < n) {
    // Skip leading whitespace / newlines while counting paragraph breaks
    let newlineCount = 0;
    while (cursor < n && /\s/.test(rawText[cursor])) {
      if (rawText[cursor] === '\n') newlineCount += 1;
      cursor += 1;
    }
    if (newlineCount >= 1 && spans.length > 0) {
      paragraphIndex += 1;
    }
    if (cursor >= n) break;

    const sentStart = cursor;
    let sentEnd = n;
    for (let i = cursor; i < n; i++) {
      const ch = rawText[i];
      if (ch === '\n') {
        sentEnd = i;
        break;
      }
      if (ch === '.' || ch === '?' || ch === '!') {
        const prev = i > 0 ? rawText[i - 1] : '';
        const next = i + 1 < n ? rawText[i + 1] : '';
        if (ch === '.' && /\d/.test(prev) && /\d/.test(next)) continue;
        // Skip common abbreviations like e.g. / i.e. / U.K.
        const prevSlice = rawText.slice(Math.max(0, i - 4), i + 1).toLowerCase();
        if (prevSlice.endsWith('e.g.') || prevSlice.endsWith('i.e.') || prevSlice.endsWith('u.k.')) {
          continue;
        }
        if (next === '' || /\s/.test(next)) {
          sentEnd = i + 1;
          break;
        }
      }
    }

    const slice = rawText.slice(sentStart, sentEnd).trim();
    if (countWritingWords(slice) > 0) {
      spans.push({
        sentenceIndex: spans.length,
        paragraphIndex,
        text: slice,
        start: sentStart,
        end: sentEnd,
      });
    }
    cursor = sentEnd;
  }

  return spans;
}

function sentenceHasConnector(sentenceText: string): boolean {
  const lower = sentenceText.toLowerCase();
  for (const c of ACADEMIC_CONNECTORS) {
    const escaped = c.phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (new RegExp(`(?<![a-z])${escaped}(?![a-z])`, 'i').test(lower)) {
      return true;
    }
  }
  return false;
}

function normalizeSentenceCompare(s: string): string {
  return (s || '')
    .trim()
    .replace(/\s+/g, ' ');
}

/**
 * F-B (B2 Steps 1-2): Extracts up to 5 sentences requiring revision, sorted strictly by
 * severity: `grammar > repetition > missing_cohesion > overlong_sentence`.
 */
export function extractRevisionCandidates(params: {
  essayText: string;
  minWords?: number;
  maxWords?: number;
  mustUse?: readonly string[];
  localReport?: WritingCheckReport;
  harperHints?: readonly HarperGrammarHint[];
  aiReview?: AiEssayReview | null;
  maxSentences?: number;
}): RevisionCandidateItem[] {
  const maxSentences = params.maxSentences ?? 5;
  const sentences = splitEssayIntoSentences(params.essayText);
  if (sentences.length === 0) return [];

  const report =
    params.localReport ??
    runLocalWritingCheck({
      text: params.essayText,
      minWords: params.minWords ?? 150,
      maxWords: params.maxWords ?? 450,
      mustUse: params.mustUse ?? [],
    });

  const repeatedWordSet = new Set(report.repeatedWords.map((r) => r.word.toLowerCase()));
  const seenRepeatedWordCount = new Map<string, number>();

  // Track which paragraphs lack connectors altogether
  const paraConnectorCount = new Map<number, number>();
  const paraFirstSentIdx = new Map<number, number>();
  for (const sp of sentences) {
    if (!paraFirstSentIdx.has(sp.paragraphIndex)) {
      paraFirstSentIdx.set(sp.paragraphIndex, sp.sentenceIndex);
    }
    if (sentenceHasConnector(sp.text)) {
      paraConnectorCount.set(
        sp.paragraphIndex,
        (paraConnectorCount.get(sp.paragraphIndex) || 0) + 1
      );
    }
  }

  const aiEvidenceTagMap: Array<{ snippet: string; tag: RevisionIssueTag; msg: string }> = [];
  if (params.aiReview) {
    const rev = params.aiReview;
    if (rev.gra.evidence && Number(rev.gra.band) < 7) {
      aiEvidenceTagMap.push({
        snippet: rev.gra.evidence.trim().toLowerCase(),
        tag: 'grammar',
        msg: `AI 语法诊断：${rev.gra.comment}`,
      });
    }
    if (rev.lr.evidence && Number(rev.lr.band) < 7) {
      aiEvidenceTagMap.push({
        snippet: rev.lr.evidence.trim().toLowerCase(),
        tag: 'repetition',
        msg: `AI 词汇诊断：${rev.lr.comment}`,
      });
    }
    if (rev.cc.evidence && Number(rev.cc.band) < 7) {
      aiEvidenceTagMap.push({
        snippet: rev.cc.evidence.trim().toLowerCase(),
        tag: 'missing_cohesion',
        msg: `AI 衔接诊断：${rev.cc.comment}`,
      });
    }
  }

  const scored: Array<{ item: RevisionCandidateItem; score: number }> = [];

  for (const sp of sentences) {
    const tags: RevisionIssueTag[] = [];
    const messages: string[] = [];
    const targetRepeated: string[] = [];

    const addTag = (t: RevisionIssueTag, msg: string) => {
      if (!tags.includes(t)) tags.push(t);
      if (!messages.includes(msg)) messages.push(msg);
    };

    // 1. Grammar & mechanics (local regex + Harper hints + AI GRA evidence)
    const sentCheck = runLocalWritingCheck({
      text: sp.text,
      minWords: 1,
      maxWords: 500,
      mustUse: [],
    });
    for (const m of sentCheck.mechanicsIssues) {
      addTag('grammar', m.message);
    }
    if (params.harperHints) {
      for (const h of params.harperHints) {
        if (h.start >= sp.start && h.start < sp.end) {
          const sug = h.suggestions.length > 0 ? `（建议：${h.suggestions.join(' / ')}）` : '';
          addTag('grammar', `“${h.spanText}”：${h.message}${sug}`);
        }
      }
    }

    // 2. Repetition (2nd+ occurrence of essay-wide >=4x repeated words, or >=2x same content word in 1 sentence)
    const tokens = sp.text.toLowerCase().match(/[a-z]{4,}(?:['’-][a-z]+)*/g) || [];
    const localCounts = new Map<string, number>();
    for (const tok of tokens) {
      localCounts.set(tok, (localCounts.get(tok) || 0) + 1);
      if (repeatedWordSet.has(tok)) {
        const prevSeen = (seenRepeatedWordCount.get(tok) || 0) + 1;
        seenRepeatedWordCount.set(tok, prevSeen);
        if (prevSeen >= 2 && !targetRepeated.includes(tok)) {
          targetRepeated.push(tok);
          addTag('repetition', `全文高频重复词 "${tok}"，建议替换为学术同义表达`);
        }
      }
    }
    for (const [tok, cnt] of localCounts.entries()) {
      if (
        cnt >= 3 &&
        !['that', 'this', 'with', 'from', 'have', 'been', 'were', 'they', 'their', 'which'].includes(tok)
      ) {
        if (!targetRepeated.includes(tok)) targetRepeated.push(tok);
        addTag('repetition', `单句内 "${tok}" 重复出现 ${cnt} 次，建议改用代词或同义替换`);
      }
    }

    // 3. Missing cohesion
    const isParaStart = paraFirstSentIdx.get(sp.paragraphIndex) === sp.sentenceIndex;
    const paraHasZeroConnectors = (paraConnectorCount.get(sp.paragraphIndex) || 0) === 0;
    if (
      !sentenceHasConnector(sp.text) &&
      !COHESIVE_REFERENCE_RE.test(sp.text) &&
      ((sp.paragraphIndex >= 1 && isParaStart && paraHasZeroConnectors) ||
        (!report.connectorsOk && sp.sentenceIndex === Math.min(1, sentences.length - 1)))
    ) {
      addTag(
        'missing_cohesion',
        '缺少显式逻辑连接词或指代衔接（如 However / Furthermore / Consequently / This trend）'
      );
    }

    // 4. Overlong sentence (> 32 words)
    const wc = countWritingWords(sp.text);
    if (wc > 32) {
      addTag(
        'overlong_sentence',
        `单句长达 ${wc} 词（>32 词），易造成从句粘连，建议拆分为两句或精简修饰`
      );
    }

    // Merge AI review evidence quotes
    const spLower = sp.text.toLowerCase();
    for (const ev of aiEvidenceTagMap) {
      if (ev.snippet.length >= 10 && spLower.includes(ev.snippet.slice(0, 24))) {
        addTag(ev.tag, ev.msg);
      }
    }

    if (tags.length > 0) {
      tags.sort((a, b) => SEVERITY_WEIGHT[b] - SEVERITY_WEIGHT[a]);
      const topWeight = SEVERITY_WEIGHT[tags[0]];
      const totalScore = topWeight + tags.length * 10;
      scored.push({
        score: totalScore,
        item: {
          sentenceIndex: sp.sentenceIndex,
          before: sp.text,
          after: sp.text,
          issueTags: tags,
          issueMessages: messages,
          targetRepeatedWords: targetRepeated,
          keptOriginal: false,
          keepReason: '',
          checkedOnce: false,
          resolved: false,
        },
      });
    }
  }

  scored.sort(
    (a, b) => b.score - a.score || a.item.sentenceIndex - b.item.sentenceIndex
  );
  return scored.slice(0, maxSentences).map((s) => s.item);
}

/**
 * F-B (B2 Step 4): Re-runs local checks on an edited sentence to verify whether its flagged
 * issues disappeared (`resolved: true` -> ✓) or remain (`resolved: false` -> ⚠, allow retry).
 */
export function recheckRevisedSentence(params: {
  candidate: RevisionCandidateItem;
  nextText: string;
  harperHints?: readonly HarperGrammarHint[];
}): {
  updated: RevisionCandidateItem;
  remainingTags: RevisionIssueTag[];
  remainingMessages: string[];
} {
  const trimmed = params.nextText.trim();
  const remainingTags: RevisionIssueTag[] = [];
  const remainingMessages: string[] = [];

  const check = runLocalWritingCheck({
    text: trimmed,
    minWords: 1,
    maxWords: 500,
    mustUse: [],
  });

  if (params.candidate.issueTags.includes('grammar')) {
    if (!check.mechanicsOk) {
      remainingTags.push('grammar');
      for (const m of check.mechanicsIssues) {
        remainingMessages.push(m.message);
      }
    } else if (params.harperHints && params.harperHints.length > 0) {
      remainingTags.push('grammar');
      for (const h of params.harperHints) {
        remainingMessages.push(`“${h.spanText}”：${h.message}`);
      }
    }
  }

  if (params.candidate.issueTags.includes('repetition')) {
    const lower = trimmed.toLowerCase();
    const stillHasTarget = params.candidate.targetRepeatedWords.some((w) =>
      new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(lower)
    );
    if (stillHasTarget) {
      remainingTags.push('repetition');
      remainingMessages.push(
        `仍包含重复词 (${params.candidate.targetRepeatedWords.join(', ')})，建议换用同义表达`
      );
    }
  }

  if (params.candidate.issueTags.includes('missing_cohesion')) {
    if (!sentenceHasConnector(trimmed) && !COHESIVE_REFERENCE_RE.test(trimmed)) {
      remainingTags.push('missing_cohesion');
      remainingMessages.push('改写句中仍未检测到逻辑连接词或指代衔接词');
    }
  }

  if (params.candidate.issueTags.includes('overlong_sentence')) {
    const subSentences = splitEssayIntoSentences(trimmed);
    const maxSubLen = subSentences.reduce(
      (mx, s) => Math.max(mx, countWritingWords(s.text)),
      0
    );
    if (maxSubLen > 30) {
      remainingTags.push('overlong_sentence');
      remainingMessages.push(`单句仍有 ${maxSubLen} 词（建议控制在 30 词以内或用句号拆分）`);
    }
  }

  const changedFromOriginal =
    normalizeSentenceCompare(trimmed) !== normalizeSentenceCompare(params.candidate.before);
  const resolved = changedFromOriginal && remainingTags.length === 0;

  return {
    updated: {
      ...params.candidate,
      after: trimmed,
      keptOriginal: false,
      checkedOnce: true,
      resolved,
    },
    remainingTags,
    remainingMessages,
  };
}

export function countKeptOriginalSentences(
  items: readonly Pick<RevisionCandidateItem, 'keptOriginal'>[]
): number {
  return items.filter((it) => it.keptOriginal).length;
}

export function createManualUpgradeCandidate(
  essayText: string,
  sentenceIndex: number
): RevisionCandidateItem | null {
  const spans = splitEssayIntoSentences(essayText);
  const sp = spans.find((s) => s.sentenceIndex === sentenceIndex);
  if (!sp) return null;
  return {
    sentenceIndex: sp.sentenceIndex,
    before: sp.text,
    after: sp.text,
    issueTags: [],
    issueMessages: ['本地自检未发现明显问题；请自选 1 句进行词汇或句式升级后完成定稿'],
    targetRepeatedWords: [],
    keptOriginal: false,
    keepReason: '',
    checkedOnce: false,
    resolved: false,
  };
}

/**
 * F-B (B2 Step 3): Enforces:
 *  - At least 1 sentence MUST be included in the revision loop (if auto-check found 0, user
 *    must self-pick 1 sentence to upgrade);
 *  - "保留原句并说明理由" used AT MOST 1 time (`keptCount <= 1`), with non-empty reason,
 *    and at least 1 sentence must be genuinely revised (cannot skip the entire loop by keeping the only sentence);
 *  - Every non-kept candidate sentence must be genuinely edited (`after !== before`) and checked.
 */
export function canSettleRevisionLoop(
  items: readonly RevisionCandidateItem[]
): { ok: boolean; reason?: string } {
  if (items.length === 0) {
    return { ok: false, reason: '请至少选择 1 个句子完成改写升级后再结算' };
  }
  const kept = items.filter((it) => it.keptOriginal);
  if (kept.length > 1) {
    return { ok: false, reason: '「保留原句」最多只能使用 1 句' };
  }
  if (kept.length === items.length) {
    return { ok: false, reason: '至少需要完成 1 句实质改写后才能结算定稿' };
  }
  for (const k of kept) {
    if ((k.keepReason || '').trim().length < 2) {
      return { ok: false, reason: '请为保留原句填写简短理由' };
    }
  }
  for (const it of items) {
    if (it.keptOriginal) continue;
    const trimmed = it.after.trim();
    if (!trimmed || countWritingWords(trimmed) < 3) {
      return { ok: false, reason: `第 ${it.sentenceIndex + 1} 句尚未填写有效改写内容` };
    }
    if (normalizeSentenceCompare(trimmed) === normalizeSentenceCompare(it.before)) {
      return { ok: false, reason: `第 ${it.sentenceIndex + 1} 句尚未改写（或可选择保留原句，限 1 句）` };
    }
    if (!it.checkedOnce) {
      return { ok: false, reason: `请先对第 ${it.sentenceIndex + 1} 句点击「检查改写」` };
    }
  }
  return { ok: true };
}

export function assembleRevisedEssay(
  originalText: string,
  items: readonly Pick<RevisionCandidateItem, 'sentenceIndex' | 'after' | 'keptOriginal'>[]
): string {
  const spans = splitEssayIntoSentences(originalText);
  if (spans.length === 0 || items.length === 0) return originalText;

  const byIndex = new Map(
    items
      .filter((it) => !it.keptOriginal)
      .map((it) => [it.sentenceIndex, it.after.trim()])
  );
  if (byIndex.size === 0) return originalText;

  let out = '';
  let cursor = 0;
  for (const sp of spans) {
    out += originalText.slice(cursor, sp.start);
    const replacement = byIndex.get(sp.sentenceIndex);
    out += replacement !== undefined ? replacement : originalText.slice(sp.start, sp.end);
    cursor = sp.end;
  }
  out += originalText.slice(cursor);
  return out;
}

/**
 * F-B (B2 Step 5): Transactionally persists `draft_v1` (`revision: 1`) and `draft_v2`
 * (`revision: 2`, `parentDraftId: v1.draftId`), and triggers Stage 5 3★ evaluation.
 */
export async function settleWritingRevisionLoop(params: {
  promptId: string;
  taskType: 'task1' | 'task2';
  promptTitle: string;
  lessonId?: string;
  v1Content: string;
  items: readonly RevisionCandidateItem[];
  lastReview?: AiEssayReview | null;
  nowMs?: number;
}): Promise<{ draftV1: WritingDraftRecord; draftV2: WritingDraftRecord; star3Lit: boolean }> {
  const gate = canSettleRevisionLoop(params.items);
  if (!gate.ok) {
    throw new Error(gate.reason || '改写闭环尚未完成，无法结算');
  }

  const now = params.nowMs ?? Date.now();
  const baseKey = params.lessonId ? `${params.promptId}:${params.lessonId}` : params.promptId;
  const existingDrafts = await db.writingDrafts.toArray();
  const seqPattern = new RegExp(`^${baseKey.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}:r(\\d+):v2$`);
  let maxSeq = 0;
  for (const d of existingDrafts) {
    const m = seqPattern.exec(d.draftId);
    if (m) {
      maxSeq = Math.max(maxSeq, Number(m[1]));
    } else if (d.draftId === `${baseKey}:v2`) {
      maxSeq = Math.max(maxSeq, 1);
    }
  }
  const nextSeq = maxSeq + 1;
  const v1Id = `${baseKey}:r${nextSeq}:v1`;
  const v2Id = `${baseKey}:r${nextSeq}:v2`;
  const minWords = params.taskType === 'task1' ? 150 : 250;

  const v2Content = assembleRevisedEssay(params.v1Content, params.items);
  const v1Words = countWritingWords(params.v1Content);
  const v2Words = countWritingWords(v2Content);

  const revisionsPayload: WritingSentenceRevision[] = params.items.map((it) => ({
    sentenceIndex: it.sentenceIndex,
    before: it.before,
    after: it.keptOriginal ? it.before : it.after.trim(),
    issueTags: [...it.issueTags],
    issueMessages: [...it.issueMessages],
    keptOriginal: it.keptOriginal,
    keepReason: it.keptOriginal ? it.keepReason.trim() : undefined,
    resolved: it.keptOriginal ? true : it.resolved,
  }));

  const draftV1: WritingDraftRecord = {
    draftId: v1Id,
    promptId: params.promptId,
    taskType: params.taskType,
    lessonId: params.lessonId,
    promptTitle: params.promptTitle,
    content: params.v1Content,
    wordCount: v1Words,
    selfCheckPassed: v1Words >= minWords,
    revision: 1,
    updatedAt: now,
    lastReview: params.lastReview ?? undefined,
  };

  const draftV2: WritingDraftRecord = {
    draftId: v2Id,
    promptId: params.promptId,
    taskType: params.taskType,
    lessonId: params.lessonId,
    promptTitle: params.promptTitle,
    content: v2Content,
    wordCount: v2Words,
    selfCheckPassed: v2Words >= minWords,
    revision: 2,
    parentDraftId: v1Id,
    revisions: revisionsPayload,
    updatedAt: now + 1,
    lastReview: params.lastReview ?? undefined,
  };

  // Also keep the active working draft slot updated with v2 content so re-opening the desk shows latest
  const workingDraft: WritingDraftRecord = {
    ...draftV2,
    draftId: baseKey,
  };

  await db.transaction('rw', [db.writingDrafts], async () => {
    await db.writingDrafts.bulkPut([draftV1, draftV2, workingDraft]);
  });

  await recordPracticeActivity({
    field: 'outputCount',
    delta: 1,
    completedStepId: 'step_output',
  });

  let star3Lit = false;
  if (params.lessonId && v2Words >= minWords) {
    star3Lit = await evaluateStar3(params.lessonId);
  }

  return { draftV1, draftV2, star3Lit };
}

export interface WritingRevisionPair {
  v1: WritingDraftRecord;
  v2: WritingDraftRecord;
}

export function getWritingRevisionPairs(
  drafts: readonly WritingDraftRecord[]
): WritingRevisionPair[] {
  const byId = new Map(drafts.map((d) => [d.draftId, d]));
  const pairs: WritingRevisionPair[] = [];

  for (const d of drafts) {
    if (d.revision === 2 && d.parentDraftId && d.draftId.endsWith(':v2')) {
      const parent = byId.get(d.parentDraftId);
      if (parent) {
        pairs.push({ v1: parent, v2: d });
      }
    }
  }

  pairs.sort((a, b) => b.v2.updatedAt - a.v2.updatedAt);
  return pairs;
}

/**
 * Word-level LCS diff (same DP LCS principle as `computePureCharDiff` in `spellDiff.ts`)
 * for clean side-by-side `draft_v1` vs `draft_v2` diff highlighting.
 */
export function computeWordDiffSegments(beforeText: string, afterText: string): WordDiffSegment[] {
  const aTokens = (beforeText || '').trim().split(/(\s+)/).filter(Boolean);
  const bTokens = (afterText || '').trim().split(/(\s+)/).filter(Boolean);
  const m = aTokens.length;
  const n = bTokens.length;

  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (aTokens[i - 1] === bTokens[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  const rawOps: WordDiffSegment[] = [];
  let i = m;
  let j = n;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && aTokens[i - 1] === bTokens[j - 1]) {
      rawOps.unshift({ type: 'eq', text: aTokens[i - 1] });
      i--;
      j--;
    } else if (i > 0 && (j === 0 || dp[i - 1][j] >= dp[i][j - 1])) {
      rawOps.unshift({ type: 'removed', text: aTokens[i - 1] });
      i--;
    } else {
      rawOps.unshift({ type: 'added', text: bTokens[j - 1] });
      j--;
    }
  }

  // Merge adjacent segments of the same type
  const merged: WordDiffSegment[] = [];
  for (const seg of rawOps) {
    const prev = merged[merged.length - 1];
    if (prev && prev.type === seg.type) {
      prev.text += seg.text;
    } else {
      merged.push({ ...seg });
    }
  }
  return merged;
}
