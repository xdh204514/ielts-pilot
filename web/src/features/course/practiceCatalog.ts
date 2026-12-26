import type React from 'react';
import { BookOpen, Headphones, Layers, Mic, PenTool, Zap } from 'lucide-react';
import type { PracticeModuleId } from '../../app/Router';
import type { ArenaJumpModule } from '../../types/curriculum';

export type PracticeGroupKey = 'basics' | 'input' | 'output';

export const PRACTICE_GROUPS: Array<{ key: PracticeGroupKey; title: string }> = [
  { key: 'basics', title: '基本功' },
  { key: 'input', title: '输入' },
  { key: 'output', title: '输出' },
];

export interface PracticeCardMeta {
  key:
    | 'paraphrase'
    | 'sentences100'
    | 'listening'
    | 'reading'
    | 'writing_task1'
    | 'writing_task2'
    | 'speaking';
  group: PracticeGroupKey;
  arenaModule: NonNullable<ArenaJumpModule>;
  practiceModule: Exclude<PracticeModuleId, 'fsrs'>;
  filterTag?: string;
  title: string;
  desc: string;
  unitSuffix: string;
  Icon: React.ComponentType<{ className?: string }>;
  accentClass: string;
}

export const PRACTICE_CATALOG: PracticeCardMeta[] = [
  {
    key: 'paraphrase',
    group: 'basics',
    arenaModule: 'paraphrase',
    practiceModule: 'paraphrase',
    title: '同义替换',
    desc: '攻克阅读与听力题干对原文的英英同义改写、词性转换与反义否定快反配对。',
    unitSuffix: '组',
    Icon: Zap,
    accentClass: 'bg-amber-500/12 text-amber-600 dark:text-amber-400',
  },
  {
    key: 'sentences100',
    group: 'basics',
    arenaModule: 'sentences100',
    practiceModule: 'sentences100',
    title: '长难句拆解',
    desc: '按从句深度递进剥离修饰枝叶，锁定主谓宾核心主干并完成双模回译。',
    unitSuffix: '句',
    Icon: Layers,
    accentClass: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400',
  },
  {
    key: 'listening',
    group: 'input',
    arenaModule: 'listening',
    practiceModule: 'listening',
    title: '听力精听与拼写',
    desc: '英 / 美口音合成语音，逐句精听 + 拼写，强化数字日期、单复数尾音与常考场景词。',
    unitSuffix: '题',
    Icon: Headphones,
    accentClass: 'bg-blue-600/10 text-blue-600 dark:text-blue-400',
  },
  {
    key: 'reading',
    group: 'input',
    arenaModule: 'reading',
    practiceModule: 'reading',
    title: '阅读证据定位',
    desc: '双栏仿真界面：必须先在原文划选证据句，再做 TRUE / FALSE / NOT GIVEN 极性判断。',
    unitSuffix: '篇',
    Icon: BookOpen,
    accentClass: 'bg-indigo-500/12 text-indigo-600 dark:text-indigo-400',
  },
  {
    key: 'writing_task1',
    group: 'output',
    arenaModule: 'writing_task1',
    practiceModule: 'writing',
    filterTag: 'task1',
    title: '小作文 Task 1',
    desc: '覆盖动态与静态图表，训练首段改写、总体趋势概括与极值倍数对比句型。',
    unitSuffix: '篇',
    Icon: PenTool,
    accentClass: 'bg-violet-500/12 text-violet-600 dark:text-violet-400',
  },
  {
    key: 'writing_task2',
    group: 'output',
    arenaModule: 'writing_task2',
    practiceModule: 'writing',
    filterTag: 'task2',
    title: '大作文 Task 2',
    desc: '双栏无拼写红线机考仿真，内置词数、词伙、逻辑连接词与句长方差本地自检。',
    unitSuffix: '篇',
    Icon: PenTool,
    accentClass: 'bg-fuchsia-500/12 text-fuchsia-600 dark:text-fuchsia-400',
  },
  {
    key: 'speaking',
    group: 'output',
    arenaModule: 'speaking',
    practiceModule: 'speaking',
    title: '口语',
    desc: '1 分钟关键词提纲、Part 2 藏稿独白与关联 Part 3 抽象追问连续录音回放。',
    unitSuffix: '套',
    Icon: Mic,
    accentClass: 'bg-rose-500/12 text-rose-600 dark:text-rose-400',
  },
];
