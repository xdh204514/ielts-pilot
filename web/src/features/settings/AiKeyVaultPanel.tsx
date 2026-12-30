import React, { useState } from 'react';
import { Cloud, KeyRound, Lock } from 'lucide-react';
import { AiEngineBadge } from '../../components/AiEngineBadge';
import {
  notifyAiCapabilityChanged,
  useAiCapabilityStatus,
} from '../../hooks/useAiCapabilityStatus';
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

export interface AiKeyVaultPanelProps {
  onNotify: (msg: string) => void;
  embedded?: boolean;
}

export const AiKeyVaultPanel: React.FC<AiKeyVaultPanelProps> = ({
  onNotify,
  embedded = false,
}) => {
  const [vault, setVault] = useState<IsolatedVaultConfig>(() => loadIsolatedVault());
  const [newKeyDraft, setNewKeyDraft] = useState('');
  const [passphraseInput, setPassphraseInput] = useState('');
  const aiStatus = useAiCapabilityStatus();
  const { transportPref, setTransportPref } = aiStatus;

  const encrypted = isVaultEncrypted();
  const unlocked = isVaultSessionUnlocked();

  const handleVendorChange = (v: ByokVendorId) => {
    const next = updateVaultEndpointMeta({
      vendor: v,
      baseUrl: VENDOR_PRESETS[v].baseUrl,
      model: VENDOR_PRESETS[v].defaultModel,
    });
    setVault(next);
    notifyAiCapabilityChanged();
  };

  const handleEndpointMetaChange = (patch: { baseUrl?: string; model?: string }) => {
    const next = updateVaultEndpointMeta(patch);
    setVault(next);
    notifyAiCapabilityChanged();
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
    notifyAiCapabilityChanged();
  };

  const wrapperClass = embedded
    ? 'space-y-5 text-sm leading-6'
    : 'max-w-3xl xl:max-w-4xl p-5 sm:p-6 rounded-2xl surface-card space-y-5 text-sm leading-6';

  return (
    <div className={wrapperClass}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1 flex-1 min-w-[240px]">
          {!embedded && (
            <div className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              个人大模型 API 密钥配置（高级可选）
            </div>
          )}
          <p className="text-sm leading-6 text-slate-500 dark:text-slate-400">
            不配密钥也完全不影响正常学习、离线查词、离线解析与网页 AI 剪贴板复盘。登录免费云账号即可免 Key 享用官方多模态 AI；若你拥有个人模型密钥或本地 Ollama，也可在下方配置直连。密钥与备份文件物理隔离，绝不会被导出泄露。
          </p>
        </div>
        <AiEngineBadge status={aiStatus} className="shrink-0" />
      </div>

      <div className="p-3.5 rounded-xl bg-[var(--surface-inset)] space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            AI 通道调用优先级策略
          </span>
          <div className="inline-flex flex-wrap rounded-xl bg-[var(--surface-card)] p-1 border border-[var(--border-hairline)] gap-1">
            <button
              type="button"
              data-ai-transport-pref-btn="cloud_first"
              aria-pressed={transportPref === 'cloud_first'}
              onClick={() => setTransportPref('cloud_first')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                transportPref === 'cloud_first'
                  ? 'bg-indigo-600 text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Cloud className="w-3.5 h-3.5 stroke-[1.85] shrink-0" aria-hidden="true" />
              <span>官方云端 AI 优先（推荐默认）</span>
            </button>
            <button
              type="button"
              data-ai-transport-pref-btn="byok_first"
              aria-pressed={transportPref === 'byok_first'}
              onClick={() => setTransportPref('byok_first')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                transportPref === 'byok_first'
                  ? 'bg-indigo-600 text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <KeyRound className="w-3.5 h-3.5 stroke-[1.85] shrink-0" aria-hidden="true" />
              <span>个人 BYOK 密钥优先</span>
            </button>
          </div>
        </div>
        <p className="text-xs leading-5 text-slate-500 dark:text-slate-400">
          {transportPref === 'cloud_first'
            ? '已登录时优先走官方 gemini-3-flash 多模态网关（支持口语原声输入），未登录、断网或配额耗尽时自动回退已解锁的个人密钥。'
            : '文本精批与助教优先调用下方已解锁的个人密钥或本地接口（若密钥未解锁仍平滑回退官方云端）；纯文本 BYOK 接口不支持口语原声发音评分，登录云账号时口语录音仍走云端多模态。'}
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5 text-xs">
        {BYOK_VENDOR_ORDER.map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => handleVendorChange(k)}
            className={`px-3.5 py-2 rounded-xl font-semibold transition ${
              vault.vendor === k
                ? 'bg-blue-600 text-white'
                : 'bg-[var(--surface-inset)] text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
            }`}
          >
            {VENDOR_PRESETS[k].label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div>
          <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-200">
            接口地址
          </label>
          <input
            type="text"
            value={vault.baseUrl}
            onChange={(e) => handleEndpointMetaChange({ baseUrl: e.target.value })}
            className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-[var(--surface-card)] font-mono text-sm"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-200">
            模型名称
          </label>
          <input
            type="text"
            value={vault.model}
            onChange={(e) => handleEndpointMetaChange({ model: e.target.value })}
            className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-[var(--surface-card)] font-mono text-sm"
          />
        </div>
        <div>
          <label className="block font-semibold mb-1 text-slate-700 dark:text-slate-200">
            个人密钥 (API Key){' '}
            {encrypted && (
              <span className="text-emerald-600 dark:text-emerald-400 font-bold">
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
            className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-[var(--surface-card)] font-mono text-sm"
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
                notifyAiCapabilityChanged();
                onNotify('已替换为明文 API Key（建议输入口令重新加密保存）');
              }}
              className="mt-1.5 text-[11px] font-semibold text-amber-700 dark:text-amber-400 hover:underline"
            >
              不设口令，直接覆盖为明文密钥
            </button>
          )}
        </div>
      </div>

      <div className="p-4 rounded-xl bg-[var(--surface-inset)] flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex-1 min-w-[200px]">
          <div className="font-bold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 stroke-[1.85] text-slate-600 dark:text-slate-300 shrink-0" aria-hidden="true" />
            <span>会话口令加密保险箱（WebCrypto PBKDF2 + AES-GCM）</span>
          </div>
          <div className="text-slate-500 dark:text-slate-400 mt-0.5 leading-5">
            启用后本地仅存储密文，明文仅驻留当前标签页内存，关闭网页自动重新锁定。
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="password"
            value={passphraseInput}
            onChange={(e) => setPassphraseInput(e.target.value)}
            placeholder="输入 ≥4 位会话口令"
            className="w-40 p-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-[var(--surface-card)] font-mono text-sm"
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
                  notifyAiCapabilityChanged();
                  onNotify('会话密钥已解锁（关闭标签页后自动恢复锁定）');
                } catch (err) {
                  onNotify(err instanceof Error ? err.message : String(err));
                }
              }}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition"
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
                  notifyAiCapabilityChanged();
                  onNotify('已使用 AES-GCM 加密保存 API Key！');
                } catch (err) {
                  onNotify(err instanceof Error ? err.message : String(err));
                }
              }}
              className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold transition"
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
              notifyAiCapabilityChanged();
              onNotify('已清除本地保存的个人模型密钥');
            }}
            className="px-3 py-2 rounded-xl border border-rose-300 dark:border-rose-800 text-rose-600 dark:text-rose-400 font-semibold hover:bg-rose-50 dark:hover:bg-rose-950/30 transition"
          >
            清除密钥
          </button>
        </div>
      </div>
    </div>
  );
};
