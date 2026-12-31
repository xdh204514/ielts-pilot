import React from 'react';
import {
  ArrowLeft,
  BookMarked,
  BookOpen,
  Headphones,
  Layers,
  PenLine,
} from 'lucide-react';
import {
  resolveFoundationStudioTarget,
  type FoundationCourseId,
  type FoundationStudioId,
  type PracticeOriginId,
} from '../../app/Router';

export const FOUNDATION_STUDIO_ICON_MAP: Record<
  FoundationStudioId,
  React.ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>
> = {
  vocab: BookOpen,
  sound_spelling: Headphones,
  grammar: Layers,
  sentences: PenLine,
  immersion: BookMarked,
};

export interface FoundationCourseMeta {
  id: FoundationStudioId;
  groupId: 'vocab_group' | 'sound_group' | 'grammar_group' | 'immersion_group';
  groupIndex: '01' | '02' | '03' | '04' | '05';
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

export const FOUNDATION_STUDIOS: readonly FoundationCourseMeta[] = [
  {
    id: 'vocab',
    groupId: 'vocab_group',
    groupIndex: '01',
    groupTitle: '词汇与词块',
    icon: 'book-open',
    title: '词汇与词块工坊',
    desc: '分级词梯快筛、单元词表抽屉勾选、语境词块、45 词根族与英英同义替换',
    tag: '4 合 1 词库',
    highlight: true,
  },
  {
    id: 'sound_spelling',
    groupId: 'sound_group',
    groupIndex: '02',
    groupTitle: '语音与拼写',
    icon: 'headphones',
    title: '语音与拼写工坊',
    desc: '三级语境易混音与音节重音规律、四阶真实语流连读弱读课与构词拼写派生课',
    tag: '听说拼写底座',
    highlight: true,
  },
  {
    id: 'grammar',
    groupId: 'grammar_group',
    groupIndex: '03',
    groupTitle: '句法与输出',
    icon: 'layers',
    title: '语法骨架与纠错工坊',
    desc: '四阶句法骨架与中式病句排雷体系课（错因精诊断 · 找错快改 · 综合迁移沉淀）',
    tag: '四阶语法闭环',
    highlight: true,
  },
  {
    id: 'sentences',
    groupId: 'grammar_group',
    groupIndex: '04',
    groupTitle: '句法与输出',
    icon: 'pen-line',
    title: '句子工坊',
    desc: '80 句汉译英主动微造句（输出与四六级翻译底座）+ 100 句长难句剥洋葱回译',
    tag: '输入转输出',
  },
  {
    id: 'immersion',
    groupId: 'immersion_group',
    groupIndex: '05',
    groupTitle: '真实语境输入',
    icon: 'book-marked',
    title: '分级精读与视听馆',
    desc: '多体裁分级专栏精读（含职场沟通与理解核验）、《走遍美国》剧场与 BYOC 语料工作台',
    tag: 'i+1 精读视听',
    highlight: true,
  },
] as const;

export const FOUNDATION_COURSE_GROUPS: readonly FoundationCourseGroupMeta[] = [
  {
    id: 'vocab_group',
    index: '01',
    title: '词汇与词块',
    subtitle: '通用英语分级词梯、语境词块、词根族与同义替换跨标尺 100% 共享',
    courses: [FOUNDATION_STUDIOS[0]],
  },
  {
    id: 'sound_group',
    index: '02',
    title: '语音与拼写',
    subtitle: '先打通真实语流辨音与重音，再掌握通用英文高频拼写规律',
    courses: [FOUNDATION_STUDIOS[1]],
  },
  {
    id: 'grammar_group',
    index: '03',
    title: '句法与句子输出',
    subtitle: '学透四阶句法骨架与中式病句排雷机制，无缝衔接 80 句主动造句与 100 句长难句拆解',
    courses: [FOUNDATION_STUDIOS[2], FOUNDATION_STUDIOS[3]],
  },
  {
    id: 'immersion_group',
    index: '04',
    title: '真实语境与视听',
    subtitle: '在多体裁分级专栏、《走遍美国》情景对话与个人导入文档中完成可理解输入闭环',
    courses: [FOUNDATION_STUDIOS[4]],
  },
];

export function findFoundationCourseMeta(
  courseId: FoundationCourseId
): FoundationCourseMeta | undefined {
  const direct = FOUNDATION_STUDIOS.find((s) => s.id === courseId);
  if (direct) return direct;
  const resolved = resolveFoundationStudioTarget({ segment: courseId });
  if (!resolved) return undefined;
  return FOUNDATION_STUDIOS.find((s) => s.id === resolved.studio);
}

export interface CourseStudioShellProps {
  courseId: FoundationCourseId;
  from?: PracticeOriginId;
  subTitle?: string;
  onBack: () => void;
  rightAction?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * V9 Unified Studio Shell:
 * Clean 1-row back header (`← 返回英语基础` or `← 返回今天`) above a distraction-free study area.
 */
export const CourseStudioShell: React.FC<CourseStudioShellProps> = ({
  courseId,
  from,
  subTitle,
  onBack,
  rightAction,
  children,
}) => {
  const meta = findFoundationCourseMeta(courseId);
  const resolvedId = meta?.id || courseId;
  const backLabel = from === 'today' ? '返回今天' : '返回英语基础';
  const groupTitle = meta?.groupTitle || '英语基础';
  const fullTitle = meta ? meta.title : '专注学习';
  const StudioIcon = meta ? FOUNDATION_STUDIO_ICON_MAP[meta.id] : null;

  return (
    <div data-course-studio-shell={resolvedId} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-[var(--border-hairline)]">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            data-studio-back-btn="true"
            onClick={onBack}
            className="press-soft min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] hover:border-[var(--border-strong)] text-[13px] font-medium text-[var(--ink-primary)] shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
          >
            <ArrowLeft className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            <span>{backLabel}</span>
          </button>
          <span className="text-xs text-[var(--ink-muted)] hidden sm:inline shrink-0">
            {groupTitle} /
          </span>
          {meta && (
            <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] text-xs font-medium font-mono tabular-nums hidden sm:inline-flex items-center shrink-0">
              {meta.groupIndex}
            </span>
          )}
          {StudioIcon && (
            <StudioIcon
              className="w-4 h-4 stroke-[1.75] text-[var(--ink-secondary)] shrink-0"
              aria-hidden="true"
            />
          )}
          <h1
            className="text-base sm:text-lg font-bold text-[var(--ink-primary)] truncate"
            title={fullTitle}
          >
            {fullTitle}
          </h1>
          {subTitle && (
            <>
              <span className="text-xs text-[var(--ink-muted)] shrink-0" aria-hidden="true">
                /
              </span>
              <span
                data-studio-subtitle="true"
                className="text-xs sm:text-sm font-medium text-[var(--ink-secondary)] truncate max-w-[200px] sm:max-w-[300px]"
                title={subTitle}
              >
                {subTitle}
              </span>
            </>
          )}
        </div>
        {rightAction && <div className="flex items-center gap-2 shrink-0">{rightAction}</div>}
      </div>

      <div>{children}</div>
    </div>
  );
};
