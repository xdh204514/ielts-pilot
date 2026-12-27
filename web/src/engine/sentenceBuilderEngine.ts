import type { SentenceBuilderItem, V8GuideCard } from '../types/v8';

export type SentenceBuilderFeedbackTier = 'hit' | 'partial' | 'review';

export interface SentenceBuilderEvalResult {
  tier: SentenceBuilderFeedbackTier;
  label: string;
  summary: string;
  matchedCount: number;
  totalPatterns: number;
  coreSkeletonMatched: boolean;
  ratio: number;
}

export interface FoundationLectureGroup {
  lessonId: string;
  title: string;
  spineOrder: number;
  atomId: string;
  linkedCategory?: string;
  linkedBuilderGroupId?: string;
  cards: V8GuideCard[];
}

function normalizeForCompare(text: string): string {
  return text
    .replace(/[’‘`]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[^a-z0-9'\s-]+/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function normalizeForRegex(text: string): string {
  return text
    .replace(/[’‘`]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

const SENTENCE_FUNCTION_WORDS = new Set<string>([
  'a', 'an', 'the', 'this', 'that', 'these', 'those',
  'my', 'our', 'your', 'his', 'her', 'its', 'their',
  'i', 'you', 'he', 'she', 'it', 'we', 'they', 'me', 'us', 'them', 'him', 'one', 'there',
  'am', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'have', 'has', 'had', 'do', 'does', 'did',
  'will', 'would', 'shall', 'should', 'can', 'could', 'may', 'might', 'must',
  'to', 'of', 'in', 'on', 'for', 'with', 'by', 'from', 'at', 'into', 'through', 'across',
  'between', 'about', 'over', 'under', 'during', 'before', 'after', 'without', 'within',
  'because', 'although', 'though', 'while', 'whereas', 'when', 'if', 'unless', 'since',
  'until', 'whether', 'who', 'which', 'where', 'whose', 'what', 'how',
  'and', 'but', 'or', 'so', 'yet', 'than', 'as', 'not',
  'more', 'most', 'many', 'much', 'several', 'some', 'any', 'every', 'each', 'all', 'both', 'no', 'such',
  'often', 'usually', 'always', 'never', 'still', 'already', 'just', 'now', 'also', 'only',
  'however', 'therefore', 'instead', 'too', 'very', 'quite', 'rather', 'especially', 'generally', 'typically',
]);

const VERB_OR_AUX_WORDS = new Set<string>([
  'am', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'have', 'has', 'had', 'do', 'does', 'did',
  'will', 'would', 'shall', 'should', 'can', 'could', 'may', 'might', 'must',
  'depend', 'rely', 'lead', 'cause', 'deal', 'handle', 'focus', 'concentrate', 'benefit',
  'result', 'invest', 'contribute', 'need', 'want', 'make', 'take', 'give', 'get', 'go',
  'come', 'use', 'work', 'help', 'keep', 'stay', 'feel', 'seem', 'become', 'start', 'begin',
  'save', 'spend', 'avoid', 'check', 'review', 'run', 'conduct', 'send', 'share', 'agree',
  'suggest', 'prefer', 'favor', 'decide', 'finish', 'prepare', 'switch', 'face', 'meet',
  'hold', 'miss', 'choose', 'move', 'live', 'study', 'learn', 'read', 'write', 'speak',
  'listen', 'know', 'think', 'believe', 'find', 'show', 'allow', 'enable', 'encourage',
  'require', 'affect', 'influence', 'protect', 'support', 'prevent', 'solve', 'manage',
  'plan', 'join', 'change', 'grow', 'rise', 'fall', 'drop', 'wait', 'pay', 'buy', 'sell',
  'cost', 'mean', 'look', 'put', 'set', 'try', 'ask', 'tell', 'say', 'tend', 'reduce',
  'improve', 'increase', 'provide', 'create', 'build', 'commute', 'drive', 'like', 'love',
  'remember', 'forget', 'expect', 'hope', 'wish', 'ensure', 'clarify', 'confirm', 'explain',
]);

function extractWordTokens(text: string): string[] {
  return (normalizeForCompare(text).match(/[a-z]+(?:'[a-z]+)?/g) || []);
}

function hasPredicateOrVerbCue(words: readonly string[]): boolean {
  return words.some((w) => {
    if (VERB_OR_AUX_WORDS.has(w)) return true;
    if (/'(?:s|re|ve|ll|d|m|t)$/.test(w)) return true;
    if (w.length >= 4 && /(?:ed|ing)$/.test(w)) return true;
    if (w.length >= 4 && /s$/.test(w) && !/(?:ss|us|is|ics|ness|less|ous)$/.test(w)) return true;
    return false;
  });
}

/**
 * Pure local zero-LLM skeleton matcher for V8.3a Micro Sentence Builder:
 * Evaluates learner input against `requiredPatterns` (regexes supporting synonyms/inflections)
 * without brittle exact-string equality grading, while guarding against short fragments
 * or ungrammatical keyword-soup concatenations of `hintKeywords`.
 */
export function evaluateSentenceBuilderInput(
  rawInput: string,
  item: Pick<SentenceBuilderItem, 'requiredPatterns' | 'naturalRef' | 'formalRef' | 'keySkeleton'> & {
    hintKeywords?: readonly string[];
  }
): SentenceBuilderEvalResult {
  const cleaned = normalizeForRegex(rawInput);
  const totalPatterns = item.requiredPatterns.length;

  if (!cleaned) {
    return {
      tier: 'review',
      label: '建议复盘核心结构',
      summary: `尚未输入英文句子，请先对照下方双版参考句熟悉核心骨架「${item.keySkeleton}」。`,
      matchedCount: 0,
      totalPatterns,
      coreSkeletonMatched: false,
      ratio: 0,
    };
  }

  const normInput = normalizeForCompare(cleaned);
  const exactRefMatch =
    normInput === normalizeForCompare(item.naturalRef) ||
    normInput === normalizeForCompare(item.formalRef);

  let matchedCount = 0;
  let coreSkeletonMatched = false;

  for (let i = 0; i < totalPatterns; i++) {
    const pat = item.requiredPatterns[i];
    try {
      const re = new RegExp(pat, 'i');
      if (re.test(cleaned)) {
        matchedCount++;
        if (i === 0) coreSkeletonMatched = true;
      }
    } catch {
      // Ignore invalid regex defensively
    }
  }

  const ratio = totalPatterns > 0 ? matchedCount / totalPatterns : 0;

  if (exactRefMatch) {
    return {
      tier: 'hit',
      label: '核心骨架命中',
      summary: `已成功用出核心骨架「${item.keySkeleton}」（命中 ${matchedCount}/${totalPatterns} 项结构特征），可再对照双版参考句打磨用词自然度。`,
      matchedCount,
      totalPatterns,
      coreSkeletonMatched: true,
      ratio,
    };
  }

  if (coreSkeletonMatched && (matchedCount === totalPatterns || ratio >= 0.66)) {
    // Anti-word-soup & minimum sentence-completeness guard
    const inputWords = extractWordTokens(cleaned);
    const refCounts = [extractWordTokens(item.naturalRef).length, extractWordTokens(item.formalRef).length].filter(
      (n) => n > 0
    );
    const minRefWords = refCounts.length > 0 ? Math.min(...refCounts) : 8;
    const minRequiredWords = Math.max(5, Math.ceil(minRefWords * 0.6));
    const funcWordCount = inputWords.filter((w) => SENTENCE_FUNCTION_WORDS.has(w)).length;
    const hasVerbCue = hasPredicateOrVerbCue(inputWords);

    const hintWordSet = new Set(
      (item.hintKeywords || []).flatMap((kw) => extractWordTokens(kw))
    );
    const novelWordCount =
      hintWordSet.size > 0
        ? inputWords.filter((w) => !hintWordSet.has(w)).length
        : inputWords.length;

    if (inputWords.length < minRequiredWords) {
      return {
        tier: 'partial',
        label: '句子偏短（请补全完整句式）',
        summary: `命中了核心骨架「${item.keySkeleton}」，但当前仅 ${inputWords.length} 词（建议写出至少 ${minRequiredWords} 词的完整英文句），请补全主干与修饰成分后再对照参考句。`,
        matchedCount,
        totalPatterns,
        coreSkeletonMatched,
        ratio,
      };
    }

    if ((hintWordSet.size > 0 && novelWordCount === 0) || funcWordCount < 2 || !hasVerbCue) {
      return {
        tier: 'partial',
        label: '疑似关键词堆砌（请组织完整语法句）',
        summary: `包含骨架「${item.keySkeleton}」的关键词，但缺少必要的冠词/代词/连词或完整谓语动词形态（不能直接拼接提示词），请补全主语、功能词与动词变化后再对照双版参考句。`,
        matchedCount,
        totalPatterns,
        coreSkeletonMatched,
        ratio,
      };
    }

    return {
      tier: 'hit',
      label: '核心骨架命中',
      summary: `已成功用出核心骨架「${item.keySkeleton}」（命中 ${matchedCount}/${totalPatterns} 项结构特征），可再对照双版参考句打磨用词自然度。`,
      matchedCount,
      totalPatterns,
      coreSkeletonMatched: true,
      ratio,
    };
  }

  if (coreSkeletonMatched || matchedCount >= 1) {
    return {
      tier: 'partial',
      label: '部分接近（对照参考句微调）',
      summary: coreSkeletonMatched
        ? `核心骨架「${item.keySkeleton}」已搭对，但还有部分关键语义词未补全（命中 ${matchedCount}/${totalPatterns}），对照参考句微调即可。`
        : `抓住了部分关键词（命中 ${matchedCount}/${totalPatterns}），但核心骨架「${item.keySkeleton}」尚未完整用出，建议对照参考句重写一遍。`,
      matchedCount,
      totalPatterns,
      coreSkeletonMatched,
      ratio,
    };
  }

  return {
    tier: 'review',
    label: '建议复盘核心结构',
    summary: `尚未命中本题核心骨架「${item.keySkeleton}」，建议先看下方日常版与书面版参考句及避坑提醒，再尝试独立复写一次。`,
    matchedCount: 0,
    totalPatterns,
    coreSkeletonMatched: false,
    ratio: 0,
  };
}

/**
 * Groups cleaned `foundationGrammarGuides` cards by lecture (`L1.1` for phonetics,
 * `L1.4..L2.6` sorted by `spineOrder` 1..9 for syntax_spine).
 */
export function groupFoundationGuidesByLesson(
  cards: readonly V8GuideCard[],
  placement: 'phonetics' | 'syntax_spine'
): FoundationLectureGroup[] {
  const filtered = cards.filter((c) => c.placement === placement);
  const byLesson = new Map<string, V8GuideCard[]>();
  for (const c of filtered) {
    const arr = byLesson.get(c.sourceLessonId);
    if (arr) arr.push(c);
    else byLesson.set(c.sourceLessonId, [c]);
  }

  const groups: FoundationLectureGroup[] = [];
  for (const [lessonId, list] of byLesson.entries()) {
    const sortedCards = [...list].sort((a, b) => a.order - b.order);
    const first = sortedCards[0];
    const fallbackAtom =
      lessonId === 'L1.1'
        ? 'atom:clinic:phonetics_l1_1'
        : `atom:clinic:spine_${lessonId.toLowerCase().replace('.', '_')}`;
    groups.push({
      lessonId,
      title: first.sourceLessonTitle,
      spineOrder: first.spineOrder ?? 0,
      atomId: first.spineAtomId || fallbackAtom,
      linkedCategory: first.linkedCategory,
      linkedBuilderGroupId: first.linkedBuilderGroupId,
      cards: sortedCards,
    });
  }

  return groups.sort((a, b) => a.spineOrder - b.spineOrder || a.lessonId.localeCompare(b.lessonId));
}
