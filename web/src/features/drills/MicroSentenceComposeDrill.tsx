import React, { Suspense, useEffect, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Compass,
  EyeOff,
  PenLine,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { lazyWithRetry } from '../../app/lazyWithRetry';
import { HydraulicCollapse, useLazyModalMount } from '../../components/FluidMotion';
import { LookupText } from '../../components/LookupText';
import { playPronunciation } from '../../engine/audioEngine';
import { gradeEnglishInput } from '../../engine/gradeEnglishInput';
import {
  evaluateSentenceBuilderInput,
  type SentenceBuilderEvalResult,
} from '../../engine/sentenceBuilderEngine';
import { playErrorThud, playSuccessDing } from '../../engine/soundEffects';
import {
  getAiCapabilityStatusSnapshot,
  useAiCapabilityStatus,
} from '../../hooks/useAiCapabilityStatus';
import type { AiSentenceEvalResult } from '../../services/aiGateway';
import type { ErrorTag } from '../../types/pack';
import type { DrillComponentProps } from './types';

const QuickCloudAuthSheet = lazyWithRetry(() =>
  import('../../components/QuickCloudAuthSheet').then((m) => ({
    default: m.QuickCloudAuthSheet,
  }))
);

export const MicroSentenceComposeDrill: React.FC<
  DrillComponentProps<'micro_sentence_compose'>
> = ({ drill, drillIndex, lessonId, attemptNumber = 1, deboxed = false, onResult }) => {
  const aiStatus = useAiCapabilityStatus();
  const [input, setInput] = useState('');
  const [showSkeleton, setShowSkeleton] = useState(false);
  const [showKeywords, setShowKeywords] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [status, setStatus] = useState<'idle' | 'retry' | 'solved' | 'revealed'>('idle');
  const [evalRes, setEvalRes] = useState<SentenceBuilderEvalResult | null>(null);

  const [aiBusy, setAiBusy] = useState(false);
  const [aiEval, setAiEval] = useState<AiSentenceEvalResult | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const [authSheetOpen, setAuthSheetOpen] = useState(false);
  const authSheetMounted = useLazyModalMount(authSheetOpen);

  useEffect(() => {
    setInput('');
    setShowSkeleton(false);
    setShowKeywords(false);
    setHintsUsed(0);
    setAttempts(0);
    setStatus('idle');
    setEvalRes(null);
    setAiBusy(false);
    setAiEval(null);
    setAiError(null);
    setAuthSheetOpen(false);
  }, [lessonId, drillIndex, attemptNumber]);

  const isFinal = status === 'solved' || status === 'revealed';

  const handleToggleSkeleton = () => {
    setShowSkeleton((prev) => {
      if (!prev && !isFinal) setHintsUsed((h) => h + 1);
      return !prev;
    });
  };

  const handleToggleKeywords = () => {
    setShowKeywords((prev) => {
      if (!prev && !isFinal) setHintsUsed((h) => h + 1);
      return !prev;
    });
  };

  const collectDiagnosticTags = (localEval: SentenceBuilderEvalResult): ErrorTag[] => {
    const out: ErrorTag[] = [];
    for (const iss of localEval.redlineIssues || []) {
      if (iss.errorTag && !out.includes(iss.errorTag)) {
        out.push(iss.errorTag);
      }
    }
    if (drill.errorTag && !out.includes(drill.errorTag)) {
      out.push(drill.errorTag);
    }
    return out;
  };

  const handleSubmit = () => {
    const trimmed = input.trim();
    if (isFinal || !trimmed) return;

    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    const localEval = evaluateSentenceBuilderInput(trimmed, {
      requiredPatterns: drill.requiredPatterns,
      naturalRef: drill.naturalRef,
      formalRef: drill.formalRef || drill.naturalRef,
      keySkeleton: drill.keySkeleton || drill.requiredPatterns[0] || '',
      hintKeywords: drill.hintKeywords,
    });
    setEvalRes(localEval);

    const acceptedMatch = gradeEnglishInput(trimmed, {
      acceptedAnswers: [
        ...drill.acceptableAnswers,
        drill.naturalRef,
        ...(drill.formalRef ? [drill.formalRef] : []),
      ],
    }).isCorrect;

    const hasRedlines = Boolean(localEval.redlineIssues && localEval.redlineIssues.length > 0);
    const passed = !hasRedlines && (acceptedMatch || localEval.tier === 'hit');

    if (passed) {
      playSuccessDing();
      setStatus('solved');
      onResult({
        correct: true,
        score: nextAttempts === 1 && hintsUsed === 0 ? 100 : 85,
        attempts: nextAttempts,
        hintsUsed,
        revealed: false,
        userAnswer: trimmed,
      });
      return;
    }

    playErrorThud();
    const tags = collectDiagnosticTags(localEval);
    if (nextAttempts >= 2) {
      setStatus('revealed');
      onResult({
        correct: false,
        score: 0,
        attempts: nextAttempts,
        hintsUsed,
        revealed: true,
        userAnswer: trimmed,
        diagnosticErrorTags: tags,
      });
    } else {
      setStatus('retry');
      onResult({
        correct: false,
        score: 0,
        attempts: nextAttempts,
        hintsUsed,
        revealed: false,
        userAnswer: trimmed,
        diagnosticErrorTags: tags,
      });
    }
  };

  const handleGiveUp = () => {
    if (isFinal) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    setStatus('revealed');
    onResult({
      correct: false,
      score: 0,
      attempts: nextAttempts,
      hintsUsed,
      revealed: true,
      userAnswer: input.trim() || '(放弃)',
      diagnosticErrorTags: drill.errorTag ? [drill.errorTag] : [],
    });
  };

  const executeLiveAiPolish = async () => {
    const trimmed = input.trim();
    if (!trimmed || aiBusy) return;
    setAiBusy(true);
    setAiError(null);
    try {
      const { aiGateway } = await import('../../services/aiGateway');
      const res = await aiGateway.evaluateSentenceOrTranslation({
        trackId: 'ielts',
        mode: 'micro_sentence',
        sourceZh: drill.zhPrompt,
        userEn: trimmed,
        referenceEn: drill.naturalRef,
        targetPatterns: drill.requiredPatterns,
      });
      setAiEval(res);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'AI 润色服务暂时不可用');
    } finally {
      setAiBusy(false);
    }
  };

  const handleRequestAiPolish = () => {
    const cap = getAiCapabilityStatusSnapshot();
    if (!cap.hasLiveAi) {
      setAuthSheetOpen(true);
      return;
    }
    void executeLiveAiPolish();
  };

  const outerCls = deboxed
    ? 'space-y-5'
    : 'surface-card rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] shadow-[var(--shadow-card)] p-5 sm:p-6 space-y-5';

  return (
    <div data-no-context-ai={!isFinal ? 'true' : undefined} className={outerCls}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
          <PenLine className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
          <span>微练 {drillIndex + 1} · {drill.title}</span>
        </span>
        {drill.scene && (
          <span className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-muted)]">
            语境：{drill.scene}
          </span>
        )}
      </div>

      <div className="text-[16px] sm:text-[17px] font-medium text-[var(--ink-primary)] leading-relaxed">
        {drill.zhPrompt}
      </div>

      {/* Collapsible Scaffolds: strictly hidden (false) by default */}
      {(drill.keySkeleton || drill.hintKeywords.length > 0) && (
        <div className="space-y-2.5">
          {!isFinal && (
            <div className="flex flex-wrap items-center gap-2">
              {drill.keySkeleton && (
                <button
                  type="button"
                  data-compose-skeleton-btn="true"
                  onClick={handleToggleSkeleton}
                  className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)] transition"
                >
                  {showSkeleton ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                      <span>隐藏句型骨架</span>
                    </>
                  ) : (
                    <>
                      <Compass className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                      <span>查看句型骨架提示</span>
                    </>
                  )}
                </button>
              )}

              {drill.hintKeywords.length > 0 && (
                <button
                  type="button"
                  data-compose-keywords-btn="true"
                  onClick={handleToggleKeywords}
                  className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)] transition"
                >
                  {showKeywords ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                      <span>隐藏词汇提示</span>
                    </>
                  ) : (
                    <>
                      <Compass className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                      <span>查看关键词提示</span>
                    </>
                  )}
                </button>
              )}
            </div>
          )}

          <HydraulicCollapse
            open={Boolean(showSkeleton && drill.keySkeleton && !isFinal)}
            itemKey={`${lessonId}:${drillIndex}:${attemptNumber}:skel`}
          >
            {drill.keySkeleton && (
              <div
                data-compose-skeleton-body="true"
                className="border-l-2 border-[var(--brand-text)] pl-3.5 py-1 text-sm text-[var(--ink-secondary)]"
              >
                <strong className="text-[var(--ink-primary)] font-medium">推荐骨架：</strong>
                <span className="font-editorial-serif text-[15.5px] ml-1">{drill.keySkeleton}</span>
              </div>
            )}
          </HydraulicCollapse>

          <HydraulicCollapse
            open={Boolean(showKeywords && drill.hintKeywords.length > 0 && !isFinal)}
            itemKey={`${lessonId}:${drillIndex}:${attemptNumber}:kws`}
          >
            <div
              data-compose-keywords-body="true"
              className="flex flex-wrap items-center gap-1.5 pt-0.5"
            >
              {drill.hintKeywords.map((kw) => (
                <span
                  key={kw}
                  className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] font-editorial-serif text-sm text-[var(--ink-primary)]"
                >
                  {kw}
                </span>
              ))}
            </div>
          </HydraulicCollapse>
        </div>
      )}

      <textarea
        rows={3}
        aria-label={`英文微造句作答：${drill.zhPrompt}`}
        data-compose-textarea="true"
        value={input}
        disabled={isFinal}
        spellCheck={false}
        autoCorrect="off"
        autoCapitalize="off"
        placeholder="用英文写出完整句子（注意单句单谓语与目标结构）..."
        onChange={(e) => {
          setInput(e.target.value);
          if (status === 'retry') setStatus('idle');
        }}
        className="w-full rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] p-3.5 font-editorial-serif text-[16px] leading-[1.7] text-[var(--ink-primary)] placeholder:font-sans placeholder:text-sm placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--brand-text)] focus:ring-2 focus:ring-[var(--brand-primary)] transition"
      />

      {!isFinal && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            {attempts >= 1 && (
              <button
                type="button"
                onClick={handleGiveUp}
                className="min-h-[40px] px-2 text-xs font-medium text-[var(--status-danger)] hover:underline"
              >
                放弃并对照参考句（排入重修）
              </button>
            )}
          </div>
          <button
            type="button"
            data-compose-submit-btn="true"
            disabled={!input.trim()}
            onClick={handleSubmit}
            className="min-h-[44px] px-5 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] disabled:opacity-40 text-white text-sm font-medium transition active:scale-[0.99]"
          >
            {attempts >= 1 ? '提交第二次造句' : '运行句法诊断并提交'}
          </button>
        </div>
      )}

      <HydraulicCollapse
        open={Boolean(status === 'retry' && evalRes)}
        itemKey={`${lessonId}:${drillIndex}:${attemptNumber}:retry`}
      >
        {evalRes && (
          <div
            data-compose-retry-feedback="true"
            className="border-l-2 border-[var(--status-warning)] pl-3.5 py-1 space-y-1 text-sm leading-relaxed"
          >
            <div className="inline-flex items-center gap-1.5 font-semibold text-[var(--status-warning)]">
              <AlertTriangle className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              <span>{evalRes.label}</span>
            </div>
            <p className="text-[var(--ink-secondary)]">{evalRes.summary}</p>
          </div>
        )}
      </HydraulicCollapse>

      <HydraulicCollapse
        open={isFinal}
        itemKey={`${lessonId}:${drillIndex}:${attemptNumber}:final`}
      >
        <div
          data-compose-final="true"
          className="pt-4 border-t border-[var(--border-hairline)] space-y-4"
        >
          <div
            className={`border-l-2 pl-4 py-1 space-y-2 ${
              status === 'solved'
                ? 'border-[var(--status-success)]'
                : 'border-[var(--brand-text)]'
            }`}
          >
            <div
              className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                status === 'solved'
                  ? 'text-[var(--status-success)]'
                  : 'text-[var(--brand-text)]'
              }`}
            >
              {status === 'solved' ? (
                <>
                  <CheckCircle2 className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                  <span>{evalRes?.label || '核心结构造句达标'}</span>
                </>
              ) : (
                <>
                  <BookOpen className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                  <span>双语域参考表达揭晓</span>
                </>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-medium text-[var(--ink-muted)] mr-2">地道自然版：</span>
                  <span className="font-editorial-serif text-[16px] text-[var(--ink-primary)]">
                    <LookupText text={drill.naturalRef} />
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    playPronunciation({ text: drill.naturalRef, rate: 0.96, accent: 'en-GB' })
                  }
                  className="min-h-[34px] px-2.5 py-1 rounded-[10px] bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)] inline-flex items-center gap-1 shrink-0"
                >
                  <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>朗读</span>
                </button>
              </div>

              {drill.formalRef && (
                <div>
                  <span className="text-xs font-medium text-[var(--ink-muted)] mr-2">学术书面版：</span>
                  <span className="font-editorial-serif text-[16px] text-[var(--ink-primary)]">
                    <LookupText text={drill.formalRef} />
                  </span>
                </div>
              )}
            </div>

            <p className="text-xs sm:text-sm text-[var(--ink-secondary)] leading-relaxed">
              <strong className="text-[var(--ink-primary)] font-medium">避坑要点：</strong>
              {drill.pitfallTip}
            </p>
          </div>

          {input.trim().length > 0 && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-[var(--ink-muted)]">
                  当前引擎：{aiStatus.badgeLabel}
                </span>
                <button
                  type="button"
                  data-compose-ai-polish-btn="true"
                  disabled={aiBusy}
                  onClick={handleRequestAiPolish}
                  className="min-h-[40px] px-3.5 py-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-primary)] inline-flex items-center gap-1.5 transition disabled:opacity-45"
                >
                  <Sparkles
                    className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ai-accent)]"
                    aria-hidden="true"
                  />
                  <span>{aiBusy ? '正在请求 AI 润色...' : 'AI 深度润色点评'}</span>
                </button>
              </div>

              {aiError && (
                <p className="text-xs text-[var(--status-danger)]">{aiError}</p>
              )}

              <HydraulicCollapse
                open={Boolean(aiEval)}
                itemKey={`${lessonId}:${drillIndex}:${attemptNumber}:ai`}
              >
                {aiEval && (
                  <div
                    data-compose-ai-result="true"
                    className="border-l-2 border-[var(--ai-accent)] pl-4 py-1 space-y-1.5 text-sm text-[var(--ink-secondary)]"
                  >
                    <div className="text-xs font-semibold text-[var(--ai-accent)]">
                      AI 深度润色反馈（{aiEval.sourceLabel}）
                    </div>
                    <p className="text-[var(--ink-primary)] text-pretty">{aiEval.feedbackZh}</p>
                    {aiEval.correctedEn && (
                      <p className="font-editorial-serif text-[15.5px] text-[var(--ink-primary)]">
                        润色建议句：<LookupText text={aiEval.correctedEn} />
                      </p>
                    )}
                  </div>
                )}
              </HydraulicCollapse>
            </div>
          )}
        </div>
      </HydraulicCollapse>

      {authSheetMounted && (
        <Suspense fallback={null}>
          <QuickCloudAuthSheet
            open={authSheetOpen}
            onClose={() => setAuthSheetOpen(false)}
            onAuthenticated={() => {
              setAuthSheetOpen(false);
              void executeLiveAiPolish();
            }}
            contextHint="登录后即可原页免 Key 调用云端 AI 深度润色本句（你的草稿已完整保留）"
          />
        </Suspense>
      )}
    </div>
  );
};

export default MicroSentenceComposeDrill;
