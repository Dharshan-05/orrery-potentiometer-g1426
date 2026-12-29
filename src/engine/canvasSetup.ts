import { GAME_CONFIG } from '@/config/gameConfig';

export interface ViewportScale {
  width: number;
  height: number;
  scale: number;
}

export interface CanvasHandle {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  logicalWidth: number;
  logicalHeight: number;
  resize: () => ViewportScale;
  destroy: () => void;
}

/**
 * Computes aspect-ratio-preserving display dimensions so the fixed internal
 * game resolution always fits cleanly within the available viewport.
 */
export function calculateViewportScale(
  containerWidth: number,
  containerHeight: number,
  logicalWidth: number = GAME_CONFIG.canvas.width,
  logicalHeight: number = GAME_CONFIG.canvas.height,
): ViewportScale {
  const safeW = Math.max(1, containerWidth);
  const safeH = Math.max(1, containerHeight);
  const scale = Math.min(safeW / logicalWidth, safeH / logicalHeight);

  return {
    width: Math.floor(logicalWidth * scale),
    height: Math.floor(logicalHeight * scale),
    scale,
  };
}

/**
 * Initializes the main 2D canvas with fixed logical coordinates, crisp DPR
 * backing store scaling, and automatic responsive resize handling.
 */
export function initializeCanvas(canvasId: string = 'game-canvas'): CanvasHandle {
  const canvas = document.getElementById(canvasId) as HTMLCanvasElement | null;
  if (!canvas) {
    throw new Error(`Failed to locate canvas element #${canvasId}.`);
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Failed to initialize 2D rendering context.');
  }

  const logicalWidth = GAME_CONFIG.canvas.width;
  const logicalHeight = GAME_CONFIG.canvas.height;

  const resize = (): ViewportScale => {
    const parent = canvas.parentElement;
    const containerW = parent?.clientWidth || window.innerWidth;
    const containerH = parent?.clientHeight || window.innerHeight;
    const viewport = calculateViewportScale(containerW, containerH, logicalWidth, logicalHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, GAME_CONFIG.canvas.maxDpr);

    canvas.width = Math.round(logicalWidth * dpr);
    canvas.height = Math.round(logicalHeight * dpr);
    canvas.style.width = `${viewport.width}px`;
    canvas.style.height = `${viewport.height}px`;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return viewport;
  };

  resize();
  window.addEventListener('resize', resize);

  return {
    canvas,
    ctx,
    logicalWidth,
    logicalHeight,
    resize,
    destroy: () => {
      window.removeEventListener('resize', resize);
    },
  };
}
