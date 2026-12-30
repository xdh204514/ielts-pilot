import React, { useMemo } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { navigateHash } from '../../app/Router';
import { IELTS_ONLY_SPELLING_ATOMS } from '../../engine/localPlannerL0';
import type { AtomProgressRecord, ClinicSpellingUnit } from '../../types/v8';

export interface SpellingStudioPanelProps {
  units: readonly ClinicSpellingUnit[];
  atomStatusMap: ReadonlyMap<string, AtomProgressRecord>;
  pureEnglishMode?: boolean;
  onOpenClinicAtom: (atomId: string) => void;
}

/**
 * V9 L2 General English Spelling Patterns Panel (`SoundSpellingStudioView` Tab 3):
 * - Renders ONLY the 3 universal English spelling pattern units (`spell_plurals`, `spell_double_consonant`, `spell_silent_suffixes`).
 * - The 3 IELTS Section 1 format units (`spell_letters_postcodes`, `spell_dates_days`, `spell_numbers_currency`)
 *   are permanently sunk into `L3-IELTS` Listening (`BenchmarkArenaHub`).
 */
export const SpellingStudioPanel: React.FC<SpellingStudioPanelProps> = ({
  units,
  atomStatusMap,
  pureEnglishMode = false,
  onOpenClinicAtom,
}) => {
  const generalUnits = useMemo(
    () => units.filter((u) => !IELTS_ONLY_SPELLING_ATOMS.has(u.atomId)),
    [units]
  );

  const renderUnitCard = (u: ClinicSpellingUnit) => {
    const prog = atomStatusMap.get(u.atomId);
    return (
      <div
        key={u.atomId}
        data-spelling-unit-card={u.atomId}
        className="p-5 rounded-2xl surface-card flex flex-col justify-between gap-4"
      >
        <div className="space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-[15px] leading-snug text-[var(--ink-primary)]">
              {u.title}
            </h3>
            {prog?.status === 'exempt_by_cat' && (
              <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium text-xs shrink-0">
                测试已达标（可重练）
              </span>
            )}
            {prog?.status === 'mastered' && (
              <span className="px-2 py-0.5 rounded-md bg-[var(--status-success)]/10 text-[var(--status-success)] font-medium text-xs inline-flex items-center gap-1 shrink-0">
                <Check className="w-3 h-3 stroke-[1.75]" aria-hidden="true" />
                <span>已完成</span>
              </span>
            )}
          </div>
          <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">{u.subtitle}</p>
        </div>
        <div className="flex items-center justify-between gap-2 pt-3 border-t border-[var(--border-hairline)]">
          <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] font-mono tabular-nums text-xs font-medium text-[var(--ink-secondary)]">
            关联 {u.itemCount} 个高频词汇
          </span>
          <button
            type="button"
            onClick={() => onOpenClinicAtom(u.atomId)}
            className="min-h-[40px] px-3.5 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 active:scale-[0.99] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)]"
          >
            <span>开始 5 分钟练习</span>
            <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div data-spelling-studio="true" className="space-y-4">
      <div className="space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[var(--ink-secondary)]">
          <span>
            聚焦通用英文高频拼写规律（{generalUnits.length} 组：名词复数变形、双写辅音规则、不发音字母与后缀规律），含规则图解、听写演练与要点卡沉淀。
          </span>
          {!pureEnglishMode && (
            <button
              type="button"
              data-spelling-go-ielts-s1="true"
              onClick={() => navigateHash('#/benchmark/ielts/listening')}
              className="text-xs font-medium text-[var(--brand-text)] hover:underline inline-flex items-center gap-1 shrink-0"
            >
              <span>雅思听力 S1 填表格式专项已归入雅思实战</span>
              <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {generalUnits.map(renderUnitCard)}
        </div>
      </div>
    </div>
  );
};
