import React, { Suspense } from 'react';
import {
  Calendar,
  HardDriveDownload,
  HelpCircle,
  Keyboard,
  KeyRound,
  Monitor,
  Moon,
  SlidersHorizontal,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { lazyWithRetry } from '../../app/lazyWithRetry';
import type { SettingsTabId } from '../../app/Router';
import { db, hydrateProfileV9Defaults, nextMonotonicTimestamp } from '../../db/db';
import { buildDailyReminderIcs, shareOrDownloadIcs } from '../../engine/icsReminder';
import { setTtsSourceMode } from '../../engine/ttsProviders';
import { THEME_OPTIONS, type ThemeMode } from '../../engine/theme';
import {
  ALL_TRACK_DESCRIPTORS,
  buildDualAxisProfilePatch,
  DEFAULT_TRACK_TARGET_SCORES,
  getTrackDescriptor,
  TRACK_TARGET_SCORE_OPTIONS,
} from '../../tracks/registry';
import type { BaseCefrLevel, BenchmarkTrackId, UserProfileRecord } from '../../types/pack';
const AiKeyVaultPanel = lazyWithRetry(() =>
  import('./AiKeyVaultPanel').then((m) => ({ default: m.AiKeyVaultPanel }))
);
const SystemGuideAboutPanel = lazyWithRetry(() =>
  import('./SystemGuideAboutPanel').then((m) => ({ default: m.SystemGuideAboutPanel }))
);
const DataBackupPanel = lazyWithRetry(() =>
  import('./DataBackupPanel').then((m) => ({ default: m.DataBackupPanel }))
);

interface SystemSettingsViewProps {
  tab: SettingsTabId;
  section?: string;
  onSelectTab: (tab: SettingsTabId) => void;
  profile?: UserProfileRecord;
  themeMode: ThemeMode;
  onThemeModeChange: (mode: ThemeMode) => void;
  soundOn: boolean;
  useSoftKeyboard: boolean;
  backupOverdue?: boolean;
  onToggleSound: () => void;
  onToggleSoftKeyboard: () => void;
  onPlanUpdated: () => void;
  onNotify: (msg: string) => void;
}

const SETTINGS_TABS: Array<{
  id: SettingsTabId;
  Icon: React.ComponentType<{ className?: string }>;
  label: string;
}> = [
  { id: 'preferences', Icon: SlidersHorizontal, label: '训练偏好' },
  { id: 'backup', Icon: HardDriveDownload, label: '数据备份与迁移' },
  { id: 'ai_keys', Icon: KeyRound, label: 'AI 模型密钥' },
  { id: 'about', Icon: HelpCircle, label: '使用指南与关于' },
];

export const SystemSettingsView: React.FC<SystemSettingsViewProps> = ({
  tab,
  section,
  onSelectTab,
  profile,
  themeMode,
  onThemeModeChange,
  soundOn,
  useSoftKeyboard,
  backupOverdue = false,
  onToggleSound,
  onToggleSoftKeyboard,
  onPlanUpdated,
  onNotify,
}) => {
  const hydrated = hydrateProfileV9Defaults(profile);
  const activeTrackId: BenchmarkTrackId = hydrated.activeTrackId || 'ielts';
  const activeTrack = getTrackDescriptor(activeTrackId);
  const baseCefr: BaseCefrLevel = hydrated.baseCefr || 'B1';
  const currentEnrollment = hydrated.enrolledTracks?.[activeTrackId];
  const currentTargetScore =
    currentEnrollment?.targetScoreLabel || DEFAULT_TRACK_TARGET_SCORES[activeTrackId];
  const currentExamDate = currentEnrollment?.examDate || profile?.examDate || '';
  const currentReminderTime = hydrated.reminderTime || '20:00';

  const applyDualAxisUpdate = async (
    opts: {
      activeTrackId?: BenchmarkTrackId;
      baseCefr?: BaseCefrLevel;
      targetScoreLabel?: string;
      examDate?: string;
    },
    toastText?: string
  ) => {
    const patch = buildDualAxisProfilePatch({
      current: profile,
      ...opts,
    });
    await db.profile.update('singleton', patch);
    onPlanUpdated();
    if (toastText) onNotify(toastText);
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-800 overflow-x-auto">
        <div className="flex items-center gap-1 min-w-max">
          {SETTINGS_TABS.map((t) => {
            const active = tab === t.id;
            const TabIcon = t.Icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onSelectTab(t.id)}
                className={`px-3.5 py-3 text-sm font-bold flex items-center gap-2 border-b-2 -mb-px transition whitespace-nowrap ${
                  active
                    ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <TabIcon className="w-4 h-4" />
                <span>{t.label}</span>
                {t.id === 'backup' && backupOverdue && (
                  <span className="w-2 h-2 rounded-full bg-emerald-500" title="建议导出最新备份" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 1. PREFERENCES */}
      {tab === 'preferences' && (
        <div className="max-w-3xl xl:max-w-4xl p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-5 text-sm shadow-2xs">
          <div className="text-base sm:text-lg font-extrabold">界面外观与训练交互偏好</div>

          <div className="space-y-4 divide-y divide-slate-100 dark:divide-slate-800">
            {/* V9 Dual-Axis Profile: Base CEFR × Active Benchmark Track + Enrolled Target */}
            <div className="pt-2 space-y-4">
              <div className="space-y-2">
                <div>
                  <div className="font-bold">当前实战标尺（顶栏与底栏第 3 槽位动态适配）</div>
                  <div className="text-xs sm:text-sm text-slate-500">
                    词汇与 FSRS 记忆卡片跨标尺 100% 共享，随时切换实战方向零重复建卡
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  {ALL_TRACK_DESCRIPTORS.map((td) => {
                    const selected = activeTrackId === td.trackId;
                    return (
                      <button
                        key={td.trackId}
                        type="button"
                        data-settings-track-btn={td.trackId}
                        onClick={() =>
                          void applyDualAxisUpdate(
                            { activeTrackId: td.trackId },
                            `已切换实战标尺：${td.navLabelZh}`
                          )
                        }
                        className={`p-3 rounded-xl border text-left transition ${
                          selected
                            ? 'border-blue-600 bg-blue-600/8 text-blue-800 dark:text-blue-200'
                            : 'border-slate-200 dark:border-slate-700 hover:border-blue-400'
                        }`}
                      >
                        <div className="font-extrabold">{td.navLabelZh}</div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                          {td.titleZh}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <div>
                  <div className="font-bold">本标尺目标分档（{activeTrack.navLabelZh}）</div>
                  <div className="text-xs text-slate-500">
                    当前目标：{activeTrack.formatTargetScore(currentTargetScore)}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  {TRACK_TARGET_SCORE_OPTIONS[activeTrackId].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      data-settings-target-score-btn={opt.value}
                      onClick={() =>
                        void applyDualAxisUpdate(
                          { targetScoreLabel: opt.value },
                          `已更新目标：${activeTrack.formatTargetScore(opt.value)}`
                        )
                      }
                      className={`p-3 rounded-xl border text-left transition ${
                        currentTargetScore === opt.value
                          ? 'border-blue-600 bg-blue-600/8 text-blue-800 dark:text-blue-200'
                          : 'border-slate-200 dark:border-slate-700 hover:border-blue-400'
                      }`}
                    >
                      <div className="font-extrabold">{opt.label}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {opt.desc}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div>
                  <div className="font-bold">通用英语底座等级（调控助教意群分块讲解深度）</div>
                  <div className="text-xs text-slate-500">
                    A2 侧重主谓宾主干与短语块；B1 聚焦从句与词伙；B2/C1 直击语篇逻辑与语域差异
                  </div>
                </div>
                <div className="inline-flex flex-wrap rounded-xl bg-slate-100 dark:bg-slate-800 p-1 gap-1 text-xs">
                  {(['Pre-A2', 'A2', 'B1', 'B2', 'C1'] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      data-settings-base-cefr={lvl}
                      onClick={() =>
                        void applyDualAxisUpdate(
                          { baseCefr: lvl },
                          `已更新通用英语底座等级：${lvl}`
                        )
                      }
                      className={`px-2.5 py-1.5 rounded-lg font-mono font-bold ${
                        baseCefr === lvl
                          ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs'
                          : 'text-slate-500'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div>
                  <div className="font-bold">暂不备考 / 纯英语模式</div>
                  <div className="text-xs text-slate-500">
                    开启后自动切至「综合实战」，隐藏考试倒计时并将今日排课聚焦英语基础与真实语境
                  </div>
                </div>
                <button
                  type="button"
                  data-settings-pure-english-toggle="true"
                  onClick={() => {
                    const nextTrack: BenchmarkTrackId =
                      activeTrackId === 'general' ? 'ielts' : 'general';
                    void applyDualAxisUpdate(
                      { activeTrackId: nextTrack },
                      nextTrack === 'general'
                        ? '已切换至综合实战（纯英语模式，排课聚焦基础与真实输入）'
                        : '已切换至雅思实战排课'
                    );
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border transition ${
                    activeTrackId === 'general'
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {activeTrackId === 'general' ? '纯英语模式：已开启' : '纯英语模式：关'}
                </button>
              </div>

              {/* Strictly Decoupled: examDate ONLY when track.hasExamCountdown; reminderTime ALWAYS visible! */}
              <div
                className={`grid gap-3 pt-2 text-xs ${
                  activeTrack.hasExamCountdown ? 'sm:grid-cols-2' : 'grid-cols-1'
                }`}
              >
                {activeTrack.hasExamCountdown && (
                  <label data-settings-exam-date="true" className="space-y-1">
                    <span className="font-bold">
                      目标考试日期（{activeTrack.navLabelZh}倒计时，可选）
                    </span>
                    <input
                      type="date"
                      value={currentExamDate}
                      onChange={(e) =>
                        void applyDualAxisUpdate(
                          { examDate: e.target.value },
                          e.target.value ? `已更新目标考试日期：${e.target.value}` : '已清除考试日期'
                        )
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                    />
                  </label>
                )}

                <div data-settings-reminder-time="true" className="space-y-1">
                  <span className="font-bold block">每日学习提醒时间（全标尺常驻）</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="time"
                      value={currentReminderTime}
                      onChange={async (e) => {
                        const val = e.target.value || '20:00';
                        await db.profile.update('singleton', {
                          reminderTime: val,
                          updatedAt: nextMonotonicTimestamp(profile?.updatedAt),
                        });
                        onNotify(`每日提醒时间已设为 ${val}`);
                      }}
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                    />
                    <button
                      type="button"
                      data-settings-export-ics="true"
                      onClick={async () => {
                        const rawOrigin =
                          typeof window !== 'undefined' && window.location.origin.startsWith('http')
                            ? `${window.location.origin}${window.location.pathname}`
                            : undefined;
                        const mins = profile?.dailyMinutes || 30;
                        const ics = buildDailyReminderIcs({
                          reminderTime: currentReminderTime,
                          dailyMinutes: mins === 90 ? 60 : mins,
                          trackId: activeTrackId,
                          siteUrl: rawOrigin,
                          nextLessonId: '今日整块计划',
                        });
                        await shareOrDownloadIcs(ics, undefined, activeTrackId);
                        onNotify(`已导出每日 ${currentReminderTime} 日历提醒 (.ics)`);
                      }}
                      className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:border-blue-500 font-bold inline-flex items-center gap-1 shrink-0"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>导出 .ics</span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div>
                  <div className="font-bold">每日可用时长（最小有效块 ≥ 15 分钟）</div>
                  <div className="text-xs text-slate-500">30 分钟档自动启用跨天整块轮换，防止碎片化</div>
                </div>
                <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 gap-1 text-xs">
                  {([15, 30, 60, 90] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={async () => {
                        await db.profile.update('singleton', {
                          dailyMinutes: m,
                          updatedAt: nextMonotonicTimestamp(profile?.updatedAt),
                        });
                        onPlanUpdated();
                        onNotify(`每日节奏已调整为 ${m} 分钟`);
                      }}
                      className={`px-3 py-1.5 rounded-lg font-mono font-bold ${
                        (profile?.dailyMinutes || 30) === m
                          ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs'
                          : 'text-slate-500'
                      }`}
                    >
                      {m}m
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-bold">外观主题模式</div>
                <div className="text-xs sm:text-sm text-slate-500">
                  支持白天浅色、黑夜护眼深色或自动跟随系统设置
                </div>
              </div>
              <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 gap-1 text-xs sm:text-sm">
                {THEME_OPTIONS.map((opt) => {
                  const IconComp =
                    opt.id === 'light' ? Sun : opt.id === 'dark' ? Moon : Monitor;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onThemeModeChange(opt.id)}
                      className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition ${
                        themeMode === opt.id
                          ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-2xs'
                          : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                      }`}
                    >
                      <IconComp className="w-3.5 h-3.5" />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-bold">默认发音口音与精听语速</div>
                <div className="text-xs sm:text-sm text-slate-500">支持英式 RP、美式 GA 与澳式发音切换</div>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 gap-1">
                  {(['en-GB', 'en-US', 'en-AU'] as const).map((acc) => (
                    <button
                      key={acc}
                      type="button"
                      onClick={() => void db.profile.update('singleton', { accent: acc })}
                      className={`px-3 py-1.5 rounded-lg font-bold ${
                        (profile?.accent || 'en-GB') === acc
                          ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs'
                          : 'text-slate-500'
                      }`}
                    >
                      {acc === 'en-GB' ? '英音 (UK)' : acc === 'en-US' ? '美音 (US)' : '澳音 (AU)'}
                    </button>
                  ))}
                </div>
                <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 gap-1">
                  {([1.0, 1.2, 1.4] as const).map((spd) => (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => void db.profile.update('singleton', { defaultSpeed: spd })}
                      className={`px-2.5 py-1.5 rounded-lg font-mono font-bold ${
                        (profile?.defaultSpeed || 1.2) === spd
                          ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs'
                          : 'text-slate-500'
                      }`}
                    >
                      {spd}x
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-bold">语音朗读音源（离线控制）</div>
                <div className="text-xs sm:text-sm text-slate-500">
                  「仅系统离线语音」零外部网络请求，完全离线运行
                </div>
              </div>
              <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 gap-1 text-xs sm:text-sm">
                {(
                  [
                    { id: 'auto', label: '自动优选音源' },
                    { id: 'system_only', label: '仅系统离线语音' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      void setTtsSourceMode(m.id);
                      onNotify(
                        m.id === 'system_only'
                          ? '已切换为纯系统离线语音（零外部语音接口请求）'
                          : '已开启自动优选多级发音引擎'
                      );
                    }}
                    className={`px-3 py-1.5 rounded-lg font-bold ${
                      (profile?.ttsSourceMode || 'auto') === m.id
                        ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs'
                        : 'text-slate-500'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-bold">拼写输入与反馈音效</div>
                <div className="text-xs sm:text-sm text-slate-500">
                  iPad 触屏可开启内嵌防联想纯拼写软键盘
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs sm:text-sm">
                <button
                  type="button"
                  onClick={onToggleSoftKeyboard}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 font-bold inline-flex items-center gap-1.5"
                >
                  <Keyboard className="w-4 h-4 text-slate-500" />
                  <span>{useSoftKeyboard ? '内嵌软键盘：开' : '实体键盘输入'}</span>
                </button>
                <button
                  type="button"
                  onClick={onToggleSound}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 font-bold inline-flex items-center gap-1.5"
                >
                  {soundOn ? (
                    <Volume2 className="w-4 h-4 text-blue-600" />
                  ) : (
                    <VolumeX className="w-4 h-4 text-slate-400" />
                  )}
                  <span>{soundOn ? '音效：开' : '音效：关'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. BACKUP & MIGRATION */}
      {tab === 'backup' && (
        <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">加载数据备份与迁移面板...</div>}>
          <DataBackupPanel onPlanUpdated={onPlanUpdated} onNotify={onNotify} />
        </Suspense>
      )}

      {/* 3. AI MODEL KEYS */}
      {tab === 'ai_keys' && (
        <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">加载模型密钥面板...</div>}>
          <AiKeyVaultPanel onNotify={onNotify} />
        </Suspense>
      )}

      {/* 4. GUIDE, FSRS & OPEN LICENSES */}
      {tab === 'about' && (
        <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">加载使用指南与关于面板...</div>}>
          <SystemGuideAboutPanel section={section} onNotify={onNotify} />
        </Suspense>
      )}
    </div>
  );
};
