import React, { useEffect, useId, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ArrowRight,
  BookOpen,
  Brain,
  ChevronDown,
  Clock,
  Compass,
  EyeOff,
  ListChecks,
  ShieldCheck,
  Sparkles,
  Target,
  User,
} from 'lucide-react';
import { navigateHash } from '../../app/Router';
import { db } from '../../db/db';
import { getEndOfTomorrowTimestamp } from '../../engine/firstDayFlow';
import {
  APP_BUILD_TIME,
  APP_GIT_HASH,
  APP_VERSION_TAG,
  checkAndTriggerAppUpdate,
} from '../../engine/version';

export interface FsrsCurveSvgProps {
  compact?: boolean;
}

const RECALL_NODES = [
  { x: 122, y: 46, label: '1天' },
  { x: 226, y: 46, label: '4天' },
  { x: 384, y: 46, label: '12天' },
  { x: 592, y: 45, label: '30天' },
] as const;

/**
 * Pure inline responsive SVG comparing "No Review" decay vs FSRS adaptive recall intervals.
 * Zero charting library dependencies; supports both light and dark themes via Tailwind classes.
 */
export const FsrsCurveSvg: React.FC<FsrsCurveSvgProps> = ({ compact = false }) => {
  const gradId = useId().replace(/:/g, '');

  return (
    <div
      data-fsrs-curve-svg="true"
      className={`rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/80 ${
        compact ? 'p-3 space-y-2' : 'p-4 sm:p-5 space-y-3'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 font-bold text-blue-700 dark:text-blue-300">
            <span className="w-4 h-0.5 rounded-full bg-gradient-to-r from-blue-600 to-emerald-500 inline-block" />
            <span>FSRS 动态召回曲线</span>
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-500 dark:text-slate-400">
            <span className="w-4 border-t-2 border-dashed border-slate-400 dark:border-slate-500 inline-block" />
            <span>不复习 / 死背</span>
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-amber-700 dark:text-amber-300">
            <span className="w-4 border-t border-dashed border-amber-500 inline-block" />
            <span>90% 遗忘临界线</span>
          </span>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-mono text-[10px] sm:text-[11px] font-bold">
          间隔示例：1天 → 4天 → 12天 → 30天
        </span>
      </div>

      <svg
        viewBox="0 0 640 264"
        role="img"
        aria-label="FSRS 动态遗忘曲线对比示意图：展示不复习时记忆迅速衰减，以及 FSRS 在接近 90% 遗忘临界线时自动安排复习、按 1天、4天、12天、30天逐步拉长间隔的原理"
        className="w-full h-auto block select-none"
      >
        <defs>
          <linearGradient id={`${gradId}-stroke`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2563eb" />
            <stop offset="100%" stopColor="#10b981" />
          </linearGradient>
          <linearGradient id={`${gradId}-fill`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Horizontal grid lines */}
        <line
          x1="52"
          y1="26"
          x2="612"
          y2="26"
          className="stroke-slate-200 dark:stroke-slate-800"
          strokeWidth="1"
        />
        <line
          x1="52"
          y1="123"
          x2="612"
          y2="123"
          className="stroke-slate-200/80 dark:stroke-slate-800/80"
          strokeWidth="1"
          strokeDasharray="3 4"
        />

        {/* Axes */}
        <line
          x1="52"
          y1="18"
          x2="52"
          y2="220"
          className="stroke-slate-300 dark:stroke-slate-700"
          strokeWidth="1.5"
        />
        <line
          x1="52"
          y1="220"
          x2="614"
          y2="220"
          className="stroke-slate-300 dark:stroke-slate-700"
          strokeWidth="1.5"
        />

        {/* Y-axis labels */}
        <text
          x="44"
          y="30"
          textAnchor="end"
          className="fill-slate-500 dark:fill-slate-400 text-[11px] font-mono"
        >
          100%
        </text>
        <text
          x="44"
          y="50"
          textAnchor="end"
          className="fill-amber-600 dark:fill-amber-400 text-[11px] font-mono font-bold"
        >
          90%
        </text>
        <text
          x="44"
          y="127"
          textAnchor="end"
          className="fill-slate-400 dark:fill-slate-500 text-[11px] font-mono"
        >
          50%
        </text>
        <text
          x="44"
          y="223"
          textAnchor="end"
          className="fill-slate-400 dark:fill-slate-500 text-[11px] font-mono"
        >
          0%
        </text>

        {/* Soft area fill under FSRS recall envelope */}
        <path
          d="M 52 26 Q 86 42, 122 46 L 122 26 Q 170 40, 226 46 L 226 26 Q 302 38, 384 46 L 384 26 Q 486 35, 592 45 L 592 220 L 52 220 Z"
          fill={`url(#${gradId}-fill)`}
        />

        {/* 90% forgetting threshold dashed line */}
        <line
          x1="52"
          y1="46"
          x2="612"
          y2="46"
          className="stroke-amber-500/80 dark:stroke-amber-400/75"
          strokeWidth="1.5"
          strokeDasharray="6 4"
        />
        <text
          x="608"
          y="64"
          textAnchor="end"
          className="fill-amber-700 dark:fill-amber-300 text-[11px] font-bold"
        >
          90% 遗忘临界线（快忘时自动安排复习）
        </text>

        {/* Baseline: No review / rote memorization rapid decay */}
        <path
          d="M 52 26 C 76 78, 108 118, 154 148 C 228 188, 360 199, 600 204"
          fill="none"
          className="stroke-slate-400 dark:stroke-slate-500"
          strokeWidth="2.2"
          strokeDasharray="6 5"
        />
        <text
          x="336"
          y="184"
          textAnchor="middle"
          className="fill-slate-500 dark:fill-slate-400 text-[11px] font-medium"
        >
          不复习 / 死背：记忆快速跌落
        </text>

        {/* Vertical guide ticks & recall boost arrows */}
        {RECALL_NODES.map((node) => (
          <g key={node.label}>
            <line
              x1={node.x}
              y1={node.y}
              x2={node.x}
              y2="220"
              className="stroke-blue-500/20 dark:stroke-blue-400/20"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
            <line
              x1={node.x}
              y1={node.y}
              x2={node.x}
              y2="26"
              className="stroke-emerald-500 dark:stroke-emerald-400"
              strokeWidth="1.8"
              strokeDasharray="2 2"
            />
          </g>
        ))}

        {/* FSRS adaptive recall curve segments */}
        <path
          d="M 52 26 Q 86 42, 122 46"
          fill="none"
          stroke={`url(#${gradId}-stroke)`}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M 122 26 Q 170 40, 226 46"
          fill="none"
          stroke={`url(#${gradId}-stroke)`}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M 226 26 Q 302 38, 384 46"
          fill="none"
          stroke={`url(#${gradId}-stroke)`}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M 384 26 Q 486 35, 592 45"
          fill="none"
          stroke={`url(#${gradId}-stroke)`}
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Recall nodes (trigger at ~90% & refresh back to 100%) */}
        {RECALL_NODES.map((node) => (
          <g key={`dot-${node.label}`}>
            <circle
              cx={node.x}
              cy={node.y}
              r="4.5"
              className="fill-blue-600 dark:fill-blue-400 stroke-white dark:stroke-slate-950"
              strokeWidth="2"
            />
            <circle
              cx={node.x}
              cy={26}
              r="3.2"
              className="fill-emerald-500 dark:fill-emerald-400"
            />
          </g>
        ))}

        {/* Highlight note for flattening decay */}
        <text
          x="488"
          y="20"
          textAnchor="middle"
          className="fill-emerald-700 dark:fill-emerald-300 text-[11px] font-bold"
        >
          每次成功回忆，曲线变缓、间隔拉长
        </text>

        {/* X-axis tick labels */}
        <text
          x="52"
          y="241"
          textAnchor="middle"
          className="fill-slate-500 dark:fill-slate-400 text-[11px] font-semibold"
        >
          初学
        </text>
        {RECALL_NODES.map((node) => (
          <g key={`x-${node.label}`}>
            <rect
              x={node.x - 20}
              y="227"
              width="40"
              height="19"
              rx="9.5"
              className="fill-blue-600/10 dark:fill-blue-400/15"
            />
            <text
              x={node.x}
              y="240"
              textAnchor="middle"
              className="fill-blue-700 dark:fill-blue-300 text-[11px] font-bold"
            >
              {node.label}
            </text>
          </g>
        ))}
        <text
          x="614"
          y="258"
          textAnchor="end"
          className="fill-slate-400 dark:fill-slate-500 text-[10px]"
        >
          时间（天）→
        </text>
      </svg>
    </div>
  );
};

interface SystemGuideAboutPanelProps {
  section?: string;
  onNotify: (msg: string) => void;
}

const MODULE_GUIDES = [
  {
    id: 'today',
    hash: '#/today',
    Icon: ListChecks,
    name: '今天',
    accentCls: 'bg-blue-600/10 text-blue-700 dark:text-blue-300',
    solves: '解决「每天打开不知道先练什么、容易东一榔头西一棒子」的问题。',
    howToUse: '按你的目标档位与可用时长自动排好整块任务，跟着清单从上到下完成即可，拒绝碎片打卡。',
    cta: '前往「今天」',
  },
  {
    id: 'foundation',
    hash: '#/foundation/vocab',
    Icon: BookOpen,
    name: '英语基础',
    accentCls: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300',
    solves: '解决「词汇有盲区、发音拼写老踩坑、长难句读不懂、缺乏真实语境」的问题。',
    howToUse: '先做分级高频词快速筛选，再用发音/拼写/句法诊所逐个补洞，搭配真实语境与个人文章精读。',
    cta: '前往「英语基础」',
  },
  {
    id: 'ielts',
    hash: '#/ielts/overview',
    Icon: Target,
    name: '雅思实战',
    accentCls: 'bg-violet-500/12 text-violet-700 dark:text-violet-300',
    solves: '解决「盲目刷题效率低、听说读写各科提分方向不明确」的问题。',
    howToUse: '先通过 4 维定级摸底定位薄弱点，再针对听力、阅读、写作、口语四科做限时定向训练与复盘。',
    cta: '前往「雅思实战」',
  },
  {
    id: 'me',
    hash: '#/me/overview',
    Icon: User,
    name: '我的档案',
    accentCls: 'bg-amber-500/12 text-amber-800 dark:text-amber-300',
    solves: '解决「学过就忘、反复踩同一个坑、看不见自己到底进步了多少」的问题。',
    howToUse: '每天清空 FSRS 复习本，在错题本直达高频薄弱专项，用英语时光机与月度复盘见证真实成长。',
    cta: '前往「我的档案」',
  },
] as const;

const PRODUCT_FEATURES = [
  {
    Icon: EyeOff,
    iconCls: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
    title: '防透题与主动提取',
    desc: '释义、词根、拼写提示与写作思路默认隐藏，先逼大脑独立提取再揭晓答案，杜绝“看着都眼熟、一用就写不出”的假会幻觉。',
  },
  {
    Icon: Clock,
    iconCls: 'bg-blue-600/10 text-blue-600 dark:text-blue-400',
    title: '整块跨天轮换（≥15 分钟）',
    desc: '30 分钟档自动启用整块跨天轮换，保证大脑真正进入有效输入与输出状态，不做 5 分钟浅尝辄止的无效打卡。',
  },
  {
    Icon: Sparkles,
    iconCls: 'bg-violet-500/10 text-violet-600 dark:text-violet-400',
    title: '一词一护照 + 英语时光机',
    desc: '生词在听、读、写、说跨场景遇到的原句会自动归档到同一张词卡；口语与写作保留原始初稿，几周后可直接对比真实进步。',
  },
  {
    Icon: ShieldCheck,
    iconCls: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    title: '纯本地离线 + 按需轻助教',
    desc: '学习进度与录音 100% 存于本机、零订阅无广告；仅在结果页遇到真卡壳时按需唤起上下文助教（支持自带 Key、免费额度或一键复制提问）。',
  },
] as const;

export const SystemGuideAboutPanel: React.FC<SystemGuideAboutPanelProps> = ({
  section,
  onNotify,
}) => {
  const fsrsSectionRef = useRef<HTMLElement | null>(null);
  const [highlightFsrs, setHighlightFsrs] = useState(false);

  useEffect(() => {
    if (section !== 'fsrs') return;
    setHighlightFsrs(true);
    const scrollTimer = window.setTimeout(() => {
      fsrsSectionRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
    }, 60);
    const fadeTimer = window.setTimeout(() => {
      setHighlightFsrs(false);
    }, 2800);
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

  return (
    <div className="max-w-4xl space-y-6 text-sm leading-relaxed">
      {/* Top Product Positioning Banner */}
      <section className="p-5 sm:p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-gradient-to-br from-blue-600/8 via-white to-emerald-500/8 dark:from-blue-600/15 dark:via-slate-900 dark:to-emerald-500/10 shadow-2xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="text-base sm:text-xl font-extrabold inline-flex items-center gap-2 text-slate-900 dark:text-white">
            <Compass className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600 dark:text-blue-400 shrink-0" />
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
        <p className="text-sm sm:text-[15px] font-medium text-slate-700 dark:text-slate-200">
          面向从基础恢复到雅思 6.5–7.5+ 的离线全栈英语训练系统——把每日排课、高频词记忆、基础补洞与听说读写实战串成一条完整闭环。
        </p>
      </section>

      {/* Block 1: 4-Module Closed Loop Navigation */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
            四大模块学习闭环：先看懂每个入口怎么用
          </h2>
          <span className="text-xs text-slate-500">点击卡片按钮可立即直达</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {MODULE_GUIDES.map((mod) => {
            const Icon = mod.Icon;
            return (
              <div
                key={mod.id}
                className="p-4 sm:p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs flex flex-col justify-between gap-3.5"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`w-8 h-8 rounded-xl inline-flex items-center justify-center shrink-0 ${mod.accentCls}`}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="font-extrabold text-base text-slate-900 dark:text-white">
                      {mod.name}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                    <strong className="text-slate-800 dark:text-slate-100">解决什么：</strong>
                    {mod.solves}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                    <strong className="text-slate-800 dark:text-slate-100">怎么用：</strong>
                    {mod.howToUse}
                  </p>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => navigateHash(mod.hash)}
                    className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-blue-600 hover:text-white dark:bg-slate-800 dark:hover:bg-blue-600 text-slate-700 dark:text-slate-200 text-xs font-bold inline-flex items-center gap-1.5 transition"
                  >
                    <span>{mod.cta}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Block 2 (Core Anchor): Built-in FSRS Forgetting Curve Principle */}
      <section
        id="guide-fsrs-section"
        ref={fsrsSectionRef}
        data-guide-fsrs-section="true"
        className={`scroll-mt-6 p-5 sm:p-6 rounded-2xl border bg-white dark:bg-slate-900 shadow-2xs space-y-5 transition-all duration-500 ${
          highlightFsrs
            ? 'border-blue-500 ring-2 ring-blue-500/35 bg-blue-50/35 dark:bg-blue-950/20'
            : 'border-slate-200/90 dark:border-slate-800'
        }`}
      >
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-600/10 text-blue-700 dark:text-blue-300 text-xs font-bold">
            <Brain className="w-3.5 h-3.5" />
            <span>核心记忆引擎 · 内置 FSRS 遗忘曲线</span>
          </div>
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
            为什么只复习「快忘的词」，反而记得更牢、花时更少？
          </h2>
        </div>

        <FsrsCurveSvg />

        {/* 3 plain-Chinese explanations */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs sm:text-sm">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 space-y-1.5">
            <div className="font-extrabold text-slate-900 dark:text-white">
              1. 告别「1/2/4/7 天一刀切」
            </div>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              传统固定艾宾浩斯表把简单词和硬骨头词绑在同一套节奏上，容易熟词刷屏、难词漏复。FSRS 会为<strong>每一张卡</strong>独立追踪难度与记忆稳定度：难词多照面，熟词放心拉长间隔。
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 space-y-1.5">
            <div className="font-extrabold text-slate-900 dark:text-white">
              2. 复习页 4 个按钮的实际作用
            </div>
            <ul className="space-y-1 text-slate-600 dark:text-slate-300 leading-relaxed">
              <li>
                <strong className="text-rose-600 dark:text-rose-400">忘记 (Again)</strong>：短时或次日重来，及时抢救；
              </li>
              <li>
                <strong className="text-amber-700 dark:text-amber-300">模糊 (Hard)</strong>：回忆吃力，缩短间隔趁热巩固；
              </li>
              <li>
                <strong className="text-blue-700 dark:text-blue-300">记得 (Good)</strong>：顺利想起，按曲线稳步拉长；
              </li>
              <li>
                <strong className="text-emerald-700 dark:text-emerald-300">秒答 (Easy)</strong>：脱口而出，大幅拉长减少打扰。
              </li>
            </ul>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 space-y-1.5">
            <div className="font-extrabold text-slate-900 dark:text-white">
              3. 卡准 90% 临界点精准拉一把
            </div>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              系统会在某张卡的记忆保持率快跌破 90% 时自动推给你复习——既不提前浪费时间，也不拖到彻底忘光再重背，每次成功回忆都会让下一次遗忘变得更慢。
            </p>
          </div>
        </div>

        {/* Live FSRS Status Bar from IndexedDB */}
        <div
          data-guide-fsrs-live-bar="true"
          className="p-4 rounded-xl border border-blue-500/25 bg-blue-600/5 dark:bg-blue-950/30 flex flex-wrap items-center justify-between gap-3"
        >
          {totalCards === 0 ? (
            <>
              <div className="space-y-0.5">
                <div className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
                  你的复习本目前还没有卡片（0 张）
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  去「英语基础 → 分级词库」花 2 分钟筛出第一批生词，FSRS 就会立即为你接管后续复习节奏。
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigateHash('#/foundation/vocab')}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0 transition"
              >
                <span>前往分级词库加入第一批词</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs sm:text-sm">
                <div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">当前已入库卡片</div>
                  <div className="text-lg font-extrabold font-mono text-slate-900 dark:text-white">
                    {totalCards}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">今日待复习</div>
                  <div className="text-lg font-extrabold font-mono text-blue-600 dark:text-blue-400">
                    {dueToday}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">明日预计到期</div>
                  <div className="text-lg font-extrabold font-mono text-emerald-600 dark:text-emerald-400">
                    {dueTomorrow}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigateHash('#/me/deck')}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0 transition"
              >
                <span>{dueToday > 0 ? '去清空今日复习' : '查看我的复习本'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>
      </section>

      {/* Block 3: 4 Core Product Highlights */}
      <section className="space-y-3">
        <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
          核心学习理念与产品特色
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {PRODUCT_FEATURES.map((feat) => {
            const Icon = feat.Icon;
            return (
              <div
                key={feat.title}
                className="p-4 sm:p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs space-y-2"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`w-8 h-8 rounded-xl inline-flex items-center justify-center shrink-0 ${feat.iconCls}`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <h3 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
                    {feat.title}
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {feat.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Block 4 (Secondary Collapsed Section): Open Source Licenses & Attribution */}
      <details className="group rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs">
        <summary className="cursor-pointer list-none px-5 py-4 flex items-center justify-between gap-2 text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition">
          <span>开源许可声明与数据组件鸣谢（MIT / CC BY-SA 4.0 / Attribution）</span>
          <ChevronDown className="w-4 h-4 text-slate-400 transition-transform group-open:rotate-180 shrink-0" />
        </summary>
        <div className="px-5 pb-5 pt-1 space-y-4 border-t border-slate-100 dark:border-slate-800/80">
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 pt-3">
            零付费服务器依赖、零商业教材侵权照搬的离线英语基础与雅思练习工具（记忆排期基于开源 FSRS 算法）。全部学习进度、记忆参数与录音均存储于用户本地浏览器 IndexedDB（IeltsPilotDB_V8）。
          </p>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2 text-xs sm:text-sm">
            <div className="font-bold text-slate-800 dark:text-slate-100">开源与内容许可声明</div>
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
      </details>
    </div>
  );
};
