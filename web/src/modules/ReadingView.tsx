import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  Check,
  CheckCircle2,
  Eraser,
  Plus,
  XCircle,
} from 'lucide-react';
import { lazyWithRetry } from '../app/lazyWithRetry';
import { OpticalClipTabs } from '../components/FluidMotion';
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
import { isSafeQuizKeyEvent } from '../engine/quizKeyboard';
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

const TFNG_KEYCAPS: Record<'TRUE' | 'FALSE' | 'NOT GIVEN', string> = {
  TRUE: 'T',
  FALSE: 'F',
  'NOT GIVEN': 'NG',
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
      locateComment = '未在原文划定证据句就直接作答（原文已用虚线标出标准证据区间）。';
    } else if (tooBroad) {
      locateComment = `荧光笔涂抹范围过宽（选了 ${selectedLen} 词），考场定位建议精准聚焦核心谓语与比较结构。`;
    } else if (locateOk) {
      locateComment = '荧光笔精准锁定了原文核心同义替换区间！';
    } else {
      locateComment = '荧光笔选区偏离了核心替换证据（原文已用虚线标出标准证据句）。';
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
        detail: `${stem} / ${passagePhrase} · ${item.topic}`,
      },
      encounter: {
        sourceLabel: `雅思阅读 · ${item.topic}`,
        sentence: `${stem} / ${passagePhrase} (${item.tokens.join(' ').slice(0, 120).trim()}...)`,
      },
    });
    playSuccessDing();
    setAddedPairs((prev) => ({ ...prev, [pairKey]: true }));
    onNotify(`已将「${passagePhrase}」收入词库`);
  };

  useEffect(() => {
    if (viewMode !== 'exam' || activeGradedPassage || !item) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (!settlement) {
        if (!isSafeQuizKeyEvent(e)) return;
        const k = e.key.toUpperCase();
        if (k === '1' || k === 'T') {
          e.preventDefault();
          void handleSettleTfng('TRUE');
        } else if (k === '2' || k === 'F') {
          e.preventDefault();
          void handleSettleTfng('FALSE');
        } else if (k === '3' || k === 'N') {
          e.preventDefault();
          void handleSettleTfng('NOT GIVEN');
        }
        return;
      }
      if (
        (e.key === 'Enter' || e.key === 'ArrowRight') &&
        isSafeQuizKeyEvent(e, { isEnterAction: e.key === 'Enter' })
      ) {
        e.preventDefault();
        setIdx((i) => i + 1);
        resetCurrentState();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  // ==================== VIEW 0: UNIFIED PASSAGE EXAM PLAYER (21 LONG PASSAGES: 6x450w + 15x800w) ====================
  if (activeGradedPassage) {
    return (
      <Suspense fallback={<div className="p-8 text-center text-xs text-[var(--ink-muted)]">加载阅读器...</div>}>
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
      <div className="surface-card lg:h-full lg:flex lg:flex-col rounded-2xl overflow-hidden animate-fade-up">
        <div className="p-5 sm:p-6 border-b border-[var(--border-hairline)] space-y-4 shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base sm:text-lg font-semibold text-[var(--ink-primary)]">
                分级学术阅读
              </h2>
              <p className="text-xs sm:text-sm text-[var(--ink-secondary)] mt-0.5">
                短文定位热身（{allPassages?.length || 32} 篇） · 中篇双题型 450 词（{mediumPassages.length} 篇） · 真题级全篇限时 800 词（{fullPassages.length} 篇）
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium tabular-nums">
                已完成 {masteredCnt}
              </span>
              {mistakeCnt > 0 && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium tabular-nums">
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-[var(--status-warning)]"
                    aria-hidden="true"
                  />
                  <span>待重刷 {mistakeCnt}</span>
                </span>
              )}
            </div>
          </div>

          {/* 3-Tier Reading Gradient Switcher */}
          <OpticalClipTabs<'warmup_short' | 'medium_450' | 'full_800'>
            variant="elevated-card"
            size="sm"
            ariaLabel="分级阅读阶梯"
            dataAttrs={{ 'data-reading-tier-tabs': 'true' }}
            items={[
              {
                id: 'warmup_short',
                label: `1 阶 · 短文定位热身 (${allPassages?.length || 32})`,
              },
              {
                id: 'medium_450',
                label: `2 阶 · 450 词中篇双题型 (${mediumPassages.length})`,
              },
              {
                id: 'full_800',
                label: `3 阶 · 800 词真题级全篇限时 (${fullPassages.length})`,
              },
            ]}
            value={tierTab}
            onChange={(nextTier) => {
              userPickedTierRef.current = true;
              setTierTab(nextTier);
            }}
          />

          {tierTab === 'warmup_short' && (
            <div className="flex flex-wrap gap-1.5 text-xs">
              {Object.entries(TRAP_LABELS).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setFilterTrap(k)}
                  className={`px-2.5 py-1.5 rounded-md font-medium transition ${
                    filterTrap === k
                      ? 'bg-[var(--brand-primary)] text-white'
                      : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          )}
        </div>

        {tierTab !== 'warmup_short' ? (
          <div className="lg:flex-1 lg:min-h-0 lg:overflow-y-auto divide-y divide-[var(--border-hairline)]">
            {!passagesLoaded && visibleGraded.length === 0 ? (
              <div className="p-8 text-center text-xs text-[var(--ink-muted)]">正在加载分级中长篇阅读包...</div>
            ) : (
              visibleGraded.map((gp, gIdx) => {
                const st = progressMap.get(gp.passageId);
                return (
                  <button
                    key={gp.passageId}
                    type="button"
                    onClick={() => setActiveGradedPassage(gp)}
                    className="w-full px-5 sm:px-6 py-4 text-left flex flex-wrap items-center justify-between gap-4 hover:bg-[var(--surface-inset)]/60 transition group"
                  >
                    <div className="flex items-start gap-3.5 min-w-0 flex-1">
                      <span className="font-mono text-xs text-[var(--ink-muted)] tabular-nums shrink-0 mt-1">
                        #{String(gIdx + 1).padStart(2, '0')}
                      </span>
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-editorial-serif text-[16px] font-semibold text-[var(--ink-primary)] group-hover:text-[var(--brand-text)] transition">
                            {gp.title}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] text-xs font-medium">
                            {formatUnifiedTopicLabel(gp.topicTag)}
                          </span>
                        </div>
                        <div className="text-xs text-[var(--ink-secondary)]">{gp.subtitle}</div>
                        <div className="text-xs font-mono text-[var(--ink-muted)] tabular-nums">
                          {gp.wordCount} 词 · {gp.questions.length} 题 · 建议限时 {gp.recommendedMinutes} 分钟
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0 text-xs">
                      {st === 'mastered' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[var(--status-success)]/[0.08] text-[var(--status-success)] font-medium">
                          <Check className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                          <span>已达标</span>
                        </span>
                      ) : st === 'mistake' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--status-warning)]/[0.08] text-[var(--status-warning)] font-medium">
                          <span>待重练</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] group-hover:border-[var(--brand-text)] group-hover:bg-[var(--brand-subtle)] text-[var(--ink-primary)] font-medium transition">
                          <span>开始限时实战</span>
                          <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        </span>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        ) : (
          <div className="lg:flex-1 lg:min-h-0 lg:overflow-y-auto divide-y divide-[var(--border-hairline)]">
            {filtered.map((p, pIdx) => {
              const st = progressMap.get(p.itemId);
              const shortTopic = p.topic.split('·')[0].trim();
              return (
                <button
                  key={p.itemId}
                  type="button"
                  onClick={() => {
                    setIdx(pIdx);
                    resetCurrentState();
                    setViewMode('exam');
                  }}
                  className="w-full px-5 sm:px-6 py-3.5 text-left flex items-center justify-between gap-4 hover:bg-[var(--surface-inset)]/60 transition group"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="font-mono text-xs text-[var(--ink-muted)] tabular-nums shrink-0">
                      #{String(pIdx + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0">
                      <div
                        className="text-sm font-medium text-[var(--ink-primary)] truncate group-hover:text-[var(--brand-text)] transition"
                        title={shortTopic}
                      >
                        {shortTopic}
                      </div>
                      <div
                        className="text-sm text-[var(--ink-secondary)] truncate font-editorial-serif mt-0.5"
                        title={p.statement}
                      >
                        {p.statement}
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 text-xs">
                    {st === 'mastered' ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[var(--status-success)]/[0.08] text-[var(--status-success)] font-medium">
                        <Check className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        <span>已通关</span>
                      </span>
                    ) : st === 'mistake' ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--status-danger)]/[0.08] text-[var(--status-danger)] font-medium">
                        <span>待重练</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[var(--ink-muted)] group-hover:text-[var(--brand-text)] font-medium transition">
                        <span>进入精读</span>
                        <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                      </span>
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

  // ==================== VIEW 2: VIEWPORT-FIT ADAPTIVE MONOGRAPH / SPLIT-DESK READER ====================
  if (!item) {
    return <div className="p-10 text-center text-xs text-[var(--ink-muted)]">正在加载阅读卷面...</div>;
  }

  const [rStart, rEnd] = range ?? [-1, -1];
  const selectedWordCount = rStart !== -1 ? rEnd - rStart + 1 : 0;
  const passageText = item.tokens.join(' ');
  const passageWordCount = passageText.trim().split(/\s+/).filter(Boolean).length;
  const questionCount = 1;
  const isSingleFlowMonograph = passageWordCount <= 180 && questionCount === 1;
  const passageOrdinal = (idx % filtered.length) + 1;

  const examHeaderBar = (
    <div className="surface-card rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => setViewMode('catalog')}
          className="min-h-[38px] px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] font-medium inline-flex items-center gap-1.5 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
          <span>篇目目录</span>
        </button>
        <span className="font-mono text-xs font-medium text-[var(--ink-secondary)] tabular-nums">
          IELTS Academic Reading · Passage {passageOrdinal} / {filtered.length}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {(selectedWordCount > 0 || anchorIdx !== null) && !settlement && (
          <button
            type="button"
            onClick={() => {
              setAnchorIdx(null);
              setRange(null);
            }}
            className="min-h-[38px] px-3 py-1.5 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-inset)] hover:bg-[var(--surface-card)] text-[var(--ink-primary)] font-medium inline-flex items-center gap-1.5 transition"
          >
            <Eraser className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            <span>擦除荧光笔</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            setIdx((i) => (i - 1 + filtered.length) % filtered.length);
            resetCurrentState();
          }}
          className="min-h-[38px] px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] font-medium transition"
        >
          上一篇
        </button>
        <button
          type="button"
          onClick={() => {
            setIdx((i) => i + 1);
            resetCurrentState();
          }}
          className="min-h-[38px] px-3.5 py-1.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium inline-flex items-center gap-1.5 transition active:scale-[0.99]"
        >
          <span>下一篇</span>
          <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
        </button>
      </div>
    </div>
  );

  const passageContent = (
    <div className="space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-muted)] border-b border-[var(--border-hairline)] pb-3">
        <span className="font-medium text-[var(--ink-secondary)]">
          Reading Passage · {item.topic.split('·')[0].trim()} · {passageWordCount} 词
        </span>
        <span>
          {anchorIdx !== null
            ? '请点击终点词完成划选'
            : selectedWordCount > 0
              ? `已标记 ${selectedWordCount} 词 · 双击单词可查词`
              : '拖拽划选证据句 · 双击单词查词'}
        </span>
      </header>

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
        className="no-touch-callout font-editorial-serif text-[17px] leading-[1.75] text-[var(--ink-primary)] flex flex-wrap gap-x-1.5 gap-y-1 py-1"
      >
        {item.tokens.map((tok, wIdx) => {
          const isAnchor = anchorIdx === wIdx;
          const inRange = rStart !== -1 && wIdx >= rStart && wIdx <= rEnd;
          const isStandardTarget = settlement && item.anchorTokenIndices.includes(wIdx);

          let tokenCls = 'px-1 py-0.5 rounded-md cursor-pointer transition ';
          if (isAnchor) {
            tokenCls += 'bg-[var(--brand-primary)] text-white font-medium';
          } else if (inRange) {
            tokenCls +=
              'bg-[var(--brand-subtle)] ring-1 ring-[var(--brand-text)]/35 text-[var(--ink-primary)]';
          } else if (isStandardTarget) {
            tokenCls +=
              'border-b-2 border-dashed border-[var(--status-success)] text-[var(--status-success)] font-semibold';
          } else {
            tokenCls += 'hover:bg-[var(--surface-inset)]';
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
                  contextSentence: extractSentenceContainingWord(passageText, tok),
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
  );

  const questionContent = (
    <div className="divide-y divide-[var(--border-hairline)]">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
          <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium">
            TRUE / FALSE / NOT GIVEN
          </span>
          <span className="font-mono tabular-nums">1 / 1</span>
        </div>

        <div
          data-no-context-ai={!settlement ? 'true' : undefined}
          className="font-editorial-serif text-[17px] leading-[1.65] font-medium text-[var(--ink-primary)]"
        >
          <span className="font-sans font-mono text-xs font-medium text-[var(--ink-muted)] mr-2">
            Q{passageOrdinal}.
          </span>
          <LookupText text={item.statement} />
        </div>

        <div
          data-no-context-ai={!settlement ? 'true' : undefined}
          className="space-y-2"
        >
          {(['TRUE', 'FALSE', 'NOT GIVEN'] as const).map((opt) => {
            const picked = settlement?.choice === opt;
            const isAnswer = Boolean(settlement && item.answer === opt);
            let rowCls =
              'border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)]/60 text-[var(--ink-primary)]';
            if (settlement) {
              if (isAnswer) {
                rowCls =
                  'border-[var(--status-success)]/50 bg-[var(--status-success)]/[0.06] text-[var(--status-success)]';
              } else if (picked) {
                rowCls =
                  'border-[var(--status-danger)]/50 bg-[var(--status-danger)]/[0.06] text-[var(--status-danger)]';
              }
            }

            return (
              <button
                key={opt}
                type="button"
                onClick={() => void handleSettleTfng(opt)}
                className={`w-full min-h-[48px] px-4 py-3 rounded-[10px] border text-left flex items-center justify-between gap-3 transition active:scale-[0.995] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2 ${rowCls}`}
              >
                <span
                  data-keycap={TFNG_KEYCAPS[opt]}
                  className="inline-flex items-center gap-3 before:content-[attr(data-keycap)] before:px-1.5 before:min-w-6 before:h-6 before:rounded-md before:bg-[var(--surface-inset)] before:font-mono before:text-xs before:font-medium before:text-[var(--ink-secondary)] before:inline-flex before:items-center before:justify-center before:shrink-0 text-[15px] font-editorial-serif font-medium"
                >
                  {opt}
                </span>
                {isAnswer && (
                  <span className="inline-flex items-center gap-1 text-xs font-sans font-medium shrink-0">
                    <CheckCircle2 className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                    <span>标准答案</span>
                  </span>
                )}
                {picked && !isAnswer && (
                  <span className="inline-flex items-center gap-1 text-xs font-sans font-medium shrink-0">
                    <XCircle className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                    <span>你的选择</span>
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {settlement && (
          <div className="mt-4 border-l-2 border-[var(--brand-text)] pl-4 py-1 space-y-3.5 animate-fade-up">
            <div
              className={`inline-flex items-center gap-1.5 text-sm font-semibold ${
                settlement.logicOk
                  ? 'text-[var(--status-success)]'
                  : 'text-[var(--status-danger)]'
              }`}
            >
              {settlement.logicOk ? (
                <CheckCircle2 className="w-4 h-4 stroke-[1.75] shrink-0" aria-hidden="true" />
              ) : (
                <AlertTriangle className="w-4 h-4 stroke-[1.75] shrink-0" aria-hidden="true" />
              )}
              <span>
                {settlement.logicOk
                  ? '判断正确'
                  : `落入考场陷阱（正确答案为 ${item.answer}）`}
              </span>
            </div>

            <div className="space-y-1.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
              <p>
                <strong className="font-semibold text-[var(--ink-primary)]">定位评估：</strong>
                {settlement.locateComment}
              </p>
              <p>
                <strong className="font-semibold text-[var(--ink-primary)]">证据解析：</strong>
                {item.explanation}
              </p>
            </div>

            {item.paraphrases.length > 0 && (
              <div className="pt-2 border-t border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)]">
                {item.paraphrases.map((pair, pIdx) => {
                  const pKey = `${item.itemId}_${pIdx}`;
                  const added = Boolean(addedPairs[pKey]);
                  return (
                    <div
                      key={pKey}
                      className="py-2.5 first:pt-1 last:pb-0 flex flex-wrap items-center justify-between gap-2 text-sm"
                    >
                      <div className="inline-flex flex-wrap items-center gap-1.5 text-[var(--ink-primary)]">
                        <code className="px-1.5 py-0.5 rounded-md bg-[var(--surface-inset)] font-mono text-xs text-[var(--ink-secondary)]">
                          {pair.stem}
                        </code>
                        <ArrowLeftRight
                          className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-muted)] shrink-0"
                          aria-hidden="true"
                        />
                        <strong className="font-editorial-serif text-[15.5px] font-semibold">
                          {pair.passage}
                        </strong>
                        <span className="text-xs text-[var(--ink-secondary)]">({pair.zh})</span>
                      </div>
                      <button
                        type="button"
                        disabled={added}
                        onClick={() =>
                          void handleAddParaphraseCard(pKey, pair.stem, pair.passage, pair.zh)
                        }
                        className={`min-h-[36px] px-3 py-1.5 rounded-[10px] text-xs font-medium inline-flex items-center gap-1.5 transition ${
                          added
                            ? 'bg-[var(--surface-inset)] text-[var(--ink-muted)]'
                            : 'border border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)]'
                        }`}
                      >
                        {added ? (
                          <>
                            <Check className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                            <span>已收藏</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                            <span>收藏词组</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setIdx((i) => i + 1);
                  resetCurrentState();
                }}
                className="min-h-[44px] px-5 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium inline-flex items-center gap-1.5 transition active:scale-[0.99]"
              >
                <span>继续下一篇</span>
                <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              </button>
              {onAdvanceFlow && sessionDoneCount >= 2 && (
                <button
                  type="button"
                  onClick={onAdvanceFlow}
                  className="min-h-[44px] px-4 py-2.5 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] text-sm font-medium inline-flex items-center gap-1.5 transition active:scale-[0.99]"
                >
                  <span>进入第 4 节表达实战</span>
                  <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  if (isSingleFlowMonograph) {
    return (
      <div
        data-reading-layout="single-monograph"
        className="max-w-3xl mx-auto space-y-4 animate-fade-up"
        onPointerUp={handlePointerUpGlobal}
      >
        {examHeaderBar}
        <article className="surface-card rounded-2xl p-6 sm:p-10 space-y-7">
          {passageContent}
          <section className="pt-7 border-t border-[var(--border-hairline)] space-y-5">
            {questionContent}
          </section>
        </article>
      </div>
    );
  }

  return (
    <div
      data-reading-layout="split-desk"
      className="space-y-4 animate-fade-up"
      onPointerUp={handlePointerUpGlobal}
    >
      {examHeaderBar}
      <div className="space-y-6 lg:space-y-0 lg:grid lg:grid-cols-12 lg:gap-6 lg:items-start">
        <article className="lg:col-span-7 surface-card rounded-2xl p-6 sm:p-9 lg:max-h-[calc(100dvh-10rem)] lg:overflow-y-auto overscroll-contain space-y-5">
          {passageContent}
        </article>
        <section className="lg:col-span-5 surface-card rounded-2xl p-5 sm:p-7 lg:max-h-[calc(100dvh-10rem)] lg:overflow-y-auto overscroll-contain space-y-5">
          {questionContent}
        </section>
      </div>
    </div>
  );
};
