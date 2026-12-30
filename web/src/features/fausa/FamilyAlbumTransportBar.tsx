import React from 'react';
import { Check, Pause, Play, Repeat, SkipBack, SkipForward } from 'lucide-react';
import { Tooltip } from '../../components/Tooltip';
import type { FausaAct, FausaEpisode, FausaSubtitleMode } from './types';

const SUBTITLE_MODES: Array<{ id: FausaSubtitleMode; label: string; tip: string }> = [
  { id: 'bilingual', label: '中英双语', tip: '同时显示英文原句与中文译文' },
  { id: 'en_only', label: '仅英文', tip: '隐藏中文译文，训练纯英文语境理解' },
  { id: 'cn_only', label: '看中说英', tip: '隐藏英文原句，看着中文尝试口语复述' },
  { id: 'blind', label: '隐藏字幕', tip: '模糊遮盖字幕（悬停或点击单句临时显形）' },
];

const PLAYBACK_RATES = [0.75, 0.9, 1.0, 1.25, 1.5];

export function formatFausaTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

interface FamilyAlbumTransportBarProps {
  episode: FausaEpisode;
  act: FausaAct;
  playing: boolean;
  currentTime: number;
  duration: number;
  activeLineIdx: number;
  loopSingleLine: boolean;
  autoFollow: boolean;
  isCompleted: boolean;
  subtitleMode: FausaSubtitleMode;
  playbackRate: number;
  audioError: string | null;
  offlineUncached?: boolean;
  onFallbackToArticles?: () => void;
  onToggleCompleted: () => void;
  onTogglePlayPause: () => void;
  onPrevLine: () => void;
  onNextLine: () => void;
  onSeekTime: (sec: number) => void;
  onToggleLoopLine: () => void;
  onToggleAutoFollow: () => void;
  onSubtitleModeChange: (mode: FausaSubtitleMode) => void;
  onPlaybackRateChange: (rate: number) => void;
}

export const FamilyAlbumTransportBar: React.FC<FamilyAlbumTransportBarProps> = ({
  episode,
  act,
  playing,
  currentTime,
  duration,
  activeLineIdx,
  loopSingleLine,
  autoFollow,
  isCompleted,
  subtitleMode,
  playbackRate,
  audioError,
  offlineUncached = false,
  onFallbackToArticles,
  onToggleCompleted,
  onTogglePlayPause,
  onPrevLine,
  onNextLine,
  onSeekTime,
  onToggleLoopLine,
  onToggleAutoFollow,
  onSubtitleModeChange,
  onPlaybackRateChange,
}) => {
  return (
    <div className="p-4 sm:p-5 border-b border-[var(--border-hairline)] bg-[var(--surface-inset)]/45 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="px-2 py-0.5 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-inset)] text-[var(--ink-primary)] font-mono font-medium tabular-nums">
            Ep {String(episode.id).padStart(2, '0')} · {act.label}
          </span>
          <span className="font-semibold text-[var(--ink-primary)]">
            {episode.title}（{episode.titleCn}）
          </span>
          <span className="text-[var(--ink-muted)] tabular-nums">· 共 {act.lines.length} 句对白</span>
        </div>

        <button
          type="button"
          onClick={onToggleCompleted}
          className={`px-3 py-1.5 rounded-[10px] text-xs font-medium inline-flex items-center gap-1.5 border transition ${
            isCompleted
              ? 'border-[var(--border-hairline)] bg-[var(--surface-inset)] text-[var(--status-success)]'
              : 'btn-editorial-secondary'
          }`}
        >
          <Check className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
          <span>{isCompleted ? '本幕已精听' : '标记已精听'}</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <Tooltip side="top" content="上一句">
          <button
            type="button"
            aria-label="上一句"
            title="上一句"
            onClick={onPrevLine}
            disabled={activeLineIdx <= 0}
            className="btn-editorial-secondary p-2 disabled:opacity-35"
          >
            <SkipBack className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
          </button>
        </Tooltip>

        <button
          type="button"
          onClick={onTogglePlayPause}
          className="btn-editorial-primary px-4 py-2 text-xs sm:text-sm inline-flex items-center gap-1.5"
        >
          {playing ? (
            <Pause className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
          ) : (
            <Play className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
          )}
          <span>{playing ? '暂停' : '播放本幕'}</span>
        </button>

        <Tooltip side="top" content="下一句">
          <button
            type="button"
            aria-label="下一句"
            title="下一句"
            onClick={onNextLine}
            disabled={activeLineIdx + 1 >= act.lines.length}
            className="btn-editorial-secondary p-2 disabled:opacity-35"
          >
            <SkipForward className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
          </button>
        </Tooltip>

        <div className="flex-1 min-w-[160px] flex items-center gap-2 text-xs font-mono tabular-nums text-[var(--ink-muted)]">
          <span>{formatFausaTime(currentTime)}</span>
          <input
            type="range"
            min={0}
            max={Math.max(1, duration)}
            step={0.1}
            aria-label="本幕播放进度"
            value={Math.min(currentTime, Math.max(1, duration))}
            onChange={(e) => onSeekTime(Number(e.target.value))}
            className="flex-1 accent-[var(--brand-primary)] cursor-pointer"
          />
          <span>{formatFausaTime(duration)}</span>
        </div>

        <Tooltip side="top" content="开启后自动在当前高亮台词区间反复循环，专练连读跟读">
          <button
            type="button"
            onClick={onToggleLoopLine}
            className={`px-3 py-1.5 rounded-[10px] border text-xs font-medium inline-flex items-center gap-1.5 transition ${
              loopSingleLine
                ? 'border-[var(--brand-text)] bg-[var(--brand-subtle)] text-[var(--brand-text)]'
                : 'btn-editorial-secondary'
            }`}
          >
            <Repeat className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
            <span>单句循环</span>
          </button>
        </Tooltip>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="inline-flex flex-wrap items-center gap-1 rounded-[10px] bg-[var(--surface-inset)] p-1">
          {SUBTITLE_MODES.map((m) => (
            <Tooltip key={m.id} side="bottom" content={m.tip}>
              <button
                type="button"
                onClick={() => onSubtitleModeChange(m.id)}
                className={`px-2.5 py-1 rounded-[8px] text-xs font-medium transition ${
                  subtitleMode === m.id
                    ? 'bg-[var(--surface-card)] text-[var(--ink-primary)] shadow-2xs'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {m.label}
              </button>
            </Tooltip>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {PLAYBACK_RATES.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => onPlaybackRateChange(r)}
              className={`px-2.5 py-1 rounded-[10px] font-mono text-xs font-medium tabular-nums transition ${
                Math.abs(playbackRate - r) < 0.01
                  ? 'bg-[var(--brand-primary)] text-[var(--brand-on-primary)]'
                  : 'bg-[var(--surface-card)] border border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {r}x
            </button>
          ))}
          <button
            type="button"
            onClick={onToggleAutoFollow}
            className={`ml-1 px-2.5 py-1 rounded-[10px] border text-xs font-medium transition ${
              autoFollow
                ? 'border-[var(--brand-text)] bg-[var(--brand-subtle)] text-[var(--brand-text)]'
                : 'border-[var(--border-hairline)] bg-[var(--surface-card)] text-[var(--ink-muted)] hover:text-[var(--ink-secondary)]'
            }`}
          >
            自动滚屏
          </button>
        </div>
      </div>

      {(offlineUncached || audioError) && (
        <div className="p-3.5 rounded-[10px] bg-[var(--surface-inset)] border border-[var(--status-danger)]/30 text-xs text-[var(--status-danger)] font-medium flex flex-wrap items-center justify-between gap-2">
          <span>
            {offlineUncached
              ? '当前处于离线状态且本幕音频尚未缓存到本机。'
              : audioError}
          </span>
          {offlineUncached && onFallbackToArticles && (
            <button
              type="button"
              data-fausa-offline-fallback="true"
              onClick={onFallbackToArticles}
              className="btn-editorial-primary px-3 py-1.5 text-xs shrink-0"
            >
              离线未缓存？一键切换内置专栏精读完成今日输入
            </button>
          )}
        </div>
      )}
    </div>
  );
};
