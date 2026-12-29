import { describe, expect, it, vi } from 'vitest';
import { clampDelta } from '@/engine/gameLoop';
import { StateManager } from '@/engine/stateManager';
import { SceneManager, type Scene } from '@/engine/sceneManager';
import { Entity } from '@/entities/Entity';

class DummyEntity extends Entity {
  public ticks = 0;
  public update(dt: number): void {
    this.ticks += dt;
  }
  public render(): void {
    // No-op in node test environment
  }
}

describe('clampDelta', () => {
  it('clamps large deltas to maxDeltaSeconds', () => {
    expect(clampDelta(2.5, 0.05)).toBe(0.05);
  });

  it('guards against negative or NaN values', () => {
    expect(clampDelta(-0.2, 0.05)).toBe(0);
    expect(clampDelta(Number.NaN, 0.05)).toBe(0);
  });

  it('passes valid small deltas unchanged', () => {
    expect(clampDelta(0.016, 0.05)).toBeCloseTo(0.016);
  });
});

describe('StateManager', () => {
  it('starts on menu with Level 1 unlocked and Level 2 locked', () => {
    const sm = new StateManager();
    const state = sm.getState();
    expect(state.screen).toBe('menu');
    expect(state.progress[1].unlocked).toBe(true);
    expect(state.progress[2].unlocked).toBe(false);
    expect(sm.selectLevel(2)).toBe(false);
  });

  it('unlocks Level 2 when Level 1 is completed', () => {
    const sm = new StateManager();
    sm.recordLevelComplete({
      levelId: 1,
      stars: 2,
      timeElapsed: 48,
      integrityRemaining: 84,
      stabilityScore: 0.9,
    });
    expect(sm.getState().screen).toBe('victory');
    expect(sm.getState().progress[1].completed).toBe(true);
    expect(sm.getState().progress[1].bestStars).toBe(2);
    expect(sm.getState().progress[2].unlocked).toBe(true);
    expect(sm.selectLevel(2)).toBe(true);
  });

  it('tracks previousScreen for back navigation', () => {
    const sm = new StateManager();
    sm.setScreen('level-select');
    sm.setScreen('settings');
    sm.goBack();
    expect(sm.getState().screen).toBe('level-select');
  });
});

describe('SceneManager', () => {
  it('runs exit and enter lifecycle hooks when switching scenes', () => {
    const sm = new SceneManager();
    const onEnterA = vi.fn();
    const onExitA = vi.fn();
    const onEnterB = vi.fn();

    const sceneA: Scene = {
      id: 'a',
      onEnter: onEnterA,
      onExit: onExitA,
      update: () => {},
      render: () => {},
    };
    const sceneB: Scene = {
      id: 'b',
      onEnter: onEnterB,
      update: () => {},
      render: () => {},
    };

    sm.register(sceneA);
    sm.register(sceneB);
    expect(sm.switchTo('a')).toBe(true);
    expect(onEnterA).toHaveBeenCalledTimes(1);
    expect(sm.switchTo('b')).toBe(true);
    expect(onExitA).toHaveBeenCalledTimes(1);
    expect(onEnterB).toHaveBeenCalledTimes(1);
    expect(sm.getActiveId()).toBe('b');
    expect(sm.switchTo('missing')).toBe(false);
  });
});

describe('Entity', () => {
  it('initializes transform defaults and updates', () => {
    const e = new DummyEntity({ x: 10, y: 20 });
    expect(e.visible).toBe(true);
    expect(e.active).toBe(true);
    e.update(0.5);
    expect(e.ticks).toBeCloseTo(0.5);
  });
});
