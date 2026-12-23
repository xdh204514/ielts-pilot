import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { addOrUpdateResourceBookmark, db } from '../db/db';
import { parseRawShareText, PLATFORM_BADGES } from '../engine/bookmarkParser';
import { playSuccessDing } from '../engine/soundEffects';
import type {
  BookmarkScopeStageId,
  LessonIndexEntry,
  ResourcePlatform,
  ResourceSkillTag,
  StageMeta,
} from '../types/curriculum';

interface BookmarkDrawerModalProps {
  open: boolean;
  onClose: () => void;
  defaultStageId?: BookmarkScopeStageId;
  defaultLessonId?: string;
  stages: StageMeta[];
  lessons: Array<Pick<LessonIndexEntry, 'lessonId' | 'stageId' | 'skillTag' | 'title'>>;
  onNotify: (msg: string) => void;
}

const SCOPE_STAGES: Array<{ id: BookmarkScopeStageId; label: string }> = [
  { id: 'inbox', label: '📥 待整理' },
  { id: 'stage_0', label: '📘 入门攻略' },
  { id: 'stage_1', label: '🌱 第一阶' },
  { id: 'stage_2', label: '🦴 第二阶' },
  { id: 'stage_3', label: '🔍 第三阶' },
  { id: 'stage_4', label: '🎧 第四阶' },
  { id: 'stage_5', label: '✍️ 第五阶' },
  { id: 'stage_6', label: '🎙️ 第六阶' },
];

const SKILL_PILLS: Array<{ id: ResourceSkillTag; label: string }> = [
  { id: 'overview', label: '全局攻略' },
  { id: 'grammar_vocab', label: '词汇与长难句' },
  { id: 'listening', label: '听力' },
  { id: 'reading', label: '阅读' },
  { id: 'writing', label: '写作' },
  { id: 'speaking', label: '口语' },
];

export const BookmarkDrawerModal: React.FC<BookmarkDrawerModalProps> = ({
  open,
  onClose,
  defaultStageId = 'inbox',
  defaultLessonId,
  lessons,
  onNotify,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [rawPaste, setRawPaste] = useState('');
  const [title, setTitle] = useState('');
  const [cleanUrl, setCleanUrl] = useState('');
  const [platform, setPlatform] = useState<ResourcePlatform>('bilibili');
  const [stageId, setStageId] = useState<BookmarkScopeStageId>(defaultStageId);
  const [lessonId, setLessonId] = useState<string | undefined>(defaultLessonId);
  const [skillTag, setSkillTag] = useState<ResourceSkillTag>('overview');
  const [takeawayNote, setTakeawayNote] = useState('');
  const [matchReason, setMatchReason] = useState<string | null>(null);

  React.useEffect(() => {
    if (open) {
      setStageId(defaultStageId);
      setLessonId(defaultLessonId);
      const foundLesson = lessons.find((l) => l.lessonId === defaultLessonId);
      if (foundLesson) {
        setSkillTag(foundLesson.skillTag);
      }
      setRawPaste('');
      setTitle('');
      setCleanUrl('');
      setTakeawayNote('');
      setMatchReason(null);
      setShowAddForm(false);
    }
  }, [open, defaultStageId, defaultLessonId, lessons]);

  const allBookmarks = useLiveQuery(() => db.resourceBookmarks.toArray(), []) ?? [];

  const scopedBookmarks = useMemo(() => {
    if (defaultLessonId) {
      return allBookmarks.filter(
        (b) => b.lessonId === defaultLessonId || (b.stageId === defaultStageId && !b.lessonId)
      );
    }
    if (defaultStageId !== 'inbox') {
      return allBookmarks.filter((b) => b.stageId === defaultStageId);
    }
    return allBookmarks;
  }, [allBookmarks, defaultLessonId, defaultStageId]);

  const lessonsInChosenStage = useMemo(
    () => lessons.filter((l) => l.stageId === stageId),
    [lessons, stageId]
  );

  if (!open) return null;

  const currentLessonMeta = lessons.find((l) => l.lessonId === defaultLessonId);

  const handlePasteRecognize = (val: string) => {
    setRawPaste(val);
    if (!val.trim()) return;
    const parsed = parseRawShareText(val, lessons);
    setCleanUrl(parsed.cleanUrl);
    setTitle(parsed.title);
    setPlatform(parsed.platform);
    // Keep explicit lesson context if user opened drawer directly inside a specific lesson, unless they haven't locked one
    if (defaultLessonId) {
      setStageId(defaultStageId);
      setLessonId(defaultLessonId);
      if (currentLessonMeta) setSkillTag(currentLessonMeta.skillTag);
      setMatchReason(`已自动清洗链接并挂载至当前课节 ${defaultLessonId}`);
    } else {
      setStageId(parsed.recommendedStageId);
      setLessonId(parsed.recommendedLessonId);
      setSkillTag(parsed.recommendedSkillTag);
      setMatchReason(parsed.matchReason);
    }
  };

  const handleSaveBookmark = async () => {
    if (!cleanUrl.trim()) {
      onNotify('请先粘贴包含网址的分享口令或链接');
      return;
    }
    await addOrUpdateResourceBookmark({
      title: title.trim() || '外部辅助学习资料',
      cleanUrl: cleanUrl.trim(),
      platform,
      stageId,
      lessonId,
      skillTag,
      takeawayNote,
      consumed: false,
    });
    playSuccessDing();
    onNotify('已存入随身资料夹！学到对应关卡时可随时调阅。');
    setRawPaste('');
    setTitle('');
    setCleanUrl('');
    setTakeawayNote('');
    setMatchReason(null);
    setShowAddForm(false);
  };

  const handleToggleConsumed = async (bookmarkId: string, cur: boolean) => {
    await db.resourceBookmarks.update(bookmarkId, { consumed: !cur });
  };

  const handleDelete = async (bookmarkId: string) => {
    await db.resourceBookmarks.delete(bookmarkId);
    onNotify('已移除该条外部资料');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div className="w-full max-w-2xl rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden flex flex-col max-h-[86vh]">
        <div className="px-5 py-4 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold text-blue-600 dark:text-blue-400">
              📎 随身外挂资料夹 · 外部视频与文章伴侣
            </div>
            <h3 className="text-sm sm:text-base font-extrabold mt-0.5">
              {currentLessonMeta
                ? `${currentLessonMeta.lessonId}《${currentLessonMeta.title}》辅助资料`
                : '添加或查看本阶段辅助视频 / 干货文章'}
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-extrabold"
            >
              {showAddForm ? '收起表单' : '+ 粘贴收藏新链接'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-500"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {(showAddForm || scopedBookmarks.length === 0) && (
            <div className="p-4 rounded-2xl border border-blue-500/30 bg-blue-600/5 space-y-3">
              <div className="text-xs font-extrabold text-blue-700 dark:text-blue-300">
                ⚡ 3 秒无痛收藏：直接粘贴 B站 / 抖音 / 小红书 / 公众号分享口令
              </div>
              <textarea
                rows={2}
                value={rawPaste}
                onChange={(e) => handlePasteRecognize(e.target.value)}
                placeholder="例如粘贴：4.89 复制打开抖音，看看【林晨睡】雅思阅读 NOT GIVEN 避坑！ https://v.douyin.com/..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs leading-relaxed focus:outline-none focus:border-blue-600"
              />

              {matchReason && (
                <div className="px-3 py-1.5 rounded-xl bg-emerald-500/12 border border-emerald-500/25 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                  ✨ {matchReason}
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500">资料标题（已自动清洗，可微调）</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="输入清晰的资料标题"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500">纯净链接 URL</label>
                  <input
                    type="url"
                    value={cleanUrl}
                    onChange={(e) => setCleanUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-xs"
                  />
                </div>
              </div>

              {/* Stage Pill Selector (Zero <select>!) */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold text-slate-500">一级归属（挂在哪个阶段？）</div>
                <div className="flex flex-wrap gap-1.5">
                  {SCOPE_STAGES.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        setStageId(st.id);
                        setLessonId(undefined);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                        stageId === st.id
                          ? 'bg-blue-600 text-white'
                          : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Fine-Grained Lesson Pill Selector */}
              {lessonsInChosenStage.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold text-slate-500">
                    二级细粒度（装系列合集选「本阶总览」，单点干货直接挂到具体某一课）：
                  </div>
                  <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto p-0.5">
                    <button
                      type="button"
                      onClick={() => setLessonId(undefined)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                        !lessonId
                          ? 'bg-indigo-600 text-white'
                          : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      📚 挂在本阶合集头部
                    </button>
                    {lessonsInChosenStage.map((les) => (
                      <button
                        key={les.lessonId}
                        type="button"
                        onClick={() => {
                          setLessonId(les.lessonId);
                          setSkillTag(les.skillTag);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                          lessonId === les.lessonId
                            ? 'bg-indigo-600 text-white'
                            : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {les.lessonId} {les.title.slice(0, 10)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Skill Tag & One-line Takeaway */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold text-slate-500">科目分类标签</div>
                <div className="flex flex-wrap gap-1.5">
                  {SKILL_PILLS.map((sk) => (
                    <button
                      key={sk.id}
                      type="button"
                      onClick={() => setSkillTag(sk.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                        skillTag === sk.id
                          ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                          : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500'
                      }`}
                    >
                      {sk.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-500">
                  一句话看课笔记 / 空降时间戳（选填，让外部视频的核心干货沉淀下来）
                </label>
                <input
                  type="text"
                  value={takeawayNote}
                  onChange={(e) => setTakeawayNote(e.target.value)}
                  placeholder="例如：直接空降 04:15 看比较级未提及陷阱的 3 个真题例子"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => void handleSaveBookmark()}
                  className="px-5 py-2 rounded-xl bg-blue-600 text-white text-xs font-extrabold shadow-xs"
                >
                  ✓ 保存到资料夹
                </button>
              </div>
            </div>
          )}

          {/* Existing Scoped Bookmarks List */}
          <div className="space-y-2.5">
            <div className="text-xs font-extrabold text-slate-500 flex items-center justify-between">
              <span>已关联资料 ({scopedBookmarks.length})</span>
              <span className="text-[11px] font-normal">点击标题直接在新窗口或对应 App 打开</span>
            </div>

            {scopedBookmarks.length === 0 ? (
              <div className="p-6 rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 text-center text-xs text-slate-400">
                当前课节还没有挂载外部视频或文章。刷到喜欢的 B站 / 抖音讲解时粘贴到上方即可随时伴学！
              </div>
            ) : (
              scopedBookmarks.map((bm) => {
                const badge = PLATFORM_BADGES[bm.platform] || PLATFORM_BADGES.web;
                return (
                  <div
                    key={bm.bookmarkId}
                    className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 flex flex-col gap-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className={`px-2 py-0.5 rounded-md border text-[10px] font-bold ${badge.colorClass}`}>
                            {badge.icon} {badge.label}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-blue-600/10 text-blue-600 dark:text-blue-400 text-[10px] font-mono font-bold">
                            {bm.lessonId ? `单课 ${bm.lessonId}` : `${bm.stageId} 合集`}
                          </span>
                          {bm.consumed && (
                            <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold">
                              ✓ 已吸收
                            </span>
                          )}
                        </div>
                        <a
                          href={bm.cleanUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 underline-offset-2 hover:underline"
                        >
                          {bm.title} ↗
                        </a>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => void handleToggleConsumed(bm.bookmarkId, bm.consumed)}
                          className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold"
                        >
                          {bm.consumed ? '标为待看' : '✓ 标为已看'}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(bm.bookmarkId)}
                          className="px-2 py-1 rounded-lg text-[11px] text-rose-500 hover:bg-rose-500/10"
                        >
                          删除
                        </button>
                      </div>
                    </div>

                    {bm.takeawayNote && (
                      <div className="px-3 py-2 rounded-xl bg-amber-500/8 border border-amber-500/20 text-xs text-slate-700 dark:text-slate-300">
                        📝 <strong>看课重点：</strong>
                        {bm.takeawayNote}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
