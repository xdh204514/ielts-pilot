import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  AlertTriangle,
  BookOpen,
  BookmarkPlus,
  CheckCircle2,
  Copy,
  Eye,
  Lightbulb,
  Mic,
  RotateCcw,
  Send,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { lazyWithRetry } from '../../app/lazyWithRetry';
import { AiEngineBadge } from '../../components/AiEngineBadge';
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
    box: 'border-emerald-500/35 bg-emerald-50/75 dark:bg-emerald-950/25 text-emerald-900 dark:text-emerald-200',
    badge: 'bg-emerald-600 text-white',
  },
  partial: {
    box: 'border-amber-500/35 bg-amber-50/75 dark:bg-amber-950/25 text-amber-900 dark:text-amber-200',
    badge: 'bg-amber-600 text-white',
  },
  review: {
    box: 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200',
    badge: 'bg-slate-700 text-white',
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

  // Per-item ephemeral state (strictly reset on item or group change!)
  const [userInput, setUserInput] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [evalResult, setEvalResult] = useState<SentenceBuilderEvalResult | null>(null);
  const [aiEvalResult, setAiEvalResult] = useState<AiSentenceEvalResult | null>(null);
  const [aiEvalLoading, setAiEvalLoading] = useState(false);
  const [showShadowRecorder, setShowShadowRecorder] = useState(false);
  const [quickAuthOpen, setQuickAuthOpen] = useState(false);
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
          ? `✅ 已收录句型「${currentItem.keySkeleton}」到复习本！`
          : `该句型「${currentItem.keySkeleton}」已在复习本中`
      );
    } catch {
      onNotify('收录复习本失败，请稍后重试');
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-xs text-slate-500">
        正在加载核心微造句题库...
      </div>
    );
  }

  if (!pack || !activeGroup || !currentItem) {
    return (
      <div className="p-6 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-xs text-slate-500">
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
    <div data-sentence-builder-view="true" className="space-y-5">
      {/* Group Selector Header */}
      <div className="p-4 sm:p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
              <span>
                ✍️ 核心微造句（{pack.groups.length} 组 · 已掌握 {totalMasteredCount} / 已尝试 {totalAttemptedCount} / 共 {pack.items.length} 句）
              </span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              先根据中文意图独立写出英文句子，提交后纯本地核对核心骨架，并对比「日常自然版」与「正式书面版」。
            </p>
          </div>
          {currentItem.linkedSpineId && onJumpToSpine && (
            <button
              type="button"
              onClick={() => onJumpToSpine(currentItem.linkedSpineId!)}
              className="px-3 py-1.5 rounded-xl border border-indigo-500/35 bg-indigo-500/8 text-indigo-700 dark:text-indigo-300 text-xs font-bold inline-flex items-center gap-1 hover:bg-indigo-500/15 transition shrink-0"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>看关联骨架课（{currentItem.linkedSpineId}）</span>
            </button>
          )}
        </div>

        {/* 6 Group Pills */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs">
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
                className={`p-3 rounded-xl border text-left transition space-y-1 ${
                  isActive
                    ? 'border-blue-600 bg-blue-600/8 text-blue-900 dark:text-blue-100'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 text-slate-700 dark:text-slate-300 hover:border-blue-400'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-extrabold truncate" title={g.title}>
                    {g.title}
                  </span>
                  <span
                    title={`已掌握 ${gMastered} / 已尝试 ${gAttempted} / 共 ${gItems.length}`}
                    className="font-mono text-[11px] px-1.5 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shrink-0"
                  >
                    {gMastered}/{gItems.length}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 line-clamp-1" title={g.subtitle}>
                  {g.subtitle}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Drill Card */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4">
        {/* Progress Bar & Meta */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono font-extrabold text-blue-600 dark:text-blue-400">
                第 {itemIdx + 1} / {groupItems.length} 题
              </span>
              <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold">
                {currentItem.level}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 font-bold">
                {formatUnifiedTopicLabel(currentItem.topicTag)}
              </span>
              <span className="text-slate-500">{currentItem.scene}</span>
              {masteredItemIds.has(currentItem.itemId) ? (
                <span className="text-emerald-600 font-bold inline-flex items-center gap-0.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>已掌握</span>
                </span>
              ) : attemptedItemIds.has(currentItem.itemId) ? (
                <span className="text-amber-600 dark:text-amber-400 font-bold inline-flex items-center gap-0.5">
                  <span>已尝试（待巩固）</span>
                </span>
              ) : null}
            </div>
            <span className="text-[11px] text-slate-400 font-mono">
              本组已掌握 {groupMasteredCount} · 已尝试 {groupAttemptedCount} / {groupItems.length}
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-blue-600 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* ONLY default visible Chinese intent */}
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 space-y-1.5">
          <div className="text-[11px] font-bold text-slate-400">中文表达意图</div>
          <div
            data-sb-zh-prompt="true"
            className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-relaxed"
          >
            {currentItem.zhPrompt}
          </div>
        </div>

        {/* Opt-In Hint Toggle (Strictly collapsed by default & reset on item switch!) */}
        {!submitted && (
          <div data-no-lookup="true" className="space-y-2">
            <button
              type="button"
              data-sb-hint-toggle="true"
              onClick={() => setShowHint((v) => !v)}
              className="px-3 py-1.5 rounded-xl border border-amber-500/35 bg-amber-500/8 hover:bg-amber-500/15 text-amber-800 dark:text-amber-200 text-xs font-bold inline-flex items-center gap-1.5 transition"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>{showHint ? '收起核心词提示' : '💡 提示核心词（默认隐藏）'}</span>
            </button>

            {showHint && (
              <div
                data-sb-hint-box="true"
                className="p-3.5 rounded-xl border border-amber-500/30 bg-amber-50/70 dark:bg-amber-950/20 text-xs space-y-2 animate-fade-up"
              >
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-bold text-amber-900 dark:text-amber-200">核心骨架：</span>
                  <span className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-amber-400/50 font-mono font-bold text-slate-900 dark:text-white">
                    {currentItem.keySkeleton}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-bold text-amber-900 dark:text-amber-200">参考关键词：</span>
                  {currentItem.hintKeywords.map((kw) => (
                    <span
                      key={kw}
                      className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono text-slate-700 dark:text-slate-200"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Input Box */}
        <div className="space-y-2.5">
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
            className="w-full px-4 py-3 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm sm:text-base font-serif text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-75"
          />

          {!submitted ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => void handleSubmit(true)}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:border-slate-400 inline-flex items-center gap-1.5"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>直接看双版参考</span>
              </button>
              <button
                type="button"
                data-sb-submit-btn="true"
                onClick={() => void handleSubmit(false)}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 shadow-2xs transition"
              >
                <Send className="w-3.5 h-3.5" />
                <span>提交核对核心骨架</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={handleRetry}
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold inline-flex items-center gap-1.5 hover:border-blue-500"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>清空重造一次</span>
              </button>
              <div className="flex flex-wrap items-center gap-2">
                {evalResult && evalResult.tier !== 'hit' && !isEnrolled && (
                  <span
                    data-sb-recommend-enroll="true"
                    className="px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-800 dark:text-amber-200 text-[11px] font-extrabold"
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
                  className={`px-3.5 py-2 rounded-xl text-xs font-extrabold inline-flex items-center gap-1.5 transition ${
                    isEnrolled
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : evalResult && evalResult.tier !== 'hit'
                        ? 'bg-amber-600 hover:bg-amber-700 text-white ring-2 ring-amber-400/70 shadow-sm'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  }`}
                >
                  <BookmarkPlus className="w-3.5 h-3.5" />
                  <span>
                    {isEnrolled
                      ? '✓ 已收录到复习本'
                      : evalResult && evalResult.tier !== 'hit'
                        ? '★ 推荐：+ 收录该句型到复习本'
                        : '+ 收录该句型到复习本'}
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Post-Submission Reveal Area (Strictly hidden before submission!) */}
        {submitted && evalResult && (
          <div data-sb-reveal-panel="true" className="space-y-4 pt-2 border-t border-slate-100 dark:border-slate-800 animate-fade-up">
            {/* 3-Tier Local Skeleton Feedback */}
            <div className={`p-4 rounded-2xl border space-y-1.5 text-xs sm:text-sm ${TIER_STYLES[evalResult.tier].box}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold ${TIER_STYLES[evalResult.tier].badge}`}>
                    {evalResult.label}
                  </span>
                  <span className="font-mono text-xs font-bold">
                    考察骨架：{currentItem.keySkeleton}
                  </span>
                </div>
                <AiEngineBadge
                  status={aiStatus}
                  onClickUnlock={() => setQuickAuthOpen(true)}
                />
              </div>
              <p className="text-xs leading-relaxed opacity-95">{evalResult.summary}</p>
            </div>

            {/* Layer 1: Deterministic Grammar Redline Alert (Double Predicate / SVA) */}
            {evalResult.redlineIssues && evalResult.redlineIssues.length > 0 && (
              <div
                data-sb-redline-alert="true"
                className="p-4 rounded-2xl border border-rose-500/40 bg-rose-50/80 dark:bg-rose-950/25 text-rose-950 dark:text-rose-100 space-y-2.5 text-xs"
              >
                <div className="font-extrabold flex items-center gap-1.5 text-rose-700 dark:text-rose-300">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>第 1 层句法红线拦截（已定位 {evalResult.redlineIssues.length} 处硬伤）</span>
                </div>
                <div className="space-y-2">
                  {evalResult.redlineIssues.map((iss, idx) => (
                    <div
                      key={`${iss.code}_${idx}`}
                      className="p-2.5 rounded-xl bg-white/85 dark:bg-slate-900/85 border border-rose-400/30 space-y-1"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold">{iss.titleZh}</span>
                        <code className="px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-800 dark:text-rose-200 font-mono">
                          {iss.matchedSpan}
                        </code>
                      </div>
                      <p className="leading-relaxed text-slate-700 dark:text-slate-200">
                        {iss.messageZh}
                      </p>
                    </div>
                  ))}
                </div>
                {evalResult.clinicAtomIds && evalResult.clinicAtomIds.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                    <span className="font-bold text-rose-800 dark:text-rose-200">关联修复单元：</span>
                    {evalResult.clinicAtomIds.map((atomId) => (
                      <span
                        key={atomId}
                        data-sb-clinic-atom={atomId}
                        className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-rose-400/40 font-mono text-[11px] font-bold"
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
                className="p-4 rounded-2xl border border-indigo-500/30 bg-indigo-50/40 dark:bg-indigo-950/20 space-y-2.5 text-xs"
              >
                {aiEvalLoading && !aiEvalResult ? (
                  <div className="text-slate-500 font-semibold">
                    正在运行第 2 层句级最小差异精批...
                  </div>
                ) : aiEvalResult ? (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          data-sb-ai-verdict={aiEvalResult.verdict}
                          className={`px-2.5 py-0.5 rounded-full font-extrabold ${
                            aiEvalResult.verdict === 'pass'
                              ? 'bg-emerald-600 text-white'
                              : aiEvalResult.verdict === 'polish'
                                ? 'bg-indigo-600 text-white'
                                : 'bg-rose-600 text-white'
                          }`}
                        >
                          {aiEvalResult.verdict === 'pass'
                            ? '句法通过 (pass)'
                            : aiEvalResult.verdict === 'polish'
                              ? '建议润色 (polish)'
                              : '需修句法 (needs_fix)'}
                        </span>
                        <span className="text-[11px] font-bold text-slate-500">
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
                          className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-indigo-400/40 hover:border-indigo-500 text-indigo-700 dark:text-indigo-300 font-bold inline-flex items-center gap-1"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>复制精批指令去外部 AI</span>
                        </button>
                      )}
                    </div>

                    <p className="leading-relaxed text-slate-700 dark:text-slate-200 whitespace-pre-line">
                      {aiEvalResult.feedbackZh}
                    </p>

                    {aiEvalResult.minimalDiff.length > 0 && (
                      <div
                        data-sb-minimal-diff="true"
                        className={`p-3 rounded-xl bg-white dark:bg-slate-900 border space-y-1.5 ${
                          aiStatus.hasLiveAi
                            ? 'border-indigo-500/40 ring-1 ring-indigo-500/20'
                            : 'border-slate-200 dark:border-slate-800'
                        }`}
                      >
                        <div className="text-[11px] font-bold text-indigo-700 dark:text-indigo-300 flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5 stroke-[1.85]" aria-hidden="true" />
                          <span>
                            {aiStatus.hasLiveAi
                              ? 'AI 最小差异润色对照（红删绿增 · 保留原句立意）'
                              : '参考句最小词级差异对照（红删绿增）'}
                          </span>
                        </div>
                        <div className="font-serif text-sm leading-relaxed flex flex-wrap gap-1.5">
                          {aiEvalResult.minimalDiff.map((seg, idx) => (
                            <span
                              key={`${seg.op}_${idx}`}
                              data-diff-op={seg.op}
                              className={
                                seg.op === 'delete'
                                  ? 'px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-700 dark:text-rose-300 line-through'
                                  : seg.op === 'insert'
                                    ? 'px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 font-semibold underline decoration-emerald-500'
                                    : 'text-slate-800 dark:text-slate-100'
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
                        <span className="text-[11px] font-bold text-indigo-700 dark:text-indigo-300">
                          工坊靶向补洞建议：
                        </span>
                        {aiEvalResult.clinicAtomIds.map((id) => (
                          <span
                            key={id}
                            data-sb-ai-atom={id}
                            className={`px-2.5 py-0.5 rounded-lg border font-mono text-[11px] font-semibold ${
                              aiStatus.hasLiveAi
                                ? 'bg-indigo-500/12 border-indigo-500/35 text-indigo-800 dark:text-indigo-200'
                                : 'bg-white dark:bg-slate-900 border-indigo-400/35 text-slate-700 dark:text-slate-200'
                            }`}
                          >
                            {id}
                          </span>
                        ))}
                      </div>
                    )}

                    {!aiStatus.hasLiveAi && (
                      <div
                        data-sb-unlock-ai-hint="true"
                        className="pt-2 border-t border-indigo-500/20 flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs text-slate-600 dark:text-slate-300"
                      >
                        <span>
                          当前为本地确定性句法红线与参考比对；登录免费云账号可免 Key 解锁官方 AI 结合你原句的最小差异润色。
                        </span>
                        <button
                          type="button"
                          data-sb-quick-login-btn="true"
                          onClick={() => setQuickAuthOpen(true)}
                          className="inline-flex items-center gap-1 font-semibold text-indigo-600 dark:text-indigo-400 hover:underline shrink-0"
                        >
                          <Sparkles className="w-3.5 h-3.5 stroke-[1.85]" aria-hidden="true" />
                          <span>10 秒原页登录解锁 →</span>
                        </button>
                      </div>
                    )}
                  </>
                ) : null}
              </div>
            )}

            {/* Dual Reference Sentences (Natural + Formal) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div
                data-sb-natural-ref="true"
                className="p-4 rounded-2xl border border-blue-500/25 bg-blue-50/45 dark:bg-blue-950/20 space-y-2"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-extrabold text-blue-800 dark:text-blue-200">
                    💬 日常自然版（点词即查）
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      playPronunciation({ text: currentItem.naturalRef, rate: 0.96, accent: 'en-GB' })
                    }
                    className="px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-blue-500 text-xs font-bold inline-flex items-center gap-1"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-blue-600" />
                    <span>朗读</span>
                  </button>
                </div>
                <div className="font-serif text-sm sm:text-base text-slate-900 dark:text-white leading-relaxed">
                  <LookupText text={currentItem.naturalRef} />
                </div>
              </div>

              <div
                data-sb-formal-ref="true"
                className="p-4 rounded-2xl border border-indigo-500/25 bg-indigo-50/45 dark:bg-indigo-950/20 space-y-2"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-extrabold text-indigo-800 dark:text-indigo-200">
                    📝 正式书面版（点词即查）
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      playPronunciation({ text: currentItem.formalRef, rate: 0.94, accent: 'en-GB' })
                    }
                    className="px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-indigo-500 text-xs font-bold inline-flex items-center gap-1"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-indigo-600" />
                    <span>朗读</span>
                  </button>
                </div>
                <div className="font-serif text-sm sm:text-base text-slate-900 dark:text-white leading-relaxed">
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
                  className="px-3.5 py-2 rounded-xl border border-indigo-200 dark:border-indigo-800/80 bg-indigo-50/60 dark:bg-indigo-950/30 hover:border-indigo-400 text-indigo-800 dark:text-indigo-200 text-xs font-bold inline-flex items-center gap-1.5 transition"
                >
                  <Mic className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  <span>🎙️ 顺手跟读一遍</span>
                </button>
              ) : (
                <div data-sb-shadow-panel="true">
                  <Suspense
                    fallback={
                      <div className="px-3.5 py-2.5 rounded-xl border border-indigo-200/70 dark:border-indigo-800/60 text-xs text-slate-400">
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
              className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-950 dark:text-amber-100 leading-relaxed flex items-start gap-2"
            >
              <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <strong>中式直译避坑：</strong>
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

        {/* Item Stepper Footer */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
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
                  className={`w-7 h-7 rounded-lg font-mono font-bold text-[11px] transition ${
                    active
                      ? 'bg-blue-600 text-white'
                      : mastered
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : attempted
                          ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700'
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
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 disabled:opacity-40 font-bold"
            >
              ← 上一题
            </button>
            <button
              type="button"
              disabled={itemIdx >= groupItems.length - 1}
              onClick={() => resetForNext(itemIdx + 1)}
              className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white font-extrabold"
            >
              下一题 →
            </button>
          </div>
        </div>
      </div>

      {quickAuthOpen && (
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
