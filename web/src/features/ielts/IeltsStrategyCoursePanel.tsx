import React, { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { ContextualTutorDrawer } from '../../components/ContextualTutorDrawer';
import { LookupText } from '../../components/LookupText';
import { Tooltip } from '../../components/Tooltip';
import { db, recordItemOutcome } from '../../db/db';
import { playPronunciation, stopAllAudio } from '../../engine/audioEngine';
import { shuffleOptions } from '../../engine/shuffle';
import type { UserProfileRecord } from '../../types/pack';
import type { V8GuideCard, V8IeltsDrillEntry } from '../../types/v8';

export type IeltsCourseSkill = 'listening' | 'reading' | 'writing' | 'speaking';

export interface IeltsCourseLecture {
  lessonId: string;
  title: string;
  rawTitle: string;
  cards: V8GuideCard[];
}

export interface IeltsCourseTier {
  tierIndex: number;
  label: string;
  badge?: string;
  lectures: IeltsCourseLecture[];
}

export interface IeltsStrategyCoursePanelProps {
  skill: IeltsCourseSkill;
  guides: V8GuideCard[];
  drills: V8IeltsDrillEntry[];
  profile?: UserProfileRecord;
  initialLessonId?: string;
  /** Optional deterministic session seed for quickCheck option shuffling */
  sessionSeed?: string;
  onJumpToLessonDrills: (lessonId: string) => void;
  onJumpToListeningDictation?: () => void;
  onJumpToSpeakingMotherTree?: () => void;
  onNotify: (msg: string) => void;
}

interface StrategyQuickCheckOutcome {
  firstAttemptOk: boolean;
  passed: boolean;
  attempts: number;
}

const LISTENING_SURVIVAL_IDS = new Set([
  'L1.7',
  'L1.8',
  'L2.7',
  'L2.8',
  'L2.9',
  'L2.10',
  'L2.11',
  'L2.12',
]);

const SKILL_TIER_SPECS: Record<
  IeltsCourseSkill,
  Array<{ label: string; lessonIds: string[] }>
> = {
  listening: [
    {
      label: '① 生存场景与基础排雷',
      lessonIds: ['L1.7', 'L1.8', 'L2.7', 'L2.8', 'L2.9', 'L2.10', 'L2.11', 'L2.12'],
    },
    {
      label: '② Part 2–4 全题型破局',
      lessonIds: ['L4.1', 'L4.2', 'L4.3', 'L4.4', 'L4.5', 'L4.6', 'L4.7', 'L4.8'],
    },
    {
      label: '③ 考前压测与复盘',
      lessonIds: ['L6.5'],
    },
  ],
  reading: [
    {
      label: '① 底层定位与同义密码',
      lessonIds: ['L3.1', 'L3.2'],
    },
    {
      label: '② 八大题型逐个击破',
      lessonIds: ['L3.3', 'L3.4', 'L3.5', 'L3.6', 'L3.7', 'L3.8', 'L3.9', 'L3.10'],
    },
    {
      label: '③ 平行提速与配速止损',
      lessonIds: ['L3.11', 'L3.12', 'L6.6'],
    },
  ],
  writing: [
    {
      label: '① Task 1 五大图表全解',
      lessonIds: ['L5.1', 'L5.2', 'L5.3', 'L5.4', 'L5.5'],
    },
    {
      label: '② Task 2 审题、因果链与四大题型',
      lessonIds: ['L5.6', 'L5.7', 'L5.8', 'L5.9', 'L5.10', 'L5.11', 'L5.12'],
    },
    {
      label: '③ 考前盲打与排雷',
      lessonIds: ['L6.7'],
    },
  ],
  speaking: [
    {
      label: '口语 5 讲实战路径（底盘纠偏 → Part 1 → Part 2 母题树 → Part 3 升维 → 模考复盘）',
      lessonIds: ['L6.1', 'L6.2', 'L6.3', 'L6.4', 'L6.8'],
    },
  ],
};

const SKILL_DISPLAY_META: Record<IeltsCourseSkill, { name: string; subtitle: string }> = {
  listening: {
    name: '听力系统方法课',
    subtitle: '从生存场景排雷到 Part 2–4 全题型破局，每讲配结构图解、随堂测与配套真题。',
  },
  reading: {
    name: '阅读系统方法课',
    subtitle: '打通同义密码与三级定位，逐个击破八大题型，最后用平行阅读提速止损。',
  },
  writing: {
    name: '写作系统方法课',
    subtitle: '先拿下 Task 1 五大图表，再吃透 Task 2 审题、因果推导链与四大核心题型。',
  },
  speaking: {
    name: '口语系统方法课',
    subtitle: '按底盘纠偏 → Part 1 → Part 2 母题树 → Part 3 升维 → 模考复盘依次打通。',
  },
};

const HIGHLIGHT_ROLE_CLS: Record<string, string> = {
  subject: 'bg-blue-500/12 text-blue-900 dark:text-blue-200 border-b-2 border-blue-500',
  verb: 'bg-emerald-500/15 text-emerald-900 dark:text-emerald-200 border-b-2 border-emerald-500 font-semibold',
  object: 'bg-indigo-500/12 text-indigo-900 dark:text-indigo-200 border-b border-indigo-400',
  modifier: 'bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300',
  signal: 'bg-rose-500/12 text-rose-800 dark:text-rose-200 border-b-2 border-rose-500 font-bold',
};

/**
 * Strips legacy V7 stage exam suffixes such as " & 第一阶通关考" / " & 第二阶通关考" / " & 第 5 阶通关考".
 */
export function cleanLegacyLessonTitle(rawTitle: string): string {
  return rawTitle
    .replace(/\s*&\s*第\s*[一二三四五六七八九十\d]+\s*阶通关考/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

/**
 * Groups flat skill guides into ordered 3-tier course lectures (or 5-lecture speaking path).
 */
export function groupIeltsGuidesByTier(
  skill: IeltsCourseSkill,
  guides: V8GuideCard[],
  profile?: UserProfileRecord
): IeltsCourseTier[] {
  const byLesson = new Map<string, V8GuideCard[]>();
  for (const card of guides) {
    const arr = byLesson.get(card.sourceLessonId) || [];
    arr.push(card);
    byLesson.set(card.sourceLessonId, arr);
  }

  const lectureMap = new Map<string, IeltsCourseLecture>();
  for (const [lessonId, cards] of byLesson.entries()) {
    const sortedCards = [...cards].sort((a, b) => a.order - b.order);
    const rawTitle = sortedCards[0]?.sourceLessonTitle || lessonId;
    lectureMap.set(lessonId, {
      lessonId,
      rawTitle,
      title: cleanLegacyLessonTitle(rawTitle),
      cards: sortedCards,
    });
  }

  const assigned = new Set<string>();
  const specs = SKILL_TIER_SPECS[skill];
  const listeningExempt =
    skill === 'listening' && (profile?.catProfile?.dimLevels.listening ?? 0) >= 3;

  const tiers: IeltsCourseTier[] = specs.map((spec, idx) => {
    const lectures: IeltsCourseLecture[] = [];
    for (const lid of spec.lessonIds) {
      const lec = lectureMap.get(lid);
      if (lec) {
        lectures.push(lec);
        assigned.add(lid);
      }
    }
    return {
      tierIndex: idx + 1,
      label: spec.label,
      badge:
        idx === 0 && listeningExempt
          ? '听力基础已达标·可直接从阶段②开练'
          : undefined,
      lectures,
    };
  });

  // Defensive fallback: never drop any extra lesson IDs present in pack data
  const extras: IeltsCourseLecture[] = [];
  for (const [lid, lec] of lectureMap.entries()) {
    if (!assigned.has(lid)) extras.push(lec);
  }
  if (extras.length > 0 && tiers.length > 0) {
    tiers[tiers.length - 1].lectures.push(...extras);
  }

  return tiers.filter((t) => t.lectures.length > 0);
}

function renderHighlightedSentence(
  sentence: string,
  highlights: Array<{ text: string; role: string; label: string }>
): React.ReactNode {
  if (!highlights || highlights.length === 0) {
    return <LookupText text={sentence} />;
  }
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

function getCompactLessonLabel(title: string): string {
  const beforeColon = title.split('：')[0]?.trim() || title;
  return beforeColon.length > 22 ? `${beforeColon.slice(0, 21)}…` : beforeColon;
}

export const IeltsStrategyCoursePanel: React.FC<IeltsStrategyCoursePanelProps> = ({
  skill,
  guides,
  drills,
  profile,
  initialLessonId,
  sessionSeed: externalSeed,
  onJumpToLessonDrills,
  onJumpToListeningDictation,
  onJumpToSpeakingMotherTree,
  onNotify,
}) => {
  const tiers = useMemo(
    () => groupIeltsGuidesByTier(skill, guides, profile),
    [skill, guides, profile]
  );
  const allLectures = useMemo(() => tiers.flatMap((t) => t.lectures), [tiers]);

  const [activeLessonId, setActiveLessonId] = useState<string>(
    () => initialLessonId || allLectures[0]?.lessonId || ''
  );
  const [cardIdx, setCardIdx] = useState(0);
  // Strict anti-spoiler states: ALWAYS default hidden/unanswered and reset on card/lesson/skill change
  const [showZhTranslation, setShowZhTranslation] = useState(false);
  const [sessionSeed] = useState(() => externalSeed || `strategy_qc_${Date.now()}`);
  const [selectedOptByCard, setSelectedOptByCard] = useState<Record<string, number | null>>({});
  const [retryRoundByCard, setRetryRoundByCard] = useState<Record<string, number>>({});
  const [outcomesByLesson, setOutcomesByLesson] = useState<
    Record<string, Record<string, StrategyQuickCheckOutcome>>
  >({});

  const guideProgressRows = useLiveQuery(
    () => db.itemProgress.where('module').equals('guide').toArray(),
    []
  );
  const masteredGuideSet = useMemo(
    () =>
      new Set(
        (guideProgressRows || [])
          .filter((r) => r.status === 'mastered')
          .map((r) => r.itemId)
      ),
    [guideProgressRows]
  );

  // Reset active lesson and anti-spoiler states only when skill or initialLessonId changes
  useEffect(() => {
    stopAllAudio();
    setActiveLessonId(initialLessonId || '');
    setCardIdx(0);
    setShowZhTranslation(false);
  }, [skill, initialLessonId]);

  useEffect(() => {
    return () => {
      stopAllAudio();
    };
  }, []);

  const drillCountByLesson = useMemo(() => {
    const map = new Map<string, number>();
    for (const d of drills) {
      map.set(d.sourceLessonId, (map.get(d.sourceLessonId) || 0) + 1);
    }
    return map;
  }, [drills]);

  const activeLectureIdx = useMemo(() => {
    if (!activeLessonId) return 0;
    const idx = allLectures.findIndex((l) => l.lessonId === activeLessonId);
    return idx >= 0 ? idx : 0;
  }, [allLectures, activeLessonId]);

  const activeLecture = allLectures[activeLectureIdx] || null;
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

  const checkLectureQualifiesForMastery = (
    lecture: IeltsCourseLecture,
    lessonMap: Record<string, StrategyQuickCheckOutcome>
  ): { qualifies: boolean; answeredAll: boolean; firstAttemptAccuracy: number } => {
    const qcCards = lecture.cards.filter((c) => Boolean(c.quickCheck));
    if (qcCards.length === 0) {
      return { qualifies: true, answeredAll: true, firstAttemptAccuracy: 100 };
    }
    const answeredCount = qcCards.filter((c) => Boolean(lessonMap[c.guideId])).length;
    const answeredAll = answeredCount >= qcCards.length;
    const firstAttemptOkCount = qcCards.filter((c) => lessonMap[c.guideId]?.firstAttemptOk).length;
    const firstAttemptAccuracy = Math.round((firstAttemptOkCount / qcCards.length) * 100);
    const allCurrentlyPassed = answeredAll && qcCards.every((c) => lessonMap[c.guideId]?.passed);
    return {
      qualifies: answeredAll && (firstAttemptAccuracy >= 80 || allCurrentlyPassed),
      answeredAll,
      firstAttemptAccuracy,
    };
  };

  const markLessonMastered = async (lessonId: string, silent = false): Promise<boolean> => {
    const lec = allLectures.find((l) => l.lessonId === lessonId);
    if (lec && !masteredGuideSet.has(lessonId)) {
      const lessonMap = outcomesByLesson[lessonId] || {};
      const gate = checkLectureQualifiesForMastery(lec, lessonMap);
      if (!gate.qualifies) {
        if (!silent) {
          onNotify('请先完成本讲全部随堂小测并达到 80% 正确率（或重答错题通过）后再标记掌握！');
        }
        return false;
      }
    }
    try {
      await recordItemOutcome({
        itemId: lessonId,
        module: 'guide',
        chapterId: skill,
        isCorrect: true,
      });
      if (!silent) {
        onNotify(`✅ 已将 ${lessonId} 标记为已掌握！`);
      }
      return true;
    } catch {
      return false;
    }
  };

  const selectLecture = (lessonId: string) => {
    stopAllAudio();
    setActiveLessonId(lessonId);
    setCardIdx(0);
    setShowZhTranslation(false);
  };

  const switchCard = (nextIdx: number) => {
    if (!activeLecture) return;
    stopAllAudio();
    const clamped = Math.max(0, Math.min(activeLecture.cards.length - 1, nextIdx));
    setCardIdx(clamped);
    setShowZhTranslation(false);
  };

  const handleRetryCard = (targetGuideId?: string, targetCardIndex?: number) => {
    if (!activeLecture) return;
    const guideId = targetGuideId || activeCard?.guideId;
    if (!guideId) return;
    const key = `${activeLecture.lessonId}:${guideId}`;
    stopAllAudio();
    if (typeof targetCardIndex === 'number') {
      setCardIdx(targetCardIndex);
      setShowZhTranslation(false);
    }
    setRetryRoundByCard((prev) => ({ ...prev, [key]: (prev[key] ?? 0) + 1 }));
    setSelectedOptByCard((prev) => ({ ...prev, [key]: null }));
  };

  const handleSelectOption = async (optIndex: number) => {
    if (
      !activeLecture ||
      !activeCard?.quickCheck ||
      !shuffledQuickCheck ||
      selectedOpt !== null
    ) {
      return;
    }
    const isCorrect = optIndex === shuffledQuickCheck.correctIndex;
    setSelectedOptByCard((prev) => ({ ...prev, [activeCardKey]: optIndex }));

    const prevMap = outcomesByLesson[activeLecture.lessonId] || {};
    const prevMeta = prevMap[activeCard.guideId];
    const nextMeta: StrategyQuickCheckOutcome = prevMeta
      ? {
          firstAttemptOk: prevMeta.firstAttemptOk,
          passed: prevMeta.passed || isCorrect,
          attempts: prevMeta.attempts + 1,
        }
      : {
          firstAttemptOk: isCorrect,
          passed: isCorrect,
          attempts: 1,
        };
    const nextMap = { ...prevMap, [activeCard.guideId]: nextMeta };
    setOutcomesByLesson((all) => ({ ...all, [activeLecture.lessonId]: nextMap }));

    const gate = checkLectureQualifiesForMastery(activeLecture, nextMap);
    if (!gate.answeredAll) return;

    if (gate.qualifies) {
      try {
        await recordItemOutcome({
          itemId: activeLecture.lessonId,
          module: 'guide',
          chapterId: skill,
          isCorrect: true,
        });
      } catch {
        // Non-blocking progress write
      }
    } else if (!masteredGuideSet.has(activeLecture.lessonId)) {
      onNotify(
        `本讲首答正确率 ${gate.firstAttemptAccuracy}%（需 ≥ 80% 或重答错题全部通过后方可达标），请重答错题！`
      );
    }
  };

  if (allLectures.length === 0 || !activeLecture || !activeCard) {
    return (
      <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center text-xs text-slate-500">
        正在加载系统方法课...
      </div>
    );
  }

  const completedCount = allLectures.filter((l) => masteredGuideSet.has(l.lessonId)).length;
  const isActiveLessonMastered = masteredGuideSet.has(activeLecture.lessonId);
  const activeLessonOutcomes = outcomesByLesson[activeLecture.lessonId] || {};
  const activeMasteryGate = checkLectureQualifiesForMastery(activeLecture, activeLessonOutcomes);
  const unpassedCardEntry = activeLecture.cards
    .map((c, idx) => ({ card: c, idx }))
    .find(
      ({ card }) =>
        card.quickCheck &&
        activeLessonOutcomes[card.guideId] &&
        !activeLessonOutcomes[card.guideId].passed
    );
  const matchingDrillCount = drillCountByLesson.get(activeLecture.lessonId) || 0;
  const isListeningSurvival =
    skill === 'listening' && LISTENING_SURVIVAL_IDS.has(activeLecture.lessonId);
  const isSpeakingMotherTreeLesson =
    skill === 'speaking' && activeLecture.lessonId === 'L6.3';
  const nextLecture =
    activeLectureIdx < allLectures.length - 1 ? allLectures[activeLectureIdx + 1] : null;
  const meta = SKILL_DISPLAY_META[skill];

  return (
    <div
      data-ielts-strategy-course={skill}
      className="rounded-2xl border border-blue-500/25 bg-white dark:bg-slate-900 overflow-hidden shadow-2xs space-y-0"
    >
      {/* Course Header & 3-Tier Lecture Catalog */}
      <div className="p-4 sm:p-5 bg-blue-50/55 dark:bg-blue-950/20 border-b border-blue-500/15 space-y-3.5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>{meta.name}</span>
              </span>
              <span
                data-strategy-progress-badge="true"
                className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-mono font-bold"
              >
                已学 {completedCount} / {allLectures.length} 讲
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">{meta.subtitle}</p>
          </div>
        </div>

        {/* 3-Tier Grouped Lecture Pills */}
        <div className="space-y-2.5 text-xs">
          {tiers.map((tier) => (
            <div
              key={tier.label}
              data-strategy-tier={tier.tierIndex}
              className="space-y-1.5"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-extrabold text-blue-800 dark:text-blue-300">
                  {tier.label}（{tier.lectures.length} 讲）
                </span>
                {tier.badge && (
                  <span
                    data-strategy-tier-badge="true"
                    className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold"
                  >
                    ✓ {tier.badge}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {tier.lectures.map((lec) => {
                  const isActive = lec.lessonId === activeLecture.lessonId;
                  const done = masteredGuideSet.has(lec.lessonId);
                  const linkedDrills = drillCountByLesson.get(lec.lessonId) || 0;
                  return (
                    <Tooltip
                      key={lec.lessonId}
                      content={`${lec.lessonId} · ${lec.title}${linkedDrills > 0 ? `（含 ${linkedDrills} 道配套题）` : ''}`}
                      side="top"
                    >
                      <button
                        type="button"
                        data-strategy-lecture-btn={lec.lessonId}
                        onClick={() => selectLecture(lec.lessonId)}
                        className={`px-2.5 py-1.5 rounded-lg font-bold inline-flex items-center gap-1.5 transition max-w-[240px] ${
                          isActive
                            ? 'bg-blue-600 text-white shadow-2xs'
                            : done
                              ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/20'
                              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-blue-400'
                        }`}
                      >
                        {done && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                        <span className="font-mono text-[11px] shrink-0">{lec.lessonId}</span>
                        <span className="truncate">{getCompactLessonLabel(lec.title)}</span>
                      </button>
                    </Tooltip>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Active Lecture Card Player */}
      <div className="p-4 sm:p-6 space-y-4 animate-fade-up">
        {/* Active Lecture Title + Card Step Switcher */}
        <div className="space-y-2 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-full bg-blue-600/12 text-blue-700 dark:text-blue-300 font-mono font-extrabold">
                {activeLecture.lessonId}
              </span>
              <span
                data-strategy-card-progress="true"
                className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 font-mono font-bold text-slate-600 dark:text-slate-300"
              >
                {cardIdx + 1} / {activeLecture.cards.length}
              </span>
              <span className="text-slate-500 font-semibold">{activeCard.badge}</span>
              {isActiveLessonMastered && (
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold">
                  ✓ 本讲已掌握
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
                    data-strategy-card-tab={idx}
                    onClick={() => switchCard(idx)}
                    className={`px-2.5 py-1 rounded-lg font-mono font-bold transition ${
                      idx === cardIdx
                        ? 'bg-blue-600 text-white'
                        : checked
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : failed
                            ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {checked ? `✓ ${idx + 1}` : failed ? `✗ ${idx + 1}` : `卡 ${idx + 1}`}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            data-strategy-lesson-title="true"
            className="text-xs font-bold text-slate-500 dark:text-slate-400"
          >
            {activeLecture.title}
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

        {/* Visual Example with Colored Constituent Highlights + Anti-Spoiler Collapsed zhTranslation */}
        {activeCard.visualExample && (
          <div
            data-strategy-visual-example="true"
            className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/90 dark:border-slate-800 space-y-2.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-extrabold text-slate-500 inline-flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                <span>结构图解例句（点任意词可离线查词）</span>
              </span>
              <div className="flex items-center gap-1.5">
                {activeCard.visualExample.zhTranslation && (
                  <button
                    type="button"
                    data-strategy-zh-toggle="true"
                    onClick={() => setShowZhTranslation((v) => !v)}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-blue-500 font-bold inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 transition"
                  >
                    {showZhTranslation ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>隐藏中文译文</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        <span>查看中文译文</span>
                      </>
                    )}
                  </button>
                )}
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
            </div>

            <div className="font-serif text-base sm:text-lg leading-[2.1] text-slate-900 dark:text-slate-100">
              {renderHighlightedSentence(
                activeCard.visualExample.sentence,
                activeCard.visualExample.highlights || []
              )}
            </div>

            {showZhTranslation && activeCard.visualExample.zhTranslation && (
              <div
                data-strategy-zh-content="true"
                className="text-xs text-slate-600 dark:text-slate-300 pt-1.5 border-t border-slate-200/70 dark:border-slate-800 animate-fade-up"
              >
                🇨🇳 {activeCard.visualExample.zhTranslation}
              </div>
            )}
          </div>
        )}

        {/* Audio Compare Pair (if present in tutorGuide) */}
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

        {/* Strict Anti-Spoiler QuickCheck (shuffled with shared seed; why & correct highlight strictly hidden until clicked) */}
        {activeCard.quickCheck && shuffledQuickCheck && (
          <div
            data-strategy-quickcheck="true"
            className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 space-y-3 text-xs sm:text-sm"
          >
            <div className="font-extrabold text-slate-900 dark:text-white">
              ⚡ 随堂小测：{activeCard.quickCheck.question}
            </div>
            <div className="space-y-2">
              {shuffledQuickCheck.options.map((opt, idx) => {
                const answered = selectedOpt !== null;
                const isCorrect = idx === shuffledQuickCheck.correctIndex;
                const isChosen = idx === selectedOpt;
                let btnCls =
                  'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-blue-500 text-slate-800 dark:text-slate-100';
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
                    data-strategy-quickcheck-opt={idx}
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
                data-strategy-quickcheck-why="true"
                className={`p-3.5 rounded-xl text-xs leading-relaxed space-y-2 animate-fade-up ${
                  selectedOpt === shuffledQuickCheck.correctIndex
                    ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-900 dark:text-emerald-200'
                    : 'bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-200'
                }`}
              >
                <div>
                  <strong>
                    {selectedOpt === shuffledQuickCheck.correctIndex ? '✓ 回答正确：' : '💡 解析：'}
                  </strong>
                  {activeCard.quickCheck.why}
                </div>
                {selectedOpt !== shuffledQuickCheck.correctIndex && (
                  <div className="pt-1">
                    <button
                      type="button"
                      data-quickcheck-retry="true"
                      onClick={() => handleRetryCard()}
                      className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-extrabold"
                    >
                      🔄 重答本题
                    </button>
                  </div>
                )}
              </div>
            )}

            {activeMasteryGate.answeredAll && !isActiveLessonMastered && !activeMasteryGate.qualifies && unpassedCardEntry && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 flex flex-wrap items-center justify-between gap-2 text-xs text-rose-800 dark:text-rose-200">
                <span>本讲需首答 ≥ 80% 或错题全部重答通过后方可标记已掌握。</span>
                <button
                  type="button"
                  data-lecture-retry-wrong="true"
                  onClick={() =>
                    handleRetryCard(unpassedCardEntry.card.guideId, unpassedCardEntry.idx)
                  }
                  className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-extrabold"
                >
                  去重答错题（卡 {unpassedCardEntry.idx + 1}）→
                </button>
              </div>
            )}
          </div>
        )}

        {/* Collapsible Contextual Tutor Drawer (defaults collapsed & auto-resets on contextId change) */}
        <ContextualTutorDrawer
          scene="guide_card"
          contextId={activeCard.guideId}
          title={activeCard.headline}
          content={activeCard.explanation}
          exampleSentence={activeCard.visualExample?.sentence}
          staticGuide={activeCard.tutorGuide}
          onNotify={onNotify}
        />

        {/* Study-Practice Loop Footer */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            {matchingDrillCount > 0 && (
              <button
                type="button"
                data-strategy-jump-drills={activeLecture.lessonId}
                onClick={() => onJumpToLessonDrills(activeLecture.lessonId)}
                className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold inline-flex items-center gap-1.5 transition shadow-2xs"
              >
                <span>🎯 趁热练本讲配套题（{matchingDrillCount} 题）→</span>
              </button>
            )}

            {isListeningSurvival && onJumpToListeningDictation && (
              <button
                type="button"
                data-strategy-jump-dictation="true"
                onClick={onJumpToListeningDictation}
                className="px-3.5 py-2 rounded-xl bg-emerald-600/12 hover:bg-emerald-600/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 font-extrabold inline-flex items-center gap-1 transition"
              >
                <span>🎧 去练语境拼写听写 →</span>
              </button>
            )}

            {isSpeakingMotherTreeLesson && onJumpToSpeakingMotherTree && (
              <button
                type="button"
                data-strategy-jump-mother-tree="true"
                onClick={onJumpToSpeakingMotherTree}
                className="px-3.5 py-2 rounded-xl bg-emerald-600/12 hover:bg-emerald-600/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 font-extrabold inline-flex items-center gap-1 transition"
              >
                <span>🌳 去练 Part 2 母题串题树 →</span>
              </button>
            )}

            <button
              type="button"
              data-strategy-mark-mastered={activeLecture.lessonId}
              onClick={() => void markLessonMastered(activeLecture.lessonId)}
              className={`px-3 py-2 rounded-xl border font-bold inline-flex items-center gap-1 transition ${
                isActiveLessonMastered
                  ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  : 'border-slate-200 dark:border-slate-700 hover:border-emerald-500 text-slate-700 dark:text-slate-200'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{isActiveLessonMastered ? '已掌握本讲' : '标记本讲已掌握'}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              data-strategy-prev-card="true"
              disabled={cardIdx <= 0}
              onClick={() => switchCard(cardIdx - 1)}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 disabled:opacity-40 font-bold"
            >
              ← 上一卡
            </button>
            {cardIdx < activeLecture.cards.length - 1 ? (
              <button
                type="button"
                data-strategy-next-card="true"
                onClick={() => switchCard(cardIdx + 1)}
                className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold"
              >
                下一卡 →
              </button>
            ) : nextLecture ? (
              <button
                type="button"
                data-strategy-finish-and-next="true"
                onClick={() => {
                  void markLessonMastered(activeLecture.lessonId, true);
                  selectLecture(nextLecture.lessonId);
                }}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold inline-flex items-center gap-1"
              >
                <span>完成本讲 · 下一讲 ({nextLecture.lessonId})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                data-strategy-finish-last="true"
                onClick={() => void markLessonMastered(activeLecture.lessonId)}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold"
              >
                ✓ 完成最后一讲
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
