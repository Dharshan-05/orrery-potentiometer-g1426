import { clampNormalized } from '@/systems/potentiometer';

export interface VoltageDistribution {
  totalVoltage: number;
  position: number;
  motorAVoltage: number;
  motorBVoltage: number;
  motorAPercent: number;
  motorBPercent: number;
}

/**
 * Core electrical resource model:
 *   VA = Vtotal * p
 *   VB = Vtotal * (1 - p)
 */
export function distributeVoltage(
  totalVoltage: number,
  potPosition: number,
): VoltageDistribution {
  const safeTotal = Math.max(0, Number.isFinite(totalVoltage) ? totalVoltage : 0);
  const p = clampNormalized(potPosition);
  const motorAVoltage = safeTotal * p;
  const motorBVoltage = safeTotal * (1 - p);

  return {
    totalVoltage: safeTotal,
    position: p,
    motorAVoltage,
    motorBVoltage,
    motorAPercent: p * 100,
    motorBPercent: (1 - p) * 100,
  };
}

export const OVERLOAD_VOLTAGE_THRESHOLD = 92;

export interface VoltageHealthReport {
  motorAOverload: boolean;
  motorBOverload: boolean;
  anyOverload: boolean;
  overloadSeverity: number;
  inTargetZone: boolean;
  targetError: number;
}

/**
 * Evaluates live coil overload risk and target alignment accuracy.
 */
export function evaluateVoltageHealth(
  dist: VoltageDistribution,
  targetPosition: number,
  tolerance: number,
  overloadThreshold: number = OVERLOAD_VOLTAGE_THRESHOLD,
): VoltageHealthReport {
  const motorAOverload = dist.motorAVoltage >= overloadThreshold;
  const motorBOverload = dist.motorBVoltage >= overloadThreshold;
  const maxExcess = Math.max(
    dist.motorAVoltage - overloadThreshold,
    dist.motorBVoltage - overloadThreshold,
    0,
  );
  const overloadSeverity = Math.min(1, maxExcess / 25);
  const targetError = Math.abs(dist.position - targetPosition);

  return {
    motorAOverload,
    motorBOverload,
    anyOverload: motorAOverload || motorBOverload,
    overloadSeverity,
    inTargetZone: targetError <= tolerance,
    targetError,
  };
}
