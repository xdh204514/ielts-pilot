import type { DrillResult, ScaffoldedDrill } from '../../types/curriculum';

export type DrillKind = ScaffoldedDrill['kind'];

export interface DrillComponentProps<K extends DrillKind = DrillKind> {
  drill: Extract<ScaffoldedDrill, { kind: K }>;
  drillIndex: number;
  lessonId: string;
  spriteStageId?: string;
  attemptNumber?: number;
  isActive?: boolean;
  externalKeyboardDetected?: boolean;
  forceKeyboardOnly?: boolean;
  onResult: (result: DrillResult) => void;
}
