import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { ContextualTutorDrawer } from '../../components/ContextualTutorDrawer';
import { LookupText } from '../../components/LookupText';
import { Tooltip } from '../../components/Tooltip';
import {
  db,
  enrollClinicRuleCards,
  getStudyDayKey,
  loadV8FoundationSpine,
  markFlowStepDone,
  recordAtomProgress,
} from '../../db/db';
import { playPronunciation, stopAllAudio } from '../../engine/audioEngine';
import {
  groupFoundationGuidesByLesson,
  type FoundationLectureGroup,
} from '../../engine/sentenceBuilderEngine';
import type { V8GuideCard } from '../../types/v8';

export interface GrammarSpinePanelProps {
  mode: 'phonetics' | 'syntax_spine';
  /** Optional initial cards injection (for tests or preloaded data) */
  initialCards?: V8GuideCard[];
  /** Optional lecture ID (e.g. 'L2.1') to auto-expand in syntax_spine mode */
  initialLessonId?: string;
  onJumpToCategory?: (category: string) => void;
  onJumpToBuilderGroup?: (groupId: string) => void;
  onNotify?: (msg: string) => void;
}

const HIGHLIGHT_ROLE_CLS: Record<string, string> = {
  subject: 'bg-blue-500/12 text-blue-900 dark:text-blue-200 border-b-2 border-blue-500',
  verb: 'bg-emerald-500/15 text-emerald-900 dark:text-emerald-200 border-b-2 border-emerald-500 font-semibold',
  object: 'bg-indigo-500/12 text-indigo-900 dark:text-indigo-200 border-b border-indigo-400',
  modifier: 'bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300',
  signal: 'bg-rose-500/12 text-rose-800 dark:text-rose-200 border-b-2 border-rose-500 font-bold',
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
      <span key={`hl-${i}`} className={`inline px-1 rounded ${cls}`}>
        <LookupText text={sp.raw} />
        {sp.label && (
          <sup className="ml-0.5 px-1 rounded text-[10px] font-sans font-extrabold bg-white/90 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-500 select-none">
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
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [checkedCardsByLesson, setCheckedCardsByLesson] = useState<Record<string, Record<string, boolean>>>({});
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
      setSelectedOpt(null);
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

  const activeCard = activeLecture?.cards[cardIdx] || activeLecture?.cards[0] || null;

  const selectLecture = (lessonId: string) => {
    stopAllAudio();
    setActiveLessonId(lessonId);
    setCardIdx(0);
    setSelectedOpt(null);
    setExpanded(true);
  };

  const switchCard = (nextIdx: number) => {
    if (!activeLecture) return;
    stopAllAudio();
    const clamped = Math.max(0, Math.min(activeLecture.cards.length - 1, nextIdx));
    setCardIdx(clamped);
    setSelectedOpt(null);
  };

  const handleSelectOption = async (optIndex: number) => {
    if (!activeLecture || !activeCard || !activeCard.quickCheck || selectedOpt !== null) return;
    setSelectedOpt(optIndex);

    const prevMap = checkedCardsByLesson[activeLecture.lessonId] || {};
    const nextMap = { ...prevMap, [activeCard.guideId]: true };
    setCheckedCardsByLesson((all) => ({ ...all, [activeLecture.lessonId]: nextMap }));

    const doneCount = Object.keys(nextMap).length;
    if (doneCount >= activeLecture.cards.length) {
      try {
        await recordAtomProgress({
          atomId: activeLecture.atomId,
          domain: 'clinic',
          score: 100,
          markMastered: true,
        });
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
          await markFlowStepDone(`step_clinic_${todayKey}`);
          if (activeLecture.atomId === 'atom:clinic:phonetics_l1_1') {
            const todayPlan = await db.studyPlans.get(todayKey);
            const hasMatchingRemediation = todayPlan?.playlist?.some(
              (s) =>
                s.stepId === `step_remediation_${todayKey}` &&
                s.atomId === 'atom:clinic:phonetics_l1_1'
            );
            if (hasMatchingRemediation) {
              await markFlowStepDone(`step_remediation_${todayKey}`);
            }
          }
        } catch {
          // Non-blocking daily flow checkoff
        }
        onNotify(
          mode === 'phonetics'
            ? `✅ 已完成「真实语流底盘（${activeLecture.cards.length} 张卡）」并沉淀巩固卡至复习本！`
            : `✅ 已完成第 ${activeLecture.spineOrder} 讲「${activeLecture.lessonId}」全部 ${activeLecture.cards.length} 张骨架卡，并沉淀 1 张巩固卡至复习本！`
        );
      } catch {
        // Non-blocking progress write
      }
    }
  };

  if (loading) {
    return (
      <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-500 text-center">
        正在加载基础微课卡片...
      </div>
    );
  }

  if (lectures.length === 0 || !activeLecture || !activeCard) {
    return null;
  }

  const completedLecturesCount = lectures.filter((l) => masteredAtomSet.has(l.atomId)).length;
  const totalSpineCards = lectures.reduce((sum, l) => sum + l.cards.length, 0);
  const activeLectureCheckedCount = Object.keys(checkedCardsByLesson[activeLecture.lessonId] || {}).length;
  const isLectureMastered = masteredAtomSet.has(activeLecture.atomId);

  const foundationLectures = lectures.filter((l) => l.spineOrder <= 3);
  const complexLectures = lectures.filter((l) => l.spineOrder >= 4 && l.spineOrder <= 9);
  const advancedLectures = lectures.filter((l) => l.spineOrder >= 10);

  return (
    <div
      data-grammar-spine-panel={mode}
      className="rounded-2xl border border-indigo-500/25 bg-white dark:bg-slate-900 overflow-hidden shadow-2xs"
    >
      {/* Top Bar */}
      <div className="p-4 sm:p-5 bg-indigo-50/60 dark:bg-indigo-950/20 border-b border-indigo-500/15 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>
                  {mode === 'phonetics'
                    ? `真实语流底盘微课（${activeLecture.cards.length} 张卡：连读失爆 · 弱读重音 · -s/-ed 尾音）`
                    : `英语句子骨架 ${lectures.length} 讲（共 ${totalSpineCards} 卡 · 已学完 ${completedLecturesCount} / ${lectures.length} 讲）`}
                </span>
              </span>
              {mode === 'phonetics' && isLectureMastered && (
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
                  ✓ 已完成
                </span>
              )}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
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
              className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0 transition"
            >
              <span>{expanded ? '收起微课播放器' : '展开微课播放器'}</span>
              {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>

        {/* Progressive Lecture Strip for syntax_spine */}
        {mode === 'syntax_spine' && (
          <div className="space-y-2 text-xs">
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
                <span className="text-[11px] font-extrabold text-indigo-700 dark:text-indigo-300 mr-1">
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
                        className={`px-2.5 py-1 rounded-lg font-bold inline-flex items-center gap-1 transition max-w-[200px] ${
                          isActive
                            ? 'bg-indigo-600 text-white shadow-2xs'
                            : done
                              ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/20'
                              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                        }`}
                      >
                        {done && <CheckCircle2 className="w-3 h-3 shrink-0" />}
                        <span className="font-mono text-[11px] shrink-0">第{lec.spineOrder}讲</span>
                        <span className="truncate">{shortTitle}</span>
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
        <div className="p-4 sm:p-6 space-y-4 animate-fade-up">
          {/* Card Header + Step Switcher (x / 3) */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-full bg-indigo-600/12 text-indigo-700 dark:text-indigo-300 font-extrabold">
                {mode === 'syntax_spine' ? `第 ${activeLecture.spineOrder} 讲 · ${activeLecture.lessonId}` : 'L1.1 真实语流'}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 font-mono font-bold text-slate-600 dark:text-slate-300">
                第 {cardIdx + 1} / {activeLecture.cards.length} 卡
              </span>
              <span className="text-slate-500 font-semibold">{activeCard.badge}</span>
              {activeLectureCheckedCount > 0 && (
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                  本讲小测 {activeLectureCheckedCount} / {activeLecture.cards.length}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              {activeLecture.cards.map((c, idx) => {
                const checked = Boolean(checkedCardsByLesson[activeLecture.lessonId]?.[c.guideId]);
                return (
                  <button
                    key={c.guideId}
                    type="button"
                    onClick={() => switchCard(idx)}
                    className={`px-2.5 py-1 rounded-lg font-mono font-bold transition ${
                      idx === cardIdx
                        ? 'bg-indigo-600 text-white'
                        : checked
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {checked ? `✓ ${idx + 1}` : `卡 ${idx + 1}`}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Headline & Explanation */}
          <div className="space-y-2">
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-snug">
              <LookupText text={activeCard.headline} />
            </h3>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 whitespace-pre-line leading-7">
              <LookupText text={activeCard.explanation} />
            </p>
          </div>

          {/* Visual Example with Colored Constituent Highlights */}
          {activeCard.visualExample && (
            <div
              data-spine-visual-example="true"
              className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/90 dark:border-slate-800 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-extrabold text-slate-500 inline-flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                  <span>结构图解例句（点任意词可离线查词）</span>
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
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-blue-500 font-bold inline-flex items-center gap-1 text-slate-700 dark:text-slate-200 transition"
                >
                  <Volume2 className="w-3.5 h-3.5 text-blue-600" />
                  <span>朗读例句</span>
                </button>
              </div>
              <div className="font-serif text-base sm:text-lg leading-[2.1] text-slate-900 dark:text-slate-100">
                {renderHighlightedSentence(
                  activeCard.visualExample.sentence,
                  activeCard.visualExample.highlights || []
                )}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300">
                🇨🇳 {activeCard.visualExample.zhTranslation}
              </div>
            </div>
          )}

          {/* Audio Compare Pair (Directly playable, ideal for phonetics & syntax contrast) */}
          {activeCard.tutorGuide?.audioCompare && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <button
                type="button"
                onClick={() =>
                  playPronunciation({
                    text: activeCard.tutorGuide!.audioCompare!.sayLeft,
                    rate: activeCard.tutorGuide!.audioCompare!.speedLeft ?? 0.85,
                    accent: 'en-GB',
                  })
                }
                className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 hover:border-blue-500 text-left space-y-1 transition"
              >
                <div className="flex items-center justify-between font-bold text-slate-500">
                  <span>{activeCard.tutorGuide.audioCompare.labelLeft}</span>
                  <Volume2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                </div>
                <div className="font-serif font-semibold text-slate-800 dark:text-slate-100">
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
                className="p-3 rounded-xl border border-emerald-500/35 bg-emerald-50/60 dark:bg-emerald-950/20 hover:border-emerald-500 text-left space-y-1 transition"
              >
                <div className="flex items-center justify-between font-bold text-emerald-700 dark:text-emerald-300">
                  <span>{activeCard.tutorGuide.audioCompare.labelRight}</span>
                  <Volume2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                </div>
                <div className="font-serif font-semibold text-slate-900 dark:text-white">
                  {activeCard.tutorGuide.audioCompare.sayRight}
                </div>
              </button>
            </div>
          )}

          {/* Anti-Spoiler QuickCheck (Explanation strictly hidden until option clicked!) */}
          {activeCard.quickCheck && (
            <div
              data-spine-quickcheck="true"
              className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 space-y-3 text-xs sm:text-sm"
            >
              <div className="font-extrabold text-slate-900 dark:text-white">
                ⚡ 随堂小测：{activeCard.quickCheck.question}
              </div>
              <div className="space-y-2">
                {activeCard.quickCheck.options.map((opt, idx) => {
                  const answered = selectedOpt !== null;
                  const isCorrect = idx === activeCard.quickCheck!.correctIndex;
                  const isChosen = idx === selectedOpt;
                  let btnCls =
                    'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-indigo-500 text-slate-800 dark:text-slate-100';
                  if (answered) {
                    if (isCorrect) {
                      btnCls =
                        'border-emerald-500 bg-emerald-500/12 text-emerald-900 dark:text-emerald-200 font-bold';
                    } else if (isChosen) {
                      btnCls =
                        'border-rose-500 bg-rose-500/12 text-rose-900 dark:text-rose-200 font-bold';
                    } else {
                      btnCls =
                        'border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/50 text-slate-400';
                    }
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={answered}
                      onClick={() => void handleSelectOption(idx)}
                      className={`w-full px-3.5 py-2.5 rounded-xl border text-left transition ${btnCls}`}
                    >
                      <span className="font-mono font-extrabold mr-2">
                        {String.fromCharCode(65 + idx)}.
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              {selectedOpt !== null && (
                <div
                  data-spine-quickcheck-why="true"
                  className={`p-3.5 rounded-xl text-xs leading-relaxed animate-fade-up ${
                    selectedOpt === activeCard.quickCheck.correctIndex
                      ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-900 dark:text-emerald-200'
                      : 'bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-200'
                  }`}
                >
                  <strong>
                    {selectedOpt === activeCard.quickCheck.correctIndex ? '✓ 回答正确：' : '💡 解析：'}
                  </strong>
                  {activeCard.quickCheck.why}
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
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              {mode === 'syntax_spine' && activeLecture.linkedCategory && onJumpToCategory && (
                <button
                  type="button"
                  onClick={() => {
                    onJumpToCategory(activeLecture.linkedCategory!);
                    onNotify(`已筛选至「${activeLecture.linkedCategory}」对应长难句`);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-blue-600/10 hover:bg-blue-600/18 text-blue-700 dark:text-blue-300 font-bold inline-flex items-center gap-1 transition"
                >
                  <span>🦴 练对应长难句（{activeLecture.linkedCategory}）</span>
                </button>
              )}
              {mode === 'syntax_spine' && activeLecture.linkedBuilderGroupId && onJumpToBuilderGroup && (
                <button
                  type="button"
                  onClick={() => onJumpToBuilderGroup(activeLecture.linkedBuilderGroupId!)}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600/10 hover:bg-emerald-600/18 text-emerald-700 dark:text-emerald-300 font-bold inline-flex items-center gap-1 transition"
                >
                  <span>✍️ 去对应微造句实操</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={cardIdx <= 0}
                onClick={() => switchCard(cardIdx - 1)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 disabled:opacity-40 font-bold"
              >
                ← 上一卡
              </button>
              {cardIdx < activeLecture.cards.length - 1 ? (
                <button
                  type="button"
                  onClick={() => switchCard(cardIdx + 1)}
                  className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold"
                >
                  下一卡 →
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
                    className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold"
                  >
                    进入第 {activeLecture.spineOrder + 1} 讲 →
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
