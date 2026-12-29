import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Download, Image as ImageIcon, X } from 'lucide-react';
import { db } from '../../db/db';
import {
  buildMonthlyReviewSummary,
  exportMonthlyReviewCardPng,
  renderMonthlyReviewCardSvg,
  triggerDelayedBlobDownload,
} from '../../engine/monthlyReviewCard';
import type { UserProfileRecord } from '../../types/pack';

interface MonthlyReviewCardModalProps {
  profile?: UserProfileRecord;
  streakDays: number;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

export const MonthlyReviewCardModal: React.FC<MonthlyReviewCardModalProps> = ({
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
    <div
      data-monthly-review-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-[120] bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-fade-up"
      >
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="text-sm sm:text-base font-extrabold flex flex-wrap items-center gap-2">
              <ImageIcon className="w-4 h-4 text-blue-600" />
              <span>{summary.monthLabel} · 月度成长复盘存图卡</span>
              <span
                data-monthly-review-proficiency-badge={summary.trackId}
                className="px-2.5 py-0.5 rounded-full bg-blue-600/10 text-blue-700 dark:text-blue-300 font-mono text-xs font-bold"
              >
                {summary.estimatedBand}
              </span>
            </div>
            <div className="text-[11px] text-slate-500">
              基于本地真实学习记录生成 · 已牢记词卡与已筛过熟词分开统计 · 支持一键存图
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭复盘卡弹窗"
            className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 bg-slate-100/70 dark:bg-slate-950 flex justify-center max-h-[65vh] overflow-y-auto">
          <img
            src={svgDataUri}
            alt={`${summary.monthLabel} 英语成长复盘卡`}
            className="w-full max-w-[440px] rounded-2xl shadow-xl border border-slate-800/40"
          />
        </div>

        <div className="px-5 py-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
          <button
            type="button"
            onClick={handleSaveSvg}
            className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 font-bold hover:border-blue-500"
          >
            导出矢量 SVG
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 font-bold text-slate-500"
            >
              关闭
            </button>
            <button
              type="button"
              disabled={exporting}
              onClick={() => void handleSavePng()}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold inline-flex items-center gap-1.5 disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              <span>{exporting ? '正在生成 PNG...' : '一键保存 PNG 图片'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
