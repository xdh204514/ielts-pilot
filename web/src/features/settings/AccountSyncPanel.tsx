import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Calendar,
  Check,
  ChevronDown,
  Cloud,
  Copy,
  HardDrive,
  KeyRound,
  Laptop,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { buildOrUpdateDailyPlan } from '../../engine/localPlannerL0';
import { playSuccessDing } from '../../engine/soundEffects';
import {
  CloudAuthError,
  fetchAdminAiUsage,
  fetchCloudMe,
  getCloudAuthSession,
  loginCloudAccount,
  logoutCloudAccount,
  recoverCloudPassword,
  registerCloudAccount,
  subscribeCloudAuth,
  updateCloudAuthSession,
  type AdminAiUsageResponse,
  type CloudAuthSession,
  type CloudMeResponse,
} from '../../sync/authClient';
import { uploadPendingAudioBlobs } from '../../sync/mediaSync';
import {
  claimAndInitialSync,
  getSyncStatusSnapshot,
  startAutoSyncLifecycle,
  subscribeSyncStatus,
  syncNow,
  type SyncStatusSnapshot,
} from '../../sync/syncEngine';

interface AccountSyncPanelProps {
  onPlanUpdated?: () => void;
  onNotify: (msg: string) => void;
}

type AuthTabMode = 'login' | 'register' | 'recover';

const DEFAULT_AUDIO_QUOTA_BYTES = 250 * 1024 * 1024;
const USD_TO_CNY_EST = 7.25;

function formatMb(bytes: number): string {
  return (Math.max(0, bytes) / (1024 * 1024)).toFixed(1);
}

function formatTokens(count: number): string {
  return Math.max(0, Math.round(Number(count) || 0)).toLocaleString('en-US');
}

function formatUsd(usd: number): string {
  const safe = Number.isFinite(usd) && usd > 0 ? usd : 0;
  return `$${safe.toFixed(4)}`;
}

function formatCnyEst(usd: number): string {
  const safe = Number.isFinite(usd) && usd > 0 ? usd * USD_TO_CNY_EST : 0;
  return `¥${safe.toFixed(2)}`;
}

export const AccountSyncPanel: React.FC<AccountSyncPanelProps> = ({
  onPlanUpdated,
  onNotify,
}) => {
  const [session, setSession] = useState<CloudAuthSession | null>(() => getCloudAuthSession());
  const [syncStatus, setSyncStatus] = useState<SyncStatusSnapshot>(() => getSyncStatusSnapshot());
  const [meInfo, setMeInfo] = useState<CloudMeResponse | null>(null);
  const [authTab, setAuthTab] = useState<AuthTabMode>('login');

  const [account, setAccount] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [recoveryCodeInput, setRecoveryCodeInput] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [recoveryCodeOnce, setRecoveryCodeOnce] = useState<string | null>(null);
  const [recoveryCopied, setRecoveryCopied] = useState(false);

  const [adminShowDaily, setAdminShowDaily] = useState(false);
  const [adminUsage, setAdminUsage] = useState<AdminAiUsageResponse | null>(null);
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState<string | null>(null);

  useEffect(() => {
    const unsubAuth = subscribeCloudAuth((next) => {
      setSession(next);
      if (!next) {
        setMeInfo(null);
        setAdminUsage(null);
        setAdminError(null);
      }
    });
    const unsubSync = subscribeSyncStatus((next) => {
      setSyncStatus(next);
    });
    return () => {
      unsubAuth();
      unsubSync();
    };
  }, []);

  const refreshAdminUsage = useCallback(async (month?: string) => {
    if (!getCloudAuthSession()) return;
    setAdminLoading(true);
    setAdminError(null);
    try {
      const report = await fetchAdminAiUsage(month);
      setAdminUsage(report);
    } catch (err) {
      setAdminError(err instanceof Error ? err.message : String(err));
    } finally {
      setAdminLoading(false);
    }
  }, []);

  const refreshCloudMe = useCallback(async () => {
    if (!getCloudAuthSession()) return;
    try {
      const info = await fetchCloudMe();
      setMeInfo(info);
      if (!info.isAdmin) {
        setAdminUsage(null);
        setAdminError(null);
      }
    } catch (err) {
      if (err instanceof CloudAuthError && err.status === 401) {
        onNotify('云账号登录状态已过期，请重新登录');
      }
      // Network/offline error: stay logged in locally without disturbing user
    }
  }, [onNotify]);

  useEffect(() => {
    if (!session || !meInfo?.isAdmin) return;
    void refreshAdminUsage();
  }, [session?.user.userId, meInfo?.isAdmin, refreshAdminUsage]);

  useEffect(() => {
    if (!session) return;
    startAutoSyncLifecycle();
    void refreshCloudMe();
  }, [session?.user.userId, refreshCloudMe]);

  const finishClaimAndRefresh = async (successPrefix: string) => {
    try {
      const syncRes = await claimAndInitialSync();
      await buildOrUpdateDailyPlan();
      onPlanUpdated?.();
      void refreshCloudMe();
      playSuccessDing();
      onNotify(
        syncRes.switchedAccountCleared
          ? `${successPrefix}检测到切换账号，已隔离旧账号本机数据并拉取云端数据（拉取 ${syncRes.pulled} 条）`
          : `${successPrefix}已完成双向无损同步（上传 ${syncRes.pushed} 条 · 拉取 ${syncRes.pulled} 条）`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      onNotify(`${successPrefix}已登录，首次同步稍后将自动重试：${msg}`);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!account.trim() || !password) {
      setFormError('请填写账号与密码');
      return;
    }
    setBusy(true);
    try {
      await loginCloudAccount({ account: account.trim(), password });
      setPassword('');
      await finishClaimAndRefresh('登录成功！');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!account.trim()) {
      setFormError('请输入用户名或邮箱');
      return;
    }
    if (password.length < 8) {
      setFormError('密码长度至少需要 8 位');
      return;
    }
    setBusy(true);
    try {
      const res = await registerCloudAccount({
        account: account.trim(),
        password,
        displayName: displayName.trim() || undefined,
        inviteCode: inviteCode.trim() || undefined,
      });
      setRecoveryCodeOnce(res.recoveryCodeOnce);
      setRecoveryCopied(false);
      setPassword('');
      setInviteCode('');
      await finishClaimAndRefresh('账号注册成功！请务必保存上方 12 位恢复码。');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  const handleRecoverSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!account.trim() || !recoveryCodeInput.trim()) {
      setFormError('请填写账号和 12 位恢复码');
      return;
    }
    if (newPassword.length < 8) {
      setFormError('新密码长度至少需要 8 位');
      return;
    }
    setBusy(true);
    try {
      const res = await recoverCloudPassword({
        account: account.trim(),
        recoveryCode: recoveryCodeInput.trim(),
        newPassword,
      });
      setRecoveryCodeOnce(res.recoveryCodeOnce);
      setRecoveryCopied(false);
      setRecoveryCodeInput('');
      setNewPassword('');
      await finishClaimAndRefresh('密码已重置并签发新恢复码！旧设备登录态已失效。');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  const handleManualSync = async () => {
    if (!session) return;
    setBusy(true);
    setFormError(null);
    try {
      const res = await syncNow({ skipMediaSync: true });
      const mediaRes = await uploadPendingAudioBlobs({ skipPushAfterUpload: false });
      await buildOrUpdateDailyPlan();
      onPlanUpdated?.();
      await refreshCloudMe();
      playSuccessDing();
      const mediaNote =
        mediaRes.uploaded > 0 ? ` · 录音上传 ${mediaRes.uploaded} 段` : '';
      onNotify(
        `云同步完成：上传 ${res.pushed} 条 · 拉取 ${res.pulled} 条${mediaNote}`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setFormError(msg);
      onNotify(`云同步未完成：${msg}`);
    } finally {
      setBusy(false);
    }
  };

  const handleCopyRecoveryCode = async () => {
    if (!recoveryCodeOnce) return;
    try {
      await navigator.clipboard.writeText(recoveryCodeOnce);
      setRecoveryCopied(true);
      onNotify('已复制 12 位一次性恢复码，请立即存到备忘录或密码管理器');
    } catch {
      onNotify('复制失败，请手动选中恢复码复制保存');
    }
  };

  const handleToggleIncludeByoc = () => {
    if (!session) return;
    const next = !session.includeByoc;
    updateCloudAuthSession({ includeByoc: next });
    onNotify(next ? '已开启自建长文 (BYOC) 云同步' : '已关闭自建长文 (BYOC) 云同步');
  };

  const handleLogout = () => {
    logoutCloudAccount();
    setMeInfo(null);
    setAdminUsage(null);
    setAdminError(null);
    setFormError(null);
    onNotify('已退出云账号，本机所有学习记录与录音已完整保留');
  };

  const audioUsedBytes = meInfo?.user.audioBytesUsed ?? session?.user.audioBytesUsed ?? 0;
  const audioQuotaBytes = meInfo?.audioBytesQuota ?? DEFAULT_AUDIO_QUOTA_BYTES;
  const audioPercent = Math.min(
    100,
    audioQuotaBytes > 0 ? Math.round((audioUsedBytes / audioQuotaBytes) * 100) : 0
  );

  const heavyUsed = meInfo?.aiQuota?.heavyUsed ?? 0;
  const heavyLimit = meInfo?.aiQuota?.heavyLimit ?? 15;
  const heavyPercent = Math.min(
    100,
    heavyLimit > 0 ? Math.round((heavyUsed / heavyLimit) * 100) : 0
  );
  const lightUsed = meInfo?.aiQuota?.lightUsed ?? 0;
  const lightLimit = meInfo?.aiQuota?.lightLimit ?? 80;
  const lightPercent = Math.min(
    100,
    lightLimit > 0 ? Math.round((lightUsed / lightLimit) * 100) : 0
  );

  const todayUsage = meInfo?.aiUsageStats?.today;
  const monthUsage = meInfo?.aiUsageStats?.month;
  const lifetimeUsage = meInfo?.aiUsageStats?.lifetime;
  const todayTokens = todayUsage?.totalTokens ?? 0;
  const todayUsd = todayUsage?.estimatedUsd ?? 0;
  const monthTokens = monthUsage?.totalTokens ?? 0;
  const monthUsd = monthUsage?.estimatedUsd ?? 0;
  const lifetimeUsd = lifetimeUsage?.estimatedUsd ?? 0;
  const adminBudgetPercent =
    adminUsage && adminUsage.monthlyBudgetUsd > 0
      ? Math.min(
          100,
          Math.round((adminUsage.summary.monthEstimatedUsd / adminUsage.monthlyBudgetUsd) * 100)
        )
      : 0;

  return (
    <div
      data-account-sync-panel="true"
      className="rounded-2xl surface-card p-5 sm:p-6 space-y-5 text-sm leading-6"
    >
      {recoveryCodeOnce && (
        <div
          data-recovery-code-card="true"
          className="rounded-xl border-l-2 border-[var(--status-warning)] bg-[var(--surface-inset)] p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-semibold text-[var(--ink-primary)] text-sm sm:text-base inline-flex items-center gap-2">
              <KeyRound className="w-4 h-4 stroke-[1.75] text-[var(--status-warning)] shrink-0" aria-hidden="true" />
              <span>请立即保存你的 12 位一次性恢复码</span>
            </div>
            <button
              type="button"
              onClick={() => void handleCopyRecoveryCode()}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 py-1.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium text-xs transition"
            >
              {recoveryCopied ? (
                <Check className="w-3.5 h-3.5 stroke-[1.75] shrink-0" aria-hidden="true" />
              ) : (
                <Copy className="w-3.5 h-3.5 stroke-[1.75] shrink-0" aria-hidden="true" />
              )}
              <span>{recoveryCopied ? '已复制恢复码' : '复制恢复码'}</span>
            </button>
          </div>
          <div
            data-recovery-code-value="true"
            className="p-3 rounded-[10px] bg-[var(--surface-card)] border border-[var(--border-strong)] font-mono text-lg sm:text-xl font-semibold tracking-widest text-center text-[var(--ink-primary)] select-all tabular-nums"
          >
            {recoveryCodeOnce}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--status-warning)]">
            <span className="font-medium">
              此恢复码仅展示一次，忘记密码时唯一凭证，请务必妥善保存！
            </span>
            <button
              type="button"
              onClick={() => setRecoveryCodeOnce(null)}
              className="underline font-medium text-[var(--ink-primary)] hover:opacity-80"
            >
              我已保存，关闭卡片
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="text-[15px] sm:text-base font-semibold text-[var(--ink-primary)] flex flex-wrap items-center gap-2">
            <Cloud className="w-5 h-5 stroke-[1.75] text-[var(--brand-text)] shrink-0" aria-hidden="true" />
            <span>官方云账号与多模态 AI 矩阵</span>
            {session && (
              <span className="px-2.5 py-0.5 rounded-md text-xs font-medium bg-[var(--surface-inset)] text-[var(--ink-secondary)]">
                {busy || syncStatus.syncing ? '同步中...' : '云同步已开启'}
              </span>
            )}
          </div>
          <p className="text-sm leading-6 text-[var(--ink-secondary)]">
            免填 API Key 直连官方多模态 AI 矩阵，并在 Mac、iPad 与手机间无损同步词卡进度及口语录音。
          </p>
        </div>
      </div>

      {session ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div className="p-4 rounded-xl bg-[var(--surface-inset)] space-y-3">
              <div className="space-y-0.5">
                <div className="text-xs font-medium text-[var(--ink-muted)]">
                  当前云账号
                </div>
                <div
                  className="font-semibold text-base text-[var(--ink-primary)] truncate"
                  title={`${session.user.displayName || session.user.account} (${session.user.account})`}
                >
                  {session.user.displayName || session.user.account}
                </div>
                <div
                  className="font-mono text-xs text-[var(--ink-secondary)] truncate"
                  title={session.user.account}
                >
                  {session.user.account}
                </div>
                <div className="text-xs text-[var(--ink-muted)] pt-0.5 tabular-nums">
                  最近同步：
                  {session.lastSyncedAt
                    ? new Date(session.lastSyncedAt).toLocaleString()
                    : '尚未同步'}
                </div>
              </div>

              <div className="pt-2.5 border-t border-[var(--border-hairline)] space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-[var(--ink-secondary)] font-medium">
                    <HardDrive className="w-3.5 h-3.5 stroke-[1.75] text-[var(--brand-text)] shrink-0" aria-hidden="true" />
                    <span>R2 口语录音空间</span>
                  </span>
                  <span className="font-mono font-medium tabular-nums text-[var(--ink-primary)]">
                    {formatMb(audioUsedBytes)} MB / {(audioQuotaBytes / (1024 * 1024)).toFixed(0)} MB
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-[var(--border-hairline)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--brand-primary)] rounded-full transition-[width] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{ width: `${audioPercent}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[var(--surface-inset)] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-primary)]">
                  <Sparkles className="w-3.5 h-3.5 stroke-[1.75] text-[var(--brand-text)] shrink-0" aria-hidden="true" />
                  <span>官方 AI 今日额度</span>
                </span>
                <span className="px-2 py-0.5 rounded-md text-xs font-mono font-medium bg-[var(--surface-card)] text-[var(--ink-secondary)]">
                  gemini-3-flash
                </span>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-[var(--ink-secondary)]">
                    重度精批（口语原声 / 作文 / 翻译）
                  </span>
                  <span className="font-mono font-medium tabular-nums text-[var(--ink-primary)]">
                    重度 {heavyUsed} / {heavyLimit}
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-[var(--border-hairline)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--brand-primary)] rounded-full transition-[width] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{ width: `${heavyPercent}%` }}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-[var(--ink-secondary)]">
                    轻量解析（微助教 / 本句语境 / 拆卡）
                  </span>
                  <span className="font-mono font-medium tabular-nums text-[var(--ink-primary)]">
                    轻量 {lightUsed} / {lightLimit}
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-[var(--border-hairline)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--brand-primary)]/75 rounded-full transition-[width] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{ width: `${lightPercent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <details
            data-personal-ai-usage="true"
            className="group rounded-xl bg-[var(--surface-inset)] px-4 py-3 text-xs leading-5"
          >
            <summary className="list-none flex flex-wrap items-center justify-between gap-2 font-medium text-[var(--ink-secondary)] select-none [&::-webkit-details-marker]:hidden">
              <span className="tabular-nums">
                今日消耗{' '}
                <strong className="font-mono font-semibold text-[var(--ink-primary)]">
                  {formatTokens(todayTokens)} Tokens
                </strong>
                （预估 <span className="font-mono">{formatUsd(todayUsd)} ≈ {formatCnyEst(todayUsd)}</span>）· 查看四维明细
              </span>
              <ChevronDown
                className="w-4 h-4 stroke-[1.75] text-[var(--ink-muted)] transition-transform group-open:rotate-180 shrink-0"
                aria-hidden="true"
              />
            </summary>

            <div className="mt-2.5 pt-2.5 border-t border-[var(--border-hairline)] space-y-1.5 text-[var(--ink-secondary)] tabular-nums">
              <div
                data-personal-ai-usage-breakdown="true"
                className="font-mono flex flex-wrap items-center gap-x-3 gap-y-1"
              >
                <span>文本输入 {formatTokens(todayUsage?.inputTextTokens ?? 0)}</span>
                <span>音频输入 {formatTokens(todayUsage?.inputAudioTokens ?? 0)}</span>
                <span
                  title={`候选输出 ${formatTokens(todayUsage?.outputTokens ?? 0)} · 思考 ${formatTokens(todayUsage?.thoughtTokens ?? 0)}`}
                >
                  输出+思考{' '}
                  {formatTokens(
                    (todayUsage?.outputTokens ?? 0) + (todayUsage?.thoughtTokens ?? 0)
                  )}
                </span>
              </div>
              <div className="font-mono">
                本月 {formatTokens(monthTokens)} Tokens ({formatUsd(monthUsd)} ≈{' '}
                {formatCnyEst(monthUsd)}) · 累计 {formatUsd(lifetimeUsd)}
              </div>
            </div>
          </details>

          {meInfo?.isAdmin === true && (
            <details
              data-admin-ai-dashboard="true"
              className="group rounded-xl bg-[var(--surface-inset)] px-4 py-3 text-xs leading-5"
            >
              <summary className="list-none flex flex-wrap items-center justify-between gap-2 select-none [&::-webkit-details-marker]:hidden">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <BarChart3
                    className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0"
                    aria-hidden="true"
                  />
                  <span className="font-semibold text-xs sm:text-sm text-[var(--ink-primary)]">
                    全站 AI Token 与费用统计看板（管理员专属）
                  </span>
                  {adminUsage && (
                    <span className="inline-flex flex-wrap items-center gap-1.5 font-mono tabular-nums text-xs font-medium text-[var(--ink-secondary)]">
                      <span className="px-2 py-0.5 rounded-md bg-[var(--surface-card)]">
                        {adminUsage.monthKey}
                      </span>
                      <span>
                        · {formatUsd(adminUsage.summary.monthEstimatedUsd)} / $
                        {adminUsage.monthlyBudgetUsd}
                      </span>
                      <span>
                        · {formatTokens(adminUsage.summary.monthTotalTokens)} Tokens
                      </span>
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={adminLoading}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      void refreshAdminUsage(adminUsage?.monthKey);
                    }}
                    className="inline-flex items-center gap-1 min-h-[32px] px-2.5 py-1 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--surface-canvas)] disabled:opacity-50 text-xs font-medium text-[var(--ink-primary)] transition"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 stroke-[1.75] shrink-0 ${adminLoading ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                    <span>{adminLoading ? '刷新中...' : '刷新'}</span>
                  </button>
                  <ChevronDown
                    className="w-4 h-4 stroke-[1.75] text-[var(--ink-muted)] transition-transform group-open:rotate-180 shrink-0"
                    aria-hidden="true"
                  />
                </div>
              </summary>

              <div className="mt-3 pt-3 border-t border-[var(--border-hairline)] space-y-3">
                {adminError && (
                  <div className="border-l-2 border-[var(--status-danger)] bg-[var(--surface-card)] pl-3.5 pr-3 py-2.5 rounded-r-[10px] text-[var(--status-danger)] text-xs font-medium">
                    看板加载失败：{adminError}
                  </div>
                )}

                {adminUsage && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 tabular-nums">
                      <div className="p-3 rounded-[10px] bg-[var(--surface-card)] space-y-1">
                        <div className="text-xs text-[var(--ink-muted)] font-medium">
                          本月总费用 / 熔断预算
                        </div>
                        <div className="font-mono font-semibold text-sm text-[var(--ink-primary)]">
                          {formatUsd(adminUsage.summary.monthEstimatedUsd)} / $
                          {adminUsage.monthlyBudgetUsd}
                        </div>
                        <div className="text-xs font-mono text-[var(--ink-secondary)]">
                          ≈ {formatCnyEst(adminUsage.summary.monthEstimatedUsd)}（按{' '}
                          {USD_TO_CNY_EST} 预估折算）
                        </div>
                        <div className="h-1.5 rounded-full bg-[var(--border-hairline)] overflow-hidden">
                          <div
                            className="h-full bg-[var(--brand-primary)] rounded-full transition-[width] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
                            style={{ width: `${adminBudgetPercent}%` }}
                          />
                        </div>
                      </div>

                      <div className="p-3 rounded-[10px] bg-[var(--surface-card)] space-y-1">
                        <div className="text-xs text-[var(--ink-muted)] font-medium">
                          本月总 Tokens
                        </div>
                        <div className="font-mono font-semibold text-sm text-[var(--ink-primary)]">
                          {formatTokens(adminUsage.summary.monthTotalTokens)}
                        </div>
                        <div className="text-xs font-mono text-[var(--ink-secondary)] leading-relaxed">
                          文本 {formatTokens(adminUsage.summary.monthInputTextTokens)} · 音频{' '}
                          {formatTokens(adminUsage.summary.monthInputAudioTokens)} · 输出{' '}
                          {formatTokens(adminUsage.summary.monthOutputTokens)} · 思考{' '}
                          {formatTokens(adminUsage.summary.monthThoughtTokens)}
                        </div>
                      </div>

                      <div className="p-3 rounded-[10px] bg-[var(--surface-card)] space-y-1">
                        <div className="text-xs text-[var(--ink-muted)] font-medium">
                          本月调用次数 & 活跃用户
                        </div>
                        <div className="font-mono font-semibold text-sm text-[var(--ink-primary)]">
                          重度 {adminUsage.summary.monthHeavyCount} · 轻量{' '}
                          {adminUsage.summary.monthLightCount}
                        </div>
                        <div className="text-xs text-[var(--ink-secondary)]">
                          本月活跃 {adminUsage.summary.activeAiUsersInMonth} 人 / 总注册{' '}
                          {adminUsage.summary.totalRegisteredUsers} 人
                        </div>
                      </div>

                      <div className="p-3 rounded-[10px] bg-[var(--surface-card)] space-y-1">
                        <div className="text-xs text-[var(--ink-muted)] font-medium">
                          历史累计总花费
                        </div>
                        <div className="font-mono font-semibold text-sm text-[var(--ink-primary)]">
                          {formatUsd(adminUsage.summary.lifetimeEstimatedUsd)} ≈{' '}
                          {formatCnyEst(adminUsage.summary.lifetimeEstimatedUsd)}
                        </div>
                        <div className="text-xs font-mono text-[var(--ink-secondary)]">
                          累计 {formatTokens(adminUsage.summary.lifetimeTotalTokens)} Tokens
                        </div>
                      </div>
                    </div>

                    <div className="rounded-[10px] bg-[var(--surface-card)] overflow-hidden">
                      <div className="px-3 py-2.5 border-b border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-primary)]">
                          <Trophy
                            className="w-3.5 h-3.5 stroke-[1.75] text-[var(--brand-text)] shrink-0"
                            aria-hidden="true"
                          />
                          <span>用户消耗排行榜（共 {adminUsage.users.length} 人）</span>
                        </span>
                        <button
                          type="button"
                          data-admin-toggle-daily="true"
                          onClick={() => setAdminShowDaily((prev) => !prev)}
                          className="text-xs font-medium text-[var(--brand-text)] hover:underline"
                        >
                          {adminShowDaily
                            ? '收起按日明细'
                            : `查看按日明细（最近 ${adminUsage.recentDaily.length} 条）`}
                        </button>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs tabular-nums">
                          <thead className="border-b border-[var(--border-hairline)] text-xs text-[var(--ink-muted)]">
                            <tr>
                              <th className="px-3 py-2 font-medium">用户</th>
                              <th className="px-3 py-2 font-medium">本月次数（重/轻）</th>
                              <th className="px-3 py-2 font-medium">本月总 Tokens</th>
                              <th className="px-3 py-2 font-medium">本月费用</th>
                              <th className="px-3 py-2 font-medium">累计总费用</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[var(--border-hairline)]">
                            {adminUsage.users.map((u) => {
                              const safeDisplay = u.displayName || u.account || u.userId;
                              const safeAccount = u.account || u.userId;
                              const tokenTitle = `文本输入 ${formatTokens(u.monthInputTextTokens)} · 音频输入 ${formatTokens(u.monthInputAudioTokens)} · 输出 ${formatTokens(u.monthOutputTokens)} · 思考 ${formatTokens(u.monthThoughtTokens)}`;
                              return (
                                <tr key={u.userId} data-admin-user-row={u.account}>
                                  <td className="px-3 py-2 max-w-[180px]">
                                    <div
                                      className="font-semibold text-[var(--ink-primary)] truncate"
                                      title={`${safeDisplay} (${safeAccount})`}
                                    >
                                      {safeDisplay}
                                    </div>
                                    <div
                                      className="font-mono text-xs text-[var(--ink-muted)] truncate"
                                      title={safeAccount}
                                    >
                                      {safeAccount}
                                    </div>
                                  </td>
                                  <td className="px-3 py-2 font-mono whitespace-nowrap text-[var(--ink-primary)]">
                                    {u.monthHeavyCount} / {u.monthLightCount}
                                  </td>
                                  <td className="px-3 py-2 font-mono" title={tokenTitle}>
                                    <div className="font-semibold text-[var(--ink-primary)]">
                                      {formatTokens(u.monthTotalTokens)}
                                    </div>
                                    {u.monthTotalTokens > 0 && (
                                      <div className="text-xs text-[var(--ink-muted)] whitespace-nowrap">
                                        文{formatTokens(u.monthInputTextTokens)} / 音
                                        {formatTokens(u.monthInputAudioTokens)} / 出
                                        {formatTokens(u.monthOutputTokens)} / 思
                                        {formatTokens(u.monthThoughtTokens)}
                                      </div>
                                    )}
                                  </td>
                                  <td className="px-3 py-2 font-mono whitespace-nowrap">
                                    <span className="font-semibold text-[var(--ink-primary)]">
                                      {formatUsd(u.monthEstimatedUsd)}
                                    </span>{' '}
                                    <span className="text-xs text-[var(--ink-muted)]">
                                      ≈ {formatCnyEst(u.monthEstimatedUsd)}
                                    </span>
                                  </td>
                                  <td className="px-3 py-2 font-mono whitespace-nowrap text-[var(--ink-secondary)]">
                                    {formatUsd(u.lifetimeEstimatedUsd)}（
                                    {formatTokens(u.lifetimeTotalTokens)}）
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {adminShowDaily && (
                      <div
                        data-admin-daily-table="true"
                        className="rounded-[10px] bg-[var(--surface-card)] overflow-hidden"
                      >
                        <div className="px-3 py-2.5 border-b border-[var(--border-hairline)] text-xs font-semibold text-[var(--ink-primary)] inline-flex items-center gap-1.5">
                          <Calendar
                            className="w-3.5 h-3.5 stroke-[1.75] text-[var(--brand-text)] shrink-0"
                            aria-hidden="true"
                          />
                          <span>按日明细（最近 {adminUsage.recentDaily.length} 条）</span>
                        </div>
                        {adminUsage.recentDaily.length === 0 ? (
                          <div className="p-3 text-xs text-[var(--ink-muted)]">暂无按日 AI 调用记录</div>
                        ) : (
                          <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs tabular-nums">
                              <thead className="border-b border-[var(--border-hairline)] text-xs text-[var(--ink-muted)]">
                                <tr>
                                  <th className="px-3 py-2 font-medium">学习日</th>
                                  <th className="px-3 py-2 font-medium">用户</th>
                                  <th className="px-3 py-2 font-medium">次数（重/轻）</th>
                                  <th className="px-3 py-2 font-medium">
                                    总 Tokens（文/音/出/思）
                                  </th>
                                  <th className="px-3 py-2 font-medium">当日费用</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-[var(--border-hairline)]">
                                {adminUsage.recentDaily.map((d) => {
                                  const safeDisplay = d.displayName || d.account || d.userId;
                                  const safeAccount = d.account || d.userId;
                                  const dailyTitle = `文本输入 ${formatTokens(d.inputTextTokens)} · 音频输入 ${formatTokens(d.inputAudioTokens)} · 输出 ${formatTokens(d.outputTokens)} · 思考 ${formatTokens(d.thoughtTokens)}`;
                                  return (
                                    <tr key={`${d.dayKey}:${d.userId}`}>
                                      <td className="px-3 py-2 font-mono whitespace-nowrap text-[var(--ink-primary)]">
                                        {d.dayKey}
                                      </td>
                                      <td className="px-3 py-2 max-w-[160px]">
                                        <div
                                          className="font-semibold text-[var(--ink-primary)] truncate"
                                          title={`${safeDisplay} (${safeAccount})`}
                                        >
                                          {safeDisplay}
                                        </div>
                                        <div
                                          className="font-mono text-xs text-[var(--ink-muted)] truncate"
                                          title={safeAccount}
                                        >
                                          {safeAccount}
                                        </div>
                                      </td>
                                      <td className="px-3 py-2 font-mono whitespace-nowrap text-[var(--ink-primary)]">
                                        {d.heavyCount} / {d.lightCount}
                                      </td>
                                      <td
                                        className="px-3 py-2 font-mono whitespace-nowrap text-[var(--ink-primary)]"
                                        title={dailyTitle}
                                      >
                                        {formatTokens(d.totalTokens)}{' '}
                                        <span className="text-xs text-[var(--ink-muted)]">
                                          ({formatTokens(d.inputTextTokens)}/
                                          {formatTokens(d.inputAudioTokens)}/
                                          {formatTokens(d.outputTokens)}/
                                          {formatTokens(d.thoughtTokens)})
                                        </span>
                                      </td>
                                      <td className="px-3 py-2 font-mono whitespace-nowrap text-[var(--ink-secondary)]">
                                        {formatUsd(d.estimatedUsd)} ≈{' '}
                                        {formatCnyEst(d.estimatedUsd)}
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </details>
          )}

          {formError && (
            <div className="border-l-2 border-[var(--status-danger)] bg-[var(--surface-inset)] pl-3.5 pr-3 py-2.5 rounded-r-[10px] text-[var(--status-danger)] text-xs font-medium">
              {formError}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={busy || syncStatus.syncing}
                onClick={() => void handleManualSync()}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] disabled:opacity-50 text-white font-medium text-sm transition"
              >
                <RefreshCw
                  className={`w-4 h-4 stroke-[1.75] shrink-0 ${busy || syncStatus.syncing ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>
                  {busy || syncStatus.syncing ? '正在同步...' : '立即同步（含录音漫游）'}
                </span>
              </button>

              <label className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-[10px] bg-[var(--surface-inset)] cursor-pointer font-medium text-xs text-[var(--ink-primary)]">
                <input
                  type="checkbox"
                  checked={session.includeByoc}
                  onChange={handleToggleIncludeByoc}
                />
                <span>同步自建长文 (BYOC)</span>
              </label>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] font-medium text-sm text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition"
            >
              <LogOut className="w-4 h-4 stroke-[1.75] shrink-0" aria-hidden="true" />
              <span>退出登录</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm leading-6">
            <div className="p-4 rounded-xl bg-[var(--surface-inset)] space-y-1.5">
              <div className="inline-flex items-center gap-1.5 font-semibold text-[var(--ink-primary)]">
                <Sparkles
                  className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0"
                  aria-hidden="true"
                />
                <span>免填 API Key 直享官方 AI</span>
              </div>
              <p className="text-sm leading-6 text-[var(--ink-secondary)]">
                直享官方 <code className="font-mono text-xs px-1.5 py-0.5 rounded-md bg-[var(--surface-card)] text-[var(--ink-primary)]">gemini-3-flash</code> 多模态 AI 矩阵（每日 15 次重度精批 + 80 次轻量解析）。
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[var(--surface-inset)] space-y-1.5">
              <div className="inline-flex items-center gap-1.5 font-semibold text-[var(--ink-primary)]">
                <Laptop
                  className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0"
                  aria-hidden="true"
                />
                <span>多端同步与口语录音漫游</span>
              </div>
              <p className="text-sm leading-6 text-[var(--ink-secondary)]">
                Mac / iPad / 手机无损同步词卡进度、专项记录与 250MB 口语真音频漫游。
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[var(--surface-inset)] space-y-1.5">
              <div className="inline-flex items-center gap-1.5 font-semibold text-[var(--ink-primary)]">
                <ShieldCheck
                  className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0"
                  aria-hidden="true"
                />
                <span>零手机/邮箱强制绑定</span>
              </div>
              <p className="text-sm leading-6 text-[var(--ink-secondary)]">
                用户名 + 密码 + 12 位恢复码即可开通，且不登录也 100% 本地离线免费可用。
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="inline-flex rounded-xl bg-[var(--surface-inset)] p-1 gap-1">
              {(
                [
                  { id: 'login', label: '登录' },
                  { id: 'register', label: '10 秒注册' },
                  { id: 'recover', label: '恢复码找回' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setAuthTab(tab.id);
                    setFormError(null);
                  }}
                  className={`min-h-[36px] px-3.5 py-1.5 rounded-[10px] font-medium text-xs transition ${
                    authTab === tab.id
                      ? 'bg-[var(--surface-card)] text-[var(--brand-text)] shadow-2xs'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {formError && (
              <div className="border-l-2 border-[var(--status-danger)] bg-[var(--surface-inset)] pl-3.5 pr-3 py-2.5 rounded-r-[10px] text-[var(--status-danger)] text-xs font-medium">
                {formError}
              </div>
            )}

            {authTab === 'login' && (
              <form
                noValidate
                onSubmit={(e) => void handleLoginSubmit(e)}
                className="grid grid-cols-1 sm:grid-cols-2 gap-3"
              >
                <label className="space-y-1">
                  <span className="text-xs font-medium text-[var(--ink-secondary)]">
                    用户名或邮箱
                  </span>
                  <input
                    type="email"
                    autoComplete="username"
                    autoCapitalize="none"
                    autoCorrect="off"
                    value={account}
                    onChange={(e) => setAccount(e.target.value)}
                    placeholder="例如 learner_alex"
                    className="w-full min-h-[40px] rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] px-3 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--brand-primary)]"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-medium text-[var(--ink-secondary)]">
                    密码
                  </span>
                  <input
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="输入密码"
                    className="w-full min-h-[40px] rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] px-3 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--brand-primary)]"
                  />
                </label>
                <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="text-xs text-[var(--ink-muted)]">
                    登录后自动将本机历史记录与云端双向无损合并
                  </span>
                  <button
                    type="submit"
                    disabled={busy}
                    className="min-h-[40px] px-5 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] disabled:opacity-50 text-white font-medium text-sm transition"
                  >
                    {busy ? '登录并合并中...' : '登录并开启官方 AI'}
                  </button>
                </div>
              </form>
            )}

            {authTab === 'register' && (
              <form
                noValidate
                onSubmit={(e) => void handleRegisterSubmit(e)}
                className="grid grid-cols-1 sm:grid-cols-2 gap-3"
              >
                <label className="space-y-1">
                  <span className="text-xs font-medium text-[var(--ink-secondary)]">
                    用户名或邮箱
                  </span>
                  <input
                    type="email"
                    autoComplete="username"
                    autoCapitalize="none"
                    autoCorrect="off"
                    value={account}
                    onChange={(e) => setAccount(e.target.value)}
                    placeholder="支持英文用户名或邮箱"
                    className="w-full min-h-[40px] rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] px-3 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--brand-primary)]"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-medium text-[var(--ink-secondary)]">
                    显示昵称（选填）
                  </span>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="例如 Alex"
                    className="w-full min-h-[40px] rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] px-3 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--brand-primary)]"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-medium text-[var(--ink-secondary)]">
                    设置密码（至少 8 位）
                  </span>
                  <input
                    type="password"
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="至少 8 位字符"
                    className="w-full min-h-[40px] rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] px-3 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--brand-primary)]"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-medium text-[var(--ink-secondary)]">
                    邀请码（选填）
                  </span>
                  <input
                    type="text"
                    value={inviteCode}
                    onChange={(e) => setInviteCode(e.target.value)}
                    placeholder="若站点未开启邀请制可留空"
                    className="w-full min-h-[40px] rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] px-3 py-2 text-sm font-mono text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--brand-primary)]"
                  />
                </label>
                <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="text-xs text-[var(--ink-muted)]">
                    注册成功后将生成 12 位一次性恢复码，请妥善保存用于找回密码
                  </span>
                  <button
                    type="submit"
                    disabled={busy}
                    className="min-h-[40px] px-5 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] disabled:opacity-50 text-white font-medium text-sm transition"
                  >
                    {busy ? '注册中...' : '注册并认领本机进度'}
                  </button>
                </div>
              </form>
            )}

            {authTab === 'recover' && (
              <form
                noValidate
                onSubmit={(e) => void handleRecoverSubmit(e)}
                className="grid grid-cols-1 sm:grid-cols-2 gap-3"
              >
                <label className="space-y-1">
                  <span className="text-xs font-medium text-[var(--ink-secondary)]">
                    用户名或邮箱
                  </span>
                  <input
                    type="email"
                    autoComplete="username"
                    autoCapitalize="none"
                    autoCorrect="off"
                    value={account}
                    onChange={(e) => setAccount(e.target.value)}
                    placeholder="注册时的用户名或邮箱"
                    className="w-full min-h-[40px] rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] px-3 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--brand-primary)]"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-medium text-[var(--ink-secondary)]">
                    12 位恢复码
                  </span>
                  <input
                    type="text"
                    value={recoveryCodeInput}
                    onChange={(e) => setRecoveryCodeInput(e.target.value)}
                    placeholder="XXXX-XXXX-XXXX"
                    className="w-full min-h-[40px] rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] px-3 py-2 text-sm font-mono uppercase text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--brand-primary)]"
                  />
                </label>
                <label className="sm:col-span-2 space-y-1">
                  <span className="text-xs font-medium text-[var(--ink-secondary)]">
                    新密码（至少 8 位）
                  </span>
                  <input
                    type="password"
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="设置新密码，重置后旧设备登录态将自动失效"
                    className="w-full min-h-[40px] rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] px-3 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--brand-primary)]"
                  />
                </label>
                <div className="sm:col-span-2 flex justify-end pt-1">
                  <button
                    type="submit"
                    disabled={busy}
                    className="min-h-[40px] px-5 py-2 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] disabled:opacity-50 text-white font-medium text-sm transition"
                  >
                    {busy ? '重置中...' : '使用恢复码重置密码'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      <div className="pt-2 border-t border-[var(--border-hairline)] text-xs text-[var(--ink-muted)]">
        未登录或断网时全部课程、词库、语法检查与学习记录依然 100% 本地离线免费可用。
      </div>
    </div>
  );
};
