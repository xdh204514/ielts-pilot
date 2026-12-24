import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import type { MeSectionId } from '../app/Router';
import { db, getRecentDayKeys, getStudyDayKey } from '../db/db';
import { THEME_OPTIONS, type ThemeMode } from '../engine/theme';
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

const SECTION_TABS: Array<{ id: MeSectionId; icon: string; label: string }> = [
  { id: 'overview', icon: '📊', label: '概览与定级' },
  { id: 'deck', icon: '🧠', label: '记忆库与错题' },
  { id: 'vault', icon: '🗂️', label: '资料夹' },
  { id: 'coach', icon: '✨', label: 'AI 复盘与备份' },
  { id: 'settings', icon: '⚙️', label: '设置' },
  { id: 'about', icon: '📜', label: '关于与许可证' },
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
  const [deckMode, setDeckMode] = useState<'catalog' | 'mistakes'>('catalog');

  const recent28Keys = useMemo(() => getRecentDayKeys(28), []);
  const todayKey = getStudyDayKey();
  const activityRows = useLiveQuery(() => db.dailyActivity.toArray(), []) ?? [];
  const fsrsCount = useLiveQuery(() => db.fsrsCards.count(), []) ?? 0;
  const mistakeCount = useLiveQuery(() => db.mistakeLedger.count(), []) ?? 0;
  const lessonRows = useLiveQuery(() => db.lessonProgress.toArray(), []) ?? [];

  const activityMap = useMemo(() => {
    const m = new Map<string, number>();
    for (const row of activityRows) {
      const score =
        (row.reviewsCount || 0) +
        (row.listeningCount || 0) +
        (row.readingCount || 0) * 3 +
        (row.outputCount || 0) * 10;
      m.set(row.dayKey, score);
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
    <div className="space-y-5">
      {/* Sub-navigation Pills */}
      <div className="p-2 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap gap-1.5">
        {SECTION_TABS.map((t) => {
          const active = section === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelectSection(t.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition ${
                active
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <span>{t.icon}</span>
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. OVERVIEW: Heatmap + 4D CEFR Radar + Re-assess + Cambridge Reflow */}
      {section === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 p-6 rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-base font-extrabold">🔥 连续打卡 {streakDays} 天 · 累计 {totalStars} 颗课程星</div>
                <p className="text-xs text-slate-500 mt-0.5">
                  记忆库共 {fsrsCount} 张卡片 · 累计记录 {mistakeCount} 条错题样本
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs">
                {!editingDate ? (
                  <button
                    type="button"
                    onClick={() => setEditingDate(true)}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 font-bold"
                  >
                    📅 {profile?.examDate ? `考试日 ${profile.examDate}` : '设定考试日期'}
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

            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-500">近 28 天真实练习热力图（凌晨 04:00 换日，仅打开不计打卡）</div>
              <div className="grid grid-cols-7 gap-2">
                {recent28Keys.map((dk) => {
                  const score = activityMap.get(dk) || 0;
                  const isToday = dk === todayKey;
                  let bgCls = 'bg-slate-100 dark:bg-slate-800/80 text-slate-400';
                  if (score >= 40) bgCls = 'bg-emerald-600 text-white';
                  else if (score >= 20) bgCls = 'bg-emerald-500/80 text-white';
                  else if (score >= 8) bgCls = 'bg-emerald-400/60';
                  else if (score > 0) bgCls = 'bg-emerald-300/40';
                  return (
                    <div
                      key={dk}
                      title={`${dk}: 练习热度 ${score}`}
                      className={`h-8 rounded-lg flex items-center justify-center text-[11px] font-mono ${bgCls} ${
                        isToday ? 'ring-2 ring-blue-500 font-extrabold' : ''
                      }`}
                    >
                      {dk.slice(5)}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-2.5 text-xs">
              <button
                type="button"
                onClick={onOpenCambridgeModal}
                className="px-4 py-2.5 rounded-xl bg-blue-600 text-white font-extrabold"
              >
                📓 录入剑桥真题模考错题
              </button>
              <button
                type="button"
                onClick={() => {
                  setDeckMode('mistakes');
                  onSelectSection('deck');
                }}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 font-bold"
              >
                📕 打开错题本 ({mistakeCount})
              </button>
              <button
                type="button"
                onClick={() => onSelectSection('coach')}
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 font-bold"
              >
                💾 完整备份与跨端恢复
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 p-6 rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="text-base font-extrabold">🧭 四维能力定级剖面</div>
              <span className="px-2.5 py-0.5 rounded-full bg-blue-600/10 text-blue-600 dark:text-blue-400 text-xs font-extrabold">
                当前预估 {profile?.roadmap?.estimatedBand || '未测评'}
              </span>
            </div>

            {profile?.roadmap ? (
              <div className="space-y-3 text-xs">
                {(['vocab', 'grammar', 'listening', 'logic'] as const).map((dim) => {
                  const lv = profile.roadmap!.levels[dim] ?? 0;
                  const pct = profile.roadmap!.radarScores[dim] ?? 0;
                  const isWeakest = profile.roadmap!.weakestDimension === dim;
                  return (
                    <div key={dim} className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold">
                          {DIM_LABELS[dim]}
                          {isWeakest && (
                            <span className="ml-1.5 px-1.5 py-0.2 rounded bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10px]">
                              优先补强
                            </span>
                          )}
                        </span>
                        <span className="font-mono font-bold text-slate-600 dark:text-slate-300">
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
              <p className="text-xs text-slate-500 leading-relaxed">
                尚未完成阶梯式摸底测评。花 3 分钟测出词汇、语法、听力、逻辑四维 CEFR 等级，系统将为你定制起点阶段与免修抽检。
              </p>
            )}

            <div className="flex flex-wrap gap-2 pt-2 text-xs">
              <button
                type="button"
                onClick={() => onOpenStageZero('cat_quiz')}
                className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-extrabold"
              >
                {profile?.roadmap ? '↻ 重新定级测评' : '▶ 开始 3 分钟定级'}
              </button>
              <button
                type="button"
                onClick={() => onOpenStageZero('guide')}
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 font-bold"
              >
                📘 雅思算分与入门导览
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. DECK & MISTAKE NOTEBOOK */}
      {section === 'deck' && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => setDeckMode('catalog')}
              className={`px-3.5 py-1.5 rounded-xl font-bold ${
                deckMode === 'catalog' ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
              }`}
            >
              📚 四千词分仓词库浏览
            </button>
            <button
              type="button"
              onClick={() => setDeckMode('mistakes')}
              className={`px-3.5 py-1.5 rounded-xl font-bold ${
                deckMode === 'mistakes' ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
              }`}
            >
              📕 顽固错题本
            </button>
          </div>
          <FsrsView
            profile={profile}
            initialSubView={deckMode}
            useSoftKeyboard={useSoftKeyboard}
            onNotify={onNotify}
          />
        </div>
      )}

      {/* 3. BOOKMARK VAULT */}
      {section === 'vault' && curriculum && (
        <BookmarkVaultView curriculum={curriculum} onNotify={onNotify} />
      )}

      {/* 4. AI COACH & BACKUP */}
      {section === 'coach' && (
        <SyncSettingsView onNotify={onNotify} onPlanUpdated={onPlanUpdated} />
      )}

      {/* 5. SETTINGS */}
      {section === 'settings' && (
        <div className="max-w-2xl p-6 rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-5 text-xs">
          <div className="text-base font-extrabold">⚙️ 训练偏好与系统设置</div>

          <div className="space-y-4 divide-y divide-slate-100 dark:divide-slate-800">
            <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-bold text-sm">外观主题模式</div>
                <div className="text-slate-500">支持白天浅色、黑夜护眼深色或自动跟随系统设置</div>
              </div>
              <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 gap-1">
                {THEME_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onThemeModeChange(opt.id)}
                    className={`px-3 py-1.5 rounded-lg font-extrabold flex items-center gap-1 transition ${
                      themeMode === opt.id
                        ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-2xs'
                        : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    <span>{opt.icon}</span>
                    <span>{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-bold text-sm">目标总分档位</div>
                <div className="text-slate-500">影响每日推荐新词配额与默认精听语速</div>
              </div>
              <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 gap-1">
                {(['6.0', '6.5', '7.0+'] as const).map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => onTargetPresetChange(b)}
                    className={`px-3 py-1.5 rounded-lg font-extrabold ${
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

            <div className="pt-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-bold text-sm">默认发音口音与语速</div>
                <div className="text-slate-500">支持英式 RP 与澳式发音切换</div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 gap-1">
                  {(['en-GB', 'en-AU'] as const).map((acc) => (
                    <button
                      key={acc}
                      type="button"
                      onClick={() => void db.profile.update('singleton', { accent: acc })}
                      className={`px-3 py-1 rounded-lg font-bold ${
                        (profile?.accent || 'en-GB') === acc
                          ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs'
                          : 'text-slate-500'
                      }`}
                    >
                      {acc === 'en-GB' ? '🇬🇧 英音' : '🇦🇺 澳音'}
                    </button>
                  ))}
                </div>
                <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 gap-1">
                  {([1.0, 1.2, 1.4] as const).map((spd) => (
                    <button
                      key={spd}
                      type="button"
                      onClick={() => void db.profile.update('singleton', { defaultSpeed: spd })}
                      className={`px-2.5 py-1 rounded-lg font-mono font-bold ${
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

            <div className="pt-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-bold text-sm">语音朗读音源（H2 离线控制）</div>
                <div className="text-slate-500">「仅系统语音」完全离线零网络请求，不依赖任何第三方接口</div>
              </div>
              <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 gap-1">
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

            <div className="pt-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-bold text-sm">拼写输入与反馈音效</div>
                <div className="text-slate-500">iPad 触屏可开启内嵌防联想纯拼写软键盘</div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onToggleSoftKeyboard}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 font-bold"
                >
                  {useSoftKeyboard ? '🖐️ 内嵌软键盘：开' : '⌨️ 实体键盘输入'}
                </button>
                <button
                  type="button"
                  onClick={onToggleSound}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 font-bold"
                >
                  {soundOn ? '🔊 音效：开' : '🔇 音效：关'}
                </button>
              </div>
            </div>

            <div className="pt-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-bold text-sm">显示全部专项练习入口（高级自由模式）</div>
                <div className="text-slate-500">
                  开启后在「课程」各阶底部解锁全部自由刷题入口（注：自由练习不计入课程 3★）
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const next = !profile?.showAllArenaEntrances;
                  void db.profile.update('singleton', { showAllArenaEntrances: next });
                  onNotify(next ? '已在课程页展开全部自由专项练习入口' : '已恢复按课程星级渐进解锁专项练习');
                }}
                className={`px-4 py-1.5 rounded-xl font-extrabold ${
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

      {/* 6. ABOUT & LICENSES */}
      {section === 'about' && (
        <div className="max-w-2xl p-6 rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4 text-xs leading-relaxed">
          <div className="flex items-center justify-between">
            <div className="text-base font-extrabold">🧭 IELTS Pilot（雅思领航舱）V7.0.0</div>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 font-bold">
              纯本地离线优先 PWA
            </span>
          </div>
          <p className="text-slate-600 dark:text-slate-300">
            零付费服务器依赖、零商业教材侵权照搬的雅思系统学习与刻意练习工具。全部学习进度、记忆调度参数与录音均存储于用户本地浏览器 IndexedDB（IeltsPilotDB_V7）。
          </p>
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
            <div className="font-extrabold">📜 开源与内容许可声明</div>
            <ul className="list-disc pl-5 space-y-1 text-slate-600 dark:text-slate-300">
              <li>
                <strong>应用源代码（Code）：</strong> 采用 <code>MIT License</code> 开源发布。
              </li>
              <li>
                <strong>自编课程、阅读篇目与四千词库（Content）：</strong> 全部为原创自编练习材料（非剑桥官方真题或商业图书词表），采用{' '}
                <code>CC BY-NC-SA 4.0</code>（知识共享 署名-非商业性使用-相同方式共享 4.0）许可发布。
              </li>
              <li>
                <strong>核心依赖致谢：</strong> <code>ts-fsrs</code> (MIT)、<code>Dexie.js</code> (Apache-2.0)、
                <code>React</code> (MIT)、<code>Zod</code> (MIT)；连词成句交互形式受开源语言学习社区启发，未复制任何上游 AGPL 代码或语料。
              </li>
              <li>
                <strong>语音接口说明（H2）：</strong> 在「自动优选音源」模式下会尝试调用公开发音接口加速在线朗读，第三方公开接口可用性可能随外部策略变化；你可随时在「我的 → 设置」切换为「仅系统离线语音」获得 100% 本地离线发音。
              </li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
