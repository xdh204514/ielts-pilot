import React from 'react';
import { ArrowLeft } from 'lucide-react';
import type { FoundationCourseId, PracticeOriginId } from '../../app/Router';

export interface FoundationCourseMeta {
  id: FoundationCourseId;
  groupId: 'vocab_group' | 'sound_group' | 'grammar_group' | 'immersion_group';
  groupIndex: '01' | '02' | '03' | '04';
  groupTitle: string;
  icon: string;
  title: string;
  desc: string;
  tag: string;
  highlight?: boolean;
}

export interface FoundationCourseGroupMeta {
  id: 'vocab_group' | 'sound_group' | 'grammar_group' | 'immersion_group';
  index: '01' | '02' | '03' | '04';
  title: string;
  subtitle: string;
  courses: FoundationCourseMeta[];
}

export const FOUNDATION_COURSE_GROUPS: readonly FoundationCourseGroupMeta[] = [
  {
    id: 'vocab_group',
    index: '01',
    title: '词汇与词块',
    subtitle: '先认词、串词根，再把高频短语搭配与同义替换用顺手',
    courses: [
      {
        id: 'vocab_ladder',
        groupId: 'vocab_group',
        groupIndex: '01',
        groupTitle: '词汇与词块',
        icon: '📚',
        title: '分级词表与筛词',
        desc: '三档阶梯词表，先快筛熟词再把生词加入复习本',
        tag: '日常基础',
      },
      {
        id: 'roots_workshop',
        groupId: 'vocab_group',
        groupIndex: '01',
        groupTitle: '词汇与词块',
        icon: '🌱',
        title: '词根词缀工坊',
        desc: '按词根与前后缀成族理解与记忆高频衍生词',
        tag: '构词法',
      },
      {
        id: 'collocations',
        groupId: 'vocab_group',
        groupIndex: '01',
        groupTitle: '词汇与词块',
        icon: '🧩',
        title: '短语搭配与同义替换',
        desc: '高频主题动宾搭配与英英同义替换辨析，按主题筛选收录',
        tag: '地道表达',
        highlight: true,
      },
    ],
  },
  {
    id: 'sound_group',
    index: '02',
    title: '语音与拼写',
    subtitle: '先打通听得清与读得准，再掌握通用英文拼写规律',
    courses: [
      {
        id: 'phonetics',
        groupId: 'sound_group',
        groupIndex: '02',
        groupTitle: '语音与拼写',
        icon: '🎧',
        title: '语音与真实语流',
        desc: '易混音辨听、音节重音规律与真实语流连读弱读微课',
        tag: '听说地基',
        highlight: true,
      },
      {
        id: 'spelling',
        groupId: 'sound_group',
        groupIndex: '02',
        groupTitle: '语音与拼写',
        icon: '✏️',
        title: '高频拼写规律',
        desc: '名词复数变形、双写辅音规则与不发音字母/后缀规律',
        tag: '通用拼写',
      },
    ],
  },
  {
    id: 'grammar_group',
    index: '03',
    title: '语法与表达输出',
    subtitle: '每门课独立专注——学懂骨架、改掉中式坑、主动造句与拆长句',
    courses: [
      {
        id: 'spine',
        groupId: 'grammar_group',
        groupIndex: '03',
        groupTitle: '语法与表达输出',
        icon: '🧱',
        title: '语法骨架微课',
        desc: '从五大基本句型到介词括号、三大时态、从句与分词浓缩体系课',
        tag: '核心主课',
        highlight: true,
      },
      {
        id: 'redlines',
        groupId: 'grammar_group',
        groupIndex: '03',
        groupTitle: '语法与表达输出',
        icon: '🩺',
        title: '中式表达纠错',
        desc: '高频母语负迁移语法诊所（时态主被动 / 双动词 / 冠词 / 句界 / 逻辑）',
        tag: '5 分钟诊所',
      },
      {
        id: 'builder',
        groupId: 'grammar_group',
        groupIndex: '03',
        groupTitle: '语法与表达输出',
        icon: '✍️',
        title: '核心微造句',
        desc: '看中文语境主动写出完整英文句，对照骨架与双版参考打磨输出',
        tag: '主动输出',
      },
      {
        id: 's100',
        groupId: 'grammar_group',
        groupIndex: '03',
        groupTitle: '语法与表达输出',
        icon: '🦴',
        title: '100 句长难句拆解',
        desc: '一键高亮主干剥离修饰挂件 + 遮住原句汉译英回译训练',
        tag: '联动骨架课',
      },
    ],
  },
  {
    id: 'immersion_group',
    index: '04',
    title: '真实语境输入',
    subtitle: '把学过的词块和句型放进真实对话与文章里听懂、读顺',
    courses: [
      {
        id: 'fausa',
        groupId: 'immersion_group',
        groupIndex: '04',
        groupTitle: '真实语境输入',
        icon: '🎬',
        title: '《走遍美国》情景对话',
        desc: '全 26 集经典生活美剧对话，点词即查即收并留存真实台词出处',
        tag: '情景精听',
      },
      {
        id: 'byoc',
        groupId: 'immersion_group',
        groupIndex: '04',
        groupTitle: '真实语境输入',
        icon: '📖',
        title: '精读库与自由导入',
        desc: '16 篇分级精听精读短文，支持粘贴文章或挂载本地音视频与字幕',
        tag: 'i+1 精读',
        highlight: true,
      },
      {
        id: 'vault',
        groupId: 'immersion_group',
        groupIndex: '04',
        groupTitle: '真实语境输入',
        icon: '🔖',
        title: '个人英文书签',
        desc: '管理你的播客、新闻与英文精读常驻网址，一键跳转不迷路',
        tag: '拓展书签',
      },
    ],
  },
];

export function findFoundationCourseMeta(courseId: FoundationCourseId): FoundationCourseMeta | undefined {
  for (const g of FOUNDATION_COURSE_GROUPS) {
    const found = g.courses.find((c) => c.id === courseId);
    if (found) return found;
  }
  return undefined;
}

export interface CourseStudioShellProps {
  courseId: FoundationCourseId;
  from?: PracticeOriginId;
  onBack: () => void;
  rightAction?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * V8.4a Focused Course Studio Wrapper:
 * Strictly 1 clean header row (`← 返回英语基础` or `← 返回今天` + breadcrumb + title)
 * above a full-width distraction-free study area. Zero nested tab stacks.
 */
export const CourseStudioShell: React.FC<CourseStudioShellProps> = ({
  courseId,
  from,
  onBack,
  rightAction,
  children,
}) => {
  const meta = findFoundationCourseMeta(courseId);
  const backLabel = from === 'today' ? '返回今天' : '返回英语基础';
  const groupTitle = meta?.groupTitle || '英语基础';
  const fullTitle = meta ? `${meta.icon} ${meta.title}` : '专注学习';

  return (
    <div data-course-studio-shell={courseId} className="space-y-5 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            data-studio-back-btn="true"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-blue-500 text-xs font-extrabold text-slate-700 dark:text-slate-200 shrink-0 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{backLabel}</span>
          </button>
          <span className="text-xs text-slate-400 hidden sm:inline shrink-0">{groupTitle} /</span>
          <h1
            className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white truncate"
            title={fullTitle}
          >
            {fullTitle}
          </h1>
        </div>
        {rightAction && <div className="flex items-center gap-2 shrink-0">{rightAction}</div>}
      </div>

      <div>{children}</div>
    </div>
  );
};
