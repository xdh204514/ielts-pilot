import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowRight,
  BookOpen,
  BookPlus,
  Check,
  CheckCircle2,
  Headphones,
  Table2,
  Volume2,
  Zap,
} from 'lucide-react';
import { Tooltip } from '../components/Tooltip';
import {
  addOrGetFsrsCard,
  buildClozePattern,
  buildFlowStepId,
  getStudyDayKey,
  loadV8ParaphraseBank,
  PARAPHRASE_BANK_REFLOW_ATOM_ID,
  recordAtomProgress,
  recordItemOutcome,
  recordPracticeActivity,
} from '../db/db';
import { playPronunciation } from '../engine/audioEngine';
import { shuffleArray } from '../engine/shuffle';
import { playErrorThud, playKeyClick, playMilestoneChord, playSuccessDing } from '../engine/soundEffects';
import type { ParaphraseBankV6, ParaphrasePairEntry } from '../types/curriculum';

interface ParaphraseReflexViewProps {
  activeLessonId?: string;
  topicFilter?: string;
  onNotify: (msg: string) => void;
}


export const ParaphraseReflexView: React.FC<ParaphraseReflexViewProps> = ({
  activeLessonId,
  topicFilter,
  onNotify,
}) => {
  const [bank, setBank] = useState<ParaphraseBankV6 | null>(null);
  const [loading, setLoading] = useState(true);
  const [categoryTab, setCategoryTab] = useState<'reading_core' | 'listening_core'>('reading_core');
  const [selectedUnitId, setSelectedUnitId] = useState<string>('');
  const [mode, setMode] = useState<'arena' | 'table'>('arena');

  // 4x4 Arena batch state
  const [batchPage, setBatchPage] = useState(0);
  const [selectedStemId, setSelectedStemId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<Record<string, boolean>>({});
  const [wrongFlashId, setWrongFlashId] = useState<string | null>(null);
  const [batchWrongCount, setBatchWrongCount] = useState(0);
  const [savedCardIds, setSavedCardIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let mounted = true;
    void loadV8ParaphraseBank()
      .then((b) => {
        if (!mounted) return;
        setBank(b);
        const firstUnit = b.units.find((u) => u.category === 'reading_core') || b.units[0];
        if (firstUnit) setSelectedUnitId(firstUnit.unitId);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const filteredUnits = useMemo(() => {
    if (!bank) return [];
    const byCat = bank.units.filter((u) => u.category === categoryTab);
    if (!topicFilter) return byCat;
    const byTopic = byCat.filter((u) => u.topicTag === topicFilter);
    return byTopic.length > 0 ? byTopic : byCat;
  }, [bank, categoryTab, topicFilter]);

  useEffect(() => {
    if (filteredUnits.length > 0 && !filteredUnits.some((u) => u.unitId === selectedUnitId)) {
      setSelectedUnitId(filteredUnits[0].unitId);
      setBatchPage(0);
      setMatchedIds({});
      setSelectedStemId(null);
    }
  }, [filteredUnits, selectedUnitId]);

  const activeUnit = useMemo(
    () => filteredUnits.find((u) => u.unitId === selectedUnitId) || filteredUnits[0],
    [filteredUnits, selectedUnitId]
  );

  const batchSize = 5;
  const totalBatches = activeUnit ? Math.ceil(activeUnit.pairs.length / batchSize) : 1;
  const currentBatchPairs: ParaphrasePairEntry[] = useMemo(() => {
    if (!activeUnit) return [];
    const start = (batchPage % Math.max(1, totalBatches)) * batchSize;
    return activeUnit.pairs.slice(start, start + batchSize);
  }, [activeUnit, batchPage, totalBatches]);

  const rightShuffledPairs = useMemo(
    () =>
      shuffleArray(
        currentBatchPairs,
        `${activeUnit?.unitId || 'unit'}:batch_${batchPage}:${activeLessonId || 'free'}`
      ).items,
    [currentBatchPairs, activeUnit?.unitId, batchPage, activeLessonId]
  );

  if (loading || !bank || !activeUnit) {
    return (
      <div className="p-10 text-center text-xs text-[var(--ink-muted)]">
        正在加载阅读与听力核心同义替换快反库...
      </div>
    );
  }

  const allBatchMatched =
    currentBatchPairs.length > 0 && currentBatchPairs.every((p) => matchedIds[p.pairId]);

  const handleTapRight = async (rightPair: ParaphrasePairEntry) => {
    if (!selectedStemId || matchedIds[rightPair.pairId]) return;
    if (selectedStemId === rightPair.pairId) {
      playSuccessDing();
      playPronunciation({ text: `${rightPair.stem}. ${rightPair.paraphrase}`, rate: 1.0, accent: 'en-GB' });
      const nextMatched = { ...matchedIds, [rightPair.pairId]: true };
      setMatchedIds(nextMatched);
      setSelectedStemId(null);
      if (currentBatchPairs.every((p) => nextMatched[p.pairId])) {
        playMilestoneChord();
        const totalTries = currentBatchPairs.length + batchWrongCount;
        const unitAccuracyOk = currentBatchPairs.length / Math.max(1, totalTries) >= 0.8 - 1e-9;
        await recordItemOutcome({
          itemId: `para_batch:${activeUnit.unitId}:${batchPage}`,
          module: 'paraphrase',
          chapterId: activeUnit.unitId,
          isCorrect: unitAccuracyOk,
          lessonId: activeLessonId,
        });
        await recordPracticeActivity({
          field: categoryTab === 'reading_core' ? 'readingCount' : 'listeningCount',
          delta: 1,
          ...(unitAccuracyOk
            ? {
                completedStepId: buildFlowStepId('paraphrase', getStudyDayKey(), {
                  isRemediation: true,
                }),
              }
            : {}),
        });
        if (unitAccuracyOk) {
          try {
            await recordAtomProgress({
              atomId: PARAPHRASE_BANK_REFLOW_ATOM_ID,
              domain: 'vocab',
              score: Math.round((currentBatchPairs.length / Math.max(1, totalTries)) * 100),
              markMastered: false,
              applyCooldownDays: 7,
            });
          } catch {
            // Non-blocking cooldown update (Guardrails §2.4)
          }
        }
      }
    } else {
      playErrorThud();
      setBatchWrongCount((c) => c + 1);
      setWrongFlashId(rightPair.pairId);
      window.setTimeout(() => setWrongFlashId(null), 350);
    }
  };

  const handleAddPairToFsrs = async (p: ParaphrasePairEntry) => {
    const res = await addOrGetFsrsCard({
      itemId: `para:${p.pairId}`,
      source: categoryTab === 'reading_core' ? '阅读高频同义替换' : '听力核心考点转换',
      snapshot: {
        word: p.paraphrase,
        cardKind: 'reading_synonym',
        prompt: `${p.stem} ⇄ ? (${p.zh})`,
        answers: [p.paraphrase],
        clozePattern: buildClozePattern(p.paraphrase),
        topicTag: activeUnit?.topicTag,
        detail: `${p.stem} ⇄ ${p.paraphrase} [${p.ruleType}] · ${p.contextExample}`,
      },
    });
    playKeyClick();
    setSavedCardIds((prev) => ({ ...prev, [p.pairId]: true }));
    onNotify(res.created ? `已将「${p.stem} ⇄ ${p.paraphrase}」加入遗忘曲线` : '该同义对已在复习队列中');
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      {/* Top Category & Mode Header */}
      <div className="surface-card rounded-2xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex rounded-[10px] bg-[var(--surface-inset)] p-1 text-xs">
              <button
                type="button"
                onClick={() => {
                  setCategoryTab('reading_core');
                  setBatchPage(0);
                  setMatchedIds({});
                  setSelectedStemId(null);
                }}
                className={`px-3 py-1.5 rounded-md font-medium inline-flex items-center gap-1.5 transition ${
                  categoryTab === 'reading_core'
                    ? 'bg-[var(--surface-card)] text-[var(--brand-text)] shadow-2xs'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>阅读高频同义对</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setCategoryTab('listening_core');
                  setBatchPage(0);
                  setMatchedIds({});
                  setSelectedStemId(null);
                }}
                className={`px-3 py-1.5 rounded-md font-medium inline-flex items-center gap-1.5 transition ${
                  categoryTab === 'listening_core'
                    ? 'bg-[var(--surface-card)] text-[var(--brand-text)] shadow-2xs'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <Headphones className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>听力题干-原音对</span>
              </button>
            </div>
            <span className="px-2.5 py-0.5 rounded-md bg-[var(--surface-inset)] text-xs font-mono font-medium text-[var(--ink-secondary)] tabular-nums">
              全库 {bank.totalPairs} 组
            </span>
          </div>
          <p className="text-xs text-[var(--ink-secondary)]">
            直接建立考场「题干词 ⇄ 原文/音频改写表达」的英英秒级条件反射。
          </p>
        </div>

        <div className="inline-flex rounded-[10px] bg-[var(--surface-inset)] p-1 text-xs">
          <button
            type="button"
            onClick={() => setMode('arena')}
            className={`px-3 py-1.5 rounded-md font-medium inline-flex items-center gap-1.5 transition ${
              mode === 'arena'
                ? 'bg-[var(--surface-card)] text-[var(--brand-text)] shadow-2xs'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <Zap className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            <span>闪电配对训练</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('table')}
            className={`px-3 py-1.5 rounded-md font-medium inline-flex items-center gap-1.5 transition ${
              mode === 'table'
                ? 'bg-[var(--surface-card)] text-[var(--brand-text)] shadow-2xs'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <Table2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            <span>对照速查表</span>
          </button>
        </div>
      </div>

      {/* Master-Detail: Left Unit List (4 cols) + Right Reflex Workspace (8 cols) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
        <div className="md:col-span-4 surface-card rounded-2xl overflow-hidden divide-y divide-[var(--border-hairline)]">
          <div className="px-4 py-3 bg-[var(--surface-inset)]/70 text-xs font-medium text-[var(--ink-muted)]">
            专题单元目录
          </div>
          {filteredUnits.map((u) => {
            const active = u.unitId === activeUnit.unitId;
            return (
              <Tooltip
                key={u.unitId}
                side="right"
                maxWidthClass="max-w-sm"
                content={
                  <div className="space-y-0.5">
                    <div className="font-semibold">{u.title}</div>
                    <div className="opacity-80">{u.subtitle}</div>
                  </div>
                }
              >
                <button
                  type="button"
                  onClick={() => {
                    setSelectedUnitId(u.unitId);
                    setBatchPage(0);
                    setMatchedIds({});
                    setSelectedStemId(null);
                  }}
                  className={`w-full px-4 py-3 text-left flex items-center justify-between gap-2 transition ${
                    active
                      ? 'bg-[var(--brand-subtle)] border-l-2 border-l-[var(--brand-primary)]'
                      : 'hover:bg-[var(--surface-inset)]/50'
                  }`}
                >
                  <div className="min-w-0">
                    <div
                      className="text-sm font-semibold text-[var(--ink-primary)] line-clamp-2 leading-snug"
                      title={u.title}
                    >
                      {u.title}
                    </div>
                    <div
                      className="text-xs text-[var(--ink-muted)] truncate mt-0.5"
                      title={u.subtitle}
                    >
                      {u.subtitle}
                    </div>
                  </div>
                  <span className="text-xs font-mono text-[var(--ink-muted)] shrink-0 tabular-nums">
                    {u.pairs.length}组
                  </span>
                </button>
              </Tooltip>
            );
          })}
        </div>

        <div className="md:col-span-8 surface-card rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
            <div className="space-y-0.5">
              <h3 className="text-base font-semibold text-[var(--ink-primary)]">
                {activeUnit.title}
              </h3>
              <p className="text-xs text-[var(--ink-secondary)]">{activeUnit.subtitle}</p>
            </div>
            {mode === 'arena' && (
              <span className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] font-mono text-xs font-medium text-[var(--ink-secondary)] tabular-nums shrink-0">
                第 {(batchPage % totalBatches) + 1} / {totalBatches} 组
              </span>
            )}
          </div>

          {mode === 'arena' ? (
            <div className="space-y-5">
              <div className="text-xs text-[var(--ink-secondary)]">
                先点左侧<strong className="font-semibold text-[var(--ink-primary)]">「题干原词」</strong>（自动发音），再点右侧等价的<strong className="font-semibold text-[var(--ink-primary)]">「原文/音频同义改写」</strong>完成连线消除：
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* Left Column: Stems */}
                <div className="space-y-2.5">
                  <div className="text-xs font-medium text-[var(--ink-muted)] px-1">
                    题干高频考点词 (Stem)
                  </div>
                  {currentBatchPairs.map((p) => {
                    const done = matchedIds[p.pairId];
                    const selected = selectedStemId === p.pairId;
                    return (
                      <button
                        key={p.pairId}
                        type="button"
                        disabled={done}
                        onClick={() => {
                          playKeyClick();
                          setSelectedStemId(p.pairId);
                          playPronunciation({ text: p.stem, rate: 1.0, accent: 'en-GB' });
                        }}
                        className={`w-full min-h-[48px] px-4 py-3 rounded-[10px] border text-left transition active:scale-[0.99] ${
                          done
                            ? 'border-[var(--status-success)]/40 bg-[var(--status-success)]/[0.06] text-[var(--status-success)] opacity-75'
                            : selected
                              ? 'border-[var(--brand-text)] bg-[var(--brand-subtle)] text-[var(--ink-primary)] font-medium'
                              : 'border-[var(--border-hairline)] bg-[var(--surface-card)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-inset)]/50 text-[var(--ink-primary)]'
                        }`}
                      >
                        <div className="font-editorial-serif text-[15px] sm:text-[16px] leading-[1.6]">
                          {p.stem}
                        </div>
                        {done && <div className="text-xs mt-0.5">{p.zh}</div>}
                      </button>
                    );
                  })}
                </div>

                {/* Right Column: Paraphrases */}
                <div className="space-y-2.5">
                  <div className="text-xs font-medium text-[var(--ink-muted)] px-1">
                    原文 / 音频改写 (Paraphrase)
                  </div>
                  {rightShuffledPairs.map((p) => {
                    const done = matchedIds[p.pairId];
                    const wrong = wrongFlashId === p.pairId;
                    return (
                      <button
                        key={`right_${p.pairId}`}
                        type="button"
                        disabled={done}
                        onClick={() => void handleTapRight(p)}
                        className={`w-full min-h-[48px] px-4 py-3 rounded-[10px] border text-left transition active:scale-[0.99] ${
                          done
                            ? 'border-[var(--status-success)]/40 bg-[var(--status-success)]/[0.06] text-[var(--status-success)] opacity-75'
                            : wrong
                              ? 'border-[var(--status-danger)] bg-[var(--status-danger)]/10 text-[var(--status-danger)] animate-shake'
                              : 'border-[var(--border-hairline)] bg-[var(--surface-card)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-inset)]/50 text-[var(--ink-primary)]'
                        }`}
                      >
                        <div className="font-editorial-serif text-[15px] sm:text-[16px] leading-[1.6]">
                          {p.paraphrase}
                        </div>
                        {done && (
                          <div className="text-xs mt-0.5 inline-flex items-center gap-1">
                            <Check className="w-3.5 h-3.5 stroke-[1.75] shrink-0" aria-hidden="true" />
                            <span>
                              [{p.ruleType}] 对应 {p.stem}
                            </span>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {allBatchMatched && (
                <div className="border-l-2 border-[var(--status-success)] pl-4 py-2 flex flex-wrap items-center justify-between gap-3 text-sm">
                  <div className="font-medium text-[var(--ink-primary)] inline-flex items-center gap-2">
                    <CheckCircle2
                      className="w-4 h-4 stroke-[1.75] text-[var(--status-success)] shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      本组 5 对同义改写全部配对成功，可进入下一组或切至速查表将生疏词对收入闪卡。
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setBatchPage((b) => b + 1);
                      setMatchedIds({});
                      setSelectedStemId(null);
                    }}
                    className="min-h-[44px] px-4 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium inline-flex items-center gap-1.5 transition active:scale-[0.99]"
                  >
                    <span>下一组闪电配对</span>
                    <ArrowRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="divide-y divide-[var(--border-hairline)] max-h-[540px] overflow-y-auto">
              {activeUnit.pairs.map((p) => (
                <div
                  key={p.pairId}
                  className="py-4 first:pt-1 flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-editorial-serif font-semibold text-[16px] text-[var(--ink-primary)]">
                        {p.stem}
                      </span>
                      <ArrowLeftRight
                        className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-muted)] shrink-0"
                        aria-hidden="true"
                      />
                      <span className="font-editorial-serif font-semibold text-[16px] text-[var(--brand-text)]">
                        {p.paraphrase}
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
                        {p.ruleType}
                      </span>
                      <span className="text-[var(--ink-secondary)]">{p.zh}</span>
                    </div>
                    {p.contextExample && (
                      <div className="font-editorial-serif text-[15px] leading-[1.65] text-[var(--ink-secondary)]">
                        {p.contextExample}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      aria-label={`朗读 ${p.stem} 与 ${p.paraphrase}`}
                      title={`朗读 ${p.stem} 与 ${p.paraphrase}`}
                      onClick={() =>
                        playPronunciation({ text: `${p.stem}. ${p.paraphrase}`, rate: 0.98, accent: 'en-GB' })
                      }
                      className="btn-editorial-secondary min-h-[36px] px-2.5 py-1.5 rounded-[10px] inline-flex items-center justify-center"
                    >
                      <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={savedCardIds[p.pairId]}
                      onClick={() => void handleAddPairToFsrs(p)}
                      className={`min-h-[36px] px-3 py-1.5 rounded-[10px] font-medium inline-flex items-center gap-1.5 transition ${
                        savedCardIds[p.pairId]
                          ? 'bg-[var(--surface-inset)] text-[var(--status-success)]'
                          : 'btn-editorial-secondary'
                      }`}
                    >
                      {savedCardIds[p.pairId] ? (
                        <>
                          <Check className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                          <span>已收</span>
                        </>
                      ) : (
                        <>
                          <BookPlus className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                          <span>闪卡</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
