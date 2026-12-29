import { GAME_CONFIG } from '@/config/gameConfig';

export type RenderLayer = (ctx: CanvasRenderingContext2D, width: number, height: number) => void;

/**
 * Coordinates ordered 2D canvas rendering passes across fixed logical
 * coordinates with consistent background clearing and atmospheric vignette.
 */
export class RenderPipeline {
  private shakeTime = 0;
  private shakeIntensity = 0;

  constructor(
    private readonly ctx: CanvasRenderingContext2D,
    private readonly width: number = GAME_CONFIG.canvas.width,
    private readonly height: number = GAME_CONFIG.canvas.height,
  ) {}

  public triggerShake(intensity: number, durationSeconds: number): void {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeTime = Math.max(this.shakeTime, durationSeconds);
  }

  public updateEffects(dt: number): void {
    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      if (this.shakeTime === 0) {
        this.shakeIntensity = 0;
      }
    }
  }

  public renderFrame(layers: RenderLayer[]): void {
    const ctx = this.ctx;
    ctx.save();

    if (this.shakeTime > 0 && this.shakeIntensity > 0) {
      const dx = (Math.random() * 2 - 1) * this.shakeIntensity;
      const dy = (Math.random() * 2 - 1) * this.shakeIntensity;
      ctx.translate(dx, dy);
    }

    this.drawBackdrop(ctx);

    for (const layer of layers) {
      ctx.save();
      layer(ctx, this.width, this.height);
      ctx.restore();
    }

    this.drawVignette(ctx);
    ctx.restore();
  }

  private drawBackdrop(ctx: CanvasRenderingContext2D): void {
    const { palette } = GAME_CONFIG;
    const grad = ctx.createRadialGradient(
      this.width * 0.5,
      this.height * 0.42,
      30,
      this.width * 0.5,
      this.height * 0.5,
      this.width * 0.68,
    );
    grad.addColorStop(0, palette.nebulaBlue);
    grad.addColorStop(0.5, palette.indigoNight);
    grad.addColorStop(0.82, palette.obsidian);
    grad.addColorStop(1, palette.voidDeep);

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);
  }

  private drawVignette(ctx: CanvasRenderingContext2D): void {
    const vig = ctx.createRadialGradient(
      this.width * 0.5,
      this.height * 0.5,
      this.width * 0.34,
      this.width * 0.5,
      this.height * 0.5,
      this.width * 0.72,
    );
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(3, 5, 10, 0.58)');

    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, this.width, this.height);
  }
}
