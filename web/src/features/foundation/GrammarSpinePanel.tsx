import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Lightbulb,
  PenLine,
  RotateCcw,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { ContextualTutorDrawer } from '../../components/ContextualTutorDrawer';
import { LookupText } from '../../components/LookupText';
import { Tooltip } from '../../components/Tooltip';
import {
  buildFlowStepId,
  db,
  enrollClinicRuleCards,
  getStudyDayKey,
  loadV8FoundationSpine,
  markFlowStepDone,
  recordAtomProgress,
  recordPracticeActivity,
} from '../../db/db';
import { playPronunciation, stopAllAudio } from '../../engine/audioEngine';
import {
  groupFoundationGuidesByLesson,
  type FoundationLectureGroup,
} from '../../engine/sentenceBuilderEngine';
import { shuffleOptions } from '../../engine/shuffle';
import type { V8GuideCard } from '../../types/v8';

export interface GrammarSpinePanelProps {
  mode: 'phonetics' | 'syntax_spine';
  /** Optional initial cards injection (for tests or preloaded data) */
  initialCards?: V8GuideCard[];
  /** Optional lecture ID (e.g. 'L2.1') to auto-expand in syntax_spine mode */
  initialLessonId?: string;
  /** Optional deterministic session seed for quickCheck option shuffling */
  sessionSeed?: string;
  onActiveLectureChange?: (lessonId: string) => void;
  onJumpToCategory?: (category: string) => void;
  onJumpToBuilderGroup?: (groupId: string) => void;
  onNotify?: (msg: string) => void;
}

interface QuickCheckAttemptMeta {
  firstAttemptOk: boolean;
  passed: boolean;
  attempts: number;
}

const HIGHLIGHT_ROLE_CLS: Record<string, string> = {
  subject: 'bg-[var(--brand-subtle)] text-[var(--ink-primary)] border-b-2 border-[var(--brand-text)]',
  verb: 'bg-[var(--status-success)]/12 text-[var(--ink-primary)] border-b-2 border-[var(--status-success)] font-medium',
  object: 'bg-[var(--ai-accent)]/10 text-[var(--ink-primary)] border-b border-[var(--ai-accent)]',
  modifier: 'bg-[var(--surface-inset)] text-[var(--ink-secondary)]',
  signal: 'bg-[var(--status-danger)]/10 text-[var(--ink-primary)] border-b-2 border-[var(--status-danger)] font-medium',
};

function renderHighlightedSentence(
  sentence: string,
  highlights: Array<{ text: string; role: string; label: string }>
): React.ReactNode {
  if (!highlights || highlights.length === 0) {
    return <LookupText text={sentence} />;
  }
  // Find non-overlapping first occurrences in sentence order
  const spans: Array<{ start: number; end: number; role: string; label: string; raw: string }> = [];
  let cursor = 0;
  for (const h of highlights) {
    if (!h.text) continue;
    const idx = sentence.indexOf(h.text, cursor);
    const found = idx >= 0 ? idx : sentence.indexOf(h.text);
    if (found < 0) continue;
    const end = found + h.text.length;
    if (spans.some((s) => !(end <= s.start || found >= s.end))) continue;
    spans.push({ start: found, end, role: h.role, label: h.label, raw: h.text });
    if (idx >= 0) cursor = end;
  }
  spans.sort((a, b) => a.start - b.start);

  const nodes: React.ReactNode[] = [];
  let pos = 0;
  spans.forEach((sp, i) => {
    if (sp.start > pos) {
      nodes.push(
        <span key={`plain-${i}`}>
          <LookupText text={sentence.slice(pos, sp.start)} />
        </span>
      );
    }
    const cls = HIGHLIGHT_ROLE_CLS[sp.role] || HIGHLIGHT_ROLE_CLS.modifier;
    nodes.push(
      <span key={`hl-${i}`} className={`inline px-1 rounded-md ${cls}`}>
        <LookupText text={sp.raw} />
        {sp.label && (
          <sup className="ml-1 px-1.5 py-0.5 rounded-md text-xs font-sans font-medium bg-[var(--surface-card)] border border-[var(--border-hairline)] text-[var(--ink-muted)] select-none">
            {sp.label}
          </sup>
        )}
      </span>
    );
    pos = sp.end;
  });
  if (pos < sentence.length) {
    nodes.push(
      <span key="plain-tail">
        <LookupText text={sentence.slice(pos)} />
      </span>
    );
  }
  return nodes;
}

/**
 * V8.3a Reusable Foundation Micro-Course Player:
 * - `mode="phonetics"`: renders cleaned L1.1 (3 cards: connected speech, stress shift, -s/-ed endings)
 * - `mode="syntax_spine"`: renders 9 progressive lectures (L1.4–L2.6, 27 cards) with direct links
 *   to matching 100-sentence categories and micro sentence builder groups.
 * - Strictly anti-spoiler: `quickCheck` answer & `why` default hidden and reset on card/lecture switch.
 */
export const GrammarSpinePanel: React.FC<GrammarSpinePanelProps> = ({
  mode,
  initialCards,
  initialLessonId,
  sessionSeed: externalSeed,
  onActiveLectureChange,
  onJumpToCategory,
  onJumpToBuilderGroup,
  onNotify = () => {},
}) => {
  const [cards, setCards] = useState<V8GuideCard[]>(initialCards ?? []);
  const [loading, setLoading] = useState(!initialCards);
  const [expanded, setExpanded] = useState<boolean>(mode === 'phonetics' || Boolean(initialLessonId));
  const [activeLessonId, setActiveLessonId] = useState<string>(
    initialLessonId || (mode === 'phonetics' ? 'L1.1' : 'L1.4')
  );
  const [cardIdx, setCardIdx] = useState(0);
  const [sessionSeed] = useState(() => externalSeed || `spine_qc_${Date.now()}`);
  const [selectedOptByCard, setSelectedOptByCard] = useState<Record<string, number | null>>({});
  const [retryRoundByCard, setRetryRoundByCard] = useState<Record<string, number>>({});
  const [outcomesByLesson, setOutcomesByLesson] = useState<
    Record<string, Record<string, QuickCheckAttemptMeta>>
  >({});
  const userToggledRef = useRef(false);

  const rawAtomRows = useLiveQuery(() => db.atomProgress.where('domain').equals('clinic').toArray(), []);
  const atomRows = rawAtomRows ?? [];
  const masteredAtomSet = useMemo(
    () => new Set(atomRows.filter((a) => a.status === 'mastered').map((a) => a.atomId)),
    [atomRows]
  );

  useEffect(() => {
    if (initialCards) {
      setCards(initialCards);
      setLoading(false);
      return;
    }
    let alive = true;
    void loadV8FoundationSpine()
      .then((pack) => {
        if (alive) setCards(pack.cards || []);
      })
      .catch(() => {})
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
      stopAllAudio();
    };
  }, [initialCards]);

  const lectures: FoundationLectureGroup[] = useMemo(
    () => groupFoundationGuidesByLesson(cards, mode),
    [cards, mode]
  );

  useEffect(() => {
    if (initialLessonId && lectures.some((l) => l.lessonId === initialLessonId)) {
      setActiveLessonId(initialLessonId);
      setCardIdx(0);
      setExpanded(true);
    }
  }, [initialLessonId, lectures]);

  // Default-expand Lecture 1 when no syntax spine lectures have been completed yet
  useEffect(() => {
    if (
      mode !== 'syntax_spine' ||
      initialLessonId ||
      userToggledRef.current ||
      rawAtomRows === undefined ||
      lectures.length === 0
    ) {
      return;
    }
    const doneCount = lectures.filter((l) => masteredAtomSet.has(l.atomId)).length;
    if (doneCount === 0) {
      setActiveLessonId(lectures[0].lessonId);
      setExpanded(true);
    }
  }, [initialLessonId, lectures, masteredAtomSet, mode, rawAtomRows]);

  const activeLecture = useMemo(
    () => lectures.find((l) => l.lessonId === activeLessonId) || lectures[0] || null,
    [lectures, activeLessonId]
  );

  useEffect(() => {
    if (activeLecture?.lessonId) {
      onActiveLectureChange?.(activeLecture.lessonId);
    }
  }, [activeLecture?.lessonId, onActiveLectureChange]);

  const activeCard = activeLecture?.cards[cardIdx] || activeLecture?.cards[0] || null;
  const activeCardKey =
    activeLecture && activeCard ? `${activeLecture.lessonId}:${activeCard.guideId}` : '';
  const selectedOpt = activeCardKey ? (selectedOptByCard[activeCardKey] ?? null) : null;
  const activeRetryRound = activeCardKey ? (retryRoundByCard[activeCardKey] ?? 0) : 0;

  const shuffledQuickCheck = useMemo(() => {
    if (!activeCard?.quickCheck) return null;
    return shuffleOptions(
      activeCard.quickCheck.options,
      activeCard.quickCheck.correctIndex,
      `${sessionSeed}:${activeCard.guideId}:try${activeRetryRound}`
    );
  }, [activeCard, activeRetryRound, sessionSeed]);

  const selectLecture = (lessonId: string) => {
    stopAllAudio();
    setActiveLessonId(lessonId);
    setCardIdx(0);
    setExpanded(true);
  };

  const switchCard = (nextIdx: number) => {
    if (!activeLecture) return;
    stopAllAudio();
    const clamped = Math.max(0, Math.min(activeLecture.cards.length - 1, nextIdx));
    setCardIdx(clamped);
  };

  const handleRetryCard = (targetGuideId?: string, targetCardIndex?: number) => {
    if (!activeLecture) return;
    const guideId = targetGuideId || activeCard?.guideId;
    if (!guideId) return;
    const key = `${activeLecture.lessonId}:${guideId}`;
    stopAllAudio();
    if (typeof targetCardIndex === 'number') {
      setCardIdx(targetCardIndex);
    }
    setRetryRoundByCard((prev) => ({ ...prev, [key]: (prev[key] ?? 0) + 1 }));
    setSelectedOptByCard((prev) => ({ ...prev, [key]: null }));
  };

  const handleSelectOption = async (optIndex: number) => {
    if (
      !activeLecture ||
      !activeCard ||
      !activeCard.quickCheck ||
      !shuffledQuickCheck ||
      selectedOpt !== null
    ) {
      return;
    }
    const isCorrect = optIndex === shuffledQuickCheck.correctIndex;
    setSelectedOptByCard((prev) => ({ ...prev, [activeCardKey]: optIndex }));

    const prevLessonMap = outcomesByLesson[activeLecture.lessonId] || {};
    const prevCardMeta = prevLessonMap[activeCard.guideId];
    const nextCardMeta: QuickCheckAttemptMeta = prevCardMeta
      ? {
          firstAttemptOk: prevCardMeta.firstAttemptOk,
          passed: prevCardMeta.passed || isCorrect,
          attempts: prevCardMeta.attempts + 1,
        }
      : {
          firstAttemptOk: isCorrect,
          passed: isCorrect,
          attempts: 1,
        };
    const nextLessonMap = { ...prevLessonMap, [activeCard.guideId]: nextCardMeta };
    setOutcomesByLesson((all) => ({ ...all, [activeLecture.lessonId]: nextLessonMap }));

    const qcCards = activeLecture.cards.filter((c) => Boolean(c.quickCheck));
    const answeredCount = qcCards.filter((c) => Boolean(nextLessonMap[c.guideId])).length;
    if (answeredCount < qcCards.length) return;

    const firstAttemptOkCount = qcCards.filter((c) => nextLessonMap[c.guideId]?.firstAttemptOk).length;
    const firstAttemptAccuracy =
      qcCards.length > 0 ? Math.round((firstAttemptOkCount / qcCards.length) * 100) : 100;
    const allCurrentlyPassed = qcCards.every((c) => nextLessonMap[c.guideId]?.passed);
    const qualifiesForMastery = firstAttemptAccuracy >= 80 || allCurrentlyPassed;

    if (!qualifiesForMastery) {
      try {
        await recordAtomProgress({
          atomId: activeLecture.atomId,
          domain: 'clinic',
          score: firstAttemptAccuracy,
          markMastered: false,
        });
      } catch {
        // Non-blocking progress write
      }
      onNotify(
        `本讲首答正确率 ${firstAttemptAccuracy}%（需 ≥ 80% 或重答错题全部通过后方可达标），请重答未通过卡片！`
      );
      return;
    }

    try {
      const effectiveScore = allCurrentlyPassed ? Math.max(firstAttemptAccuracy, 85) : firstAttemptAccuracy;
      await recordAtomProgress({
        atomId: activeLecture.atomId,
        domain: 'clinic',
        score: effectiveScore,
        markMastered: true,
      });
      await recordPracticeActivity({ field: 'reviewsCount', delta: 1 });
      const lastQcCard = [...activeLecture.cards].reverse().find((c) => Boolean(c.quickCheck));
      if (lastQcCard?.quickCheck) {
        try {
          await enrollClinicRuleCards({
            atomId: activeLecture.atomId,
            badgeTitle:
              mode === 'phonetics'
                ? '真实语流底盘 · 语流规律'
                : `语法骨架第 ${activeLecture.spineOrder} 讲 · ${activeLecture.lessonId}`,
            cardType: 'rule',
            rules: [
              {
                ruleIdx: 1,
                headline: lastQcCard.headline,
                question: lastQcCard.quickCheck.question,
                options: lastQcCard.quickCheck.options,
                correctIndex: lastQcCard.quickCheck.correctIndex,
                why: lastQcCard.quickCheck.why,
              },
            ],
          });
        } catch {
          // Non-blocking FSRS rule enrollment
        }
      }
      try {
        const todayKey = getStudyDayKey();
        await markFlowStepDone(buildFlowStepId('clinic', todayKey, activeLecture.atomId));
        const todayPlan = await db.studyPlans.get(todayKey);
        const hasMatchingRemediation = todayPlan?.playlist?.some(
          (s) => s.isRemediation && s.atomId === activeLecture.atomId
        );
        if (hasMatchingRemediation) {
          await markFlowStepDone(
            buildFlowStepId('clinic', todayKey, {
              atomId: activeLecture.atomId,
              isRemediation: true,
            })
          );
        }
      } catch {
        // Non-blocking daily flow checkoff
      }
      onNotify(
        mode === 'phonetics'
          ? `已完成「真实语流底盘（${activeLecture.cards.length} 张卡）」并沉淀巩固卡至复习本！`
          : `已完成第 ${activeLecture.spineOrder} 讲「${activeLecture.lessonId}」全部 ${activeLecture.cards.length} 张骨架卡，并沉淀 1 张巩固卡至复习本！`
      );
    } catch {
      // Non-blocking progress write
    }
  };

  if (loading) {
    return (
      <div className="surface-card rounded-2xl p-6 text-xs text-[var(--ink-muted)] text-center">
        正在加载基础微课卡片...
      </div>
    );
  }

  if (lectures.length === 0 || !activeLecture || !activeCard) {
    return null;
  }

  const completedLecturesCount = lectures.filter((l) => masteredAtomSet.has(l.atomId)).length;
  const totalSpineCards = lectures.reduce((sum, l) => sum + l.cards.length, 0);
  const activeLessonOutcomes = outcomesByLesson[activeLecture.lessonId] || {};
  const activeLectureCheckedCount = Object.keys(activeLessonOutcomes).length;
  const activeQcCards = activeLecture.cards.filter((c) => Boolean(c.quickCheck));
  const unpassedCardEntry = activeLecture.cards
    .map((c, idx) => ({ card: c, idx }))
    .find(({ card }) => card.quickCheck && activeLessonOutcomes[card.guideId] && !activeLessonOutcomes[card.guideId].passed);
  const allQcAttempted =
    activeQcCards.length > 0 && activeQcCards.every((c) => Boolean(activeLessonOutcomes[c.guideId]));
  const isLectureMastered = masteredAtomSet.has(activeLecture.atomId);

  const foundationLectures = lectures.filter((l) => l.spineOrder <= 3);
  const complexLectures = lectures.filter((l) => l.spineOrder >= 4 && l.spineOrder <= 9);
  const advancedLectures = lectures.filter((l) => l.spineOrder >= 10);

  return (
    <div
      data-grammar-spine-panel={mode}
      className="surface-card rounded-2xl overflow-hidden"
    >
      {/* Top Bar */}
      <div className="p-5 sm:p-6 border-b border-[var(--border-hairline)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-base sm:text-lg font-semibold text-[var(--ink-primary)] inline-flex items-center gap-2">
                <BookOpen
                  className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0"
                  aria-hidden="true"
                />
                <span>
                  {mode === 'phonetics'
                    ? `真实语流底盘微课（${activeLecture.cards.length} 张卡：连读失爆 · 弱读重音 · -s/-ed 尾音）`
                    : `英语句子骨架 ${lectures.length} 讲（共 ${totalSpineCards} 卡 · 已学完 ${completedLecturesCount} / ${lectures.length} 讲）`}
                </span>
              </span>
              {mode === 'phonetics' && isLectureMastered && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--status-success)]/12 text-[var(--status-success)] text-xs font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>已完成</span>
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-[var(--ink-secondary)]">
              {mode === 'phonetics'
                ? '听懂母语者原速语流的 3 节必修课：配正反对比朗读与随堂小测，全部做完自动记录完成状态。'
                : '由浅入深打通「五大句型 → 介词括号 → 三大时态 → 从句与分词嵌套」；每讲直连下方对应长难句与微造句分组。'}
            </p>
          </div>

          {mode === 'syntax_spine' && (
            <button
              type="button"
              data-spine-toggle-player="true"
              onClick={() => {
                userToggledRef.current = true;
                setExpanded((v) => !v);
              }}
              className="btn-editorial-secondary min-h-[38px] px-3.5 py-1.5 rounded-[10px] text-xs font-medium inline-flex items-center gap-1.5 shrink-0"
            >
              <span>{expanded ? '收起微课播放器' : '展开微课播放器'}</span>
              {expanded ? (
                <ChevronUp className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              )}
            </button>
          )}
        </div>

        {/* Progressive Lecture Strip for syntax_spine */}
        {mode === 'syntax_spine' && (
          <div className="space-y-2.5 text-xs">
            {[
              { label: '第 1–3 讲 · 基础地基', items: foundationLectures },
              {
                label: `第 4–${Math.min(9, lectures.length)} 讲 · 长句组装`,
                items: complexLectures,
              },
              ...(advancedLectures.length > 0
                ? [{ label: `第 10–${lectures.length} 讲 · 进阶配价`, items: advancedLectures }]
                : []),
            ].map((tier) => (
              <div key={tier.label} className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-medium text-[var(--ink-muted)] mr-1">
                  {tier.label}：
                </span>
                {tier.items.map((lec) => {
                  const isActive = lec.lessonId === activeLecture.lessonId && expanded;
                  const done = masteredAtomSet.has(lec.atomId);
                  const shortTitle = lec.title.split('：')[0];
                  return (
                    <Tooltip key={lec.lessonId} content={lec.title} side="top">
                      <button
                        type="button"
                        data-spine-lecture-btn={lec.lessonId}
                        onClick={() => selectLecture(lec.lessonId)}
                        className={`px-2.5 py-1.5 rounded-md font-medium inline-flex items-center gap-1.5 transition max-w-[210px] ${
                          isActive
                            ? 'bg-[var(--brand-primary)] text-white shadow-2xs'
                            : done
                              ? 'bg-[var(--surface-inset)] text-[var(--ink-primary)] border border-[var(--status-success)]/35 hover:border-[var(--status-success)]'
                              : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        {done && (
                          <CheckCircle2
                            className={`w-3.5 h-3.5 stroke-[1.75] shrink-0 ${
                              isActive ? 'text-white' : 'text-[var(--status-success)]'
                            }`}
                            aria-hidden="true"
                          />
                        )}
                        <span className="font-mono text-xs shrink-0">第{lec.spineOrder}讲</span>
                        <span className="truncate" title={lec.title}>
                          {shortTitle}
                        </span>
                      </button>
                    </Tooltip>
                  );
                })}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Expanded Card Player */}
      {expanded && (
        <div className="p-5 sm:p-6 space-y-5 animate-fade-up">
          {/* Card Header + Step Switcher (x / 3) */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-[var(--brand-text)] font-medium">
                {mode === 'syntax_spine'
                  ? `第 ${activeLecture.spineOrder} 讲 · ${activeLecture.lessonId}`
                  : 'L1.1 真实语流'}
              </span>
              <span className="px-2 py-1 rounded-md bg-[var(--surface-inset)] font-mono font-medium text-[var(--ink-secondary)]">
                第 {cardIdx + 1} / {activeLecture.cards.length} 卡
              </span>
              <span className="text-[var(--ink-muted)] font-medium">{activeCard.badge}</span>
              {activeLectureCheckedCount > 0 && (
                <span className="text-[var(--status-success)] font-medium">
                  本讲小测 {activeLectureCheckedCount} / {activeLecture.cards.length}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              {activeLecture.cards.map((c, idx) => {
                const outcome = activeLessonOutcomes[c.guideId];
                const checked = Boolean(outcome?.passed);
                const failed = Boolean(outcome && !outcome.passed);
                return (
                  <button
                    key={c.guideId}
                    type="button"
                    onClick={() => switchCard(idx)}
                    className={`px-2.5 py-1 rounded-md font-mono font-medium inline-flex items-center gap-1 transition ${
                      idx === cardIdx
                        ? 'bg-[var(--brand-primary)] text-white'
                        : checked
                          ? 'bg-[var(--status-success)]/12 text-[var(--status-success)]'
                          : failed
                            ? 'bg-[var(--status-danger)]/12 text-[var(--status-danger)]'
                            : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {checked ? (
                      <>
                        <Check className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        <span>{idx + 1}</span>
                      </>
                    ) : failed ? (
                      <>
                        <X className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        <span>{idx + 1}</span>
                      </>
                    ) : (
                      <span>卡 {idx + 1}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Headline & Explanation */}
          <div className="space-y-2.5">
            <h3 className="text-base sm:text-lg font-semibold text-[var(--ink-primary)] leading-snug">
              <LookupText text={activeCard.headline} />
            </h3>
            <p className="text-[15px] text-[var(--ink-secondary)] whitespace-pre-line leading-[1.75]">
              <LookupText text={activeCard.explanation} />
            </p>
          </div>

          {/* Visual Example with Constituent Highlights */}
          {activeCard.visualExample && (
            <div
              data-spine-visual-example="true"
              className="border-l-2 border-[var(--brand-text)] pl-4 py-1 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-medium text-[var(--ink-muted)] inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>结构图解例句 · 点任意词可离线查词</span>
                </span>
                <button
                  type="button"
                  onClick={() =>
                    playPronunciation({
                      text: activeCard.visualExample!.sentence,
                      rate: 0.94,
                      accent: 'en-GB',
                    })
                  }
                  className="btn-editorial-secondary px-2.5 py-1 rounded-[10px] font-medium inline-flex items-center gap-1.5"
                >
                  <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>朗读例句</span>
                </button>
              </div>
              <div className="font-editorial-serif text-[16px] sm:text-[17px] leading-[1.9] text-[var(--ink-primary)]">
                {renderHighlightedSentence(
                  activeCard.visualExample.sentence,
                  activeCard.visualExample.highlights || []
                )}
              </div>
              <div className="text-sm text-[var(--ink-secondary)]">
                {activeCard.visualExample.zhTranslation}
              </div>
            </div>
          )}

          {/* Audio Compare Pair (Directly playable, ideal for phonetics & syntax contrast) */}
          {activeCard.tutorGuide?.audioCompare && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 text-xs">
              <button
                type="button"
                onClick={() =>
                  playPronunciation({
                    text: activeCard.tutorGuide!.audioCompare!.sayLeft,
                    rate: activeCard.tutorGuide!.audioCompare!.speedLeft ?? 0.85,
                    accent: 'en-GB',
                  })
                }
                className="border-l-2 border-[var(--border-strong)] pl-3.5 py-2 pr-3 rounded-r-[10px] hover:bg-[var(--surface-inset)]/70 text-left space-y-1 transition"
              >
                <div className="flex items-center justify-between font-medium text-[var(--ink-muted)]">
                  <span>{activeCard.tutorGuide.audioCompare.labelLeft}</span>
                  <Volume2 className="w-3.5 h-3.5 stroke-[1.75] shrink-0" aria-hidden="true" />
                </div>
                <div className="font-editorial-serif text-[16px] sm:text-[17px] leading-[1.7] text-[var(--ink-primary)]">
                  {activeCard.tutorGuide.audioCompare.sayLeft}
                </div>
              </button>
              <button
                type="button"
                onClick={() =>
                  playPronunciation({
                    text: activeCard.tutorGuide!.audioCompare!.sayRight,
                    rate: activeCard.tutorGuide!.audioCompare!.speedRight ?? 1.0,
                    accent: 'en-GB',
                  })
                }
                className="border-l-2 border-[var(--status-success)]/60 pl-3.5 py-2 pr-3 rounded-r-[10px] hover:bg-[var(--surface-inset)]/70 text-left space-y-1 transition"
              >
                <div className="flex items-center justify-between font-medium text-[var(--status-success)]">
                  <span>{activeCard.tutorGuide.audioCompare.labelRight}</span>
                  <Volume2 className="w-3.5 h-3.5 stroke-[1.75] shrink-0" aria-hidden="true" />
                </div>
                <div className="font-editorial-serif text-[16px] sm:text-[17px] leading-[1.7] text-[var(--ink-primary)]">
                  {activeCard.tutorGuide.audioCompare.sayRight}
                </div>
              </button>
            </div>
          )}

          {/* Anti-Spoiler QuickCheck (Shuffled with shared seed; explanation strictly hidden until option clicked!) */}
          {activeCard.quickCheck && shuffledQuickCheck && (
            <div
              data-spine-quickcheck="true"
              className="border-t border-[var(--border-hairline)] pt-5 space-y-3.5"
            >
              <div className="text-[15px] font-semibold text-[var(--ink-primary)] inline-flex items-start gap-2">
                <HelpCircle
                  className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0 mt-1"
                  aria-hidden="true"
                />
                <span>随堂小测：{activeCard.quickCheck.question}</span>
              </div>
              <div className="space-y-2.5">
                {shuffledQuickCheck.options.map((opt, idx) => {
                  const answered = selectedOpt !== null;
                  const isCorrect = idx === shuffledQuickCheck.correctIndex;
                  const isChosen = idx === selectedOpt;
                  let btnCls =
                    'border-[var(--border-hairline)] bg-[var(--surface-card)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-inset)]/40 text-[var(--ink-primary)]';
                  let keycapCls = 'bg-[var(--surface-inset)] text-[var(--ink-muted)]';
                  if (answered) {
                    if (isCorrect) {
                      btnCls =
                        'border-[var(--status-success)] bg-[var(--status-success)]/8 text-[var(--ink-primary)] font-medium';
                      keycapCls = 'bg-[var(--status-success)]/15 text-[var(--status-success)]';
                    } else if (isChosen) {
                      btnCls =
                        'border-[var(--status-danger)] bg-[var(--status-danger)]/8 text-[var(--ink-primary)] font-medium';
                      keycapCls = 'bg-[var(--status-danger)]/15 text-[var(--status-danger)]';
                    } else {
                      btnCls =
                        'border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-muted)] opacity-60';
                    }
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      data-spine-quickcheck-opt={idx}
                      disabled={answered}
                      onClick={() => void handleSelectOption(idx)}
                      className={`min-h-[46px] w-full px-4 py-3 rounded-[10px] border text-left text-[15px] leading-[1.6] flex items-center gap-3 transition active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${btnCls}`}
                    >
                      <span
                        className={`w-6 h-6 inline-flex items-center justify-center rounded-md font-mono text-xs font-medium shrink-0 ${keycapCls}`}
                      >
                        {String.fromCharCode(65 + idx)}
                        <span className="sr-only">. </span>
                      </span>
                      <span className="min-w-0 flex-1">{opt}</span>
                    </button>
                  );
                })}
              </div>

              {selectedOpt !== null && (
                <div
                  data-spine-quickcheck-why="true"
                  className={`border-l-2 pl-4 py-1 text-sm leading-relaxed space-y-2 animate-fade-up ${
                    selectedOpt === shuffledQuickCheck.correctIndex
                      ? 'border-[var(--status-success)]/60'
                      : 'border-[var(--status-warning)]/60'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="inline-flex items-center gap-1.5 text-xs font-medium">
                      {selectedOpt === shuffledQuickCheck.correctIndex ? (
                        <>
                          <CheckCircle2
                            className="w-3.5 h-3.5 stroke-[1.75] text-[var(--status-success)] shrink-0"
                            aria-hidden="true"
                          />
                          <span className="text-[var(--status-success)]">回答正确</span>
                        </>
                      ) : (
                        <>
                          <Lightbulb
                            className="w-3.5 h-3.5 stroke-[1.75] text-[var(--status-warning)] shrink-0"
                            aria-hidden="true"
                          />
                          <span className="text-[var(--status-warning)]">解析</span>
                        </>
                      )}
                    </div>
                    <div className="text-[var(--ink-secondary)]">{activeCard.quickCheck.why}</div>
                  </div>
                  {selectedOpt !== shuffledQuickCheck.correctIndex && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        data-quickcheck-retry="true"
                        onClick={() => handleRetryCard()}
                        className="btn-editorial-secondary min-h-[36px] px-3 py-1.5 rounded-[10px] text-xs font-medium inline-flex items-center gap-1.5"
                      >
                        <RotateCcw className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        <span>重答本题</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {allQcAttempted && !isLectureMastered && unpassedCardEntry && (
                <div className="border-l-2 border-[var(--status-danger)]/60 pl-4 py-1 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-secondary)]">
                  <span>本讲需首答 ≥ 80% 或错题全部重答通过后方可标记掌握。</span>
                  <button
                    type="button"
                    data-lecture-retry-wrong="true"
                    onClick={() =>
                      handleRetryCard(unpassedCardEntry.card.guideId, unpassedCardEntry.idx)
                    }
                    className="min-h-[36px] px-3.5 py-1.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs font-medium inline-flex items-center gap-1.5 transition"
                  >
                    <span>去重答错题（卡 {unpassedCardEntry.idx + 1}）</span>
                    <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Collapsible Static/AI Tutor Guide (Collapsed by default, auto-resets on contextId change) */}
          <ContextualTutorDrawer
            scene="guide_card"
            contextId={activeCard.guideId}
            title={activeCard.headline}
            content={activeCard.explanation}
            exampleSentence={activeCard.visualExample?.sentence}
            staticGuide={activeCard.tutorGuide}
            onNotify={onNotify}
          />

          {/* Footer Navigation & Direct Links to 100 Sentences / Micro Builder */}
          <div className="pt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              {mode === 'syntax_spine' && activeLecture.linkedCategory && onJumpToCategory && (
                <button
                  type="button"
                  onClick={() => {
                    onJumpToCategory(activeLecture.linkedCategory!);
                    onNotify(`已筛选至「${activeLecture.linkedCategory}」对应长难句`);
                  }}
                  className="btn-editorial-secondary min-h-[38px] px-3.5 py-1.5 rounded-[10px] font-medium inline-flex items-center gap-1.5"
                >
                  <BookOpen className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>练对应长难句（{activeLecture.linkedCategory}）</span>
                </button>
              )}
              {mode === 'syntax_spine' && activeLecture.linkedBuilderGroupId && onJumpToBuilderGroup && (
                <button
                  type="button"
                  onClick={() => onJumpToBuilderGroup(activeLecture.linkedBuilderGroupId!)}
                  className="btn-editorial-secondary min-h-[38px] px-3.5 py-1.5 rounded-[10px] font-medium inline-flex items-center gap-1.5"
                >
                  <PenLine className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>去对应微造句实操</span>
                  <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={cardIdx <= 0}
                onClick={() => switchCard(cardIdx - 1)}
                className="btn-editorial-secondary min-h-[44px] px-4 py-2 rounded-[10px] font-medium inline-flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>上一卡</span>
              </button>
              {cardIdx < activeLecture.cards.length - 1 ? (
                <button
                  type="button"
                  onClick={() => switchCard(cardIdx + 1)}
                  className="min-h-[44px] px-5 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium inline-flex items-center gap-1.5 transition"
                >
                  <span>下一卡</span>
                  <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                </button>
              ) : (
                mode === 'syntax_spine' &&
                activeLecture.spineOrder < lectures.length && (
                  <button
                    type="button"
                    onClick={() => {
                      const nextLec = lectures.find((l) => l.spineOrder === activeLecture.spineOrder + 1);
                      if (nextLec) selectLecture(nextLec.lessonId);
                    }}
                    className="min-h-[44px] px-5 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium inline-flex items-center gap-1.5 transition"
                  >
                    <span>进入第 {activeLecture.spineOrder + 1} 讲</span>
                    <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                  </button>
                )
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
