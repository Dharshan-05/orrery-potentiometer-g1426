import type { BeamState } from '@/systems/beamPhysics';

export type StabilityLabel = 'STABLE' | 'DRIFTING' | 'CRITICAL';

export interface CrystalState {
  /** Position along the beam in pixels from center [-halfLength, +halfLength]. */
  offsetX: number;
  velocityX: number;
  /** World coordinates while falling after slipping off the beam. */
  fallen: boolean;
  fallX: number;
  fallY: number;
  fallVx: number;
  fallVy: number;
  /** Normalized stability [0..1] where 1 is dead-center & steady. */
  stability: number;
  radius: number;
}

export function createCrystalState(radius: number = 28): CrystalState {
  return {
    offsetX: 0,
    velocityX: 0,
    fallen: false,
    fallX: 0,
    fallY: 0,
    fallVx: 0,
    fallVy: 0,
    stability: 1,
    radius,
  };
}

export function getStabilityLabel(stability: number): StabilityLabel {
  if (stability >= 0.65) return 'STABLE';
  if (stability >= 0.35) return 'DRIFTING';
  return 'CRITICAL';
}

/**
 * Simulates the glowing blue crystal sliding along the tilted brass beam under
 * gravity and friction, transitioning into free-fall once it exits the rails.
 */
export function updateCrystalPhysics(
  crystal: CrystalState,
  beam: BeamState,
  pivotX: number,
  pivotY: number,
  dt: number,
): void {
  if (crystal.fallen) {
    crystal.fallVy += 680 * dt;
    crystal.fallX += crystal.fallVx * dt;
    crystal.fallY += crystal.fallVy * dt;
    crystal.stability = 0;
    return;
  }

  const gravity = 460;
  const accelAlongBeam = gravity * Math.sin(beam.angle);
  const friction = 1.65;

  crystal.velocityX += (accelAlongBeam - friction * crystal.velocityX) * dt;
  crystal.offsetX += crystal.velocityX * dt;

  const positionFactor = Math.min(1, Math.abs(crystal.offsetX) / (beam.halfLength * 0.85));
  const angleFactor = Math.min(1, Math.abs(beam.angle) / beam.maxAngle);
  crystal.stability = Math.max(0, Math.min(1, 1 - (positionFactor * 0.72 + angleFactor * 0.28)));

  if (Math.abs(crystal.offsetX) > beam.halfLength + crystal.radius * 0.35) {
    crystal.fallen = true;
    const cosA = Math.cos(beam.angle);
    const sinA = Math.sin(beam.angle);
    crystal.fallX = pivotX + crystal.offsetX * cosA;
    crystal.fallY = pivotY + crystal.offsetX * sinA - crystal.radius;
    crystal.fallVx = crystal.velocityX * cosA;
    crystal.fallVy = crystal.velocityX * sinA - 30;
    crystal.stability = 0;
  }
}

export function getCrystalWorldPosition(
  crystal: CrystalState,
  beam: BeamState,
  pivotX: number,
  pivotY: number,
): { x: number; y: number } {
  if (crystal.fallen) {
    return { x: crystal.fallX, y: crystal.fallY };
  }
  const cosA = Math.cos(beam.angle);
  const sinA = Math.sin(beam.angle);
  const lift = crystal.radius + 10;
  return {
    x: pivotX + crystal.offsetX * cosA + lift * sinA,
    y: pivotY + crystal.offsetX * sinA - lift * cosA,
  };
}
