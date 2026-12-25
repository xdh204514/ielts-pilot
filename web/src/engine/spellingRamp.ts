/**
 * Clean-room 3-Tier Spelling Mastery Ramp-Up (§2 Stage 1).
 *
 * Tier 1 ('follow'): Show full target word letters for guided typing (starting tier for new words).
 * Tier 2 ('masked'): Hide middle letters; show first letter + exact length slots + audio.
 * Tier 3 ('blind') : Full blind dictation (audio + POS clue only).
 *
 * Progression rule:
 *   - New words start at Tier 1 with streak = 0.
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
      short: '1档·跟打',
      badge: 'L1 跟打建形',
      desc: '显示完整字母照着敲，连续 2 次全对升至 2 档',
    };
  }
  if (tier === 2) {
    return {
      short: '2档·首字遮盖',
      badge: 'L2 遮盖默写',
      desc: '只听音 + 首字母与词长提示，连续 2 次全对升至 3 档',
    };
  }
  return {
    short: '3档·全盲打',
    badge: 'L3 考场盲打',
    desc: '纯听音盲打，拼错自动降回 2 档巩固',
  };
}
