import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, SearchCheck } from 'lucide-react';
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
    <div
      className={
        compact
          ? 'space-y-2.5 text-xs'
          : 'pt-3 border-t border-[var(--border-hairline)] space-y-2.5 text-xs'
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          disabled={busy || !text.trim()}
          onClick={() => void handleRun()}
          className="min-h-[38px] px-3.5 py-1.5 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] font-medium inline-flex items-center gap-1.5 disabled:opacity-45 transition"
        >
          <SearchCheck className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-secondary)]" aria-hidden="true" />
          <span>
            {busy
              ? '正在加载离线语法引擎（首次约 19 MB）...'
              : buttonLabel ||
                (isHarperLoaded()
                  ? '运行本地语法提示 (Harper)'
                  : '开启本地语法提示（首次加载约 19 MB 离线词典）')}
          </span>
        </button>
        <span className="text-xs text-[var(--ink-muted)]">
          离线本地检查（Harper Apache-2.0）· 仅标出拼写与基础语法提示，不打分
        </span>
      </div>

      {errorMsg && (
        <div className="border-l-2 border-[var(--status-warning)] pl-3 py-0.5 text-xs text-[var(--status-warning)] flex items-start gap-1.5 leading-relaxed">
          <AlertTriangle className="w-3.5 h-3.5 stroke-[1.75] shrink-0 mt-0.5" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      {checkedOnce && !errorMsg && hints.length === 0 && (
        <div className="border-l-2 border-[var(--status-success)] pl-3 py-0.5 text-xs font-medium text-[var(--status-success)] flex items-start gap-1.5 leading-relaxed">
          <CheckCircle2 className="w-3.5 h-3.5 stroke-[1.75] shrink-0 mt-0.5" aria-hidden="true" />
          <span>本地语法引擎未发现明显的拼写、单复数或冠词错误（复杂句意与论证仍需结合人工或 AI 复核）。</span>
        </div>
      )}

      {hints.length > 0 && (
        <div className="border-l-2 border-[var(--status-warning)] pl-3.5 py-0.5 space-y-2">
          <div className="font-medium text-[var(--ink-primary)] text-xs">
            发现 {hints.length} 处可检查的拼写与基础语法提示：
          </div>
          <ul className="divide-y divide-[var(--border-hairline)]">
            {hints.map((h) => (
              <li
                key={h.id}
                className="py-2 first:pt-0.5 last:pb-0.5 flex flex-wrap items-baseline gap-2"
              >
                <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-mono font-medium text-xs">
                  {h.kind}
                </span>
                <span className="font-editorial-serif text-[15.5px] font-medium text-[var(--status-danger)]">
                  “{h.spanText}”
                </span>
                <span className="text-xs text-[var(--ink-secondary)]">{h.message}</span>
                {h.suggestions.length > 0 && (
                  <span className="text-xs text-[var(--ink-muted)]">
                    建议：
                    <span className="font-editorial-serif text-[15.5px] font-medium text-[var(--status-success)] ml-1">
                      {h.suggestions.join(' / ')}
                    </span>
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
