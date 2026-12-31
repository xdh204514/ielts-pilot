import React from 'react';
import { DualModeSentenceBuilder } from '../../components/DualModeSentenceBuilder';
import type { DrillComponentProps } from './types';

export const SentenceBuilderDrill: React.FC<DrillComponentProps<'dual_mode_sentence_builder'>> = ({
  drill,
  drillIndex,
  lessonId,
  attemptNumber = 1,
  deboxed = false,
  externalKeyboardDetected = false,
  forceKeyboardOnly = false,
  onResult,
}) => {
  return (
    <DualModeSentenceBuilder
      questionId={`${lessonId}_d${drillIndex}`}
      attemptNumber={attemptNumber}
      badge={
        forceKeyboardOnly
          ? '盲敲巩固 · 脱离语块整句复现'
          : `微练 ${drillIndex + 1} · 汉译英双模连词成句`
      }
      zhPrompt={drill.zhPrompt}
      grammarHint={forceKeyboardOnly ? undefined : drill.grammarHint}
      chunks={drill.chunks}
      distractorChunks={drill.distractorChunks}
      fullSentence={drill.fullSentence}
      pattern={drill.pattern}
      length={drill.length}
      source={drill.source}
      deboxed={deboxed}
      externalKeyboardDetected={externalKeyboardDetected}
      forceKeyboardOnly={forceKeyboardOnly}
      onResult={onResult}
    />
  );
};
