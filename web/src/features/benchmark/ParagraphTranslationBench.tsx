import React, { Suspense, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookPlus,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Link2,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { lazyWithRetry } from '../../app/lazyWithRetry';
import { AiEngineBadge } from '../../components/AiEngineBadge';
import { HydraulicCollapse, OpticalClipTabs, useLazyModalMount } from '../../components/FluidMotion';
import {
  addOrGetFsrsCard,
  buildClozePattern,
  buildFlowStepId,
  db,
  generateUuidV7,
  markFlowStepDone,
  recordMistakeEvent,
  recordPracticeActivity,
} from '../../db/db';
import { playPronunciation } from '../../engine/audioEngine';
import { formatUnifiedTopicLabel } from '../../engine/semanticTokens';
import {
  checkSentenceGrammarRedlines,
  computeWordMinimalDiff,
  type GrammarRedlineIssue,
  type MinimalDiffSegment,
} from '../../engine/sentenceBuilderEngine';
import { playMilestoneChord, playSuccessDing } from '../../engine/soundEffects';
import { countWritingWords } from '../../engine/writingCheck';
import { useAiCapabilityStatus } from '../../hooks/useAiCapabilityStatus';
import {
  aiGateway,
  compileFlexibleTargetPattern,
  syncAiGatewayTransportWithAuth,
  type AiSentenceEvalResult,
} from '../../services/aiGateway';
import { getTrackDescriptor } from '../../tracks/registry';
import type { ErrorTag } from '../../types/pack';
import type { TrackTranslationPrompt, TrackTranslationSegment } from '../../types/v8';

const QuickCloudAuthSheet = lazyWithRetry(() =>
  import('../../components/QuickCloudAuthSheet').then((m) => ({
    default: m.QuickCloudAuthSheet,
  }))
);

export interface ParagraphTranslationBenchProps {
  trackId: 'cet4' | 'cet6';
  prompts?: readonly TrackTranslationPrompt[];
  prompt?: TrackTranslationPrompt;
  initialPromptId?: string;
  useSoftKeyboard?: boolean;
  onOpenClinicAtom?: (atomId: string) => void;
  onNotify: (msg: string) => void;
}

export interface AlignedTranslationSegmentAnalysis {
  segment: TrackTranslationSegment;
  userSegmentEn: string;
  matchedPatterns: string[];
  missedPatterns: string[];
  redlines: GrammarRedlineIssue[];
  minimalDiff: MinimalDiffSegment[];
  contentOverlapRatio: number;
}

export interface Cet15PtRubricEvaluation {
  score15: number;
  tierRange: '13–15' | '10–12' | '7–9' | '4–6' | '1–3';
  tierTitleZh: string;
  tierCommentZh: string;
}

const STOPWORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with',
  'by', 'as', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'it', 'its', 'this',
  'that', 'these', 'those', 'from', 'into', 'than', 'also',
]);

function extractContentTokens(text: string): Set<string> {
  const words = (text.toLowerCase().match(/[a-z]{3,}/g) || []).filter((w) => !STOPWORDS.has(w));
  return new Set(words);
}

function tokenJaccardOverlap(a: string, b: string): number {
  const setA = extractContentTokens(a);
  const setB = extractContentTokens(b);
  if (setB.size === 0) return setA.size > 0 ? 0.5 : 0;
  let hits = 0;
  for (const w of setB) {
    if (setA.has(w)) hits++;
    else {
      const stem = w.slice(0, Math.max(4, w.length - 2));
      for (const uw of setA) {
        if (uw.startsWith(stem)) {
          hits += 0.75;
          break;
        }
      }
    }
  }
  return Math.min(1, hits / setB.size);
}

/**
 * Splits a learner's English paragraph into sentences without JS regex lookbehinds
 * (100% compatible with older iPad Safari/WebKit).
 */
export function splitLearnerEnglishSentences(paragraph: string): string[] {
  const cleaned = (paragraph || '')
    .replace(/\b(e\.g|i\.e|Mr|Mrs|Ms|Dr|Prof|vs|etc)\./gi, '$1__DOT__')
    .trim();
  if (!cleaned) return [];

  const rawChunks = cleaned.match(/[^.!?\n]+[.!?]?/g) || [];
  return rawChunks
    .map((chunk) => chunk.replace(/__DOT__/g, '.').trim())
    .filter((chunk) => /[A-Za-z]/.test(chunk));
}

/**
 * Monotonically aligns learner English sentences against `prompt.segments` (`1..N`),
 * handling exact 1:1 sentences, split multi-sentence translations (`M > N`), and
 * omitted sentences (`M < N`).
 */
export function alignLearnerTranslationToSegments(
  userParagraphEn: string,
  segments: readonly TrackTranslationSegment[]
): AlignedTranslationSegmentAnalysis[] {
  const n = segments.length;
  const userSents = splitLearnerEnglishSentences(userParagraphEn);
  const m = userSents.length;
  const assignedTexts: string[] = new Array(n).fill('');

  if (m === n) {
    for (let i = 0; i < n; i++) assignedTexts[i] = userSents[i];
  } else if (m > n && n > 0) {
    // Monotonic DP partitioning of M contiguous learner sentences into N non-empty groups
    const negInf = -1e9;
    const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(negInf));
    const back: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    dp[0][0] = 0;

    for (let segIdx = 1; segIdx <= n; segIdx++) {
      for (let endSent = segIdx; endSent <= m - (n - segIdx); endSent++) {
        for (let startSent = segIdx - 1; startSent < endSent; startSent++) {
          const joined = userSents.slice(startSent, endSent).join(' ');
          const sim = tokenJaccardOverlap(joined, segments[segIdx - 1].referenceEn);
          const candidate = dp[segIdx - 1][startSent] + sim;
          if (candidate > dp[segIdx][endSent]) {
            dp[segIdx][endSent] = candidate;
            back[segIdx][endSent] = startSent;
          }
        }
      }
    }

    let cursor = m;
    for (let segIdx = n; segIdx >= 1; segIdx--) {
      const prev = back[segIdx][cursor];
      assignedTexts[segIdx - 1] = userSents.slice(prev, cursor).join(' ');
      cursor = prev;
    }
  } else if (m > 0 && m < n) {
    // Assign each of M sentences to its best-matching segment in strictly increasing order
    let minSeg = 0;
    for (let sIdx = 0; sIdx < m; sIdx++) {
      const maxSeg = n - (m - sIdx);
      let bestSeg = minSeg;
      let bestScore = -1;
      for (let j = minSeg; j <= maxSeg; j++) {
        const posPrior = 1 - Math.abs(j / n - sIdx / m) * 0.25;
        const score = tokenJaccardOverlap(userSents[sIdx], segments[j].referenceEn) + posPrior * 0.2;
        if (score > bestScore) {
          bestScore = score;
          bestSeg = j;
        }
      }
      assignedTexts[bestSeg] = userSents[sIdx];
      minSeg = bestSeg + 1;
    }
  }

  return segments.map((segment, idx) => {
    const userSegmentEn = assignedTexts[idx] || '';
    const matchedPatterns: string[] = [];
    const missedPatterns: string[] = [];
    for (const pat of segment.keyPatterns) {
      const rx = compileFlexibleTargetPattern(pat);
      if (userSegmentEn && rx && rx.test(userSegmentEn)) {
        matchedPatterns.push(pat);
      } else {
        missedPatterns.push(pat);
      }
    }
    const redlines = userSegmentEn ? checkSentenceGrammarRedlines(userSegmentEn) : [];
    const minimalDiff = computeWordMinimalDiff(userSegmentEn, segment.referenceEn);
    const contentOverlapRatio = tokenJaccardOverlap(userSegmentEn, segment.referenceEn);
    return {
      segment,
      userSegmentEn,
      matchedPatterns,
      missedPatterns,
      redlines,
      minimalDiff,
      contentOverlapRatio,
    };
  });
}

/**
 * Deterministic CET-4 / CET-6 15-Point 5-Tier Rubric Calculator (`13–15`, `10–12`, `7–9`, `4–6`, `1–3`).
 * Pairs local coverage/pattern/redline diagnostics with optional AI examiner score while preventing
 * Layer-1 grammar redlines from being inflated into the top tier.
 */
export function computeCetTranslation15PtScore(params: {
  rubricId: 'cet4_15pt_v1' | 'cet6_15pt_v1';
  alignedSegments: readonly AlignedTranslationSegmentAnalysis[];
  aiScore?: number;
  aiVerdict?: 'pass' | 'polish' | 'needs_fix';
}): Cet15PtRubricEvaluation {
  const totalSegs = Math.max(1, params.alignedSegments.length);
  const coveredSegs = params.alignedSegments.filter(
    (s) => countWritingWords(s.userSegmentEn) >= 4
  ).length;
  const coverageRatio = coveredSegs / totalSegs;

  const avgOverlap =
    params.alignedSegments.reduce((acc, s) => acc + s.contentOverlapRatio, 0) / totalSegs;

  const totalPatterns = params.alignedSegments.reduce(
    (acc, s) => acc + s.segment.keyPatterns.length,
    0
  );
  const hitPatterns = params.alignedSegments.reduce(
    (acc, s) => acc + s.matchedPatterns.length,
    0
  );
  const patternRatio = totalPatterns > 0 ? hitPatterns / totalPatterns : avgOverlap;

  const totalRedlines = params.alignedSegments.reduce((acc, s) => acc + s.redlines.length, 0);

  let rawLocal =
    2 +
    coverageRatio * 5.2 +
    avgOverlap * 4.5 +
    patternRatio * 3.3 -
    totalRedlines * (params.rubricId === 'cet6_15pt_v1' ? 1.8 : 1.5);

  if (params.aiScore !== undefined && Number.isFinite(params.aiScore)) {
    const normalizedAi15 =
      params.aiScore > 15 ? (params.aiScore / 100) * 15 : params.aiScore;
    rawLocal = rawLocal * 0.45 + normalizedAi15 * 0.55;
  } else if (params.aiVerdict === 'pass') {
    rawLocal = Math.max(rawLocal, 13);
  }

  // Layer-1 grammar redline & omission guardrails
  if (totalRedlines >= 2) rawLocal = Math.min(rawLocal, 9);
  else if (totalRedlines === 1) rawLocal = Math.min(rawLocal, 11);
  if (coverageRatio < 0.5) rawLocal = Math.min(rawLocal, 6);

  const score15 = Math.max(1, Math.min(15, Math.round(rawLocal)));
  const examName = params.rubricId === 'cet6_15pt_v1' ? 'CET-6' : 'CET-4';

  if (score15 >= 13) {
    return {
      score15,
      tierRange: '13–15',
      tierTitleZh: `${examName} 第一档（13–15 分 · 优档）`,
      tierCommentZh: '译文准确完整地表达了原文意思，句干主次分明、用词贴切自然，基本无句法红线失误。',
    };
  }
  if (score15 >= 10) {
    return {
      score15,
      tierRange: '10–12',
      tierTitleZh: `${examName} 第二档（10–12 分 · 良档）`,
      tierCommentZh: '译文基本表达了原文意思，行文较通顺连贯，无重大句干崩溃，部分搭配与非谓语衔接仍可升级。',
    };
  }
  if (score15 >= 7) {
    return {
      score15,
      tierRange: '7–9',
      tierTitleZh: `${examName} 第三档（7–9 分 · 及格档）`,
      tierCommentZh: '译文勉强传达了主旨大意，但存在双谓语/主谓不一致或中式直译痕迹，建议重点打磨下方分句骨架。',
    };
  }
  if (score15 >= 4) {
    return {
      score15,
      tierRange: '4–6',
      tierTitleZh: `${examName} 第四档（4–6 分 · 薄弱档）`,
      tierCommentZh: '译文仅覆盖原文部分分句信息，核心句式缺失较多且伴有明显语法红线，建议逐句跟练并收入 FSRS。',
    };
  }
  return {
    score15,
    tierRange: '1–3',
    tierTitleZh: `${examName} 第五档（1–3 分 · 起步档）`,
    tierCommentZh: '当前仅写出零散词块或极少量分句，建议先展开核心词块支架并对照四句参考译文建立主干。',
  };
}

const THEME_LABELS: Record<TrackTranslationPrompt['themeCategory'], string> = {
  chinese_culture: '中华传统文化',
  social_development: '社会民生发展',
  history_heritage: '历史人文遗产',
  economy_scitech: '经济与科技创新',
};

/**
 * V9 PR-3.2 CET-4 / CET-6 Paragraph C-to-E Translation Workbench (`ParagraphTranslationBench.tsx`).
 */
export const ParagraphTranslationBench: React.FC<ParagraphTranslationBenchProps> = ({
  trackId,
  prompts,
  prompt,
  initialPromptId,
  useSoftKeyboard = false,
  onOpenClinicAtom,
  onNotify,
}) => {
  const allPrompts = useMemo<readonly TrackTranslationPrompt[]>(() => {
    if (prompts && prompts.length > 0) return prompts;
    if (prompt) return [prompt];
    return [];
  }, [prompts, prompt]);

  const [selectedPromptId, setSelectedPromptId] = useState<string>(
    () => initialPromptId || allPrompts[0]?.translationId || ''
  );

  useEffect(() => {
    if (initialPromptId && allPrompts.some((p) => p.translationId === initialPromptId)) {
      setSelectedPromptId(initialPromptId);
    }
  }, [allPrompts, initialPromptId]);

  const activePrompt = useMemo(
    () =>
      allPrompts.find((p) => p.translationId === selectedPromptId) || allPrompts[0] || null,
    [allPrompts, selectedPromptId]
  );

  // Strict Anti-Spoiler (Guardrails §1.1): vocabularyScaffold defaults to `false` and resets on prompt switch!
  const [showVocabScaffold, setShowVocabScaffold] = useState(false);
  const [draftText, setDraftText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [alignedResult, setAlignedResult] = useState<AlignedTranslationSegmentAnalysis[] | null>(
    null
  );
  const [rubricEval, setRubricEval] = useState<Cet15PtRubricEvaluation | null>(null);
  const [aiEval, setAiEval] = useState<AiSentenceEvalResult | null>(null);
  const [reflowedAtomIds, setReflowedAtomIds] = useState<string[]>([]);
  const [enrolledKeys, setEnrolledKeys] = useState<Set<string>>(() => new Set());
  const [quickAuthOpen, setQuickAuthOpen] = useState(false);
  const quickAuthMounted = useLazyModalMount(quickAuthOpen);

  const aiStatus = useAiCapabilityStatus();

  useEffect(() => {
    setShowVocabScaffold(false);
    setDraftText('');
    setSubmitting(false);
    setAlignedResult(null);
    setRubricEval(null);
    setAiEval(null);
    setReflowedAtomIds([]);
    setEnrolledKeys(new Set());
    setQuickAuthOpen(false);
  }, [activePrompt?.translationId]);

  if (!activePrompt) {
    return (
      <div className="surface-card p-6 rounded-2xl text-xs text-[var(--ink-muted)]">
        当前标尺暂无段落汉译英题包。
      </div>
    );
  }

  const track = getTrackDescriptor(trackId);
  const wordCount = countWritingWords(draftText);
  const submitted = Boolean(alignedResult && rubricEval);

  const handleSubmit = async () => {
    const trimmed = draftText.trim();
    if (!trimmed || submitting) return;
    setSubmitting(true);

    try {
      const aligned = alignLearnerTranslationToSegments(trimmed, activePrompt.segments);
      const aiRes = await aiGateway.evaluateSentenceOrTranslation({
        trackId,
        mode: 'cet_paragraph_translation',
        sourceZh: activePrompt.sourceParagraphZh,
        userEn: trimmed,
        referenceEn: activePrompt.referenceParagraphEn,
        targetPatterns: activePrompt.segments.flatMap((s) => s.keyPatterns),
      });

      const rubric = computeCetTranslation15PtScore({
        rubricId: activePrompt.rubricId,
        alignedSegments: aligned,
        aiScore: aiRes.score,
        aiVerdict: aiRes.verdict,
      });

      // Collect all triggered error tags & map through TrackDescriptor.mapErrorToFoundationAtoms
      const detectedTags = new Set<ErrorTag>();
      const atomSet = new Set<string>(aiRes.clinicAtomIds || []);

      for (const segAnalysis of aligned) {
        for (const rl of segAnalysis.redlines) {
          detectedTags.add(rl.errorTag);
          for (const aid of rl.clinicAtomIds) atomSet.add(aid);
        }
        if (
          segAnalysis.missedPatterns.length > 0 ||
          segAnalysis.contentOverlapRatio < 0.45 ||
          segAnalysis.redlines.length > 0
        ) {
          detectedTags.add(segAnalysis.segment.errorTag);
        }
      }
      for (const aiTag of aiRes.errorTags || []) {
        detectedTags.add(aiTag);
      }
      for (const tag of detectedTags) {
        for (const aid of track.mapErrorToFoundationAtoms(tag)) {
          atomSet.add(aid);
        }
      }

      const finalAtoms = Array.from(atomSet);
      setAlignedResult(aligned);
      setAiEval(aiRes);
      setRubricEval(rubric);
      setReflowedAtomIds(finalAtoms);

      if (rubric.score15 >= 11) playMilestoneChord();
      else playSuccessDing();

      try {
        const now = Date.now();
        await db.examAttempts.put({
          attemptId: `attempt_${generateUuidV7(now)}`,
          trackId,
          skill: 'translation',
          itemId: activePrompt.translationId,
          score: rubric.score15,
          maxScore: 15,
          answersJson: JSON.stringify({
            text: trimmed,
            tierRange: rubric.tierRange,
            sourceLabel: aiRes.sourceLabel,
          }),
          createdAt: now,
          updatedAt: now,
        });

        const translationPlanModule =
          track.skills.find((s) => s.skillId === 'translation')?.planModuleId ||
          'sentence_builder';
        await recordPracticeActivity({
          field: 'outputCount',
          delta: 1,
          completedStepId: buildFlowStepId('writing'),
        });
        if (translationPlanModule !== 'writing') {
          await markFlowStepDone(buildFlowStepId(translationPlanModule));
        }

        if (detectedTags.size > 0) {
          await recordMistakeEvent({
            trackId,
            module: 'clinic',
            itemId: activePrompt.translationId,
            target: activePrompt.referenceParagraphEn,
            userInput: trimmed,
            errorTags: Array.from(detectedTags),
            atomIds: finalAtoms,
            deviceType: useSoftKeyboard ? 'touch-pad' : 'desktop-kb',
          });
        }
      } catch {
        // Non-blocking persistence (Guardrails §2.4)
      }

      onNotify(
        `段落汉译英批改完成：${rubric.score15} / 15 分（${rubric.tierRange} 档），可逐句对比并一键收录地道译句！`
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetry = () => {
    setShowVocabScaffold(false);
    setDraftText('');
    setAlignedResult(null);
    setRubricEval(null);
    setAiEval(null);
    setReflowedAtomIds([]);
  };

  const handleEnrollReferenceSentence = async (seg: TrackTranslationSegment) => {
    const key = `sent:${seg.segmentId}`;
    await addOrGetFsrsCard({
      itemId: `trans_sent:${seg.segmentId}`,
      source: `${track.navLabelZh} · 段落汉译英`,
      cardType: 'sentence',
      snapshot: {
        word: seg.keyPatterns[0] || seg.segmentId,
        cardKind: 'sentence_build',
        prompt: seg.zh,
        answers: [seg.referenceEn],
        requiredPatterns: seg.keyPatterns,
        topicTag: activePrompt.topicTag,
        detail: `${activePrompt.title}｜句干升级：${seg.upgradeTipZh}`,
      },
    });
    setEnrolledKeys((prev) => new Set(prev).add(key));
    playSuccessDing();
    onNotify('已将该地道参考译句加入 FSRS 主动造句复习库！');
  };

  const handleEnrollScaffoldChunk = async (phrase: string, zh: string, idx: number) => {
    const key = `chunk:${phrase}`;
    await addOrGetFsrsCard({
      itemId: `trans_chunk:${activePrompt.translationId}:${idx}`,
      source: `${track.navLabelZh} · 汉译英核心词块`,
      cardType: 'colloc',
      snapshot: {
        word: phrase,
        cardKind: 'writing_collocation',
        prompt: zh,
        answers: [phrase],
        clozePattern: buildClozePattern(phrase),
        topicTag: activePrompt.topicTag,
        detail: `${activePrompt.title} · ${phrase}（${zh}）`,
      },
    });
    setEnrolledKeys((prev) => new Set(prev).add(key));
    playSuccessDing();
    onNotify(`已将核心词块「${phrase}」加入 FSRS 词伙复习库！`);
  };

  const handleCopyPrompt = async () => {
    if (!aiEval?.clipboardPrompt || !navigator.clipboard) return;
    await navigator.clipboard.writeText(aiEval.clipboardPrompt).catch(() => {});
    onNotify('已复制段落汉译英精批指令到剪贴板！');
  };

  return (
    <div
      data-paragraph-translation-bench={trackId}
      data-translation-id={activePrompt.translationId}
      data-submitted={submitted ? 'true' : 'false'}
      className="space-y-4 text-xs sm:text-sm"
    >
      {allPrompts.length > 1 && (
        <OpticalClipTabs
          variant="elevated-card"
          size="sm"
          ariaLabel="切换汉译英题目"
          items={allPrompts.map((p, idx) => ({
            id: p.translationId,
            label: `题 ${idx + 1} · ${p.title}`,
            dataAttrs: { 'data-translation-prompt-btn': p.translationId },
          }))}
          value={activePrompt.translationId}
          onChange={(id) => setSelectedPromptId(id)}
        />
      )}

      <div className="surface-card rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium">
              {trackId === 'cet6' ? 'CET-6 高阶段落汉译英' : 'CET-4 段落汉译英'}（15 分制五档评分）
            </span>
            <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium">
              {THEME_LABELS[activePrompt.themeCategory]}
            </span>
            <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium">
              {formatUnifiedTopicLabel(activePrompt.topicTag)}
            </span>
            <span className="font-mono tabular-nums text-[var(--ink-muted)]">
              原文 {activePrompt.hanziCount} 字 · 建议 {activePrompt.recommendedMinutes} 分钟
            </span>
          </div>

          {submitted && (
            <button
              type="button"
              data-translation-retry="true"
              onClick={handleRetry}
              className="min-h-[38px] px-3.5 py-1.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium inline-flex items-center gap-1.5 transition active:scale-[0.99]"
            >
              <RotateCcw className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>清空重译</span>
            </button>
          )}
        </div>

        {/* Source Chinese Paragraph (De-Boxed Single-Layer Monograph Section) */}
        <div className="pb-5 border-b border-[var(--border-hairline)] space-y-2.5">
          <h3 className="text-lg font-semibold text-[var(--ink-primary)]">
            {activePrompt.title}
          </h3>
          <p
            data-translation-source-zh="true"
            className="text-[16px] leading-[1.85] text-[var(--ink-primary)]"
          >
            {activePrompt.sourceParagraphZh}
          </p>
        </div>

        {/* Anti-Spoiler Collapsible Vocabulary Scaffold (Defaults to `false`!) */}
        <div className="space-y-3">
          <button
            type="button"
            data-toggle-vocab-scaffold="true"
            aria-expanded={showVocabScaffold}
            onClick={() => setShowVocabScaffold((v) => !v)}
            className="min-h-[38px] px-3.5 py-2 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-inset)]/70 hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] text-xs font-medium inline-flex items-center gap-1.5 transition"
          >
            {showVocabScaffold ? (
              <>
                <ChevronUp className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>收起核心词块支架</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>展开核心词块提示（建议先独立盲译）</span>
              </>
            )}
          </button>

          <HydraulicCollapse
            open={showVocabScaffold}
            itemKey={`${activePrompt.translationId}:vocab`}
          >
            <div
              data-vocab-scaffold-panel="true"
              className="pt-3 border-t border-[var(--border-hairline)] grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-xs"
            >
              {activePrompt.vocabularyScaffold.map((item, idx) => {
                const enrolled = enrolledKeys.has(`chunk:${item.phrase}`);
                return (
                  <div
                    key={item.phrase}
                    className="py-2 border-b border-[var(--border-hairline)]/70 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-editorial-serif text-[15.5px] font-medium text-[var(--ink-primary)]">
                        {item.phrase}
                      </div>
                      <div className="text-[var(--ink-muted)]">{item.zh}</div>
                    </div>
                    <button
                      type="button"
                      data-enroll-trans-chunk={idx}
                      disabled={enrolled}
                      onClick={() => void handleEnrollScaffoldChunk(item.phrase, item.zh, idx)}
                      className="min-h-[34px] min-w-[72px] justify-center px-2.5 py-1 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] hover:border-[var(--border-strong)] text-[var(--ink-primary)] font-medium shrink-0 inline-flex items-center gap-1 disabled:opacity-60 transition"
                    >
                      {enrolled ? (
                        <Check className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                      ) : (
                        <BookPlus className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                      )}
                      <span>{enrolled ? '已入库' : '+词伙'}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </HydraulicCollapse>
        </div>

        {/* Full-Paragraph English Input Box */}
        <div className="space-y-3" data-no-lookup="true">
          <textarea
            rows={6}
            data-translation-input="true"
            disabled={submitted || submitting}
            value={draftText}
            onChange={(e) => setDraftText(e.target.value)}
            spellCheck={false}
            autoCorrect="off"
            placeholder="请在此输入整段英文译文（包含全部四句信息，系统将自动分句对齐参考译文并执行 15 分制五档诊断）..."
            className="w-full p-4 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] font-editorial-serif text-[16px] sm:text-[17px] leading-[1.75] text-[var(--ink-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)] disabled:opacity-75"
          />

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-mono tabular-nums text-[var(--ink-muted)]">
              当前英文词数：{wordCount} 词
            </span>
            {!submitted && (
              <button
                type="button"
                data-translation-submit="true"
                disabled={submitting || !draftText.trim()}
                onClick={() => void handleSubmit()}
                className="min-h-[44px] px-6 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium text-sm disabled:opacity-50 inline-flex items-center gap-1.5 transition active:scale-[0.99]"
              >
                <span>
                  {submitting
                    ? '正在分句对齐与 15 分制评阅...'
                    : '提交整段译文 · 获取 15 分制五档精批'}
                </span>
                {!submitting && (
                  <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Post-Submission 15-Point 5-Tier Score + Reflow + Sentence-by-Sentence Alignment */}
      {submitted && rubricEval && alignedResult && (() => {
        const coveredSegmentCount = alignedResult.filter(
          (s) => countWritingWords(s.userSegmentEn) >= 4
        ).length;
        const totalPatternCount = alignedResult.reduce(
          (acc, s) => acc + s.segment.keyPatterns.length,
          0
        );
        const matchedPatternCount = alignedResult.reduce(
          (acc, s) => acc + s.matchedPatterns.length,
          0
        );
        const totalRedlineCount = alignedResult.reduce(
          (acc, s) => acc + s.redlines.length,
          0
        );

        return (
          <div data-translation-review="true" className="space-y-5">
            <div className="surface-card rounded-2xl p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 border-b border-[var(--border-hairline)]">
                <span className="text-sm font-semibold text-[var(--ink-primary)]">
                  双层评阅诊断报告（本地初筛 + 15 分制五档精批）
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <AiEngineBadge
                    status={aiStatus}
                    onClickUnlock={() => setQuickAuthOpen(true)}
                  />
                  {aiEval?.clipboardPrompt && (
                    <button
                      type="button"
                      onClick={() => void handleCopyPrompt()}
                      className="min-h-[34px] px-3 py-1 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-primary)] inline-flex items-center gap-1.5 transition"
                    >
                      <Copy className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                      <span>复制外部精批指令</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Upper Layer: <1ms Local Keyword Coverage & Grammar Redline Pre-screen */}
              <div
                data-translation-local-layer="true"
                className="flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <span className="font-medium text-[var(--ink-secondary)]">
                  第 1 层 · &lt;1ms 本地关键词与语法红线初筛
                </span>
                <div className="flex flex-wrap items-center gap-2 font-mono tabular-nums">
                  <span className="px-2.5 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium">
                    分句对齐 {coveredSegmentCount}/{alignedResult.length}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium">
                    句干命中 {matchedPatternCount}/{totalPatternCount}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-md font-medium ${
                      totalRedlineCount === 0
                        ? 'bg-[var(--status-success)]/[0.1] text-[var(--status-success)]'
                        : 'bg-[var(--status-danger)]/[0.1] text-[var(--status-danger)]'
                    }`}
                  >
                    {totalRedlineCount === 0
                      ? '0 处句法红线'
                      : `拦截 ${totalRedlineCount} 处句法红线`}
                  </span>
                </div>
              </div>

              {/* Lower Layer: 15-Pt 5-Tier AI / Hybrid Rubric Evaluation & Minimal Word-level Diff */}
              <div
                data-translation-ai-layer="true"
                className="pt-4 border-t border-[var(--border-hairline)] space-y-3"
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  <span
                    data-translation-score15="true"
                    className="px-3 py-1 rounded-md bg-[var(--brand-primary)] text-white font-mono text-base font-semibold tabular-nums"
                  >
                    {rubricEval.score15} / 15 分
                  </span>
                  <span
                    data-translation-tier-label="true"
                    className="font-semibold text-base text-[var(--ink-primary)]"
                  >
                    {rubricEval.tierTitleZh}
                  </span>
                  {aiEval && (
                    <span className="px-2.5 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-mono text-xs font-medium">
                      第 2 层精批源：{aiEval.sourceLabel}
                    </span>
                  )}
                </div>

                <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                  {rubricEval.tierCommentZh}
                </p>

                {aiEval?.feedbackZh && (
                  <div className="border-l-2 border-[var(--brand-text)] pl-4 py-0.5 text-sm text-[var(--ink-primary)] leading-relaxed whitespace-pre-line">
                    句法与表达精批：{aiEval.feedbackZh}
                  </div>
                )}

                {aiEval?.minimalDiff && aiEval.minimalDiff.length > 0 && (
                  <div
                    data-translation-minimal-diff="true"
                    className="border-l-2 border-[var(--brand-text)] pl-4 py-1 space-y-1.5"
                  >
                    <div className="text-xs font-medium text-[var(--ink-secondary)]">
                      最小词级 Diff 润色对照（红删绿增）：
                    </div>
                    <div className="font-editorial-serif text-[16px] leading-[1.7] flex flex-wrap gap-1.5">
                      {aiEval.minimalDiff.map((seg, dIdx) => (
                        <span
                          key={`${seg.op}_${dIdx}`}
                          data-translation-diff-op={seg.op}
                          className={
                            seg.op === 'delete'
                              ? 'px-1.5 py-0.5 rounded-sm bg-[var(--status-danger)]/[0.12] text-[var(--status-danger)] line-through'
                              : seg.op === 'insert'
                                ? 'px-1.5 py-0.5 rounded-sm bg-[var(--status-success)]/[0.12] text-[var(--status-success)] font-medium underline'
                                : 'text-[var(--ink-primary)]'
                          }
                        >
                          {seg.text}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {reflowedAtomIds.length > 0 && (
                <div
                  data-translation-reflow-atoms="true"
                  className="border-l-2 border-[var(--status-warning)] pl-4 py-1 flex flex-wrap items-center gap-1.5 text-xs"
                >
                  <span className="inline-flex items-center gap-1.5 font-medium text-[var(--status-warning)]">
                    <Link2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>错因已自动回流英语基础工坊（L2 语法/词块补洞）：</span>
                  </span>
                  {reflowedAtomIds.map((aid) =>
                    onOpenClinicAtom ? (
                      <button
                        key={aid}
                        type="button"
                        onClick={() => onOpenClinicAtom(aid)}
                        className="px-2.5 py-0.5 rounded-md bg-[var(--surface-inset)] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] text-[var(--ink-primary)] font-mono text-xs font-medium inline-flex items-center gap-1 transition"
                      >
                        <span>{aid}</span>
                        <ArrowRight className="w-3 h-3 stroke-[1.75]" aria-hidden="true" />
                      </button>
                    ) : (
                      <span
                        key={aid}
                        className="px-2.5 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-mono text-xs"
                      >
                        {aid}
                      </span>
                    )
                  )}
                </div>
              )}

              {/* One-click FSRS enrollment for key vocabulary chunks in post-submit summary */}
              <div className="pt-4 border-t border-[var(--border-hairline)] space-y-2.5">
                <div className="text-xs font-semibold text-[var(--ink-primary)] flex items-center gap-1.5">
                  <Sparkles
                    className="w-3.5 h-3.5 stroke-[1.75] text-[var(--brand-text)]"
                    aria-hidden="true"
                  />
                  <span>本篇必背核心词伙（一键加入 FSRS 词块库）：</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {activePrompt.vocabularyScaffold.map((chunk, idx) => {
                    const enrolled = enrolledKeys.has(`chunk:${chunk.phrase}`);
                    return (
                      <button
                        key={chunk.phrase}
                        type="button"
                        data-post-enroll-trans-chunk={idx}
                        disabled={enrolled}
                        onClick={() => void handleEnrollScaffoldChunk(chunk.phrase, chunk.zh, idx)}
                        className={`min-h-[38px] px-3 py-1.5 rounded-[10px] border text-xs font-medium inline-flex items-center gap-1.5 transition ${
                          enrolled
                            ? 'border-[var(--status-success)]/40 bg-[var(--status-success)]/[0.08] text-[var(--status-success)]'
                            : 'border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] hover:border-[var(--border-strong)] text-[var(--ink-primary)]'
                        }`}
                      >
                        {enrolled ? (
                          <Check className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        ) : (
                          <BookPlus className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        )}
                        <span className="font-editorial-serif text-[15px]">{chunk.phrase}</span>
                        <span className="text-[var(--ink-muted)]">({chunk.zh})</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {!aiStatus.hasLiveAi && (
                <div
                  data-translation-unlock-ai-hint="true"
                  className="pt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-secondary)]"
                >
                  <span>
                    当前由离线确定性引擎完成 15 分制初筛，登录免费云账号可免 Key 开启官方 gemini-3-flash 档位精批与最小词级润色。
                  </span>
                  <button
                    type="button"
                    data-translation-quick-login-btn="true"
                    onClick={() => setQuickAuthOpen(true)}
                    className="inline-flex items-center gap-1 font-medium text-[var(--ai-accent)] hover:underline shrink-0"
                  >
                    <Sparkles className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>10 秒原页登录解锁</span>
                    <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>

            {/* De-Boxed Single-Layer Sentence-by-Sentence Alignment Sheet */}
            <div className="surface-card rounded-2xl p-6 sm:p-8 divide-y divide-[var(--border-hairline)]">
              {alignedResult.map((item, idx) => {
                const { segment, userSegmentEn, matchedPatterns, missedPatterns, redlines } = item;
                const sentEnrolled = enrolledKeys.has(`sent:${segment.segmentId}`);
                return (
                  <div
                    key={segment.segmentId}
                    data-aligned-segment={segment.segmentId}
                    className="py-5 first:pt-0 last:pb-0 space-y-3 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-sm font-semibold text-[var(--ink-primary)]">
                        分句 {idx + 1} / {alignedResult.length}：{segment.zh}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            playPronunciation({
                              text: segment.referenceEn,
                              rate: 0.96,
                              accent: 'en-GB',
                            })
                          }
                          className="min-h-[36px] px-2.5 py-1 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] font-medium inline-flex items-center gap-1.5 transition"
                        >
                          <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                          <span>朗读</span>
                        </button>
                        <button
                          type="button"
                          data-enroll-trans-sentence={segment.segmentId}
                          disabled={sentEnrolled}
                          onClick={() => void handleEnrollReferenceSentence(segment)}
                          className={`min-h-[36px] px-3 py-1 rounded-[10px] border font-medium inline-flex items-center gap-1.5 transition ${
                            sentEnrolled
                              ? 'border-[var(--status-success)]/40 bg-[var(--status-success)]/[0.08] text-[var(--status-success)]'
                              : 'border-[var(--border-hairline)] bg-[var(--surface-inset)] hover:bg-[var(--brand-primary)] hover:text-white text-[var(--ink-primary)]'
                          }`}
                        >
                          {sentEnrolled ? (
                            <>
                              <Check className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                              <span>已入 FSRS 句库</span>
                            </>
                          ) : (
                            <>
                              <BookPlus className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                              <span>地道译句入库 FSRS</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="border-l-2 border-[var(--border-strong)] pl-4 py-0.5 space-y-1">
                        <div className="text-xs font-medium text-[var(--ink-muted)]">
                          你的对应分句
                        </div>
                        <div className="font-editorial-serif text-[16px] text-[var(--ink-primary)] leading-[1.7]">
                          {userSegmentEn || (
                            <span className="text-[var(--status-danger)] font-sans text-xs font-medium">
                              （未检测到对应分句 / 疑似漏译）
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="border-l-2 border-[var(--status-success)] pl-4 py-0.5 space-y-1">
                        <div className="text-xs font-medium text-[var(--status-success)]">
                          高分参考译句
                        </div>
                        <div className="font-editorial-serif text-[16px] text-[var(--ink-primary)] leading-[1.7]">
                          {segment.referenceEn}
                        </div>
                      </div>
                    </div>

                    {redlines.length > 0 && (
                      <div className="border-l-2 border-[var(--status-danger)] pl-4 py-1 text-[var(--status-danger)] font-medium space-y-1">
                        {redlines.map((rl) => (
                          <div
                            key={`${rl.code}:${rl.matchedSpan}`}
                            className="flex items-start gap-1.5"
                          >
                            <AlertTriangle
                              className="w-3.5 h-3.5 stroke-[1.75] shrink-0 mt-0.5"
                              aria-hidden="true"
                            />
                            <span>
                              {rl.titleZh}：{rl.messageZh}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[var(--ink-muted)] font-medium">核心句干结构：</span>
                      {matchedPatterns.map((p) => (
                        <span
                          key={p}
                          className="px-2 py-0.5 rounded-md bg-[var(--status-success)]/[0.1] text-[var(--status-success)] font-mono text-xs font-medium inline-flex items-center gap-1"
                        >
                          <Check className="w-3 h-3 stroke-[1.75]" aria-hidden="true" />
                          <span>{p}</span>
                        </span>
                      ))}
                      {missedPatterns.map((p) => (
                        <span
                          key={p}
                          className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-mono text-xs"
                        >
                          待升级：{p}
                        </span>
                      ))}
                    </div>

                    <div className="border-l-2 border-[var(--brand-text)] pl-4 py-0.5 text-[var(--ink-secondary)] leading-relaxed flex items-start gap-1.5">
                      <Sparkles
                        className="w-3.5 h-3.5 stroke-[1.75] text-[var(--brand-text)] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div>
                        <strong className="font-medium text-[var(--ink-primary)]">
                          句干升级建议：
                        </strong>
                        {segment.upgradeTipZh}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={handleRetry}
                className="btn-editorial-secondary min-h-[42px] px-4 py-2 rounded-[10px] text-sm font-medium inline-flex items-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                <span>重译本题</span>
              </button>
              {allPrompts.length > 1 && (
                <button
                  type="button"
                  data-translation-next-prompt="true"
                  onClick={() => {
                    const curIdx = allPrompts.findIndex(
                      (p) => p.translationId === activePrompt.translationId
                    );
                    const nextIdx = (Math.max(0, curIdx) + 1) % allPrompts.length;
                    setSelectedPromptId(allPrompts[nextIdx].translationId);
                  }}
                  className="min-h-[42px] px-5 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium inline-flex items-center gap-1.5 transition-colors"
                >
                  <span>继续下一题</span>
                  <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        );
      })()}

      {quickAuthMounted && (
        <Suspense fallback={null}>
          <QuickCloudAuthSheet
            open={quickAuthOpen}
            onClose={() => setQuickAuthOpen(false)}
            onNotify={onNotify}
            onAuthenticated={() => {
              syncAiGatewayTransportWithAuth();
            }}
            contextHint="登录后本篇译文与分句诊断结果原页完整保留，可立即启用官方 15 分制五档 AI 精批。"
          />
        </Suspense>
      )}
    </div>
  );
};
