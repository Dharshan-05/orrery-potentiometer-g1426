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
