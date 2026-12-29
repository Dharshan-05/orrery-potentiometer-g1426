import { GAME_CONFIG } from '@/config/gameConfig';
import { Entity } from '@/entities/Entity';

interface StarPoint {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  phase: number;
}

/**
 * Renders the celestial observatory chamber: deep starfield, brass dome ribs,
 * industrial side pillars, and concentric elliptical orrery rings.
 */
export class ObservatoryEnvironment extends Entity {
  private readonly stars: StarPoint[] = [];
  private time = 0;

  constructor() {
    super({ x: GAME_CONFIG.canvas.width / 2, y: 295 });
    // Deterministic starfield distribution
    for (let i = 0; i < 120; i += 1) {
      const seed = (i * 9301 + 49297) % 233280;
      const r1 = seed / 233280;
      const seed2 = (seed * 9301 + 49297) % 233280;
      const r2 = seed2 / 233280;
      const seed3 = (seed2 * 9301 + 49297) % 233280;
      const r3 = seed3 / 233280;

      this.stars.push({
        x: r1 * GAME_CONFIG.canvas.width,
        y: r2 * (GAME_CONFIG.canvas.height * 0.85),
        radius: 0.6 + r3 * 1.5,
        alpha: 0.25 + r3 * 0.6,
        phase: r1 * Math.PI * 2,
      });
    }
  }

  public update(_dt: number, elapsed: number): void {
    this.time = elapsed;
  }

  public render(ctx: CanvasRenderingContext2D): void {
    const w = GAME_CONFIG.canvas.width;
    const h = GAME_CONFIG.canvas.height;
    const { palette } = GAME_CONFIG;

    // 1. Twinkling starfield
    for (const s of this.stars) {
      const twinkle = 0.65 + 0.35 * Math.sin(this.time * 1.6 + s.phase);
      ctx.fillStyle = `rgba(225, 238, 255, ${(s.alpha * twinkle).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Cosmic observatory glow centered behind the crystal
    const nebula = ctx.createRadialGradient(this.x, this.y - 20, 20, this.x, this.y, 440);
    nebula.addColorStop(0, 'rgba(56, 182, 255, 0.20)');
    nebula.addColorStop(0.45, 'rgba(130, 88, 38, 0.10)');
    nebula.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = nebula;
    ctx.fillRect(0, 0, w, h);

    // 3. Structural brass dome arches
    ctx.save();
    ctx.strokeStyle = 'rgba(156, 114, 48, 0.28)';
    ctx.lineWidth = 4;
    for (const rx of [280, 460, 620]) {
      ctx.beginPath();
      ctx.ellipse(w / 2, h * 0.92, rx, 620, 0, Math.PI, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // 4. Side observatory masonry & brass columns
    this.drawSideColumn(ctx, 130, h);
    this.drawSideColumn(ctx, w - 130, h);

    // 5. Floor platform deck
    const deckGrad = ctx.createLinearGradient(0, 520, 0, h);
    deckGrad.addColorStop(0, '#181410');
    deckGrad.addColorStop(0.15, '#121015');
    deckGrad.addColorStop(1, '#06080f');
    ctx.fillStyle = deckGrad;
    ctx.fillRect(0, 525, w, h - 525);

    ctx.strokeStyle = palette.brassDark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 525);
    ctx.lineTo(w, 525);
    ctx.stroke();

    // 6. Concentric elliptical brass planetary rings
    this.drawOrreryRing(ctx, this.x, this.y, 410, 122, -0.04, 3.5, palette.brassDark);
    this.drawOrreryRing(ctx, this.x, this.y, 330, 96, 0.03, 2.5, palette.brassMid);
    this.drawOrreryRing(ctx, this.x, this.y, 240, 70, -0.02, 2, palette.brassLight);
    this.drawOrreryRing(ctx, this.x, this.y, 155, 45, 0.05, 1.5, 'rgba(242, 208, 132, 0.65)');
  }

  private drawSideColumn(ctx: CanvasRenderingContext2D, x: number, h: number): void {
    const grad = ctx.createLinearGradient(x - 28, 0, x + 28, 0);
    grad.addColorStop(0, '#0a0d16');
    grad.addColorStop(0.35, '#2a2117');
    grad.addColorStop(0.65, '#151319');
    grad.addColorStop(1, '#070a12');

    ctx.fillStyle = grad;
    ctx.fillRect(x - 26, 0, 52, h);

    ctx.strokeStyle = 'rgba(200, 155, 73, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x - 22, 0);
    ctx.lineTo(x - 22, h);
    ctx.moveTo(x + 22, 0);
    ctx.lineTo(x + 22, h);
    ctx.stroke();

    // Horizontal brass collars
    for (const cy of [150, 290, 430]) {
      ctx.fillStyle = '#5c4119';
      ctx.fillRect(x - 32, cy, 64, 10);
      ctx.fillStyle = '#c89b49';
      ctx.fillRect(x - 30, cy + 2, 60, 2);
    }
  }

  private drawOrreryRing(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    tilt: number,
    lineWidth: number,
    color: string,
  ): void {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tilt);

    // Shadow bevel
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.lineWidth = lineWidth + 3;
    ctx.beginPath();
    ctx.ellipse(0, 2, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Primary brass ring
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }
}
