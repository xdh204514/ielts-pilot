import React, { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  applyValidatedBackupV7,
  db,
  estimateFullBackupSize,
  exportCompactMigrationCode,
  exportFullBackupFileBlob,
  importCorpusPackFromRawText,
  type BackupSizeEstimate,
} from '../db/db';
import { parseAndValidateBackupV7, type BackupPreviewInfo } from '../db/backupSchema';
import { buildOrUpdateDailyPlan, summarizeMistakeLedger } from '../engine/localPlannerL0';
import { playSuccessDing } from '../engine/soundEffects';
import {
  applyDirtyCoachPlanText,
  buildDailyCoachPromptForClipboard,
  BYOK_VENDOR_ORDER,
  clearIsolatedVault,
  encryptAndSaveVaultWithPassphrase,
  isVaultEncrypted,
  isVaultSessionUnlocked,
  loadIsolatedVault,
  runDirectApiCoachPlan,
  saveIsolatedVault,
  unlockVaultWithPassphrase,
  VENDOR_PRESETS,
  type ByokVendorId,
  type IsolatedVaultConfig,
} from '../providers/aiCoach';

interface SyncSettingsViewProps {
  onNotify: (msg: string) => void;
  onPlanUpdated: () => void;
}

export const SyncSettingsView: React.FC<SyncSettingsViewProps> = ({ onNotify, onPlanUpdated }) => {
  const profile = useLiveQuery(() => db.profile.get('singleton'), []);
  const [tierTab, setTierTab] = useState<'clipboard' | 'byok' | 'auto'>('clipboard');
  const [vault, setVault] = useState<IsolatedVaultConfig>(() => loadIsolatedVault());
  const [dirtyPlanText, setDirtyPlanText] = useState('');
  const [migrationInput, setMigrationInput] = useState('');
  const [passphraseInput, setPassphraseInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [ledgerSummary, setLedgerSummary] = useState<Record<string, number>>({});

  // F3: Preview before restore & Over-50MB Take Selector
  const [pendingRestorePreview, setPendingRestorePreview] = useState<BackupPreviewInfo | null>(null);
  const [takeSelectionModal, setTakeSelectionModal] = useState<{
    estimate: BackupSizeEstimate;
    selectedIds: Record<string, boolean>;
  } | null>(null);

  useEffect(() => {
    void summarizeMistakeLedger().then((res) => setLedgerSummary(res.counts));
  }, []);

  const handleVendorChange = (v: ByokVendorId) => {
    const next: IsolatedVaultConfig = {
      vendor: v,
      baseUrl: VENDOR_PRESETS[v].baseUrl,
      model: VENDOR_PRESETS[v].defaultModel,
      apiKey: vault.apiKey,
    };
    setVault(next);
    saveIsolatedVault(next);
  };

  const handleSaveVaultField = (patch: Partial<IsolatedVaultConfig>) => {
    const next = { ...vault, ...patch };
    setVault(next);
    saveIsolatedVault(next);
  };

  const handleCopyDailyPrompt = async () => {
    const prompt = await buildDailyCoachPromptForClipboard();
    await navigator.clipboard.writeText(prompt);
    onNotify('已复制今日复盘指令！发送给豆包、Kimi 或 DeepSeek 网页版后将回复粘贴回下方即可。');
  };

  const handleApplyDirtyPlan = async () => {
    try {
      await applyDirtyCoachPlanText(dirtyPlanText, 'L1_CLIPBOARD');
      playSuccessDing();
      setDirtyPlanText('');
      onPlanUpdated();
      onNotify('复盘完成！今日训练重点与课表已更新。');
    } catch (err) {
      onNotify('未能识别粘贴的内容：' + (err instanceof Error ? err.message : String(err)));
    }
  };

  const handleDirectApiPlan = async () => {
    setBusy(true);
    try {
      saveIsolatedVault(vault);
      await runDirectApiCoachPlan();
      playSuccessDing();
      onPlanUpdated();
      onNotify('AI 私教已完成复盘并为你更新了今日课表！');
    } catch (err) {
      onNotify('连接未成功：' + (err instanceof Error ? err.message : String(err)));
    } finally {
      setBusy(false);
    }
  };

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
        `题包导入完成！共更新：听力 ${res.listeningCount} · 阅读 ${res.readingCount} · 写作 ${res.writingCount} · 口语 ${res.speakingCount}${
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
    URL.revokeObjectURL(url);
    onNotify(`已下载完整备份 ${filename}（含进度与录音，不含任何个人 API 密钥）`);
  };

  const handleDownloadFullBackup = async () => {
    try {
      const est = await estimateFullBackupSize();
      if (est.exceedsLimit) {
        // F3 #3: Default select pinned takes and latest 10 takes within budget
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
    onNotify('已复制 V7 跨设备进度同步码（轻量剪贴板版，不含录音音频）！');
  };

  const handlePreviewBackupInput = (rawText: string) => {
    try {
      const preview = parseAndValidateBackupV7(rawText);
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
    try {
      const res = await applyValidatedBackupV7(pendingRestorePreview);
      await buildOrUpdateDailyPlan();
      playSuccessDing();
      setPendingRestorePreview(null);
      setMigrationInput('');
      onPlanUpdated();
      onNotify(
        `进度合并恢复完成：${res.cardsRestored} 张卡片 · ${res.lessonsRestored} 课进度 · ${res.takesRestored} 段录音！`
      );
    } catch (err) {
      onNotify('恢复写入失败：' + (err instanceof Error ? err.message : String(err)));
    }
  };

  return (
    <div className="space-y-5 text-xs animate-fade-up">
      {/* Mode Switch Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {[
          {
            id: 'clipboard' as const,
            title: '📋 网页免费 AI 助手复盘',
            badge: '免配置默认',
            desc: '一键复制学习摘要发给豆包、Kimi 或 DeepSeek 网页版，将回复粘回即可定制明日重点。',
          },
          {
            id: 'byok' as const,
            title: '🔑 连接个人大模型密钥',
            badge: '高级可选',
            desc: '自带兼容 CORS 的个人模型密钥或本地 Ollama，在应用内直接批改作文与排课。',
          },
          {
            id: 'auto' as const,
            title: '⚙️ 本地确定性自适应排课',
            badge: '离线常驻',
            desc: '完全离线零网络依赖，按错题时间衰减权重、课程进度与 FSRS 到期量自动排课。',
          },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTierTab(item.id)}
            className={`p-4 rounded-2xl border text-left space-y-1.5 transition ${
              tierTab === item.id
                ? 'border-2 border-blue-600 bg-white dark:bg-slate-900 shadow-xs'
                : 'border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60'
            }`}
          >
            <div className="flex items-center justify-between gap-1">
              <span className="font-bold text-sm">{item.title}</span>
              <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] font-semibold">
                {item.badge}
              </span>
            </div>
            <p className="text-slate-500 dark:text-slate-400 leading-relaxed">{item.desc}</p>
          </button>
        ))}
      </div>

      {/* Selected Mode Panel */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4 shadow-2xs">
        {tierTab === 'clipboard' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-sm font-extrabold">使用免费网页 AI 定制明日计划</div>
                <div className="text-slate-500 mt-0.5">
                  把 AI 的整段回复直接粘贴进来即可，系统会自动提取并校验其中的课表建议。
                </div>
              </div>
              <button
                type="button"
                onClick={() => void handleCopyDailyPrompt()}
                className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold"
              >
                1. 复制我的学习诊断摘要
              </button>
            </div>

            <textarea
              rows={5}
              value={dirtyPlanText}
              onChange={(e) => setDirtyPlanText(e.target.value)}
              placeholder="2. 将豆包 / Kimi / DeepSeek 的回复完整粘贴到这里..."
              className="w-full rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3.5 font-mono text-base"
            />

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => void handleApplyDirtyPlan()}
                className="px-5 py-2.5 rounded-xl bg-blue-600 text-white font-bold"
              >
                应用新学习计划
              </button>
            </div>
          </div>
        )}

        {tierTab === 'byok' && (
          <div className="space-y-4">
            <div>
              <div className="text-sm font-extrabold">配置个人模型服务（高级可选 · 默认推荐免 Key 网页中继）</div>
              <div className="text-slate-500 mt-0.5 leading-relaxed">
                风险说明：浏览器直连模式下，密钥保存在当前设备 <code>localStorage</code>（导出同步码或完整备份文件时绝不会包含密钥）。建议启用下方<strong>会话口令加密（PBKDF2 + AES-GCM）</strong>，且切勿在网吧或公共电脑上保存密钥。
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {BYOK_VENDOR_ORDER.map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => handleVendorChange(k)}
                  className={`px-3.5 py-2 rounded-xl font-bold transition ${
                    vault.vendor === k
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {VENDOR_PRESETS[k].label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold mb-1">接口地址</label>
                <input
                  type="text"
                  value={vault.baseUrl}
                  onChange={(e) => handleSaveVaultField({ baseUrl: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-base"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">模型名称</label>
                <input
                  type="text"
                  value={vault.model}
                  onChange={(e) => handleSaveVaultField({ model: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-base"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">
                  个人密钥 (API Key){' '}
                  {isVaultEncrypted() && (
                    <span className="text-emerald-600 font-bold">
                      {isVaultSessionUnlocked() ? '· 已口令解锁' : '· 已加密待解锁'}
                    </span>
                  )}
                </label>
                <input
                  type="password"
                  value={vault.apiKey}
                  onChange={(e) => handleSaveVaultField({ apiKey: e.target.value })}
                  placeholder={isVaultEncrypted() ? '已加密存储（输入新值将覆盖）' : '粘贴密钥...'}
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-base"
                />
              </div>
            </div>

            {/* E7: Optional WebCrypto PBKDF2 + AES-GCM Passphrase Protection */}
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div className="flex-1 min-w-[200px]">
                <div className="font-bold">🔐 可选口令加密保护（WebCrypto PBKDF2 + AES-GCM）</div>
                <div className="text-[11px] text-slate-500">
                  加密后本地仅存密文，口令仅保留在当前标签页会话内存中，关闭页面自动重新锁定。
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="password"
                  value={passphraseInput}
                  onChange={(e) => setPassphraseInput(e.target.value)}
                  placeholder="输入 ≥4 位会话口令"
                  className="w-40 p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-base"
                />
                {isVaultEncrypted() && !isVaultSessionUnlocked() ? (
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        const unlocked = await unlockVaultWithPassphrase(passphraseInput);
                        setVault((prev) => ({ ...prev, apiKey: unlocked }));
                        setPassphraseInput('');
                        onNotify('会话密钥已解锁（关闭标签页后自动恢复锁定）');
                      } catch (err) {
                        onNotify(err instanceof Error ? err.message : String(err));
                      }
                    }}
                    className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white font-extrabold"
                  >
                    解锁本次会话
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await encryptAndSaveVaultWithPassphrase(vault, passphraseInput);
                        setVault(loadIsolatedVault());
                        setPassphraseInput('');
                        onNotify('已使用 AES-GCM 加密保存 API Key！');
                      } catch (err) {
                        onNotify(err instanceof Error ? err.message : String(err));
                      }
                    }}
                    className="px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-extrabold"
                  >
                    用口令加密保存
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    clearIsolatedVault();
                    setVault(loadIsolatedVault());
                    onNotify('已清除本地保存的个人模型密钥');
                  }}
                  className="px-3 py-2 rounded-xl border border-rose-300 text-rose-600 font-bold"
                >
                  清除密钥
                </button>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleDirectApiPlan()}
                className="px-5 py-2.5 rounded-xl bg-blue-600 text-white font-bold"
              >
                {busy ? '正在生成课表...' : '⚡ 立即分析错题并更新课表'}
              </button>
            </div>
          </div>
        )}

        {tierTab === 'auto' && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-sm font-extrabold">本地确定性自适应排课已启用</div>
              <div className="text-slate-500 mt-0.5">
                系统会根据课程阶段进度、最近 30 天衰减错因权重与到期卡片量，自动平衡每日训练清单。
              </div>
            </div>
            <button
              type="button"
              onClick={async () => {
                await buildOrUpdateDailyPlan();
                onPlanUpdated();
                onNotify('已按最新进度与薄弱项重新生成今日训练清单！');
              }}
              className="px-4 py-2.5 rounded-xl bg-blue-600 text-white font-bold"
            >
              🔄 立即重新排课
            </button>
          </div>
        )}
      </div>

      {/* Bottom 2-Column: Backup/Restore (F3 & F4) + Weakness Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="text-sm font-extrabold">📦 完整备份、跨端同步与题包导入 (V7)</div>
            {profile && (
              <button
                type="button"
                onClick={() =>
                  void db.profile.update('singleton', {
                    backupReminderDisabled: !profile.backupReminderDisabled,
                  })
                }
                className="text-[11px] text-slate-500 hover:text-blue-600 underline"
              >
                7天备份提醒：{profile.backupReminderDisabled ? '已关' : '已开'}
              </button>
            )}
          </div>

          <div className="space-y-1.5">
            {(profile?.importedPacks || []).map((pk) => (
              <div
                key={pk.packId}
                className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between"
              >
                <span className="font-semibold truncate">{pk.packName}</span>
                <span className="font-mono text-[10px] text-emerald-600 dark:text-emerald-400 font-bold shrink-0">
                  v{pk.version}
                </span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void handleDownloadFullBackup()}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold transition"
            >
              💾 导出完整备份文件（含录音）
            </button>
            <label className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold cursor-pointer transition">
              📥 从备份文件恢复
              <input
                type="file"
                accept=".json,application/json"
                onChange={handleBackupFileChosen}
                className="hidden"
              />
            </label>
            <button
              type="button"
              onClick={() => void handleCopyMigrationCode()}
              className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold"
            >
              📋 复制轻量同步码
            </button>
            <label className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold cursor-pointer">
              📂 导入扩展题包
              <input
                type="file"
                accept=".json,application/json"
                onChange={handlePackFileImport}
                className="hidden"
              />
            </label>
          </div>

          <div className="flex gap-2 pt-1">
            <input
              type="text"
              value={migrationInput}
              onChange={(e) => setMigrationInput(e.target.value)}
              placeholder="粘贴 V7 轻量同步码（不含录音）预览恢复..."
              className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 font-mono text-base"
            />
            <button
              type="button"
              disabled={!migrationInput.trim()}
              onClick={() => handlePreviewBackupInput(migrationInput)}
              className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold disabled:opacity-40"
            >
              预览恢复
            </button>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3.5">
          <div className="text-sm font-extrabold">📊 近 30 天薄弱考点诊断统计</div>
          <div className="grid grid-cols-2 gap-2.5">
            {[
              ['plural_omission', '名词复数尾音漏听'],
              ['double_consonant', '双写字母拼写失误'],
              ['slow_reflex', '听写反应速度偏慢'],
              ['tfng_overinference', '阅读未提及过度脑补'],
              ['reading_anchor_miss', '阅读同义替换未定位'],
              ['listening_wordlimit', '填空超出字数限制'],
            ].map(([k, label]) => (
              <div
                key={k}
                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 flex items-center justify-between"
              >
                <span className="text-slate-600 dark:text-slate-300">{label}</span>
                <strong className="font-mono text-sm">
                  {ledgerSummary[k] ? Math.round(ledgerSummary[k] * 10) / 10 : 0}
                </strong>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* F3 #5: Restore Preview Confirmation Modal */}
      {pendingRestorePreview && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs p-4 flex items-center justify-center">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="text-base font-extrabold">📥 确认合并恢复 V7 学习备份</div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
              <div>
                备份时间：{new Date(pendingRestorePreview.exportedAt).toLocaleString()}
              </div>
              <div className="font-bold text-slate-800 dark:text-slate-100">
                将按最新时间戳智能合并：
              </div>
              <ul className="list-disc pl-5 space-y-1 text-slate-600 dark:text-slate-300">
                <li>
                  <strong>{pendingRestorePreview.cardsCount}</strong> 张 FSRS 记忆卡片（共{' '}
                  {pendingRestorePreview.logsCount} 条复习日志）
                </li>
                <li>
                  <strong>{pendingRestorePreview.lessonsCount}</strong> 节课程星级与步骤进度
                </li>
                <li>
                  <strong>{pendingRestorePreview.takesCount}</strong> 段口语与跟读录音
                </li>
              </ul>
            </div>

            {pendingRestorePreview.unplayableAudioCount > 0 && (
              <div className="p-3 rounded-xl bg-amber-500/12 border border-amber-500/30 text-amber-900 dark:text-amber-200">
                ⚠️ 其中 {pendingRestorePreview.unplayableAudioCount} 段录音（
                {pendingRestorePreview.unplayableMimes.join(', ')}
                ）在本设备上可能无法直接播放，但仍会完整保存进数据库。
              </div>
            )}

            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setPendingRestorePreview(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 font-bold"
              >
                取消
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmApplyRestore()}
                className="px-5 py-2 rounded-xl bg-emerald-600 text-white font-extrabold"
              >
                确认合并导入
              </button>
            </div>
          </div>
        </div>
      )}

      {/* F3 #3: Over-50MB Audio Take Selection Modal */}
      {takeSelectionModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs p-4 flex items-center justify-center">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="space-y-1">
              <div className="text-base font-extrabold">🎙️ 录音总体积超过 50MB 内存保护线</div>
              <p className="text-slate-500">
                为防止 iPad 浏览器一次性打包超大音频文件导致内存溢出，已默认勾选所有「起点钉住录音」与最近 10 段录音。你也可以自由调整勾选：
              </p>
            </div>

            <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-2xl">
              {takeSelectionModal.estimate.candidateTakes.map((t) => {
                const checked = Boolean(takeSelectionModal.selectedIds[t.takeId]);
                return (
                  <label
                    key={t.takeId}
                    className="px-3.5 py-2.5 flex items-center justify-between gap-2 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  >
                    <span className="flex items-center gap-2 truncate">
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
                      <span className="font-mono font-bold">{t.topicId}</span>
                      <span className="text-slate-500">
                        {t.slotKey} ({t.durationSec}s){t.pinned ? ' 📌起点' : ''}
                      </span>
                    </span>
                    <span className="font-mono text-[10px] text-slate-400 shrink-0">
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
                className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 font-bold"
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
                className="px-5 py-2 rounded-xl bg-emerald-600 text-white font-extrabold"
              >
                导出已勾选录音与全部进度
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
