import React, { useEffect, useRef, useState } from 'react';
import { Check, Cloud, KeyRound, Lock } from 'lucide-react';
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
  const [savedFlash, setSavedFlash] = useState(false);
  const savedTimerRef = useRef<number | null>(null);
  const aiStatus = useAiCapabilityStatus();
  const { transportPref, setTransportPref } = aiStatus;

  const flashSaved = () => {
    setSavedFlash(true);
    if (savedTimerRef.current !== null) {
      window.clearTimeout(savedTimerRef.current);
    }
    savedTimerRef.current = window.setTimeout(() => {
      setSavedFlash(false);
      savedTimerRef.current = null;
    }, 1800);
  };

  useEffect(
    () => () => {
      if (savedTimerRef.current !== null) {
        window.clearTimeout(savedTimerRef.current);
      }
    },
    []
  );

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
    flashSaved();
  };

  const handleEndpointMetaChange = (patch: { baseUrl?: string; model?: string }) => {
    const next = updateVaultEndpointMeta(patch);
    setVault(next);
    notifyAiCapabilityChanged();
    flashSaved();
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
    flashSaved();
  };

  const wrapperClass = embedded
    ? 'space-y-5 text-sm leading-6'
    : 'max-w-3xl xl:max-w-4xl p-5 sm:p-6 rounded-2xl surface-card space-y-5 text-sm leading-6';

  return (
    <div className={wrapperClass}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1 flex-1 min-w-[240px]">
          {!embedded && (
            <div className="text-[15px] sm:text-base font-semibold text-[var(--ink-primary)]">
              个人大模型 API 密钥配置（高级可选）
            </div>
          )}
          <p className="text-sm leading-6 text-[var(--ink-secondary)]">
            不配密钥也完全不影响正常学习、离线查词、离线解析与网页 AI 剪贴板复盘。登录免费云账号即可免 Key 享用官方多模态 AI；若你拥有个人模型密钥或本地 Ollama，也可在下方配置直连。密钥与备份文件物理隔离，绝不会被导出泄露。
          </p>
        </div>
        <AiEngineBadge status={aiStatus} className="shrink-0" />
      </div>

      <div className="pt-4 border-t border-[var(--border-hairline)] space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2">
            <span className="text-xs font-medium text-[var(--ink-primary)]">
              AI 通道调用优先级策略
            </span>
            {savedFlash && (
              <span
                data-settings-saved-badge="true"
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--status-success)]/[0.1] text-[var(--status-success)] text-xs font-medium transition-opacity"
              >
                <Check className="w-3 h-3 stroke-[1.75]" aria-hidden="true" />
                <span>已自动保存</span>
              </span>
            )}
          </div>
          <div className="inline-flex flex-wrap rounded-xl bg-[var(--surface-inset)] p-1 gap-1">
            <button
              type="button"
              data-ai-transport-pref-btn="cloud_first"
              aria-pressed={transportPref === 'cloud_first'}
              onClick={() => {
                setTransportPref('cloud_first');
                flashSaved();
                onNotify('已切换为官方云端 AI 优先');
              }}
              className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-[10px] text-xs font-medium transition-colors ${
                transportPref === 'cloud_first'
                  ? 'bg-[var(--surface-card)] text-[var(--brand-text)] shadow-2xs'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <Cloud className="w-3.5 h-3.5 stroke-[1.75] shrink-0" aria-hidden="true" />
              <span>官方云端 AI 优先（推荐默认）</span>
            </button>
            <button
              type="button"
              data-ai-transport-pref-btn="byok_first"
              aria-pressed={transportPref === 'byok_first'}
              onClick={() => {
                setTransportPref('byok_first');
                flashSaved();
                onNotify('已切换为个人 BYOK 密钥优先');
              }}
              className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-[10px] text-xs font-medium transition-colors ${
                transportPref === 'byok_first'
                  ? 'bg-[var(--surface-card)] text-[var(--brand-text)] shadow-2xs'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <KeyRound className="w-3.5 h-3.5 stroke-[1.75] shrink-0" aria-hidden="true" />
              <span>个人 BYOK 密钥优先</span>
            </button>
          </div>
        </div>
        <p className="border-l-2 border-[var(--brand-text)]/40 pl-3.5 text-xs leading-5 text-[var(--ink-secondary)]">
          {transportPref === 'cloud_first'
            ? '已登录时优先走官方 gemini-3-flash 多模态网关（支持口语原声输入），未登录、断网或配额耗尽时自动回退已解锁的个人密钥。'
            : '文本精批与助教优先调用下方已解锁的个人密钥或本地接口（若密钥未解锁仍平滑回退官方云端）；纯文本 BYOK 接口不支持口语原声发音评分，登录云账号时口语录音仍走云端多模态。'}
        </p>
      </div>

      <div className="inline-flex flex-wrap rounded-xl bg-[var(--surface-inset)] p-1 gap-1 text-xs">
        {BYOK_VENDOR_ORDER.map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => handleVendorChange(k)}
            className={`min-h-[36px] px-3.5 py-1.5 rounded-[10px] font-medium transition ${
              vault.vendor === k
                ? 'bg-[var(--surface-card)] text-[var(--brand-text)] shadow-2xs'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            {VENDOR_PRESETS[k].label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div>
          <label
            htmlFor="ai-vault-base-url"
            className="block font-medium mb-1 text-[var(--ink-secondary)]"
          >
            接口地址
          </label>
          <input
            id="ai-vault-base-url"
            type="text"
            aria-label="接口地址"
            value={vault.baseUrl}
            onChange={(e) => handleEndpointMetaChange({ baseUrl: e.target.value })}
            className="w-full min-h-[40px] px-3 py-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] font-mono text-sm text-[var(--ink-primary)] focus:outline-none focus:border-[var(--brand-primary)]"
          />
        </div>
        <div>
          <label
            htmlFor="ai-vault-model"
            className="block font-medium mb-1 text-[var(--ink-secondary)]"
          >
            模型名称
          </label>
          <input
            id="ai-vault-model"
            type="text"
            aria-label="模型名称"
            value={vault.model}
            onChange={(e) => handleEndpointMetaChange({ model: e.target.value })}
            className="w-full min-h-[40px] px-3 py-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] font-mono text-sm text-[var(--ink-primary)] focus:outline-none focus:border-[var(--brand-primary)]"
          />
        </div>
        <div>
          <label
            htmlFor="ai-vault-api-key"
            className="block font-medium mb-1 text-[var(--ink-secondary)]"
          >
            个人密钥 (API Key){' '}
            {encrypted && (
              <span className="text-[var(--ink-muted)] font-normal">
                {unlocked ? '· 已口令解锁' : '· 已加密待解锁'}
              </span>
            )}
          </label>
          <input
            id="ai-vault-api-key"
            type="password"
            aria-label="个人密钥 API Key"
            value={encrypted ? newKeyDraft : vault.apiKey}
            onChange={(e) => handleApiKeyInputChange(e.target.value)}
            placeholder={
              encrypted
                ? unlocked
                  ? '密文保护中（输入新 Key 可重新加密）'
                  : '已加密存储（请先解锁或输入新 Key 重新加密）'
                : '粘贴密钥...'
            }
            className="w-full min-h-[40px] px-3 py-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] font-mono text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--brand-primary)]"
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
              className="mt-1.5 text-xs font-medium text-[var(--status-warning)] hover:underline"
            >
              不设口令，直接覆盖为明文密钥
            </button>
          )}
        </div>
      </div>

      <div className="pt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex-1 min-w-[200px]">
          <div className="font-semibold text-[var(--ink-primary)] inline-flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-secondary)] shrink-0" aria-hidden="true" />
            <span>会话口令加密保险箱（WebCrypto PBKDF2 + AES-GCM）</span>
          </div>
          <div className="text-[var(--ink-secondary)] mt-0.5 leading-5">
            启用后本地仅存储密文，明文仅驻留当前标签页内存，关闭网页自动重新锁定。
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="password"
            aria-label="输入至少 4 位会话加密口令"
            value={passphraseInput}
            onChange={(e) => setPassphraseInput(e.target.value)}
            placeholder="输入 ≥4 位会话口令"
            className="w-44 min-h-[40px] px-3 py-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] font-mono text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--brand-primary)]"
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
              className="min-h-[40px] px-3.5 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium transition"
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
              className="min-h-[40px] px-3.5 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium transition"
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
            className="min-h-[40px] px-3 py-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--status-danger)] font-medium transition"
          >
            清除密钥
          </button>
        </div>
      </div>
    </div>
  );
};
