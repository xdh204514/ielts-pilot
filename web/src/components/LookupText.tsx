import React from 'react';
import {
  extractSentenceContainingWord,
  inferLookupSourceLabelFromContext,
  openGlobalWordLookup,
  sanitizeLookupToken,
} from '../engine/wordLookup';

interface LookupTextProps {
  text: string;
  className?: string;
  sourceLabel?: string;
}

// Matches English words (including internal apostrophes/hyphens like don't, pho-tog-ra-phy, wind-borne)
const WORD_SPLIT_RE = /([A-Za-z][A-Za-z'’·-]{0,28})/g;

export const LookupText: React.FC<LookupTextProps> = ({ text, className, sourceLabel }) => {
  if (!text) return null;
  const parts = text.split(WORD_SPLIT_RE);

  return (
    <span className={className}>
      {parts.map((seg, idx) => {
        if (idx % 2 === 1) {
          // Strip middle-dot syllable markers like PHO·to·graph -> photograph for lookup!
          const deSyllabled = seg.replace(/·/g, '');
          const clean = sanitizeLookupToken(deSyllabled);
          if (clean && (clean.length >= 2 || clean.toLowerCase() === 'a' || clean === 'I')) {
            return (
              <span
                key={idx}
                data-lookup-word={clean}
                onClick={(e) => {
                  if (e.currentTarget.closest('[data-no-lookup="true"]')) return;
                  e.stopPropagation();
                  const forbidContextAi = Boolean(
                    e.currentTarget.closest('[data-no-context-ai="true"]')
                  );
                  const contextSentence = extractSentenceContainingWord(text, clean);
                  const resolvedSource =
                    sourceLabel || inferLookupSourceLabelFromContext(e.currentTarget);
                  openGlobalWordLookup(clean, e.currentTarget.getBoundingClientRect(), {
                    contextSentence,
                    sourceLabel: resolvedSource,
                    forbidContextAi,
                  });
                }}
                className="rounded-xs px-[1px] -mx-[1px] cursor-pointer decoration-[var(--brand-text)]/45 decoration-dotted underline-offset-4 hover:underline hover:bg-[var(--surface-inset)] hover:text-[var(--ink-primary)] active:bg-[var(--brand-subtle)] active:text-[var(--brand-text)] transition-colors"
              >
                {seg}
              </span>
            );
          }
        }
        return <React.Fragment key={idx}>{seg}</React.Fragment>;
      })}
    </span>
  );
};
