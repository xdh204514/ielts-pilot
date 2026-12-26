import React, { Suspense, lazy, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  FolderHeart,
  Headphones,
  Layers,
  Mic,
  PenTool,
  Zap,
} from 'lucide-react';
import type { ExploreTabId, PracticeModuleId } from '../../app/Router';
import { db } from '../../db/db';
import { BookmarkVaultView } from '../../modules/BookmarkVaultView';
import { FsrsView } from '../../modules/FsrsView';
import type { CurriculumManifestV6 } from '../../types/curriculum';
import type { UserProfileRecord } from '../../types/pack';
import { readFausaProgress } from '../fausa/fausaStore';

const FamilyAlbumView = lazy(() =>
  import('../fausa/FamilyAlbumView').then((m) => ({ default: m.FamilyAlbumView }))
);

interface ExploreHubViewProps {
  tab: ExploreTabId;
  fausaActId?: string;
  curriculum: CurriculumManifestV6 | null;
  profile?: UserProfileRecord;
  useSoftKeyboard: boolean;
  onSelectTab: (tab: ExploreTabId, actId?: string) => void;
  onOpenPractice: (module: PracticeModuleId, filterTag?: string) => void;
  onNotify: (msg: string) => void;
}

const EXPLORE_TABS: Array<{
  id: ExploreTabId;
  Icon: React.ComponentType<{ className?: string }>;
  label: string;
}> = [
  { id: 'overview', Icon: Layers, label: '资源总览' },
  { id: 'catalog', Icon: BookMarked, label: '核心词库' },
  { id: 'fausa', Icon: Headphones, label: '走遍美国' },
  { id: 'vault', Icon: FolderHeart, label: '外部资料夹' },
];

export const ExploreHubView: React.FC<ExploreHubViewProps> = ({
  tab,
  fausaActId,
  curriculum,
  profile,
  useSoftKeyboard,
  onSelectTab,
  onOpenPractice,
  onNotify,
}) => {
  const [fausaDoneActs, setFausaDoneActs] = useState<number>(
    () => readFausaProgress().completedActIds.length
  );
  const bookmarkCount = useLiveQuery(() => db.resourceBookmarks.count(), []) ?? 0;

  return (
    <div className="space-y-6">
      {/* Clean Single-Level Underline Tab Bar */}
      <div className="border-b border-slate-200 dark:border-slate-800 overflow-x-auto">
        <div className="flex items-center gap-1 min-w-max">
          {EXPLORE_TABS.map((t) => {
            const active = tab === t.id;
            const TabIcon = t.Icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onSelectTab(t.id)}
                className={`px-3.5 py-3 text-sm font-bold flex items-center gap-2 border-b-2 -mb-px transition whitespace-nowrap ${
                  active
                    ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <TabIcon className="w-4 h-4" />
                <span>{t.label}</span>
                {t.id === 'fausa' && (
                  <span className="px-1.5 py-0.2 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-mono">
                    {fausaDoneActs}/78
                  </span>
                )}
                {t.id === 'vault' && bookmarkCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-mono">
                    {bookmarkCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 1. OVERVIEW: Clear Separation Between IELTS Core Banks, Free Arenas & External Media */}
      {tab === 'overview' && (
        <div className="space-y-7">
          {/* Group A: Vocabulary & Sentence Foundations */}
          <section className="space-y-3">
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                词句基石题库
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                雅思高频分级核心词汇、考场英英同义改写与学术长难句精析，随时检索与自由强化
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button
                type="button"
                onClick={() => onSelectTab('catalog')}
                className="p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-500 text-left space-y-2.5 shadow-2xs transition group"
              >
                <div className="flex items-center justify-between">
                  <span className="w-9 h-9 rounded-xl bg-blue-600/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                    <BookMarked className="w-5 h-5" />
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition" />
                </div>
                <div className="text-base font-extrabold text-slate-900 dark:text-white">
                  分级核心词库
                </div>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  按听力必拼、阅读核心与高阶学术三层检索，支持听音拼写与一键加入个人背词库。
                </p>
              </button>

              <button
                type="button"
                onClick={() => onOpenPractice('paraphrase')}
                className="p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-500 text-left space-y-2.5 shadow-2xs transition group"
              >
                <div className="flex items-center justify-between">
                  <span className="w-9 h-9 rounded-xl bg-amber-500/12 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                    <Zap className="w-5 h-5" />
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition" />
                </div>
                <div className="text-base font-extrabold text-slate-900 dark:text-white">
                  同义替换快反库
                </div>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  集中攻克听力与阅读题干对原文的英英同义改写，建立毫秒级定位条件反射。
                </p>
              </button>

              <button
                type="button"
                onClick={() => onOpenPractice('sentences100')}
                className="p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-500 text-left space-y-2.5 shadow-2xs transition group"
              >
                <div className="flex items-center justify-between">
                  <span className="w-9 h-9 rounded-xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                    <Layers className="w-5 h-5" />
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition" />
                </div>
                <div className="text-base font-extrabold text-slate-900 dark:text-white">
                  百句长难句拆解
                </div>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  逐句剥离定语从句、分词后置与倒装修饰枝叶，一眼锁定学术长句主谓宾主干。
                </p>
              </button>
            </div>
          </section>

          {/* Group B: 4-Skill Free Deliberate Practice Arenas */}
          <section className="space-y-3">
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                听说读写四科自由训练场
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                不设课程解锁门槛，随时针对单薄弱科目做机考界面自由刷题与录音练手
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
              {[
                {
                  label: '听力语境精听',
                  desc: '真人双口音倍速盲打与单复数预判填空',
                  Icon: Headphones,
                  onClick: () => onOpenPractice('listening'),
                },
                {
                  label: '阅读定位与判断',
                  desc: '双栏自由划选证据句与 TFNG 零脑补训练',
                  Icon: BookOpen,
                  onClick: () => onOpenPractice('reading'),
                },
                {
                  label: '小作文图表写作',
                  desc: 'Task 1 极值对比与无红线机考计时写作',
                  Icon: PenTool,
                  onClick: () => onOpenPractice('writing', 'task1'),
                },
                {
                  label: '大作文论证写作',
                  desc: 'Task 2 因果词伙造句与四维批改诊断',
                  Icon: PenTool,
                  onClick: () => onOpenPractice('writing', 'task2'),
                },
                {
                  label: '口语串题与追问',
                  desc: 'Part 2 强制藏稿独白 + Part 3 即兴连考录音',
                  Icon: Mic,
                  onClick: () => onOpenPractice('speaking'),
                },
              ].map((item) => {
                const CardIcon = item.Icon;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={item.onClick}
                    className="p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-500 text-left space-y-2 shadow-2xs transition group"
                  >
                    <div className="flex items-center justify-between">
                      <CardIcon className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 transition" />
                    </div>
                    <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {item.label}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {item.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Group C: External Immersion & Curated Links (Clearly Separated from Core IELTS Syllabus) */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                课外情景听说与外部收藏资料
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 text-xs font-bold">
                课外辅助拓展 · 独立于主线星级
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => onSelectTab('fausa')}
                className="p-5 rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-indigo-600/6 via-transparent to-transparent dark:from-indigo-500/12 bg-white dark:bg-slate-900 hover:border-indigo-500 text-left space-y-2.5 shadow-2xs transition group"
              >
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-xs font-bold inline-flex items-center gap-1.5">
                    <Headphones className="w-3.5 h-3.5" />
                    <span>情景剧精听 · 已学 {fausaDoneActs} / 78 幕</span>
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition" />
                </div>
                <div className="text-base font-extrabold text-slate-900 dark:text-white">
                  《走遍美国》Family Album, U.S.A.（全 26 集）
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  6,319 句真实家庭生活对白，支持单句循环跟读、四档盲听字幕、跨剧检索及全文即点即查生词入库。
                </p>
              </button>

              <button
                type="button"
                onClick={() => onSelectTab('vault')}
                className="p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-500 text-left space-y-2.5 shadow-2xs transition group"
              >
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold inline-flex items-center gap-1.5">
                    <FolderHeart className="w-3.5 h-3.5 text-rose-500" />
                    <span>已收藏 {bookmarkCount} 条外部资料</span>
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition" />
                </div>
                <div className="text-base font-extrabold text-slate-900 dark:text-white">
                  外部学习视频与文章资料夹
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  集中管理你在 B 站、抖音或公众号看到的好课链接与心得笔记，并可按阶段挂载到对应正课旁辅助观看。
                </p>
              </button>
            </div>
          </section>
        </div>
      )}

      {/* 2. CORE VOCAB CATALOG */}
      {tab === 'catalog' && (
        <FsrsView
          embeddedMode
          profile={profile}
          initialSubView="catalog"
          useSoftKeyboard={useSoftKeyboard}
          onNotify={onNotify}
        />
      )}

      {/* 3. FAMILY ALBUM USA THEATER */}
      {tab === 'fausa' && (
        <Suspense
          fallback={
            <div className="p-12 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 text-center text-xs text-slate-400">
              正在打开《走遍美国》点读剧场...
            </div>
          }
        >
          <FamilyAlbumView
            routeActId={fausaActId}
            onSelectActRoute={(aid) => onSelectTab('fausa', aid)}
            onCompletedCountChange={(done) => setFausaDoneActs(done)}
            onNotify={onNotify}
          />
        </Suspense>
      )}

      {/* 4. EXTERNAL BOOKMARK VAULT */}
      {tab === 'vault' && curriculum && (
        <BookmarkVaultView curriculum={curriculum} onNotify={onNotify} />
      )}
    </div>
  );
};
