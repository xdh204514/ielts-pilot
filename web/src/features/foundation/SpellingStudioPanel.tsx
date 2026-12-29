import React, { useMemo } from 'react';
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
    <div data-spelling-studio="true" className="space-y-4">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            聚焦通用英文高频拼写规律（{generalUnits.length} 组：名词复数变形、双写辅音规则、不发音字母与后缀规律），每组含规则图解、听写演练与 FSRS 要点卡沉淀。
          </span>
          {!pureEnglishMode && (
            <button
              type="button"
              data-spelling-go-ielts-s1="true"
              onClick={() => navigateHash('#/benchmark/ielts/listening')}
              className="text-amber-700 dark:text-amber-300 font-bold hover:underline shrink-0"
            >
              雅思听力 S1 填表格式专项（邮编 / 日期 / 金额）已归入雅思实战 →
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {generalUnits.map(renderUnitCard)}
        </div>
      </div>
    </div>
  );
};
