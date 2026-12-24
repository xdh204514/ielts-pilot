import { describe, expect, it } from 'vitest';
import { runLocalWritingCheck } from '../src/engine/writingCheck';

const CLEAN_PARAGRAPH =
  'Overall, it is clear that rail freight capacity expanded markedly over the three-decade period, whereas road haulage grew at a far more modest pace. Consequently, coastal terminals accounted for the largest share of container throughput by 2020.';

describe('E1 Pure-Local Writing Self-Check (1 positive + 1 negative per rule)', () => {
  // Rule 1: Word Count Range
  it('1+ [wordCount] passes when word count lies inside [minWords, maxWords]', () => {
    const res = runLocalWritingCheck({
      text: CLEAN_PARAGRAPH,
      minWords: 30,
      maxWords: 60,
      mustUse: ['account for'],
    });
    expect(res.wordCountOk).toBe(true);
    expect(res.passed).toBe(true);
  });

  it('1- [wordCount] fails when word count is below minWords or above maxWords', () => {
    const tooShort = runLocalWritingCheck({
      text: CLEAN_PARAGRAPH,
      minWords: 60,
      maxWords: 120,
      mustUse: ['account for'],
    });
    expect(tooShort.wordCountOk).toBe(false);
    expect(tooShort.passed).toBe(false);
  });

  // Rule 2: mustUse Target Collocations
  it('2+ [mustUse] passes when target collocations appear (including inflected verb forms)', () => {
    const res = runLocalWritingCheck({
      text: CLEAN_PARAGRAPH,
      minWords: 25,
      maxWords: 60,
      mustUse: ['account for', 'container throughput'],
    });
    expect(res.mustUseOk).toBe(true);
    expect(res.missingMustUse).toEqual([]);
  });

  it('2- [mustUse] fails when a required target collocation is missing', () => {
    const res = runLocalWritingCheck({
      text: CLEAN_PARAGRAPH,
      minWords: 25,
      maxWords: 60,
      mustUse: ['account for', 'alleviate urban congestion'],
    });
    expect(res.mustUseOk).toBe(false);
    expect(res.missingMustUse).toEqual(['alleviate urban congestion']);
    expect(res.passed).toBe(false);
  });

  // Rule 3: Academic Connectors
  it('3+ [connectors] detects academic connectors and their distinct categories', () => {
    const res = runLocalWritingCheck({
      text: CLEAN_PARAGRAPH,
      minWords: 25,
      maxWords: 60,
      mustUse: ['account for'],
    });
    expect(res.connectorsOk).toBe(true);
    expect(res.foundConnectors).toEqual(
      expect.arrayContaining(['overall', 'it is clear that', 'whereas', 'consequently'])
    );
    expect(res.connectorCategories.length).toBeGreaterThanOrEqual(3);
  });

  it('3- [connectors] flags paragraphs containing zero academic connectors', () => {
    const res = runLocalWritingCheck({
      text: 'Public libraries offer quiet reading desks for university students preparing technical papers during autumn evenings.',
      minWords: 10,
      maxWords: 30,
      mustUse: ['quiet reading'],
    });
    expect(res.connectorsOk).toBe(false);
    expect(res.foundConnectors).toEqual([]);
    expect(res.passed).toBe(false);
  });

  // Rule 4: Content-Word Repetition (>= 4x)
  it('4+ [repetition] passes repetitionOk when content words stay varied (< 4 repeats)', () => {
    const res = runLocalWritingCheck({
      text: CLEAN_PARAGRAPH,
      minWords: 25,
      maxWords: 60,
      mustUse: ['account for'],
    });
    expect(res.repetitionOk).toBe(true);
    expect(res.repeatedWords).toEqual([]);
  });

  it('4- [repetition] flags content words repeated >= 4 times', () => {
    const res = runLocalWritingCheck({
      text: 'However, traffic policies reduce traffic delays when commuters avoid traffic corridors and municipal planners price traffic lanes fairly.',
      minWords: 10,
      maxWords: 35,
      mustUse: ['traffic lanes'],
    });
    expect(res.repetitionOk).toBe(false);
    expect(res.repeatedWords[0]).toEqual({ word: 'traffic', count: 4 });
  });

  // Rule 5: Sentence Length Variance (all < 10 words check)
  it('5+ [sentenceVariety] passes when at least one sentence reaches >= 10 words', () => {
    const res = runLocalWritingCheck({
      text: CLEAN_PARAGRAPH,
      minWords: 25,
      maxWords: 60,
      mustUse: ['account for'],
    });
    expect(res.sentenceVarietyOk).toBe(true);
    expect(res.allSentencesUnderTenWords).toBe(false);
  });

  it('5- [sentenceVariety] flags choppy writing where every sentence is under 10 words', () => {
    const res = runLocalWritingCheck({
      text: 'Cities grow fast. However, buses are slow. Therefore, roads clog daily.',
      minWords: 8,
      maxWords: 25,
      mustUse: ['Cities grow'],
    });
    expect(res.allSentencesUnderTenWords).toBe(true);
    expect(res.sentenceVarietyOk).toBe(false);
    expect(res.passed).toBe(false);
  });

  // Rule 6: Mechanics Regex (lowercase start, lowercase i, a + vowel, adjacent duplicate)
  it('6+ [mechanics] passes clean mechanics including phonetic /ju:/ exceptions like "a university"', () => {
    const res = runLocalWritingCheck({
      text: 'Moreover, a university research consortium in a European harbour city published robust findings across thirty coastal stations.',
      minWords: 12,
      maxWords: 30,
      mustUse: ['research consortium'],
    });
    expect(res.mechanicsOk).toBe(true);
    expect(res.mechanicsIssues).toEqual([]);
  });

  it('6- [mechanics] catches lowercase sentence start, standalone "i", "a + vowel", and adjacent duplicate words', () => {
    const res = runLocalWritingCheck({
      text: 'moreover, i believe a effective subsidy on the the commuter rail network reduces carbon emissions substantially.',
      minWords: 10,
      maxWords: 30,
      mustUse: ['carbon emissions'],
    });
    expect(res.mechanicsOk).toBe(false);
    const codes = res.mechanicsIssues.map((x) => x.code);
    expect(codes).toContain('lowercase_sentence_start');
    expect(codes).toContain('lowercase_i');
    expect(codes).toContain('a_before_vowel');
    expect(codes).toContain('repeated_adjacent_word');
    expect(res.passed).toBe(false);
  });
});
