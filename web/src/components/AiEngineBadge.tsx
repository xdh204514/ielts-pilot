import React from 'react';
import { Sparkles } from 'lucide-react';
import {
  useAiCapabilityStatus,
  type AiCapabilityStatusSnapshot,
} from '../hooks/useAiCapabilityStatus';

export interface AiEngineBadgeProps {
  status?: AiCapabilityStatusSnapshot;
  onClickUnlock?: () => void;
  compact?: boolean;
  multimodalHint?: boolean;
  className?: string;
}

export const AiEngineBadge: React.FC<AiEngineBadgeProps> = ({
  status,
  onClickUnlock,
  compact = false,
  multimodalHint = false,
  className = '',
}) => {
  const liveStatus = useAiCapabilityStatus();
  const s = status ?? liveStatus;
  const actionable = !s.hasLiveAi && typeof onClickUnlock === 'function';
  const engine = s.effectiveEngine;

  let label = s.badgeLabel;
  let fullTitle = s.badgeLabel;

  if (engine === 'cloud_official') {
    label = compact ? '官方 AI' : multimodalHint ? '官方多模态 · gemini-3-flash' : s.badgeLabel;
    fullTitle = '官方云端 AI（gemini-3-flash 多模态）已就绪';
  } else if (engine === 'byok_unlocked') {
    if (multimodalHint) {
      label = s.isCloudLoggedIn
        ? compact ? '个人模型 · 多模态' : '个人模型 · 官方多模态可用'
        : compact ? '个人模型' : `${s.badgeLabel} · 登录享原声 AI`;
      fullTitle = s.isCloudLoggedIn
        ? `${s.badgeLabel}（口语录音可使用官方多模态）`
        : `${s.badgeLabel}（登录云账号可免 Key 解锁原声诊断）`;
    } else {
      label = compact ? '个人模型' : s.badgeLabel;
    }
  } else if (engine === 'byok_locked') {
    label = actionable ? (compact ? '解锁 AI' : '解锁 AI 引擎') : compact ? '密钥待解锁' : s.badgeLabel;
    fullTitle = '个人密钥待解锁，或登录云账号免 Key 使用官方 AI';
  } else {
    label = actionable
      ? compact ? '免 Key 享 AI' : '登录免 Key 享官方 AI'
      : compact ? '离线引擎' : s.badgeLabel;
    fullTitle = '当前为本地离线引擎，登录免费云账号免 Key 享官方 AI';
  }

  const cls = `inline-flex items-center gap-1.5 max-w-full rounded-md border border-[var(--border-hairline)] px-2.5 py-0.5 text-xs font-medium leading-5 bg-[var(--surface-inset)] text-[var(--ai-accent)] transition-colors ${
    actionable
      ? 'hover:border-[var(--border-strong)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2'
      : ''
  } ${className}`.trim();

  const inner = (
    <>
      <Sparkles className="w-3.5 h-3.5 stroke-[1.75] shrink-0 text-[var(--ai-accent)]" aria-hidden="true" />
      <span className="truncate" title={fullTitle}>
        {label}
      </span>
    </>
  );

  return actionable ? (
    <button
      type="button"
      data-ai-engine-badge={engine}
      onClick={onClickUnlock}
      title={fullTitle}
      className={cls}
    >
      {inner}
    </button>
  ) : (
    <span data-ai-engine-badge={engine} title={fullTitle} className={cls}>
      {inner}
    </span>
  );
};

export default AiEngineBadge;
