import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { BookmarkDrawerModal } from '../components/BookmarkDrawerModal';
import { Tooltip } from '../components/Tooltip';
import {
  db,
  exportExternalResourcePack,
  importExternalResourcePackFromRawText,
} from '../db/db';
import { PLATFORM_BADGES } from '../engine/bookmarkParser';
import { playSuccessDing } from '../engine/soundEffects';
import type {
  BookmarkScopeStageId,
  CurriculumManifestV6,
  ExternalResourceBookmark,
  ResourceSkillTag,
} from '../types/curriculum';

interface BookmarkVaultViewProps {
  curriculum: CurriculumManifestV6;
  onNotify: (msg: string) => void;
}

const SKILL_FILTERS: Array<{ id: 'all' | ResourceSkillTag; label: string }> = [
  { id: 'all', label: '全部科目' },
  { id: 'overview', label: '📘 备考攻略' },
  { id: 'grammar_vocab', label: '🦴 词句与语法' },
  { id: 'listening', label: '🎧 听力' },
  { id: 'reading', label: '📖 阅读' },
  { id: 'writing', label: '✍️ 写作' },
  { id: 'speaking', label: '🎙️ 口语' },
];

export const BookmarkVaultView: React.FC<BookmarkVaultViewProps> = ({ curriculum, onNotify }) => {
  const [viewMode, setViewMode] = useState<'tree' | 'skill'>('tree');
  const [skillFilter, setSkillFilter] = useState<'all' | ResourceSkillTag>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'todo' | 'done'>('all');
  const [query, setQuery] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerStage, setDrawerStage] = useState<BookmarkScopeStageId>('inbox');

  const bookmarks = useLiveQuery(() => db.resourceBookmarks.toArray(), []) ?? [];
  const totalLessonCount = curriculum.lessonIndex.length;

  const stageBuckets = useMemo<Array<{ id: BookmarkScopeStageId; title: string }>>(
    () => [
      { id: 'stage_0', title: '📘 入门导览与全局备考攻略' },
      ...curriculum.stages.map((s) => ({
        id: s.stageId as BookmarkScopeStageId,
        title: `${s.icon} 第 ${s.order} 阶 · ${s.title}`,
      })),
      { id: 'inbox', title: '📥 待整理收件箱（随手暂存，稍后归入对应课节）' },
    ],
    [curriculum.stages]
  );

  const lessonTitleMap = useMemo(() => {
    const m = new Map<string, string>();
    for (const l of curriculum.lessonIndex) {
      m.set(l.lessonId, `${l.lessonId} ${l.title}`);
    }
    return m;
  }, [curriculum.lessonIndex]);

  const filteredBookmarks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bookmarks.filter((bm) => {
      if (skillFilter !== 'all' && bm.skillTag !== skillFilter) return false;
      if (statusFilter === 'todo' && bm.consumed) return false;
      if (statusFilter === 'done' && !bm.consumed) return false;
      if (q) {
        const hay = `${bm.title} ${bm.takeawayNote || ''} ${bm.lessonId || ''} ${bm.cleanUrl}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [bookmarks, skillFilter, statusFilter, query]);

  const handleExportPack = async () => {
    if (bookmarks.length === 0) {
      onNotify('当前资料夹还是空的，先粘贴几条喜欢的 B站/抖音视频再来导出分享吧！');
      return;
    }
    const pack = await exportExternalResourcePack();
    const blob = new Blob([JSON.stringify(pack, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ielts-pilot-bookmarks-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify(`已导出 ${bookmarks.length} 条精选资料单（.json），可直接微信发给朋友导入共享！`);
  };

  const handleImportPackFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const raw = await file.text();
      const res = await importExternalResourcePackFromRawText(raw);
      playSuccessDing();
      onNotify(
        `资料单导入成功！新增 ${res.addedCount} 条，合并更新 ${res.updatedCount} 条（对应课节右上角将自动亮起辅助资料标签）`
      );
    } catch (err) {
      onNotify('资料单解析未通过：' + (err instanceof Error ? err.message : String(err)));
    } finally {
      e.target.value = '';
    }
  };

  const renderBookmarkCard = (bm: ExternalResourceBookmark) => {
    const badge = PLATFORM_BADGES[bm.platform] || PLATFORM_BADGES.web;
    const lessonName = bm.lessonId ? lessonTitleMap.get(bm.lessonId) || bm.lessonId : null;
    return (
      <div
        key={bm.bookmarkId}
        className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 flex flex-col justify-between gap-2.5"
      >
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className={`px-2 py-0.5 rounded-md border text-[10px] font-bold ${badge.colorClass}`}>
                {badge.icon} {badge.label}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-blue-600/10 text-blue-600 dark:text-blue-400 text-[10px] font-bold">
                {lessonName ? `📍 ${lessonName}` : '📚 阶段全局合集'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => void db.resourceBookmarks.update(bm.bookmarkId, { consumed: !bm.consumed })}
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                bm.consumed
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : 'bg-amber-500/15 text-amber-800 dark:text-amber-300'
              }`}
            >
              {bm.consumed ? '✓ 已吸收' : '● 待观看'}
            </button>
          </div>

          <a
            href={bm.cleanUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="block text-sm font-extrabold text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 hover:underline underline-offset-2 leading-snug"
          >
            {bm.title} ↗
          </a>

          {bm.takeawayNote && (
            <div className="p-2.5 rounded-xl bg-amber-500/8 border border-amber-500/20 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              📝 {bm.takeawayNote}
            </div>
          )}
        </div>

        <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-2 text-[11px] text-slate-400">
          <Tooltip side="top" maxWidthClass="max-w-md" content={bm.cleanUrl}>
            <span className="truncate max-w-[220px] xl:max-w-[300px] font-mono cursor-default">
              {bm.cleanUrl}
            </span>
          </Tooltip>
          <button
            type="button"
            onClick={() => {
              void db.resourceBookmarks.delete(bm.bookmarkId);
              onNotify('已删除该条收藏');
            }}
            className="text-rose-500 hover:underline font-semibold"
          >
            移除
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* Header & Private Pack Import/Export Bar */}
      <div className="p-5 sm:p-6 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-base sm:text-lg font-extrabold">
              🗂️ 随身外挂资料夹（阶段挂合集 · {totalLessonCount} 课挂单点干货）
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              把平时在 B站 / 抖音 / 小红书刷到的好课挂到对应关卡上，上哪一课就浮现哪一课的辅助弹药；还可一键导出 `.json` 资料单私发给朋友共享！
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setDrawerStage('inbox');
                setDrawerOpen(true);
              }}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-extrabold shadow-xs"
            >
              + 粘贴口令智能收藏
            </button>

            <button
              type="button"
              onClick={() => void handleExportPack()}
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-bold"
            >
              📤 导出资料单发朋友
            </button>

            <label className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-bold cursor-pointer">
              📥 导入资料单 (.json)
              <input
                type="file"
                accept=".json,application/json"
                onChange={(e) => void handleImportPackFile(e)}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Dual View Switcher + Filters (Zero <select>!) */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200/80 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 gap-1">
              <button
                type="button"
                onClick={() => setViewMode('tree')}
                className={`px-3 py-1 rounded-lg text-xs font-extrabold ${
                  viewMode === 'tree' ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                🌳 按六阶课程树看
              </button>
              <button
                type="button"
                onClick={() => setViewMode('skill')}
                className={`px-3 py-1 rounded-lg text-xs font-extrabold ${
                  viewMode === 'skill' ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                🏷️ 按听说读写四科看
              </button>
            </div>

            <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 gap-1">
              {(
                [
                  { id: 'all', lbl: `全部 (${bookmarks.length})` },
                  { id: 'todo', lbl: '待观看' },
                  { id: 'done', lbl: '已吸收' },
                ] as const
              ).map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStatusFilter(st.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                    statusFilter === st.id
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs'
                      : 'text-slate-500'
                  }`}
                >
                  {st.lbl}
                </button>
              ))}
            </div>
          </div>

          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索标题、笔记或课号（如 L3.4）..."
            className="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs w-full sm:w-64"
          />
        </div>

        {viewMode === 'skill' && (
          <div className="flex flex-wrap gap-1.5">
            {SKILL_FILTERS.map((sk) => (
              <button
                key={sk.id}
                type="button"
                onClick={() => setSkillFilter(sk.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  skillFilter === sk.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {sk.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Content Display */}
      {filteredBookmarks.length === 0 ? (
        <div className="p-10 rounded-3xl border border-dashed border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-900 text-center space-y-3">
          <div className="text-3xl">🗂️</div>
          <div className="text-sm font-extrabold">随身资料夹暂无匹配的外部链接</div>
          <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
            即使一条外部视频都不存，领航舱内置的 {totalLessonCount} 节六阶互动课也足以带你完整学完雅思。当你平时在 B站 或 抖音 刷到讲得极好的干货时，点下方按钮直接粘贴分享口令，系统会自动帮你挂到对应课节！
          </p>
          <button
            type="button"
            onClick={() => {
              setDrawerStage('inbox');
              setDrawerOpen(true);
            }}
            className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-extrabold"
          >
            + 粘贴第一条分享口令试试
          </button>
        </div>
      ) : viewMode === 'skill' ? (
        <div className="grid sm:grid-cols-2 gap-3">{filteredBookmarks.map(renderBookmarkCard)}</div>
      ) : (
        <div className="space-y-4">
          {stageBuckets.map((bucket) => {
            const items = filteredBookmarks.filter((b) => b.stageId === bucket.id);
            if (items.length === 0) return null;
            return (
              <div
                key={bucket.id}
                className="p-5 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold">{bucket.title}</h3>
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerStage(bucket.id);
                      setDrawerOpen(true);
                    }}
                    className="text-xs font-bold text-blue-600 dark:text-blue-400"
                  >
                    + 在本阶添加
                  </button>
                </div>
                <div className="grid sm:grid-cols-2 gap-3">{items.map(renderBookmarkCard)}</div>
              </div>
            );
          })}
        </div>
      )}

      <BookmarkDrawerModal
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        defaultStageId={drawerStage}
        stages={curriculum.stages}
        lessons={curriculum.lessonIndex}
        onNotify={onNotify}
      />
    </div>
  );
};
