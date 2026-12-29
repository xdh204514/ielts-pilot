import React, { Suspense, useEffect, useState } from 'react';
import { lazyWithRetry } from '../../app/lazyWithRetry';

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
 * Dual-mode toggle:
 *   1. `主动造句（输出与四六级翻译底座）` (`SentenceBuilderView`, 80 micro-sentences with dual-layer grading)
 *   2. `长难句拆解（深度阅读底座）` (`HundredSentencesView`, 100 sentences with back-translation & 1-click FSRS)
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
    <div data-foundation-studio="sentences" className="space-y-4">
      <div className="border-b border-slate-200 dark:border-slate-800 overflow-x-auto">
        <div className="flex items-center gap-1 min-w-max">
          <button
            type="button"
            data-sentence-studio-tab="builder"
            onClick={() => setMode('builder')}
            className={`px-3.5 py-2.5 text-xs sm:text-sm font-extrabold border-b-2 -mb-px transition whitespace-nowrap ${
              mode === 'builder'
                ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            ✍️ 主动造句（输出与四六级翻译底座）
          </button>
          <button
            type="button"
            data-sentence-studio-tab="s100"
            onClick={() => setMode('s100')}
            className={`px-3.5 py-2.5 text-xs sm:text-sm font-extrabold border-b-2 -mb-px transition whitespace-nowrap ${
              mode === 's100'
                ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            🦴 长难句拆解（深度阅读底座）
          </button>
        </div>
      </div>

      {mode === 'builder' ? (
        <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">加载 80 句主动微造句...</div>}>
          <SentenceBuilderView
            initialGroupId={initialBuilderGroupId}
            onJumpToSpine={onJumpToGrammarLesson}
            onNotify={onNotify}
          />
        </Suspense>
      ) : (
        <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">加载 100 句长难句拆解...</div>}>
          <HundredSentencesView
            initialCategory={initialS100Category}
            initialSpineLessonId={initialLessonId}
            onOpenSpineLesson={onJumpToGrammarLesson}
            onNotify={onNotify}
          />
        </Suspense>
      )}
    </div>
  );
};
