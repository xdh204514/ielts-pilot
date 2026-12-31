import React, { Suspense, useEffect, useState } from 'react';
import { BookOpen, PenLine } from 'lucide-react';
import { lazyWithRetry } from '../../app/lazyWithRetry';
import { LiquidMorphBox, SpringUnderlineTabs } from '../../components/FluidMotion';

const SentenceBuilderView = lazyWithRetry(() =>
  import('./SentenceBuilderView').then((m) => ({ default: m.SentenceBuilderView }))
);
const HundredSentencesView = lazyWithRetry(() =>
  import('../../modules/HundredSentencesView').then((m) => ({
    default: m.HundredSentencesView,
  }))
);

export type SentenceStudioMode = 'builder' | 's100';

export interface SentenceStudioViewProps {
  initialSub?: string;
  initialBuilderGroupId?: string;
  initialS100Category?: string;
  initialLessonId?: string;
  onJumpToGrammarLesson?: (lessonId: string) => void;
  onNotify: (msg: string) => void;
}

function resolveSentenceMode(sub?: string): SentenceStudioMode {
  if (sub === 's100' || sub === 'sentences100') return 's100';
  return 'builder';
}

/**
 * V9 L2 Unified Studio #4 (`#/foundation/sentences`): 句子工坊
 * Dual-mode monochrome segmented switch:
 *   1. `主动造句` (`SentenceBuilderView`, 80 micro-sentences with dual-layer grading)
 *   2. `长难句拆解` (`HundredSentencesView`, 100 sentences with back-translation & 1-click FSRS)
 */
export const SentenceStudioView: React.FC<SentenceStudioViewProps> = ({
  initialSub,
  initialBuilderGroupId,
  initialS100Category,
  initialLessonId,
  onJumpToGrammarLesson,
  onNotify,
}) => {
  const [mode, setMode] = useState<SentenceStudioMode>(() => resolveSentenceMode(initialSub));

  useEffect(() => {
    setMode(resolveSentenceMode(initialSub));
  }, [initialSub]);

  return (
    <div data-foundation-studio="sentences" className="space-y-5">
      <div className="overflow-x-auto">
        <SpringUnderlineTabs
          items={[
            {
              id: 'builder',
              label: '主动造句',
              icon: <PenLine className="w-4 h-4 stroke-[1.75] shrink-0" aria-hidden="true" />,
              className: 'whitespace-nowrap',
              dataAttrs: { 'data-sentence-studio-tab': 'builder' },
            },
            {
              id: 's100',
              label: '长难句拆解',
              icon: <BookOpen className="w-4 h-4 stroke-[1.75] shrink-0" aria-hidden="true" />,
              className: 'whitespace-nowrap',
              dataAttrs: { 'data-sentence-studio-tab': 's100' },
            },
          ]}
          value={mode}
          onChange={(id) => setMode(id as SentenceStudioMode)}
          ariaLabel="句子工坊模式"
        />
      </div>

      <LiquidMorphBox stageKey={mode} direction={mode === 's100' ? 1 : -1}>
      {mode === 'builder' ? (
        <Suspense
          fallback={
            <div className="p-8 text-center text-xs text-[var(--ink-muted)]">
              加载 80 句主动微造句...
            </div>
          }
        >
          <SentenceBuilderView
            initialGroupId={initialBuilderGroupId}
            onJumpToSpine={onJumpToGrammarLesson}
            onNotify={onNotify}
          />
        </Suspense>
      ) : (
        <Suspense
          fallback={
            <div className="p-8 text-center text-xs text-[var(--ink-muted)]">
              加载 100 句长难句拆解...
            </div>
          }
        >
          <HundredSentencesView
            initialCategory={initialS100Category}
            initialSpineLessonId={initialLessonId}
            onOpenSpineLesson={onJumpToGrammarLesson}
            onNotify={onNotify}
          />
        </Suspense>
      )}
      </LiquidMorphBox>
    </div>
  );
};
