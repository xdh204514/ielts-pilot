import type React from 'react';
import {
  BookMarked,
  BookOpen,
  ClipboardCheck,
  Headphones,
  Layers,
  Mic,
  PenTool,
  Zap,
} from 'lucide-react';
import type { PracticeModuleId } from '../../app/Router';
import type { ArenaJumpModule } from '../../types/curriculum';

export interface CompanionBankCounts {
  listening: number;
  readingVocab: number;
  collocation: number;
  lexicalTotal: number;
  reading: number;
  writing: number;
  speaking: number;
}

export interface CompanionBankMeta {
  key: string;
  group: 'foundation' | 'arena';
  arenaModules: Array<NonNullable<ArenaJumpModule>>;
  title: string;
  stageTag: string;
  desc: string;
  formatCount: (counts?: CompanionBankCounts) => string;
  Icon: React.ComponentType<{ className?: string }>;
  accentClass: string;
  action:
    | { kind: 'catalog' }
    | { kind: 'cambridge' }
    | { kind: 'practice'; mod: PracticeModuleId; filterTag?: string };
}

export const COMPANION_BANK_CATALOG: CompanionBankMeta[] = [
  {
    key: 'catalog',
    group: 'foundation',
    arenaModules: ['fsrs_review'],
    title: '分级核心词库与词伙总表',
    stageTag: '配套第 1 · 3 · 5 阶词汇底盘',
    desc: '汇总听力必拼词、阅读核心认知词与写作高分词伙。主线课随堂词会自动入库，也可按单元自选加入 FSRS 记忆计划。',
    formatCount: (c) => (c ? `共 ${c.lexicalTotal} 词/词伙` : '词库就绪'),
    Icon: BookMarked,
    accentClass: 'bg-blue-600/10 text-blue-600 dark:text-blue-400',
    action: { kind: 'catalog' },
  },
  {
    key: 'paraphrase',
    group: 'foundation',
    arenaModules: ['paraphrase'],
    title: '同义替换快反库',
    stageTag: '配套第 1 · 3 · 4 阶同义定位',
    desc: '集中攻克阅读与听力题干对原文的英英同义改写、词性转换与反义否定，建立考场快速定位条件反射。',
    formatCount: () => '12 单元同义对',
    Icon: Zap,
    accentClass: 'bg-amber-500/12 text-amber-600 dark:text-amber-400',
    action: { kind: 'practice', mod: 'paraphrase' },
  },
  {
    key: 'sentences100',
    group: 'foundation',
    arenaModules: ['sentences100'],
    title: '百句学术长难句拆解',
    stageTag: '配套第 1 · 2 阶句法筑基',
    desc: '按从句深度递进拆解定语从句、名词性从句、让步转折与分词浓缩句，锁定主谓宾骨架并完成双模回译。',
    formatCount: () => '100 句逐句精拆',
    Icon: Layers,
    accentClass: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400',
    action: { kind: 'practice', mod: 'sentences100' },
  },
  {
    key: 'listening',
    group: 'arena',
    arenaModules: ['listening'],
    title: '听力语境精听与拼写舱',
    stageTag: '配套第 1 · 2 · 4 阶听力课',
    desc: '真人英/澳双口音微语境盲打，强化数字日期、单复数尾音、双写辅音与十大常考生活学术场景词。',
    formatCount: (c) => (c ? `${c.listening} 条微语境` : '双口音题库'),
    Icon: Headphones,
    accentClass: 'bg-blue-600/10 text-blue-600 dark:text-blue-400',
    action: { kind: 'practice', mod: 'listening' },
  },
  {
    key: 'reading',
    group: 'arena',
    arenaModules: ['reading'],
    title: '阅读证据句定位与真伪判断',
    stageTag: '配套第 3 · 6 阶阅读课',
    desc: '双栏机考仿真界面：必须先在原文划选证据句，再做 TRUE / FALSE / NOT GIVEN 零脑补极性判断。',
    formatCount: (c) => (c ? `${c.reading} 篇精读靶场` : '双栏靶场'),
    Icon: BookOpen,
    accentClass: 'bg-indigo-500/12 text-indigo-600 dark:text-indigo-400',
    action: { kind: 'practice', mod: 'reading' },
  },
  {
    key: 'writing_task1',
    group: 'arena',
    arenaModules: ['writing_task1'],
    title: '小作文图表写作台 (Task 1)',
    stageTag: '配套第 5 阶图表写作课',
    desc: '覆盖动态折线/柱图与静态表格/饼图，练透首段改写、Overall 总体趋势与极值倍数对比句型。',
    formatCount: () => '20 分钟机考仿真',
    Icon: PenTool,
    accentClass: 'bg-violet-500/12 text-violet-600 dark:text-violet-400',
    action: { kind: 'practice', mod: 'writing', filterTag: 'task1' },
  },
  {
    key: 'writing_task2',
    group: 'arena',
    arenaModules: ['writing_task2'],
    title: '大作文论证写作台 (Task 2)',
    stageTag: '配套第 5 · 6 阶论证写作课',
    desc: '无拼写红线机考双栏写作台，内置词数、因果词伙、逻辑连接词与句长方差本地自检及四维批改诊断。',
    formatCount: (c) => (c ? `大小作文共 ${c.writing} 套` : '40 分钟机考仿真'),
    Icon: PenTool,
    accentClass: 'bg-fuchsia-500/12 text-fuchsia-600 dark:text-fuchsia-400',
    action: { kind: 'practice', mod: 'writing', filterTag: 'task2' },
  },
  {
    key: 'speaking',
    group: 'arena',
    arenaModules: ['speaking'],
    title: '口语串题独白与即兴追问室',
    stageTag: '配套第 6 阶口语课',
    desc: '1 分钟关键词白板 ➔ Part 2 强制藏稿 2 分钟录音 ➔ 关联 Part 3 抽象追问连考，支持历史录音并排对比。',
    formatCount: (c) => (c ? `${c.speaking} 套串题题卡` : '三段连考录音'),
    Icon: Mic,
    accentClass: 'bg-rose-500/12 text-rose-600 dark:text-rose-400',
    action: { kind: 'practice', mod: 'speaking' },
  },
  {
    key: 'cambridge',
    group: 'arena',
    arenaModules: ['cambridge'],
    title: '线下全真套题模考错题回流台',
    stageTag: '配套第 6 阶毕业模考冲刺',
    desc: '做完线下限时整套真题后，用 3 分钟登记错因标签与生词，自动汇入错题本并动态调整次日排课权重。',
    formatCount: () => '模考复盘登记',
    Icon: ClipboardCheck,
    accentClass: 'bg-teal-500/12 text-teal-600 dark:text-teal-400',
    action: { kind: 'cambridge' },
  },
];
