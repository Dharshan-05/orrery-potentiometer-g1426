import { describe, expect, it } from 'vitest';
import { LevelController } from '@/systems/levelController';
import { setPotentiometerPosition } from '@/systems/potentiometer';

describe('LevelController integration', () => {
  it('completes Level 1 when player holds each target calibration ratio', () => {
    const ctrl = new LevelController(1);
    const dt = 1 / 60;
    let maxTicks = 60 * 60;

    while (!ctrl.completed && !ctrl.integrity.failed && maxTicks > 0) {
      const stage = ctrl.getCurrentStage();
      setPotentiometerPosition(ctrl.potA, stage.targetPosition);
      ctrl.step(dt, 0, 0, 0);
      maxTicks -= 1;
    }

    expect(ctrl.completed).toBe(true);
    expect(ctrl.integrity.failed).toBe(false);
    expect(ctrl.getSnapshot().overallProgress).toBe(1);
  });

  it('triggers overload damage and eventually fails when pinned at extreme voltage', () => {
    const ctrl = new LevelController(1);
    setPotentiometerPosition(ctrl.potA, 1);

    for (let i = 0; i < 60 * 12; i += 1) {
      ctrl.step(1 / 60, 0, 0, 0);
      if (ctrl.integrity.failed) break;
    }

    expect(ctrl.integrity.failed).toBe(true);
    expect(ctrl.integrity.integrity).toBeLessThanOrEqual(100);
  });

  it('initializes Level 2 with dual potentiometers and retrograde planetary arms', () => {
    const ctrl = new LevelController(2);
    expect(ctrl.potB).not.toBeNull();
    expect(ctrl.retrogradeArms.length).toBeGreaterThanOrEqual(2);

    ctrl.switchActivePot();
    expect(ctrl.activePotIndex).toBe(1);
    ctrl.switchActivePot();
    expect(ctrl.activePotIndex).toBe(0);

    setPotentiometerPosition(ctrl.potA, 0.7);
    setPotentiometerPosition(ctrl.potB!, 0.3);
    expect(ctrl.getEffectivePosition()).toBeCloseTo(0.5);
  });

  it('scales retrograde arms and stages across Levels 3 through 6', () => {
    const l3 = new LevelController(3);
    expect(l3.definition.dualNetwork).toBe(false);
    expect(l3.retrogradeArms.length).toBe(1);

    const l4 = new LevelController(4);
    expect(l4.definition.dualNetwork).toBe(true);
    expect(l4.retrogradeArms.length).toBe(3);

    const l5 = new LevelController(5);
    expect(l5.retrogradeArms.length).toBe(3);
    expect(l5.definition.retrogradeSpeedMultiplier).toBeGreaterThan(l4.definition.retrogradeSpeedMultiplier);

    const l6 = new LevelController(6);
    expect(l6.retrogradeArms.length).toBe(4);
    expect(l6.definition.stages.length).toBe(4);
  });
});
