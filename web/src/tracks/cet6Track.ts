import { PARAPHRASE_BANK_REFLOW_ATOM_ID } from '../db/atomStore';
import { CET_SHARED_ERROR_TO_ATOMS } from './cet4Track';
import {
  flowStepPrefixForModule,
  resolveSharedOrSpecificAtoms,
  type TrackDescriptor,
} from './types';

const CET6_ERROR_TO_ATOMS: Readonly<Record<string, readonly string[]>> = {
  ...CET_SHARED_ERROR_TO_ATOMS,
  'cet6:banked_cloze_pos': ['atom:clinic:spine_g11', 'atom:clinic:out_articles_uncountable'],
  'cet6:paragraph_matching': ['atom:syntax:s100_l3', PARAPHRASE_BANK_REFLOW_ATOM_ID],
  'cet6:academic_reading_logic': ['atom:syntax:s100_l5', 'atom:clinic:out_discourse_logic'],
  'cet6:lecture_listening_signpost': ['atom:clinic:phonetics_l1_1', 'atom:clinic:out_discourse_logic'],
  'cet6:writing_argument_depth': ['atom:clinic:out_discourse_logic', 'atom:clinic:spine_g12'],
  'cet6:translation_double_verb': ['atom:clinic:out_double_verb', 'atom:clinic:spine_g10'],
  'cet6:translation_nonfinite': ['atom:clinic:spine_g10', 'atom:clinic:spine_l2_4'],
  'cet6:translation_passive_formal': ['atom:clinic:out_tense_passive', 'atom:clinic:spine_l2_5'],
};

export const cet6Track: TrackDescriptor = {
  trackId: 'cet6',
  navLabelZh: '六级实战',
  titleZh: '大学英语六级（CET-6）实战',
  hasExamCountdown: true,
  packUrl: '/packs/v8/track_cet6.json',
  skills: [
    {
      skillId: 'listening',
      labelZh: '篇章与讲座听力',
      planModuleId: 'listening',
      flowStepPrefix: flowStepPrefixForModule('listening'),
      rubricId: 'cet6_15pt_v1',
    },
    {
      skillId: 'reading',
      labelZh: '选词匹配与深度阅读',
      planModuleId: 'reading',
      flowStepPrefix: flowStepPrefixForModule('reading'),
      rubricId: 'cet6_15pt_v1',
    },
    {
      skillId: 'writing',
      labelZh: '哲理评论与议论写作',
      planModuleId: 'writing',
      flowStepPrefix: flowStepPrefixForModule('writing'),
      rubricId: 'cet6_15pt_v1',
    },
    {
      skillId: 'translation',
      labelZh: '高阶段落汉译英',
      planModuleId: 'sentence_builder',
      flowStepPrefix: flowStepPrefixForModule('sentence_builder'),
      rubricId: 'cet6_15pt_v1',
    },
    {
      skillId: 'speaking',
      labelZh: '六级口语',
      planModuleId: 'speaking',
      flowStepPrefix: flowStepPrefixForModule('speaking'),
      rubricId: 'cet6_15pt_v1',
    },
  ],
  formatTargetScore(label: string): string {
    const clean = (label || '425').trim();
    if (!clean) return 'CET-6 425 分';
    if (/^CET-?6/i.test(clean)) return clean;
    return clean.endsWith('分') ? `CET-6 ${clean}` : `CET-6 ${clean} 分`;
  },
  mapErrorToFoundationAtoms(errorTag: string): string[] {
    return resolveSharedOrSpecificAtoms(errorTag, CET6_ERROR_TO_ATOMS);
  },
};
