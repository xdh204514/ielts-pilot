import { describe, expect, it } from 'vitest';
import { analyzeSpeakingTranscript } from '../src/engine/speakingMetrics';

describe('speaking transcript local diagnostics (zero pronunciation score)', () => {
  it('computes word count, WPM, fillers, and repeated content words', () => {
    const transcript =
      'Um, I think public transport is, like, very useful. Public transport saves money, and public transport helps traffic. Uh, you know, public transport is great.';
    const res = analyzeSpeakingTranscript(transcript, 12);
    expect(res.wordCount).toBe(25);
    expect(res.wpm).toBe(125);
    expect(res.fillerTotal).toBe(4);
    expect(res.fillersFound.map((f) => f.phrase)).toEqual(
      expect.arrayContaining(['um', 'uh', 'like', 'you know'])
    );
    expect(res.repeatedContentWords).toEqual(
      expect.arrayContaining([
        { word: 'public', count: 4 },
        { word: 'transport', count: 4 },
      ])
    );
  });

  it('handles empty transcripts cleanly without WPM division errors', () => {
    const res = analyzeSpeakingTranscript('', 0);
    expect(res.wordCount).toBe(0);
    expect(res.wpm).toBeNull();
    expect(res.fillerTotal).toBe(0);
    expect(res.repeatedContentWords).toEqual([]);
  });
});
