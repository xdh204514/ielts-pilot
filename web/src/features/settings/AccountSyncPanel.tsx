import React, { useCallback, useEffect, useState } from 'react';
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

  const [adminExpanded, setAdminExpanded] = useState(true);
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
      className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 shadow-2xs"
    >
      {recoveryCodeOnce && (
        <div
          data-recovery-code-card="true"
          className="rounded-2xl border-2 border-amber-500 bg-amber-50 dark:bg-amber-950/30 p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-extrabold text-amber-900 dark:text-amber-200 text-sm sm:text-base">
              🔑 请立即保存你的 12 位一次性恢复码
            </div>
            <button
              type="button"
              onClick={() => void handleCopyRecoveryCode()}
              className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs transition"
            >
              {recoveryCopied ? '✓ 已复制恢复码' : '📋 复制恢复码'}
            </button>
          </div>
          <div
            data-recovery-code-value="true"
            className="p-3 rounded-xl bg-white dark:bg-slate-950 border border-amber-400/60 font-mono text-lg sm:text-xl font-black tracking-widest text-center text-slate-900 dark:text-white select-all"
          >
            {recoveryCodeOnce}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-amber-800 dark:text-amber-300">
            <span className="font-semibold">
              此恢复码仅展示一次，忘记密码时唯一凭证，请务必妥善保存！
            </span>
            <button
              type="button"
              onClick={() => setRecoveryCodeOnce(null)}
              className="underline font-bold hover:text-amber-950 dark:hover:text-amber-100"
            >
              我已保存，关闭卡片
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-base sm:text-lg font-extrabold flex flex-wrap items-center gap-2">
            <span>☁️ 云同步账号与多端录音漫游</span>
            {session && (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                {busy || syncStatus.syncing ? '同步中...' : '云同步已开启'}
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Mac 与 iPad 登录同一账号即可自动无损合并学习记录、复习卡与口语录音，零邮件短信依赖
          </p>
        </div>
      </div>

      {session ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
              <div className="text-[11px] text-slate-500 font-semibold">当前账号</div>
              <div className="font-extrabold text-sm text-slate-900 dark:text-white truncate" title={`${session.user.displayName} (${session.user.account})`}>
                {session.user.displayName}
              </div>
              <div className="font-mono text-xs text-slate-500 truncate" title={session.user.account}>
                {session.user.account}
              </div>
              <div className="text-[11px] text-slate-500 pt-1">
                最近同步：
                {session.lastSyncedAt
                  ? new Date(session.lastSyncedAt).toLocaleString()
                  : '尚未同步'}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-500 font-semibold">R2 口语录音空间</span>
                  <span className="font-mono font-bold text-slate-700 dark:text-slate-200">
                    {formatMb(audioUsedBytes)} MB / {(audioQuotaBytes / (1024 * 1024)).toFixed(0)} MB
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-blue-600 rounded-full transition-all"
                    style={{ width: `${audioPercent}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-200/70 dark:border-slate-800">
                <span className="text-slate-500 font-semibold">今日 AI 配额</span>
                <span className="font-mono font-bold text-slate-700 dark:text-slate-200">
                  {meInfo?.aiQuota
                    ? `重度 ${meInfo.aiQuota.heavyUsed} / ${meInfo.aiQuota.heavyLimit} · 轻量 ${meInfo.aiQuota.lightUsed} / ${meInfo.aiQuota.lightLimit}`
                    : '重度 0 / 15 · 轻量 0 / 80'}
                </span>
              </div>

              <div
                data-personal-ai-usage="true"
                className="pt-1.5 border-t border-slate-200/70 dark:border-slate-800 space-y-1 text-[11px]"
              >
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <span className="text-slate-500 font-semibold">今日消耗</span>
                  <span className="font-mono font-bold text-slate-700 dark:text-slate-200">
                    {formatTokens(todayTokens)} Tokens · {formatUsd(todayUsd)} ≈ {formatCnyEst(todayUsd)}
                  </span>
                </div>
                {todayTokens > 0 && todayUsage && (
                  <div
                    data-personal-ai-usage-breakdown="true"
                    className="text-[10px] font-mono text-slate-500 dark:text-slate-400 flex flex-wrap justify-end gap-x-2"
                  >
                    {todayUsage.inputTextTokens > 0 && (
                      <span>文本输入 {formatTokens(todayUsage.inputTextTokens)}</span>
                    )}
                    {todayUsage.inputAudioTokens > 0 && (
                      <span>音频输入 {formatTokens(todayUsage.inputAudioTokens)}</span>
                    )}
                    {todayUsage.outputTokens + todayUsage.thoughtTokens > 0 && (
                      <span
                        title={`候选输出 ${formatTokens(todayUsage.outputTokens)} · 思考 ${formatTokens(todayUsage.thoughtTokens)}`}
                      >
                        输出+思考 {formatTokens(todayUsage.outputTokens + todayUsage.thoughtTokens)}
                      </span>
                    )}
                  </div>
                )}
                <div className="flex flex-wrap items-center justify-between gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                  <span>本月 / 累计（预估折算）</span>
                  <span className="font-mono">
                    本月 {formatTokens(monthTokens)} Tokens ({formatUsd(monthUsd)} ≈ {formatCnyEst(monthUsd)}) · 累计 {formatUsd(lifetimeUsd)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {meInfo?.isAdmin === true && (
            <div
              data-admin-ai-dashboard="true"
              className="rounded-xl border border-indigo-200/90 dark:border-indigo-900/70 bg-indigo-50/40 dark:bg-indigo-950/20 p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-xs sm:text-sm text-indigo-950 dark:text-indigo-200">
                    📊 全站 AI Token 与费用统计看板（管理员专属）
                  </span>
                  {adminUsage && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-indigo-100 text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-200">
                      {adminUsage.monthKey}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={adminLoading}
                    onClick={() => void refreshAdminUsage(adminUsage?.monthKey)}
                    className="px-2.5 py-1 rounded-lg border border-indigo-300 dark:border-indigo-800 bg-white dark:bg-slate-900 hover:bg-indigo-50 dark:hover:bg-slate-800 disabled:opacity-50 text-[11px] font-bold text-indigo-700 dark:text-indigo-300 transition"
                  >
                    {adminLoading ? '刷新中...' : '🔄 刷新'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdminExpanded((prev) => !prev)}
                    className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-[11px] font-bold text-slate-700 dark:text-slate-300 transition"
                  >
                    {adminExpanded ? '收起看板' : '展开看板'}
                  </button>
                </div>
              </div>

              {adminError && (
                <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold">
                  看板加载失败：{adminError}
                </div>
              )}

              {adminExpanded && adminUsage && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                    <div className="p-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 space-y-1">
                      <div className="text-[11px] text-slate-500 font-semibold">
                        本月总费用 / 熔断预算
                      </div>
                      <div className="font-mono font-extrabold text-sm text-slate-900 dark:text-white">
                        {formatUsd(adminUsage.summary.monthEstimatedUsd)} / ${adminUsage.monthlyBudgetUsd}
                      </div>
                      <div className="text-[11px] font-mono text-slate-500">
                        ≈ {formatCnyEst(adminUsage.summary.monthEstimatedUsd)}（按 {USD_TO_CNY_EST} 预估折算）
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-indigo-600 rounded-full transition-all"
                          style={{ width: `${adminBudgetPercent}%` }}
                        />
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 space-y-1">
                      <div className="text-[11px] text-slate-500 font-semibold">本月总 Tokens</div>
                      <div className="font-mono font-extrabold text-sm text-slate-900 dark:text-white">
                        {formatTokens(adminUsage.summary.monthTotalTokens)}
                      </div>
                      <div className="text-[10px] font-mono text-slate-500 leading-relaxed">
                        文本 {formatTokens(adminUsage.summary.monthInputTextTokens)} · 音频{' '}
                        {formatTokens(adminUsage.summary.monthInputAudioTokens)} · 输出{' '}
                        {formatTokens(adminUsage.summary.monthOutputTokens)} · 思考{' '}
                        {formatTokens(adminUsage.summary.monthThoughtTokens)}
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 space-y-1">
                      <div className="text-[11px] text-slate-500 font-semibold">
                        本月调用次数 & 活跃用户
                      </div>
                      <div className="font-mono font-extrabold text-sm text-slate-900 dark:text-white">
                        重度 {adminUsage.summary.monthHeavyCount} · 轻量 {adminUsage.summary.monthLightCount}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        本月活跃 {adminUsage.summary.activeAiUsersInMonth} 人 / 总注册{' '}
                        {adminUsage.summary.totalRegisteredUsers} 人
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 space-y-1">
                      <div className="text-[11px] text-slate-500 font-semibold">历史累计总花费</div>
                      <div className="font-mono font-extrabold text-sm text-slate-900 dark:text-white">
                        {formatUsd(adminUsage.summary.lifetimeEstimatedUsd)} ≈{' '}
                        {formatCnyEst(adminUsage.summary.lifetimeEstimatedUsd)}
                      </div>
                      <div className="text-[11px] font-mono text-slate-500">
                        累计 {formatTokens(adminUsage.summary.lifetimeTotalTokens)} Tokens
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 overflow-hidden">
                    <div className="px-3 py-2 border-b border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200">
                        🏆 用户消耗排行榜（共 {adminUsage.users.length} 人）
                      </span>
                      <button
                        type="button"
                        data-admin-toggle-daily="true"
                        onClick={() => setAdminShowDaily((prev) => !prev)}
                        className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                      >
                        {adminShowDaily
                          ? '收起按日明细'
                          : `查看按日明细（最近 ${adminUsage.recentDaily.length} 条）`}
                      </button>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 dark:bg-slate-900/70 text-[11px] text-slate-500">
                          <tr>
                            <th className="px-3 py-2 font-semibold">用户</th>
                            <th className="px-3 py-2 font-semibold">本月次数（重/轻）</th>
                            <th className="px-3 py-2 font-semibold">本月总 Tokens</th>
                            <th className="px-3 py-2 font-semibold">本月费用</th>
                            <th className="px-3 py-2 font-semibold">累计总费用</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                          {adminUsage.users.map((u) => {
                            const tokenTitle = `文本输入 ${formatTokens(u.monthInputTextTokens)} · 音频输入 ${formatTokens(u.monthInputAudioTokens)} · 输出 ${formatTokens(u.monthOutputTokens)} · 思考 ${formatTokens(u.monthThoughtTokens)}`;
                            return (
                              <tr key={u.userId} data-admin-user-row={u.account}>
                                <td className="px-3 py-2 max-w-[180px]">
                                  <div
                                    className="font-bold text-slate-900 dark:text-white truncate"
                                    title={`${u.displayName} (${u.account})`}
                                  >
                                    {u.displayName}
                                  </div>
                                  <div
                                    className="font-mono text-[11px] text-slate-500 truncate"
                                    title={u.account}
                                  >
                                    {u.account}
                                  </div>
                                </td>
                                <td className="px-3 py-2 font-mono whitespace-nowrap">
                                  {u.monthHeavyCount} / {u.monthLightCount}
                                </td>
                                <td className="px-3 py-2 font-mono" title={tokenTitle}>
                                  <div className="font-bold text-slate-800 dark:text-slate-200">
                                    {formatTokens(u.monthTotalTokens)}
                                  </div>
                                  {u.monthTotalTokens > 0 && (
                                    <div className="text-[10px] text-slate-500 whitespace-nowrap">
                                      文{formatTokens(u.monthInputTextTokens)} / 音
                                      {formatTokens(u.monthInputAudioTokens)} / 出
                                      {formatTokens(u.monthOutputTokens)} / 思
                                      {formatTokens(u.monthThoughtTokens)}
                                    </div>
                                  )}
                                </td>
                                <td className="px-3 py-2 font-mono whitespace-nowrap">
                                  <span className="font-bold text-slate-900 dark:text-white">
                                    {formatUsd(u.monthEstimatedUsd)}
                                  </span>{' '}
                                  <span className="text-[11px] text-slate-500">
                                    ≈ {formatCnyEst(u.monthEstimatedUsd)}
                                  </span>
                                </td>
                                <td className="px-3 py-2 font-mono whitespace-nowrap text-slate-600 dark:text-slate-300">
                                  {formatUsd(u.lifetimeEstimatedUsd)}（{formatTokens(u.lifetimeTotalTokens)}）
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
                      className="rounded-xl bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 overflow-hidden"
                    >
                      <div className="px-3 py-2 border-b border-slate-200/80 dark:border-slate-800 text-xs font-extrabold text-slate-800 dark:text-slate-200">
                        📅 按日明细（最近 {adminUsage.recentDaily.length} 条）
                      </div>
                      {adminUsage.recentDaily.length === 0 ? (
                        <div className="p-3 text-xs text-slate-500">暂无按日 AI 调用记录</div>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs">
                            <thead className="bg-slate-50 dark:bg-slate-900/70 text-[11px] text-slate-500">
                              <tr>
                                <th className="px-3 py-2 font-semibold">学习日</th>
                                <th className="px-3 py-2 font-semibold">用户</th>
                                <th className="px-3 py-2 font-semibold">次数（重/轻）</th>
                                <th className="px-3 py-2 font-semibold">总 Tokens（文/音/出/思）</th>
                                <th className="px-3 py-2 font-semibold">当日费用</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                              {adminUsage.recentDaily.map((d) => {
                                const dailyTitle = `文本输入 ${formatTokens(d.inputTextTokens)} · 音频输入 ${formatTokens(d.inputAudioTokens)} · 输出 ${formatTokens(d.outputTokens)} · 思考 ${formatTokens(d.thoughtTokens)}`;
                                return (
                                  <tr key={`${d.dayKey}:${d.userId}`}>
                                    <td className="px-3 py-2 font-mono whitespace-nowrap">
                                      {d.dayKey}
                                    </td>
                                    <td className="px-3 py-2 max-w-[160px]">
                                      <div
                                        className="font-bold text-slate-900 dark:text-white truncate"
                                        title={`${d.displayName} (${d.account})`}
                                      >
                                        {d.displayName}
                                      </div>
                                      <div
                                        className="font-mono text-[11px] text-slate-500 truncate"
                                        title={d.account}
                                      >
                                        {d.account}
                                      </div>
                                    </td>
                                    <td className="px-3 py-2 font-mono whitespace-nowrap">
                                      {d.heavyCount} / {d.lightCount}
                                    </td>
                                    <td className="px-3 py-2 font-mono whitespace-nowrap" title={dailyTitle}>
                                      {formatTokens(d.totalTokens)}{' '}
                                      <span className="text-[10px] text-slate-500">
                                        ({formatTokens(d.inputTextTokens)}/{formatTokens(d.inputAudioTokens)}/{formatTokens(d.outputTokens)}/{formatTokens(d.thoughtTokens)})
                                      </span>
                                    </td>
                                    <td className="px-3 py-2 font-mono whitespace-nowrap">
                                      {formatUsd(d.estimatedUsd)} ≈ {formatCnyEst(d.estimatedUsd)}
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
          )}

          {formError && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold">
              {formError}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={busy || syncStatus.syncing}
                onClick={() => void handleManualSync()}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold transition"
              >
                {busy || syncStatus.syncing ? '🔄 正在同步...' : '🔄 立即同步（含录音漫游）'}
              </button>

              <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 cursor-pointer font-semibold text-xs">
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
              className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold text-slate-600 dark:text-slate-300"
            >
              退出登录
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-950 p-1 border border-slate-200 dark:border-slate-800">
            {(
              [
                { id: 'login', label: '登录' },
                { id: 'register', label: '注册账号' },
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
                className={`px-3.5 py-1.5 rounded-lg font-bold text-xs transition ${
                  authTab === tab.id
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {formError && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold">
              {formError}
            </div>
          )}

          {authTab === 'login' && (
            <form noValidate onSubmit={(e) => void handleLoginSubmit(e)} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300">用户名或邮箱</span>
                <input
                  type="email"
                  autoComplete="username"
                  autoCapitalize="none"
                  autoCorrect="off"
                  value={account}
                  onChange={(e) => setAccount(e.target.value)}
                  placeholder="例如 learner@example.com"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300">密码</span>
                <input
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="输入密码"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </label>
              <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="text-[11px] text-slate-500">
                  登录后将自动把本机历史记录与云端双向无损合并
                </span>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold transition"
                >
                  {busy ? '登录并合并中...' : '登录并同步'}
                </button>
              </div>
            </form>
          )}

          {authTab === 'register' && (
            <form noValidate onSubmit={(e) => void handleRegisterSubmit(e)} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300">用户名或邮箱</span>
                <input
                  type="email"
                  autoComplete="username"
                  autoCapitalize="none"
                  autoCorrect="off"
                  value={account}
                  onChange={(e) => setAccount(e.target.value)}
                  placeholder="支持英文用户名或邮箱"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300">显示昵称（选填）</span>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="例如 Alex"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300">设置密码（至少 8 位）</span>
                <input
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="至少 8 位字符"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300">邀请码（选填）</span>
                <input
                  type="text"
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value)}
                  placeholder="若站点未开启邀请制可留空"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm font-mono"
                />
              </label>
              <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="text-[11px] text-slate-500">
                  注册成功后会生成 12 位一次性恢复码，请妥善保存用于找回密码
                </span>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold transition"
                >
                  {busy ? '注册中...' : '注册并认领本机进度'}
                </button>
              </div>
            </form>
          )}

          {authTab === 'recover' && (
            <form noValidate onSubmit={(e) => void handleRecoverSubmit(e)} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300">用户名或邮箱</span>
                <input
                  type="email"
                  autoComplete="username"
                  autoCapitalize="none"
                  autoCorrect="off"
                  value={account}
                  onChange={(e) => setAccount(e.target.value)}
                  placeholder="注册时的用户名或邮箱"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300">12 位恢复码</span>
                <input
                  type="text"
                  value={recoveryCodeInput}
                  onChange={(e) => setRecoveryCodeInput(e.target.value)}
                  placeholder="XXXX-XXXX-XXXX"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm font-mono uppercase"
                />
              </label>
              <label className="sm:col-span-2 space-y-1">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300">新密码（至少 8 位）</span>
                <input
                  type="password"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="设置新密码，重置后旧设备登录态将自动失效"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </label>
              <div className="sm:col-span-2 flex justify-end pt-1">
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white font-bold transition"
                >
                  {busy ? '重置中...' : '使用恢复码重置密码'}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500">
        未登录或断网时全部学习记录依然 100% 本地离线可用。
      </div>
    </div>
  );
};
