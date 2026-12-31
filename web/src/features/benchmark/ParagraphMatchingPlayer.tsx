import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  Check,
  CheckCircle2,
  Link2,
  RotateCcw,
  Search,
  XCircle,
} from 'lucide-react';
import { HydraulicCollapse } from '../../components/FluidMotion';
import { LookupText } from '../../components/LookupText';
import {
  buildFlowStepId,
  db,
  generateUuidV7,
  recordItemOutcome,
  recordMistakeEvent,
  recordPracticeActivity,
} from '../../db/db';
import { formatUnifiedTopicLabel } from '../../engine/semanticTokens';
import { playErrorThud, playMilestoneChord, playSuccessDing } from '../../engine/soundEffects';
import { getTrackDescriptor } from '../../tracks/registry';
import type { NonIeltsTrackId, TrackParagraphMatchingPassage } from '../../types/v8';

export interface ParagraphMatchingPlayerProps {
  trackId: NonIeltsTrackId;
  passages?: readonly TrackParagraphMatchingPassage[];
  passage?: TrackParagraphMatchingPassage;
  initialPassageId?: string;
  useSoftKeyboard?: boolean;
  onOpenClinicAtom?: (atomId: string) => void;
  onNotify: (msg: string) => void;
}

function renderParagraphWithEvidenceHighlight(
  text: string,
  quote: string | undefined,
  statementId: string | undefined
): React.ReactNode {
  if (!quote) return <LookupText text={text} />;
  let idx = text.indexOf(quote);
  let matchLen = quote.length;
  if (idx === -1) {
    const lowIdx = text.toLowerCase().indexOf(quote.toLowerCase());
    if (lowIdx >= 0) {
      idx = lowIdx;
      matchLen = quote.length;
    }
  }
  if (idx === -1) {
    return (
      <mark
        data-highlighted-evidence="true"
        data-evidence-statement={statementId}
        className="px-1 py-0.5 rounded-sm bg-[var(--status-success)]/20 text-[var(--ink-primary)] font-medium"
      >
        <LookupText text={text} />
      </mark>
    );
  }
  const before = text.slice(0, idx);
  const hit = text.slice(idx, idx + matchLen);
  const after = text.slice(idx + matchLen);
  return (
    <>
      <LookupText text={before} />
      <mark
        data-highlighted-evidence="true"
        data-evidence-statement={statementId}
        className="px-1 py-0.5 rounded-sm bg-[var(--status-success)]/20 text-[var(--ink-primary)] font-medium"
      >
        <LookupText text={hit} />
      </mark>
      <LookupText text={after} />
    </>
  );
}

/**
 * V9 PR-3.2 CET-4 / CET-6 Dual-Column Long-Passage Information Matching Workbench:
 * - Left column: `A–J` / `A–K` numbered long paragraphs.
 * - Right column: 10 information-locating statements (`1..10`) with `x / 10` progress & paragraph buttons.
 * - Strict anti-spoiler: `evidenceQuote`, `paraphraseNoteZh`, and `explanationZh` remain hidden until submitted
 *   and reset on passage switch / retry.
 * - Post-submit 1-click evidence highlight check ("证据句一键高亮核对") scrolls to & highlights `evidenceQuote`
 *   in the left paragraph column.
 */
export const ParagraphMatchingPlayer: React.FC<ParagraphMatchingPlayerProps> = ({
  trackId,
  passages,
  passage,
  initialPassageId,
  useSoftKeyboard = false,
  onOpenClinicAtom,
  onNotify,
}) => {
  const allPassages = useMemo<readonly TrackParagraphMatchingPassage[]>(() => {
    if (passages && passages.length > 0) return passages;
    if (passage) return [passage];
    return [];
  }, [passages, passage]);

  const [selectedPassageId, setSelectedPassageId] = useState<string>(
    () => initialPassageId || allPassages[0]?.passageId || ''
  );

  const activePassage = useMemo(
    () =>
      allPassages.find((p) => p.passageId === selectedPassageId) || allPassages[0] || null,
    [allPassages, selectedPassageId]
  );

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [highlightedStatementId, setHighlightedStatementId] = useState<string | null>(null);
  const paragraphRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    setAnswers({});
    setSubmitted(false);
    setHighlightedStatementId(null);
  }, [activePassage?.passageId]);

  if (!activePassage) {
    return (
      <div className="surface-card p-6 rounded-2xl text-xs text-[var(--ink-muted)]">
        当前标尺暂无长篇段落信息匹配题包。
      </div>
    );
  }

  const paragraphLabels = activePassage.paragraphs.map((p) => p.label);
  const firstLabel = paragraphLabels[0] || 'A';
  const lastLabel = paragraphLabels[paragraphLabels.length - 1] || 'J';
  const totalCount = activePassage.statements.length;
  const answeredCount = activePassage.statements.filter(
    (s) => (answers[s.statementId] || '').trim().length > 0
  ).length;
  const progressPct = Math.round((answeredCount / Math.max(1, totalCount)) * 100);
  const track = getTrackDescriptor(trackId);

  const highlightedStatement = submitted && highlightedStatementId
    ? activePassage.statements.find((s) => s.statementId === highlightedStatementId) || null
    : null;

  const gradedStatements = activePassage.statements.map((st) => {
    const picked = (answers[st.statementId] || '').trim().toUpperCase();
    const expected = st.answerParagraph.trim().toUpperCase();
    const isCorrect = picked !== '' && picked === expected;
    const atomIds = track.mapErrorToFoundationAtoms(st.errorTag);
    return { st, picked, expected, isCorrect, atomIds };
  });

  const correctCount = gradedStatements.filter((g) => g.isCorrect).length;
  const accuracyPct = Math.round((correctCount / Math.max(1, totalCount)) * 100);

  const handleHighlightEvidence = (statementId: string, paragraphLabel: string) => {
    setHighlightedStatementId(statementId);
    const targetEl = paragraphRefs.current[paragraphLabel];
    if (targetEl && typeof targetEl.scrollIntoView === 'function') {
      try {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } catch {
        // Ignore in headless test DOM environments
      }
    }
  };

  const handleSubmit = async () => {
    if (submitted) return;
    setSubmitted(true);
    setHighlightedStatementId(null);

    if (correctCount >= 7) playMilestoneChord();
    else if (correctCount > 0) playSuccessDing();
    else playErrorThud();

    try {
      const now = Date.now();
      await db.examAttempts.put({
        attemptId: `attempt_${generateUuidV7(now)}`,
        trackId,
        skill: 'reading',
        itemId: activePassage.passageId,
        score: correctCount,
        maxScore: totalCount,
        answersJson: JSON.stringify(answers),
        createdAt: now,
        updatedAt: now,
      });
      await recordItemOutcome({
        itemId: activePassage.passageId,
        module: 'reading',
        chapterId: `${trackId}_paragraph_matching`,
        isCorrect: correctCount >= 7,
      });
      await recordPracticeActivity({
        field: 'readingCount',
        delta: 1,
        completedStepId: buildFlowStepId('reading'),
      });

      for (const g of gradedStatements) {
        if (!g.isCorrect) {
          await recordMistakeEvent({
            trackId,
            module: 'reading',
            itemId: g.st.statementId,
            target: `Paragraph ${g.expected}`,
            userInput: g.picked ? `Paragraph ${g.picked}` : '(未选段落)',
            errorTags: [g.st.errorTag],
            atomIds: g.atomIds,
            deviceType: useSoftKeyboard ? 'touch-pad' : 'desktop-kb',
          });
        }
      }
    } catch {
      // Non-blocking side effects (Guardrails §2.4)
    }

    onNotify(
      `长篇段落匹配交卷完成：答对 ${correctCount} / ${totalCount}（${accuracyPct}%），可点击任意题一键高亮原文证据句！`
    );
  };

  const handleRetry = () => {
    setAnswers({});
    setSubmitted(false);
    setHighlightedStatementId(null);
  };

  return (
    <div
      data-paragraph-matching-player={trackId}
      data-passage-id={activePassage.passageId}
      data-submitted={submitted ? 'true' : 'false'}
      className="space-y-4 text-xs sm:text-sm"
    >
      {allPassages.length > 1 && (
        <div className="flex flex-wrap items-center gap-2">
          {allPassages.map((p, idx) => {
            const active = p.passageId === activePassage.passageId;
            return (
              <button
                key={p.passageId}
                type="button"
                data-matching-passage-btn={p.passageId}
                onClick={() => setSelectedPassageId(p.passageId)}
                className={`min-h-[40px] px-3.5 py-2 rounded-[10px] border text-xs font-medium transition active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${
                  active
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                    : 'border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                }`}
              >
                篇目 {idx + 1} · {p.title}
              </button>
            );
          })}
        </div>
      )}

      {/* Quiet Editorial Metadata & Progress Strip */}
      <div className="surface-card rounded-2xl overflow-hidden">
        <div className="px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium">
              长篇段落信息匹配（{firstLabel}–{lastLabel}）
            </span>
            <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium">
              {formatUnifiedTopicLabel(activePassage.topicTag)}
            </span>
            <span className="font-mono tabular-nums text-[var(--ink-muted)]">
              {activePassage.wordCount} 词 · 建议 {activePassage.recommendedMinutes} 分钟
              {activePassage.allowRepeatedParagraphs ? ' · 同段可复选' : ''}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span
              data-matching-progress="true"
              className="px-2.5 py-0.5 rounded-md bg-[var(--surface-inset)] font-mono tabular-nums font-medium text-[var(--ink-primary)]"
            >
              进度 {answeredCount} / {totalCount}
            </span>
            {submitted && (
              <button
                type="button"
                data-matching-retry="true"
                onClick={handleRetry}
                className="min-h-[36px] px-3 py-1.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium inline-flex items-center gap-1.5 transition active:scale-[0.99]"
              >
                <RotateCcw className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>重刷本篇</span>
              </button>
            )}
          </div>
        </div>

        <div className="h-1 bg-[var(--surface-inset)]">
          <div
            className="h-full bg-[var(--brand-primary)] transition-[width] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* 7:5 Left-Passage / Right-Questions Split Monograph Desk on lg: >= 1024px */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 lg:items-start">
        {/* Left Pane (7 cols): Single-Layer Monograph Passage Sheet */}
        <div
          data-matching-paragraphs-col="true"
          className="lg:col-span-7 surface-card rounded-2xl p-6 sm:p-8 lg:max-h-[calc(100dvh-10rem)] lg:overflow-y-auto overscroll-contain space-y-5"
        >
          <div className="space-y-1.5 pb-4 border-b border-[var(--border-hairline)]">
            <h3 className="font-editorial-serif text-xl sm:text-[22px] font-semibold leading-snug text-[var(--ink-primary)]">
              {activePassage.title}
            </h3>
            <p className="text-xs text-[var(--ink-muted)]">{activePassage.subtitle}</p>
          </div>

          <div className="max-w-[68ch] space-y-4 font-editorial-serif text-[17px] leading-[1.75] text-[var(--ink-primary)]">
            {activePassage.paragraphs.map((para) => {
              const isTargetPara =
                highlightedStatement &&
                highlightedStatement.answerParagraph.toUpperCase() === para.label.toUpperCase();
              return (
                <div
                  key={para.label}
                  ref={(el) => {
                    paragraphRefs.current[para.label] = el;
                  }}
                  data-matching-para={para.label}
                  data-highlighted-paragraph={isTargetPara ? 'true' : undefined}
                  className={`transition ${
                    isTargetPara
                      ? 'px-3.5 py-2.5 -mx-3.5 rounded-[10px] bg-[var(--status-success)]/[0.08] ring-1 ring-[var(--status-success)]/35'
                      : 'py-0.5'
                  }`}
                >
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-sans font-mono font-medium text-xs mr-2.5 align-baseline">
                    {para.label}
                  </span>
                  {renderParagraphWithEvidenceHighlight(
                    para.text,
                    isTargetPara ? highlightedStatement?.evidenceQuote : undefined,
                    isTargetPara ? highlightedStatement?.statementId : undefined
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Pane (5 cols): Single-Layer De-Boxed Locating Statements Sheet */}
        <div
          data-matching-statements-col="true"
          className="lg:col-span-5 surface-card rounded-2xl p-5 sm:p-6 lg:max-h-[calc(100dvh-10rem)] lg:overflow-y-auto overscroll-contain space-y-5"
        >
          <HydraulicCollapse open={submitted} itemKey={`${activePassage.passageId}:summary`}>
            <div className="border-l-2 border-[var(--status-success)] pl-4 py-1 space-y-1">
              <div className="text-[15px] font-semibold text-[var(--status-success)] flex items-center gap-1.5 tabular-nums">
                <CheckCircle2 className="w-4 h-4 stroke-[1.75] shrink-0" aria-hidden="true" />
                <span>
                  交卷成绩：{correctCount} / {totalCount}（正确率 {accuracyPct}%）
                </span>
              </div>
              <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                点击下方任意题的「证据句一键高亮核对」即可在左栏精准定位并高亮同义改写原句。
              </p>
            </div>
          </HydraulicCollapse>

          <div
            data-no-context-ai={!submitted ? 'true' : undefined}
            className="divide-y divide-[var(--border-hairline)]"
          >
            {gradedStatements.map(({ st, picked, expected, isCorrect, atomIds }) => {
              const isHighlighted = highlightedStatementId === st.statementId;
              return (
                <div
                  key={st.statementId}
                  data-matching-statement={st.statementNumber}
                  className={`py-4 first:pt-0 last:pb-0 space-y-3 transition ${
                    submitted && isHighlighted
                      ? 'border-l-2 border-l-[var(--brand-primary)] pl-3.5 -ml-3.5'
                      : ''
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] font-mono tabular-nums font-medium text-[var(--ink-secondary)]">
                      题 {st.statementNumber} / {totalCount}
                    </span>
                    {submitted && (
                      <span
                        className={`inline-flex items-center gap-1 font-medium ${
                          isCorrect
                            ? 'text-[var(--status-success)]'
                            : 'text-[var(--status-danger)]'
                        }`}
                      >
                        {isCorrect ? (
                          <CheckCircle2 className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                        ) : (
                          <XCircle className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                        )}
                        <span>
                          {isCorrect
                            ? `正确 [${expected}]`
                            : `失分（你选 ${picked || '未选'} → 正解 [${expected}]）`}
                        </span>
                      </span>
                    )}
                  </div>

                  <div className="font-editorial-serif text-[16px] leading-[1.65] text-[var(--ink-primary)]">
                    <LookupText text={st.statement} />
                  </div>

                  {/* Paragraph Selector Keycaps A..J/K */}
                  <div className="flex flex-wrap gap-1.5 text-xs">
                    {paragraphLabels.map((label) => {
                      const selected = picked === label.toUpperCase();
                      return (
                        <button
                          key={label}
                          type="button"
                          data-matching-choice={`${st.statementNumber}:${label}`}
                          disabled={submitted}
                          onClick={() =>
                            setAnswers((prev) => ({ ...prev, [st.statementId]: label }))
                          }
                          className={`min-h-[44px] min-w-[40px] px-2.5 rounded-md border font-mono font-medium inline-flex items-center justify-center transition active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${
                            selected
                              ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                              : 'border-[var(--border-hairline)] bg-[var(--surface-inset)]/60 text-[var(--ink-secondary)] hover:bg-[var(--surface-inset)] hover:text-[var(--ink-primary)]'
                          }`}
                        >
                          [{label}]
                        </button>
                      );
                    })}
                  </div>

                  <HydraulicCollapse
                    open={submitted}
                    itemKey={`${activePassage.passageId}:${st.statementId}:rev`}
                  >
                    <div className="border-l-2 border-[var(--brand-text)] pl-4 py-1 space-y-2 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-medium text-[var(--status-success)]">
                          定位段落：[{expected}]
                        </span>
                        <button
                          type="button"
                          data-highlight-evidence-btn={st.statementId}
                          onClick={() => handleHighlightEvidence(st.statementId, expected)}
                          className={`min-h-[38px] px-3 py-1.5 rounded-[10px] font-medium inline-flex items-center gap-1.5 transition active:scale-[0.99] ${
                            isHighlighted
                              ? 'bg-[var(--brand-primary)] text-white'
                              : 'border border-[var(--border-hairline)] bg-[var(--surface-inset)] text-[var(--ink-primary)] hover:border-[var(--border-strong)]'
                          }`}
                        >
                          {isHighlighted ? (
                            <Check className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                          ) : (
                            <Search className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                          )}
                          <span>
                            {isHighlighted ? '已在左栏高亮证据句' : '证据句一键高亮核对'}
                          </span>
                        </button>
                      </div>

                      <div className="text-[var(--brand-text)] font-medium leading-relaxed flex items-start gap-1.5">
                        <ArrowLeftRight
                          className="w-3.5 h-3.5 stroke-[1.75] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>同义改写：{st.paraphraseNoteZh}</span>
                      </div>
                      <p className="text-[var(--ink-secondary)] leading-relaxed">
                        {st.explanationZh}
                      </p>

                      {!isCorrect && atomIds.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                          <span className="inline-flex items-center gap-1 text-xs text-[var(--status-warning)] font-medium">
                            <Link2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                            <span>已回流基础补洞：</span>
                          </span>
                          {atomIds.map((aid) =>
                            onOpenClinicAtom ? (
                              <button
                                key={aid}
                                type="button"
                                onClick={() => onOpenClinicAtom(aid)}
                                className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] hover:border-[var(--border-strong)] border border-[var(--border-hairline)] text-[var(--ink-primary)] font-mono text-xs font-medium inline-flex items-center gap-1 transition"
                              >
                                <span>{aid}</span>
                                <ArrowRight className="w-3 h-3 stroke-[1.75]" aria-hidden="true" />
                              </button>
                            ) : (
                              <span
                                key={aid}
                                className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-mono text-xs"
                              >
                                {aid}
                              </span>
                            )
                          )}
                        </div>
                      )}
                    </div>
                  </HydraulicCollapse>
                </div>
              );
            })}
          </div>

          {!submitted ? (
            <div className="pt-3 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-mono tabular-nums text-[var(--ink-muted)]">
                已定位 {answeredCount} / {totalCount} 题
              </span>
              <button
                type="button"
                data-matching-submit="true"
                onClick={() => void handleSubmit()}
                className="min-h-[44px] px-5 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium text-sm inline-flex items-center gap-1.5 transition-colors"
              >
                <span>交卷批改并解锁证据句核对</span>
                <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="pt-3 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleRetry}
                className="btn-editorial-secondary min-h-[42px] px-4 py-2 rounded-[10px] text-sm font-medium inline-flex items-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                <span>重刷本篇</span>
              </button>
              {allPassages.length > 1 && (
                <button
                  type="button"
                  data-matching-next-passage="true"
                  onClick={() => {
                    const curIdx = allPassages.findIndex(
                      (p) => p.passageId === activePassage.passageId
                    );
                    const nextIdx = (Math.max(0, curIdx) + 1) % allPassages.length;
                    setSelectedPassageId(allPassages[nextIdx].passageId);
                  }}
                  className="min-h-[42px] px-5 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium inline-flex items-center gap-1.5 transition-colors"
                >
                  <span>继续下一篇</span>
                  <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
