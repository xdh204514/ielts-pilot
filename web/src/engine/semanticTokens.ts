/**
 * V9.4 Editorial Studio 6px Semantic Dot Law & TopicTag Registry (§1.4)
 *
 * Cards remain pure `--surface-card` with `--border-hairline` boundaries;
 * the 4 knowledge categories render via a crisp 6px semantic dot + neutral label:
 *   1. core_word        — 核心词 (Oxford Deep Ink)
 *   2. collocation      — 固定搭配 (Scholarly Teal)
 *   3. sentence_pattern — 实用句型 (Warm Ochre)
 *   4. syntax_breakdown — 长难句拆解 (Scholarly Indigo)
 */

export type SemanticCategory =
  | 'core_word'
  | 'collocation'
  | 'sentence_pattern'
  | 'syntax_breakdown';

export interface SemanticTokenSpec {
  id: SemanticCategory;
  label: string;
  badgeCls: string;
  borderCls: string;
  surfaceCls: string;
  dotCls: string;
}

export const SEMANTIC_TOKENS: Record<SemanticCategory, SemanticTokenSpec> = {
  core_word: {
    id: 'core_word',
    label: '核心词',
    badgeCls: 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] border-[var(--border-hairline)]',
    borderCls: 'border-[var(--border-hairline)]',
    surfaceCls: 'bg-[var(--surface-card)]',
    dotCls: 'bg-[#1E3A5F] dark:bg-[#93B4F8]',
  },
  collocation: {
    id: 'collocation',
    label: '固定搭配',
    badgeCls: 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] border-[var(--border-hairline)]',
    borderCls: 'border-[var(--border-hairline)]',
    surfaceCls: 'bg-[var(--surface-card)]',
    dotCls: 'bg-[#0F766E] dark:bg-[#2DD4BF]',
  },
  sentence_pattern: {
    id: 'sentence_pattern',
    label: '实用句型',
    badgeCls: 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] border-[var(--border-hairline)]',
    borderCls: 'border-[var(--border-hairline)]',
    surfaceCls: 'bg-[var(--surface-card)]',
    dotCls: 'bg-[#B45309] dark:bg-[#FBBF24]',
  },
  syntax_breakdown: {
    id: 'syntax_breakdown',
    label: '长难句拆解',
    badgeCls: 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] border-[var(--border-hairline)]',
    borderCls: 'border-[var(--border-hairline)]',
    surfaceCls: 'bg-[var(--surface-card)]',
    dotCls: 'bg-[#4338CA] dark:bg-[#A5B4FC]',
  },
};

export type UnifiedTopicTag =
  | 'environment'
  | 'education'
  | 'technology'
  | 'health'
  | 'work_economy'
  | 'city_housing'
  | 'transport_travel'
  | 'society_culture'
  | 'data_process';

export const UNIFIED_TOPIC_LABELS: Record<UnifiedTopicTag, string> = {
  environment: '环境与气候',
  education: '教育与校园',
  technology: '科技与媒体',
  health: '健康与生活',
  work_economy: '工作与经济',
  city_housing: '城市与住房',
  transport_travel: '交通与旅行',
  society_culture: '社会与文化',
  data_process: '图表与流程',
};

export const UNIFIED_TOPIC_LIST: readonly UnifiedTopicTag[] = [
  'environment',
  'education',
  'technology',
  'health',
  'work_economy',
  'city_housing',
  'transport_travel',
  'society_culture',
  'data_process',
];

export function formatUnifiedTopicLabel(tag?: string): string {
  if (!tag) return '综合话题';
  return UNIFIED_TOPIC_LABELS[tag as UnifiedTopicTag] || tag;
}

export type HighlightRole = 'subject' | 'verb' | 'object' | 'modifier' | 'signal';

/**
 * Editorial Studio restrained inline syntax/focus highlight tokens (`P1-11`).
 * Uses subtle hairline/underline accents and `--surface-inset` / `--brand-subtle` washes
 * with zero legacy `*-50` pastel card backgrounds.
 */
export const HIGHLIGHT_ROLE_CLS: Record<HighlightRole, string> = {
  subject:
    'bg-[var(--brand-subtle)] text-[var(--ink-primary)] border-b-2 border-[var(--brand-text)]',
  verb:
    'bg-[var(--status-success)]/12 text-[var(--ink-primary)] border-b-2 border-[var(--status-success)] font-medium',
  object:
    'bg-[var(--ai-accent)]/10 text-[var(--ink-primary)] border-b border-[var(--ai-accent)]',
  modifier:
    'bg-[var(--surface-inset)] text-[var(--ink-secondary)] border-b border-[var(--border-strong)]',
  signal:
    'bg-[var(--status-danger)]/10 text-[var(--ink-primary)] border-b-2 border-[var(--status-danger)] font-medium',
};
