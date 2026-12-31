import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, ArrowUpRight, Volume2 } from 'lucide-react';
import { navigateHash } from '../../app/Router';
import { LookupText } from '../../components/LookupText';
import { playPronunciation } from '../../engine/audioEngine';
import {
  computeConceptAutoRating,
  shuffleConceptOptionsForReview,
} from '../../engine/fsrsScheduler';
import { isSafeQuizKeyEvent, matchChoiceKeyIndex } from '../../engine/quizKeyboard';
import { HIGHLIGHT_ROLE_CLS, SEMANTIC_TOKENS, type HighlightRole } from '../../engine/semanticTokens';
import { playErrorThud, playSuccessDing } from '../../engine/soundEffects';
import type { FsrsCardRecord, SlideHighlightItem } from '../../types/pack';
import { TactileCardDeck, type DeckPushSignal } from '../fsrs/TactileCardDeck';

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
    const cls =
      HIGHLIGHT_ROLE_CLS[sp.item.role as HighlightRole] || HIGHLIGHT_ROLE_CLS.subject;
    nodes.push(
      <mark
        key={`hl_${i}`}
        title={sp.item.label}
        className={`not-italic px-1 rounded-sm ${cls}`}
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

export interface ConceptCardReviewStageProps {
  card: FsrsCardRecord;
  accent?: 'en-GB' | 'en-US' | 'en-AU';
  isPracticeAhead?: boolean;
  practiceAheadRound?: number;
  /** Remaining queue size (drives the TactileCardDeck stacked layers). */
  remainingCount?: number;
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
  practiceAheadRound = 0,
  remainingCount = 1,
  onCommitGrade,
}) => {
  const shownAtRef = useRef<number>(Date.now());
  const [pickedIdx, setPickedIdx] = useState<number | null>(null);
  const [elapsedMs, setElapsedMs] = useState<number>(0);
  const [submitting, setSubmitting] = useState(false);
  const [deckPush, setDeckPush] = useState<DeckPushSignal | null>(null);

  const variants = card.snapshot.conceptVariants;
  const hasVariants = Array.isArray(variants) && variants.length > 0;
  const safeAheadRound = Math.max(0, Math.floor(practiceAheadRound));
  const activeVariantIdx = hasVariants
    ? (Math.max(0, card.reps) + safeAheadRound) % variants.length
    : -1;
  const activeVariant = hasVariants ? variants[activeVariantIdx] : undefined;

  const rawOptions = activeVariant
    ? activeVariant.options
    : card.snapshot.options || card.snapshot.answers;
  const rawCorrectIdx = activeVariant
    ? activeVariant.correctIndex
    : card.snapshot.correctIndex ?? 0;
  const shuffleSeed = activeVariant
    ? `${card.cardId}:var_${activeVariant.variantId || activeVariantIdx}:rep_${card.reps}:ahead_${safeAheadRound}:lapses_${card.lapses}:due_${card.due}`
    : `${card.cardId}:rep_${card.reps}:lapses_${card.lapses}:due_${card.due}`;

  const shuffled = useMemo(
    () =>
      shuffleConceptOptionsForReview(
        rawOptions,
        rawCorrectIdx,
        shuffleSeed,
        card.lastOptionOrder
      ),
    [card.lastOptionOrder, rawCorrectIdx, rawOptions, shuffleSeed]
  );

  useEffect(() => {
    shownAtRef.current = Date.now();
    setPickedIdx(null);
    setElapsedMs(0);
    setSubmitting(false);
  }, [card.cardId, card.reps, card.lapses, safeAheadRound]);

  const answered = pickedIdx !== null;
  const isCorrect = answered && pickedIdx === shuffled.correctIndex;
  const autoRating = computeConceptAutoRating(isCorrect, elapsedMs);

  const rawPickedIdx =
    answered && pickedIdx !== null ? shuffled.rawIndices[pickedIdx] : undefined;
  const matchedOptionDiagnosis =
    answered && !isCorrect && rawPickedIdx !== undefined && activeVariant?.distractorDiagnoses
      ? activeVariant.distractorDiagnoses.find((d) => d.optionIndex === rawPickedIdx)
      : undefined;

  const shouldOfferRemediation =
    answered &&
    !isCorrect &&
    Boolean(card.snapshot.remediationRoute?.targetHash) &&
    (card.lapses >= 2 ||
      (card.consecutiveWrongCount ?? 0) + 1 >= 2 ||
      (card.totalWrongCount ?? 0) + 1 >= 2);

  const handlePickOption = useCallback(
    (idx: number) => {
      if (answered || submitting) return;
      const took = Math.max(0, Date.now() - shownAtRef.current);
      setElapsedMs(took);
      setPickedIdx(idx);
      if (idx === shuffled.correctIndex) {
        playSuccessDing();
      } else {
        playErrorThud();
      }
    },
    [answered, shuffled.correctIndex, submitting]
  );

  const handleContinue = useCallback(
    async (opts?: { fromSwipe?: boolean }) => {
      if (pickedIdx === null || submitting) return;
      setSubmitting(true);
      if (!opts?.fromSwipe) {
        setDeckPush((prev) => ({ dir: autoRating === 1 ? -1 : 1, nonce: (prev?.nonce ?? 0) + 1 }));
      }
      await onCommitGrade({
        ratingNum: autoRating,
        isCorrect,
        elapsedMs,
        shownOptions: shuffled.options,
        pickedOptionText: shuffled.options[pickedIdx] || '',
      });
    },
    [autoRating, elapsedMs, isCorrect, onCommitGrade, pickedIdx, shuffled.options, submitting]
  );

  const handleRemediationJump = async () => {
    const targetHash = card.snapshot.remediationRoute?.targetHash;
    if (pickedIdx === null || submitting || !targetHash) return;
    setSubmitting(true);
    await onCommitGrade({
      ratingNum: autoRating,
      isCorrect: false,
      elapsedMs,
      shownOptions: shuffled.options,
      pickedOptionText: shuffled.options[pickedIdx] || '',
    });
    navigateHash(targetHash);
  };

  useEffect(() => {
    if (submitting) return;
    const onKey = (e: KeyboardEvent) => {
      if (!isSafeQuizKeyEvent(e)) return;

      if (!answered) {
        if (/^[1-4a-d]$/i.test(e.key)) {
          const idx = matchChoiceKeyIndex(e.key, Math.min(4, shuffled.options.length));
          if (idx >= 0) {
            e.preventDefault();
            handlePickOption(idx);
          }
        }
        return;
      }

      if (e.code === 'Space' || e.key === ' ' || e.key === 'Enter') {
        const targetEl = e.target instanceof HTMLElement ? e.target : null;
        const activeEl =
          typeof document !== 'undefined' && document.activeElement instanceof HTMLElement
            ? document.activeElement
            : null;
        const focusedInteractive =
          activeEl?.closest(
            'button:not(:disabled), a[href], summary, [role="tab"], [role="button"]'
          ) ||
          targetEl?.closest(
            'button:not(:disabled), a[href], summary, [role="tab"], [role="button"]'
          );
        if (
          focusedInteractive &&
          !focusedInteractive.hasAttribute('data-concept-continue-btn')
        ) {
          return;
        }
        e.preventDefault();
        void handleContinue();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [answered, handleContinue, handlePickOption, shuffled.options.length, submitting]);

  const badgeText = card.snapshot.conceptBadge || (card.cardType === 'root' ? '核心词根' : '规则巩固');
  const headline = card.snapshot.headline || card.snapshot.word;
  const question = activeVariant?.question || card.snapshot.question || card.snapshot.prompt;
  const why = activeVariant?.whyCorrectZh || card.snapshot.why || card.snapshot.detail || '';
  const exampleSentence = activeVariant?.exampleSentence ?? card.snapshot.exampleSentence;
  const exampleZh = activeVariant?.exampleZh ?? card.snapshot.exampleZh;
  const stemSpeakText = activeVariant?.speakText;
  const semanticToken =
    card.cardType === 'root' ? SEMANTIC_TOKENS.core_word : SEMANTIC_TOKENS.sentence_pattern;
  const hasCjkHeadline = /[\u4e00-\u9fff]/.test(headline);

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <TactileCardDeck
        cardKey={`${card.cardId}:${card.reps}:${card.lapses}:${safeAheadRound}`}
        remainingCount={remainingCount}
        revealed={answered && !submitting}
        allowLeft={answered && !isCorrect}
        allowRight={answered && isCorrect}
        leftLabel="我明白了"
        rightLabel="下一张"
        onSwipeCommit={() => void handleContinue({ fromSwipe: true })}
        pushSignal={deckPush}
        cardAttrs={{ 'data-no-context-ai': !answered ? 'true' : undefined }}
        cardClassName="rounded-2xl bg-[var(--surface-card)] border border-[var(--border-hairline)] shadow-[var(--shadow-card)] p-6 sm:p-9 space-y-6"
      >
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
          <div className="flex items-start justify-between gap-3">
            <div className="text-[15px] sm:text-base font-medium text-[var(--ink-secondary)] leading-relaxed">
              <LookupText text={question} />
            </div>
            {stemSpeakText && (
              <button
                type="button"
                data-concept-speak-btn="true"
                aria-label="朗读题干语音"
                onClick={() =>
                  playPronunciation({ text: stemSpeakText, rate: 0.96, accent })
                }
                className="min-h-[38px] px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-inset)] hover:bg-[var(--brand-subtle)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--brand-text)] inline-flex items-center gap-1.5 shrink-0 transition"
              >
                <Volume2 className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                <span>听音</span>
              </button>
            )}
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
                className={`press-soft w-full min-h-[46px] px-3.5 py-3 rounded-[10px] border text-left text-[15px] leading-[1.6] transition-colors flex items-start gap-3 ${cls}`}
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
            {matchedOptionDiagnosis && (
              <div
                data-concept-option-diagnosis="true"
                className="border-l-2 border-[var(--status-danger)] pl-3.5 py-1 text-[15px] leading-[1.68] text-[var(--ink-primary)] space-y-1"
              >
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--status-danger)]">
                  <AlertTriangle className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>错项病因诊断</span>
                </div>
                <p className="text-[15px] leading-[1.68] text-[var(--ink-secondary)]">
                  <LookupText text={matchedOptionDiagnosis.diagnosisZh} />
                </p>
              </div>
            )}

            <div className="border-l-2 border-[var(--brand-text)]/40 pl-3.5 text-[15px] leading-[1.68] text-[var(--ink-secondary)] space-y-1.5">
              <div className="font-semibold text-[var(--status-success)]">
                正确答案：{shuffled.options[shuffled.correctIndex]}
              </div>
              {why && (
                <p className="text-[15px] leading-[1.68]">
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
                {exampleZh && (
                  <div className="text-xs text-[var(--ink-muted)]">
                    译文：{exampleZh}
                  </div>
                )}
              </div>
            )}

            <div className="pt-1 space-y-2.5">
              {shouldOfferRemediation && (
                <button
                  type="button"
                  data-concept-remediation-btn="true"
                  disabled={submitting}
                  onClick={() => void handleRemediationJump()}
                  className="w-full min-h-[46px] px-5 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition disabled:opacity-45"
                >
                  <span>没吃透？回看原课正反对比切片</span>
                  <ArrowUpRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                </button>
              )}

              {isCorrect ? (
                <button
                  type="button"
                  data-concept-continue-btn="true"
                  disabled={submitting}
                  onClick={() => void handleContinue()}
                  className="w-full min-h-[46px] px-5 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium transition-colors disabled:opacity-45"
                >
                  下一张 (Space / Enter)
                </button>
              ) : (
                <button
                  type="button"
                  data-concept-continue-btn="true"
                  disabled={submitting}
                  onClick={() => void handleContinue()}
                  className="w-full min-h-[46px] px-5 py-2.5 rounded-[10px] bg-[var(--surface-card)] border border-[var(--border-strong)] hover:border-[var(--brand-text)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] text-sm font-medium transition-colors disabled:opacity-45"
                >
                  我明白了 (Space / Enter)
                </button>
              )}
            </div>
          </div>
        )}
      </TactileCardDeck>
    </div>
  );
};
