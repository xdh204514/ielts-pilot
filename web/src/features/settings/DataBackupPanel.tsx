import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  AlertTriangle,
  Bell,
  BellOff,
  Bookmark,
  Copy,
  Download,
  FolderOpen,
  Mic,
  Upload,
} from 'lucide-react';
import { FluidModalShell } from '../../components/FluidMotion';
import {
  applyValidatedBackupV8,
  db,
  estimateFullBackupSize,
  exportCompactMigrationCode,
  exportExternalResourcePack,
  exportFullBackupFileBlob,
  importCorpusPackFromRawText,
  nextMonotonicTimestamp,
  parseAndValidateBackupV8,
  type BackupPreviewInfo,
  type BackupRestoreMode,
  type BackupSizeEstimate,
} from '../../db/db';
import { buildOrUpdateDailyPlan } from '../../engine/localPlannerL0';
import { playSuccessDing } from '../../engine/soundEffects';

export interface DataBackupPanelProps {
  onPlanUpdated: () => void;
  onNotify: (msg: string) => void;
  embedded?: boolean;
}

export const DataBackupPanel: React.FC<DataBackupPanelProps> = ({
  onPlanUpdated,
  onNotify,
  embedded = false,
}) => {
  const profile = useLiveQuery(() => db.profile.get('singleton'), []);
  const legacyBookmarkCount = useLiveQuery(() => db.resourceBookmarks.count(), []) ?? 0;
  const [migrationInput, setMigrationInput] = useState('');
  const [pendingRestorePreview, setPendingRestorePreview] = useState<BackupPreviewInfo | null>(null);
  const [restoreMode, setRestoreMode] = useState<BackupRestoreMode>('merge');
  const [replaceSecondConfirm, setReplaceSecondConfirm] = useState(false);
  const [takeSelectionModal, setTakeSelectionModal] = useState<{
    estimate: BackupSizeEstimate;
    selectedIds: Record<string, boolean>;
  } | null>(null);

  const handlePackFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const res = await importCorpusPackFromRawText(text);
      await buildOrUpdateDailyPlan();
      playSuccessDing();
      onPlanUpdated();
      onNotify(
        `题包导入完成！共更新 ${res.totalItems} 条语料${
          res.errataUpdatedCards > 0 ? `（修正 ${res.errataUpdatedCards} 张卡片释义）` : ''
        }`
      );
    } catch (err) {
      onNotify('题包格式有误：' + (err instanceof Error ? err.message : String(err)));
    } finally {
      e.target.value = '';
    }
  };

  const deliverBackupFile = async (selectedTakeIds?: ReadonlySet<string>) => {
    const { blob, filename } = await exportFullBackupFileBlob({ selectedTakeIds });
    const file = new File([blob], filename, { type: 'application/json' });
    const nav = navigator as Navigator & {
      canShare?: (data: { files: File[] }) => boolean;
    };
    if (nav.share && nav.canShare?.({ files: [file] })) {
      try {
        await nav.share({ files: [file], title: 'IELTS Pilot 完整学习备份' });
        onNotify('已打开系统文件分享，可存入「文件」App 或隔空投送！');
        return;
      } catch {
        // User cancelled share sheet -> fallback to download
      }
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    onNotify(`已下载完整备份 ${filename}（含进度与录音，不含任何个人 API 密钥）`);
  };

  const handleDownloadFullBackup = async () => {
    try {
      const est = await estimateFullBackupSize();
      if (est.exceedsLimit) {
        const selected: Record<string, boolean> = {};
        let accBytes = 350 * 1024;
        for (let i = 0; i < est.candidateTakes.length; i++) {
          const t = est.candidateTakes[i];
          if ((t.pinned || i < 10) && accBytes + t.estimatedBytes <= est.maxBytes) {
            selected[t.takeId] = true;
            accBytes += t.estimatedBytes;
          }
        }
        setTakeSelectionModal({ estimate: est, selectedIds: selected });
        return;
      }
      await deliverBackupFile();
    } catch (err) {
      onNotify('导出失败：' + (err instanceof Error ? err.message : String(err)));
    }
  };

  const handleCopyMigrationCode = async () => {
    const code = await exportCompactMigrationCode();
    await navigator.clipboard.writeText(code);
    onNotify('已复制跨设备进度同步码（轻量剪贴板版，不含录音音频）！');
  };

  const handleExportLegacyBookmarksJson = async () => {
    try {
      const pack = await exportExternalResourcePack();
      const blob = new Blob([JSON.stringify(pack, null, 2)], { type: 'application/json' });
      const dateTag = new Date().toISOString().slice(0, 10);
      const filename = `ielts-pilot-legacy-bookmarks-${dateTag}.json`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      onNotify(`已导出旧版书签 JSON（共 ${pack.bookmarks.length} 条记录）`);
    } catch (err) {
      onNotify('导出旧版书签失败：' + (err instanceof Error ? err.message : String(err)));
    }
  };

  const handlePreviewBackupInput = (rawText: string) => {
    try {
      const preview = parseAndValidateBackupV8(rawText);
      setRestoreMode('merge');
      setReplaceSecondConfirm(false);
      setPendingRestorePreview(preview);
    } catch (err) {
      onNotify('备份校验未通过：' + (err instanceof Error ? err.message : String(err)));
    }
  };

  const handleBackupFileChosen = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      handlePreviewBackupInput(text);
    } catch (err) {
      onNotify('读取备份文件失败：' + (err instanceof Error ? err.message : String(err)));
    } finally {
      e.target.value = '';
    }
  };

  const handleConfirmApplyRestore = async () => {
    if (!pendingRestorePreview) return;
    if (restoreMode === 'replace' && !replaceSecondConfirm) return;
    try {
      const res = await applyValidatedBackupV8(pendingRestorePreview, { mode: restoreMode });
      await buildOrUpdateDailyPlan();
      playSuccessDing();
      setPendingRestorePreview(null);
      setRestoreMode('merge');
      setReplaceSecondConfirm(false);
      setMigrationInput('');
      onPlanUpdated();
      onNotify(
        restoreMode === 'replace'
          ? `已清空本机并全量覆盖恢复：${res.cardsRestored} 张复习卡 · ${res.atomsRestored} 项专项进度 · ${res.takesRestored} 段录音！`
          : `进度智能合并完成：${res.cardsRestored} 张复习卡 · ${res.atomsRestored} 项专项进度 · ${res.takesRestored} 段录音！`
      );
    } catch (err) {
      onNotify('恢复写入失败：' + (err instanceof Error ? err.message : String(err)));
    }
  };

  const cardClass = embedded
    ? 'space-y-4'
    : 'rounded-2xl surface-card p-5 sm:p-6 space-y-4';

  return (
    <div className={embedded ? 'space-y-5 text-sm leading-6' : 'max-w-3xl xl:max-w-4xl space-y-5 text-sm leading-6'}>
      <div className={cardClass}>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-0.5">
            {!embedded && (
              <div className="text-[15px] sm:text-base font-semibold text-[var(--ink-primary)]">
                本地数据备份、跨端迁移与题包导入
              </div>
            )}
            <p className="text-sm leading-6 text-[var(--ink-secondary)]">
              全部学习记录均存在当前浏览器本地库中，定期导出备份可在电脑与 iPad 间无损合并进度与口语录音。
            </p>
          </div>
          {profile && (
            <button
              type="button"
              onClick={() => {
                const nextDisabled = !profile.backupReminderDisabled;
                void db.profile.update('singleton', {
                  backupReminderDisabled: nextDisabled,
                  updatedAt: nextMonotonicTimestamp(profile.updatedAt),
                });
                onNotify(
                  nextDisabled
                    ? '已关闭 14 天离线未备份提醒'
                    : '已开启 14 天离线未备份提醒'
                );
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--brand-text)] underline shrink-0"
            >
              {profile.backupReminderDisabled ? (
                <BellOff className="w-3.5 h-3.5 stroke-[1.75] shrink-0" aria-hidden="true" />
              ) : (
                <Bell className="w-3.5 h-3.5 stroke-[1.75] shrink-0" aria-hidden="true" />
              )}
              <span>14天离线未备份提醒：{profile.backupReminderDisabled ? '已关闭' : '已开启'}</span>
            </button>
          )}
        </div>

        {(profile?.importedPacks || []).length > 0 && (
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-[var(--ink-muted)]">
              当前已装载题包：
            </div>
            <div className="divide-y divide-[var(--border-hairline)] rounded-xl bg-[var(--surface-inset)]">
              {(profile?.importedPacks || []).map((pk) => (
                <div
                  key={pk.packId}
                  className="px-3 py-2.5 flex items-center justify-between gap-2"
                >
                  <span className="font-medium text-[var(--ink-primary)] truncate" title={pk.packName}>
                    {pk.packName}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-[var(--surface-card)] font-mono text-xs tabular-nums text-[var(--ink-secondary)] font-medium shrink-0">
                    v{pk.version}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => void handleDownloadFullBackup()}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium text-sm transition"
          >
            <Download className="w-4 h-4 stroke-[1.75] shrink-0" aria-hidden="true" />
            <span>导出完整备份文件（含录音）</span>
          </button>
          <label className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] font-medium text-sm cursor-pointer transition">
            <Upload className="w-4 h-4 stroke-[1.75] shrink-0" aria-hidden="true" />
            <span>从备份文件恢复</span>
            <input
              type="file"
              aria-label="从备份文件恢复"
              accept=".json,application/json"
              onChange={handleBackupFileChosen}
              className="hidden"
            />
          </label>
          <button
            type="button"
            onClick={() => void handleCopyMigrationCode()}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] font-medium text-sm transition"
          >
            <Copy className="w-4 h-4 stroke-[1.75] shrink-0" aria-hidden="true" />
            <span>复制轻量同步码</span>
          </button>
          <label className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] font-medium text-sm cursor-pointer transition">
            <FolderOpen className="w-4 h-4 stroke-[1.75] shrink-0" aria-hidden="true" />
            <span>导入扩展题包 (.json)</span>
            <input
              type="file"
              aria-label="导入扩展题包 JSON 文件"
              accept=".json,application/json"
              onChange={handlePackFileImport}
              className="hidden"
            />
          </label>
          {legacyBookmarkCount > 0 && (
            <button
              type="button"
              data-export-legacy-bookmarks="true"
              onClick={() => void handleExportLegacyBookmarksJson()}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] font-medium text-sm transition"
            >
              <Bookmark className="w-4 h-4 stroke-[1.75] shrink-0" aria-hidden="true" />
              <span className="tabular-nums">导出旧版书签 JSON ({legacyBookmarkCount})</span>
            </button>
          )}
        </div>

        <div className="flex gap-2 pt-3 border-t border-[var(--border-hairline)]">
          <input
            type="text"
            aria-label="粘贴跨设备轻量同步码"
            value={migrationInput}
            onChange={(e) => setMigrationInput(e.target.value)}
            placeholder="粘贴跨设备轻量同步码（不含录音）预览并合并恢复..."
            className="flex-1 min-h-[40px] rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] px-3 py-2 font-mono text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--brand-primary)]"
          />
          <button
            type="button"
            disabled={!migrationInput.trim()}
            onClick={() => handlePreviewBackupInput(migrationInput)}
            className="min-h-[40px] px-4 py-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] font-medium text-sm disabled:opacity-40 transition"
          >
            预览恢复
          </button>
        </div>
      </div>

      <FluidModalShell
        open={Boolean(pendingRestorePreview)}
        onClose={() => {
          setPendingRestorePreview(null);
          setReplaceSecondConfirm(false);
        }}
        ariaLabel="确认恢复学习备份"
        backdropClassName="bg-black/55 backdrop-blur-xs"
        panelClassName="surface-popover rounded-2xl max-w-md w-full p-6 space-y-4 text-sm leading-6 my-auto"
      >
        {pendingRestorePreview && (
          <div className="space-y-4">
            <div className="text-base font-semibold inline-flex items-center gap-2 text-[var(--ink-primary)]">
              <Upload className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0" aria-hidden="true" />
              <span>确认恢复学习备份 (Schema v{pendingRestorePreview.schemaVersion})</span>
            </div>
            <div className="p-4 rounded-xl bg-[var(--surface-inset)] space-y-1.5 text-xs leading-5 text-[var(--ink-secondary)]">
              <div>备份时间：{new Date(pendingRestorePreview.exportedAt).toLocaleString()}</div>
              <div className="font-semibold text-[var(--ink-primary)]">备份包含数据：</div>
              <ul className="list-disc pl-5 space-y-1 tabular-nums">
                <li>
                  <strong className="text-[var(--ink-primary)]">{pendingRestorePreview.cardsCount}</strong> 张复习卡（含词根/要点卡）
                </li>
                <li>
                  <strong className="text-[var(--ink-primary)]">{pendingRestorePreview.atomsCount}</strong> 项专项进度与{' '}
                  <strong className="text-[var(--ink-primary)]">{pendingRestorePreview.screeningCount}</strong> 条筛词记录
                </li>
                <li>
                  <strong className="text-[var(--ink-primary)]">{pendingRestorePreview.takesCount}</strong> 段口语与跟读录音（含音频{' '}
                  {pendingRestorePreview.audioTakesCount} 段）
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-medium text-[var(--ink-secondary)]">恢复策略：</div>
              <label
                data-restore-mode-option="merge"
                className={`p-3 rounded-[10px] border flex items-start gap-2.5 cursor-pointer transition ${
                  restoreMode === 'merge'
                    ? 'border-[var(--brand-primary)] bg-[var(--brand-subtle)]'
                    : 'border-[var(--border-hairline)] hover:border-[var(--border-strong)]'
                }`}
              >
                <input
                  type="radio"
                  name="restoreMode"
                  checked={restoreMode === 'merge'}
                  onChange={() => {
                    setRestoreMode('merge');
                    setReplaceSecondConfirm(false);
                  }}
                  className="mt-1"
                />
                <div>
                  <div className="font-medium text-[var(--ink-primary)]">
                    智能无损合并（默认推荐）
                  </div>
                  <div className="text-xs leading-5 text-[var(--ink-secondary)]">
                    按最新时间戳与多设备打卡分片无损合并，绝不抹空本机已有的口语录音音频
                  </div>
                </div>
              </label>

              <label
                data-restore-mode-option="replace"
                className={`p-3 rounded-[10px] border flex items-start gap-2.5 cursor-pointer transition ${
                  restoreMode === 'replace'
                    ? 'border-[var(--status-danger)] bg-[var(--surface-inset)]'
                    : 'border-[var(--border-hairline)] hover:border-[var(--border-strong)]'
                }`}
              >
                <input
                  type="radio"
                  name="restoreMode"
                  checked={restoreMode === 'replace'}
                  onChange={() => {
                    setRestoreMode('replace');
                    setReplaceSecondConfirm(false);
                  }}
                  className="mt-1"
                />
                <div>
                  <div className="font-medium text-[var(--status-danger)] inline-flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 stroke-[1.75] shrink-0" aria-hidden="true" />
                    <span>清空本机并全量覆盖恢复</span>
                  </div>
                  <div className="text-xs leading-5 text-[var(--ink-secondary)]">
                    彻底清空本机现有卡片、打卡记录与本地录音，完全回退至该备份快照状态
                  </div>
                </div>
              </label>

              {restoreMode === 'replace' && (
                <label
                  data-restore-replace-step2="true"
                  className="border-l-2 border-[var(--status-danger)] bg-[var(--surface-inset)] pl-3.5 pr-3 py-2.5 rounded-r-[10px] flex items-start gap-2 cursor-pointer text-xs leading-5 text-[var(--status-danger)] font-medium"
                >
                  <input
                    type="checkbox"
                    checked={replaceSecondConfirm}
                    onChange={(e) => setReplaceSecondConfirm(e.target.checked)}
                    className="mt-1"
                  />
                  <span>
                    二次确认：我已知晓本机现有学习记录及备份未携带的本地录音将被彻底清空，不可撤销
                  </span>
                </label>
              )}
            </div>

            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setPendingRestorePreview(null);
                  setRestoreMode('merge');
                  setReplaceSecondConfirm(false);
                }}
                className="min-h-[40px] px-4 py-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] font-medium text-sm transition"
              >
                取消
              </button>
              <button
                type="button"
                data-confirm-restore-btn="true"
                disabled={restoreMode === 'replace' && !replaceSecondConfirm}
                onClick={() => void handleConfirmApplyRestore()}
                className={`min-h-[40px] px-5 py-2 rounded-[10px] text-white font-medium text-sm disabled:opacity-40 transition ${
                  restoreMode === 'replace'
                    ? 'bg-[var(--status-danger)] hover:opacity-90'
                    : 'bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)]'
                }`}
              >
                {restoreMode === 'replace' ? '确认清空并全量覆盖' : '确认合并导入'}
              </button>
            </div>
          </div>
        )}
      </FluidModalShell>

      <FluidModalShell
        open={Boolean(takeSelectionModal)}
        onClose={() => setTakeSelectionModal(null)}
        ariaLabel="录音总体积超过 50MB 内存保护线"
        backdropClassName="bg-black/55 backdrop-blur-xs"
        panelClassName="surface-popover rounded-2xl max-w-lg w-full p-6 space-y-4 text-xs leading-5 my-auto"
      >
        {takeSelectionModal && (
          <div className="space-y-4">
            <div className="space-y-1">
              <div className="text-base font-semibold inline-flex items-center gap-2 text-[var(--ink-primary)]">
                <Mic className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0" aria-hidden="true" />
                <span>录音总体积超过 50MB 内存保护线</span>
              </div>
              <p className="text-[var(--ink-secondary)]">
                为防止移动浏览器一次性打包超大音频导致内存溢出，已默认勾选「起点钉住录音」与最近 10 段录音，可自由调整：
              </p>
            </div>

            <div className="max-h-64 overflow-y-auto overscroll-contain divide-y divide-[var(--border-hairline)] bg-[var(--surface-inset)] rounded-xl">
              {takeSelectionModal.estimate.candidateTakes.map((t) => {
                const checked = Boolean(takeSelectionModal.selectedIds[t.takeId]);
                const rowTitle = `${t.topicId} ${t.slotKey} (${t.durationSec}s)${t.pinned ? ' [起点]' : ''}`;
                return (
                  <label
                    key={t.takeId}
                    className="px-3.5 py-2.5 flex items-center justify-between gap-2 cursor-pointer hover:bg-[var(--surface-card)]/60"
                  >
                    <span
                      className="flex items-center gap-2 truncate"
                      title={rowTitle}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) =>
                          setTakeSelectionModal((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  selectedIds: {
                                    ...prev.selectedIds,
                                    [t.takeId]: e.target.checked,
                                  },
                                }
                              : null
                          )
                        }
                      />
                      <span className="font-mono font-semibold text-[var(--ink-primary)]">{t.topicId}</span>
                      <span className="text-[var(--ink-secondary)] tabular-nums">
                        {t.slotKey} ({t.durationSec}s){t.pinned ? ' · 起点' : ''}
                      </span>
                    </span>
                    <span className="font-mono text-xs tabular-nums text-[var(--ink-muted)] shrink-0">
                      {Math.round(t.estimatedBytes / 1024)} KB
                    </span>
                  </label>
                );
              })}
            </div>

            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setTakeSelectionModal(null)}
                className="min-h-[40px] px-4 py-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] font-medium text-sm transition"
              >
                取消
              </button>
              <button
                type="button"
                onClick={async () => {
                  const chosen = new Set(
                    Object.entries(takeSelectionModal.selectedIds)
                      .filter(([, v]) => v)
                      .map(([k]) => k)
                  );
                  setTakeSelectionModal(null);
                  await deliverBackupFile(chosen);
                }}
                className="min-h-[40px] px-5 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium text-sm transition"
              >
                导出已勾选录音与全部进度
              </button>
            </div>
          </div>
        )}
      </FluidModalShell>
    </div>
  );
};
