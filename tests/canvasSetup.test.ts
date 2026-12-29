import { describe, expect, it } from 'vitest';
import { GAME_CONFIG } from '@/config/gameConfig';
import { calculateViewportScale } from '@/engine/canvasSetup';

describe('GAME_CONFIG', () => {
  it('defines a fixed 16:9 internal canvas resolution', () => {
    expect(GAME_CONFIG.canvas.width).toBe(1280);
    expect(GAME_CONFIG.canvas.height).toBe(720);
    expect(GAME_CONFIG.canvas.width / GAME_CONFIG.canvas.height).toBeCloseTo(16 / 9);
  });

  it('exposes project identity metadata', () => {
    expect(GAME_CONFIG.id).toBe('G1426');
    expect(GAME_CONFIG.title).toBe('Orrery Potentiometer');
  });
});

describe('calculateViewportScale', () => {
  it('returns scale 1 for an exact 1280x720 container', () => {
    const result = calculateViewportScale(1280, 720);
    expect(result).toEqual({ width: 1280, height: 720, scale: 1 });
  });

  it('letterboxes horizontally when container is taller than 16:9', () => {
    const result = calculateViewportScale(640, 800);
    expect(result.width).toBe(640);
    expect(result.height).toBe(360);
    expect(result.scale).toBeCloseTo(0.5);
  });

  it('pillarboxes vertically when container is wider than 16:9', () => {
    const result = calculateViewportScale(2560, 720);
    expect(result.width).toBe(1280);
    expect(result.height).toBe(720);
    expect(result.scale).toBeCloseTo(1);
  });

  it('clamps non-positive container dimensions safely', () => {
    const result = calculateViewportScale(0, -100);
    expect(result.scale).toBeGreaterThan(0);
    expect(result.width).toBeGreaterThanOrEqual(0);
    expect(result.height).toBeGreaterThanOrEqual(0);
  });
});
