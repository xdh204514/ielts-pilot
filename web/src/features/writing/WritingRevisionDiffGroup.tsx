import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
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
      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 text-xs sm:text-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
            ✍️ 写作分组 · 一稿 (v1) 与二稿 (v2) 并排改写对比 ({pairs.length} 篇)
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            左侧标红为一稿删改表达，右侧标绿为二稿升级表达。
          </p>
        </div>

        {pairs.length > 1 ? (
          <select
            value={activePair.v2.draftId}
            onChange={(e) => setSelectedV2Id(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-bold"
          >
            {pairs.map((p) => (
              <option key={p.v2.draftId} value={p.v2.draftId}>
                [{p.v2.taskType.toUpperCase()}] {p.v2.promptTitle}
              </option>
            ))}
          </select>
        ) : (
          <span className="px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200">
            [{activePair.v2.taskType.toUpperCase()}] {activePair.v2.promptTitle}
          </span>
        )}
      </div>

      {/* Side-by-Side Full Draft Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-rose-700 dark:text-rose-300">一稿 (draft_v1)</span>
            <span className="font-mono text-slate-500">{activePair.v1.wordCount} 词</span>
          </div>
          <div className="font-mono text-xs sm:text-[13px] leading-6 whitespace-pre-wrap text-slate-700 dark:text-slate-300">
            {fullDiff.map((seg, i) => {
              if (seg.type === 'added') return null;
              if (seg.type === 'removed') {
                return (
                  <span
                    key={i}
                    className="bg-rose-500/20 text-rose-800 dark:text-rose-200 line-through px-0.5 rounded"
                  >
                    {seg.text}
                  </span>
                );
              }
              return <span key={i}>{seg.text}</span>;
            })}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-emerald-500/30 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-emerald-700 dark:text-emerald-300">二稿 (draft_v2)</span>
            <span className="font-mono text-slate-500">{activePair.v2.wordCount} 词</span>
          </div>
          <div className="font-mono text-xs sm:text-[13px] leading-6 whitespace-pre-wrap text-slate-800 dark:text-slate-100">
            {fullDiff.map((seg, i) => {
              if (seg.type === 'removed') return null;
              if (seg.type === 'added') {
                return (
                  <span
                    key={i}
                    className="bg-emerald-500/20 text-emerald-900 dark:text-emerald-200 font-bold px-0.5 rounded"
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
        <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="text-xs font-bold text-slate-500">逐句改写记录：</div>
          <div className="space-y-2">
            {activePair.v2.revisions.map((rev) => {
              const sDiff = computeWordDiffSegments(rev.before, rev.after);
              return (
                <div
                  key={rev.sentenceIndex}
                  className="p-3 rounded-xl bg-slate-50/70 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 space-y-1 text-xs"
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono font-bold text-slate-500">
                      第 {rev.sentenceIndex + 1} 句
                    </span>
                    {rev.issueTags.map((t) => (
                      <span
                        key={t}
                        className="px-2 py-0.5 rounded-full bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 text-[11px] font-bold"
                      >
                        {REVISION_ISSUE_LABELS[t]}
                      </span>
                    ))}
                    {rev.keptOriginal && (
                      <span className="text-slate-500">
                        （保留原句：{rev.keepReason || '无'}）
                      </span>
                    )}
                  </div>
                  {!rev.keptOriginal && (
                    <div className="font-mono leading-relaxed">
                      {sDiff.map((seg, idx) =>
                        seg.type === 'removed' ? (
                          <span
                            key={idx}
                            className="bg-rose-500/15 text-rose-700 dark:text-rose-300 line-through px-0.5 rounded"
                          >
                            {seg.text}
                          </span>
                        ) : seg.type === 'added' ? (
                          <span
                            key={idx}
                            className="bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 font-bold px-0.5 rounded"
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
