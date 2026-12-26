/**
 * V8.0 Unified 4-Color Semantic Coding & TopicTag Registry (§4.1 D)
 *
 * Fixed 4-color visual semantics across Vocabulary Ladder, Clinic, Reading & FSRS Deck:
 *   1. core_word        — 核心词 (Blue)
 *   2. collocation      — 固定搭配 (Emerald)
 *   3. sentence_pattern — 实用句型 (Amber)
 *   4. syntax_breakdown — 长难句拆解 (Indigo/Violet)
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
    badgeCls: 'bg-blue-600/12 text-blue-700 dark:text-blue-300 border-blue-500/30',
    borderCls: 'border-blue-500/35',
    surfaceCls: 'bg-blue-50/60 dark:bg-blue-950/20',
    dotCls: 'bg-blue-600 dark:bg-blue-400',
  },
  collocation: {
    id: 'collocation',
    label: '固定搭配',
    badgeCls: 'bg-emerald-600/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
    borderCls: 'border-emerald-500/35',
    surfaceCls: 'bg-emerald-50/60 dark:bg-emerald-950/20',
    dotCls: 'bg-emerald-600 dark:bg-emerald-400',
  },
  sentence_pattern: {
    id: 'sentence_pattern',
    label: '实用句型',
    badgeCls: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/35',
    borderCls: 'border-amber-500/35',
    surfaceCls: 'bg-amber-50/60 dark:bg-amber-950/20',
    dotCls: 'bg-amber-500 dark:bg-amber-400',
  },
  syntax_breakdown: {
    id: 'syntax_breakdown',
    label: '长难句拆解',
    badgeCls: 'bg-indigo-600/12 text-indigo-700 dark:text-indigo-300 border-indigo-500/30',
    borderCls: 'border-indigo-500/35',
    surfaceCls: 'bg-indigo-50/60 dark:bg-indigo-950/20',
    dotCls: 'bg-indigo-600 dark:bg-indigo-400',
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
