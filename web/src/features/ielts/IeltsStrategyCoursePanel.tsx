import React, { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  GitBranch,
  Headphones,
  HelpCircle,
  Lightbulb,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  Sparkles,
  Target,
  Volume2,
  X,
} from 'lucide-react';
import { ContextualTutorDrawer } from '../../components/ContextualTutorDrawer';
import {
  FluidGliderTrack,
  HydraulicCollapse,
  runScopedViewTransition,
} from '../../components/FluidMotion';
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
  /** Optional compact footer docked inside the left syllabus rail (e.g. Section 1 basics) */
  sidebarFooter?: React.ReactNode;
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
  subject: 'bg-[var(--brand-subtle)] text-[var(--ink-primary)] border-b-2 border-[var(--brand-text)]',
  verb: 'bg-[var(--status-success)]/12 text-[var(--ink-primary)] border-b-2 border-[var(--status-success)] font-semibold',
  object: 'bg-[var(--ai-accent)]/10 text-[var(--ink-primary)] border-b border-[var(--ai-accent)]',
  modifier: 'bg-[var(--surface-inset)] text-[var(--ink-secondary)]',
  signal: 'bg-[var(--status-danger)]/10 text-[var(--ink-primary)] border-b-2 border-[var(--status-danger)] font-medium',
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
): { sentenceNode: React.ReactNode; legendItems: Array<{ raw: string; label: string; role: string }> } {
  if (!highlights || highlights.length === 0) {
    return { sentenceNode: <LookupText text={sentence} />, legendItems: [] };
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
  const legendItems: Array<{ raw: string; label: string; role: string }> = [];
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
    if (sp.label) {
      legendItems.push({ raw: sp.raw, label: sp.label, role: sp.role });
    }
    nodes.push(
      <span key={`hl-${i}`} className={`inline px-1 py-0.5 rounded-[5px] ${cls}`}>
        <LookupText text={sp.raw} />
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
  return { sentenceNode: nodes, legendItems };
}

function getReadableSyllabusTitle(title: string): string {
  return title.replace(/^[L\d.]+\s*/, '').trim() || title;
}

export const IeltsStrategyCoursePanel: React.FC<IeltsStrategyCoursePanelProps> = ({
  skill,
  guides,
  drills,
  profile,
  initialLessonId,
  sessionSeed: externalSeed,
  sidebarFooter,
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
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileCatalogOpen, setMobileCatalogOpen] = useState(false);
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
        onNotify(`已将 ${lessonId} 标记为已掌握！`);
      }
      return true;
    } catch {
      return false;
    }
  };

  const selectLecture = (lessonId: string) => {
    if (lessonId === activeLecture?.lessonId) {
      setMobileCatalogOpen(false);
      return;
    }
    const nextIdx = allLectures.findIndex((l) => l.lessonId === lessonId);
    const dir = nextIdx >= activeLectureIdx ? 'slide-up' : 'slide-down';
    stopAllAudio();
    runScopedViewTransition('card', dir, () => {
      setActiveLessonId(lessonId);
      setCardIdx(0);
      setShowZhTranslation(false);
      setMobileCatalogOpen(false);
    });
  };

  const switchCard = (nextIdx: number) => {
    if (!activeLecture) return;
    const clamped = Math.max(0, Math.min(activeLecture.cards.length - 1, nextIdx));
    if (clamped === cardIdx) return;
    const dir = clamped >= cardIdx ? 'forward' : 'back';
    stopAllAudio();
    runScopedViewTransition('card', dir, () => {
      setCardIdx(clamped);
      setShowZhTranslation(false);
    });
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
      <div className="surface-card rounded-2xl p-8 text-center text-xs text-[var(--ink-muted)]">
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
  const parsedExample = activeCard.visualExample
    ? renderHighlightedSentence(
        activeCard.visualExample.sentence,
        activeCard.visualExample.highlights || []
      )
    : null;

  return (
    <div
      data-ielts-strategy-course={skill}
      className={`grid grid-cols-1 items-start md:transition-[grid-template-columns,gap] md:duration-[260ms] md:ease-[var(--ease-out)] ${
        sidebarCollapsed
          ? 'md:grid-cols-[0px_minmax(0,1fr)] gap-0'
          : 'md:grid-cols-[248px_minmax(0,1fr)] lg:grid-cols-[272px_minmax(0,1fr)] gap-3 md:gap-5'
      }`}
    >
      {/* Mobile Compact Chapter Trigger Bar (< md) */}
      <div className="md:hidden surface-card rounded-2xl px-4 py-3 mb-2">
        <button
          type="button"
          onClick={() => setMobileCatalogOpen((v) => !v)}
          className="w-full flex items-center justify-between gap-2 text-left"
        >
          <div className="min-w-0 flex items-center gap-2">
            <BookOpen
              className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0"
              aria-hidden="true"
            />
            <span className="font-mono text-xs font-semibold text-[var(--brand-text)] shrink-0">
              {activeLecture.lessonId}
            </span>
            <span
              className="text-sm font-semibold text-[var(--ink-primary)] truncate"
              title={activeLecture.title}
            >
              {getReadableSyllabusTitle(activeLecture.title)}
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0 text-xs text-[var(--ink-secondary)]">
            <span className="font-mono tabular-nums">
              {activeLectureIdx + 1}/{allLectures.length}
            </span>
            <ChevronDown
              className={`w-4 h-4 stroke-[1.75] transition-transform duration-200 ${
                mobileCatalogOpen ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </div>
        </button>
      </div>

      {/* Style A: Smoothly Collapsible Left Syllabus Rail (Progressive 272px <-> 0px on desktop, 0fr <-> 1fr on mobile) */}
      <div
        data-open={mobileCatalogOpen ? 'true' : 'false'}
        className={`max-md:grid max-md:transition-[grid-template-rows,opacity] max-md:duration-[240ms] max-md:ease-[var(--ease-out)] ${
          mobileCatalogOpen
            ? 'max-md:grid-rows-[1fr] max-md:opacity-100 max-md:mb-3'
            : 'max-md:grid-rows-[0fr] max-md:opacity-0 max-md:pointer-events-none'
        } md:min-w-0 md:overflow-hidden`}
      >
        <div className="max-md:overflow-hidden max-md:min-h-0">
          <aside
            aria-label={`${meta.name}章节目录`}
            aria-hidden={sidebarCollapsed ? 'true' : undefined}
            className={`surface-card rounded-2xl p-3.5 flex flex-col md:sticky md:top-4 md:max-h-[calc(100vh-7.5rem)] space-y-3 md:w-[248px] lg:w-[272px] md:transition-[opacity,transform] md:duration-[210ms] md:ease-[var(--ease-out)] ${
              sidebarCollapsed
                ? 'md:opacity-0 md:-translate-x-4 md:pointer-events-none'
                : 'md:opacity-100 md:translate-x-0'
            }`}
          >
        <div className="pb-2.5 border-b border-[var(--border-hairline)] shrink-0 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0 flex items-center gap-2">
              <BookOpen
                className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0"
                aria-hidden="true"
              />
              <span
                className="text-sm font-semibold text-[var(--ink-primary)] whitespace-nowrap truncate"
                title={meta.name}
              >
                {meta.name}
              </span>
            </div>
            <Tooltip content="收起目录专注阅读" side="top">
              <button
                type="button"
                aria-label="收起课程目录"
                onClick={() => setSidebarCollapsed(true)}
                className="hidden md:inline-flex p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-inset)] transition-colors shrink-0"
              >
                <PanelLeftClose className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              </button>
            </Tooltip>
          </div>
          <div className="flex items-center justify-between gap-2 text-xs">
            <span
              data-strategy-progress-badge="true"
              className="text-[var(--ink-muted)] font-mono font-medium tabular-nums"
            >
              已学 {completedCount} / {allLectures.length} 讲
            </span>
            <div className="flex-1 max-w-[110px] h-1 rounded-full bg-[var(--surface-inset)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--brand-primary)] transition-[width] duration-300 ease-[var(--ease-out)]"
                style={{
                  width: `${allLectures.length > 0 ? Math.round((completedCount / allLectures.length) * 100) : 0}%`,
                }}
              />
            </div>
          </div>
        </div>

        {/* Scrollable Vertical Chapter Outline — Clean Full Titles, Zero Pill-Wall Clutter */}
        <div className="space-y-4 overflow-y-auto pr-1 flex-1 min-h-0">
          {tiers.map((tier) => (
            <div
              key={tier.label}
              data-strategy-tier={tier.tierIndex}
              className="space-y-1.5"
            >
              <div className="px-2 flex flex-wrap items-center justify-between gap-1.5">
                <span className="text-xs font-semibold text-[var(--ink-muted)]">
                  {tier.label}
                </span>
                {tier.badge && (
                  <span
                    data-strategy-tier-badge="true"
                    className="px-1.5 py-0.5 rounded bg-[var(--surface-inset)] text-[var(--status-success)] text-xs font-medium inline-flex items-center gap-1"
                  >
                    <Check className="w-3 h-3 stroke-[1.75] shrink-0" aria-hidden="true" />
                    <span>可免修</span>
                  </span>
                )}
              </div>

              <div className="space-y-0.5">
                {tier.lectures.map((lec) => {
                  const isActive = lec.lessonId === activeLecture.lessonId;
                  const done = masteredGuideSet.has(lec.lessonId);
                  const linkedDrills = drillCountByLesson.get(lec.lessonId) || 0;
                  const readableTitle = getReadableSyllabusTitle(lec.title);
                  return (
                    <button
                      key={lec.lessonId}
                      type="button"
                      data-strategy-lecture-btn={lec.lessonId}
                      onClick={() => selectLecture(lec.lessonId)}
                      title={`${lec.lessonId} · ${lec.title}${linkedDrills > 0 ? `（含 ${linkedDrills} 道配套题）` : ''}`}
                      className={`w-full px-2.5 py-2 rounded-[10px] text-left flex items-start gap-2.5 transition-colors active:scale-[0.99] ${
                        isActive
                          ? 'bg-[var(--brand-subtle)] text-[var(--brand-text)] font-semibold'
                          : done
                            ? 'text-[var(--ink-primary)] hover:bg-[var(--surface-inset)]'
                            : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-inset)]/70'
                      }`}
                    >
                      <span className="mt-0.5 w-10 shrink-0 font-mono text-xs tabular-nums inline-flex items-center gap-1">
                        {done ? (
                          <CheckCircle2
                            className="w-3.5 h-3.5 stroke-[1.75] text-[var(--status-success)] shrink-0"
                            aria-hidden="true"
                          />
                        ) : null}
                        <span>{lec.lessonId}</span>
                      </span>
                      <span
                        className="text-[13.5px] leading-snug line-clamp-2 flex-1 min-w-0"
                        title={lec.title}
                      >
                        {readableTitle}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {sidebarFooter && <div className="shrink-0">{sidebarFooter}</div>}
          </aside>
        </div>
      </div>

      {/* Right Primary Monograph Stage: Strong Typographic Hierarchy, Fits Quiz Above Fold */}
      <div
        data-vt-target="card"
        className={`w-full min-w-0 surface-card rounded-2xl p-6 sm:p-8 space-y-6 transition-[max-width] duration-[260ms] ease-[var(--ease-out)] ${
          sidebarCollapsed ? 'max-w-3xl mx-auto' : ''
        }`}
      >
        {/* Compact Stage Eyebrow & Gliding Card Step Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border-hairline)]">
          <div className="flex flex-wrap items-center gap-2 min-w-0 text-xs">
            {sidebarCollapsed && (
              <button
                type="button"
                onClick={() => setSidebarCollapsed(false)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-inset)] hover:border-[var(--border-strong)] text-[var(--ink-primary)] font-medium transition-colors"
              >
                <PanelLeftOpen className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>展开目录</span>
              </button>
            )}
            <span className="px-2.5 py-1 rounded-md bg-[var(--brand-subtle)] text-[var(--brand-text)] font-mono font-semibold">
              {activeLecture.lessonId}
            </span>
            <span
              data-strategy-card-progress="true"
              className="px-2 py-1 rounded-md bg-[var(--surface-inset)] font-mono font-medium text-[var(--ink-secondary)] tabular-nums"
            >
              {cardIdx + 1} / {activeLecture.cards.length}
            </span>
            <span
              data-strategy-lesson-title="true"
              className="text-sm font-medium text-[var(--ink-secondary)] truncate max-w-[340px]"
              title={activeLecture.title}
            >
              {getReadableSyllabusTitle(activeLecture.title)}
            </span>
            {isActiveLessonMastered && (
              <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--status-success)] font-medium inline-flex items-center gap-1">
                <Check className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>已掌握</span>
              </span>
            )}
          </div>

          <FluidGliderTrack
            activeKey={cardIdx}
            variant="pill"
            className="inline-flex items-center gap-1 rounded-xl bg-[var(--surface-inset)] p-1 text-xs"
          >
            {activeLecture.cards.map((c, idx) => {
              const outcome = activeLessonOutcomes[c.guideId];
              const checked = Boolean(outcome?.passed);
              const failed = Boolean(outcome && !outcome.passed);
              const active = idx === cardIdx;
              return (
                <button
                  key={c.guideId}
                  type="button"
                  data-strategy-card-tab={idx}
                  data-fluid-active={active ? 'true' : undefined}
                  onClick={() => switchCard(idx)}
                  className={`relative z-10 px-2.5 py-1 rounded-lg font-mono font-medium inline-flex items-center gap-1 transition-colors active:scale-[0.98] ${
                    active
                      ? 'text-[var(--brand-text)] font-semibold'
                      : checked
                        ? 'text-[var(--status-success)]'
                        : failed
                          ? 'text-[var(--status-danger)]'
                          : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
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
          </FluidGliderTrack>
        </div>

        {/* Active Card Content (animated cleanly via scoped ViewTransition on data-vt-target="card") */}
        <div className="space-y-6">
          {/* Focal Headline (22px-24px Bold) & Spacious 16px Explanation */}
          <div className="space-y-3">
            <h3 className="text-[21px] sm:text-[24px] font-bold tracking-tight text-[var(--ink-primary)] leading-[1.36]">
              <LookupText text={activeCard.headline} />
            </h3>
            <p className="text-[15.5px] sm:text-[16px] text-[var(--ink-secondary)] whitespace-pre-line leading-[1.8]">
              <LookupText text={activeCard.explanation} />
            </p>
          </div>

          {/* Unbroken 19px Editorial Serif Example + Clean Footnote Legend + Hydraulic Translation */}
          {activeCard.visualExample && parsedExample && (
            <div
              data-strategy-visual-example="true"
              className="border-l-2 border-[var(--brand-text)] pl-4 sm:pl-5 py-1 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-medium text-[var(--ink-muted)] inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>结构图解例句 · 点任意词可离线查词</span>
                </span>
                <div className="flex items-center gap-2">
                  {activeCard.visualExample.zhTranslation && (
                    <button
                      type="button"
                      data-strategy-zh-toggle="true"
                      onClick={() => setShowZhTranslation((v) => !v)}
                      className="btn-editorial-secondary px-2.5 py-1 rounded-[10px] font-medium inline-flex items-center gap-1.5"
                    >
                      {showZhTranslation ? (
                        <>
                          <EyeOff className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                          <span>隐藏译文</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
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
                    className="btn-editorial-secondary px-2.5 py-1 rounded-[10px] font-medium inline-flex items-center gap-1.5"
                  >
                    <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>朗读例句</span>
                  </button>
                </div>
              </div>

              <div className="font-editorial-serif text-[18.5px] sm:text-[20px] leading-[1.8] text-[var(--ink-primary)]">
                {parsedExample.sentenceNode}
              </div>

              {parsedExample.legendItems.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-0.5">
                  {parsedExample.legendItems.map((item, idx) => (
                    <span
                      key={`${item.raw}_${idx}`}
                      className="inline-flex items-baseline gap-1.5 px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-xs"
                    >
                      <span className="font-editorial-serif font-semibold text-[13.5px] text-[var(--ink-primary)]">
                        {item.raw}
                      </span>
                      <span className="text-[var(--ink-secondary)]">{item.label}</span>
                    </span>
                  ))}
                </div>
              )}

              <HydraulicCollapse
                key={activeCard.guideId}
                open={Boolean(showZhTranslation && activeCard.visualExample.zhTranslation)}
              >
                <div
                  data-strategy-zh-content="true"
                  className="text-[14.5px] leading-relaxed text-[var(--ink-secondary)] pt-2 border-t border-[var(--border-hairline)]"
                >
                  {activeCard.visualExample.zhTranslation}
                </div>
              </HydraulicCollapse>
            </div>
          )}

          {/* Audio Compare Pair */}
          {activeCard.tutorGuide?.audioCompare && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
              <button
                type="button"
                onClick={() =>
                  playPronunciation({
                    text: activeCard.tutorGuide!.audioCompare!.sayLeft,
                    rate: activeCard.tutorGuide!.audioCompare!.speedLeft ?? 0.85,
                    accent: 'en-GB',
                  })
                }
                className="border border-[var(--border-hairline)] border-l-2 border-l-[var(--border-strong)] px-4 py-3 rounded-[10px] hover:bg-[var(--surface-inset)]/70 text-left space-y-1 transition active:scale-[0.99]"
              >
                <div className="flex items-center justify-between text-xs font-medium text-[var(--ink-secondary)]">
                  <span>{activeCard.tutorGuide.audioCompare.labelLeft}</span>
                  <Volume2 className="w-3.5 h-3.5 stroke-[1.75] shrink-0" aria-hidden="true" />
                </div>
                <div className="font-editorial-serif text-[17.5px] sm:text-[18.5px] leading-[1.65] text-[var(--ink-primary)]">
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
                className="border border-[var(--border-hairline)] border-l-2 border-l-[var(--status-success)]/70 px-4 py-3 rounded-[10px] hover:bg-[var(--surface-inset)]/70 text-left space-y-1 transition active:scale-[0.99]"
              >
                <div className="flex items-center justify-between text-xs font-medium text-[var(--status-success)]">
                  <span>{activeCard.tutorGuide.audioCompare.labelRight}</span>
                  <Volume2 className="w-3.5 h-3.5 stroke-[1.75] shrink-0" aria-hidden="true" />
                </div>
                <div className="font-editorial-serif text-[17.5px] sm:text-[18.5px] leading-[1.65] text-[var(--ink-primary)]">
                  {activeCard.tutorGuide.audioCompare.sayRight}
                </div>
              </button>
            </div>
          )}

          {/* Strict Anti-Spoiler QuickCheck (Fits comfortably above fold on desktop!) */}
          {activeCard.quickCheck && shuffledQuickCheck && (
            <div
              data-strategy-quickcheck="true"
              className="border-t border-[var(--border-hairline)] pt-5 space-y-3.5"
            >
              <div className="text-[16px] sm:text-[17px] font-semibold text-[var(--ink-primary)] leading-snug inline-flex items-start gap-2">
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
                        'border-[var(--status-success)] bg-[var(--status-success)]/[0.06] text-[var(--ink-primary)] font-medium';
                      keycapCls = 'bg-[var(--status-success)]/15 text-[var(--status-success)]';
                    } else if (isChosen) {
                      btnCls =
                        'border-[var(--status-danger)] bg-[var(--status-danger)]/[0.06] text-[var(--ink-primary)] font-medium';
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
                      data-strategy-quickcheck-opt={idx}
                      disabled={answered}
                      onClick={() => void handleSelectOption(idx)}
                      className={`min-h-[48px] w-full px-4 py-3 rounded-[10px] border text-left text-[15.5px] sm:text-[16px] leading-[1.6] font-editorial-serif flex items-center gap-3 transition active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] ${btnCls}`}
                    >
                      <span
                        className={`w-6 h-6 inline-flex items-center justify-center rounded-md font-sans font-mono text-xs font-medium shrink-0 ${keycapCls}`}
                      >
                        {String.fromCharCode(65 + idx)}
                        <span className="sr-only">. </span>
                      </span>
                      <span className="min-w-0 flex-1">{opt}</span>
                    </button>
                  );
                })}
              </div>

              <HydraulicCollapse key={`qc_${activeCard.guideId}`} open={selectedOpt !== null}>
                {selectedOpt !== null && (
                  <div
                    data-strategy-quickcheck-why="true"
                    className={`border-l-2 pl-4 py-1 text-[14.5px] leading-relaxed space-y-2 ${
                      selectedOpt === shuffledQuickCheck.correctIndex
                        ? 'border-[var(--status-success)]/60'
                        : 'border-[var(--status-warning)]/60'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold">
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
                      <div className="pt-1">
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
              </HydraulicCollapse>

              {activeMasteryGate.answeredAll && !isActiveLessonMastered && !activeMasteryGate.qualifies && unpassedCardEntry && (
                <div className="border-l-2 border-[var(--status-danger)] pl-4 py-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--status-danger)]">
                  <span>本讲需首答 ≥ 80% 或错题全部重答通过后方可标记已掌握。</span>
                  <button
                    type="button"
                    data-lecture-retry-wrong="true"
                    onClick={() =>
                      handleRetryCard(unpassedCardEntry.card.guideId, unpassedCardEntry.idx)
                    }
                    className="min-h-[36px] px-3 py-1.5 rounded-[10px] bg-[var(--status-danger)] text-white font-medium inline-flex items-center gap-1.5"
                  >
                    <span>去重答错题（卡 {unpassedCardEntry.idx + 1}）</span>
                    <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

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
        <div className="pt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            {matchingDrillCount > 0 && (
              <button
                type="button"
                data-strategy-jump-drills={activeLecture.lessonId}
                onClick={() => onJumpToLessonDrills(activeLecture.lessonId)}
                className="min-h-[44px] px-4 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium inline-flex items-center gap-1.5 transition active:scale-[0.99]"
              >
                <Target className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                <span>趁热练本讲配套题（{matchingDrillCount} 题）</span>
                <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              </button>
            )}

            {isListeningSurvival && onJumpToListeningDictation && (
              <button
                type="button"
                data-strategy-jump-dictation="true"
                onClick={onJumpToListeningDictation}
                className="btn-editorial-secondary min-h-[44px] px-3.5 py-2 rounded-[10px] font-medium inline-flex items-center gap-1.5"
              >
                <Headphones className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>去练语境拼写听写</span>
                <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              </button>
            )}

            {isSpeakingMotherTreeLesson && onJumpToSpeakingMotherTree && (
              <button
                type="button"
                data-strategy-jump-mother-tree="true"
                onClick={onJumpToSpeakingMotherTree}
                className="btn-editorial-secondary min-h-[44px] px-3.5 py-2 rounded-[10px] font-medium inline-flex items-center gap-1.5"
              >
                <GitBranch className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>去练 Part 2 母题串题树</span>
                <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              </button>
            )}

            <button
              type="button"
              data-strategy-mark-mastered={activeLecture.lessonId}
              onClick={() => void markLessonMastered(activeLecture.lessonId)}
              className={`min-h-[44px] px-3.5 py-2 rounded-[10px] font-medium inline-flex items-center gap-1.5 transition ${
                isActiveLessonMastered
                  ? 'bg-[var(--surface-inset)] text-[var(--status-success)]'
                  : 'btn-editorial-secondary'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>{isActiveLessonMastered ? '已掌握本讲' : '标记本讲已掌握'}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              data-strategy-prev-card="true"
              disabled={cardIdx <= 0}
              onClick={() => switchCard(cardIdx - 1)}
              className="btn-editorial-secondary min-h-[44px] px-3.5 py-2 rounded-[10px] font-medium inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>上一卡</span>
            </button>
            {cardIdx < activeLecture.cards.length - 1 ? (
              <button
                type="button"
                data-strategy-next-card="true"
                onClick={() => switchCard(cardIdx + 1)}
                className="min-h-[44px] px-4 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium inline-flex items-center gap-1.5 transition active:scale-[0.99]"
              >
                <span>下一卡</span>
                <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              </button>
            ) : nextLecture ? (
              <button
                type="button"
                data-strategy-finish-and-next="true"
                onClick={() => {
                  void markLessonMastered(activeLecture.lessonId, true);
                  selectLecture(nextLecture.lessonId);
                }}
                className="min-h-[44px] px-4 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium inline-flex items-center gap-1.5 transition active:scale-[0.99]"
              >
                <span>完成本讲 · 下一讲 ({nextLecture.lessonId})</span>
                <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                data-strategy-finish-last="true"
                onClick={() => void markLessonMastered(activeLecture.lessonId)}
                className="min-h-[44px] px-4 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium inline-flex items-center gap-1.5 transition active:scale-[0.99]"
              >
                <Check className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                <span>完成最后一讲</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
