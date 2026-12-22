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
      onNotify('📋 已复制压缩存档迁移码（不含任何 API 密钥）！添加到主屏幕打开后点击「粘贴迁移码」即可无损恢复。');
    } catch (err) {
      onNotify('生成迁移码失败：' + (err instanceof Error ? err.message : String(err)));
    }
  };

  const handleRestoreCode = async () => {
    try {
      const res = await importProgressFromCodeOrJson(pasteVal);
      setShowPasteBox(false);
      setPasteVal('');
      onDataRestored();
      onNotify(`✅ 迁移恢复成功！已导入 ${res.cardsRestored} 张记忆卡与 ${res.logsRestored} 条复习记录。`);
    } catch (err) {
      onNotify('❌ 迁移码解析失败：' + (err instanceof Error ? err.message : String(err)));
    }
  };

  return (
    <div className="bg-amber-500/15 border-b border-amber-500/40 px-4 py-2.5 text-xs space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="leading-relaxed">
          <strong className="text-amber-700 dark:text-amber-400">⚠️ iPadOS 双沙箱防丢档提醒：</strong>
          <span>
            Safari 标签页与「添加到主屏幕」后的独立应用存档物理隔离！强烈建议先点浏览器顶部分享按钮{' '}
            <strong>添加到主屏幕</strong> 再导题包开练。
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleCopyCode}
            className="px-2.5 py-1 rounded-lg bg-blue-600 text-white font-bold"
          >
            📋 一键复制存档迁移码
          </button>
          <button
            type="button"
            onClick={() => setShowPasteBox((v) => !v)}
            className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-medium"
          >
            📥 粘贴迁移码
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
            placeholder="在此粘贴 IELTS_PILOT_V32:... 迁移码"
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
