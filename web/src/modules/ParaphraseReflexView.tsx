import React, { useEffect, useMemo, useState } from 'react';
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
    return <div className="p-10 text-center text-xs text-slate-500">正在加载阅读与听力核心同义替换快反库...</div>;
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
    <div className="space-y-5">
      {/* Top Category & Mode Header */}
      <div className="p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => {
                  setCategoryTab('reading_core');
                  setBatchPage(0);
                  setMatchedIds({});
                  setSelectedStemId(null);
                }}
                className={`px-3 py-1.5 rounded-lg font-extrabold transition ${
                  categoryTab === 'reading_core'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                📖 阅读高频同义对
              </button>
              <button
                type="button"
                onClick={() => {
                  setCategoryTab('listening_core');
                  setBatchPage(0);
                  setMatchedIds({});
                  setSelectedStemId(null);
                }}
                className={`px-3 py-1.5 rounded-lg font-extrabold transition ${
                  categoryTab === 'listening_core'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                🎧 听力题干-原音对
              </button>
            </div>
            <span className="text-xs font-mono text-slate-400">全库 {bank.totalPairs} 组</span>
          </div>
          <p className="text-xs text-slate-500">
            戒掉“英译中”慢速中转，直接建立考场「题干词 ⇄ 原文/音频改写表达」的英英秒级条件反射
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setMode('arena')}
            className={`px-3 py-1.5 rounded-lg font-bold ${
              mode === 'arena' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs' : 'text-slate-500'
            }`}
          >
            ⚡ 闪电配对训练
          </button>
          <button
            type="button"
            onClick={() => setMode('table')}
            className={`px-3 py-1.5 rounded-lg font-bold ${
              mode === 'table' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs' : 'text-slate-500'
            }`}
          >
            📋 对照速查表
          </button>
        </div>
      </div>

      {/* Master-Detail: Left Unit List (4 cols) + Right Reflex Workspace (8 cols) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
        <div className="md:col-span-4 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800/80">
          <div className="px-4 py-2.5 bg-slate-50/70 dark:bg-slate-950/60 text-[11px] font-bold text-slate-400">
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
                    <div className="font-bold">{u.title}</div>
                    <div className="text-slate-300">{u.subtitle}</div>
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
                      ? 'bg-blue-600/8 dark:bg-blue-500/12 border-l-4 border-l-blue-600'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-extrabold line-clamp-2 leading-snug">{u.title}</div>
                    <div className="text-[11px] text-slate-400 truncate mt-0.5">{u.subtitle}</div>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400 shrink-0">{u.pairs.length}组</span>
                </button>
              </Tooltip>
            );
          })}
        </div>

        <div className="md:col-span-8 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-sm sm:text-base font-extrabold">{activeUnit.title}</h3>
              <p className="text-xs text-slate-500">{activeUnit.subtitle}</p>
            </div>
            {mode === 'arena' && (
              <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 font-mono text-xs font-bold">
                第 {(batchPage % totalBatches) + 1} / {totalBatches} 组
              </span>
            )}
          </div>

          {mode === 'arena' ? (
            <div className="space-y-4">
              <div className="text-xs text-slate-500">
                👆 先点左侧<strong>「题干原词」</strong>（自动发音），再点右侧等价的<strong>「原文/音频同义改写」</strong>完成连线消除：
              </div>

              <div className="grid grid-cols-2 gap-3">
                {/* Left Column: Stems */}
                <div className="space-y-2">
                  <div className="text-[11px] font-bold text-slate-400 px-1">题干高频考点词 (Stem)</div>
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
                        className={`w-full p-3 rounded-xl border text-left transition ${
                          done
                            ? 'border-emerald-500/30 bg-emerald-500/8 text-emerald-700 dark:text-emerald-400 opacity-65'
                            : selected
                              ? 'border-2 border-blue-600 bg-blue-600/10 text-blue-700 dark:text-blue-300 font-extrabold'
                              : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 hover:border-blue-500 font-semibold'
                        }`}
                      >
                        <div className="text-xs sm:text-sm font-serif">{p.stem}</div>
                        {done && <div className="text-[10px] mt-0.5">{p.zh}</div>}
                      </button>
                    );
                  })}
                </div>

                {/* Right Column: Paraphrases */}
                <div className="space-y-2">
                  <div className="text-[11px] font-bold text-slate-400 px-1">原文 / 音频改写 (Paraphrase)</div>
                  {rightShuffledPairs.map((p) => {
                    const done = matchedIds[p.pairId];
                    const wrong = wrongFlashId === p.pairId;
                    return (
                      <button
                        key={`right_${p.pairId}`}
                        type="button"
                        disabled={done}
                        onClick={() => void handleTapRight(p)}
                        className={`w-full p-3 rounded-xl border text-left transition ${
                          done
                            ? 'border-emerald-500/30 bg-emerald-500/8 text-emerald-700 dark:text-emerald-400 opacity-65'
                            : wrong
                              ? 'border-rose-500 bg-rose-500/12 animate-shake'
                              : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 hover:border-indigo-500 font-semibold'
                        }`}
                      >
                        <div className="text-xs sm:text-sm font-serif">{p.paraphrase}</div>
                        {done && (
                          <div className="text-[10px] mt-0.5">
                            ✓ [{p.ruleType}] 对应 {p.stem}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {allBatchMatched && (
                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="font-extrabold text-emerald-800 dark:text-emerald-300">
                    🎉 本组 5 对同义改写全部秒配成功！可点击下方换下一组或将生疏词对收入闪卡。
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setBatchPage((b) => b + 1);
                      setMatchedIds({});
                      setSelectedStemId(null);
                    }}
                    className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-extrabold"
                  >
                    下一组闪电配对 →
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[540px] overflow-y-auto">
              {activeUnit.pairs.map((p) => (
                <div key={p.pairId} className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-serif font-extrabold text-sm text-blue-700 dark:text-blue-300">
                        {p.stem}
                      </span>
                      <span className="text-slate-400">⇄</span>
                      <span className="font-serif font-extrabold text-sm text-emerald-700 dark:text-emerald-300">
                        {p.paraphrase}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-semibold text-slate-500">
                        {p.ruleType}
                      </span>
                      <span className="text-slate-500">{p.zh}</span>
                    </div>
                    {p.contextExample && (
                      <div className="text-[11px] font-serif text-slate-500">{p.contextExample}</div>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        playPronunciation({ text: `${p.stem}. ${p.paraphrase}`, rate: 0.98, accent: 'en-GB' })
                      }
                      className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700"
                    >
                      🔊
                    </button>
                    <button
                      type="button"
                      disabled={savedCardIds[p.pairId]}
                      onClick={() => void handleAddPairToFsrs(p)}
                      className="px-2.5 py-1 rounded-lg bg-blue-600/10 text-blue-600 dark:text-blue-400 font-bold disabled:opacity-45"
                    >
                      {savedCardIds[p.pairId] ? '✓ 已收' : '+ 闪卡'}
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
