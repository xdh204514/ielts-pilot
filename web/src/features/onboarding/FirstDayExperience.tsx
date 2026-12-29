import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Calendar,
  Check,
  Clock,
  Compass,
  ListChecks,
  Sparkles,
  Target,
  User,
  Volume2,
  X,
} from 'lucide-react';
import {
  addOrGetFsrsCard,
  applyCatExemptionsToAtoms,
  db,
  hydrateProfileV9Defaults,
  inferBaseCefrFromLegacyProfile,
  nextMonotonicTimestamp,
  recordPracticeActivity,
  recordVocabScreening,
  undoVocabScreeningKnown,
} from '../../db/db';
import { playPronunciation } from '../../engine/audioEngine';
import { buildDirectStartCatProfileV8 } from '../../engine/catPlacementEngine';
import {
  getEndOfTomorrowTimestamp,
  POST_ONBOARDING_SESSION_KEY,
  resolveEffectiveOnboardingStage,
} from '../../engine/firstDayFlow';
import { buildDailyReminderIcs, shareOrDownloadIcs } from '../../engine/icsReminder';
import { playKeyClick, playMilestoneChord, playSuccessDing } from '../../engine/soundEffects';
import {
  ALL_TRACK_DESCRIPTORS,
  buildDualAxisProfilePatch,
  DEFAULT_TRACK_TARGET_SCORES,
  getTrackDescriptor,
  TRACK_TARGET_SCORE_OPTIONS,
} from '../../tracks/registry';
import type { BenchmarkTrackId, ReadingVocabItem, UserProfileRecord } from '../../types/pack';
import type { CatProfileV8, DailyMinutesV8, V8Manifest } from '../../types/v8';
import { FsrsCurveSvg } from '../settings/SystemGuideAboutPanel';
import { FirstDayPlacementCard } from './FirstDayPlacementCard';

interface FirstDayExperienceProps {
  profile: UserProfileRecord;
  manifest: V8Manifest;
  onFinishedOnboarding: () => Promise<void>;
  onNotify: (msg: string) => void;
}

/**
 * V8.0 <= 8-Minute First-Day Flow (ADR-10 / §3.4 — Zero 60-lesson dependency):
 *   1. 30s Single Target Selector (3-way) + Pure English Toggle + Daily Minutes (15/30/60/90)
 *   2. 3m Optional 4D CAT Placement -> writes `exempt_by_cat` to `atomProgress`
 *   3. 3m "First Win" 10-word quick screener (anti-spoiler: zh hidden; 1s undo flash on Known)
 *   4. Land `#/today` + `.ics` calendar reminder + first-day banner suppression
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
  const [dailyMinutes, setDailyMinutes] = useState<DailyMinutesV8>(profile.dailyMinutes || 30);
  const [examDate, setExamDate] = useState(
    hydrated.enrolledTracks?.[hydrated.activeTrackId || 'ielts']?.examDate ||
      profile.examDate ||
      ''
  );
  const [reminderTime, setReminderTime] = useState(profile.reminderTime || '20:00');
  const [showGuideModal, setShowGuideModal] = useState(false);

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

  // Step 3 mini-screener state (10 NGSL A2 words)
  const [sampleWords, setSampleWords] = useState<ReadingVocabItem[]>([]);
  const [wordIdx, setWordIdx] = useState(0);
  const [knownCnt, setKnownCnt] = useState(0);
  const [forgotCnt, setForgotCnt] = useState(0);
  const [flashPrev, setFlashPrev] = useState<ReadingVocabItem | null>(null);
  const [tomorrowDueCount, setTomorrowDueCount] = useState(4);

  const firstDayVocabTier: 'rehab' | 'core' =
    (profile.catProfile?.dimLevels.vocab ?? 0) >= 3 ? 'core' : 'rehab';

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
          .sort((a, b) => a.title.localeCompare(b.title, 'en', { numeric: true }))[0];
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
      // Ignore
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
      await recordPracticeActivity({ field: 'reviewsCount', delta: sampleWords.length });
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
    onNotify(`已撤回「${flashPrev.word}」并加入复习本`);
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
    onNotify(mode === 'shared' ? `已分享每日 ${reminderTime} 学习日历提醒` : `已下载 .ics 日历提醒文件`);
  };

  const currentWord = sampleWords[wordIdx] || null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-8 px-4 flex flex-col items-center justify-center">
      <div className="w-full max-w-2xl space-y-5">
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center gap-2 font-extrabold text-base">
            <Compass className="w-5 h-5 text-blue-600" />
            <span>IELTS Pilot · 英语基础 × 雅思实战</span>
          </div>
          <button
            type="button"
            onClick={() => void handleSkipAll()}
            className="text-xs text-slate-400 hover:text-slate-600 underline"
          >
            跳过引导直接进入
          </button>
        </div>

        {/* Step 1: 30s Single Target Selector */}
        {stage === 'welcome' && (
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6 shadow-xs animate-fade-up">
            <div className="space-y-2.5">
              <span className="inline-block px-3 py-1 rounded-full bg-blue-600/10 text-blue-700 dark:text-blue-300 text-xs font-bold">
                第 1 步 · 30 秒目标设定
              </span>
              <h1 className="text-xl sm:text-2xl font-extrabold">选择你当前最贴合的学习档位</h1>
              <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-[11px] sm:text-xs">
                <span className="px-2.5 py-1 rounded-full bg-blue-600/8 dark:bg-blue-500/15 text-blue-800 dark:text-blue-200 font-semibold border border-blue-500/20">
                  FSRS 动态遗忘曲线：只复快忘的词
                </span>
                <span className="px-2.5 py-1 rounded-full bg-violet-500/8 dark:bg-violet-500/15 text-violet-800 dark:text-violet-200 font-semibold border border-violet-500/20">
                  防透题主动回忆：真记住不假会
                </span>
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/8 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 font-semibold border border-emerald-500/20">
                  纯本地离线零付费：进度录音全归你
                </span>
                <button
                  type="button"
                  data-onboarding-guide-trigger="true"
                  onClick={() => setShowGuideModal(true)}
                  className="px-2 py-1 text-blue-600 dark:text-blue-400 hover:underline font-bold transition"
                >
                  30 秒了解学习原理 →
                </button>
              </div>
            </div>

            {/* Track Selector (4 Tracks) */}
            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
                1. 选择你的实战标尺（词汇与复习本跨标尺 100% 共享）
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                {ALL_TRACK_DESCRIPTORS.map((td) => {
                  const selected = activeTrackId === td.trackId;
                  return (
                    <button
                      key={td.trackId}
                      type="button"
                      data-onboarding-track-btn={td.trackId}
                      onClick={() => handleSelectTrack(td.trackId)}
                      className={`p-3 rounded-2xl border text-left transition ${
                        selected
                          ? 'border-blue-600 bg-blue-600/8 text-blue-800 dark:text-blue-200'
                          : 'border-slate-200 dark:border-slate-800 hover:border-blue-400'
                      }`}
                    >
                      <div className="font-extrabold">{td.navLabelZh}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-1" title={td.titleZh}>
                        {td.trackId === 'general' ? '日常与职场实用英语' : td.titleZh}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Target Score Options for Selected Track */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              {TRACK_TARGET_SCORE_OPTIONS[activeTrackId].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  data-onboarding-target-btn={opt.value}
                  onClick={() => setTargetScoreLabel(opt.value)}
                  className={`p-3.5 rounded-2xl border text-left transition ${
                    targetScoreLabel === opt.value
                      ? 'border-blue-600 bg-blue-600/8 text-blue-800 dark:text-blue-200'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="font-extrabold">{opt.label}</div>
                  <div className="text-[11px] text-slate-500 mt-1">{opt.desc}</div>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 text-xs">
              <div>
                <div className="font-bold">暂不备考 / 纯英语模式</div>
                <div className="text-slate-500">隐藏考试倒计时，排课 100% 聚焦英语基础与真实输入</div>
              </div>
              <button
                type="button"
                data-onboarding-pure-english-toggle="true"
                onClick={() => handleSelectTrack(pureEnglishMode ? 'ielts' : 'general')}
                className={`px-3.5 py-1.5 rounded-xl font-bold ${
                  pureEnglishMode
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {pureEnglishMode ? '已开启' : '关闭'}
              </button>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-blue-600" />
                <span>每日可用时长（30 分钟档自动启用整块跨天轮换防碎片）</span>
              </div>
              <div className="grid grid-cols-4 gap-2 text-xs">
                {([15, 30, 60, 90] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setDailyMinutes(m)}
                    className={`py-2.5 rounded-xl border font-mono font-bold transition ${
                      dailyMinutes === m
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    {m} 分钟
                  </button>
                ))}
              </div>
            </div>

            {/* Strictly Decoupled: examDate ONLY when track.hasExamCountdown; reminderTime ALWAYS visible! */}
            <div
              className={`grid gap-3 text-xs ${
                activeTrack.hasExamCountdown ? 'sm:grid-cols-2' : 'grid-cols-1'
              }`}
            >
              {activeTrack.hasExamCountdown && (
                <label data-onboarding-exam-date="true" className="space-y-1">
                  <span className="font-bold">目标考试日期（可选）</span>
                  <input
                    type="date"
                    value={examDate}
                    onChange={(e) => setExamDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                  />
                </label>
              )}
              <label data-onboarding-reminder-time="true" className="space-y-1">
                <span className="font-bold">每日提醒时间（全标尺通用）</span>
                <input
                  type="time"
                  value={reminderTime}
                  onChange={(e) => setReminderTime(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </label>
            </div>

            <button
              type="button"
              onClick={() => void handleConfirmWelcome()}
              className="w-full py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm transition"
            >
              下一步：3 分钟摸底定级（可跳过） →
            </button>
          </div>
        )}

        {/* Step 2: 4D/3D CAT Placement */}
        {stage === 'placement' && (
          <FirstDayPlacementCard
            manifest={manifest}
            pureEnglishMode={Boolean(profile.pureEnglishMode || pureEnglishMode)}
            onSkipPlacement={async () => {
              playSuccessDing();
              await handleApplyPlacement(buildDirectStartCatProfileV8());
            }}
            onCompletePlacement={async (catProfile) => {
              playMilestoneChord();
              await handleApplyPlacement(catProfile);
            }}
          />
        )}

        {/* Step 3: 3m "First Win" 10-Word Quick Screener */}
        {stage === 'first_try' && !profile.firstDayTrialDone && currentWord && (
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-5 shadow-xs animate-fade-up">
            <div className="flex items-center justify-between text-xs">
              <span className="px-3 py-1 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 font-bold">
                第 3 步 · 第一次成功（10 词极速唤醒体验）
              </span>
              <span className="font-mono font-bold text-slate-500">
                {wordIdx + 1} / {sampleWords.length}
              </span>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 text-center space-y-3">
              <div className="text-3xl font-extrabold font-serif">{currentWord.word}</div>
              <div className="flex items-center justify-center gap-2 text-sm text-slate-500">
                {currentWord.phonetic && <span className="font-mono">{currentWord.phonetic}</span>}
                <button
                  type="button"
                  onClick={() => playPronunciation({ text: currentWord.word, rate: 0.95, accent: 'en-GB' })}
                  className="px-2.5 py-1 rounded-lg bg-blue-600/10 text-blue-700 dark:text-blue-300 text-xs font-bold inline-flex items-center gap-1"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>发音</span>
                </button>
              </div>
              <div className="text-[11px] text-slate-400">
                中文默认遮挡（防透题），凭第一反应判定即可
              </div>
            </div>

            {flashPrev && (
              <div className="px-3.5 py-2 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-between gap-2 text-xs">
                <span>
                  上一词 <strong>{flashPrev.word}</strong>：{flashPrev.zh}
                </span>
                <button
                  type="button"
                  onClick={() => void handleUndoFlashPrev()}
                  className="px-2.5 py-1 rounded-lg bg-amber-600 text-white font-bold shrink-0"
                >
                  记错了，撤回入库
                </button>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => void handleScreenDecision('forgot')}
                className="py-3.5 rounded-2xl border-2 border-amber-500/50 bg-amber-500/10 hover:bg-amber-500/18 text-amber-900 dark:text-amber-200 font-extrabold text-sm"
              >
                忘了 / 模糊（加入复习）
              </button>
              <button
                type="button"
                onClick={() => void handleScreenDecision('known')}
                className="py-3.5 rounded-2xl border-2 border-emerald-500/50 bg-emerald-500/10 hover:bg-emerald-500/18 text-emerald-900 dark:text-emerald-200 font-extrabold text-sm"
              >
                认识（直接跳过）
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Completion & Landing Card */}
        {stage === 'first_try' && profile.firstDayTrialDone && (
          <div className="rounded-3xl border border-emerald-500/35 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-5 shadow-xs animate-fade-up text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-600 mx-auto">
              <Sparkles className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-extrabold">首日启动完成！你已经迈出最关键的一步</h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              刚刚体验中跳过熟词 <strong>{knownCnt}</strong> 个、加入待复习 <strong>{forgotCnt}</strong> 个；明日预计到期复习{' '}
              <strong>{tomorrowDueCount}</strong> 张卡。
            </p>
            <div className="flex flex-wrap justify-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => void handleAddCalendar()}
                className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Calendar className="w-4 h-4" />
                <span>导出每日 {reminderTime} 日历提醒 (.ics)</span>
              </button>
              <button
                type="button"
                onClick={() => void handleEnterToday()}
                className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>进入今日学习计划 →</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* In-Place 30-Second Learning Principle Preview Modal (never breaks onboarding flow) */}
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
                  IELTS Pilot 学习原理速览
                </div>
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                  四大模块闭环 + 内置 FSRS 遗忘曲线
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
                    desc: '按目标与可用时长生成每日整块排课，不做碎片打卡。',
                    cls: 'bg-blue-600/10 text-blue-700 dark:text-blue-300',
                  },
                  {
                    Icon: BookOpen,
                    name: '英语基础',
                    desc: '高频词快筛 + 发音/拼写/句法诊所补洞 + 真实语境输入。',
                    cls: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300',
                  },
                  {
                    Icon: Target,
                    name: '雅思实战',
                    desc: '4 维定级摸底 + 听说读写四科限时定向提分。',
                    cls: 'bg-violet-500/12 text-violet-700 dark:text-violet-300',
                  },
                  {
                    Icon: User,
                    name: '我的档案',
                    desc: 'FSRS 复习本、高频错题本、英语时光机与月度复盘。',
                    cls: 'bg-amber-500/12 text-amber-800 dark:text-amber-300',
                  },
                ] as const
              ).map((item) => {
                const Icon = item.Icon;
                return (
                  <div
                    key={item.name}
                    className="p-3 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/70 flex items-start gap-2.5"
                  >
                    <span
                      className={`w-7 h-7 rounded-lg inline-flex items-center justify-center shrink-0 ${item.cls}`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </span>
                    <div className="space-y-0.5">
                      <div className="font-extrabold text-slate-900 dark:text-white">{item.name}</div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                        {item.desc}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="space-y-2">
              <FsrsCurveSvg compact />
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                系统为每张词卡独立追踪难度与稳定度，只在记忆快跌破 90% 临界线时才推给你复习；每次成功回忆后，间隔自动按 <strong>1天 → 4天 → 12天 → 30天</strong> 稳步拉长。
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] text-slate-600 dark:text-slate-300">
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800">
                <strong className="text-slate-900 dark:text-white block mb-0.5">防透题主动回忆</strong>
                释义、词根与拼写提示默认隐藏，先回忆再核对，真记住不假会。
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800">
                <strong className="text-slate-900 dark:text-white block mb-0.5">整块跨天轮换</strong>
                每次专注 ≥15 分钟，30 分钟档跨天整块轮换，防止无效打卡。
              </div>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800">
                <strong className="text-slate-900 dark:text-white block mb-0.5">纯本地离线零付费</strong>
                进度与录音 100% 存在本机，随时可导出备份，无订阅无广告。
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-extrabold transition"
              >
                我知道了，继续设定 →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
