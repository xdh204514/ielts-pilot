import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { AntiCheatKeyboard } from '../components/AntiCheatKeyboard';
import {
  addOrGetFsrsCard,
  db,
  recordItemOutcome,
  recordMistakeEvent,
  recordPracticeActivity,
} from '../db/db';
import {
  buildListeningContextAndCloze,
  isListeningZhSpoilerItem,
} from '../db/schema';
import { playPronunciation } from '../engine/audioEngine';
import { gradeEnglishInput } from '../engine/gradeEnglishInput';
import { lookupWordSyllables } from '../engine/wordLookup';
import { playErrorThud, playKeyClick, playMilestoneChord, playSuccessDing } from '../engine/soundEffects';
import {
  computePureCharDiff,
  stripLeadingOptionalBracket,
  type PureSpellDiffResult,
} from '../engine/spellDiff';
import {
  normalizeSpellingRamp,
  spellingTierLabel,
  type SpellingRampState,
} from '../engine/spellingRamp';
import type { ErrorTag, UserProfileRecord } from '../types/pack';

interface ListeningViewProps {
  profile?: UserProfileRecord;
  initialFilterTag?: string;
  initialItemIds?: string[];
  activeLessonId?: string;
  useSoftKeyboard: boolean;
  onNotify: (msg: string) => void;
  onAdvanceFlow?: () => void;
}

export const ListeningView: React.FC<ListeningViewProps> = ({
  profile,
  initialFilterTag,
  initialItemIds,
  activeLessonId,
  useSoftKeyboard,
  onNotify,
  onAdvanceFlow,
}) => {
  const chapters = useLiveQuery(() => db.chapterMeta.where('tier').equals('listening_spell').toArray(), []);
  const allItems = useLiveQuery(() => db.listeningItems.toArray(), []);
  const progressRows = useLiveQuery(() => db.itemProgress.where('module').equals('listening').toArray(), []);

  const [viewMode, setViewMode] = useState<'chapters' | 'practice'>(
    initialFilterTag || (initialItemIds && initialItemIds.length > 0) || activeLessonId
      ? 'practice'
      : 'chapters'
  );
  const [activeChapterOrTag, setActiveChapterOrTag] = useState<string>(initialFilterTag || 'scene_accommodation');
  const [mistakesOnly, setMistakesOnly] = useState(false);

  const [mode, setMode] = useState<'auto' | 'follow' | 'masked' | 'blind'>('auto');
  const [showFollowLetters, setShowFollowLetters] = useState(false);
  const [speed, setSpeed] = useState<1.0 | 1.2 | 1.4>(profile?.defaultSpeed || 1.2);
  const [accent, setAccent] = useState<'en-GB' | 'en-US' | 'en-AU'>(profile?.accent || 'en-GB');

  const [idx, setIdx] = useState(0);
  const [typed, setTyped] = useState('');
  const [peeking, setPeeking] = useState(false);
  const [needsRetype, setNeedsRetype] = useState(false);
  const [shakeError, setShakeError] = useState(false);
  const [diffFeedback, setDiffFeedback] = useState<PureSpellDiffResult | null>(null);
  const [retypeSyllables, setRetypeSyllables] = useState<string | null>(null);

  useEffect(() => {
    if (!needsRetype || !diffFeedback) {
      setRetypeSyllables(null);
      return;
    }
    let alive = true;
    const rawTarget = diffFeedback.segments
      .filter((s) => s.type !== 'extra')
      .map((s) => s.ch)
      .join('');
    void lookupWordSyllables(rawTarget).then((syl) => {
      if (alive) setRetypeSyllables(syl);
    });
    return () => {
      alive = false;
    };
  }, [needsRetype, diffFeedback]);

  // Reflex latency & batch settlement metrics
  const promptShownAtRef = useRef<number>(Date.now());
  const firstKeyAtRef = useRef<number | null>(null);
  const [lastLatencyMs, setLastLatencyMs] = useState<number | null>(null);
  const [batchSolved, setBatchSolved] = useState(0);
  const [batchFirstTryOk, setBatchFirstTryOk] = useState(0);
  const [batchLatencySum, setBatchLatencySum] = useState(0);
  const [showSettlement, setShowSettlement] = useState(false);

  const hiddenInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (initialFilterTag || (initialItemIds && initialItemIds.length > 0) || activeLessonId) {
      if (initialFilterTag) setActiveChapterOrTag(initialFilterTag);
      setMistakesOnly(false);
      setViewMode('practice');
      setIdx(0);
      setBatchSolved(0);
      setBatchFirstTryOk(0);
      setShowSettlement(false);
    }
  }, [initialFilterTag, initialItemIds, activeLessonId]);

  const progressMap = useMemo(() => {
    const m = new Map<string, 'mastered' | 'mistake'>();
    for (const p of progressRows || []) {
      m.set(p.itemId, p.status);
    }
    return m;
  }, [progressRows]);

  const rampMap = useMemo(() => {
    const m = new Map<string, SpellingRampState>();
    for (const p of progressRows || []) {
      m.set(
        p.itemId,
        normalizeSpellingRamp({ tier: p.spellingTier, consecutiveCorrect: p.spellingStreak })
      );
    }
    return m;
  }, [progressRows]);

  const chapterStats = useMemo(() => {
    const stats: Record<string, { total: number; mastered: number; mistake: number }> = {};
    for (const item of allItems || []) {
      const cid = item.chapterId || 'scene_accommodation';
      if (!stats[cid]) stats[cid] = { total: 0, mastered: 0, mistake: 0 };
      stats[cid].total++;
      const st = progressMap.get(item.itemId);
      if (st === 'mastered') stats[cid].mastered++;
      else if (st === 'mistake') stats[cid].mistake++;
    }
    return stats;
  }, [allItems, progressMap]);

  const activeItems = useMemo(() => {
    if (!allItems) return [];
    if (initialItemIds && initialItemIds.length > 0) {
      const byId = new Map(allItems.map((x) => [x.itemId, x]));
      const ordered = initialItemIds.map((id) => byId.get(id)).filter((x): x is NonNullable<typeof x> => Boolean(x));
      if (ordered.length > 0) return ordered;
    }
    let pool = allItems.filter(
      (x) => x.chapterId === activeChapterOrTag || x.tags.includes(activeChapterOrTag)
    );
    if (pool.length === 0) pool = allItems;
    if (mistakesOnly) {
      const errPool = pool.filter((x) => progressMap.get(x.itemId) === 'mistake');
      if (errPool.length > 0) return errPool;
    }
    return pool;
  }, [activeChapterOrTag, allItems, initialItemIds, mistakesOnly, progressMap]);

  const currentItem = activeItems.length > 0 ? activeItems[idx % activeItems.length] : null;

  const speakCurrent = useCallback(
    (overrideSpeed?: number, overrideAccent?: 'en-GB' | 'en-US' | 'en-AU') => {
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

  const focusStageInput = useCallback(() => {
    if (!useSoftKeyboard) {
      window.setTimeout(() => hiddenInputRef.current?.focus(), 25);
    }
  }, [useSoftKeyboard]);

  useEffect(() => {
    setShowFollowLetters(false);
    if (viewMode !== 'practice' || !currentItem || showSettlement) return;
    promptShownAtRef.current = Date.now();
    firstKeyAtRef.current = null;
    speakCurrent();
    focusStageInput();
  }, [currentItem?.itemId, showSettlement, viewMode]); // eslint-disable-line react-hooks/exhaustive-deps

  const triggerPeek = useCallback(() => {
    setPeeking(true);
    window.setTimeout(() => setPeeking(false), 1300);
    focusStageInput();
  }, [focusStageInput]);

  const handleTypedChange = useCallback((nextVal: string) => {
    if (nextVal.length > 0 && firstKeyAtRef.current === null) {
      firstKeyAtRef.current = Date.now();
    }
    playKeyClick();
    setTyped(nextVal);
  }, []);

  const handleSubmit = useCallback(async () => {
    if (!currentItem) return;
    const cleanVal = typed.trim();

    if (gradeEnglishInput(cleanVal, { acceptedAnswers: currentItem.answers }).isCorrect) {
      playSuccessDing();
      const latency = firstKeyAtRef.current
        ? Math.max(180, firstKeyAtRef.current - promptShownAtRef.current)
        : 1200;
      setLastLatencyMs(latency);

      if (!needsRetype) {
        const isSlow = latency > 2800;
        await recordItemOutcome({
          itemId: currentItem.itemId,
          module: 'listening',
          chapterId: currentItem.chapterId,
          isCorrect: true,
          latencyMs: latency,
          lessonId: activeLessonId,
        });
        if (isSlow) {
          await recordMistakeEvent({
            module: 'listening',
            itemId: currentItem.itemId,
            target: currentItem.answers[0],
            userInput: cleanVal,
            errorTags: ['slow_reflex'],
            deviceType: useSoftKeyboard ? 'touch-pad' : 'desktop-kb',
          });
        }
        setBatchFirstTryOk((c) => c + 1);
        setBatchLatencySum((s) => s + latency);
      }

      const nextSolved = batchSolved + 1;
      await recordPracticeActivity({
        field: 'listeningCount',
        delta: 1,
        completedStepId: nextSolved >= 10 ? 'step_listening' : undefined,
      });

      setTyped('');
      setNeedsRetype(false);
      setDiffFeedback(null);

      if (nextSolved >= 15) {
        playMilestoneChord();
        setBatchSolved(15);
        setShowSettlement(true);
      } else {
        setBatchSolved(nextSolved);
        setIdx((i) => i + 1);
        focusStageInput();
      }
      return;
    }

    // Spelling Error -> Shake + Audio Replay + Muscle-Memory Retype
    playErrorThud();
    setShakeError(true);
    window.setTimeout(() => setShakeError(false), 360);

    const diff = computePureCharDiff(currentItem.answers[0], cleanVal);
    setDiffFeedback(diff);

    if (!needsRetype) {
      await recordItemOutcome({
        itemId: currentItem.itemId,
        module: 'listening',
        chapterId: currentItem.chapterId,
        isCorrect: false,
        lessonId: activeLessonId,
      });
      const tags: ErrorTag[] = diff.errorTags;
      await recordMistakeEvent({
        module: 'listening',
        itemId: currentItem.itemId,
        target: currentItem.answers[0],
        userInput: cleanVal,
        errorTags: tags,
        deviceType: useSoftKeyboard ? 'touch-pad' : 'desktop-kb',
      });

      const cleanWord = stripLeadingOptionalBracket(currentItem.answers[0]);
      const { contextSentence: fullSentence, frontClozeSentence } = buildListeningContextAndCloze({
        word: cleanWord,
        answers: currentItem.answers,
        contextBefore: currentItem.contextBefore,
        contextAfter: currentItem.contextAfter,
      });
      const res = await addOrGetFsrsCard({
        itemId: currentItem.itemId,
        source: `听力错词 · ${currentItem.chapterTitle.split(' ')[0]}`,
        snapshot: {
          word: cleanWord,
          cardKind: 'listening_spell',
          prompt: `${currentItem.pos} ${currentItem.zh.split('（')[0]}`,
          answers: currentItem.answers,
          phonetic: currentItem.phonetic,
          pos: currentItem.pos,
          zhHint: currentItem.zh,
          contextSentence: fullSentence,
          frontClozeSentence,
          detail: currentItem.zh,
        },
        encounter: fullSentence
          ? { sourceLabel: `雅思听力 · ${currentItem.chapterTitle.split(' ')[0]}`, sentence: fullSentence }
          : undefined,
      });
      if (res.created) {
        onNotify(`已将易错词「${currentItem.word}」自动加入复习计划`);
      }
    }

    setNeedsRetype(true);
    setTyped('');
    speakCurrent();
    focusStageInput();
  }, [activeLessonId, batchSolved, currentItem, focusStageInput, needsRetype, onNotify, speakCurrent, typed, useSoftKeyboard]);

  // ==================== VIEW 1: CLEAN UNIFIED SCENARIO DIRECTORY LIST ====================
  if (viewMode === 'chapters') {
    const totalWords = allItems?.length || 0;
    const totalScenes = chapters?.length || 0;
    const totalMastered = Object.values(chapterStats).reduce((s, x) => s + x.mastered, 0);
    const totalMistakes = Object.values(chapterStats).reduce((s, x) => s + x.mistake, 0);

    return (
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden animate-fade-up">
        <div className="p-5 border-b border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h2 className="text-base font-extrabold">🎧 听力拼写核心词（{totalScenes} 个场景 · {totalWords} 词）</h2>
            <p className="text-xs text-slate-500">
              每组 15 词微闯关，拼错即刻原音纠偏并自动汇入复习曲线
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="px-3 py-1 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-bold">
              已掌握 {totalMastered}
            </span>
            {totalMistakes > 0 && (
              <span className="px-3 py-1 rounded-lg bg-amber-500/10 text-amber-700 dark:text-amber-300 font-bold">
                错词 {totalMistakes}
              </span>
            )}
          </div>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
          {(chapters || []).map((ch) => {
            const st = chapterStats[ch.chapterId] || { total: ch.itemCount, mastered: 0, mistake: 0 };
            const pct = Math.min(100, Math.round((st.mastered / Math.max(1, st.total)) * 100));

            return (
              <div
                key={ch.chapterId}
                className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition"
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold truncate" title={ch.title}>
                      {ch.title}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[11px] font-mono text-slate-500 shrink-0">
                      {st.total} 词
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 truncate" title={ch.subtitle}>
                    {ch.subtitle}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0 text-xs">
                  <div className="hidden sm:flex items-center gap-2 w-28">
                    <div className="flex-1 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="font-mono text-[11px] text-slate-400 w-8 text-right">{pct}%</span>
                  </div>

                  {st.mistake > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveChapterOrTag(ch.chapterId);
                        setMistakesOnly(true);
                        setIdx(0);
                        setBatchSolved(0);
                        setBatchFirstTryOk(0);
                        setShowSettlement(false);
                        setViewMode('practice');
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-amber-500/12 text-amber-700 dark:text-amber-300 font-bold"
                    >
                      错词 ({st.mistake})
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setActiveChapterOrTag(ch.chapterId);
                      setMistakesOnly(false);
                      setIdx(0);
                      setBatchSolved(0);
                      setBatchFirstTryOk(0);
                      setBatchLatencySum(0);
                      setShowSettlement(false);
                      setViewMode('practice');
                    }}
                    className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition"
                  >
                    {st.mastered > 0 ? '继续' : '开练'} →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ==================== VIEW 2: QWERTY-LEARNER TACTILE DICTATION STAGE ====================
  if (!currentItem) {
    return <div className="p-10 text-center text-xs text-slate-500">正在准备本章音频与词条...</div>;
  }

  if (showSettlement) {
    const accuracy = Math.round((batchFirstTryOk / 15) * 100);
    const avgReflexSec = batchFirstTryOk > 0 ? (batchLatencySum / batchFirstTryOk / 1000).toFixed(2) : '—';

    return (
      <div className="rounded-3xl border border-emerald-500/40 bg-white dark:bg-slate-900 p-8 text-center space-y-5 shadow-sm animate-fade-up">
        <div className="text-4xl">🎯</div>
        <div className="text-xl font-extrabold">本组 15 词听写练习完成！</div>
        <div className="grid grid-cols-3 gap-3 max-w-md mx-auto text-xs">
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950">
            <div className="text-slate-500">一次听写准确率</div>
            <div className="text-xl font-extrabold text-emerald-600 mt-1">{accuracy}%</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950">
            <div className="text-slate-500">平均首键反应</div>
            <div className="text-xl font-extrabold text-blue-600 mt-1">{avgReflexSec}s</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950">
            <div className="text-slate-500">错词纠偏入库</div>
            <div className="text-xl font-extrabold text-amber-600 mt-1">{15 - batchFirstTryOk} 词</div>
          </div>
        </div>
        <div className="flex flex-wrap justify-center gap-3 pt-2 text-xs">
          <button
            type="button"
            onClick={() => {
              setBatchSolved(0);
              setBatchFirstTryOk(0);
              setBatchLatencySum(0);
              setShowSettlement(false);
              setIdx((i) => i + 1);
            }}
            className="px-5 py-2.5 rounded-2xl bg-blue-600 text-white font-bold"
          >
            继续下一组 15 词 →
          </button>
          <button
            type="button"
            onClick={() => setViewMode('chapters')}
            className="px-4 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 font-semibold"
          >
            返回场景地图
          </button>
          {onAdvanceFlow && (
            <button
              type="button"
              onClick={onAdvanceFlow}
              className="px-5 py-2.5 rounded-2xl bg-emerald-600 text-white font-bold"
            >
              进入第 3 节双栏阅读 →
            </button>
          )}
        </div>
      </div>
    );
  }

  const canonicalTarget = stripLeadingOptionalBracket(currentItem.answers[0]);
  const itemRamp = rampMap.get(currentItem.itemId) ?? { tier: 1 as const, consecutiveCorrect: 0 };
  const activeTier: 1 | 2 | 3 =
    mode === 'auto'
      ? itemRamp.tier
      : mode === 'follow'
        ? 1
        : mode === 'masked'
          ? 2
          : 3;
  const tierMeta = spellingTierLabel(activeTier);
  const showTargetLetters =
    mode === 'follow' || (activeTier === 1 && showFollowLetters) || peeking || needsRetype;
  const showMaskedFirstLetter = (activeTier === 2 || (activeTier === 1 && mode === 'auto' && !showFollowLetters)) && !showTargetLetters;
  const hasContext = Boolean(currentItem.contextBefore || currentItem.contextAfter);

  return (
    <div className="space-y-4 animate-fade-up" onClick={focusStageInput}>
      {/* Top Ergonomic Bar */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setViewMode('chapters');
            }}
            className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-bold"
          >
            ← 章节地图
          </button>
          <span
            className="font-bold text-slate-700 dark:text-slate-200 truncate max-w-[220px]"
            title={currentItem.chapterTitle}
          >
            {currentItem.chapterTitle}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2" onClick={(e) => e.stopPropagation()}>
          <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-0.5">
            {(
              [
                ['auto', '📶 三档爬坡'],
                ['follow', '1·跟打'],
                ['masked', '2·遮盖'],
                ['blind', '3·纯听写'],
              ] as const
            ).map(([mKey, mLabel]) => (
              <button
                key={mKey}
                type="button"
                onClick={() => {
                  setMode(mKey);
                  focusStageInput();
                }}
                className={`px-2 py-1 rounded-lg font-semibold ${
                  mode === mKey ? 'bg-blue-600 text-white' : ''
                }`}
              >
                {mLabel}
              </button>
            ))}
          </div>

          <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-0.5">
            {(['en-GB', 'en-AU'] as const).map((ac) => (
              <button
                key={ac}
                type="button"
                onClick={() => {
                  setAccent(ac);
                  speakCurrent(speed, ac);
                  focusStageInput();
                }}
                className={`px-2.5 py-1 rounded-lg font-semibold ${
                  accent === ac ? 'bg-white dark:bg-slate-900 shadow-2xs' : ''
                }`}
              >
                {ac === 'en-GB' ? '🇬🇧 英音' : '🇦🇺 澳音'}
              </button>
            ))}
          </div>

          <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-0.5 font-mono">
            {([1.0, 1.2, 1.4] as const).map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => {
                  setSpeed(sp);
                  speakCurrent(sp, accent);
                  focusStageInput();
                }}
                className={`px-2 py-1 rounded-lg font-bold ${
                  speed === sp ? 'bg-blue-600 text-white' : ''
                }`}
              >
                {sp}x
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Qwerty-Learner Center Stage */}
      <div
        className={`rounded-3xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-10 text-center space-y-6 shadow-xs relative ${
          shakeError ? 'animate-shake border-red-400' : ''
        }`}
      >
        {/* Top Progress Dots & Reflex Badge */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <div className="flex gap-1">
              {Array.from({ length: 15 }).map((_, i) => (
                <span
                  key={i}
                  className={`w-2 h-2 rounded-full transition ${
                    i < batchSolved ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-800'
                  }`}
                />
              ))}
            </div>
            <span className="font-mono text-slate-500">本组 {batchSolved}/15</span>
            <span
              className="px-2 py-0.5 rounded-full bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 font-bold text-[11px]"
              title={tierMeta.desc}
            >
              {tierMeta.badge}
              {activeTier < 3 ? ` · 连对 ${itemRamp.consecutiveCorrect}/2 升档` : ''}
            </span>
            {lastLatencyMs !== null && (
              <span
                className={`px-2 py-0.5 rounded-full font-mono text-[11px] ${
                  lastLatencyMs <= 2000
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                    : 'bg-amber-500/10 text-amber-700 dark:text-amber-400'
                }`}
              >
                ⚡ 上词反应 {(lastLatencyMs / 1000).toFixed(2)}s
              </span>
            )}
          </div>

          <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => {
                speakCurrent();
                focusStageInput();
              }}
              className="px-3.5 py-1.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-bold"
            >
              🔊 重听 (Tab)
            </button>
            <button
              type="button"
              onClick={triggerPeek}
              className="px-3 py-1.5 rounded-full border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium"
            >
              👀 提示 (Shift+Tab)
            </button>
          </div>
        </div>

        {/* Context Sentence Cloze Card (if present) */}
        {hasContext && (
          <div
            data-no-context-ai={!showTargetLetters && !needsRetype ? 'true' : undefined}
            className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm sm:text-base font-medium leading-relaxed max-w-2xl mx-auto"
          >
            <div className="text-[11px] font-mono font-bold text-blue-600 dark:text-blue-400 mb-1">
              审题字数要求：{currentItem.wordLimit}
            </div>
            {currentItem.contextBefore}{' '}
            <span className="px-3 py-0.5 mx-1 rounded border-b-2 border-blue-600 font-mono font-bold text-blue-600 dark:text-blue-400">
              {typed || '________'}
            </span>{' '}
            {currentItem.contextAfter}
          </div>
        )}

        {/* Giant Qwerty-Learner Letter-by-Letter Interactive Stage */}
        <div className="py-4 space-y-3">
          {showTargetLetters ? (
            <div className="flex flex-wrap justify-center gap-1 sm:gap-1.5 font-mono text-3xl sm:text-5xl font-extrabold tracking-wide">
              {canonicalTarget.split('').map((ch, cIdx) => {
                const typedCh = typed[cIdx];
                let colorCls = 'text-slate-300 dark:text-slate-600 border-slate-200 dark:border-slate-800';
                if (typedCh !== undefined) {
                  if (typedCh.toLowerCase() === ch.toLowerCase()) {
                    colorCls = 'text-emerald-600 dark:text-emerald-400 border-emerald-500';
                  } else {
                    colorCls = 'text-red-600 dark:text-red-400 border-red-500 bg-red-500/10 rounded-lg';
                  }
                } else if (cIdx === typed.length) {
                  colorCls = 'text-slate-800 dark:text-slate-100 border-blue-600';
                }
                return (
                  <span
                    key={cIdx}
                    className={`min-w-[22px] sm:min-w-[34px] pb-1 border-b-4 text-center transition-colors ${colorCls}`}
                  >
                    {ch === ' ' ? '␣' : ch}
                  </span>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2 font-mono text-3xl sm:text-5xl font-extrabold">
              {Array.from({ length: Math.max(canonicalTarget.length, typed.length) }).map((_, cIdx) => {
                const userCh = typed[cIdx];
                const isCursor = cIdx === typed.length;
                const isFirstReveal =
                  showMaskedFirstLetter &&
                  !userCh &&
                  (cIdx === 0 || canonicalTarget[cIdx - 1] === ' ') &&
                  cIdx < canonicalTarget.length;
                return (
                  <span
                    key={cIdx}
                    className={`min-w-[24px] sm:min-w-[36px] h-12 sm:h-16 flex items-center justify-center border-b-4 transition ${
                      userCh
                        ? 'border-blue-600 text-slate-900 dark:text-white'
                        : isFirstReveal
                          ? 'border-indigo-400 text-indigo-400/80'
                          : isCursor
                            ? 'border-blue-500 animate-pulse text-blue-500'
                            : 'border-slate-200 dark:border-slate-800 text-transparent'
                    }`}
                  >
                    {userCh ? (userCh === ' ' ? '␣' : userCh) : isFirstReveal ? canonicalTarget[cIdx] : '_'}
                  </span>
                );
              })}
            </div>
          )}

          {/* Phonetic & POS / Meaning Clue */}
          <div className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 pt-1 space-y-2">
            {showTargetLetters ? (
              <div>
                <strong className="font-mono">{currentItem.phonetic}</strong> · {currentItem.pos} {currentItem.zh}
              </div>
            ) : activeTier === 1 && mode === 'auto' ? (
              <div className="space-y-2">
                <div>
                  <strong>1档建形</strong> ·{' '}
                  {isListeningZhSpoilerItem(currentItem)
                    ? `词性 ${currentItem.pos}（数字/金额/日期纯听写，不提前显示中文）`
                    : `${currentItem.pos} ${currentItem.zh}`}{' '}
                  · 首字母已提示 · 共 {canonicalTarget.length} 个字符（默认隐藏完整拼写，听音补全按 Enter 提交）
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowFollowLetters((v) => !v);
                    focusStageInput();
                  }}
                  className="px-3 py-1 rounded-xl border border-indigo-500/35 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 text-xs font-bold hover:bg-indigo-500/15 transition"
                >
                  👁️ 显示完整字母（跟打辅助）
                </button>
              </div>
            ) : showMaskedFirstLetter ? (
              <div>
                <strong>2档遮盖默写</strong> · 词性 {currentItem.pos} · 首字母已提示 · 共 {canonicalTarget.length} 个字符（听音补全，按 Enter 提交）
              </div>
            ) : (
              <div>
                <strong>3档纯听写</strong> · 词性 {currentItem.pos} · 共 {canonicalTarget.length} 个字符（纯听音输入，按 Enter 提交）
              </div>
            )}
            {activeTier === 1 && mode === 'auto' && showFollowLetters && !needsRetype && (
              <div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowFollowLetters(false);
                    focusStageInput();
                  }}
                  className="px-3 py-1 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-500 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  🙈 隐藏完整字母
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Muscle-Memory Error Feedback Banner */}
        {needsRetype && diffFeedback && (
          <div className="max-w-lg mx-auto p-3.5 rounded-2xl border border-amber-500/40 bg-amber-500/10 text-xs space-y-1.5 animate-fade-up">
            <div className="font-mono font-bold text-sm">
              刚才拼写差异：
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
            {retypeSyllables && (
              <div className="font-mono text-xs text-violet-700 dark:text-violet-300 font-bold">
                ✂️ 音节切拍参考：{retypeSyllables}
              </div>
            )}
            <div className="font-semibold text-slate-800 dark:text-slate-200">
              🔊 已重播正确读音（{diffFeedback.reasons.join(' · ')}），请对照上方字母完整敲对一遍继续
            </div>
          </div>
        )}

        {/* Hidden / Transparent Desktop Keyboard Receiver vs Touch Anti-Cheat Keyboard */}
        {!useSoftKeyboard ? (
          <div className="max-w-xs mx-auto">
            <input
              ref={hiddenInputRef}
              type="text"
              value={typed}
              spellCheck={false}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              onChange={(e) => handleTypedChange(e.target.value)}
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
              placeholder="在此输入听到的英文，按 Enter 提交..."
              className="w-full text-center text-xs py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 text-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>
        ) : (
          <div className="pt-2 text-left" onClick={(e) => e.stopPropagation()}>
            <AntiCheatKeyboard
              onChar={(ch) => handleTypedChange(typed + ch)}
              onBackspace={() => setTyped((prev) => prev.slice(0, -1))}
              onReplayAudio={() => speakCurrent()}
              onSubmit={() => void handleSubmit()}
              submitLabel="⏎ 判分"
            />
          </div>
        )}
      </div>
    </div>
  );
};
