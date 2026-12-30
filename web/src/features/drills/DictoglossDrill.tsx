import React, { useState } from 'react';
import type { DictoglossEvaluationReport } from '../../engine/dictoglossEngine';
import { DictoglossPlayer } from '../writing/DictoglossPlayer';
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
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
          范文复原
        </span>
        <div className="text-[15px] sm:text-[16px] font-semibold text-[var(--ink-primary)]">
          {drill.title || 'Band 7+ 范文挖空复原练习'}
        </div>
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
