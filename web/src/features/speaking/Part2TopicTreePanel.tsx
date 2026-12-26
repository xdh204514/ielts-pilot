import React, { useMemo, useState } from 'react';
import { GitBranch, Mic, Zap } from 'lucide-react';
import { formatUnifiedTopicLabel } from '../../engine/semanticTokens';
import type { SpeakingItem, SpeakingTakeRecord } from '../../types/pack';

export type Part2MotherBranchId = 'person' | 'place' | 'object' | 'event';

export interface Part2MotherBranch {
  id: Part2MotherBranchId;
  label: string;
  subtitle: string;
  badgeCls: string;
  topics: SpeakingItem[];
  totalLinkedThemes: number;
}

const BRANCH_SPECS: ReadonlyArray<{
  id: Part2MotherBranchId;
  label: string;
  subtitle: string;
  badgeCls: string;
}> = [
  {
    id: 'person',
    label: '👤 人物母题（Person）',
    subtitle: '把 1 个立体人物故事串通「榜样 / 邻居 / 跨代交流 / 技能导师」多张题卡',
    badgeCls: 'bg-blue-600/10 text-blue-700 dark:text-blue-300 border-blue-500/30',
  },
  {
    id: 'place',
    label: '🏛️ 地点母题（Place）',
    subtitle: '用 1 处熟悉空间的感官细节复用至「静谧场所 / 城市建筑 / 生态公园 / 社区空间」',
    badgeCls: 'bg-emerald-600/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  },
  {
    id: 'object',
    label: '📦 物品母题（Object）',
    subtitle: '以 1 件高情感/实用物品串起「旧物 / 科技产品 / 书籍影视 / 礼物收藏」',
    badgeCls: 'bg-amber-500/12 text-amber-800 dark:text-amber-300 border-amber-500/30',
  },
  {
    id: 'event',
    label: '🧭 事件与经历母题（Event & Experience）',
    subtitle: '打磨 1 条清晰“起因→转折→收获”故事线，串通「挑战 / 改变习惯 / 独自出行 / 团队协作」',
    badgeCls: 'bg-violet-600/10 text-violet-700 dark:text-violet-300 border-violet-500/30',
  },
];

/**
 * Pure helper classifying all Part 2+3 speaking topics into the 4 canonical Mother Trees
 * (Person / Place / Object / Event & Experience).
 */
export function groupPart2TopicsByMotherTree(
  allTopics: readonly SpeakingItem[]
): Part2MotherBranch[] {
  const buckets: Record<Part2MotherBranchId, SpeakingItem[]> = {
    person: [],
    place: [],
    object: [],
    event: [],
  };

  for (const item of allTopics) {
    if (item.part === 'part1') continue;
    const cat = (item.category || '').toLowerCase();
    if (cat === 'person') buckets.person.push(item);
    else if (cat === 'place') buckets.place.push(item);
    else if (cat === 'object') buckets.object.push(item);
    else buckets.event.push(item); // 'event', 'experience', or other Part 2 story cards
  }

  return BRANCH_SPECS.map((spec) => {
    const topics = buckets[spec.id];
    const totalLinkedThemes = topics.reduce((sum, t) => sum + (t.linkedThemes?.length || 0), 0);
    return {
      ...spec,
      topics,
      totalLinkedThemes,
    };
  });
}

interface Part2TopicTreePanelProps {
  topics: SpeakingItem[];
  takes: SpeakingTakeRecord[];
  onSelectTopicForStudio: (topicId: string) => void;
  onLaunchFluency432: (topicId: string) => void;
}

export const Part2TopicTreePanel: React.FC<Part2TopicTreePanelProps> = ({
  topics,
  takes,
  onSelectTopicForStudio,
  onLaunchFluency432,
}) => {
  const [activeBranch, setActiveBranch] = useState<'all' | Part2MotherBranchId>('all');

  const branches = useMemo(() => groupPart2TopicsByMotherTree(topics), [topics]);
  const takesByTopic = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of takes) {
      map.set(t.topicId, (map.get(t.topicId) || 0) + 1);
    }
    return map;
  }, [takes]);

  const visibleBranches =
    activeBranch === 'all' ? branches : branches.filter((b) => b.id === activeBranch);
  const totalPart2 = branches.reduce((s, b) => s + b.topics.length, 0);
  const totalRadiated = branches.reduce((s, b) => s + b.totalLinkedThemes, 0);

  return (
    <div data-part2-mother-tree="true" className="space-y-4 text-xs">
      <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-sm sm:text-base font-extrabold flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-blue-600" />
              <span>Part 2 四大母题串题树（一材多用 · 告别死背 50 篇稿）</span>
            </div>
            <p className="text-slate-500 mt-0.5">
              现有 {totalPart2} 张核心母题卡可辐射串联 {totalRadiated} 个常见考场变体；先把每枝母题用 4-3-2 提速练熟，考场灵活换壳即可。
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setActiveBranch('all')}
              className={`px-3 py-1.5 rounded-xl font-bold ${
                activeBranch === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              全部四大母题 ({totalPart2})
            </button>
            {branches.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setActiveBranch(b.id)}
                className={`px-3 py-1.5 rounded-xl font-bold ${
                  activeBranch === b.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {b.label.split('（')[0]} ({b.topics.length})
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {visibleBranches.map((branch) => (
          <div
            key={branch.id}
            className="p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
              <div>
                <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {branch.label}
                </div>
                <div className="text-slate-500 text-[11px] mt-0.5">{branch.subtitle}</div>
              </div>
              <span className={`px-2.5 py-1 rounded-full border font-mono font-bold text-[11px] ${branch.badgeCls}`}>
                {branch.topics.length} 母题 → 辐射 {branch.totalLinkedThemes} 变体
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {branch.topics.map((topic) => {
                const takeCount = takesByTopic.get(topic.itemId) || 0;
                return (
                  <div
                    key={topic.itemId}
                    className="p-3.5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/60 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="font-extrabold text-slate-900 dark:text-white leading-snug">
                          {topic.title}
                        </div>
                        {topic.topicTag && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold shrink-0">
                            {formatUnifiedTopicLabel(topic.topicTag)}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-300 font-serif">
                        {topic.cueCard}
                      </div>
                      <div className="space-y-1">
                        <div className="text-[10px] font-bold text-slate-400">可一材多用串联分支：</div>
                        <div className="flex flex-wrap gap-1">
                          {topic.linkedThemes.map((th) => (
                            <span
                              key={th}
                              className="px-2 py-0.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-700 dark:text-slate-200"
                            >
                              ↳ {th}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-800/70">
                      <span className="font-mono text-[11px] text-slate-400">
                        {takeCount > 0 ? `已录 ${takeCount} 段` : '尚未录音'}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onSelectTopicForStudio(topic.itemId)}
                          className="px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-blue-500 font-bold inline-flex items-center gap-1"
                        >
                          <Mic className="w-3 h-3" />
                          <span>连考录音</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onLaunchFluency432(topic.itemId)}
                          className="px-2.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold inline-flex items-center gap-1"
                        >
                          <Zap className="w-3 h-3" />
                          <span>4-3-2 提速</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
