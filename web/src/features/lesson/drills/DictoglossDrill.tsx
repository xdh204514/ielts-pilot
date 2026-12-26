import React, { useState } from 'react';
import type { DictoglossEvaluationReport } from '../../../engine/dictoglossEngine';
import { DictoglossPlayer } from '../../writing/DictoglossPlayer';
import type { DrillComponentProps } from './types';

export const DictoglossDrill: React.FC<DrillComponentProps<'dictogloss'>> = ({
  drill,
  lessonId,
  onResult,
}) => {
  const [finished, setFinished] = useState(false);

  const handleCompleted = (rep: DictoglossEvaluationReport) => {
    if (finished) return;
    setFinished(true);
    const ratio = rep.totalBlanks > 0 ? rep.acceptedCount / rep.totalBlanks : 1;
    // Pass first-try credit when >= 60% blanks reconstructed accurately
    const passed = ratio >= 0.6;
    onResult({
      correct: passed,
      attempts: 1,
      hintsUsed: 0,
      revealed: false,
    });
  };

  return (
    <div className="space-y-3">
      <div className="text-xs font-bold text-violet-700 dark:text-violet-300">
        {drill.title || 'Band 7+ 范文复原（Dictogloss）'}
      </div>
      <DictoglossPlayer
        paragraph={drill.paragraph}
        sourceTitle={`${lessonId} · ${drill.title}`}
        readSeconds={drill.readSeconds}
        lessonId={lessonId}
        onCompleted={handleCompleted}
      />
    </div>
  );
};
