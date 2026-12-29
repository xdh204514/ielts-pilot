/**
 * V9 True 3-Stage Spelling Mastery Ramp-Up (`L1 → L2 → L3`, Zero Full-Word Spoiler):
 *
 *   - L1 (`tier === 1`): First & last letters + exact length & syllable-count skeleton
 *                        (e.g. `a _ _ _ _ _ _ _ _ _ _ _ n` · `13 字母 · 5 音节` — ZERO full-word spoiler!).
 *   - L2 (`tier === 2`): Word-length underscore slots ONLY (`_ _ _ _ _ _ _ _ _ _ _ _ _` · `13 字母`).
 *   - L3 (`tier === 3`): Pure audio / pure Chinese gloss full blind typing (zero letter or length cues).
 *
 * Progression rule:
 *   - New / low-stability / lapsed cards start at Tier 1 with streak = 0.
 *   - 2 consecutive first-try correct answers promote Tier (1 -> 2 -> 3) and reset streak to 0.
 *   - Any mistake demotes Tier by 1 (3 -> 2 -> 1) and resets streak to 0.
 */

export type SpellingTier = 1 | 2 | 3;

export interface SpellingRampState {
  tier: SpellingTier;
  consecutiveCorrect: number;
}

export const INITIAL_SPELLING_RAMP: SpellingRampState = {
  tier: 1,
  consecutiveCorrect: 0,
};

export function normalizeSpellingRamp(state?: Partial<SpellingRampState> | null): SpellingRampState {
  const rawTier = state?.tier;
  const tier: SpellingTier = rawTier === 2 || rawTier === 3 ? rawTier : 1;
  const consecutiveCorrect =
    typeof state?.consecutiveCorrect === 'number' && state.consecutiveCorrect >= 0
      ? Math.floor(state.consecutiveCorrect)
      : 0;
  return { tier, consecutiveCorrect };
}

export function advanceSpellingRamp(
  current: Partial<SpellingRampState> | undefined | null,
  isCorrect: boolean
): SpellingRampState {
  const cur = normalizeSpellingRamp(current);
  if (!isCorrect) {
    const nextTier: SpellingTier = cur.tier === 3 ? 2 : 1;
    return { tier: nextTier, consecutiveCorrect: 0 };
  }
  const nextStreak = cur.consecutiveCorrect + 1;
  if (nextStreak >= 2 && cur.tier < 3) {
    return { tier: (cur.tier + 1) as SpellingTier, consecutiveCorrect: 0 };
  }
  return { tier: cur.tier, consecutiveCorrect: Math.min(nextStreak, 2) };
}

/**
 * Resolves effective spelling stage (`1 | 2 | 3`) from FSRS card memory state & ramp history:
 * - Relearning / freshly lapsed (`state === 3`) always drops to `L1 (1)`.
 * - Explicit `spellingTier` is respected when set (`1 | 2 | 3`), while cards without `spellingTier`
 *   naturally map by stability (`S >= 14 && reps >= 3 -> L3`, `S >= 4 && reps >= 1 -> L2`, else `L1`).
 */
export function resolveCardSpellingStage(card: {
  spellingTier?: number;
  stability: number;
  reps: number;
  lapses: number;
  state: number;
}): SpellingTier {
  if (card.state === 3) return 1;
  if (card.spellingTier === 1 || card.spellingTier === 2 || card.spellingTier === 3) {
    if (card.spellingTier === 1 && card.stability >= 14 && card.reps >= 3 && card.lapses === 0) {
      return 3;
    }
    return card.spellingTier;
  }
  if (card.stability >= 14 && card.reps >= 3) return 3;
  if (card.stability >= 4 && card.reps >= 1) return 2;
  return 1;
}

const PLACEHOLDER_TOKENS = new Set(['...', 'sb', 'sth', 'sb.', 'sth.', "one's"]);

function maskTokenL1(token: string): string {
  const lower = token.toLowerCase();
  if (PLACEHOLDER_TOKENS.has(lower)) return token;
  if (token.includes('-') && token.length > 2) {
    return token
      .split('-')
      .map((part) => maskTokenL1(part))
      .join(' - ');
  }
  const clean = token.replace(/^\([^)]+\)/, '');
  if (clean.length <= 1) return '_';
  if (clean.length === 2) return `${clean[0]} _`;
  const inner = Array.from({ length: clean.length - 2 }, () => '_').join(' ');
  return `${clean[0]} ${inner} ${clean[clean.length - 1]}`;
}

function maskTokenL2(token: string): string {
  const lower = token.toLowerCase();
  if (PLACEHOLDER_TOKENS.has(lower)) return token;
  if (token.includes('-') && token.length > 1) {
    return token
      .split('-')
      .map((part) => maskTokenL2(part))
      .join(' - ');
  }
  const clean = token.replace(/^\([^)]+\)/, '');
  return Array.from({ length: Math.max(1, clean.length) }, () => '_').join(' ');
}

export function countTargetLetters(target: string): number {
  const tokens = target
    .trim()
    .split(/\s+/)
    .filter((t) => t && !PLACEHOLDER_TOKENS.has(t.toLowerCase()));
  return (tokens.join('').match(/[A-Za-z0-9]/g) || []).length;
}

export interface SpellingStageScaffold {
  tier: SpellingTier;
  stageCode: 'L1' | 'L2' | 'L3';
  slotsText: string;
  metaText: string;
}

export function buildSpellingStageScaffold(
  target: string,
  tier: SpellingTier,
  syllableCount?: number | null
): SpellingStageScaffold {
  const cleanTarget = target.replace(/^\([^)]+\)\s*/, '').trim();
  const words = cleanTarget.split(/\s+/).filter(Boolean);
  const letterCount = countTargetLetters(cleanTarget);

  if (tier === 1) {
    const slotsText = words.map(maskTokenL1).join('   ');
    const parts = [`${letterCount} 字母`];
    if (words.length > 1) parts.push(`${words.length} 词`);
    if (typeof syllableCount === 'number' && syllableCount > 1) {
      parts.push(`${syllableCount} 音节`);
    }
    return {
      tier: 1,
      stageCode: 'L1',
      slotsText,
      metaText: parts.join(' · '),
    };
  }

  if (tier === 2) {
    const slotsText = words.map(maskTokenL2).join('   ');
    const parts = [`${letterCount} 字母`];
    if (words.length > 1) parts.push(`${words.length} 词`);
    return {
      tier: 2,
      stageCode: 'L2',
      slotsText,
      metaText: `${parts.join(' · ')}（仅词长槽位）`,
    };
  }

  return {
    tier: 3,
    stageCode: 'L3',
    slotsText: '',
    metaText: '纯听音 / 纯中文全盲拼写',
  };
}

export function formatMaskedWordHint(target: string): string {
  return target
    .trim()
    .split(/\s+/)
    .map((w) => {
      if (w.length <= 1) return w;
      return w[0] + '_'.repeat(w.length - 1);
    })
    .join(' ');
}

export function spellingTierLabel(tier: SpellingTier): {
  short: string;
  badge: string;
  desc: string;
} {
  if (tier === 1) {
    return {
      short: 'L1·骨架',
      badge: 'L1 首尾骨架',
      desc: '显示首尾字母与词长音节骨架（零全词剧透），连续 2 次全对升至 L2',
    };
  }
  if (tier === 2) {
    return {
      short: 'L2·槽位',
      badge: 'L2 词长槽位',
      desc: '仅显示词长下划线槽位，连续 2 次全对升至 L3',
    };
  }
  return {
    short: 'L3·盲敲',
    badge: 'L3 纯盲敲',
    desc: '纯听音或看中文全盲拼打，拼错自动降阶巩固',
  };
}
