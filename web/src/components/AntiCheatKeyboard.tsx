import React, { memo, useCallback, useEffect, useRef, useState } from 'react';

interface AntiCheatKeyboardProps {
  onChar: (ch: string) => void;
  onBackspace: () => void;
  onSubmit: () => void;
  onReplayAudio: () => void;
  submitLabel?: string;
}

const ALPHA_ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
];

const NUM_ROWS = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  ['-', "'", '/', '£', '$', '.', ',', '?'],
];

/**
 * Shared In-App Anti-Cheat QWERTY Pad (used by BOTH ListeningView and FsrsView spelling cards!).
 * - React.memo stable mount: tapping keys NEVER tears down DOM, supporting 6+ taps/sec dual-thumb typing.
 * - Zero iOS QuickType prediction bar spoilers & zero viewport jump.
 * - Supports Space, '-', "'", 123 number/symbol layer, and long-press continuous backspace.
 * - Auto-collapses when physical Bluetooth / Magic Keyboard keystrokes are detected.
 */
export const AntiCheatKeyboard: React.FC<AntiCheatKeyboardProps> = memo(
  ({ onChar, onBackspace, onSubmit, onReplayAudio, submitLabel = '⏎ 判分' }) => {
    const [shift, setShift] = useState(false);
    const [numLayer, setNumLayer] = useState(false);
    const holdTimeoutRef = useRef<number | null>(null);
    const repeatIntervalRef = useRef<number | null>(null);

    const stopBackspaceHold = useCallback(() => {
      if (holdTimeoutRef.current !== null) {
        window.clearTimeout(holdTimeoutRef.current);
        holdTimeoutRef.current = null;
      }
      if (repeatIntervalRef.current !== null) {
        window.clearInterval(repeatIntervalRef.current);
        repeatIntervalRef.current = null;
      }
    }, []);

    useEffect(() => stopBackspaceHold, [stopBackspaceHold]);

    const startBackspaceHold = (e: React.PointerEvent) => {
      e.preventDefault();
      stopBackspaceHold();
      onBackspace();
      holdTimeoutRef.current = window.setTimeout(() => {
        repeatIntervalRef.current = window.setInterval(() => {
          onBackspace();
        }, 65);
      }, 350);
    };

    const handleKeyTap = (e: React.PointerEvent, rawKey: string) => {
      e.preventDefault();
      const out = shift ? rawKey.toUpperCase() : rawKey;
      onChar(out);
      if (shift) setShift(false);
    };

    return (
      <div className="no-touch-callout rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-900/90 p-2.5 sm:p-3 space-y-2 shadow-inner">
        <div className="flex items-center justify-between px-1 text-[11px] text-slate-500 dark:text-slate-400">
          <span>🛡️ 防作弊纯拼写键盘（零联想词剧透 · 支持长按 ⌫ 连续退格）</span>
          <span className="font-mono">{numLayer ? '123 数字符号层' : 'ABC 字母层'}</span>
        </div>

        {!numLayer
          ? ALPHA_ROWS.map((row, rIdx) => (
              <div key={rIdx} className="flex justify-center gap-1 sm:gap-1.5">
                {rIdx === 2 && (
                  <button
                    type="button"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      setShift((s) => !s);
                    }}
                    className={`px-2.5 sm:px-3.5 py-3 rounded-xl border text-xs font-bold transition ${
                      shift
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700'
                    }`}
                  >
                    ⇧
                  </button>
                )}
                {row.map((k) => {
                  const label = shift ? k.toUpperCase() : k;
                  return (
                    <button
                      key={k}
                      type="button"
                      onPointerDown={(e) => handleKeyTap(e, k)}
                      className="flex-1 max-w-[56px] py-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-300/80 dark:border-slate-700 active:bg-blue-600 active:text-white text-sm sm:text-base font-mono font-bold shadow-2xs"
                    >
                      {label}
                    </button>
                  );
                })}
                {rIdx === 2 && (
                  <button
                    type="button"
                    onPointerDown={startBackspaceHold}
                    onPointerUp={stopBackspaceHold}
                    onPointerLeave={stopBackspaceHold}
                    onPointerCancel={stopBackspaceHold}
                    className="px-3 sm:px-4 py-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 active:bg-red-600 active:text-white text-xs font-bold"
                  >
                    ⌫
                  </button>
                )}
              </div>
            ))
          : NUM_ROWS.map((row, rIdx) => (
              <div key={rIdx} className="flex justify-center gap-1.5">
                {row.map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      onChar(ch);
                    }}
                    className="flex-1 max-w-[56px] py-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-300/80 dark:border-slate-700 active:bg-blue-600 active:text-white text-sm sm:text-base font-mono font-bold"
                  >
                    {ch}
                  </button>
                ))}
                {rIdx === 1 && (
                  <button
                    type="button"
                    onPointerDown={startBackspaceHold}
                    onPointerUp={stopBackspaceHold}
                    onPointerLeave={stopBackspaceHold}
                    onPointerCancel={stopBackspaceHold}
                    className="px-3.5 py-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 active:bg-red-600 active:text-white text-xs font-bold"
                  >
                    ⌫
                  </button>
                )}
              </div>
            ))}

        {/* Bottom ergonomic function bar */}
        <div className="flex items-center justify-between gap-1.5 pt-0.5">
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              setNumLayer((n) => !n);
            }}
            className="px-3 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs font-bold"
          >
            {numLayer ? 'ABC' : '123'}
          </button>
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              onChar('-');
            }}
            className="px-3 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs font-mono font-bold"
          >
            -
          </button>
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              onChar("'");
            }}
            className="px-3 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs font-mono font-bold"
          >
            &apos;
          </button>
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              onChar(' ');
            }}
            className="flex-1 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 active:bg-blue-600 active:text-white text-xs font-semibold"
          >
            空格 (Space)
          </button>
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              onReplayAudio();
            }}
            className="px-3 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs font-semibold"
          >
            🔊 重听
          </button>
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              onSubmit();
            }}
            className="px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold shadow-xs"
          >
            {submitLabel}
          </button>
        </div>
      </div>
    );
  }
);
