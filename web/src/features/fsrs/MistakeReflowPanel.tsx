import React, { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  computeRealtimeAtomWeakWeights,
  db,
  loadV8Manifest,
  PARAPHRASE_BANK_REFLOW_ATOM_ID,
  setAtomCooldown,
  type AtomWeakSignal,
} from '../../db/db';

export interface MistakeReflowPanelProps {
  onNotify: (msg: string) => void;
  onOpenClinicAtom?: (atomId: string) => void;
  onOpenParaphraseBank?: () => void;
  onPlanUpdated?: () => void;
}

export const MistakeReflowPanel: React.FC<MistakeReflowPanelProps> = ({
  onNotify,
  onOpenClinicAtom,
  onOpenParaphraseBank,
  onPlanUpdated,
}) => {
  const [atomTitles, setAtomTitles] = useState<Record<string, string>>({});
  const [reflowRefreshTick, setReflowRefreshTick] = useState(0);

  const mistakes = useLiveQuery(
    () =>
      db.mistakeLedger
        .orderBy('ts')
        .reverse()
        .filter((m) => !m.revokedAt)
        .limit(100)
        .toArray(),
    []
  );
  const weakSignals = useLiveQuery<AtomWeakSignal[]>(
    () => computeRealtimeAtomWeakWeights(),
    [mistakes?.length, reflowRefreshTick]
  );

  useEffect(() => {
    let alive = true;
    void loadV8Manifest()
      .then((m) => {
        if (!alive) return;
        const map: Record<string, string> = {};
        for (const entry of m.clinicAtomRegistry || []) {
          map[entry.atomId] = entry.title;
        }
        map[PARAPHRASE_BANK_REFLOW_ATOM_ID] = '336 组英英同义替换网（阅读/听力改写）';
        setAtomTitles(map);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const activeSignals = weakSignals || [];

  const handleMuteSignal = async (sig: AtomWeakSignal) => {
    await setAtomCooldown(sig.atomId, sig.targetRoute === 'paraphrase' ? 'vocab' : 'clinic', 7);
    setReflowRefreshTick((t) => t + 1);
    onPlanUpdated?.();
    onNotify('已暂停该项错题提醒 7 天');
  };

  const handleJumpSignal = (sig: AtomWeakSignal) => {
    if (sig.targetRoute === 'paraphrase') {
      onOpenParaphraseBank?.();
    } else {
      onOpenClinicAtom?.(sig.atomId);
    }
  };

  return (
    <div className="space-y-5">
      <div
        data-reflow-diagnostics="true"
        className="p-4 sm:p-5 rounded-2xl border border-amber-500/30 bg-amber-50/40 dark:bg-amber-950/15 space-y-3 text-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
              🩺 近期常错重点推荐（近 14 天统计）
            </h2>
            <p className="text-slate-600 dark:text-slate-300 mt-0.5">
              触发条件：7 天衰减权 ≥ 1.8 且跨 ≥ 2 天或 ≥ 2 题 · 每日最多推送 1 条 · 完成后或静音进入 7 天冷却 ·{' '}
              <strong>Harper 写作语法提示绝不自动插队</strong>
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-white dark:bg-slate-900 border border-amber-500/30 font-mono font-bold text-amber-800 dark:text-amber-300">
            待补漏 {activeSignals.filter((s) => s.eligibleForReflow).length} 项
          </span>
        </div>

        {activeSignals.length === 0 ? (
          <div className="p-3 rounded-xl bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 text-slate-500">
            近 14 天暂无高频重复出错项（偶尔错一次不会打扰你）。
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {activeSignals.map((sig) => {
              const remainDays =
                sig.inCooldown && sig.cooldownUntil
                  ? Math.max(1, Math.ceil((sig.cooldownUntil - Date.now()) / (24 * 3600 * 1000)))
                  : 0;
              const title =
                atomTitles[sig.atomId] ||
                (sig.targetRoute === 'paraphrase'
                  ? '336 组英英同义替换网（专治 synonym_paraphrase）'
                  : sig.atomId);
              return (
                <div
                  key={sig.atomId}
                  className={`p-3.5 rounded-xl border bg-white dark:bg-slate-900 flex flex-col justify-between gap-2.5 ${
                    sig.eligibleForReflow
                      ? 'border-amber-500/50'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-extrabold text-slate-900 dark:text-white">{title}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                          sig.eligibleForReflow
                            ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
                            : sig.inCooldown
                              ? 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                              : 'bg-blue-500/10 text-blue-700 dark:text-blue-300'
                        }`}
                      >
                        {sig.eligibleForReflow
                          ? '建议重点复习'
                          : sig.inCooldown
                            ? `冷却中 · 剩 ${remainDays} 天`
                            : '观察中（未达阈值）'}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 font-mono">
                      衰减权 {sig.decayedWeight.toFixed(2)} / 1.80 · 跨 {sig.distinctDays} 天 · 涉 {sig.distinctItems} 题 ·{' '}
                      {sig.targetRoute === 'paraphrase' ? '去向：同义替换库' : '去向：对应专项练习'}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleJumpSignal(sig)}
                      className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold"
                    >
                      {sig.targetRoute === 'paraphrase' ? '前往同义替换库 →' : '打开对应专项练习 →'}
                    </button>
                    {!sig.inCooldown && (
                      <button
                        type="button"
                        onClick={() => void handleMuteSignal(sig)}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-amber-500 font-semibold"
                      >
                        暂不需要（7天冷却）
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base sm:text-lg font-extrabold">错题记录（近 100 条）</h2>
          <p className="text-xs text-slate-500">
            系统会自动归纳近期反复出错的类型，帮你直达对应的专项练习或同义替换库。
          </p>
        </div>
        <span className="text-xs font-mono text-slate-500">共 {(mistakes || []).length} 条</span>
      </div>

      {(mistakes || []).length === 0 ? (
        <div className="p-8 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-xs sm:text-sm text-slate-500">
          目前暂无错题记录。做完听力听写、阅读练习或拼写专项后，错题会自动记到这里。
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {(mistakes || []).map((m) => (
            <div
              key={m.eventId}
              className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-1.5 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-bold text-slate-900 dark:text-white">{m.target}</span>
                <span className="text-[11px] text-slate-400">{m.dayKey} · {m.module}</span>
              </div>
              <div className="text-rose-600 dark:text-rose-400">
                作答：<span className="font-mono">{m.userInput || '(留空)'}</span>
              </div>
              {m.errorTags.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-0.5">
                  {m.errorTags.map((t) => (
                    <span
                      key={t}
                      className="px-2 py-0.5 rounded-full bg-amber-500/12 text-amber-800 dark:text-amber-300 font-mono text-[10px]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
