import { checkCircleCollision, type CircleCollider } from '@/systems/collision';

export interface RetrogradeArm {
  id: string;
  pivotX: number;
  pivotY: number;
  radius: number;
  armLength: number;
  angle: number;
  speed: number;
  warning: boolean;
  active: boolean;
  bobX: number;
  bobY: number;
}

export function createRetrogradeArms(
  pivotX: number,
  pivotY: number,
  count: number = 2,
  speedMultiplier: number = 1,
): RetrogradeArm[] {
  const templates: RetrogradeArm[] = [
    {
      id: 'arm-inner',
      pivotX,
      pivotY: pivotY - 120,
      radius: 20,
      armLength: 195,
      angle: -0.6,
      speed: 0.72 * speedMultiplier,
      warning: false,
      active: true,
      bobX: pivotX,
      bobY: pivotY,
    },
    {
      id: 'arm-outer',
      pivotX,
      pivotY: pivotY - 135,
      radius: 24,
      armLength: 265,
      angle: Math.PI + 0.4,
      speed: -0.54 * speedMultiplier,
      warning: false,
      active: true,
      bobX: pivotX,
      bobY: pivotY,
    },
    {
      id: 'arm-mid',
      pivotX,
      pivotY: pivotY - 110,
      radius: 16,
      armLength: 150,
      angle: 1.15,
      speed: -0.92 * speedMultiplier,
      warning: false,
      active: true,
      bobX: pivotX,
      bobY: pivotY,
    },
    {
      id: 'arm-eclipse',
      pivotX,
      pivotY: pivotY - 142,
      radius: 22,
      armLength: 315,
      angle: -2.2,
      speed: 0.48 * speedMultiplier,
      warning: false,
      active: true,
      bobX: pivotX,
      bobY: pivotY,
    },
  ];
  return templates.slice(0, Math.max(0, Math.min(templates.length, count)));
}

export interface HazardTickResult {
  collided: boolean;
  anyWarning: boolean;
  torqueImpulse: number;
  damageAmount: number;
}

/**
 * Updates retrograde sweeping planetary arms, calculates warning proximity
 * before crossing the beam corridor, and tests collisions against the crystal.
 */
export function updateRetrogradeArms(
  arms: RetrogradeArm[],
  crystalCollider: CircleCollider,
  pivotY: number,
  dt: number,
): HazardTickResult {
  let collided = false;
  let anyWarning = false;
  let torqueImpulse = 0;
  let damageAmount = 0;

  for (const arm of arms) {
    if (!arm.active) continue;
    arm.angle += arm.speed * dt;
    arm.bobX = arm.pivotX + Math.cos(arm.angle) * arm.armLength;
    arm.bobY = arm.pivotY + Math.sin(arm.angle) * (arm.armLength * 0.62);

    const distToBeamY = Math.abs(arm.bobY - pivotY);
    arm.warning = distToBeamY < 75;
    if (arm.warning) {
      anyWarning = true;
      // Subtle gravitational tug when planetary arm sweeps close to beam
      const side = arm.bobX < arm.pivotX ? -1 : 1;
      torqueImpulse += side * 0.24;
    }

    if (checkCircleCollision(crystalCollider, { x: arm.bobX, y: arm.bobY, radius: arm.radius })) {
      collided = true;
      damageAmount += 28 * dt;
      torqueImpulse += (arm.bobX < crystalCollider.x ? 1 : -1) * 1.9;
    }
  }

  return { collided, anyWarning, torqueImpulse, damageAmount };
}
