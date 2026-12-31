import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  Table2,
  Volume2,
  X,
} from 'lucide-react';
import { LookupText } from '../../components/LookupText';
import { playPronunciation } from '../../engine/audioEngine';
import { HIGHLIGHT_ROLE_CLS, type HighlightRole } from '../../engine/semanticTokens';
import { playErrorThud, playKeyClick, playSuccessDing } from '../../engine/soundEffects';
import type { ScaffoldedDrill } from '../../types/curriculum';
import type { SlideHighlightItem } from '../../types/pack';
import type {
  ContrastivePair,
  DiagnosticQuickCheckStrict,
  MasteryReferenceTable,
} from '../../types/v10MasterySchema';

const OPTION_LETTERS = 'ABCD';

export function countEnglishWords(text?: string | null): number {
  if (!text) return 0;
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function extractDrillPassageWordCount(drill: ScaffoldedDrill, isFinal = false): number {
  switch (drill.kind) {
    case 'multi_question_passage':
    case 'reading_endurance_sprint':
      return countEnglishWords(drill.paragraphs.map((p) => p.text).join(' '));
    case 'matching':
    case 'matching_headings': {
      const hasAudio = drill.kind === 'matching' && Boolean(drill.audioScript?.length);
      if (hasAudio && !isFinal) return 0;
      return drill.paragraphs
        ? countEnglishWords(drill.paragraphs.map((p) => p.text).join(' '))
        : 0;
    }
    case 'mcq_single':
    case 'mcq_multi': {
      const hasAudio = Boolean(drill.audioScript?.length);
      if (hasAudio && !isFinal) return 0;
      return countEnglishWords(drill.passage);
    }
    case 'gap_completion':
      return drill.source === 'reading' ? countEnglishWords(drill.passage) : 0;
    case 'tfng_guided':
      return countEnglishWords(drill.passageSnippet);
    default:
      return 0;
  }
}

export function renderHighlightedText(
  sentence: string,
  highlights?: readonly SlideHighlightItem[]
): React.ReactNode {
  if (!highlights || highlights.length === 0) {
    return <LookupText text={sentence} />;
  }

  type Span = { start: number; end: number; item: SlideHighlightItem };
  const spans: Span[] = [];
  const lower = sentence.toLowerCase();

  for (const hl of highlights) {
    const needle = hl.text.trim();
    if (!needle) continue;
    let idx = sentence.indexOf(needle);
    if (idx < 0) idx = lower.indexOf(needle.toLowerCase());
    if (idx < 0) continue;
    const end = idx + needle.length;
    if (spans.some((s) => !(end <= s.start || idx >= s.end))) continue;
    spans.push({ start: idx, end, item: hl });
  }

  if (spans.length === 0) {
    return <LookupText text={sentence} />;
  }

  spans.sort((a, b) => a.start - b.start);
  const nodes: React.ReactNode[] = [];
  let pos = 0;

  spans.forEach((sp, i) => {
    if (sp.start > pos) {
      nodes.push(
        <span key={`plain_${i}`}>
          <LookupText text={sentence.slice(pos, sp.start)} />
        </span>
      );
    }
    const cls = HIGHLIGHT_ROLE_CLS[sp.item.role as HighlightRole] || HIGHLIGHT_ROLE_CLS.modifier;
    nodes.push(
      <span
        key={`hl_${i}`}
        title={sp.item.label || undefined}
        className={`inline px-1 rounded-md ${cls}`}
      >
        <LookupText text={sentence.slice(sp.start, sp.end)} />
        {sp.item.label && (
          <sup className="ml-1 px-1.5 py-0.5 rounded-md text-xs font-sans font-medium bg-[var(--surface-card)] border border-[var(--border-hairline)] text-[var(--ink-muted)] select-none">
            {sp.item.label}
          </sup>
        )}
      </span>
    );
    pos = sp.end;
  });

  if (pos < sentence.length) {
    nodes.push(
      <span key="plain_tail">
        <LookupText text={sentence.slice(pos)} />
      </span>
    );
  }
  return <>{nodes}</>;
}

export const ContrastivePairBlock: React.FC<{
  pair: ContrastivePair;
  accent?: 'en-GB' | 'en-US' | 'en-AU';
}> = ({ pair, accent = 'en-GB' }) => {
  const rightSpeakText = pair.speakRightText || pair.audioCompare?.sayRight || '';
  const wrongSpeakText = pair.audioCompare?.sayLeft || '';
  const rightSpeed = pair.audioCompare?.speedRight ?? 0.96;
  const wrongSpeed = pair.audioCompare?.speedLeft ?? 0.96;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="border-l-2 border-[var(--status-danger)] pl-4 py-1.5 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--status-danger)]">
            <X className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            <span>典型误区对撞</span>
          </span>
          {wrongSpeakText && (
            <button
              type="button"
              onClick={() => playPronunciation({ text: wrongSpeakText, rate: wrongSpeed, accent })}
              className="min-h-[34px] px-2.5 py-1 rounded-[10px] bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)] inline-flex items-center gap-1 transition hover:text-[var(--ink-primary)]"
            >
              <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>{pair.audioCompare?.labelLeft || '听误读'}</span>
            </button>
          )}
        </div>
        <p className="font-editorial-serif text-[16px] sm:text-[17px] leading-[1.7] text-[var(--ink-primary)] line-through decoration-[var(--status-danger)]/60">
          <LookupText text={pair.wrongSentence} />
        </p>
        <p className="text-xs sm:text-sm leading-relaxed text-[var(--ink-secondary)]">
          {pair.wrongNoteZh}
        </p>
      </div>

      <div className="border-l-2 border-[var(--status-success)] pl-4 py-1.5 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--status-success)]">
            <Check className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            <span>高分地道机制</span>
          </span>
          {rightSpeakText && (
            <button
              type="button"
              onClick={() => playPronunciation({ text: rightSpeakText, rate: rightSpeed, accent })}
              className="min-h-[34px] px-2.5 py-1 rounded-[10px] bg-[var(--surface-inset)] hover:bg-[var(--brand-subtle)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--brand-text)] inline-flex items-center gap-1 transition"
            >
              <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>{pair.audioCompare?.labelRight || '听示范'}</span>
            </button>
          )}
        </div>
        <p className="font-editorial-serif text-[16px] sm:text-[17px] leading-[1.7] text-[var(--ink-primary)]">
          {renderHighlightedText(pair.rightSentence, pair.highlights)}
        </p>
        <p className="text-xs sm:text-sm leading-relaxed text-[var(--ink-secondary)]">
          {pair.rightNoteZh}
        </p>
      </div>
    </div>
  );
};

export const ReferenceTableDrawer: React.FC<{
  table: MasteryReferenceTable;
  open: boolean;
  onToggle: () => void;
}> = ({ table, open, onToggle }) => (
  <div className="pt-3 border-t border-[var(--border-hairline)] space-y-3">
    <button
      type="button"
      data-reference-table-toggle={table.tableId}
      aria-expanded={open}
      onClick={onToggle}
      className="min-h-[40px] px-3.5 py-2 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-inset)] hover:border-[var(--border-strong)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] inline-flex items-center gap-2 transition"
    >
      <Table2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
      <span>{table.toggleLabelZh}</span>
      <ChevronDown
        className={`w-3.5 h-3.5 stroke-[1.75] transition-transform ${open ? 'rotate-180' : ''}`}
        aria-hidden="true"
      />
    </button>

    {open && (
      <div
        data-reference-table-body={table.tableId}
        className="overflow-x-auto rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-inset)]/50 p-3"
      >
        <table className="w-full text-left text-xs sm:text-sm border-collapse">
          <thead>
            <tr className="border-b border-[var(--border-strong)] text-[var(--ink-muted)]">
              {table.columns.map((col) => (
                <th key={col} className="py-2 px-2.5 font-medium">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-hairline)]">
            {table.rows.map((row, rIdx) => (
              <tr key={rIdx} className="text-[var(--ink-primary)]">
                {row.map((cell, cIdx) => (
                  <td
                    key={cIdx}
                    className={`py-2 px-2.5 ${cIdx === 0 ? 'font-editorial-serif font-medium' : ''}`}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </div>
);

export interface DiagnosticQuickCheckCardProps {
  check: DiagnosticQuickCheckStrict;
  resetKey: string;
  badgeLabel?: string;
  accent?: 'en-GB' | 'en-US' | 'en-AU';
  onSolved: (meta: { firstAttemptCorrect: boolean; attempts: number }) => void;
}

export const DiagnosticQuickCheckCard: React.FC<DiagnosticQuickCheckCardProps> = ({
  check,
  resetKey,
  badgeLabel = '即时微判别（答对解锁下一步）',
  accent = 'en-GB',
  onSolved,
}) => {
  const [wrongPickedIdx, setWrongPickedIdx] = useState<number | null>(null);
  const [triedWrongIndices, setTriedWrongIndices] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);

  useEffect(() => {
    setWrongPickedIdx(null);
    setTriedWrongIndices([]);
    setSolved(false);
  }, [check.questionId, resetKey]);

  const activeDiagnosis =
    !solved && wrongPickedIdx !== null
      ? check.distractorDiagnoses.find((d) => d.optionIndex === wrongPickedIdx)
      : undefined;

  const handleSelectOption = (idx: number) => {
    if (solved) return;
    playKeyClick();
    if (idx === check.correctIndex) {
      playSuccessDing();
      setSolved(true);
      setWrongPickedIdx(null);
      onSolved({
        firstAttemptCorrect: triedWrongIndices.length === 0,
        attempts: triedWrongIndices.length + 1,
      });
      return;
    }

    playErrorThud();
    setWrongPickedIdx(idx);
    setTriedWrongIndices((prev) => (prev.includes(idx) ? prev : [...prev, idx]));
  };

  return (
    <div
      data-quickcheck-id={check.questionId}
      data-no-context-ai={!solved ? 'true' : undefined}
      className="pt-4 border-t border-[var(--border-hairline)] space-y-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
          {badgeLabel}
        </span>
        {check.speakText && (
          <button
            type="button"
            onClick={() => playPronunciation({ text: check.speakText!, rate: 0.96, accent })}
            className="min-h-[36px] px-3 py-1 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] inline-flex items-center gap-1.5 transition"
          >
            <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            <span>听微验语音</span>
          </button>
        )}
      </div>

      <div className="font-editorial-serif text-[16px] sm:text-[17px] leading-[1.65] text-[var(--ink-primary)]">
        <LookupText text={check.question} />
      </div>

      <div className="space-y-2">
        {check.options.map((opt, idx) => {
          const isCorrectOpt = idx === check.correctIndex;
          const isWrongTried = triedWrongIndices.includes(idx);
          const isCurrentWrong = wrongPickedIdx === idx;

          let rowCls =
            'border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)]';
          if (solved) {
            if (isCorrectOpt) {
              rowCls =
                'border-[var(--status-success)] bg-[var(--status-success)]/[0.08] text-[var(--ink-primary)] font-medium';
            } else {
              rowCls =
                'border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-muted)] opacity-60';
            }
          } else if (isCurrentWrong || isWrongTried) {
            rowCls =
              'border-[var(--status-danger)]/60 bg-[var(--status-danger)]/[0.06] text-[var(--status-danger)]';
          }

          return (
            <button
              key={`${check.questionId}_${idx}`}
              type="button"
              data-quickcheck-option={idx}
              disabled={solved}
              onClick={() => handleSelectOption(idx)}
              className={`w-full min-h-[46px] px-4 py-3 rounded-[10px] border text-left text-[15px] leading-[1.6] flex items-start gap-3 transition active:scale-[0.995] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${rowCls}`}
            >
              <span className="mt-0.5 w-6 h-6 rounded-md bg-[var(--surface-inset)] text-xs font-mono font-medium text-[var(--ink-secondary)] inline-flex items-center justify-center shrink-0">
                {OPTION_LETTERS[idx] || idx + 1}
              </span>
              <span className="font-editorial-serif leading-relaxed">{opt}</span>
            </button>
          );
        })}
      </div>

      {activeDiagnosis && (
        <div
          data-quickcheck-diagnosis="true"
          className="border-l-2 border-[var(--status-danger)] pl-3.5 py-1 space-y-1 text-sm leading-relaxed"
        >
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--status-danger)]">
            <AlertTriangle className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            <span>干扰项病因诊断（阅读后请重选正确项）</span>
          </div>
          <p className="text-[var(--ink-primary)]">
            <LookupText text={activeDiagnosis.diagnosisZh} />
          </p>
        </div>
      )}

      {solved && (
        <div
          data-quickcheck-why-correct="true"
          className="border-l-2 border-[var(--status-success)] pl-3.5 py-1 space-y-1 text-sm leading-relaxed"
        >
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--status-success)]">
            <CheckCircle2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            <span>判别通过</span>
          </div>
          <p className="text-[var(--ink-secondary)]">
            <LookupText text={check.whyCorrectZh} />
          </p>
        </div>
      )}
    </div>
  );
};
