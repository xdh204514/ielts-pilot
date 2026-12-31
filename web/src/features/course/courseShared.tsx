import React, { useEffect, useRef, useState } from 'react';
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
import { HydraulicCollapse } from '../../components/FluidMotion';
import { playPronunciation } from '../../engine/audioEngine';
import { isSafeQuizKeyEvent, matchChoiceKeyIndex } from '../../engine/quizKeyboard';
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

export interface RenderHighlightOptions {
  /** V10.1: render a clean legend row under the sentence instead of in-sentence labels (default true). */
  footnoteLegend?: boolean;
}

export function renderHighlightedText(
  sentence: string,
  highlights?: readonly SlideHighlightItem[],
  options?: RenderHighlightOptions
): React.ReactNode {
  const footnoteLegend = options?.footnoteLegend ?? true;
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
  const legend: Array<{ no: number; text: string; label: string; cls: string }> = [];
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
    const fragment = sentence.slice(sp.start, sp.end);
    const footNo = sp.item.label ? legend.length + 1 : 0;
    if (sp.item.label) legend.push({ no: footNo, text: fragment, label: sp.item.label, cls });
    nodes.push(
      <span
        key={`hl_${i}`}
        title={sp.item.label || undefined}
        className={`inline px-0.5 rounded-[4px] ${cls}`}
      >
        <LookupText text={fragment} />
        {sp.item.label &&
          (footnoteLegend ? (
            <sup className="ml-0.5 text-xs font-sans font-medium text-[var(--ink-muted)] select-none tabular-nums">
              {footNo}
            </sup>
          ) : (
            <span className="ml-1 text-[12px] font-sans font-medium text-[var(--ink-muted)] select-none">
              {sp.item.label}
            </span>
          ))}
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
  if (!footnoteLegend || legend.length === 0) return <>{nodes}</>;
  return (
    <>
      {nodes}
      <span
        data-highlight-legend="true"
        className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-sans text-[13px] leading-relaxed text-[var(--ink-secondary)] select-none"
      >
        {legend.map((lg) => (
          <span key={`lg_${lg.no}`} className="inline-flex items-baseline gap-1.5">
            <span className="text-xs font-medium text-[var(--ink-muted)] tabular-nums">{lg.no}.</span>
            <span className={`px-1 rounded-[4px] font-editorial-serif text-[13.5px] text-[var(--ink-primary)] ${lg.cls}`}>
              {lg.text}
            </span>
            <span>{lg.label}</span>
          </span>
        ))}
      </span>
    </>
  );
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
        <p className="font-editorial-serif text-[17.5px] sm:text-[19px] leading-[1.76] text-[var(--ink-primary)] line-through decoration-[var(--status-danger)]/60">
          <LookupText text={pair.wrongSentence} />
        </p>
        <p className="text-[14.5px] sm:text-[15px] leading-relaxed text-[var(--ink-secondary)]">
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
        <p className="font-editorial-serif text-[17.5px] sm:text-[19px] leading-[1.76] text-[var(--ink-primary)]">
          {renderHighlightedText(pair.rightSentence, pair.highlights, { footnoteLegend: true })}
        </p>
        <p className="text-[14.5px] sm:text-[15px] leading-relaxed text-[var(--ink-secondary)]">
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
        className={`w-3.5 h-3.5 stroke-[1.75] transition-transform duration-[230ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${open ? 'rotate-180' : ''}`}
        aria-hidden="true"
      />
    </button>

    <HydraulicCollapse open={open} itemKey={table.tableId}>
      <div
        data-reference-table-body={table.tableId}
        className="overflow-x-auto rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-inset)]/50 p-3"
      >
        <table className="w-full text-left text-[13px] sm:text-[14.5px] border-collapse">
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
    </HydraulicCollapse>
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
  const lastDiagnosisRef = useRef<
    DiagnosticQuickCheckStrict['distractorDiagnoses'][number] | undefined
  >(undefined);

  useEffect(() => {
    setWrongPickedIdx(null);
    setTriedWrongIndices([]);
    setSolved(false);
    lastDiagnosisRef.current = undefined;
  }, [check.questionId, resetKey]);

  const activeDiagnosis =
    !solved && wrongPickedIdx !== null
      ? check.distractorDiagnoses.find((d) => d.optionIndex === wrongPickedIdx)
      : undefined;
  if (activeDiagnosis) {
    lastDiagnosisRef.current = activeDiagnosis;
  }
  const renderedDiagnosis = activeDiagnosis ?? lastDiagnosisRef.current;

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

  const selectOptionRef = useRef(handleSelectOption);
  selectOptionRef.current = handleSelectOption;

  useEffect(() => {
    if (solved) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (!isSafeQuizKeyEvent(e)) return;
      const idx = matchChoiceKeyIndex(e.key, Math.min(4, check.options.length));
      if (idx < 0) return;
      e.preventDefault();
      selectOptionRef.current(idx);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [solved, check.options.length]);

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

      <div className="font-editorial-serif text-[17.5px] sm:text-[18.5px] leading-[1.7] text-[var(--ink-primary)]">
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
              className={`press-soft w-full min-h-[48px] px-4 py-3 rounded-[10px] border text-left text-[15.5px] leading-[1.6] flex items-start gap-3 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${rowCls}`}
            >
              <span
                className={`mt-0.5 w-6 h-6 rounded-md text-xs font-mono font-medium inline-flex items-center justify-center shrink-0 transition-colors duration-150 ${
                  solved && isCorrectOpt
                    ? 'bg-[var(--status-success)] text-white'
                    : !solved && (isCurrentWrong || isWrongTried)
                      ? 'bg-[var(--status-danger)] text-white'
                      : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)]'
                }`}
              >
                {solved && isCorrectOpt ? (
                  <Check className="w-3.5 h-3.5 stroke-[2]" aria-hidden="true" />
                ) : !solved && (isCurrentWrong || isWrongTried) ? (
                  <X className="w-3.5 h-3.5 stroke-[2]" aria-hidden="true" />
                ) : (
                  OPTION_LETTERS[idx] || idx + 1
                )}
              </span>
              <span className="min-w-0 flex-1 break-words font-editorial-serif leading-relaxed">
                {opt}
              </span>
            </button>
          );
        })}
      </div>

      <HydraulicCollapse open={Boolean(activeDiagnosis)} itemKey={`${check.questionId}:${resetKey}:diag`}>
        {renderedDiagnosis && (
          <div
            data-quickcheck-diagnosis="true"
            className="border-l-2 border-[var(--status-danger)] pl-3.5 py-1 space-y-1 text-[15px] leading-relaxed"
          >
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--status-danger)]">
              <AlertTriangle className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>干扰项病因诊断（阅读后请重选正确项）</span>
            </div>
            <p className="text-[var(--ink-primary)] text-pretty">
              <LookupText text={renderedDiagnosis.diagnosisZh} />
            </p>
          </div>
        )}
      </HydraulicCollapse>

      <HydraulicCollapse open={solved} itemKey={`${check.questionId}:${resetKey}:solved`}>
        <div
          data-quickcheck-why-correct="true"
          className="border-l-2 border-[var(--status-success)] pl-3.5 py-1 space-y-1 text-[15px] leading-relaxed"
        >
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--status-success)]">
            <CheckCircle2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            <span>判别通过</span>
          </div>
          <p className="text-[var(--ink-secondary)] text-pretty">
            <LookupText text={check.whyCorrectZh} />
          </p>
        </div>
      </HydraulicCollapse>
    </div>
  );
};
