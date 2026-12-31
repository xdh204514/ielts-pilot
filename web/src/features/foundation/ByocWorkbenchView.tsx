import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  Check,
  ClipboardPaste,
  FileText,
  FolderOpen,
  Headphones,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import { db, nextMonotonicTimestamp } from '../../db/db';
import { stopAllAudio } from '../../engine/audioEngine';
import { parseSubtitleCues } from '../../engine/byocEngine';
import { playSuccessDing } from '../../engine/soundEffects';
import type { ByocDocumentRecord, ImmersionCue } from '../../types/v8';
import { ByocCorpusPanels, type ByocCorpusAnalysis } from './ByocCorpusPanels';

const SAMPLE_ARTICLE = `Although remote collaboration tools have dramatically accelerated software delivery, many engineering teams report that unstructured asynchronous discussions still obscure accountability. Consequently, high-performing organizations establish explicit decision logs that separate empirical observations from tentative hypotheses. When new contributors inspect these concise records, they reconstruct the rationale behind architectural trade-offs without interrupting senior maintainers.`;

const SAMPLE_SUBTITLE = `WEBVTT

1
00:00:01.000 --> 00:00:04.800
Urban planners increasingly argue that walkable neighbourhoods improve public health.

2
00:00:05.100 --> 00:00:09.600
However, retrofitting car-dependent suburbs requires substantial municipal investment and long-term political commitment.`;

export interface ByocWorkbenchViewProps {
  onNotify: (msg: string) => void;
}

function deriveDefaultDocTitle(rawText: string): string {
  const firstLine = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .find((l) => l.length > 0 && !/^WEBVTT$/i.test(l) && !/^\d+$/.test(l) && !l.includes('-->'));
  if (!firstLine) return `个人导入语料 ${new Date().toISOString().slice(0, 10)}`;
  return firstLine.length > 48 ? `${firstLine.slice(0, 48)}...` : firstLine;
}

/**
 * V9 Free-Import BYOC Workbench (`ImmersionStudioView` Tab 3):
 * - Split cleanly out of `ByocStudioView.tsx`.
 * - Persists user-imported documents into `db.byocDocuments` (`ByocDocumentRecord`).
 * - Retains pure-memory local audio + `.vtt/.srt` subtitle mount and OOV no-definition FSRS guard.
 */
export const ByocWorkbenchView: React.FC<ByocWorkbenchViewProps> = ({ onNotify }) => {
  const [activeDocId, setActiveDocId] = useState<string | null>(null);
  const [pendingDeleteDocId, setPendingDeleteDocId] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [docTitle, setDocTitle] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [rawText, setRawText] = useState('');
  const [chunkIndex, setChunkIndex] = useState(0);
  const [analysisMeta, setAnalysisMeta] = useState<{
    totalChunks: number;
    wasSubtitleCleaned: boolean;
  }>({ totalChunks: 1, wasSubtitleCleaned: false });

  const localAudioUrlRef = useRef<string | null>(null);
  const [localAudioUrl, setLocalAudioUrl] = useState<string | null>(null);
  const [localAudioName, setLocalAudioName] = useState<string>('');
  const [localSubtitleName, setLocalSubtitleName] = useState<string>('');
  const [localCues, setLocalCues] = useState<ImmersionCue[]>([]);

  const savedDocs =
    useLiveQuery(() => db.byocDocuments.orderBy('updatedAt').reverse().toArray(), []) ?? [];

  const revokeLocalAudioUrl = () => {
    if (localAudioUrlRef.current) {
      try {
        URL.revokeObjectURL(localAudioUrlRef.current);
      } catch {
        // Ignore revoke errors
      }
      localAudioUrlRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      revokeLocalAudioUrl();
      stopAllAudio();
    };
  }, []);

  useEffect(() => {
    setChunkIndex(0);
  }, [rawText]);

  const parsedPastedCues = useMemo(() => {
    if (localCues.length > 0 || !localAudioUrl) return [];
    return parseSubtitleCues(rawText);
  }, [localAudioUrl, localCues.length, rawText]);

  const activeCues: readonly ImmersionCue[] = useMemo(() => {
    if (localCues.length > 0) return localCues;
    return parsedPastedCues;
  }, [localCues, parsedPastedCues]);

  const activeSourceLabel = docTitle.trim()
    ? `个人语料 · ${docTitle.trim()}`
    : localAudioName
      ? `本地语料 · ${localAudioName}`
      : '导入的文章';

  const handleSelectLocalAudio = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    stopAllAudio();
    revokeLocalAudioUrl();
    const nextUrl = URL.createObjectURL(file);
    localAudioUrlRef.current = nextUrl;
    setLocalAudioUrl(nextUrl);
    setLocalAudioName(file.name);
    onNotify(`已载入本地音频「${file.name}」（纯内存播放，不占用本地数据库空间）`);
  };

  const handleSelectLocalSubtitle = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const content = await file.text();
      const cues = parseSubtitleCues(content);
      setLocalSubtitleName(file.name);
      setLocalCues(cues);
      if (cues.length > 0) {
        setRawText(cues.map((c) => c.text).join('\n'));
        onNotify(`已解析字幕「${file.name}」共 ${cues.length} 句时间轴，点击任意句可跳播！`);
      } else {
        setRawText(content);
        onNotify(`未检测到标准 VTT/SRT 时间轴，已按纯文本载入「${file.name}」。`);
      }
    } catch {
      onNotify('读取字幕文件失败，请确认文件为 UTF-8 编码的 .vtt 或 .srt。');
    }
  };

  const handleIngestDroppedFile = async (file: File) => {
    if (!/\.(txt|md|srt|vtt)$/i.test(file.name) && !file.type.startsWith('text/')) {
      onNotify('仅支持拖入 .txt / .md / .srt / .vtt 文本或字幕文件。');
      return;
    }
    try {
      const content = await file.text();
      if (/\.(srt|vtt)$/i.test(file.name)) {
        const cues = parseSubtitleCues(content);
        setLocalSubtitleName(file.name);
        setLocalCues(cues);
        setRawText(cues.length > 0 ? cues.map((c) => c.text).join('\n') : content);
      } else {
        setRawText(content);
      }
      if (!docTitle.trim()) {
        setDocTitle(file.name.replace(/\.(txt|md|srt|vtt)$/i, ''));
      }
      onNotify(`已拖入载入「${file.name}」`);
    } catch {
      onNotify('读取拖入文件失败，请确认 UTF-8 编码。');
    }
  };

  const handleClearLocalMedia = () => {
    stopAllAudio();
    revokeLocalAudioUrl();
    setLocalAudioUrl(null);
    setLocalAudioName('');
    setLocalSubtitleName('');
    setLocalCues([]);
  };

  const handleSaveDocument = async () => {
    const trimmedText = rawText.trim();
    if (!trimmedText) {
      onNotify('请先粘贴或输入英文文本后再保存文档。');
      return;
    }
    const now = Date.now();
    const existing = activeDocId ? await db.byocDocuments.get(activeDocId) : undefined;
    const resolvedDocId =
      activeDocId || `byoc_${now}_${Math.random().toString(36).slice(2, 7)}`;
    const resolvedTitle = docTitle.trim() || deriveDefaultDocTitle(trimmedText);
    const rec: ByocDocumentRecord = {
      docId: resolvedDocId,
      title: resolvedTitle,
      rawText: trimmedText,
      ...(sourceUrl.trim() ? { sourceUrl: sourceUrl.trim() } : {}),
      createdAt: existing?.createdAt ?? now,
      updatedAt: nextMonotonicTimestamp(existing?.updatedAt, now),
    };
    await db.byocDocuments.put(rec);
    setActiveDocId(resolvedDocId);
    setDocTitle(resolvedTitle);
    playSuccessDing();
    onNotify(
      existing
        ? `已更新本地语料文档「${resolvedTitle}」`
        : `已保存「${resolvedTitle}」到本地语料库（随备份自动同步）`
    );
  };

  const handleLoadDocument = (doc: ByocDocumentRecord) => {
    setActiveDocId(doc.docId);
    setDocTitle(doc.title);
    setSourceUrl(doc.sourceUrl || '');
    setRawText(doc.rawText);
    onNotify(`已载入文档「${doc.title}」`);
  };

  const handleDeleteDocument = async (doc: ByocDocumentRecord) => {
    await db.byocDocuments.delete(doc.docId);
    if (activeDocId === doc.docId) {
      setActiveDocId(null);
      setDocTitle('');
      setSourceUrl('');
    }
    onNotify(`已删除本地文档「${doc.title}」`);
  };

  const handleNewBlankDocument = () => {
    setActiveDocId(null);
    setDocTitle('');
    setSourceUrl('');
    setRawText('');
    handleClearLocalMedia();
  };

  const handleAnalysisReady = (res: ByocCorpusAnalysis) => {
    setAnalysisMeta((prev) =>
      prev.totalChunks === res.totalChunks &&
      prev.wasSubtitleCleaned === res.wasSubtitleCleaned
        ? prev
        : { totalChunks: res.totalChunks, wasSubtitleCleaned: res.wasSubtitleCleaned }
    );
  };

  return (
    <div
      data-lookup-source={activeSourceLabel}
      data-byoc-studio="true"
      data-byoc-workbench="true"
      className="space-y-4"
    >
      {/* Saved BYOC Documents Shelf (`db.byocDocuments`) */}
      {savedDocs.length > 0 && (
        <div
          data-byoc-saved-docs="true"
          className="surface-card rounded-2xl p-5 space-y-3 text-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold flex items-center gap-2 text-[var(--ink-primary)] tabular-nums">
              <FolderOpen className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)]" aria-hidden="true" />
              <span>我的本地精读文档库（{savedDocs.length} 篇）</span>
            </h3>
            <button
              type="button"
              data-byoc-new-doc="true"
              onClick={handleNewBlankDocument}
              className="btn-editorial-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>新建空白导入</span>
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {savedDocs.map((doc) => {
              const active = doc.docId === activeDocId;
              return (
                <div
                  key={doc.docId}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] border transition ${
                    active
                      ? 'border-[var(--brand-text)] bg-[var(--brand-subtle)] text-[var(--brand-text)]'
                      : 'border-[var(--border-hairline)] bg-[var(--surface-inset)] text-[var(--ink-primary)]'
                  }`}
                >
                  <button
                    type="button"
                    data-byoc-load-doc={doc.docId}
                    onClick={() => handleLoadDocument(doc)}
                    className="font-medium inline-flex items-center gap-1.5 max-w-[220px] text-left hover:text-[var(--brand-text)]"
                    title={doc.title}
                  >
                    <FileText className="w-3.5 h-3.5 stroke-[1.75] shrink-0 opacity-75" aria-hidden="true" />
                    <span className="truncate" title={doc.title}>
                      {doc.title}
                    </span>
                  </button>
                  {pendingDeleteDocId === doc.docId ? (
                    <span className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        data-byoc-confirm-delete-doc={doc.docId}
                        onClick={() => {
                          setPendingDeleteDocId(null);
                          void handleDeleteDocument(doc);
                        }}
                        className="min-h-[36px] px-2.5 rounded-[8px] bg-[var(--status-danger)] text-white text-xs font-medium transition-colors"
                      >
                        确认删除
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDeleteDocId(null)}
                        className="min-h-[36px] px-2 rounded-[8px] bg-[var(--surface-card)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] text-xs font-medium transition-colors"
                      >
                        取消
                      </button>
                    </span>
                  ) : (
                    <button
                      type="button"
                      data-byoc-delete-doc={doc.docId}
                      aria-label={`删除文档 ${doc.title}`}
                      title={`删除文档 ${doc.title}`}
                      onClick={() => setPendingDeleteDocId(doc.docId)}
                      className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-[8px] text-[var(--ink-muted)] hover:text-[var(--status-danger)] hover:bg-[var(--surface-card)] transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Single-Layer De-Boxed Paste & Persist Workbench Card */}
      <div
        data-byoc-dropzone="true"
        onDragOver={(e) => {
          e.preventDefault();
          if (!isDragOver) setIsDragOver(true);
        }}
        onDragLeave={(e) => {
          if (e.currentTarget === e.target) setIsDragOver(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragOver(false);
          const file = e.dataTransfer?.files?.[0];
          if (file) void handleIngestDroppedFile(file);
        }}
        className={`surface-card rounded-2xl overflow-hidden divide-y divide-[var(--border-hairline)] text-xs transition-colors ${
          isDragOver ? 'ring-2 ring-[var(--brand-primary)] bg-[var(--brand-subtle)]/20' : ''
        }`}
      >
        <div className="p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <h2 className="text-base font-semibold text-[var(--ink-primary)] flex items-center gap-2">
                <FileText className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)]" aria-hidden="true" />
                <span>自由导入工作台</span>
              </h2>
              <p className="text-xs sm:text-sm text-[var(--ink-secondary)] leading-relaxed">
                粘贴或拖入 .txt / .md / .srt / .vtt 文件保存到本机语料库；音频通过浏览器内存播放，零上传。
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                data-byoc-paste-clipboard="true"
                onClick={async () => {
                  try {
                    const clip = await navigator.clipboard.readText();
                    if (!clip || !clip.trim()) {
                      onNotify('剪贴板为空，请先复制英文文本或字幕后再试。');
                      return;
                    }
                    setRawText(clip);
                    onNotify('已从剪贴板粘贴语料文本！');
                  } catch {
                    onNotify('浏览器未授予剪贴板读取权限，请在下方输入框使用 Ctrl/Cmd+V 粘贴。');
                  }
                }}
                className="btn-editorial-secondary min-h-[36px] px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
              >
                <ClipboardPaste className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>粘贴剪贴板</span>
              </button>
              <button
                type="button"
                onClick={() => setRawText(SAMPLE_ARTICLE)}
                className="btn-editorial-secondary px-3 py-1.5 text-xs"
              >
                填入技术文章示例
              </button>
              <button
                type="button"
                onClick={() => setRawText(SAMPLE_SUBTITLE)}
                className="btn-editorial-secondary px-3 py-1.5 text-xs"
              >
                填入字幕示例
              </button>
              {rawText && (
                <button
                  type="button"
                  onClick={handleNewBlankDocument}
                  className="btn-editorial-secondary px-3 py-1.5 text-xs text-[var(--status-danger)]"
                >
                  清空
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            <input
              type="text"
              data-byoc-doc-title-input="true"
              value={docTitle}
              onChange={(e) => setDocTitle(e.target.value)}
              placeholder="文档标题（可选，留空自动提取首行）..."
              className="sm:col-span-5 px-3.5 py-2 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-inset)] text-xs sm:text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--brand-primary)]"
            />
            <input
              type="url"
              data-byoc-doc-url-input="true"
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              placeholder="原文来源链接 URL（可选）..."
              className="sm:col-span-4 px-3.5 py-2 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-inset)] text-xs sm:text-sm font-mono text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--brand-primary)]"
            />
            <button
              type="button"
              data-byoc-save-doc="true"
              disabled={!rawText.trim()}
              onClick={() => void handleSaveDocument()}
              className="btn-editorial-primary sm:col-span-3 px-4 py-2 text-xs inline-flex items-center justify-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>{activeDocId ? '更新已存文档' : '保存到文档库'}</span>
            </button>
          </div>

          <textarea
            rows={5}
            data-byoc-rawtext-input="true"
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder="在此粘贴英文文章、工作邮件、论文段落或 SRT/WebVTT 字幕（纯本地离线解析，不上传任何文本）..."
            className="w-full p-4 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-inset)] font-editorial-serif text-base sm:text-[17px] leading-[1.72] text-[var(--ink-primary)] placeholder:font-sans placeholder:text-sm placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--brand-primary)]"
          />
        </div>

        <div
          data-byoc-local-media-zone="true"
          className="px-5 sm:px-6 py-3.5 bg-[var(--surface-inset)]/45 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--ink-secondary)]">
            <Headphones className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0" aria-hidden="true" />
            <span className="font-medium text-[var(--ink-primary)]">
              挂载本地音频（MP3/M4A/WAV）与字幕（.vtt/.srt）
            </span>
            {localAudioName && (
              <span
                className="px-2 py-0.5 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-inset)] text-[var(--ink-primary)] font-mono font-medium inline-flex items-center gap-1.5 max-w-[210px]"
                title={localAudioName}
              >
                <Volume2 className="w-3.5 h-3.5 stroke-[1.75] shrink-0 text-[var(--brand-text)]" aria-hidden="true" />
                <span className="truncate" title={localAudioName}>
                  {localAudioName}
                </span>
              </span>
            )}
            {localSubtitleName && (
              <span
                className="px-2 py-0.5 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-inset)] text-[var(--ink-primary)] font-mono font-medium inline-flex items-center gap-1.5 max-w-[220px]"
                title={`${localSubtitleName}（${localCues.length} 句）`}
              >
                <FileText className="w-3.5 h-3.5 stroke-[1.75] shrink-0 text-[var(--brand-text)]" aria-hidden="true" />
                <span
                  className="truncate"
                  title={`${localSubtitleName}（${localCues.length} 句）`}
                >
                  {localSubtitleName}（{localCues.length} 句）
                </span>
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <label className="btn-editorial-secondary px-3 py-1.5 text-xs cursor-pointer inline-flex items-center gap-1.5">
              <Upload className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>选本地音频</span>
              <input
                type="file"
                accept="audio/*,.mp3,.m4a,.wav,.ogg,.aac"
                onChange={handleSelectLocalAudio}
                className="hidden"
              />
            </label>
            <label className="btn-editorial-secondary px-3 py-1.5 text-xs cursor-pointer inline-flex items-center gap-1.5">
              <Upload className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              <span>选 .vtt / .srt 字幕</span>
              <input
                type="file"
                accept=".vtt,.srt,text/vtt,text/plain"
                onChange={(e) => void handleSelectLocalSubtitle(e)}
                className="hidden"
              />
            </label>
            {(localAudioUrl || localCues.length > 0) && (
              <button
                type="button"
                onClick={handleClearLocalMedia}
                title="卸载本地音频并释放内存"
                className="btn-editorial-secondary px-2.5 py-1.5 text-xs text-[var(--status-danger)] inline-flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                <span>卸载</span>
              </button>
            )}
          </div>
        </div>

        <div className="px-5 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span
              data-byoc-origin-badge="original"
              className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium inline-flex items-center gap-1.5"
            >
              <FileText className="w-3.5 h-3.5 stroke-[1.75] shrink-0" aria-hidden="true" />
              <span>原文例句（用户语料直出）</span>
            </span>
            <span
              data-byoc-origin-badge="ai"
              className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium inline-flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ai-accent)] shrink-0" aria-hidden="true" />
              <span>AI 拓展表达（按需展开）</span>
            </span>
            {analysisMeta.wasSubtitleCleaned && (
              <span className="px-2.5 py-1 rounded-md bg-[var(--surface-inset)] text-[var(--status-success)] font-medium inline-flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 stroke-[1.75] shrink-0" aria-hidden="true" />
                <span>已自动清理 SRT/VTT 时间轴</span>
              </span>
            )}
          </div>

          {analysisMeta.totalChunks > 1 && (
            <div className="flex items-center gap-1.5 font-mono tabular-nums">
              <span className="text-[var(--ink-muted)] font-sans">大文本分片：</span>
              <button
                type="button"
                disabled={chunkIndex <= 0}
                onClick={() => setChunkIndex((i) => Math.max(0, i - 1))}
                className="btn-editorial-secondary px-2.5 py-1 text-xs disabled:opacity-40"
              >
                上片
              </button>
              <span className="font-medium text-[var(--ink-primary)]">
                {chunkIndex + 1} / {analysisMeta.totalChunks}
              </span>
              <button
                type="button"
                disabled={chunkIndex >= analysisMeta.totalChunks - 1}
                onClick={() =>
                  setChunkIndex((i) => Math.min(analysisMeta.totalChunks - 1, i + 1))
                }
                className="btn-editorial-secondary px-2.5 py-1 text-xs disabled:opacity-40"
              >
                下片
              </button>
            </div>
          )}
        </div>
      </div>

      <ByocCorpusPanels
        rawText={rawText}
        chunkIndex={chunkIndex}
        onAnalysisReady={handleAnalysisReady}
        activeSourceLabel={activeSourceLabel}
        activeAudioSrc={localAudioUrl}
        activeCues={activeCues}
        mediaResetKey={activeDocId || localAudioName || 'free'}
        onNotify={onNotify}
      />
    </div>
  );
};
