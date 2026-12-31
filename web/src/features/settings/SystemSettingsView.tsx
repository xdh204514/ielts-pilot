import React, { Suspense, useEffect, useRef, useState } from 'react';
import {
  Calendar,
  Check,
  ChevronDown,
  HardDriveDownload,
  HelpCircle,
  Keyboard,
  KeyRound,
  Monitor,
  Moon,
  SlidersHorizontal,
  Sun,
  Target,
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

export interface SystemSettingsViewProps {
  tab?: SettingsTabId;
  section?: string;
  onSelectTab?: (tab: SettingsTabId) => void;
  embeddedPreferencesOnly?: boolean;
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

const L1_CARD_CLASS = 'surface-card rounded-2xl p-5 sm:p-6';

export const SystemSettingsView: React.FC<SystemSettingsViewProps> = ({
  tab = 'preferences',
  section,
  onSelectTab,
  embeddedPreferencesOnly = false,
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
  const effectiveTab: SettingsTabId = embeddedPreferencesOnly ? 'preferences' : tab;
  const hydrated = hydrateProfileV9Defaults(profile);
  const activeTrackId: BenchmarkTrackId = hydrated.activeTrackId || 'ielts';
  const activeTrack = getTrackDescriptor(activeTrackId);
  const baseCefr: BaseCefrLevel = hydrated.baseCefr || 'B1';
  const currentEnrollment = hydrated.enrolledTracks?.[activeTrackId];
  const currentTargetScore =
    currentEnrollment?.targetScoreLabel || DEFAULT_TRACK_TARGET_SCORES[activeTrackId];
  const currentExamDate = currentEnrollment?.examDate || profile?.examDate || '';
  const currentReminderTime = hydrated.reminderTime || '20:00';
  const [labTracksOpen, setLabTracksOpen] = useState(activeTrackId !== 'ielts');
  const [savedFlash, setSavedFlash] = useState(false);
  const savedTimerRef = useRef<number | null>(null);

  const flashSaved = () => {
    setSavedFlash(true);
    if (savedTimerRef.current !== null) {
      window.clearTimeout(savedTimerRef.current);
    }
    savedTimerRef.current = window.setTimeout(() => {
      setSavedFlash(false);
      savedTimerRef.current = null;
    }, 1800);
  };

  useEffect(
    () => () => {
      if (savedTimerRef.current !== null) {
        window.clearTimeout(savedTimerRef.current);
      }
    },
    []
  );

  useEffect(() => {
    if (activeTrackId !== 'ielts') {
      setLabTracksOpen(true);
    }
  }, [activeTrackId]);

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
    flashSaved();
    if (toastText) onNotify(toastText);
  };

  return (
    <div className="space-y-6">
      {!embeddedPreferencesOnly && (
        <div className="border-b border-[var(--border-hairline)] overflow-x-auto">
          <div className="flex items-center gap-1 min-w-max">
            {SETTINGS_TABS.map((t) => {
              const active = effectiveTab === t.id;
              const TabIcon = t.Icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onSelectTab?.(t.id)}
                  className={`px-3.5 py-3 text-sm font-medium flex items-center gap-2 border-b-2 -mb-px transition whitespace-nowrap ${
                    active
                      ? 'border-[var(--brand-primary)] text-[var(--brand-text)]'
                      : 'border-transparent text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <TabIcon className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                  <span>{t.label}</span>
                  {t.id === 'backup' && backupOverdue && (
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-[var(--status-warning)]"
                      title="建议导出最新离线备份"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 1. PREFERENCES — 3 Clean Grouped L1 Cards (§2.1 Tab 3 & §5.2) */}
      {effectiveTab === 'preferences' && (
        <div className="max-w-3xl xl:max-w-4xl space-y-5 text-sm">
          {/* Card 1 · 学习标尺与能力目标 */}
          <section className={L1_CARD_CLASS} data-settings-card="track-goals">
            <div className="pb-4 border-b border-[var(--border-hairline)]">
              <h3 className="text-[15px] sm:text-base font-semibold text-[var(--ink-primary)] flex items-center gap-2">
                <Target className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0" aria-hidden="true" />
                <span>学习标尺与能力目标</span>
              </h3>
              <p className="text-sm leading-6 text-[var(--ink-secondary)] mt-1">
                词汇与抗遗忘记忆卡片跨标尺 100% 共享，随时切换实战方向零重复建卡。
              </p>
            </div>

            <div className="divide-y divide-[var(--border-hairline)]">
              {/* 4 Benchmark Tracks (Primary IELTS + Controlled <details> Lab Tracks) */}
              <div className="py-4 space-y-2.5">
                <div>
                  <div className="font-medium text-[var(--ink-primary)]">
                    当前实战标尺
                  </div>
                  <p className="text-sm leading-6 text-[var(--ink-secondary)]">
                    顶栏与移动端底栏第 3 槽位将随所选标尺自动切换实战题库与评分标准。
                  </p>
                </div>
                {(() => {
                  const ieltsTd =
                    ALL_TRACK_DESCRIPTORS.find((t) => t.trackId === 'ielts') ||
                    getTrackDescriptor('ielts');
                  const labTracks = ALL_TRACK_DESCRIPTORS.filter((t) => t.trackId !== 'ielts');
                  const ieltsSelected = activeTrackId === 'ielts';
                  return (
                    <div className="space-y-2">
                      <button
                        type="button"
                        data-settings-track-btn="ielts"
                        onClick={() =>
                          void applyDualAxisUpdate(
                            { activeTrackId: 'ielts' },
                            `已切换实战标尺：${ieltsTd.navLabelZh}`
                          )
                        }
                        className={`w-full p-3 min-h-[44px] rounded-[10px] border text-left transition ${
                          ieltsSelected
                            ? 'border-[var(--brand-primary)] bg-[var(--brand-subtle)] text-[var(--brand-text)]'
                            : 'border-[var(--border-hairline)] bg-[var(--surface-inset)]/60 hover:border-[var(--border-strong)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)]'
                        }`}
                      >
                        <div className="text-sm font-medium">{ieltsTd.navLabelZh}</div>
                        <div
                          title={ieltsTd.titleZh}
                          className="text-xs text-[var(--ink-secondary)] mt-0.5 line-clamp-1"
                        >
                          {ieltsTd.titleZh}
                        </div>
                      </button>

                      <details
                        data-settings-lab-tracks="true"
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
                              td.trackId === 'general'
                                ? '日常与职场实用 · 无考期倒计时'
                                : td.titleZh;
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
                                className={`p-3 min-h-[44px] rounded-[10px] border text-left transition ${
                                  selected
                                    ? 'border-[var(--brand-primary)] bg-[var(--brand-subtle)] text-[var(--brand-text)]'
                                    : 'border-[var(--border-hairline)] bg-[var(--surface-card)] hover:border-[var(--border-strong)] text-[var(--ink-primary)]'
                                }`}
                              >
                                <div className="text-sm font-medium">{td.navLabelZh}</div>
                                <div
                                  title={subtitle}
                                  className="text-xs text-[var(--ink-secondary)] mt-0.5 line-clamp-1"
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

              {/* 3 Target Score Tiers */}
              <div className="py-4 space-y-2.5">
                <div>
                  <div className="font-medium text-[var(--ink-primary)]">
                    本标尺目标分档（{activeTrack.navLabelZh}）
                  </div>
                  <p className="text-sm leading-6 text-[var(--ink-secondary)] tabular-nums">
                    当前目标：{activeTrack.formatTargetScore(currentTargetScore)}
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {TRACK_TARGET_SCORE_OPTIONS[activeTrackId].map((opt) => {
                    const selected = currentTargetScore === opt.value;
                    return (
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
                        className={`p-3 min-h-[44px] rounded-[10px] border text-left transition ${
                          selected
                            ? 'border-[var(--brand-primary)] bg-[var(--brand-subtle)] text-[var(--brand-text)]'
                            : 'border-[var(--border-hairline)] bg-[var(--surface-inset)]/60 hover:border-[var(--border-strong)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)]'
                        }`}
                      >
                        <div className="text-sm font-medium tabular-nums">{opt.label}</div>
                        <div className="text-xs leading-5 text-[var(--ink-secondary)] mt-0.5 tabular-nums">
                          {opt.desc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* General English Base CEFR */}
              <div className="py-4 flex flex-wrap items-center justify-between gap-3">
                <div className="max-w-xl">
                  <div className="font-medium text-[var(--ink-primary)]">
                    通用英语底座等级（CEFR）
                  </div>
                  <p className="text-sm leading-6 text-[var(--ink-secondary)]">
                    调控随堂微助教与查词语境 AI 讲解深浅：A2 侧重主干与短语块，B1 聚焦从句与词伙，B2/C1 直击语篇逻辑与语域差异。
                  </p>
                </div>
                <div className="inline-flex flex-wrap rounded-xl bg-[var(--surface-inset)] p-1 gap-1 text-xs">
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
                      className={`min-h-[36px] px-3 py-1.5 rounded-[10px] font-mono font-medium tabular-nums transition ${
                        baseCefr === lvl
                          ? 'bg-[var(--surface-card)] text-[var(--brand-text)] shadow-2xs'
                          : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              {/* Strictly Conditional Exam Date: ONLY rendered when activeTrack.hasExamCountdown is true */}
              {activeTrack.hasExamCountdown && (
                <div className="pt-4">
                  <label
                    data-settings-exam-date="true"
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                  >
                    <div>
                      <span className="font-medium text-[var(--ink-primary)] block">
                        目标考试日期（{activeTrack.navLabelZh}倒计时，可选）
                      </span>
                      <span className="text-sm leading-6 text-[var(--ink-secondary)] block">
                        设置后用于校准冲刺排课节奏与备考周期提示，留空则不显示倒计时。
                      </span>
                    </div>
                    <input
                      type="date"
                      value={currentExamDate}
                      onChange={(e) =>
                        void applyDualAxisUpdate(
                          { examDate: e.target.value },
                          e.target.value ? `已更新目标考试日期：${e.target.value}` : '已清除考试日期'
                        )
                      }
                      className="w-full sm:w-48 min-h-[40px] px-3 py-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] text-[var(--ink-primary)] tabular-nums focus:outline-none focus:border-[var(--brand-primary)]"
                    />
                  </label>
                </div>
              )}
            </div>
          </section>

          {/* Card 2 · 每日专注节奏与提醒 */}
          <section className={L1_CARD_CLASS} data-settings-card="pace-reminder">
            <div className="pb-4 border-b border-[var(--border-hairline)]">
              <h3 className="text-[15px] sm:text-base font-semibold text-[var(--ink-primary)] flex items-center gap-2">
                <Calendar className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0" aria-hidden="true" />
                <span>每日专注节奏与提醒</span>
              </h3>
              <p className="text-sm leading-6 text-[var(--ink-secondary)] mt-1">
                按整块有效时长编排每日焦点任务，全标尺支持离线系统日历提醒。
              </p>
            </div>

            <div className="divide-y divide-[var(--border-hairline)]">
              {/* Daily Available Minutes */}
              <div className="py-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-medium text-[var(--ink-primary)]">
                    每日可用时长
                  </div>
                  <p className="text-sm leading-6 text-[var(--ink-secondary)]">
                    最小有效块 ≥ 15 分钟；30 分钟档自动启用跨天整块轮换，告别碎片化刷题。
                  </p>
                </div>
                <div className="inline-flex flex-wrap rounded-xl bg-[var(--surface-inset)] p-1 gap-1 text-xs sm:text-sm">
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
                        flashSaved();
                        onNotify(`每日节奏已调整为 ${m} 分钟`);
                      }}
                      className={`min-h-[36px] px-3 py-1.5 rounded-[10px] font-medium tabular-nums transition ${
                        (profile?.dailyMinutes || 30) === m
                          ? 'bg-[var(--surface-card)] text-[var(--brand-text)] shadow-2xs'
                          : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {m} 分钟
                    </button>
                  ))}
                </div>
              </div>

              {/* Unconditional Daily Reminder Time + .ics Calendar Export */}
              <div
                data-settings-reminder-time="true"
                className="pt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
              >
                <div>
                  <span className="font-medium text-[var(--ink-primary)] block">
                    每日学习提醒时间（全标尺常驻）
                  </span>
                  <p className="text-sm leading-6 text-[var(--ink-secondary)]">
                    支持一键导出标准日历文件（.ics）写入系统日历，无需开启浏览器后台推送。
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <input
                    type="time"
                    aria-label="每日学习提醒时间"
                    value={currentReminderTime}
                    onChange={async (e) => {
                      const val = e.target.value || '20:00';
                      await db.profile.update('singleton', {
                        reminderTime: val,
                        updatedAt: nextMonotonicTimestamp(profile?.updatedAt),
                      });
                      flashSaved();
                      onNotify(`每日提醒时间已设为 ${val}`);
                    }}
                    className="w-32 min-h-[40px] px-3 py-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] text-[var(--ink-primary)] tabular-nums focus:outline-none focus:border-[var(--brand-primary)]"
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
                    className="min-h-[40px] px-3.5 py-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] font-medium text-[var(--ink-primary)] inline-flex items-center gap-1.5 shrink-0 transition"
                  >
                    <Calendar className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                    <span>导出 .ics</span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Card 3 · 外观、语音音源与输入体验 */}
          <section className={L1_CARD_CLASS} data-settings-card="appearance-audio-input">
            <div className="pb-4 border-b border-[var(--border-hairline)]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-[15px] sm:text-base font-semibold text-[var(--ink-primary)] flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0" aria-hidden="true" />
                  <span>外观、语音音源与输入体验</span>
                </h3>
                {savedFlash && (
                  <span
                    data-settings-saved-badge="true"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--status-success)]/[0.1] text-[var(--status-success)] text-xs font-medium transition-opacity"
                  >
                    <Check className="w-3 h-3 stroke-[1.75]" aria-hidden="true" />
                    <span>已自动保存</span>
                  </span>
                )}
              </div>
              <p className="text-sm leading-6 text-[var(--ink-secondary)] mt-1">
                定制日夜护眼界面、离线朗读发音偏好与触屏防透题纯拼写键盘。
              </p>
            </div>

            <div className="divide-y divide-[var(--border-hairline)]">
              {/* Theme Mode */}
              <div className="py-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-medium text-[var(--ink-primary)]">
                    外观主题模式
                  </div>
                  <p className="text-sm leading-6 text-[var(--ink-secondary)]">
                    支持白天浅色、夜间护眼深色或自动跟随系统设置。
                  </p>
                </div>
                <div className="inline-flex rounded-xl bg-[var(--surface-inset)] p-1 gap-1 text-xs sm:text-sm">
                  {THEME_OPTIONS.map((opt) => {
                    const IconComp =
                      opt.id === 'light' ? Sun : opt.id === 'dark' ? Moon : Monitor;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          onThemeModeChange(opt.id);
                          flashSaved();
                        }}
                        className={`min-h-[36px] px-3 py-1.5 rounded-[10px] font-medium flex items-center gap-1.5 transition ${
                          themeMode === opt.id
                            ? 'bg-[var(--surface-card)] text-[var(--brand-text)] shadow-2xs'
                            : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        <IconComp className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Accent & Listening Speed */}
              <div className="py-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-medium text-[var(--ink-primary)]">
                    默认发音口音与精听语速
                  </div>
                  <p className="text-sm leading-6 text-[var(--ink-secondary)]">
                    支持英式 RP、美式 GA 与澳式发音切换，并设定例句默认语速。
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                  <div className="inline-flex rounded-xl bg-[var(--surface-inset)] p-1 gap-1">
                    {(['en-GB', 'en-US', 'en-AU'] as const).map((acc) => {
                      const accLabel =
                        acc === 'en-GB'
                          ? '英音 (UK)'
                          : acc === 'en-US'
                            ? '美音 (US)'
                            : '澳音 (AU)';
                      return (
                        <button
                          key={acc}
                          type="button"
                          onClick={() => {
                            void db.profile.update('singleton', {
                              accent: acc,
                              updatedAt: nextMonotonicTimestamp(profile?.updatedAt),
                            });
                            flashSaved();
                            onNotify(`默认发音口音已切换为 ${accLabel}`);
                          }}
                          className={`min-h-[36px] px-3 py-1.5 rounded-[10px] font-medium transition-colors ${
                            (profile?.accent || 'en-GB') === acc
                              ? 'bg-[var(--surface-card)] text-[var(--brand-text)] shadow-2xs'
                              : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                          }`}
                        >
                          {accLabel}
                        </button>
                      );
                    })}
                  </div>
                  <div className="inline-flex rounded-xl bg-[var(--surface-inset)] p-1 gap-1">
                    {([1.0, 1.2, 1.4] as const).map((spd) => (
                      <button
                        key={spd}
                        type="button"
                        onClick={() => {
                          void db.profile.update('singleton', {
                            defaultSpeed: spd,
                            updatedAt: nextMonotonicTimestamp(profile?.updatedAt),
                          });
                          flashSaved();
                          onNotify(`默认精听语速已设为 ${spd.toFixed(1)}x`);
                        }}
                        className={`min-h-[36px] px-2.5 py-1.5 rounded-[10px] font-mono font-medium tabular-nums transition-colors ${
                          (profile?.defaultSpeed || 1.2) === spd
                            ? 'bg-[var(--surface-card)] text-[var(--brand-text)] shadow-2xs'
                            : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        {spd.toFixed(1)}x
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Offline TTS Source Control */}
              <div className="py-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-medium text-[var(--ink-primary)]">
                    离线语音朗读音源控制
                  </div>
                  <p className="text-sm leading-6 text-[var(--ink-secondary)]">
                    「仅系统离线语音」完全调用设备内置语音引擎，零外部网络请求。
                  </p>
                </div>
                <div className="inline-flex rounded-xl bg-[var(--surface-inset)] p-1 gap-1 text-xs sm:text-sm">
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
                        flashSaved();
                        onNotify(
                          m.id === 'system_only'
                            ? '已切换为纯系统离线语音（零外部语音接口请求）'
                            : '已开启自动优选多级发音引擎'
                        );
                      }}
                      className={`min-h-[36px] px-3 py-1.5 rounded-[10px] font-medium transition ${
                        (profile?.ttsSourceMode || 'auto') === m.id
                          ? 'bg-[var(--surface-card)] text-[var(--brand-text)] shadow-2xs'
                          : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Touch Anti-Autocomplete Soft Keyboard & Sound Effects */}
              <div className="pt-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-medium text-[var(--ink-primary)]">
                    拼写输入与反馈音效
                  </div>
                  <p className="text-sm leading-6 text-[var(--ink-secondary)]">
                    iPad 与手机触屏建议开启内嵌防联想软键盘，避免输入法自动补全泄露拼写。
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                  <button
                    type="button"
                    onClick={() => {
                      const next = !useSoftKeyboard;
                      onToggleSoftKeyboard();
                      flashSaved();
                      onNotify(next ? '已开启内嵌防联想软键盘' : '已切换为实体键盘输入');
                    }}
                    className={`min-h-[40px] px-3.5 py-2 rounded-[10px] border font-medium inline-flex items-center gap-1.5 transition-colors ${
                      useSoftKeyboard
                        ? 'border-[var(--brand-primary)] bg-[var(--brand-subtle)] text-[var(--brand-text)]'
                        : 'border-[var(--border-strong)] bg-[var(--surface-card)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-inset)]'
                    }`}
                  >
                    <Keyboard className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                    <span>{useSoftKeyboard ? '内嵌软键盘：开' : '实体键盘输入'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const next = !soundOn;
                      onToggleSound();
                      flashSaved();
                      onNotify(next ? '已开启交互音效' : '已关闭交互音效');
                    }}
                    className={`min-h-[40px] px-3.5 py-2 rounded-[10px] border font-medium inline-flex items-center gap-1.5 transition-colors ${
                      soundOn
                        ? 'border-[var(--brand-primary)] bg-[var(--brand-subtle)] text-[var(--brand-text)]'
                        : 'border-[var(--border-strong)] bg-[var(--surface-card)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-inset)]'
                    }`}
                  >
                    {soundOn ? (
                      <Volume2 className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                    ) : (
                      <VolumeX className="w-4 h-4 stroke-[1.75] text-[var(--ink-muted)]" aria-hidden="true" />
                    )}
                    <span>{soundOn ? '音效：开' : '音效：关'}</span>
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* 2. BACKUP & MIGRATION (legacy tab compatibility) */}
      {effectiveTab === 'backup' && (
        <Suspense
          fallback={
            <div className="p-8 text-center text-sm text-[var(--ink-secondary)]">
              加载数据备份与迁移面板...
            </div>
          }
        >
          <DataBackupPanel onPlanUpdated={onPlanUpdated} onNotify={onNotify} />
        </Suspense>
      )}

      {/* 3. AI MODEL KEYS (legacy tab compatibility) */}
      {effectiveTab === 'ai_keys' && (
        <Suspense
          fallback={
            <div className="p-8 text-center text-sm text-[var(--ink-secondary)]">加载模型密钥面板...</div>
          }
        >
          <AiKeyVaultPanel onNotify={onNotify} />
        </Suspense>
      )}

      {/* 4. GUIDE, FSRS & OPEN LICENSES (legacy tab compatibility) */}
      {effectiveTab === 'about' && (
        <Suspense
          fallback={
            <div className="p-8 text-center text-sm text-[var(--ink-secondary)]">
              加载使用指南与关于面板...
            </div>
          }
        >
          <SystemGuideAboutPanel section={section} onNotify={onNotify} />
        </Suspense>
      )}
    </div>
  );
};
