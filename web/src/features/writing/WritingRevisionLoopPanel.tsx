import React, { useState } from 'react';
import {
  checkEnglishWithHarper,
  isHarperLoaded,
  type HarperCheckResult,
  type HarperGrammarHint,
} from '../../engine/harperBrowser';
import { playMilestoneChord, playSuccessDing } from '../../engine/soundEffects';
import { countWritingWords, runLocalWritingCheck } from '../../engine/writingCheck';
import {
  canSettleRevisionLoop,
  countKeptOriginalSentences,
  createManualUpgradeCandidate,
  extractRevisionCandidates,
  recheckRevisedSentence,
  REVISION_ISSUE_LABELS,
  settleWritingRevisionLoop,
  splitEssayIntoSentences,
  type RevisionCandidateItem,
} from '../../engine/writingRevisionLoop';
import type { AiEssayReview } from '../../types/pack';

export interface WritingRevisionLoopPanelProps {
  promptId: string;
  taskType: 'task1' | 'task2';
  promptTitle: string;
  essayText: string;
  lessonId?: string;
  aiReview?: AiEssayReview | null;
  harperCheck?: (text: string) => Promise<HarperCheckResult>;
  onOpenChange?: (open: boolean) => void;
  onSettled: (v2Content: string, star3Lit: boolean) => void;
  onNotify: (msg: string) => void;
}

export const WritingRevisionLoopPanel: React.FC<WritingRevisionLoopPanelProps> = ({
  promptId,
  taskType,
  promptTitle,
  essayText,
  lessonId,
  aiReview,
  harperCheck = checkEnglishWithHarper,
  onOpenChange,
  onSettled,
  onNotify,
}) => {
  const [open, setOpen] = useState(false);
  const [v1Snapshot, setV1Snapshot] = useState('');
  const [items, setItems] = useState<RevisionCandidateItem[]>([]);
  const [manualMode, setManualMode] = useState(false);
  const [checking, setChecking] = useState(false);
  const [settling, setSettling] = useState(false);
  const [doneBanner, setDoneBanner] = useState(false);

  const setLoopOpen = (next: boolean) => {
    setOpen(next);
    onOpenChange?.(next);
  };

  const minWords = taskType === 'task1' ? 150 : 250;
  const currentWords = countWritingWords(essayText);

  const handleStartLoop = async () => {
    if (checking) return;
    if (currentWords < 40) {
      onNotify('请先完成初稿正文，再开始二稿修改对比');
      return;
    }
    setChecking(true);
    try {
      let harperHints: HarperGrammarHint[] = [];
      // When !aiReview (no AI review yet), automatically invoke Harper Worker check on demand!
      if (!aiReview || isHarperLoaded()) {
        const hr = await harperCheck(essayText);
        if (hr.available) harperHints = hr.hints;
      }
      const localReport = runLocalWritingCheck({
        text: essayText,
        minWords,
        maxWords: minWords + 250,
        mustUse: [],
      });
      const candidates = extractRevisionCandidates({
        essayText,
        minWords,
        maxWords: minWords + 250,
        localReport,
        harperHints,
        aiReview,
        maxSentences: 5,
      });
      setV1Snapshot(essayText);
      setItems(candidates);
      setManualMode(candidates.length === 0);
      setDoneBanner(false);
      setLoopOpen(true);
    } finally {
      setChecking(false);
    }
  };

  const handleRecheckOne = async (idx: number) => {
    const target = items[idx];
    if (!target) return;
    let harperHints: HarperGrammarHint[] | undefined;
    if (!aiReview || isHarperLoaded()) {
      const hr = await harperCheck(target.after);
      if (hr.available) harperHints = hr.hints;
    }
    const res = recheckRevisedSentence({
      candidate: target,
      nextText: target.after,
      harperHints,
    });
    setItems((prev) => prev.map((it, i) => (i === idx ? res.updated : it)));
    if (res.updated.resolved) {
      playSuccessDing();
    }
  };

  const keptCount = countKeptOriginalSentences(items);
  const gate = canSettleRevisionLoop(items);

  const handleSettle = async () => {
    if (!gate.ok || settling) return;
    setSettling(true);
    try {
      const res = await settleWritingRevisionLoop({
        promptId,
        taskType,
        promptTitle,
        lessonId,
        v1Content: v1Snapshot,
        items,
        lastReview: aiReview,
      });
      playMilestoneChord();
      setDoneBanner(true);
      setLoopOpen(false);
      onSettled(res.draftV2.content, res.star3Lit);
      if (res.star3Lit && lessonId) {
        onNotify(`🎉 已保存初稿与修改稿对比，${lessonId} 点亮第 3★！`);
      } else {
        onNotify('已保存一稿 (v1) 与二稿 (v2)！可在「我的档案 → 错题本」并排对比改写差异。');
      }
    } catch (err) {
      onNotify(err instanceof Error ? err.message : String(err));
    } finally {
      setSettling(false);
    }
  };

  return (
    <div className="rounded-2xl border border-indigo-500/30 bg-indigo-500/5 p-4 space-y-3 text-xs sm:text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5">
          <div className="font-extrabold text-indigo-900 dark:text-indigo-200">
            ✍️ 二稿修改对比（逐句改错 · 保存初稿/修改稿对比{lessonId ? ' · 3★ 作业必做' : ''}）
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-400">
            按「语法错误 &gt; 重复用词 &gt; 缺少衔接 &gt; 句子过长」提取最多 5 句逐句升级。
          </div>
        </div>
        <div className="flex items-center gap-2">
          {open && (
            <button
              type="button"
              onClick={() => setLoopOpen(false)}
              className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold text-xs transition"
            >
              收起并解锁编辑
            </button>
          )}
          <button
            type="button"
            disabled={checking}
            onClick={() => void handleStartLoop()}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-xs transition"
          >
            {checking ? '正在检查初稿...' : open ? '重新检查初稿' : '开始二稿修改'}
          </button>
        </div>
      </div>

      {doneBanner && (
        <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-800 dark:text-emerald-200 text-xs font-bold">
          ✓ 本篇已完成二稿修改对比（初稿与修改稿均已存档，可在「我的档案 → 错题本」查看并排差异高亮）。
        </div>
      )}

      {open && (
        <div className="space-y-3 pt-2 border-t border-indigo-500/20">
          {items.length === 0 ? (
            <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5 text-xs">
              <div className="text-emerald-700 dark:text-emerald-300 font-bold">
                ✓ 本地检查未发现明显硬伤！请从下方初稿中自选 1 句润色升级，完成修改后即可保存并计 3★：
              </div>
              <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
                {splitEssayIntoSentences(v1Snapshot).map((sp) => (
                  <button
                    key={sp.sentenceIndex}
                    type="button"
                    onClick={() => {
                      const picked = createManualUpgradeCandidate(v1Snapshot, sp.sentenceIndex);
                      if (picked) setItems([picked]);
                    }}
                    className="w-full text-left p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-blue-500 hover:bg-blue-50/40 dark:hover:bg-blue-950/30 transition"
                  >
                    <span className="font-mono font-extrabold text-blue-600 dark:text-blue-400 mr-2">
                      第 {sp.sentenceIndex + 1} 句
                    </span>
                    <span className="text-slate-700 dark:text-slate-200">{sp.text}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            items.map((it, idx) => {
              const otherAlreadyKept = (keptCount >= 1 && !it.keptOriginal) || items.length <= 1 || manualMode;
              return (
                <div
                  key={it.sentenceIndex}
                  className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono font-extrabold text-xs text-slate-500">
                        原稿第 {it.sentenceIndex + 1} 句
                      </span>
                      {it.issueTags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 rounded-full bg-rose-500/12 text-rose-700 dark:text-rose-300 text-[11px] font-bold"
                        >
                          {REVISION_ISSUE_LABELS[tag]}
                        </span>
                      ))}
                    </div>

                    {it.keptOriginal ? (
                      <span className="text-xs font-bold text-slate-500">已选择保留原句 (1/1)</span>
                    ) : it.checkedOnce ? (
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold ${
                          it.resolved
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-amber-500/20 text-amber-800 dark:text-amber-200'
                        }`}
                      >
                        {it.resolved ? '✓ 问题已消除' : '⚠ 仍有提示，可再改一次'}
                      </span>
                    ) : null}
                  </div>

                  <ul className="list-disc pl-4 text-xs text-slate-600 dark:text-slate-400 space-y-0.5">
                    {it.issueMessages.map((msg, mIdx) => (
                      <li key={mIdx}>{msg}</li>
                    ))}
                  </ul>

                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 font-mono text-xs text-slate-600 dark:text-slate-300">
                    原句：{it.before}
                  </div>

                  {!it.keptOriginal ? (
                    <div className="space-y-2">
                      <textarea
                        rows={2}
                        value={it.after}
                        spellCheck={false}
                        onChange={(e) => {
                          const val = e.target.value;
                          setItems((prev) =>
                            prev.map((row, i) =>
                              i === idx
                                ? { ...row, after: val, checkedOnce: false, resolved: false }
                                : row
                            )
                          );
                        }}
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-2.5 font-mono text-xs sm:text-sm focus:outline-none focus:border-blue-600"
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          disabled={otherAlreadyKept}
                          onClick={() =>
                            setItems((prev) =>
                              prev.map((row, i) =>
                                i === idx ? { ...row, keptOriginal: true } : row
                              )
                            )
                          }
                          className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 disabled:opacity-35 disabled:cursor-not-allowed"
                        >
                          {otherAlreadyKept
                            ? '保留原句额度已用完（最多 1 句）'
                            : '保留原句并说明理由（限 1 句）'}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleRecheckOne(idx)}
                          className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs"
                        >
                          检查改写
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={it.keepReason}
                        placeholder="请填写保留原句的理由（如：此处刻意使用短句强调转折）..."
                        onChange={(e) => {
                          const val = e.target.value;
                          setItems((prev) =>
                            prev.map((row, i) =>
                              i === idx ? { ...row, keepReason: val } : row
                            )
                          );
                        }}
                        className="flex-1 min-w-[200px] px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setItems((prev) =>
                            prev.map((row, i) =>
                              i === idx ? { ...row, keptOriginal: false, keepReason: '' } : row
                            )
                          )
                        }
                        className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold"
                      >
                        改为改写句子
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <span className="text-xs text-slate-500">
              {gate.ok ? '✓ 所有待改写句已处理完毕，可结算保存' : gate.reason}
            </span>
            <button
              type="button"
              disabled={!gate.ok || settling}
              onClick={() => void handleSettle()}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              {settling ? '保存中...' : '完成本篇'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
