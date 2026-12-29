import { GAME_CONFIG } from '@/config/gameConfig';

export interface GameLoopCallbacks {
  update: (dt: number, elapsed: number) => void;
  render: (alpha: number) => void;
}

export function clampDelta(
  rawDeltaSeconds: number,
  maxDeltaSeconds: number = GAME_CONFIG.simulation.maxDeltaSeconds,
): number {
  if (!Number.isFinite(rawDeltaSeconds) || rawDeltaSeconds < 0) {
    return 0;
  }
  return Math.min(rawDeltaSeconds, maxDeltaSeconds);
}

/**
 * Delta-time-based animation loop backed by requestAnimationFrame with a fixed
 * simulation step option and safe delta clamping when tabs lose focus.
 */
export class GameLoop {
  private rafId: number | null = null;
  private running = false;
  private lastTimestamp = 0;
  private elapsed = 0;
  private accumulator = 0;
  private readonly fixedStep: number;
  private readonly maxDelta: number;
  private fps = 60;
  private fpsFrames = 0;
  private fpsTimer = 0;

  constructor(
    private readonly callbacks: GameLoopCallbacks,
    fixedStep: number = GAME_CONFIG.simulation.fixedTimeStep,
    maxDelta: number = GAME_CONFIG.simulation.maxDeltaSeconds,
  ) {
    this.fixedStep = fixedStep;
    this.maxDelta = maxDelta;
  }

  public start(): void {
    if (this.running) return;
    this.running = true;
    this.lastTimestamp = performance.now();
    this.rafId = requestAnimationFrame(this.tick);
  }

  public stop(): void {
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  public isRunning(): boolean {
    return this.running;
  }

  public getFps(): number {
    return this.fps;
  }

  public getElapsed(): number {
    return this.elapsed;
  }

  private readonly tick = (timestamp: number): void => {
    if (!this.running) return;

    const rawDt = (timestamp - this.lastTimestamp) / 1000;
    this.lastTimestamp = timestamp;
    const dt = clampDelta(rawDt, this.maxDelta);

    this.elapsed += dt;
    this.accumulator += dt;

    // Update FPS estimate twice per second
    this.fpsFrames += 1;
    this.fpsTimer += dt;
    if (this.fpsTimer >= 0.5) {
      this.fps = Math.round(this.fpsFrames / this.fpsTimer);
      this.fpsFrames = 0;
      this.fpsTimer = 0;
    }

    while (this.accumulator >= this.fixedStep) {
      this.callbacks.update(this.fixedStep, this.elapsed);
      this.accumulator -= this.fixedStep;
    }

    const alpha = this.accumulator / this.fixedStep;
    this.callbacks.render(alpha);

    this.rafId = requestAnimationFrame(this.tick);
  };
}
