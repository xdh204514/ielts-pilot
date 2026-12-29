import type { ErrorTag, ItemProgressRecord, LegacyErrorTag } from '../types/pack';
import { shuffleArray } from './shuffle';

const TWO_DAYS_MS = 2 * 24 * 3600 * 1000;

export const ERROR_TAG_TO_LISTENING_TAGS: Record<LegacyErrorTag, string[]> &
  Partial<Record<ErrorTag, string[]>> = {
  plural_omission: ['plural', 'context_cloze'],
  double_consonant: ['double_consonant', 'silent_letter'],
  vowel_order: ['ei_ie', 'ance_ence', 'able_ible'],
  slow_reflex: ['days_months', 'numbers', 'dates'],
  listening_distractor: ['context_cloze', 'currency_time', 'letter_spelling'],
  listening_wordlimit: ['context_cloze', 'plural'],
  tfng_overinference: ['scene_campus_research', 'scene_science_technology'],
  reading_anchor_miss: ['scene_environment_wildlife', 'scene_business_economics'],
  synonym_paraphrase: ['context_cloze', 'scene_campus_research'],
  silent_letter: ['silent_letter', 'double_consonant'],
  absolute_modifier: ['context_cloze', 'plural'],
  subject_reversal: ['context_cloze', 'currency_time'],
};

export const ERROR_TAG_TO_READING_TRAPS: Record<LegacyErrorTag, string[]> &
  Partial<Record<ErrorTag, string[]>> = {
  tfng_overinference: [
    'comparative_unmentioned',
    'cause_unmentioned',
    'purpose_unmentioned',
    'consequence_unmentioned',
    'scope_unmentioned',
    'detail_unmentioned',
    'reaction_unmentioned',
  ],
  'ielts:tfng_false_contradiction': [
    'polarity_contradiction',
    'comparative_contradiction',
    'mechanism_contradiction',
    'trend_contradiction',
    'absolute_modifier',
    'subject_reversal',
  ],
  reading_anchor_miss: ['synonym_paraphrase', 'polarity_contradiction'],
  plural_omission: ['synonym_paraphrase'],
  double_consonant: ['synonym_paraphrase'],
  vowel_order: ['synonym_paraphrase'],
  slow_reflex: ['comparative_unmentioned'],
  listening_distractor: ['polarity_contradiction'],
  listening_wordlimit: ['absolute_modifier'],
  synonym_paraphrase: ['synonym_paraphrase'],
  silent_letter: ['synonym_paraphrase'],
  absolute_modifier: ['absolute_modifier', 'polarity_contradiction'],
  subject_reversal: ['subject_reversal', 'comparative_contradiction'],
};

/**
 * C2 Item Picker:
 * Priority:
 *  1. Unseen items (never practiced) — deterministically shuffled with `seed`
 *  2. Mistake items whose last attempt was >= 2 days ago — oldest `updatedAt` first
 *  3. Mastered items — least-recently practiced (`updatedAt` ascending) first
 *  4. Recent mistakes (< 2 days ago) — only as final fallback if pool < n
 */
export function pickItems<T extends { itemId: string }>(
  pool: readonly T[],
  progressMap: ReadonlyMap<string, Pick<ItemProgressRecord, 'status' | 'updatedAt'>>,
  n: number,
  nowMs: number = Date.now(),
  seed: string | number = nowMs
): T[] {
  if (n <= 0 || pool.length === 0) return [];

  const unseen: T[] = [];
  const matureMistakes: Array<{ item: T; updatedAt: number }> = [];
  const mastered: Array<{ item: T; updatedAt: number }> = [];
  const recentMistakes: Array<{ item: T; updatedAt: number }> = [];

  for (const item of pool) {
    const prog = progressMap.get(item.itemId);
    if (!prog) {
      unseen.push(item);
      continue;
    }
    if (prog.status === 'mistake') {
      if (nowMs - prog.updatedAt >= TWO_DAYS_MS) {
        matureMistakes.push({ item, updatedAt: prog.updatedAt });
      } else {
        recentMistakes.push({ item, updatedAt: prog.updatedAt });
      }
    } else {
      mastered.push({ item, updatedAt: prog.updatedAt });
    }
  }

  const shuffledUnseen = shuffleArray(unseen, `pick:${seed}`).items;
  matureMistakes.sort((a, b) => a.updatedAt - b.updatedAt);
  mastered.sort((a, b) => a.updatedAt - b.updatedAt);
  recentMistakes.sort((a, b) => a.updatedAt - b.updatedAt);

  const ordered: T[] = [
    ...shuffledUnseen,
    ...matureMistakes.map((x) => x.item),
    ...mastered.map((x) => x.item),
    ...recentMistakes.map((x) => x.item),
  ];

  return ordered.slice(0, Math.min(n, ordered.length));
}
