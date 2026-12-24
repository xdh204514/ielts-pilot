import { describe, expect, it } from 'vitest';
import {
  computePureCharDiff,
  expandOptionalBrackets,
  isAnswerAccepted,
} from '../src/engine/spellDiff';

describe('spellDiff engine', () => {
  it('expands Cambridge optional brackets and accepts case-insensitive answers', () => {
    expect(expandOptionalBrackets('(a) youth hostel')).toEqual(['youth hostel', 'a youth hostel']);
    expect(isAnswerAccepted(['(a) youth hostel'], 'Youth Hostel')).toBe(true);
    expect(isAnswerAccepted(['(a) youth hostel'], 'a youth-hostel')).toBe(true);
    expect(isAnswerAccepted(['(a) youth hostel'], 'the youth hostel')).toBe(false);
  });

  it('detects double-consonant omission in accommodation', () => {
    const res = computePureCharDiff('accommodation', 'acommodation');
    expect(res.errorTags).toContain('double_consonant');
    expect(res.segments.some((s) => s.type === 'missing' && s.ch === 'c')).toBe(true);
  });

  it('detects plural suffix omission and word-limit excess', () => {
    const plural = computePureCharDiff('municipalities', 'municipality');
    expect(plural.errorTags).toContain('plural_omission');

    const overLimit = computePureCharDiff('deposit', 'a deposit');
    expect(overLimit.errorTags).toContain('listening_wordlimit');
  });
});
