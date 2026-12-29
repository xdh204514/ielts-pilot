import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { analyzeSpeakingTranscript } from '../src/engine/speakingMetrics';

describe('speaking transcript local diagnostics (zero pronunciation score, Safari-safe)', () => {
  it('never penalizes bare "like" used as a legitimate verb or preposition', () => {
    const res = analyzeSpeakingTranscript(
      'I like sports and cities like Tokyo, and students like reading books like this.',
      10
    );
    expect(res.wordCount).toBe(14);
    expect(res.fillerTotal).toBe(0);
    expect(res.fillerRatePer100Words).toBe(0);
    expect(res.fillersFound).toEqual([]);
  });

  it('accurately counts real hesitation fillers and multi-word discourse markers plus repeated words', () => {
    const transcript =
      'Um, I think public transport is, sort of, very useful. Public transport saves money, and public transport helps traffic. Uh, you know, public transport is great, I mean erm hmm.';
    const res = analyzeSpeakingTranscript(transcript, 15);
    expect(res.wordCount).toBe(30);
    expect(res.wpm).toBe(120);
    expect(res.fillerTotal).toBe(7);
    expect(res.fillersFound.map((f) => f.phrase)).toEqual(
      expect.arrayContaining(['um', 'uh', 'erm', 'hmm', 'sort of', 'you know', 'i mean'])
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

  it('contains zero Safari-incompatible JS regex lookbehinds (?<= or (?<!) in speakingMetrics, audioEngine, and writingRevisionLoop', () => {
    for (const rel of [
      '../src/engine/speakingMetrics.ts',
      '../src/engine/audioEngine.ts',
      '../src/engine/writingRevisionLoop.ts',
    ]) {
      const src = fs.readFileSync(path.resolve(__dirname, rel), 'utf-8');
      expect(src).not.toMatch(/\(\?<[=!]/);
    }
  });
});
