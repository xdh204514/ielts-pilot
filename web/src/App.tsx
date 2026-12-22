import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { CambridgeReflowModal } from './components/CambridgeReflowModal';
import { IpadInstallBanner } from './components/IpadInstallBanner';
import { bootstrapStarterPackIfNeeded, db, getStudyDayKey } from './db/db';
import { buildOrUpdateDailyPlan } from './engine/localPlannerL0';
import { FlowRunnerView } from './modules/FlowRunnerView';
import { FsrsView } from './modules/FsrsView';
import { ListeningView } from './modules/ListeningView';
import { ReadingView } from './modules/ReadingView';
import { SpeakingView } from './modules/SpeakingView';
import { SyncSettingsView } from './modules/SyncSettingsView';
import { WritingView } from './modules/WritingView';
import type { PlaylistStep, StudyPlanRecord, UserProfileRecord } from './types/pack';

type NavTabId = 'flow' | 'fsrs' | 'listening' | 'reading' | 'writing' | 'speaking' | 'sync';

const NAV_ITEMS: Array<{ id: NavTabId; icon: string; label: string; short: string; sub: string; hint: string }> = [
  {
    id: 'flow',
    icon: '🎯',
    label: '今日心流',
    short: '心流',
    sub: '四科本地全闭环 · 04:00 本地切日 · 到期旧卡防雪崩锁定',
    hint: '💡 主航线：FSRS 记忆卡 ➔ 语境听力盲打 ➔ 阅读荧光笔+TFNG ➔ 机考写作 / 口语脱稿录音',
  },
  {
    id: 'fsrs',
    icon: '🧠',
    label: '记忆库',
    short: '记忆',
    sub: '1-2 词听力卡强拼写 (触屏自动启用防作弊软键盘) · 长词伙首字母提示 · ⌘Z 撤销',
    hint: '⌨️ 快捷键：进卡自动播音 ➔ [Enter] 核对拼写 / [Space] 翻面 ➔ [1-4] 或 [Space] 评分 ➔ [⌘Z] 撤销',
  },
  {
    id: 'listening',
    icon: '🎧',
    label: '听力盲打',
    short: '听力',
    sub: '英美双拼 + (the) 括号可选词展开 + 微语境单复数预判 + 输错立即重播重敲',
    hint: '⌨️ 快捷键：[Enter] 判分 | [Tab] 重播音频 | [Shift+Tab] 偷看1.2s | [Space] 正常输入空格',
  },
  {
    id: 'reading',
    icon: '📖',
    label: '阅读TFNG',
    short: '阅读',
    sub: '题干零划线剧透 · 自由拖拽/点选荧光笔预览 · 点 T/F/NG 一次性结算锚点与极性',
    hint: '🖍️ 操作：拖拽或点首尾词预览荧光笔（不提前报错），直接点下方 T/F/NG 一次性完成双结算',
  },
  {
    id: 'writing',
    icon: '✍️',
    label: '机考写作',
    short: '写作',
    sub: 'Task 1 图表/表格 + Task 2 议论文 · 禁拼写红线 · 2s 自动存稿 · 四维精批词伙入库',
    hint: '🖥️ 支持直连 API 或免 Key 复制给网页 AI 并粘贴脏 JSON 自动修复渲染报告',
  },
  {
    id: 'speaking',
    icon: '🎙️',
    label: '口语连考',
    short: '口语',
    sub: '60s 强制藏稿白板 + WakeLock 防息屏 + Part 2 & Part 3 分三段录音与当场本机回放',
    hint: '🎧 56kbps 保齿音独立落盘 IndexedDB，无需等待后端即可当场重听抓卡顿与过去时失误',
  },
  {
    id: 'sync',
    icon: '📮',
    label: '私教与题包',
    short: '私教',
    sub: 'L0 本地规则 / 网页 AI 免Key脏 JSON 容错 / L1 通用 API / 扩展题包与无损迁移码',
    hint: '🛡️ API 密钥存独立 localStorage 隔离区，导出存档与迁移码零泄露风险',
  },
];

function detectTouchTablet(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isIpadUa = /iPad|Android|Mobile/i.test(ua);
  const isMacTouch = /Macintosh/i.test(ua) && navigator.maxTouchPoints > 1;
  return isIpadUa || isMacTouch || navigator.maxTouchPoints > 1;
}

function detectStandalonePwa(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = navigator as Navigator & { standalone?: boolean };
  return Boolean(nav.standalone) || window.matchMedia('(display-mode: standalone)').matches;
}

export const App: React.FC = () => {
  const [booting, setBooting] = useState(true);
  const [bootError, setBootError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<NavTabId>('flow');
  const [plan, setPlan] = useState<StudyPlanRecord | null>(null);
  const [flowStepIdx, setFlowStepIdx] = useState<number | null>(null);
  const [activeFilterTag, setActiveFilterTag] = useState<string | undefined>(undefined);

  const [cambridgeOpen, setCambridgeOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const isTouchDevice = useMemo(() => detectTouchTablet(), []);
  const isStandalone = useMemo(() => detectStandalonePwa(), []);
  const [useSoftKeyboard, setUseSoftKeyboard] = useState<boolean>(() => detectTouchTablet());

  const profile = useLiveQuery(() => db.profile.get('singleton'), []);
  const listenCount = useLiveQuery(() => db.listeningItems.count(), []) ?? 0;
  const readCount = useLiveQuery(() => db.readingItems.count(), []) ?? 0;
  const writeCount = useLiveQuery(() => db.writingItems.count(), []) ?? 0;
  const speakCount = useLiveQuery(() => db.speakingItems.count(), []) ?? 0;
  const fsrsTotal = useLiveQuery(() => db.fsrsCards.count(), []) ?? 0;
  const dueCount = useLiveQuery(() => db.fsrsCards.where('due').belowOrEqual(Date.now()).count(), [activeTab]) ?? 0;

  const notify = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  const refreshPlan = useCallback(async (forceRecalc = false) => {
    const todayKey = getStudyDayKey();
    if (!forceRecalc) {
      const existing = await db.studyPlans.get(todayKey);
      if (existing) {
        setPlan(existing);
        return;
      }
    }
    const built = await buildOrUpdateDailyPlan();
    setPlan(built);
  }, []);

  useEffect(() => {
    let mounted = true;
    void (async () => {
      try {
        await bootstrapStarterPackIfNeeded();
        await refreshPlan(false);
      } catch (err) {
        if (mounted) {
          setBootError(err instanceof Error ? err.message : String(err));
        }
      } finally {
        if (mounted) setBooting(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [refreshPlan]);

  // Auto-collapse soft keyboard on iPad when physical Bluetooth / Magic Keyboard keystrokes arrive!
  useEffect(() => {
    if (!isTouchDevice) return;
    const onPhysicalKey = (e: KeyboardEvent) => {
      if (e.isTrusted && e.key.length === 1 && !e.metaKey && !e.ctrlKey) {
        setUseSoftKeyboard(false);
      }
    };
    window.addEventListener('keydown', onPhysicalKey);
    return () => window.removeEventListener('keydown', onPhysicalKey);
  }, [isTouchDevice]);

  const handleTargetPresetChange = async (preset: UserProfileRecord['targetPreset']) => {
    const speed: 1.0 | 1.2 = preset === '6.0' ? 1.0 : 1.2;
    if (profile) {
      await db.profile.update('singleton', { targetPreset: preset, defaultSpeed: speed });
    }
    const nextPlan = await buildOrUpdateDailyPlan();
    setPlan(nextPlan);
    notify(`🎯 已切换目标策略为「总分 ${preset}」（默认语速 ${speed}x），今日课表已同步对齐！`);
  };

  const handleStartFlowStep = (step: PlaylistStep, idx: number) => {
    setFlowStepIdx(idx);
    setActiveFilterTag(step.filterTag);
    setActiveTab(step.module);
  };

  const handleAdvanceFlow = () => {
    if (!plan || flowStepIdx === null) return;
    const nextIdx = flowStepIdx + 1;
    if (nextIdx < plan.playlist.length) {
      handleStartFlowStep(plan.playlist[nextIdx], nextIdx);
    } else {
      setFlowStepIdx(null);
      setActiveTab('flow');
      notify('🏆 今日四科闭环心流全部通关打卡！每一步真实积累都在帮你稳拿目标分！');
    }
  };

  const currentNav = NAV_ITEMS.find((n) => n.id === activeTab) || NAV_ITEMS[0];

  if (booting) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <div className="text-2xl font-bold">🧭 IELTS Pilot</div>
          <div className="text-xs text-slate-500">正在初始化本机 IndexedDB 与离线四科题库...</div>
        </div>
      </div>
    );
  }

  if (bootError) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex items-center justify-center p-6">
        <div className="max-w-md rounded-2xl border border-red-500/40 bg-white dark:bg-slate-900 p-6 space-y-3 text-xs">
          <div className="text-base font-bold text-red-600">启动初始化异常</div>
          <p className="text-slate-600 dark:text-slate-300 font-mono">{bootError}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold"
          >
            重试加载
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <IpadInstallBanner
        isTouchTablet={isTouchDevice}
        isStandalone={isStandalone}
        onNotify={notify}
        onDataRestored={() => void refreshPlan(true)}
      />

      {toastMsg && (
        <div className="bg-emerald-600 text-white px-4 py-2.5 text-xs flex items-center justify-between gap-3">
          <span className="font-semibold">{toastMsg}</span>
          <button
            type="button"
            onClick={() => setToastMsg(null)}
            className="px-2 py-0.5 rounded bg-white/20 hover:bg-white/30 font-bold shrink-0"
          >
            收起
          </button>
        </div>
      )}

      <div className="flex-1 flex flex-col lg:flex-row max-w-7xl w-full mx-auto lg:p-4 gap-0 lg:gap-4">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex lg:w-60 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 flex-col justify-between shrink-0 shadow-2xs">
          <div className="space-y-3">
            <div className="px-2 py-1 flex items-center justify-between">
              <div>
                <div className="text-base font-extrabold tracking-tight">🧭 IELTS Pilot</div>
                <div className="text-[11px] text-slate-500">离线优先四科实战舱</div>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-blue-600/10 text-blue-600 dark:text-blue-400 text-[11px] font-mono font-bold">
                v3.2
              </span>
            </div>

            <nav className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setFlowStepIdx(null);
                      setActiveFilterTag(undefined);
                      setActiveTab(item.id);
                    }}
                    className={`px-3 py-2.5 rounded-xl text-left text-xs font-semibold flex items-center justify-between transition ${
                      active
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span>{item.icon}</span>
                      <span>{item.label}</span>
                    </span>
                    {item.id === 'fsrs' && dueCount > 0 && (
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[11px] font-mono ${
                          active ? 'bg-white text-blue-700' : 'bg-blue-600/15 text-blue-600 dark:text-blue-400'
                        }`}
                      >
                        {dueCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">连续打卡</span>
                <strong>🔥 {profile?.streakDays || 1} 天</strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">本地题库</span>
                <span className="font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                  {listenCount + readCount + writeCount + speakCount} 题
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">存储模式</span>
                <span className="font-semibold">本机离线持久化</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Workspace Stage */}
        <div className="flex-1 min-w-0 flex flex-col justify-between lg:rounded-2xl lg:border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 overflow-hidden">
          <div>
            {/* Top Bar */}
            <header className="px-4 sm:px-6 py-3 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <h1 className="text-base font-bold truncate">
                  {currentNav.icon} {currentNav.label}
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{currentNav.sub}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <select
                  value={profile?.targetPreset || '6.5'}
                  onChange={(e) => void handleTargetPresetChange(e.target.value as UserProfileRecord['targetPreset'])}
                  className="px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-semibold"
                >
                  <option value="6.0">🎯 目标 6.0</option>
                  <option value="6.5">🎯 目标 6.5</option>
                  <option value="7.0+">🎯 目标 7.0+</option>
                </select>

                <button
                  type="button"
                  onClick={() => setUseSoftKeyboard((v) => !v)}
                  className="px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-medium"
                  title="切换屏幕内嵌防作弊软键盘与物理键盘输入框"
                >
                  {useSoftKeyboard ? '🖐️ 防作弊软键盘: 开' : '⌨️ 物理键盘模式'}
                </button>

                <button
                  type="button"
                  onClick={() => setCambridgeOpen(true)}
                  className="px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-bold"
                >
                  + 记真题错题
                </button>
              </div>
            </header>

            {/* Immersive Flow Runner Progress Strip */}
            {flowStepIdx !== null && plan && (
              <div className="px-4 sm:px-6 py-2 bg-blue-600/10 border-b border-blue-500/30 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-blue-700 dark:text-blue-300">
                  ▶️ 心流连续闯关中：第 {flowStepIdx + 1} / {plan.playlist.length} 节 ·{' '}
                  {plan.playlist[flowStepIdx]?.title}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleAdvanceFlow}
                    className="px-3 py-1 rounded-lg bg-blue-600 text-white font-bold"
                  >
                    {flowStepIdx + 1 < plan.playlist.length ? '跳至下一节 →' : '完成今日打卡 ✓'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFlowStepIdx(null);
                      setActiveTab('flow');
                    }}
                    className="px-2 py-1 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                  >
                    退出连播
                  </button>
                </div>
              </div>
            )}

            <main className="p-4 sm:p-6 pb-24 lg:pb-6">
              {activeTab === 'flow' && (
                <FlowRunnerView
                  plan={plan}
                  corpusCounts={{
                    listening: listenCount,
                    reading: readCount,
                    writing: writeCount,
                    speaking: speakCount,
                    fsrsTotal,
                  }}
                  onStartStep={handleStartFlowStep}
                  onRefreshL0Plan={() => void refreshPlan(true)}
                  onGoSync={() => setActiveTab('sync')}
                />
              )}

              {activeTab === 'fsrs' && (
                <FsrsView
                  profile={profile}
                  useSoftKeyboard={useSoftKeyboard}
                  onNotify={notify}
                  onAdvanceFlow={flowStepIdx !== null ? handleAdvanceFlow : undefined}
                />
              )}

              {activeTab === 'listening' && (
                <ListeningView
                  profile={profile}
                  initialFilterTag={activeFilterTag}
                  useSoftKeyboard={useSoftKeyboard}
                  onNotify={notify}
                  onAdvanceFlow={flowStepIdx !== null ? handleAdvanceFlow : undefined}
                />
              )}

              {activeTab === 'reading' && (
                <ReadingView
                  initialTrapFilter={activeFilterTag}
                  useSoftKeyboard={useSoftKeyboard}
                  onNotify={notify}
                  onAdvanceFlow={flowStepIdx !== null ? handleAdvanceFlow : undefined}
                />
              )}

              {activeTab === 'writing' && (
                <WritingView
                  initialTaskType={activeFilterTag === 'task2' ? 'task2' : 'task1'}
                  onNotify={notify}
                  onCompleteFlow={flowStepIdx !== null ? handleAdvanceFlow : undefined}
                />
              )}

              {activeTab === 'speaking' && (
                <SpeakingView
                  onNotify={notify}
                  onCompleteFlow={flowStepIdx !== null ? handleAdvanceFlow : undefined}
                />
              )}

              {activeTab === 'sync' && (
                <SyncSettingsView onNotify={notify} onPlanUpdated={() => void refreshPlan(false)} />
              )}
            </main>
          </div>

          {/* Desktop Footer Shortcut Hint */}
          <footer className="hidden lg:flex px-6 py-2.5 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 items-center justify-between text-xs text-slate-500">
            <span>{currentNav.hint}</span>
            <span>🛡️ 离线优先 PWA · ielts.204514.xyz</span>
          </footer>
        </div>
      </div>

      {/* iPad / Tablet / Mobile Bottom Dock */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 px-1.5 py-1.5">
        <div className="grid grid-cols-7 gap-1 max-w-2xl mx-auto">
          {NAV_ITEMS.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setFlowStepIdx(null);
                  setActiveFilterTag(undefined);
                  setActiveTab(item.id);
                }}
                className={`py-1.5 px-1 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition ${
                  active ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <span className="text-base leading-none">{item.icon}</span>
                <span className="truncate max-w-full">{item.short}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <CambridgeReflowModal
        open={cambridgeOpen}
        onClose={() => setCambridgeOpen(false)}
        onSuccess={(msg) => {
          notify(msg);
          void refreshPlan(false);
        }}
      />
    </div>
  );
};
