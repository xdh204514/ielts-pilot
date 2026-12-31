import React, {
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  AlertTriangle,
  BookOpen,
  BookPlus,
  Check,
  ChevronDown,
  Copy,
  GitBranch,
  PenLine,
  Search,
  Sparkles,
  Turtle,
  Volume2,
  X,
} from 'lucide-react';
import { lazyWithRetry } from '../app/lazyWithRetry';
import {
  addOrGetFsrsCard,
  appendWordEncounter,
  db,
  inferBaseCefrFromLegacyProfile,
  nextMonotonicTimestamp,
} from '../db/db';
import { playPronunciation } from '../engine/audioEngine';
import { playSuccessDing } from '../engine/soundEffects';
import {
  extractSentenceContainingWord,
  inferLookupSourceLabelFromContext,
  isMisspellingLookupEntry,
  lookupEnglishWord,
  markWordLookupUsed,
  sanitizeLookupToken,
  subscribeGlobalWordLookup,
  type GlobalWordLookupPayload,
  type WordLookupResult,
} from '../engine/wordLookup';
import { shouldSkipMotion } from '../engine/springPhysics';
import { FLUID_EASE, sanitizeGhostNode } from './FluidMotion';
import type { BaseCefrLevel } from '../types/pack';

function readLiteHasLiveAiFallback(): boolean {
  if (typeof localStorage === 'undefined' || typeof localStorage.getItem !== 'function') {
    return false;
  }
  try {
    const rawAuth = localStorage.getItem('ielts_pilot_cloud_auth_v9');
    if (rawAuth) {
      const parsed = JSON.parse(rawAuth) as { token?: unknown };
      if (typeof parsed?.token === 'string' && parsed.token.trim().length > 0) {
        return true;
      }
    }
    const rawVault = localStorage.getItem('ielts_pilot_vault_v7');
    if (rawVault) {
      const parsed = JSON.parse(rawVault) as { encrypted?: unknown; apiKey?: unknown };
      if (
        !parsed?.encrypted &&
        typeof parsed?.apiKey === 'string' &&
        parsed.apiKey.trim().length > 0
      ) {
        return true;
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return false;
}

const QuickCloudAuthSheet = lazyWithRetry(() =>
  import('./QuickCloudAuthSheet').then((m) => ({
    default: m.QuickCloudAuthSheet,
  }))
);

interface WordContextAiData {
  pos: string;
  contextualZh: string;
  note: string;
}

type WordContextAiState =
  | { status: 'idle' }
  | { status: 'loading' }
  | {
      status: 'done';
      word: string;
      sentence: string;
      data: WordContextAiData;
    };

function formatContextAiBackNote(data: WordContextAiData): string {
  const pos = data.pos.trim();
  const contextualZh = data.contextualZh.trim();
  const note = data.note.trim();
  return `[本句语境] ${pos ? `${pos} ` : ''}${contextualZh}${note ? `（${note}）` : ''}`;
}

interface GlobalWordLookupLayerProps {
  accent?: 'en-GB' | 'en-US' | 'en-AU';
  baseCefr?: BaseCefrLevel;
  onNotify: (msg: string) => void;
  onCardEnrolled?: () => void;
}

function isInsideForbiddenLookupZone(node: Node | null): boolean {
  let el: HTMLElement | null =
    node instanceof HTMLElement ? node : node?.parentElement || null;
  while (el) {
    const tag = el.tagName.toUpperCase();
    if (tag === 'INPUT' || tag === 'TEXTAREA' || el.isContentEditable) return true;
    if (el.getAttribute('data-no-lookup') === 'true') return true;
    if (el.getAttribute('data-word-lookup-card') === 'true') return true;
    if (el.getAttribute('data-quick-cloud-auth-sheet') === 'true') return true;
    el = el.parentElement;
  }
  return false;
}

function isInsideForbiddenContextAiZone(node: Node | null): boolean {
  let el: HTMLElement | null =
    node instanceof HTMLElement ? node : node?.parentElement || null;
  while (el) {
    if (el.getAttribute('data-no-context-ai') === 'true') return true;
    el = el.parentElement;
  }
  return false;
}

function extractContextMetaFromNode(
  node: Node | null,
  word: string
): { contextSentence?: string; sourceLabel: string; forbidContextAi: boolean } {
  const el = node instanceof HTMLElement ? node : node?.parentElement || null;
  const sourceLabel = inferLookupSourceLabelFromContext(el);
  const forbidContextAi = isInsideForbiddenContextAiZone(node);
  const block = el?.closest('p, li, blockquote, td, article, section, [data-lookup-block="true"], div') as
    | HTMLElement
    | null;
  const rawText = block?.textContent || el?.textContent || '';
  const contextSentence = extractSentenceContainingWord(rawText, word);
  return { contextSentence, sourceLabel, forbidContextAi };
}

function extractWordAtPoint(clientX: number, clientY: number): {
  word: string;
  rect: DOMRect | null;
  contextSentence?: string;
  sourceLabel?: string;
  forbidContextAi?: boolean;
} | null {
  if (typeof document === 'undefined') return null;
  const hit = document.elementFromPoint(clientX, clientY) as HTMLElement | null;
  if (!hit || isInsideForbiddenLookupZone(hit)) return null;

  // 1. Direct LookupText or reading token element
  const explicitWord = hit.getAttribute('data-lookup-word');
  if (explicitWord) {
    const meta = extractContextMetaFromNode(hit, explicitWord);
    return { word: explicitWord, rect: hit.getBoundingClientRect(), ...meta };
  }
  if (hit.hasAttribute('data-read-token')) {
    const clean = sanitizeLookupToken(hit.textContent || '');
    if (clean) {
      const meta = extractContextMetaFromNode(hit, clean);
      return { word: clean, rect: hit.getBoundingClientRect(), ...meta };
    }
  }

  // 2. Caret word extraction from text node at (clientX, clientY)
  const docAny = document as Document & {
    caretRangeFromPoint?: (x: number, y: number) => Range | null;
    caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null;
  };
  let textNode: Node | null = null;
  let offset = 0;

  if (typeof docAny.caretRangeFromPoint === 'function') {
    const r = docAny.caretRangeFromPoint(clientX, clientY);
    if (r) {
      textNode = r.startContainer;
      offset = r.startOffset;
    }
  } else if (typeof docAny.caretPositionFromPoint === 'function') {
    const pos = docAny.caretPositionFromPoint(clientX, clientY);
    if (pos) {
      textNode = pos.offsetNode;
      offset = pos.offset;
    }
  }

  if (textNode && textNode.nodeType === Node.TEXT_NODE) {
    const txt = (textNode.textContent || '').replace(/·/g, '');
    let s = offset;
    let e = offset;
    while (s > 0 && /[A-Za-z'’-]/.test(txt[s - 1])) s--;
    while (e < txt.length && /[A-Za-z'’-]/.test(txt[e])) e++;
    const clean = sanitizeLookupToken(txt.slice(s, e));
    if (clean && clean.length >= 2) {
      const meta = extractContextMetaFromNode(textNode, clean);
      return { word: clean, rect: hit.getBoundingClientRect(), ...meta };
    }
  }

  return null;
}

export const GlobalWordLookupLayer: React.FC<GlobalWordLookupLayerProps> = ({
  accent = 'en-GB',
  baseCefr: baseCefrProp,
  onNotify,
  onCardEnrolled,
}) => {
  const [activeQuery, setActiveQuery] = useState<GlobalWordLookupPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<WordLookupResult | null>(null);
  const [playingSpeed, setPlayingSpeed] = useState<'normal' | 'slow' | 'example' | null>(null);
  const [selectionChip, setSelectionChip] = useState<{
    word: string;
    top: number;
    left: number;
    rect: DOMRect;
    contextSentence?: string;
    sourceLabel?: string;
    forbidContextAi?: boolean;
  } | null>(null);
  const [popoverPos, setPopoverPos] = useState<{
    top: number;
    left: number;
    maxHeight?: string;
    ox?: number;
    oy?: number;
  } | null>(null);
  const [passportRecordedCount, setPassportRecordedCount] = useState<number | null>(null);
  const [contextAiState, setContextAiState] = useState<WordContextAiState>({ status: 'idle' });
  const [quickAuthOpen, setQuickAuthOpen] = useState(false);
  const [quickAuthMounted, setQuickAuthMounted] = useState(false);
  const [hasLiveAi, setHasLiveAi] = useState<boolean>(() => readLiteHasLiveAiFallback());
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const [copiedWord, setCopiedWord] = useState<string | null>(null);
  const [justEnrolledWord, setJustEnrolledWord] = useState<string | null>(null);

  const cardRef = useRef<HTMLDivElement | null>(null);
  const cardOriginRef = useRef<string>('50% 50%');
  const triggerElRef = useRef<HTMLElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const activeQueryRef = useRef<GlobalWordLookupPayload | null>(null);
  const needsOpenAnimRef = useRef<boolean>(false);
  const longPressTimerRef = useRef<number | null>(null);
  const pressOriginRef = useRef<{ x: number; y: number } | null>(null);
  const lastRecordedKeyRef = useRef<string>('');
  const lookupReqIdRef = useRef<number>(0);
  const contextReqIdRef = useRef<number>(0);

  const profileRow = useLiveQuery(() => db.profile.get('singleton'), []);
  const resolvedBaseCefr: BaseCefrLevel =
    baseCefrProp || inferBaseCefrFromLegacyProfile(profileRow);

  activeQueryRef.current = activeQuery;
  useEffect(() => {
    if (quickAuthOpen) setQuickAuthMounted(true);
  }, [quickAuthOpen]);

  useEffect(
    () => () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    },
    []
  );

  useEffect(() => {
    if (activeQuery === null) return;
    setHasLiveAi(readLiteHasLiveAiFallback());
    let alive = true;
    let unsubCap: (() => void) | null = null;
    void import('../hooks/useAiCapabilityStatus')
      .then((mod) => {
        if (!alive) return;
        const sync = () => {
          if (alive) {
            setHasLiveAi(mod.getAiCapabilityStatusSnapshot().hasLiveAi);
          }
        };
        sync();
        unsubCap = mod.subscribeAiCapabilityChange(sync);
      })
      .catch(() => {});
    const onStorage = (ev: StorageEvent) => {
      if (
        !ev.key ||
        ev.key === 'ielts_pilot_cloud_auth_v9' ||
        ev.key === 'ielts_pilot_vault_v7' ||
        ev.key === 'ielts_ai_transport_pref_v9'
      ) {
        setHasLiveAi(readLiteHasLiveAiFallback());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => {
      alive = false;
      unsubCap?.();
      window.removeEventListener('storage', onStorage);
    };
  }, [activeQuery, quickAuthOpen]);

  const spawnClosingGhost = useCallback(() => {
    if (shouldSkipMotion() || typeof document === 'undefined' || !document.body) return;
    const live = cardRef.current;
    if (!live) return;
    const rect = live.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const ghost = live.cloneNode(true) as HTMLElement;
    sanitizeGhostNode(ghost);
    ghost.style.position = 'fixed';
    ghost.style.top = `${rect.top}px`;
    ghost.style.left = `${rect.left}px`;
    ghost.style.width = `${rect.width}px`;
    ghost.style.height = `${rect.height}px`;
    ghost.style.margin = '0';
    ghost.style.zIndex = '109';
    ghost.style.pointerEvents = 'none';
    ghost.style.transformOrigin =
      cardOriginRef.current || live.style.transformOrigin || '50% 50%';
    document.body.appendChild(ghost);
    if (typeof ghost.animate === 'function') {
      const anim = ghost.animate(
        [
          { opacity: 1, transform: 'scale(1)' },
          { opacity: 0, transform: 'scale(0.94)' },
        ],
        { duration: 145, easing: FLUID_EASE, fill: 'forwards' }
      );
      const cleanup = () => ghost.remove();
      anim.onfinish = cleanup;
      anim.oncancel = cleanup;
    } else {
      ghost.remove();
    }
  }, []);

  const closeLookupCard = useCallback(() => {
    if (activeQueryRef.current) {
      spawnClosingGhost();
    }
    contextReqIdRef.current += 1;
    setContextAiState({ status: 'idle' });
    setMobileExpanded(false);
    setCopiedWord(null);
    setJustEnrolledWord(null);
    setActiveQuery(null);
    const prevTrigger = triggerElRef.current;
    triggerElRef.current = null;
    if (
      prevTrigger &&
      prevTrigger.isConnected &&
      typeof prevTrigger.focus === 'function'
    ) {
      try {
        prevTrigger.focus({ preventScroll: true });
      } catch {
        prevTrigger.focus();
      }
    }
  }, [spawnClosingGhost]);

  const targetItemId = result ? `lookup_vocab:${result.headword}` : '';
  const existingCard = useLiveQuery(
    async () => {
      if (!result) return undefined;
      const byLookup = await db.fsrsCards
        .where('[cardType+itemId]')
        .equals(['vocab', targetItemId])
        .first();
      if (byLookup) return byLookup;
      const vocabCards = await db.fsrsCards.where('cardType').equals('vocab').toArray();
      const matchedVocab = vocabCards.find(
        (c) =>
          (c.snapshot.word || '').toLowerCase() === result.headword.toLowerCase() ||
          (c.snapshot.answers[0] || '').toLowerCase() === result.headword.toLowerCase()
      );
      if (matchedVocab) return matchedVocab;
      const spellCards = await db.fsrsCards.where('cardType').equals('spell').toArray();
      return spellCards.find(
        (c) =>
          (c.snapshot.word || '').toLowerCase() === result.headword.toLowerCase() ||
          (c.snapshot.answers[0] || '').toLowerCase() === result.headword.toLowerCase()
      );
    },
    [result?.headword]
  );

  // V8.2 Word Passport: auto-append real encounter context whenever lookup hits an existing FSRS card
  useEffect(() => {
    if (!existingCard || !activeQuery?.contextSentence || isMisspellingLookupEntry(result)) {
      setPassportRecordedCount(null);
      return;
    }
    const cleanSent = activeQuery.contextSentence.trim();
    if (!cleanSent) return;
    const dedupeKey = `${existingCard.cardId}::${cleanSent.toLowerCase()}`;
    if (lastRecordedKeyRef.current === dedupeKey) return;
    lastRecordedKeyRef.current = dedupeKey;

    let alive = true;
    void appendWordEncounter(existingCard.cardId, {
      sourceLabel: activeQuery.sourceLabel || inferLookupSourceLabelFromContext(null),
      sentence: cleanSent,
    })
      .then((updated) => {
        if (alive && updated) {
          setPassportRecordedCount((updated.snapshot.encounters || []).length);
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [existingCard?.cardId, activeQuery?.contextSentence, activeQuery?.sourceLabel]);

  useEffect(() => {
    contextReqIdRef.current += 1;
    setContextAiState({ status: 'idle' });
  }, [activeQuery?.word, activeQuery?.contextSentence, activeQuery?.forbidContextAi]);

  const openCardForWord = useCallback((payload: GlobalWordLookupPayload) => {
    if (
      !activeQueryRef.current &&
      typeof document !== 'undefined' &&
      document.activeElement instanceof HTMLElement &&
      document.activeElement !== document.body &&
      !document.activeElement.closest('[data-word-lookup-card="true"]')
    ) {
      triggerElRef.current = document.activeElement;
    }
    markWordLookupUsed();
    contextReqIdRef.current += 1;
    setContextAiState({ status: 'idle' });
    setSelectionChip(null);
    setPlayingSpeed(null);
    setPassportRecordedCount(null);
    setMobileExpanded(false);
    setCopiedWord(null);
    setJustEnrolledWord(null);
    needsOpenAnimRef.current = !activeQueryRef.current;
    setActiveQuery(payload);
    setLoading(true);
    if (
      typeof window !== 'undefined' &&
      window.innerWidth < 640 &&
      payload.anchorRect &&
      payload.anchorRect.bottom > window.innerHeight * 0.52
    ) {
      const delta = Math.round(payload.anchorRect.bottom - window.innerHeight * 0.44);
      if (delta > 8) {
        try {
          const mainEl = document.querySelector('main');
          const behavior = shouldSkipMotion() ? 'auto' : 'smooth';
          if (
            mainEl &&
            typeof mainEl.scrollBy === 'function' &&
            mainEl.scrollHeight > mainEl.clientHeight + 4
          ) {
            mainEl.scrollBy({ top: delta, behavior });
          } else if (typeof window.scrollBy === 'function') {
            window.scrollBy({ top: delta, behavior });
          }
        } catch {
          // Non-blocking viewport nudge
        }
      }
    }
    const reqId = ++lookupReqIdRef.current;
    void lookupEnglishWord(payload.word)
      .then((res) => {
        if (lookupReqIdRef.current === reqId) {
          setResult(res);
        }
      })
      .finally(() => {
        if (lookupReqIdRef.current === reqId) {
          setLoading(false);
        }
      });
  }, []);

  useEffect(() => subscribeGlobalWordLookup(openCardForWord), [openCardForWord]);

  // Global Double-Click (Desktop), Long-Press (Touch 460ms), and Text-Selection Chip
  useEffect(() => {
    const clearLongPress = () => {
      if (longPressTimerRef.current !== null) {
        window.clearTimeout(longPressTimerRef.current);
        longPressTimerRef.current = null;
      }
      pressOriginRef.current = null;
    };

    const onDblClick = (e: MouseEvent) => {
      if (isInsideForbiddenLookupZone(e.target as Node | null)) return;
      const sel = window.getSelection();
      const raw = sel?.toString().trim() || '';
      const clean = sanitizeLookupToken(raw.replace(/·/g, ''));
      if (clean && clean.length >= 2) {
        const range = sel && sel.rangeCount > 0 ? sel.getRangeAt(0) : null;
        const meta = extractContextMetaFromNode(e.target as Node | null, clean);
        const forbidContextAi =
          meta.forbidContextAi || isInsideForbiddenContextAiZone(sel?.anchorNode || null);
        openCardForWord({
          word: clean,
          anchorRect: range ? range.getBoundingClientRect() : null,
          contextSentence: meta.contextSentence,
          sourceLabel: meta.sourceLabel,
          forbidContextAi,
        });
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (
        target instanceof HTMLElement &&
        (target.closest('[data-word-lookup-card="true"]') ||
          target.closest('[data-quick-cloud-auth-sheet="true"]'))
      ) {
        return;
      }
      setSelectionChip(null);
      if (e.pointerType === 'touch' && !isInsideForbiddenLookupZone(target)) {
        pressOriginRef.current = { x: e.clientX, y: e.clientY };
        clearLongPress();
        pressOriginRef.current = { x: e.clientX, y: e.clientY };
        longPressTimerRef.current = window.setTimeout(() => {
          const hit = extractWordAtPoint(e.clientX, e.clientY);
          if (hit) {
            openCardForWord({
              word: hit.word,
              anchorRect: hit.rect,
              contextSentence: hit.contextSentence,
              sourceLabel: hit.sourceLabel,
              forbidContextAi: hit.forbidContextAi,
            });
          }
        }, 460);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!pressOriginRef.current || longPressTimerRef.current === null) return;
      const dx = Math.abs(e.clientX - pressOriginRef.current.x);
      const dy = Math.abs(e.clientY - pressOriginRef.current.y);
      if (dx > 10 || dy > 10) {
        clearLongPress();
      }
    };

    const onPointerUp = () => {
      clearLongPress();
      window.setTimeout(() => {
        const sel = window.getSelection();
        if (!sel || sel.isCollapsed || sel.rangeCount === 0) return;
        if (isInsideForbiddenLookupZone(sel.anchorNode)) return;
        const raw = sel.toString().trim().replace(/·/g, '');
        const clean = sanitizeLookupToken(raw);
        if (!clean || clean.length < 2) return;
        const rect = sel.getRangeAt(0).getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) return;
        const meta = extractContextMetaFromNode(sel.anchorNode, clean);
        const forbidContextAi =
          meta.forbidContextAi || isInsideForbiddenContextAiZone(sel.focusNode);
        setSelectionChip({
          word: clean,
          top: Math.max(12, rect.top - 40),
          left: Math.min(window.innerWidth - 110, Math.max(12, rect.left + rect.width / 2 - 48)),
          rect,
          contextSentence: meta.contextSentence,
          sourceLabel: meta.sourceLabel,
          forbidContextAi,
        });
      }, 40);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (document.querySelector('[data-quick-cloud-auth-sheet="true"]')) {
          return;
        }
        closeLookupCard();
        setSelectionChip(null);
      }
    };

    const onHashChange = () => {
      if (activeQueryRef.current) {
        closeLookupCard();
      }
      setSelectionChip(null);
    };

    document.addEventListener('dblclick', onDblClick);
    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('pointermove', onPointerMove, true);
    document.addEventListener('pointerup', onPointerUp, true);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('hashchange', onHashChange);

    return () => {
      clearLongPress();
      document.removeEventListener('dblclick', onDblClick);
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('pointermove', onPointerMove, true);
      document.removeEventListener('pointerup', onPointerUp, true);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('hashchange', onHashChange);
    };
  }, [closeLookupCard, openCardForWord]);

  useLayoutEffect(() => {
    if (!activeQuery || !cardRef.current) return;
    const cardEl = cardRef.current;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const anchor = activeQuery.anchorRect;
    if (vw < 640) {
      cardEl.style.maxHeight = '';
      cardEl.style.top = '';
      cardEl.style.left = '';
      setPopoverPos((prev) => (prev === null ? null : null));
      if (anchor) {
        const mRect = cardEl.getBoundingClientRect();
        const ox = Math.round(anchor.left + anchor.width / 2 - mRect.left);
        const oy = Math.round(anchor.top + anchor.height / 2 - mRect.top);
        cardOriginRef.current = `${ox}px ${oy}px`;
      } else {
        cardOriginRef.current = '50% 100%';
      }
      cardEl.style.transformOrigin = cardOriginRef.current;
    } else {
      cardEl.style.maxHeight = '';
      const naturalRect = cardEl.getBoundingClientRect();
      const naturalH = naturalRect.height;
      const pad = 16;
      let top: number;
      let left: number;
      let maxHeightPx: string;
      let ox: number | undefined;
      let oy: number | undefined;
      if (!anchor) {
        const clampedH = Math.max(220, Math.round(vh * 0.78));
        maxHeightPx = `${clampedH}px`;
        cardEl.style.maxHeight = maxHeightPx;
        const cRect = cardEl.getBoundingClientRect();
        top = Math.max(pad, vh / 2 - cRect.height / 2);
        left = Math.max(pad, vw / 2 - cRect.width / 2);
        cardOriginRef.current = '50% 50%';
      } else {
        const spaceBelow = vh - pad - (anchor.bottom + 10);
        const spaceAbove = anchor.top - 10 - pad;
        const placeAbove = spaceBelow < Math.min(naturalH, 320) && spaceAbove > spaceBelow;
        const clampedH = Math.max(
          220,
          Math.min(Math.round(vh * 0.78), placeAbove ? spaceAbove : spaceBelow)
        );
        maxHeightPx = `${clampedH}px`;
        cardEl.style.maxHeight = maxHeightPx;
        const cRect = cardEl.getBoundingClientRect();
        const effH =
          cRect.height > 0 ? Math.min(cRect.height, clampedH) : Math.min(naturalH, clampedH);
        top = placeAbove ? anchor.top - 10 - effH : anchor.bottom + 10;
        left = Math.min(
          Math.max(pad, anchor.left + anchor.width / 2 - cRect.width / 2),
          Math.max(pad, vw - cRect.width - pad)
        );
        ox = Math.round(anchor.left + anchor.width / 2 - left);
        oy = Math.round(anchor.top + anchor.height / 2 - top);
        cardOriginRef.current = `${ox}px ${oy}px`;
      }
      cardEl.style.top = `${top}px`;
      cardEl.style.left = `${left}px`;
      cardEl.style.transformOrigin = cardOriginRef.current;
      setPopoverPos((prev) =>
        prev &&
        prev.top === top &&
        prev.left === left &&
        prev.maxHeight === maxHeightPx &&
        prev.ox === ox &&
        prev.oy === oy
          ? prev
          : { top, left, maxHeight: maxHeightPx, ox, oy }
      );
    }
    if (needsOpenAnimRef.current) {
      needsOpenAnimRef.current = false;
      if (!shouldSkipMotion() && typeof cardEl.animate === 'function') {
        cardEl.animate(
          [
            { opacity: 0, transform: 'scale(0.94)' },
            { opacity: 1, transform: 'scale(1)' },
          ],
          { duration: 185, easing: FLUID_EASE }
        );
      }
    }
  }, [activeQuery, result, loading, contextAiState.status, mobileExpanded]);

  const cleanContextSentence = (activeQuery?.contextSentence || '').trim();
  const canShowContextAi = Boolean(
    result &&
      !isMisspellingLookupEntry(result) &&
      !activeQuery?.forbidContextAi &&
      cleanContextSentence.length >= 12
  );
  const validContextAi =
    result &&
    contextAiState.status === 'done' &&
    contextAiState.word === result.headword &&
    contextAiState.sentence === cleanContextSentence
      ? contextAiState.data
      : null;
  const contextAiBackNote = validContextAi ? formatContextAiBackNote(validContextAi) : '';
  const existingHasContextNote = Boolean(
    existingCard &&
      contextAiBackNote &&
      (existingCard.snapshot.detail || '').includes(contextAiBackNote)
  );
  const canAppendContextToExisting = Boolean(
    existingCard && contextAiBackNote && !existingHasContextNote
  );

  const handleExplainContextAi = useCallback(async () => {
    if (!result || isMisspellingLookupEntry(result)) return;
    if (activeQuery?.forbidContextAi) return;
    const sentence = (activeQuery?.contextSentence || '').trim();
    if (sentence.length < 12) return;

    const reqId = ++contextReqIdRef.current;
    const expectedWord = result.headword;
    setContextAiState({ status: 'loading' });

    try {
      const { aiGateway } = await import('../services/aiGateway');
      if (contextReqIdRef.current !== reqId) return;
      const explained = await aiGateway.explainWordInContext({
        word: expectedWord,
        sentence,
        baseCefr: resolvedBaseCefr,
      });
      if (contextReqIdRef.current !== reqId) return;
      setContextAiState({
        status: 'done',
        word: expectedWord,
        sentence,
        data: {
          pos: (explained.pos || result.pos || '').trim(),
          contextualZh: (explained.contextualZh || result.zh || '').trim(),
          note: (explained.note || '').trim(),
        },
      });
    } catch {
      if (contextReqIdRef.current !== reqId) return;
      setContextAiState({
        status: 'done',
        word: expectedWord,
        sentence,
        data: {
          pos: (result.pos || '').trim(),
          contextualZh: (result.zh || '').trim(),
          note: (result.note || result.inflectionNote || '').trim(),
        },
      });
    }
  }, [activeQuery?.contextSentence, activeQuery?.forbidContextAi, resolvedBaseCefr, result]);

  const handleAppendContextToExisting = async () => {
    if (!existingCard || !contextAiBackNote) return;
    const prevDetail = (existingCard.snapshot.detail || '').trim();
    if (prevDetail.includes(contextAiBackNote)) return;
    const nextDetail = prevDetail ? `${prevDetail}\n${contextAiBackNote}` : contextAiBackNote;
    await db.fsrsCards.put({
      ...existingCard,
      updatedAt: nextMonotonicTimestamp(existingCard.updatedAt),
      snapshot: {
        ...existingCard.snapshot,
        detail: nextDetail,
      },
    });
    playSuccessDing();
    onNotify(`已将「${result?.headword || existingCard.snapshot.word}」本句语境精解追加入词卡背面`);
  };

  const handleEnrollWord = async () => {
    if (!result || isMisspellingLookupEntry(result)) return;
    const word = result.headword;
    setJustEnrolledWord(word.toLowerCase());
    const resolvedSource = activeQuery?.sourceLabel || inferLookupSourceLabelFromContext(null);
    const usage = result.usageInfo;
    const contextSentence = activeQuery?.contextSentence?.trim() || usage?.example?.en || undefined;
    const enrichedTip =
      result.note || usage?.spellingNote || usage?.pitfall?.noteZh || undefined;
    const baseDetail = `${result.pos ? `${result.pos} ` : ''}${result.zh}${enrichedTip ? ` · ${enrichedTip}` : ''}`;
    const backOnlyDetail = contextAiBackNote
      ? `${baseDetail}\n${contextAiBackNote}`
      : baseDetail;
    const res = await addOrGetFsrsCard({
      source: resolvedSource,
      itemId: targetItemId,
      cardType: 'vocab',
      snapshot: {
        word,
        cardKind: 'reading_synonym',
        prompt: word,
        answers: [result.zh || word],
        phonetic: result.phonetic || undefined,
        pos: result.pos || undefined,
        zhHint: result.zh,
        contextSentence,
        syllables: result.syllables && result.syllables !== word ? result.syllables.split('·') : undefined,
        morphemeTip: enrichedTip,
        rootFormula: result.rootInfo
          ? `${result.rootInfo.root}（${result.rootInfo.meaningZh}）· ${result.rootInfo.formula}`
          : undefined,
        rootSiblings:
          result.rootInfo?.siblings ||
          (usage?.family && usage.family.length > 0 ? usage.family.map((f) => f.word) : undefined),
        detail: backOnlyDetail,
      },
      encounter: contextSentence
        ? { sourceLabel: resolvedSource, sentence: contextSentence }
        : undefined,
    });
    if (!res.created && contextAiBackNote && !(res.card.snapshot.detail || '').includes(contextAiBackNote)) {
      const prevDetail = (res.card.snapshot.detail || baseDetail).trim();
      await db.fsrsCards.put({
        ...res.card,
        updatedAt: nextMonotonicTimestamp(res.card.updatedAt),
        snapshot: {
          ...res.card.snapshot,
          detail: `${prevDetail}\n${contextAiBackNote}`,
        },
      });
    }
    playSuccessDing();
    onCardEnrolled?.();
    onNotify(
      res.created
        ? `已将「${word}」加入我的背词复习库（今日待复习已同步更新）`
        : `「${word}」已在复习本中，已保存本次原文例句！`
    );
  };

  const currentCleanHeadword = (result?.headword || activeQuery?.word || '')
    .replace(/·/g, '')
    .trim();
  const isCopied = Boolean(currentCleanHeadword && copiedWord === currentCleanHeadword);
  const isEnrolled = Boolean(
    existingCard || (result && justEnrolledWord === result.headword.toLowerCase())
  );

  if (typeof document === 'undefined') return null;

  return createPortal(
    <>
      {/* Floating Selection Chip when user highlights an English word */}
      {selectionChip && !activeQuery && (
        <button
          type="button"
          data-word-lookup-card="true"
          style={{ top: `${selectionChip.top}px`, left: `${selectionChip.left}px` }}
          onClick={() =>
            openCardForWord({
              word: selectionChip.word,
              anchorRect: selectionChip.rect,
              contextSentence: selectionChip.contextSentence,
              sourceLabel: selectionChip.sourceLabel,
              forbidContextAi: selectionChip.forbidContextAi,
            })
          }
          className="fixed z-[108] px-3 py-1.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs font-medium shadow-[var(--shadow-popover)] inline-flex items-center gap-1.5 animate-fade-up transition"
        >
          <Search className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
          <span>查词：{selectionChip.word}</span>
        </button>
      )}

      {/* Word Lookup Popover (Desktop) / Bottom Mini-Sheet (Mobile) */}
      {activeQuery && (
        <div
          data-word-lookup-card="true"
          onClick={(e) => {
            const target = e.target as HTMLElement | null;
            if (quickAuthOpen || target?.closest?.('[data-quick-cloud-auth-sheet="true"]')) {
              return;
            }
            closeLookupCard();
          }}
          className={`fixed inset-0 ${
            quickAuthOpen ? 'z-[60]' : 'z-[110]'
          } bg-zinc-950/18 sm:bg-zinc-950/12 flex items-end sm:block`}
        >
          <div
            ref={cardRef}
            role="dialog"
            aria-label={`查词卡：${result ? result.headword : activeQuery.word}`}
            data-rich-usage-card={result?.usageInfo ? 'true' : undefined}
            onClick={(e) => e.stopPropagation()}
            style={
              popoverPos
                ? {
                    top: `${popoverPos.top}px`,
                    left: `${popoverPos.left}px`,
                    maxHeight: popoverPos.maxHeight,
                    transformOrigin:
                      popoverPos.ox !== undefined && popoverPos.oy !== undefined
                        ? `${popoverPos.ox}px ${popoverPos.oy}px`
                        : cardOriginRef.current,
                  }
                : { transformOrigin: cardOriginRef.current }
            }
            className={`w-full ${
              result?.usageInfo ? 'sm:w-[460px]' : 'sm:w-[368px]'
            } ${
              mobileExpanded ? 'max-h-[84dvh]' : 'max-h-[50dvh]'
            } sm:max-h-[78dvh] flex flex-col sm:fixed rounded-t-2xl sm:rounded-2xl bg-[var(--surface-popover)] border-t sm:border border-[var(--border-strong)] shadow-[var(--shadow-popover)] text-[var(--ink-primary)] overflow-hidden`}
          >
            {/* 1. Word Header: Editorial Serif Headword + IPA + POS/CEFR + Audio */}
            <div className="p-5 pb-3.5 border-b border-[var(--border-hairline)] space-y-3 shrink-0">
              <div className="w-10 h-1 rounded-full bg-[var(--border-strong)] mx-auto sm:hidden -mt-1.5 mb-2" />

              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <span className="font-editorial-serif text-[28px] leading-tight font-semibold text-[var(--ink-primary)]">
                      {result ? result.headword : activeQuery.word}
                    </span>
                    {result?.phonetic && (
                      <span className="text-xs font-mono text-[var(--ink-muted)]">
                        {result.phonetic}
                      </span>
                    )}
                    {(result?.pos || result?.cefr) && (
                      <span className="px-1.5 py-0.5 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
                        {[result.pos, result.cefr].filter(Boolean).join(' · ')}
                      </span>
                    )}
                  </div>

                  {(result?.inflectionNote ||
                    (result?.syllables && result.syllables !== result.headword)) && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {result?.syllables && result.syllables !== result.headword && (
                        <span
                          data-lookup-syllables="true"
                          className="px-1.5 py-0.5 rounded-md bg-[var(--surface-inset)] text-xs font-mono font-medium text-[var(--ink-secondary)]"
                        >
                          {result.syllables}
                        </span>
                      )}
                      {result?.inflectionNote && (
                        <span
                          data-lookup-inflection="true"
                          className="px-1.5 py-0.5 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]"
                        >
                          {activeQuery.word.toLowerCase() !== result.headword.toLowerCase()
                            ? `${activeQuery.word} → ${result.inflectionNote}`
                            : result.inflectionNote}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={closeLookupCard}
                  aria-label="关闭查词卡"
                  title="关闭查词卡"
                  className="w-10 h-10 rounded-[10px] hover:bg-[var(--surface-inset)] inline-flex items-center justify-center text-[var(--ink-secondary)] shrink-0 transition-colors"
                >
                  <X className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                </button>
              </div>

              {/* Pronunciation Bar */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const wordToSpeak = (result?.headword || activeQuery.word).replace(/·/g, '').trim();
                    setPlayingSpeed('normal');
                    playPronunciation({
                      text: wordToSpeak,
                      wordOnly: wordToSpeak,
                      rate: 1.0,
                      accent,
                      onEnd: () => setPlayingSpeed((cur) => (cur === 'normal' ? null : cur)),
                    });
                  }}
                  className={`min-w-[100px] justify-center px-3 py-1.5 rounded-[10px] text-xs font-medium inline-flex items-center gap-1.5 transition ${
                    playingSpeed === 'normal'
                      ? 'bg-[var(--brand-primary)] text-white'
                      : 'bg-[var(--surface-inset)] hover:bg-[var(--brand-subtle)] text-[var(--ink-primary)]'
                  }`}
                >
                  <Volume2
                    className={`w-3.5 h-3.5 stroke-[1.75] ${playingSpeed === 'normal' ? 'animate-pulse' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{playingSpeed === 'normal' ? '正在朗读...' : '正常朗读'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const wordToSpeak = (result?.headword || activeQuery.word).replace(/·/g, '').trim();
                    setPlayingSpeed('slow');
                    playPronunciation({
                      text: wordToSpeak,
                      wordOnly: wordToSpeak,
                      rate: 0.72,
                      accent,
                      onEnd: () => setPlayingSpeed((cur) => (cur === 'slow' ? null : cur)),
                    });
                  }}
                  className={`px-3 py-1.5 rounded-[10px] border text-xs font-medium inline-flex items-center gap-1.5 transition ${
                    playingSpeed === 'slow'
                      ? 'border-[var(--brand-primary)] bg-[var(--brand-primary)] text-white'
                      : 'border-[var(--border-hairline)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-inset)] text-[var(--ink-secondary)]'
                  }`}
                >
                  <Turtle
                    className={`w-3.5 h-3.5 stroke-[1.75] ${playingSpeed === 'slow' ? 'animate-pulse' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{playingSpeed === 'slow' ? '慢读中...' : '0.7x 慢读跟读'}</span>
                </button>
                <button
                  type="button"
                  data-lookup-copy-btn="true"
                  aria-label={isCopied ? '已复制单词' : '复制单词'}
                  onClick={() => {
                    if (!currentCleanHeadword) return;
                    void navigator.clipboard?.writeText?.(currentCleanHeadword).catch(() => {});
                    setCopiedWord(currentCleanHeadword);
                    if (copyTimerRef.current !== null) {
                      window.clearTimeout(copyTimerRef.current);
                    }
                    copyTimerRef.current = window.setTimeout(() => {
                      setCopiedWord(null);
                      copyTimerRef.current = null;
                    }, 1400);
                  }}
                  className={`px-3 py-1.5 rounded-[10px] border text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                    isCopied
                      ? 'border-[var(--status-success)]/40 bg-[var(--status-success)]/[0.08] text-[var(--status-success)]'
                      : 'border-[var(--border-hairline)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-inset)] text-[var(--ink-secondary)]'
                  }`}
                >
                  {isCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                      <span>已复制</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                      <span>复制</span>
                    </>
                  )}
                </button>
                {result?.usageInfo && (
                  <button
                    type="button"
                    data-lookup-mobile-expand-btn="true"
                    aria-expanded={mobileExpanded}
                    onClick={() => setMobileExpanded((v) => !v)}
                    className="sm:hidden ml-auto px-2.5 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] inline-flex items-center gap-1 transition-colors"
                  >
                    <span>{mobileExpanded ? '收起' : '展开详解'}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 stroke-[1.75] transition-transform duration-200 ${
                        mobileExpanded ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                )}
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="p-5 py-4 overflow-y-auto overscroll-contain space-y-3.5 flex-1">
              {loading ? (
                <div className="py-3 text-xs text-[var(--ink-muted)]">正在检索本地离线词典...</div>
              ) : result ? (
                <div className="space-y-3.5 text-sm">
                  {/* Core Definition (De-boxed Editorial Typography) */}
                  <div className="leading-relaxed">
                    {result.pos && (
                      <span className="px-1.5 py-0.5 rounded-md bg-[var(--surface-inset)] text-xs font-mono font-medium text-[var(--ink-secondary)] mr-2">
                        {result.pos}
                      </span>
                    )}
                    <span className="text-[15px] font-medium text-[var(--ink-primary)]">
                      {result.zh}
                    </span>
                  </div>

                  {/* On-Demand Sentence-Context AI Slot (Zero-Spoiler Defense Lines 2–4) */}
                  {canShowContextAi && (
                    <div className="pt-3 border-t border-[var(--border-hairline)] space-y-2.5">
                      <p className="font-editorial-serif italic text-[15.5px] leading-relaxed text-[var(--ink-secondary)] border-l-2 border-[var(--border-strong)] pl-3">
                        “{cleanContextSentence}”
                      </p>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          data-lookup-ai-context-btn="true"
                          disabled={contextAiState.status === 'loading'}
                          onClick={() => void handleExplainContextAi()}
                          className="px-3 py-1.5 rounded-lg bg-indigo-500/[0.08] hover:bg-indigo-500/[0.14] disabled:opacity-60 text-[var(--ai-accent)] text-xs font-medium inline-flex items-center gap-1.5 transition"
                        >
                          <Sparkles
                            className={`w-3.5 h-3.5 stroke-[1.75] shrink-0 ${
                              contextAiState.status === 'loading' ? 'animate-spin' : ''
                            }`}
                            aria-hidden="true"
                          />
                          <span>
                            {contextAiState.status === 'loading'
                              ? '正在解析本句语境义...'
                              : 'AI 解析本句语境义'}
                          </span>
                        </button>
                        <span className="text-xs text-[var(--ink-muted)] tabular-nums">
                          适配 {resolvedBaseCefr} 底座 · 缓存 0 扣费
                        </span>
                      </div>

                      {validContextAi && (
                        <div
                          data-lookup-ai-context-card="true"
                          className="rounded-[10px] bg-[var(--surface-inset)] p-3 space-y-2 text-xs leading-relaxed text-[var(--ink-primary)]"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 font-medium text-[var(--ai-accent)] text-xs">
                              <Sparkles
                                className="w-3.5 h-3.5 stroke-[1.75] shrink-0"
                                aria-hidden="true"
                              />
                              <span>本句语境精解</span>
                            </span>
                            {validContextAi.pos && (
                              <span className="px-1.5 py-0.5 rounded-md bg-[var(--surface-card)] border border-[var(--border-hairline)] text-[var(--ink-secondary)] text-xs font-mono font-medium">
                                {validContextAi.pos}
                              </span>
                            )}
                          </div>

                          <div className="text-[var(--ink-primary)]">
                            <span className="text-[var(--ink-secondary)] font-medium">
                              本句贴切义：
                            </span>
                            <span className="font-medium">{validContextAi.contextualZh}</span>
                          </div>

                          {validContextAi.note && (
                            <div className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                              <span className="font-medium text-[var(--ink-primary)]">
                                搭配点拨：
                              </span>
                              <span>{validContextAi.note}</span>
                            </div>
                          )}

                          {!hasLiveAi && (
                            <div className="pt-2 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-secondary)]">
                              <span>
                                登录免费云账号可获结合本句的 Gemini 3 Flash 精准一词多义拆解
                              </span>
                              <button
                                type="button"
                                data-lookup-open-quick-auth="true"
                                onClick={() => setQuickAuthOpen(true)}
                                className="px-2.5 py-1 rounded-lg bg-indigo-500/[0.08] hover:bg-indigo-500/[0.14] text-[var(--ai-accent)] font-medium transition shrink-0"
                              >
                                立即登录
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* 2. Grammar & Valency Tags (Rich Usage Index) */}
                  {result.usageInfo && result.usageInfo.grammarTags.length > 0 && (
                    <div
                      data-usage-grammar="true"
                      className="pt-3 border-t border-[var(--border-hairline)] space-y-1.5 text-xs"
                    >
                      <div className="font-semibold text-[var(--ink-secondary)]">核心词性与用法</div>
                      <div className="flex flex-wrap gap-1.5">
                        {result.usageInfo.grammarTags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 3. Word Forms & Spelling Rule */}
                  {result.usageInfo &&
                    ((result.usageInfo.forms && result.usageInfo.forms.length > 0) ||
                      result.usageInfo.spellingNote) && (
                      <div
                        data-usage-forms="true"
                        className="pt-3 border-t border-[var(--border-hairline)] space-y-2 text-xs"
                      >
                        <div className="font-semibold text-[var(--ink-secondary)]">词形变化与拼写要点</div>
                        {result.usageInfo.forms && result.usageInfo.forms.length > 0 && (
                          <div className="flex flex-wrap gap-x-4 gap-y-1">
                            {result.usageInfo.forms.map((f) => (
                              <span key={`${f.label}:${f.value}`}>
                                <span className="text-[var(--ink-muted)]">{f.label}：</span>
                                <strong className="font-mono font-medium text-[var(--ink-primary)]">
                                  {f.value}
                                </strong>
                              </span>
                            ))}
                          </div>
                        )}
                        {result.usageInfo.spellingNote && (
                          <div className="border-l-2 border-[var(--border-strong)] pl-3 text-[var(--ink-secondary)] leading-relaxed flex items-start gap-1.5">
                            <PenLine
                              className="w-3.5 h-3.5 stroke-[1.75] shrink-0 mt-0.5 text-[var(--ink-muted)]"
                              aria-hidden="true"
                            />
                            <span>{result.usageInfo.spellingNote}</span>
                          </div>
                        )}
                      </div>
                    )}

                  {/* 4. High-Frequency Chinese Pitfall Redline */}
                  {result.usageInfo?.pitfall && (
                    <div
                      data-usage-pitfall="true"
                      className="border-l-2 border-[var(--status-warning)]/60 pl-3 py-0.5 space-y-1.5 text-xs"
                    >
                      <div className="font-semibold text-[var(--ink-primary)] inline-flex items-center gap-1.5">
                        <AlertTriangle
                          className="w-3.5 h-3.5 stroke-[1.75] text-[var(--status-warning)] shrink-0"
                          aria-hidden="true"
                        />
                        <span>中式常见误区</span>
                      </div>
                      <div className="flex items-start gap-1.5 text-[var(--ink-muted)] font-editorial-serif text-[15px]">
                        <X
                          className="w-3.5 h-3.5 stroke-[1.75] text-[var(--status-danger)] shrink-0 mt-1"
                          aria-hidden="true"
                        />
                        <span className="line-through">{result.usageInfo.pitfall.wrong}</span>
                      </div>
                      <div className="flex items-start gap-1.5 font-medium text-[var(--status-success)] font-editorial-serif text-[15px]">
                        <Check
                          className="w-3.5 h-3.5 stroke-[1.75] shrink-0 mt-1"
                          aria-hidden="true"
                        />
                        <span>{result.usageInfo.pitfall.right}</span>
                      </div>
                      <p className="text-[var(--ink-secondary)] leading-relaxed pt-0.5">
                        {result.usageInfo.pitfall.noteZh}
                      </p>
                    </div>
                  )}

                  {/* 5. Word Family (MorphyNet) */}
                  {result.usageInfo?.family && result.usageInfo.family.length > 0 && (
                    <div
                      data-usage-family="true"
                      className="pt-3 border-t border-[var(--border-hairline)] space-y-1.5 text-xs"
                    >
                      <div className="font-semibold text-[var(--ink-secondary)]">
                        同根词族（MorphyNet）
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {result.usageInfo.family.map((f) => (
                          <button
                            key={f.word}
                            type="button"
                            onClick={() =>
                              openCardForWord({
                                word: f.word,
                                anchorRect: activeQuery.anchorRect,
                                sourceLabel: activeQuery.sourceLabel,
                              })
                            }
                            className="px-2.5 py-2 rounded-[10px] bg-[var(--surface-inset)] hover:bg-[var(--brand-subtle)] flex items-baseline justify-between gap-2 text-left transition"
                          >
                            <span className="font-medium font-mono text-[var(--ink-primary)] shrink-0">
                              {f.word}{' '}
                              <span className="font-normal text-[var(--ink-muted)]">
                                {f.pos}
                              </span>
                            </span>
                            <span
                              className="text-[var(--ink-secondary)] text-right truncate"
                              title={f.zh || f.word}
                            >
                              {f.zh}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 6. High-Frequency Collocations & Bilingual Example */}
                  {result.usageInfo &&
                    ((result.usageInfo.collocations && result.usageInfo.collocations.length > 0) ||
                      result.usageInfo.example) && (
                      <div
                        data-usage-collocations="true"
                        className="pt-3 border-t border-[var(--border-hairline)] space-y-2.5 text-xs"
                      >
                        <div className="font-semibold text-[var(--ink-secondary)]">
                          高频搭配与语境例句
                        </div>
                        {result.usageInfo.collocations &&
                          result.usageInfo.collocations.length > 0 && (
                            <div className="flex flex-wrap gap-1.5">
                              {result.usageInfo.collocations.map((c) => (
                                <span
                                  key={c.en}
                                  className="px-2 py-1 rounded-md bg-[var(--surface-inset)] inline-flex items-baseline gap-1.5"
                                >
                                  <span className="font-editorial-serif italic text-[15.5px] leading-relaxed text-[var(--ink-secondary)]">
                                    {c.en}
                                  </span>
                                  <span className="text-[var(--ink-muted)]">
                                    {c.zh}
                                  </span>
                                </span>
                              ))}
                            </div>
                          )}
                        {result.usageInfo.example && (
                          <div className="border-l-2 border-[var(--border-strong)] pl-3 space-y-1">
                            <div className="flex items-start justify-between gap-2">
                              <p className="font-editorial-serif italic text-[15.5px] leading-relaxed text-[var(--ink-secondary)]">
                                {result.usageInfo.example.en}
                              </p>
                              <button
                                type="button"
                                aria-label="朗读例句"
                                title="朗读例句"
                                onClick={() => {
                                  const sentence = result.usageInfo?.example?.en || '';
                                  if (!sentence) return;
                                  setPlayingSpeed('example');
                                  playPronunciation({
                                    text: sentence,
                                    rate: 0.96,
                                    accent,
                                    onEnd: () =>
                                      setPlayingSpeed((cur) => (cur === 'example' ? null : cur)),
                                  });
                                }}
                                className={`w-7 h-7 rounded-lg shrink-0 inline-flex items-center justify-center transition ${
                                  playingSpeed === 'example'
                                    ? 'bg-[var(--brand-primary)] text-white'
                                    : 'hover:bg-[var(--surface-inset)] text-[var(--ink-secondary)]'
                                }`}
                              >
                                <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                              </button>
                            </div>
                            <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                              {result.usageInfo.example.zh}
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                  {result.compoundParts && result.compoundParts.length > 0 && (
                    <div className="pt-3 border-t border-[var(--border-hairline)] text-xs text-[var(--ink-secondary)] space-y-1">
                      {result.compoundParts.map((cp) => (
                        <div key={cp.word}>
                          <strong className="font-mono font-medium text-[var(--ink-primary)]">
                            {cp.word}
                          </strong>
                          ：{cp.pos} {cp.zh}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Legacy / Supplementary Root Breakdown Card */}
                  {result.rootInfo && (
                    <div
                      data-lookup-root-card="true"
                      className="text-xs rounded-[10px] p-3 bg-[var(--surface-inset)] space-y-2"
                    >
                      <div className="font-semibold text-[var(--ink-primary)] flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5">
                          <GitBranch
                            className="w-3.5 h-3.5 stroke-[1.75] shrink-0 text-[var(--ink-secondary)]"
                            aria-hidden="true"
                          />
                          <span>
                            词根 {result.rootInfo.root}（{result.rootInfo.meaningZh}）
                          </span>
                        </span>
                        <span className="font-mono text-xs px-1.5 py-0.5 rounded-md bg-[var(--surface-card)] border border-[var(--border-hairline)] text-[var(--ink-secondary)] font-medium">
                          {result.rootInfo.formula}
                        </span>
                      </div>
                      {result.rootInfo.siblings.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                          <span className="text-xs text-[var(--ink-muted)]">同根词：</span>
                          {result.rootInfo.siblings.map((sib) => (
                            <button
                              key={sib}
                              type="button"
                              onClick={() =>
                                openCardForWord({ word: sib, anchorRect: activeQuery.anchorRect })
                              }
                              className="px-2 py-0.5 rounded-md bg-[var(--surface-card)] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] font-mono text-xs font-medium text-[var(--ink-primary)] transition"
                            >
                              {sib}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {result.note && !result.usageInfo?.pitfall && (
                    <div className="text-xs text-[var(--ink-secondary)] border-l-2 border-[var(--status-warning)]/60 pl-3 leading-relaxed">
                      用法提示：{result.note}
                    </div>
                  )}

                  {existingCard && passportRecordedCount !== null && (
                    <div
                      data-lookup-passport-toast="true"
                      className="text-xs font-medium text-[var(--status-success)] border-l-2 border-[var(--status-success)]/60 pl-3 py-0.5 flex items-center gap-1.5"
                    >
                      <BookOpen className="w-3.5 h-3.5 stroke-[1.75] shrink-0" aria-hidden="true" />
                      <span>已自动保存本次原文例句（共 {passportRecordedCount} / 5 条记录）</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="border-l-2 border-[var(--border-strong)] pl-3 text-xs text-[var(--ink-secondary)] leading-relaxed">
                  该词暂未收录在本地核心词典中（可能是专有名词或特殊缩写），你仍可点击上方按钮听取标准发音。
                </div>
              )}
            </div>

            {/* 7. Sticky Bottom Action Bar */}
            {!loading && result && (
              <div className="px-5 py-3.5 pb-[max(1.1rem,calc(0.875rem+env(safe-area-inset-bottom)))] sm:pb-3.5 border-t border-[var(--border-hairline)] bg-[var(--surface-popover)] flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
                <span
                  className="text-xs text-[var(--ink-muted)] truncate max-w-[190px]"
                  title={
                    result.usageInfo?.source
                      ? `离线源：${result.usageInfo.source.origin} (${result.usageInfo.source.license})`
                      : result.usageInfo
                        ? '离线源：Kaikki/MorphyNet (CC-BY-SA-4.0)'
                        : '离线核心词典'
                  }
                >
                  {result.usageInfo?.source
                    ? `离线源：${result.usageInfo.source.origin} (${result.usageInfo.source.license})`
                    : result.usageInfo
                      ? '离线源：Kaikki/MorphyNet (CC-BY-SA-4.0)'
                      : '离线核心词典'}
                </span>
                {isMisspellingLookupEntry(result) ? (
                  <span
                    data-lookup-misspelling-guard="true"
                    className="px-2.5 py-1.5 rounded-lg bg-[var(--surface-inset)] text-[var(--status-warning)] text-xs font-medium inline-flex items-center gap-1.5"
                  >
                    <AlertTriangle className="w-3.5 h-3.5 stroke-[1.75] shrink-0" aria-hidden="true" />
                    <span>错拼提示词条，不可加入复习本</span>
                  </span>
                ) : canAppendContextToExisting ? (
                  <button
                    type="button"
                    onClick={() => void handleAppendContextToExisting()}
                    className="px-3.5 py-2 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5 transition bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white"
                  >
                    <BookPlus className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>+ 将本句语境义追加入词卡背面</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={isEnrolled}
                    onClick={() => void handleEnrollWord()}
                    className={`px-3.5 py-2 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors ${
                      isEnrolled
                        ? 'bg-[var(--surface-inset)] text-[var(--status-success)] cursor-default'
                        : 'bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white'
                    }`}
                  >
                    {isEnrolled ? (
                      <>
                        <Check className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        <span>已收入复习本</span>
                      </>
                    ) : (
                      <>
                        <BookPlus className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        <span>
                          {activeQuery.contextSentence ? '+ 连同当前语境收入复习本' : '+ 收入复习本'}
                        </span>
                      </>
                    )}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {(quickAuthOpen || quickAuthMounted) && (
        <Suspense fallback={null}>
          <QuickCloudAuthSheet
            open={quickAuthOpen}
            onClose={() => setQuickAuthOpen(false)}
            onNotify={onNotify}
            contextHint="登录后留在当前查词卡即刻生效，自动获取结合本句的 Gemini 3 Flash 精准一词多义拆解。"
            onAuthenticated={() => {
              setQuickAuthOpen(false);
              if (activeQuery && result && !activeQuery.forbidContextAi) {
                void handleExplainContextAi();
              }
            }}
          />
        </Suspense>
      )}
    </>,
    document.body
  );
};
