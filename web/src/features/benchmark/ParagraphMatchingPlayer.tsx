import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, RotateCcw, Search, XCircle } from 'lucide-react';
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
        className="px-1 py-0.5 rounded bg-emerald-300/60 dark:bg-emerald-700/60 text-slate-900 dark:text-white font-semibold"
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
        className="px-1 py-0.5 rounded bg-emerald-300/60 dark:bg-emerald-700/60 text-slate-900 dark:text-white font-semibold"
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
      <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-500">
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
                className={`px-3.5 py-2 rounded-xl border text-xs font-bold transition ${
                  active
                    ? 'border-blue-600 bg-blue-600 text-white shadow-2xs'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-blue-400'
                }`}
              >
                篇目 {idx + 1} · {p.title}
              </button>
            );
          })}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
        <div className="px-4 py-3 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-600/12 text-indigo-700 dark:text-indigo-300 font-bold">
              长篇段落信息匹配（{firstLabel}–{lastLabel}）
            </span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 font-semibold">
              {formatUnifiedTopicLabel(activePassage.topicTag)}
            </span>
            <span className="font-mono text-slate-500">
              {activePassage.wordCount} 词 · 建议 {activePassage.recommendedMinutes} 分钟
              {activePassage.allowRepeatedParagraphs ? ' · 同段可复选' : ''}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              data-matching-progress="true"
              className="font-mono font-extrabold text-slate-700 dark:text-slate-200"
            >
              进度 {answeredCount} / {totalCount}
            </span>
            {submitted && (
              <button
                type="button"
                data-matching-retry="true"
                onClick={handleRetry}
                className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>重刷本篇</span>
              </button>
            )}
          </div>
        </div>

        <div className="h-1.5 bg-slate-100 dark:bg-slate-800">
          <div className="h-full bg-blue-600 transition-all" style={{ width: `${progressPct}%` }} />
        </div>

        {/* Dual-Column Split Pane: Left A..J/K Paragraphs, Right 10 Information Statements */}
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
          {/* Left Column: Numbered Paragraphs A..J/K */}
          <div
            data-matching-paragraphs-col="true"
            className="lg:col-span-6 p-5 sm:p-6 space-y-4 lg:max-h-[76vh] lg:overflow-y-auto"
          >
            <div className="space-y-1">
              <h3 className="text-lg font-extrabold font-academic-serif text-slate-900 dark:text-white">
                {activePassage.title}
              </h3>
              <p className="text-xs text-slate-500">{activePassage.subtitle}</p>
            </div>

            <div className="space-y-3.5 font-academic-serif text-[15px] leading-7 text-slate-800 dark:text-slate-200">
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
                    className={`p-3.5 rounded-xl transition ${
                      isTargetPara
                        ? 'bg-emerald-50/80 dark:bg-emerald-950/30 ring-2 ring-emerald-500/50'
                        : 'bg-slate-50/40 dark:bg-slate-950/30'
                    }`}
                  >
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-indigo-600/15 text-indigo-700 dark:text-indigo-300 font-sans font-extrabold text-xs mr-2 align-baseline">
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

          {/* Right Column: 10 Locating Statements */}
          <div
            data-matching-statements-col="true"
            className="lg:col-span-6 p-5 sm:p-6 space-y-4 lg:max-h-[76vh] lg:overflow-y-auto"
          >
            {submitted && (
              <div className="p-4 rounded-2xl border border-emerald-500/35 bg-emerald-500/8 space-y-1">
                <div className="text-base font-extrabold text-emerald-800 dark:text-emerald-200">
                  📊 交卷成绩：{correctCount} / {totalCount}（正确率 {accuracyPct}%）
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300">
                  点击下方任意题的「证据句一键高亮核对」即可在左栏精准定位并高亮同义改写原句。
                </div>
              </div>
            )}

            <div
              data-no-context-ai={!submitted ? 'true' : undefined}
              className="space-y-3"
            >
              {gradedStatements.map(({ st, picked, expected, isCorrect, atomIds }) => {
                const isHighlighted = highlightedStatementId === st.statementId;
                return (
                  <div
                    key={st.statementId}
                    data-matching-statement={st.statementNumber}
                    className={`p-4 rounded-2xl border space-y-2.5 transition ${
                      submitted
                        ? isHighlighted
                          ? 'border-blue-500 bg-blue-50/30 dark:bg-blue-950/20'
                          : isCorrect
                            ? 'border-emerald-500/35 bg-emerald-500/5'
                            : 'border-rose-500/40 bg-rose-500/5'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/40'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-extrabold text-blue-600 dark:text-blue-400">
                        题 {st.statementNumber} / {totalCount}
                      </span>
                      {submitted && (
                        <span
                          className={`inline-flex items-center gap-1 font-bold ${
                            isCorrect
                              ? 'text-emerald-700 dark:text-emerald-300'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {isCorrect ? (
                            <CheckCircle2 className="w-4 h-4" />
                          ) : (
                            <XCircle className="w-4 h-4" />
                          )}
                          <span>
                            {isCorrect
                              ? `正确 [${expected}]`
                              : `失分（你选 ${picked || '未选'} → 正解 [${expected}]）`}
                          </span>
                        </span>
                      )}
                    </div>

                    <div className="font-semibold text-slate-900 dark:text-white leading-relaxed">
                      <LookupText text={st.statement} />
                    </div>

                    {/* Paragraph Selector Pills A..J/K */}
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
                            className={`px-2.5 py-1.5 rounded-xl border font-mono font-bold transition ${
                              selected
                                ? 'border-indigo-600 bg-indigo-600 text-white'
                                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-indigo-400'
                            }`}
                          >
                            [{label}]
                          </button>
                        );
                      })}
                    </div>

                    {submitted && (
                      <div className="pt-2.5 border-t border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-emerald-700 dark:text-emerald-300">
                            定位段落：[{expected}]
                          </span>
                          <button
                            type="button"
                            data-highlight-evidence-btn={st.statementId}
                            onClick={() => handleHighlightEvidence(st.statementId, expected)}
                            className={`px-3 py-1.5 rounded-xl font-bold inline-flex items-center gap-1 transition ${
                              isHighlighted
                                ? 'bg-emerald-600 text-white'
                                : 'border border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white'
                            }`}
                          >
                            <Search className="w-3.5 h-3.5" />
                            <span>
                              {isHighlighted ? '✓ 已在左栏高亮证据句' : '证据句一键高亮核对'}
                            </span>
                          </button>
                        </div>

                        <div className="text-indigo-700 dark:text-indigo-300 font-semibold leading-relaxed">
                          🔄 同义改写：{st.paraphraseNoteZh}
                        </div>
                        <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                          {st.explanationZh}
                        </p>

                        {!isCorrect && atomIds.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[11px] text-amber-700 dark:text-amber-300 font-bold">
                              🔗 已回流基础补洞：
                            </span>
                            {atomIds.map((aid) =>
                              onOpenClinicAtom ? (
                                <button
                                  key={aid}
                                  type="button"
                                  onClick={() => onOpenClinicAtom(aid)}
                                  className="px-2 py-0.5 rounded bg-amber-500/15 hover:bg-amber-500/25 text-amber-800 dark:text-amber-200 font-mono text-[10px] font-bold"
                                >
                                  {aid} →
                                </button>
                              ) : (
                                <span
                                  key={aid}
                                  className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-800 dark:text-amber-200 font-mono text-[10px]"
                                >
                                  {aid}
                                </span>
                              )
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {!submitted && (
              <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-slate-500">
                  已定位 {answeredCount} / {totalCount} 题
                </span>
                <button
                  type="button"
                  data-matching-submit="true"
                  onClick={() => void handleSubmit()}
                  className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs sm:text-sm"
                >
                  交卷批改并解锁证据句核对 →
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
