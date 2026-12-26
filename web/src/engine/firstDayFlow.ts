import type {
  CurriculumManifestV6,
  InteractiveLesson,
  LessonProgressRecord,
  LessonSlide,
  PersonalizedStudyRoadmap,
  ScaffoldedDrill,
  StageId,
} from '../types/curriculum';
import type { OnboardingStage, UserProfileRecord } from '../types/pack';
import { resolveEffectiveEntryStage, resolveNextMainLesson } from './localPlannerL0';

export const POST_ONBOARDING_SESSION_KEY = 'ielts_v77_post_onboarding_open_counted';

export type LiteDrillSlotKind = 'choice' | 'sentence_builder' | 'dictation';

export interface SynthesizedChoiceDrill {
  kind: 'lite_choice';
  question: string;
  options: string[];
  correctIndex: number;
  why: string;
}

export interface LiteFirstLessonDrillItem {
  slot: LiteDrillSlotKind;
  slotLabel: string;
  drill: ScaffoldedDrill | SynthesizedChoiceDrill;
  originalIndex: number;
}

export interface LiteFirstLessonPlan {
  lessonId: string;
  title: string;
  slide: LessonSlide;
  drills: LiteFirstLessonDrillItem[];
}

export function resolveEffectiveOnboardingStage(
  profile?: Pick<UserProfileRecord, 'onboardingStage' | 'onboardingDone'>,
  hasLegacyProgress = false
): OnboardingStage {
  if (!profile) return 'welcome';
  if (profile.onboardingStage) return profile.onboardingStage;
  if (profile.onboardingDone || hasLegacyProgress) return 'done';
  return 'welcome';
}

export interface FirstDaySuppressionState {
  stage: OnboardingStage;
  isCompleted: boolean;
  showFirstDayFlow: boolean;
  allowInstallBanner: boolean;
  allowBackupReminder: boolean;
}

/**
 * F-C Suppression Rules:
 *  - Before `onboardingStage === 'done'`: NEVER show iPad install banner or backup reminder.
 *  - On completion (including "跳过引导"), write `postOnboardingOpens: 0` and mark current
 *    sessionStorage as counted; only a NEW session increments it to `>= 1`, unlocking the banner.
 *  - Legacy users (no `postOnboardingOpens` field) default to `1` so normal banner behavior holds.
 */
export function evaluateFirstDaySuppression(
  profile?: Pick<UserProfileRecord, 'onboardingStage' | 'onboardingDone' | 'postOnboardingOpens'>,
  hasLegacyProgress = false
): FirstDaySuppressionState {
  const stage = resolveEffectiveOnboardingStage(profile, hasLegacyProgress);
  const isCompleted = stage === 'done';
  const opensAfterDone = profile?.postOnboardingOpens ?? (isCompleted ? 1 : 0);

  return {
    stage,
    isCompleted,
    showFirstDayFlow: Boolean(profile && !isCompleted),
    allowInstallBanner: isCompleted && opensAfterDone >= 1,
    allowBackupReminder: isCompleted,
  };
}

export function isWithinFirstDayTomorrowPreviewWindow(
  profile?: Pick<UserProfileRecord, 'onboardingStage' | 'onboardingDone' | 'firstDayCompletedAt'>,
  nowMs = Date.now()
): boolean {
  if (!profile) return false;
  if (resolveEffectiveOnboardingStage(profile) !== 'done') return false;
  if (!profile.firstDayCompletedAt) return false;
  const elapsed = nowMs - profile.firstDayCompletedAt;
  return elapsed >= 0 && elapsed <= 24 * 3600 * 1000;
}

export function getEndOfTomorrowTimestamp(nowMs = Date.now()): number {
  const d = new Date(nowMs);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 2, 0, 0, 0, 0).getTime() - 1;
}

/**
 * F-C First Lesson Picker:
 * Matches `localPlannerL0`'s `effectiveEntryStage` (considering `pendingExemptStageIds`)
 * and picks the first non-exempt lesson in that effective entry stage.
 */
export function pickFirstDayLessonId(
  curriculum: Pick<CurriculumManifestV6, 'lessonIndex'>,
  roadmap?: Partial<
    Pick<PersonalizedStudyRoadmap, 'entryStageId' | 'exemptStageIds' | 'pendingExemptStageIds'>
  > | null
): string {
  const entryStage: StageId = resolveEffectiveEntryStage(roadmap);
  const exemptSet = new Set<StageId>(roadmap?.exemptStageIds || []);

  const entryMatch = curriculum.lessonIndex.find(
    (l) => l.stageId === entryStage && !exemptSet.has(l.stageId)
  );
  if (entryMatch) return entryMatch.lessonId;

  const anyNonExempt = curriculum.lessonIndex.find((l) => !exemptSet.has(l.stageId));
  return anyNonExempt?.lessonId || curriculum.lessonIndex[0]?.lessonId || 'L1.1';
}

export function pickTomorrowNextLessonId(
  curriculum: Pick<CurriculumManifestV6, 'lessonIndex'>,
  currentLessonId: string,
  lessonProgressRows?: readonly Pick<LessonProgressRecord, 'lessonId' | 'status'>[],
  roadmap?: Partial<
    Pick<PersonalizedStudyRoadmap, 'entryStageId' | 'exemptStageIds' | 'pendingExemptStageIds'>
  > | null
): string {
  if (lessonProgressRows) {
    const { nextMainLesson } = resolveNextMainLesson({
      lessonIndex: curriculum.lessonIndex,
      lessonProgressRows,
      roadmap,
    });
    if (nextMainLesson) return nextMainLesson.lessonId;
  }
  return currentLessonId || curriculum.lessonIndex[0]?.lessonId || 'L1.1';
}

const CHOICE_DRILL_KINDS = new Set<ScaffoldedDrill['kind']>([
  'minimal_pair',
  'mcq_single',
  'mcq_multi',
  'tfng_guided',
  'matching',
  'matching_headings',
  'paraphrase_reflex',
  'svo_spotter',
  'multi_question_passage',
  'map_labelling',
]);

const DICTATION_DRILL_KINDS = new Set<ScaffoldedDrill['kind']>([
  'sentence_dictation',
  'guided_listening_cloze',
]);

/**
 * F-C Lite First Lesson Selector:
 * Takes ONLY `slides[0]` and 3 drills ordered strictly:
 *   1. Choice question (选择题)
 *   2. Sentence builder (连词成句)
 *   3. Dictation / listening cloze (听写)
 * If a lesson has no choice-type item in `scaffoldedDrills` (e.g. L1.1), synthesizes
 * Slot 1 cleanly from `slides[1].quickCheck` or `microReading.comprehensionCheck`.
 */
export function selectLiteFirstLessonDrills(lesson: InteractiveLesson): LiteFirstLessonPlan {
  const slide = lesson.slides[0];
  const usedIndices = new Set<number>();
  const picked: LiteFirstLessonDrillItem[] = [];

  // Slot 1: Choice question (选择题)
  const choiceIdx = lesson.scaffoldedDrills.findIndex((d) => CHOICE_DRILL_KINDS.has(d.kind));
  if (choiceIdx >= 0) {
    usedIndices.add(choiceIdx);
    picked.push({
      slot: 'choice',
      slotLabel: '第 1 题 · 选择题',
      drill: lesson.scaffoldedDrills[choiceIdx],
      originalIndex: choiceIdx,
    });
  } else {
    const qc = lesson.slides[1]?.quickCheck || lesson.slides[0]?.quickCheck;
    const comp = lesson.microReading?.comprehensionCheck;
    const synth: SynthesizedChoiceDrill = qc
      ? {
          kind: 'lite_choice',
          question: qc.question,
          options: [...qc.options],
          correctIndex: qc.correctIndex,
          why: qc.why,
        }
      : {
          kind: 'lite_choice',
          question: comp.question,
          options: [...comp.options],
          correctIndex: comp.correctIndex,
          why: comp.explanation,
        };
    picked.push({
      slot: 'choice',
      slotLabel: '第 1 题 · 选择题',
      drill: synth,
      originalIndex: -1,
    });
  }

  // Slot 2: Sentence builder (连词成句)
  const builderIdx = lesson.scaffoldedDrills.findIndex(
    (d, i) => !usedIndices.has(i) && d.kind === 'dual_mode_sentence_builder'
  );
  if (builderIdx >= 0) {
    usedIndices.add(builderIdx);
    picked.push({
      slot: 'sentence_builder',
      slotLabel: '第 2 题 · 连词成句',
      drill: lesson.scaffoldedDrills[builderIdx],
      originalIndex: builderIdx,
    });
  }

  // Slot 3: Dictation (听写)
  const dictIdx = lesson.scaffoldedDrills.findIndex(
    (d, i) => !usedIndices.has(i) && DICTATION_DRILL_KINDS.has(d.kind)
  );
  if (dictIdx >= 0) {
    usedIndices.add(dictIdx);
    picked.push({
      slot: 'dictation',
      slotLabel: '第 3 题 · 听写练习',
      drill: lesson.scaffoldedDrills[dictIdx],
      originalIndex: dictIdx,
    });
  }

  // Ensure strictly 3 drills if a stage's first lesson lacked builder or dictation
  for (let i = 0; i < lesson.scaffoldedDrills.length && picked.length < 3; i++) {
    if (usedIndices.has(i)) continue;
    const d = lesson.scaffoldedDrills[i];
    if (d.kind === 'reading_endurance_sprint' || d.kind === 'paragraph_writing') continue;
    usedIndices.add(i);
    picked.push({
      slot: picked.length === 1 ? 'sentence_builder' : 'dictation',
      slotLabel: `第 ${picked.length + 1} 题 · 热身练习`,
      drill: d,
      originalIndex: i,
    });
  }

  return {
    lessonId: lesson.lessonId,
    title: lesson.title,
    slide,
    drills: picked.slice(0, 3),
  };
}
