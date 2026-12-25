import React from 'react';
import type { DrillResult, ScaffoldedDrill } from '../../../types/curriculum';
import { CausalChainDrill } from './CausalChainDrill';
import { DictationDrill } from './DictationDrill';
import { GapCompletionDrill } from './GapCompletionDrill';
import { ListeningClozeDrill } from './ListeningClozeDrill';
import { MapLabellingDrill } from './MapLabellingDrill';
import { MatchingDrill } from './MatchingDrill';
import { McqDrill } from './McqDrill';
import { MinimalPairDrill } from './MinimalPairDrill';
import { MultiQuestionDrill } from './MultiQuestionDrill';
import { ParagraphWritingDrill } from './ParagraphWritingDrill';
import { ParaphraseDrill } from './ParaphraseDrill';
import { ReadingEnduranceDrill } from './ReadingEnduranceDrill';
import { SentenceBuilderDrill } from './SentenceBuilderDrill';
import { ShadowDrill } from './ShadowDrill';
import { SvoSpotterDrill } from './SvoSpotterDrill';
import { TfngDrill } from './TfngDrill';

export interface RenderScaffoldedDrillProps {
  drill: ScaffoldedDrill;
  drillIndex: number;
  lessonId: string;
  attemptNumber?: number;
  externalKeyboardDetected?: boolean;
  forceKeyboardOnly?: boolean;
  onResult: (result: DrillResult) => void;
}

export const ScaffoldedDrillRenderer: React.FC<RenderScaffoldedDrillProps> = (props) => {
  const { drill, ...rest } = props;
  switch (drill.kind) {
    case 'dual_mode_sentence_builder':
      return <SentenceBuilderDrill drill={drill} {...rest} />;
    case 'minimal_pair':
      return <MinimalPairDrill drill={drill} {...rest} />;
    case 'paraphrase_reflex':
      return <ParaphraseDrill drill={drill} {...rest} />;
    case 'sentence_dictation':
      return <DictationDrill drill={drill} {...rest} />;
    case 'multi_question_passage':
      return <MultiQuestionDrill drill={drill} {...rest} />;
    case 'svo_spotter':
      return <SvoSpotterDrill drill={drill} {...rest} />;
    case 'guided_listening_cloze':
      return <ListeningClozeDrill drill={drill} {...rest} />;
    case 'tfng_guided':
      return <TfngDrill drill={drill} {...rest} />;
    case 'causal_chain_builder':
      return <CausalChainDrill drill={drill} {...rest} />;
    case 'speaking_short_shadow':
      return <ShadowDrill drill={drill} {...rest} />;
    case 'map_labelling':
      return <MapLabellingDrill drill={drill} {...rest} />;
    case 'mcq_single':
    case 'mcq_multi':
      return <McqDrill drill={drill} {...rest} />;
    case 'matching':
    case 'matching_headings':
      return <MatchingDrill drill={drill} {...rest} />;
    case 'gap_completion':
      return <GapCompletionDrill drill={drill} {...rest} />;
    case 'reading_endurance_sprint':
      return <ReadingEnduranceDrill drill={drill} {...rest} />;
    case 'paragraph_writing':
      return <ParagraphWritingDrill drill={drill} {...rest} />;
  }
};
