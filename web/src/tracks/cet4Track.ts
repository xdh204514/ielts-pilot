import { PARAPHRASE_BANK_REFLOW_ATOM_ID } from '../db/atomStore';
import {
  flowStepPrefixForModule,
  resolveSharedOrSpecificAtoms,
  type TrackDescriptor,
} from './types';

export const CET_SHARED_ERROR_TO_ATOMS: Readonly<Record<string, readonly string[]>> = {
  'cet:banked_cloze_pos': ['atom:clinic:spine_l1_4', 'atom:clinic:out_articles_uncountable'],
  'cet:paragraph_matching': ['atom:syntax:s100_l2', PARAPHRASE_BANK_REFLOW_ATOM_ID],
  'cet:translation_double_verb': ['atom:clinic:out_double_verb', 'atom:clinic:spine_g10'],
  'cet:translation_tense_voice': ['atom:clinic:out_tense_passive', 'atom:clinic:spine_l2_5'],
  'cet:translation_comma_splice': ['atom:clinic:out_punctuation_splice'],
  'cet:listening_news_lead': ['atom:clinic:phonetics_l1_1'],
  'cet4:banked_cloze_pos': ['atom:clinic:spine_l1_4', 'atom:clinic:out_articles_uncountable'],
  'cet4:banked_cloze_inflection': ['atom:clinic:out_tense_passive', 'atom:clinic:spell_plurals'],
  'cet4:paragraph_matching': ['atom:syntax:s100_l2', PARAPHRASE_BANK_REFLOW_ATOM_ID],
  'cet4:careful_reading_inference': ['atom:clinic:out_discourse_logic', 'atom:syntax:s100_l1'],
  'cet4:listening_news_keyfact': ['atom:clinic:phonetics_l1_1'],
  'cet4:writing_cohesion': ['atom:clinic:out_discourse_logic', 'atom:clinic:spine_l2_3'],
  'cet4:translation_double_verb': ['atom:clinic:out_double_verb', 'atom:clinic:spine_g10'],
  'cet4:translation_sva': ['atom:clinic:spine_l1_4', 'atom:clinic:out_tense_passive'],
  'cet4:translation_clause_order': ['atom:clinic:spine_l2_1', 'atom:clinic:spine_l1_5'],
};

export const cet4Track: TrackDescriptor = {
  trackId: 'cet4',
  navLabelZh: '四级实战',
  titleZh: '大学英语四级（CET-4）实战',
  hasExamCountdown: true,
  packUrl: '/packs/v8/track_cet4.json',
  skills: [
    {
      skillId: 'listening',
      labelZh: '新闻与对话听力',
      planModuleId: 'listening',
      flowStepPrefix: flowStepPrefixForModule('listening'),
      rubricId: 'cet4_15pt_v1',
    },
    {
      skillId: 'reading',
      labelZh: '选词填空与仔细阅读',
      planModuleId: 'reading',
      flowStepPrefix: flowStepPrefixForModule('reading'),
      rubricId: 'cet4_15pt_v1',
    },
    {
      skillId: 'writing',
      labelZh: '应用文与提纲写作',
      planModuleId: 'writing',
      flowStepPrefix: flowStepPrefixForModule('writing'),
      rubricId: 'cet4_15pt_v1',
    },
    {
      skillId: 'translation',
      labelZh: '段落汉译英',
      planModuleId: 'sentence_builder',
      flowStepPrefix: flowStepPrefixForModule('sentence_builder'),
      rubricId: 'cet4_15pt_v1',
    },
    {
      skillId: 'speaking',
      labelZh: '四级口语',
      planModuleId: 'speaking',
      flowStepPrefix: flowStepPrefixForModule('speaking'),
      rubricId: 'cet4_15pt_v1',
    },
  ],
  formatTargetScore(label: string): string {
    const clean = (label || '425').trim();
    if (!clean) return 'CET-4 425 分';
    if (/^CET-?4/i.test(clean)) return clean;
    return clean.endsWith('分') ? `CET-4 ${clean}` : `CET-4 ${clean} 分`;
  },
  mapErrorToFoundationAtoms(errorTag: string): string[] {
    return resolveSharedOrSpecificAtoms(errorTag, CET_SHARED_ERROR_TO_ATOMS);
  },
};
