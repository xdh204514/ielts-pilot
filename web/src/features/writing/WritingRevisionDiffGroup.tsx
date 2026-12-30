import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { GitBranch } from 'lucide-react';
import { db } from '../../db/db';
import {
  computeWordDiffSegments,
  getWritingRevisionPairs,
  REVISION_ISSUE_LABELS,
} from '../../engine/writingRevisionLoop';

export const WritingRevisionDiffGroup: React.FC = () => {
  const drafts = useLiveQuery(() => db.writingDrafts.toArray(), []) ?? [];
  const pairs = useMemo(() => getWritingRevisionPairs(drafts), [drafts]);
  const [selectedV2Id, setSelectedV2Id] = useState<string>('');

  if (pairs.length === 0) {
    return null;
  }

  const activePair =
    pairs.find((p) => p.v2.draftId === selectedV2Id) ?? pairs[0];
  const fullDiff = computeWordDiffSegments(
    activePair.v1.content,
    activePair.v2.content
  );

  return (
    <div
      data-writing-revision-diff-group="true"
      className="surface-card rounded-2xl p-5 sm:p-6 space-y-5 text-xs sm:text-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border-hairline)]">
        <div className="space-y-0.5">
          <div className="text-[15px] sm:text-base font-semibold text-[var(--ink-primary)] flex items-center gap-2">
            <GitBranch
              className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0"
              aria-hidden="true"
            />
            <span>
              写作分组 · 一稿 (v1) 与二稿 (v2) 并排改写对比 ({pairs.length} 篇)
            </span>
          </div>
          <p className="text-xs text-[var(--ink-muted)]">
            左侧标红为一稿删改表达，右侧标绿为二稿升级表达。
          </p>
        </div>

        {pairs.length > 1 ? (
          <select
            value={activePair.v2.draftId}
            onChange={(e) => setSelectedV2Id(e.target.value)}
            className="min-h-[38px] px-3 py-1.5 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] text-xs font-medium text-[var(--ink-primary)] focus:outline-none focus:border-[var(--brand-primary)]"
          >
            {pairs.map((p) => (
              <option key={p.v2.draftId} value={p.v2.draftId}>
                [{p.v2.taskType.toUpperCase()}] {p.v2.promptTitle}
              </option>
            ))}
          </select>
        ) : (
          <span className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]">
            [{activePair.v2.taskType.toUpperCase()}] {activePair.v2.promptTitle}
          </span>
        )}
      </div>

      {/* Side-by-Side Full Draft Comparison (de-boxed hairline columns) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 lg:divide-x lg:divide-[var(--border-hairline)]">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="text-[var(--status-danger)]">一稿 (draft_v1)</span>
            <span className="font-mono tabular-nums text-[var(--ink-muted)]">
              {activePair.v1.wordCount} 词
            </span>
          </div>
          <div className="border-l-2 border-[var(--border-strong)] pl-3.5 font-editorial-serif text-[16px] leading-[1.75] whitespace-pre-wrap text-[var(--ink-secondary)]">
            {fullDiff.map((seg, i) => {
              if (seg.type === 'added') return null;
              if (seg.type === 'removed') {
                return (
                  <span
                    key={i}
                    className="bg-[var(--status-danger)]/14 text-[var(--status-danger)] line-through px-0.5 rounded-sm"
                  >
                    {seg.text}
                  </span>
                );
              }
              return <span key={i}>{seg.text}</span>;
            })}
          </div>
        </div>

        <div className="space-y-2.5 lg:pl-5 pt-4 lg:pt-0 border-t lg:border-t-0 border-[var(--border-hairline)]">
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="text-[var(--status-success)]">二稿 (draft_v2)</span>
            <span className="font-mono tabular-nums text-[var(--ink-muted)]">
              {activePair.v2.wordCount} 词
            </span>
          </div>
          <div className="border-l-2 border-[var(--brand-text)] pl-3.5 font-editorial-serif text-[16px] leading-[1.75] whitespace-pre-wrap text-[var(--ink-primary)]">
            {fullDiff.map((seg, i) => {
              if (seg.type === 'removed') return null;
              if (seg.type === 'added') {
                return (
                  <span
                    key={i}
                    className="bg-[var(--status-success)]/15 text-[var(--status-success)] font-medium px-0.5 rounded-sm"
                  >
                    {seg.text}
                  </span>
                );
              }
              return <span key={i}>{seg.text}</span>;
            })}
          </div>
        </div>
      </div>

      {/* Per-Sentence Revision Log */}
      {activePair.v2.revisions && activePair.v2.revisions.length > 0 && (
        <div className="space-y-2.5 pt-4 border-t border-[var(--border-hairline)]">
          <div className="text-xs font-medium text-[var(--ink-muted)]">逐句改写记录</div>
          <div className="divide-y divide-[var(--border-hairline)]">
            {activePair.v2.revisions.map((rev) => {
              const sDiff = computeWordDiffSegments(rev.before, rev.after);
              return (
                <div
                  key={rev.sentenceIndex}
                  className="py-3 first:pt-1 last:pb-0 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="font-mono tabular-nums font-medium text-[var(--ink-muted)]">
                      第 {rev.sentenceIndex + 1} 句
                    </span>
                    {rev.issueTags.map((t) => (
                      <span
                        key={t}
                        className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] text-xs font-medium"
                      >
                        {REVISION_ISSUE_LABELS[t]}
                      </span>
                    ))}
                    {rev.keptOriginal && (
                      <span className="text-xs text-[var(--ink-muted)]">
                        （保留原句：{rev.keepReason || '无'}）
                      </span>
                    )}
                  </div>
                  {!rev.keptOriginal && (
                    <div className="font-editorial-serif text-[16px] leading-[1.72] text-[var(--ink-primary)]">
                      {sDiff.map((seg, idx) =>
                        seg.type === 'removed' ? (
                          <span
                            key={idx}
                            className="bg-[var(--status-danger)]/14 text-[var(--status-danger)] line-through px-0.5 rounded-sm"
                          >
                            {seg.text}
                          </span>
                        ) : seg.type === 'added' ? (
                          <span
                            key={idx}
                            className="bg-[var(--status-success)]/15 text-[var(--status-success)] font-medium px-0.5 rounded-sm"
                          >
                            {seg.text}
                          </span>
                        ) : (
                          <span key={idx}>{seg.text}</span>
                        )
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default WritingRevisionDiffGroup;
