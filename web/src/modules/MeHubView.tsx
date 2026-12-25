import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  AlertCircle,
  BarChart3,
  BookMarked,
  Calendar,
  Compass,
  Flame,
  FolderHeart,
  HardDriveDownload,
  Info,
  Keyboard,
  Monitor,
  Moon,
  NotebookPen,
  Play,
  RotateCcw,
  Settings,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { MeSectionId } from '../app/Router';
import { Tooltip } from '../components/Tooltip';
import { db, getRecentDayKeys, getStudyDayKey } from '../db/db';
import { THEME_OPTIONS, type ThemeMode } from '../engine/theme';
import {
  APP_BUILD_TIME,
  APP_GIT_HASH,
  APP_VERSION_TAG,
  checkAndTriggerAppUpdate,
} from '../engine/version';
import type { CurriculumManifestV6 } from '../types/curriculum';
import type { UserProfileRecord } from '../types/pack';
import { BookmarkVaultView } from './BookmarkVaultView';
import { FsrsView } from './FsrsView';
import { SyncSettingsView } from './SyncSettingsView';

interface MeHubViewProps {
  section: MeSectionId;
  onSelectSection: (section: MeSectionId) => void;
  profile?: UserProfileRecord;
  curriculum: CurriculumManifestV6 | null;
  streakDays: number;
  themeMode: ThemeMode;
  onThemeModeChange: (mode: ThemeMode) => void;
  soundOn: boolean;
  useSoftKeyboard: boolean;
  onToggleSound: () => void;
  onToggleSoftKeyboard: () => void;
  onTargetPresetChange: (preset: UserProfileRecord['targetPreset']) => void;
  onUpdateExamDate: (dateStr: string) => void;
  onOpenStageZero: (mode: 'guide' | 'cat_quiz') => void;
  onOpenCambridgeModal: () => void;
  onPlanUpdated: () => void;
  onNotify: (msg: string) => void;
}

const SECTION_TABS: Array<{
  id: MeSectionId;
  Icon: React.ComponentType<{ className?: string }>;
  label: string;
}> = [
  { id: 'overview', Icon: BarChart3, label: '概览与定级' },
  { id: 'catalog', Icon: BookMarked, label: '四千词库' },
  { id: 'mistakes', Icon: AlertCircle, label: '错题本' },
  { id: 'vault', Icon: FolderHeart, label: '资料夹' },
  { id: 'coach', Icon: Sparkles, label: 'AI 复盘与备份' },
  { id: 'settings', Icon: Settings, label: '偏好设置' },
  { id: 'about', Icon: Info, label: '关于与许可' },
];

const DIM_LABELS: Record<string, string> = {
  vocab: '核心词汇量',
  grammar: '句法与长难句',
  listening: '听力语音辨识',
  logic: '阅读逻辑定位',
};

const LEVEL_NAMES = ['未达 A2', 'CEFR A2', 'CEFR B1', 'CEFR B2', 'CEFR C1'];

export const MeHubView: React.FC<MeHubViewProps> = ({
  section,
  onSelectSection,
  profile,
  curriculum,
  streakDays,
  themeMode,
  onThemeModeChange,
  soundOn,
  useSoftKeyboard,
  onToggleSound,
  onToggleSoftKeyboard,
  onTargetPresetChange,
  onUpdateExamDate,
  onOpenStageZero,
  onOpenCambridgeModal,
  onPlanUpdated,
  onNotify,
}) => {
  const [editingDate, setEditingDate] = useState(false);

  const recent28Keys = useMemo(() => getRecentDayKeys(28), []);
  const todayKey = getStudyDayKey();
  const activityRows = useLiveQuery(() => db.dailyActivity.toArray(), []) ?? [];
  const fsrsCount = useLiveQuery(() => db.fsrsCards.count(), []) ?? 0;
  const mistakeCount = useLiveQuery(() => db.mistakeLedger.count(), []) ?? 0;
  const lessonRows = useLiveQuery(() => db.lessonProgress.toArray(), []) ?? [];

  const activityMap = useMemo(() => {
    const m = new Map<string, { score: number; row: (typeof activityRows)[number] }>();
    for (const row of activityRows) {
      const score =
        (row.reviewsCount || 0) +
        (row.listeningCount || 0) +
        (row.readingCount || 0) * 3 +
        (row.outputCount || 0) * 10;
      m.set(row.dayKey, { score, row });
    }
    return m;
  }, [activityRows]);

  const totalStars = useMemo(
    () =>
      lessonRows
        .filter((r) => r.status === 'completed')
        .reduce((s, r) => s + (r.stars ?? 0), 0),
    [lessonRows]
  );

  return (
    <div className="space-y-6">
      {/* Single-Level Clean Underline Navigation Bar (Eliminates 3-4 Nested Pill Bars) */}
      <div className="border-b border-slate-200 dark:border-slate-800 overflow-x-auto">
        <div className="flex items-center gap-1 min-w-max">
          {SECTION_TABS.map((t) => {
            const active = section === t.id;
            const TabIcon = t.Icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onSelectSection(t.id)}
                className={`px-3.5 py-3 text-sm font-bold flex items-center gap-2 border-b-2 -mb-px transition whitespace-nowrap ${
                  active
                    ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <TabIcon className="w-4 h-4" />
                <span>{t.label}</span>
                {t.id === 'mistakes' && mistakeCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-mono">
                    {mistakeCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 1. OVERVIEW: Heatmap + 4D CEFR Radar + Re-assess + Cambridge Reflow */}
      {section === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-5 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-base sm:text-lg font-extrabold inline-flex items-center gap-2">
                  <Flame className="w-5 h-5 text-amber-500" />
                  <span>
                    连续打卡 {streakDays} 天 · 累计 {totalStars} 颗课程星
                  </span>
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  记忆库共 {fsrsCount} 张卡片 · 累计记录 {mistakeCount} 条错题样本
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs sm:text-sm">
                {!editingDate ? (
                  <button
                    type="button"
                    onClick={() => setEditingDate(true)}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 font-bold inline-flex items-center gap-1.5 hover:border-blue-500 transition"
                  >
                    <Calendar className="w-4 h-4 text-slate-500" />
                    <span>{profile?.examDate ? `考试日 ${profile.examDate}` : '设定考试日期'}</span>
                  </button>
                ) : (
                  <input
                    type="date"
                    defaultValue={profile?.examDate || ''}
                    onChange={(e) => {
                      if (e.target.value) onUpdateExamDate(e.target.value);
                      setEditingDate(false);
                    }}
                    onBlur={() => setEditingDate(false)}
                    className="px-2.5 py-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-base"
                  />
                )}
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="text-xs sm:text-sm font-semibold text-slate-500 dark:text-slate-400">
                近 28 天真实练习热力图（凌晨 04:00 换日，仅打开页面不计打卡）
              </div>
              <div className="grid grid-cols-7 gap-2">
                {recent28Keys.map((dk) => {
                  const entry = activityMap.get(dk);
                  const score = entry?.score || 0;
                  const row = entry?.row;
                  const isToday = dk === todayKey;
                  let bgCls = 'bg-slate-100 dark:bg-slate-800/80 text-slate-400';
                  if (score >= 40) bgCls = 'bg-emerald-600 text-white';
                  else if (score >= 20) bgCls = 'bg-emerald-500/80 text-white';
                  else if (score >= 8) bgCls = 'bg-emerald-400/60';
                  else if (score > 0) bgCls = 'bg-emerald-300/40';
                  return (
                    <Tooltip
                      key={dk}
                      side="top"
                      content={
                        <div className="space-y-0.5">
                          <div className="font-bold">
                            {dk} {isToday ? '（今天）' : ''}
                          </div>
                          {row && score > 0 ? (
                            <div className="text-slate-200">
                              记忆复习 {row.reviewsCount || 0} 词 · 听力 {row.listeningCount || 0} 题 · 阅读{' '}
                              {row.readingCount || 0} 篇 · 说写输出 {row.outputCount || 0} 次
                            </div>
                          ) : (
                            <div className="text-slate-400">当日暂无有效训练记录</div>
                          )}
                        </div>
                      }
                    >
                      <div
                        className={`h-9 rounded-lg flex items-center justify-center text-xs font-mono cursor-default transition hover:scale-105 hover:ring-2 hover:ring-blue-400 ${bgCls} ${
                          isToday ? 'ring-2 ring-blue-500 font-extrabold' : ''
                        }`}
                      >
                        {dk.slice(5)}
                      </div>
                    </Tooltip>
                  );
                })}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-2.5 text-xs sm:text-sm">
              <button
                type="button"
                onClick={onOpenCambridgeModal}
                className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold inline-flex items-center gap-1.5 transition"
              >
                <NotebookPen className="w-4 h-4" />
                <span>录入限时模考错题</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectSection('mistakes')}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-500 font-bold inline-flex items-center gap-1.5 transition"
              >
                <AlertCircle className="w-4 h-4 text-slate-500" />
                <span>打开错题本 ({mistakeCount})</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectSection('coach')}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-500 font-bold inline-flex items-center gap-1.5 transition"
              >
                <HardDriveDownload className="w-4 h-4 text-slate-500" />
                <span>完整备份与跨端恢复</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4 shadow-2xs">
            <div className="flex items-center justify-between gap-2">
              <div className="text-base sm:text-lg font-extrabold">四维能力定级剖面</div>
              <span className="px-2.5 py-0.5 rounded-full bg-blue-600/10 text-blue-600 dark:text-blue-400 text-xs font-bold">
                预估 {profile?.roadmap?.estimatedBand || '未测评'}
              </span>
            </div>

            {profile?.roadmap ? (
              <div className="space-y-3.5 text-sm">
                {(['vocab', 'grammar', 'listening', 'logic'] as const).map((dim) => {
                  const lv = profile.roadmap!.levels[dim] ?? 0;
                  const pct = profile.roadmap!.radarScores[dim] ?? 0;
                  const isWeakest = profile.roadmap!.weakestDimension === dim;
                  return (
                    <div key={dim} className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold">
                          {DIM_LABELS[dim]}
                          {isWeakest && (
                            <span className="ml-1.5 px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 text-xs">
                              优先补强
                            </span>
                          )}
                        </span>
                        <span className="font-mono text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-300">
                          {LEVEL_NAMES[lv]} ({pct}/100)
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${isWeakest ? 'bg-amber-500' : 'bg-blue-600'}`}
                          style={{ width: `${Math.max(6, pct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                尚未完成阶梯式摸底测评。花 3 分钟测出词汇、语法、听力、逻辑四维 CEFR 等级，系统将为你定制起点阶段与免修抽检。
              </p>
            )}

            <div className="flex flex-wrap gap-2.5 pt-2 text-xs sm:text-sm">
              <button
                type="button"
                onClick={() => onOpenStageZero('cat_quiz')}
                className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold inline-flex items-center gap-1.5 transition"
              >
                {profile?.roadmap ? (
                  <RotateCcw className="w-4 h-4" />
                ) : (
                  <Play className="w-4 h-4 fill-current" />
                )}
                <span>{profile?.roadmap ? '重新定级测评' : '开始 3 分钟定级'}</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenStageZero('guide')}
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-500 font-bold transition"
              >
                雅思算分与入门导览
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. 3-TIER VOCAB CATALOG (Flattened — no outer redundant mode bar) */}
      {section === 'catalog' && (
        <FsrsView
          embeddedMode
          profile={profile}
          initialSubView="catalog"
          useSoftKeyboard={useSoftKeyboard}
          onNotify={onNotify}
        />
      )}

      {/* 3. MISTAKE NOTEBOOK (Flattened — direct 1-click access) */}
      {section === 'mistakes' && (
        <FsrsView
          embeddedMode
          profile={profile}
          initialSubView="mistakes"
          useSoftKeyboard={useSoftKeyboard}
          onNotify={onNotify}
        />
      )}

      {/* 4. BOOKMARK VAULT */}
      {section === 'vault' && curriculum && (
        <BookmarkVaultView curriculum={curriculum} onNotify={onNotify} />
      )}

      {/* 5. AI COACH & BACKUP */}
      {section === 'coach' && (
        <SyncSettingsView onNotify={onNotify} onPlanUpdated={onPlanUpdated} />
      )}

      {/* 6. SETTINGS */}
      {section === 'settings' && (
        <div className="max-w-3xl xl:max-w-4xl p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-5 text-sm shadow-2xs">
          <div className="text-base sm:text-lg font-extrabold">训练偏好与系统设置</div>

          <div className="space-y-4 divide-y divide-slate-100 dark:divide-slate-800">
            <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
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
                <div className="font-bold">目标总分档位</div>
                <div className="text-xs sm:text-sm text-slate-500">
                  影响每日推荐新词配额与默认精听语速
                </div>
              </div>
              <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 gap-1 text-xs sm:text-sm">
                {(['6.0', '6.5', '7.0+'] as const).map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => onTargetPresetChange(b)}
                    className={`px-3 py-1.5 rounded-lg font-bold ${
                      (profile?.targetPreset || '6.5') === b
                        ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs'
                        : 'text-slate-500'
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-bold">默认发音口音与语速</div>
                <div className="text-xs sm:text-sm text-slate-500">支持英式 RP 与澳式发音切换</div>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 gap-1">
                  {(['en-GB', 'en-AU'] as const).map((acc) => (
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
                      {acc === 'en-GB' ? '英音 (UK)' : '澳音 (AU)'}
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
                      void db.profile.update('singleton', { ttsSourceMode: m.id });
                      try {
                        localStorage.setItem('ielts_tts_source_mode', m.id);
                      } catch {
                        // Ignore
                      }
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

            <div className="pt-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-bold">显示全部专项练习入口（自由模式）</div>
                <div className="text-xs sm:text-sm text-slate-500">
                  开启后在「课程」各阶底部展示全部自由刷题入口（自由练习不计入课程 3★）
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const next = !profile?.showAllArenaEntrances;
                  void db.profile.update('singleton', { showAllArenaEntrances: next });
                  onNotify(
                    next
                      ? '已在课程页展开全部自由专项练习入口'
                      : '已恢复按课程星级渐进解锁专项练习'
                  );
                }}
                className={`px-4 py-1.5 rounded-xl text-xs sm:text-sm font-bold ${
                  profile?.showAllArenaEntrances
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {profile?.showAllArenaEntrances ? '已开启' : '默认渐进解锁'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 7. ABOUT & LICENSES */}
      {section === 'about' && (
        <div className="max-w-3xl xl:max-w-4xl p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4 text-sm leading-relaxed shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-base sm:text-lg font-extrabold inline-flex items-center gap-2">
              <Compass className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <span>IELTS Pilot（雅思领航舱）{APP_VERSION_TAG}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-mono font-bold">
                #{APP_GIT_HASH} · {APP_BUILD_TIME}
              </span>
              <button
                type="button"
                onClick={() => void checkAndTriggerAppUpdate(onNotify)}
                className="px-2.5 py-0.5 rounded-full bg-blue-600/12 hover:bg-blue-600/20 text-blue-600 dark:text-blue-400 text-xs font-bold transition"
              >
                检查新版本
              </button>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                纯本地离线优先 PWA
              </span>
            </div>
          </div>
          <p className="text-slate-600 dark:text-slate-300">
            零付费服务器依赖、零商业教材侵权照搬的雅思系统学习与刻意练习工具。全部学习进度、记忆调度参数与录音均存储于用户本地浏览器 IndexedDB（IeltsPilotDB_V7）。
          </p>
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2 text-xs sm:text-sm">
            <div className="font-bold">开源与内容许可声明</div>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-600 dark:text-slate-300">
              <li>
                <strong>应用源代码（Code）：</strong> 采用 <code>MIT License</code> 开源发布。
              </li>
              <li>
                <strong>课程内容与词库（Content）：</strong> 由开源词表与原创自编练习材料融合构建，采用{' '}
                <code>CC BY-SA 4.0</code>（知识共享 署名-相同方式共享 4.0）许可发布（详见仓库 <code>LICENSE-CONTENT</code>）。所有自编文本与中文释义均在数据层标注 <code>self_generated</code>，不声称为官方真题。
              </li>
              <li>
                <strong>合成语音与在线语音说明：</strong> 预生成听力音频由 <code>Kokoro-82M</code>（Apache-2.0）离线合成并在界面明确标注「合成语音（Kokoro）」；临时查词优先本地预生成音频，其次在「自动优选音源」下按需兜底在线发音或切换「仅系统离线语音」。
              </li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
            <div className="font-bold text-slate-800 dark:text-slate-100">开源数据与组件鸣谢（Attribution）</div>
            <ul className="list-disc pl-5 space-y-1 text-slate-600 dark:text-slate-300">
              <li>
                <strong>NGSL 1.01 &amp; NAWL 1.0</strong> — Browne, C., Culligan, B., &amp; Phillips, J. (<code>CC BY-SA 4.0</code>) · 通用与学术阅读核心词表
              </li>
              <li>
                <strong>CEFR-J Vocabulary Profile 1.5</strong> — Tono Laboratory, TUFS (学术与商业免费，需署名) &amp; <strong>Octanove C1/C2 1.0</strong> (<code>CC BY-SA 4.0</code>) · 词汇分级
              </li>
              <li>
                <strong>ipa-dict (en_UK)</strong> (<code>MIT</code>) &amp; <strong>CMU Pronouncing Dictionary</strong> (<code>BSD-2-Clause</code>) · 英式音标、音节重音与最小对立词
              </li>
              <li>
                <strong>ECDICT</strong> (<code>MIT</code>) · 仅使用词频/词性/考试标签元数据与兜底音标（零照搬中文释义）
              </li>
              <li>
                <strong>Tatoeba</strong> (<code>CC BY 2.0 FR</code>) · 例句库（每条在题目详情内展示句子编号与作者署名）
              </li>
              <li>
                <strong>VOA Learning English</strong> (<code>Public Domain</code>，不含 AP/Reuters) &amp; <strong>Simple English Wikipedia</strong> (<code>CC BY-SA 4.0</code>) · 阅读改写素材来源
              </li>
              <li>
                <strong>Kokoro-82M</strong> (<code>Apache-2.0</code>) &amp; <strong>Automattic Harper</strong> (<code>Apache-2.0</code>) · 预生成听力语音与本地语法提示
              </li>
              <li>
                <strong>前端核心依赖：</strong> <code>React</code> (MIT)、<code>Dexie.js</code> (Apache-2.0)、<code>ts-fsrs</code> (MIT)、<code>Zod</code> (MIT)、<code>Tailwind CSS</code> (MIT)。所有 GPL / AGPL 及无许可证项目仅参考交互思路，零代码与零数据复制。
              </li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
