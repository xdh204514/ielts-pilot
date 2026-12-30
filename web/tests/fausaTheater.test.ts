import { describe, expect, it } from 'vitest';
import { parseHashRoute } from '../src/app/Router';
import {
  buildFausaAudioCandidates,
  readFausaProgress,
  searchFausaLines,
  writeFausaProgress,
} from '../src/features/fausa/fausaStore';
import type { FausaManifest } from '../src/features/fausa/types';

const SAMPLE_MANIFEST: FausaManifest = {
  version: '1.0.0',
  episodeCount: 1,
  actCount: 1,
  lineCount: 2,
  episodes: [
    {
      id: 1,
      title: '46 Linden Street',
      titleCn: '林登大街46号',
      acts: [
        {
          actId: 'e01_a1',
          actIndex: 1,
          label: 'Act I',
          audioFile: 'e01_a1.mp3',
          lines: [
            {
              en: 'Excuse me. My name is Richard Stewart.',
              cn: '打扰一下，我叫 Richard Stewart。',
              start: 12.8,
              end: 16.0,
            },
            {
              en: "I'm a photographer.",
              cn: '我是一名摄影师。',
              start: 16.22,
              end: 16.88,
            },
          ],
        },
      ],
    },
  ],
};

describe('Family Album USA Course Tab & Store', () => {
  it('parses V8 #/foundation/immersion and actId hash routes cleanly', () => {
    expect(parseHashRoute('#/foundation/immersion')).toEqual({
      top: 'foundation',
      tab: 'immersion',
      studio: 'immersion',
      course: 'immersion',
      sub: undefined,
      actId: undefined,
    });
    expect(parseHashRoute('#/foundation/immersion/e02_a3')).toEqual({
      top: 'foundation',
      tab: 'immersion',
      studio: 'immersion',
      course: 'immersion',
      sub: 'fausa',
      actId: 'e02_a3',
    });
  });

  it('builds self-hosted R2 audio URL without third-party jsdelivr fallback and searches bilingual lines', () => {
    const urls = buildFausaAudioCandidates('audio-acts/e01_a1.mp3');
    expect(urls).toEqual(['https://audio.204514.xyz/fausa/audio/e01_a1.mp3']);
    expect(urls.every((u) => !u.includes('jsdelivr.net'))).toBe(true);

    const hitsEn = searchFausaLines(SAMPLE_MANIFEST, 'photographer');
    expect(hitsEn).toHaveLength(1);
    expect(hitsEn[0].lineIndex).toBe(1);

    const hitsCn = searchFausaLines(SAMPLE_MANIFEST, '摄影师');
    expect(hitsCn).toHaveLength(1);
    expect(hitsCn[0].actId).toBe('e01_a1');

    writeFausaProgress({ completedActIds: ['e01_a1'], playbackRate: 1.25, subtitleMode: 'en_only' });
    const saved = readFausaProgress();
    expect(saved.completedActIds).toEqual(['e01_a1']);
    expect(saved.playbackRate).toBe(1.25);
    expect(saved.subtitleMode).toBe('en_only');
  });
});
