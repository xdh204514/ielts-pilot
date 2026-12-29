import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import { playKeyClick } from '../engine/soundEffects';

interface AntiCheatKeyboardProps {
  onChar: (ch: string) => void;
  onBackspace: () => void;
  onSubmit: () => void;
  onReplayAudio: () => void;
  submitLabel?: string;
  initialSplit?: boolean;
}

const ALPHA_ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
];

const NUM_ROWS = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  ['-', "'", '/', ':', '%', '£', '$', '.', ',', '?'],
];

export const AntiCheatKeyboard: React.FC<AntiCheatKeyboardProps> = memo(
  ({ onChar, onBackspace, onSubmit, onReplayAudio, submitLabel = '⏎ 确认', initialSplit = false }) => {
    const [shift, setShift] = useState(false);
    const [numLayer, setNumLayer] = useState(false);
    const [splitMode, setSplitMode] = useState(initialSplit);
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
      playKeyClick();
      onBackspace();
      holdTimeoutRef.current = window.setTimeout(() => {
        repeatIntervalRef.current = window.setInterval(() => {
          onBackspace();
        }, 65);
      }, 340);
    };

    const handleKeyTap = (e: React.PointerEvent, rawKey: string) => {
      e.preventDefault();
      playKeyClick();
      const out = shift ? rawKey.toUpperCase() : rawKey;
      onChar(out);
      if (shift) setShift(false);
    };

    return (
      <div
        data-no-lookup="true"
        className="no-touch-callout rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100/95 dark:bg-slate-900/95 p-2.5 sm:p-3.5 space-y-2 shadow-inner"
      >
        <div className="flex items-center justify-between px-1 text-[11px] text-slate-500 dark:text-slate-400">
          <span>纯净拼写键盘 · 无候选词干扰</span>
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              setSplitMode((s) => !s);
            }}
            className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 border border-slate-300/80 dark:border-slate-700 font-medium"
          >
            {splitMode ? '👐 双手分体布局' : '⌨️ 标准居中布局'}
          </button>
        </div>

        {!numLayer
          ? ALPHA_ROWS.map((row, rIdx) => {
              const mid = Math.ceil(row.length / 2);
              const leftKeys = row.slice(0, mid);
              const rightKeys = row.slice(mid);

              if (splitMode) {
                return (
                  <div key={rIdx} className="flex items-center justify-between gap-6 sm:gap-12">
                    <div className="flex flex-1 gap-1 sm:gap-1.5 justify-end">
                      {rIdx === 2 && (
                        <button
                          type="button"
                          onPointerDown={(e) => {
                            e.preventDefault();
                            setShift((s) => !s);
                          }}
                          className={`px-3 py-3 rounded-xl border text-xs font-bold ${
                            shift
                              ? 'bg-blue-600 text-white border-blue-600'
                              : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700'
                          }`}
                        >
                          ⇧
                        </button>
                      )}
                      {leftKeys.map((k) => (
                        <button
                          key={k}
                          type="button"
                          onPointerDown={(e) => handleKeyTap(e, k)}
                          className="flex-1 max-w-[54px] min-h-[44px] py-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-300/80 dark:border-slate-700 active:scale-95 active:bg-blue-600 active:text-white text-sm sm:text-base font-mono font-bold transition-transform"
                        >
                          {shift ? k.toUpperCase() : k}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-1 gap-1 sm:gap-1.5 justify-start">
                      {rightKeys.map((k) => (
                        <button
                          key={k}
                          type="button"
                          onPointerDown={(e) => handleKeyTap(e, k)}
                          className="flex-1 max-w-[54px] min-h-[44px] py-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-300/80 dark:border-slate-700 active:scale-95 active:bg-blue-600 active:text-white text-sm sm:text-base font-mono font-bold transition-transform"
                        >
                          {shift ? k.toUpperCase() : k}
                        </button>
                      ))}
                      {rIdx === 2 && (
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
                  </div>
                );
              }

              return (
                <div key={rIdx} className="flex justify-center gap-1 sm:gap-1.5">
                  {rIdx === 2 && (
                    <button
                      type="button"
                      onPointerDown={(e) => {
                        e.preventDefault();
                        setShift((s) => !s);
                      }}
                      className={`px-2.5 sm:px-3.5 py-3 rounded-xl border text-xs font-bold ${
                        shift
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700'
                      }`}
                    >
                      ⇧
                    </button>
                  )}
                  {row.map((k) => (
                    <button
                      key={k}
                      type="button"
                      onPointerDown={(e) => handleKeyTap(e, k)}
                      className="flex-1 max-w-[56px] min-h-[44px] py-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-300/80 dark:border-slate-700 active:scale-95 active:bg-blue-600 active:text-white text-sm sm:text-base font-mono font-bold transition-transform"
                    >
                      {shift ? k.toUpperCase() : k}
                    </button>
                  ))}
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
              );
            })
          : NUM_ROWS.map((row, rIdx) => (
              <div key={rIdx} className="flex justify-center gap-1.5">
                {row.map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    data-anticheat-key={ch}
                    onPointerDown={(e) => {
                      e.preventDefault();
                      playKeyClick();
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

        <div className="flex items-center justify-between gap-1.5 pt-0.5">
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              playKeyClick();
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
              playKeyClick();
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
              playKeyClick();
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
              playKeyClick();
              onChar(' ');
            }}
            className="flex-1 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 active:bg-blue-600 active:text-white text-xs font-semibold"
          >
            空格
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
