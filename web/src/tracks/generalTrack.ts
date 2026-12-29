import { PARAPHRASE_BANK_REFLOW_ATOM_ID } from '../db/atomStore';
import {
  flowStepPrefixForModule,
  resolveSharedOrSpecificAtoms,
  type TrackDescriptor,
} from './types';

const GENERAL_ERROR_TO_ATOMS: Readonly<Record<string, readonly string[]>> = {
  'general:listening_connected_speech': ['atom:clinic:phonetics_l1_1'],
  'general:listening_minimal_pairs': ['atom:clinic:phonetics_minimal_pairs'],
  'general:reading_long_clause': ['atom:syntax:s100_l2', 'atom:clinic:spine_l1_5'],
  'general:reading_paraphrase': [PARAPHRASE_BANK_REFLOW_ATOM_ID],
  'general:writing_register_tone': ['atom:clinic:spine_g12', 'atom:clinic:out_discourse_logic'],
  'general:writing_double_verb': ['atom:clinic:out_double_verb', 'atom:clinic:spine_g10'],
  'general:writing_comma_splice': ['atom:clinic:out_punctuation_splice'],
  'general:speaking_tense_consistency': ['atom:clinic:out_tense_passive'],
  'general:speaking_fluency_chunks': ['atom:clinic:phonetics_l1_1', 'atom:clinic:spine_l1_4'],
};

export const generalTrack: TrackDescriptor = {
  trackId: 'general',
  navLabelZh: '综合实战',
  titleZh: '日常与职场英语综合实战',
  hasExamCountdown: false,
  packUrl: '/packs/v8/track_general.json',
  skills: [
    {
      skillId: 'listening',
      labelZh: '多场景精听',
      planModuleId: 'listening',
      flowStepPrefix: flowStepPrefixForModule('listening'),
      rubricId: 'cefr_practical_v1',
    },
    {
      skillId: 'reading',
      labelZh: '外刊与纪实阅读',
      planModuleId: 'reading',
      flowStepPrefix: flowStepPrefixForModule('reading'),
      rubricId: 'cefr_practical_v1',
    },
    {
      skillId: 'writing',
      labelZh: '职场邮件与实用写作',
      planModuleId: 'writing',
      flowStepPrefix: flowStepPrefixForModule('writing'),
      rubricId: 'cefr_practical_v1',
    },
    {
      skillId: 'speaking',
      labelZh: '汇报与情景沟通',
      planModuleId: 'speaking',
      flowStepPrefix: flowStepPrefixForModule('speaking'),
      rubricId: 'cefr_practical_v1',
    },
  ],
  formatTargetScore(label: string): string {
    const clean = (label || 'B2').trim();
    if (!clean) return 'CEFR B2';
    return /^CEFR\s+/i.test(clean) ? clean.toUpperCase() : `CEFR ${clean.toUpperCase()}`;
  },
  mapErrorToFoundationAtoms(errorTag: string): string[] {
    return resolveSharedOrSpecificAtoms(errorTag, GENERAL_ERROR_TO_ATOMS);
  },
};
