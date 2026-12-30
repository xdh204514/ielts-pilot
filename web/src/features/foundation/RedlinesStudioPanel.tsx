import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import type { AtomProgressRecord, ClinicOutputCard } from '../../types/v8';

export interface RedlinesStudioPanelProps {
  cards: readonly ClinicOutputCard[];
  atomStatusMap: ReadonlyMap<string, AtomProgressRecord>;
  onOpenClinicAtom: (atomId: string) => void;
  onJumpToBuilder?: () => void;
}

/**
 * V8.4a Independent Focused Studio: Chinese-Output Redlines Clinic (`redlines`).
 * Left directory (5 cards) + Right focused launch stage (strictly zero quiz spoilers).
 */
export const RedlinesStudioPanel: React.FC<RedlinesStudioPanelProps> = ({
  cards,
  atomStatusMap,
  onOpenClinicAtom,
  onJumpToBuilder,
}) => {
  const [selectedAtomId, setSelectedAtomId] = useState<string>(cards[0]?.atomId || '');

  const activeCard = useMemo(
    () => cards.find((c) => c.atomId === selectedAtomId) || cards[0] || null,
    [cards, selectedAtomId]
  );

  if (cards.length === 0) {
    return (
      <div className="p-8 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-xs text-slate-500">
        正在加载中式表达纠错诊所数据...
      </div>
    );
  }

  const masteredCount = cards.filter((c) => atomStatusMap.get(c.atomId)?.status === 'mastered').length;

  return (
    <div data-redlines-studio="true" className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
        {/* Left Directory (5 cols) */}
        <div className="md:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
          <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
            <span className="font-extrabold text-slate-700 dark:text-slate-200">
              常见中式表达红线（{cards.length} 组）
            </span>
            <span className="font-mono text-slate-500">
              已完成 {masteredCount} / {cards.length}
            </span>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {cards.map((c) => {
              const isSelected = activeCard?.atomId === c.atomId;
              const prog = atomStatusMap.get(c.atomId);
              return (
                <button
                  key={c.atomId}
                  type="button"
                  data-redline-item={c.atomId}
                  onClick={() => setSelectedAtomId(c.atomId)}
                  className={`w-full text-left px-4 py-3 text-xs space-y-1 transition ${
                    isSelected
                      ? 'bg-amber-50/80 dark:bg-amber-950/30 border-l-4 border-amber-500'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-slate-900 dark:text-white line-clamp-1" title={c.title}>
                      {c.title}
                    </span>
                    {prog?.status === 'mastered' ? (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 font-bold text-[10px] shrink-0">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>已完成</span>
                      </span>
                    ) : prog?.status === 'exempt_by_cat' ? (
                      <span className="px-1.5 py-0.5 rounded-full bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 font-bold text-[10px] shrink-0">
                        已达标
                      </span>
                    ) : null}
                  </div>
                  <p className="text-[11px] text-slate-500 line-clamp-2" title={c.subtitle}>
                    {c.subtitle}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Zero-Spoiler Clinic Launch Stage (7 cols) */}
        {activeCard && (
          <div className="md:col-span-7 rounded-2xl border border-amber-500/30 bg-white dark:bg-slate-900 p-5 space-y-4 text-xs">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/12 text-amber-800 dark:text-amber-300 font-bold text-[11px]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>5 分钟专项诊所 · 零剧透演练</span>
              </div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                {activeCard.title}
              </h2>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                {activeCard.subtitle}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 space-y-2">
              <div className="font-extrabold text-slate-800 dark:text-slate-100">
                本组核心纠错要点
              </div>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                {activeCard.diagram.headline}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-slate-500 font-mono">
                <span>• Step 1：核心要点图解对比</span>
                <span>• Step 2：{activeCard.questions.length} 道改错实测</span>
                <span>• Step 3：沉淀 {activeCard.consolidationRules.length} 张复习本巩固卡</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <span className="text-[11px] text-slate-500">
                练习题与解析在进入诊所作答后逐步揭晓，绝不提前剧透答案。
              </span>
              <button
                type="button"
                data-redline-launch-btn={activeCard.atomId}
                onClick={() => onOpenClinicAtom(activeCard.atomId)}
                className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-extrabold inline-flex items-center gap-1.5 transition shrink-0"
              >
                <span>开始 5 分钟改错练习</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {onJumpToBuilder && (
        <div className="p-4 rounded-2xl border border-emerald-500/30 bg-emerald-50/60 dark:bg-emerald-950/20 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="space-y-0.5">
            <div className="font-extrabold text-emerald-900 dark:text-emerald-200">
              ✍️ 改错练顺手了？去「核心微造句」把中文意图亲手写成地道英文
            </div>
            <div className="text-slate-600 dark:text-slate-300">
              纯本地实时核对动词与句型骨架，支持查看日常自然与正式书面双版参考并一键收入复习本。
            </div>
          </div>
          <button
            type="button"
            onClick={onJumpToBuilder}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold inline-flex items-center gap-1 shrink-0 transition"
          >
            <span>去练核心微造句</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
