import React, { useState } from 'react';
import {
  BYOK_VENDOR_ORDER,
  clearIsolatedVault,
  encryptAndSaveVaultWithPassphrase,
  isVaultEncrypted,
  isVaultSessionUnlocked,
  loadIsolatedVault,
  savePlaintextApiKey,
  unlockVaultWithPassphrase,
  updateVaultEndpointMeta,
  VENDOR_PRESETS,
  type ByokVendorId,
  type IsolatedVaultConfig,
} from '../../providers/aiCoach';

interface AiKeyVaultPanelProps {
  onNotify: (msg: string) => void;
}

export const AiKeyVaultPanel: React.FC<AiKeyVaultPanelProps> = ({ onNotify }) => {
  const [vault, setVault] = useState<IsolatedVaultConfig>(() => loadIsolatedVault());
  const [newKeyDraft, setNewKeyDraft] = useState('');
  const [passphraseInput, setPassphraseInput] = useState('');

  const encrypted = isVaultEncrypted();
  const unlocked = isVaultSessionUnlocked();

  const handleVendorChange = (v: ByokVendorId) => {
    const next = updateVaultEndpointMeta({
      vendor: v,
      baseUrl: VENDOR_PRESETS[v].baseUrl,
      model: VENDOR_PRESETS[v].defaultModel,
    });
    setVault(next);
  };

  const handleEndpointMetaChange = (patch: { baseUrl?: string; model?: string }) => {
    const next = updateVaultEndpointMeta(patch);
    setVault(next);
  };

  const handleApiKeyInputChange = (val: string) => {
    if (encrypted) {
      // Never overwrite existing ciphertext or persist plaintext on keystroke while encrypted!
      setNewKeyDraft(val);
      return;
    }
    const next = savePlaintextApiKey(val, {
      vendor: vault.vendor,
      baseUrl: vault.baseUrl,
      model: vault.model,
    });
    setVault(next);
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
            onChange={(e) => handleEndpointMetaChange({ baseUrl: e.target.value })}
            className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">模型名称</label>
          <input
            type="text"
            value={vault.model}
            onChange={(e) => handleEndpointMetaChange({ model: e.target.value })}
            className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1">
            个人密钥 (API Key){' '}
            {encrypted && (
              <span className="text-emerald-600 font-bold">
                {unlocked ? '· 已口令解锁' : '· 已加密待解锁'}
              </span>
            )}
          </label>
          <input
            type="password"
            value={encrypted ? newKeyDraft : vault.apiKey}
            onChange={(e) => handleApiKeyInputChange(e.target.value)}
            placeholder={
              encrypted
                ? unlocked
                  ? '密文保护中（输入新 Key 可重新加密）'
                  : '已加密存储（请先解锁或输入新 Key 重新加密）'
                : '粘贴密钥...'
            }
            className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm"
          />
          {encrypted && newKeyDraft.trim() !== '' && (
            <button
              type="button"
              onClick={() => {
                const next = savePlaintextApiKey(newKeyDraft.trim(), {
                  vendor: vault.vendor,
                  baseUrl: vault.baseUrl,
                  model: vault.model,
                });
                setVault(next);
                setNewKeyDraft('');
                onNotify('已替换为明文 API Key（建议输入口令重新加密保存）');
              }}
              className="mt-1.5 text-[11px] font-semibold text-amber-700 dark:text-amber-400 hover:underline"
            >
              不设口令，直接覆盖为明文密钥
            </button>
          )}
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
          {encrypted && !unlocked && newKeyDraft.trim() === '' ? (
            <button
              type="button"
              onClick={async () => {
                try {
                  await unlockVaultWithPassphrase(passphraseInput);
                  setVault(loadIsolatedVault());
                  setNewKeyDraft('');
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
                  const keyToEncrypt = encrypted
                    ? newKeyDraft.trim() || vault.apiKey
                    : vault.apiKey;
                  await encryptAndSaveVaultWithPassphrase(
                    { ...vault, apiKey: keyToEncrypt },
                    passphraseInput
                  );
                  setVault(loadIsolatedVault());
                  setNewKeyDraft('');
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
              setNewKeyDraft('');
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
