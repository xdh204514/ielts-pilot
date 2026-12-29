import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  FileText,
  FolderOpen,
  Headphones,
  Plus,
  Save,
  Trash2,
  Upload,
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
          className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2.5 text-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-extrabold flex items-center gap-1.5 text-slate-900 dark:text-white">
              <FolderOpen className="w-4 h-4 text-blue-600" />
              <span>我的本地精读文档库（{savedDocs.length} 篇 · 持久化于 IndexedDB）</span>
            </div>
            <button
              type="button"
              data-byoc-new-doc="true"
              onClick={handleNewBlankDocument}
              className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-blue-500 font-bold inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>新建空白导入</span>
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {savedDocs.map((doc) => {
              const active = doc.docId === activeDocId;
              return (
                <div
                  key={doc.docId}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border transition ${
                    active
                      ? 'border-blue-600 bg-blue-600/10 text-blue-800 dark:text-blue-200'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <button
                    type="button"
                    data-byoc-load-doc={doc.docId}
                    onClick={() => handleLoadDocument(doc)}
                    className="font-bold truncate max-w-[220px] text-left hover:text-blue-600"
                    title={doc.title}
                  >
                    📄 {doc.title}
                  </button>
                  <button
                    type="button"
                    data-byoc-delete-doc={doc.docId}
                    aria-label={`删除文档 ${doc.title}`}
                    onClick={() => void handleDeleteDocument(doc)}
                    className="p-0.5 text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Paste & Persist Workbench Card */}
      <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3.5 text-xs">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="text-sm sm:text-base font-extrabold flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-600" />
              <span>自由导入工作台（持久化保存 / 本地音频与字幕精听）</span>
            </div>
            <p className="text-slate-500 leading-relaxed">
              粘贴工作邮件、技术文档、外刊段落或 SRT/VTT 字幕，一键保存到本机语料库；音频通过浏览器内存播放，零上传。
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setRawText(SAMPLE_ARTICLE)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-blue-500 font-bold"
            >
              填入技术文章示例
            </button>
            <button
              type="button"
              onClick={() => setRawText(SAMPLE_SUBTITLE)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-blue-500 font-bold"
            >
              填入字幕示例
            </button>
            {rawText && (
              <button
                type="button"
                onClick={handleNewBlankDocument}
                className="px-2.5 py-1.5 rounded-lg border border-rose-500/30 text-rose-600 font-bold"
              >
                清空
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
          <input
            type="text"
            data-byoc-doc-title-input="true"
            value={docTitle}
            onChange={(e) => setDocTitle(e.target.value)}
            placeholder="文档标题（可选，留空自动提取首行）..."
            className="sm:col-span-5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
          />
          <input
            type="url"
            data-byoc-doc-url-input="true"
            value={sourceUrl}
            onChange={(e) => setSourceUrl(e.target.value)}
            placeholder="原文来源链接 URL（可选）..."
            className="sm:col-span-4 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono"
          />
          <button
            type="button"
            data-byoc-save-doc="true"
            disabled={!rawText.trim()}
            onClick={() => void handleSaveDocument()}
            className="sm:col-span-3 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white font-extrabold inline-flex items-center justify-center gap-1.5 transition"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{activeDocId ? '更新已存文档' : '保存到文档库'}</span>
          </button>
        </div>

        <textarea
          rows={5}
          data-byoc-rawtext-input="true"
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
          placeholder="在此粘贴英文文章、工作邮件、论文段落或 SRT/WebVTT 字幕（纯本地离线解析，不上传任何文本）..."
          className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm leading-relaxed text-slate-800 dark:text-slate-100 focus:outline-none focus:border-blue-500"
        />

        <div
          data-byoc-local-media-zone="true"
          className="p-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/60 flex flex-wrap items-center justify-between gap-2.5"
        >
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-600 dark:text-slate-300">
            <Headphones className="w-4 h-4 text-blue-600 shrink-0" />
            <span className="font-bold">🎧 挂载本地音频（MP3/M4A/WAV）与字幕（.vtt/.srt）</span>
            {localAudioName && (
              <span
                className="px-2 py-0.5 rounded-full bg-blue-600/10 text-blue-700 dark:text-blue-300 font-mono font-bold truncate max-w-[200px]"
                title={localAudioName}
              >
                🎵 {localAudioName}
              </span>
            )}
            {localSubtitleName && (
              <span
                className="px-2 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 font-mono font-bold truncate max-w-[200px]"
                title={localSubtitleName}
              >
                📝 {localSubtitleName}（{localCues.length} 句）
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <label className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-blue-500 font-bold cursor-pointer inline-flex items-center gap-1 transition">
              <Upload className="w-3 h-3" />
              <span>选本地音频</span>
              <input
                type="file"
                accept="audio/*,.mp3,.m4a,.wav,.ogg,.aac"
                onChange={handleSelectLocalAudio}
                className="hidden"
              />
            </label>
            <label className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-emerald-500 font-bold cursor-pointer inline-flex items-center gap-1 transition">
              <Upload className="w-3 h-3" />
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
                className="px-2 py-1.5 rounded-lg border border-rose-500/30 text-rose-600 font-bold inline-flex items-center gap-1"
              >
                <X className="w-3 h-3" />
                <span>卸载</span>
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-[11px]">
          <div className="flex flex-wrap items-center gap-2">
            <span
              data-byoc-origin-badge="original"
              className="px-2 py-0.5 rounded-full bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-bold"
            >
              📄 原文例句（用户语料直出）
            </span>
            <span
              data-byoc-origin-badge="ai"
              className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/35 text-amber-900 dark:text-amber-200 font-bold"
            >
              ✨ AI 拓展表达（按需展开）
            </span>
            {analysisMeta.wasSubtitleCleaned && (
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 font-bold">
                ✓ 已自动清理 SRT/VTT 时间轴
              </span>
            )}
          </div>

          {analysisMeta.totalChunks > 1 && (
            <div className="flex items-center gap-1.5 font-mono">
              <span className="text-slate-500">大文本自动分片防卡顿：</span>
              <button
                type="button"
                disabled={chunkIndex <= 0}
                onClick={() => setChunkIndex((i) => Math.max(0, i - 1))}
                className="px-2 py-0.5 rounded border border-slate-300 dark:border-slate-700 disabled:opacity-40 font-bold"
              >
                上片
              </button>
              <span className="font-bold">
                {chunkIndex + 1} / {analysisMeta.totalChunks}
              </span>
              <button
                type="button"
                disabled={chunkIndex >= analysisMeta.totalChunks - 1}
                onClick={() =>
                  setChunkIndex((i) => Math.min(analysisMeta.totalChunks - 1, i + 1))
                }
                className="px-2 py-0.5 rounded border border-slate-300 dark:border-slate-700 disabled:opacity-40 font-bold"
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
