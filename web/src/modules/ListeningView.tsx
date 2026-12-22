import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { AntiCheatKeyboard } from '../components/AntiCheatKeyboard';
import { addOrGetFsrsCard, db, recordMistakeEvent } from '../db/db';
import { playPronunciation } from '../engine/audioEngine';
import { computePureCharDiff, isAnswerAccepted, type PureSpellDiffResult } from '../engine/spellDiff';
import type { UserProfileRecord } from '../types/pack';

interface ListeningViewProps {
  profile?: UserProfileRecord;
  initialFilterTag?: string;
  useSoftKeyboard: boolean;
  onNotify: (msg: string) => void;
  onAdvanceFlow?: () => void;
}

const TAG_FILTERS = [
  { id: 'all', label: '全部题库 (331)' },
  { id: 'context_cloze', label: '微语境语法挖空 (76)' },
  { id: 'plural_trap', label: '复数尾音变形' },
  { id: 'double_consonant', label: '双写辅音高频错词' },
  { id: 'proper_calendar_geo', label: '星期月份地名' },
  { id: 'number_postcode', label: '邮编电话日期混报' },
  { id: 'academic_core', label: 'Part 3/4 学术核心' },
];

export const ListeningView: React.FC<ListeningViewProps> = ({
  profile,
  initialFilterTag,
  useSoftKeyboard,
  onNotify,
  onAdvanceFlow,
}) => {
  const allItems = useLiveQuery(() => db.listeningItems.toArray(), []);
  const [selectedTag, setSelectedTag] = useState<string>(initialFilterTag || 'context_cloze');
  const [mode, setMode] = useState<'blind' | 'follow'>('blind');
  const [speed, setSpeed] = useState<1.0 | 1.2 | 1.4>(profile?.defaultSpeed || 1.2);
  const [accent, setAccent] = useState<'en-GB' | 'en-AU'>(profile?.accent || 'en-GB');

  const [idx, setIdx] = useState(0);
  const [typed, setTyped] = useState('');
  const [peeking, setPeeking] = useState(false);
  const [needsRetype, setNeedsRetype] = useState(false);
  const [diffFeedback, setDiffFeedback] = useState<PureSpellDiffResult | null>(null);
  const [sessionSolved, setSessionSolved] = useState(0);

  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (initialFilterTag) {
      setSelectedTag(initialFilterTag);
      setIdx(0);
    }
  }, [initialFilterTag]);

  const filteredItems = useMemo(() => {
    if (!allItems) return [];
    if (selectedTag === 'all') return allItems;
    const matched = allItems.filter((item) => item.tags.includes(selectedTag));
    return matched.length > 0 ? matched : allItems;
  }, [allItems, selectedTag]);

  const currentItem = filteredItems.length > 0 ? filteredItems[idx % filteredItems.length] : null;

  const speakCurrent = useCallback(
    (overrideSpeed?: number, overrideAccent?: 'en-GB' | 'en-AU') => {
      if (!currentItem) return;
      const hasContext = Boolean(currentItem.contextBefore || currentItem.contextAfter);
      playPronunciation({
        text: hasContext ? currentItem.speakText : currentItem.answers[0],
        wordOnly: currentItem.answers[0],
        audioUrl: currentItem.audioUrl,
        rate: overrideSpeed ?? speed,
        accent: overrideAccent ?? accent,
      });
    },
    [accent, currentItem, speed]
  );

  const triggerPeek = useCallback(() => {
    setPeeking(true);
    window.setTimeout(() => setPeeking(false), 1200);
  }, []);

  const moveNext = useCallback(() => {
    setIdx((i) => i + 1);
    setTyped('');
    setNeedsRetype(false);
    setDiffFeedback(null);
    if (!useSoftKeyboard) {
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [useSoftKeyboard]);

  useEffect(() => {
    if (!currentItem) return;
    speakCurrent();
    if (!useSoftKeyboard) {
      window.setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [currentItem?.itemId]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSubmit = useCallback(async () => {
    if (!currentItem) return;
    const cleanVal = typed.trim();

    if (isAnswerAccepted(currentItem.answers, cleanVal)) {
      if (!needsRetype) {
        setSessionSolved((c) => c + 1);
      }
      moveNext();
      return;
    }

    const diff = computePureCharDiff(currentItem.answers[0], cleanVal);
    setDiffFeedback(diff);

    if (!needsRetype) {
      await recordMistakeEvent({
        module: 'listening',
        itemId: currentItem.itemId,
        target: currentItem.answers[0],
        userInput: cleanVal,
        errorTags: diff.errorTags,
        deviceType: useSoftKeyboard ? 'touch-pad' : 'desktop-kb',
      });

      const res = await addOrGetFsrsCard({
        itemId: currentItem.itemId,
        source: '🎧 听力盲打错词自动收录',
        snapshot: {
          word: currentItem.answers[0].replace(/^\([^)]+\)\s*/, ''),
          cardKind: 'listening_spell',
          prompt: `${currentItem.pos} ${currentItem.zh.split('（')[0]}`,
          answers: currentItem.answers,
          phonetic: currentItem.phonetic,
          pos: currentItem.pos,
          zhHint: currentItem.zh,
          contextSentence:
            currentItem.contextBefore || currentItem.contextAfter
              ? `${currentItem.contextBefore} ________ ${currentItem.contextAfter}`.trim()
              : undefined,
          detail: currentItem.zh,
        },
      });
      if (res.created) {
        onNotify(`📌 已将错词「${currentItem.word}」自动加入 FSRS 记忆库！`);
      }
    }

    setNeedsRetype(true);
    setTyped('');
    // Crucial V3.2 fix: Immediately replay correct pronunciation so ear + fingers bind together!
    speakCurrent();
    if (!useSoftKeyboard) {
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [currentItem, moveNext, needsRetype, onNotify, speakCurrent, typed, useSoftKeyboard]);

  if (!currentItem) {
    return <div className="p-8 text-center text-xs text-slate-500">正在加载听力语料库...</div>;
  }

  const hasContext = Boolean(currentItem.contextBefore || currentItem.contextAfter);

  return (
    <div className="space-y-4">
      {/* Control Toolbar */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 flex flex-wrap items-center justify-between gap-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedTag}
            onChange={(e) => {
              setSelectedTag(e.target.value);
              setIdx(0);
              setTyped('');
              setNeedsRetype(false);
              setDiffFeedback(null);
            }}
            className="px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-semibold"
          >
            {TAG_FILTERS.map((f) => (
              <option key={f.id} value={f.id}>
                专项：{f.label}
              </option>
            ))}
          </select>

          <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-0.5">
            <button
              type="button"
              onClick={() => setMode('blind')}
              className={`px-2.5 py-1 rounded-lg font-medium ${
                mode === 'blind' ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              🙈 实战盲听
            </button>
            <button
              type="button"
              onClick={() => setMode('follow')}
              className={`px-2.5 py-1 rounded-lg font-medium ${
                mode === 'follow' ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              👁️ 初学跟打
            </button>
          </div>

          <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-0.5">
            {(['en-GB', 'en-AU'] as const).map((ac) => (
              <button
                key={ac}
                type="button"
                onClick={() => {
                  setAccent(ac);
                  speakCurrent(speed, ac);
                }}
                className={`px-2.5 py-1 rounded-lg font-medium ${
                  accent === ac ? 'bg-slate-200 dark:bg-slate-800 font-bold' : ''
                }`}
              >
                {ac === 'en-GB' ? '🇬🇧 英音' : '🇦🇺 澳音'}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-slate-500">倍速：</span>
          {([1.0, 1.2, 1.4] as const).map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => {
                setSpeed(sp);
                speakCurrent(sp, accent);
              }}
              className={`px-2 py-1 rounded-lg border font-mono ${
                speed === sp
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'border-slate-300 dark:border-slate-700'
              }`}
            >
              {sp}x
            </button>
          ))}
        </div>
      </div>

      {/* Dictation Stage */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 text-center space-y-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 font-semibold">
              题 {(idx % filteredItems.length) + 1} / {filteredItems.length} · {currentItem.wordLimit}
            </span>
            <span className="text-emerald-600 dark:text-emerald-400 font-medium">
              本轮一次盲打命中：{sessionSolved}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => speakCurrent()}
              className="px-3.5 py-1.5 rounded-full bg-blue-600 text-white font-bold"
            >
              🔊 重播音频 (Tab)
            </button>
            <button
              type="button"
              onClick={triggerPeek}
              className="px-3 py-1.5 rounded-full border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              👀 偷看 1.2s (Shift+Tab)
            </button>
            <button
              type="button"
              onClick={moveNext}
              className="px-2.5 py-1.5 rounded-full border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              跳过 →
            </button>
          </div>
        </div>

        {/* Micro-context Cloze Sentence */}
        {hasContext && (
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm sm:text-base font-medium leading-relaxed max-w-2xl mx-auto">
            {currentItem.contextBefore}{' '}
            <span className="px-3 py-0.5 mx-1 rounded border-b-2 border-blue-600 font-mono font-bold text-blue-600 dark:text-blue-400">
              {typed || '________'}
            </span>{' '}
            {currentItem.contextAfter}
          </div>
        )}

        {/* Follow / Peek / Muscle-Memory Retype Target */}
        {mode === 'follow' || peeking || needsRetype ? (
          <div className="space-y-1">
            <div
              className={`text-2xl sm:text-3xl font-mono font-extrabold tracking-wider ${
                needsRetype ? 'text-amber-600 dark:text-amber-400' : ''
              }`}
            >
              {currentItem.word}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {currentItem.pos} {currentItem.phonetic} · {currentItem.zh}
            </div>
          </div>
        ) : (
          <div className="text-xs text-slate-500 dark:text-slate-400">
            🙈 纯盲听中（词性提示：<strong>{currentItem.pos}</strong> · 支持大小写宽容、英美双拼与括号可选冠词）
          </div>
        )}

        {/* Error Diff & Muscle-Memory Retype Prompt */}
        {needsRetype && diffFeedback && (
          <div className="max-w-lg mx-auto p-3.5 rounded-xl border border-amber-500/50 bg-amber-500/10 text-xs space-y-1.5">
            <div className="font-mono font-bold">
              拼写差异：
              {diffFeedback.segments.map((seg, sIdx) => {
                if (seg.type === 'eq') {
                  return (
                    <span key={sIdx} className="text-emerald-600 dark:text-emerald-400">
                      {seg.ch}
                    </span>
                  );
                }
                if (seg.type === 'missing') {
                  return (
                    <span
                      key={sIdx}
                      className="px-1 mx-0.5 rounded bg-red-500/20 text-red-600 dark:text-red-400 underline font-extrabold"
                    >
                      [漏:{seg.ch}]
                    </span>
                  );
                }
                return (
                  <span
                    key={sIdx}
                    className="px-0.5 mx-0.5 rounded bg-amber-500/20 text-amber-700 dark:text-amber-300 line-through"
                  >
                    {seg.ch}
                  </span>
                );
              })}
            </div>
            <div className="text-slate-600 dark:text-slate-300">归因：{diffFeedback.reasons.join(' · ')}</div>
            <div className="font-bold text-slate-900 dark:text-white">
              🔊 已自动重播正确发音！请对照上方正确词形原地完整重敲一遍以继续连播
            </div>
          </div>
        )}

        {/* Desktop Input vs Shared Anti-Cheat Touch Keyboard */}
        {!useSoftKeyboard ? (
          <div className="max-w-md mx-auto">
            <input
              ref={inputRef}
              type="text"
              value={typed}
              spellCheck={false}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              placeholder={
                needsRetype ? '请照着上方正确词形完整重敲一遍...' : '直接盲打输入（空格键正常输词组），Enter 判分...'
              }
              onChange={(e) => setTyped(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  void handleSubmit();
                } else if (e.key === 'Tab' && e.shiftKey) {
                  e.preventDefault();
                  triggerPeek();
                } else if (e.key === 'Tab') {
                  e.preventDefault();
                  speakCurrent();
                }
              }}
              className={`w-full text-center text-xl font-mono tracking-wider py-3 px-4 rounded-xl border-2 bg-slate-50 dark:bg-slate-950 focus:outline-none ${
                needsRetype
                  ? 'border-amber-500 focus:border-amber-500'
                  : 'border-slate-300 dark:border-slate-700 focus:border-blue-600'
              }`}
            />
          </div>
        ) : (
          <div className="space-y-3 text-left">
            <div
              className={`max-w-md mx-auto min-h-[48px] px-4 py-2 rounded-xl border-2 bg-slate-50 dark:bg-slate-950 flex items-center justify-center text-xl font-mono font-bold tracking-wider ${
                needsRetype ? 'border-amber-500' : 'border-blue-600'
              }`}
            >
              {typed || (
                <span className="text-xs font-normal tracking-normal text-slate-400">
                  点击下方大键帽盲打输入...
                </span>
              )}
            </div>
            <AntiCheatKeyboard
              onChar={(ch) => setTyped((prev) => prev + ch)}
              onBackspace={() => setTyped((prev) => prev.slice(0, -1))}
              onReplayAudio={() => speakCurrent()}
              onSubmit={() => void handleSubmit()}
              submitLabel="⏎ 判分"
            />
          </div>
        )}

        {onAdvanceFlow && sessionSolved >= 8 && (
          <div className="pt-2">
            <button
              type="button"
              onClick={onAdvanceFlow}
              className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold"
            >
              ✓ 本节听力达标，进入下一节阅读 TFNG →
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
