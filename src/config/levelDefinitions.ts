import type { LevelId } from '@/types/game';

export interface LevelTargetStage {
  label: string;
  targetPosition: number;
  tolerance: number;
  holdSeconds: number;
  totalVoltage: number;
  disturbanceStrength: number;
}

export interface LevelDefinition {
  id: LevelId;
  eyebrow: string;
  name: string;
  description: string;
  timeLimitSeconds: number;
  difficultyLabel: string;
  dualNetwork: boolean;
  hasRetrogradeHazards: boolean;
  objectiveText: string;
  stages: LevelTargetStage[];
}

export const LEVEL_DEFINITIONS: Record<LevelId, LevelDefinition> = {
  1: {
    id: 1,
    eyebrow: 'Level 1',
    name: 'The Alignment Chamber',
    description: 'Master the basic potentiometer and balance the crystal.',
    timeLimitSeconds: 105,
    difficultyLabel: 'Standard • Tutorial',
    dualNetwork: false,
    hasRetrogradeHazards: false,
    objectiveText: 'Divide voltage precisely and keep the crystal centered!',
    stages: [
      {
        label: 'Stage 1: Neutral Calibration (50 / 50)',
        targetPosition: 0.5,
        tolerance: 0.085,
        holdSeconds: 5.5,
        totalVoltage: 100,
        disturbanceStrength: 0.14,
      },
      {
        label: 'Stage 2: Counter-Bias Motor A (60 / 40)',
        targetPosition: 0.6,
        tolerance: 0.08,
        holdSeconds: 6.5,
        totalVoltage: 100,
        disturbanceStrength: 0.24,
      },
      {
        label: 'Stage 3: Harmonic Lock Motor B (38 / 62)',
        targetPosition: 0.38,
        tolerance: 0.075,
        holdSeconds: 7.5,
        totalVoltage: 105,
        disturbanceStrength: 0.32,
      },
    ],
  },
  2: {
    id: 2,
    eyebrow: 'Level 2',
    name: 'The Retrograde Observatory',
    description: 'Manage dual controls and survive planetary interference.',
    timeLimitSeconds: 150,
    difficultyLabel: 'Hard • Dual Network',
    dualNetwork: true,
    hasRetrogradeHazards: true,
    objectiveText: 'Balance both networks and keep the crystal centered!',
    stages: [
      {
        label: 'Phase 1: Split-Lane Synchronization',
        targetPosition: 0.52,
        tolerance: 0.075,
        holdSeconds: 8,
        totalVoltage: 105,
        disturbanceStrength: 0.34,
      },
      {
        label: 'Phase 2: Retrograde Transit Surge',
        targetPosition: 0.65,
        tolerance: 0.07,
        holdSeconds: 9,
        totalVoltage: 112,
        disturbanceStrength: 0.48,
      },
      {
        label: 'Phase 3: Eclipse Resonance',
        targetPosition: 0.34,
        tolerance: 0.068,
        holdSeconds: 10,
        totalVoltage: 118,
        disturbanceStrength: 0.6,
      },
    ],
  },
};
