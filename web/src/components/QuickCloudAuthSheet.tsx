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
import {
  loginCloudAccount,
  registerCloudAccount,
} from '../sync/authClient';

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

  if (!open) {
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
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-cloud-auth-sheet-title"
      className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center sm:p-4"
    >
      <div
        aria-hidden="true"
        onClick={handleDismiss}
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px] transition-opacity"
      />

      <div className="relative z-10 w-full sm:max-w-md max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-[var(--surface-popover,#ffffff)] dark:bg-[var(--surface-popover,#161f33)] border border-slate-200/80 dark:border-slate-800 shadow-2xl p-5 sm:p-6 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pb-6 space-y-4 text-slate-900 dark:text-slate-100">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/25 px-2.5 py-0.5 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 stroke-[1.85] shrink-0" aria-hidden="true" />
              <span>官方云端 AI · 原页零丢稿直连</span>
            </div>
            <h2
              id="quick-cloud-auth-sheet-title"
              className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white"
            >
              {recoveryCodeOnce
                ? '请保存你的一次性 12 位恢复码'
                : '连接云账号，免 Key 开启官方 AI'}
            </h2>
            <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">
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
              className="p-1.5 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-50 shrink-0"
            >
              <X className="w-5 h-5 stroke-[1.85]" aria-hidden="true" />
            </button>
          )}
        </div>

        {recoveryCodeOnce ? (
          <div
            data-quick-auth-recovery-step="true"
            className="space-y-4"
          >
            <div className="rounded-xl bg-amber-500/10 dark:bg-amber-500/15 p-4 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-amber-900 dark:text-amber-200">
                <KeyRound className="w-4 h-4 stroke-[1.85] shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                <span>由于零手机/邮箱绑定，此恢复码仅展示这一次</span>
              </div>
              <div
                data-recovery-code-value="true"
                className="rounded-xl bg-white dark:bg-slate-950 px-4 py-3 font-mono text-lg sm:text-xl font-bold tracking-widest text-center text-slate-900 dark:text-white select-all tabular-nums"
              >
                {recoveryCodeOnce}
              </div>
              <p className="text-xs leading-5 text-amber-800 dark:text-amber-300">
                忘记密码时它是找回账号的唯一凭证，建议立即复制存入备忘录或密码管理器。
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                data-quick-auth-copy-recovery="true"
                onClick={() => void handleCopyRecoveryCode()}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-semibold text-slate-800 dark:text-slate-100 transition-colors"
              >
                {recoveryCopied ? (
                  <>
                    <Check className="w-4 h-4 stroke-[1.85] text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    <span>已复制恢复码</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 stroke-[1.85]" aria-hidden="true" />
                    <span>一键复制恢复码</span>
                  </>
                )}
              </button>

              <button
                type="button"
                data-quick-auth-recovery-confirm="true"
                onClick={handleConfirmRecoverySaved}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors shadow-xs"
              >
                <span>我已妥善保存，继续当前任务</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="rounded-xl bg-[var(--surface-inset,#f1f5f9)] dark:bg-[var(--surface-inset,rgba(30,41,59,0.52))] p-3.5 space-y-2 text-sm leading-6">
              <div className="flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 stroke-[1.85] shrink-0 mt-1 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                <span>
                  <strong className="font-semibold text-slate-900 dark:text-white">免填 API Key 直享官方 gemini-3-flash</strong>
                  <span className="text-slate-600 dark:text-slate-300">（每日 <span className="tabular-nums">15</span> 次精批 + <span className="tabular-nums">80</span> 次轻解析）</span>
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <Cloud className="w-4 h-4 stroke-[1.85] shrink-0 mt-1 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <span>
                  <strong className="font-semibold text-slate-900 dark:text-white">跨设备无损同步与 <span className="tabular-nums">250MB</span> 录音漫游</strong>
                  <span className="text-slate-600 dark:text-slate-300">（本机进度自动双向合并）</span>
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 stroke-[1.85] shrink-0 mt-1 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span>
                  <strong className="font-semibold text-slate-900 dark:text-white">无需手机或邮箱</strong>
                  <span className="text-slate-600 dark:text-slate-300">（不登录也 <span className="tabular-nums">100%</span> 本地离线免费可用）</span>
                </span>
              </div>
            </div>

            <div
              role="tablist"
              aria-label="登录或注册切换"
              className="grid grid-cols-2 gap-1 rounded-xl bg-[var(--surface-inset,#f1f5f9)] dark:bg-[var(--surface-inset,rgba(30,41,59,0.52))] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'login'}
                data-quick-auth-tab="login"
                onClick={() => switchTab('login')}
                className={`rounded-lg py-2 px-3 text-sm font-semibold transition-colors ${
                  tab === 'login'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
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
                className={`rounded-lg py-2 px-3 text-sm font-semibold transition-colors ${
                  tab === 'register'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                10 秒免绑定注册
              </button>
            </div>

            {formError && (
              <div
                role="alert"
                data-quick-auth-error="true"
                className="rounded-xl bg-rose-500/10 text-rose-700 dark:text-rose-300 px-3.5 py-2.5 text-sm leading-5 font-medium"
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
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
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
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-base text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    密码
                  </span>
                  <input
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="输入账号密码"
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-base text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500"
                  />
                </label>

                <button
                  type="submit"
                  disabled={busy}
                  data-quick-auth-submit="login"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white py-2.5 px-4 text-sm font-semibold transition-colors shadow-xs"
                >
                  <Sparkles className="w-4 h-4 stroke-[1.85]" aria-hidden="true" />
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
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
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
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-base text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    设置密码（至少 8 位）
                  </span>
                  <input
                    type="password"
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="至少 8 位字符"
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-base text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500"
                  />
                </label>

                <details className="rounded-xl bg-[var(--surface-inset,#f1f5f9)] dark:bg-[var(--surface-inset,rgba(30,41,59,0.52))] px-3.5 py-2.5">
                  <summary className="cursor-pointer select-none text-xs font-semibold text-slate-600 dark:text-slate-300">
                    昵称与邀请码（选填）
                  </summary>
                  <div className="pt-2.5 space-y-2.5">
                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        显示昵称（选填）
                      </span>
                      <input
                        type="text"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="例如 Alex"
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-base text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        邀请码（选填，未开启邀请制可留空）
                      </span>
                      <input
                        type="text"
                        value={inviteCode}
                        onChange={(e) => setInviteCode(e.target.value)}
                        placeholder="选填邀请码"
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-base font-mono text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                      />
                    </label>
                  </div>
                </details>

                <button
                  type="submit"
                  disabled={busy}
                  data-quick-auth-submit="register"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white py-2.5 px-4 text-sm font-semibold transition-colors shadow-xs"
                >
                  <Sparkles className="w-4 h-4 stroke-[1.85]" aria-hidden="true" />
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
