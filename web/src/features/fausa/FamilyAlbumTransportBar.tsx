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
    <div className="p-4 sm:p-5 border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="px-2 py-0.5 rounded-md bg-indigo-600 text-white font-mono font-bold">
            Ep {String(episode.id).padStart(2, '0')} · {act.label}
          </span>
          <span className="font-bold text-slate-800 dark:text-slate-100">
            {episode.title}（{episode.titleCn}）
          </span>
          <span className="text-slate-400">· 共 {act.lines.length} 句对白</span>
        </div>

        <button
          type="button"
          onClick={onToggleCompleted}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border transition ${
            isCompleted
              ? 'border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-emerald-500'
          }`}
        >
          <Check className="w-3.5 h-3.5" />
          <span>{isCompleted ? '本幕已精听' : '标记已精听'}</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <Tooltip side="top" content="上一句">
          <button
            type="button"
            onClick={onPrevLine}
            disabled={activeLineIdx <= 0}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 disabled:opacity-35"
          >
            <SkipBack className="w-4 h-4" />
          </button>
        </Tooltip>

        <button
          type="button"
          onClick={onTogglePlayPause}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold shadow-2xs inline-flex items-center gap-1.5 transition"
        >
          {playing ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
          <span>{playing ? '暂停' : '播放本幕'}</span>
        </button>

        <Tooltip side="top" content="下一句">
          <button
            type="button"
            onClick={onNextLine}
            disabled={activeLineIdx + 1 >= act.lines.length}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 disabled:opacity-35"
          >
            <SkipForward className="w-4 h-4" />
          </button>
        </Tooltip>

        <div className="flex-1 min-w-[160px] flex items-center gap-2 text-xs font-mono text-slate-500">
          <span>{formatFausaTime(currentTime)}</span>
          <input
            type="range"
            min={0}
            max={Math.max(1, duration)}
            step={0.1}
            value={Math.min(currentTime, Math.max(1, duration))}
            onChange={(e) => onSeekTime(Number(e.target.value))}
            className="flex-1 accent-indigo-600 cursor-pointer"
          />
          <span>{formatFausaTime(duration)}</span>
        </div>

        <Tooltip side="top" content="开启后自动在当前高亮台词区间反复循环，专练连读跟读">
          <button
            type="button"
            onClick={onToggleLoopLine}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1 transition ${
              loopSingleLine
                ? 'border-amber-500 bg-amber-500/15 text-amber-700 dark:text-amber-300'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
            }`}
          >
            <Repeat className="w-3.5 h-3.5" />
            <span>单句循环</span>
          </button>
        </Tooltip>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-1">
          {SUBTITLE_MODES.map((m) => (
            <Tooltip key={m.id} side="bottom" content={m.tip}>
              <button
                type="button"
                onClick={() => onSubtitleModeChange(m.id)}
                className={`px-2.5 py-1 rounded-lg font-semibold transition ${
                  subtitleMode === m.id
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold'
                    : 'bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-300'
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
              className={`px-2 py-1 rounded-lg font-mono font-bold transition ${
                Math.abs(playbackRate - r) < 0.01
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-slate-500'
              }`}
            >
              {r}x
            </button>
          ))}
          <button
            type="button"
            onClick={onToggleAutoFollow}
            className={`ml-1 px-2.5 py-1 rounded-lg border font-semibold ${
              autoFollow
                ? 'border-indigo-500/40 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300'
                : 'border-slate-200 dark:border-slate-800 text-slate-400'
            }`}
          >
            自动滚屏
          </button>
        </div>
      </div>

      {(offlineUncached || audioError) && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs text-rose-700 dark:text-rose-300 font-semibold flex flex-wrap items-center justify-between gap-2">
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
              className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold transition shrink-0"
            >
              离线未缓存？一键切换内置专栏精读完成今日输入
            </button>
          )}
        </div>
      )}
    </div>
  );
};
