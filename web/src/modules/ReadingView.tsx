import React, { useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { addOrGetFsrsCard, buildClozePattern, db, recordMistakeEvent } from '../db/db';
import type { ErrorTag } from '../types/pack';

interface ReadingViewProps {
  initialTrapFilter?: string;
  useSoftKeyboard: boolean;
  onNotify: (msg: string) => void;
  onAdvanceFlow?: () => void;
}

interface SettlementOutcome {
  choice: 'TRUE' | 'FALSE' | 'NOT GIVEN';
  locateOk: boolean;
  logicOk: boolean;
  recallPct: number;
  locateComment: string;
}

export const ReadingView: React.FC<ReadingViewProps> = ({
  initialTrapFilter,
  useSoftKeyboard,
  onNotify,
  onAdvanceFlow,
}) => {
  const allPassages = useLiveQuery(() => db.readingItems.toArray(), []);
  const [filterTrap, setFilterTrap] = useState<string>(initialTrapFilter || 'all');
  const [idx, setIdx] = useState(0);

  // Free highlight preview state (NO instant 2nd-click failure penalty!)
  const [anchorIdx, setAnchorIdx] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [range, setRange] = useState<[number, number] | null>(null);
  const [settlement, setSettlement] = useState<SettlementOutcome | null>(null);
  const [addedPairs, setAddedPairs] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (initialTrapFilter) {
      setFilterTrap(initialTrapFilter);
      setIdx(0);
    }
  }, [initialTrapFilter]);

  const filtered = useMemo(() => {
    if (!allPassages) return [];
    if (filterTrap === 'all') return allPassages;
    const sub = allPassages.filter((p) => p.trapType === filterTrap);
    return sub.length > 0 ? sub : allPassages;
  }, [allPassages, filterTrap]);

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
      // If user dragged across multiple words, finalize preview range; if single tap, keep anchorIdx for 2nd tap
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

    const tagsToRecord: ErrorTag[] = [];
    if (!logicOk) tagsToRecord.push('tfng_overinference');
    if (!locateOk) tagsToRecord.push('reading_anchor_miss');

    if (tagsToRecord.length > 0) {
      await recordMistakeEvent({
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
      locateComment =
        '⚠️ 你未先划荧光笔证据句就盲选了答案（考场请务必先划定位证据再判极性，上方已用绿虚线标出标准锚点区间）。';
    } else if (tooBroad) {
      locateComment = `⚠️ 荧光笔涂抹过宽（划了 ${selectedLen} 词，超过全段 45%），定位请精准锁定核心谓语与比较结构。`;
    } else if (locateOk) {
      locateComment = `✅ 荧光笔精准命中核心同义替换锚点（锚点覆盖率 Recall ${Math.round(recall * 100)}%）。`;
    } else {
      locateComment = `⚠️ 荧光笔选区偏离核心替换证据（覆盖率 ${Math.round(recall * 100)}%，上方已用绿虚线标出标准证据词）。`;
    }

    setSettlement({
      choice,
      locateOk,
      logicOk,
      recallPct: Math.round(recall * 100),
      locateComment,
    });
  };

  const handleAddParaphraseCard = async (pairKey: string, stem: string, passagePhrase: string, zh: string) => {
    if (!item) return;
    await addOrGetFsrsCard({
      itemId: `${item.itemId}:${pairKey}`,
      source: '📖 阅读真题替换词伙 (主动加入)',
      snapshot: {
        word: passagePhrase,
        cardKind: 'reading_synonym',
        prompt: `${stem} (${zh})`,
        answers: [passagePhrase],
        clozePattern: buildClozePattern(passagePhrase),
        detail: `${stem} ⇄ ${passagePhrase} · ${item.topic}`,
      },
    });
    setAddedPairs((prev) => ({ ...prev, [pairKey]: true }));
    onNotify(`✅ 已将同义替换「${passagePhrase}」加入 FSRS 记忆库！`);
  };

  if (!item) {
    return <div className="p-8 text-center text-xs text-slate-500">正在加载学术阅读 TFNG 题库...</div>;
  }

  const [rStart, rEnd] = range ?? [-1, -1];
  const selectedWordCount = rStart !== -1 ? rEnd - rStart + 1 : 0;

  return (
    <div className="space-y-4" onPointerUp={handlePointerUpGlobal}>
      {/* Filter & Navigation Bar */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={filterTrap}
            onChange={(e) => {
              setFilterTrap(e.target.value);
              setIdx(0);
              resetCurrentState();
            }}
            className="px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-semibold"
          >
            <option value="all">全部学术微段落 ({allPassages?.length || 32})</option>
            <option value="comparative_unmentioned">比较关系未提及 (NOT GIVEN 陷阱)</option>
            <option value="polarity_contradiction">极性/反义冲突 (FALSE 陷阱)</option>
            <option value="absolute_modifier">绝对化限定词偷换 (FALSE 陷阱)</option>
            <option value="synonym_paraphrase">高密度同义改写 (TRUE 命中)</option>
          </select>
          <span className="text-slate-500 dark:text-slate-400">
            篇目 {(idx % filtered.length) + 1} / {filtered.length} · {item.topic}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={resetCurrentState}
            className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            重做本篇
          </button>
          <button
            type="button"
            onClick={() => {
              setIdx((i) => i + 1);
              resetCurrentState();
            }}
            className="px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-bold"
          >
            下一篇 →
          </button>
        </div>
      </div>

      {/* Main Reading & TFNG Card */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 shadow-xs">
        {/* Clean Un-underlined Exam Statement (Zero Spoiler!) */}
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            📄 命题陈述 Statement（零人工划线剧透 · 请先在下方原文涂上荧光笔定位证据，再点选 T/F/NG 一次性结算）：
          </div>
          <div className="text-sm sm:text-base font-bold leading-relaxed">{item.statement}</div>
        </div>

        {/* Free Token Highlighter Area */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold">🖍️ 原文荧光笔草稿区（支持鼠标拖拽涂抹，或依次点击首词与尾词）</span>
            <div className="text-slate-500 dark:text-slate-400">
              {anchorIdx !== null
                ? '已选起点词，请点击终点词（再点同一词可选单字）...'
                : selectedWordCount > 0
                  ? `已高亮预览 ${selectedWordCount} 个词（可直接重划调整）`
                  : '尚未划选证据句'}
              {(selectedWordCount > 0 || anchorIdx !== null) && !settlement && (
                <button
                  type="button"
                  onClick={() => {
                    setAnchorIdx(null);
                    setRange(null);
                  }}
                  className="ml-2 text-blue-600 dark:text-blue-400 underline font-medium"
                >
                  清除高亮
                </button>
              )}
            </div>
          </div>

          <div className="no-touch-callout p-4 rounded-xl bg-slate-50/70 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 leading-8 text-sm sm:text-[15px] flex flex-wrap gap-x-1.5 gap-y-1">
            {item.tokens.map((tok, wIdx) => {
              const isAnchor = anchorIdx === wIdx;
              const inRange = rStart !== -1 && wIdx >= rStart && wIdx <= rEnd;
              const isStandardTarget = settlement && item.anchorTokenIndices.includes(wIdx);

              let tokenCls = 'px-1 py-0.5 rounded-md cursor-pointer transition ';
              if (isAnchor) {
                tokenCls += 'bg-blue-600 text-white font-bold';
              } else if (inRange) {
                tokenCls += 'bg-amber-300/60 dark:bg-amber-500/35 border-b-2 border-amber-500 font-semibold';
              } else if (isStandardTarget) {
                tokenCls += 'border-b-2 border-dashed border-emerald-500 text-emerald-700 dark:text-emerald-300';
              } else {
                tokenCls += 'hover:bg-slate-200/70 dark:hover:bg-slate-800';
              }

              return (
                <span
                  key={wIdx}
                  onPointerDown={(e) => handleTokenPointerDown(e, wIdx)}
                  onPointerEnter={() => handleTokenPointerEnter(wIdx)}
                  className={tokenCls}
                >
                  {tok}
                </span>
              );
            })}
          </div>
        </div>

        {/* One-Shot TFNG Polarity & Anchor Recall Settlement */}
        <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <div className="text-xs font-bold">
            ⚖️ 判断上方 Statement 与原文的逻辑极性（点击即同时结算荧光笔定位精度与逻辑判断）：
          </div>
          <div className="grid grid-cols-3 gap-2.5 text-xs sm:text-sm">
            {(['TRUE', 'FALSE', 'NOT GIVEN'] as const).map((opt) => {
              const picked = settlement?.choice === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => void handleSettleTfng(opt)}
                  className={`py-3 px-3 rounded-xl border font-bold transition ${
                    picked
                      ? 'border-2 border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                      : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {settlement && (
            <div
              className={`p-4 rounded-xl border text-xs space-y-2.5 leading-relaxed ${
                settlement.logicOk && settlement.locateOk
                  ? 'border-emerald-500/60 bg-emerald-500/5'
                  : 'border-amber-500/60 bg-amber-500/5'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div
                  className={`text-sm font-bold ${
                    settlement.logicOk ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
                  }`}
                >
                  {settlement.logicOk
                    ? `🎯 逻辑极性判断正确（标准答案：${item.answer}）！`
                    : `❌ 掉进考场逻辑陷阱！标准答案是 ${item.answer}（你选了 ${settlement.choice}）`}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIdx((i) => i + 1);
                    resetCurrentState();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 text-white font-bold"
                >
                  继续下一篇 →
                </button>
              </div>

              <div>• {settlement.locateComment}</div>
              <div>
                • <strong>考场逻辑拆解</strong>：{item.explanation}
              </div>

              {item.paraphrases.length > 0 && (
                <div className="pt-1 space-y-1.5">
                  <div className="font-semibold">📌 核心同义替换词伙（点击主动收入 FSRS 记忆库）：</div>
                  {item.paraphrases.map((pair, pIdx) => {
                    const pKey = `${item.itemId}_${pIdx}`;
                    const added = Boolean(addedPairs[pKey]);
                    return (
                      <div
                        key={pKey}
                        className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                      >
                        <span>
                          <code>{pair.stem}</code> ⇄ <strong className="font-mono">{pair.passage}</strong> ({pair.zh})
                        </span>
                        <button
                          type="button"
                          disabled={added}
                          onClick={() => void handleAddParaphraseCard(pKey, pair.stem, pair.passage, pair.zh)}
                          className={`px-2.5 py-1 rounded-lg font-bold ${
                            added ? 'bg-slate-200 dark:bg-slate-800 text-slate-500' : 'bg-blue-600 text-white'
                          }`}
                        >
                          {added ? '✓ 已入库' : '+ 加入记忆库'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {onAdvanceFlow && (
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={onAdvanceFlow}
                    className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold"
                  >
                    进入心流第 4 节说写实战 →
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
