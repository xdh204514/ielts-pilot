import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  HelpCircle,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  db,
  getStudyDayKey,
  markFlowStepDone,
  recordItemOutcome,
  recordPracticeActivity,
} from '../../db/db';
import { stopAllAudio } from '../../engine/audioEngine';
import { shuffleOptions } from '../../engine/shuffle';
import { playErrorThud, playSuccessDing } from '../../engine/soundEffects';
import {
  hasEverUsedWordLookup,
  WORD_LOOKUP_USED_EVENT,
} from '../../engine/wordLookup';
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
  onBackToLibrary?: () => void;
  onNotify: (msg: string) => void;
}

/**
 * V9 Built-in Graded Immersion Article Reader (`ImmersionStudioView` Tab 1):
 * - Split cleanly out of `ByocStudioView.tsx`.
 * - Fixes `i === s.index` sentence-jump audio misalignment via `matchSentenceToCueIndex`.
 * - Enforces 2~3 Comprehension Check Questions (`comprehensionQuestions`) before lighting up `已完成精读 ✓`.
 */
export const ImmersionArticleReader: React.FC<ImmersionArticleReaderProps> = ({
  article,
  sessionSeed: externalSeed,
  onBackToLibrary,
  onNotify,
}) => {
  const compRef = useRef<HTMLDivElement | null>(null);
  const [sessionSeed] = useState(() => externalSeed || `imm_comp_${Date.now()}`);
  const [selectedByQId, setSelectedByQId] = useState<Record<string, number | null>>({});
  const [retryRoundByQId, setRetryRoundByQId] = useState<Record<string, number>>({});
  const [lookupUsed, setLookupUsed] = useState<boolean>(() => hasEverUsedWordLookup());

  useEffect(() => {
    setSelectedByQId({});
    setRetryRoundByQId({});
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
    onNotify(`🎉 已完成理解核验，标记「${article.zhTitle}」为已精读！`);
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

  return (
    <div
      data-lookup-source={activeSourceLabel}
      data-byoc-studio="true"
      data-immersion-article-reader={article.articleId}
      className="space-y-4"
    >
      <div
        data-immersion-active-article={article.articleId}
        className="p-4 sm:p-5 rounded-2xl border border-blue-500/30 bg-white dark:bg-slate-900 space-y-3 text-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {onBackToLibrary && (
              <button
                type="button"
                onClick={() => {
                  stopAllAudio();
                  onBackToLibrary();
                }}
                className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-500 font-bold inline-flex items-center gap-1 transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>返回精读库</span>
              </button>
            )}
            <span className="px-2 py-0.5 rounded-md bg-blue-600/10 text-blue-700 dark:text-blue-300 font-mono font-extrabold">
              {article.cefr}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold">
              {article.synthesisLabel || '合成语音（Kokoro）'}
            </span>
            <span
              data-byoc-origin-badge="original"
              className="px-2 py-0.5 rounded-full bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-bold inline-flex items-center gap-1"
            >
              <FileText className="w-3 h-3 shrink-0" />
              <span>精读原文（{article.source.license}）</span>
            </span>
            <span
              data-byoc-origin-badge="ai"
              className="px-2 py-0.5 rounded-full bg-indigo-500/12 border border-indigo-500/30 text-indigo-800 dark:text-indigo-200 font-bold inline-flex items-center gap-1"
            >
              <Sparkles className="w-3 h-3 shrink-0" />
              <span>AI 拓展表达（按需展开）</span>
            </span>
          </div>

          <button
            type="button"
            data-mark-immersion-done="true"
            onClick={() => void handleClickMarkDone()}
            className={`px-3.5 py-1.5 rounded-xl font-extrabold inline-flex items-center gap-1.5 transition ${
              isArticleCompleted
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35'
                : hasComprehensionGate && passedCount < comprehensionQuestions.length
                  ? 'bg-amber-600 hover:bg-amber-700 text-white'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>
              {isArticleCompleted
                ? '已完成精读 ✓'
                : hasComprehensionGate
                  ? `核验达标 (${passedCount}/${comprehensionQuestions.length}) 点亮已精读`
                  : '标记已精读'}
            </span>
          </button>
        </div>

        <div className="space-y-1">
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
            {article.title}
          </h2>
          <div className="text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-300">
            {article.zhTitle}
          </div>
          <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">{article.summaryZh}</p>
          <div className="text-[11px] text-slate-400">
            来源与许可：{article.source.attribution || article.source.origin}（{article.source.license}）
          </div>
        </div>
      </div>

      {!lookupUsed && (
        <div
          data-inline-lookup-gesture-hint="true"
          className="px-4 py-2.5 rounded-xl bg-[var(--surface-inset)] text-slate-600 dark:text-slate-300 text-sm leading-6 flex items-center gap-2"
        >
          <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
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
        onNotify={onNotify}
        childrenAfterAudio={
          hasComprehensionGate ? (
            <div
              ref={compRef}
              data-immersion-comprehension-box="true"
              className="p-4 sm:p-5 rounded-2xl border border-emerald-500/30 bg-white dark:bg-slate-900 space-y-4 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 font-extrabold text-sm text-slate-900 dark:text-white">
                  <HelpCircle className="w-4 h-4 text-emerald-600" />
                  <span>精读理解核验（全部答对自动点亮「已精读」）</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 font-mono font-bold">
                  已通过 {passedCount} / {comprehensionQuestions.length}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {shuffledQuestions.map(({ q, shuffled }, qIdx) => {
                  const picked = selectedByQId[q.questionId] ?? null;
                  const answered = picked !== null;
                  return (
                    <div
                      key={q.questionId}
                      data-immersion-comp-question={q.questionId}
                      className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 space-y-2.5"
                    >
                      <div className="font-extrabold text-slate-900 dark:text-white leading-relaxed">
                        Q{qIdx + 1}. {q.prompt}
                      </div>
                      <div className="space-y-1.5">
                        {shuffled.options.map((opt, optIdx) => {
                          const isRight = optIdx === shuffled.correctIndex;
                          const isChosen = optIdx === picked;
                          let cls =
                            'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-emerald-500 text-slate-800 dark:text-slate-100';
                          if (answered) {
                            if (isRight) {
                              cls =
                                'border-emerald-500 bg-emerald-500/12 text-emerald-900 dark:text-emerald-200 font-bold';
                            } else if (isChosen) {
                              cls =
                                'border-rose-500 bg-rose-500/12 text-rose-900 dark:text-rose-200 font-bold';
                            } else {
                              cls =
                                'border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/50 text-slate-400';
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
                              className={`w-full px-3 py-2 rounded-lg border text-left transition ${cls}`}
                            >
                              <span className="font-mono font-extrabold mr-1.5">
                                {String.fromCharCode(65 + optIdx)}.
                              </span>
                              <span>{opt}</span>
                            </button>
                          );
                        })}
                      </div>

                      {answered && (
                        <div className="space-y-1.5 animate-fade-up">
                          <div
                            data-immersion-comp-explanation={q.questionId}
                            className={`p-2.5 rounded-lg leading-relaxed ${
                              picked === shuffled.correctIndex
                                ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-900 dark:text-emerald-200'
                                : 'bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-200'
                            }`}
                          >
                            <strong>
                              {picked === shuffled.correctIndex ? '✓ 理解准确：' : '💡 核对提示：'}
                            </strong>
                            {q.explanation}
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
                              className="px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-extrabold inline-flex items-center gap-1"
                            >
                              <RotateCcw className="w-3 h-3" />
                              <span>重答本题</span>
                            </button>
                          )}
                        </div>
                      )}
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
