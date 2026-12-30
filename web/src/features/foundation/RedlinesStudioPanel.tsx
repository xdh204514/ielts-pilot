import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, PenLine, Stethoscope } from 'lucide-react';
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
      <div className="surface-card rounded-2xl p-8 text-center text-xs text-[var(--ink-muted)]">
        正在加载中式表达纠错诊所数据...
      </div>
    );
  }

  const masteredCount = cards.filter((c) => atomStatusMap.get(c.atomId)?.status === 'mastered').length;

  return (
    <div data-redlines-studio="true" className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
        {/* Left Directory (5 cols) */}
        <div className="md:col-span-5 surface-card rounded-2xl overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--border-hairline)] flex items-center justify-between text-xs">
            <span className="font-semibold text-[var(--ink-primary)]">
              常见中式表达红线（{cards.length} 组）
            </span>
            <span className="font-mono tabular-nums text-[var(--ink-muted)]">
              已完成 {masteredCount} / {cards.length}
            </span>
          </div>
          <div className="divide-y divide-[var(--border-hairline)]">
            {cards.map((c) => {
              const isSelected = activeCard?.atomId === c.atomId;
              const prog = atomStatusMap.get(c.atomId);
              return (
                <button
                  key={c.atomId}
                  type="button"
                  data-redline-item={c.atomId}
                  onClick={() => setSelectedAtomId(c.atomId)}
                  className={`min-h-[46px] w-full text-left px-4 py-3 space-y-1 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--brand-primary)] ${
                    isSelected
                      ? 'bg-[var(--brand-subtle)] border-l-2 border-[var(--brand-text)]'
                      : 'hover:bg-[var(--surface-inset)]/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-[15px] font-medium text-[var(--ink-primary)] line-clamp-1"
                      title={c.title}
                    >
                      {c.title}
                    </span>
                    {prog?.status === 'mastered' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--status-success)]/12 text-[var(--status-success)] font-medium text-xs shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        <span>已完成</span>
                      </span>
                    ) : prog?.status === 'exempt_by_cat' ? (
                      <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium text-xs shrink-0">
                        已达标
                      </span>
                    ) : null}
                  </div>
                  <p
                    className="text-xs text-[var(--ink-secondary)] line-clamp-2 leading-relaxed"
                    title={c.subtitle}
                  >
                    {c.subtitle}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Zero-Spoiler Clinic Launch Stage (7 cols) */}
        {activeCard && (
          <div className="md:col-span-7 surface-card rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium text-xs">
                <Stethoscope className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>5 分钟专项诊所 · 零剧透演练</span>
              </div>
              <h2 className="text-lg font-semibold text-[var(--ink-primary)]">
                {activeCard.title}
              </h2>
              <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                {activeCard.subtitle}
              </p>
            </div>

            <div className="border-t border-[var(--border-hairline)] pt-4 space-y-3">
              <div className="border-l-2 border-[var(--brand-text)] pl-4 space-y-1.5">
                <div className="text-xs font-medium text-[var(--ink-muted)]">
                  本组核心纠错要点
                </div>
                <p className="font-editorial-serif text-[16px] sm:text-[17px] leading-[1.7] text-[var(--ink-primary)]">
                  {activeCard.diagram.headline}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-[var(--ink-secondary)]">
                <span className="px-2 py-1 rounded-md bg-[var(--surface-inset)] font-mono">
                  Step 1 核心要点图解对比
                </span>
                <span className="px-2 py-1 rounded-md bg-[var(--surface-inset)] font-mono">
                  Step 2 {activeCard.questions.length} 道改错实测
                </span>
                <span className="px-2 py-1 rounded-md bg-[var(--surface-inset)] font-mono">
                  Step 3 沉淀 {activeCard.consolidationRules.length} 张巩固卡
                </span>
              </div>
            </div>

            <div className="border-t border-[var(--border-hairline)] pt-4 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[var(--ink-muted)]">
                练习题与解析在进入诊所作答后逐步揭晓，绝不提前剧透答案。
              </span>
              <button
                type="button"
                data-redline-launch-btn={activeCard.atomId}
                onClick={() => onOpenClinicAtom(activeCard.atomId)}
                className="min-h-[44px] px-5 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium inline-flex items-center gap-2 transition shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
              >
                <span>开始 5 分钟改错练习</span>
                <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>

      {onJumpToBuilder && (
        <div className="surface-card rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="text-sm font-semibold text-[var(--ink-primary)] inline-flex items-center gap-2">
              <PenLine className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0" aria-hidden="true" />
              <span>改错练顺手了？去「核心微造句」把中文意图亲手写成地道英文</span>
            </div>
            <div className="text-xs text-[var(--ink-secondary)]">
              纯本地实时核对动词与句型骨架，支持查看日常自然与正式书面双版参考并一键收入复习本。
            </div>
          </div>
          <button
            type="button"
            onClick={onJumpToBuilder}
            className="btn-editorial-secondary min-h-[40px] px-4 py-2 rounded-[10px] text-xs font-medium inline-flex items-center gap-1.5 shrink-0"
          >
            <span>去练核心微造句</span>
            <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
};
