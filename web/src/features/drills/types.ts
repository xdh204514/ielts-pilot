import type {
  AudioSpriteRef,
  DrillResult,
  ScaffoldedDrill,
} from '../../types/curriculum';

export type DrillKind = ScaffoldedDrill['kind'];

export interface DrillComponentProps<K extends DrillKind = DrillKind> {
  drill: Extract<ScaffoldedDrill, { kind: K }>;
  drillIndex: number;
  lessonId: string;
  spriteStageId?: string;
  audioSpriteRef?: AudioSpriteRef;
  attemptNumber?: number;
  isActive?: boolean;
  deboxed?: boolean;
  externalKeyboardDetected?: boolean;
  forceKeyboardOnly?: boolean;
  onResult: (result: DrillResult) => void;
}
