import React from 'react';
import { AlertTriangle, Check, Download, RefreshCw, Sparkles, Trash2 } from 'lucide-react';
import { isChunkLoadError, tryRecoverFromStaleChunk } from '../app/lazyWithRetry';
import { exportFullBackupFileBlob } from '../db/db';

interface ErrorBoundaryState {
  hasError: boolean;
  isChunkError: boolean;
  errorMessage: string;
  exportStatus: string | null;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = {
      hasError: false,
      isChunkError: false,
      errorMessage: '',
      exportStatus: null,
    };
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return {
      hasError: true,
      isChunkError: isChunkLoadError(error),
      errorMessage: error instanceof Error ? `${error.name}: ${error.message}` : String(error),
      exportStatus: null,
    };
  }

  componentDidCatch(error: unknown) {
    if (isChunkLoadError(error)) {
      tryRecoverFromStaleChunk();
    }
  }

  handleEmergencyExport = async () => {
    try {
      this.setState({ exportStatus: '正在从本地数据库打包备份...' });
      const res = await exportFullBackupFileBlob();
      const url = URL.createObjectURL(res.blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = res.filename;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      this.setState({ exportStatus: `已导出备份文件 ${res.filename}` });
    } catch (err) {
      this.setState({
        exportStatus: `导出失败：${err instanceof Error ? err.message : String(err)}`,
      });
    }
  };

  handleClearSwCache = () => {
    const win = window as unknown as { __healIeltsSw?: (force: boolean) => void };
    if (typeof win.__healIeltsSw === 'function') {
      win.__healIeltsSw(true);
    } else {
      window.location.reload();
    }
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-screen bg-[var(--surface-canvas)] text-[var(--ink-primary)] flex items-center justify-center p-6">
        <div className="surface-card max-w-lg w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-card)] p-6 sm:p-8 shadow-[var(--shadow-card)] space-y-5 text-xs">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-base sm:text-lg font-semibold text-[var(--ink-primary)]">
              {this.state.isChunkError ? (
                <Sparkles className="w-5 h-5 stroke-[1.75] text-[var(--brand-text)] shrink-0" aria-hidden="true" />
              ) : (
                <AlertTriangle className="w-5 h-5 stroke-[1.75] text-[var(--status-danger)] shrink-0" aria-hidden="true" />
              )}
              <span>
                {this.state.isChunkError
                  ? '检测到应用已更新或网络中断'
                  : '页面渲染遇到意外错误'}
              </span>
            </div>
            <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
              {this.state.isChunkError
                ? '旧版页面缓存的模块文件已失效（通常发生在刚发布新版本或离线切换页面时）。你的本地学习记录与词库完全安全，点击刷新即可加载最新版本。'
                : '你的全部学习记录、FSRS 记忆卡片与口语录音均安全保存在本地 IndexedDB 数据库中，不会丢失。你可以先导出备份，再尝试重新加载。'}
            </p>
          </div>

          <pre className="p-3.5 rounded-[10px] bg-[var(--surface-inset)] font-mono text-xs text-[var(--status-danger)] whitespace-pre-wrap break-words max-h-40 overflow-y-auto">
            {this.state.errorMessage}
          </pre>

          {this.state.exportStatus && (
            <div className="border-l-2 border-[var(--brand-primary)] pl-3 py-1 flex items-center gap-1.5 text-xs font-medium text-[var(--ink-primary)]">
              {this.state.exportStatus.startsWith('已导出') && (
                <Check className="w-3.5 h-3.5 stroke-[1.75] text-[var(--status-success)] shrink-0" aria-hidden="true" />
              )}
              <span>{this.state.exportStatus}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-sm font-medium transition"
            >
              <RefreshCw className="w-4 h-4 stroke-[1.75] shrink-0" aria-hidden="true" />
              <span>{this.state.isChunkError ? '刷新加载最新版本' : '重新加载'}</span>
            </button>
            <button
              type="button"
              onClick={() => void this.handleEmergencyExport()}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-[10px] border border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] text-[var(--ink-primary)] text-sm font-medium transition"
            >
              <Download className="w-4 h-4 stroke-[1.75] shrink-0" aria-hidden="true" />
              <span>导出备份</span>
            </button>
            <button
              type="button"
              onClick={this.handleClearSwCache}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2.5 rounded-[10px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-inset)] text-sm font-medium transition"
            >
              <Trash2 className="w-4 h-4 stroke-[1.75] shrink-0" aria-hidden="true" />
              <span>清除缓存（高级）</span>
            </button>
          </div>
        </div>
      </div>
    );
  }
}
