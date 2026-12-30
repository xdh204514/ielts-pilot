import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { BookPlus, Check, Search, Turtle, Volume2, X } from 'lucide-react';
import { addOrGetFsrsCard, appendWordEncounter, db } from '../db/db';
import { playPronunciation } from '../engine/audioEngine';
import { playSuccessDing } from '../engine/soundEffects';
import {
  extractSentenceContainingWord,
  inferLookupSourceLabelFromContext,
  isMisspellingLookupEntry,
  lookupEnglishWord,
  sanitizeLookupToken,
  subscribeGlobalWordLookup,
  type GlobalWordLookupPayload,
  type WordLookupResult,
} from '../engine/wordLookup';

interface GlobalWordLookupLayerProps {
  accent?: 'en-GB' | 'en-US' | 'en-AU';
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
    el = el.parentElement;
  }
  return false;
}

function extractContextMetaFromNode(
  node: Node | null,
  word: string
): { contextSentence?: string; sourceLabel: string } {
  const el = node instanceof HTMLElement ? node : node?.parentElement || null;
  const sourceLabel = inferLookupSourceLabelFromContext(el);
  const block = el?.closest('p, li, blockquote, td, article, section, [data-lookup-block="true"], div') as
    | HTMLElement
    | null;
  const rawText = block?.textContent || el?.textContent || '';
  const contextSentence = extractSentenceContainingWord(rawText, word);
  return { contextSentence, sourceLabel };
}

function extractWordAtPoint(clientX: number, clientY: number): {
  word: string;
  rect: DOMRect | null;
  contextSentence?: string;
  sourceLabel?: string;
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
  } | null>(null);
  const [popoverPos, setPopoverPos] = useState<{ top: number; left: number } | null>(null);
  const [passportRecordedCount, setPassportRecordedCount] = useState<number | null>(null);

  const cardRef = useRef<HTMLDivElement | null>(null);
  const longPressTimerRef = useRef<number | null>(null);
  const pressOriginRef = useRef<{ x: number; y: number } | null>(null);
  const lastRecordedKeyRef = useRef<string>('');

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

  const openCardForWord = useCallback((payload: GlobalWordLookupPayload) => {
    setSelectionChip(null);
    setPlayingSpeed(null);
    setPassportRecordedCount(null);
    setActiveQuery(payload);
    setLoading(true);
    void lookupEnglishWord(payload.word)
      .then((res) => {
        setResult(res);
      })
      .finally(() => {
        setLoading(false);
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
        openCardForWord({
          word: clean,
          anchorRect: range ? range.getBoundingClientRect() : null,
          contextSentence: meta.contextSentence,
          sourceLabel: meta.sourceLabel,
        });
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (target instanceof HTMLElement && target.closest('[data-word-lookup-card="true"]')) {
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
        setSelectionChip({
          word: clean,
          top: Math.max(12, rect.top - 40),
          left: Math.min(window.innerWidth - 110, Math.max(12, rect.left + rect.width / 2 - 48)),
          rect,
          contextSentence: meta.contextSentence,
          sourceLabel: meta.sourceLabel,
        });
      }, 40);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveQuery(null);
        setSelectionChip(null);
      }
    };

    document.addEventListener('dblclick', onDblClick);
    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('pointermove', onPointerMove, true);
    document.addEventListener('pointerup', onPointerUp, true);
    window.addEventListener('keydown', onKeyDown);

    return () => {
      clearLongPress();
      document.removeEventListener('dblclick', onDblClick);
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('pointermove', onPointerMove, true);
      document.removeEventListener('pointerup', onPointerUp, true);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [openCardForWord]);

  useLayoutEffect(() => {
    if (!activeQuery || !cardRef.current) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    if (vw < 640) {
      setPopoverPos(null);
      return;
    }
    const cRect = cardRef.current.getBoundingClientRect();
    const anchor = activeQuery.anchorRect;
    const pad = 16;
    if (!anchor) {
      setPopoverPos({
        top: Math.max(pad, vh / 2 - cRect.height / 2),
        left: Math.max(pad, vw / 2 - cRect.width / 2),
      });
      return;
    }
    let top = anchor.bottom + 10;
    if (top + cRect.height > vh - pad && anchor.top - 10 - cRect.height >= pad) {
      top = anchor.top - 10 - cRect.height;
    } else {
      top = Math.min(top, Math.max(pad, vh - cRect.height - pad));
    }
    const left = Math.min(
      Math.max(pad, anchor.left + anchor.width / 2 - cRect.width / 2),
      Math.max(pad, vw - cRect.width - pad)
    );
    setPopoverPos({ top, left });
  }, [activeQuery, result, loading]);

  const handleEnrollWord = async () => {
    if (!result || isMisspellingLookupEntry(result)) return;
    const word = result.headword;
    const resolvedSource = activeQuery?.sourceLabel || inferLookupSourceLabelFromContext(null);
    const usage = result.usageInfo;
    const contextSentence = activeQuery?.contextSentence?.trim() || usage?.example?.en || undefined;
    const enrichedTip =
      result.note || usage?.spellingNote || usage?.pitfall?.noteZh || undefined;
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
        detail: `${result.pos ? `${result.pos} ` : ''}${result.zh}${enrichedTip ? ` · ${enrichedTip}` : ''}`,
      },
      encounter: contextSentence
        ? { sourceLabel: resolvedSource, sentence: contextSentence }
        : undefined,
    });
    playSuccessDing();
    onCardEnrolled?.();
    onNotify(
      res.created
        ? `已将「${word}」加入我的背词复习库（今日待复习已同步更新）`
        : `「${word}」已在复习本中，已保存本次原文例句！`
    );
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <>
      {/* Floating Selection Chip ("🔍 查词") when user highlights an English word */}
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
            })
          }
          className="fixed z-[108] px-3 py-1.5 rounded-full bg-slate-900 dark:bg-blue-600 text-white text-xs font-bold shadow-xl inline-flex items-center gap-1.5 animate-fade-up"
        >
          <Search className="w-3.5 h-3.5" />
          <span>查词：{selectionChip.word}</span>
        </button>
      )}

      {/* Word Lookup Popover (Desktop) / Bottom Mini-Sheet (Mobile) */}
      {activeQuery && (
        <div
          data-word-lookup-card="true"
          onClick={() => setActiveQuery(null)}
          className="fixed inset-0 z-[110] bg-slate-950/35 sm:bg-slate-950/15 flex items-end sm:block"
        >
          <div
            ref={cardRef}
            data-rich-usage-card={result?.usageInfo ? 'true' : undefined}
            onClick={(e) => e.stopPropagation()}
            style={
              popoverPos
                ? { top: `${popoverPos.top}px`, left: `${popoverPos.left}px` }
                : undefined
            }
            className={`w-full ${
              result?.usageInfo ? 'sm:w-[460px]' : 'sm:w-[360px]'
            } max-h-[86vh] flex flex-col sm:fixed rounded-t-3xl sm:rounded-2xl bg-white dark:bg-slate-900 border-t sm:border border-slate-200 dark:border-slate-700 shadow-2xl animate-fade-up overflow-hidden`}
          >
            {/* 1. Word Header: Word + Audio + IPA + Stress + POS/CEFR */}
            <div className="p-5 pb-3.5 border-b border-slate-100 dark:border-slate-800 space-y-2.5 shrink-0">
              <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700 mx-auto sm:hidden -mt-1.5 mb-2" />

              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xl font-extrabold font-mono text-slate-900 dark:text-white">
                      {result ? result.headword : activeQuery.word}
                    </span>
                    {(result?.pos || result?.cefr) && (
                      <span className="px-2 py-0.5 rounded-full bg-blue-600/12 text-blue-700 dark:text-blue-300 text-xs font-mono font-bold">
                        {[result.pos, result.cefr].filter(Boolean).join(' · ')}
                      </span>
                    )}
                    {result?.inflectionNote && (
                      <span
                        data-lookup-inflection="true"
                        className="px-2 py-0.5 rounded-md bg-amber-500/12 text-amber-800 dark:text-amber-300 text-[11px] font-semibold"
                      >
                        {activeQuery.word.toLowerCase() !== result.headword.toLowerCase()
                          ? `${activeQuery.word} → ${result.inflectionNote}`
                          : result.inflectionNote}
                      </span>
                    )}
                  </div>

                  {result && (result.phonetic || result.syllables) && (
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono">
                      {result.phonetic && <span>{result.phonetic}</span>}
                      {result.syllables && result.syllables !== result.headword && (
                        <span
                          data-lookup-syllables="true"
                          className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold"
                        >
                          {result.syllables}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setActiveQuery(null)}
                  aria-label="关闭查词卡"
                  className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
                >
                  <X className="w-4 h-4" />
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
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition ${
                    playingSpeed === 'normal'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-blue-600/10 hover:bg-blue-600 text-blue-700 dark:text-blue-300 hover:text-white'
                  }`}
                >
                  <Volume2 className={`w-3.5 h-3.5 ${playingSpeed === 'normal' ? 'animate-pulse' : ''}`} />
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
                  className={`px-3 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition ${
                    playingSpeed === 'slow'
                      ? 'border-blue-600 bg-blue-600 text-white shadow-xs'
                      : 'border-slate-200 dark:border-slate-700 hover:border-blue-500 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <Turtle className={`w-3.5 h-3.5 ${playingSpeed === 'slow' ? 'animate-pulse' : ''}`} />
                  <span>{playingSpeed === 'slow' ? '慢读中...' : '0.7x 慢读跟读'}</span>
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="p-5 py-4 overflow-y-auto space-y-3.5 flex-1">
              {loading ? (
                <div className="py-3 text-xs text-slate-400">正在检索本地离线词典...</div>
              ) : result ? (
                <div className="space-y-3.5 text-sm">
                  {/* Core Definition */}
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 leading-relaxed">
                    {result.pos && (
                      <span className="font-mono font-bold text-blue-600 dark:text-blue-400 mr-2">
                        {result.pos}
                      </span>
                    )}
                    <span className="font-semibold text-slate-800 dark:text-slate-100">
                      {result.zh}
                    </span>
                  </div>

                  {/* 2. Grammar & Valency Tags (Rich Usage Index) */}
                  {result.usageInfo && result.usageInfo.grammarTags.length > 0 && (
                    <div data-usage-grammar="true" className="space-y-1.5 text-xs">
                      <div className="font-bold text-slate-500 dark:text-slate-400">核心词性与用法</div>
                      <div className="flex flex-wrap gap-1.5">
                        {result.usageInfo.grammarTags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2.5 py-1 rounded-lg bg-blue-600/10 text-blue-700 dark:text-blue-300 font-bold"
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
                        className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 space-y-2 text-xs"
                      >
                        <div className="font-bold text-slate-500 dark:text-slate-400">词形变化与拼写要点</div>
                        {result.usageInfo.forms && result.usageInfo.forms.length > 0 && (
                          <div className="flex flex-wrap gap-x-4 gap-y-1">
                            {result.usageInfo.forms.map((f) => (
                              <span key={`${f.label}:${f.value}`}>
                                <span className="text-slate-500 dark:text-slate-400">{f.label}：</span>
                                <strong className="font-mono text-slate-900 dark:text-slate-100">
                                  {f.value}
                                </strong>
                              </span>
                            ))}
                          </div>
                        )}
                        {result.usageInfo.spellingNote && (
                          <div className="pt-1.5 border-t border-slate-200/70 dark:border-slate-800 text-slate-700 dark:text-slate-200 leading-relaxed">
                            ✏️ {result.usageInfo.spellingNote}
                          </div>
                        )}
                      </div>
                    )}

                  {/* 4. High-Frequency Chinese Pitfall Redline */}
                  {result.usageInfo?.pitfall && (
                    <div
                      data-usage-pitfall="true"
                      className="p-3 rounded-xl bg-rose-50/70 dark:bg-rose-950/25 border border-rose-500/35 space-y-1.5 text-xs"
                    >
                      <div className="font-extrabold text-rose-700 dark:text-rose-300">
                        ⚠️ 中式常见误区
                      </div>
                      <div className="line-through text-slate-500 dark:text-slate-400 font-serif">
                        ❌ {result.usageInfo.pitfall.wrong}
                      </div>
                      <div className="font-bold text-emerald-700 dark:text-emerald-300 font-serif">
                        ✓ {result.usageInfo.pitfall.right}
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 leading-relaxed pt-0.5">
                        {result.usageInfo.pitfall.noteZh}
                      </p>
                    </div>
                  )}

                  {/* 5. Word Family (MorphyNet) */}
                  {result.usageInfo?.family && result.usageInfo.family.length > 0 && (
                    <div data-usage-family="true" className="space-y-1.5 text-xs">
                      <div className="font-bold text-slate-500 dark:text-slate-400">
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
                            className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 hover:border-blue-500 flex items-baseline justify-between gap-2 text-left transition"
                          >
                            <span className="font-bold font-mono text-slate-900 dark:text-slate-100 shrink-0">
                              {f.word}{' '}
                              <span className="font-normal text-blue-600 dark:text-blue-400">
                                {f.pos}
                              </span>
                            </span>
                            <span
                              className="text-slate-500 dark:text-slate-400 text-right truncate"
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
                      <div data-usage-collocations="true" className="space-y-2 text-xs">
                        <div className="font-bold text-slate-500 dark:text-slate-400">
                          高频搭配与语境例句
                        </div>
                        {result.usageInfo.collocations &&
                          result.usageInfo.collocations.length > 0 && (
                            <div className="flex flex-wrap gap-1.5">
                              {result.usageInfo.collocations.map((c) => (
                                <span
                                  key={c.en}
                                  className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                                >
                                  <strong className="text-slate-900 dark:text-slate-100">
                                    {c.en}
                                  </strong>
                                  <span className="text-slate-500 dark:text-slate-400 ml-1.5">
                                    {c.zh}
                                  </span>
                                </span>
                              ))}
                            </div>
                          )}
                        {result.usageInfo.example && (
                          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 space-y-1">
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-xs sm:text-sm font-serif font-semibold text-slate-900 dark:text-slate-100 leading-relaxed">
                                {result.usageInfo.example.en}
                              </p>
                              <button
                                type="button"
                                aria-label="朗读例句"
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
                                className={`px-2 py-1 rounded-lg border shrink-0 text-xs font-bold inline-flex items-center gap-1 transition ${
                                  playingSpeed === 'example'
                                    ? 'border-blue-600 bg-blue-600 text-white'
                                    : 'border-slate-200 dark:border-slate-700 hover:border-blue-500 text-slate-700 dark:text-slate-300'
                                }`}
                              >
                                <Volume2 className="w-3 h-3" />
                              </button>
                            </div>
                            <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
                              {result.usageInfo.example.zh}
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                  {result.compoundParts && result.compoundParts.length > 0 && (
                    <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
                      {result.compoundParts.map((cp) => (
                        <div key={cp.word}>
                          • <strong className="font-mono">{cp.word}</strong>：{cp.pos} {cp.zh}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Legacy / Supplementary Root Breakdown Card */}
                  {result.rootInfo && (
                    <div
                      data-lookup-root-card="true"
                      className="text-xs rounded-xl px-3 py-2.5 bg-indigo-500/8 border border-indigo-500/25 space-y-1.5"
                    >
                      <div className="font-extrabold text-indigo-700 dark:text-indigo-300 flex items-center justify-between gap-2">
                        <span>
                          🧬 词根 {result.rootInfo.root}（{result.rootInfo.meaningZh}）
                        </span>
                        <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-indigo-600/12">
                          {result.rootInfo.formula}
                        </span>
                      </div>
                      {result.rootInfo.siblings.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                          <span className="text-[11px] text-slate-500">同根词：</span>
                          {result.rootInfo.siblings.map((sib) => (
                            <button
                              key={sib}
                              type="button"
                              onClick={() =>
                                openCardForWord({ word: sib, anchorRect: activeQuery.anchorRect })
                              }
                              className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-indigo-500/25 font-mono text-[11px] font-semibold text-indigo-700 dark:text-indigo-300 hover:border-indigo-500 transition"
                            >
                              {sib}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {result.note && !result.usageInfo?.pitfall && (
                    <div className="text-xs text-slate-600 dark:text-slate-300 bg-amber-500/8 border border-amber-500/20 rounded-xl px-3 py-2 leading-relaxed">
                      用法提示：{result.note}
                    </div>
                  )}

                  {existingCard && passportRecordedCount !== null && (
                    <div
                      data-lookup-passport-toast="true"
                      className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 rounded-xl px-3 py-2"
                    >
                      📖 已自动保存本次原文例句（共 {passportRecordedCount} / 5 条记录）
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-500 leading-relaxed">
                  该词暂未收录在本地核心词典中（可能是专有名词或特殊缩写），你仍可点击上方按钮听取标准发音。
                </div>
              )}
            </div>

            {/* 7. Sticky Bottom Action Bar */}
            {!loading && result && (
              <div className="px-5 py-3.5 pb-6 sm:pb-3.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/90 flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
                <span
                  className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[190px]"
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
                    className="px-3 py-1.5 rounded-xl bg-amber-500/12 text-amber-800 dark:text-amber-300 text-[11px] font-bold"
                  >
                    ⚠️ 错拼提示词条，不可加入复习本
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={Boolean(existingCard)}
                    onClick={() => void handleEnrollWord()}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition ${
                      existingCard
                        ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 cursor-default'
                        : 'bg-blue-600 hover:bg-blue-700 text-white shadow-2xs'
                    }`}
                  >
                    {existingCard ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>已收入复习本</span>
                      </>
                    ) : (
                      <>
                        <BookPlus className="w-3.5 h-3.5" />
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
    </>,
    document.body
  );
};
