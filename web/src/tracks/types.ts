import { buildFlowStepId, PARAPHRASE_BANK_REFLOW_ATOM_ID } from '../db/atomStore';
import type { BenchmarkTrackId, PlanConfigurableModuleId } from '../types/pack';

export type SkillSlotId = 'listening' | 'reading' | 'writing' | 'translation' | 'speaking';

export type TrackRubricId =
  | 'cefr_practical_v1'
  | 'ielts_band9_v1'
  | 'cet4_15pt_v1'
  | 'cet6_15pt_v1';

export interface TrackSkillSpec {
  skillId: SkillSlotId;
  labelZh: string;
  planModuleId: PlanConfigurableModuleId;
  /** Strongly bound to `buildFlowStepId(planModuleId, dayKey)` to eliminate step_output dead-links */
  flowStepPrefix: string;
  rubricId: TrackRubricId;
}

export interface TrackDescriptor {
  trackId: BenchmarkTrackId;
  /** Dynamic slot #3 top/bottom nav label: 综合实战 / 雅思实战 / 四级实战 / 六级实战 */
  navLabelZh: string;
  titleZh: string;
  hasExamCountdown: boolean;
  /** Lazily loaded per active track with content-hash caching */
  packUrl: string;
  skills: ReadonlyArray<TrackSkillSpec>;
  formatTargetScore: (label: string) => string;
  /** Maps track/core error tags back to shared L2 foundation/clinic atoms for cross-track reflow */
  mapErrorToFoundationAtoms: (errorTag: string) => string[];
}

const SENTINEL_DAY_KEY = '0000-00-00';

/**
 * Derives `flowStepPrefix` directly from `buildFlowStepId(planModuleId)` so `TrackSkillSpec.flowStepPrefix`
 * and `isFlowStepCompleted` remain mathematically coupled with zero drift.
 */
export function flowStepPrefixForModule(planModuleId: PlanConfigurableModuleId): string {
  const sample = buildFlowStepId(planModuleId, SENTINEL_DAY_KEY);
  return sample.endsWith(`_${SENTINEL_DAY_KEY}`)
    ? sample.slice(0, -(SENTINEL_DAY_KEY.length + 1))
    : `step_${planModuleId}`;
}

export const SHARED_CORE_ERROR_TO_ATOMS: Readonly<Record<string, readonly string[]>> = {
  // Legacy 12 high-confidence tags (ADR-07)
  plural_omission: ['atom:clinic:spell_plurals'],
  double_consonant: ['atom:clinic:spell_double_consonant'],
  silent_letter: ['atom:clinic:spell_silent_suffixes'],
  vowel_order: ['atom:clinic:spell_silent_suffixes'],
  listening_wordlimit: ['atom:clinic:spell_numbers_currency'],
  listening_distractor: ['atom:clinic:phonetics_l1_1'],
  tfng_overinference: ['atom:clinic:out_discourse_logic'],
  absolute_modifier: ['atom:clinic:out_discourse_logic'],
  subject_reversal: ['atom:syntax:s100_l1'],
  reading_anchor_miss: ['atom:syntax:s100_l2'],
  synonym_paraphrase: [PARAPHRASE_BANK_REFLOW_ATOM_ID],

  // V9 shared `core:*` grammar / phonology / lexical diagnostic tags
  'core:double_predicate': ['atom:clinic:out_double_verb', 'atom:clinic:spine_g10'],
  'core:double_verb': ['atom:clinic:out_double_verb', 'atom:clinic:spine_g10'],
  'core:sva_error': ['atom:clinic:spine_l1_4', 'atom:clinic:out_tense_passive'],
  'core:subject_verb_agreement': ['atom:clinic:spine_l1_4', 'atom:clinic:out_tense_passive'],
  'core:tense_passive': ['atom:clinic:out_tense_passive', 'atom:clinic:spine_l1_6'],
  'core:article_uncountable': ['atom:clinic:out_articles_uncountable'],
  'core:comma_splice': ['atom:clinic:out_punctuation_splice'],
  'core:discourse_logic': ['atom:clinic:out_discourse_logic', 'atom:clinic:spine_l2_3'],
  'core:valency_collocation': ['atom:clinic:spine_g11'],
  'core:nonfinite_clause': ['atom:clinic:spine_g10', 'atom:clinic:spine_l2_4'],
  'core:relative_clause': ['atom:clinic:spine_l2_1'],
  'core:noun_clause': ['atom:clinic:spine_l2_2'],
  'core:long_sentence_backbone': ['atom:syntax:s100_l1', 'atom:clinic:spine_l1_5'],
  'core:paraphrase_miss': [PARAPHRASE_BANK_REFLOW_ATOM_ID],
  'core:spelling_plurals': ['atom:clinic:spell_plurals'],
  'core:spelling_double_consonant': ['atom:clinic:spell_double_consonant'],
  'core:spelling_silent_suffix': ['atom:clinic:spell_silent_suffixes'],
  'core:phonetics_connected_speech': ['atom:clinic:phonetics_l1_1'],
  'core:phonetics_minimal_pairs': ['atom:clinic:phonetics_minimal_pairs'],
};

export function resolveSharedOrSpecificAtoms(
  errorTag: string,
  trackMap: Readonly<Record<string, readonly string[]>>
): string[] {
  const clean = (errorTag || '').trim();
  if (!clean) return [];
  const hit = trackMap[clean] || SHARED_CORE_ERROR_TO_ATOMS[clean];
  if (hit) return [...hit];

  // Fallback pattern inference for forward-compatible namespaced tags
  const suffix = clean.includes(':') ? clean.split(':')[1] || '' : clean;
  if (/double_verb|double_predicate/.test(suffix)) {
    return ['atom:clinic:out_double_verb', 'atom:clinic:spine_g10'];
  }
  if (/sva|agreement/.test(suffix)) {
    return ['atom:clinic:spine_l1_4', 'atom:clinic:out_tense_passive'];
  }
  if (/tense|passive/.test(suffix)) {
    return ['atom:clinic:out_tense_passive'];
  }
  if (/article|uncountable|plural/.test(suffix)) {
    return ['atom:clinic:out_articles_uncountable'];
  }
  if (/splice|punctuation/.test(suffix)) {
    return ['atom:clinic:out_punctuation_splice'];
  }
  if (/cohesion|discourse|logic|register/.test(suffix)) {
    return ['atom:clinic:out_discourse_logic'];
  }
  if (/paraphrase|synonym|matching/.test(suffix)) {
    return [PARAPHRASE_BANK_REFLOW_ATOM_ID];
  }
  if (/phonetic|connected|accent|distractor/.test(suffix)) {
    return ['atom:clinic:phonetics_l1_1'];
  }
  if (/syntax|clause|backbone/.test(suffix)) {
    return ['atom:syntax:s100_l2'];
  }
  return [];
}
