import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { lazyWithRetry } from '../../app/lazyWithRetry';
import type {
  FoundationCourseId,
  FoundationTabId,
  PhoneticsSubTabId,
  PracticeOriginId,
} from '../../app/Router';
import {
  db,
  loadV8ClinicOutputCards,
  loadV8ClinicSpellingUnits,
  loadV8FoundationSpine,
  loadV8GeneralChunks,
  loadV8SentenceBuilder,
  migrateLocalStorageIslandsToDexie,
} from '../../db/db';
import { IELTS_ONLY_SPELLING_ATOMS } from '../../engine/localPlannerL0';
import { groupFoundationGuidesByLesson } from '../../engine/sentenceBuilderEngine';
import type {
  ClinicOutputCard,
  ClinicSpellingUnit,
  ImmersionArticle,
  V8GuideCard,
} from '../../types/v8';
import { CollocationsPanel } from './CollocationsPanel';
import { CourseStudioShell } from './CourseStudioShell';
import {
  FoundationShelfView,
  type FoundationCourseMetric,
} from './FoundationShelfView';
import { RedlinesStudioPanel } from './RedlinesStudioPanel';
import { SpellingStudioPanel } from './SpellingStudioPanel';
import { VocabLadderPanel } from './VocabLadderPanel';

const GrammarSpinePanel = lazyWithRetry(() =>
  import('./GrammarSpinePanel').then((m) => ({ default: m.GrammarSpinePanel }))
);
const HundredSentencesView = lazyWithRetry(() =>
  import('../../modules/HundredSentencesView').then((m) => ({
    default: m.HundredSentencesView,
  }))
);
const FamilyAlbumView = lazyWithRetry(() =>
  import('../fausa/FamilyAlbumView').then((m) => ({ default: m.FamilyAlbumView }))
);
const BookmarkVaultView = lazyWithRetry(() =>
  import('../../modules/BookmarkVaultView').then((m) => ({
    default: m.BookmarkVaultView,
  }))
);
const RootsWorkshopView = lazyWithRetry(() =>
  import('./RootsWorkshopView').then((m) => ({ default: m.RootsWorkshopView }))
);
const ByocStudioView = lazyWithRetry(() =>
  import('./ByocStudioView').then((m) => ({ default: m.ByocStudioView }))
);
const ImmersionLibraryShelf = lazyWithRetry(() =>
  import('./ImmersionLibraryShelf').then((m) => ({
    default: m.ImmersionLibraryShelf,
  }))
);
const PhoneticsClinicPanel = lazyWithRetry(() =>
  import('./PhoneticsClinicPanel').then((m) => ({
    default: m.PhoneticsClinicPanel,
  }))
);
const SentenceBuilderView = lazyWithRetry(() =>
  import('./SentenceBuilderView').then((m) => ({
    default: m.SentenceBuilderView,
  }))
);

const LAST_COURSE_STORAGE_KEY = 'ielts_pilot_last_foundation_course_v84';

const VALID_COURSES = new Set<FoundationCourseId>([
  'vocab_ladder',
  'roots_workshop',
  'collocations',
  'phonetics',
  'spelling',
  'spine',
  'redlines',
  'builder',
  's100',
  'fausa',
  'byoc',
  'vault',
]);

function readLastCourseId(): FoundationCourseId {
  try {
    const raw = localStorage.getItem(LAST_COURSE_STORAGE_KEY) as FoundationCourseId | null;
    if (raw && VALID_COURSES.has(raw)) return raw;
  } catch {
    // Ignore storage access errors
  }
  return 'spine';
}

export interface FoundationHubViewProps {
  tab: FoundationTabId;
  course?: FoundationCourseId;
  sub?: string;
  lesson?: string;
  ptab?: PhoneticsSubTabId;
  from?: PracticeOriginId;
  activeActId?: string;
  pureEnglishMode?: boolean;
  onSelectTab: (tab: FoundationTabId) => void;
  onSelectCourse?: (
    course: FoundationCourseId,
    opts?: {
      sub?: string;
      lesson?: string;
      ptab?: PhoneticsSubTabId;
      actId?: string;
      from?: PracticeOriginId;
    }
  ) => void;
  onBackToShelf?: () => void;
  onBackToToday?: () => void;
  onOpenClinicAtom: (atomId: string) => void;
  onSelectFausaAct: (actId?: string) => void;
  onGoDeck?: () => void;
  onNotify: (msg: string) => void;
}

/**
 * V8.4a L2 Foundation Hub:
 * - Default (`course === undefined`): 4-Group Course Shelf Lobby (12 cards + Resume Bar, zero nested tab stacks).
 * - Focused Studio (`course` defined): Full-width CourseStudioShell with 1-row back header + dedicated panel.
 * - 100% backward-compatible with legacy `#/foundation/vocab|clinic|immersion?sub=...` deep links.
 */
export const FoundationHubView: React.FC<FoundationHubViewProps> = ({
  course,
  sub,
  lesson,
  ptab,
  from,
  activeActId,
  pureEnglishMode: pureEnglishModeProp,
  onSelectCourse,
  onBackToShelf,
  onBackToToday,
  onOpenClinicAtom,
  onSelectFausaAct,
  onGoDeck,
  onNotify,
}) => {
  const [localCourse, setLocalCourse] = useState<FoundationCourseId | undefined>(course);
  const [localSub, setLocalSub] = useState<string | undefined>(sub);
  const [localLesson, setLocalLesson] = useState<string | undefined>(lesson);
  const [localPtab, setLocalPtab] = useState<PhoneticsSubTabId | undefined>(ptab);
  const [lastCourseId, setLastCourseId] = useState<FoundationCourseId>(() => readLastCourseId());
  const [activeBuilderGroupId, setActiveBuilderGroupId] = useState<string | undefined>(undefined);
  const [activeS100Category, setActiveS100Category] = useState<string | undefined>(undefined);
  const [byocSubView, setByocSubView] = useState<'library' | 'free'>('library');
  const [activeImmersionArticle, setActiveImmersionArticle] = useState<ImmersionArticle | null>(
    null
  );

  const [spellingUnits, setSpellingUnits] = useState<ClinicSpellingUnit[]>([]);
  const [outputCards, setOutputCards] = useState<ClinicOutputCard[]>([]);
  const [spineCards, setSpineCards] = useState<V8GuideCard[]>([]);
  const [sentenceBuilderTotal, setSentenceBuilderTotal] = useState(0);
  const [generalChunksTotal, setGeneralChunksTotal] = useState(0);

  useEffect(() => {
    setLocalCourse(course);
  }, [course]);
  useEffect(() => {
    setLocalSub(sub);
  }, [sub]);
  useEffect(() => {
    setLocalLesson(lesson);
  }, [lesson]);
  useEffect(() => {
    setLocalPtab(ptab);
  }, [ptab]);

  const activeCourse = onSelectCourse ? course : localCourse;
  const effectiveSub = onSelectCourse ? sub : localSub;
  const effectiveLesson = onSelectCourse ? lesson : localLesson;
  const effectivePtab = onSelectCourse ? ptab : localPtab;

  useEffect(() => {
    if (!activeCourse) return;
    setLastCourseId(activeCourse);
    try {
      localStorage.setItem(LAST_COURSE_STORAGE_KEY, activeCourse);
    } catch {
      // Ignore storage quota errors
    }
  }, [activeCourse]);

  useEffect(() => {
    let alive = true;
    void migrateLocalStorageIslandsToDexie().catch(() => {});
    void loadV8ClinicSpellingUnits()
      .then((p) => {
        if (alive) setSpellingUnits(p.units);
      })
      .catch(() => {});
    void loadV8ClinicOutputCards()
      .then((p) => {
        if (alive && p) setOutputCards(p.cards);
      })
      .catch(() => {});
    void loadV8FoundationSpine()
      .then((p) => {
        if (alive && p) setSpineCards(p.cards);
      })
      .catch(() => {});
    void loadV8SentenceBuilder()
      .then((p) => {
        if (alive && p) setSentenceBuilderTotal(p.items.length);
      })
      .catch(() => {});
    void loadV8GeneralChunks()
      .then((p) => {
        if (alive && p) setGeneralChunksTotal(p.items.length);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const profile = useLiveQuery(() => db.profile.get('singleton'), []);
  const pureEnglishMode =
    pureEnglishModeProp !== undefined ? pureEnglishModeProp : Boolean(profile?.pureEnglishMode);

  const atomRows = useLiveQuery(() => db.atomProgress.toArray(), []) ?? [];
  const screeningRows = useLiveQuery(() => db.vocabScreening.toArray(), []) ?? [];
  const enrolledVocabCards =
    useLiveQuery(() => db.fsrsCards.where('cardType').equals('vocab').toArray(), []) ?? [];
  const enrolledCollocCards =
    useLiveQuery(() => db.fsrsCards.where('cardType').equals('colloc').toArray(), []) ?? [];
  const allFsrsCardsCount = useLiveQuery(() => db.fsrsCards.count(), []) ?? 0;
  const collocChapters =
    useLiveQuery(() => db.chapterMeta.where('tier').equals('collocation').toArray(), []) ?? [];
  const itemProgressRows = useLiveQuery(() => db.itemProgress.toArray(), []) ?? [];

  const atomStatusMap = useMemo(
    () => new Map(atomRows.map((a) => [a.atomId, a])),
    [atomRows]
  );

  const spineLectures = useMemo(
    () => groupFoundationGuidesByLesson(spineCards, 'syntax_spine'),
    [spineCards]
  );

  const shelfMetrics: Partial<Record<FoundationCourseId, FoundationCourseMetric>> = useMemo(() => {
    const screenedKnown = screeningRows.filter((r) => r.decision === 'known').length;
    const visibleCollocItems =
      collocChapters
        .filter((c) => !(pureEnglishMode && c.examScope === 'ielts'))
        .reduce((sum, c) => sum + c.itemCount, 0) + generalChunksTotal;

    const masteredRoots = atomRows.filter(
      (a) => a.domain === 'vocab' && a.atomId.startsWith('atom:root:') && a.status === 'mastered'
    ).length;

    const phoneticsDone = ['atom:clinic:phonetics_l1_1', 'atom:clinic:phonetics_minimal_pairs'].filter(
      (id) => atomStatusMap.get(id)?.status === 'mastered'
    ).length;

    const generalSpelling = spellingUnits.filter((u) => !IELTS_ONLY_SPELLING_ATOMS.has(u.atomId));
    const generalSpellingTotal = generalSpelling.length || 3;
    const generalSpellingDone = generalSpelling.filter(
      (u) => atomStatusMap.get(u.atomId)?.status === 'mastered'
    ).length;

    const spineTotal = spineLectures.length;
    const spineDone = spineLectures.filter(
      (l) => atomStatusMap.get(l.atomId)?.status === 'mastered'
    ).length;

    const redlinesTotal = outputCards.length;
    const redlinesDone = outputCards.filter(
      (c) => atomStatusMap.get(c.atomId)?.status === 'mastered'
    ).length;

    const sbMastered = itemProgressRows.filter(
      (r) => r.module === 'sentence_builder' && r.status === 'mastered'
    ).length;
    const s100Solved = itemProgressRows.filter(
      (r) => r.module === 'sentences100' && r.status === 'mastered'
    ).length;
    const fausaSolved = itemProgressRows.filter(
      (r) => r.module === 'fausa' && r.status === 'mastered'
    ).length;
    const immersionMastered = itemProgressRows.filter(
      (r) => r.module === 'immersion_library' && r.status === 'mastered'
    ).length;

    return {
      vocab_ladder: {
        metaText:
          screenedKnown > 0
            ? `已收 ${enrolledVocabCards.length} 词 · 熟词 ${screenedKnown}`
            : `已收 ${enrolledVocabCards.length} 词`,
        progressPct: Math.min(100, Math.round((enrolledVocabCards.length / 500) * 100)),
      },
      roots_workshop: {
        metaText: masteredRoots > 0 ? `已练 ${masteredRoots} 组词族` : '45 组核心词族',
        progressPct: Math.min(100, Math.round((masteredRoots / 45) * 100)),
      },
      collocations: {
        metaText:
          visibleCollocItems > 0
            ? `${visibleCollocItems} 组搭配 · 已收 ${enrolledCollocCards.length}`
            : `已收 ${enrolledCollocCards.length} 组`,
        progressPct:
          visibleCollocItems > 0
            ? Math.min(100, Math.round((enrolledCollocCards.length / visibleCollocItems) * 100))
            : 0,
      },
      phonetics: {
        metaText: `已完成 ${phoneticsDone} / 2 项`,
        progressPct: Math.round((phoneticsDone / 2) * 100),
      },
      spelling: {
        metaText: `已通关 ${generalSpellingDone} / ${generalSpellingTotal} 组规律`,
        progressPct: Math.round((generalSpellingDone / generalSpellingTotal) * 100),
      },
      spine: {
        metaText:
          spineTotal > 0 ? `已学 ${spineDone} / ${spineTotal} 讲` : '循序渐进体系课',
        progressPct: spineTotal > 0 ? Math.round((spineDone / spineTotal) * 100) : 0,
      },
      redlines: {
        metaText:
          redlinesTotal > 0 ? `已通关 ${redlinesDone} / ${redlinesTotal} 组` : '5 组中式红线',
        progressPct: redlinesTotal > 0 ? Math.round((redlinesDone / redlinesTotal) * 100) : 0,
      },
      builder: {
        metaText:
          sentenceBuilderTotal > 0
            ? `已练成 ${sbMastered} / ${sentenceBuilderTotal} 句`
            : sbMastered > 0
              ? `已练成 ${sbMastered} 句`
              : '分组主动造句',
        progressPct:
          sentenceBuilderTotal > 0
            ? Math.min(100, Math.round((sbMastered / sentenceBuilderTotal) * 100))
            : 0,
      },
      s100: {
        metaText: `已拆 ${s100Solved} / 100 句`,
        progressPct: Math.min(100, s100Solved),
      },
      fausa: {
        metaText: fausaSolved > 0 ? `已精听 ${fausaSolved} / 78 幕` : '全 26 集 · 78 幕',
        progressPct: fausaSolved > 0 ? Math.min(100, Math.round((fausaSolved / 78) * 100)) : 0,
      },
      byoc: {
        metaText: `已精读 ${immersionMastered} / 16 篇`,
        progressPct: Math.min(100, Math.round((immersionMastered / 16) * 100)),
      },
      vault: {
        metaText: '个人常驻英文网址',
        progressPct: 0,
      },
    };
  }, [
    atomRows,
    atomStatusMap,
    collocChapters,
    enrolledCollocCards.length,
    enrolledVocabCards.length,
    generalChunksTotal,
    itemProgressRows,
    outputCards,
    pureEnglishMode,
    screeningRows,
    sentenceBuilderTotal,
    spellingUnits,
    spineLectures,
  ]);

  const openCourse = (
    nextCourse: FoundationCourseId,
    opts?: {
      sub?: string;
      lesson?: string;
      ptab?: PhoneticsSubTabId;
      actId?: string;
      from?: PracticeOriginId;
    }
  ) => {
    if (onSelectCourse) {
      onSelectCourse(nextCourse, opts);
    } else {
      setLocalCourse(nextCourse);
      setLocalSub(opts?.sub);
      setLocalLesson(opts?.lesson);
      setLocalPtab(opts?.ptab);
    }
  };

  const handleBack = () => {
    if (from === 'today' && onBackToToday) {
      onBackToToday();
      return;
    }
    if (onBackToShelf) {
      onBackToShelf();
      return;
    }
    setLocalCourse(undefined);
  };

  // Default Lobby: 4-Group Course Shelf (12 cards)
  if (!activeCourse) {
    return (
      <FoundationShelfView
        lastCourseId={lastCourseId}
        metrics={shelfMetrics}
        onOpenCourse={(cid) => openCourse(cid)}
        onGoDeck={onGoDeck}
        totalDeckCardsCount={allFsrsCardsCount}
      />
    );
  }

  // Focused Course Studio Page
  return (
    <CourseStudioShell courseId={activeCourse} from={from} onBack={handleBack}>
      {activeCourse === 'vocab_ladder' && (
        <VocabLadderPanel
          initialMode={effectiveSub === 'screener' ? 'screener' : 'ladder'}
          onGoDeck={onGoDeck}
          onNotify={onNotify}
        />
      )}

      {activeCourse === 'roots_workshop' && (
        <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">加载词根词缀工坊...</div>}>
          <RootsWorkshopView onNotify={onNotify} />
        </Suspense>
      )}

      {activeCourse === 'collocations' && (
        <CollocationsPanel
          initialMode={effectiveSub === 'paraphrase' ? 'paraphrase' : undefined}
          pureEnglishMode={pureEnglishMode}
          targetLevel={profile?.targetLevel}
          onGoDeck={onGoDeck}
          onNotify={onNotify}
        />
      )}

      {activeCourse === 'phonetics' && (
        <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">加载语音与真实语流...</div>}>
          <PhoneticsClinicPanel initialSubTab={effectivePtab} onNotify={onNotify} />
        </Suspense>
      )}

      {activeCourse === 'spelling' && (
        <SpellingStudioPanel
          units={spellingUnits}
          atomStatusMap={atomStatusMap}
          pureEnglishMode={pureEnglishMode}
          onOpenClinicAtom={onOpenClinicAtom}
        />
      )}

      {activeCourse === 'spine' && (
        <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">加载语法骨架微课...</div>}>
          <GrammarSpinePanel
            mode="syntax_spine"
            initialCards={spineCards.length > 0 ? spineCards : undefined}
            initialLessonId={effectiveLesson}
            onJumpToCategory={(cat) => {
              setActiveS100Category(cat);
              openCourse('s100');
            }}
            onJumpToBuilderGroup={(groupId) => {
              setActiveBuilderGroupId(groupId);
              openCourse('builder');
            }}
            onNotify={onNotify}
          />
        </Suspense>
      )}

      {activeCourse === 'redlines' && (
        <RedlinesStudioPanel
          cards={outputCards}
          atomStatusMap={atomStatusMap}
          onOpenClinicAtom={onOpenClinicAtom}
          onJumpToBuilder={() => openCourse('builder')}
        />
      )}

      {activeCourse === 'builder' && (
        <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">加载核心微造句...</div>}>
          <SentenceBuilderView
            initialGroupId={activeBuilderGroupId}
            onJumpToSpine={(lessonId) => openCourse('spine', { lesson: lessonId })}
            onNotify={onNotify}
          />
        </Suspense>
      )}

      {activeCourse === 's100' && (
        <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">加载 100 句长难句拆解...</div>}>
          <HundredSentencesView
            initialCategory={activeS100Category}
            initialSpineLessonId={effectiveLesson}
            onOpenSpineLesson={(lessonId) => openCourse('spine', { lesson: lessonId })}
            onNotify={onNotify}
          />
        </Suspense>
      )}

      {activeCourse === 'fausa' && (
        <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">加载《走遍美国》情景对话...</div>}>
          <FamilyAlbumView
            routeActId={activeActId}
            onSelectActRoute={(actId) => onSelectFausaAct(actId)}
            onNotify={onNotify}
          />
        </Suspense>
      )}

      {activeCourse === 'byoc' && (
        <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">加载精读库与自由导入...</div>}>
          <div className="space-y-4">
            {byocSubView === 'library' && !activeImmersionArticle ? (
              <ImmersionLibraryShelf
                onSelectArticle={(article) => setActiveImmersionArticle(article)}
                onSwitchToFreeImport={() => {
                  setActiveImmersionArticle(null);
                  setByocSubView('free');
                }}
              />
            ) : (
              <div className="space-y-3">
                {!activeImmersionArticle && (
                  <button
                    type="button"
                    onClick={() => setByocSubView('library')}
                    className="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-blue-500 text-xs font-bold text-slate-700 dark:text-slate-200 transition"
                  >
                    ← 返回精选分级精读库（16 篇）
                  </button>
                )}
                <ByocStudioView
                  initialArticle={activeImmersionArticle}
                  onBackToLibrary={
                    activeImmersionArticle ? () => setActiveImmersionArticle(null) : undefined
                  }
                  onNotify={onNotify}
                />
              </div>
            )}
          </div>
        </Suspense>
      )}

      {activeCourse === 'vault' && (
        <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">加载个人英文书签...</div>}>
          <BookmarkVaultView onNotify={onNotify} />
        </Suspense>
      )}
    </CourseStudioShell>
  );
};
