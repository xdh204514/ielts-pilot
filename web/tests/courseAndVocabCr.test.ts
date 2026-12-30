import fs from 'node:fs';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  buildClinicHash,
  buildDeckHash,
  buildPracticeHash,
  parseHashRoute,
} from '../src/app/Router';
import { db, isListeningLexicalWordItem } from '../src/db/db';
import {
  classifyVocabRowStatus,
  computeVocabDeckOverview,
} from '../src/features/vocab/vocabCatalogHelpers';
import type { CorpusPack } from '../src/types/pack';

const WEB_ROOT = path.resolve(__dirname, '..');
const STARTER_PATH = path.join(WEB_ROOT, 'public/packs/starter_public.json');

describe('V8 Fixed 4+1 Routes, Unified Vocab Deck Reservoir & Naming Hygiene', () => {
  const starter = JSON.parse(fs.readFileSync(STARTER_PATH, 'utf-8')) as CorpusPack;

  beforeEach(async () => {
    await db.fsrsCards.clear();
    await db.reviewLogs.clear();
    await db.itemProgress.clear();
  });

  it('excludes non-word dictation entries (digits, dates, postcodes, currency, surnames) from lexical word count', () => {
    const lexicalWords = starter.listening.filter(isListeningLexicalWordItem);
    expect(lexicalWords.length).toBeGreaterThan(450);
    expect(lexicalWords.length).toBeLessThan(starter.listening.length);

    expect(isListeningLexicalWordItem({ word: '250', tags: ['numbers'] })).toBe(false);
    expect(isListeningLexicalWordItem({ word: '14th October', tags: ['dates'] })).toBe(false);
    expect(isListeningLexicalWordItem({ word: 'SW14 8PR', tags: ['letter_spelling'] })).toBe(false);
    expect(isListeningLexicalWordItem({ word: 'Hargrave', tags: ['letter_spelling'] })).toBe(false);
    expect(isListeningLexicalWordItem({ word: 'accommodation', tags: ['double_consonant'] })).toBe(true);
    expect(isListeningLexicalWordItem({ word: 'Wednesday', tags: ['letter_spelling', 'days_months'] })).toBe(true);
  });

  it('parses all V8 4+1 domain routes cleanly without V6/V7 compatibility baggage', () => {
    expect(parseHashRoute('')).toEqual({ top: 'today' });
    expect(parseHashRoute('#/today')).toEqual({ top: 'today' });
    expect(parseHashRoute('#/foundation')).toEqual({
      top: 'foundation',
      tab: 'vocab',
      studio: undefined,
      course: undefined,
      sub: undefined,
      actId: undefined,
    });
    expect(parseHashRoute('#/foundation/clinic')).toEqual({
      top: 'foundation',
      tab: 'clinic',
      studio: 'grammar',
      course: 'grammar',
      sub: 'checkpoints',
      actId: undefined,
    });
    expect(parseHashRoute('#/foundation/immersion/ep01_act1')).toEqual({
      top: 'foundation',
      tab: 'immersion',
      studio: 'immersion',
      course: 'immersion',
      sub: 'fausa',
      actId: 'ep01_act1',
    });
    expect(parseHashRoute('#/ielts/listening')).toEqual({
      top: 'benchmark',
      trackId: 'ielts',
      skill: 'listening',
      drillId: undefined,
    });
    expect(parseHashRoute('#/me/deck?from=today')).toEqual({
      top: 'review',
      section: 'due',
      from: 'today',
    });
    expect(parseHashRoute('#/settings/backup')).toEqual({
      top: 'me',
      tab: 'account',
      focus: 'backup',
    });
    expect(parseHashRoute('#/settings/about')).toEqual({
      top: 'me',
      tab: 'guide',
    });
    expect(parseHashRoute('#/settings/about?section=fsrs')).toEqual({
      top: 'me',
      tab: 'guide',
      section: 'fsrs',
    });
    expect(parseHashRoute('#/settings/unknown?section=fsrs')).toEqual({
      top: 'me',
      tab: 'preferences',
      section: 'fsrs',
    });
    expect(parseHashRoute(buildClinicHash('atom:clinic:spell_double_consonant', 'foundation'))).toEqual({
      top: 'clinic',
      atomId: 'atom:clinic:spell_double_consonant',
      from: 'foundation',
    });
    expect(buildPracticeHash({ module: 'fsrs', from: 'today' })).toBe(
      buildDeckHash({ from: 'today' })
    );

    const practiceHash = buildPracticeHash({
      module: 'reading',
      itemIds: ['r_01', 'r_02'],
      from: 'ielts',
    });
    expect(parseHashRoute(practiceHash)).toEqual({
      top: 'practice',
      module: 'reading',
      itemIds: ['r_01', 'r_02'],
      filterTag: undefined,
      writingMode: undefined,
      from: 'ielts',
    });
  });

  it('computes deck overview stats accurately with V8 cardType values', () => {
    const now = 1_700_000_000_000;
    const overview = computeVocabDeckOverview(
      [
        {
          cardId: 'vocab:i1',
          itemId: 'i1',
          source: '词汇阶梯',
          cardType: 'vocab',
          snapshot: { word: 'alpha', cardKind: 'reading_synonym', prompt: 'alpha', answers: ['甲'] },
          due: now - 1000,
          stability: 0,
          difficulty: 0,
          elapsed_days: 0,
          scheduled_days: 0,
          learning_steps: 0,
          reps: 0,
          lapses: 0,
          state: 0,
        },
        {
          cardId: 'vocab:i2',
          itemId: 'i2',
          source: '词汇阶梯',
          cardType: 'vocab',
          snapshot: { word: 'beta', cardKind: 'reading_synonym', prompt: 'beta', answers: ['乙'] },
          due: now + 3600_000,
          stability: 28,
          difficulty: 4,
          elapsed_days: 10,
          scheduled_days: 28,
          learning_steps: 0,
          reps: 4,
          lapses: 0,
          state: 2,
        },
      ],
      now
    );
    expect(overview).toEqual({
      total: 2,
      dueToday: 1,
      mastered: 1,
      newCount: 1,
      conceptCount: 0,
      dueConceptToday: 0,
      nextDueMs: now + 3600_000,
    });
    expect(classifyVocabRowStatus(undefined)).toBe('unenrolled');
  });

  it('enforces unified naming and ZERO bare React.lazy() across web/src', () => {
    const forbidden = [
      '分级' + '核心词库',
      '词伙' + '总表',
      '分仓' + '词库',
      '背' + '词库',
      '四千' + '词库',
      '记忆' + '词库',
    ];
    const srcRoot = path.join(WEB_ROOT, 'src');
    const hits: string[] = [];
    const bareLazyHits: string[] = [];

    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walk(full);
        } else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) {
          const content = fs.readFileSync(full, 'utf-8');
          const rel = path.relative(WEB_ROOT, full);
          for (const term of forbidden) {
            if (content.includes(term)) {
              hits.push(`${rel} -> ${term}`);
            }
          }
          if (rel !== 'src/app/lazyWithRetry.ts' && /\bReact\.lazy\s*\(/.test(content)) {
            bareLazyHits.push(rel);
          }
        }
      }
    };
    walk(srcRoot);
    expect(hits).toEqual([]);
    expect(bareLazyHits).toEqual([]);
  });
});
