import React, { Suspense, useEffect, useState } from 'react';
import { BookOpen, PenLine } from 'lucide-react';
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
        <div
          className="inline-flex items-center gap-1 rounded-xl bg-[var(--surface-inset)] p-1 min-w-max"
          role="tablist"
          aria-label="句子工坊模式"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'builder'}
            data-sentence-studio-tab="builder"
            onClick={() => setMode('builder')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-[10px] text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${
              mode === 'builder'
                ? 'bg-[var(--surface-card)] text-[var(--brand-text)] font-medium shadow-2xs'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <PenLine className="w-4 h-4 stroke-[1.75] shrink-0" aria-hidden="true" />
            <span>主动造句</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 's100'}
            data-sentence-studio-tab="s100"
            onClick={() => setMode('s100')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-[10px] text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${
              mode === 's100'
                ? 'bg-[var(--surface-card)] text-[var(--brand-text)] font-medium shadow-2xs'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <BookOpen className="w-4 h-4 stroke-[1.75] shrink-0" aria-hidden="true" />
            <span>长难句拆解</span>
          </button>
        </div>
      </div>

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
    </div>
  );
};
