import React, { useEffect, useState } from 'react';
import { Calendar, Check, Clock, Compass, Sparkles, Volume2 } from 'lucide-react';
import {
  addOrGetFsrsCard,
  applyCatExemptionsToAtoms,
  db,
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
import type { ReadingVocabItem, UserProfileRecord } from '../../types/pack';
import type { CatProfileV8, DailyMinutesV8, TargetLevelV8, V8Manifest } from '../../types/v8';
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

  const [targetLevel, setTargetLevel] = useState<TargetLevelV8>(
    profile.targetLevel || 'ielts_65_70'
  );
  const [pureEnglishMode, setPureEnglishMode] = useState<boolean>(Boolean(profile.pureEnglishMode));
  const [dailyMinutes, setDailyMinutes] = useState<DailyMinutesV8>(profile.dailyMinutes || 30);
  const [examDate, setExamDate] = useState(profile.examDate || '');
  const [reminderTime, setReminderTime] = useState(profile.reminderTime || '20:00');

  // Step 3 mini-screener state (10 NGSL A2 words)
  const [sampleWords, setSampleWords] = useState<ReadingVocabItem[]>([]);
  const [wordIdx, setWordIdx] = useState(0);
  const [knownCnt, setKnownCnt] = useState(0);
  const [forgotCnt, setForgotCnt] = useState(0);
  const [flashPrev, setFlashPrev] = useState<ReadingVocabItem | null>(null);
  const [tomorrowDueCount, setTomorrowDueCount] = useState(4);

  useEffect(() => {
    if (stage !== 'first_try' || profile.firstDayTrialDone) return;
    let alive = true;
    void db.readingVocabItems
      .where('chapterId')
      .equals('rv_ngsl_a2_01')
      .limit(10)
      .toArray()
      .then((rows) => {
        if (alive) setSampleWords(rows);
      });
    return () => {
      alive = false;
    };
  }, [profile.firstDayTrialDone, stage]);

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
    await db.profile.update('singleton', {
      targetLevel,
      pureEnglishMode,
      dailyMinutes,
      onboardingStage: 'done',
      onboardingDone: true,
      postOnboardingOpens: 0,
    });
    await onFinishedOnboarding();
  };

  const handleConfirmWelcome = async () => {
    playKeyClick();
    await db.profile.update('singleton', {
      targetLevel,
      pureEnglishMode,
      dailyMinutes,
      examDate: pureEnglishMode ? undefined : examDate || undefined,
      reminderTime,
      onboardingStage: 'placement',
    });
  };

  const handleApplyPlacement = async (catProfile: CatProfileV8) => {
    const exempted = await applyCatExemptionsToAtoms(
      catProfile.dimLevels,
      manifest.clinicAtomRegistry
    );
    await db.profile.update('singleton', {
      catProfile: { ...catProfile, exemptedAtomIds: exempted },
      onboardingStage: 'first_try',
    });
  };

  const handleScreenDecision = async (decision: 'known' | 'forgot') => {
    const cur = sampleWords[wordIdx];
    if (!cur) return;
    playKeyClick();
    await recordVocabScreening(cur.itemId, 'rehab', decision);
    if (decision === 'known') {
      setKnownCnt((c) => c + 1);
      setFlashPrev(cur);
    } else {
      setForgotCnt((c) => c + 1);
      setFlashPrev(null);
      await addOrGetFsrsCard({
        itemId: cur.itemId,
        source: '首日 10 词快筛',
        cardType: 'vocab',
        snapshot: {
          word: cur.word,
          cardKind: 'reading_synonym',
          prompt: cur.zh,
          answers: [cur.word],
          phonetic: cur.phonetic,
          pos: cur.pos,
          contextSentence: cur.exampleEn || undefined,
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
    await undoVocabScreeningKnown(flashPrev.itemId, 'rehab');
    await addOrGetFsrsCard({
      itemId: flashPrev.itemId,
      source: '首日 10 词快筛（撤回入库）',
      cardType: 'vocab',
      snapshot: {
        word: flashPrev.word,
        cardKind: 'reading_synonym',
        prompt: flashPrev.zh,
        answers: [flashPrev.word],
        phonetic: flashPrev.phonetic,
        pos: flashPrev.pos,
        contextSentence: flashPrev.exampleEn || undefined,
      },
    });
    setKnownCnt((c) => Math.max(0, c - 1));
    setForgotCnt((c) => c + 1);
    setFlashPrev(null);
    onNotify(`已撤回「${flashPrev.word}」并精准加入 FSRS 复习队列`);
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
    const siteUrl =
      typeof window !== 'undefined' && window.location.origin.startsWith('http')
        ? `${window.location.origin}${window.location.pathname}`
        : 'https://ielts.204514.xyz/';
    const ics = buildDailyReminderIcs({
      reminderTime,
      dailyMinutes: dailyMinutes === 90 ? 60 : dailyMinutes,
      siteUrl,
      nextLessonId: '今日整块计划',
    });
    const mode = await shareOrDownloadIcs(ics);
    onNotify(mode === 'shared' ? `已分享每日 ${reminderTime} 学习日历提醒` : `已下载 .ics 日历提醒文件`);
  };

  const currentWord = sampleWords[wordIdx] || null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-8 px-4 flex flex-col items-center justify-center">
      <div className="w-full max-w-2xl space-y-5">
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center gap-2 font-extrabold text-base">
            <Compass className="w-5 h-5 text-blue-600" />
            <span>IELTS Pilot V8 · 英语底座 × 雅思实战</span>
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
            <div className="space-y-1.5">
              <span className="px-3 py-1 rounded-full bg-blue-600/10 text-blue-700 dark:text-blue-300 text-xs font-bold">
                第 1 步 · 30 秒目标设定
              </span>
              <h1 className="text-xl sm:text-2xl font-extrabold">选择你当前最贴合的学习档位</h1>
              <p className="text-xs sm:text-sm text-slate-500">
                全站离线运行、零付费服务器依赖；只需选 1 次，随时可在系统设置微调。
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              {(
                [
                  { id: 'rehab_55', title: '复健实用 (~5.5)', desc: '1,500→3,000 词唤醒 + 红线 + 情景输入' },
                  { id: 'ielts_65_70', title: '雅思通关 (6.5~7.0)', desc: '核心 5,000 词 + 四科全题型实战（推荐）' },
                  { id: 'mastery_75_plus', title: '高分精通 (7.5+)', desc: '全三阶词表 + 长篇限时与高阶输出' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTargetLevel(opt.id)}
                  className={`p-3.5 rounded-2xl border text-left transition ${
                    targetLevel === opt.id
                      ? 'border-blue-600 bg-blue-600/8 text-blue-800 dark:text-blue-200'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="font-extrabold">{opt.title}</div>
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
                onClick={() => setPureEnglishMode((v) => !v)}
                className={`px-3.5 py-1.5 rounded-xl font-bold ${
                  pureEnglishMode ? 'bg-emerald-600 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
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

            {!pureEnglishMode && (
              <div className="grid sm:grid-cols-2 gap-3 text-xs">
                <label className="space-y-1">
                  <span className="font-bold">目标考试日期（可选）</span>
                  <input
                    type="date"
                    value={examDate}
                    onChange={(e) => setExamDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-bold">每日提醒时间</span>
                  <input
                    type="time"
                    value={reminderTime}
                    onChange={(e) => setReminderTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                  />
                </label>
              </div>
            )}

            <button
              type="button"
              onClick={() => void handleConfirmWelcome()}
              className="w-full py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-sm transition"
            >
              下一步：3 分钟摸底定级（可跳过） →
            </button>
          </div>
        )}

        {/* Step 2: 4D CAT Placement */}
        {stage === 'placement' && (
          <FirstDayPlacementCard
            manifest={manifest}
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
                秒认（直接跳过）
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
              刚刚体验中秒认跳过 <strong>{knownCnt}</strong> 词、精准捞出 <strong>{forgotCnt}</strong> 个待巩固词；明日预计到期复习{' '}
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
                <span>进入今日航行台 →</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
