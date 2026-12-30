import React, { useMemo, useState } from 'react';
import { Compass, GitBranch, MapPin, Mic, Package, User, Zap } from 'lucide-react';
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
    label: '人物母题（Person）',
    subtitle: '把 1 个立体人物故事串通「榜样 / 邻居 / 跨代交流 / 技能导师」多张题卡',
    badgeCls: 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] border-[var(--border-hairline)]',
  },
  {
    id: 'place',
    label: '地点母题（Place）',
    subtitle: '用 1 处熟悉空间的感官细节复用至「静谧场所 / 城市建筑 / 生态公园 / 社区空间」',
    badgeCls: 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] border-[var(--border-hairline)]',
  },
  {
    id: 'object',
    label: '物品母题（Object）',
    subtitle: '以 1 件高情感/实用物品串起「旧物 / 科技产品 / 书籍影视 / 礼物收藏」',
    badgeCls: 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] border-[var(--border-hairline)]',
  },
  {
    id: 'event',
    label: '事件与经历母题（Event & Experience）',
    subtitle: '打磨 1 条清晰“起因 - 转折 - 收获”故事线，串通「挑战 / 改变习惯 / 独自出行 / 团队协作」',
    badgeCls: 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] border-[var(--border-hairline)]',
  },
];

function renderBranchIcon(id: Part2MotherBranchId): React.ReactNode {
  const cls = 'w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0';
  switch (id) {
    case 'person':
      return <User className={cls} aria-hidden="true" />;
    case 'place':
      return <MapPin className={cls} aria-hidden="true" />;
    case 'object':
      return <Package className={cls} aria-hidden="true" />;
    case 'event':
      return <Compass className={cls} aria-hidden="true" />;
  }
}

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
    <div data-part2-mother-tree="true" className="space-y-4 text-xs sm:text-sm">
      <div className="surface-card rounded-2xl p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="text-[15px] sm:text-base font-semibold text-[var(--ink-primary)] flex items-center gap-2">
              <GitBranch className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0" aria-hidden="true" />
              <span>Part 2 四大母题串题树</span>
            </div>
            <p className="text-xs text-[var(--ink-secondary)]">
              现有 {totalPart2} 张核心母题卡可辐射串联 {totalRadiated} 个常见考场变体；先把每枝母题用 4-3-2 提速练熟，考场灵活换壳即可。
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setActiveBranch('all')}
              className={`min-h-[38px] px-3 py-1.5 rounded-[10px] text-xs font-medium transition ${
                activeBranch === 'all'
                  ? 'bg-[var(--brand-primary)] text-white'
                  : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              全部四大母题 ({totalPart2})
            </button>
            {branches.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setActiveBranch(b.id)}
                className={`min-h-[38px] px-3 py-1.5 rounded-[10px] text-xs font-medium transition ${
                  activeBranch === b.id
                    ? 'bg-[var(--brand-primary)] text-white'
                    : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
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
            className="surface-card rounded-2xl p-5 sm:p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
              <div className="space-y-0.5">
                <div className="text-[15px] font-semibold text-[var(--ink-primary)] flex items-center gap-2">
                  {renderBranchIcon(branch.id)}
                  <span>{branch.label}</span>
                </div>
                <div className="text-xs text-[var(--ink-secondary)]">{branch.subtitle}</div>
              </div>
              <span
                className={`px-2.5 py-1 rounded-md border font-mono tabular-nums font-medium text-xs ${branch.badgeCls}`}
              >
                {branch.topics.length} 母题 · 辐射 {branch.totalLinkedThemes} 变体
              </span>
            </div>

            <div className="divide-y divide-[var(--border-hairline)]">
              {branch.topics.map((topic) => {
                const takeCount = takesByTopic.get(topic.itemId) || 0;
                return (
                  <div
                    key={topic.itemId}
                    className="py-4 first:pt-1 last:pb-0 flex flex-col justify-between gap-3.5"
                  >
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="text-[15px] font-semibold text-[var(--ink-primary)] leading-snug">
                          {topic.title}
                        </div>
                        {topic.topicTag && (
                          <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] text-xs font-medium shrink-0">
                            {formatUnifiedTopicLabel(topic.topicTag)}
                          </span>
                        )}
                      </div>
                      <div className="border-l-2 border-[var(--border-strong)] pl-3.5 font-editorial-serif text-[16px] leading-[1.68] text-[var(--ink-secondary)]">
                        {topic.cueCard}
                      </div>
                      <div className="space-y-1.5">
                        <div className="text-xs font-medium text-[var(--ink-muted)]">
                          可一材多用串联分支：
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {topic.linkedThemes.map((th) => (
                            <span
                              key={th}
                              className="px-2.5 py-0.5 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]"
                            >
                              {th}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <span className="font-mono tabular-nums text-xs text-[var(--ink-muted)]">
                        {takeCount > 0 ? `已录 ${takeCount} 段` : '尚未录音'}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectTopicForStudio(topic.itemId)}
                          className="btn-editorial-secondary min-h-[40px] px-3.5 py-1.5 text-xs inline-flex items-center gap-1.5"
                        >
                          <Mic className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                          <span>连考录音</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onLaunchFluency432(topic.itemId)}
                          className="min-h-[40px] px-4 py-1.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs font-medium inline-flex items-center gap-1.5 transition"
                        >
                          <Zap className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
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
