import React, { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  db,
  exportCompactMigrationCode,
  exportPureProgressSnapshot,
  importCorpusPackFromRawText,
  importProgressFromCodeOrJson,
} from '../db/db';
import { buildOrUpdateDailyPlan, summarizeMistakeLedger } from '../engine/localPlannerL0';
import { playSuccessDing } from '../engine/soundEffects';
import {
  applyDirtyCoachPlanText,
  buildDailyCoachPromptForClipboard,
  loadIsolatedVault,
  runDirectApiCoachPlan,
  saveIsolatedVault,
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
  const [busy, setBusy] = useState(false);
  const [ledgerSummary, setLedgerSummary] = useState<Record<string, number>>({});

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
    onNotify('已复制今日复盘指令！发送给豆包、Kimi 或 ChatGPT 后将回复粘贴回下方即可。');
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
        `题包导入完成！共更新：听力 ${res.listeningCount} · 阅读 ${res.readingCount} · 写作 ${res.writingCount} · 口语 ${res.speakingCount}`
      );
    } catch (err) {
      onNotify('题包格式有误：' + (err instanceof Error ? err.message : String(err)));
    } finally {
      e.target.value = '';
    }
  };

  const handleDownloadBackup = async () => {
    const snap = await exportPureProgressSnapshot();
    const blob = new Blob([JSON.stringify(snap, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ielts-pilot-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('已下载学习进度备份文件（不包含任何个人密钥，可安全分享或跨设备导入）');
  };

  const handleCopyMigrationCode = async () => {
    const code = await exportCompactMigrationCode();
    await navigator.clipboard.writeText(code);
    onNotify('已复制跨设备进度同步码！在另一台设备粘贴即可恢复全部记录。');
  };

  const handleRestoreBackupOrCode = async () => {
    try {
      const res = await importProgressFromCodeOrJson(migrationInput);
      playSuccessDing();
      setMigrationInput('');
      onPlanUpdated();
      onNotify(`学习进度恢复成功！已导入 ${res.cardsRestored} 张卡片与 ${res.logsRestored} 条练习记录。`);
    } catch (err) {
      onNotify('恢复未成功：' + (err instanceof Error ? err.message : String(err)));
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
            badge: '免配置推荐',
            desc: '一键复制学习摘要发给豆包、Kimi 或 ChatGPT，将回复粘回即可定制明日重点。',
          },
          {
            id: 'byok' as const,
            title: '🔑 连接个人大模型密钥',
            badge: '一键直连',
            desc: '支持 Gemini 免费额度、DeepSeek 或 OpenRouter，在应用内直接批改作文与排课。',
          },
          {
            id: 'auto' as const,
            title: '⚙️ 智能自适应排课',
            badge: '默认开启',
            desc: '无需联网，系统每天自动根据你的错题分布与遗忘曲线安排四科训练。',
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
                  直接把 AI 的整段回复复制进来即可，系统会自动识别其中的课表建议。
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
              placeholder="2. 将豆包 / Kimi / ChatGPT 的回复完整粘贴到这里..."
              className="w-full rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3.5 font-mono"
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
              <div className="text-sm font-extrabold">配置个人模型服务</div>
              <div className="text-slate-500 mt-0.5">
                你的密钥仅保存在当前设备本地，导出学习进度时绝不会包含密钥。
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(VENDOR_PRESETS) as ByokVendorId[]).map((k) => (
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
                  {VENDOR_PRESETS[k].label.split(' ')[0]} {k === 'gemini' ? '(支持免费额度)' : ''}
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
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">模型名称</label>
                <input
                  type="text"
                  value={vault.model}
                  onChange={(e) => handleSaveVaultField({ model: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">个人密钥 (API Key)</label>
                <input
                  type="password"
                  value={vault.apiKey}
                  onChange={(e) => handleSaveVaultField({ apiKey: e.target.value })}
                  placeholder="粘贴密钥..."
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
                />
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
              <div className="text-sm font-extrabold">智能自适应排课已启用</div>
              <div className="text-slate-500 mt-0.5">
                系统会根据下方薄弱项统计与每日到期卡片量，自动为你动态平衡四科训练任务。
              </div>
            </div>
            <button
              type="button"
              onClick={async () => {
                await buildOrUpdateDailyPlan();
                onPlanUpdated();
                onNotify('已按最新薄弱项重新生成今日训练清单！');
              }}
              className="px-4 py-2.5 rounded-xl bg-blue-600 text-white font-bold"
            >
              🔄 立即重新排课
            </button>
          </div>
        )}
      </div>

      {/* Bottom 2-Column: Pack/Backup + Weakness Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3.5">
          <div className="text-sm font-extrabold">📦 题库扩展与多设备进度迁移</div>
          <div className="space-y-1.5">
            {(profile?.importedPacks || []).map((pk) => (
              <div
                key={pk.packId}
                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between"
              >
                <span className="font-semibold truncate">{pk.packName}</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-bold shrink-0">✓ 已就绪</span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <label className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold cursor-pointer transition">
              📂 导入扩展题包 (.json)
              <input type="file" accept=".json,application/json" onChange={handlePackFileImport} className="hidden" />
            </label>
            <button
              type="button"
              onClick={() => void handleDownloadBackup()}
              className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold"
            >
              💾 导出备份文件
            </button>
            <button
              type="button"
              onClick={() => void handleCopyMigrationCode()}
              className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold"
            >
              📋 复制同步码
            </button>
          </div>

          <div className="flex gap-2 pt-1">
            <input
              type="text"
              value={migrationInput}
              onChange={(e) => setMigrationInput(e.target.value)}
              placeholder="在电脑与 iPad 间迁移？粘贴同步码即可恢复..."
              className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 font-mono"
            />
            <button
              type="button"
              onClick={() => void handleRestoreBackupOrCode()}
              className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold"
            >
              恢复
            </button>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3.5">
          <div className="text-sm font-extrabold">📊 薄弱考点诊断统计</div>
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
                <strong className="font-mono text-sm">{ledgerSummary[k] || 0}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
