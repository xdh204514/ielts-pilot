import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Headphones,
  Scissors,
  SlidersHorizontal,
  Target,
  Volume2,
  Zap,
} from 'lucide-react';
import { AntiCheatKeyboard } from '../components/AntiCheatKeyboard';
import { HydraulicCollapse } from '../components/FluidMotion';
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
      <div className="max-w-4xl mx-auto surface-card rounded-2xl overflow-hidden animate-fade-up">
        <div className="p-5 sm:p-6 border-b border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-[var(--ink-primary)] inline-flex items-center gap-2">
              <Headphones
                className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0"
                aria-hidden="true"
              />
              <span>
                听力拼写核心词（{totalScenes} 个场景 · {totalWords} 词）
              </span>
            </h2>
            <p className="text-xs text-[var(--ink-secondary)]">
              每组 15 词微闯关，拼错即刻原音纠偏并自动汇入复习曲线
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium tabular-nums">
              已掌握 {totalMastered}
            </span>
            {totalMistakes > 0 && (
              <span className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-[var(--status-warning)] font-medium tabular-nums">
                错词 {totalMistakes}
              </span>
            )}
          </div>
        </div>

        <div className="divide-y divide-[var(--border-hairline)]">
          {(chapters || []).map((ch) => {
            const st = chapterStats[ch.chapterId] || { total: ch.itemCount, mastered: 0, mistake: 0 };
            const pct = Math.min(100, Math.round((st.mastered / Math.max(1, st.total)) * 100));

            return (
              <div
                key={ch.chapterId}
                className="px-5 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3 hover:bg-[var(--surface-inset)]/50 transition"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className="text-[15px] font-semibold text-[var(--ink-primary)] truncate"
                      title={ch.title}
                    >
                      {ch.title}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-xs font-mono font-medium text-[var(--ink-muted)] shrink-0 tabular-nums">
                      {st.total} 词
                    </span>
                  </div>
                  <p className="text-xs text-[var(--ink-secondary)] truncate" title={ch.subtitle}>
                    {ch.subtitle}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0 text-xs">
                  <div className="hidden sm:flex items-center gap-2 w-28">
                    <div className="flex-1 h-1.5 rounded-full bg-[var(--surface-inset)] overflow-hidden">
                      <div
                        className="h-full bg-[var(--brand-primary)] rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="font-mono text-xs text-[var(--ink-muted)] w-9 text-right tabular-nums">
                      {pct}%
                    </span>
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
                      className="min-h-[38px] px-3 py-1.5 rounded-[10px] border border-[var(--status-warning)]/40 bg-[var(--status-warning)]/[0.08] text-[var(--status-warning)] font-medium transition active:scale-[0.99]"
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
                    className="min-h-[38px] px-3.5 py-1.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium inline-flex items-center gap-1.5 transition active:scale-[0.99]"
                  >
                    <span>{st.mastered > 0 ? '继续' : '开练'}</span>
                    <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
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
    return (
      <div className="p-10 text-center text-xs text-[var(--ink-muted)]">
        正在准备本章音频与词条...
      </div>
    );
  }

  if (showSettlement) {
    const accuracy = Math.round((batchFirstTryOk / 15) * 100);
    const avgReflexSec = batchFirstTryOk > 0 ? (batchLatencySum / batchFirstTryOk / 1000).toFixed(2) : '—';

    return (
      <div className="max-w-2xl mx-auto surface-card rounded-2xl p-6 sm:p-8 text-center space-y-6 animate-fade-up">
        <div className="w-12 h-12 rounded-2xl bg-[var(--surface-inset)] mx-auto flex items-center justify-center">
          <Target
            className="w-6 h-6 stroke-[1.75] text-[var(--status-success)]"
            aria-hidden="true"
          />
        </div>
        <div className="text-xl font-bold text-[var(--ink-primary)]">
          本组 15 词听写练习完成
        </div>
        <div className="grid grid-cols-3 divide-x divide-[var(--border-hairline)] border-y border-[var(--border-hairline)] py-4 max-w-lg mx-auto text-xs">
          <div className="px-3">
            <div className="text-[var(--ink-muted)]">一次听写准确率</div>
            <div className="text-xl font-bold text-[var(--status-success)] mt-1 tabular-nums">
              {accuracy}%
            </div>
          </div>
          <div className="px-3">
            <div className="text-[var(--ink-muted)]">平均首键反应</div>
            <div className="text-xl font-bold text-[var(--ink-primary)] mt-1 tabular-nums">
              {avgReflexSec}s
            </div>
          </div>
          <div className="px-3">
            <div className="text-[var(--ink-muted)]">错词纠偏入库</div>
            <div className="text-xl font-bold text-[var(--status-warning)] mt-1 tabular-nums">
              {15 - batchFirstTryOk} 词
            </div>
          </div>
        </div>
        <div className="flex flex-wrap justify-center gap-3 pt-1 text-sm">
          <button
            type="button"
            onClick={() => {
              setBatchSolved(0);
              setBatchFirstTryOk(0);
              setBatchLatencySum(0);
              setShowSettlement(false);
              setIdx((i) => i + 1);
            }}
            className="min-h-[44px] px-5 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium inline-flex items-center gap-1.5 transition active:scale-[0.99]"
          >
            <span>继续下一组 15 词</span>
            <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode('chapters')}
            className="btn-editorial-secondary min-h-[44px] px-4 py-2.5 rounded-[10px] font-medium"
          >
            返回场景地图
          </button>
          {onAdvanceFlow && (
            <button
              type="button"
              onClick={onAdvanceFlow}
              className="btn-editorial-secondary min-h-[44px] px-5 py-2.5 rounded-[10px] font-medium inline-flex items-center gap-1.5"
            >
              <span>进入第 3 节双栏阅读</span>
              <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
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
    <div className="max-w-3xl mx-auto space-y-4 animate-fade-up" onClick={focusStageInput}>
      {/* Top Ergonomic Bar */}
      <div className="surface-card rounded-2xl p-2.5 sm:px-4 flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setViewMode('chapters');
            }}
            className="btn-editorial-secondary px-3 py-1.5 rounded-[10px] font-medium inline-flex items-center gap-1.5 shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            <span>章节地图</span>
          </button>
          <span
            className="font-semibold text-[var(--ink-primary)] truncate max-w-[220px]"
            title={currentItem.chapterTitle}
          >
            {currentItem.chapterTitle}
          </span>
        </div>

        <div
          className="flex flex-nowrap sm:flex-wrap items-center gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden max-w-full"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="inline-flex shrink-0 rounded-[10px] bg-[var(--surface-inset)] p-1">
            {(
              [
                ['auto', '三档爬坡'],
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
                className={`px-2.5 py-1 rounded-md font-medium inline-flex items-center gap-1 whitespace-nowrap transition-colors ${
                  mode === mKey
                    ? 'bg-[var(--surface-card)] text-[var(--brand-text)] shadow-2xs'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {mKey === 'auto' && (
                  <SlidersHorizontal className="w-3 h-3 stroke-[1.75]" aria-hidden="true" />
                )}
                <span>{mLabel}</span>
              </button>
            ))}
          </div>

          <div className="inline-flex shrink-0 rounded-[10px] bg-[var(--surface-inset)] p-1">
            {(['en-GB', 'en-AU'] as const).map((ac) => (
              <button
                key={ac}
                type="button"
                onClick={() => {
                  setAccent(ac);
                  speakCurrent(speed, ac);
                  focusStageInput();
                }}
                className={`px-2.5 py-1 rounded-md font-medium whitespace-nowrap transition-colors ${
                  accent === ac
                    ? 'bg-[var(--surface-card)] text-[var(--brand-text)] shadow-2xs'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {ac === 'en-GB' ? 'UK 英音' : 'AU 澳音'}
              </button>
            ))}
          </div>

          <div className="inline-flex shrink-0 rounded-[10px] bg-[var(--surface-inset)] p-1 font-mono tabular-nums">
            {([1.0, 1.2, 1.4] as const).map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => {
                  setSpeed(sp);
                  speakCurrent(sp, accent);
                  focusStageInput();
                }}
                className={`px-2 py-1 rounded-md font-medium whitespace-nowrap transition-colors ${
                  speed === sp
                    ? 'bg-[var(--surface-card)] text-[var(--brand-text)] shadow-2xs'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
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
        className={`surface-card rounded-2xl p-4 sm:p-10 text-center space-y-4 sm:space-y-6 relative ${
          shakeError ? 'animate-shake border-[var(--status-danger)]' : ''
        }`}
      >
        {/* Top Progress Dots & Reflex Badge */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex gap-1">
              {Array.from({ length: 15 }).map((_, i) => (
                <span
                  key={i}
                  className={`w-2 h-2 rounded-full transition ${
                    i < batchSolved ? 'bg-[var(--brand-primary)]' : 'bg-[var(--surface-inset)]'
                  }`}
                />
              ))}
            </div>
            <span className="font-mono text-[var(--ink-muted)] tabular-nums">
              本组 {batchSolved}/15
            </span>
            <span
              className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium text-xs"
              title={tierMeta.desc}
            >
              {tierMeta.badge}
              {activeTier < 3 ? ` · 连对 ${itemRamp.consecutiveCorrect}/2 升档` : ''}
            </span>
            {lastLatencyMs !== null && (
              <span
                className={`px-2 py-0.5 rounded-md bg-[var(--surface-inset)] font-mono text-xs inline-flex items-center gap-1 tabular-nums ${
                  lastLatencyMs <= 2000
                    ? 'text-[var(--status-success)]'
                    : 'text-[var(--status-warning)]'
                }`}
              >
                <Zap className="w-3 h-3 stroke-[1.75]" aria-hidden="true" />
                <span>上词反应 {(lastLatencyMs / 1000).toFixed(2)}s</span>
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
              className="min-h-[38px] px-3.5 py-1.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium inline-flex items-center gap-1.5 transition active:scale-[0.99]"
            >
              <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>重听 (Tab)</span>
            </button>
            <button
              type="button"
              onClick={triggerPeek}
              className="btn-editorial-secondary min-h-[38px] px-3 py-1.5 rounded-[10px] font-medium inline-flex items-center gap-1.5"
            >
              <Eye className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>提示 (Shift+Tab)</span>
            </button>
          </div>
        </div>

        {/* Context Sentence Cloze Card (if present) */}
        {hasContext && (
          <div
            data-no-context-ai={!showTargetLetters && !needsRetype ? 'true' : undefined}
            className="border-l-2 border-[var(--brand-text)] pl-4 py-1.5 text-left max-w-2xl mx-auto space-y-1"
          >
            <div className="text-xs font-mono font-medium text-[var(--ink-muted)]">
              审题字数要求：{currentItem.wordLimit}
            </div>
            <div className="font-editorial-serif text-[16px] sm:text-[17px] leading-[1.75] text-[var(--ink-primary)]">
              {currentItem.contextBefore}{' '}
              <span className="px-2.5 py-0.5 mx-1 rounded-md bg-[var(--brand-subtle)] border-b-2 border-[var(--brand-text)] font-sans font-mono text-[15px] font-medium text-[var(--brand-text)]">
                {typed || '________'}
              </span>{' '}
              {currentItem.contextAfter}
            </div>
          </div>
        )}

        {/* Giant Qwerty-Learner Letter-by-Letter Interactive Stage */}
        <div className="py-4 space-y-4">
          {showTargetLetters ? (
            <div className="flex flex-wrap justify-center gap-1 sm:gap-1.5 font-mono text-3xl sm:text-5xl font-bold tracking-wide">
              {canonicalTarget.split('').map((ch, cIdx) => {
                const typedCh = typed[cIdx];
                let colorCls = 'text-[var(--ink-muted)]/40 border-[var(--border-hairline)]';
                if (typedCh !== undefined) {
                  if (typedCh.toLowerCase() === ch.toLowerCase()) {
                    colorCls = 'text-[var(--status-success)] border-[var(--status-success)]';
                  } else {
                    colorCls =
                      'text-[var(--status-danger)] border-[var(--status-danger)] bg-[var(--status-danger)]/10 rounded-md';
                  }
                } else if (cIdx === typed.length) {
                  colorCls = 'text-[var(--ink-primary)] border-[var(--brand-text)]';
                }
                return (
                  <span
                    key={cIdx}
                    className={`min-w-[22px] sm:min-w-[34px] pb-1 border-b-2 text-center transition-colors ${colorCls}`}
                  >
                    {ch === ' ' ? '·' : ch}
                  </span>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2 font-mono text-3xl sm:text-5xl font-bold">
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
                    className={`min-w-[24px] sm:min-w-[36px] h-12 sm:h-16 flex items-center justify-center border-b-2 transition ${
                      userCh
                        ? 'border-[var(--brand-text)] text-[var(--ink-primary)]'
                        : isFirstReveal
                          ? 'border-[var(--brand-text)]/60 text-[var(--brand-text)]'
                          : isCursor
                            ? 'border-[var(--brand-text)] animate-pulse text-[var(--brand-text)]'
                            : 'border-[var(--border-strong)] text-transparent'
                    }`}
                  >
                    {userCh ? (userCh === ' ' ? '·' : userCh) : isFirstReveal ? canonicalTarget[cIdx] : '_'}
                  </span>
                );
              })}
            </div>
          )}

          {/* Phonetic & POS / Meaning Clue */}
          <div className="text-xs sm:text-sm text-[var(--ink-secondary)] pt-1 space-y-2.5">
            {showTargetLetters ? (
              <div>
                <strong className="font-mono text-[var(--ink-primary)]">{currentItem.phonetic}</strong> ·{' '}
                {currentItem.pos} {currentItem.zh}
              </div>
            ) : activeTier === 1 && mode === 'auto' ? (
              <div className="space-y-2.5">
                <div>
                  <strong className="text-[var(--ink-primary)]">1档建形</strong> ·{' '}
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
                  className="btn-editorial-secondary px-3 py-1.5 rounded-[10px] text-xs font-medium inline-flex items-center gap-1.5"
                >
                  <Eye className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>显示完整字母（跟打辅助）</span>
                </button>
              </div>
            ) : showMaskedFirstLetter ? (
              <div>
                <strong className="text-[var(--ink-primary)]">2档遮盖默写</strong> · 词性{' '}
                {currentItem.pos} · 首字母已提示 · 共 {canonicalTarget.length} 个字符（听音补全，按 Enter 提交）
              </div>
            ) : (
              <div>
                <strong className="text-[var(--ink-primary)]">3档纯听写</strong> · 词性{' '}
                {currentItem.pos} · 共 {canonicalTarget.length} 个字符（纯听音输入，按 Enter 提交）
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
                  className="btn-editorial-secondary px-3 py-1.5 rounded-[10px] text-xs font-medium inline-flex items-center gap-1.5"
                >
                  <EyeOff className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                  <span>隐藏完整字母</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Muscle-Memory Error Feedback Callout (de-boxed scholarly left rule) */}
        <HydraulicCollapse
          open={Boolean(needsRetype && diffFeedback)}
          itemKey={currentItem.itemId}
        >
          {diffFeedback && (
            <div className="max-w-lg mx-auto border-l-2 border-[var(--status-warning)] pl-4 py-1.5 text-left text-xs space-y-1.5">
              <div className="font-mono font-semibold text-sm text-[var(--ink-primary)]">
                刚才拼写差异：
                {diffFeedback.segments.map((seg, sIdx) => {
                  if (seg.type === 'eq') {
                    return (
                      <span key={sIdx} className="text-[var(--status-success)]">
                        {seg.ch}
                      </span>
                    );
                  }
                  if (seg.type === 'missing') {
                    return (
                      <span
                        key={sIdx}
                        className="px-1 mx-0.5 rounded-md bg-[var(--status-danger)]/15 text-[var(--status-danger)] underline font-semibold"
                      >
                        [漏:{seg.ch}]
                      </span>
                    );
                  }
                  return (
                    <span
                      key={sIdx}
                      className="px-0.5 mx-0.5 rounded-md bg-[var(--status-warning)]/15 text-[var(--status-warning)] line-through"
                    >
                      {seg.ch}
                    </span>
                  );
                })}
              </div>
              {retypeSyllables && (
                <div className="font-mono text-xs text-[var(--ink-secondary)] font-medium inline-flex items-center gap-1.5">
                  <Scissors className="w-3.5 h-3.5 stroke-[1.75] shrink-0" aria-hidden="true" />
                  <span>音节切拍参考：{retypeSyllables}</span>
                </div>
              )}
              <div className="font-medium text-[var(--ink-secondary)] flex items-center gap-1.5">
                <Volume2 className="w-3.5 h-3.5 stroke-[1.75] shrink-0" aria-hidden="true" />
                <span>
                  已重播正确读音（{diffFeedback.reasons.join(' · ')}），请对照上方字母完整敲对一遍继续
                </span>
              </div>
            </div>
          )}
        </HydraulicCollapse>

        {/* Hidden / Transparent Desktop Keyboard Receiver vs Touch Anti-Cheat Keyboard */}
        {!useSoftKeyboard ? (
          <div className="max-w-sm mx-auto">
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
              className="w-full min-h-[44px] text-center text-sm py-2 px-3.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-inset)]/60 text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]"
            />
          </div>
        ) : (
          <div className="pt-2 text-left" onClick={(e) => e.stopPropagation()}>
            <AntiCheatKeyboard
              onChar={(ch) => handleTypedChange(typed + ch)}
              onBackspace={() => setTyped((prev) => prev.slice(0, -1))}
              onReplayAudio={() => speakCurrent()}
              onSubmit={() => void handleSubmit()}
              submitLabel="判分"
            />
          </div>
        )}
      </div>
    </div>
  );
};
