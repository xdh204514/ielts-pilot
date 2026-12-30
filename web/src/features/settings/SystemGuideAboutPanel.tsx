import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  BookOpen, Brain, CheckCircle2, ChevronDown, Cloud, Compass,
  Layers, ListChecks, RefreshCw, RotateCcw, ShieldCheck, Sparkles, Target,
} from 'lucide-react';
import { buildBenchmarkHash, buildMeHash, navigateHash } from '../../app/Router';
import { AiEngineBadge } from '../../components/AiEngineBadge';
import { LookupText } from '../../components/LookupText';
import { db, hydrateProfileV9Defaults } from '../../db/db';
import { getEndOfTomorrowTimestamp } from '../../engine/firstDayFlow';
import { APP_BUILD_TIME, APP_GIT_HASH, APP_VERSION_TAG, checkAndTriggerAppUpdate } from '../../engine/version';
import { useAiCapabilityStatus } from '../../hooks/useAiCapabilityStatus';
import { getTrackDescriptor } from '../../tracks/registry';
import type { BenchmarkTrackId } from '../../types/pack';
import { FsrsCurveSvg } from './FsrsCurveSvg';

export {
  FsrsCurveSvg,
  evaluateScheduleAtDay,
  type CurveScheduleSpec,
  type FsrsCurveSvgProps,
} from './FsrsCurveSvg';

export interface SystemGuideAboutPanelProps {
  section?: string;
  onNotify: (msg: string) => void;
}

type RatingDemoId = 'again' | 'hard' | 'good' | 'easy';

const TRACK_PREVIEW_ITEMS: ReadonlyArray<{
  trackId: BenchmarkTrackId;
  pillLabel: string;
  headline: string;
  focusDesc: string;
}> = [
  {
    trackId: 'ielts',
    pillLabel: '雅思',
    headline: 'Band 9 四维评分 · TFNG 逻辑辨析 · Part 1~3 口语模考',
    focusDesc: '学术长阅读同义替换定位、Task 1/2 考官四维精批与录音流利度诊断。',
  },
  {
    trackId: 'cet4',
    pillLabel: '四级',
    headline: '15选10 词性快判 · 长篇段落匹配 · 15分制段落翻译（425/500/550+）',
    focusDesc: '短新闻与长对话抓听、仔细阅读定位及四级高频翻译句式训练。',
  },
  {
    trackId: 'cet6',
    pillLabel: '六级',
    headline: '学术讲座精听 · 深度长篇阅读 · 15分制历史文化/议论翻译',
    focusDesc: '高密度学术同义替换、复杂句群拆解与 425/500/550+ 分档冲刺。',
  },
  {
    trackId: 'general',
    pillLabel: '综合实用',
    headline: '职场邮件写作 · 会议纪要与汇报 · 高频生活情景听说',
    focusDesc: '无考期倒计时，聚焦 CEFR B1~C1 跨部门沟通、外刊阅读与真实表达。',
  },
];

const LOOKUP_SANDBOX_SENTENCE =
  'Modern urban planners must address traffic bottlenecks and accommodate diverse community needs through sustainable public transit, rather than expanding costly downtown highways.';

const FSRS_THREE_GOLDEN_RULES = [
  { step: '01', title: '熟词少刷不烦人，难词加密不掉队', desc: '按每张卡专属难度 D 自动分流，告别固定表一刀切。' },
  { step: '02', title: '偶尔忘了只短调间隔，绝不一棒子打回第 1 天', desc: '保留记忆残留，短调至 2~3 天及时抢救，不浪费前期积累。' },
  { step: '03', title: '同样 90% 记住率，比传统固定表省下约 1/3 复习时间', desc: '只在临近遗忘边缘精准推送，省出整块时间练听说读写。' },
] as const;

const RATING_SIMULATOR_ITEMS: ReadonlyArray<{
  id: RatingDemoId;
  label: string;
  nextS: string;
  dDelta: string;
  btnCls: string;
  activeCls: string;
  headline: string;
  detail: string;
}> = [
  {
    id: 'again', label: '忘记', nextS: '10天 → 3天', dDelta: '难度 D 上调',
    btnCls: 'border-rose-500/35 bg-rose-500/8 text-rose-700 dark:text-rose-300',
    activeCls: 'ring-2 ring-rose-500 border-rose-500 bg-rose-500/15',
    headline: '忘了也不归零：保留记忆残留短时回炉',
    detail: '稳定度 S 回调至约 3 天并上调难度 D，短时巩固，绝不清零重背。',
  },
  {
    id: 'hard', label: '模糊', nextS: '10天 → 12天', dDelta: '难度 D 略升',
    btnCls: 'border-amber-500/35 bg-amber-500/8 text-amber-800 dark:text-amber-300',
    activeCls: 'ring-2 ring-amber-500 border-amber-500 bg-amber-500/15',
    headline: '想起来略吃力：小步稳增防断档',
    detail: '记忆通道尚不稳固，S 仅小幅升至 12 天，避免跳太远彻底遗忘。',
  },
  {
    id: 'good', label: '记得', nextS: '10天 → 25天', dDelta: '难度 D 保持',
    btnCls: 'border-blue-500/35 bg-blue-500/8 text-blue-700 dark:text-blue-300',
    activeCls: 'ring-2 ring-blue-500 border-blue-500 bg-blue-500/15',
    headline: '卡准 90% 边缘提取：记忆增长黄金点',
    detail: '快忘前成功提取刺激最强，S 直接跃升至约 25 天，大半个月免打扰。',
  },
  {
    id: 'easy', label: '秒答', nextS: '10天 → 42天', dDelta: '难度 D 下调',
    btnCls: 'border-emerald-500/35 bg-emerald-500/8 text-emerald-700 dark:text-emerald-300',
    activeCls: 'ring-2 ring-emerald-500 border-emerald-500 bg-emerald-500/15',
    headline: '脱口而出零压力：大幅拉长免打扰期',
    detail: '下调难度 D 并直接跳至约 42 天后，把每日名额留给真正易忘的生词。',
  },
];

const OFFLINE_LOCAL_CAPABILITIES = [
  '五大通用底座工坊（词汇、语音、句法、造句、分级精读与 BYOC）',
  '四标尺完整离线题库（雅思 / 四级 / 六级 / 综合实用）',
  'FSRS v6 一词一档动态抗遗忘排期引擎',
  '离线词典、0.7x 慢读与 MorphyNet 同根词族',
  'Harper WASM 本地毫秒级语法与拼写检查',
  '本地声学停顿与流利度分析',
  '外部网页 AI 一键剪贴板导入导出工作流',
] as const;

const CLOUD_AI_CAPABILITIES = [
  '查词浮层「本句语境义」一词多义精准拆解',
  '口语真音频发音纠错 + 逐词转写多模态诊断',
  '四标尺作文考官四维精批与一二稿对比',
  '四六级 15 分制段落翻译档位精批',
  '80 句微造句最小差异（Minimal Diff）润色',
  '交卷后随堂微助教答疑（自动适配 CEFR 底座）',
  '错题笔记智能批量拆卡 + 250MB 录音跨端漫游',
] as const;

export const SystemGuideAboutPanel: React.FC<SystemGuideAboutPanelProps> = ({ section, onNotify }) => {
  const fsrsSectionRef = useRef<HTMLElement | null>(null);
  const [highlightFsrs, setHighlightFsrs] = useState(false);
  const [selectedRatingDemo, setSelectedRatingDemo] = useState<RatingDemoId>('good');
  const [manualPreviewTrackId, setManualPreviewTrackId] = useState<BenchmarkTrackId | null>(null);

  const aiStatus = useAiCapabilityStatus();
  const liveProfile = useLiveQuery(() => db.profile.get('singleton'), []);
  const hydratedProfile = useMemo(() => hydrateProfileV9Defaults(liveProfile), [liveProfile]);
  const activeTrackId: BenchmarkTrackId = hydratedProfile.activeTrackId || 'ielts';
  const activeTrack = useMemo(() => getTrackDescriptor(activeTrackId), [activeTrackId]);

  const previewTrackId: BenchmarkTrackId = manualPreviewTrackId ?? activeTrackId;
  const previewTrackMeta = TRACK_PREVIEW_ITEMS.find((i) => i.trackId === previewTrackId) ?? TRACK_PREVIEW_ITEMS[0];
  const previewTrackDescriptor = useMemo(() => getTrackDescriptor(previewTrackMeta.trackId), [previewTrackMeta.trackId]);

  useEffect(() => {
    try {
      localStorage.setItem('ielts_guide_visited_v9', '1');
      window.dispatchEvent(new CustomEvent('ielts-day1-mission-update'));
    } catch {
      // Ignore restricted storage environments
    }
  }, []);

  useEffect(() => {
    if (section !== 'fsrs') return;
    setHighlightFsrs(true);
    const scrollTimer = window.setTimeout(() => {
      fsrsSectionRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
    }, 60);
    const fadeTimer = window.setTimeout(() => setHighlightFsrs(false), 2800);
    return () => {
      window.clearTimeout(scrollTimer);
      window.clearTimeout(fadeTimer);
    };
  }, [section]);

  // Indexed Dexie queries only (Guardrails §2.3)
  const fsrsLiveStats = useLiveQuery(async () => {
    const now = Date.now();
    const endOfTomorrow = getEndOfTomorrowTimestamp(now);
    const [total, dueToday, dueTomorrow] = await Promise.all([
      db.fsrsCards.count(),
      db.fsrsCards.where('due').belowOrEqual(now).count(),
      db.fsrsCards.where('due').between(now, endOfTomorrow, false, true).count(),
    ]);
    return { total, dueToday, dueTomorrow };
  }, []);

  const totalCards = fsrsLiveStats?.total ?? 0;
  const dueToday = fsrsLiveStats?.dueToday ?? 0;
  const dueTomorrow = fsrsLiveStats?.dueTomorrow ?? 0;
  const activeRatingMeta = RATING_SIMULATOR_ITEMS.find((i) => i.id === selectedRatingDemo) ?? RATING_SIMULATOR_ITEMS[2];

  const handleReplayHints = () => {
    try {
      localStorage.removeItem('ielts_day1_mission_dismissed_v9');
      localStorage.removeItem('ielts_word_lookup_used_v9');
      localStorage.setItem('ielts_day1_mission_replay_v9', '1');
      window.dispatchEvent(new CustomEvent('ielts-day1-mission-update'));
    } catch {
      // Ignore storage errors
    }
    onNotify('已开启新手探索条与精读查词微提示，前往「今天」或精读馆即可体验');
  };

  const dailyFlowNodes = [
    { id: 'today', Icon: ListChecks, title: '今天 · 整块排课', desc: '按可用时长排好 ≥15 分钟专注主任务，顺着清单推进。', hash: '#/today' },
    { id: 'due', Icon: Layers, title: `复习库 · 清到期词卡（${dueToday} 张）`, desc: '先花 3~5 分钟清空到期卡片，在遗忘前精准拉一把。', hash: '#/review/due' },
    { id: 'foundation', Icon: BookOpen, title: '英语基础 · 五大共享工坊补洞', desc: '词汇、语音、语法骨架、微造句与分级精读定向夯实。', hash: '#/foundation' },
    { id: 'benchmark', Icon: Target, title: `${activeTrack.navLabelZh} · 分科实战`, desc: '当前标尺听说读写译专项训练，交卷后按需唤起精批。', hash: buildBenchmarkHash(activeTrack.trackId, 'overview') },
    { id: 'mistakes', Icon: RefreshCw, title: '7 天衰减错因自动回流', desc: '薄弱考点与套卷错题智能拆卡回流，形成抗遗忘闭环。', hash: '#/review/mistakes' },
  ] as const;

  return (
    <div className="max-w-4xl space-y-5 text-sm leading-6 text-slate-700 dark:text-slate-200">
      {/* Act 1 (30s): Dynamic Daily Loop & 5-Slot Collaboration Map */}
      <section data-guide-act="daily-loop" className="surface-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400">
              <Compass className="w-4 h-4 stroke-[1.85]" />
              <span>2 分钟交互式上手指南 · 第一幕</span>
            </div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">每日 3 步闭环与对称五槽位协作地图</h2>
            <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">
              日常只需「清到期词卡 → 推进今日整块主任务 → 实战查词与错因回流」，五个入口各司其职。
            </p>
          </div>
          <button
            type="button"
            data-guide-replay-hints="true"
            onClick={handleReplayHints}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-[var(--surface-inset)] transition shrink-0"
          >
            <RotateCcw className="w-4 h-4 stroke-[1.85]" />
            <span>重播新手微提示</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {dailyFlowNodes.map((node, idx) => {
            const Icon = node.Icon;
            return (
              <div key={node.id} className="rounded-xl bg-[var(--surface-inset)] p-3.5 flex flex-col justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white tabular-nums">
                      <Icon className="w-4 h-4 stroke-[1.85] text-blue-600 dark:text-blue-400 shrink-0" />
                      <span>{node.title}</span>
                    </span>
                    <span className="text-xs font-mono text-slate-400 tabular-nums">0{idx + 1}</span>
                  </div>
                  <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">{node.desc}</p>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => navigateHash(node.hash)}
                    className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    直达 →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Act 2 (30s): Dual-Axis 4 Tracks x 5 Shared Studios X-Ray Card */}
      <section data-guide-act="dual-axis" className="surface-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400">
              <Target className="w-4 h-4 stroke-[1.85]" />
              <span>第二幕 · 双轴架构透视</span>
            </div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">四标尺专属实战 × 五大通用底座工坊</h2>
          </div>

          <div role="tablist" aria-label="预览四大标尺题型体系" className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-[var(--surface-inset)] p-1">
            {TRACK_PREVIEW_ITEMS.map((item) => {
              const selected = item.trackId === previewTrackId;
              return (
                <button
                  key={item.trackId}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  data-guide-track-preview={item.trackId}
                  onClick={() => setManualPreviewTrackId(item.trackId)}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                    selected ? 'bg-blue-600 text-white shadow-2xs' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {item.pillLabel}
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl bg-[var(--surface-inset)] p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-slate-900 dark:text-white">{previewTrackDescriptor.navLabelZh}</span>
              {previewTrackMeta.trackId === activeTrackId && (
                <span className="rounded-full bg-blue-600/12 px-2 py-0.5 text-xs font-semibold text-blue-700 dark:text-blue-300">当前标尺</span>
              )}
            </div>
            <div className="text-sm font-semibold text-slate-800 dark:text-slate-100 tabular-nums">{previewTrackMeta.headline}</div>
            <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">{previewTrackMeta.focusDesc}</p>
          </div>
          <button
            type="button"
            onClick={() => navigateHash(buildBenchmarkHash(previewTrackMeta.trackId, 'overview'))}
            className="rounded-xl border border-[var(--border-strong)] px-3.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-blue-600 hover:text-white hover:border-blue-600 transition shrink-0"
          >
            前往{previewTrackDescriptor.navLabelZh} →
          </button>
        </div>

        <div className="rounded-xl bg-emerald-500/8 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 font-semibold text-emerald-800 dark:text-emerald-300">
            <CheckCircle2 className="w-4 h-4 stroke-[1.85] shrink-0" />
            <span>五大通用英语底座工坊 + 动态抗遗忘复习库：跨四标尺 100% 共享词库与记忆进度，换考或毕业入职零重复建卡</span>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">词汇 · 语音 · 语法 · 造句 · 精读/BYOC</span>
        </div>
      </section>

      {/* Act 3 (45s): Three Interactive Hands-On Sandboxes */}
      <section data-guide-act="sandboxes" className="space-y-4">
        {/* Sandbox 1: Live Word Lookup & Word Passport */}
        <div data-guide-lookup-sandbox="true" className="surface-card rounded-2xl p-5 sm:p-6 space-y-3.5">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              <Sparkles className="w-4 h-4 stroke-[1.85]" />
              <span>第三幕 · 互动沙盒 ① · 现场查词与 Word Passport</span>
            </div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              现在就直接点击或双击下方句子里的任意英文单词试一次
            </h3>
            <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">
              试试多义词 <code className="font-mono font-semibold">address</code>、<code className="font-mono font-semibold">accommodate</code> 或{' '}
              <code className="font-mono font-semibold">sustainable</code>（触屏支持点按/长按）——当场体验音标、0.7x 慢读、同根词族、AI 解析本句语境义与连同本句收卡入库。
            </p>
          </div>
          <div className="rounded-xl bg-[var(--surface-inset)] p-4">
            <p className="font-academic-serif text-base leading-7 text-slate-900 dark:text-slate-100 max-w-[68ch]">
              <LookupText text={LOOKUP_SANDBOX_SENTENCE} sourceLabel="上手指南试玩沙盒" />
            </p>
          </div>
        </div>

        {/* Sandbox 2: Condensed FSRS v6 Memory Curve Simulator */}
        <section
          id="guide-fsrs-section"
          ref={fsrsSectionRef}
          data-guide-fsrs-section="true"
          className={`surface-card scroll-mt-6 rounded-2xl p-5 sm:p-6 space-y-4 transition-all duration-500 ${
            highlightFsrs ? 'ring-2 ring-blue-500/45 bg-blue-50/30 dark:bg-blue-950/20' : ''
          }`}
        >
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400">
              <Brain className="w-4 h-4 stroke-[1.85]" />
              <span>互动沙盒 ② · FSRS v6 记忆曲线推演器</span>
            </div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">告别死板时刻表：给每张词卡配专属记忆导航</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {FSRS_THREE_GOLDEN_RULES.map((rule) => (
              <div key={rule.step} className="rounded-xl bg-[var(--surface-inset)] p-3.5 space-y-1">
                <div className="text-xs font-mono font-semibold text-blue-600 dark:text-blue-400 tabular-nums">要点 {rule.step}</div>
                <div className="font-bold text-slate-900 dark:text-white">{rule.title}</div>
                <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">{rule.desc}</p>
              </div>
            ))}
          </div>

          <FsrsCurveSvg />

          <div data-fsrs-rating-sandbox="true" className="rounded-xl bg-[var(--surface-inset)] p-4 space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="font-bold text-slate-900 dark:text-white">复习四键模拟沙盒：点一下看下次间隔如何变化</div>
              <span className="text-xs text-slate-500 tabular-nums">假设当前稳定度 <strong className="font-mono">S = 10 天</strong> 且今日到期</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {RATING_SIMULATOR_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedRatingDemo(item.id)}
                  className={`rounded-xl border p-2.5 text-left transition tabular-nums ${item.btnCls} ${
                    selectedRatingDemo === item.id ? item.activeCls : 'opacity-85 hover:opacity-100'
                  }`}
                >
                  <div className="text-sm font-bold">{item.label}</div>
                  <div className="text-xs font-mono font-semibold mt-0.5">{item.nextS}</div>
                  <div className="text-xs opacity-80">{item.dDelta}</div>
                </button>
              ))}
            </div>
            <div className="space-y-0.5 pt-1">
              <div className="font-bold text-slate-900 dark:text-white">{activeRatingMeta.headline}</div>
              <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">{activeRatingMeta.detail}</p>
            </div>
          </div>

          <div data-guide-fsrs-live-bar="true" className="rounded-xl bg-[var(--surface-inset)] p-4 flex flex-wrap items-center justify-between gap-3">
            {totalCards === 0 ? (
              <>
                <div className="space-y-0.5">
                  <div className="font-bold text-slate-900 dark:text-white tabular-nums">你的复习库目前还没有词卡（0 张）</div>
                  <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">去分级词库花 2 分钟筛出第一批生词，FSRS 立即接管抗遗忘节奏。</p>
                </div>
                <button
                  type="button"
                  onClick={() => navigateHash('#/foundation/vocab')}
                  className="rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition shrink-0"
                >
                  前往分级词库筛词 →
                </button>
              </>
            ) : (
              <>
                <div className="flex flex-wrap items-center gap-5 tabular-nums">
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">已入库词卡</div>
                    <div className="text-lg font-extrabold font-mono text-slate-900 dark:text-white">{totalCards}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">今日待复习</div>
                    <div className="text-lg font-extrabold font-mono text-blue-600 dark:text-blue-400">{dueToday}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">明日预计到期</div>
                    <div className="text-lg font-extrabold font-mono text-emerald-600 dark:text-emerald-400">{dueTomorrow}</div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => navigateHash('#/foundation/vocab')}
                    className="rounded-xl border border-[var(--border-strong)] px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-white/60 dark:hover:bg-slate-800/60 transition"
                  >
                    分级词库筛词
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateHash('#/review/due')}
                    className="rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition"
                  >
                    {dueToday > 0 ? '去清空今日复习 →' : '打开到期复习库 →'}
                  </button>
                </div>
              </>
            )}
          </div>
        </section>

        {/* Sandbox 3: 7 AI Capabilities & Pure Offline vs Cloud Account Comparison */}
        <div data-guide-offline-vs-cloud="true" className="surface-card rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                <Cloud className="w-4 h-4 stroke-[1.85]" />
                <span>互动沙盒 ③ · 7 大 AI 能力地图与离线/云端透明边界</span>
              </div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                不登录 100% 离线永久可用 · 登录免费云账号免 Key 直享官方多模态 AI
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <AiEngineBadge status={aiStatus} onClickUnlock={() => navigateHash(buildMeHash('account'))} />
              <button
                type="button"
                onClick={() => navigateHash(buildMeHash('account'))}
                className="rounded-xl border border-indigo-500/30 bg-indigo-500/8 hover:bg-indigo-500/15 px-3 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300 transition"
              >
                云端与 AI 设置 →
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div className="rounded-xl bg-[var(--surface-inset)] p-4 space-y-2">
              <div className="inline-flex items-center gap-1.5 font-bold text-emerald-700 dark:text-emerald-300">
                <ShieldCheck className="w-4 h-4 stroke-[1.85] shrink-0" />
                <span>纯离线永久免费底座</span>
              </div>
              <ul className="space-y-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
                {OFFLINE_LOCAL_CAPABILITIES.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">·</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl bg-[var(--surface-inset)] p-4 space-y-2">
              <div className="inline-flex items-center gap-1.5 font-bold text-indigo-700 dark:text-indigo-300">
                <Sparkles className="w-4 h-4 stroke-[1.85] shrink-0" />
                <span>登录免费云账号免 Key 解锁 · gemini-3-flash</span>
              </div>
              <ul className="space-y-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
                {CLOUD_AI_CAPABILITIES.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="text-indigo-600 dark:text-indigo-400 font-bold">·</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Act 4 (Footer): Version Build Info, PWA Update Check & Collapsed Open-Source Attribution */}
      <footer data-guide-act="footer" className="surface-card rounded-2xl px-5 py-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          <span className="font-medium text-slate-700 dark:text-slate-200">
            English Pilot {APP_VERSION_TAG} · #{APP_GIT_HASH}（{APP_BUILD_TIME}）
          </span>
          <button
            type="button"
            onClick={() => void checkAndTriggerAppUpdate(onNotify)}
            className="rounded-lg bg-[var(--surface-inset)] hover:bg-blue-600/12 px-2.5 py-1 font-semibold text-blue-600 dark:text-blue-400 transition"
          >
            检查新版本
          </button>
        </div>

        <details data-guide-license-details="true" className="group border-t border-[var(--border-hairline)] pt-2.5">
          <summary className="list-none flex items-center justify-between gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition">
            <span>开源许可声明与数据组件鸣谢（MIT / CC BY-SA 4.0 / Attribution）</span>
            <ChevronDown className="w-4 h-4 stroke-[1.85] text-slate-400 transition-transform group-open:rotate-180 shrink-0" />
          </summary>
          <div className="pt-3 space-y-3 text-xs leading-5 text-slate-600 dark:text-slate-300">
            <p>
              English Pilot（领航英语）是零商业教材侵权照搬的离线优先全栈英语训练系统（记忆排期基于开源 FSRS v6 算法）。核心学习进度、记忆参数与录音默认存储于本地浏览器 IndexedDB，云端多端同步与官方 AI 为可选增值通道。
            </p>
            <div className="rounded-xl bg-[var(--surface-inset)] p-3.5 space-y-1">
              <div className="font-bold text-slate-800 dark:text-slate-100">开源与内容许可声明</div>
              <ul className="list-disc pl-4 space-y-1">
                <li><strong>应用源代码（Code）：</strong>采用 <code>MIT License</code> 开源发布。</li>
                <li><strong>自研课程内容与词库（Content）：</strong>由开源词表与原创自编练习材料融合构建，采用 <code>CC BY-SA 4.0</code> 许可发布（详见仓库 <code>LICENSE-CONTENT</code>），所有自编文本均标注 <code>self_generated</code>，不声称为官方真题。</li>
                <li><strong>离线语音合成说明：</strong>内置预生成听力由 <code>Kokoro-82M</code>（Apache-2.0）合成；自建语料与外部视听书签仅供个人非商业学习使用。</li>
              </ul>
            </div>
            <div className="rounded-xl bg-[var(--surface-inset)] p-3.5 space-y-1">
              <div className="font-bold text-slate-800 dark:text-slate-100">上游开源词典、语料与组件鸣谢（Attribution）</div>
              <ul className="list-disc pl-4 space-y-1">
                <li><strong>NGSL 1.01 &amp; NAWL 1.0</strong> — Browne, C., Culligan, B., &amp; Phillips, J. (<code>CC BY-SA 4.0</code>)</li>
                <li><strong>CEFR-J Vocabulary Profile 1.5 &amp; Grammar Profile</strong> (TUFS) &amp; <strong>Octanove C1/C2 1.0</strong> (<code>CC BY-SA 4.0</code>)</li>
                <li><strong>English Wiktionary / Kaikki.org</strong> (<code>CC BY-SA 4.0</code>) · <strong>MorphyNet</strong> (<code>CC BY-SA 3.0</code>) · <strong>verb.forms.dictionary</strong>, <strong>fraze-finder</strong> &amp; <strong>generated-english-phrasal-verbs</strong> (<code>MIT</code>)</li>
                <li><strong>ipa-dict (en_UK)</strong> (<code>MIT</code>) &amp; <strong>CMU Pronouncing Dictionary</strong> (<code>BSD-2-Clause</code>) &amp; <strong>ECDICT</strong> (<code>MIT</code>，仅词性/变体元数据)</li>
                <li><strong>Tatoeba</strong> (<code>CC BY 2.0 FR</code>) · <strong>VOA Learning English</strong> (<code>Public Domain</code>) · <strong>Simple English Wikipedia</strong> (<code>CC BY-SA 4.0</code>)</li>
                <li><strong>OpenStax</strong> (<code>CC BY 4.0</code>) · <strong>Project Gutenberg</strong> (<code>Public Domain</code>) · <strong>Global Voices</strong> (<code>CC BY 3.0</code>) · <strong>U.S. NIH / Public Domain Speeches</strong> (<code>Public Domain</code>)</li>
                <li><strong>Kokoro-82M</strong> &amp; <strong>Automattic Harper</strong> (<code>Apache-2.0</code>) · <strong>React / ts-fsrs / Zod / Tailwind CSS</strong> (<code>MIT</code>) · <strong>Dexie.js</strong> (<code>Apache-2.0</code>)</li>
              </ul>
            </div>
          </div>
        </details>
      </footer>
    </div>
  );
};
