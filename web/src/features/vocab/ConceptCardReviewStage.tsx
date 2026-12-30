import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { LookupText } from '../../components/LookupText';
import { playPronunciation } from '../../engine/audioEngine';
import {
  computeConceptAutoRating,
  shuffleConceptOptionsForReview,
} from '../../engine/fsrsScheduler';
import { SEMANTIC_TOKENS } from '../../engine/semanticTokens';
import { playErrorThud, playSuccessDing } from '../../engine/soundEffects';
import type { FsrsCardRecord, SlideHighlightItem } from '../../types/pack';

const HIGHLIGHT_INLINE_CLS: Record<string, string> = {
  subject: 'bg-[var(--brand-subtle)] text-[var(--brand-text)] px-1 rounded-sm font-semibold',
  verb: 'bg-[var(--surface-inset)] text-[var(--ink-primary)] underline decoration-[var(--brand-text)]/60 underline-offset-4 px-1 rounded-sm font-semibold',
  object: 'bg-[var(--brand-subtle)] text-[var(--brand-text)] px-1 rounded-sm font-semibold',
  modifier: 'bg-[var(--surface-inset)] text-[var(--ink-primary)] px-1 rounded-sm font-medium',
  signal: 'bg-[var(--surface-inset)] text-[var(--brand-text)] underline decoration-dotted underline-offset-4 px-1 rounded-sm font-semibold',
};

export function renderHighlightedExampleSentence(
  sentence: string,
  highlights?: readonly SlideHighlightItem[]
): React.ReactNode {
  if (!highlights || highlights.length === 0) {
    return <LookupText text={sentence} />;
  }

  type Span = { start: number; end: number; item: SlideHighlightItem };
  const spans: Span[] = [];
  const lowerSent = sentence.toLowerCase();

  for (const h of highlights) {
    const needle = h.text.trim();
    if (!needle) continue;
    const idx = lowerSent.indexOf(needle.toLowerCase());
    if (idx < 0) continue;
    const end = idx + needle.length;
    if (spans.some((s) => !(end <= s.start || idx >= s.end))) continue;
    spans.push({ start: idx, end, item: h });
  }

  if (spans.length === 0) {
    return <LookupText text={sentence} />;
  }

  spans.sort((a, b) => a.start - b.start);
  const nodes: React.ReactNode[] = [];
  let cursor = 0;

  spans.forEach((sp, i) => {
    if (sp.start > cursor) {
      nodes.push(
        <LookupText key={`plain_${i}`} text={sentence.slice(cursor, sp.start)} />
      );
    }
    const cls = HIGHLIGHT_INLINE_CLS[sp.item.role] || HIGHLIGHT_INLINE_CLS.subject;
    nodes.push(
      <mark
        key={`hl_${i}`}
        title={sp.item.label}
        className={`not-italic ${cls}`}
      >
        <LookupText text={sentence.slice(sp.start, sp.end)} />
      </mark>
    );
    cursor = sp.end;
  });

  if (cursor < sentence.length) {
    nodes.push(<LookupText key="plain_tail" text={sentence.slice(cursor)} />);
  }
  return <>{nodes}</>;
}

interface ConceptCardReviewStageProps {
  card: FsrsCardRecord;
  accent?: 'en-GB' | 'en-US' | 'en-AU';
  isPracticeAhead?: boolean;
  onCommitGrade: (params: {
    ratingNum: 1 | 3;
    isCorrect: boolean;
    elapsedMs: number;
    shownOptions: string[];
    pickedOptionText: string;
  }) => Promise<void>;
}

export const ConceptCardReviewStage: React.FC<ConceptCardReviewStageProps> = ({
  card,
  accent = 'en-GB',
  isPracticeAhead = false,
  onCommitGrade,
}) => {
  const shownAtRef = useRef<number>(Date.now());
  const [pickedIdx, setPickedIdx] = useState<number | null>(null);
  const [elapsedMs, setElapsedMs] = useState<number>(0);
  const [submitting, setSubmitting] = useState(false);

  const rawOptions = card.snapshot.options || card.snapshot.answers;
  const rawCorrectIdx = card.snapshot.correctIndex ?? 0;

  const shuffled = useMemo(
    () =>
      shuffleConceptOptionsForReview(
        rawOptions,
        rawCorrectIdx,
        `${card.cardId}:rep_${card.reps}:lapses_${card.lapses}:due_${card.due}`,
        card.lastOptionOrder
      ),
    [card.cardId, card.due, card.lapses, card.lastOptionOrder, card.reps, rawCorrectIdx, rawOptions]
  );

  useEffect(() => {
    shownAtRef.current = Date.now();
    setPickedIdx(null);
    setElapsedMs(0);
    setSubmitting(false);
  }, [card.cardId, card.reps, card.lapses]);

  const answered = pickedIdx !== null;
  const isCorrect = answered && pickedIdx === shuffled.correctIndex;
  const autoRating = computeConceptAutoRating(isCorrect, elapsedMs);

  const handlePickOption = (idx: number) => {
    if (answered || submitting) return;
    const took = Math.max(0, Date.now() - shownAtRef.current);
    setElapsedMs(took);
    setPickedIdx(idx);
    if (idx === shuffled.correctIndex) {
      playSuccessDing();
    } else {
      playErrorThud();
    }
  };

  const handleContinue = async () => {
    if (pickedIdx === null || submitting) return;
    setSubmitting(true);
    await onCommitGrade({
      ratingNum: autoRating,
      isCorrect,
      elapsedMs,
      shownOptions: shuffled.options,
      pickedOptionText: shuffled.options[pickedIdx] || '',
    });
  };

  useEffect(() => {
    if (!answered || !isCorrect || submitting) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.key === 'Enter') {
        e.preventDefault();
        void handleContinue();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const badgeText = card.snapshot.conceptBadge || (card.cardType === 'root' ? '核心词根' : '规则巩固');
  const headline = card.snapshot.headline || card.snapshot.word;
  const question = card.snapshot.question || card.snapshot.prompt;
  const why = card.snapshot.why || card.snapshot.detail || '';
  const exampleSentence = card.snapshot.exampleSentence;
  const semanticToken =
    card.cardType === 'root' ? SEMANTIC_TOKENS.core_word : SEMANTIC_TOKENS.sentence_pattern;
  const hasCjkHeadline = /[\u4e00-\u9fff]/.test(headline);

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] p-6 sm:p-9 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
              <span
                className={`w-1.5 h-1.5 rounded-full shrink-0 ${semanticToken.dotCls}`}
                aria-hidden="true"
              />
              <span>
                {card.cardType === 'root' ? '词根巩固卡' : '要点巩固卡'} · {badgeText}
              </span>
            </span>
            {card.snapshot.atomId && (
              <span className="px-2 py-1 rounded-md bg-[var(--surface-inset)] font-mono text-xs font-medium text-[var(--ink-muted)]">
                {card.snapshot.atomId.replace(/^atom:/, '')}
              </span>
            )}
          </div>
          {answered && (
            <span
              className={`px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-xs font-medium ${
                isPracticeAhead
                  ? 'text-[var(--ink-secondary)]'
                  : isCorrect
                    ? 'text-[var(--status-success)]'
                    : 'text-[var(--status-danger)]'
              }`}
            >
              {isPracticeAhead
                ? '提前练习（不改期）'
                : isCorrect
                  ? '系统自动评分：记得良好 (Good)'
                  : '系统自动评分：答错重来 (Again)'}
            </span>
          )}
        </div>

        <div className="space-y-2.5">
          <div
            className={
              hasCjkHeadline
                ? 'text-2xl sm:text-[28px] font-semibold tracking-tight text-[var(--ink-primary)] leading-snug'
                : 'font-editorial-serif text-3xl sm:text-[34px] font-semibold tracking-tight text-[var(--ink-primary)] leading-tight'
            }
          >
            {headline}
          </div>
          <div className="text-[15px] sm:text-base font-medium text-[var(--ink-secondary)] leading-relaxed">
            <LookupText text={question} />
          </div>
        </div>

        <div className="space-y-2">
          {shuffled.options.map((opt, idx) => {
            const isRightOpt = idx === shuffled.correctIndex;
            const isPickedOpt = idx === pickedIdx;
            let cls =
              'border-[var(--border-hairline)] bg-[var(--surface-card)] hover:border-[var(--brand-text)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)]';
            if (answered) {
              if (isRightOpt) {
                cls =
                  'border-[var(--status-success)] bg-[var(--status-success)]/[0.07] text-[var(--ink-primary)] font-medium';
              } else if (isPickedOpt) {
                cls =
                  'border-[var(--status-danger)] bg-[var(--status-danger)]/[0.07] text-[var(--status-danger)] line-through';
              } else {
                cls = 'border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-muted)] opacity-55';
              }
            }
            return (
              <button
                key={`${card.cardId}_opt_${idx}`}
                type="button"
                disabled={answered || submitting}
                onClick={() => handlePickOption(idx)}
                className={`w-full min-h-[46px] px-3.5 py-3 rounded-[10px] border text-left text-[15px] leading-[1.6] transition flex items-start gap-3 ${cls}`}
              >
                <span className="w-6 h-6 rounded-md bg-[var(--surface-inset)] text-xs font-mono font-medium text-[var(--ink-secondary)] inline-flex items-center justify-center shrink-0 mt-0.5">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="leading-relaxed">{opt}</span>
              </button>
            );
          })}
        </div>

        {answered && (
          <div className="pt-5 border-t border-[var(--border-hairline)] space-y-4 animate-fade-up">
            <div className="border-l-2 border-[var(--brand-text)]/40 pl-3.5 text-sm leading-relaxed text-[var(--ink-secondary)] space-y-1.5">
              <div className="font-semibold text-[var(--status-success)]">
                正确答案：{shuffled.options[shuffled.correctIndex]}
              </div>
              {why && (
                <p className="leading-relaxed">
                  <LookupText text={why} />
                </p>
              )}
            </div>

            {exampleSentence && (
              <div className="pt-3 border-t border-[var(--border-hairline)] space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-[var(--ink-muted)]">
                    原板书例句（高亮考点结构）
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      playPronunciation({ text: exampleSentence, rate: 0.96, accent })
                    }
                    className="px-2.5 py-1.5 rounded-[10px] bg-[var(--surface-inset)] hover:bg-[var(--brand-subtle)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--brand-text)] inline-flex items-center gap-1.5 transition"
                  >
                    <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>听例句</span>
                  </button>
                </div>
                <div className="font-editorial-serif italic text-[17px] leading-relaxed text-[var(--ink-secondary)]">
                  {renderHighlightedExampleSentence(
                    exampleSentence,
                    card.snapshot.exampleHighlights
                  )}
                </div>
                {card.snapshot.exampleZh && (
                  <div className="text-xs text-[var(--ink-muted)]">
                    译文：{card.snapshot.exampleZh}
                  </div>
                )}
              </div>
            )}

            <div className="pt-1">
              {isCorrect ? (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleContinue()}
                  className="w-full min-h-[46px] px-5 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium transition disabled:opacity-45"
                >
                  下一张 (Space / Enter)
                </button>
              ) : (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleContinue()}
                  className="w-full min-h-[46px] px-5 py-2.5 rounded-[10px] bg-[var(--surface-card)] border border-[var(--border-strong)] hover:border-[var(--brand-text)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] text-sm font-medium transition disabled:opacity-45"
                >
                  我明白了
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
