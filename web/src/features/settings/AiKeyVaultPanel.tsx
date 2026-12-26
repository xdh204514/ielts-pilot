import React, { useState } from 'react';
import {
  BYOK_VENDOR_ORDER,
  clearIsolatedVault,
  encryptAndSaveVaultWithPassphrase,
  isVaultEncrypted,
  isVaultSessionUnlocked,
  loadIsolatedVault,
  saveIsolatedVault,
  unlockVaultWithPassphrase,
  VENDOR_PRESETS,
  type ByokVendorId,
  type IsolatedVaultConfig,
} from '../../providers/aiCoach';

interface AiKeyVaultPanelProps {
  onNotify: (msg: string) => void;
}

export const AiKeyVaultPanel: React.FC<AiKeyVaultPanelProps> = ({ onNotify }) => {
  const [vault, setVault] = useState<IsolatedVaultConfig>(() => loadIsolatedVault());
  const [passphraseInput, setPassphraseInput] = useState('');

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

  return (
    <div className="max-w-3xl xl:max-w-4xl p-6 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-5 text-xs sm:text-sm shadow-2xs">
      <div>
        <div className="text-base sm:text-lg font-extrabold">
          个人大模型 API 密钥配置（高级可选）
        </div>
        <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
          不配密钥也完全不影响正常学习、离线查词、离线解析与网页 AI 剪贴板复盘。若你拥有个人模型密钥或本地 Ollama，配置后可在课内 AI 讲解、写作批改与档案复盘中一键直连调用。密钥与备份文件物理隔离，绝不会被导出泄露。
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5 text-xs">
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

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div>
          <label className="block font-semibold mb-1">接口地址</label>
          <input
            type="text"
            value={vault.baseUrl}
            onChange={(e) => handleSaveVaultField({ baseUrl: e.target.value })}
            className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">模型名称</label>
          <input
            type="text"
            value={vault.model}
            onChange={(e) => handleSaveVaultField({ model: e.target.value })}
            className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm"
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
            className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm"
          />
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex-1 min-w-[200px]">
          <div className="font-bold">🔐 会话口令加密保险箱（WebCrypto PBKDF2 + AES-GCM）</div>
          <div className="text-slate-500 mt-0.5">
            启用后本地仅存储密文，明文仅驻留当前标签页内存，关闭网页自动重新锁定。
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="password"
            value={passphraseInput}
            onChange={(e) => setPassphraseInput(e.target.value)}
            placeholder="输入 ≥4 位会话口令"
            className="w-40 p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-sm"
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
              className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white font-bold"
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
              className="px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold"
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
    </div>
  );
};
