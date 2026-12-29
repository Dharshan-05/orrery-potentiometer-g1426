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
  retrogradeArmCount: number;
  retrogradeSpeedMultiplier: number;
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
    retrogradeArmCount: 0,
    retrogradeSpeedMultiplier: 1,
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
    retrogradeArmCount: 2,
    retrogradeSpeedMultiplier: 1,
    objectiveText: 'Balance both networks and dodge retrograde arms!',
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
        disturbanceStrength: 0.56,
      },
    ],
  },
  3: {
    id: 3,
    eyebrow: 'Level 3',
    name: 'The Harmonic Crucible',
    description: 'High-voltage surges narrow your safe overload margin.',
    timeLimitSeconds: 130,
    difficultyLabel: 'Hard • High Voltage',
    dualNetwork: false,
    hasRetrogradeHazards: true,
    retrogradeArmCount: 1,
    retrogradeSpeedMultiplier: 1.15,
    objectiveText: 'Hold crisp calibration under high-voltage surge!',
    stages: [
      {
        label: 'Stage 1: Thermal Ignition (44 / 56)',
        targetPosition: 0.44,
        tolerance: 0.07,
        holdSeconds: 7.5,
        totalVoltage: 108,
        disturbanceStrength: 0.38,
      },
      {
        label: 'Stage 2: Surge Counterweight (68 / 32)',
        targetPosition: 0.68,
        tolerance: 0.068,
        holdSeconds: 8.5,
        totalVoltage: 118,
        disturbanceStrength: 0.5,
      },
      {
        label: 'Stage 3: Coil Threshold (31 / 69)',
        targetPosition: 0.31,
        tolerance: 0.065,
        holdSeconds: 9,
        totalVoltage: 126,
        disturbanceStrength: 0.58,
      },
    ],
  },
  4: {
    id: 4,
    eyebrow: 'Level 4',
    name: 'The Twin Pendulum Vault',
    description: 'Synchronize twin sliders amidst sweeping triple arms.',
    timeLimitSeconds: 135,
    difficultyLabel: 'Expert • Triple Arms',
    dualNetwork: true,
    hasRetrogradeHazards: true,
    retrogradeArmCount: 3,
    retrogradeSpeedMultiplier: 1.12,
    objectiveText: 'Stabilize dual networks through triple interference!',
    stages: [
      {
        label: 'Phase 1: Counter-Swing Alignment',
        targetPosition: 0.42,
        tolerance: 0.068,
        holdSeconds: 8,
        totalVoltage: 112,
        disturbanceStrength: 0.44,
      },
      {
        label: 'Phase 2: Pendulum Inversion',
        targetPosition: 0.66,
        tolerance: 0.064,
        holdSeconds: 9,
        totalVoltage: 118,
        disturbanceStrength: 0.56,
      },
      {
        label: 'Phase 3: Vault Harmonic Lock',
        targetPosition: 0.5,
        tolerance: 0.06,
        holdSeconds: 10,
        totalVoltage: 124,
        disturbanceStrength: 0.64,
      },
    ],
  },
  5: {
    id: 5,
    eyebrow: 'Level 5',
    name: 'The Eclipse Sanctum',
    description: 'Extreme bias targets push both coils near failure.',
    timeLimitSeconds: 120,
    difficultyLabel: 'Master • Surge Cycle',
    dualNetwork: true,
    hasRetrogradeHazards: true,
    retrogradeArmCount: 3,
    retrogradeSpeedMultiplier: 1.38,
    objectiveText: 'Survive eclipse transits near the overload edge!',
    stages: [
      {
        label: 'Phase 1: Umbra Entry (71 / 29)',
        targetPosition: 0.71,
        tolerance: 0.062,
        holdSeconds: 8.5,
        totalVoltage: 116,
        disturbanceStrength: 0.52,
      },
      {
        label: 'Phase 2: Totality Drift (28 / 72)',
        targetPosition: 0.28,
        tolerance: 0.06,
        holdSeconds: 9,
        totalVoltage: 122,
        disturbanceStrength: 0.62,
      },
      {
        label: 'Phase 3: Corona Equilibrium (54 / 46)',
        targetPosition: 0.54,
        tolerance: 0.058,
        holdSeconds: 10,
        totalVoltage: 128,
        disturbanceStrength: 0.68,
      },
    ],
  },
  6: {
    id: 6,
    eyebrow: 'Level 6',
    name: 'The Grand Orrery Core',
    description: 'Final trial: four rapid arms and four endurance locks.',
    timeLimitSeconds: 165,
    difficultyLabel: 'Extreme • Final Trial',
    dualNetwork: true,
    hasRetrogradeHazards: true,
    retrogradeArmCount: 4,
    retrogradeSpeedMultiplier: 1.5,
    objectiveText: 'Master all four harmonic locks at the Orrery Core!',
    stages: [
      {
        label: 'Lock 1: Core Awakening (50 / 50)',
        targetPosition: 0.5,
        tolerance: 0.06,
        holdSeconds: 7.5,
        totalVoltage: 115,
        disturbanceStrength: 0.48,
      },
      {
        label: 'Lock 2: Outer Ring Surge (72 / 28)',
        targetPosition: 0.72,
        tolerance: 0.058,
        holdSeconds: 8.5,
        totalVoltage: 122,
        disturbanceStrength: 0.58,
      },
      {
        label: 'Lock 3: Counter-Orbit Shear (27 / 73)',
        targetPosition: 0.27,
        tolerance: 0.056,
        holdSeconds: 9,
        totalVoltage: 126,
        disturbanceStrength: 0.65,
      },
      {
        label: 'Lock 4: Celestial Singularity (58 / 42)',
        targetPosition: 0.58,
        tolerance: 0.055,
        holdSeconds: 10.5,
        totalVoltage: 132,
        disturbanceStrength: 0.72,
      },
    ],
  },
};
