export type FailureReason =
  | 'The crystal has fallen from the beam.'
  | 'Machine integrity collapsed under overload.'
  | 'Observatory calibration timer expired.'
  | 'Crystal shattered by planetary interference.';

export interface IntegrityState {
  integrity: number;
  damageFlash: number;
  overloadTimer: number;
  failed: boolean;
  reason: FailureReason | null;
}

export function createIntegrityState(): IntegrityState {
  return {
    integrity: 100,
    damageFlash: 0,
    overloadTimer: 0,
    failed: false,
    reason: null,
  };
}

export function applyDamage(
  state: IntegrityState,
  amount: number,
  reason: FailureReason = 'Machine integrity collapsed under overload.',
): void {
  if (state.failed || amount <= 0) return;
  state.integrity = Math.max(0, state.integrity - amount);
  state.damageFlash = Math.min(1, state.damageFlash + Math.min(0.65, amount * 0.04));
  if (state.integrity <= 0) {
    state.failed = true;
    state.reason = reason;
  }
}

export function tickIntegrityState(
  state: IntegrityState,
  dt: number,
  isOverloaded: boolean,
  crystalFallen: boolean,
  timeRemaining: number,
): void {
  state.damageFlash = Math.max(0, state.damageFlash - dt * 2.2);

  if (state.failed) return;

  if (crystalFallen) {
    state.failed = true;
    state.reason = 'The crystal has fallen from the beam.';
    return;
  }

  if (timeRemaining <= 0) {
    state.failed = true;
    state.reason = 'Observatory calibration timer expired.';
    return;
  }

  if (isOverloaded) {
    state.overloadTimer += dt;
    applyDamage(state, 11.5 * dt, 'Machine integrity collapsed under overload.');
  } else {
    state.overloadTimer = Math.max(0, state.overloadTimer - dt * 1.5);
  }
}
