import React from 'react';
import type { DrillResult, ScaffoldedDrill } from '../../../types/curriculum';
import { CausalChainDrill } from './CausalChainDrill';
import { DictationDrill } from './DictationDrill';
import { ListeningClozeDrill } from './ListeningClozeDrill';
import { MultiQuestionDrill } from './MultiQuestionDrill';
import { ParaphraseDrill } from './ParaphraseDrill';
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
  }
};
