import React, { useCallback, useEffect, useState } from 'react';
import { buildOrUpdateDailyPlan } from '../../engine/localPlannerL0';
import { playSuccessDing } from '../../engine/soundEffects';
import {
  CloudAuthError,
  fetchCloudMe,
  getCloudAuthSession,
  loginCloudAccount,
  logoutCloudAccount,
  recoverCloudPassword,
  registerCloudAccount,
  subscribeCloudAuth,
  updateCloudAuthSession,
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

function formatMb(bytes: number): string {
  return (Math.max(0, bytes) / (1024 * 1024)).toFixed(1);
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

  useEffect(() => {
    const unsubAuth = subscribeCloudAuth((next) => {
      setSession(next);
      if (!next) {
        setMeInfo(null);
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

  const refreshCloudMe = useCallback(async () => {
    if (!getCloudAuthSession()) return;
    try {
      const info = await fetchCloudMe();
      setMeInfo(info);
    } catch (err) {
      if (err instanceof CloudAuthError && err.status === 401) {
        onNotify('云账号登录状态已过期，请重新登录');
      }
      // Network/offline error: stay logged in locally without disturbing user
    }
  }, [onNotify]);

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
    setFormError(null);
    onNotify('已退出云账号，本机所有学习记录与录音已完整保留');
  };

  const audioUsedBytes = meInfo?.user.audioBytesUsed ?? session?.user.audioBytesUsed ?? 0;
  const audioQuotaBytes = meInfo?.audioBytesQuota ?? DEFAULT_AUDIO_QUOTA_BYTES;
  const audioPercent = Math.min(
    100,
    audioQuotaBytes > 0 ? Math.round((audioUsedBytes / audioQuotaBytes) * 100) : 0
  );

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
            </div>
          </div>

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
