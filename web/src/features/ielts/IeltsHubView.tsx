import React, { Suspense, useEffect, useState } from 'react';
import {
  BookOpen,
  Compass,
  Headphones,
  Mic,
  PenTool,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { lazyWithRetry } from '../../app/lazyWithRetry';
import type { IeltsSkillTabId } from '../../app/Router';
import { ContextualTutorDrawer } from '../../components/ContextualTutorDrawer';
import { LookupText } from '../../components/LookupText';
import { loadV8IeltsDrills, loadV8IeltsGuides } from '../../db/db';
import { DRILL_KIND_LABELS, ScaffoldedDrillRenderer } from '../drills/registry';
import type { UserProfileRecord } from '../../types/pack';
import type { V8GuideCard, V8IeltsDrillEntry, V8IeltsDrillsPack, V8IeltsGuidesPack } from '../../types/v8';

const ListeningView = lazyWithRetry(() =>
  import('../../modules/ListeningView').then((m) => ({ default: m.ListeningView }))
);
const ReadingView = lazyWithRetry(() =>
  import('../../modules/ReadingView').then((m) => ({ default: m.ReadingView }))
);
const WritingView = lazyWithRetry(() =>
  import('../../modules/WritingView').then((m) => ({ default: m.WritingView }))
);
const SpeakingView = lazyWithRetry(() =>
  import('../../modules/SpeakingView').then((m) => ({ default: m.SpeakingView }))
);
const AcademicListeningPanel = lazyWithRetry(() =>
  import('./AcademicListeningPanel').then((m) => ({ default: m.AcademicListeningPanel }))
);

interface IeltsHubViewProps {
  skill: IeltsSkillTabId;
  profile?: UserProfileRecord;
  useSoftKeyboard: boolean;
  externalKeyboardDetected?: boolean;
  onSelectSkill: (skill: IeltsSkillTabId) => void;
  onOpenStageZero: (mode: 'guide' | 'cat_quiz') => void;
  onOpenCambridgeModal: () => void;
  onOpenClinicAtom?: (atomId: string) => void;
  onNotify: (msg: string) => void;
}

const IELTS_TABS: Array<{
  id: IeltsSkillTabId;
  Icon: React.ComponentType<{ className?: string }>;
  label: string;
}> = [
  { id: 'overview', Icon: Compass, label: '体检与概览' },
  { id: 'listening', Icon: Headphones, label: '听力工坊' },
  { id: 'reading', Icon: BookOpen, label: '阅读工坊' },
  { id: 'writing', Icon: PenTool, label: '写作工坊' },
  { id: 'speaking', Icon: Mic, label: '口语工坊' },
];

/**
 * L3 IELTS Arena (ADR-02 / ADR-10 / §5):
 * Consumes losslessly repackaged `v8/ielts_guides.json` + `v8/ielts_drills.json` (preserving
 * Stage 4/6 audio sprite refs) alongside all 4 dedicated skill workshops.
 */
export const IeltsHubView: React.FC<IeltsHubViewProps> = ({
  skill,
  profile,
  useSoftKeyboard,
  externalKeyboardDetected = false,
  onSelectSkill,
  onOpenStageZero,
  onOpenCambridgeModal,
  onNotify,
}) => {
  const [guidesPack, setGuidesPack] = useState<V8IeltsGuidesPack | null>(null);
  const [drillsPack, setDrillsPack] = useState<V8IeltsDrillsPack | null>(null);
  const [showGuides, setShowGuides] = useState(false);
  const [activeGuideIdx, setActiveGuideIdx] = useState(0);
  const [skillMode, setSkillMode] = useState<'arena' | 'part34' | 'drills'>('arena');
  const [activeDrillIdx, setActiveDrillIdx] = useState(0);
  const [drillSolved, setDrillSolved] = useState(false);

  useEffect(() => {
    let alive = true;
    void loadV8IeltsGuides().then((g) => {
      if (alive) setGuidesPack(g);
    });
    void loadV8IeltsDrills().then((d) => {
      if (alive) setDrillsPack(d);
    });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    setShowGuides(false);
    setActiveGuideIdx(0);
    setSkillMode('arena');
    setActiveDrillIdx(0);
    setDrillSolved(false);
  }, [skill]);

  const currentGuides: V8GuideCard[] =
    skill !== 'overview' && guidesPack ? guidesPack.skillGuides[skill] || [] : [];
  const currentDrills: V8IeltsDrillEntry[] =
    skill !== 'overview' && drillsPack ? drillsPack.drills[skill] || [] : [];
  const activeGuide = currentGuides[activeGuideIdx] || null;
  const activeDrill = currentDrills[activeDrillIdx] || null;

  return (
    <div className="space-y-6">
      {/* 5 Skill Tabs */}
      <div className="border-b border-slate-200 dark:border-slate-800 overflow-x-auto">
        <div className="flex items-center gap-1 min-w-max">
          {IELTS_TABS.map((t) => {
            const active = skill === t.id;
            const TabIcon = t.Icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onSelectSkill(t.id)}
                className={`px-3.5 py-3 text-sm font-bold flex items-center gap-2 border-b-2 -mb-px transition whitespace-nowrap ${
                  active
                    ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <TabIcon className="w-4 h-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 1. OVERVIEW */}
      {skill === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm">
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
            <div className="text-base font-extrabold">🧭 4D CEFR 自适应定级</div>
            <p className="text-slate-500 text-xs leading-relaxed">
              48 题四维自适应测试（词汇 / 句法 / 听辨 / 逻辑），完成即自动为已达标的英语基础诊所写入免修（exempt_by_cat）。
            </p>
            <div className="text-xs font-mono text-blue-600 dark:text-blue-400">
              当前估分：{profile?.catProfile?.estimatedBand || '尚未测评'}
            </div>
            <button
              type="button"
              onClick={() => onOpenStageZero('cat_quiz')}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
            >
              {profile?.catProfile ? '重新 4D CAT 定级' : '开始 3 分钟 4D 定级'}
            </button>
          </div>

          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
            <div className="text-base font-extrabold">📖 雅思算分与田忌赛马指南</div>
            <p className="text-slate-500 text-xs leading-relaxed">
              1 分钟看懂总分 0.25 进位规律、目标 6.5/7.0/7.5 四科容错配分与高频避坑红线。
            </p>
            <button
              type="button"
              onClick={() => onOpenStageZero('guide')}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:border-blue-500 text-xs font-bold"
            >
              打开算分与配分指南
            </button>
          </div>

          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
            <div className="text-base font-extrabold">📓 线下全真模考错题回流</div>
            <p className="text-slate-500 text-xs leading-relaxed">
              线下做完纸笔/机考套题后 30 秒录入失分词伙与错因标签，直接注入 FSRS 队列并关联诊所薄弱权重。
            </p>
            <button
              type="button"
              onClick={onOpenCambridgeModal}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:border-emerald-500 text-xs font-bold"
            >
              + 登记模考错题
            </button>
          </div>
        </div>
      )}

      {/* 2. FOUR-SKILL WORKSHOPS */}
      {skill !== 'overview' && (
        <div className="space-y-4">
          {/* Top toolbar: Mode switch + Collapsible Exam Guide Card */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="inline-flex flex-wrap rounded-xl bg-slate-100 dark:bg-slate-800 p-1 text-xs font-bold gap-0.5">
              <button
                type="button"
                onClick={() => setSkillMode('arena')}
                className={`px-3.5 py-1.5 rounded-lg ${
                  skillMode === 'arena' ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs' : 'text-slate-500'
                }`}
              >
                核心工坊专项
              </button>
              {skill === 'listening' && (
                <button
                  type="button"
                  onClick={() => setSkillMode('part34')}
                  className={`px-3.5 py-1.5 rounded-lg ${
                    skillMode === 'part34' ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs' : 'text-slate-500'
                  }`}
                >
                  🎧 Part 3/4 学术精听
                </button>
              )}
              <button
                type="button"
                onClick={() => setSkillMode('drills')}
                className={`px-3.5 py-1.5 rounded-lg ${
                  skillMode === 'drills' ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs' : 'text-slate-500'
                }`}
              >
                真题型互动题库（{currentDrills.length} 题）
              </button>
            </div>

            {currentGuides.length > 0 && (
              <button
                type="button"
                onClick={() => setShowGuides((v) => !v)}
                className="px-3.5 py-2 rounded-xl border border-blue-500/30 bg-blue-600/8 text-blue-700 dark:text-blue-300 text-xs font-bold inline-flex items-center gap-1.5"
              >
                <span>极简考法卡（{currentGuides.length} 张）</span>
                {showGuides ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
            )}
          </div>

          {/* Collapsible 1-Screen Exam Strategy Guide Drawer */}
          {showGuides && activeGuide && (
            <div className="p-5 rounded-2xl border border-blue-500/30 bg-white dark:bg-slate-900 space-y-4 animate-fade-up">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="px-2.5 py-1 rounded-full bg-blue-600/10 text-blue-700 dark:text-blue-300 font-bold">
                  {activeGuide.badge} · {activeGuideIdx + 1} / {currentGuides.length}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={activeGuideIdx <= 0}
                    onClick={() => setActiveGuideIdx((i) => Math.max(0, i - 1))}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 font-bold"
                  >
                    上一招
                  </button>
                  <button
                    type="button"
                    disabled={activeGuideIdx >= currentGuides.length - 1}
                    onClick={() => setActiveGuideIdx((i) => Math.min(currentGuides.length - 1, i + 1))}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 font-bold"
                  >
                    下一招
                  </button>
                </div>
              </div>
              <h3 className="text-base font-extrabold">
                <LookupText text={activeGuide.headline} />
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 whitespace-pre-line leading-7">
                <LookupText text={activeGuide.explanation} />
              </p>
              <ContextualTutorDrawer
                scene="guide_card"
                contextId={activeGuide.guideId}
                title={activeGuide.headline}
                content={activeGuide.explanation}
                exampleSentence={activeGuide.visualExample?.sentence}
                staticGuide={activeGuide.tutorGuide}
                onNotify={onNotify}
              />
            </div>
          )}

          {/* Mode A: Core Skill Workshop */}
          {skillMode === 'arena' && (
            <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">加载专项工坊...</div>}>
              {skill === 'listening' && (
                <ListeningView
                  profile={profile}
                  useSoftKeyboard={useSoftKeyboard}
                  onNotify={onNotify}
                />
              )}
              {skill === 'reading' && (
                <ReadingView useSoftKeyboard={useSoftKeyboard} onNotify={onNotify} />
              )}
              {skill === 'writing' && <WritingView onNotify={onNotify} />}
              {skill === 'speaking' && <SpeakingView onNotify={onNotify} />}
            </Suspense>
          )}

          {/* Mode A2: V8.2 Academic Listening Part 3/4 Coherent Passages */}
          {skill === 'listening' && skillMode === 'part34' && (
            <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">加载 Part 3/4 学术精听工坊...</div>}>
              <AcademicListeningPanel
                useSoftKeyboard={useSoftKeyboard}
                onNotify={onNotify}
              />
            </Suspense>
          )}

          {/* Mode B: Losslessly Repackaged Stage 3~6 Real IELTS Drills */}
          {skillMode === 'drills' && activeDrill && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-indigo-600/12 text-indigo-700 dark:text-indigo-300 font-bold">
                    {DRILL_KIND_LABELS[activeDrill.drill.kind] || activeDrill.kind}
                  </span>
                  <span className="font-mono font-bold text-slate-600 dark:text-slate-300">
                    第 {activeDrillIdx + 1} / {currentDrills.length} 题
                  </span>
                  <span className="text-slate-400 truncate max-w-xs" title={activeDrill.lessonTitle}>
                    {activeDrill.lessonTitle}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={activeDrillIdx <= 0}
                    onClick={() => {
                      setActiveDrillIdx((i) => Math.max(0, i - 1));
                      setDrillSolved(false);
                    }}
                    className="px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 font-bold"
                  >
                    上一题
                  </button>
                  <button
                    type="button"
                    disabled={activeDrillIdx >= currentDrills.length - 1}
                    onClick={() => {
                      setActiveDrillIdx((i) => Math.min(currentDrills.length - 1, i + 1));
                      setDrillSolved(false);
                    }}
                    className="px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 font-bold"
                  >
                    下一题
                  </button>
                </div>
              </div>

              <ScaffoldedDrillRenderer
                key={activeDrill.drillId}
                drill={activeDrill.drill}
                drillIndex={activeDrill.sourceDrillIndex}
                lessonId={activeDrill.sourceLessonId}
                isActive
                externalKeyboardDetected={externalKeyboardDetected}
                onResult={(res) => {
                  setDrillSolved(true);
                  if (res.correct) {
                    onNotify('✅ 真题型互动题作答通过！');
                  }
                }}
              />

              {/* Controlled ContextualTutorDrawer Node #3: strictly ONLY after drill submission/reveal! */}
              {drillSolved && (
                <ContextualTutorDrawer
                  scene="ielts_review"
                  contextId={activeDrill.drillId}
                  title={`${DRILL_KIND_LABELS[activeDrill.drill.kind] || activeDrill.kind} · ${activeDrill.lessonTitle}`}
                  content={`来源题型：${activeDrill.kind}，请结合题目原文与标准解析复盘同义替换与干扰项陷阱。`}
                  onNotify={onNotify}
                />
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
