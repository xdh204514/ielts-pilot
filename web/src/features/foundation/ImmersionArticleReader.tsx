import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  FileText,
  HelpCircle,
  Layers,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import { navigateHash } from '../../app/Router';
import { HydraulicCollapse } from '../../components/FluidMotion';
import { LookupText } from '../../components/LookupText';
import {
  db,
  getStudyDayKey,
  markFlowStepDone,
  recordItemOutcome,
  recordPracticeActivity,
} from '../../db/db';
import { loadV10MasteryPack } from '../../db/masteryCourseLoader';
import { stopAllAudio } from '../../engine/audioEngine';
import { shuffleOptions } from '../../engine/shuffle';
import { playErrorThud, playSuccessDing } from '../../engine/soundEffects';
import {
  hasEverUsedWordLookup,
  WORD_LOOKUP_USED_EVENT,
} from '../../engine/wordLookup';
import type { V10ImmersionGrammarAnchor } from '../../types/v10MasterySchema';
import type { ImmersionArticle } from '../../types/v8';
import {
  ByocCorpusPanels,
  matchSentenceToCueIndex,
  resolvePublicAssetUrl,
} from './ByocCorpusPanels';

export { matchSentenceToCueIndex };

export interface ImmersionArticleReaderProps {
  article: ImmersionArticle;
  sessionSeed?: string;
  grammarAnchors?: readonly V10ImmersionGrammarAnchor[];
  nextArticleTitle?: string;
  onNextArticle?: () => void;
  onBackToLibrary?: () => void;
  onNotify: (msg: string) => void;
}

/**
 * V9.4 Editorial Studio Graded Immersion Article Reader (`ImmersionStudioView` Tab 1):
 * - Publication-grade reading monograph in Crimson Pro serif (`17px–17.5px`).
 * - Fixes `i === s.index` sentence-jump audio misalignment via `matchSentenceToCueIndex`.
 * - Enforces 2~3 Comprehension Check Questions (`comprehensionQuestions`) before lighting up `已完成精读`.
 */
export const ImmersionArticleReader: React.FC<ImmersionArticleReaderProps> = ({
  article,
  sessionSeed: externalSeed,
  grammarAnchors: externalGrammarAnchors,
  nextArticleTitle,
  onNextArticle,
  onBackToLibrary,
  onNotify,
}) => {
  const compRef = useRef<HTMLDivElement | null>(null);
  const sentenceSpanRefs = useRef<Record<number, HTMLSpanElement | null>>({});
  const [activeCueState, setActiveCueState] = useState<{ activeCueIdx: number; isPlaying: boolean }>({
    activeCueIdx: 0,
    isPlaying: false,
  });
  const [sessionSeed] = useState(() => externalSeed || `imm_comp_${Date.now()}`);
  const [selectedByQId, setSelectedByQId] = useState<Record<string, number | null>>({});
  const [retryRoundByQId, setRetryRoundByQId] = useState<Record<string, number>>({});
  const [lookupUsed, setLookupUsed] = useState<boolean>(() => hasEverUsedWordLookup());
  const [fetchedGrammarAnchors, setFetchedGrammarAnchors] = useState<
    readonly V10ImmersionGrammarAnchor[]
  >(() => externalGrammarAnchors ?? []);

  useEffect(() => {
    if (externalGrammarAnchors) {
      setFetchedGrammarAnchors(externalGrammarAnchors);
      return undefined;
    }
    let alive = true;
    void loadV10MasteryPack('l2_morphology_paraphrase_course')
      .then((p) => {
        if (alive && p.immersionGrammarAnchors && p.immersionGrammarAnchors.length > 0) {
          setFetchedGrammarAnchors(p.immersionGrammarAnchors);
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [externalGrammarAnchors]);

  useEffect(() => {
    setSelectedByQId({});
    setRetryRoundByQId({});
    setActiveCueState({ activeCueIdx: 0, isPlaying: false });
  }, [article.articleId]);

  useEffect(() => {
    if (lookupUsed) return;
    if (hasEverUsedWordLookup()) {
      setLookupUsed(true);
      return;
    }
    const handleLookupUsed = () => {
      setLookupUsed(true);
    };
    window.addEventListener(WORD_LOOKUP_USED_EVENT, handleLookupUsed);
    return () => {
      window.removeEventListener(WORD_LOOKUP_USED_EVENT, handleLookupUsed);
    };
  }, [lookupUsed]);

  const articleProgressRow = useLiveQuery(
    () => db.itemProgress.get(`immersion:${article.articleId}`),
    [article.articleId]
  );
  const isArticleCompleted = articleProgressRow?.status === 'mastered';

  const comprehensionQuestions = article.comprehensionQuestions ?? [];
  const hasComprehensionGate = comprehensionQuestions.length > 0;

  const shuffledQuestions = useMemo(() => {
    return comprehensionQuestions.map((q) => {
      const round = retryRoundByQId[q.questionId] ?? 0;
      const shuffled = shuffleOptions(
        q.options,
        q.correctIndex,
        `${sessionSeed}:${article.articleId}:${q.questionId}:r${round}`
      );
      return { q, shuffled };
    });
  }, [article.articleId, comprehensionQuestions, retryRoundByQId, sessionSeed]);

  const passedCount = useMemo(() => {
    return shuffledQuestions.filter(({ q, shuffled }) => {
      const picked = selectedByQId[q.questionId];
      return picked !== undefined && picked !== null && picked === shuffled.correctIndex;
    }).length;
  }, [selectedByQId, shuffledQuestions]);

  const commitArticleMastered = async () => {
    await recordItemOutcome({
      itemId: `immersion:${article.articleId}`,
      module: 'immersion_library',
      chapterId: article.genre,
      isCorrect: true,
    });
    try {
      await recordPracticeActivity({ field: 'readingCount' });
      await markFlowStepDone(`step_immersion_library_${getStudyDayKey()}`);
    } catch {
      // Non-blocking activity telemetry (Guardrails §2.4)
    }
    playSuccessDing();
    onNotify(`已完成理解核验，标记「${article.zhTitle}」为已精读！`);
  };

  const handleClickMarkDone = async () => {
    if (isArticleCompleted) return;
    if (hasComprehensionGate && passedCount < comprehensionQuestions.length) {
      compRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
      onNotify(
        `请先完成下方 ${comprehensionQuestions.length} 道阅读理解核验题并全部答对（当前 ${passedCount}/${comprehensionQuestions.length}），再点亮「已精读」！`
      );
      return;
    }
    await commitArticleMastered();
  };

  const handleAnswerComprehension = async (qId: string, optIdx: number, correctIdx: number) => {
    if (selectedByQId[qId] !== undefined && selectedByQId[qId] !== null) return;
    const isRight = optIdx === correctIdx;
    const nextSelected = { ...selectedByQId, [qId]: optIdx };
    setSelectedByQId(nextSelected);

    if (isRight) {
      playSuccessDing();
      const allNowPassed = shuffledQuestions.every(({ q, shuffled }) => {
        const picked = nextSelected[q.questionId];
        return picked !== undefined && picked !== null && picked === shuffled.correctIndex;
      });
      if (allNowPassed && !isArticleCompleted) {
        await commitArticleMastered();
      }
    } else {
      playErrorThud();
    }
  };

  const activeSourceLabel = `精读库 · ${article.zhTitle}`;
  const activeAudioSrc = article.audioUrl ? resolvePublicAssetUrl(article.audioUrl) : null;
  const articleGrammarAnchors = useMemo(
    () =>
      (externalGrammarAnchors ?? fetchedGrammarAnchors).filter(
        (a) => a.articleId === article.articleId
      ),
    [article.articleId, externalGrammarAnchors, fetchedGrammarAnchors]
  );
  const anchorBySentenceIndex = useMemo(() => {
    const map = new Map<number, V10ImmersionGrammarAnchor>();
    for (const a of articleGrammarAnchors) {
      map.set(a.sentenceIndex, a);
    }
    return map;
  }, [articleGrammarAnchors]);

  const segmentedParagraphs = useMemo(() => {
    const rawParas = article.text
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);
    let globalIdx = 0;
    return rawParas.map((para) => {
      const parts = para.match(/[^.!?]+[.!?]+["')]*\s*|[^.!?]+$/g) || [para];
      return parts.map((text) => {
        const sentenceIndex = globalIdx++;
        return { sentenceIndex, text };
      });
    });
  }, [article.text]);

  const sentenceCueIndexMap = useMemo(() => {
    const cues = article.cues || [];
    const map = new Map<number, number>();
    if (cues.length === 0) return map;
    for (const para of segmentedParagraphs) {
      for (const s of para) {
        const cIdx = matchSentenceToCueIndex({ index: s.sentenceIndex, text: s.text }, cues);
        if (cIdx >= 0) map.set(s.sentenceIndex, cIdx);
      }
    }
    return map;
  }, [article.cues, segmentedParagraphs]);

  useEffect(() => {
    if (!activeCueState.isPlaying) return;
    for (const [sIdx, cIdx] of sentenceCueIndexMap.entries()) {
      if (cIdx === activeCueState.activeCueIdx) {
        sentenceSpanRefs.current[sIdx]?.scrollIntoView?.({
          behavior: 'smooth',
          block: 'nearest',
        });
        break;
      }
    }
  }, [activeCueState.activeCueIdx, activeCueState.isPlaying, sentenceCueIndexMap]);

  return (
    <div
      data-lookup-source={activeSourceLabel}
      data-byoc-studio="true"
      data-immersion-article-reader={article.articleId}
      className="space-y-5"
    >
      <article
        data-immersion-active-article={article.articleId}
        className="surface-card rounded-2xl p-6 sm:p-10 space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            {onBackToLibrary && (
              <button
                type="button"
                onClick={() => {
                  stopAllAudio();
                  onBackToLibrary();
                }}
                className="btn-editorial-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>返回精读库</span>
              </button>
            )}
            <span className="px-2 py-0.5 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-inset)] text-[var(--ink-primary)] font-mono font-medium">
              {article.cefr}
            </span>
            <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium">
              {article.synthesisLabel || '合成语音（Kokoro）'}
            </span>
            <span
              data-byoc-origin-badge="original"
              className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium inline-flex items-center gap-1.5"
            >
              <FileText className="w-3.5 h-3.5 stroke-[1.75] shrink-0" aria-hidden="true" />
              <span>精读原文（{article.source.license}）</span>
            </span>
            <span
              data-byoc-origin-badge="ai"
              className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium inline-flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ai-accent)] shrink-0" aria-hidden="true" />
              <span>AI 拓展表达（按需展开）</span>
            </span>
          </div>

          <button
            type="button"
            data-mark-immersion-done="true"
            onClick={() => void handleClickMarkDone()}
            className={`px-3.5 py-2 rounded-[10px] text-xs font-medium inline-flex items-center gap-1.5 transition tabular-nums ${
              isArticleCompleted
                ? 'bg-[var(--surface-inset)] text-[var(--status-success)] border border-[var(--border-hairline)]'
                : 'btn-editorial-primary'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            <span>
              {isArticleCompleted
                ? '已完成精读'
                : hasComprehensionGate
                  ? `核验达标 (${passedCount}/${comprehensionQuestions.length}) 点亮已精读`
                  : '标记已精读'}
            </span>
          </button>
        </div>

        <header className="space-y-2 max-w-[68ch] mx-auto">
          <h2 className="font-editorial-serif text-2xl sm:text-[26px] font-semibold leading-tight text-[var(--ink-primary)]">
            {article.title}
          </h2>
          <div className="text-sm font-medium text-[var(--ink-secondary)]">
            {article.zhTitle}
          </div>
          <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">{article.summaryZh}</p>
          <div className="text-xs text-[var(--ink-muted)]">
            来源与许可：{article.source.attribution || article.source.origin}（{article.source.license}）
          </div>
        </header>

        <div className="pt-5 border-t border-[var(--border-hairline)] font-editorial-serif text-[17.5px] sm:text-[18.5px] leading-[1.82] text-[var(--ink-primary)] space-y-4 max-w-[68ch] mx-auto">
          {segmentedParagraphs.map((sentences, pIdx) => (
            <p key={pIdx}>
              {sentences.map(({ sentenceIndex, text }) => {
                const anchor = anchorBySentenceIndex.get(sentenceIndex);
                const matchedCue = sentenceCueIndexMap.get(sentenceIndex) ?? -1;
                const isSpokenActive =
                  matchedCue >= 0 &&
                  activeCueState.isPlaying &&
                  matchedCue === activeCueState.activeCueIdx;
                return (
                  <React.Fragment key={sentenceIndex}>
                    <span
                      ref={(el) => {
                        sentenceSpanRefs.current[sentenceIndex] = el;
                      }}
                      data-immersion-sentence={sentenceIndex}
                      data-immersion-sentence-active={isSpokenActive ? 'true' : undefined}
                      className={`transition-colors duration-150 ${
                        isSpokenActive ? 'bg-[var(--brand-subtle)] rounded-[4px]' : ''
                      }`}
                    >
                      <LookupText text={text} sourceLabel={activeSourceLabel} />
                    </span>
                    {anchor && (
                      <button
                        type="button"
                        data-immersion-grammar-anchor={`${article.articleId}:${sentenceIndex}:${anchor.grammarUnitId}`}
                        title={anchor.anchorNoteZh}
                        onClick={() => {
                          stopAllAudio();
                          navigateHash(
                            `#/foundation/grammar?unit=${encodeURIComponent(anchor.grammarUnitId)}`
                          );
                        }}
                        className="mx-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-inset)] hover:border-[var(--brand-primary)] hover:bg-[var(--brand-subtle)] font-sans text-xs font-medium text-[var(--brand-text)] align-baseline transition-colors"
                      >
                        <Layers className="w-3 h-3 stroke-[1.75] shrink-0" aria-hidden="true" />
                        <span>{anchor.grammarUnitId} 句法点</span>
                      </button>
                    )}
                  </React.Fragment>
                );
              })}
            </p>
          ))}
        </div>

        <HydraulicCollapse
          open={Boolean(isArticleCompleted)}
          itemKey={`${article.articleId}:completed`}
        >
          <div
            data-immersion-completed-bar={article.articleId}
            className="max-w-[68ch] mx-auto pt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3"
          >
            <div className="inline-flex items-center gap-2 text-sm font-medium text-[var(--status-success)]">
              <CheckCircle2 className="w-4 h-4 stroke-[1.75] shrink-0" aria-hidden="true" />
              <span>本篇精读已完成</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {onBackToLibrary && (
                <button
                  type="button"
                  onClick={() => {
                    stopAllAudio();
                    onBackToLibrary();
                  }}
                  className="btn-editorial-secondary min-h-[44px] px-4 py-2 rounded-[10px] text-xs sm:text-sm font-medium"
                >
                  返回精读目录
                </button>
              )}
              {onNextArticle && (
                <button
                  type="button"
                  data-immersion-next-article="true"
                  onClick={() => {
                    stopAllAudio();
                    onNextArticle();
                  }}
                  className="min-h-[44px] px-4 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 transition-colors"
                >
                  <span
                    className="truncate max-w-[220px]"
                    title={nextArticleTitle ? `下一篇：${nextArticleTitle}` : '继续下一篇'}
                  >
                    {nextArticleTitle ? `下一篇：${nextArticleTitle}` : '继续下一篇'}
                  </span>
                  <ArrowRight className="w-4 h-4 stroke-[1.75] shrink-0" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </HydraulicCollapse>

        {articleGrammarAnchors.length > 0 && (
          <details
            data-immersion-grammar-notes="true"
            className="group pt-4 border-t border-[var(--border-hairline)] space-y-3"
          >
            <summary className="list-none cursor-pointer inline-flex items-center gap-2 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]">
              <Layers className="w-3.5 h-3.5 stroke-[1.75] text-[var(--brand-text)]" aria-hidden="true" />
              <span>本文 {articleGrammarAnchors.length} 处真实语境句法锚点拆解</span>
              <ChevronDown
                className="w-3.5 h-3.5 stroke-[1.75] transition-transform duration-[230ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>
            <div className="divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)] text-xs">
              {articleGrammarAnchors.map((anchor) => (
                <div
                  key={`${anchor.articleId}:${anchor.sentenceIndex}:${anchor.grammarUnitId}`}
                  className="py-3 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="space-y-0.5 min-w-0 flex-1">
                    <div className="font-mono font-semibold text-[var(--brand-text)]">
                      第 {anchor.sentenceIndex + 1} 句 · 对应 {anchor.grammarUnitId}
                    </div>
                    <div className="text-[var(--ink-secondary)] leading-relaxed">
                      {anchor.anchorNoteZh}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      stopAllAudio();
                      navigateHash(
                        `#/foundation/grammar?unit=${encodeURIComponent(anchor.grammarUnitId)}`
                      );
                    }}
                    className="min-h-[34px] px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-inset)] hover:border-[var(--border-strong)] font-medium text-[var(--ink-primary)] inline-flex items-center gap-1 shrink-0 transition"
                  >
                    <span>打开 {anchor.grammarUnitId}</span>
                    <ArrowRight className="w-3 h-3 stroke-[1.75]" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </details>
        )}
      </article>

      {!lookupUsed && (
        <div
          data-inline-lookup-gesture-hint="true"
          className="px-4 py-3 rounded-[10px] bg-[var(--surface-inset)] text-[var(--ink-secondary)] text-sm leading-relaxed flex items-center gap-2"
        >
          <Sparkles className="w-4 h-4 stroke-[1.75] text-[var(--ai-accent)] shrink-0" aria-hidden="true" />
          <span>
            双击（手机/iPad 长按）文中任意英文单词，可离线秒查词族、听 0.7x 慢读、调用 AI 本句语境义并连同原句收入复习库
          </span>
        </div>
      )}

      <ByocCorpusPanels
        rawText={article.text}
        chunkIndex={0}
        activeSourceLabel={activeSourceLabel}
        activeAudioSrc={activeAudioSrc}
        activeCues={article.cues || []}
        initialDurationSec={article.durationSec || 0}
        mediaResetKey={article.articleId}
        onCuePlaybackStateChange={setActiveCueState}
        onNotify={onNotify}
        childrenAfterAudio={
          hasComprehensionGate ? (
            <div
              ref={compRef}
              data-immersion-comprehension-box="true"
              className="surface-card rounded-2xl p-6 sm:p-8 space-y-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[var(--border-hairline)]">
                <div className="flex items-center gap-2 font-semibold text-base text-[var(--ink-primary)]">
                  <HelpCircle className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0" aria-hidden="true" />
                  <span>精读理解核验</span>
                </div>
                <span className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] text-xs font-mono font-medium tabular-nums">
                  已通过 {passedCount} / {comprehensionQuestions.length}
                </span>
              </div>

              <div className="divide-y divide-[var(--border-hairline)]">
                {shuffledQuestions.map(({ q, shuffled }, qIdx) => {
                  const picked = selectedByQId[q.questionId] ?? null;
                  const answered = picked !== null;
                  return (
                    <div
                      key={q.questionId}
                      data-immersion-comp-question={q.questionId}
                      className="py-5 first:pt-0 last:pb-0 space-y-3.5"
                    >
                      <div className="text-[15px] sm:text-base font-medium text-[var(--ink-primary)] leading-[1.65]">
                        Q{qIdx + 1}. {q.prompt}
                      </div>
                      <div className="space-y-2">
                        {shuffled.options.map((opt, optIdx) => {
                          const isRight = optIdx === shuffled.correctIndex;
                          const isChosen = optIdx === picked;
                          let rowCls =
                            'border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] hover:border-[var(--border-strong)] text-[var(--ink-primary)]';
                          let keycapCls =
                            'bg-[var(--surface-inset)] text-[var(--ink-muted)]';
                          if (answered) {
                            if (isRight) {
                              rowCls =
                                'border-[var(--status-success)] bg-[var(--surface-inset)] text-[var(--ink-primary)] font-medium';
                              keycapCls = 'bg-[var(--status-success)] text-white';
                            } else if (isChosen) {
                              rowCls =
                                'border-[var(--status-danger)] bg-[var(--surface-inset)] text-[var(--ink-primary)] font-medium';
                              keycapCls = 'bg-[var(--status-danger)] text-white';
                            } else {
                              rowCls =
                                'border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-muted)] opacity-65';
                              keycapCls = 'bg-[var(--surface-inset)] text-[var(--ink-muted)]';
                            }
                          }
                          return (
                            <button
                              key={optIdx}
                              type="button"
                              data-immersion-comp-opt={`${q.questionId}:${optIdx}`}
                              disabled={answered}
                              onClick={() =>
                                void handleAnswerComprehension(
                                  q.questionId,
                                  optIdx,
                                  shuffled.correctIndex
                                )
                              }
                              className={`press-soft w-full min-h-[46px] px-4 py-3 rounded-[10px] border text-[15px] leading-[1.55] text-left transition-colors duration-150 flex items-start gap-3 ${rowCls}`}
                            >
                              <span
                                className={`inline-flex items-center justify-center w-6 h-6 rounded-md font-mono text-xs font-medium shrink-0 mt-0.5 transition-colors duration-150 ${keycapCls}`}
                              >
                                {answered && isRight ? (
                                  <Check className="w-3.5 h-3.5 stroke-[2]" aria-hidden="true" />
                                ) : answered && isChosen && !isRight ? (
                                  <X className="w-3.5 h-3.5 stroke-[2]" aria-hidden="true" />
                                ) : (
                                  String.fromCharCode(65 + optIdx)
                                )}
                              </span>
                              <span className="flex-1">{opt}</span>
                            </button>
                          );
                        })}
                      </div>

                      <HydraulicCollapse
                        open={answered}
                        itemKey={`${article.articleId}:${q.questionId}:${retryRoundByQId[q.questionId] ?? 0}`}
                      >
                        <div className="space-y-2.5 pt-1">
                          <div
                            data-immersion-comp-explanation={q.questionId}
                            className="border-l-2 border-[var(--brand-text)] pl-4 py-0.5 text-sm leading-relaxed text-[var(--ink-secondary)]"
                          >
                            <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--ink-primary)] mr-1.5">
                              {picked === shuffled.correctIndex ? (
                                <CheckCircle2
                                  className="w-4 h-4 stroke-[1.75] text-[var(--status-success)] shrink-0"
                                  aria-hidden="true"
                                />
                              ) : (
                                <HelpCircle
                                  className="w-4 h-4 stroke-[1.75] text-[var(--status-warning)] shrink-0"
                                  aria-hidden="true"
                                />
                              )}
                              <span>
                                {picked === shuffled.correctIndex ? '理解准确：' : '核对提示：'}
                              </span>
                            </span>
                            <span>{q.explanation}</span>
                          </div>
                          {picked !== shuffled.correctIndex && (
                            <button
                              type="button"
                              data-immersion-comp-retry={q.questionId}
                              onClick={() => {
                                setRetryRoundByQId((prev) => ({
                                  ...prev,
                                  [q.questionId]: (prev[q.questionId] ?? 0) + 1,
                                }));
                                setSelectedByQId((prev) => ({ ...prev, [q.questionId]: null }));
                              }}
                              className="btn-editorial-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
                            >
                              <RotateCcw className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                              <span>重答本题</span>
                            </button>
                          )}
                        </div>
                      </HydraulicCollapse>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : undefined
        }
      />
    </div>
  );
};
