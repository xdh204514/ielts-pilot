import React, { useState } from 'react';
import {
  checkEnglishWithHarper,
  isHarperLoaded,
  type HarperGrammarHint,
} from '../engine/harperBrowser';

interface LocalGrammarHintsPanelProps {
  text: string;
  compact?: boolean;
  buttonLabel?: string;
}

/**
 * Opt-in offline Harper WASM grammar & spelling hint panel (Apache-2.0).
 * Only surfaces actionable spelling / agreement / article hints — NEVER shows a grammar score.
 */
export const LocalGrammarHintsPanel: React.FC<LocalGrammarHintsPanelProps> = ({
  text,
  compact = false,
  buttonLabel,
}) => {
  const [busy, setBusy] = useState(false);
  const [checkedOnce, setCheckedOnce] = useState(false);
  const [hints, setHints] = useState<HarperGrammarHint[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleRun = async () => {
    if (!text.trim()) return;
    setBusy(true);
    setErrorMsg(null);
    const res = await checkEnglishWithHarper(text);
    setBusy(false);
    setCheckedOnce(true);
    if (!res.available) {
      setErrorMsg(res.errorMessage || '当前设备无法加载本地语法引擎，已自动降级为常规检查。');
      setHints([]);
    } else {
      setHints(res.hints);
    }
  };

  return (
    <div className={compact ? 'space-y-2 text-xs' : 'p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2 text-xs'}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          disabled={busy || !text.trim()}
          onClick={() => void handleRun()}
          className="px-3 py-1.5 rounded-lg border border-blue-500/40 bg-blue-500/10 text-blue-700 dark:text-blue-300 font-bold disabled:opacity-40"
        >
          {busy
            ? '正在加载离线语法引擎（首次约 19 MB）...'
            : buttonLabel || (isHarperLoaded() ? '🔍 运行本地语法提示 (Harper)' : '🔍 开启本地语法提示（首次加载约 19 MB 离线词典）')}
        </button>
        <span className="text-[11px] text-slate-500">
          离线本地检查（Harper Apache-2.0）· 仅标出拼写与基础语法提示，不打分
        </span>
      </div>

      {errorMsg && (
        <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-[11px]">
          ⚠️ {errorMsg}
        </div>
      )}

      {checkedOnce && !errorMsg && hints.length === 0 && (
        <div className="text-emerald-700 dark:text-emerald-300 font-semibold text-[11px]">
          ✓ 本地语法引擎未发现明显的拼写、单复数或冠词错误（注：复杂句意与论证仍需结合人工/AI 复核）。
        </div>
      )}

      {hints.length > 0 && (
        <div className="space-y-1.5">
          <div className="font-bold text-slate-700 dark:text-slate-200 text-[11px]">
            发现 {hints.length} 处可检查的拼写/基础语法提示：
          </div>
          <ul className="space-y-1">
            {hints.map((h) => (
              <li
                key={h.id}
                className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-baseline gap-1.5"
              >
                <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-800 dark:text-amber-300 font-mono font-bold text-[10px]">
                  {h.kind}
                </span>
                <span className="font-mono font-bold text-rose-600 dark:text-rose-400">“{h.spanText}”</span>
                <span className="text-slate-600 dark:text-slate-300">{h.message}</span>
                {h.suggestions.length > 0 && (
                  <span className="font-mono text-emerald-700 dark:text-emerald-300 font-bold">
                    建议：{h.suggestions.join(' / ')}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
