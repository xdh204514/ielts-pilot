import { describe, expect, it } from 'vitest';
import {
  advanceSpellingRamp,
  formatMaskedWordHint,
  INITIAL_SPELLING_RAMP,
  normalizeSpellingRamp,
} from '../src/engine/spellingRamp';

describe('3-tier spelling ramp-up engine', () => {
  it('starts new words at Tier 1 and promotes after 2 consecutive correct answers', () => {
    expect(normalizeSpellingRamp(undefined)).toEqual(INITIAL_SPELLING_RAMP);

    const after1 = advanceSpellingRamp(INITIAL_SPELLING_RAMP, true);
    expect(after1).toEqual({ tier: 1, consecutiveCorrect: 1 });

    const after2 = advanceSpellingRamp(after1, true);
    expect(after2).toEqual({ tier: 2, consecutiveCorrect: 0 });

    const after3 = advanceSpellingRamp(after2, true);
    expect(after3).toEqual({ tier: 2, consecutiveCorrect: 1 });

    const after4 = advanceSpellingRamp(after3, true);
    expect(after4).toEqual({ tier: 3, consecutiveCorrect: 0 });

    // Stays capped at Tier 3
    const after5 = advanceSpellingRamp(after4, true);
    expect(after5.tier).toBe(3);
  });

  it('demotes one tier and resets streak on any mistake', () => {
    expect(advanceSpellingRamp({ tier: 3, consecutiveCorrect: 1 }, false)).toEqual({
      tier: 2,
      consecutiveCorrect: 0,
    });
    expect(advanceSpellingRamp({ tier: 2, consecutiveCorrect: 1 }, false)).toEqual({
      tier: 1,
      consecutiveCorrect: 0,
    });
    expect(advanceSpellingRamp({ tier: 1, consecutiveCorrect: 1 }, false)).toEqual({
      tier: 1,
      consecutiveCorrect: 0,
    });
  });

  it('formats masked word hints showing first letter and exact length', () => {
    expect(formatMaskedWordHint('accommodation')).toBe('a____________');
    expect(formatMaskedWordHint('bus stop')).toBe('b__ s___');
  });
});
