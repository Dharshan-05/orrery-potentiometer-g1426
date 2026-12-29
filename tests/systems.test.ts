import { describe, expect, it } from 'vitest';
import { createBeamState, getBeamAngleDegrees, updateBeamPhysics } from '@/systems/beamPhysics';
import { checkCircleCollision, checkCircleRectCollision, getCollisionOverlap } from '@/systems/collision';
import { createCrystalState, getStabilityLabel, updateCrystalPhysics } from '@/systems/crystalPhysics';
import { distributeVoltage, evaluateVoltageHealth } from '@/systems/electrical';
import { applyDamage, createIntegrityState, tickIntegrityState } from '@/systems/failureSystem';
import { computeNetMotorTorque, createDualMotorBank, updateDualMotorBank } from '@/systems/motorSimulation';
import { createPotentiometer, isWithinTarget, nudgePotentiometer, setPotentiometerPosition } from '@/systems/potentiometer';
import { createRetrogradeArms, updateRetrogradeArms } from '@/systems/retrogradeHazards';
import { evaluateSplitLaneNetwork } from '@/systems/splitLaneNetwork';

describe('potentiometer system', () => {
  it('clamps values strictly within [0, 1]', () => {
    const pot = createPotentiometer('p', 'Test', 0.5);
    setPotentiometerPosition(pot, 1.8);
    expect(pot.position).toBe(1);
    nudgePotentiometer(pot, -2.5);
    expect(pot.position).toBe(0);
    setPotentiometerPosition(pot, Number.NaN);
    expect(pot.position).toBe(0.5);
  });

  it('validates target tolerance', () => {
    const pot = createPotentiometer('p', 'Test', 0.58);
    expect(isWithinTarget(pot, 0.6, 0.05)).toBe(true);
    expect(isWithinTarget(pot, 0.6, 0.01)).toBe(false);
  });
});

describe('electrical resource system', () => {
  it('divides voltage according to VA = V*p and VB = V*(1-p)', () => {
    const dist = distributeVoltage(100, 0.6);
    expect(dist.motorAVoltage).toBeCloseTo(60);
    expect(dist.motorBVoltage).toBeCloseTo(40);
    expect(dist.motorAPercent + dist.motorBPercent).toBeCloseTo(100);
  });

  it('detects overload and target zone status', () => {
    const overloaded = distributeVoltage(100, 0.96);
    const health = evaluateVoltageHealth(overloaded, 0.5, 0.08);
    expect(health.motorAOverload).toBe(true);
    expect(health.anyOverload).toBe(true);
    expect(health.inTargetZone).toBe(false);
  });
});

describe('motor simulation', () => {
  it('produces opposing torque when outputs differ', () => {
    expect(computeNetMotorTorque(70, 30)).toBeLessThan(0);
    expect(computeNetMotorTorque(30, 70)).toBeGreaterThan(0);
    expect(computeNetMotorTorque(50, 50)).toBe(0);
  });

  it('smoothly tracks voltage targets and heats under overload', () => {
    const bank = createDualMotorBank();
    for (let i = 0; i < 60; i += 1) {
      updateDualMotorBank(bank, 98, 2, 1 / 60);
    }
    expect(bank.motorA.currentOutput).toBeGreaterThan(92);
    expect(bank.motorA.overloaded).toBe(true);
    expect(bank.motorA.heat).toBeGreaterThan(0);
  });
});

describe('beam and crystal physics', () => {
  it('tilts and clamps beam within maxAngle', () => {
    const beam = createBeamState();
    for (let i = 0; i < 180; i += 1) {
      updateBeamPhysics(beam, 12, 0, 1 / 60);
    }
    expect(beam.angle).toBeLessThanOrEqual(beam.maxAngle);
    expect(getBeamAngleDegrees(beam)).toBeGreaterThan(0);
  });

  it('slides crystal off tilted beam and triggers fallen state', () => {
    const beam = createBeamState({ angle: 0.35 });
    const crystal = createCrystalState();
    for (let i = 0; i < 240; i += 1) {
      updateCrystalPhysics(crystal, beam, 640, 392, 1 / 60);
    }
    expect(crystal.fallen).toBe(true);
    expect(crystal.stability).toBe(0);
    expect(getStabilityLabel(crystal.stability)).toBe('CRITICAL');
  });
});

describe('collisions and failure system', () => {
  it('detects circle-circle and circle-rect collisions', () => {
    const a = { x: 0, y: 0, radius: 10 };
    const b = { x: 15, y: 0, radius: 10 };
    expect(checkCircleCollision(a, b)).toBe(true);
    expect(getCollisionOverlap(a, b)).toBeCloseTo(5);
    expect(checkCircleRectCollision(a, { x: 8, y: -5, width: 20, height: 10 })).toBe(true);
  });

  it('handles damage, overload, crystal fall, and timer expiry', () => {
    const integrity = createIntegrityState();
    applyDamage(integrity, 40);
    expect(integrity.integrity).toBe(60);
    expect(integrity.failed).toBe(false);

    tickIntegrityState(integrity, 0.1, false, true, 50);
    expect(integrity.failed).toBe(true);
    expect(integrity.reason).toContain('fallen');

    const timeout = createIntegrityState();
    tickIntegrityState(timeout, 0.1, false, false, 0);
    expect(timeout.failed).toBe(true);
    expect(timeout.reason).toContain('timer');
  });
});

describe('retrograde hazards and split-lane network', () => {
  it('moves retrograde arms and detects impact when crystal overlaps bob', () => {
    const arms = createRetrogradeArms(640, 392);
    arms[0].angle = 0;
    arms[0].speed = 0;
    arms[0].bobX = 640 + arms[0].armLength;
    arms[0].bobY = arms[0].pivotY;
    const hit = updateRetrogradeArms(
      arms,
      { x: 640 + arms[0].armLength, y: arms[0].pivotY, radius: 22 },
      392,
      1 / 60,
    );
    expect(hit.collided).toBe(true);
    expect(hit.damageAmount).toBeGreaterThan(0);
  });

  it('evaluates split-lane synchronization accurately', () => {
    const synced = evaluateSplitLaneNetwork(0.55, 0.45);
    expect(synced.synchronized).toBe(true);
    expect(synced.combinedRatio).toBeCloseTo(0.5);

    const desynced = evaluateSplitLaneNetwork(0.9, 0.2);
    expect(desynced.synchronized).toBe(false);
  });
});
