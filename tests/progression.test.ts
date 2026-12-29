import { describe, expect, it } from 'vitest';
import {
  calculateStarRating,
  formatTime,
  getLevelStatusLabel,
  getNextLevelId,
  isLevelUnlocked,
} from '@/systems/progression';
import { createInitialState } from '@/engine/stateManager';

describe('progression helpers', () => {
  it('formats seconds as mm:ss', () => {
    expect(formatTime(105)).toBe('01:45');
    expect(formatTime(0)).toBe('00:00');
    expect(formatTime(-5)).toBe('00:00');
  });

  it('computes 1, 2, and 3 star ratings accurately', () => {
    expect(calculateStarRating(40, 0.1, 0.5)).toBe(1);
    expect(calculateStarRating(70, 0.05, 0.72)).toBe(2);
    expect(calculateStarRating(90, 0.3, 0.88)).toBe(3);
  });

  it('locks Level 2 until Level 1 is completed', () => {
    const state = createInitialState();
    expect(isLevelUnlocked(1, state.progress)).toBe(true);
    expect(isLevelUnlocked(2, state.progress)).toBe(false);
    expect(getLevelStatusLabel(2, state.progress)).toContain('Complete Level 1');

    state.progress[1].completed = true;
    expect(isLevelUnlocked(2, state.progress)).toBe(true);
    expect(isLevelUnlocked(3, state.progress)).toBe(false);
    expect(getNextLevelId(1)).toBe(2);
    expect(getNextLevelId(5)).toBe(6);
    expect(getNextLevelId(6)).toBeNull();
  });
});
