import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { describe, expect, it, vi } from 'vitest';
import { registerAudioStopHook, stopAllAudio } from '../src/engine/audioEngine';
import { resolveDefaultEdgeApiOrigin } from '../src/engine/ttsProviders';
import {
  injectLookupDictForTests,
  lookupEnglishWord,
  resolveWordSync,
  sanitizeLookupToken,
  type LookupDictPack,
} from '../src/engine/wordLookup';
import { buildSlideTutorClipboardPrompt } from '../src/providers/aiCoach';
// @ts-expect-error Edge JS module without TS declarations
import { isAllowedOrigin, onRequestOptions, onRequestPost } from '../functions/api/tutor.js';

const MOCK_DICT: LookupDictPack = {
  version: '7.2.0',
  entries: {
    photograph: {
      p: '/ˈfəʊtəɡrɑːf/',
      s: 'PHO·to·graph',
      pos: 'n. / v.',
      zh: '照片，相片；拍照',
      cefr: 'A1',
      note: '重音在首音节 PHO',
    },
    record: {
      p: '/ˈrekɔːd/',
      s: 'REC·ord',
      pos: 'n. / v.',
      zh: '记录，记载；唱片',
      cefr: 'A2',
    },
    city: {
      p: '/ˈsɪti/',
      s: 'CIT·y',
      pos: 'n.',
      zh: '城市，都市',
      cefr: 'A1',
    },
    stop: {
      p: '/stɒp/',
      s: 'stop',
      pos: 'v. / n.',
      zh: '停止，阻止；车站',
      cefr: 'A1',
    },
    specialize: {
      p: '/ˈspeʃəlaɪz/',
      s: 'SPE·cial·ize',
      pos: 'v.',
      zh: '专门研究，专攻',
      cefr: 'B2',
    },
    go: {
      p: '/ɡəʊ/',
      s: 'go',
      pos: 'v.',
      zh: '去，前往；进行',
      cefr: 'A1',
    },
    wind: {
      p: '/wɪnd/',
      s: 'wind',
      pos: 'n.',
      zh: '风，气流',
      cefr: 'A1',
    },
    borne: {
      p: '/bɔːn/',
      s: 'borne',
      pos: 'adj.',
      zh: '由……传播的，携带的',
      cefr: 'C1',
    },
  },
  inflections: {
    went: ['go', '过去式'],
  },
};

describe('Word Lookup Engine & Grounded Slide Tutor', () => {
  it('sanitizes punctuation and resolves direct, inflected, UK/US, clitic, and compound words', async () => {
    expect(sanitizeLookupToken('“photography,”')).toBe('photography');
    expect(sanitizeLookupToken('12345')).toBe('');

    // Irregular inflection table
    const went = resolveWordSync('went', MOCK_DICT);
    expect(went?.headword).toBe('go');
    expect(went?.inflectionNote).toBe('过去式');

    // Regular -ed, -ies, doubled consonant -ed
    expect(resolveWordSync('recorded', MOCK_DICT)?.headword).toBe('record');
    expect(resolveWordSync('cities', MOCK_DICT)?.headword).toBe('city');
    expect(resolveWordSync('stopped', MOCK_DICT)?.headword).toBe('stop');

    // Possessive clitic
    expect(resolveWordSync("city's", MOCK_DICT)?.headword).toBe('city');

    // UK -ise -> US -ize bridge
    expect(resolveWordSync('specialised', MOCK_DICT)?.headword).toBe('specialize');

    // Hyphenated compound decomposition
    const comp = resolveWordSync('wind-borne', MOCK_DICT);
    expect(comp?.compoundParts?.map((c) => c.word)).toEqual(['wind', 'borne']);

    // Async lookup via injected pack
    injectLookupDictForTests(MOCK_DICT);
    const asyncRes = await lookupEnglishWord('Photographs!');
    expect(asyncRes?.headword).toBe('photograph');
    expect(asyncRes?.syllables).toBe('PHO·to·graph');
    injectLookupDictForTests(null);
  });

  it('builds strictly grounded zero-jargon tutor clipboard prompts', () => {
    const prompt = buildSlideTutorClipboardPrompt({
      lessonTitle: 'L1.1 听说语音底盘',
      headline: '功能词隐身术',
      explanation: '语法小词弱读成央元音',
      plainAnalogy: '英语像打鼓，实义词重敲，小词轻滑',
      stepByStep: ['第一步：重读名词动词', '第二步：弱读介词冠词'],
      question: '还是没懂央元音怎么发音？',
    });
    expect(prompt).toContain('禁用生硬语言学术语');
    expect(prompt).toContain('英语像打鼓');
    expect(prompt).toContain('还是没懂央元音怎么发音？');
  });

  it('enforces Origin allowlist and returns graceful 503 when /api/tutor has no backend key', async () => {
    expect(isAllowedOrigin('https://ielts.204514.xyz')).toBe(true);
    expect(isAllowedOrigin('https://xdh204514.github.io')).toBe(true);
    expect(isAllowedOrigin('https://ielts-pilot.pages.dev')).toBe(true);
    expect(isAllowedOrigin('https://evil.example.com')).toBe(false);

    const badOpt = await onRequestOptions({
      request: new Request('https://ielts.204514.xyz/api/tutor', {
        method: 'OPTIONS',
        headers: { Origin: 'https://evil.example.com' },
      }),
    });
    expect(badOpt.status).toBe(403);

    const goodPost = await onRequestPost({
      request: new Request('https://ielts.204514.xyz/api/tutor', {
        method: 'POST',
        headers: {
          Origin: 'https://ielts.204514.xyz',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question: '举个小例子',
          slideContext: '本卡讲义内容',
        }),
      }),
      env: {},
    });
    expect(goodPost.status).toBe(503);
    expect(goodPost.headers.get('Access-Control-Allow-Origin')).toBe('https://ielts.204514.xyz');
  });

  it('validates production 25k-30k lookup_dict.json (<950KB gzip), content-hash manifest sync, Safari lookbehind hygiene, and audio stop hooks', () => {
    const dictPath = path.resolve(__dirname, '../public/packs/lookup_dict.json');
    const rawBuf = fs.readFileSync(dictPath);
    const gzBytes = zlib.gzipSync(rawBuf, { level: 9 }).byteLength;
    expect(gzBytes).toBeLessThan(950 * 1024);

    const realPack = JSON.parse(rawBuf.toString('utf-8')) as LookupDictPack;
    const keys = Object.keys(realPack.entries);
    expect(keys.length).toBeGreaterThanOrEqual(25000);
    expect(keys.length).toBeLessThanOrEqual(30000);

    const manifest = JSON.parse(
      fs.readFileSync(path.resolve(__dirname, '../public/packs/v8/manifest.json'), 'utf-8')
    ) as { contentVersions: Record<string, string> };
    expect(manifest.contentVersions.lookup_dict).toBe(realPack.version);

    for (const [k, row] of Object.entries(realPack.entries)) {
      expect(/^[a-z]/.test(k)).toBe(true);
      expect(Boolean(row.pos && row.pos.trim())).toBe(true);
      expect(Boolean(row.zh && row.zh.trim())).toBe(true);
      if (row.p) {
        expect(row.p.includes('ә')).toBe(false);
        expect(row.p.includes(':')).toBe(false);
      }
    }

    // Lossless seed preservation + newly merged ECDICT & CMUdict stress-aligned academic headwords
    expect(realPack.entries.mitigate?.note).toContain('mitigate');
    expect(realPack.entries.accomodation?.pos).toBe('错拼提示');
    expect(realPack.entries.commemorate?.s).toBe('com·ME·mo·rate');
    expect(realPack.entries.jurisdiction?.zh).toBeTruthy();

    // Zero Safari-crashing regex lookbehinds in wordLookup.ts, byocEngine.ts, and gradeEnglishInput.ts
    for (const relSrc of [
      '../src/engine/wordLookup.ts',
      '../src/engine/byocEngine.ts',
      '../src/engine/gradeEnglishInput.ts',
    ]) {
      const code = fs.readFileSync(path.resolve(__dirname, relSrc), 'utf-8');
      expect(code).not.toContain('(?<=');
      expect(code).not.toContain('(?<!');
    }

    const rec = resolveWordSync('recorded', realPack);
    expect(rec?.headword).toBe('record');
    expect(rec?.pos).toContain('v.');
    expect(rec?.zh).toContain('录制');

    const oct = resolveWordSync('octopuses', realPack);
    expect(oct?.headword).toBe('octopus');

    expect(resolveDefaultEdgeApiOrigin('xdh204514.github.io')).toBe('https://ielts.204514.xyz');
    expect(resolveDefaultEdgeApiOrigin('ielts.204514.xyz')).toBe('.');

    const hook = vi.fn();
    const unsub = registerAudioStopHook(hook);
    stopAllAudio();
    expect(hook).toHaveBeenCalledTimes(1);
    unsub();
  });
});
