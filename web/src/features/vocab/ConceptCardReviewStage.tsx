import React, { useEffect, useMemo, useRef, useState } from 'react';
import { LookupText } from '../../components/LookupText';
import { playPronunciation } from '../../engine/audioEngine';
import {
  computeConceptAutoRating,
  shuffleConceptOptionsForReview,
} from '../../engine/fsrsScheduler';
import { playErrorThud, playSuccessDing } from '../../engine/soundEffects';
import type { FsrsCardRecord, SlideHighlightItem } from '../../types/pack';

const HIGHLIGHT_INLINE_CLS: Record<string, string> = {
  subject: 'bg-blue-500/15 text-blue-800 dark:text-blue-200 px-1 rounded font-semibold',
  verb: 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 px-1 rounded font-semibold',
  object: 'bg-indigo-500/15 text-indigo-800 dark:text-indigo-200 px-1 rounded font-semibold',
  modifier: 'bg-amber-500/15 text-amber-900 dark:text-amber-200 px-1 rounded font-semibold',
  signal: 'bg-rose-500/15 text-rose-800 dark:text-rose-200 px-1 rounded font-semibold',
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
    ratingNum: 1 | 3 | 4;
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

  return (
    <div className="space-y-4">
      <div className="rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="px-2.5 py-1 rounded-full bg-indigo-600/12 text-indigo-700 dark:text-indigo-300 font-extrabold">
              {card.cardType === 'root' ? '词根巩固卡' : '要点巩固卡'} · {badgeText}
            </span>
            {card.snapshot.atomId && (
              <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 font-mono font-bold text-slate-600 dark:text-slate-300">
                {card.snapshot.atomId.replace(/^atom:/, '')}
              </span>
            )}
          </div>
          {answered && (
            <span
              className={`px-3 py-1 rounded-full font-bold ${
                isCorrect
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
              }`}
            >
              {isPracticeAhead
                ? '提前练习（不改期）'
                : isCorrect
                  ? autoRating === 4
                    ? '系统自动评分：秒答轻松 (Easy · <5s)'
                    : '系统自动评分：记得良好 (Good)'
                  : '系统自动评分：答错重来 (Again)'}
            </span>
          )}
        </div>

        <div className="space-y-2">
          <div className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-snug">
            {headline}
          </div>
          <div className="text-sm sm:text-base font-semibold text-slate-700 dark:text-slate-200 leading-relaxed">
            <LookupText text={question} />
          </div>
        </div>

        <div className="space-y-2">
          {shuffled.options.map((opt, idx) => {
            const isRightOpt = idx === shuffled.correctIndex;
            const isPickedOpt = idx === pickedIdx;
            let cls =
              'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 hover:border-blue-500';
            if (answered) {
              if (isRightOpt) {
                cls =
                  'border-emerald-500 bg-emerald-500/12 text-emerald-900 dark:text-emerald-200 font-bold';
              } else if (isPickedOpt) {
                cls =
                  'border-rose-500 bg-rose-500/12 text-rose-800 dark:text-rose-200 line-through';
              } else {
                cls = 'border-slate-200 dark:border-slate-800 opacity-55';
              }
            }
            return (
              <button
                key={`${card.cardId}_opt_${idx}`}
                type="button"
                disabled={answered || submitting}
                onClick={() => handlePickOption(idx)}
                className={`w-full p-3.5 rounded-2xl border text-left text-xs sm:text-sm transition flex items-start gap-2.5 ${cls}`}
              >
                <span className="font-mono font-bold shrink-0">
                  {String.fromCharCode(65 + idx)}.
                </span>
                <span className="leading-relaxed">{opt}</span>
              </button>
            );
          })}
        </div>

        {answered && (
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3 animate-fade-up">
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 text-xs sm:text-sm space-y-1.5">
              <div className="font-extrabold text-emerald-700 dark:text-emerald-300">
                正确答案：{shuffled.options[shuffled.correctIndex]}
              </div>
              {why && (
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                  <LookupText text={why} />
                </p>
              )}
            </div>

            {exampleSentence && (
              <div className="p-4 rounded-2xl border border-blue-500/25 bg-blue-600/5 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-extrabold text-blue-700 dark:text-blue-300">
                    原板书例句（高亮考点结构）
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      playPronunciation({ text: exampleSentence, rate: 0.96, accent })
                    }
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-bold"
                  >
                    🔊 听例句
                  </button>
                </div>
                <div className="text-sm sm:text-base font-serif leading-relaxed text-slate-900 dark:text-white">
                  {renderHighlightedExampleSentence(
                    exampleSentence,
                    card.snapshot.exampleHighlights
                  )}
                </div>
                {card.snapshot.exampleZh && (
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    译文：{card.snapshot.exampleZh}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {answered && (
        isCorrect ? (
          <button
            type="button"
            disabled={submitting}
            onClick={() => void handleContinue()}
            className="w-full py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-xs transition disabled:opacity-45"
          >
            下一张 (Space / Enter)
          </button>
        ) : (
          <button
            type="button"
            disabled={submitting}
            onClick={() => void handleContinue()}
            className="w-full py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-sm font-extrabold shadow-xs transition disabled:opacity-45"
          >
            我明白了
          </button>
        )
      )}
    </div>
  );
};
