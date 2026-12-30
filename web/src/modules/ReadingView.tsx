import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { lazyWithRetry } from '../app/lazyWithRetry';
import { LookupText } from '../components/LookupText';
import {
  addOrGetFsrsCard,
  buildClozePattern,
  buildFlowStepId,
  db,
  loadV8GradedReading,
  loadV8IeltsDrills,
  recordItemOutcome,
  recordMistakeEvent,
  recordPracticeActivity,
} from '../db/db';
import { formatUnifiedTopicLabel } from '../engine/semanticTokens';
import { playErrorThud, playSuccessDing } from '../engine/soundEffects';
import { extractSentenceContainingWord, openGlobalWordLookup } from '../engine/wordLookup';
import {
  classifyTfngMistakeTags,
  mergeUnifiedReadingPassages,
  type PassageExamPassage,
} from '../features/reading/PassageExamPlayer';
import '../tracks/registry';
import type { ErrorTag } from '../types/pack';

const PassageExamPlayer = lazyWithRetry(() =>
  import('../features/reading/PassageExamPlayer').then((m) => ({
    default: m.PassageExamPlayer,
  }))
);

interface ReadingViewProps {
  initialTrapFilter?: string;
  initialItemIds?: string[];
  activeLessonId?: string;
  initialTierTab?: 'warmup_short' | 'medium_450' | 'full_800';
  defaultToMedium?: boolean;
  useSoftKeyboard: boolean;
  onNotify: (msg: string) => void;
  onAdvanceFlow?: () => void;
}

interface SettlementOutcome {
  choice: 'TRUE' | 'FALSE' | 'NOT GIVEN';
  locateOk: boolean;
  logicOk: boolean;
  locateComment: string;
}

/**
 * Complete Chinese label map covering all 14 distinct `trapType` categories in `starter_public.json`
 * (zero snake_case fallback!).
 */
export const TRAP_LABELS: Record<string, string> = {
  all: '全部篇目',
  synonym_paraphrase: '高密度同义改写',
  // FALSE — 6 contradiction / reversal / modifier trap categories
  polarity_contradiction: '反义与极性冲突',
  absolute_modifier: '绝对化限定词陷阱',
  subject_reversal: '主客体方向颠倒',
  comparative_contradiction: '比较级高低颠倒',
  mechanism_contradiction: '因果与机制相悖',
  trend_contradiction: '变化趋势方向相反',
  // NOT GIVEN — 7 unmentioned / brain-fill over-inference trap categories
  comparative_unmentioned: '比较关系未提及',
  cause_unmentioned: '成因背景未提及',
  purpose_unmentioned: '主观目的未提及',
  consequence_unmentioned: '后续结果未提及',
  scope_unmentioned: '延伸范围未提及',
  detail_unmentioned: '具体细节未提及',
  reaction_unmentioned: '外界反应未提及',
};

export { classifyTfngMistakeTags };

export const ReadingView: React.FC<ReadingViewProps> = ({
  initialTrapFilter,
  initialItemIds,
  activeLessonId,
  initialTierTab,
  defaultToMedium = false,
  useSoftKeyboard,
  onNotify,
  onAdvanceFlow,
}) => {
  const allPassages = useLiveQuery(() => db.readingItems.toArray(), []);
  const progressRows = useLiveQuery(() => db.itemProgress.where('module').equals('reading').toArray(), []);

  const [viewMode, setViewMode] = useState<'catalog' | 'exam'>(
    initialTrapFilter || (initialItemIds && initialItemIds.length > 0) || activeLessonId
      ? 'exam'
      : 'catalog'
  );
  const [tierTab, setTierTab] = useState<'warmup_short' | 'medium_450' | 'full_800'>(
    initialTierTab ?? (defaultToMedium ? 'medium_450' : 'warmup_short')
  );
  const userPickedTierRef = useRef(false);
  const [unifiedPassages, setUnifiedPassages] = useState<PassageExamPassage[]>([]);
  const [passagesLoaded, setPassagesLoaded] = useState(false);
  const [activeGradedPassage, setActiveGradedPassage] = useState<PassageExamPassage | null>(null);
  const [filterTrap, setFilterTrap] = useState<string>(initialTrapFilter || 'all');
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (initialTierTab) {
      setTierTab(initialTierTab);
      setActiveGradedPassage(null);
      setViewMode('catalog');
    }
  }, [initialTierTab]);

  useEffect(() => {
    if (!initialTierTab && defaultToMedium && !userPickedTierRef.current) {
      setTierTab('medium_450');
    }
  }, [initialTierTab, defaultToMedium]);

  useEffect(() => {
    let alive = true;
    void Promise.all([
      loadV8GradedReading(),
      loadV8IeltsDrills().catch(() => null),
    ]).then(([graded, drills]) => {
      if (!alive) return;
      setUnifiedPassages(mergeUnifiedReadingPassages(graded, drills));
      setPassagesLoaded(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  const [anchorIdx, setAnchorIdx] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [range, setRange] = useState<[number, number] | null>(null);
  const [settlement, setSettlement] = useState<SettlementOutcome | null>(null);
  const [addedPairs, setAddedPairs] = useState<Record<string, boolean>>({});
  const [sessionDoneCount, setSessionDoneCount] = useState(0);

  useEffect(() => {
    if (initialTrapFilter || (initialItemIds && initialItemIds.length > 0) || activeLessonId) {
      if (initialTrapFilter) setFilterTrap(initialTrapFilter);
      setIdx(0);
      setViewMode('exam');
    }
  }, [initialTrapFilter, initialItemIds, activeLessonId]);

  const progressMap = useMemo(() => {
    const m = new Map<string, 'mastered' | 'mistake'>();
    for (const p of progressRows || []) m.set(p.itemId, p.status);
    return m;
  }, [progressRows]);

  const filtered = useMemo(() => {
    if (!allPassages) return [];
    if (initialItemIds && initialItemIds.length > 0) {
      const byId = new Map(allPassages.map((p) => [p.itemId, p]));
      const ordered = initialItemIds.map((id) => byId.get(id)).filter((p): p is NonNullable<typeof p> => Boolean(p));
      if (ordered.length > 0) return ordered;
    }
    if (filterTrap === 'all') return allPassages;
    const sub = allPassages.filter((p) => p.trapType === filterTrap);
    return sub.length > 0 ? sub : allPassages;
  }, [allPassages, filterTrap, initialItemIds]);

  const item = filtered.length > 0 ? filtered[idx % filtered.length] : null;

  const resetCurrentState = () => {
    setAnchorIdx(null);
    setIsDragging(false);
    setRange(null);
    setSettlement(null);
  };

  const handleTokenPointerDown = (e: React.PointerEvent, wordIdx: number) => {
    e.preventDefault();
    if (settlement) return;
    if (anchorIdx !== null && !isDragging) {
      const s = Math.min(anchorIdx, wordIdx);
      const end = Math.max(anchorIdx, wordIdx);
      setRange([s, end]);
      setAnchorIdx(null);
      setIsDragging(false);
    } else {
      setAnchorIdx(wordIdx);
      setRange([wordIdx, wordIdx]);
      setIsDragging(true);
    }
  };

  const handleTokenPointerEnter = (wordIdx: number) => {
    if (!isDragging || anchorIdx === null || settlement) return;
    const s = Math.min(anchorIdx, wordIdx);
    const end = Math.max(anchorIdx, wordIdx);
    setRange([s, end]);
  };

  const handlePointerUpGlobal = () => {
    if (isDragging) {
      setIsDragging(false);
      if (range && range[1] > range[0]) {
        setAnchorIdx(null);
      }
    }
  };

  const handleSettleTfng = async (choice: 'TRUE' | 'FALSE' | 'NOT GIVEN') => {
    if (!item) return;
    setAnchorIdx(null);
    setIsDragging(false);

    const [s, e] = range ?? [-1, -1];
    const targetSet = new Set(item.anchorTokenIndices);
    let hits = 0;
    if (s !== -1) {
      for (let k = s; k <= e; k++) {
        if (targetSet.has(k)) hits++;
      }
    }
    const recall = hits / item.anchorTokenIndices.length;
    const selectedLen = s !== -1 ? e - s + 1 : 0;
    const tooBroad = selectedLen > Math.ceil(item.tokens.length * 0.45);
    const locateOk = recall >= 0.7 && !tooBroad;
    const logicOk = choice === item.answer;

    if (logicOk) playSuccessDing();
    else playErrorThud();

    await recordItemOutcome({
      itemId: item.itemId,
      module: 'reading',
      chapterId: item.trapType,
      isCorrect: logicOk && locateOk,
      lessonId: activeLessonId,
    });

    const nextDone = sessionDoneCount + 1;
    setSessionDoneCount(nextDone);
    await recordPracticeActivity({
      field: 'readingCount',
      delta: 1,
      completedStepId: nextDone >= 3 ? buildFlowStepId('reading') : undefined,
    });

    const tagsToRecord: ErrorTag[] = [];
    if (!logicOk) {
      for (const tag of classifyTfngMistakeTags({
        expectedAnswer: item.answer,
        userChoice: choice,
        trapType: item.trapType,
      })) {
        if (!tagsToRecord.includes(tag)) {
          tagsToRecord.push(tag);
        }
      }
    }
    if (!locateOk && !tagsToRecord.includes('reading_anchor_miss')) {
      tagsToRecord.push('reading_anchor_miss');
    }

    if (tagsToRecord.length > 0) {
      await recordMistakeEvent({
        trackId: 'ielts',
        module: 'reading',
        itemId: item.itemId,
        target: item.answer,
        userInput: choice,
        errorTags: tagsToRecord,
        deviceType: useSoftKeyboard ? 'touch-pad' : 'desktop-kb',
      });
    }

    let locateComment = '';
    if (s === -1) {
      locateComment = '未在原文划定证据句就直接作答（左侧已用绿色虚线标出标准证据区间）。';
    } else if (tooBroad) {
      locateComment = `荧光笔涂抹范围过宽（选了 ${selectedLen} 词），考场定位建议精准聚焦核心谓语与比较结构。`;
    } else if (locateOk) {
      locateComment = '荧光笔精准锁定了原文核心同义替换区间！';
    } else {
      locateComment = '荧光笔选区偏离了核心替换证据（左侧已用绿色虚线标出标准证据句）。';
    }

    setSettlement({
      choice,
      locateOk,
      logicOk,
      locateComment,
    });
  };

  const handleAddParaphraseCard = async (pairKey: string, stem: string, passagePhrase: string, zh: string) => {
    if (!item) return;
    await addOrGetFsrsCard({
      itemId: `${item.itemId}:${pairKey}`,
      source: '阅读学术同义替换',
      snapshot: {
        word: passagePhrase,
        cardKind: 'reading_synonym',
        prompt: `${stem} (${zh})`,
        answers: [passagePhrase],
        clozePattern: buildClozePattern(passagePhrase),
        detail: `${stem} ⇄ ${passagePhrase} · ${item.topic}`,
      },
      encounter: {
        sourceLabel: `雅思阅读 · ${item.topic}`,
        sentence: `${stem} ⇄ ${passagePhrase} (${item.tokens.join(' ').slice(0, 120).trim()}...)`,
      },
    });
    playSuccessDing();
    setAddedPairs((prev) => ({ ...prev, [pairKey]: true }));
    onNotify(`已将「${passagePhrase}」收入词库`);
  };

  // ==================== VIEW 0: UNIFIED PASSAGE EXAM PLAYER (21 LONG PASSAGES: 6×450w + 15×800w) ====================
  if (activeGradedPassage) {
    return (
      <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">加载双栏限时阅读器...</div>}>
        <PassageExamPlayer
          passage={activeGradedPassage}
          useSoftKeyboard={useSoftKeyboard}
          onBack={() => setActiveGradedPassage(null)}
          onNotify={onNotify}
        />
      </Suspense>
    );
  }

  // ==================== VIEW 1: CLEAN UNIFIED PASSAGE DIRECTORY LIST ====================
  if (viewMode === 'catalog') {
    const masteredCnt = Array.from(progressMap.values()).filter((v) => v === 'mastered').length;
    const mistakeCnt = Array.from(progressMap.values()).filter((v) => v === 'mistake').length;
    const mediumPassages = unifiedPassages.filter((p) => p.tier === 'medium_450');
    const fullPassages = unifiedPassages.filter((p) => p.tier === 'full_800');
    const visibleGraded = tierTab === 'medium_450' ? mediumPassages : fullPassages;

    return (
      <div className="lg:h-full lg:flex lg:flex-col rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden animate-fade-up">
        <div className="p-5 border-b border-slate-200/80 dark:border-slate-800 space-y-3 shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base sm:text-lg font-extrabold">
                分级学术阅读（三档难度循序渐进）
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                短文定位热身（{allPassages?.length || 32} 篇）→ 中篇双题型 450 词（{mediumPassages.length} 篇）→ 真题级全篇限时 800 词（{fullPassages.length} 篇）
              </p>
            </div>
            <div className="flex gap-2 text-xs">
              <span className="px-3 py-1 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-bold">
                已完成 {masteredCnt}
              </span>
              {mistakeCnt > 0 && (
                <span className="px-3 py-1 rounded-lg bg-red-500/10 text-red-600 dark:text-red-400 font-bold">
                  待重刷 {mistakeCnt}
                </span>
              )}
            </div>
          </div>

          {/* 3-Tier Reading Gradient Switcher (V8.1) */}
          <div data-reading-tier-tabs="true" className="inline-flex flex-wrap rounded-xl bg-slate-100 dark:bg-slate-800 p-1 gap-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                userPickedTierRef.current = true;
                setTierTab('warmup_short');
              }}
              className={`px-3 py-1.5 rounded-lg transition ${
                tierTab === 'warmup_short' ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs' : 'text-slate-500'
              }`}
            >
              1 阶 · 短文定位热身 ({allPassages?.length || 32})
            </button>
            <button
              type="button"
              onClick={() => {
                userPickedTierRef.current = true;
                setTierTab('medium_450');
              }}
              className={`px-3 py-1.5 rounded-lg transition ${
                tierTab === 'medium_450' ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs' : 'text-slate-500'
              }`}
            >
              2 阶 · 450 词中篇双题型 ({mediumPassages.length})
            </button>
            <button
              type="button"
              onClick={() => {
                userPickedTierRef.current = true;
                setTierTab('full_800');
              }}
              className={`px-3 py-1.5 rounded-lg transition ${
                tierTab === 'full_800' ? 'bg-white dark:bg-slate-900 text-indigo-600 shadow-2xs' : 'text-slate-500'
              }`}
            >
              3 阶 · 800 词真题级全篇限时 ({fullPassages.length})
            </button>
          </div>

          {tierTab === 'warmup_short' && (
            <div className="flex flex-wrap gap-1.5 text-xs">
              {Object.entries(TRAP_LABELS).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setFilterTrap(k)}
                  className={`px-3 py-1.5 rounded-lg font-semibold transition ${
                    filterTrap === k
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          )}
        </div>

        {tierTab !== 'warmup_short' ? (
          <div className="lg:flex-1 lg:min-h-0 lg:overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
            {!passagesLoaded && visibleGraded.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">正在加载分级中长篇阅读包...</div>
            ) : (
              visibleGraded.map((gp, gIdx) => {
                const st = progressMap.get(gp.passageId);
                return (
                  <button
                    key={gp.passageId}
                    type="button"
                    onClick={() => setActiveGradedPassage(gp)}
                    className="w-full px-5 py-4 text-left flex flex-wrap items-center justify-between gap-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition group"
                  >
                    <div className="flex items-start gap-3.5 min-w-0 flex-1">
                      <span className="font-mono text-xs text-slate-400 shrink-0 mt-0.5">
                        #{String(gIdx + 1).padStart(2, '0')}
                      </span>
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-extrabold font-academic-serif group-hover:text-blue-600 dark:group-hover:text-blue-400">
                            {gp.title}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                            {formatUnifiedTopicLabel(gp.topicTag)}
                          </span>
                        </div>
                        <div className="text-xs text-slate-500">{gp.subtitle}</div>
                        <div className="text-[11px] font-mono text-slate-400">
                          {gp.wordCount} 词 · {gp.questions.length} 题 · 建议限时 {gp.recommendedMinutes} 分钟
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0 text-xs">
                      {st === 'mastered' ? (
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 font-bold">
                          ✓ 已达标
                        </span>
                      ) : st === 'mistake' ? (
                        <span className="px-2.5 py-1 rounded-lg bg-amber-500/12 text-amber-800 dark:text-amber-300 font-bold">
                          待重练
                        </span>
                      ) : (
                        <span className="px-3 py-1 rounded-lg bg-blue-600 text-white font-bold">
                          开始限时实战 →
                        </span>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        ) : (
        <div className="lg:flex-1 lg:min-h-0 lg:overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
          {filtered.map((p, pIdx) => {
            const st = progressMap.get(p.itemId);
            return (
              <button
                key={p.itemId}
                type="button"
                onClick={() => {
                  setIdx(pIdx);
                  resetCurrentState();
                  setViewMode('exam');
                }}
                className="w-full px-5 py-3.5 text-left flex items-center justify-between gap-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition group"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="font-mono text-xs text-slate-400 shrink-0">
                    #{String(pIdx + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <div
                      className="text-sm font-bold truncate group-hover:text-blue-600 dark:group-hover:text-blue-400"
                      title={p.topic.split('·')[0].trim()}
                    >
                      {p.topic.split('·')[0].trim()}
                    </div>
                    <div
                      className="text-xs text-slate-500 truncate font-academic-serif mt-0.5"
                      title={p.statement}
                    >
                      {p.statement}
                    </div>
                  </div>
                </div>

                <div className="shrink-0 text-xs">
                  {st === 'mastered' ? (
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 font-bold">
                      ✓ 已通关
                    </span>
                  ) : st === 'mistake' ? (
                    <span className="px-2.5 py-1 rounded-lg bg-red-500/12 text-red-600 dark:text-red-400 font-bold">
                      待重练
                    </span>
                  ) : (
                    <span className="text-slate-400 group-hover:text-blue-600 font-semibold">进入双栏 →</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
        )}
      </div>
    );
  }

  // ==================== VIEW 2: 1:1 CAMBRIDGE SPLIT-SCREEN EXAM READER ====================
  if (!item) {
    return <div className="p-10 text-center text-xs text-slate-500">正在加载阅读卷面...</div>;
  }

  const [rStart, rEnd] = range ?? [-1, -1];
  const selectedWordCount = rStart !== -1 ? rEnd - rStart + 1 : 0;

  return (
    <div
      className="space-y-3 lg:space-y-0 lg:h-full lg:flex lg:flex-col lg:gap-3 animate-fade-up"
      onPointerUp={handlePointerUpGlobal}
    >
      {/* Official Exam Header Bar */}
      <div className="rounded-2xl bg-slate-900 text-white px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm shrink-0">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setViewMode('catalog')}
            className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 font-semibold"
          >
            ← 篇目目录
          </button>
          <span className="font-bold">
            IELTS Academic Reading · Passage {(idx % filtered.length) + 1} of {filtered.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {(selectedWordCount > 0 || anchorIdx !== null) && !settlement && (
            <button
              type="button"
              onClick={() => {
                setAnchorIdx(null);
                setRange(null);
              }}
              className="px-3 py-1 rounded-lg bg-amber-400 text-slate-950 font-bold"
            >
              🖍️ 擦除荧光笔
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setIdx((i) => (i - 1 + filtered.length) % filtered.length);
              resetCurrentState();
            }}
            className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20"
          >
            上一篇
          </button>
          <button
            type="button"
            onClick={() => {
              setIdx((i) => i + 1);
              resetCurrentState();
            }}
            className="px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 font-bold"
          >
            下一篇 →
          </button>
        </div>
      </div>

      {/* 1:1 Split-Screen Reading Passage (Left) & Question Sheet (Right) with Independent Scroll */}
      <div className="lg:flex-1 lg:min-h-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800 shadow-xs">
        {/* Left Pane: Serif Academic Paper with Drag/Tap Highlighter */}
        <div className="lg:col-span-7 lg:h-full lg:overflow-y-auto p-6 sm:p-8 bg-amber-50/25 dark:bg-slate-900/90 space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-500 border-b border-slate-200/80 dark:border-slate-800 pb-3">
            <span className="font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              Reading Passage · {item.topic.split('·')[0]}
            </span>
            <span>
              {anchorIdx !== null
                ? '请点击终点词完成高亮...'
                : selectedWordCount > 0
                  ? `已标记 ${selectedWordCount} 词（双击或长按单词可查词）`
                  : '拖拽涂荧光笔 · 双击或长按单词查词'}
            </span>
          </div>

          <div
            style={{ touchAction: settlement ? 'auto' : 'none' }}
            onPointerMove={(e) => {
              if (!isDragging || anchorIdx === null || settlement) return;
              const el = document.elementFromPoint(e.clientX, e.clientY);
              const rawIdx = el?.getAttribute?.('data-read-token');
              if (rawIdx !== null && rawIdx !== undefined) {
                handleTokenPointerEnter(Number(rawIdx));
              }
            }}
            className="no-touch-callout font-academic-serif text-base sm:text-[17px] leading-9 text-slate-800 dark:text-slate-100 flex flex-wrap gap-x-1.5 gap-y-1 py-2"
          >
            {item.tokens.map((tok, wIdx) => {
              const isAnchor = anchorIdx === wIdx;
              const inRange = rStart !== -1 && wIdx >= rStart && wIdx <= rEnd;
              const isStandardTarget = settlement && item.anchorTokenIndices.includes(wIdx);

              let tokenCls = 'px-1 py-0.5 rounded cursor-pointer transition ';
              if (isAnchor) {
                tokenCls += 'bg-blue-600 text-white font-bold';
              } else if (inRange) {
                tokenCls += 'bg-amber-300/75 dark:bg-amber-400/35 text-slate-950 dark:text-white';
              } else if (isStandardTarget) {
                tokenCls += 'border-b-2 border-dashed border-emerald-600 text-emerald-700 dark:text-emerald-300 font-semibold';
              } else {
                tokenCls += 'hover:bg-slate-200/60 dark:hover:bg-slate-800';
              }

              return (
                <span
                  key={wIdx}
                  data-read-token={wIdx}
                  onPointerDown={(e) => handleTokenPointerDown(e, wIdx)}
                  onPointerEnter={() => handleTokenPointerEnter(wIdx)}
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    openGlobalWordLookup(tok, e.currentTarget.getBoundingClientRect(), {
                      contextSentence: extractSentenceContainingWord(item.tokens.join(' '), tok),
                    });
                  }}
                  className={tokenCls}
                >
                  {tok}
                </span>
              );
            })}
          </div>
        </div>

        {/* Right Pane: Official Exam Question & Logic Analysis */}
        <div className="lg:col-span-5 lg:h-full lg:overflow-y-auto p-6 flex flex-col justify-between space-y-5 bg-white dark:bg-slate-950/60">
          <div className="space-y-4">
            <div className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              Do the following statements agree with the information given in the Reading Passage?
              <div className="mt-1.5 text-xs space-y-0.5">
                <div>
                  <strong>TRUE</strong> — if the statement agrees with the information
                </div>
                <div>
                  <strong>FALSE</strong> — if the statement contradicts the information
                </div>
                <div>
                  <strong>NOT GIVEN</strong> — if there is no information on this
                </div>
              </div>
            </div>

            <div
              data-no-context-ai={!settlement ? 'true' : undefined}
              className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-academic-serif text-base font-bold leading-relaxed"
            >
              {(idx % filtered.length) + 1}. <LookupText text={item.statement} />
            </div>

            <div
              data-no-context-ai={!settlement ? 'true' : undefined}
              className="space-y-2 text-sm"
            >
              {(['TRUE', 'FALSE', 'NOT GIVEN'] as const).map((opt) => {
                const picked = settlement?.choice === opt;
                const isAnswer = settlement && item.answer === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => void handleSettleTfng(opt)}
                    className={`w-full py-3 px-4 rounded-2xl border text-left font-bold flex items-center justify-between transition ${
                      isAnswer
                        ? 'border-2 border-emerald-600 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                        : picked
                          ? 'border-2 border-red-500 bg-red-500/10 text-red-600 dark:text-red-400'
                          : 'border-slate-200 dark:border-slate-800 hover:border-blue-500 bg-white dark:bg-slate-900'
                    }`}
                  >
                    <span>{opt}</span>
                    {isAnswer && <span>✓ 标准答案</span>}
                    {picked && !isAnswer && <span>✕ 你的选择</span>}
                  </button>
                );
              })}
            </div>
          </div>

          {settlement && (
            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-sm space-y-2.5 leading-relaxed animate-fade-up">
              <div
                className={`text-sm font-extrabold ${
                  settlement.logicOk ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
                }`}
              >
                {settlement.logicOk ? '🎯 判断正确！' : `❌ 落入考场陷阱（正确答案为 ${item.answer}）`}
              </div>

              <div className="text-slate-600 dark:text-slate-300">• 定位评估：{settlement.locateComment}</div>
              <div className="text-slate-700 dark:text-slate-200">• 解析：{item.explanation}</div>

              {item.paraphrases.map((pair, pIdx) => {
                const pKey = `${item.itemId}_${pIdx}`;
                const added = Boolean(addedPairs[pKey]);
                return (
                  <div
                    key={pKey}
                    className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                  >
                    <span>
                      <code>{pair.stem}</code> ⇄ <strong>{pair.passage}</strong> ({pair.zh})
                    </span>
                    <button
                      type="button"
                      disabled={added}
                      onClick={() => void handleAddParaphraseCard(pKey, pair.stem, pair.passage, pair.zh)}
                      className={`px-2.5 py-1 rounded-lg font-bold ${
                        added ? 'bg-slate-100 dark:bg-slate-800 text-slate-400' : 'bg-blue-600 text-white'
                      }`}
                    >
                      {added ? '✓ 已收藏' : '+ 收藏词组'}
                    </button>
                  </div>
                );
              })}

              <div className="pt-1 flex flex-wrap justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIdx((i) => i + 1);
                    resetCurrentState();
                  }}
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold"
                >
                  继续下一篇 →
                </button>
                {onAdvanceFlow && sessionDoneCount >= 2 && (
                  <button
                    type="button"
                    onClick={onAdvanceFlow}
                    className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold"
                  >
                    进入第 4 节表达实战 →
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
