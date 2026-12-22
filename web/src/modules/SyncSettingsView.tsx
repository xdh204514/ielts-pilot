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
  const [tierTab, setTierTab] = useState<'l0' | 'clipboard' | 'byok' | 'p1_info'>('clipboard');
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
    onNotify('📋 已复制浓缩学习诊断 Prompt！粘贴给豆包 / Kimi / ChatGPT 后将回复贴回下方即可。');
  };

  const handleApplyDirtyPlan = async () => {
    try {
      await applyDirtyCoachPlanText(dirtyPlanText, 'L1_CLIPBOARD');
      setDirtyPlanText('');
      onPlanUpdated();
      onNotify('🚀 脏 JSON 自动修复并通过题库库存与 FSRS 防雪崩护栏，今日心流课表已升级！');
    } catch (err) {
      onNotify('❌ 解析失败：' + (err instanceof Error ? err.message : String(err)));
    }
  };

  const handleDirectApiPlan = async () => {
    setBusy(true);
    try {
      saveIsolatedVault(vault);
      await runDirectApiCoachPlan();
      onPlanUpdated();
      onNotify('✨ 已通过直连模型 API 生成并通过护栏更新今日心流课表！');
    } catch (err) {
      onNotify('❌ API 调用失败：' + (err instanceof Error ? err.message : String(err)));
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
      onPlanUpdated();
      onNotify(
        `📦 扩展题包导入成功！新增/更新：听力 ${res.listeningCount} · 阅读 ${res.readingCount} · 写作 ${res.writingCount} · 口语 ${res.speakingCount}` +
          (res.errataUpdatedCards > 0 ? `（含 ${res.errataUpdatedCards} 张卡片勘误无损更新）` : '')
      );
    } catch (err) {
      onNotify('❌ 题包校验失败：' + (err instanceof Error ? err.message : String(err)));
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
    a.download = `ielts-pilot-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('💾 已下载纯净学习存档备份（已物理剔除所有 API Key 敏感凭证）！');
  };

  const handleCopyMigrationCode = async () => {
    const code = await exportCompactMigrationCode();
    await navigator.clipboard.writeText(code);
    onNotify('📋 已复制 iPad 主屏搬家迁移码（零密钥泄露风险）！');
  };

  const handleRestoreBackupOrCode = async () => {
    try {
      const res = await importProgressFromCodeOrJson(migrationInput);
      setMigrationInput('');
      onPlanUpdated();
      onNotify(`✅ 恢复完成：已载入 ${res.cardsRestored} 张记忆卡与 ${res.logsRestored} 条复习日志！`);
    } catch (err) {
      onNotify('❌ 恢复失败：' + (err instanceof Error ? err.message : String(err)));
    }
  };

  return (
    <div className="space-y-4 text-xs">
      {/* 4 Coach Engine Mode Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        {[
          {
            id: 'l0' as const,
            title: '⚙️ L0 本地自适应',
            badge: '默认常驻',
            desc: '零网络零配置，锁死到期旧卡并按本机错因账本自动靶向排课。',
          },
          {
            id: 'clipboard' as const,
            title: '📋 网页 AI 免Key复盘',
            badge: '小白推荐',
            desc: '一键复制数据包给豆包/Kimi/ChatGPT，内置 jsonrepair 自动修脏 JSON。',
          },
          {
            id: 'byok' as const,
            title: '🔑 L1 个人 API 直连',
            badge: '通用端点',
            desc: '1 个 OpenAI 兼容客户端通吃 Gemini / DeepSeek / OpenRouter / Ollama。',
          },
          {
            id: 'p1_info' as const,
            title: '📮 L2 熟人云信箱',
            badge: 'P1 架构预留',
            desc: '高熵令牌 + RPC 限流 + 教练 Mac sandbox-exec 物理隔离工作站。',
          },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTierTab(item.id)}
            className={`p-4 rounded-2xl border text-left space-y-1.5 transition ${
              tierTab === item.id
                ? 'border-2 border-blue-600 bg-white dark:bg-slate-900'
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

      {/* Selected Tier Configuration Panel */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3">
        {tierTab === 'clipboard' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-sm font-bold">📋 网页免费 AI 剪贴板交互台（内置代码块抽提 + jsonrepair 容错）</div>
                <div className="text-slate-500">
                  无需申请任何 API Key。即便粘贴回来的内容带聊天寒暄、Markdown 围栏、中文全角引号或尾逗号，也能自动修复并通过护栏校验。
                </div>
              </div>
              <button
                type="button"
                onClick={() => void handleCopyDailyPrompt()}
                className="px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-bold"
              >
                1️⃣ 复制本机浓缩诊断 Prompt
              </button>
            </div>

            <textarea
              rows={5}
              value={dirtyPlanText}
              onChange={(e) => setDirtyPlanText(e.target.value)}
              placeholder="2️⃣ 将网页版 AI 返回的 JSON（带 ```json 围栏或前后解释文字均可）粘贴在此..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3 font-mono"
            />

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => void handleApplyDirtyPlan()}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold"
              >
                自动修复脏 JSON 并升级今日心流课表
              </button>
            </div>
          </div>
        )}

        {tierTab === 'byok' && (
          <div className="space-y-3">
            <div className="text-sm font-bold">
              🔑 个人模型 API 直连（密钥仅存独立 localStorage 隔离区，导出备份与迁移码时永不触碰）
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold mb-1">厂商预设</label>
                <select
                  value={vault.vendor}
                  onChange={(e) => handleVendorChange(e.target.value as ByokVendorId)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                >
                  {(Object.keys(VENDOR_PRESETS) as ByokVendorId[]).map((k) => (
                    <option key={k} value={k}>
                      {VENDOR_PRESETS[k].label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">模型名称 (Model)</label>
                <input
                  type="text"
                  value={vault.model}
                  onChange={(e) => handleSaveVaultField({ model: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">OpenAI 兼容 Base URL</label>
                <input
                  type="text"
                  value={vault.baseUrl}
                  onChange={(e) => handleSaveVaultField({ baseUrl: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">API Key (仅保存在本机浏览器)</label>
                <input
                  type="password"
                  value={vault.apiKey}
                  onChange={(e) => handleSaveVaultField({ apiKey: e.target.value })}
                  placeholder="粘贴 sk-... 或 AIza..."
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
                />
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleDirectApiPlan()}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold"
              >
                {busy ? '⏳ 请求模型中...' : '⚡ 测试连接并生成今日靶向课表'}
              </button>
            </div>
          </div>
        )}

        {tierTab === 'l0' && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-sm font-bold">⚙️ L0 本地确定性排课引擎已常驻激活</div>
              <div className="text-slate-500">
                每次记录错题或回流剑桥真题后，L0 引擎都会按真实题包标签库存与锁定旧卡数自动重算四科训练流。
              </div>
            </div>
            <button
              type="button"
              onClick={async () => {
                await buildOrUpdateDailyPlan();
                onPlanUpdated();
                onNotify('🔄 已根据最新错因账本重新生成本地自适应课表！');
              }}
              className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-bold"
            >
              🔄 立即按最新账本重算
            </button>
          </div>
        )}

        {tierTab === 'p1_info' && (
          <div className="space-y-1.5 leading-relaxed text-slate-600 dark:text-slate-300">
            <div className="text-sm font-bold text-slate-900 dark:text-white">
              📮 P1 熟人云信箱与教练 Mac 安全工作站（数据表与 UUIDv7 `synced` 游标已预留）
            </div>
            <div>
              • 采用高熵预授信令牌（<code>st_name_&lt;24位随机Base62&gt;</code>）+ Supabase{' '}
              <code>SECURITY DEFINER</code> RPC 硬限流（单令牌每日 pending ≤ 3、单段录音 ≤ 1.5MB）。
            </div>
            <div>
              • 教练端 Mac 调用本地 Agent CLI 强制包裹 <code>sandbox-exec -f coach_jail.sb</code>{' '}
              物理封禁读取宿主机 <code>$HOME</code> 私人目录，杜绝 Prompt Injection 数据外带。
            </div>
          </div>
        )}
      </div>

      {/* Pack Importer, Backup Migration & Mistake Ledger */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
          <div className="text-sm font-bold">📦 合规题包管理与无损存档搬家</div>
          <div className="space-y-1">
            {(profile?.importedPacks || []).map((pk) => (
              <div
                key={pk.packId}
                className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between"
              >
                <span className="font-medium truncate">
                  {pk.packName} (v{pk.version})
                </span>
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold shrink-0">离线可用</span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <label className="px-3 py-2 rounded-xl bg-blue-600 text-white font-bold cursor-pointer">
              📂 导入私发扩展题包 (.json)
              <input type="file" accept=".json,application/json" onChange={handlePackFileImport} className="hidden" />
            </label>
            <button
              type="button"
              onClick={() => void handleDownloadBackup()}
              className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold"
            >
              💾 导出进度文件
            </button>
            <button
              type="button"
              onClick={() => void handleCopyMigrationCode()}
              className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold"
            >
              📋 复制迁移码
            </button>
          </div>

          <div className="flex gap-2 pt-1">
            <input
              type="text"
              value={migrationInput}
              onChange={(e) => setMigrationInput(e.target.value)}
              placeholder="在此粘贴迁移码或进度备份 JSON 恢复存档..."
              className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 font-mono"
            />
            <button
              type="button"
              onClick={() => void handleRestoreBackupOrCode()}
              className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold"
            >
              恢复
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
          <div className="text-sm font-bold">📊 本机错因诊断账本（纯函数幂等统计 · 支持 ⌘Z 撤销回滚）</div>
          <div className="grid grid-cols-2 gap-2">
            {[
              ['plural_omission', '名词复数尾音漏听'],
              ['double_consonant', '双写辅音漏写'],
              ['tfng_overinference', 'TFNG 逻辑过度脑补'],
              ['reading_anchor_miss', '阅读替换定位偏离'],
              ['listening_wordlimit', '未审清字数上限'],
              ['listening_distractor', '长对话转折干扰'],
            ].map(([k, label]) => (
              <div
                key={k}
                className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 flex items-center justify-between"
              >
                <span>{label}</span>
                <strong className="font-mono">{ledgerSummary[k] || 0} 次</strong>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
