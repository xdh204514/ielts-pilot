import React, { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Activity, ArrowRight, Clock } from 'lucide-react';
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
    <div className="space-y-6">
      <section
        data-reflow-diagnostics="true"
        className="surface-card rounded-2xl overflow-hidden text-xs"
      >
        <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-[15px] sm:text-base font-semibold text-[var(--ink-primary)] inline-flex items-center gap-2">
              <Activity
                className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0"
                aria-hidden="true"
              />
              <span>近期常错重点推荐</span>
            </h2>
            <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
              触发条件：7 天衰减权 ≥ 1.8 且跨 ≥ 2 天或 ≥ 2 题 · 每日最多推送 1 条 · 完成后或静音进入 7 天冷却 ·{' '}
              <strong className="font-medium text-[var(--ink-primary)]">
                Harper 写作语法提示绝不自动插队
              </strong>
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] font-mono text-xs font-medium text-[var(--ink-secondary)] tabular-nums shrink-0">
            待补漏 {activeSignals.filter((s) => s.eligibleForReflow).length} 项
          </span>
        </div>

        {activeSignals.length === 0 ? (
          <div className="px-5 py-6 text-sm text-[var(--ink-muted)]">
            近 14 天暂无高频重复出错项（偶尔错一次不会打扰你）。
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-hairline)]">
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
                  className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-[var(--ink-primary)]">
                        {title}
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)] shrink-0">
                        {sig.eligibleForReflow ? (
                          <>
                            <span
                              className="w-1.5 h-1.5 rounded-full bg-[var(--status-warning)] shrink-0"
                              aria-hidden="true"
                            />
                            <span className="text-[var(--ink-primary)]">建议重点复习</span>
                          </>
                        ) : sig.inCooldown ? (
                          <>
                            <Clock
                              className="w-3 h-3 stroke-[1.75] text-[var(--ink-muted)]"
                              aria-hidden="true"
                            />
                            <span className="text-[var(--ink-muted)]">冷却中 · 剩 {remainDays} 天</span>
                          </>
                        ) : (
                          <span>观察中（未达阈值）</span>
                        )}
                      </span>
                    </div>
                    <div className="text-xs text-[var(--ink-muted)] font-mono tabular-nums">
                      衰减权 {sig.decayedWeight.toFixed(2)} / 1.80 · 跨 {sig.distinctDays} 天 · 涉 {sig.distinctItems} 题 ·{' '}
                      {sig.targetRoute === 'paraphrase' ? '去向：同义替换库' : '去向：对应专项练习'}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleJumpSignal(sig)}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs font-medium inline-flex items-center gap-1.5 transition"
                    >
                      <span>
                        {sig.targetRoute === 'paraphrase' ? '前往同义替换库' : '打开对应专项练习'}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    </button>
                    {!sig.inCooldown && (
                      <button
                        type="button"
                        onClick={() => void handleMuteSignal(sig)}
                        className="min-h-[38px] px-3 py-1.5 rounded-[10px] bg-[var(--surface-card)] border border-[var(--border-strong)] hover:border-[var(--brand-text)] hover:bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)] transition"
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
      </section>

      <div className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-[15px] sm:text-base font-semibold text-[var(--ink-primary)]">
              错题记录
            </h2>
            <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
              系统会自动归纳近期反复出错的类型，帮你直达对应的专项练习或同义替换库。
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-[var(--ink-muted)]">
            近 100 条 · 共 {(mistakes || []).length} 条
          </span>
        </div>

        {(mistakes || []).length === 0 ? (
          <div className="surface-card rounded-2xl p-8 text-center text-sm text-[var(--ink-muted)]">
            目前暂无错题记录。做完听力听写、阅读练习或拼写专项后，错题会自动记到这里。
          </div>
        ) : (
          <div className="surface-card rounded-2xl divide-y divide-[var(--border-hairline)] overflow-hidden">
            {(mistakes || []).map((m) => {
              const hasCjkTarget = /[\u4e00-\u9fff]/.test(m.target);
              return (
                <div
                  key={m.eventId}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div className="space-y-1 min-w-0">
                    <div
                      className={`${
                        hasCjkTarget
                          ? 'text-sm sm:text-base font-semibold'
                          : 'font-editorial-serif text-lg font-semibold'
                      } text-[var(--ink-primary)] truncate`}
                      title={m.target}
                    >
                      {m.target}
                    </div>
                    <div className="text-xs text-[var(--status-danger)]">
                      作答：<span className="font-mono">{m.userInput || '(留空)'}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 sm:justify-end shrink-0">
                    {m.errorTags.map((t) => (
                      <span
                        key={t}
                        className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-mono text-xs"
                      >
                        {t}
                      </span>
                    ))}
                    <span className="text-xs font-mono tabular-nums text-[var(--ink-muted)]">
                      {m.dayKey} · {m.module}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
