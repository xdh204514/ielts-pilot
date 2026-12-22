import React, { useState } from 'react';
import { exportCompactMigrationCode, importProgressFromCodeOrJson } from '../db/db';

interface IpadInstallBannerProps {
  isTouchTablet: boolean;
  isStandalone: boolean;
  onNotify: (msg: string) => void;
  onDataRestored: () => void;
}

export const IpadInstallBanner: React.FC<IpadInstallBannerProps> = ({
  isTouchTablet,
  isStandalone,
  onNotify,
  onDataRestored,
}) => {
  const [dismissed, setDismissed] = useState(false);
  const [showPasteBox, setShowPasteBox] = useState(false);
  const [pasteVal, setPasteVal] = useState('');

  if (!isTouchTablet || isStandalone || dismissed) return null;

  const handleCopyCode = async () => {
    try {
      const code = await exportCompactMigrationCode();
      await navigator.clipboard.writeText(code);
      onNotify('已复制学习进度同步码！从主屏幕打开应用后粘贴即可恢复全部记录。');
    } catch (err) {
      onNotify('复制失败：' + (err instanceof Error ? err.message : String(err)));
    }
  };

  const handleRestoreCode = async () => {
    try {
      const res = await importProgressFromCodeOrJson(pasteVal);
      setShowPasteBox(false);
      setPasteVal('');
      onDataRestored();
      onNotify(`学习进度已同步！共恢复 ${res.cardsRestored} 张卡片与 ${res.logsRestored} 条练习记录。`);
    } catch (err) {
      onNotify('同步码无效：' + (err instanceof Error ? err.message : String(err)));
    }
  };

  return (
    <div className="bg-amber-500/15 border-b border-amber-500/30 px-4 py-2.5 text-xs space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="leading-relaxed">
          <strong className="text-amber-700 dark:text-amber-400">📲 建议添加到主屏幕全屏练习：</strong>
          <span>
            点击浏览器顶部分享按钮选择 <strong>添加到主屏幕</strong>，即可解锁沉浸全屏与离线使用（浏览器网页与主屏图标的学习进度相互独立，可用同步码一键搬家）。
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleCopyCode}
            className="px-2.5 py-1 rounded-lg bg-blue-600 text-white font-semibold"
          >
            复制进度码
          </button>
          <button
            type="button"
            onClick={() => setShowPasteBox((v) => !v)}
            className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-medium"
          >
            粘贴恢复
          </button>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            className="px-2 py-1 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          >
            ✕
          </button>
        </div>
      </div>

      {showPasteBox && (
        <div className="flex gap-2 pt-1">
          <input
            type="text"
            value={pasteVal}
            onChange={(e) => setPasteVal(e.target.value)}
            placeholder="粘贴刚复制的进度同步码..."
            className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 font-mono text-xs"
          />
          <button
            type="button"
            onClick={handleRestoreCode}
            className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold"
          >
            确认恢复
          </button>
        </div>
      )}
    </div>
  );
};
