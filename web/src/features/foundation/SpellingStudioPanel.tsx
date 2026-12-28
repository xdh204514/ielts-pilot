import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { IELTS_ONLY_SPELLING_ATOMS } from '../../engine/localPlannerL0';
import type { AtomProgressRecord, ClinicSpellingUnit } from '../../types/v8';

export interface SpellingStudioPanelProps {
  units: readonly ClinicSpellingUnit[];
  atomStatusMap: ReadonlyMap<string, AtomProgressRecord>;
  pureEnglishMode?: boolean;
  onOpenClinicAtom: (atomId: string) => void;
}

/**
 * V8.4a Independent Focused Studio: General High-Frequency Spelling Rules (`spelling`).
 * - Primary grid shows the 3 universal English spelling rule units.
 * - When `!pureEnglishMode`, provides a lightweight collapsed bottom shortcut to the 3 Section 1 format units.
 * - When `pureEnglishMode === true`, Section 1 exam units are completely hidden.
 */
export const SpellingStudioPanel: React.FC<SpellingStudioPanelProps> = ({
  units,
  atomStatusMap,
  pureEnglishMode = false,
  onOpenClinicAtom,
}) => {
  const [showSection1, setShowSection1] = useState(false);

  const { generalUnits, ieltsSection1Units } = useMemo(() => {
    const general: ClinicSpellingUnit[] = [];
    const examOnly: ClinicSpellingUnit[] = [];
    for (const u of units) {
      if (IELTS_ONLY_SPELLING_ATOMS.has(u.atomId)) examOnly.push(u);
      else general.push(u);
    }
    return { generalUnits: general, ieltsSection1Units: examOnly };
  }, [units]);

  const renderUnitCard = (u: ClinicSpellingUnit) => {
    const prog = atomStatusMap.get(u.atomId);
    return (
      <div
        key={u.atomId}
        data-spelling-unit-card={u.atomId}
        className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between gap-3 text-xs"
      >
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-extrabold text-sm text-slate-900 dark:text-white">
              {u.title}
            </span>
            {prog?.status === 'exempt_by_cat' && (
              <span className="px-2 py-0.5 rounded-full bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 font-bold text-[10px] shrink-0">
                测试已达标（可重练）
              </span>
            )}
            {prog?.status === 'mastered' && (
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 font-bold text-[10px] shrink-0">
                已完成
              </span>
            )}
          </div>
          <p className="text-slate-500 leading-relaxed">{u.subtitle}</p>
        </div>
        <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
          <span className="font-mono text-slate-400">关联 {u.itemCount} 个高频词汇</span>
          <button
            type="button"
            onClick={() => onOpenClinicAtom(u.atomId)}
            className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition"
          >
            开始 5 分钟练习 →
          </button>
        </div>
      </div>
    );
  };

  return (
    <div data-spelling-studio="true" className="space-y-5">
      <div className="space-y-3">
        <div className="text-xs text-slate-500">
          聚焦日常英文高频拼写规律（{generalUnits.length} 组通用拼写诊所）：每组包含要点速览、听写演练与规则巩固卡沉淀。
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {generalUnits.map(renderUnitCard)}
        </div>
      </div>

      {/* Lightweight collapsed shortcut for IELTS Section 1 format units (hidden in pureEnglishMode) */}
      {!pureEnglishMode && ieltsSection1Units.length > 0 && (
        <div
          data-spelling-section1-fold="true"
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 overflow-hidden text-xs"
        >
          <button
            type="button"
            data-spelling-section1-toggle="true"
            onClick={() => setShowSection1((v) => !v)}
            className="w-full px-4 py-3 flex items-center justify-between gap-2 font-bold text-slate-600 dark:text-slate-300 hover:text-blue-600 transition"
          >
            <span>
              雅思听力 Section 1 专练捷径（{ieltsSection1Units.length} 组：数字金额 / 日期星期 / 英式邮编）
            </span>
            {showSection1 ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
          </button>
          {showSection1 && (
            <div className="p-4 pt-1 grid grid-cols-1 md:grid-cols-3 gap-3 border-t border-slate-200/70 dark:border-slate-800">
              {ieltsSection1Units.map(renderUnitCard)}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
