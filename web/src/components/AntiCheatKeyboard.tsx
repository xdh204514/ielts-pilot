import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import { ArrowBigUp, Columns2, CornerDownLeft, Delete, Keyboard, Volume2 } from 'lucide-react';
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
  ({ onChar, onBackspace, onSubmit, onReplayAudio, submitLabel = '确认', initialSplit = false }) => {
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

    const keyBaseCls =
      'bg-[var(--surface-card)] border border-[var(--border-strong)] rounded-[10px] text-[var(--ink-primary)] min-h-[44px] font-medium active:bg-[var(--surface-inset)] active:scale-[0.98] transition';

    return (
      <div
        data-no-lookup="true"
        className="no-touch-callout rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-inset)] p-3 sm:p-3.5 space-y-2"
      >
        <div className="flex items-center justify-between px-1 text-xs text-[var(--ink-muted)]">
          <span>纯净拼写键盘 · 无候选词干扰</span>
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              setSplitMode((s) => !s);
            }}
            className="min-h-[32px] px-2.5 py-1 rounded-md bg-[var(--surface-card)] border border-[var(--border-strong)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] inline-flex items-center gap-1.5 transition"
          >
            {splitMode ? (
              <>
                <Columns2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>双手分体布局</span>
              </>
            ) : (
              <>
                <Keyboard className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>标准居中布局</span>
              </>
            )}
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
                          aria-label="切换大写"
                          title="切换大写"
                          onPointerDown={(e) => {
                            e.preventDefault();
                            setShift((s) => !s);
                          }}
                          className={`min-h-[44px] px-3 rounded-[10px] border text-xs font-medium inline-flex items-center justify-center transition ${
                            shift
                              ? 'bg-[var(--brand-primary)] text-white border-[var(--brand-primary)]'
                              : 'bg-[var(--surface-card)] border-[var(--border-strong)] text-[var(--ink-primary)] active:bg-[var(--surface-inset)]'
                          }`}
                        >
                          <ArrowBigUp className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                        </button>
                      )}
                      {leftKeys.map((k) => (
                        <button
                          key={k}
                          type="button"
                          onPointerDown={(e) => handleKeyTap(e, k)}
                          className={`flex-1 max-w-[54px] py-2.5 text-sm sm:text-base font-mono ${keyBaseCls}`}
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
                          className={`flex-1 max-w-[54px] py-2.5 text-sm sm:text-base font-mono ${keyBaseCls}`}
                        >
                          {shift ? k.toUpperCase() : k}
                        </button>
                      ))}
                      {rIdx === 2 && (
                        <button
                          type="button"
                          aria-label="退格删除"
                          title="退格删除"
                          onPointerDown={startBackspaceHold}
                          onPointerUp={stopBackspaceHold}
                          onPointerLeave={stopBackspaceHold}
                          onPointerCancel={stopBackspaceHold}
                          className={`px-3.5 py-2.5 inline-flex items-center justify-center ${keyBaseCls}`}
                        >
                          <Delete className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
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
                      aria-label="切换大写"
                      title="切换大写"
                      onPointerDown={(e) => {
                        e.preventDefault();
                        setShift((s) => !s);
                      }}
                      className={`min-h-[44px] px-3 sm:px-3.5 rounded-[10px] border text-xs font-medium inline-flex items-center justify-center transition ${
                        shift
                          ? 'bg-[var(--brand-primary)] text-white border-[var(--brand-primary)]'
                          : 'bg-[var(--surface-card)] border-[var(--border-strong)] text-[var(--ink-primary)] active:bg-[var(--surface-inset)]'
                      }`}
                    >
                      <ArrowBigUp className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                    </button>
                  )}
                  {row.map((k) => (
                    <button
                      key={k}
                      type="button"
                      onPointerDown={(e) => handleKeyTap(e, k)}
                      className={`flex-1 max-w-[56px] py-2.5 text-sm sm:text-base font-mono ${keyBaseCls}`}
                    >
                      {shift ? k.toUpperCase() : k}
                    </button>
                  ))}
                  {rIdx === 2 && (
                    <button
                      type="button"
                      aria-label="退格删除"
                      title="退格删除"
                      onPointerDown={startBackspaceHold}
                      onPointerUp={stopBackspaceHold}
                      onPointerLeave={stopBackspaceHold}
                      onPointerCancel={stopBackspaceHold}
                      className={`px-3 sm:px-4 py-2.5 inline-flex items-center justify-center ${keyBaseCls}`}
                    >
                      <Delete className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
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
                    className={`flex-1 max-w-[56px] py-2.5 text-sm sm:text-base font-mono ${keyBaseCls}`}
                  >
                    {ch}
                  </button>
                ))}
                {rIdx === 1 && (
                  <button
                    type="button"
                    aria-label="退格删除"
                    title="退格删除"
                    onPointerDown={startBackspaceHold}
                    onPointerUp={stopBackspaceHold}
                    onPointerLeave={stopBackspaceHold}
                    onPointerCancel={stopBackspaceHold}
                    className={`px-3.5 py-2.5 inline-flex items-center justify-center ${keyBaseCls}`}
                  >
                    <Delete className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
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
            className={`px-3 py-2 text-xs ${keyBaseCls}`}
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
            className={`px-3 py-2 text-xs font-mono ${keyBaseCls}`}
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
            className={`px-3 py-2 text-xs font-mono ${keyBaseCls}`}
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
            className={`flex-1 py-2 text-xs ${keyBaseCls}`}
          >
            空格
          </button>
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              onReplayAudio();
            }}
            className={`px-3 py-2 text-xs inline-flex items-center justify-center gap-1.5 ${keyBaseCls}`}
          >
            <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            <span>重听</span>
          </button>
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              onSubmit();
            }}
            className="min-h-[44px] px-4 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-1.5 transition"
          >
            <CornerDownLeft className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            <span>{submitLabel}</span>
          </button>
        </div>
      </div>
    );
  }
);
