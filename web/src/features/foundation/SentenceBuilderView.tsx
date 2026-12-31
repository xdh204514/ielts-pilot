import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  BookmarkPlus,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  FileText,
  Lightbulb,
  MessageSquare,
  Mic,
  PenLine,
  RotateCcw,
  Send,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { lazyWithRetry } from '../../app/lazyWithRetry';
import { AiEngineBadge } from '../../components/AiEngineBadge';
import { HydraulicCollapse, LiquidMorphBox, useLazyModalMount } from '../../components/FluidMotion';
import { ContextualTutorDrawer } from '../../components/ContextualTutorDrawer';
import { LookupText } from '../../components/LookupText';
import {
  addOrGetFsrsCard,
  db,
  getStudyDayKey,
  hydrateProfileV9Defaults,
  loadV8SentenceBuilder,
  markFlowStepDone,
  recordItemOutcome,
  recordMistakeEvent,
  recordPracticeActivity,
} from '../../db/db';
import { playPronunciation, stopAllAudio } from '../../engine/audioEngine';
import { formatUnifiedTopicLabel } from '../../engine/semanticTokens';
import {
  evaluateSentenceBuilderInput,
  type SentenceBuilderEvalResult,
} from '../../engine/sentenceBuilderEngine';
import { useAiCapabilityStatus } from '../../hooks/useAiCapabilityStatus';
import {
  aiGateway,
  syncAiGatewayTransportWithAuth,
  type AiSentenceEvalResult,
} from '../../services/aiGateway';
import type { V8SentenceBuilderPack } from '../../types/v8';

const InlineShadowRecorder = lazyWithRetry(() => import('../../components/InlineShadowRecorder'));
const QuickCloudAuthSheet = lazyWithRetry(() =>
  import('../../components/QuickCloudAuthSheet').then((m) => ({
    default: m.QuickCloudAuthSheet,
  }))
);

export interface SentenceBuilderViewProps {
  /** Optional pre-injected pack (used by unit tests) */
  initialPack?: V8SentenceBuilderPack;
  initialGroupId?: string;
  onJumpToSpine?: (lessonId: string) => void;
  onNotify?: (msg: string) => void;
}

const TIER_STYLES = {
  hit: {
    rule: 'border-[var(--status-success)]/60',
    badge: 'bg-[var(--status-success)]/12 text-[var(--status-success)]',
  },
  partial: {
    rule: 'border-[var(--status-warning)]/60',
    badge: 'bg-[var(--status-warning)]/12 text-[var(--status-warning)]',
  },
  review: {
    rule: 'border-[var(--border-strong)]',
    badge: 'bg-[var(--surface-inset)] text-[var(--ink-secondary)]',
  },
} as const;

/**
 * V8.4c Core Micro Sentence Builder (8 groups × 10 sentences = 80 items):
 * - Strict anti-spoiler: before submission ONLY `scene` + `zhPrompt` + input box are visible.
 *   `hintKeywords` / `keySkeleton` default hidden behind an opt-in toggle and reset on item switch.
 *   `naturalRef`, `formalRef`, `pitfallTip`, and `ContextualTutorDrawer` stay hidden until submitted.
 * - Pure local zero-LLM pattern validation (`evaluateSentenceBuilderInput`).
 * - Direct FSRS enrollment (`cardType: 'sentence'`), highlighted when `evalResult.tier !== 'hit'`.
 */
export const SentenceBuilderView: React.FC<SentenceBuilderViewProps> = ({
  initialPack,
  initialGroupId,
  onJumpToSpine,
  onNotify = () => {},
}) => {
  const [pack, setPack] = useState<V8SentenceBuilderPack | null>(initialPack ?? null);
  const [loading, setLoading] = useState(!initialPack);
  const [activeGroupId, setActiveGroupId] = useState<string>(initialGroupId || 'sb_core_verbs');
  const [itemIdx, setItemIdx] = useState(0);
  const [itemDir, setItemDir] = useState<1 | -1>(1);

  // Per-item ephemeral state (strictly reset on item or group change!)
  const [userInput, setUserInput] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [evalResult, setEvalResult] = useState<SentenceBuilderEvalResult | null>(null);
  const [aiEvalResult, setAiEvalResult] = useState<AiSentenceEvalResult | null>(null);
  const [aiEvalLoading, setAiEvalLoading] = useState(false);
  const [showShadowRecorder, setShowShadowRecorder] = useState(false);
  const [quickAuthOpen, setQuickAuthOpen] = useState(false);
  const quickAuthMounted = useLazyModalMount(quickAuthOpen);
  const sessionPracticedIdsRef = useRef<Set<string>>(new Set());
  const evalReqSeqRef = useRef(0);

  const aiStatus = useAiCapabilityStatus();

  const rawProfile = useLiveQuery(() => db.profile.get('singleton'), []);
  const activeTrackId = hydrateProfileV9Defaults(rawProfile).activeTrackId || 'ielts';

  const progressRows =
    useLiveQuery(
      () => db.itemProgress.where('module').equals('sentence_builder').toArray(),
      []
    ) ?? [];
  const enrolledSentenceCards =
    useLiveQuery(
      () => db.fsrsCards.where('cardType').equals('sentence').toArray(),
      []
    ) ?? [];

  useEffect(() => {
    if (initialPack) {
      setPack(initialPack);
      setLoading(false);
      return;
    }
    let alive = true;
    void loadV8SentenceBuilder()
      .then((p) => {
        if (alive) setPack(p);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
      stopAllAudio();
    };
  }, [initialPack]);

  useEffect(() => {
    if (initialGroupId && pack?.groups.some((g) => g.groupId === initialGroupId)) {
      stopAllAudio();
      setActiveGroupId(initialGroupId);
      setItemIdx(0);
      setUserInput('');
      setShowHint(false);
      setSubmitted(false);
      setEvalResult(null);
      setAiEvalResult(null);
      setAiEvalLoading(false);
      setShowShadowRecorder(false);
      setQuickAuthOpen(false);
      evalReqSeqRef.current += 1;
    }
  }, [initialGroupId, pack]);

  const { masteredItemIds, attemptedItemIds } = useMemo(() => {
    const mastered = new Set<string>();
    const attempted = new Set<string>();
    for (const row of progressRows) {
      if (row.itemId.startsWith('sb:')) {
        const bareId = row.itemId.slice(3);
        attempted.add(bareId);
        if (row.status === 'mastered') {
          mastered.add(bareId);
        }
      }
    }
    return { masteredItemIds: mastered, attemptedItemIds: attempted };
  }, [progressRows]);

  const enrolledIds = useMemo(
    () => new Set(enrolledSentenceCards.map((c) => c.itemId)),
    [enrolledSentenceCards]
  );

  const groupItems = useMemo(() => {
    if (!pack) return [];
    return pack.items.filter((it) => it.groupId === activeGroupId);
  }, [pack, activeGroupId]);

  const activeGroup = useMemo(
    () => pack?.groups.find((g) => g.groupId === activeGroupId) || pack?.groups[0] || null,
    [pack, activeGroupId]
  );

  const currentItem = groupItems[itemIdx] || groupItems[0] || null;

  const resetForNext = (nextIdx: number, nextGroupId?: string) => {
    stopAllAudio();
    evalReqSeqRef.current += 1;
    if (nextGroupId && nextGroupId !== activeGroupId) {
      setActiveGroupId(nextGroupId);
      setItemDir(1);
    } else {
      setItemDir(nextIdx >= itemIdx ? 1 : -1);
    }
    setItemIdx(nextIdx);
    setUserInput('');
    setShowHint(false);
    setSubmitted(false);
    setEvalResult(null);
    setAiEvalResult(null);
    setAiEvalLoading(false);
    setShowShadowRecorder(false);
    setQuickAuthOpen(false);
  };

  const handleSubmit = async (giveUp = false) => {
    if (!currentItem) return;
    const textToEval = giveUp ? '' : userInput.trim();
    if (!giveUp && !textToEval) {
      onNotify('请先输入你的英文造句，或点击「直接看参考句」对照学习');
      return;
    }
    const reqSeq = ++evalReqSeqRef.current;
    // Layer 1: Instant (<1ms) deterministic grammar redline + skeleton evaluation
    const res = evaluateSentenceBuilderInput(textToEval, currentItem);
    setEvalResult(res);
    setAiEvalResult(null);
    setSubmitted(true);

    // Layer 2: Unified AiGateway sentence evaluation (verdict + minimalDiff + clinicAtomIds)
    if (!giveUp && textToEval) {
      setAiEvalLoading(true);
      void aiGateway
        .evaluateSentenceOrTranslation({
          trackId: activeTrackId,
          mode: 'micro_sentence',
          sourceZh: currentItem.zhPrompt,
          userEn: textToEval,
          referenceEn: currentItem.naturalRef,
          targetPatterns: currentItem.requiredPatterns,
        })
        .then((aiRes) => {
          if (evalReqSeqRef.current === reqSeq) {
            setAiEvalResult(aiRes);
          }
        })
        .catch(() => {
          // Non-blocking Layer 2 failure
        })
        .finally(() => {
          if (evalReqSeqRef.current === reqSeq) {
            setAiEvalLoading(false);
          }
        });
    } else {
      setAiEvalLoading(false);
    }

    try {
      await recordItemOutcome({
        itemId: `sb:${currentItem.itemId}`,
        module: 'sentence_builder',
        chapterId: currentItem.groupId,
        isCorrect: res.tier === 'hit',
      });
      if (!giveUp && res.redlineIssues && res.redlineIssues.length > 0) {
        await recordMistakeEvent({
          trackId: activeTrackId,
          module: 'clinic',
          itemId: `sb:${currentItem.itemId}`,
          target: currentItem.naturalRef,
          userInput: textToEval,
          errorTags: Array.from(new Set(res.redlineIssues.map((iss) => iss.errorTag))),
          atomIds: res.clinicAtomIds,
          deviceType: 'desktop-kb',
        }).catch(() => {});
      }
      await recordPracticeActivity({ field: 'outputCount', delta: 1 });
      if (!giveUp && (res.tier === 'hit' || res.tier === 'partial')) {
        sessionPracticedIdsRef.current.add(currentItem.itemId);
      }
      const curGroupDone = groupItems.filter((it) => attemptedItemIds.has(it.itemId)).length;
      const nextGroupDone =
        curGroupDone + (attemptedItemIds.has(currentItem.itemId) ? 0 : 1);
      if (
        sessionPracticedIdsRef.current.size >= 3 ||
        nextGroupDone >= groupItems.length
      ) {
        await markFlowStepDone(`step_sentence_builder_${getStudyDayKey()}`);
      }
    } catch {
      // Non-blocking persistence
    }
  };

  const handleRetry = () => {
    stopAllAudio();
    evalReqSeqRef.current += 1;
    setSubmitted(false);
    setEvalResult(null);
    setAiEvalResult(null);
    setAiEvalLoading(false);
    setShowHint(false);
    setUserInput('');
    setShowShadowRecorder(false);
  };

  const handleEnrollFsrs = async () => {
    if (!currentItem || !activeGroup) return;
    try {
      const res = await addOrGetFsrsCard({
        cardId: currentItem.itemId,
        itemId: currentItem.itemId,
        source: `微造句 · ${activeGroup.title}`,
        cardType: 'sentence',
        snapshot: {
          word: currentItem.keySkeleton,
          cardKind: 'sentence_build',
          prompt: currentItem.zhPrompt,
          answers: [currentItem.naturalRef, currentItem.formalRef],
          requiredPatterns: currentItem.requiredPatterns,
          contextSentence: currentItem.naturalRef,
          detail: `${currentItem.scene}｜${currentItem.pitfallTip}`,
          topicTag: currentItem.topicTag,
        },
      });
      onNotify(
        res.created
          ? `已收录句型「${currentItem.keySkeleton}」到复习本！`
          : `该句型「${currentItem.keySkeleton}」已在复习本中`
      );
    } catch {
      onNotify('收录复习本失败，请稍后重试');
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-xs text-[var(--ink-muted)]">
        正在加载核心微造句题库...
      </div>
    );
  }

  if (!pack || !activeGroup || !currentItem) {
    return (
      <div className="surface-card rounded-2xl p-6 text-center text-xs text-[var(--ink-muted)]">
        微造句数据包暂不可用，请刷新页面重试。
      </div>
    );
  }

  const totalMasteredCount = masteredItemIds.size;
  const totalAttemptedCount = attemptedItemIds.size;
  const groupMasteredCount = groupItems.filter((it) => masteredItemIds.has(it.itemId)).length;
  const groupAttemptedCount = groupItems.filter((it) => attemptedItemIds.has(it.itemId)).length;
  const isEnrolled = enrolledIds.has(currentItem.itemId);
  const progressPct = groupItems.length > 0 ? Math.round(((itemIdx + 1) / groupItems.length) * 100) : 0;

  return (
    <div data-sentence-builder-view="true" className="max-w-3xl mx-auto space-y-5">
      {/* Group Selector Header */}
      <div className="surface-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-base sm:text-lg font-semibold text-[var(--ink-primary)] flex items-center gap-2">
              <PenLine
                className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0"
                aria-hidden="true"
              />
              <span>
                核心微造句（{pack.groups.length} 组 · 已掌握 {totalMasteredCount} / 已尝试 {totalAttemptedCount} / 共 {pack.items.length} 句）
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-[var(--ink-secondary)]">
              先根据中文意图独立写出英文句子，提交后纯本地核对核心骨架，并对比「日常自然版」与「正式书面版」。
            </p>
          </div>
          {currentItem.linkedSpineId && onJumpToSpine && (
            <button
              type="button"
              onClick={() => onJumpToSpine(currentItem.linkedSpineId!)}
              className="btn-editorial-secondary min-h-[38px] px-3.5 py-1.5 rounded-[10px] text-xs font-medium inline-flex items-center gap-1.5 shrink-0"
            >
              <BookOpen className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>看关联骨架课（{currentItem.linkedSpineId}）</span>
            </button>
          )}
        </div>

        {/* Group Pills (De-Boxed Borderless Inset Pills) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          {pack.groups.map((g) => {
            const isActive = g.groupId === activeGroup.groupId;
            const gItems = pack.items.filter((it) => it.groupId === g.groupId);
            const gMastered = gItems.filter((it) => masteredItemIds.has(it.itemId)).length;
            const gAttempted = gItems.filter((it) => attemptedItemIds.has(it.itemId)).length;
            return (
              <button
                key={g.groupId}
                type="button"
                data-sb-group-btn={g.groupId}
                onClick={() => resetForNext(0, g.groupId)}
                className={`min-h-[44px] px-3.5 py-2.5 rounded-xl text-left transition-colors space-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${
                  isActive
                    ? 'bg-[var(--brand-subtle)] text-[var(--ink-primary)]'
                    : 'bg-[var(--surface-inset)]/75 text-[var(--ink-secondary)] hover:bg-[var(--surface-inset)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-medium truncate ${
                      isActive ? 'text-[var(--brand-text)]' : 'text-[var(--ink-primary)]'
                    }`}
                    title={g.title}
                  >
                    {g.title}
                  </span>
                  <span
                    title={`已掌握 ${gMastered} / 已尝试 ${gAttempted} / 共 ${gItems.length}`}
                    className={`font-mono text-xs px-1.5 py-0.5 rounded-md shrink-0 tabular-nums ${
                      isActive
                        ? 'bg-[var(--surface-card)] text-[var(--brand-text)]'
                        : 'bg-[var(--surface-card)]/80 text-[var(--ink-muted)]'
                    }`}
                  >
                    {gMastered}/{gItems.length}
                  </span>
                </div>
                <div className="text-xs text-[var(--ink-muted)] line-clamp-1" title={g.subtitle}>
                  {g.subtitle}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Drill Card */}
      <div className="surface-card rounded-2xl p-5 sm:p-6 space-y-5">
        <LiquidMorphBox
          stageKey={currentItem.itemId}
          direction={itemDir}
          clipExit
          innerClassName="space-y-5"
        >
        {/* Progress Bar & Meta */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono font-medium text-[var(--brand-text)]">
                第 {itemIdx + 1} / {groupItems.length} 题
              </span>
              <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-mono font-medium">
                {currentItem.level}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium">
                {formatUnifiedTopicLabel(currentItem.topicTag)}
              </span>
              <span className="text-[var(--ink-muted)]">{currentItem.scene}</span>
              {masteredItemIds.has(currentItem.itemId) ? (
                <span className="text-[var(--status-success)] font-medium inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>已掌握</span>
                </span>
              ) : attemptedItemIds.has(currentItem.itemId) ? (
                <span className="text-[var(--status-warning)] font-medium inline-flex items-center gap-1">
                  <span>已尝试（待巩固）</span>
                </span>
              ) : null}
            </div>
            <span className="text-xs text-[var(--ink-muted)] font-mono tabular-nums">
              本组已掌握 {groupMasteredCount} · 已尝试 {groupAttemptedCount} / {groupItems.length}
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-[var(--surface-inset)] overflow-hidden">
            <div
              className="h-full bg-[var(--brand-primary)] transition-[width] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* ONLY default visible Chinese intent */}
        <div className="border-l-2 border-[var(--brand-text)] pl-4 py-1 space-y-1.5">
          <div className="text-xs font-medium text-[var(--ink-muted)]">中文表达意图</div>
          <div
            data-sb-zh-prompt="true"
            className="text-lg sm:text-xl font-semibold text-[var(--ink-primary)] leading-relaxed"
          >
            {currentItem.zhPrompt}
          </div>
        </div>

        {/* Opt-In Hint Toggle (Strictly collapsed by default & reset on item switch!) */}
        {!submitted && (
          <div data-no-lookup="true" className="space-y-2.5">
            <button
              type="button"
              data-sb-hint-toggle="true"
              onClick={() => setShowHint((v) => !v)}
              className="btn-editorial-secondary min-h-[38px] px-3.5 py-1.5 rounded-[10px] text-xs font-medium inline-flex items-center gap-1.5"
            >
              <Lightbulb className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>{showHint ? '收起核心词提示' : '提示核心词'}</span>
            </button>

            <HydraulicCollapse open={showHint} itemKey={`${currentItem.itemId}:hint`}>
              <div
                data-sb-hint-box="true"
                className="border-l-2 border-[var(--status-warning)]/60 pl-4 py-1 text-xs space-y-2"
              >
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-medium text-[var(--ink-secondary)]">核心骨架：</span>
                  <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] font-mono font-medium text-[var(--ink-primary)]">
                    {currentItem.keySkeleton}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-medium text-[var(--ink-secondary)]">参考关键词：</span>
                  {currentItem.hintKeywords.map((kw) => (
                    <span
                      key={kw}
                      className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] font-mono text-[var(--ink-secondary)]"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            </HydraulicCollapse>
          </div>
        )}

        {/* Input Box */}
        <div className="space-y-3">
          <textarea
            data-sb-input="true"
            rows={2}
            value={userInput}
            disabled={submitted}
            onChange={(e) => setUserInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !submitted) {
                e.preventDefault();
                void handleSubmit(false);
              }
            }}
            placeholder="在这里输入你的英文句子（回车提交，Shift+回车换行）..."
            className="w-full px-4 py-3 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] font-editorial-serif text-[16px] sm:text-[17px] leading-[1.7] text-[var(--ink-primary)] placeholder:font-sans placeholder:text-sm placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)] disabled:opacity-75"
          />

          {!submitted ? (
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <button
                type="button"
                onClick={() => void handleSubmit(true)}
                className="btn-editorial-secondary min-h-[44px] px-4 py-2 rounded-[10px] text-xs font-medium inline-flex items-center gap-1.5"
              >
                <Eye className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>直接看双版参考</span>
              </button>
              <button
                type="button"
                data-sb-submit-btn="true"
                onClick={() => void handleSubmit(false)}
                className="min-h-[44px] px-5 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium inline-flex items-center gap-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
              >
                <Send className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                <span>提交核对核心骨架</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <button
                type="button"
                onClick={handleRetry}
                className="btn-editorial-secondary min-h-[40px] px-3.5 py-2 rounded-[10px] text-xs font-medium inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>清空重造一次</span>
              </button>
              <div className="flex flex-wrap items-center gap-2">
                {evalResult && evalResult.tier !== 'hit' && !isEnrolled && (
                  <span
                    data-sb-recommend-enroll="true"
                    className="px-2.5 py-1 rounded-md bg-[var(--status-warning)]/12 text-[var(--status-warning)] text-xs font-medium"
                  >
                    推荐沉淀：本题未完全命中骨架
                  </span>
                )}
                <button
                  type="button"
                  data-sb-enroll-fsrs="true"
                  data-sb-enroll-highlighted={
                    evalResult && evalResult.tier !== 'hit' && !isEnrolled ? 'true' : undefined
                  }
                  disabled={isEnrolled}
                  onClick={() => void handleEnrollFsrs()}
                  className={`min-h-[40px] px-4 py-2 rounded-[10px] text-xs font-medium inline-flex items-center gap-1.5 transition ${
                    isEnrolled
                      ? 'bg-[var(--status-success)]/12 text-[var(--status-success)]'
                      : evalResult && evalResult.tier !== 'hit'
                        ? 'bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white ring-2 ring-[var(--status-warning)]/50'
                        : 'bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white'
                  }`}
                >
                  {isEnrolled ? (
                    <Check className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  ) : (
                    <BookmarkPlus className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  )}
                  <span>
                    {isEnrolled
                      ? '已收录到复习本'
                      : evalResult && evalResult.tier !== 'hit'
                        ? '推荐：收录该句型到复习本'
                        : '收录该句型到复习本'}
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Post-Submission Reveal Area (Strictly hidden before submission!) */}
        <HydraulicCollapse
          open={Boolean(submitted && evalResult)}
          itemKey={`${currentItem.itemId}:reveal`}
        >
          {submitted && evalResult && (
            <div
              data-sb-reveal-panel="true"
              className="space-y-5 pt-4 border-t border-[var(--border-hairline)]"
            >
            {/* 3-Tier Local Skeleton Feedback */}
            <div className={`border-l-2 pl-4 py-1 space-y-1.5 ${TIER_STYLES[evalResult.tier].rule}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-md text-xs font-medium ${TIER_STYLES[evalResult.tier].badge}`}
                  >
                    {evalResult.label}
                  </span>
                  <span className="font-mono text-xs font-medium text-[var(--ink-primary)]">
                    考察骨架：{currentItem.keySkeleton}
                  </span>
                </div>
                <AiEngineBadge
                  status={aiStatus}
                  onClickUnlock={() => setQuickAuthOpen(true)}
                />
              </div>
              <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                {evalResult.summary}
              </p>
            </div>

            {/* Layer 1: Deterministic Grammar Redline Alert (Double Predicate / SVA) */}
            {evalResult.redlineIssues && evalResult.redlineIssues.length > 0 && (
              <div
                data-sb-redline-alert="true"
                className="border-l-2 border-[var(--status-danger)]/60 pl-4 py-1 space-y-3 text-xs"
              >
                <div className="font-semibold flex items-center gap-1.5 text-[var(--status-danger)]">
                  <AlertTriangle className="w-4 h-4 stroke-[1.75] shrink-0" aria-hidden="true" />
                  <span>第 1 层句法红线拦截（已定位 {evalResult.redlineIssues.length} 处硬伤）</span>
                </div>
                <div className="divide-y divide-[var(--border-hairline)]">
                  {evalResult.redlineIssues.map((iss, idx) => (
                    <div
                      key={`${iss.code}_${idx}`}
                      className="py-2 first:pt-0 last:pb-0 space-y-1"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-[var(--ink-primary)]">{iss.titleZh}</span>
                        <code className="px-1.5 py-0.5 rounded-md bg-[var(--status-danger)]/12 text-[var(--status-danger)] font-mono">
                          {iss.matchedSpan}
                        </code>
                      </div>
                      <p className="leading-relaxed text-[var(--ink-secondary)]">
                        {iss.messageZh}
                      </p>
                    </div>
                  ))}
                </div>
                {evalResult.clinicAtomIds && evalResult.clinicAtomIds.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="font-medium text-[var(--ink-secondary)]">关联修复单元：</span>
                    {evalResult.clinicAtomIds.map((atomId) => (
                      <span
                        key={atomId}
                        data-sb-clinic-atom={atomId}
                        className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] font-mono text-xs font-medium text-[var(--ink-primary)]"
                      >
                        {atomId}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Layer 2: AiGateway Hybrid Sentence Evaluation (verdict + minimalDiff + clinicAtomIds) */}
            {(aiEvalLoading || aiEvalResult) && (
              <div
                data-sb-ai-eval="true"
                className="border-l-2 border-[var(--ai-accent)]/60 pl-4 py-1 space-y-3 text-xs"
              >
                {aiEvalLoading && !aiEvalResult ? (
                  <div className="text-[var(--ink-muted)] font-medium">
                    正在运行第 2 层句级最小差异精批...
                  </div>
                ) : aiEvalResult ? (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          data-sb-ai-verdict={aiEvalResult.verdict}
                          className={`px-2.5 py-0.5 rounded-md font-medium ${
                            aiEvalResult.verdict === 'pass'
                              ? 'bg-[var(--status-success)]/12 text-[var(--status-success)]'
                              : aiEvalResult.verdict === 'polish'
                                ? 'bg-[var(--ai-accent)]/12 text-[var(--ai-accent)]'
                                : 'bg-[var(--status-danger)]/12 text-[var(--status-danger)]'
                          }`}
                        >
                          {aiEvalResult.verdict === 'pass'
                            ? '句法通过 (pass)'
                            : aiEvalResult.verdict === 'polish'
                              ? '建议润色 (polish)'
                              : '需修句法 (needs_fix)'}
                        </span>
                        <span className="text-xs font-medium text-[var(--ink-muted)]">
                          来源：{aiEvalResult.sourceLabel}
                        </span>
                      </div>
                      {aiEvalResult.clipboardPrompt && (
                        <button
                          type="button"
                          data-sb-copy-ai-prompt="true"
                          onClick={async () => {
                            if (!aiEvalResult.clipboardPrompt) return;
                            await navigator.clipboard.writeText(aiEvalResult.clipboardPrompt);
                            onNotify('已复制造句精批提示词！可粘贴至外部大模型获取深度润色');
                          }}
                          className="btn-editorial-secondary px-2.5 py-1 rounded-[10px] font-medium inline-flex items-center gap-1.5"
                        >
                          <Copy className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                          <span>复制精批指令去外部 AI</span>
                        </button>
                      )}
                    </div>

                    <p className="text-sm leading-relaxed text-[var(--ink-secondary)] whitespace-pre-line">
                      {aiEvalResult.feedbackZh}
                    </p>

                    {aiEvalResult.minimalDiff.length > 0 && (
                      <div
                        data-sb-minimal-diff="true"
                        className="pt-2 border-t border-[var(--border-hairline)] space-y-1.5"
                      >
                        <div className="text-xs font-medium text-[var(--ai-accent)] flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                          <span>
                            {aiStatus.hasLiveAi
                              ? 'AI 最小差异润色对照（红删绿增 · 保留原句立意）'
                              : '参考句最小词级差异对照（红删绿增）'}
                          </span>
                        </div>
                        <div className="font-editorial-serif text-[16px] sm:text-[17px] leading-[1.7] flex flex-wrap gap-1.5">
                          {aiEvalResult.minimalDiff.map((seg, idx) => (
                            <span
                              key={`${seg.op}_${idx}`}
                              data-diff-op={seg.op}
                              className={
                                seg.op === 'delete'
                                  ? 'px-1.5 py-0.5 rounded-md bg-[var(--status-danger)]/12 text-[var(--status-danger)] line-through'
                                  : seg.op === 'insert'
                                    ? 'px-1.5 py-0.5 rounded-md bg-[var(--status-success)]/12 text-[var(--status-success)] font-medium underline'
                                    : 'text-[var(--ink-primary)]'
                              }
                            >
                              {seg.text}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {aiEvalResult.clinicAtomIds.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-medium text-[var(--ink-secondary)]">
                          工坊靶向补洞建议：
                        </span>
                        {aiEvalResult.clinicAtomIds.map((id) => (
                          <span
                            key={id}
                            data-sb-ai-atom={id}
                            className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] font-mono text-xs font-medium text-[var(--ink-primary)]"
                          >
                            {id}
                          </span>
                        ))}
                      </div>
                    )}

                    {!aiStatus.hasLiveAi && (
                      <div
                        data-sb-unlock-ai-hint="true"
                        className="pt-2 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-secondary)]"
                      >
                        <span>
                          当前为本地确定性句法红线与参考比对；登录免费云账号可免 Key 解锁官方 AI 结合你原句的最小差异润色。
                        </span>
                        <button
                          type="button"
                          data-sb-quick-login-btn="true"
                          onClick={() => setQuickAuthOpen(true)}
                          className="inline-flex items-center gap-1.5 font-medium text-[var(--ai-accent)] hover:underline shrink-0"
                        >
                          <Sparkles className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                          <span>10 秒原页登录解锁</span>
                          <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </>
                ) : null}
              </div>
            )}

            {/* Dual Reference Sentences (Natural + Formal) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t border-[var(--border-hairline)]">
              <div
                data-sb-natural-ref="true"
                className="border-l-2 border-[var(--brand-text)] pl-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-[var(--ink-secondary)] inline-flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>日常自然版 · 点词即查</span>
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      playPronunciation({ text: currentItem.naturalRef, rate: 0.96, accent: 'en-GB' })
                    }
                    className="btn-editorial-secondary px-2.5 py-1 rounded-[10px] text-xs font-medium inline-flex items-center gap-1.5"
                  >
                    <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>朗读</span>
                  </button>
                </div>
                <div className="font-editorial-serif text-[16px] sm:text-[17px] text-[var(--ink-primary)] leading-[1.7]">
                  <LookupText text={currentItem.naturalRef} />
                </div>
              </div>

              <div
                data-sb-formal-ref="true"
                className="border-l-2 border-[var(--brand-text)] pl-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-[var(--ink-secondary)] inline-flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>正式书面版 · 点词即查</span>
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      playPronunciation({ text: currentItem.formalRef, rate: 0.94, accent: 'en-GB' })
                    }
                    className="btn-editorial-secondary px-2.5 py-1 rounded-[10px] text-xs font-medium inline-flex items-center gap-1.5"
                  >
                    <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>朗读</span>
                  </button>
                </div>
                <div className="font-editorial-serif text-[16px] sm:text-[17px] text-[var(--ink-primary)] leading-[1.7]">
                  <LookupText text={currentItem.formalRef} />
                </div>
              </div>
            </div>

            {/* Collapsible Post-Submission Shadowing Loop (Strictly hidden before submission, collapsed by default) */}
            <div data-sb-shadow-section="true" className="space-y-2">
              {!showShadowRecorder ? (
                <button
                  type="button"
                  data-sb-shadow-toggle="true"
                  onClick={() => setShowShadowRecorder(true)}
                  className="btn-editorial-secondary min-h-[38px] px-3.5 py-2 rounded-[10px] text-xs font-medium inline-flex items-center gap-1.5"
                >
                  <Mic className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>顺手跟读一遍</span>
                </button>
              ) : (
                <div data-sb-shadow-panel="true">
                  <Suspense
                    fallback={
                      <div className="px-3.5 py-2.5 rounded-[10px] border border-[var(--border-hairline)] text-xs text-[var(--ink-muted)]">
                        正在加载跟读录音器...
                      </div>
                    }
                  >
                    <InlineShadowRecorder
                      itemKey={`sb:${currentItem.itemId}`}
                      referenceText={currentItem.naturalRef}
                      focusTip={`核心骨架：${currentItem.keySkeleton}`}
                      onPlayReference={() =>
                        playPronunciation({ text: currentItem.naturalRef, rate: 0.96, accent: 'en-GB' })
                      }
                      onRecorded={() => {
                        void recordPracticeActivity({ field: 'outputCount', delta: 1 }).catch(() => {});
                      }}
                      onClose={() => setShowShadowRecorder(false)}
                    />
                  </Suspense>
                </div>
              )}
            </div>

            {/* Pitfall Tip */}
            <div
              data-sb-pitfall-tip="true"
              className="border-l-2 border-[var(--status-warning)]/60 pl-4 py-1 text-xs sm:text-sm text-[var(--ink-secondary)] leading-relaxed flex items-start gap-2"
            >
              <Lightbulb
                className="w-4 h-4 stroke-[1.75] text-[var(--status-warning)] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <strong className="font-semibold text-[var(--ink-primary)]">中式直译避坑：</strong>
                {currentItem.pitfallTip}
              </div>
            </div>

            {/* Controlled Tutor Drawer: STRICTLY ONLY mounted after submission! */}
            <div data-sb-tutor="true">
              <ContextualTutorDrawer
                scene="clinic_wrong"
                contextId={`sb:${currentItem.itemId}`}
                title={`核心微造句 · ${currentItem.keySkeleton} (${currentItem.scene})`}
                content={`中文意图：${currentItem.zhPrompt}\n核心骨架：${currentItem.keySkeleton}\n避坑要点：${currentItem.pitfallTip}`}
                exampleSentence={currentItem.naturalRef}
                userAnswer={userInput.trim() || '（未作答，直接查看参考句）'}
                officialExplanation={`日常版：${currentItem.naturalRef}\n书面版：${currentItem.formalRef}\n要点：${currentItem.pitfallTip}`}
                triggerLabel="问助教：我写的句子哪里不地道？"
                onNotify={onNotify}
              />
            </div>
          </div>
          )}
        </HydraulicCollapse>
        </LiquidMorphBox>

        {/* Item Stepper Footer */}
        <div className="pt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap gap-1">
            {groupItems.map((it, idx) => {
              const active = idx === itemIdx;
              const mastered = masteredItemIds.has(it.itemId);
              const attempted = attemptedItemIds.has(it.itemId);
              return (
                <button
                  key={it.itemId}
                  type="button"
                  onClick={() => resetForNext(idx)}
                  className={`w-7 h-7 rounded-md font-mono font-medium text-xs transition ${
                    active
                      ? 'bg-[var(--brand-primary)] text-white'
                      : mastered
                        ? 'bg-[var(--status-success)]/12 text-[var(--status-success)]'
                        : attempted
                          ? 'bg-[var(--status-warning)]/12 text-[var(--status-warning)]'
                          : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={itemIdx <= 0}
              onClick={() => resetForNext(itemIdx - 1)}
              className="btn-editorial-secondary min-h-[44px] px-4 py-2 rounded-[10px] font-medium inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>上一题</span>
            </button>
            <button
              type="button"
              disabled={itemIdx >= groupItems.length - 1}
              onClick={() => resetForNext(itemIdx + 1)}
              className="min-h-[44px] px-5 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] disabled:opacity-40 text-white text-sm font-medium inline-flex items-center gap-1.5 transition"
            >
              <span>下一题</span>
              <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {quickAuthMounted && (
        <Suspense fallback={null}>
          <QuickCloudAuthSheet
            open={quickAuthOpen}
            onClose={() => setQuickAuthOpen(false)}
            onNotify={onNotify}
            onAuthenticated={() => {
              syncAiGatewayTransportWithAuth();
            }}
            contextHint="登录后留在当前微造句题不丢输入，开启官方 gemini-3-flash 句级最小差异精批。"
          />
        </Suspense>
      )}
    </div>
  );
};
