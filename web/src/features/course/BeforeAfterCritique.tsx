import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookmarkPlus,
  Check,
  CheckCircle2,
  Scissors,
  Volume2,
} from 'lucide-react';
import { LookupText } from '../../components/LookupText';
import { HydraulicCollapse } from '../../components/FluidMotion';
import { addOrGetFsrsCard, buildClozePattern } from '../../db/db';
import { playPronunciation, stopAllAudio } from '../../engine/audioEngine';
import { maskAnswerInContextSentence } from '../../engine/clozeMask';
import type { BeforeAfterCritiqueSpec } from '../../types/v10MasterySchema';

export interface BeforeAfterCritiqueProps {
  spec: BeforeAfterCritiqueSpec;
  unitId: string;
  atomId?: string;
  resetKey?: string;
  accent?: 'en-GB' | 'en-US' | 'en-AU';
  onCompleted?: () => void;
}

export function findNthOccurrenceRange(
  haystack: string,
  needle: string,
  occurrence = 1
): { start: number; end: number } | null {
  if (!needle || occurrence < 1) return null;
  let fromIdx = 0;
  let count = 0;
  while (fromIdx <= haystack.length - needle.length) {
    const found = haystack.indexOf(needle, fromIdx);
    if (found === -1) return null;
    count += 1;
    if (count === occurrence) {
      return { start: found, end: found + needle.length };
    }
    fromIdx = found + needle.length;
  }
  return null;
}

interface IndexedHighlightSpan {
  pointIndex: number;
  start: number;
  end: number;
  variant: 'flaw' | 'upgrade';
}

function renderDraftWithSurgicalSpans(
  draftText: string,
  spans: readonly IndexedHighlightSpan[]
): React.ReactNode {
  if (spans.length === 0) {
    return <LookupText text={draftText} />;
  }
  const sorted = [...spans].sort((a, b) => a.start - b.start);
  const nonOverlapping: IndexedHighlightSpan[] = [];
  for (const sp of sorted) {
    if (nonOverlapping.some((prev) => !(sp.end <= prev.start || sp.start >= prev.end))) {
      continue;
    }
    nonOverlapping.push(sp);
  }

  const nodes: React.ReactNode[] = [];
  let cursor = 0;
  nonOverlapping.forEach((sp, i) => {
    if (sp.start > cursor) {
      nodes.push(
        <span key={`plain_${i}`}>
          <LookupText text={draftText.slice(cursor, sp.start)} />
        </span>
      );
    }
    const cls =
      sp.variant === 'flaw'
        ? 'bg-[var(--status-danger)]/10 text-[var(--ink-primary)] border-b-2 border-[var(--status-danger)]'
        : 'bg-[var(--status-success)]/12 text-[var(--ink-primary)] border-b-2 border-[var(--status-success)] font-medium';
    nodes.push(
      <span
        key={`surg_${sp.pointIndex}_${sp.variant}`}
        data-surgical-span={`${sp.variant}-${sp.pointIndex + 1}`}
        className={`inline px-1 rounded-md transition-colors duration-300 ${cls}`}
      >
        <sup className="mr-1 font-sans font-mono text-xs font-semibold">
          [{sp.pointIndex + 1}]
        </sup>
        <LookupText text={draftText.slice(sp.start, sp.end)} />
      </span>
    );
    cursor = sp.end;
  });

  if (cursor < draftText.length) {
    nodes.push(
      <span key="plain_tail">
        <LookupText text={draftText.slice(cursor)} />
      </span>
    );
  }
  return <>{nodes}</>;
}

export function buildMaskedCollocationFrontSentence(
  exampleEn: string,
  phrase: string
): string {
  const direct = maskAnswerInContextSentence(exampleEn, [phrase], phrase);
  if (direct !== exampleEn) return direct;
  const contentTokens = phrase
    .split(/\s+/)
    .map((w) => w.replace(/[^A-Za-z'-]/g, ''))
    .filter((w) => w.length >= 4);
  if (contentTokens.length > 0) {
    const tokenMasked = maskAnswerInContextSentence(exampleEn, contentTokens);
    if (tokenMasked !== exampleEn) return tokenMasked;
  }
  return buildClozePattern(exampleEn);
}

export const BeforeAfterCritique: React.FC<BeforeAfterCritiqueProps> = ({
  spec,
  unitId,
  atomId,
  resetKey = '',
  accent = 'en-GB',
  onCompleted,
}) => {
  const [revealedCount, setRevealedCount] = useState(0);
  const [enrolledMap, setEnrolledMap] = useState<Record<number, boolean>>({});
  const [enrollingIdx, setEnrollingIdx] = useState<number | null>(null);

  useEffect(() => {
    stopAllAudio();
    setRevealedCount(0);
    setEnrolledMap({});
    setEnrollingIdx(null);
  }, [spec.critiqueId, unitId, resetKey]);

  const totalPoints = spec.surgeryPoints.length;
  const isFullyRevealed = revealedCount >= totalPoints;

  const beforeSpans: IndexedHighlightSpan[] = [];
  for (let i = 0; i < revealedCount; i++) {
    const pt = spec.surgeryPoints[i];
    if (!pt) continue;
    const range = findNthOccurrenceRange(spec.draftBefore, pt.flawedSpan, pt.occurrence);
    if (range) {
      beforeSpans.push({ pointIndex: i, start: range.start, end: range.end, variant: 'flaw' });
    }
  }

  const afterSpans: IndexedHighlightSpan[] = [];
  if (isFullyRevealed) {
    spec.surgeryPoints.forEach((pt, idx) => {
      const range = findNthOccurrenceRange(
        spec.draftAfter,
        pt.upgradedSpan,
        pt.upgradedOccurrence
      );
      if (range) {
        afterSpans.push({ pointIndex: idx, start: range.start, end: range.end, variant: 'upgrade' });
      }
    });
  }

  const handleRevealNext = () => {
    if (revealedCount >= totalPoints) return;
    const next = revealedCount + 1;
    setRevealedCount(next);
    if (next >= totalPoints) onCompleted?.();
  };

  const handleEnrollChunk = async (idx: number) => {
    const chunk = spec.reusableChunks[idx];
    if (!chunk || enrolledMap[idx] || enrollingIdx === idx) return;
    setEnrollingIdx(idx);
    try {
      const slug = chunk.phrase.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 40);
      const itemId = `v10_critique_${spec.critiqueId}_${idx}_${slug || 'chunk'}`;
      const clozePattern = buildClozePattern(chunk.phrase);
      const frontClozeSentence = buildMaskedCollocationFrontSentence(chunk.exampleEn, chunk.phrase);
      await addOrGetFsrsCard({
        itemId,
        source: spec.title,
        cardType: 'colloc',
        snapshot: {
          word: chunk.phrase,
          cardKind: 'writing_collocation',
          prompt: chunk.zh,
          zhHint: chunk.zh,
          answers: [chunk.phrase],
          clozePattern,
          contextSentence: chunk.exampleEn,
          frontClozeSentence,
          detail: chunk.exampleZh ? `${chunk.zh}｜${chunk.exampleZh}` : chunk.zh,
          ...(atomId ? { atomId } : {}),
        },
      });
      setEnrolledMap((prev) => ({ ...prev, [idx]: true }));
    } finally {
      setEnrollingIdx(null);
    }
  };

  return (
    <div
      data-critique-id={spec.critiqueId}
      data-no-context-ai={!isFullyRevealed ? 'true' : undefined}
      className="space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
            <Scissors className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            <span>5.5 → 7.0+ 升格手术解剖</span>
          </span>
          <h3 className="text-[15px] sm:text-base font-semibold text-[var(--ink-primary)]">
            {spec.title}
          </h3>
        </div>
        <span className="text-xs font-mono font-medium text-[var(--ink-muted)] tabular-nums">
          手术解剖 {revealedCount} / {totalPoints}
        </span>
      </div>

      <p className="text-[15px] leading-relaxed text-[var(--ink-secondary)]">
        {spec.promptContextZh}
      </p>

      <div className={isFullyRevealed ? 'grid grid-cols-1 lg:grid-cols-2 gap-5' : 'space-y-4'}>
        <div className="p-4 sm:p-5 rounded-[10px] bg-[var(--surface-inset)]/70 space-y-2.5">
          <div className="text-xs font-semibold text-[var(--status-danger)]">
            {spec.beforeLabel}
          </div>
          <div
            data-critique-draft-before="true"
            className="font-editorial-serif text-[17.5px] sm:text-[18.5px] leading-[1.8] text-[var(--ink-primary)] whitespace-pre-line"
          >
            {renderDraftWithSurgicalSpans(spec.draftBefore, beforeSpans)}
          </div>
        </div>

        {isFullyRevealed && (
          <div className="p-4 sm:p-5 rounded-[10px] bg-[var(--surface-inset)]/70 space-y-2.5 transition-[opacity,transform] duration-[230ms] ease-[cubic-bezier(0.22,1,0.36,1)] starting:opacity-0 starting:translate-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--status-success)] inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>{spec.afterLabel}</span>
              </span>
              {spec.speakTextAfter && (
                <button
                  type="button"
                  data-critique-play-after="true"
                  onClick={() =>
                    playPronunciation({ text: spec.speakTextAfter!, rate: 0.96, accent })
                  }
                  className="min-h-[34px] px-3 py-1 rounded-[10px] bg-[var(--surface-card)] border border-[var(--border-hairline)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--brand-text)] inline-flex items-center gap-1.5 transition"
                >
                  <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>听升格示范</span>
                </button>
              )}
            </div>
            <div
              data-critique-draft-after="true"
              className="font-editorial-serif text-[17.5px] sm:text-[18.5px] leading-[1.8] text-[var(--ink-primary)] whitespace-pre-line"
            >
              {renderDraftWithSurgicalSpans(spec.draftAfter, afterSpans)}
            </div>
          </div>
        )}
      </div>

      {revealedCount > 0 && (
        <div className="space-y-3 pt-1">
          {spec.surgeryPoints.slice(0, revealedCount).map((pt, idx) => (
            <div
              key={pt.pointId}
              data-critique-point={idx + 1}
              className="border-l-2 border-[var(--brand-text)] pl-4 py-1 space-y-1.5 transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] starting:opacity-0 starting:translate-y-1"
            >
              <div className="flex flex-wrap items-center gap-2 text-[13px]">
                <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] font-mono font-semibold text-[var(--ink-primary)]">
                  [{idx + 1}] {pt.criterionBadge}
                </span>
                <span className="font-editorial-serif text-[15px] text-[var(--status-danger)] line-through">
                  {pt.flawedSpan}
                </span>
                <ArrowRight
                  className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-muted)]"
                  aria-hidden="true"
                />
                <span className="font-editorial-serif text-[15px] font-medium text-[var(--status-success)]">
                  {pt.upgradedSpan}
                </span>
              </div>
              <p className="text-[15.5px] text-[var(--ink-secondary)] leading-[1.75]">
                <strong className="text-[var(--ink-primary)] font-medium">失分病灶：</strong>
                {pt.whyWeakZh}
              </p>
              <p className="text-[15.5px] text-[var(--ink-primary)] leading-[1.75]">
                <strong className="text-[var(--brand-text)] font-medium">手术动作：</strong>
                {pt.surgeryActionZh}
              </p>
            </div>
          ))}
        </div>
      )}

      {!isFullyRevealed && (
        <div className="flex justify-end pt-1">
          <button
            type="button"
            data-critique-reveal-next="true"
            onClick={handleRevealNext}
            className="min-h-[44px] px-5 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium inline-flex items-center gap-2 transition active:scale-[0.99]"
          >
            <span>
              揭晓第 {revealedCount + 1} / {totalPoints} 处升格手术
            </span>
            <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
          </button>
        </div>
      )}

      <HydraulicCollapse
        open={isFullyRevealed && spec.reusableChunks.length > 0}
        itemKey={`${spec.critiqueId}:${resetKey}:chunks`}
      >
        <div
          data-critique-reusable-chunks="true"
          className="pt-4 border-t border-[var(--border-hairline)] space-y-3"
        >
          <div className="text-xs font-semibold text-[var(--ink-secondary)]">
            可迁移高分词伙沉淀（一键收入 FSRS 复习库 `colloc:` 卡）：
          </div>
          <div className="divide-y divide-[var(--border-hairline)]">
            {spec.reusableChunks.map((chunk, idx) => {
              const enrolled = Boolean(enrolledMap[idx]);
              return (
                <div
                  key={`${chunk.phrase}_${idx}`}
                  className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="font-editorial-serif text-[16px] font-semibold text-[var(--ink-primary)]">
                        {chunk.phrase}
                      </span>
                      <span className="text-xs text-[var(--ink-secondary)]">{chunk.zh}</span>
                    </div>
                    <p className="font-editorial-serif text-[15px] text-[var(--ink-secondary)] leading-relaxed">
                      <LookupText text={chunk.exampleEn} />
                    </p>
                    {chunk.exampleZh && (
                      <p className="text-xs text-[var(--ink-muted)]">{chunk.exampleZh}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    data-critique-enroll-chunk={idx}
                    disabled={enrolled || enrollingIdx === idx}
                    onClick={() => void handleEnrollChunk(idx)}
                    className={`min-h-[40px] min-w-[116px] justify-center px-3.5 py-2 rounded-[10px] border text-xs font-medium inline-flex items-center gap-1.5 shrink-0 transition ${
                      enrolled
                        ? 'border-[var(--status-success)]/40 bg-[var(--status-success)]/[0.08] text-[var(--status-success)]'
                        : 'border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)]'
                    }`}
                  >
                    {enrolled ? (
                      <>
                        <Check className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        <span>已收入复习库</span>
                      </>
                    ) : (
                      <>
                        <BookmarkPlus className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        <span>收入复习库</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </HydraulicCollapse>
    </div>
  );
};

export default BeforeAfterCritique;
