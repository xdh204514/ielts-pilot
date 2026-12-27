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

/**
 * Pure local zero-LLM skeleton matcher for V8.3a Micro Sentence Builder:
 * Evaluates learner input against `requiredPatterns` (regexes supporting synonyms/inflections)
 * without brittle exact-string equality grading.
 */
export function evaluateSentenceBuilderInput(
  rawInput: string,
  item: Pick<SentenceBuilderItem, 'requiredPatterns' | 'naturalRef' | 'formalRef' | 'keySkeleton'>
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

  if (exactRefMatch || (coreSkeletonMatched && (matchedCount === totalPatterns || ratio >= 0.66))) {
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
