import React from 'react';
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
      this.setState({ exportStatus: `✅ 已导出备份文件 ${res.filename}` });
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
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex items-center justify-center p-6">
        <div
          className={`max-w-lg w-full rounded-3xl border bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-xl space-y-4 text-xs ${
            this.state.isChunkError ? 'border-blue-500/35' : 'border-rose-500/35'
          }`}
        >
          <div className="space-y-1">
            <div
              className={`text-base sm:text-lg font-extrabold ${
                this.state.isChunkError
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {this.state.isChunkError
                ? '✨ 检测到应用已更新或网络中断'
                : '⚠️ 页面渲染遇到意外错误'}
            </div>
            <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
              {this.state.isChunkError
                ? '旧版页面缓存的模块文件已失效（通常发生在刚发布新版本或离线切换页面时）。你的本地学习记录与词库完全安全，点击刷新即可加载最新版本。'
                : '你的全部学习记录、FSRS 记忆卡片与口语录音均安全保存在本地 IndexedDB 数据库中，不会丢失。你可以先导出备份，再尝试重新加载。'}
            </p>
          </div>

          <pre className="p-3.5 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-mono text-[11px] text-rose-700 dark:text-rose-300 whitespace-pre-wrap break-words max-h-40 overflow-y-auto">
            {this.state.errorMessage}
          </pre>

          {this.state.exportStatus && (
            <div className="p-3 rounded-xl bg-blue-600/10 border border-blue-500/25 font-semibold text-blue-700 dark:text-blue-300">
              {this.state.exportStatus}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold"
            >
              🔄 {this.state.isChunkError ? '刷新加载最新版本' : '重新加载'}
            </button>
            <button
              type="button"
              onClick={() => void this.handleEmergencyExport()}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold"
            >
              💾 导出备份
            </button>
            <button
              type="button"
              onClick={this.handleClearSwCache}
              className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-bold"
            >
              🧹 清除缓存（高级）
            </button>
          </div>
        </div>
      </div>
    );
  }
}
