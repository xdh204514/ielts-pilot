import React from 'react';
import {
  Compass,
  HardDriveDownload,
  Info,
  Keyboard,
  KeyRound,
  Monitor,
  Moon,
  SlidersHorizontal,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { SettingsTabId } from '../../app/Router';
import { db } from '../../db/db';
import { THEME_OPTIONS, type ThemeMode } from '../../engine/theme';
import {
  APP_BUILD_TIME,
  APP_GIT_HASH,
  APP_VERSION_TAG,
  checkAndTriggerAppUpdate,
} from '../../engine/version';
import type { UserProfileRecord } from '../../types/pack';
import { AiKeyVaultPanel } from './AiKeyVaultPanel';
import { DataBackupPanel } from './DataBackupPanel';

interface SystemSettingsViewProps {
  tab: SettingsTabId;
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
  { id: 'about', Icon: Info, label: '关于与版本' },
];

export const SystemSettingsView: React.FC<SystemSettingsViewProps> = ({
  tab,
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
            {/* V8 Global Single Target Selector (ADR-02 / ADR-03 / §3.2) */}
            <div className="pt-2 space-y-3">
              <div>
                <div className="font-bold">学习目标档位（全局单一选择）</div>
                <div className="text-xs sm:text-sm text-slate-500">
                  按目标档位自动分配每日分级词库、发音拼写专项与雅思实战比重
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                {(
                  [
                    { id: 'rehab_55', label: '基础恢复 (~5.5)', desc: '1,500→3,000 高频词 + 易错点纠错 + 情景对话' },
                    { id: 'ielts_65_70', label: '雅思目标 (6.5~7.0)', desc: '核心 5,000 词 + 听说读写四科实战' },
                    { id: 'mastery_75_plus', label: '高分精通 (7.5+)', desc: '全三阶词库 + 长篇限时与深度输出' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={async () => {
                      await db.profile.update('singleton', { targetLevel: opt.id });
                      onPlanUpdated();
                      onNotify(`已切换目标档位：${opt.label}`);
                    }}
                    className={`p-3 rounded-xl border text-left transition ${
                      (profile?.targetLevel || 'ielts_65_70') === opt.id
                        ? 'border-blue-600 bg-blue-600/8 text-blue-800 dark:text-blue-200'
                        : 'border-slate-200 dark:border-slate-700 hover:border-blue-400'
                    }`}
                  >
                    <div className="font-extrabold">{opt.label}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{opt.desc}</div>
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div>
                  <div className="font-bold">暂不备考 / 纯英语模式</div>
                  <div className="text-xs text-slate-500">
                    开启后隐藏考试倒计时并将「今天」排课切至英语基础与真实语境；顶栏「雅思实战」原地保留随时可点
                  </div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    const next = !profile?.pureEnglishMode;
                    await db.profile.update('singleton', { pureEnglishMode: next });
                    onPlanUpdated();
                    onNotify(next ? '已开启纯英语模式（排课聚焦基础与真实输入）' : '已恢复雅思实战联考排课');
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border transition ${
                    profile?.pureEnglishMode
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {profile?.pureEnglishMode ? '纯英语模式：已开启' : '纯英语模式：关'}
                </button>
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
                        await db.profile.update('singleton', { dailyMinutes: m });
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
          </div>
        </div>
      )}

      {/* 2. BACKUP & MIGRATION */}
      {tab === 'backup' && <DataBackupPanel onPlanUpdated={onPlanUpdated} onNotify={onNotify} />}

      {/* 3. AI MODEL KEYS */}
      {tab === 'ai_keys' && <AiKeyVaultPanel onNotify={onNotify} />}

      {/* 4. ABOUT & OPEN LICENSES */}
      {tab === 'about' && (
        <div className="max-w-3xl xl:max-w-4xl p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4 text-sm leading-relaxed shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-base sm:text-lg font-extrabold inline-flex items-center gap-2">
              <Compass className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <span>IELTS Pilot {APP_VERSION_TAG}</span>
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
            零付费服务器依赖、零商业教材侵权照搬的离线英语基础与雅思练习工具（记忆排期基于开源 FSRS 算法）。全部学习进度、记忆参数与录音均存储于用户本地浏览器 IndexedDB（IeltsPilotDB_V8）。
          </p>
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2 text-xs sm:text-sm">
            <div className="font-bold">开源与内容许可声明</div>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-600 dark:text-slate-300">
              <li>
                <strong>应用源代码（Code）：</strong> 采用 <code>MIT License</code> 开源发布。
              </li>
              <li>
                <strong>自研课程内容与词库（Content）：</strong> 由开源词表与原创自编练习材料融合构建，采用{' '}
                <code>CC BY-SA 4.0</code> 许可发布（详见仓库 <code>LICENSE-CONTENT</code>）。所有自编文本与中文释义均在数据层标注 <code>self_generated</code>，不声称为官方真题。
              </li>
              <li>
                <strong>语音合成与课外拓展说明：</strong> 课内预生成听力由 <code>Kokoro-82M</code>（Apache-2.0）离线合成；「课外拓展」中的外部情景视听资料与用户书签独立于仓库内置开源语料，仅供个人非商业学习参考。
              </li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
            <div className="font-bold text-slate-800 dark:text-slate-100">开源数据与组件鸣谢（Attribution）</div>
            <ul className="list-disc pl-5 space-y-1 text-slate-600 dark:text-slate-300">
              <li>
                <strong>NGSL 1.01 &amp; NAWL 1.0</strong> — Browne, C., Culligan, B., &amp; Phillips, J. (<code>CC BY-SA 4.0</code>)
              </li>
              <li>
                <strong>CEFR-J Vocabulary Profile 1.5</strong> (TUFS) &amp; <strong>Octanove C1/C2 1.0</strong> (<code>CC BY-SA 4.0</code>)
              </li>
              <li>
                <strong>ipa-dict (en_UK)</strong> (<code>MIT</code>) &amp; <strong>CMU Pronouncing Dictionary</strong> (<code>BSD-2-Clause</code>) &amp; <strong>ECDICT</strong> (<code>MIT</code>，仅词性/变体元数据)
              </li>
              <li>
                <strong>Tatoeba</strong> (<code>CC BY 2.0 FR</code>) · <strong>VOA Learning English</strong> (<code>Public Domain</code>) · <strong>Simple English Wikipedia</strong> (<code>CC BY-SA 4.0</code>)
              </li>
              <li>
                <strong>Kokoro-82M</strong> &amp; <strong>Automattic Harper</strong> (<code>Apache-2.0</code>) · <strong>React / ts-fsrs / Zod / Tailwind CSS</strong> (<code>MIT</code>) · <strong>Dexie.js</strong> (<code>Apache-2.0</code>)
              </li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
