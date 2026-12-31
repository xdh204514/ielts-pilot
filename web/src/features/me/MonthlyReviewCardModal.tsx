import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Download, Image as ImageIcon, X } from 'lucide-react';
import { FluidModalShell } from '../../components/FluidMotion';
import { db } from '../../db/db';
import {
  buildMonthlyReviewSummary,
  exportMonthlyReviewCardPng,
  renderMonthlyReviewCardSvg,
  triggerDelayedBlobDownload,
} from '../../engine/monthlyReviewCard';
import type { UserProfileRecord } from '../../types/pack';

interface MonthlyReviewCardModalProps {
  open?: boolean;
  profile?: UserProfileRecord;
  streakDays: number;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

export const MonthlyReviewCardModal: React.FC<MonthlyReviewCardModalProps> = ({
  open = true,
  profile,
  streakDays,
  onClose,
  onNotify,
}) => {
  const [exporting, setExporting] = useState(false);

  const activityRows = useLiveQuery(() => db.dailyActivity.toArray(), []) ?? [];
  const fsrsCards = useLiveQuery(() => db.fsrsCards.toArray(), []) ?? [];
  const atomRows = useLiveQuery(() => db.atomProgress.toArray(), []) ?? [];
  const screenedKnownCount =
    useLiveQuery(() => db.vocabScreening.where('decision').equals('known').count(), []) ?? 0;
  const timeMachineSnapshots =
    useLiveQuery(() => db.timeMachineSnapshots.toArray(), []) ?? [];

  const summary = useMemo(
    () =>
      buildMonthlyReviewSummary({
        streakDays,
        profile,
        activityRows,
        fsrsCards,
        atomRows,
        screenedKnownCount,
        timeMachineSnapshots,
      }),
    [activityRows, atomRows, fsrsCards, profile, screenedKnownCount, streakDays, timeMachineSnapshots]
  );

  const svgMarkup = useMemo(() => renderMonthlyReviewCardSvg(summary), [summary]);
  const svgDataUri = useMemo(
    () => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`,
    [svgMarkup]
  );

  const handleSavePng = async () => {
    setExporting(true);
    try {
      const res = await exportMonthlyReviewCardPng(summary);
      onNotify(
        res.format === 'png'
          ? `已保存高清本月成长复盘图：${res.filename}`
          : `当前环境不支持 Canvas PNG 编码，已自动保存无损矢量图：${res.filename}`
      );
    } finally {
      setExporting(false);
    }
  };

  const handleSaveSvg = () => {
    const filename = `${summary.footerSlug || 'english-pilot'}-monthly-${summary.yearMonth}.svg`;
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    triggerDelayedBlobDownload(blob, filename);
    onNotify(`已保存无损 SVG 复盘卡：${filename}`);
  };

  return (
    <FluidModalShell
      open={open}
      onClose={onClose}
      ariaLabel="月度成长复盘存图卡"
      zIndexClass="z-[120]"
      backdropClassName="bg-black/60 backdrop-blur-xs"
      panelClassName="surface-popover w-full max-w-2xl rounded-2xl overflow-hidden my-auto"
      dataAttrs={{ 'data-monthly-review-modal': 'true' }}
    >
      <div>
        <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="text-[15px] sm:text-base font-semibold text-[var(--ink-primary)] flex flex-wrap items-center gap-2">
              <ImageIcon className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0" aria-hidden="true" />
              <span>{summary.monthLabel} · 月度成长复盘存图卡</span>
              <span
                data-monthly-review-proficiency-badge={summary.trackId}
                className="px-2.5 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-mono text-xs font-medium"
              >
                {summary.estimatedBand}
              </span>
            </div>
            <div className="text-xs text-[var(--ink-secondary)]">
              基于本地真实学习记录生成 · 已牢记词卡与已筛过熟词分开统计 · 支持一键存图
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭复盘卡弹窗"
            title="关闭复盘卡弹窗"
            className="p-2 rounded-[10px] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-inset)] transition"
          >
            <X className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 bg-[var(--surface-inset)] flex justify-center max-h-[65dvh] overflow-y-auto overscroll-contain">
          <img
            src={svgDataUri}
            alt={`${summary.monthLabel} 英语成长复盘卡`}
            className="w-full max-w-[440px] rounded-2xl shadow-[var(--shadow-card)] border border-[var(--border-hairline)]"
          />
        </div>

        <div className="px-5 py-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2 text-xs">
          <button
            type="button"
            onClick={handleSaveSvg}
            className="min-h-[40px] px-3.5 py-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] font-medium transition"
          >
            导出矢量 SVG
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] px-3.5 py-2 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition"
            >
              关闭
            </button>
            <button
              type="button"
              disabled={exporting}
              onClick={() => void handleSavePng()}
              className="min-h-[40px] px-4 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium inline-flex items-center gap-1.5 disabled:opacity-50 transition"
            >
              <Download className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              <span>{exporting ? '正在生成 PNG...' : '一键保存 PNG 图片'}</span>
            </button>
          </div>
        </div>
      </div>
    </FluidModalShell>
  );
};
