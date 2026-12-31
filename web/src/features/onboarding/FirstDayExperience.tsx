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
import { FluidModalShell, useLazyModalMount } from '../../components/FluidMotion';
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
  const quickAuthMounted = useLazyModalMount(showQuickAuth);

  // Step 2 dual-channel state
  const [showCatRunner, setShowCatRunner] = useState(false);
  const [catBank, setCatBank] = useState<PlacementQuestion[]>([]);
  const [startingCat, setStartingCat] = useState(false);
  const catHostRef = useRef<HTMLDivElement | null>(null);
  const catAutoTriggeredRef = useRef(false);

  const activeTrack = getTrackDescriptor(activeTrackId);
  const pureEnglishMode = activeTrackId === 'general';
  const [labTracksOpen, setLabTracksOpen] = useState(activeTrackId !== 'ielts');

  useEffect(() => {
    if (activeTrackId !== 'ielts') {
      setLabTracksOpen(true);
    }
  }, [activeTrackId]);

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
    <div className="min-h-screen bg-[var(--surface-canvas)] text-[var(--ink-primary)] py-8 px-4 flex flex-col items-center justify-center">
      <div className="w-full max-w-2xl space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 font-semibold text-[15px] tracking-tight text-[var(--ink-primary)]">
            <Compass
              className="w-[18px] h-[18px] stroke-[1.75] text-[var(--brand-text)] shrink-0"
              aria-hidden="true"
            />
            <span>English Pilot · 领航英语</span>
          </div>
          <button
            type="button"
            onClick={() => void handleSkipAll()}
            className="text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)] underline transition"
          >
            跳过引导
          </button>
        </div>

        {/* Step 1: 15s Direction & Rhythm Selector */}
        {stage === 'welcome' && (
          <div className="rounded-2xl surface-card p-6 sm:p-8 space-y-6 animate-fade-up">
            <div className="space-y-2.5">
              <span className="inline-block px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-[var(--brand-text)] text-xs font-medium">
                第 1 步 · 15 秒选定方向与节奏
              </span>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--ink-primary)]">
                选择你的学习方向与每日专注时长
              </h1>
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-xs">
                <span className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium">
                  四标尺共享词库：换考不重背
                </span>
                <span className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium">
                  防透题动态抗遗忘：只复快忘的词
                </span>
                <span className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium">
                  离线免费可用：登录免 Key 享 AI 考官
                </span>
                <button
                  type="button"
                  data-onboarding-guide-trigger="true"
                  onClick={() => setShowGuideModal(true)}
                  className="px-2 py-1 text-[var(--brand-text)] hover:underline font-medium transition"
                >
                  30 秒了解学习原理 →
                </button>
              </div>
            </div>

            {/* 1. Learning Direction (Primary IELTS + Controlled <details> Lab Tracks) */}
            <div className="space-y-2.5">
              <div className="text-sm font-semibold text-[var(--ink-primary)]">
                1. 选学习方向（词库与记忆进度跨标尺 100% 共享）
              </div>
              {(() => {
                const ieltsTd =
                  orderedTracks.find((t) => t.trackId === 'ielts') ||
                  getTrackDescriptor('ielts');
                const labTracks = orderedTracks.filter((t) => t.trackId !== 'ielts');
                const ieltsSelected = activeTrackId === 'ielts';
                return (
                  <div className="space-y-2 text-sm">
                    <button
                      type="button"
                      data-onboarding-track-btn="ielts"
                      onClick={() => handleSelectTrack('ielts')}
                      className={`w-full p-3.5 rounded-[10px] border text-left transition ${
                        ieltsSelected
                          ? 'border-[var(--brand-primary)] bg-[var(--brand-subtle)] text-[var(--ink-primary)]'
                          : 'border-[var(--border-hairline)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-inset)]/60 text-[var(--ink-primary)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold">{ieltsTd.navLabelZh}</span>
                        <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
                          主航道
                        </span>
                      </div>
                      <div
                        className="text-xs text-[var(--ink-secondary)] mt-0.5 line-clamp-1"
                        title="52 讲全科深度方法与实战体系"
                      >
                        52 讲全科深度方法与实战体系
                      </div>
                    </button>

                    <details
                      data-onboarding-lab-tracks="true"
                      open={labTracksOpen}
                      onToggle={(e) => setLabTracksOpen(e.currentTarget.open)}
                      className="group rounded-[10px] bg-[var(--surface-inset)] px-3.5 py-2.5"
                    >
                      <summary className="cursor-pointer list-none flex items-center justify-between gap-2 text-xs font-medium text-[var(--ink-secondary)] select-none [&::-webkit-details-marker]:hidden">
                        <span>其他实战标尺预览（综合实用 / 四级 / 六级）</span>
                        <ChevronDown
                          className="w-4 h-4 stroke-[1.75] text-[var(--ink-muted)] transition-transform group-open:rotate-180 shrink-0"
                          aria-hidden="true"
                        />
                      </summary>
                      <div className="pt-2.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {labTracks.map((td) => {
                          const selected = activeTrackId === td.trackId;
                          const subtitle =
                            td.trackId === 'general' ? '日常与职场 · 无考期' : td.titleZh;
                          return (
                            <button
                              key={td.trackId}
                              type="button"
                              data-onboarding-track-btn={td.trackId}
                              onClick={() => handleSelectTrack(td.trackId)}
                              className={`p-3 rounded-[10px] border text-left transition ${
                                selected
                                  ? 'border-[var(--brand-primary)] bg-[var(--brand-subtle)] text-[var(--ink-primary)]'
                                  : 'border-[var(--border-hairline)] bg-[var(--surface-card)] hover:border-[var(--border-strong)] text-[var(--ink-primary)]'
                              }`}
                            >
                              <div className="font-semibold">{td.navLabelZh}</div>
                              <div
                                className="text-xs text-[var(--ink-secondary)] mt-0.5 line-clamp-1"
                                title={subtitle}
                              >
                                {subtitle}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </details>
                  </div>
                );
              })()}
            </div>

            {/* 2. Daily Focus Duration */}
            <div className="space-y-2">
              <div className="text-sm font-semibold text-[var(--ink-primary)] flex items-center gap-1.5">
                <Clock
                  className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)]"
                  aria-hidden="true"
                />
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
                      className={`min-h-[44px] py-2.5 px-3 rounded-[10px] border font-medium tabular-nums transition flex items-center justify-center gap-1.5 ${
                        selected
                          ? 'border-[var(--brand-primary)] bg-[var(--brand-subtle)] text-[var(--brand-text)]'
                          : 'border-[var(--border-hairline)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-inset)]/60 text-[var(--ink-primary)]'
                      }`}
                    >
                      <span>{m} 分钟</span>
                      {m === 30 && (
                        <span className="px-1.5 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--brand-text)] text-xs font-medium">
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
              className="group rounded-[10px] bg-[var(--surface-inset)] px-4 py-3"
            >
              <summary className="cursor-pointer list-none flex items-center justify-between gap-2 text-xs sm:text-sm font-medium text-[var(--ink-primary)] select-none [&::-webkit-details-marker]:hidden">
                <span>微调目标分、考期与提醒时间（可选，已按推荐设好）</span>
                <ChevronDown
                  className="w-4 h-4 stroke-[1.75] text-[var(--ink-muted)] transition-transform group-open:rotate-180 shrink-0"
                  aria-hidden="true"
                />
              </summary>

              <div className="pt-4 space-y-4">
                <div className="space-y-2">
                  <div className="text-xs font-medium text-[var(--ink-secondary)]">
                    目标档位（随时可在「我的 → 学习设置」修改）
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                    {TRACK_TARGET_SCORE_OPTIONS[activeTrackId].map((opt) => {
                      const cleanLabel = stripOnboardingJargon(opt.label);
                      const cleanDesc = stripOnboardingJargon(opt.desc);
                      const cleanValue = stripOnboardingJargon(opt.value);
                      const selected = targetScoreLabel === opt.value;
                      return (
                        <button
                          key={cleanValue}
                          type="button"
                          data-onboarding-target-btn={cleanValue}
                          onClick={() => setTargetScoreLabel(opt.value)}
                          className={`p-3 rounded-[10px] border bg-[var(--surface-card)] text-left transition ${
                            selected
                              ? 'border-[var(--brand-primary)] text-[var(--brand-text)]'
                              : 'border-[var(--border-hairline)] hover:border-[var(--border-strong)] text-[var(--ink-primary)]'
                          }`}
                        >
                          <div className="font-semibold tabular-nums">{cleanLabel}</div>
                          <div className="text-xs text-[var(--ink-secondary)] mt-1">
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
                      <span className="font-medium text-[var(--ink-primary)]">
                        目标考试日期（可选）
                      </span>
                      <input
                        type="date"
                        value={examDate}
                        onChange={(e) => setExamDate(e.target.value)}
                        className="w-full min-h-[42px] px-3 py-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] text-[var(--ink-primary)] tabular-nums"
                      />
                    </label>
                  )}
                  <label data-onboarding-reminder-time="true" className="space-y-1">
                    <span className="font-medium text-[var(--ink-primary)]">
                      每日提醒时间（全标尺通用）
                    </span>
                    <input
                      type="time"
                      value={reminderTime}
                      onChange={(e) => setReminderTime(e.target.value)}
                      className="w-full min-h-[42px] px-3 py-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] text-[var(--ink-primary)] tabular-nums"
                    />
                  </label>
                </div>
              </div>
            </details>

            <button
              type="button"
              data-onboarding-confirm-welcome="true"
              onClick={() => void handleConfirmWelcome()}
              className="w-full min-h-[46px] py-3 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium text-sm active:scale-[0.99] transition inline-flex items-center justify-center gap-1.5"
            >
              <span>下一步：确定英语起点</span>
              <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Step 2: 3m Adaptive Placement vs 5s Self-Selected Starting Point */}
        {stage === 'placement' && (
          <div className="space-y-4 animate-fade-up">
            {!showCatRunner ? (
              <div className="rounded-2xl surface-card p-6 sm:p-8 space-y-6">
                <div className="space-y-2">
                  <span className="inline-block px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-[var(--brand-text)] text-xs font-medium">
                    第 2 步 · 确定英语基础起点
                  </span>
                  <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--ink-primary)]">
                    3 分钟精准摸底，或 5 秒自选基础起点
                  </h2>
                  <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                    无论选哪种方式，已掌握的基础知识点都会自动免修，后续随时可在「我的 → 成长总览」重新测试校准。
                  </p>
                </div>

                {/* Primary Channel: 3-Minute Adaptive CAT */}
                <div className="rounded-[10px] bg-[var(--surface-inset)] p-5 space-y-3.5">
                  <div className="space-y-1">
                    <div className="text-sm font-semibold text-[var(--ink-primary)]">
                      精准摸底通道（约 3 分钟 · 9~16 道自适应题）
                    </div>
                    <p className="text-xs sm:text-sm leading-relaxed text-[var(--ink-secondary)]">
                      按词汇、句法、听辨实时调整难度，定位薄弱环节并自动跳过已掌握的基础练习。
                    </p>
                  </div>
                  <button
                    type="button"
                    data-onboarding-start-cat="true"
                    disabled={startingCat}
                    onClick={() => void handleStartAdaptiveCat()}
                    className="w-full min-h-[46px] py-3 px-4 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium text-sm active:scale-[0.99] transition disabled:opacity-50"
                  >
                    开始 3 分钟自适应水平测试（推荐 · 自动免修已掌握基础）
                  </button>
                </div>

                {/* Secondary Fast-Track Channel: 4 Plain-Language Self-Start Capsules */}
                <div className="space-y-3">
                  <div className="text-sm font-semibold text-[var(--ink-primary)]">
                    我清楚自己的基础，选个起点直接开始
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {SELF_START_OPTIONS.map((opt) => (
                      <button
                        key={opt.baseCefr}
                        type="button"
                        data-onboarding-self-start={opt.baseCefr}
                        onClick={() => void handleSelectSelfStart(opt)}
                        className="p-3.5 rounded-[10px] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-inset)]/60 text-left transition space-y-1"
                      >
                        <div className="text-sm font-semibold text-[var(--ink-primary)] flex items-center justify-between gap-2">
                          <span>{opt.label}</span>
                          <ArrowRight
                            className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-muted)] shrink-0"
                            aria-hidden="true"
                          />
                        </div>
                        <div className="text-xs text-[var(--ink-secondary)]">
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

                <div className="rounded-2xl surface-card p-4 sm:p-5 space-y-2.5">
                  <div className="text-xs font-medium text-[var(--ink-secondary)]">
                    不想做完测试？也可以直接选个起点开始：
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {SELF_START_OPTIONS.map((opt) => (
                      <button
                        key={opt.baseCefr}
                        type="button"
                        data-onboarding-self-start={opt.baseCefr}
                        onClick={() => void handleSelectSelfStart(opt)}
                        className="min-h-[36px] px-3 py-1.5 rounded-[10px] border border-[var(--border-strong)] hover:bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-primary)] transition"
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
          <div className="rounded-2xl surface-card p-6 sm:p-8 space-y-5 animate-fade-up">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-[var(--brand-text)] font-medium">
                第 3 步 · 60 秒 10 词极速首胜
              </span>

              <div className="flex items-center gap-2">
                <div
                  data-onboarding-review-counter="true"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-[var(--ink-primary)] font-medium tabular-nums"
                >
                  <Layers
                    className="w-3.5 h-3.5 stroke-[1.75] text-[var(--brand-text)]"
                    aria-hidden="true"
                  />
                  <span>复习库词卡 {forgotCnt}</span>
                  {plusOneVisible && (
                    <span
                      key={plusOneSeq}
                      data-onboarding-review-plus-one="true"
                      className="px-1.5 py-0.5 rounded-full bg-[var(--brand-primary)] text-white text-xs leading-none font-medium tabular-nums animate-bounce"
                    >
                      +1
                    </span>
                  )}
                </div>
                <span className="font-mono font-medium text-[var(--ink-muted)] tabular-nums">
                  {wordIdx + 1} / {sampleWords.length}
                </span>
              </div>
            </div>

            <div className="p-6 sm:p-8 rounded-[10px] bg-[var(--surface-inset)] text-center space-y-3">
              <div className="text-3xl sm:text-[34px] font-semibold tracking-tight font-editorial-serif text-[var(--ink-primary)]">
                {currentWord.word}
              </div>
              <div className="flex items-center justify-center gap-2.5 text-sm text-[var(--ink-secondary)]">
                {currentWord.phonetic && (
                  <span className="font-mono text-xs text-[var(--ink-muted)]">
                    {currentWord.phonetic}
                  </span>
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
                  className="min-h-[32px] px-2.5 py-1 rounded-md bg-[var(--surface-card)] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] text-[var(--ink-primary)] text-xs font-medium inline-flex items-center gap-1.5 transition"
                >
                  <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>发音</span>
                </button>
              </div>
              <div className="text-xs text-[var(--ink-muted)]">
                中文释义默认遮挡（防透题），凭第一反应判定即可
              </div>
            </div>

            {flashPrev && (
              <div className="border-l-2 border-[var(--status-warning)] pl-3.5 py-1.5 flex items-center justify-between gap-3 text-xs text-[var(--ink-secondary)]">
                <span>
                  上一词 <strong className="text-[var(--ink-primary)] font-editorial-serif text-sm">{flashPrev.word}</strong>：{flashPrev.zh}
                </span>
                <button
                  type="button"
                  data-onboarding-undo-known="true"
                  onClick={() => void handleUndoFlashPrev()}
                  className="min-h-[34px] px-2.5 py-1 rounded-[10px] border border-[var(--border-strong)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] font-medium shrink-0 transition"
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
                className="min-h-[46px] py-3 px-4 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] font-medium text-sm active:scale-[0.99] transition"
              >
                忘了 / 模糊（收进复习库）
              </button>
              <button
                type="button"
                data-onboarding-word-known="true"
                onClick={() => void handleScreenDecision('known')}
                className="min-h-[46px] py-3 px-4 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium text-sm active:scale-[0.99] transition"
              >
                认识（直接跳过）
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Daily 3-Step Loop Anchor Card (Strictly Zero Jargon) */}
        {stage === 'first_try' && profile.firstDayTrialDone && (
          <div className="rounded-2xl surface-card p-6 sm:p-8 space-y-6 animate-fade-up">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[var(--brand-subtle)] text-[var(--brand-text)] mx-auto">
                <Sparkles className="w-5 h-5 stroke-[1.75]" aria-hidden="true" />
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--ink-primary)]">
                首日启动完成！你已经迈出最关键的一步
              </h2>
              <p className="text-sm leading-relaxed text-[var(--ink-secondary)] tabular-nums">
                刚刚已筛除熟词 <strong className="text-[var(--ink-primary)]">{knownCnt}</strong> 个 · 已收入复习库待巩固{' '}
                <strong className="text-[var(--ink-primary)]">{forgotCnt}</strong> 个（明日预计待复习{' '}
                <strong className="text-[var(--ink-primary)]">{tomorrowDueCount}</strong> 张词卡）
              </p>
            </div>

            <div className="rounded-[10px] bg-[var(--surface-inset)] p-4 sm:p-5 space-y-3">
              <div className="text-sm font-semibold text-[var(--ink-primary)]">
                以后每天只需这 3 步
              </div>
              <ol className="space-y-2.5 text-sm leading-relaxed text-[var(--ink-primary)]">
                <li className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-md bg-[var(--surface-card)] text-[var(--brand-text)] inline-flex items-center justify-center shrink-0 mt-0.5">
                    <Layers className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  </span>
                  <span>1. 先去「复习库」清空到期词卡（3~5 分钟）</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-md bg-[var(--surface-card)] text-[var(--brand-text)] inline-flex items-center justify-center shrink-0 mt-0.5">
                    <ListChecks className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  </span>
                  <span>2. 在「今天」完成 1 个整块主任务（≥15 分钟）</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-md bg-[var(--surface-card)] text-[var(--ai-accent)] inline-flex items-center justify-center shrink-0 mt-0.5">
                    <Sparkles className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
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
                className="w-full min-h-[46px] py-3 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium active:scale-[0.99] transition"
              >
                开启今日学习 →
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  data-onboarding-open-quick-auth="true"
                  onClick={() => setShowQuickAuth(true)}
                  className="min-h-[42px] px-3.5 py-2.5 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] text-xs font-medium inline-flex items-center justify-center gap-1.5 transition"
                >
                  <Cloud
                    className="w-4 h-4 stroke-[1.75] text-[var(--ai-accent)] shrink-0"
                    aria-hidden="true"
                  />
                  <span>10 秒登录云账号（开启多端同步与免 Key 官方 AI）</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleAddCalendar()}
                  className="min-h-[42px] px-3.5 py-2.5 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] text-xs font-medium inline-flex items-center justify-center gap-1.5 transition"
                >
                  <Calendar
                    className="w-4 h-4 stroke-[1.75] text-[var(--ink-secondary)] shrink-0"
                    aria-hidden="true"
                  />
                  <span>添加日历提醒 (.ics)</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* In-Place 30-Second Learning Principle Preview Modal */}
      <FluidModalShell
        open={showGuideModal}
        onClose={() => setShowGuideModal(false)}
        ariaLabel="30 秒了解学习原理"
        backdropClassName="bg-zinc-950/55 backdrop-blur-xs"
        panelClassName="w-full max-w-2xl max-h-[88dvh] overflow-y-auto overscroll-contain rounded-2xl surface-popover p-5 sm:p-6 space-y-5 my-auto"
        dataAttrs={{ 'data-onboarding-guide-modal': 'true' }}
      >
        <div className="space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-0.5">
                <div className="text-xs font-medium text-[var(--brand-text)]">
                  English Pilot 学习原理速览
                </div>
                <h2 className="text-base sm:text-lg font-bold text-[var(--ink-primary)]">
                  五槽位学习闭环 + 动态抗遗忘曲线
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                aria-label="关闭学习原理弹窗"
                title="关闭学习原理弹窗"
                className="p-1.5 rounded-[10px] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-inset)] transition"
              >
                <X className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              {(
                [
                  {
                    Icon: ListChecks,
                    name: '今天',
                    desc: '按目标与专注时长生成每日整块排课，不做碎片打卡。',
                  },
                  {
                    Icon: BookOpen,
                    name: '英语基础',
                    desc: '五大跨标尺共享工坊：词汇词块、语音拼写、语法骨架、造句与分级精读。',
                  },
                  {
                    Icon: Target,
                    name: activeTrack.navLabelZh,
                    desc: '当前标尺分科实战训练，错因自动回流到底座补洞。',
                  },
                  {
                    Icon: Layers,
                    name: '复习库',
                    desc: '一键直达待复习词卡、全量词卡护照检索与错题拆卡回流。',
                  },
                  {
                    Icon: CircleUserRound,
                    name: '我的',
                    desc: '能力护照总览、免费云同步与官方 AI 通道、偏好设置与上手指南。',
                  },
                ] as const
              ).map((item) => {
                const Icon = item.Icon;
                return (
                  <div
                    key={item.name}
                    className="p-3.5 rounded-[10px] bg-[var(--surface-inset)] flex items-start gap-2.5"
                  >
                    <span className="w-7 h-7 rounded-md bg-[var(--surface-card)] text-[var(--brand-text)] inline-flex items-center justify-center shrink-0">
                      <Icon className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    </span>
                    <div className="space-y-0.5">
                      <div className="font-semibold text-[var(--ink-primary)]">
                        {item.name}
                      </div>
                      <div className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                        {item.desc}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="space-y-2">
              <FsrsCurveSvg compact />
              <p className="text-xs text-[var(--ink-secondary)] leading-relaxed tabular-nums">
                系统为每张词卡独立追踪难度与稳定度，只在记忆快跌破 90% 临界线时才推给你复习；每次成功回忆后，间隔自动按{' '}
                <strong className="text-[var(--ink-primary)]">1天 → 4天 → 12天 → 30天</strong> 稳步拉长。
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs text-[var(--ink-secondary)]">
              <div className="p-3 rounded-[10px] bg-[var(--surface-inset)]">
                <strong className="text-[var(--ink-primary)] font-semibold block mb-0.5">
                  防透题主动回忆
                </strong>
                释义、词根与拼写提示默认隐藏，先回忆再核对，真记住不假会。
              </div>
              <div className="p-3 rounded-[10px] bg-[var(--surface-inset)]">
                <strong className="text-[var(--ink-primary)] font-semibold block mb-0.5">
                  整块跨天轮换
                </strong>
                每次专注 ≥15 分钟，30 分钟档跨天整块轮换，防止无效打卡。
              </div>
              <div className="p-3 rounded-[10px] bg-[var(--surface-inset)]">
                <strong className="text-[var(--ink-primary)] font-semibold block mb-0.5">
                  离线免费 + 云端 AI
                </strong>
                不登录 100% 本地可用；登录免费云账号免 Key 解锁多模态 AI 精批。
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="min-h-[42px] px-5 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs sm:text-sm font-medium active:scale-[0.99] transition"
              >
                我知道了，继续设定 →
              </button>
            </div>
        </div>
      </FluidModalShell>

      {quickAuthMounted && (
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
