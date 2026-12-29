import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  BookOpen,
  CheckCircle2,
  Compass,
  Headphones,
  Mic,
  PenTool,
} from 'lucide-react';
import { lazyWithRetry } from '../../app/lazyWithRetry';
import type { IeltsSkillTabId } from '../../app/Router';
import { ContextualTutorDrawer } from '../../components/ContextualTutorDrawer';
import {
  db,
  loadV8IeltsDrills,
  loadV8IeltsGuides,
  recordItemOutcome,
  recordMistakeEvent,
} from '../../db/db';
import { DRILL_KIND_LABELS, ScaffoldedDrillRenderer } from '../drills/registry';
import type { ScaffoldedDrill } from '../../types/curriculum';
import type { ErrorTag, UserProfileRecord } from '../../types/pack';
import type {
  V8GuideCard,
  V8IeltsDrillEntry,
  V8IeltsDrillsPack,
  V8IeltsGuidesPack,
} from '../../types/v8';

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
const IeltsStrategyCoursePanel = lazyWithRetry(() =>
  import('./IeltsStrategyCoursePanel').then((m) => ({
    default: m.IeltsStrategyCoursePanel,
  }))
);

type RealSkillId = Exclude<IeltsSkillTabId, 'overview'>;

interface ExtractedDrillTutorMeta {
  stem: string;
  passageOrTranscript: string;
  target: string;
  officialExplanation: string;
  errorTags: ErrorTag[];
}

function extractDrillTutorMeta(
  drill: ScaffoldedDrill,
  skill: RealSkillId
): ExtractedDrillTutorMeta {
  switch (drill.kind) {
    case 'sentence_dictation':
      return {
        stem: drill.template,
        passageOrTranscript: drill.speakText,
        target: drill.expectedWords.join(' / '),
        officialExplanation: [
          `标准填词：${drill.expectedWords.join(' / ')}`,
          drill.phoneticTip ? `听辨要点：${drill.phoneticTip}` : '',
        ]
          .filter(Boolean)
          .join('；'),
        errorTags: ['listening_distractor'],
      };
    case 'guided_listening_cloze':
      return {
        stem: `${drill.contextBefore} ______ ${drill.contextAfter}`.trim(),
        passageOrTranscript: drill.speakText,
        target: drill.answers[0] || '',
        officialExplanation: `标准拼写：${drill.answers.join(' / ')}。审题预判：${drill.grammarTip}`,
        errorTags: ['plural_omission'],
      };
    case 'gap_completion': {
      const scriptTxt = drill.audioScript
        ? drill.audioScript.map((l) => `${l.speaker}: ${l.text}`).join('\n')
        : '';
      const targetAns = drill.answers.map((alts) => alts[0] || '').join(' / ');
      return {
        stem: `[字数限制 ${drill.wordLimit}] ${drill.template}`,
        passageOrTranscript: drill.passage || scriptTxt,
        target: targetAns,
        officialExplanation: [
          `标准答案：${targetAns}`,
          drill.explanation || '',
        ]
          .filter(Boolean)
          .join('。'),
        errorTags: [
          drill.source === 'listening' ? 'listening_wordlimit' : 'reading_anchor_miss',
        ],
      };
    }
    case 'mcq_single': {
      const scriptTxt = drill.audioScript
        ? drill.audioScript.map((l) => `${l.speaker}: ${l.text}`).join('\n')
        : '';
      return {
        stem: drill.questions
          .map((q, i) => `Q${i + 1}. ${q.prompt} (${q.options.join(' / ')})`)
          .join('\n'),
        passageOrTranscript: drill.passage || scriptTxt,
        target: drill.questions
          .map((q) => q.options[q.correctIndex] || '')
          .join(' | '),
        officialExplanation: drill.questions
          .map((q, i) => `Q${i + 1} 正解：${q.options[q.correctIndex] || ''} — ${q.explanation}`)
          .join('\n'),
        errorTags: [skill === 'listening' ? 'listening_distractor' : 'synonym_paraphrase'],
      };
    }
    case 'mcq_multi': {
      const scriptTxt = drill.audioScript
        ? drill.audioScript.map((l) => `${l.speaker}: ${l.text}`).join('\n')
        : '';
      const corr = drill.correctIndices.map((ci) => drill.options[ci] || '').join(' + ');
      return {
        stem: `${drill.prompt} (${drill.options.join(' / ')})`,
        passageOrTranscript: drill.passage || scriptTxt,
        target: corr,
        officialExplanation: `正解组合：${corr}。${drill.explanation}`,
        errorTags: [skill === 'listening' ? 'listening_distractor' : 'synonym_paraphrase'],
      };
    }
    case 'map_labelling':
      return {
        stem: drill.questions.map((q, i) => `Q${i + 1}. ${q.place}`).join(' / '),
        passageOrTranscript: drill.audioScript
          .map((l) => `${l.speaker}: ${l.text}`)
          .join('\n'),
        target: drill.questions.map((q) => `${q.place}: [${q.answerLetter}]`).join(' | '),
        officialExplanation: drill.questions
          .map((q) => `${q.place} -> [${q.answerLetter}] ${q.explanation}`)
          .join('；'),
        errorTags: ['listening_distractor'],
      };
    case 'matching':
    case 'matching_headings': {
      const scriptTxt =
        drill.kind === 'matching' && drill.audioScript
          ? drill.audioScript.map((l) => `${l.speaker}: ${l.text}`).join('\n')
          : '';
      const paraTxt = drill.paragraphs
        ? drill.paragraphs.map((p) => `[${p.label}] ${p.text}`).join('\n')
        : '';
      const targetStr = drill.items
        .map((it, idx) => `${it} -> ${drill.options[drill.answer[idx]] || ''}`)
        .join(' | ');
      return {
        stem: `${drill.title}：${drill.items.join(' / ')}`,
        passageOrTranscript: paraTxt || scriptTxt,
        target: targetStr,
        officialExplanation: `标准配对：${targetStr}。${drill.explanation}`,
        errorTags: [skill === 'listening' ? 'listening_distractor' : 'synonym_paraphrase'],
      };
    }
    case 'tfng_guided':
      return {
        stem: drill.statement,
        passageOrTranscript: drill.passageSnippet,
        target: drill.answer,
        officialExplanation: `标准判定：${drill.answer}（证据句：${drill.evidencePhrase}）。${drill.explanation}`,
        errorTags: ['tfng_overinference'],
      };
    case 'multi_question_passage':
      return {
        stem: drill.questions.map((q, i) => `Q${i + 1}. ${q.prompt}`).join('\n'),
        passageOrTranscript: drill.paragraphs.map((p) => `[${p.label}] ${p.text}`).join('\n'),
        target: drill.questions
          .map((q, i) => `Q${i + 1}: ${q.options[q.correctIndex] || ''}`)
          .join(' | '),
        officialExplanation: drill.questions
          .map((q, i) => `Q${i + 1} (${q.options[q.correctIndex] || ''})：${q.explanation}`)
          .join('\n'),
        errorTags: ['synonym_paraphrase'],
      };
    case 'reading_endurance_sprint':
      return {
        stem: `${drill.title}（共 ${drill.questions.length} 题）`,
        passageOrTranscript: drill.paragraphs.map((p) => `[${p.label}] ${p.text}`).join('\n'),
        target: `${drill.questions.length} 题综合长篇冲刺`,
        officialExplanation: '请结合各题证据句复盘同义改写与绝对词陷阱。',
        errorTags: ['reading_anchor_miss'],
      };
    case 'causal_chain_builder':
      return {
        stem: `${drill.theme}：${drill.zhChain.join(' -> ')}`,
        passageOrTranscript: drill.sentenceTemplate,
        target: drill.fullModelSentence,
        officialExplanation: `标准论证范句：${drill.fullModelSentence}`,
        errorTags: ['ielts:writing_cohesion'],
      };
    case 'paragraph_writing':
      return {
        stem: drill.prompt,
        passageOrTranscript: drill.modelParagraph,
        target: drill.mustUse.join(', '),
        officialExplanation: `高分参考段落：${drill.modelParagraph}`,
        errorTags: ['ielts:writing_task_response'],
      };
    case 'dictogloss':
      return {
        stem: `${drill.title}（${drill.paragraph.zhSummary}）`,
        passageOrTranscript: drill.paragraph.text,
        target: drill.paragraph.blanks.map((b) => b.answer).join(' / '),
        officialExplanation: `范文原段：${drill.paragraph.text}`,
        errorTags: ['synonym_paraphrase'],
      };
    case 'speaking_short_shadow':
      return {
        stem: drill.zhIdea,
        passageOrTranscript: drill.shortSentences.map((s) => s.en).join(' '),
        target: drill.shortSentences.map((s) => s.en).join(' '),
        officialExplanation: drill.shortSentences.map((s) => `${s.en} (${s.zh})`).join(' | '),
        errorTags: ['ielts:speaking_fluency'],
      };
    default:
      return {
        stem: DRILL_KIND_LABELS[drill.kind] || drill.kind,
        passageOrTranscript: '',
        target: DRILL_KIND_LABELS[drill.kind] || drill.kind,
        officialExplanation: '请核对标准答案与题干同义替换。',
        errorTags: ['synonym_paraphrase'],
      };
  }
}

function captureDomUserAnswer(host: HTMLElement | null): string {
  if (!host) return '';
  const inputs = Array.from(
    host.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input[type="text"], textarea')
  )
    .map((el) => el.value.trim())
    .filter(Boolean);
  if (inputs.length > 0) return inputs.join(' / ');
  return '';
}
type SkillMode = 'course' | 'arena' | 'part34' | 'drills';
type ReadingTierTab = 'warmup_short' | 'medium_450' | 'full_800';
type SpeakingSubMode = 'studio' | 'mother_tree' | 'fluency_432' | 'archive';

interface PendingIeltsJump {
  targetSkill: RealSkillId;
  skillMode: SkillMode;
  courseLessonId?: string;
  drillLessonId?: string;
  readingTierTab?: ReadingTierTab;
  speakingSubMode?: SpeakingSubMode;
}

export interface IeltsHubViewProps {
  skill: IeltsSkillTabId;
  profile?: UserProfileRecord;
  useSoftKeyboard: boolean;
  externalKeyboardDetected?: boolean;
  onSelectSkill: (skill: IeltsSkillTabId) => void;
  onOpenStageZero: (mode: 'guide' | 'cat_quiz') => void;
  onOpenCambridgeModal: () => void;
  onOpenClinicAtom?: (atomId: string, ieltsSkill?: IeltsSkillTabId) => void;
  onNotify: (msg: string) => void;
  /** Optional preloaded packs (used by unit tests to avoid network fetch) */
  initialGuidesPack?: V8IeltsGuidesPack;
  initialDrillsPack?: V8IeltsDrillsPack;
}

const IELTS_TABS: Array<{
  id: IeltsSkillTabId;
  Icon: React.ComponentType<{ className?: string }>;
  label: string;
}> = [
  { id: 'overview', Icon: Compass, label: '测试与概览' },
  { id: 'listening', Icon: Headphones, label: '听力' },
  { id: 'reading', Icon: BookOpen, label: '阅读' },
  { id: 'writing', Icon: PenTool, label: '写作' },
  { id: 'speaking', Icon: Mic, label: '口语' },
];

const FALLBACK_LECTURE_COUNTS: Record<RealSkillId, number> = {
  listening: 17,
  reading: 13,
  writing: 13,
  speaking: 5,
};

const FALLBACK_DRILL_COUNTS: Record<RealSkillId, number> = {
  listening: 39,
  reading: 44,
  writing: 39,
  speaking: 8,
};

function stripLegacyExamSuffix(title: string): string {
  return title
    .replace(/\s*&\s*第\s*[一二三四五六七八九十\d]+\s*阶通关考/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function uniqueLessonIds(cards: V8GuideCard[]): string[] {
  const seen = new Set<string>();
  const ordered: string[] = [];
  for (const c of cards) {
    if (!seen.has(c.sourceLessonId)) {
      seen.add(c.sourceLessonId);
      ordered.push(c.sourceLessonId);
    }
  }
  return ordered;
}

/**
 * L3 IELTS Arena (V8.4):
 * Closed pedagogical loop: Overview 2x2 Map -> 3-Tier Strategy Course (48 lectures / 144 cards)
 * -> Direct Lecture-Linked Drills Bank (130 interactive drills with kind/lesson filter & directory)
 * -> Long-form Academic Listening, 450/800w Graded Reading, Writing Revision, and Speaking Studio/Tree/4-3-2.
 */
export const IeltsHubView: React.FC<IeltsHubViewProps> = ({
  skill,
  profile,
  useSoftKeyboard,
  externalKeyboardDetected = false,
  onSelectSkill,
  onOpenStageZero,
  onOpenCambridgeModal,
  onOpenClinicAtom,
  onNotify,
  initialGuidesPack,
  initialDrillsPack,
}) => {
  const [guidesPack, setGuidesPack] = useState<V8IeltsGuidesPack | null>(
    initialGuidesPack ?? null
  );
  const [drillsPack, setDrillsPack] = useState<V8IeltsDrillsPack | null>(
    initialDrillsPack ?? null
  );

  const [skillMode, setSkillMode] = useState<SkillMode>('course');
  const [courseLessonId, setCourseLessonId] = useState<string | undefined>(undefined);
  const [drillKindFilter, setDrillKindFilter] = useState<string>('all');
  const [drillLessonFilter, setDrillLessonFilter] = useState<string>('all');
  const [activeDrillIdx, setActiveDrillIdx] = useState(0);
  const [drillSolved, setDrillSolved] = useState(false);
  const [terminalDrillUserAnswer, setTerminalDrillUserAnswer] = useState<string>('');
  const drillHostRef = useRef<HTMLDivElement | null>(null);
  const [readingTierTab, setReadingTierTab] = useState<ReadingTierTab | undefined>(undefined);
  const [speakingSubMode, setSpeakingSubMode] = useState<SpeakingSubMode | undefined>(undefined);

  // Preserves cross-skill/cross-mode jump state so useEffect([skill]) does not clobber it
  const pendingJumpRef = useRef<PendingIeltsJump | null>(null);

  const guideProgressRows = useLiveQuery(
    () => db.itemProgress.where('module').equals('guide').toArray(),
    []
  );
  const drillProgressRows = useLiveQuery(
    () => db.itemProgress.where('module').equals('drill').toArray(),
    []
  );

  const masteredGuideSet = useMemo(
    () =>
      new Set(
        (guideProgressRows || [])
          .filter((r) => r.status === 'mastered')
          .map((r) => r.itemId)
      ),
    [guideProgressRows]
  );

  const masteredDrillSet = useMemo(
    () =>
      new Set(
        (drillProgressRows || [])
          .filter((r) => r.status === 'mastered')
          .map((r) => r.itemId)
      ),
    [drillProgressRows]
  );

  useEffect(() => {
    if (initialGuidesPack) {
      setGuidesPack(initialGuidesPack);
    }
    if (initialDrillsPack) {
      setDrillsPack(initialDrillsPack);
    }
    if (initialGuidesPack && initialDrillsPack) return;

    let alive = true;
    if (!initialGuidesPack) {
      void loadV8IeltsGuides().then((g) => {
        if (alive) setGuidesPack(g);
      });
    }
    if (!initialDrillsPack) {
      void loadV8IeltsDrills().then((d) => {
        if (alive) setDrillsPack(d);
      });
    }
    return () => {
      alive = false;
    };
  }, [initialGuidesPack, initialDrillsPack]);

  const applyJumpState = (jump: PendingIeltsJump) => {
    setSkillMode(jump.skillMode);
    setCourseLessonId(jump.courseLessonId);
    setDrillKindFilter('all');
    setDrillLessonFilter(jump.drillLessonId || 'all');
    setActiveDrillIdx(0);
    setDrillSolved(false);
    setReadingTierTab(jump.readingTierTab);
    setSpeakingSubMode(jump.speakingSubMode);
  };

  const triggerJump = (jump: PendingIeltsJump) => {
    if (skill === jump.targetSkill) {
      pendingJumpRef.current = null;
      applyJumpState(jump);
    } else {
      pendingJumpRef.current = jump;
      onSelectSkill(jump.targetSkill);
    }
  };

  useEffect(() => {
    const pending = pendingJumpRef.current;
    if (pending && pending.targetSkill === skill) {
      pendingJumpRef.current = null;
      applyJumpState(pending);
      return;
    }
    // Normal manual skill switch: reset cleanly to first-class Strategy Course
    pendingJumpRef.current = null;
    setSkillMode('course');
    setCourseLessonId(undefined);
    setDrillKindFilter('all');
    setDrillLessonFilter('all');
    setActiveDrillIdx(0);
    setDrillSolved(false);
    setReadingTierTab(undefined);
    setSpeakingSubMode(undefined);
  }, [skill]);

  const currentGuides: V8GuideCard[] = useMemo(
    () => (skill !== 'overview' && guidesPack ? guidesPack.skillGuides[skill] || [] : []),
    [skill, guidesPack]
  );

  const currentDrills: V8IeltsDrillEntry[] = useMemo(
    () => (skill !== 'overview' && drillsPack ? drillsPack.drills[skill] || [] : []),
    [skill, drillsPack]
  );

  const currentLectureCount = useMemo(() => {
    if (skill === 'overview') return 0;
    const ids = uniqueLessonIds(currentGuides);
    return ids.length > 0 ? ids.length : FALLBACK_LECTURE_COUNTS[skill];
  }, [skill, currentGuides]);

  const currentDrillCount =
    skill === 'overview'
      ? 0
      : currentDrills.length > 0
        ? currentDrills.length
        : FALLBACK_DRILL_COUNTS[skill];

  // Drills bank filters (by kind & by sourceLessonId)
  const drillKindOptions = useMemo(() => {
    const counts = new Map<V8IeltsDrillEntry['drill']['kind'], number>();
    for (const d of currentDrills) {
      const k = d.drill.kind;
      counts.set(k, (counts.get(k) || 0) + 1);
    }
    return Array.from(counts.entries()).map(([kind, count]) => ({
      kind,
      label: DRILL_KIND_LABELS[kind] || kind,
      count,
    }));
  }, [currentDrills]);

  const drillLessonOptions = useMemo(() => {
    const map = new Map<string, { lessonId: string; title: string; count: number }>();
    for (const d of currentDrills) {
      const existing = map.get(d.sourceLessonId);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(d.sourceLessonId, {
          lessonId: d.sourceLessonId,
          title: stripLegacyExamSuffix(d.lessonTitle),
          count: 1,
        });
      }
    }
    return Array.from(map.values());
  }, [currentDrills]);

  const filteredDrills = useMemo(() => {
    return currentDrills.filter((d) => {
      if (drillLessonFilter !== 'all' && d.sourceLessonId !== drillLessonFilter) {
        return false;
      }
      if (drillKindFilter !== 'all' && (d.drill.kind || d.kind) !== drillKindFilter) {
        return false;
      }
      return true;
    });
  }, [currentDrills, drillKindFilter, drillLessonFilter]);

  const safeDrillIdx =
    filteredDrills.length > 0
      ? Math.min(activeDrillIdx, filteredDrills.length - 1)
      : 0;
  const activeDrill = filteredDrills[safeDrillIdx] || null;

  useEffect(() => {
    setDrillSolved(false);
    setTerminalDrillUserAnswer('');
  }, [activeDrill?.drillId]);

  // Overview 2x2 skill progress stats
  const overviewSkillStats = useMemo(() => {
    const skills: RealSkillId[] = ['listening', 'reading', 'writing', 'speaking'];
    const result = {} as Record<
      RealSkillId,
      { guidesDone: number; guidesTotal: number; drillsDone: number; drillsTotal: number }
    >;
    for (const s of skills) {
      const gCards = guidesPack?.skillGuides[s] || [];
      const lessonIds = uniqueLessonIds(gCards);
      const guidesTotal = lessonIds.length > 0 ? lessonIds.length : FALLBACK_LECTURE_COUNTS[s];
      const guidesDone = lessonIds.filter((id) => masteredGuideSet.has(id)).length;

      const dList = drillsPack?.drills[s] || [];
      const drillsTotal = dList.length > 0 ? dList.length : FALLBACK_DRILL_COUNTS[s];
      const drillsDone = dList.filter((d) => masteredDrillSet.has(d.drillId)).length;

      result[s] = { guidesDone, guidesTotal, drillsDone, drillsTotal };
    }
    return result;
  }, [guidesPack, drillsPack, masteredGuideSet, masteredDrillSet]);

  const defaultReadingToMedium =
    (profile?.catProfile?.dimLevels.vocab ?? 0) >= 2 &&
    (profile?.catProfile?.dimLevels.grammar ?? 0) >= 2;

  const subModeTabs: Array<{ id: SkillMode; label: string }> =
    skill === 'listening'
      ? [
          { id: 'course', label: `📘 系统方法课 (${currentLectureCount} 讲)` },
          { id: 'part34', label: '🎧 Part 3/4 学术精听 (6 篇)' },
          { id: 'drills', label: `🎯 真题型互动 (${currentDrillCount} 题)` },
          { id: 'arena', label: '✍️ 语境拼写听写' },
        ]
      : skill === 'reading'
        ? [
            { id: 'course', label: `📘 系统方法课 (${currentLectureCount} 讲)` },
            { id: 'arena', label: '📖 精定位与 450/800 词长文' },
            { id: 'drills', label: `🎯 真题型互动 (${currentDrillCount} 题)` },
          ]
        : skill === 'writing'
          ? [
              { id: 'course', label: `📘 系统方法课 (${currentLectureCount} 讲)` },
              { id: 'arena', label: '✍️ 写作与修改工作台' },
              { id: 'drills', label: `🎯 真题型互动 (${currentDrillCount} 题)` },
            ]
          : skill === 'speaking'
            ? [
                { id: 'course', label: `📘 系统方法课 (${currentLectureCount} 讲)` },
                { id: 'arena', label: '🎙️ 录音室 · 母题树 · 4-3-2' },
                { id: 'drills', label: `🎯 真题型互动 (${currentDrillCount} 题)` },
              ]
            : [];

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
                data-ielts-skill-tab={t.id}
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

      {/* 1. OVERVIEW: Top 3 Tools + 2x2 Four-Skill Combat Map */}
      {skill === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm">
            <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
              <div className="text-base font-extrabold">🧭 3 分钟四项水平测试</div>
              <p className="text-slate-500 text-xs leading-relaxed">
                四项自适应测试（词汇 / 语法 / 听辨 / 逻辑），测完后已达标的基础练习会自动标为已达标，省去重复刷基础。
              </p>
              <div className="text-xs font-mono text-blue-600 dark:text-blue-400">
                当前估分：{profile?.catProfile?.estimatedBand || '尚未测评'}
              </div>
              <button
                type="button"
                onClick={() => onOpenStageZero('cat_quiz')}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
              >
                {profile?.catProfile ? '重新做水平测试' : '开始 3 分钟水平测试'}
              </button>
            </div>

            <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
              <div className="text-base font-extrabold">📖 雅思算分与田忌赛马指南</div>
              <p className="text-slate-500 text-xs leading-relaxed">
                1 分钟看懂总分 0.25 进位规律、目标 6.5/7.0/7.5 四科容错配分与常见丢分点。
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
              <div className="text-base font-extrabold">📓 线下模考错题录入</div>
              <p className="text-slate-500 text-xs leading-relaxed">
                线下做完纸笔或机考套题后，30 秒记下错词、短语与错因，自动加入复习本并更新薄弱项提醒。系统内方法课、学术精听与分级阅读用于打通考法与定向补洞；全真 40 题模考冲刺建议配合正版剑桥雅思真题，做完在此录入错因即可自动联动每日补漏。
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

          {/* 2x2 Four-Skill IELTS Combat Map */}
          <div data-ielts-overview-map="true" className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                  🗺️ 雅思四科实战地图
                </h2>
                <p className="text-xs text-slate-500">
                  看懂全貌 → 按阶段学方法（图解+随堂测）→ 趁热做本讲配套真题 → 长篇/口语实战
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {/* Listening Card */}
              <div
                data-overview-skill-card="listening"
                className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="p-2 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                      <Headphones className="w-4 h-4" />
                    </span>
                    <div>
                      <div className="text-sm sm:text-base font-extrabold">听力 · Listening</div>
                      <div className="text-[11px] text-slate-500">
                        生存排雷 → Part 2–4 全题型 → 学术精听
                      </div>
                    </div>
                  </div>
                  <div className="text-right font-mono text-[11px] space-y-0.5 shrink-0">
                    <div className="text-emerald-700 dark:text-emerald-300 font-bold">
                      方法课 {overviewSkillStats.listening.guidesDone} / {overviewSkillStats.listening.guidesTotal} 讲
                    </div>
                    <div className="text-slate-500">
                      题库 {overviewSkillStats.listening.drillsDone} / {overviewSkillStats.listening.drillsTotal} 题
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    data-overview-jump="listening:course"
                    onClick={() => triggerJump({ targetSkill: 'listening', skillMode: 'course' })}
                    className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition"
                  >
                    📘 系统方法课
                  </button>
                  <button
                    type="button"
                    data-overview-jump="listening:part34"
                    onClick={() => triggerJump({ targetSkill: 'listening', skillMode: 'part34' })}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-500 font-bold transition"
                  >
                    🎧 Part 3/4 学术精听
                  </button>
                  <button
                    type="button"
                    data-overview-jump="listening:drills"
                    onClick={() => triggerJump({ targetSkill: 'listening', skillMode: 'drills' })}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-indigo-500 font-bold transition"
                  >
                    🎯 多题型题库
                  </button>
                </div>
              </div>

              {/* Reading Card */}
              <div
                data-overview-skill-card="reading"
                className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                      <BookOpen className="w-4 h-4" />
                    </span>
                    <div>
                      <div className="text-sm sm:text-base font-extrabold">阅读 · Reading</div>
                      <div className="text-[11px] text-slate-500">
                        同义密码 → 八大题型 → 450/800 词长文
                      </div>
                    </div>
                  </div>
                  <div className="text-right font-mono text-[11px] space-y-0.5 shrink-0">
                    <div className="text-emerald-700 dark:text-emerald-300 font-bold">
                      方法课 {overviewSkillStats.reading.guidesDone} / {overviewSkillStats.reading.guidesTotal} 讲
                    </div>
                    <div className="text-slate-500">
                      题库 {overviewSkillStats.reading.drillsDone} / {overviewSkillStats.reading.drillsTotal} 题
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    data-overview-jump="reading:course"
                    onClick={() => triggerJump({ targetSkill: 'reading', skillMode: 'course' })}
                    className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition"
                  >
                    📘 系统方法课
                  </button>
                  <button
                    type="button"
                    data-overview-jump="reading:medium_450"
                    onClick={() =>
                      triggerJump({
                        targetSkill: 'reading',
                        skillMode: 'arena',
                        readingTierTab: 'medium_450',
                      })
                    }
                    className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-emerald-500 font-bold transition"
                  >
                    📖 450/800 词分级长文
                  </button>
                  <button
                    type="button"
                    data-overview-jump="reading:drills"
                    onClick={() => triggerJump({ targetSkill: 'reading', skillMode: 'drills' })}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-indigo-500 font-bold transition"
                  >
                    🎯 真题型题库
                  </button>
                </div>
              </div>

              {/* Writing Card */}
              <div
                data-overview-skill-card="writing"
                className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="p-2 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                      <PenTool className="w-4 h-4" />
                    </span>
                    <div>
                      <div className="text-sm sm:text-base font-extrabold">写作 · Writing</div>
                      <div className="text-[11px] text-slate-500">
                        Task 1 五大图表 → Task 2 因果链 → 写作修改
                      </div>
                    </div>
                  </div>
                  <div className="text-right font-mono text-[11px] space-y-0.5 shrink-0">
                    <div className="text-emerald-700 dark:text-emerald-300 font-bold">
                      方法课 {overviewSkillStats.writing.guidesDone} / {overviewSkillStats.writing.guidesTotal} 讲
                    </div>
                    <div className="text-slate-500">
                      题库 {overviewSkillStats.writing.drillsDone} / {overviewSkillStats.writing.drillsTotal} 题
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    data-overview-jump="writing:course"
                    onClick={() => triggerJump({ targetSkill: 'writing', skillMode: 'course' })}
                    className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition"
                  >
                    📘 系统方法课
                  </button>
                  <button
                    type="button"
                    data-overview-jump="writing:arena"
                    onClick={() => triggerJump({ targetSkill: 'writing', skillMode: 'arena' })}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-500 font-bold transition"
                  >
                    ✍️ 写作修改工作台
                  </button>
                  <button
                    type="button"
                    data-overview-jump="writing:drills"
                    onClick={() => triggerJump({ targetSkill: 'writing', skillMode: 'drills' })}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-indigo-500 font-bold transition"
                  >
                    🎯 段落与因果链
                  </button>
                </div>
              </div>

              {/* Speaking Card */}
              <div
                data-overview-skill-card="speaking"
                className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="p-2 rounded-xl bg-amber-500/12 text-amber-600 dark:text-amber-400">
                      <Mic className="w-4 h-4" />
                    </span>
                    <div>
                      <div className="text-sm sm:text-base font-extrabold">口语 · Speaking</div>
                      <div className="text-[11px] text-slate-500">
                        5 讲方法路径 → Part 2 母题串题树 → 4-3-2 提速
                      </div>
                    </div>
                  </div>
                  <div className="text-right font-mono text-[11px] space-y-0.5 shrink-0">
                    <div className="text-emerald-700 dark:text-emerald-300 font-bold">
                      方法课 {overviewSkillStats.speaking.guidesDone} / {overviewSkillStats.speaking.guidesTotal} 讲
                    </div>
                    <div className="text-slate-500">
                      题库 {overviewSkillStats.speaking.drillsDone} / {overviewSkillStats.speaking.drillsTotal} 题
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    data-overview-jump="speaking:course"
                    onClick={() => triggerJump({ targetSkill: 'speaking', skillMode: 'course' })}
                    className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition"
                  >
                    📘 系统方法课
                  </button>
                  <button
                    type="button"
                    data-overview-jump="speaking:mother_tree"
                    onClick={() =>
                      triggerJump({
                        targetSkill: 'speaking',
                        skillMode: 'arena',
                        speakingSubMode: 'mother_tree',
                      })
                    }
                    className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-emerald-500 font-bold transition"
                  >
                    🌳 Part 2 母题串题树
                  </button>
                  <button
                    type="button"
                    data-overview-jump="speaking:fluency_432"
                    onClick={() =>
                      triggerJump({
                        targetSkill: 'speaking',
                        skillMode: 'arena',
                        speakingSubMode: 'fluency_432',
                      })
                    }
                    className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-amber-500 font-bold transition"
                  >
                    ⚡ 4-3-2 提速练
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. FOUR-SKILL WORKSHOPS */}
      {skill !== 'overview' && (
        <div className="space-y-4">
          {/* Top toolbar: First-class Mode Tabs per Skill */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div
              data-ielts-submode-bar={skill}
              className="inline-flex flex-wrap rounded-xl bg-slate-100 dark:bg-slate-800 p-1 text-xs font-bold gap-0.5"
            >
              {subModeTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  data-ielts-submode-btn={tab.id}
                  onClick={() => setSkillMode(tab.id)}
                  className={`px-3.5 py-1.5 rounded-lg transition ${
                    skillMode === tab.id
                      ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-2xs'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* V8.4a Section 1 Format Redline Quick Entry (Listening only, returns to #/ielts/listening) */}
          {skill === 'listening' && onOpenClinicAtom && (
            <div
              data-ielts-listening-section1-entry="true"
              className="p-3.5 rounded-2xl border border-amber-500/30 bg-amber-50/70 dark:bg-amber-950/20 flex flex-wrap items-center justify-between gap-2.5 text-xs"
            >
              <div className="space-y-0.5 min-w-0">
                <div className="font-extrabold text-slate-900 dark:text-white">
                  Section 1 填表格式红线（数字金额 / 日期星期 / 英式邮编）
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-300">
                  雅思听力 Part 1 高频失分点专项，练完直接返回当前听力面板。
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                {[
                  { atomId: 'atom:clinic:spell_numbers_currency', label: '数字金额' },
                  { atomId: 'atom:clinic:spell_dates_days', label: '日期星期' },
                  { atomId: 'atom:clinic:spell_letters_postcodes', label: '英式邮编' },
                ].map((item) => (
                  <button
                    key={item.atomId}
                    type="button"
                    data-ielts-section1-btn={item.atomId}
                    onClick={() => onOpenClinicAtom(item.atomId, 'listening')}
                    className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-amber-400/50 hover:border-amber-500 text-amber-800 dark:text-amber-300 font-bold transition"
                  >
                    {item.label} →
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Mode 1: First-Class 3-Tier Strategy Course */}
          {skillMode === 'course' && (
            <Suspense
              fallback={
                <div className="p-8 text-center text-xs text-slate-500">
                  正在加载系统方法课...
                </div>
              }
            >
              <IeltsStrategyCoursePanel
                skill={skill}
                guides={currentGuides}
                drills={currentDrills}
                profile={profile}
                initialLessonId={courseLessonId}
                onJumpToLessonDrills={(lessonId) =>
                  triggerJump({
                    targetSkill: skill,
                    skillMode: 'drills',
                    drillLessonId: lessonId,
                  })
                }
                onJumpToListeningDictation={
                  skill === 'listening'
                    ? () => triggerJump({ targetSkill: 'listening', skillMode: 'arena' })
                    : undefined
                }
                onJumpToSpeakingMotherTree={
                  skill === 'speaking'
                    ? () =>
                        triggerJump({
                          targetSkill: 'speaking',
                          skillMode: 'arena',
                          speakingSubMode: 'mother_tree',
                        })
                    : undefined
                }
                onNotify={onNotify}
              />
            </Suspense>
          )}

          {/* Mode 2: Core Skill Workshop */}
          {skillMode === 'arena' && (
            <Suspense
              fallback={
                <div className="p-8 text-center text-xs text-slate-500">
                  加载专项练习...
                </div>
              }
            >
              {skill === 'listening' && (
                <ListeningView
                  profile={profile}
                  useSoftKeyboard={useSoftKeyboard}
                  onNotify={onNotify}
                />
              )}
              {skill === 'reading' && (
                <ReadingView
                  initialTierTab={readingTierTab}
                  defaultToMedium={defaultReadingToMedium}
                  useSoftKeyboard={useSoftKeyboard}
                  onNotify={onNotify}
                />
              )}
              {skill === 'writing' && <WritingView onNotify={onNotify} />}
              {skill === 'speaking' && (
                <SpeakingView initialSubMode={speakingSubMode} onNotify={onNotify} />
              )}
            </Suspense>
          )}

          {/* Mode 3: V8.2 Academic Listening Part 3/4 Coherent Passages */}
          {skill === 'listening' && skillMode === 'part34' && (
            <Suspense
              fallback={
                <div className="p-8 text-center text-xs text-slate-500">
                  加载 Part 3/4 学术精听练习...
                </div>
              }
            >
              <AcademicListeningPanel
                useSoftKeyboard={useSoftKeyboard}
                onNotify={onNotify}
              />
            </Suspense>
          )}

          {/* Mode 4: Upgraded 130-Item Interactive Drills Bank */}
          {skillMode === 'drills' && (
            <div data-ielts-drills-bank={skill} className="space-y-4">
              {/* Filter Bar: Kind Pills + Lesson Filter + Progress */}
              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      data-drill-kind-pill="all"
                      onClick={() => {
                        setDrillKindFilter('all');
                        setDrillLessonFilter('all');
                        setActiveDrillIdx(0);
                        setDrillSolved(false);
                      }}
                      className={`px-2.5 py-1 rounded-lg font-bold transition ${
                        drillKindFilter === 'all' && drillLessonFilter === 'all'
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-slate-700'
                      }`}
                    >
                      全部 ({currentDrills.length})
                    </button>
                    {drillKindOptions.map((opt) => (
                      <button
                        key={opt.kind}
                        type="button"
                        data-drill-kind-pill={opt.kind}
                        onClick={() => {
                          setDrillKindFilter(opt.kind);
                          setDrillLessonFilter('all');
                          setActiveDrillIdx(0);
                          setDrillSolved(false);
                        }}
                        className={`px-2.5 py-1 rounded-lg font-bold transition ${
                          drillKindFilter === opt.kind
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-slate-700'
                        }`}
                      >
                        {opt.label} ({opt.count})
                      </button>
                    ))}
                  </div>

                  {/* Source Lesson Dropdown */}
                  <div className="flex items-center gap-1.5">
                    <label
                      htmlFor="ielts-drill-lesson-select"
                      className="text-slate-500 font-semibold shrink-0"
                    >
                      按来源讲：
                    </label>
                    <select
                      id="ielts-drill-lesson-select"
                      data-drill-lesson-select="true"
                      value={drillLessonFilter}
                      onChange={(e) => {
                        setDrillLessonFilter(e.target.value);
                        setDrillKindFilter('all');
                        setActiveDrillIdx(0);
                        setDrillSolved(false);
                      }}
                      className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-semibold max-w-[220px]"
                    >
                      <option value="all">全部来源讲 ({currentDrills.length} 题)</option>
                      {drillLessonOptions.map((opt) => (
                        <option key={opt.lessonId} value={opt.lessonId}>
                          {opt.lessonId} · {opt.title.slice(0, 18)} ({opt.count} 题)
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Active Lesson Filter Banner */}
                {drillLessonFilter !== 'all' && (
                  <div
                    data-drill-lesson-banner={drillLessonFilter}
                    className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-500/25"
                  >
                    <span className="font-bold text-indigo-800 dark:text-indigo-200">
                      🎯 正在练习 {drillLessonFilter} 配套真题（共 {filteredDrills.length} 题）
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setDrillLessonFilter('all');
                        setActiveDrillIdx(0);
                        setDrillSolved(false);
                      }}
                      className="px-2.5 py-0.5 rounded-lg bg-white dark:bg-slate-900 border border-indigo-500/30 text-indigo-700 dark:text-indigo-300 font-bold hover:border-indigo-500"
                    >
                      查看本科全部 ({currentDrills.length} 题)
                    </button>
                  </div>
                )}

                {/* Compact Clickable Question Number Directory Strip */}
                {filteredDrills.length > 0 && (
                  <div
                    data-drill-directory="true"
                    className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800"
                  >
                    {filteredDrills.map((d, idx) => {
                      const isCurrent = idx === safeDrillIdx;
                      const done = masteredDrillSet.has(d.drillId);
                      const cleanTitle = stripLegacyExamSuffix(d.lessonTitle);
                      return (
                        <button
                          key={d.drillId}
                          type="button"
                          data-drill-dir-item={d.drillId}
                          title={`${d.sourceLessonId} · ${cleanTitle}`}
                          onClick={() => {
                            setActiveDrillIdx(idx);
                            setDrillSolved(false);
                          }}
                          className={`px-2 py-1 rounded-lg font-mono font-bold inline-flex items-center gap-1 transition ${
                            isCurrent
                              ? 'bg-indigo-600 text-white shadow-2xs'
                              : done
                                ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/20'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                          }`}
                        >
                          {done && <CheckCircle2 className="w-3 h-3 shrink-0" />}
                          <span>{idx + 1}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {activeDrill ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-1 rounded-full bg-indigo-600/12 text-indigo-700 dark:text-indigo-300 font-bold">
                        {DRILL_KIND_LABELS[activeDrill.drill.kind] || activeDrill.kind}
                      </span>
                      <span className="font-mono font-bold text-slate-600 dark:text-slate-300">
                        第 {safeDrillIdx + 1} / {filteredDrills.length} 题
                      </span>
                      <span
                        data-active-drill-lesson={activeDrill.sourceLessonId}
                        className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 font-mono font-bold text-slate-600 dark:text-slate-300"
                      >
                        {activeDrill.sourceLessonId}
                      </span>
                      <span
                        className="text-slate-500 dark:text-slate-400 truncate max-w-md"
                        title={stripLegacyExamSuffix(activeDrill.lessonTitle)}
                      >
                        {stripLegacyExamSuffix(activeDrill.lessonTitle)}
                      </span>
                      {masteredDrillSet.has(activeDrill.drillId) && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold">
                          ✓ 已通过
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={safeDrillIdx <= 0}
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
                        disabled={safeDrillIdx >= filteredDrills.length - 1}
                        onClick={() => {
                          setActiveDrillIdx((i) => Math.min(filteredDrills.length - 1, i + 1));
                          setDrillSolved(false);
                        }}
                        className="px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 font-bold"
                      >
                        下一题
                      </button>
                    </div>
                  </div>

                  <div ref={drillHostRef}>
                    <ScaffoldedDrillRenderer
                      key={activeDrill.drillId}
                      drill={activeDrill.drill}
                      drillIndex={activeDrill.sourceDrillIndex}
                      lessonId={activeDrill.sourceLessonId}
                      isActive
                      externalKeyboardDetected={externalKeyboardDetected}
                      onResult={(res) => {
                        const isTerminal = Boolean(res.correct || res.revealed);
                        if (!isTerminal) {
                          // First-attempt retry state: keep ContextualTutorDrawer locked & defer outcome recording!
                          return;
                        }
                        const meta = extractDrillTutorMeta(
                          activeDrill.drill,
                          skill as RealSkillId
                        );
                        const userAns = (
                          res.userAnswer ||
                          captureDomUserAnswer(drillHostRef.current) ||
                          (res.correct ? meta.target : '(作答未通过 / 已揭晓)')
                        ).trim();
                        setTerminalDrillUserAnswer(userAns);
                        setDrillSolved(true);

                        if (res.correct) {
                          void recordItemOutcome({
                            itemId: activeDrill.drillId,
                            module: 'drill',
                            chapterId: skill,
                            isCorrect: true,
                          });
                          onNotify('✅ 真题型互动题作答通过！');
                        } else if (res.revealed) {
                          void recordItemOutcome({
                            itemId: activeDrill.drillId,
                            module: 'drill',
                            chapterId: skill,
                            isCorrect: false,
                          });
                          void recordMistakeEvent({
                            module: skill as 'listening' | 'reading' | 'writing' | 'speaking',
                            itemId: activeDrill.drillId,
                            target: meta.target,
                            userInput: userAns,
                            errorTags: meta.errorTags,
                            deviceType: externalKeyboardDetected ? 'desktop-kb' : 'touch-pad',
                          }).catch(() => {
                            // Non-blocking mistake ledger side-effect per Guardrails §2.4
                          });
                        }
                      }}
                    />
                  </div>

                  {/* Controlled ContextualTutorDrawer Node #3: strictly ONLY in terminal state (res.correct || res.revealed)! */}
                  {drillSolved &&
                    (() => {
                      const meta = extractDrillTutorMeta(
                        activeDrill.drill,
                        skill as RealSkillId
                      );
                      return (
                        <ContextualTutorDrawer
                          scene="ielts_review"
                          contextId={activeDrill.drillId}
                          title={`${DRILL_KIND_LABELS[activeDrill.drill.kind] || activeDrill.kind} · ${stripLegacyExamSuffix(activeDrill.lessonTitle)}`}
                          content={`【题干】\n${meta.stem}${meta.passageOrTranscript ? `\n\n【原文 / 录音文本】\n${meta.passageOrTranscript}` : ''}`}
                          exampleSentence={meta.passageOrTranscript || undefined}
                          userAnswer={terminalDrillUserAnswer || undefined}
                          officialExplanation={meta.officialExplanation}
                          onNotify={onNotify}
                        />
                      );
                    })()}
                </>
              ) : (
                <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center text-xs text-slate-500">
                  当前筛选条件下暂无题目，点击「全部」查看本科全部真题。
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
