import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  clearSpriteCachesForTest,
  inferStageIdFromLessonId,
  loadLessonAudioSprite,
  type LessonAudioSpriteMeta,
} from '../src/engine/spriteAudio';

afterEach(() => {
  clearSpriteCachesForTest();
  vi.restoreAllMocks();
});

describe('spriteAudio engine', () => {
  it('infers stageId from standard V7 lessonId', () => {
    expect(inferStageIdFromLessonId('L4.1')).toBe('stage_4');
    expect(inferStageIdFromLessonId('L6.8')).toBe('stage_6');
    expect(inferStageIdFromLessonId('L1.3')).toBe('stage_1');
    expect(inferStageIdFromLessonId('custom_id')).toBeNull();
  });

  it('loads and caches valid lesson audio sprite metadata', async () => {
    const fakeMeta: LessonAudioSpriteMeta = {
      lessonId: 'L4.1',
      stageId: 'stage_4',
      audioFile: 'L4.1.mp3',
      audioUrl: 'audio/stage_4/L4.1.mp3',
      format: 'mp3',
      durationSec: 42.5,
      audioType: 'synthetic',
      synthesisLabel: '合成语音（Kokoro）',
      cues: [
        {
          cueId: 'L4.1_d0_t0_s0',
          drillIndex: 0,
          drillKind: 'map_labelling',
          turnIndex: 0,
          speaker: 'A',
          voice: 'bf_emma',
          text: 'Welcome to the harbour visitor centre.',
          startSec: 0.15,
          endSec: 2.8,
        },
      ],
    };

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => fakeMeta,
    });
    vi.stubGlobal('fetch', fetchMock);

    const meta1 = await loadLessonAudioSprite('L4.1');
    const meta2 = await loadLessonAudioSprite('L4.1');
    expect(meta1).toEqual(fakeMeta);
    expect(meta2).toEqual(fakeMeta);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('returns null gracefully when SPA HTML fallback or 404 is returned', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      headers: new Headers({ 'content-type': 'text/html' }),
      text: async () => '<!doctype html><html></html>',
    });
    vi.stubGlobal('fetch', fetchMock);

    const meta = await loadLessonAudioSprite('L4.2');
    expect(meta).toBeNull();
  });
});
