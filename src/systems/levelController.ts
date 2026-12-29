import { LEVEL_DEFINITIONS, type LevelDefinition, type LevelTargetStage } from '@/config/levelDefinitions';
import type { LevelId } from '@/types/game';
import { createBeamState, updateBeamPhysics, type BeamState } from '@/systems/beamPhysics';
import { createCrystalState, getCrystalWorldPosition, updateCrystalPhysics, type CrystalState } from '@/systems/crystalPhysics';
import { distributeVoltage, evaluateVoltageHealth, type VoltageDistribution, type VoltageHealthReport } from '@/systems/electrical';
import { applyDamage, createIntegrityState, tickIntegrityState, type IntegrityState } from '@/systems/failureSystem';
import { createDualMotorBank, updateDualMotorBank, type DualMotorBank } from '@/systems/motorSimulation';
import { createPotentiometer, nudgePotentiometer, type PotentiometerState } from '@/systems/potentiometer';
import { createRetrogradeArms, updateRetrogradeArms, type RetrogradeArm } from '@/systems/retrogradeHazards';

export const PIVOT_X = 640;
export const PIVOT_Y = 392;

export interface LevelSnapshot {
  levelId: LevelId;
  definition: LevelDefinition;
  stageIndex: number;
  stage: LevelTargetStage;
  stageHoldProgress: number;
  overallProgress: number;
  timeRemaining: number;
  timeElapsed: number;
  potA: PotentiometerState;
  potB: PotentiometerState | null;
  activePotIndex: 0 | 1;
  voltage: VoltageDistribution;
  health: VoltageHealthReport;
  motors: DualMotorBank;
  beam: BeamState;
  crystal: CrystalState;
  integrity: IntegrityState;
  averageStability: number;
  tutorialHint: string;
  retrogradeArms: RetrogradeArm[];
  hazardWarning: boolean;
  hazardCollision: boolean;
  completed: boolean;
}

/**
 * Pure simulation controller driving Level 1 (single potentiometer tutorial)
 * and extensible to Level 2 (dual potentiometer network + retrograde hazards).
 */
export class LevelController {
  public readonly levelId: LevelId;
  public readonly definition: LevelDefinition;
  public potA: PotentiometerState;
  public potB: PotentiometerState | null;
  public activePotIndex: 0 | 1 = 0;
  public motors: DualMotorBank;
  public beam: BeamState;
  public crystal: CrystalState;
  public integrity: IntegrityState;
  public voltage: VoltageDistribution;
  public health: VoltageHealthReport;

  public stageIndex = 0;
  public stageHoldTimer = 0;
  public timeElapsed = 0;
  public timeRemaining: number;
  public retrogradeArms: RetrogradeArm[] = [];
  public hazardWarning = false;
  public hazardCollision = false;
  public completed = false;
  private stabilitySum = 0;
  private stabilitySamples = 0;

  constructor(levelId: LevelId) {
    this.levelId = levelId;
    this.definition = LEVEL_DEFINITIONS[levelId];
    this.potA = createPotentiometer('pot-a', levelId === 1 ? 'Epicycle-Arm Potentiometer' : 'Left Potentiometer', 0.5, 'blue');
    this.potB = this.definition.dualNetwork
      ? createPotentiometer('pot-b', 'Right Potentiometer', 0.5, 'amber')
      : null;
    this.motors = createDualMotorBank();
    this.beam = createBeamState();
    this.crystal = createCrystalState();
    this.integrity = createIntegrityState();
    this.timeRemaining = this.definition.timeLimitSeconds;
    if (this.definition.hasRetrogradeHazards && this.definition.retrogradeArmCount > 0) {
      this.retrogradeArms = createRetrogradeArms(
        PIVOT_X,
        PIVOT_Y,
        this.definition.retrogradeArmCount,
        this.definition.retrogradeSpeedMultiplier,
      );
    }

    const stage = this.getCurrentStage();
    this.voltage = distributeVoltage(stage.totalVoltage, 0.5);
    this.health = evaluateVoltageHealth(this.voltage, stage.targetPosition, stage.tolerance);
  }

  public getCurrentStage(): LevelTargetStage {
    return this.definition.stages[Math.min(this.stageIndex, this.definition.stages.length - 1)];
  }

  public getEffectivePosition(): number {
    if (this.potB) {
      // Split-lane differential network: blend Left & Right sliders
      return Math.max(0, Math.min(1, (this.potA.position + this.potB.position) / 2));
    }
    return this.potA.position;
  }

  public switchActivePot(): void {
    if (!this.potB) return;
    this.activePotIndex = this.activePotIndex === 0 ? 1 : 0;
  }

  public step(
    dt: number,
    primaryAxis: number,
    secondaryAxis: number,
    externalTorque: number = 0,
  ): void {
    if (this.completed || this.integrity.failed) return;

    const sliderSpeed = 0.52;
    if (this.potB) {
      if (primaryAxis !== 0) nudgePotentiometer(this.potA, primaryAxis * sliderSpeed * dt);
      if (secondaryAxis !== 0) nudgePotentiometer(this.potB, secondaryAxis * sliderSpeed * dt);
    } else {
      const combinedAxis = primaryAxis !== 0 ? primaryAxis : secondaryAxis;
      if (combinedAxis !== 0) nudgePotentiometer(this.potA, combinedAxis * sliderSpeed * dt);
    }

    this.timeElapsed += dt;
    this.timeRemaining = Math.max(0, this.timeRemaining - dt);

    const stage = this.getCurrentStage();
    const effectiveP = this.getEffectivePosition();

    this.voltage = distributeVoltage(stage.totalVoltage, effectiveP);
    this.health = evaluateVoltageHealth(this.voltage, stage.targetPosition, stage.tolerance);

    // Motor torque combines player voltage split plus subtle harmonic drift disturbance
    const netMotorTorque = updateDualMotorBank(
      this.motors,
      this.voltage.motorAVoltage,
      this.voltage.motorBVoltage,
      dt,
      this.levelId === 1 ? 0.036 : 0.044,
    );

    // Retrograde planetary arms (Level 2) inject warning proximity tug and impact damage
    let hazardTorque = 0;
    this.hazardWarning = false;
    this.hazardCollision = false;
    if (this.retrogradeArms.length > 0) {
      const crystalPos = getCrystalWorldPosition(this.crystal, this.beam, PIVOT_X, PIVOT_Y);
      const hazard = updateRetrogradeArms(
        this.retrogradeArms,
        { x: crystalPos.x, y: crystalPos.y, radius: this.crystal.radius * 0.85 },
        PIVOT_Y,
        dt,
      );
      this.hazardWarning = hazard.anyWarning;
      this.hazardCollision = hazard.collided;
      hazardTorque = hazard.torqueImpulse;
      if (hazard.damageAmount > 0) {
        applyDamage(
          this.integrity,
          hazard.damageAmount,
          'Crystal shattered by planetary interference.',
        );
      }
    }

    // Target bias torque keeps the beam centered when aligned on the target ratio,
    // while gentle sinusoidal drift adds active challenge without overpowering lock.
    const driftWave =
      Math.sin(this.timeElapsed * (this.levelId === 1 ? 0.95 : 1.35)) * stage.disturbanceStrength * 0.55 +
      Math.cos(this.timeElapsed * 0.42) * stage.disturbanceStrength * 0.25;

    const targetBalanceOffset = (effectiveP - stage.targetPosition) * 3.4;
    const totalTorque = targetBalanceOffset + driftWave + externalTorque + hazardTorque;
    // Slight recentering nudge while crystal stays inside the calibration zone
    if (this.health.inTargetZone && !this.crystal.fallen) {
      this.crystal.velocityX *= 1 - Math.min(0.9, 1.4 * dt);
      this.crystal.offsetX *= 1 - Math.min(0.5, 0.45 * dt);
    }
    void netMotorTorque;

    updateBeamPhysics(this.beam, totalTorque, 0, dt);
    updateCrystalPhysics(this.crystal, this.beam, PIVOT_X, PIVOT_Y, dt);

    this.stabilitySum += this.crystal.stability;
    this.stabilitySamples += 1;

    // Calibration hold advances when crystal stays stable and slider sits near target
    const crystalSteady = this.crystal.stability >= 0.48 && !this.crystal.fallen;
    if (this.health.inTargetZone && crystalSteady) {
      this.stageHoldTimer += dt;
      if (this.stageHoldTimer >= stage.holdSeconds) {
        this.stageHoldTimer = 0;
        if (this.stageIndex < this.definition.stages.length - 1) {
          this.stageIndex += 1;
        } else {
          this.completed = true;
        }
      }
    } else {
      this.stageHoldTimer = Math.max(0, this.stageHoldTimer - dt * 0.45);
    }

    tickIntegrityState(
      this.integrity,
      dt,
      this.health.anyOverload,
      this.crystal.fallen,
      this.timeRemaining,
    );
  }

  public getSnapshot(): LevelSnapshot {
    const stage = this.getCurrentStage();
    const stageHoldProgress = Math.min(1, this.stageHoldTimer / stage.holdSeconds);
    const overallProgress =
      (this.stageIndex + stageHoldProgress) / this.definition.stages.length;
    const averageStability =
      this.stabilitySamples > 0 ? this.stabilitySum / this.stabilitySamples : 1;

    return {
      levelId: this.levelId,
      definition: this.definition,
      stageIndex: this.stageIndex,
      stage,
      stageHoldProgress,
      overallProgress: this.completed ? 1 : overallProgress,
      timeRemaining: this.timeRemaining,
      timeElapsed: this.timeElapsed,
      potA: this.potA,
      potB: this.potB,
      activePotIndex: this.activePotIndex,
      voltage: this.voltage,
      health: this.health,
      motors: this.motors,
      beam: this.beam,
      crystal: this.crystal,
      integrity: this.integrity,
      averageStability,
      tutorialHint: this.getTutorialHint(stage),
      retrogradeArms: this.retrogradeArms,
      hazardWarning: this.hazardWarning,
      hazardCollision: this.hazardCollision,
      completed: this.completed,
    };
  }

  private getTutorialHint(stage: LevelTargetStage): string {
    if (this.health.anyOverload) {
      return '⚠ OVERLOAD! Move slider toward center immediately.';
    }
    if (this.crystal.stability < 0.4) {
      return '⚠ Crystal drifting! Counter-tilt the beam to recenter.';
    }
    if (this.health.inTargetZone) {
      return '✓ Target locked — hold steady to complete calibration!';
    }
    const pct = Math.round(stage.targetPosition * 100);
    return this.potB
      ? `Align combined ratio near ${pct}% / ${100 - pct}%`
      : `Adjust slider near ${pct}% Motor A (${100 - pct}% Motor B)`;
  }
}
