import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  FileText,
  GitBranch,
  Headphones,
  Languages,
  Layers,
  Mic,
  PenTool,
  Target,
  Volume2,
  Zap,
} from 'lucide-react';
import { lazyWithRetry } from '../../app/lazyWithRetry';
import {
  buildFoundationCourseHash,
  navigateHash,
  type BenchmarkSkillTabId,
  type FoundationCourseId,
  type IeltsSkillTabId,
} from '../../app/Router';
import { ContextualTutorDrawer } from '../../components/ContextualTutorDrawer';
import { LookupText } from '../../components/LookupText';
import {
  HydraulicCollapse,
  LiquidMorphBox,
  OpticalClipTabs,
  SpringUnderlineTabs,
  type FluidTabItem,
} from '../../components/FluidMotion';
import {
  addOrGetFsrsCard,
  buildClozePattern,
  buildFlowStepId,
  db,
  enrollUnitToFsrs,
  hydrateProfileV9Defaults,
  loadV8IeltsDrills,
  loadV8TrackPack,
  recordItemOutcome,
  recordMistakeEvent,
  recordPracticeActivity,
} from '../../db/db';
import { playPronunciation } from '../../engine/audioEngine';
import { getCatProfileCefrLabel } from '../../engine/catPlacementEngine';
import type { MasteryStageIndex } from '../../engine/courseCatalogResolver';
import type { V10CourseCatalogIndex } from '../../types/v10MasterySchema';
import {
  ALL_TRACK_DESCRIPTORS,
  getTrackDescriptor,
  type SkillSlotId,
} from '../../tracks/registry';
import { DRILL_KIND_LABELS, ScaffoldedDrillRenderer } from '../drills/registry';
import type { ScaffoldedDrill } from '../../types/curriculum';
import type { BenchmarkTrackId, ErrorTag, UserProfileRecord } from '../../types/pack';
import type {
  NonIeltsTrackId,
  V8GuideCard,
  V8IeltsDrillEntry,
  V8IeltsDrillsPack,
  V8IeltsGuidesPack,
  V8TrackBenchmarkPack,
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
  import('../ielts/AcademicListeningPanel').then((m) => ({ default: m.AcademicListeningPanel }))
);
const IeltsStrategyCoursePanel = lazyWithRetry(() =>
  import('../ielts/IeltsStrategyCoursePanel').then((m) => ({
    default: m.IeltsStrategyCoursePanel,
  }))
);
const BankedClozePlayer = lazyWithRetry(() =>
  import('./BankedClozePlayer').then((m) => ({ default: m.BankedClozePlayer }))
);
const ParagraphMatchingPlayer = lazyWithRetry(() =>
  import('./ParagraphMatchingPlayer').then((m) => ({ default: m.ParagraphMatchingPlayer }))
);
const ParagraphTranslationBench = lazyWithRetry(() =>
  import('./ParagraphTranslationBench').then((m) => ({ default: m.ParagraphTranslationBench }))
);
const PracticalWorkplaceBench = lazyWithRetry(() =>
  import('./PracticalWorkplaceBench').then((m) => ({ default: m.PracticalWorkplaceBench }))
);
const PassageExamPlayer = lazyWithRetry(() =>
  import('../reading/PassageExamPlayer').then((m) => ({ default: m.PassageExamPlayer }))
);

type RealIeltsSkillId = Exclude<IeltsSkillTabId, 'overview'>;

interface ExtractedDrillTutorMeta {
  stem: string;
  passageOrTranscript: string;
  target: string;
  officialExplanation: string;
  errorTags: ErrorTag[];
}

function extractDrillTutorMeta(
  drill: ScaffoldedDrill,
  skill: RealIeltsSkillId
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
        officialExplanation: [`标准答案：${targetAns}`, drill.explanation || '']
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
        target: drill.questions.map((q) => q.options[q.correctIndex] || '').join(' | '),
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
        errorTags:
          drill.answer === 'FALSE'
            ? ['ielts:tfng_false_contradiction']
            : drill.answer === 'TRUE'
              ? ['synonym_paraphrase']
              : ['tfng_overinference'],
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
  targetSkill: RealIeltsSkillId;
  skillMode: SkillMode;
  courseLessonId?: string;
  drillLessonId?: string;
  readingTierTab?: ReadingTierTab;
  speakingSubMode?: SpeakingSubMode;
}

export interface BenchmarkArenaHubProps {
  /** Active L3 track; defaults to `'ielts'` when invoked via legacy `<IeltsHubView />` */
  trackId?: BenchmarkTrackId;
  skill: BenchmarkSkillTabId;
  /** Genuinely consumed from `#/benchmark/:trackId/:skill?drillId=...` */
  drillId?: string;
  /** V10 canonical course unit & stage query params (`?unit=IL01&stage=2`) */
  unit?: string;
  stage?: MasteryStageIndex;
  profile?: UserProfileRecord;
  useSoftKeyboard: boolean;
  externalKeyboardDetected?: boolean;
  onSelectTrack?: (trackId: BenchmarkTrackId) => void;
  onSelectSkill:
    | ((skill: BenchmarkSkillTabId) => void)
    | ((skill: IeltsSkillTabId) => void);
  onOpenStageZero: (mode: 'guide' | 'cat_quiz') => void;
  onOpenCambridgeModal: () => void;
  onOpenClinicAtom?: (atomId: string, ieltsSkill?: IeltsSkillTabId) => void;
  onOpenFoundationCourse?: (course: FoundationCourseId) => void;
  onNotify: (msg: string) => void;
  /** Optional preloaded packs (used by unit tests to avoid network fetch) */
  initialGuidesPack?: V8IeltsGuidesPack;
  initialDrillsPack?: V8IeltsDrillsPack;
  initialTrackPack?: V8TrackBenchmarkPack;
}

const SKILL_ICON_MAP: Record<SkillSlotId, React.ComponentType<{ className?: string }>> = {
  listening: Headphones,
  reading: BookOpen,
  writing: PenTool,
  translation: Languages,
  speaking: Mic,
};

const SKILL_FOUNDATION_BRIDGE: Record<
  SkillSlotId,
  { course: FoundationCourseId; ctaLabel: string; summaryZh: string }
> = {
  listening: {
    course: 'sound_spelling',
    ctaLabel: '前往语音与拼写工坊',
    summaryZh: '先打通连读弱读、易混音与情景语流精听，与本标尺听力专项无缝衔接。',
  },
  reading: {
    course: 'immersion',
    ctaLabel: '前往分级精读与视听馆',
    summaryZh: '在真实分级专栏与 100 句长难句中训练主干提取与证据句快定位。',
  },
  writing: {
    course: 'grammar',
    ctaLabel: '前往语法骨架与纠错工坊',
    summaryZh: '彻底消灭双谓语与逗号拼接红线，建立稳固从句与逻辑衔接骨架。',
  },
  translation: {
    course: 'sentences',
    ctaLabel: '前往句子工坊（80 句主动微造句）',
    summaryZh: '先在 8 组汉译英微造句中跑通双层句法红线预检与词伙表达，直通四六级段落汉译英。',
  },
  speaking: {
    course: 'immersion',
    ctaLabel: '前往真实对话精听跟读馆',
    summaryZh: '吸收地道高频生活与沟通表达，配合本地声学 VAD 跟读打磨开口流利度。',
  },
};

const FALLBACK_LECTURE_COUNTS: Record<RealIeltsSkillId, number> = {
  listening: 17,
  reading: 13,
  writing: 13,
  speaking: 5,
};

const FALLBACK_DRILL_COUNTS: Record<RealIeltsSkillId, number> = {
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

function isIeltsRealSkill(s: BenchmarkSkillTabId): s is RealIeltsSkillId {
  return s === 'listening' || s === 'reading' || s === 'writing' || s === 'speaking';
}

function findDrillAcrossPack(
  pack: V8IeltsDrillsPack | null,
  drillId: string
): { ownerSkill: RealIeltsSkillId; index: number } | null {
  if (!pack || !drillId) return null;
  const skills: RealIeltsSkillId[] = ['listening', 'reading', 'writing', 'speaking'];
  for (const sk of skills) {
    const list = pack.drills[sk] || [];
    const idx = list.findIndex((d) => d.drillId === drillId);
    if (idx >= 0) return { ownerSkill: sk, index: idx };
  }
  return null;
}

type CetReadingSubTab = 'banked_cloze' | 'paragraph_matching' | 'careful_reading';

interface TrackDrillLookupHit {
  ownerSkill: Exclude<BenchmarkSkillTabId, 'overview'>;
  readingSubTab?: CetReadingSubTab;
  targetId: string;
}

function findDrillAcrossTrackPack(
  pack: V8TrackBenchmarkPack | null,
  drillId: string
): TrackDrillLookupHit | null {
  if (!pack || !drillId) return null;

  const listenHit = pack.sections.listening.find(
    (p) => p.passageId === drillId || p.questions.some((q) => q.questionId === drillId)
  );
  if (listenHit) {
    return { ownerSkill: 'listening', targetId: listenHit.passageId };
  }

  const bcHit = pack.sections.bankedCloze.find((p) => p.passageId === drillId);
  if (bcHit) {
    return {
      ownerSkill: 'reading',
      readingSubTab: 'banked_cloze',
      targetId: bcHit.passageId,
    };
  }

  const pmHit = pack.sections.paragraphMatching.find(
    (p) => p.passageId === drillId || p.statements.some((s) => s.statementId === drillId)
  );
  if (pmHit) {
    return {
      ownerSkill: 'reading',
      readingSubTab: 'paragraph_matching',
      targetId: pmHit.passageId,
    };
  }

  const crHit = pack.sections.carefulReading.find(
    (p) => p.passageId === drillId || p.questions.some((q) => q.questionId === drillId)
  );
  if (crHit) {
    return {
      ownerSkill: 'reading',
      readingSubTab: 'careful_reading',
      targetId: crHit.passageId,
    };
  }

  const wrHit = pack.sections.writing.find((p) => p.promptId === drillId);
  if (wrHit) {
    return { ownerSkill: 'writing', targetId: wrHit.promptId };
  }

  const trHit = pack.sections.translation.find(
    (p) =>
      p.translationId === drillId ||
      (p as { promptId?: string }).promptId === drillId
  );
  if (trHit) {
    return { ownerSkill: 'translation', targetId: trHit.translationId };
  }

  const spHit = pack.sections.speaking.find(
    (p) =>
      p.speakingId === drillId ||
      (p as { topicId?: string; promptId?: string }).topicId === drillId ||
      (p as { promptId?: string }).promptId === drillId
  );
  if (spHit) {
    return { ownerSkill: 'speaking', targetId: spHit.speakingId };
  }

  return null;
}

/**
 * V9 Polymorphic L3 Benchmark Arena Hub (`#/benchmark/:trackId/:skill?drillId=...`):
 * - Driven by `TrackDescriptor` plugin registry (`general` | `ielts` | `cet4` | `cet6`).
 * - Preserves 100% of the IELTS 4-skill Course + Drills + Long-form Arena closed loop.
 * - Genuinely consumes `drillId` query parameter to open the exact target drill in `drills` mode.
 * - Provides clean multi-track overview, switcher, and L2-shared foundation bridges for `cet4 / cet6 / general`
 *   with zero IELTS wording leakage when `trackId === 'general'`.
 */
export const BenchmarkArenaHub: React.FC<BenchmarkArenaHubProps> = ({
  trackId = 'ielts',
  skill,
  drillId,
  unit,
  stage,
  profile,
  useSoftKeyboard,
  externalKeyboardDetected = false,
  onSelectTrack,
  onSelectSkill,
  onOpenStageZero,
  onOpenClinicAtom,
  onOpenFoundationCourse,
  onNotify,
  initialGuidesPack,
  initialDrillsPack,
  initialTrackPack,
}) => {
  const track = getTrackDescriptor(trackId);
  const hydratedProfile = useMemo(() => hydrateProfileV9Defaults(profile), [profile]);
  const enrolledTarget =
    hydratedProfile.enrolledTracks?.[track.trackId]?.targetScoreLabel ||
    (track.trackId === 'general' ? hydratedProfile.baseCefr || 'B2' : undefined);

  const [guidesPack, setGuidesPack] = useState<V8IeltsGuidesPack | null>(
    initialGuidesPack ?? null
  );
  const [catalogIndex, setCatalogIndex] = useState<V10CourseCatalogIndex | null>(null);
  const [drillsPack, setDrillsPack] = useState<V8IeltsDrillsPack | null>(
    initialDrillsPack ?? null
  );
  const [trackPack, setTrackPack] = useState<V8TrackBenchmarkPack | null>(() =>
    initialTrackPack && initialTrackPack.trackId === track.trackId ? initialTrackPack : null
  );
  const [trackPackLoading, setTrackPackLoading] = useState(false);
  const [cetReadingSubTab, setCetReadingSubTab] = useState<CetReadingSubTab>('banked_cloze');
  const [selectedCarefulReadingId, setSelectedCarefulReadingId] = useState<string>('');
  const [deepLinkedTrackTargetId, setDeepLinkedTrackTargetId] = useState<string | undefined>(
    () => drillId
  );

  const [skillMode, setSkillMode] = useState<SkillMode>(() => (drillId ? 'drills' : 'course'));
  const [labTracksOpen, setLabTracksOpen] = useState(track.trackId !== 'ielts');

  useEffect(() => {
    if (track.trackId !== 'ielts') {
      setLabTracksOpen(true);
    }
  }, [track.trackId]);
  const [courseLessonId, setCourseLessonId] = useState<string | undefined>(undefined);
  const [drillKindFilter, setDrillKindFilter] = useState<string>('all');
  const [drillLessonFilter, setDrillLessonFilter] = useState<string>('all');
  const [activeDrillIdx, setActiveDrillIdx] = useState(0);
  const [drillSolved, setDrillSolved] = useState(false);
  const [terminalDrillUserAnswer, setTerminalDrillUserAnswer] = useState<string>('');
  const drillHostRef = useRef<HTMLDivElement | null>(null);
  const [readingTierTab, setReadingTierTab] = useState<ReadingTierTab | undefined>(undefined);
  const [speakingSubMode, setSpeakingSubMode] = useState<SpeakingSubMode | undefined>(undefined);

  const pendingJumpRef = useRef<PendingIeltsJump | null>(null);
  const consumedDrillRef = useRef<string | null>(null);

  const selectSkillTab = (nextSkill: BenchmarkSkillTabId) => {
    (onSelectSkill as (skill: BenchmarkSkillTabId) => void)(nextSkill);
  };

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
    if (track.trackId !== 'ielts') return;
    if (initialGuidesPack) {
      setGuidesPack(initialGuidesPack);
    }
    if (initialDrillsPack) {
      setDrillsPack(initialDrillsPack);
    }
    if (initialGuidesPack && initialDrillsPack) return;

    let alive = true;
    if (!initialGuidesPack) {
      void import('../../db/masteryCourseLoader')
        .then((m) => m.loadV10CourseCatalogIndex())
        .then((idx) => {
          if (alive) setCatalogIndex(idx);
        })
        .catch(() => {});
    }
    if (!initialDrillsPack) {
      void loadV8IeltsDrills().then((d) => {
        if (alive) setDrillsPack(d);
      });
    }
    return () => {
      alive = false;
    };
  }, [initialGuidesPack, initialDrillsPack, track.trackId]);

  useEffect(() => {
    if (track.trackId === 'ielts') {
      setTrackPack(null);
      setTrackPackLoading(false);
      return;
    }
    if (initialTrackPack && initialTrackPack.trackId === track.trackId) {
      setTrackPack(initialTrackPack);
      const initialHit = drillId ? findDrillAcrossTrackPack(initialTrackPack, drillId) : null;
      setSelectedCarefulReadingId(
        initialHit?.readingSubTab === 'careful_reading'
          ? initialHit.targetId
          : initialTrackPack.sections.carefulReading[0]?.passageId || ''
      );
      setTrackPackLoading(false);
      return;
    }

    let alive = true;
    setTrackPackLoading(true);
    void loadV8TrackPack(track.trackId as NonIeltsTrackId)
      .then((loaded) => {
        if (!alive) return;
        setTrackPack(loaded);
        const loadedHit = drillId ? findDrillAcrossTrackPack(loaded, drillId) : null;
        setSelectedCarefulReadingId(
          loadedHit?.readingSubTab === 'careful_reading'
            ? loadedHit.targetId
            : loaded.sections.carefulReading[0]?.passageId || ''
        );
      })
      .catch(() => {
        if (alive) setTrackPack(null);
      })
      .finally(() => {
        if (alive) setTrackPackLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [initialTrackPack, track.trackId]);

  useEffect(() => {
    setCetReadingSubTab(track.trackId === 'general' ? 'careful_reading' : 'banked_cloze');
    setDeepLinkedTrackTargetId(drillId);
  }, [track.trackId]); // eslint-disable-line react-hooks/exhaustive-deps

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
      selectSkillTab(jump.targetSkill);
    }
  };

  useEffect(() => {
    const pending = pendingJumpRef.current;
    if (pending && pending.targetSkill === skill) {
      pendingJumpRef.current = null;
      applyJumpState(pending);
      return;
    }
    pendingJumpRef.current = null;
    if (drillId && track.trackId === 'ielts') {
      // Keep drills mode primed when deep-linking via ?drillId=...
      setSkillMode('drills');
      setDrillKindFilter('all');
      setDrillLessonFilter('all');
      setDrillSolved(false);
      return;
    }
    setSkillMode('course');
    setCourseLessonId(undefined);
    setDrillKindFilter('all');
    setDrillLessonFilter('all');
    setActiveDrillIdx(0);
    setDrillSolved(false);
    setReadingTierTab(undefined);
    setSpeakingSubMode(undefined);
  }, [skill, track.trackId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (unit && track.trackId === 'ielts' && !drillId) {
      setSkillMode('course');
    }
  }, [drillId, track.trackId, unit]);

  // Genuine consumption of `route.drillId`: auto-switch to target skill / subtab & focus the exact drill!
  useEffect(() => {
    if (!drillId) {
      consumedDrillRef.current = null;
      return;
    }

    if (track.trackId === 'ielts') {
      if (!drillsPack) return;
      const hit = findDrillAcrossPack(drillsPack, drillId);
      if (!hit) return;

      if (skill !== hit.ownerSkill) {
        selectSkillTab(hit.ownerSkill);
        return;
      }

      const consumeKey = `${track.trackId}:${hit.ownerSkill}:${drillId}`;
      if (consumedDrillRef.current === consumeKey) return;
      consumedDrillRef.current = consumeKey;

      setSkillMode('drills');
      setDrillKindFilter('all');
      setDrillLessonFilter('all');
      setActiveDrillIdx(hit.index);
      setDrillSolved(false);
      setTerminalDrillUserAnswer('');
      return;
    }

    if (!trackPack) return;
    const hit = findDrillAcrossTrackPack(trackPack, drillId);
    if (!hit) return;

    setDeepLinkedTrackTargetId(hit.targetId);
    if (hit.readingSubTab) {
      setCetReadingSubTab(hit.readingSubTab);
    }
    if (hit.readingSubTab === 'careful_reading') {
      setSelectedCarefulReadingId(hit.targetId);
    }

    if (skill !== hit.ownerSkill) {
      selectSkillTab(hit.ownerSkill);
      return;
    }

    const consumeKey = `${track.trackId}:${hit.ownerSkill}:${drillId}`;
    if (consumedDrillRef.current === consumeKey) return;
    consumedDrillRef.current = consumeKey;
  }, [drillId, drillsPack, trackPack, skill, track.trackId]); // eslint-disable-line react-hooks/exhaustive-deps

  const currentGuides: V8GuideCard[] = useMemo(
    () =>
      track.trackId === 'ielts' && isIeltsRealSkill(skill) && guidesPack
        ? guidesPack.skillGuides[skill] || []
        : [],
    [track.trackId, skill, guidesPack]
  );

  const currentDrills: V8IeltsDrillEntry[] = useMemo(
    () =>
      track.trackId === 'ielts' && isIeltsRealSkill(skill) && drillsPack
        ? drillsPack.drills[skill] || []
        : [],
    [track.trackId, skill, drillsPack]
  );

  const currentLectureCount = useMemo(() => {
    if (!isIeltsRealSkill(skill)) return 0;
    const catUnits = (catalogIndex?.entries || []).filter(
      (e) => e.packKey === `ielts_${skill}_course`
    );
    if (catUnits.length > 0) return catUnits.length;
    const ids = uniqueLessonIds(currentGuides);
    return ids.length > 0 ? ids.length : FALLBACK_LECTURE_COUNTS[skill];
  }, [catalogIndex, currentGuides, skill]);

  const currentDrillCount = !isIeltsRealSkill(skill)
    ? 0
    : currentDrills.length > 0
      ? currentDrills.length
      : FALLBACK_DRILL_COUNTS[skill];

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
    filteredDrills.length > 0 ? Math.min(activeDrillIdx, filteredDrills.length - 1) : 0;
  const activeDrill = filteredDrills[safeDrillIdx] || null;

  useEffect(() => {
    setDrillSolved(false);
    setTerminalDrillUserAnswer('');
  }, [activeDrill?.drillId]);

  // Sunk L3-IELTS assets: Section 1 format atoms (Listening) + `wcolloc_d01` Task 1 collocations (Writing)
  const [showTask1Collocs, setShowTask1Collocs] = useState(false);
  const targetPopoverRef = useRef<HTMLDetailsElement | null>(null);
  const prevSkillIdxRef = useRef<number>(-1);
  const skillDirRef = useRef<1 | -1 | 0>(0);
  const prevSubModeIdxRef = useRef<number>(-1);
  const subModeDirRef = useRef<1 | -1 | 0>(0);
  useEffect(() => {
    setShowTask1Collocs(false);
    prevSubModeIdxRef.current = -1;
    subModeDirRef.current = 0;
  }, [skill, track.trackId]);

  useEffect(() => {
    const onPointerDown = (ev: MouseEvent) => {
      const det = targetPopoverRef.current;
      if (det?.open && !det.contains(ev.target as Node)) {
        det.open = false;
      }
    };
    const onKeyDown = (ev: KeyboardEvent) => {
      const det = targetPopoverRef.current;
      if (ev.key === 'Escape' && det?.open) {
        det.open = false;
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const atomRows = useLiveQuery(() => db.atomProgress.toArray(), []) ?? [];
  const atomStatusMap = useMemo(
    () => new Map(atomRows.map((a) => [a.atomId, a])),
    [atomRows]
  );
  const task1CollocItems =
    useLiveQuery(
      () =>
        track.trackId === 'ielts' && skill === 'writing'
          ? db.collocationItems.where('chapterId').equals('wcolloc_d01').toArray()
          : [],
      [skill, track.trackId]
    ) ?? [];
  const enrolledCollocCards =
    useLiveQuery(
      () =>
        track.trackId === 'ielts' && skill === 'writing'
          ? db.fsrsCards.where('cardType').equals('colloc').toArray()
          : [],
      [skill, track.trackId]
    ) ?? [];
  const enrolledTask1Set = useMemo(
    () => new Set(enrolledCollocCards.map((c) => c.itemId)),
    [enrolledCollocCards]
  );
  const enrolledTask1Count = useMemo(
    () => task1CollocItems.filter((it) => enrolledTask1Set.has(it.itemId)).length,
    [enrolledTask1Set, task1CollocItems]
  );

  const overviewSkillStats = useMemo(() => {
    const skills: RealIeltsSkillId[] = ['listening', 'reading', 'writing', 'speaking'];
    const result = {} as Record<
      RealIeltsSkillId,
      { guidesDone: number; guidesTotal: number; drillsDone: number; drillsTotal: number }
    >;
    for (const s of skills) {
      const catUnits = (catalogIndex?.entries || []).filter(
        (e) => e.packKey === `ielts_${s}_course`
      );
      let guidesTotal: number;
      let guidesDone: number;
      if (catUnits.length > 0) {
        guidesTotal = catUnits.length;
        guidesDone = catUnits.filter((u) => {
          const rec = atomStatusMap.get(u.atomId);
          return (
            rec?.status === 'mastered' ||
            rec?.status === 'exempt_by_cat' ||
            ((rec?.completedStagesMask ?? 0) & 0b1111) === 0b1111
          );
        }).length;
      } else {
        const gCards = guidesPack?.skillGuides[s] || [];
        const lessonIds = uniqueLessonIds(gCards);
        guidesTotal = lessonIds.length > 0 ? lessonIds.length : FALLBACK_LECTURE_COUNTS[s];
        guidesDone = lessonIds.filter((id) => masteredGuideSet.has(id)).length;
      }

      const dList = drillsPack?.drills[s] || [];
      const drillsTotal = dList.length > 0 ? dList.length : FALLBACK_DRILL_COUNTS[s];
      const drillsDone = dList.filter((d) => masteredDrillSet.has(d.drillId)).length;

      result[s] = { guidesDone, guidesTotal, drillsDone, drillsTotal };
    }
    return result;
  }, [atomStatusMap, catalogIndex, drillsPack, guidesPack, masteredDrillSet, masteredGuideSet]);

  const defaultReadingToMedium =
    (profile?.catProfile?.dimLevels.vocab ?? 0) >= 2 &&
    (profile?.catProfile?.dimLevels.grammar ?? 0) >= 2;

  const skillTabs: Array<{
    id: BenchmarkSkillTabId;
    Icon: React.ComponentType<{ className?: string }>;
    label: string;
  }> = useMemo(
    () => [
      { id: 'overview', Icon: Compass, label: '测试与概览' },
      ...track.skills.map((sp) => ({
        id: sp.skillId as BenchmarkSkillTabId,
        Icon: SKILL_ICON_MAP[sp.skillId] || Target,
        label: sp.labelZh,
      })),
    ],
    [track]
  );

  const subModeTabs: Array<{
    id: SkillMode;
    Icon: React.ComponentType<{ className?: string }>;
    label: string;
  }> =
    skill === 'listening'
      ? [
          { id: 'course', Icon: BookOpen, label: `系统方法课 (${currentLectureCount} 讲)` },
          { id: 'part34', Icon: Headphones, label: 'Part 3/4 学术精听 (6 篇)' },
          { id: 'drills', Icon: Target, label: `真题型互动 (${currentDrillCount} 题)` },
          { id: 'arena', Icon: PenTool, label: '语境拼写听写' },
        ]
      : skill === 'reading'
        ? [
            { id: 'course', Icon: BookOpen, label: `系统方法课 (${currentLectureCount} 讲)` },
            { id: 'arena', Icon: FileText, label: '精定位与 450/800 词长文' },
            { id: 'drills', Icon: Target, label: `真题型互动 (${currentDrillCount} 题)` },
          ]
        : skill === 'writing'
          ? [
              { id: 'course', Icon: BookOpen, label: `系统方法课 (${currentLectureCount} 讲)` },
              { id: 'arena', Icon: PenTool, label: '写作与修改工作台' },
              { id: 'drills', Icon: Target, label: `真题型互动 (${currentDrillCount} 题)` },
            ]
          : skill === 'speaking'
            ? [
                { id: 'course', Icon: BookOpen, label: `系统方法课 (${currentLectureCount} 讲)` },
                { id: 'arena', Icon: Mic, label: '录音室 · 母题树 · 4-3-2' },
                { id: 'drills', Icon: Target, label: `真题型互动 (${currentDrillCount} 题)` },
              ]
            : [];

  const handleOpenFoundationBridge = (course: FoundationCourseId) => {
    if (onOpenFoundationCourse) {
      onOpenFoundationCourse(course);
    } else {
      navigateHash(buildFoundationCourseHash(course));
    }
  };

  const dualAxisCapabilityText =
    track.trackId === 'ielts'
      ? profile?.catProfile?.estimatedBand
        ? `底座 ${hydratedProfile.baseCefr} · 估分 ${profile.catProfile.estimatedBand}`
        : `底座 ${hydratedProfile.baseCefr} · 3 分钟定级校准`
      : profile?.catProfile?.mode === 'cat_assessed'
        ? `底座 CEFR ${getCatProfileCefrLabel(profile.catProfile, track.trackId === 'general')} · 重测校准`
        : `底座 ${hydratedProfile.baseCefr} · 3 分钟摸底校准`;

  const skillTabItems: ReadonlyArray<FluidTabItem<BenchmarkSkillTabId>> = skillTabs.map((t) => {
    const TabIcon = t.Icon;
    return {
      id: t.id,
      label: t.label,
      icon: <TabIcon className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />,
      dataAttrs: {
        'data-ielts-skill-tab': track.trackId === 'ielts' ? t.id : undefined,
        'data-benchmark-skill-tab': t.id,
      },
    };
  });

  const subModeTabItems: ReadonlyArray<FluidTabItem<SkillMode>> = subModeTabs.map((tab) => {
    const SubIcon = tab.Icon;
    return {
      id: tab.id,
      label: tab.label,
      className: 'tabular-nums',
      icon: <SubIcon className="w-3.5 h-3.5 stroke-[1.75] shrink-0" aria-hidden="true" />,
      dataAttrs: { 'data-ielts-submode-btn': tab.id },
    };
  });

  const currentSkillIdx = skillTabs.findIndex((t) => t.id === skill);
  if (prevSkillIdxRef.current !== currentSkillIdx) {
    skillDirRef.current =
      prevSkillIdxRef.current < 0 ? 0 : currentSkillIdx > prevSkillIdxRef.current ? 1 : -1;
    prevSkillIdxRef.current = currentSkillIdx;
  }
  const skillDir = skillDirRef.current;

  const currentSubModeIdx = subModeTabs.findIndex((t) => t.id === skillMode);
  if (prevSubModeIdxRef.current !== currentSubModeIdx) {
    subModeDirRef.current =
      prevSubModeIdxRef.current < 0
        ? 0
        : currentSubModeIdx > prevSubModeIdxRef.current
          ? 1
          : -1;
    prevSubModeIdxRef.current = currentSubModeIdx;
  }
  const subModeDir = subModeDirRef.current;

  const SECTION1_ITEMS = [
    { atomId: 'atom:clinic:spell_numbers_currency', label: '数字金额' },
    { atomId: 'atom:clinic:spell_dates_days', label: '日期星期' },
    { atomId: 'atom:clinic:spell_letters_postcodes', label: '英式邮编' },
  ];

  const renderSection1Entry = (variant: 'sidebar' | 'toolbar'): React.ReactNode => {
    if (!onOpenClinicAtom) return null;
    const buttons = SECTION1_ITEMS.map((item) => {
      const st = atomStatusMap.get(item.atomId)?.status;
      return (
        <button
          key={item.atomId}
          type="button"
          data-ielts-section1-btn={item.atomId}
          onClick={() => onOpenClinicAtom(item.atomId, 'listening')}
          className="min-h-[34px] px-2.5 py-1 rounded-[10px] bg-[var(--surface-inset)]/70 hover:bg-[var(--surface-inset)] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] text-[13px] text-[var(--ink-primary)] font-medium inline-flex items-center gap-1.5 transition"
        >
          {st === 'mastered' && (
            <CheckCircle2 className="w-3.5 h-3.5 stroke-[1.75] text-[var(--status-success)]" aria-hidden="true" />
          )}
          <span>{item.label}</span>
          <ArrowRight className="w-3 h-3 stroke-[1.75]" aria-hidden="true" />
        </button>
      );
    });
    if (variant === 'sidebar') {
      return (
        <div data-ielts-listening-section1-entry="true" className="space-y-2">
          <div className="text-[12.5px] font-semibold text-[var(--ink-primary)] leading-snug">
            听力基本功 · Section 1 填表格式专项
          </div>
          <div className="flex flex-wrap items-center gap-1.5">{buttons}</div>
        </div>
      );
    }
    return (
      <div
        data-ielts-listening-section1-entry="true"
        className="flex flex-wrap items-center justify-between gap-2.5 px-1 py-1"
      >
        <span className="text-[13.5px] font-semibold text-[var(--ink-primary)]">
          听力基本功 · Section 1 填表格式专项（数字金额 / 日期星期 / 英式邮编）
        </span>
        <div className="flex flex-wrap items-center gap-1.5 shrink-0">{buttons}</div>
      </div>
    );
  };

  return (
    <div data-benchmark-arena-hub={track.trackId} className="space-y-4">
      {/* V10.1 Layer 1: skill tabs + inline guide / capability badge / compact target popover */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <OpticalClipTabs<BenchmarkSkillTabId>
          variant="elevated-card"
          ariaLabel="实战科目"
          items={skillTabItems}
          value={skill}
          onChange={(id) => selectSkillTab(id)}
          className="min-w-0"
        />
        <div className="flex flex-wrap items-center gap-2 shrink-0 text-[13px]">
          {track.trackId === 'ielts' && (
            <button
              type="button"
              onClick={() => onOpenStageZero('guide')}
              className="min-h-[34px] px-2.5 py-1 rounded-[10px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-inset)] font-medium transition"
            >
              算分指南
            </button>
          )}
          <button
            type="button"
            data-benchmark-capability-badge="true"
            onClick={() => onOpenStageZero('cat_quiz')}
            title="点击打开自适应水平测试重新校准能力底座"
            className="min-h-[34px] px-3 py-1 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-inset)] hover:border-[var(--border-strong)] text-[var(--ink-primary)] font-mono tabular-nums font-medium inline-flex items-center gap-1.5 transition"
          >
            <Compass className="w-3.5 h-3.5 stroke-[1.75] shrink-0 text-[var(--brand-text)]" aria-hidden="true" />
            <span>{dualAxisCapabilityText}</span>
          </button>
          <details
            ref={targetPopoverRef}
            data-benchmark-target-popover="true"
            className="details-popover group/target relative"
          >
            <summary
              title={track.titleZh}
              className="list-none cursor-pointer min-h-[34px] px-3 py-1 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:border-[var(--border-strong)] text-[var(--ink-primary)] font-medium inline-flex items-center gap-1.5 select-none transition [&::-webkit-details-marker]:hidden"
            >
              <span className="truncate max-w-[140px]">{track.navLabelZh}</span>
              <span className="font-mono tabular-nums text-[var(--ink-secondary)]">
                目标 {track.formatTargetScore(enrolledTarget || '')}
              </span>
              <ChevronDown
                className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-muted)] transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-open/target:rotate-180 shrink-0"
                aria-hidden="true"
              />
            </summary>
            <div
              data-benchmark-status-bar={track.trackId}
              {...(onSelectTrack ? { 'data-benchmark-track-switcher': 'true' } : {})}
              className="surface-popover absolute right-0 top-full mt-2 z-30 w-[min(92vw,380px)] rounded-2xl p-3.5 space-y-3 text-[13px] shadow-[var(--shadow-popover)] overscroll-contain origin-top-right transition-[opacity,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] starting:opacity-0 starting:scale-95"
            >
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span
                  className="text-[14px] font-semibold text-[var(--ink-primary)] truncate max-w-[240px]"
                  title={track.titleZh}
                >
                  {track.titleZh}
                </span>
                <span className="px-2.5 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-mono tabular-nums font-medium shrink-0">
                  目标 {track.formatTargetScore(enrolledTarget || '')}
                </span>
              </div>
          {onSelectTrack && (
            <div className="inline-flex flex-wrap items-center rounded-xl bg-[var(--surface-inset)] p-1 gap-1">
              {(() => {
                const ieltsTd =
                  ALL_TRACK_DESCRIPTORS.find((t) => t.trackId === 'ielts') ||
                  getTrackDescriptor('ielts');
                const labTracks = ALL_TRACK_DESCRIPTORS.filter((t) => t.trackId !== 'ielts');
                const ieltsActive = track.trackId === 'ielts';
                return (
                  <>
                    <button
                      type="button"
                      data-benchmark-track-btn="ielts"
                      data-benchmark-track-pill="ielts"
                      onClick={() => onSelectTrack('ielts')}
                      className={`px-2.5 py-1 rounded-[10px] font-medium transition ${
                        ieltsActive
                          ? 'bg-[var(--surface-card)] text-[var(--brand-text)] shadow-2xs'
                          : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {ieltsTd.navLabelZh}
                    </button>
                    <details
                      data-benchmark-lab-tracks="true"
                      open={labTracksOpen}
                      onToggle={(e) => setLabTracksOpen(e.currentTarget.open)}
                      className="group inline-flex flex-wrap items-center gap-1"
                    >
                      <summary className="cursor-pointer list-none px-2 py-1 rounded-[10px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] font-medium inline-flex items-center gap-1 select-none [&::-webkit-details-marker]:hidden">
                        <span>其他标尺</span>
                        <ChevronDown
                          className="w-3.5 h-3.5 stroke-[1.75] text-[var(--ink-muted)] transition-transform group-open:rotate-180 shrink-0"
                          aria-hidden="true"
                        />
                      </summary>
                      <span className="inline-flex flex-wrap items-center gap-1">
                        {labTracks.map((td) => {
                          const active = td.trackId === track.trackId;
                          return (
                            <button
                              key={td.trackId}
                              type="button"
                              data-benchmark-track-btn={td.trackId}
                              data-benchmark-track-pill={td.trackId}
                              onClick={() => onSelectTrack(td.trackId)}
                              className={`px-2.5 py-1 rounded-[10px] font-medium transition ${
                                active
                                  ? 'bg-[var(--surface-card)] text-[var(--brand-text)] shadow-2xs'
                                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                              }`}
                            >
                              {td.navLabelZh}
                            </button>
                          );
                        })}
                      </span>
                    </details>
                  </>
                );
              })()}
            </div>
          )}
            </div>
          </details>
        </div>
      </div>

      {onSelectTrack && track.trackId !== 'ielts' && (
        <div
          data-benchmark-preview-banner="true"
          className="rounded-2xl border border-[var(--border-hairline)] bg-[var(--surface-inset)] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-secondary)]"
        >
          <span>当前处于实验室样卷预览，完整四阶深度方法课请切换至雅思实战主航道</span>
          <button
            type="button"
            onClick={() => onSelectTrack('ielts')}
            className="px-3 py-1.5 rounded-[10px] bg-[var(--surface-card)] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] text-[var(--ink-primary)] font-medium inline-flex items-center gap-1 transition"
          >
            <span>切回雅思实战</span>
            <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
          </button>
        </div>
      )}

      <LiquidMorphBox stageKey={`${track.trackId}:${skill}`} direction={skillDir}>
      <div className="space-y-4">
      {/* NON-IELTS TRACKS (general / cet4 / cet6): Live 5-Skill Interactive Workbenches */}
      {track.trackId !== 'ielts' && (
        <div data-benchmark-track-scaffold={track.trackId} className="space-y-4">
          {skill === 'overview' ? (
            <>
              <div className="px-4 py-3 rounded-xl bg-[var(--surface-inset)] flex flex-wrap items-center justify-between gap-2.5 text-xs">
                <div className="flex flex-wrap items-center gap-2 text-[var(--ink-secondary)]">
                  <span>词汇、句法与记忆卡片跨标尺 100% 共享：</span>
                  <button
                    type="button"
                    onClick={() => handleOpenFoundationBridge('vocab')}
                    className="font-medium text-[var(--ink-primary)] hover:text-[var(--brand-text)] underline-offset-2 hover:underline"
                  >
                    词汇与词块工坊
                  </button>
                  <span className="text-[var(--ink-muted)]">·</span>
                  <button
                    type="button"
                    onClick={() => handleOpenFoundationBridge('sentences')}
                    className="font-medium text-[var(--ink-primary)] hover:text-[var(--brand-text)] underline-offset-2 hover:underline"
                  >
                    句子工坊（80 句微造句）
                  </button>
                </div>
                <button
                  type="button"
                  data-overview-mistake-reflow-link="true"
                  onClick={() => navigateHash('#/review/mistakes?action=import')}
                  className="font-medium text-[var(--brand-text)] hover:underline inline-flex items-center gap-1 shrink-0"
                >
                  <span>线下套卷错题？去复习库粘贴智能拆卡</span>
                  <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[13px]">
                {track.skills.map((sp) => {
                  const Icon = SKILL_ICON_MAP[sp.skillId] || Target;
                  const bridge = SKILL_FOUNDATION_BRIDGE[sp.skillId];
                  const statsSummary = trackPack
                    ? sp.skillId === 'listening'
                      ? `${trackPack.stats.listeningPassages} 篇精听 · ${trackPack.stats.listeningQuestions} 题`
                      : sp.skillId === 'reading'
                        ? track.trackId === 'general'
                          ? `${trackPack.stats.carefulReadingPassages} 篇外刊与文档长文`
                          : `15选10 ${trackPack.stats.bankedClozePassages} 篇 · 匹配 ${trackPack.stats.paragraphMatchingPassages} 篇 · 仔细阅读 ${trackPack.stats.carefulReadingPassages} 篇`
                        : sp.skillId === 'writing'
                          ? `${trackPack.stats.writingPrompts} 道实战写作工作台`
                          : sp.skillId === 'translation'
                            ? `${trackPack.stats.translationPrompts} 段 15 分制汉译英`
                            : `${trackPack.stats.speakingPrompts} 个开口实战场景`
                    : `评分标尺：${sp.rubricId}`;

                  return (
                    <div
                      key={sp.skillId}
                      data-overview-skill-card={sp.skillId}
                      className="surface-card p-5 sm:p-6 rounded-2xl space-y-3.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="p-2 rounded-[10px] bg-[var(--surface-inset)] text-[var(--ink-primary)] shrink-0">
                            <Icon className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                          </span>
                          <div className="min-w-0 space-y-0.5">
                            <div
                              className="text-[15px] sm:text-base font-semibold text-[var(--ink-primary)] truncate"
                              title={sp.labelZh}
                            >
                              {sp.labelZh}
                            </div>
                            <div
                              className="text-xs text-[var(--ink-muted)] font-mono tabular-nums truncate"
                              title={statsSummary}
                            >
                              {statsSummary}
                            </div>
                          </div>
                        </div>
                      </div>
                      <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                        {bridge.summaryZh}
                      </p>
                      <div className="flex flex-wrap gap-2 pt-0.5">
                        <button
                          type="button"
                          onClick={() => selectSkillTab(sp.skillId)}
                          className="min-h-[38px] px-3.5 py-1.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium inline-flex items-center gap-1.5 transition active:scale-[0.99]"
                        >
                          <span>进入实战工作台</span>
                          <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenFoundationBridge(bridge.course)}
                          className="min-h-[38px] px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] hover:border-[var(--border-strong)] text-[var(--ink-primary)] font-medium inline-flex items-center gap-1 transition"
                        >
                          <span>{bridge.ctaLabel}</span>
                          <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : !trackPack ? (
            <div className="surface-card p-6 rounded-2xl text-xs text-[var(--ink-muted)]">
              {trackPackLoading
                ? `正在加载【${track.navLabelZh}】离线实战题包...`
                : `暂未加载到【${track.navLabelZh}】题包，请刷新重试。`}
            </div>
          ) : (
            <Suspense
              fallback={
                <div className="surface-card p-6 rounded-2xl text-xs text-[var(--ink-muted)]">
                  正在打开{track.navLabelZh}专项工作台...
                </div>
              }
            >
              {skill === 'listening' && (
                <PracticalWorkplaceBench
                  trackId={track.trackId as NonIeltsTrackId}
                  skill="listening"
                  pack={trackPack}
                  baseCefr={hydratedProfile.baseCefr}
                  accent={hydratedProfile.accent}
                  useSoftKeyboard={useSoftKeyboard}
                  onOpenClinicAtom={(aid) => onOpenClinicAtom?.(aid)}
                  onNotify={onNotify}
                />
              )}

              {skill === 'reading' && (
                <div data-track-reading-hub={track.trackId} className="space-y-4">
                  {track.trackId !== 'general' && (
                    <div
                      data-cet-reading-subtabs="true"
                      className="inline-flex flex-wrap items-center rounded-xl bg-[var(--surface-inset)] p-1 gap-1 text-xs font-medium"
                    >
                      <button
                        type="button"
                        data-reading-subtab="banked_cloze"
                        onClick={() => setCetReadingSubTab('banked_cloze')}
                        className={`min-h-[36px] px-3 py-1.5 rounded-[10px] inline-flex items-center gap-1.5 tabular-nums transition ${
                          cetReadingSubTab === 'banked_cloze'
                            ? 'bg-[var(--surface-card)] text-[var(--brand-text)] font-medium shadow-2xs'
                            : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        <Layers className="w-3.5 h-3.5 stroke-[1.75] shrink-0" aria-hidden="true" />
                        <span>15 选 10 选词填空 ({trackPack.sections.bankedCloze.length})</span>
                      </button>
                      <button
                        type="button"
                        data-reading-subtab="paragraph_matching"
                        onClick={() => setCetReadingSubTab('paragraph_matching')}
                        className={`min-h-[36px] px-3 py-1.5 rounded-[10px] inline-flex items-center gap-1.5 tabular-nums transition ${
                          cetReadingSubTab === 'paragraph_matching'
                            ? 'bg-[var(--surface-card)] text-[var(--brand-text)] font-medium shadow-2xs'
                            : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        <FileText className="w-3.5 h-3.5 stroke-[1.75] shrink-0" aria-hidden="true" />
                        <span>长篇段落匹配 ({trackPack.sections.paragraphMatching.length})</span>
                      </button>
                      <button
                        type="button"
                        data-reading-subtab="careful_reading"
                        onClick={() => setCetReadingSubTab('careful_reading')}
                        className={`min-h-[36px] px-3 py-1.5 rounded-[10px] inline-flex items-center gap-1.5 tabular-nums transition ${
                          cetReadingSubTab === 'careful_reading'
                            ? 'bg-[var(--surface-card)] text-[var(--brand-text)] font-medium shadow-2xs'
                            : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        <BookOpen className="w-3.5 h-3.5 stroke-[1.75] shrink-0" aria-hidden="true" />
                        <span>
                          {track.trackId === 'cet6' ? '深度学术阅读' : '仔细阅读'} (
                          {trackPack.sections.carefulReading.length})
                        </span>
                      </button>
                    </div>
                  )}

                  {track.trackId !== 'general' && cetReadingSubTab === 'banked_cloze' ? (
                    <BankedClozePlayer
                      trackId={track.trackId as NonIeltsTrackId}
                      passages={trackPack.sections.bankedCloze}
                      initialPassageId={
                        deepLinkedTrackTargetId &&
                        trackPack.sections.bankedCloze.some(
                          (p) => p.passageId === deepLinkedTrackTargetId
                        )
                          ? deepLinkedTrackTargetId
                          : undefined
                      }
                      useSoftKeyboard={useSoftKeyboard}
                      onOpenClinicAtom={(aid) => onOpenClinicAtom?.(aid)}
                      onNotify={onNotify}
                    />
                  ) : track.trackId !== 'general' && cetReadingSubTab === 'paragraph_matching' ? (
                    <ParagraphMatchingPlayer
                      key={
                        deepLinkedTrackTargetId &&
                        trackPack.sections.paragraphMatching.some(
                          (p) => p.passageId === deepLinkedTrackTargetId
                        )
                          ? `pm:${deepLinkedTrackTargetId}`
                          : 'pm:default'
                      }
                      trackId={track.trackId as NonIeltsTrackId}
                      passages={trackPack.sections.paragraphMatching}
                      initialPassageId={
                        deepLinkedTrackTargetId &&
                        trackPack.sections.paragraphMatching.some(
                          (p) => p.passageId === deepLinkedTrackTargetId
                        )
                          ? deepLinkedTrackTargetId
                          : undefined
                      }
                      useSoftKeyboard={useSoftKeyboard}
                      onOpenClinicAtom={(aid) => onOpenClinicAtom?.(aid)}
                      onNotify={onNotify}
                    />
                  ) : (
                    (() => {
                      const carefulList = trackPack.sections.carefulReading;
                      const activeCareful =
                        carefulList.find((p) => p.passageId === selectedCarefulReadingId) ||
                        carefulList[0];
                      if (!activeCareful) return null;
                      return (
                        <div className="space-y-4">
                          {carefulList.length > 1 && (
                            <div className="inline-flex flex-wrap items-center rounded-xl bg-[var(--surface-inset)] p-1 gap-1">
                              {carefulList.map((p, idx) => {
                                const active = p.passageId === activeCareful.passageId;
                                const pillLabel = `篇目 ${idx + 1} · ${p.title}`;
                                return (
                                  <button
                                    key={p.passageId}
                                    type="button"
                                    data-careful-reading-btn={p.passageId}
                                    title={pillLabel}
                                    onClick={() => setSelectedCarefulReadingId(p.passageId)}
                                    className={`min-h-[36px] px-3 py-1.5 rounded-[10px] text-xs font-medium truncate max-w-[260px] transition ${
                                      active
                                        ? 'bg-[var(--brand-primary)] text-white shadow-2xs'
                                        : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                                    }`}
                                  >
                                    {pillLabel}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                          <PassageExamPlayer
                            passage={activeCareful}
                            trackId={track.trackId}
                            useSoftKeyboard={useSoftKeyboard}
                            onNotify={onNotify}
                          />
                        </div>
                      );
                    })()
                  )}
                </div>
              )}

              {skill === 'writing' && (
                <PracticalWorkplaceBench
                  trackId={track.trackId as NonIeltsTrackId}
                  skill="writing"
                  pack={trackPack}
                  baseCefr={hydratedProfile.baseCefr}
                  accent={hydratedProfile.accent}
                  useSoftKeyboard={useSoftKeyboard}
                  onOpenClinicAtom={(aid) => onOpenClinicAtom?.(aid)}
                  onNotify={onNotify}
                />
              )}

              {skill === 'translation' &&
                (track.trackId === 'cet4' || track.trackId === 'cet6') && (
                  <ParagraphTranslationBench
                    trackId={track.trackId}
                    prompts={trackPack.sections.translation}
                    initialPromptId={
                      deepLinkedTrackTargetId &&
                      trackPack.sections.translation.some(
                        (p) => p.translationId === deepLinkedTrackTargetId
                      )
                        ? deepLinkedTrackTargetId
                        : undefined
                    }
                    useSoftKeyboard={useSoftKeyboard}
                    onOpenClinicAtom={(aid) => onOpenClinicAtom?.(aid)}
                    onNotify={onNotify}
                  />
                )}

              {skill === 'speaking' && (
                <PracticalWorkplaceBench
                  trackId={track.trackId as NonIeltsTrackId}
                  skill="speaking"
                  pack={trackPack}
                  baseCefr={hydratedProfile.baseCefr}
                  accent={hydratedProfile.accent}
                  useSoftKeyboard={useSoftKeyboard}
                  onOpenClinicAtom={(aid) => onOpenClinicAtom?.(aid)}
                  onNotify={onNotify}
                />
              )}
            </Suspense>
          )}
        </div>
      )}

      {/* IELTS TRACK: Full 4-Skill Combat Map, Strategy Course, Drills Bank & Long-Form Arenas */}
      {track.trackId === 'ielts' && skill === 'overview' && (
        <div className="space-y-4">
          <div data-ielts-overview-map="true" className="space-y-4">
            <div className="px-4 py-3 rounded-xl bg-[var(--surface-inset)] flex flex-wrap items-center justify-between gap-2.5 text-xs">
              <div>
                <h2 className="text-[15px] sm:text-base font-semibold text-[var(--ink-primary)]">
                  雅思四科实战地图
                </h2>
                <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
                  按阶段学方法（图解+随堂测）→ 趁热做本讲配套真题；全真 40 题模考冲刺建议配合正版剑桥雅思真题。
                </p>
              </div>
              <button
                type="button"
                data-overview-mistake-reflow-link="true"
                onClick={() => navigateHash('#/review/mistakes?action=import')}
                className="font-medium text-[var(--brand-text)] hover:underline inline-flex items-center gap-1 shrink-0"
              >
                <span>线下套卷错题？去复习库粘贴智能拆卡</span>
                <ArrowRight className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {/* Listening Card */}
              <div
                data-overview-skill-card="listening"
                className="surface-card p-5 sm:p-6 rounded-2xl space-y-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="p-2 rounded-[10px] bg-[var(--surface-inset)] text-[var(--ink-primary)]">
                      <Headphones className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                    </span>
                    <div>
                      <div className="text-[15px] sm:text-base font-semibold text-[var(--ink-primary)]">
                        听力 · Listening
                      </div>
                      <div className="text-xs text-[var(--ink-muted)]">
                        生存排雷 → Part 2–4 全题型 → 学术精听
                      </div>
                    </div>
                  </div>
                  <div className="text-right font-mono tabular-nums text-xs space-y-0.5 shrink-0">
                    <div className="text-[var(--ink-primary)] font-medium">
                      方法课 {overviewSkillStats.listening.guidesDone} / {overviewSkillStats.listening.guidesTotal} 讲
                    </div>
                    <div className="text-[var(--ink-muted)]">
                      题库 {overviewSkillStats.listening.drillsDone} / {overviewSkillStats.listening.drillsTotal} 题
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    data-overview-jump="listening:course"
                    onClick={() => triggerJump({ targetSkill: 'listening', skillMode: 'course' })}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium inline-flex items-center gap-1.5 transition active:scale-[0.99]"
                  >
                    <BookOpen className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>系统方法课</span>
                  </button>
                  <button
                    type="button"
                    data-overview-jump="listening:part34"
                    onClick={() => triggerJump({ targetSkill: 'listening', skillMode: 'part34' })}
                    className="min-h-[38px] px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] hover:border-[var(--border-strong)] text-[var(--ink-primary)] font-medium inline-flex items-center gap-1.5 transition"
                  >
                    <Headphones className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>Part 3/4 学术精听</span>
                  </button>
                  <button
                    type="button"
                    data-overview-jump="listening:drills"
                    onClick={() => triggerJump({ targetSkill: 'listening', skillMode: 'drills' })}
                    className="min-h-[38px] px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] hover:border-[var(--border-strong)] text-[var(--ink-primary)] font-medium inline-flex items-center gap-1.5 transition"
                  >
                    <Target className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>多题型题库</span>
                  </button>
                </div>
              </div>

              {/* Reading Card */}
              <div
                data-overview-skill-card="reading"
                className="surface-card p-5 sm:p-6 rounded-2xl space-y-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="p-2 rounded-[10px] bg-[var(--surface-inset)] text-[var(--ink-primary)]">
                      <BookOpen className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                    </span>
                    <div>
                      <div className="text-[15px] sm:text-base font-semibold text-[var(--ink-primary)]">
                        阅读 · Reading
                      </div>
                      <div className="text-xs text-[var(--ink-muted)]">
                        同义密码 → 八大题型 → 450/800 词长文
                      </div>
                    </div>
                  </div>
                  <div className="text-right font-mono tabular-nums text-xs space-y-0.5 shrink-0">
                    <div className="text-[var(--ink-primary)] font-medium">
                      方法课 {overviewSkillStats.reading.guidesDone} / {overviewSkillStats.reading.guidesTotal} 讲
                    </div>
                    <div className="text-[var(--ink-muted)]">
                      题库 {overviewSkillStats.reading.drillsDone} / {overviewSkillStats.reading.drillsTotal} 题
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    data-overview-jump="reading:course"
                    onClick={() => triggerJump({ targetSkill: 'reading', skillMode: 'course' })}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium inline-flex items-center gap-1.5 transition active:scale-[0.99]"
                  >
                    <BookOpen className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>系统方法课</span>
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
                    className="min-h-[38px] px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] hover:border-[var(--border-strong)] text-[var(--ink-primary)] font-medium inline-flex items-center gap-1.5 transition"
                  >
                    <FileText className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>450/800 词分级长文</span>
                  </button>
                  <button
                    type="button"
                    data-overview-jump="reading:drills"
                    onClick={() => triggerJump({ targetSkill: 'reading', skillMode: 'drills' })}
                    className="min-h-[38px] px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] hover:border-[var(--border-strong)] text-[var(--ink-primary)] font-medium inline-flex items-center gap-1.5 transition"
                  >
                    <Target className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>真题型题库</span>
                  </button>
                </div>
              </div>

              {/* Writing Card */}
              <div
                data-overview-skill-card="writing"
                className="surface-card p-5 sm:p-6 rounded-2xl space-y-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="p-2 rounded-[10px] bg-[var(--surface-inset)] text-[var(--ink-primary)]">
                      <PenTool className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                    </span>
                    <div>
                      <div className="text-[15px] sm:text-base font-semibold text-[var(--ink-primary)]">
                        写作 · Writing
                      </div>
                      <div className="text-xs text-[var(--ink-muted)]">
                        Task 1 五大图表 → Task 2 因果链 → 写作修改
                      </div>
                    </div>
                  </div>
                  <div className="text-right font-mono tabular-nums text-xs space-y-0.5 shrink-0">
                    <div className="text-[var(--ink-primary)] font-medium">
                      方法课 {overviewSkillStats.writing.guidesDone} / {overviewSkillStats.writing.guidesTotal} 讲
                    </div>
                    <div className="text-[var(--ink-muted)]">
                      题库 {overviewSkillStats.writing.drillsDone} / {overviewSkillStats.writing.drillsTotal} 题
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    data-overview-jump="writing:course"
                    onClick={() => triggerJump({ targetSkill: 'writing', skillMode: 'course' })}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium inline-flex items-center gap-1.5 transition active:scale-[0.99]"
                  >
                    <BookOpen className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>系统方法课</span>
                  </button>
                  <button
                    type="button"
                    data-overview-jump="writing:arena"
                    onClick={() => triggerJump({ targetSkill: 'writing', skillMode: 'arena' })}
                    className="min-h-[38px] px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] hover:border-[var(--border-strong)] text-[var(--ink-primary)] font-medium inline-flex items-center gap-1.5 transition"
                  >
                    <PenTool className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>写作修改工作台</span>
                  </button>
                  <button
                    type="button"
                    data-overview-jump="writing:drills"
                    onClick={() => triggerJump({ targetSkill: 'writing', skillMode: 'drills' })}
                    className="min-h-[38px] px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] hover:border-[var(--border-strong)] text-[var(--ink-primary)] font-medium inline-flex items-center gap-1.5 transition"
                  >
                    <Target className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>段落与因果链</span>
                  </button>
                </div>
              </div>

              {/* Speaking Card */}
              <div
                data-overview-skill-card="speaking"
                className="surface-card p-5 sm:p-6 rounded-2xl space-y-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="p-2 rounded-[10px] bg-[var(--surface-inset)] text-[var(--ink-primary)]">
                      <Mic className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                    </span>
                    <div>
                      <div className="text-[15px] sm:text-base font-semibold text-[var(--ink-primary)]">
                        口语 · Speaking
                      </div>
                      <div className="text-xs text-[var(--ink-muted)]">
                        5 讲方法路径 → Part 2 母题串题树 → 4-3-2 提速
                      </div>
                    </div>
                  </div>
                  <div className="text-right font-mono tabular-nums text-xs space-y-0.5 shrink-0">
                    <div className="text-[var(--ink-primary)] font-medium">
                      方法课 {overviewSkillStats.speaking.guidesDone} / {overviewSkillStats.speaking.guidesTotal} 讲
                    </div>
                    <div className="text-[var(--ink-muted)]">
                      题库 {overviewSkillStats.speaking.drillsDone} / {overviewSkillStats.speaking.drillsTotal} 题
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    data-overview-jump="speaking:course"
                    onClick={() => triggerJump({ targetSkill: 'speaking', skillMode: 'course' })}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium inline-flex items-center gap-1.5 transition active:scale-[0.99]"
                  >
                    <BookOpen className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>系统方法课</span>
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
                    className="min-h-[38px] px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] hover:border-[var(--border-strong)] text-[var(--ink-primary)] font-medium inline-flex items-center gap-1.5 transition"
                  >
                    <GitBranch className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>Part 2 母题串题树</span>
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
                    className="min-h-[38px] px-3 py-1.5 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] hover:border-[var(--border-strong)] text-[var(--ink-primary)] font-medium inline-flex items-center gap-1.5 transition"
                  >
                    <Zap className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    <span>4-3-2 提速练</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {track.trackId === 'ielts' && isIeltsRealSkill(skill) && (
        <div className="space-y-4">
          <SpringUnderlineTabs<SkillMode>
            ariaLabel="子模式"
            dataAttrs={{ 'data-ielts-submode-bar': skill }}
            items={subModeTabItems}
            value={skillMode}
            onChange={(id) => setSkillMode(id)}
          />

          <LiquidMorphBox stageKey={skillMode} direction={subModeDir}>
          <div className="space-y-4">
          {skill === 'listening' && skillMode !== 'course' && renderSection1Entry('toolbar')}

          {skill === 'writing' && (
            <div
              data-ielts-writing-task1-collocs="true"
              className="surface-card rounded-2xl px-4 py-3 sm:px-5 text-[13px]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="space-y-1 min-w-0">
                  <div className="text-[14px] font-semibold text-[var(--ink-primary)] flex items-center gap-1.5 tabular-nums">
                    <Layers
                      className="w-4 h-4 stroke-[1.75] text-[var(--brand-text)] shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      Task 1 图表趋势、地图与流程专属词伙（{task1CollocItems.length || 38} 组 · 已入库 {enrolledTask1Count}）
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    data-task1-colloc-batch-enroll="true"
                    onClick={async () => {
                      const added = await enrollUnitToFsrs('collocation', 'wcolloc_d01', 20);
                      onNotify(
                        added > 0
                          ? `已将 ${added} 组 Task 1 图表核心词伙加入 FSRS 复习本！`
                          : 'Task 1 图表首批词伙已全部在复习本中。'
                      );
                    }}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-[10px] bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white font-medium transition active:scale-[0.99]"
                  >
                    +20 加入复习
                  </button>
                  <button
                    type="button"
                    data-task1-colloc-toggle="true"
                    onClick={() => setShowTask1Collocs((v) => !v)}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-[10px] bg-[var(--surface-card)] border border-[var(--border-hairline)] hover:bg-[var(--surface-inset)] hover:border-[var(--border-strong)] text-[var(--ink-primary)] font-medium inline-flex items-center gap-1.5 transition"
                  >
                    <span>{showTask1Collocs ? '收起词伙表' : '按需展开词伙与例句'}</span>
                    {showTask1Collocs ? (
                      <ChevronUp className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <HydraulicCollapse open={showTask1Collocs && task1CollocItems.length > 0}>
                <div
                  data-task1-colloc-list="true"
                  className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3 max-h-80 overflow-y-auto mt-3 pt-3 border-t border-[var(--border-hairline)]"
                >
                  {task1CollocItems.map((it) => {
                    const already = enrolledTask1Set.has(it.itemId);
                    return (
                      <div
                        key={it.itemId}
                        data-task1-colloc-item={it.itemId}
                        className="py-2.5 border-b border-[var(--border-hairline)]/70 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="font-editorial-serif text-[16px] font-semibold text-[var(--ink-primary)]">
                              {it.phrase}
                            </div>
                            <div className="text-xs text-[var(--ink-muted)]">{it.zh}</div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              aria-label={`朗读 ${it.phrase}`}
                              title={`朗读 ${it.phrase}`}
                              onClick={() => playPronunciation({ text: it.phrase, rate: 0.96 })}
                              className="p-2 rounded-[10px] border border-[var(--border-hairline)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-inset)] transition"
                            >
                              <Volume2 className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              disabled={already}
                              onClick={async () => {
                                await addOrGetFsrsCard({
                                  itemId: it.itemId,
                                  source: 'Task 1 图表趋势与地图流程',
                                  cardType: 'colloc',
                                  snapshot: {
                                    word: it.phrase,
                                    cardKind: 'writing_collocation',
                                    prompt: it.zh,
                                    answers: [it.phrase],
                                    clozePattern: buildClozePattern(it.phrase),
                                    contextSentence: it.exampleEn,
                                    frontClozeSentence: it.clozeSentence,
                                    topicTag: it.topicTag,
                                    detail: it.exampleZh
                                      ? `Task 1 图表词伙｜${it.exampleZh}`
                                      : 'Task 1 图表趋势与地图流程',
                                  },
                                });
                                onNotify(`已收录 Task 1 词伙「${it.phrase}」到复习本！`);
                              }}
                              className={`min-h-[32px] px-2.5 py-1 rounded-[10px] text-xs font-medium inline-flex items-center gap-1 transition ${
                                already
                                  ? 'bg-[var(--status-success)]/[0.1] text-[var(--status-success)]'
                                  : 'bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white'
                              }`}
                            >
                              {already ? (
                                <>
                                  <Check className="w-3 h-3 stroke-[1.75]" aria-hidden="true" />
                                  <span>已收</span>
                                </>
                              ) : (
                                <span>+ 收录</span>
                              )}
                            </button>
                          </div>
                        </div>
                        {it.exampleEn && (
                          <div className="border-l-2 border-[var(--brand-text)] pl-3 space-y-0.5">
                            <div className="font-editorial-serif text-[15px] text-[var(--ink-primary)] leading-relaxed">
                              <LookupText text={it.exampleEn} />
                            </div>
                            {it.exampleZh && (
                              <div className="text-xs text-[var(--ink-muted)]">{it.exampleZh}</div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </HydraulicCollapse>
            </div>
          )}

          {skillMode === 'course' && (
            <Suspense
              fallback={
                <div className="space-y-4">
                  <div className="p-8 text-center text-xs text-[var(--ink-muted)]">
                    正在加载系统方法课...
                  </div>
                  {skill === 'listening' ? renderSection1Entry('sidebar') : null}
                </div>
              }
            >
              <IeltsStrategyCoursePanel
                skill={skill}
                guides={currentGuides}
                drills={currentDrills}
                profile={profile}
                initialUnitId={unit}
                initialStage={stage}
                initialLessonId={courseLessonId}
                externalKeyboardDetected={externalKeyboardDetected}
                onNavigateBridge={(targetHash) => {
                  const mBench =
                    /^#\/benchmark\/ielts\/(listening|reading|writing|speaking)(?:\?(.*))?$/.exec(
                      targetHash
                    );
                  if (mBench) {
                    const targetSkill = mBench[1] as RealIeltsSkillId;
                    const qs = new URLSearchParams(mBench[2] || '');
                    if (!qs.get('unit')) {
                      if (qs.get('drillId')) {
                        navigateHash(targetHash);
                        return;
                      }
                      const wantsDrills = qs.get('mode') === 'drills';
                      triggerJump({
                        targetSkill,
                        skillMode: wantsDrills ? 'drills' : 'arena',
                      });
                      return;
                    }
                  }
                  navigateHash(targetHash);
                }}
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
                sidebarFooter={skill === 'listening' ? renderSection1Entry('sidebar') : undefined}
              />
            </Suspense>
          )}

          {skillMode === 'arena' && (
            <Suspense
              fallback={
                <div className="p-8 text-center text-xs text-[var(--ink-muted)]">加载专项练习...</div>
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

          {skill === 'listening' && skillMode === 'part34' && (
            <Suspense
              fallback={
                <div className="p-8 text-center text-xs text-[var(--ink-muted)]">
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

          {skillMode === 'drills' && (
            <div data-ielts-drills-bank={skill} className="space-y-4">
              <div className="surface-card p-4 sm:p-5 rounded-2xl space-y-3 text-xs">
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
                      className={`px-2.5 py-1 rounded-md font-medium transition ${
                        drillKindFilter === 'all' && drillLessonFilter === 'all'
                          ? 'bg-[var(--brand-primary)] text-white'
                          : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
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
                        className={`px-2.5 py-1 rounded-md font-medium transition ${
                          drillKindFilter === opt.kind
                            ? 'bg-[var(--brand-primary)] text-white'
                            : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        {opt.label} ({opt.count})
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <label
                      htmlFor="ielts-drill-lesson-select"
                      className="text-[var(--ink-muted)] font-medium shrink-0"
                    >
                      按来源讲：
                    </label>
                    <select
                      id="ielts-drill-lesson-select"
                      data-drill-lesson-select="true"
                      title="按来源讲筛选配套真题"
                      value={drillLessonFilter}
                      onChange={(e) => {
                        setDrillLessonFilter(e.target.value);
                        setDrillKindFilter('all');
                        setActiveDrillIdx(0);
                        setDrillSolved(false);
                      }}
                      className="px-2.5 py-1 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-inset)] text-[var(--ink-primary)] text-xs font-medium max-w-[220px]"
                    >
                      <option value="all">全部来源讲 ({currentDrills.length} 题)</option>
                      {drillLessonOptions.map((opt) => (
                        <option
                          key={opt.lessonId}
                          value={opt.lessonId}
                          title={`${opt.lessonId} · ${opt.title} (${opt.count} 题)`}
                        >
                          {opt.lessonId} · {opt.title.slice(0, 18)} ({opt.count} 题)
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {drillLessonFilter !== 'all' && (
                  <div
                    data-drill-lesson-banner={drillLessonFilter}
                    className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-[10px] bg-[var(--surface-inset)]"
                  >
                    <span className="font-medium text-[var(--ink-primary)] inline-flex items-center gap-1.5 tabular-nums">
                      <Target className="w-3.5 h-3.5 stroke-[1.75] text-[var(--brand-text)] shrink-0" aria-hidden="true" />
                      <span>正在练习 {drillLessonFilter} 配套真题（共 {filteredDrills.length} 题）</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setDrillLessonFilter('all');
                        setActiveDrillIdx(0);
                        setDrillSolved(false);
                      }}
                      className="px-2.5 py-1 rounded-[10px] bg-[var(--surface-card)] border border-[var(--border-hairline)] hover:border-[var(--border-strong)] text-[var(--ink-primary)] font-medium transition"
                    >
                      查看本科全部 ({currentDrills.length} 题)
                    </button>
                  </div>
                )}

                {filteredDrills.length > 0 && (
                  <div
                    data-drill-directory="true"
                    className="flex flex-wrap items-center gap-1.5 pt-2.5 border-t border-[var(--border-hairline)]"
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
                          data-drill-dir-active={isCurrent ? 'true' : undefined}
                          title={`${d.sourceLessonId} · ${cleanTitle}`}
                          onClick={() => {
                            setActiveDrillIdx(idx);
                            setDrillSolved(false);
                          }}
                          className={`px-2 py-1 rounded-md font-mono font-medium inline-flex items-center gap-1 transition ${
                            isCurrent
                              ? 'bg-[var(--brand-primary)] text-white'
                              : done
                                ? 'bg-[var(--status-success)]/[0.1] text-[var(--status-success)] border border-[var(--status-success)]/30'
                                : 'bg-[var(--surface-inset)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                          }`}
                        >
                          {done && <CheckCircle2 className="w-3 h-3 stroke-[1.75] shrink-0" aria-hidden="true" />}
                          <span>{idx + 1}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {activeDrill ? (
                <>
                  <div
                    data-active-drill-id={activeDrill.drillId}
                    className="surface-card flex flex-wrap items-center justify-between gap-2 px-4 py-3 rounded-2xl text-xs"
                  >
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <span className="px-2.5 py-0.5 rounded-md bg-[var(--surface-inset)] text-[var(--ink-secondary)] font-medium">
                        {DRILL_KIND_LABELS[activeDrill.drill.kind] || activeDrill.kind}
                      </span>
                      <span className="font-mono tabular-nums font-medium text-[var(--ink-primary)]">
                        第 {safeDrillIdx + 1} / {filteredDrills.length} 题
                      </span>
                      <span
                        data-active-drill-lesson={activeDrill.sourceLessonId}
                        className="px-2 py-0.5 rounded-md bg-[var(--surface-inset)] font-mono font-medium text-[var(--ink-secondary)]"
                      >
                        {activeDrill.sourceLessonId}
                      </span>
                      <span
                        className="text-[var(--ink-muted)] truncate max-w-md"
                        title={stripLegacyExamSuffix(activeDrill.lessonTitle)}
                      >
                        {stripLegacyExamSuffix(activeDrill.lessonTitle)}
                      </span>
                      {masteredDrillSet.has(activeDrill.drillId) && (
                        <span className="px-2 py-0.5 rounded-md bg-[var(--status-success)]/[0.1] text-[var(--status-success)] font-medium inline-flex items-center gap-1">
                          <Check className="w-3 h-3 stroke-[1.75]" aria-hidden="true" />
                          <span>已通过</span>
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        disabled={safeDrillIdx <= 0}
                        onClick={() => {
                          setActiveDrillIdx((i) => Math.max(0, i - 1));
                          setDrillSolved(false);
                        }}
                        className="min-h-[34px] px-3 py-1 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] disabled:opacity-40 font-medium text-[var(--ink-primary)] transition"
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
                        className="min-h-[34px] px-3 py-1 rounded-[10px] border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-inset)] disabled:opacity-40 font-medium text-[var(--ink-primary)] transition"
                      >
                        下一题
                      </button>
                    </div>
                  </div>

                  <div
                    ref={drillHostRef}
                    data-no-context-ai={!drillSolved ? 'true' : undefined}
                  >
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
                          return;
                        }
                        const meta = extractDrillTutorMeta(activeDrill.drill, skill);
                        const userAns = (
                          res.userAnswer ||
                          captureDomUserAnswer(drillHostRef.current) ||
                          (res.correct ? meta.target : '(作答未通过 / 已揭晓)')
                        ).trim();
                        setTerminalDrillUserAnswer(userAns);
                        setDrillSolved(true);

                        void recordPracticeActivity({
                          field:
                            skill === 'listening'
                              ? 'listeningCount'
                              : skill === 'reading'
                                ? 'readingCount'
                                : 'outputCount',
                          delta: 1,
                          completedStepId: buildFlowStepId(skill),
                        }).catch(() => {});

                        if (res.correct) {
                          void recordItemOutcome({
                            itemId: activeDrill.drillId,
                            module: 'drill',
                            chapterId: skill,
                            isCorrect: true,
                          });
                          onNotify('真题型互动题作答通过！');
                        } else if (res.revealed) {
                          void recordItemOutcome({
                            itemId: activeDrill.drillId,
                            module: 'drill',
                            chapterId: skill,
                            isCorrect: false,
                          });
                          void recordMistakeEvent({
                            trackId: 'ielts',
                            module: skill,
                            itemId: activeDrill.drillId,
                            target: meta.target,
                            userInput: userAns,
                            errorTags: meta.errorTags,
                            deviceType: externalKeyboardDetected ? 'desktop-kb' : 'touch-pad',
                          }).catch(() => {});
                        }
                      }}
                    />
                  </div>

                  {drillSolved &&
                    (() => {
                      const meta = extractDrillTutorMeta(activeDrill.drill, skill);
                      return (
                        <ContextualTutorDrawer
                          scene="ielts_review"
                          trackId="ielts"
                          baseCefr={hydratedProfile.baseCefr}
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
                <div className="surface-card p-8 rounded-2xl text-center text-xs text-[var(--ink-muted)]">
                  当前筛选条件下暂无题目，点击「全部」查看本科全部真题。
                </div>
              )}
            </div>
          )}
          </div>
          </LiquidMorphBox>
        </div>
      )}
      </div>
      </LiquidMorphBox>
    </div>
  );
};
