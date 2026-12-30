/**
 * V9.4 Editorial Studio Graded Reading Facade (`GradedReadingPlayer.tsx`):
 * Delegates to `PassageExamPlayer`, engaging the 7:5 Left-Passage / Right-Questions
 * Split Monograph Desk (`lg:grid-cols-12`, `17px Crimson Pro` prose, de-boxed options,
 * scholarly left-rule explanations) for >180-word / multi-question graded articles,
 * and Centered Single-Flow Monograph (`max-w-3xl`) for <=180-word single-question items.
 */
export {
  PassageExamPlayer as GradedReadingPlayer,
  type PassageExamPlayerProps as GradedReadingPlayerProps,
  evaluatePassageExamSubmission as evaluateGradedReadingSubmission,
  preparePassageMcqOptions as prepareGradedMcqOptions,
  type PassageQuestionOutcome as GradedQuestionOutcome,
  type PassageExamSubmission as GradedReadingSubmission,
} from './PassageExamPlayer';
