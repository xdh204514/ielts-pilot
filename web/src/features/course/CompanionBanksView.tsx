import React, { useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowRight, CheckCircle2, Star } from 'lucide-react';
import type { PracticeModuleId } from '../../app/Router';
import { db } from '../../db/db';
import type {
  ArenaJumpModule,
  CurriculumManifestV6,
  InteractiveLesson,
  LessonIndexEntry,
  StageId,
} from '../../types/curriculum';
import { COMPANION_BANK_CATALOG, type CompanionBankMeta } from './companionBankCatalog';

interface CompanionBanksViewProps {
  curriculum: CurriculumManifestV6;
  onOpenCatalog: () => void;
  onGoStageLesson: (stageId: StageId, lessonId?: string) => void;
  onStartStar3Homework: (
    mod: NonNullable<InteractiveLesson['arenaJumpModule']> | 'fsrs_review',
    lessonId: string
  ) => void;
  onOpenFreePractice: (mod: PracticeModuleId, filterTag?: string) => void;
  onOpenCambridgeReflow: () => void;
}

export const CompanionBanksView: React.FC<CompanionBanksViewProps> = ({
  curriculum,
  onOpenCatalog,
  onGoStageLesson,
  onStartStar3Homework,
  onOpenFreePractice,
  onOpenCambridgeReflow,
}) => {
  const lessonProgressRows = useLiveQuery(() => db.lessonProgress.toArray(), []) ?? [];
  const counts = useLiveQuery(async () => {
    const [listening, readingVocab, collocation, reading, writing, speaking] = await Promise.all([
      db.listeningItems.count(),
      db.readingVocabItems.count(),
      db.collocationItems.count(),
      db.readingItems.count(),
      db.writingItems.count(),
      db.speakingItems.count(),
    ]);
    return {
      listening,
      readingVocab,
      collocation,
      lexicalTotal: listening + readingVocab + collocation,
      reading,
      writing,
      speaking,
    };
  }, []);

  const lessonById = useMemo(
    () => new Map<string, LessonIndexEntry>(curriculum.lessonIndex.map((l) => [l.lessonId, l])),
    [curriculum.lessonIndex]
  );

  // Lessons currently at 2★ waiting for their companion bank practice to reach 3★
  const pendingStar3Lessons = useMemo(() => {
    return lessonProgressRows
      .filter((r) => r.status === 'completed' && r.stars === 2)
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .map((r) => {
        const meta = lessonById.get(r.lessonId);
        const mod = r.arenaJumpModule ?? meta?.arenaJumpModule;
        return meta && mod ? { progress: r, meta, mod } : null;
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));
  }, [lessonProgressRows, lessonById]);

  const lessonsByArena = useMemo(() => {
    const map = new Map<string, LessonIndexEntry[]>();
    for (const les of curriculum.lessonIndex) {
      if (!les.arenaJumpModule) continue;
      const arr = map.get(les.arenaJumpModule) ?? [];
      arr.push(les);
      map.set(les.arenaJumpModule, arr);
    }
    return map;
  }, [curriculum.lessonIndex]);

  const summarizeLinkedLessons = (mods: Array<NonNullable<ArenaJumpModule>>): string => {
    const matched = mods.flatMap((m) => lessonsByArena.get(m) ?? []);
    if (matched.length === 0) return '支持随时自由检索与巩固';
    const sample = matched
      .slice(0, 3)
      .map((l) => l.lessonId)
      .join(' · ');
    return `承接 ${matched.length} 节主线课第 3★ 实操（如 ${sample}${matched.length > 3 ? ' 等' : ''}）`;
  };

  const triggerBankAction = (bank: CompanionBankMeta) => {
    if (bank.action.kind === 'catalog') {
      onOpenCatalog();
    } else if (bank.action.kind === 'cambridge') {
      onOpenCambridgeReflow();
    } else {
      onOpenFreePractice(bank.action.mod, bank.action.filterTag);
    }
  };

  const renderBankCard = (bank: CompanionBankMeta) => {
    const CardIcon = bank.Icon;
    const waitingLesson = pendingStar3Lessons.find((p) =>
      bank.arenaModules.includes(p.mod as NonNullable<ArenaJumpModule>)
    );

    return (
      <div
        key={bank.key}
        className="p-5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between gap-4 shadow-2xs hover:border-blue-400 dark:hover:border-blue-500/70 transition"
      >
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className={`w-9 h-9 rounded-xl flex items-center justify-center ${bank.accentClass}`}>
              <CardIcon className="w-5 h-5" />
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[11px] font-bold text-slate-600 dark:text-slate-300">
              {bank.formatCount(counts)}
            </span>
          </div>

          <div>
            <div className="text-xs font-bold text-blue-600 dark:text-blue-400">{bank.stageTag}</div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white mt-0.5">
              {bank.title}
            </h3>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {bank.desc}
          </p>

          <div className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800/80 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            <span className="font-bold text-slate-800 dark:text-slate-200">与主线课衔接：</span>
            {summarizeLinkedLessons(bank.arenaModules)}
          </div>
        </div>

        <div className="pt-1 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800/80">
          {waitingLesson ? (
            <button
              type="button"
              onClick={() => onStartStar3Homework(waitingLesson.mod, waitingLesson.meta.lessonId)}
              className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-extrabold inline-flex items-center gap-1 shadow-2xs transition"
            >
              <Star className="w-3.5 h-3.5 fill-current" />
              <span>冲 {waitingLesson.meta.lessonId} 第 3★</span>
            </button>
          ) : (
            <span className="text-[11px] font-medium text-slate-400">支持不限门槛自由加练</span>
          )}

          <button
            type="button"
            onClick={() => triggerBankAction(bank)}
            className="px-3.5 py-1.5 rounded-xl bg-blue-600/10 hover:bg-blue-600 text-blue-700 dark:text-blue-300 hover:text-white text-xs font-bold inline-flex items-center gap-1 transition ml-auto"
          >
            <span>{bank.key === 'catalog' ? '打开词库' : '自由加练'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  };

  const foundationBanks = COMPANION_BANK_CATALOG.filter((b) => b.group === 'foundation');
  const arenaBanks = COMPANION_BANK_CATALOG.filter((b) => b.group === 'arena');

  return (
    <div className="space-y-6">
      {/* Clear Pedagogical Relationship Banner: How Main Lessons & Companion Banks Fit Together */}
      <div className="p-5 sm:p-6 rounded-2xl border border-blue-500/25 bg-gradient-to-r from-blue-600/6 via-indigo-500/4 to-transparent dark:from-blue-500/12 dark:via-indigo-500/6 bg-white dark:bg-slate-900 space-y-4 shadow-2xs">
        <div className="space-y-1.5">
          <div className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
            主线正课与配套专项题库是怎么配合的？
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            本页所有题库均为自研六阶课程的<strong>配套课后实操册</strong>（占总学时规划中的{' '}
            {curriculum.studyHoursLedger.deliberatePracticeHours}h 刻意实操），支持两种进入方式：
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-white/90 dark:bg-slate-950/80 border border-slate-200/80 dark:border-slate-800 space-y-1">
            <div className="font-extrabold text-blue-600 dark:text-blue-400">
              第一步 · 正课学方法（拿 1★~2★）
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              在「六阶主线正课」完成原理教案、音节拆解、微读与随堂微练，掌握做题方法并点亮 1~2 星。
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-white/90 dark:bg-slate-950/80 border border-amber-500/30 space-y-1">
            <div className="font-extrabold text-amber-600 dark:text-amber-400">
              第二步 · 配套作业实操（升第 3★）
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              正课拿满 2 星后，从课程页或下方待办跳入对应题库完成定量实操，系统自动核验点亮第 3 星。
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-white/90 dark:bg-slate-950/80 border border-slate-200/80 dark:border-slate-800 space-y-1">
            <div className="font-extrabold text-emerald-600 dark:text-emerald-400">
              平时 · 随时自由加练（零门槛）
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              直接点下方题库「自由加练」可随时刷薄弱单项，正常计入打卡与错题本，不会误改未学课程星级。
            </p>
          </div>
        </div>

        {/* Dynamic Pending 3★ Homework Queue */}
        {pendingStar3Lessons.length > 0 ? (
          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-2.5">
            <div className="text-xs sm:text-sm font-extrabold text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
              <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
              <span>当前有 {pendingStar3Lessons.length} 节 2★ 主线课待完成配套实操升级 3★：</span>
            </div>
            <div className="space-y-2">
              {pendingStar3Lessons.slice(0, 4).map(({ meta, mod }) => (
                <div
                  key={meta.lessonId}
                  className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-amber-500/25 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div className="space-y-0.5 min-w-0">
                    <button
                      type="button"
                      onClick={() => onGoStageLesson(meta.stageId, undefined)}
                      className="font-extrabold text-slate-900 dark:text-white hover:text-blue-600 text-left"
                    >
                      {meta.lessonId} {meta.title}
                    </button>
                    <div className="text-slate-500 dark:text-slate-400">{meta.star3Homework}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onStartStar3Homework(mod, meta.lessonId)}
                    className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold inline-flex items-center gap-1 shrink-0 transition"
                  >
                    <span>去完成 {meta.lessonId} 第 3★</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="px-3.5 py-2.5 rounded-xl bg-slate-100/80 dark:bg-slate-800/60 text-xs text-slate-600 dark:text-slate-300 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>
              当前没有卡在 2★ 待补课后作业的主线课；你可以推进下一节主线正课，或直接点下方任意题库自由加练。
            </span>
          </div>
        )}
      </div>

      {/* Group 1: Vocabulary & Sentence Foundation Companion Banks */}
      <section className="space-y-3">
        <div>
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
            一、词句基石配套题库
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            重点衔接第 1 ~ 4 阶词汇拼写、英英同义改写与学术长难句主干拆解课后实操
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {foundationBanks.map(renderBankCard)}
        </div>
      </section>

      {/* Group 2: 4-Skill Exam Deliberate Practice & Mock Reflow */}
      <section className="space-y-3">
        <div>
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
            二、听说读写四科实战与模考回流库
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            衔接第 1 ~ 6 阶四科专项正课的第 3★ 实操考核，同时开放机考仿真界面随时自由刷题
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {arenaBanks.map(renderBankCard)}
        </div>
      </section>
    </div>
  );
};
