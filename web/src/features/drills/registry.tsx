import React, { Suspense } from 'react';
import { lazyWithRetry } from '../../app/lazyWithRetry';
import type {
  AudioSpriteRef,
  DrillResult,
  ScaffoldedDrill,
} from '../../types/curriculum';
import { CausalChainDrill } from './CausalChainDrill';
import { DictationDrill } from './DictationDrill';
import { DictoglossDrill } from './DictoglossDrill';
import { GapCompletionDrill } from './GapCompletionDrill';
import { ListeningClozeDrill } from './ListeningClozeDrill';
import { MapLabellingDrill } from './MapLabellingDrill';
import { MatchingDrill } from './MatchingDrill';
import { McqDrill } from './McqDrill';
import { MinimalPairDrill } from './MinimalPairDrill';
import { MultiQuestionDrill } from './MultiQuestionDrill';
import { ParagraphWritingDrill } from './ParagraphWritingDrill';
import { ParaphraseDrill } from './ParaphraseDrill';
import {
  convertSprintDrillToExamPassage,
  PassageExamPlayer,
} from '../reading/PassageExamPlayer';
import { SentenceBuilderDrill } from './SentenceBuilderDrill';
import { ShadowDrill } from './ShadowDrill';
import { SvoSpotterDrill } from './SvoSpotterDrill';
import { TfngDrill } from './TfngDrill';

const LazySpotAndFixDrill = lazyWithRetry(() => import('./SpotAndFixDrill'));
const LazyMicroSentenceComposeDrill = lazyWithRetry(
  () => import('./MicroSentenceComposeDrill')
);
const LazySpeakingCueResponseDrill = lazyWithRetry(
  () => import('./SpeakingCueResponseDrill')
);

export const DRILL_KIND_LABELS: Record<ScaffoldedDrill['kind'], string> = {
  dual_mode_sentence_builder: '连词成句',
  minimal_pair: '最小对立组辨音',
  paraphrase_reflex: '同义替换配对',
  sentence_dictation: '听力整句精听',
  multi_question_passage: '综合篇章理解',
  svo_spotter: '句子主干定位',
  guided_listening_cloze: '听力语境填空',
  tfng_guided: 'TFNG 定位判断',
  causal_chain_builder: '因果论证链',
  speaking_short_shadow: '口语跟读录音',
  map_labelling: '听力地图方位',
  mcq_single: '单项选择',
  mcq_multi: '多项选择',
  matching: '分类配对题',
  matching_headings: '段落标题配对',
  gap_completion: '精准填空',
  reading_endurance_sprint: '20分钟长篇冲刺',
  paragraph_writing: '段落写作检查',
  dictogloss: '范文复原',
  spot_and_fix: '病灶定位与升格改写',
  micro_sentence_compose: '汉译英主动微造句',
  speaking_cue_response: '提示词脱稿开口自述',
};

export interface RenderScaffoldedDrillProps {
  drill: ScaffoldedDrill;
  drillIndex: number;
  lessonId: string;
  audioSpriteRef?: AudioSpriteRef;
  attemptNumber?: number;
  isActive?: boolean;
  deboxed?: boolean;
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
      return (
        <PassageExamPlayer
          passage={convertSprintDrillToExamPassage({
            drillId: `sprint:${rest.lessonId}:${rest.drillIndex}`,
            sourceLessonId: rest.lessonId,
            sourceDrillIndex: rest.drillIndex,
            lessonTitle: drill.title,
            kind: 'reading_endurance_sprint',
            drill,
          })}
          useSoftKeyboard={false}
          embeddedDrillMode
          attemptNumber={rest.attemptNumber}
          isActive={rest.isActive}
          onDrillResult={rest.onResult}
        />
      );
    case 'paragraph_writing':
      return <ParagraphWritingDrill drill={drill} {...rest} />;
    case 'dictogloss':
      return <DictoglossDrill drill={drill} {...rest} />;
    case 'spot_and_fix':
      return (
        <Suspense fallback={null}>
          <LazySpotAndFixDrill drill={drill} {...rest} />
        </Suspense>
      );
    case 'micro_sentence_compose':
      return (
        <Suspense fallback={null}>
          <LazyMicroSentenceComposeDrill drill={drill} {...rest} />
        </Suspense>
      );
    case 'speaking_cue_response':
      return (
        <Suspense fallback={null}>
          <LazySpeakingCueResponseDrill drill={drill} {...rest} />
        </Suspense>
      );
  }
};
