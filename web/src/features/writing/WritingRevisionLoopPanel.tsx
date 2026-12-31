import React, { useState } from 'react';
import { AlertTriangle, ArrowRight, CheckCircle2, PenTool } from 'lucide-react';
import { HydraulicCollapse } from '../../components/FluidMotion';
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
  onOpenArchiveDiff?: () => void;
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
  onOpenArchiveDiff,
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
        onNotify(`已保存初稿与修改稿对比，${lessonId} 点亮第 3 星！`);
      } else {
        onNotify('已保存一稿 (v1) 与二稿 (v2)！可在「复习库 / 错题与回流」并排对比改写差异。');
      }
    } catch (err) {
      onNotify(err instanceof Error ? err.message : String(err));
    } finally {
      setSettling(false);
    }
  };

  return (
    <div className="pt-4 border-t border-[var(--border-hairline)] space-y-4 text-xs sm:text-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="text-[15px] font-semibold text-[var(--ink-primary)] flex items-center gap-2">
            <PenTool
              className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0"
              aria-hidden="true"
            />
            <span>
              二稿修改对比{lessonId ? ' · 3 星作业必做' : ''}
            </span>
          </div>
          <div className="text-xs text-[var(--ink-secondary)]">
            按「语法错误 &gt; 重复用词 &gt; 缺少衔接 &gt; 句子过长」提取最多 5 句逐句升级。
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {open && (
            <button
              type="button"
              onClick={() => setLoopOpen(false)}
              className="btn-editorial-secondary min-h-[40px] px-3.5 py-2 text-xs"
            >
              收起并解锁编辑
            </button>
          )}
          <button
            type="button"
            disabled={checking}
            onClick={() => void handleStartLoop()}
            className="min-h-[44px] px-5 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] disabled:opacity-50 text-white text-sm font-medium transition"
          >
            {checking ? '正在检查初稿...' : open ? '重新检查初稿' : '开始二稿修改'}
          </button>
        </div>
      </div>

      {doneBanner && (
        <div className="border-l-2 border-[var(--status-success)] pl-3.5 py-1 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[var(--status-success)] leading-relaxed">
          <span className="inline-flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 stroke-[1.75] shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              本篇已完成二稿修改对比（初稿与修改稿均已存档，可随时查看一二稿并排差异高亮）。
            </span>
          </span>
          {onOpenArchiveDiff && (
            <button
              type="button"
              onClick={onOpenArchiveDiff}
              className="btn-editorial-secondary min-h-[38px] px-3 py-1.5 text-xs text-[var(--ink-primary)] inline-flex items-center gap-1.5 shrink-0"
            >
              <span>查看一二稿并排差异</span>
              <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      <HydraulicCollapse open={open} itemKey={promptId}>
        <div className="space-y-4 pt-3 border-t border-[var(--border-hairline)]">
          {items.length === 0 ? (
            <div className="space-y-3 text-xs">
              <div className="border-l-2 border-[var(--status-success)] pl-3.5 py-0.5 text-[var(--status-success)] font-medium flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 stroke-[1.75] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  本地检查未发现明显硬伤。请从下方初稿中自选 1 句润色升级，完成修改后即可保存：
                </span>
              </div>
              <div className="divide-y divide-[var(--border-hairline)] max-h-56 overflow-y-auto pr-1">
                {splitEssayIntoSentences(v1Snapshot).map((sp) => (
                  <button
                    key={sp.sentenceIndex}
                    type="button"
                    onClick={() => {
                      const picked = createManualUpgradeCandidate(v1Snapshot, sp.sentenceIndex);
                      if (picked) setItems([picked]);
                    }}
                    className="w-full text-left py-2.5 px-3 rounded-[10px] hover:bg-[var(--surface-inset)] transition"
                  >
                    <span className="font-mono tabular-nums font-medium text-xs text-[var(--brand-text)] mr-2.5">
                      第 {sp.sentenceIndex + 1} 句
                    </span>
                    <span className="font-editorial-serif text-[16px] leading-[1.68] text-[var(--ink-primary)]">
                      {sp.text}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="divide-y divide-[var(--border-hairline)]">
              {items.map((it, idx) => {
                const otherAlreadyKept =
                  (keptCount >= 1 && !it.keptOriginal) || items.length <= 1 || manualMode;
                return (
                  <div
                    key={it.sentenceIndex}
                    className="py-4 first:pt-1 last:pb-1 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono tabular-nums font-medium text-xs text-[var(--ink-muted)]">
                          原稿第 {it.sentenceIndex + 1} 句
                        </span>
                        {it.issueTags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--status-danger)] text-xs font-medium"
                          >
                            {REVISION_ISSUE_LABELS[tag]}
                          </span>
                        ))}
                      </div>

                      {it.keptOriginal ? (
                        <span className="text-xs font-medium text-[var(--ink-muted)]">
                          已选择保留原句 (1/1)
                        </span>
                      ) : it.checkedOnce ? (
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[var(--surface-inset)] text-xs font-medium ${
                            it.resolved
                              ? 'text-[var(--status-success)]'
                              : 'text-[var(--status-warning)]'
                          }`}
                        >
                          {it.resolved ? (
                            <CheckCircle2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                          ) : (
                            <AlertTriangle className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                          )}
                          <span>{it.resolved ? '问题已消除' : '仍有提示，可再改一次'}</span>
                        </span>
                      ) : null}
                    </div>

                    <ul className="list-disc pl-4 text-xs text-[var(--ink-secondary)] space-y-0.5">
                      {it.issueMessages.map((msg, mIdx) => (
                        <li key={mIdx}>{msg}</li>
                      ))}
                    </ul>

                    <div className="border-l-2 border-[var(--border-strong)] pl-3.5 py-0.5 font-editorial-serif text-[16px] leading-[1.68] text-[var(--ink-secondary)]">
                      <span className="font-sans text-xs font-medium text-[var(--ink-muted)] mr-1.5">
                        原句：
                      </span>
                      {it.before}
                    </div>

                    {!it.keptOriginal ? (
                      <div className="space-y-2.5">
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
                          className="w-full rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-canvas)] p-3 font-editorial-serif text-[16px] leading-[1.68] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--brand-primary)] transition"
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
                            className="text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)] disabled:opacity-35 disabled:cursor-not-allowed transition"
                          >
                            {otherAlreadyKept
                              ? '保留原句额度已用完（最多 1 句）'
                              : '保留原句并说明理由（限 1 句）'}
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleRecheckOne(idx)}
                            className="min-h-[38px] px-3.5 py-1.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium text-xs transition"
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
                          className="flex-1 min-w-[200px] min-h-[40px] px-3 py-1.5 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-canvas)] text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--brand-primary)]"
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
                          className="btn-editorial-secondary min-h-[40px] px-3 py-1.5 text-xs"
                        >
                          改为改写句子
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--border-hairline)]">
            <span className="text-xs text-[var(--ink-secondary)] inline-flex items-center gap-1.5">
              {gate.ok && (
                <CheckCircle2
                  className="w-3.5 h-3.5 stroke-[1.75] text-[var(--status-success)] shrink-0"
                  aria-hidden="true"
                />
              )}
              <span>{gate.ok ? '所有待改写句已处理完毕，可结算保存' : gate.reason}</span>
            </span>
            <button
              type="button"
              disabled={!gate.ok || settling}
              onClick={() => void handleSettle()}
              className="min-h-[44px] px-5 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium text-sm disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {settling ? '保存中...' : '完成本篇'}
            </button>
          </div>
        </div>
      </HydraulicCollapse>
    </div>
  );
};
