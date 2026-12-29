export interface PotentiometerState {
  id: string;
  label: string;
  /** Normalized slider position in [0, 1]. Higher biases toward Motor A / Left. */
  position: number;
  targetPosition: number | null;
  velocity: number;
  color: 'blue' | 'amber';
  active: boolean;
}

export function clampNormalized(value: number): number {
  if (!Number.isFinite(value)) return 0.5;
  return Math.max(0, Math.min(1, value));
}

export function createPotentiometer(
  id: string,
  label: string,
  initialPosition: number = 0.5,
  color: 'blue' | 'amber' = 'blue',
): PotentiometerState {
  return {
    id,
    label,
    position: clampNormalized(initialPosition),
    targetPosition: null,
    velocity: 0,
    color,
    active: true,
  };
}

export function setPotentiometerPosition(
  pot: PotentiometerState,
  nextPosition: number,
): void {
  const clamped = clampNormalized(nextPosition);
  pot.velocity = clamped - pot.position;
  pot.position = clamped;
}

export function nudgePotentiometer(
  pot: PotentiometerState,
  delta: number,
): void {
  setPotentiometerPosition(pot, pot.position + delta);
}

export function isWithinTarget(
  pot: PotentiometerState,
  target: number,
  tolerance: number,
): boolean {
  return Math.abs(pot.position - target) <= tolerance;
}
