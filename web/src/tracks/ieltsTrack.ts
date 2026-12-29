import { PARAPHRASE_BANK_REFLOW_ATOM_ID } from '../db/atomStore';
import {
  flowStepPrefixForModule,
  resolveSharedOrSpecificAtoms,
  type TrackDescriptor,
} from './types';

const IELTS_ERROR_TO_ATOMS: Readonly<Record<string, readonly string[]>> = {
  'ielts:section1_postcode': ['atom:clinic:spell_letters_postcodes'],
  'ielts:section1_dates_days': ['atom:clinic:spell_dates_days'],
  'ielts:section1_numbers_currency': ['atom:clinic:spell_numbers_currency'],
  'ielts:listening_signpost_distractor': ['atom:clinic:phonetics_l1_1'],
  'ielts:reading_tfng_overinference': ['atom:clinic:out_discourse_logic'],
  'ielts:tfng_false_contradiction': ['atom:clinic:out_discourse_logic', 'atom:syntax:s100_l3'],
  'ielts:reading_heading_paraphrase': [PARAPHRASE_BANK_REFLOW_ATOM_ID, 'atom:syntax:s100_l2'],
  'ielts:writing_cohesion': ['atom:clinic:out_discourse_logic', 'atom:clinic:spine_l2_3'],
  'ielts:writing_task_response': ['atom:clinic:out_discourse_logic'],
  'ielts:writing_double_verb': ['atom:clinic:out_double_verb', 'atom:clinic:spine_g10'],
  'ielts:speaking_fluency': ['atom:clinic:phonetics_l1_1', 'atom:clinic:out_discourse_logic'],
  'ielts:speaking_past_tense': ['atom:clinic:out_tense_passive', 'atom:clinic:spine_l1_6'],
};

export const ieltsTrack: TrackDescriptor = {
  trackId: 'ielts',
  navLabelZh: '雅思实战',
  titleZh: '雅思听说读写四科实战',
  hasExamCountdown: true,
  packUrl: '/packs/v8/ielts_drills.json',
  skills: [
    {
      skillId: 'listening',
      labelZh: '听力',
      planModuleId: 'listening',
      flowStepPrefix: flowStepPrefixForModule('listening'),
      rubricId: 'ielts_band9_v1',
    },
    {
      skillId: 'reading',
      labelZh: '阅读',
      planModuleId: 'reading',
      flowStepPrefix: flowStepPrefixForModule('reading'),
      rubricId: 'ielts_band9_v1',
    },
    {
      skillId: 'writing',
      labelZh: '写作',
      planModuleId: 'writing',
      flowStepPrefix: flowStepPrefixForModule('writing'),
      rubricId: 'ielts_band9_v1',
    },
    {
      skillId: 'speaking',
      labelZh: '口语',
      planModuleId: 'speaking',
      flowStepPrefix: flowStepPrefixForModule('speaking'),
      rubricId: 'ielts_band9_v1',
    },
  ],
  formatTargetScore(label: string): string {
    const clean = (label || '6.5').trim();
    if (!clean) return 'Band 6.5';
    return /^band\s+/i.test(clean) ? `Band ${clean.replace(/^band\s+/i, '')}` : `Band ${clean}`;
  },
  mapErrorToFoundationAtoms(errorTag: string): string[] {
    return resolveSharedOrSpecificAtoms(errorTag, IELTS_ERROR_TO_ATOMS);
  },
};
