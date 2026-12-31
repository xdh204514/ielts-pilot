import React, { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  Cloud,
  Copy,
  KeyRound,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { notifyAiCapabilityChanged } from '../hooks/useAiCapabilityStatus';
import { loginCloudAccount, registerCloudAccount } from '../sync/authClient';
import { FLUID_EASE, useDelayedPresence } from './FluidMotionCore';

export interface QuickCloudAuthSheetProps {
  open: boolean;
  onClose: () => void;
  onAuthenticated?: () => void;
  onNotify?: (msg: string) => void;
  contextHint?: string;
}

type QuickAuthTab = 'login' | 'register';

function triggerPostAuthSideEffects(): void {
  notifyAiCapabilityChanged();
  void import('../services/aiGateway')
    .then((m) => {
      m.syncAiGatewayTransportWithAuth();
    })
    .catch(() => {
      // Non-blocking gateway transport sync
    });
  void import('../sync/syncEngine')
    .then((m) => {
      m.startAutoSyncLifecycle();
      return m.claimAndInitialSync();
    })
    .catch(() => {
      // Non-blocking background sync; keep user's current draft intact
    });
}

export const QuickCloudAuthSheet: React.FC<QuickCloudAuthSheetProps> = ({
  open,
  onClose,
  onAuthenticated,
  onNotify,
  contextHint,
}) => {
  const [tab, setTab] = useState<QuickAuthTab>('login');
  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [recoveryCodeOnce, setRecoveryCodeOnce] = useState<string | null>(null);
  const [recoveryCopied, setRecoveryCopied] = useState(false);

  useEffect(() => {
    if (!open) {
      setBusy(false);
      setFormError(null);
      setPassword('');
      setRecoveryCodeOnce(null);
      setRecoveryCopied(false);
    }
  }, [open]);

  const handleDismiss = useCallback(() => {
    if (busy || recoveryCodeOnce) return;
    onClose();
  }, [busy, recoveryCodeOnce, onClose]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (busy || recoveryCodeOnce) return;
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, busy, recoveryCodeOnce, onClose]);

  const { mounted, shown } = useDelayedPresence(open, 175);

  if (!mounted) {
    return null;
  }

  const switchTab = (nextTab: QuickAuthTab) => {
    if (busy) return;
    setTab(nextTab);
    setFormError(null);
  };

  const handleLoginSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);
    const trimmedAccount = account.trim();
    if (!trimmedAccount || !password) {
      setFormError('请填写用户名（或邮箱）与密码');
      return;
    }
    setBusy(true);
    try {
      await loginCloudAccount({
        account: trimmedAccount,
        password,
      });
      setPassword('');
      triggerPostAuthSideEffects();
      onNotify?.('已连接官方云端 AI，可立即在当前页使用');
      onAuthenticated?.();
      onClose();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  const handleRegisterSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);
    const trimmedAccount = account.trim();
    if (!trimmedAccount) {
      setFormError('请设置用户名或邮箱');
      return;
    }
    if (password.length < 8) {
      setFormError('密码长度至少需要 8 位字符');
      return;
    }
    setBusy(true);
    try {
      const res = await registerCloudAccount({
        account: trimmedAccount,
        password,
        displayName: displayName.trim() || undefined,
        inviteCode: inviteCode.trim() || undefined,
      });
      setPassword('');
      setInviteCode('');
      triggerPostAuthSideEffects();
      if (res.recoveryCodeOnce) {
        setRecoveryCodeOnce(res.recoveryCodeOnce);
        setRecoveryCopied(false);
        onNotify?.('账号已创建！请先保存 12 位一次性恢复码');
      } else {
        onNotify?.('已连接官方云端 AI，可立即在当前页使用');
        onAuthenticated?.();
        onClose();
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  const handleCopyRecoveryCode = async () => {
    if (!recoveryCodeOnce) return;
    try {
      await navigator.clipboard.writeText(recoveryCodeOnce);
      setRecoveryCopied(true);
      onNotify?.('已复制 12 位恢复码，请妥善保存到备忘录或密码管理器');
    } catch {
      onNotify?.('自动复制受限，请直接长按或选中上方恢复码复制');
    }
  };

  const handleConfirmRecoverySaved = () => {
    setRecoveryCodeOnce(null);
    setRecoveryCopied(false);
    onNotify?.('已连接官方云端 AI，可立即在当前页使用');
    onAuthenticated?.();
    onClose();
  };

  const sheetContent = (
    <div
      data-quick-cloud-auth-sheet="true"
      data-state={shown ? 'open' : 'closed'}
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-cloud-auth-sheet-title"
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center sm:p-4"
      style={{ pointerEvents: shown ? undefined : 'none' }}
    >
      <div
        aria-hidden="true"
        onClick={handleDismiss}
        className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
        style={{
          opacity: shown ? 1 : 0,
          transition: `opacity 175ms ${FLUID_EASE}`,
        }}
      />

      <div
        className="relative z-10 w-full sm:max-w-md max-h-[92dvh] overflow-y-auto overscroll-contain rounded-t-2xl sm:rounded-2xl bg-[var(--surface-popover)] border border-[var(--border-strong)] shadow-[var(--shadow-popover)] p-5 sm:p-6 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-6 space-y-4 text-[var(--ink-primary)]"
        style={{
          opacity: shown ? 1 : 0,
          transform: shown ? 'none' : 'translate3d(0, 12px, 0) scale(0.975)',
          transition: `opacity 175ms ${FLUID_EASE}, transform 175ms ${FLUID_EASE}`,
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1.5 min-w-0">
            <div className="inline-flex items-center gap-1.5 rounded-md bg-[var(--surface-inset)] text-[var(--ai-accent)] border border-[var(--border-hairline)] px-2 py-0.5 text-xs font-medium">
              <Sparkles className="w-3.5 h-3.5 stroke-[1.75] shrink-0" aria-hidden="true" />
              <span>官方云端 AI · 原页零丢稿直连</span>
            </div>
            <h2
              id="quick-cloud-auth-sheet-title"
              className="text-base sm:text-lg font-semibold tracking-tight text-[var(--ink-primary)]"
            >
              {recoveryCodeOnce
                ? '请保存你的一次性 12 位恢复码'
                : '连接云账号，免 Key 开启官方 AI'}
            </h2>
            <p className="text-sm leading-6 text-[var(--ink-secondary)]">
              {contextHint || '登录后留在当前练习页即刻生效，已有草稿、录音与查词状态 100% 保留。'}
            </p>
          </div>

          {!recoveryCodeOnce && (
            <button
              type="button"
              onClick={handleDismiss}
              disabled={busy}
              aria-label="关闭云账号登录浮层"
              title="关闭（稍后也可继续使用本地离线功能）"
              className="p-2 rounded-[10px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-inset)] transition-colors disabled:opacity-50 shrink-0"
            >
              <X className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
            </button>
          )}
        </div>

        {recoveryCodeOnce ? (
          <div
            data-quick-auth-recovery-step="true"
            className="space-y-4"
          >
            <div className="border-l-2 border-[var(--status-warning)] pl-3.5 space-y-1">
              <div className="flex items-center gap-1.5 text-sm font-medium text-[var(--ink-primary)]">
                <KeyRound className="w-4 h-4 stroke-[1.75] shrink-0 text-[var(--status-warning)]" aria-hidden="true" />
                <span>由于零手机/邮箱绑定，此恢复码仅展示这一次</span>
              </div>
              <p className="text-xs leading-5 text-[var(--ink-secondary)]">
                忘记密码时它是找回账号的唯一凭证，建议立即复制存入备忘录或密码管理器。
              </p>
            </div>

            <div
              data-recovery-code-value="true"
              className="rounded-[10px] bg-[var(--surface-inset)] border border-[var(--border-hairline)] px-4 py-3 font-mono text-lg sm:text-xl font-semibold tracking-widest text-center text-[var(--ink-primary)] select-all tabular-nums"
            >
              {recoveryCodeOnce}
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                data-quick-auth-copy-recovery="true"
                onClick={() => void handleCopyRecoveryCode()}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-sm font-medium text-[var(--ink-primary)] transition-colors"
              >
                {recoveryCopied ? (
                  <>
                    <Check className="w-4 h-4 stroke-[1.75] text-[var(--status-success)]" aria-hidden="true" />
                    <span>已复制恢复码</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 stroke-[1.75] text-[var(--ink-secondary)]" aria-hidden="true" />
                    <span>一键复制恢复码</span>
                  </>
                )}
              </button>

              <button
                type="button"
                data-quick-auth-recovery-confirm="true"
                onClick={handleConfirmRecoverySaved}
                className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium transition-colors"
              >
                <span>我已妥善保存，继续当前任务</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="border-y border-[var(--border-hairline)] py-3 space-y-2 text-xs sm:text-[13px] leading-5 text-[var(--ink-secondary)]">
              <div className="flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 stroke-[1.75] shrink-0 mt-0.5 text-[var(--ai-accent)]" aria-hidden="true" />
                <span>
                  <strong className="font-medium text-[var(--ink-primary)]">免填 API Key 直享官方 gemini-3-flash</strong>
                  <span>（每日 <span className="tabular-nums">15</span> 次精批 + <span className="tabular-nums">80</span> 次轻解析）</span>
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <Cloud className="w-4 h-4 stroke-[1.75] shrink-0 mt-0.5 text-[var(--ink-muted)]" aria-hidden="true" />
                <span>
                  <strong className="font-medium text-[var(--ink-primary)]">跨设备无损同步与 <span className="tabular-nums">250MB</span> 录音漫游</strong>
                  <span>（本机进度自动双向合并）</span>
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 stroke-[1.75] shrink-0 mt-0.5 text-[var(--ink-muted)]" aria-hidden="true" />
                <span>
                  <strong className="font-medium text-[var(--ink-primary)]">无需手机或邮箱</strong>
                  <span>（不登录也 <span className="tabular-nums">100%</span> 本地离线免费可用）</span>
                </span>
              </div>
            </div>

            <div
              role="tablist"
              aria-label="登录或注册切换"
              className="grid grid-cols-2 gap-1 rounded-[10px] bg-[var(--surface-inset)] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'login'}
                data-quick-auth-tab="login"
                onClick={() => switchTab('login')}
                className={`rounded-md min-h-[38px] py-1.5 px-3 text-sm font-medium transition-colors ${
                  tab === 'login'
                    ? 'bg-[var(--surface-card)] text-[var(--ink-primary)] shadow-2xs'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                登录已有账号
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'register'}
                data-quick-auth-tab="register"
                onClick={() => switchTab('register')}
                className={`rounded-md min-h-[38px] py-1.5 px-3 text-sm font-medium transition-colors ${
                  tab === 'register'
                    ? 'bg-[var(--surface-card)] text-[var(--ink-primary)] shadow-2xs'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                10 秒免绑定注册
              </button>
            </div>

            {formError && (
              <div
                role="alert"
                data-quick-auth-error="true"
                className="border-l-2 border-[var(--status-danger)] pl-3 py-1 text-sm leading-5 font-medium text-[var(--status-danger)]"
              >
                {formError}
              </div>
            )}

            {tab === 'login' ? (
              <form
                noValidate
                onSubmit={(e) => void handleLoginSubmit(e)}
                className="space-y-3"
              >
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-[var(--ink-secondary)]">
                    用户名或邮箱
                  </span>
                  <input
                    type="text"
                    inputMode="email"
                    autoComplete="username"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    value={account}
                    onChange={(e) => setAccount(e.target.value)}
                    placeholder="输入注册用户名或邮箱"
                    className="w-full min-h-[44px] rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] px-3.5 py-2.5 text-base text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-medium text-[var(--ink-secondary)]">
                    密码
                  </span>
                  <input
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="输入账号密码"
                    className="w-full min-h-[44px] rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] px-3.5 py-2.5 text-base text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]"
                  />
                </label>

                <button
                  type="submit"
                  disabled={busy}
                  data-quick-auth-submit="login"
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] disabled:opacity-50 text-white py-2.5 px-4 text-sm font-medium transition-colors"
                >
                  <Sparkles className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                  <span>{busy ? '正在连接云端 AI...' : '登录并立即启用官方 AI'}</span>
                </button>
              </form>
            ) : (
              <form
                noValidate
                onSubmit={(e) => void handleRegisterSubmit(e)}
                className="space-y-3"
              >
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-[var(--ink-secondary)]">
                    设置用户名或邮箱
                  </span>
                  <input
                    type="text"
                    inputMode="email"
                    autoComplete="username"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    value={account}
                    onChange={(e) => setAccount(e.target.value)}
                    placeholder="支持任意英文用户名或邮箱"
                    className="w-full min-h-[44px] rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] px-3.5 py-2.5 text-base text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-medium text-[var(--ink-secondary)]">
                    设置密码（至少 8 位）
                  </span>
                  <input
                    type="password"
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="至少 8 位字符"
                    className="w-full min-h-[44px] rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] px-3.5 py-2.5 text-base text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]"
                  />
                </label>

                <details className="border-t border-[var(--border-hairline)] pt-2">
                  <summary className="cursor-pointer select-none text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] py-1">
                    昵称与邀请码（选填）
                  </summary>
                  <div className="pt-2.5 space-y-2.5">
                    <label className="block space-y-1">
                      <span className="text-xs font-medium text-[var(--ink-secondary)]">
                        显示昵称（选填）
                      </span>
                      <input
                        type="text"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="例如 Alex"
                        className="w-full min-h-[42px] rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] px-3 py-2 text-base text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-xs font-medium text-[var(--ink-secondary)]">
                        邀请码（选填，未开启邀请制可留空）
                      </span>
                      <input
                        type="text"
                        value={inviteCode}
                        onChange={(e) => setInviteCode(e.target.value)}
                        placeholder="选填邀请码"
                        className="w-full min-h-[42px] rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] px-3 py-2 text-base font-mono text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)]"
                      />
                    </label>
                  </div>
                </details>

                <button
                  type="submit"
                  disabled={busy}
                  data-quick-auth-submit="register"
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] disabled:opacity-50 text-white py-2.5 px-4 text-sm font-medium transition-colors"
                >
                  <Sparkles className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                  <span>{busy ? '正在创建云账号...' : '10 秒注册并解锁官方 AI'}</span>
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );

  if (typeof document !== 'undefined' && document.body) {
    return createPortal(sheetContent, document.body);
  }
  return sheetContent;
};

export default QuickCloudAuthSheet;
