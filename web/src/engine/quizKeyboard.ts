/**
 * Shared desktop keyboard ergonomics guard for quiz / drill / card stages.
 * Strictly blocks shortcuts when typing in inputs/textareas/contenteditable,
 * when modifier keys or IME composition are active, or when any modal/lookup
 * overlay is open.
 */
export interface SafeQuizKeyOptions {
  /** When true, skips if focus is already on an interactive button/link/summary/tab so native Enter does not double-fire. */
  isEnterAction?: boolean;
  allowRepeat?: boolean;
}

const EDITABLE_SELECTOR =
  'input, textarea, select, audio, video, [contenteditable="true"], [contenteditable=""]';

const OVERLAY_SELECTOR =
  '[role="dialog"], [data-word-lookup-card="true"], [data-quick-cloud-auth-sheet="true"], [data-header-track-popover="true"], details.details-popover[open]';

const NATIVE_ENTER_TARGET_SELECTOR =
  'button:not(:disabled), a[href], summary, [role="tab"], [role="button"]';

export function isSafeQuizKeyEvent(
  e: KeyboardEvent,
  opts?: SafeQuizKeyOptions
): boolean {
  if (e.defaultPrevented || e.isComposing || e.metaKey || e.ctrlKey || e.altKey) {
    return false;
  }
  if (!opts?.allowRepeat && e.repeat) {
    return false;
  }

  const targetEl = e.target instanceof HTMLElement ? e.target : null;
  const activeEl =
    typeof document !== 'undefined' && document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;

  if (
    targetEl?.isContentEditable ||
    activeEl?.isContentEditable ||
    targetEl?.closest(EDITABLE_SELECTOR) ||
    activeEl?.closest(EDITABLE_SELECTOR)
  ) {
    return false;
  }

  if (typeof document !== 'undefined' && document.querySelector(OVERLAY_SELECTOR)) {
    return false;
  }

  if (opts?.isEnterAction) {
    if (
      targetEl?.closest(NATIVE_ENTER_TARGET_SELECTOR) ||
      activeEl?.closest(NATIVE_ENTER_TARGET_SELECTOR)
    ) {
      return false;
    }
  }

  return true;
}

/** Maps '1'..'9' or 'A'..'I' / 'a'..'i' to 0-based option index, or -1 if out of range. */
export function matchChoiceKeyIndex(key: string, maxOptions: number): number {
  if (maxOptions <= 0) return -1;
  if (/^[1-9]$/.test(key)) {
    const idx = Number(key) - 1;
    return idx < maxOptions ? idx : -1;
  }
  if (/^[a-i]$/i.test(key)) {
    const idx = key.toUpperCase().charCodeAt(0) - 65;
    return idx < maxOptions ? idx : -1;
  }
  return -1;
}
