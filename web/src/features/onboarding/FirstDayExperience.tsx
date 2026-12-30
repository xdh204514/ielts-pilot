import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  ChevronDown,
  CircleUserRound,
  Clock,
  Cloud,
  Compass,
  Layers,
  ListChecks,
  Sparkles,
  Target,
  Volume2,
  X,
} from 'lucide-react';
import { lazyWithRetry } from '../../app/lazyWithRetry';
import {
  addOrGetFsrsCard,
  applyCatExemptionsToAtoms,
  db,
  hydrateProfileV9Defaults,
  inferBaseCefrFromLegacyProfile,
  loadV8CatPlacement,
  nextMonotonicTimestamp,
  recordPracticeActivity,
  recordVocabScreening,
  undoVocabScreeningKnown,
} from '../../db/db';
import { playPronunciation } from '../../engine/audioEngine';
import {
  getEndOfTomorrowTimestamp,
  POST_ONBOARDING_SESSION_KEY,
  resolveEffectiveOnboardingStage,
} from '../../engine/firstDayFlow';
import { buildDailyReminderIcs, shareOrDownloadIcs } from '../../engine/icsReminder';
import {
  playKeyClick,
  playMilestoneChord,
  playSuccessDing,
} from '../../engine/soundEffects';
import {
  buildDualAxisProfilePatch,
  DEFAULT_TRACK_TARGET_SCORES,
  getTrackDescriptor,
  TRACK_TARGET_SCORE_OPTIONS,
} from '../../tracks/registry';
import type {
  CefrLevelNum,
  EstimatedBandV7,
  PlacementQuestion,
} from '../../types/curriculum';
import type {
  BaseCefrLevel,
  BenchmarkTrackId,
  ReadingVocabItem,
  UserProfileRecord,
} from '../../types/pack';
import type { CatProfileV8, DailyMinutesV8, V8Manifest } from '../../types/v8';
import { FsrsCurveSvg } from '../settings/FsrsCurveSvg';
import { FirstDayPlacementCard } from './FirstDayPlacementCard';

const QuickCloudAuthSheet = lazyWithRetry(() =>
  import('../../components/QuickCloudAuthSheet').then((m) => ({
    default: m.QuickCloudAuthSheet,
  }))
);

interface FirstDayExperienceProps {
  profile: UserProfileRecord;
  manifest: V8Manifest;
  onFinishedOnboarding: () => Promise<void>;
  onNotify: (msg: string) => void;
}

const ONBOARDING_TRACK_ORDER: ReadonlyArray<BenchmarkTrackId> = [
  'ielts',
  'cet4',
  'cet6',
  'general',
];

interface SelfStartOption {
  baseCefr: Exclude<BaseCefrLevel, 'Pre-A2'>;
  level: CefrLevelNum;
  score: number;
  estimatedBand: EstimatedBandV7;
  label: string;
  desc: string;
}

const SELF_START_OPTIONS: ReadonlyArray<SelfStartOption> = [
  {
    baseCefr: 'A2',
    level: 1,
    score: 35,
    estimatedBand: '4.0',
    label: '零基础恢复',
    desc: '从高频核心词与基础句型稳步起步',
  },
  {
    baseCefr: 'B1',
    level: 2,
    score: 55,
    estimatedBand: '4.5-5.0',
    label: '四级相当基础',
    desc: '免修初级词法，聚焦核心词伙与长句拆解',
  },
  {
    baseCefr: 'B2',
    level: 3,
    score: 75,
    estimatedBand: '5.5-6.5',
    label: '六级或雅思 6.0 基础',
    desc: '自动免修中低阶基础项，直入中高阶实战',
  },
  {
    baseCefr: 'C1',
    level: 4,
    score: 90,
    estimatedBand: '7.0+',
    label: '高阶流利进阶',
    desc: '大幅免修基础诊所，聚焦深度阅读与高分输出',
  },
];

function stripOnboardingJargon(text: string): string {
  return text.replace(/\bCEFR\s*/gi, '').trim();
}

/**
 * V9 4-Step Streamlined First-Day Flow (§4.1):
 *   1. 15s Track & Focus Rhythm Selector + native <details> optional fine-tuning
 *   2. 3m Adaptive CAT Placement vs 5s 4-tier Plain-Language Self-Start
 *   3. 60s Zero-Spoiler 10-Word Quick Screener with "+1" Review Deck feedback
 *   4. Zero-Jargon 3-Step Daily Loop Anchor + optional QuickCloudAuthSheet & .ics reminder
 */
export const FirstDayExperience: React.FC<FirstDayExperienceProps> = ({
  profile,
  manifest,
  onFinishedOnboarding,
  onNotify,
}) => {
  const stage = resolveEffectiveOnboardingStage(profile);
  const hydrated = hydrateProfileV9Defaults(profile);

  const [activeTrackId, setActiveTrackId] = useState<BenchmarkTrackId>(
    hydrated.activeTrackId || (profile.pureEnglishMode ? 'general' : 'ielts')
  );
  const [targetScoreLabel, setTargetScoreLabel] = useState<string>(
    hydrated.enrolledTracks?.[hydrated.activeTrackId || 'ielts']?.targetScoreLabel ||
      DEFAULT_TRACK_TARGET_SCORES[hydrated.activeTrackId || 'ielts']
  );
  const [dailyMinutes, setDailyMinutes] = useState<DailyMinutesV8>(
    profile.dailyMinutes || 30
  );
  const [examDate, setExamDate] = useState(
    hydrated.enrolledTracks?.[hydrated.activeTrackId || 'ielts']?.examDate ||
      profile.examDate ||
      ''
  );
  const [reminderTime, setReminderTime] = useState(
    profile.reminderTime || '20:00'
  );
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [showQuickAuth, setShowQuickAuth] = useState(false);

  // Step 2 dual-channel state
  const [showCatRunner, setShowCatRunner] = useState(false);
  const [catBank, setCatBank] = useState<PlacementQuestion[]>([]);
  const [startingCat, setStartingCat] = useState(false);
  const catHostRef = useRef<HTMLDivElement | null>(null);
  const catAutoTriggeredRef = useRef(false);

  const activeTrack = getTrackDescriptor(activeTrackId);
  const pureEnglishMode = activeTrackId === 'general';

  const handleSelectTrack = (nextTrack: BenchmarkTrackId) => {
    setActiveTrackId(nextTrack);
    const existingScore = hydrated.enrolledTracks?.[nextTrack]?.targetScoreLabel;
    setTargetScoreLabel(existingScore || DEFAULT_TRACK_TARGET_SCORES[nextTrack]);
  };

  useEffect(() => {
    if (!showGuideModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGuideModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showGuideModal]);

  useEffect(() => {
    if (stage !== 'placement') {
      setShowCatRunner(false);
      catAutoTriggeredRef.current = false;
    }
  }, [stage]);

  useEffect(() => {
    if (!showCatRunner || catAutoTriggeredRef.current) return;
    const container = catHostRef.current;
    if (!container) return;
    const buttons = container.querySelectorAll('button');
    const startBtn = buttons[1];
    if (startBtn && !startBtn.disabled && startBtn.textContent?.includes('开始')) {
      catAutoTriggeredRef.current = true;
      startBtn.click();
    }
  }, [catBank, showCatRunner]);

  // Step 3 mini-screener state (10 words)
  const [sampleWords, setSampleWords] = useState<ReadingVocabItem[]>([]);
  const [wordIdx, setWordIdx] = useState(0);
  const [knownCnt, setKnownCnt] = useState(0);
  const [forgotCnt, setForgotCnt] = useState(0);
  const [flashPrev, setFlashPrev] = useState<ReadingVocabItem | null>(null);
  const [plusOneVisible, setPlusOneVisible] = useState(false);
  const [plusOneSeq, setPlusOneSeq] = useState(0);
  const plusOneTimerRef = useRef<number | null>(null);
  const [tomorrowDueCount, setTomorrowDueCount] = useState(4);

  const firstDayVocabTier: 'rehab' | 'core' =
    (profile.catProfile?.dimLevels.vocab ?? 0) >= 3 ? 'core' : 'rehab';

  useEffect(() => {
    return () => {
      if (plusOneTimerRef.current !== null) {
        window.clearTimeout(plusOneTimerRef.current);
      }
    };
  }, []);

  const triggerReviewPlusOneBadge = () => {
    if (plusOneTimerRef.current !== null) {
      window.clearTimeout(plusOneTimerRef.current);
    }
    setPlusOneSeq((n) => n + 1);
    setPlusOneVisible(true);
    if (typeof window !== 'undefined') {
      plusOneTimerRef.current = window.setTimeout(() => {
        setPlusOneVisible(false);
        plusOneTimerRef.current = null;
      }, 1_400);
    }
  };

  useEffect(() => {
    if (stage !== 'first_try' || profile.firstDayTrialDone) return;
    let alive = true;
    const loadSampleWords = async () => {
      let rows: ReadingVocabItem[] = [];
      if (firstDayVocabTier === 'core') {
        const chapters = await db.chapterMeta
          .where('tier')
          .equals('reading_vocab')
          .toArray();
        const firstCoreChapter = chapters
          .filter((c) => c.ladderTier === 'core')
          .sort((a, b) =>
            a.title.localeCompare(b.title, 'en', { numeric: true })
          )[0];
        if (firstCoreChapter) {
          rows = await db.readingVocabItems
            .where('chapterId')
            .equals(firstCoreChapter.chapterId)
            .limit(10)
            .toArray();
        }
        if (rows.length === 0) {
          rows = await db.readingVocabItems
            .filter((item) => item.ladderTier === 'core')
            .limit(10)
            .toArray();
        }
      }
      if (rows.length === 0) {
        rows = await db.readingVocabItems
          .where('chapterId')
          .equals('rv_ngsl_a2_01')
          .limit(10)
          .toArray();
      }
      if (alive) setSampleWords(rows);
    };
    void loadSampleWords();
    return () => {
      alive = false;
    };
  }, [firstDayVocabTier, profile.firstDayTrialDone, stage]);

  useEffect(() => {
    if (stage !== 'first_try' || !profile.firstDayTrialDone) return;
    void db.fsrsCards
      .where('due')
      .belowOrEqual(getEndOfTomorrowTimestamp())
      .count()
      .then((cnt) => setTomorrowDueCount(Math.max(1, cnt)));
  }, [profile.firstDayTrialDone, stage]);

  const markCurrentSessionCounted = () => {
    try {
      sessionStorage.setItem(POST_ONBOARDING_SESSION_KEY, '1');
    } catch {
      // Ignore unavailable sessionStorage
    }
  };

  const handleSkipAll = async () => {
    markCurrentSessionCounted();
    const dualPatch = buildDualAxisProfilePatch({
      current: profile,
      activeTrackId,
      targetScoreLabel,
      examDate,
    });
    await db.profile.update('singleton', {
      ...dualPatch,
      dailyMinutes,
      reminderTime,
      onboardingStage: 'done',
      onboardingDone: true,
      postOnboardingOpens: 0,
      firstDayCompletedAt: profile.firstDayCompletedAt || Date.now(),
    });
    await onFinishedOnboarding();
  };

  const handleConfirmWelcome = async () => {
    playKeyClick();
    const dualPatch = buildDualAxisProfilePatch({
      current: profile,
      activeTrackId,
      targetScoreLabel,
      examDate,
    });
    await db.profile.update('singleton', {
      ...dualPatch,
      dailyMinutes,
      reminderTime,
      onboardingStage: 'placement',
    });
  };

  const handleStartAdaptiveCat = async () => {
    playKeyClick();
    if (catBank.length === 0) {
      setStartingCat(true);
      try {
        const pack = await loadV8CatPlacement();
        setCatBank(pack.questions);
      } catch {
        // Fallback to FirstDayPlacementCard internal loader
      } finally {
        setStartingCat(false);
      }
    }
    catAutoTriggeredRef.current = false;
    setShowCatRunner(true);
  };

  const handleSelectSelfStart = async (opt: SelfStartOption) => {
    playSuccessDing();
    const dimLevels = {
      vocab: opt.level,
      grammar: opt.level,
      listening: opt.level,
      logic: opt.level,
    };
    const exempted = await applyCatExemptionsToAtoms(
      dimLevels,
      manifest.clinicAtomRegistry
    );
    const nextCat: CatProfileV8 = {
      assessedAt: Date.now(),
      mode: 'direct_start',
      dimLevels,
      dimScores: {
        vocab: opt.score,
        grammar: opt.score,
        listening: opt.score,
        logic: opt.score,
      },
      estimatedBand: opt.estimatedBand,
      weakestDimension: 'vocab',
      exemptedAtomIds: exempted,
      untestedDimensions: [],
    };
    await db.profile.update('singleton', {
      catProfile: nextCat,
      baseCefr: opt.baseCefr,
      onboardingStage: 'first_try',
      updatedAt: nextMonotonicTimestamp(profile.updatedAt),
    });
  };

  const handleApplyPlacement = async (catProfile: CatProfileV8) => {
    const exempted = await applyCatExemptionsToAtoms(
      catProfile.dimLevels,
      manifest.clinicAtomRegistry
    );
    const nextCat = { ...catProfile, exemptedAtomIds: exempted };
    const nextBaseCefr = inferBaseCefrFromLegacyProfile({
      ...profile,
      baseCefr: undefined,
      activeTrackId,
      pureEnglishMode,
      catProfile: nextCat,
    });
    await db.profile.update('singleton', {
      catProfile: nextCat,
      baseCefr: nextBaseCefr,
      onboardingStage: 'first_try',
      updatedAt: nextMonotonicTimestamp(profile.updatedAt),
    });
  };

  const handleScreenDecision = async (decision: 'known' | 'forgot') => {
    const cur = sampleWords[wordIdx];
    if (!cur) return;
    playKeyClick();
    await recordVocabScreening(cur.itemId, firstDayVocabTier, decision);
    if (decision === 'known') {
      setKnownCnt((c) => c + 1);
      setFlashPrev(cur);
    } else {
      setForgotCnt((c) => c + 1);
      setFlashPrev(null);
      triggerReviewPlusOneBadge();
      await addOrGetFsrsCard({
        itemId: cur.itemId,
        source: '首日 10 词筛选',
        cardType: 'vocab',
        snapshot: {
          word: cur.word,
          cardKind: 'reading_synonym',
          prompt: cur.word,
          answers: [cur.zh],
          zhHint: cur.zh,
          phonetic: cur.phonetic,
          pos: cur.pos,
          contextSentence: cur.exampleEn || undefined,
          detail: cur.exampleZh || `${cur.pos} ${cur.zh}`,
        },
      });
    }

    if (wordIdx + 1 >= sampleWords.length) {
      playMilestoneChord();
      await recordPracticeActivity({
        field: 'reviewsCount',
        delta: sampleWords.length,
      });
      await db.profile.update('singleton', { firstDayTrialDone: true });
    } else {
      setWordIdx((i) => i + 1);
    }
  };

  const handleUndoFlashPrev = async () => {
    if (!flashPrev) return;
    await undoVocabScreeningKnown(flashPrev.itemId, firstDayVocabTier);
    await addOrGetFsrsCard({
      itemId: flashPrev.itemId,
      source: '首日 10 词筛选（撤回加入）',
      cardType: 'vocab',
      snapshot: {
        word: flashPrev.word,
        cardKind: 'reading_synonym',
        prompt: flashPrev.word,
        answers: [flashPrev.zh],
        zhHint: flashPrev.zh,
        phonetic: flashPrev.phonetic,
        pos: flashPrev.pos,
        contextSentence: flashPrev.exampleEn || undefined,
        detail: flashPrev.exampleZh || `${flashPrev.pos} ${flashPrev.zh}`,
      },
    });
    setKnownCnt((c) => Math.max(0, c - 1));
    setForgotCnt((c) => c + 1);
    setFlashPrev(null);
    triggerReviewPlusOneBadge();
    onNotify(`已撤回「${flashPrev.word}」并加入复习库`);
  };

  const handleEnterToday = async () => {
    playMilestoneChord();
    markCurrentSessionCounted();
    await db.profile.update('singleton', {
      onboardingStage: 'done',
      onboardingDone: true,
      postOnboardingOpens: 0,
      firstDayCompletedAt: Date.now(),
      reminderTime,
      dailyMinutes,
    });
    await onFinishedOnboarding();
  };

  const handleAddCalendar = async () => {
    const rawOrigin =
      typeof window !== 'undefined' && window.location.origin.startsWith('http')
        ? `${window.location.origin}${window.location.pathname}`
        : undefined;
    const ics = buildDailyReminderIcs({
      reminderTime,
      dailyMinutes: dailyMinutes === 90 ? 60 : dailyMinutes,
      trackId: activeTrackId,
      siteUrl: rawOrigin,
      nextLessonId: '今日整块计划',
    });
    const mode = await shareOrDownloadIcs(ics, undefined, activeTrackId);
    onNotify(
      mode === 'shared'
        ? `已分享每日 ${reminderTime} 学习日历提醒`
        : `已下载 .ics 日历提醒文件`
    );
  };

  const currentWord = sampleWords[wordIdx] || null;
  const orderedTracks = ONBOARDING_TRACK_ORDER.map((id) =>
    getTrackDescriptor(id)
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-8 px-4 flex flex-col items-center justify-center">
      <div className="w-full max-w-2xl space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 font-extrabold text-base">
            <Compass className="w-5 h-5 text-blue-600 shrink-0" />
            <span>English Pilot · 领航英语</span>
          </div>
          <button
            type="button"
            onClick={() => void handleSkipAll()}
            className="text-xs text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 underline transition"
          >
            跳过引导
          </button>
        </div>

        {/* Step 1: 15s Direction & Rhythm Selector */}
        {stage === 'welcome' && (
          <div className="rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6 shadow-xs animate-fade-up">
            <div className="space-y-2.5">
              <span className="inline-block px-3 py-1 rounded-full bg-blue-600/10 text-blue-700 dark:text-blue-300 text-xs font-bold">
                第 1 步 · 15 秒选定方向与节奏
              </span>
              <h1 className="text-xl sm:text-2xl font-extrabold">
                选择你的学习方向与每日专注时长
              </h1>
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-xs">
                <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium">
                  四标尺共享词库：换考不重背
                </span>
                <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium">
                  防透题动态抗遗忘：只复快忘的词
                </span>
                <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium">
                  离线免费可用：登录免 Key 享 AI 考官
                </span>
                <button
                  type="button"
                  data-onboarding-guide-trigger="true"
                  onClick={() => setShowGuideModal(true)}
                  className="px-2 py-1 text-blue-600 dark:text-blue-400 hover:underline font-semibold transition"
                >
                  30 秒了解学习原理 →
                </button>
              </div>
            </div>

            {/* 1. Learning Direction (4 Tracks) */}
            <div className="space-y-2">
              <div className="text-sm font-bold text-slate-800 dark:text-slate-200">
                1. 选学习方向（词库与记忆进度跨标尺 100% 共享）
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-sm">
                {orderedTracks.map((td) => {
                  const selected = activeTrackId === td.trackId;
                  const subtitle =
                    td.trackId === 'general' ? '日常与职场 · 无考期' : td.titleZh;
                  return (
                    <button
                      key={td.trackId}
                      type="button"
                      data-onboarding-track-btn={td.trackId}
                      onClick={() => handleSelectTrack(td.trackId)}
                      className={`p-3.5 rounded-2xl border text-left transition ${
                        selected
                          ? 'border-blue-600 bg-blue-600/8 text-blue-800 dark:text-blue-200'
                          : 'border-slate-200 dark:border-slate-800 hover:border-blue-400'
                      }`}
                    >
                      <div className="font-bold">{td.navLabelZh}</div>
                      <div
                        className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1"
                        title={subtitle}
                      >
                        {subtitle}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Daily Focus Duration */}
            <div className="space-y-2">
              <div className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-blue-600" />
                <span>2. 选每日专注时长（整块排课防碎片）</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-sm">
                {([15, 30, 60, 90] as const).map((m) => {
                  const selected = dailyMinutes === m;
                  return (
                    <button
                      key={m}
                      type="button"
                      data-onboarding-minutes-btn={m}
                      onClick={() => setDailyMinutes(m)}
                      className={`py-2.5 px-3 rounded-xl border font-bold tabular-nums transition flex items-center justify-center gap-1.5 ${
                        selected
                          ? 'border-blue-600 bg-blue-600/10 text-blue-800 dark:text-blue-200'
                          : 'border-slate-200 dark:border-slate-800 hover:border-blue-400'
                      }`}
                    >
                      <span>{m} 分钟</span>
                      {m === 30 && (
                        <span className="px-1.5 py-0.5 rounded bg-blue-600/15 text-blue-700 dark:text-blue-300 text-[10px] font-bold">
                          推荐
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Optional Fine-Tuning inside Native <details> (keeps DOM nodes mounted for contract safety) */}
            <details
              data-onboarding-advanced-details="true"
              className="group rounded-2xl bg-slate-100/75 dark:bg-slate-800/55 px-4 py-3"
            >
              <summary className="cursor-pointer list-none flex items-center justify-between gap-2 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 select-none">
                <span>微调目标分、考期与提醒时间（可选，已按推荐设好）</span>
                <ChevronDown className="w-4 h-4 text-slate-400 transition-transform group-open:rotate-180 shrink-0" />
              </summary>

              <div className="pt-4 space-y-4">
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    目标档位（随时可在「我的 → 学习设置」修改）
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                    {TRACK_TARGET_SCORE_OPTIONS[activeTrackId].map((opt) => {
                      const cleanLabel = stripOnboardingJargon(opt.label);
                      const cleanDesc = stripOnboardingJargon(opt.desc);
                      const cleanValue = stripOnboardingJargon(opt.value);
                      return (
                        <button
                          key={cleanValue}
                          type="button"
                          data-onboarding-target-btn={cleanValue}
                          onClick={() => setTargetScoreLabel(opt.value)}
                          className={`p-3 rounded-xl border bg-white dark:bg-slate-900 text-left transition ${
                            targetScoreLabel === opt.value
                              ? 'border-blue-600 text-blue-800 dark:text-blue-200'
                              : 'border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          <div className="font-bold tabular-nums">{cleanLabel}</div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                            {cleanDesc}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Strictly Decoupled: examDate ONLY when track.hasExamCountdown; reminderTime ALWAYS visible */}
                <div
                  className={`grid gap-3 text-xs ${
                    activeTrack.hasExamCountdown ? 'sm:grid-cols-2' : 'grid-cols-1'
                  }`}
                >
                  {activeTrack.hasExamCountdown && (
                    <label data-onboarding-exam-date="true" className="space-y-1">
                      <span className="font-semibold text-slate-700 dark:text-slate-200">
                        目标考试日期（可选）
                      </span>
                      <input
                        type="date"
                        value={examDate}
                        onChange={(e) => setExamDate(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 tabular-nums"
                      />
                    </label>
                  )}
                  <label data-onboarding-reminder-time="true" className="space-y-1">
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      每日提醒时间（全标尺通用）
                    </span>
                    <input
                      type="time"
                      value={reminderTime}
                      onChange={(e) => setReminderTime(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 tabular-nums"
                    />
                  </label>
                </div>
              </div>
            </details>

            <button
              type="button"
              data-onboarding-confirm-welcome="true"
              onClick={() => void handleConfirmWelcome()}
              className="w-full py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm transition inline-flex items-center justify-center gap-1.5"
            >
              <span>下一步：确定英语起点</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Step 2: 3m Adaptive Placement vs 5s Self-Selected Starting Point */}
        {stage === 'placement' && (
          <div className="space-y-4 animate-fade-up">
            {!showCatRunner ? (
              <div className="rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6 shadow-xs">
                <div className="space-y-2">
                  <span className="inline-block px-3 py-1 rounded-full bg-blue-600/10 text-blue-700 dark:text-blue-300 text-xs font-bold">
                    第 2 步 · 确定英语基础起点
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold">
                    3 分钟精准摸底，或 5 秒自选基础起点
                  </h2>
                  <p className="text-sm leading-6 text-slate-600 dark:text-slate-400">
                    无论选哪种方式，已掌握的基础知识点都会自动免修，后续随时可在「我的 → 成长总览」重新测试校准。
                  </p>
                </div>

                {/* Primary Channel: 3-Minute Adaptive CAT */}
                <div className="rounded-2xl bg-slate-100/75 dark:bg-slate-800/55 p-5 space-y-3">
                  <div className="space-y-1">
                    <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      精准摸底通道（约 3 分钟 · 9~16 道自适应题）
                    </div>
                    <p className="text-xs sm:text-sm leading-6 text-slate-600 dark:text-slate-400">
                      按词汇、句法、听辨实时调整难度，定位薄弱环节并自动跳过已掌握的基础练习。
                    </p>
                  </div>
                  <button
                    type="button"
                    data-onboarding-start-cat="true"
                    disabled={startingCat}
                    onClick={() => void handleStartAdaptiveCat()}
                    className="w-full py-3.5 px-4 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm transition disabled:opacity-50"
                  >
                    开始 3 分钟自适应水平测试（推荐 · 自动免修已掌握基础）
                  </button>
                </div>

                {/* Secondary Fast-Track Channel: 4 Plain-Language Self-Start Capsules */}
                <div className="space-y-3">
                  <div className="text-sm font-bold text-slate-800 dark:text-slate-200">
                    我清楚自己的基础，选个起点直接开始
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {SELF_START_OPTIONS.map((opt) => (
                      <button
                        key={opt.baseCefr}
                        type="button"
                        data-onboarding-self-start={opt.baseCefr}
                        onClick={() => void handleSelectSelfStart(opt)}
                        className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-blue-500 text-left transition space-y-1"
                      >
                        <div className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center justify-between gap-2">
                          <span>{opt.label}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {opt.desc}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div ref={catHostRef}>
                  <FirstDayPlacementCard
                    manifest={manifest}
                    initialBank={catBank.length > 0 ? catBank : undefined}
                    pureEnglishMode={Boolean(
                      profile.pureEnglishMode || pureEnglishMode
                    )}
                    onSkipPlacement={async () => {
                      setShowCatRunner(false);
                    }}
                    onCompletePlacement={async (catProfile) => {
                      playMilestoneChord();
                      await handleApplyPlacement(catProfile);
                    }}
                  />
                </div>

                <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5">
                  <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    不想做完测试？也可以直接选个起点开始：
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {SELF_START_OPTIONS.map((opt) => (
                      <button
                        key={opt.baseCefr}
                        type="button"
                        data-onboarding-self-start={opt.baseCefr}
                        onClick={() => void handleSelectSelfStart(opt)}
                        className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-500 text-xs font-semibold text-slate-700 dark:text-slate-200 transition"
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Step 3: 60s Zero-Spoiler 10-Word Quick Screener */}
        {stage === 'first_try' && !profile.firstDayTrialDone && currentWord && (
          <div className="rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-5 shadow-xs animate-fade-up">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="px-3 py-1 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 font-bold">
                第 3 步 · 60 秒 10 词极速首胜
              </span>

              <div className="flex items-center gap-2">
                <div
                  data-onboarding-review-counter="true"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold tabular-nums"
                >
                  <Layers className="w-3.5 h-3.5 text-blue-600" />
                  <span>复习库词卡 {forgotCnt}</span>
                  {plusOneVisible && (
                    <span
                      key={plusOneSeq}
                      data-onboarding-review-plus-one="true"
                      className="px-1.5 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-bold tabular-nums animate-bounce"
                    >
                      +1
                    </span>
                  )}
                </div>
                <span className="font-mono font-bold text-slate-500 tabular-nums">
                  {wordIdx + 1} / {sampleWords.length}
                </span>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-slate-100/75 dark:bg-slate-800/55 text-center space-y-3">
              <div className="text-3xl font-extrabold">{currentWord.word}</div>
              <div className="flex items-center justify-center gap-2 text-sm text-slate-500">
                {currentWord.phonetic && (
                  <span className="font-mono">{currentWord.phonetic}</span>
                )}
                <button
                  type="button"
                  onClick={() =>
                    playPronunciation({
                      text: currentWord.word,
                      rate: 0.95,
                      accent: 'en-GB',
                    })
                  }
                  className="px-2.5 py-1 rounded-lg bg-blue-600/10 text-blue-700 dark:text-blue-300 text-xs font-bold inline-flex items-center gap-1"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>发音</span>
                </button>
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                中文释义默认遮挡（防透题），凭第一反应判定即可
              </div>
            </div>

            {flashPrev && (
              <div className="px-3.5 py-2.5 rounded-xl bg-amber-500/10 flex items-center justify-between gap-2 text-xs">
                <span>
                  上一词 <strong>{flashPrev.word}</strong>：{flashPrev.zh}
                </span>
                <button
                  type="button"
                  data-onboarding-undo-known="true"
                  onClick={() => void handleUndoFlashPrev()}
                  className="px-2.5 py-1 rounded-lg border border-amber-600/40 text-amber-800 dark:text-amber-200 hover:bg-amber-500/15 font-bold shrink-0 transition"
                >
                  记错了，撤回入库
                </button>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                data-onboarding-word-forgot="true"
                onClick={() => void handleScreenDecision('forgot')}
                className="py-3.5 rounded-2xl border border-amber-500/50 bg-amber-500/10 hover:bg-amber-500/18 text-amber-900 dark:text-amber-200 font-bold text-sm transition"
              >
                忘了 / 模糊（收进复习库）
              </button>
              <button
                type="button"
                data-onboarding-word-known="true"
                onClick={() => void handleScreenDecision('known')}
                className="py-3.5 rounded-2xl border border-emerald-500/50 bg-emerald-500/10 hover:bg-emerald-500/18 text-emerald-900 dark:text-emerald-200 font-bold text-sm transition"
              >
                认识（直接跳过）
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Daily 3-Step Loop Anchor Card (Strictly Zero Jargon) */}
        {stage === 'first_try' && profile.firstDayTrialDone && (
          <div className="rounded-3xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6 shadow-xs animate-fade-up">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-600 mx-auto">
                <Sparkles className="w-6 h-6" />
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold">
                首日启动完成！你已经迈出最关键的一步
              </h2>
              <p className="text-sm leading-6 text-slate-600 dark:text-slate-300 tabular-nums">
                刚刚已筛除熟词 <strong>{knownCnt}</strong> 个 · 已收入复习库待巩固{' '}
                <strong>{forgotCnt}</strong> 个（明日预计待复习{' '}
                <strong>{tomorrowDueCount}</strong> 张词卡）
              </p>
            </div>

            <div className="rounded-2xl bg-slate-100/75 dark:bg-slate-800/55 p-4 sm:p-5 space-y-3">
              <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                以后每天只需这 3 步
              </div>
              <ol className="space-y-2.5 text-sm leading-6 text-slate-700 dark:text-slate-200">
                <li className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-lg bg-blue-600/12 text-blue-700 dark:text-blue-300 inline-flex items-center justify-center shrink-0 mt-0.5">
                    <Layers className="w-3.5 h-3.5" />
                  </span>
                  <span>1. 先去「复习库」清空到期词卡（3~5 分钟）</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-lg bg-blue-600/12 text-blue-700 dark:text-blue-300 inline-flex items-center justify-center shrink-0 mt-0.5">
                    <ListChecks className="w-3.5 h-3.5" />
                  </span>
                  <span>2. 在「今天」完成 1 个整块主任务（≥15 分钟）</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-lg bg-indigo-600/12 text-indigo-700 dark:text-indigo-300 inline-flex items-center justify-center shrink-0 mt-0.5">
                    <Sparkles className="w-3.5 h-3.5" />
                  </span>
                  <span>3. 阅读随时双击查词，练完口语/写作唤起 AI 精批</span>
                </li>
              </ol>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                data-onboarding-enter-today="true"
                onClick={() => void handleEnterToday()}
                className="w-full py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold transition"
              >
                开启今日学习 →
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  data-onboarding-open-quick-auth="true"
                  onClick={() => setShowQuickAuth(true)}
                  className="px-3.5 py-2.5 rounded-xl border border-indigo-500/35 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-600/8 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition"
                >
                  <Cloud className="w-4 h-4 shrink-0" />
                  <span>10 秒登录云账号（开启多端同步与免 Key 官方 AI）</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleAddCalendar()}
                  className="px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition"
                >
                  <Calendar className="w-4 h-4 shrink-0" />
                  <span>添加日历提醒 (.ics)</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* In-Place 30-Second Learning Principle Preview Modal */}
      {showGuideModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="30 秒了解学习原理"
          data-onboarding-guide-modal="true"
          onClick={() => setShowGuideModal(false)}
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs p-4 flex items-center justify-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5 shadow-2xl animate-fade-up"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-0.5">
                <div className="text-xs font-bold text-blue-600 dark:text-blue-400">
                  English Pilot 学习原理速览
                </div>
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                  五槽位学习闭环 + 动态抗遗忘曲线
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                aria-label="关闭学习原理弹窗"
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              {(
                [
                  {
                    Icon: ListChecks,
                    name: '今天',
                    desc: '按目标与专注时长生成每日整块排课，不做碎片打卡。',
                    cls: 'bg-blue-600/10 text-blue-700 dark:text-blue-300',
                  },
                  {
                    Icon: BookOpen,
                    name: '英语基础',
                    desc: '五大跨标尺共享工坊：词汇词块、语音拼写、语法骨架、造句与分级精读。',
                    cls: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300',
                  },
                  {
                    Icon: Target,
                    name: activeTrack.navLabelZh,
                    desc: '当前标尺分科实战训练，错因自动回流到底座补洞。',
                    cls: 'bg-indigo-500/12 text-indigo-700 dark:text-indigo-300',
                  },
                  {
                    Icon: Layers,
                    name: '复习库',
                    desc: '一键直达待复习词卡、全量词卡护照检索与错题拆卡回流。',
                    cls: 'bg-amber-500/12 text-amber-800 dark:text-amber-300',
                  },
                  {
                    Icon: CircleUserRound,
                    name: '我的',
                    desc: '能力护照总览、免费云同步与官方 AI 通道、偏好设置与上手指南。',
                    cls: 'bg-slate-500/12 text-slate-700 dark:text-slate-300',
                  },
                ] as const
              ).map((item) => {
                const Icon = item.Icon;
                return (
                  <div
                    key={item.name}
                    className="p-3 rounded-2xl bg-slate-100/75 dark:bg-slate-800/55 flex items-start gap-2.5"
                  >
                    <span
                      className={`w-7 h-7 rounded-lg inline-flex items-center justify-center shrink-0 ${item.cls}`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </span>
                    <div className="space-y-0.5">
                      <div className="font-bold text-slate-900 dark:text-white">
                        {item.name}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {item.desc}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="space-y-2">
              <FsrsCurveSvg compact />
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed tabular-nums">
                系统为每张词卡独立追踪难度与稳定度，只在记忆快跌破 90% 临界线时才推给你复习；每次成功回忆后，间隔自动按{' '}
                <strong>1天 → 4天 → 12天 → 30天</strong> 稳步拉长。
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-slate-600 dark:text-slate-300">
              <div className="p-3 rounded-xl bg-slate-100/75 dark:bg-slate-800/55">
                <strong className="text-slate-900 dark:text-white block mb-0.5">
                  防透题主动回忆
                </strong>
                释义、词根与拼写提示默认隐藏，先回忆再核对，真记住不假会。
              </div>
              <div className="p-3 rounded-xl bg-slate-100/75 dark:bg-slate-800/55">
                <strong className="text-slate-900 dark:text-white block mb-0.5">
                  整块跨天轮换
                </strong>
                每次专注 ≥15 分钟，30 分钟档跨天整块轮换，防止无效打卡。
              </div>
              <div className="p-3 rounded-xl bg-slate-100/75 dark:bg-slate-800/55">
                <strong className="text-slate-900 dark:text-white block mb-0.5">
                  离线免费 + 云端 AI
                </strong>
                不登录 100% 本地可用；登录免费云账号免 Key 解锁多模态 AI 精批。
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold transition"
              >
                我知道了，继续设定 →
              </button>
            </div>
          </div>
        </div>
      )}

      {showQuickAuth && (
        <React.Suspense fallback={null}>
          <QuickCloudAuthSheet
            open={showQuickAuth}
            onClose={() => setShowQuickAuth(false)}
            onNotify={onNotify}
            contextHint="登录后即可开启词卡与学习进度多端同步，并免 Key 直享官方 AI 考官精批与查词语境解析。"
          />
        </React.Suspense>
      )}
    </div>
  );
};
