import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Download, Smartphone, X } from 'lucide-react';
import {
  applyValidatedBackupV8,
  db,
  exportCompactMigrationCode,
  exportFullBackupFileBlob,
  importProgressFromCodeOrJson,
  parseAndValidateBackupV8,
} from '../db/db';

const SNOOZE_KEY = 'ielts_install_banner_snooze_until';
const SNOOZE_DURATION_MS = 14 * 24 * 3600 * 1000; // G3: 14 days

function isBannerSnoozed(): boolean {
  try {
    if (typeof localStorage === 'undefined') return false;
    const until = Number(localStorage.getItem(SNOOZE_KEY) || '0');
    return Number.isFinite(until) && until > Date.now();
  } catch {
    return false;
  }
}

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
  const [dismissed, setDismissed] = useState<boolean>(() => isBannerSnoozed());
  const [showPasteBox, setShowPasteBox] = useState(false);
  const [pasteVal, setPasteVal] = useState('');

  const atomCount = useLiveQuery(() => db.atomProgress.count(), []) ?? 0;
  const fsrsCount = useLiveQuery(() => db.fsrsCards.count(), []) ?? 0;
  const activityCount = useLiveQuery(() => db.dailyActivity.count(), []) ?? 0;
  const takesCount = useLiveQuery(() => db.speakingTakes.count(), []) ?? 0;
  const draftsCount = useLiveQuery(() => db.writingDrafts.count(), []) ?? 0;
  const hasRealProgress =
    atomCount > 0 || fsrsCount > 0 || activityCount > 0 || takesCount > 0 || draftsCount > 0;

  // F4: In standalone mode on fresh empty install, show a one-click file restore helper!
  if (isStandalone) {
    if (hasRealProgress || dismissed) return null;
    return (
      <div className="bg-[var(--surface-card)] border-b border-[var(--border-hairline)] px-4 sm:px-6 py-2.5 text-xs text-[var(--ink-secondary)] flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex flex-wrap items-center gap-1.5 leading-relaxed">
          <Download className="w-3.5 h-3.5 stroke-[1.75] text-[var(--brand-text)] shrink-0" aria-hidden="true" />
          <strong className="font-semibold text-[var(--ink-primary)]">刚从 Safari 添加到主屏幕？</strong>
          <span>若你在浏览器中已有学习进度或录音，可一键从完整备份文件恢复：</span>
        </span>
        <div className="flex items-center gap-2">
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium cursor-pointer transition">
            <span>从备份文件恢复</span>
            <input
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                try {
                  const text = await file.text();
                  const preview = parseAndValidateBackupV8(text);
                  const res = await applyValidatedBackupV8(preview);
                  onDataRestored();
                  onNotify(
                    `已恢复 ${res.cardsRestored} 张复习卡、${res.atomsRestored} 项专项进度与 ${res.takesRestored} 段录音！`
                  );
                } catch (err) {
                  onNotify('恢复失败：' + (err instanceof Error ? err.message : String(err)));
                } finally {
                  e.target.value = '';
                }
              }}
            />
          </label>
          <button
            type="button"
            aria-label="关闭备份恢复提示"
            title="关闭（14 天内不再提示）"
            onClick={() => {
              try {
                localStorage.setItem(SNOOZE_KEY, String(Date.now() + SNOOZE_DURATION_MS));
              } catch {
                // Ignore
              }
              setDismissed(true);
            }}
            className="p-1.5 rounded-[10px] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-inset)] transition"
          >
            <X className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  if (!isTouchTablet || dismissed) return null;

  const handleSnoozeDismiss = () => {
    try {
      localStorage.setItem(SNOOZE_KEY, String(Date.now() + SNOOZE_DURATION_MS));
    } catch {
      // Ignore
    }
    setDismissed(true);
  };

  const handleExportFullFile = async () => {
    try {
      const { blob, filename } = await exportFullBackupFileBlob();
      const file = new File([blob], filename, { type: 'application/json' });
      const nav = navigator as Navigator & {
        canShare?: (data: { files: File[] }) => boolean;
      };
      if (nav.share && nav.canShare?.({ files: [file] })) {
        await nav.share({ files: [file], title: 'IELTS Pilot 完整学习备份' });
        onNotify('已打开系统分享面板，选择「存储到“文件”」即可在主屏全屏版导入完整进度与录音！');
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      onNotify(`已下载完整备份 ${filename}（含口语录音），添加到主屏后可直接导入！`);
    } catch (err) {
      onNotify('导出失败：' + (err instanceof Error ? err.message : String(err)));
    }
  };

  const handleCopyCode = async () => {
    try {
      const code = await exportCompactMigrationCode();
      await navigator.clipboard.writeText(code);
      onNotify('已复制 V8 进度同步码（不含录音）！从主屏幕打开应用后粘贴即可恢复。');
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
      onNotify(
        `学习进度已同步！共恢复 ${res.cardsRestored} 张复习卡、${res.atomsRestored} 项专项进度。`
      );
    } catch (err) {
      onNotify('同步码无效：' + (err instanceof Error ? err.message : String(err)));
    }
  };

  return (
    <div className="bg-[var(--surface-card)] border-b border-[var(--border-hairline)] px-4 sm:px-6 py-2.5 text-xs text-[var(--ink-secondary)] space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="leading-relaxed flex items-start gap-1.5">
          <Smartphone className="w-3.5 h-3.5 stroke-[1.75] text-[var(--brand-text)] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <strong className="font-semibold text-[var(--ink-primary)]">建议添加到主屏幕全屏练习：</strong>
            <span>
              点击浏览器分享按钮选择 <strong className="font-medium text-[var(--ink-primary)]">添加到主屏幕</strong> 解锁全屏与防清缓存保护。
              {hasRealProgress
                ? ' 检测到你在浏览器中已有学习进度，因 iOS 存储隔离且同步码不含录音，强烈建议先导出「完整备份文件」搬家！'
                : '（浏览器与主屏图标存储相互独立，随时可用完整备份文件迁移）。'}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          {hasRealProgress && (
            <button
              type="button"
              onClick={() => void handleExportFullFile()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium transition"
            >
              <Download className="w-3.5 h-3.5 stroke-[1.75] shrink-0" aria-hidden="true" />
              <span>导出完整备份（含录音）</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => void handleCopyCode()}
            className={
              hasRealProgress
                ? 'px-3 py-1.5 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] font-medium transition'
                : 'px-3 py-1.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium transition'
            }
          >
            复制同步码
          </button>
          <button
            type="button"
            onClick={() => setShowPasteBox((v) => !v)}
            className="px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-inset)] hover:border-[var(--border-strong)] text-[var(--ink-primary)] font-medium transition"
          >
            粘贴恢复
          </button>
          <button
            type="button"
            onClick={handleSnoozeDismiss}
            aria-label="关闭添加到主屏幕提示"
            title="关闭（14 天内不再提示）"
            className="p-1.5 rounded-[10px] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-inset)] transition"
          >
            <X className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
          </button>
        </div>
      </div>

      {showPasteBox && (
        <div className="flex gap-2 pt-1">
          <input
            type="text"
            value={pasteVal}
            onChange={(e) => setPasteVal(e.target.value)}
            placeholder="粘贴跨设备轻量同步码..."
            className="flex-1 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] px-3 py-1.5 font-mono text-base text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]"
          />
          <button
            type="button"
            onClick={() => void handleRestoreCode()}
            className="px-3.5 py-1.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium transition"
          >
            确认恢复
          </button>
        </div>
      )}
    </div>
  );
};
