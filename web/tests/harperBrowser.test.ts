import { describe, expect, it } from 'vitest';
import { checkEnglishWithHarper, resetHarperLoaderForTest } from '../src/engine/harperBrowser';

describe('harperBrowser lazy local grammar hints (never scores)', () => {
  it('returns structured hints without any score field using injected linter', async () => {
    resetHarperLoaderForTest();
    const fakeLinter = {
      setup: async () => {},
      lint: async () => [
        {
          get_problem_text: () => 'teh',
          lint_kind_pretty: () => 'Spelling',
          message: () => 'Did you mean to spell "the" this way?',
          span: () => ({ start: 0, end: 3 }),
          suggestions: () => [{ get_replacement_text: () => 'the' }],
        },
      ],
    };
    const res = await checkEnglishWithHarper('teh library opens early.', async () => fakeLinter);
    expect(res.available).toBe(true);
    expect(res.hints).toHaveLength(1);
    expect(res.hints[0].spanText).toBe('teh');
    expect(res.hints[0].suggestions).toEqual(['the']);
    expect('score' in res).toBe(false);
    expect('band' in res).toBe(false);
  });

  it('degrades gracefully without throwing when WASM fails to initialize', async () => {
    resetHarperLoaderForTest();
    const res = await checkEnglishWithHarper('This is a test sentence.', async () => {
      throw new Error('Out of memory');
    });
    expect(res.available).toBe(false);
    expect(res.hints).toEqual([]);
    expect(res.errorMessage).toContain('Out of memory');
  });

  it('returns empty hints immediately for blank input', async () => {
    const res = await checkEnglishWithHarper('   ');
    expect(res.available).toBe(true);
    expect(res.hints).toEqual([]);
  });
});
