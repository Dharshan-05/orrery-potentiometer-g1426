import { GAME_CONFIG } from '@/config/gameConfig';
import { Entity } from '@/entities/Entity';

interface GearSpec {
  x: number;
  y: number;
  radius: number;
  teeth: number;
  speed: number;
  color: string;
}

interface PlanetSpec {
  rx: number;
  ry: number;
  tilt: number;
  speed: number;
  phase: number;
  radius: number;
  colorLight: string;
  colorDark: string;
  hasRing?: boolean;
}

interface DustMote {
  x: number;
  y: number;
  vy: number;
  vx: number;
  radius: number;
  alpha: number;
}

/**
 * Animated mechanical brass gears, orbiting celestial bodies, and drifting
 * atmospheric dust motes surrounding the central orrery crystal.
 */
export class OrreryDecorations extends Entity {
  private readonly gears: GearSpec[];
  private readonly planets: PlanetSpec[];
  private readonly motes: DustMote[] = [];
  private time = 0;

  constructor() {
    super({ x: GAME_CONFIG.canvas.width / 2, y: 295 });
    const { palette } = GAME_CONFIG;

    this.gears = [
      { x: 245, y: 495, radius: 52, teeth: 14, speed: 0.25, color: palette.brassDark },
      { x: 318, y: 515, radius: 34, teeth: 10, speed: -0.38, color: palette.copper },
      { x: 1035, y: 495, radius: 54, teeth: 14, speed: -0.22, color: palette.brassDark },
      { x: 960, y: 518, radius: 32, teeth: 9, speed: 0.36, color: palette.brassMid },
      { x: 640, y: 505, radius: 72, teeth: 18, speed: 0.12, color: 'rgba(122, 86, 32, 0.55)' },
    ];

    this.planets = [
      {
        rx: 410,
        ry: 122,
        tilt: -0.04,
        speed: 0.19,
        phase: 2.35,
        radius: 26,
        colorLight: '#e0a563',
        colorDark: '#5b2e16',
        hasRing: true,
      },
      {
        rx: 330,
        ry: 96,
        tilt: 0.03,
        speed: -0.27,
        phase: 0.55,
        radius: 17,
        colorLight: '#c9a67a',
        colorDark: '#3f2e1f',
      },
      {
        rx: 240,
        ry: 70,
        tilt: -0.02,
        speed: 0.39,
        phase: 4.1,
        radius: 12,
        colorLight: '#7ea2c9',
        colorDark: '#1d2f4a',
      },
      {
        rx: 155,
        ry: 45,
        tilt: 0.05,
        speed: 0.62,
        phase: 1.2,
        radius: 8,
        colorLight: '#f4d58d',
        colorDark: '#7a5620',
      },
    ];

    for (let i = 0; i < 40; i += 1) {
      const seed = (i * 48271) % 65535;
      const r1 = seed / 65535;
      const r2 = ((seed * 19 + 113) % 65535) / 65535;
      this.motes.push({
        x: r1 * GAME_CONFIG.canvas.width,
        y: r2 * GAME_CONFIG.canvas.height * 0.85,
        vy: -(8 + (i % 5) * 3.5),
        vx: (r1 - 0.5) * 14,
        radius: 0.8 + (i % 3) * 0.7,
        alpha: 0.16 + r2 * 0.34,
      });
    }
  }

  public update(dt: number, elapsed: number): void {
    this.time = elapsed;
    const w = GAME_CONFIG.canvas.width;
    const h = GAME_CONFIG.canvas.height;
    for (const m of this.motes) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.y < -10) {
        m.y = h * 0.82;
        m.x = (m.x + w * 0.37) % w;
      }
      if (m.x < -10) m.x = w + 8;
      if (m.x > w + 10) m.x = -8;
    }
  }

  public render(ctx: CanvasRenderingContext2D): void {
    for (const g of this.gears) {
      this.drawGear(ctx, g, this.time * g.speed);
    }
    for (const p of this.planets) {
      this.drawPlanet(ctx, p);
    }
    for (const m of this.motes) {
      ctx.fillStyle = `rgba(245, 224, 175, ${m.alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawGear(ctx: CanvasRenderingContext2D, g: GearSpec, angle: number): void {
    ctx.save();
    ctx.translate(g.x, g.y);
    ctx.rotate(angle);

    ctx.fillStyle = g.color;
    ctx.strokeStyle = 'rgba(244, 213, 137, 0.35)';
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    const inner = g.radius * 0.82;
    const outer = g.radius * 1.04;
    const step = (Math.PI * 2) / g.teeth;
    for (let i = 0; i < g.teeth; i += 1) {
      const a0 = i * step;
      const a1 = a0 + step * 0.25;
      const a2 = a0 + step * 0.5;
      const a3 = a0 + step * 0.75;
      if (i === 0) ctx.moveTo(Math.cos(a0) * inner, Math.sin(a0) * inner);
      else ctx.lineTo(Math.cos(a0) * inner, Math.sin(a0) * inner);
      ctx.lineTo(Math.cos(a1) * outer, Math.sin(a1) * outer);
      ctx.lineTo(Math.cos(a2) * outer, Math.sin(a2) * outer);
      ctx.lineTo(Math.cos(a3) * inner, Math.sin(a3) * inner);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner hub cutout
    ctx.fillStyle = '#0d1018';
    ctx.beginPath();
    ctx.arc(0, 0, g.radius * 0.36, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Brass spokes
    ctx.strokeStyle = g.color;
    ctx.lineWidth = 4;
    for (let s = 0; s < 4; s += 1) {
      const sa = (s * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(sa) * g.radius * 0.12, Math.sin(sa) * g.radius * 0.12);
      ctx.lineTo(Math.cos(sa) * g.radius * 0.38, Math.sin(sa) * g.radius * 0.38);
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawPlanet(ctx: CanvasRenderingContext2D, p: PlanetSpec): void {
    const a = p.phase + this.time * p.speed;
    const lx = Math.cos(a) * p.rx;
    const ly = Math.sin(a) * p.ry;
    const cosT = Math.cos(p.tilt);
    const sinT = Math.sin(p.tilt);
    const px = this.x + lx * cosT - ly * sinT;
    const py = this.y + lx * sinT + ly * cosT;

    ctx.save();
    ctx.translate(px, py);

    // Subtle brass mounting strut back toward ring plane
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.arc(2, 3, p.radius, 0, Math.PI * 2);
    ctx.fill();

    if (p.hasRing) {
      ctx.strokeStyle = 'rgba(242, 208, 132, 0.55)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.radius * 1.65, p.radius * 0.42, -0.22, 0, Math.PI * 2);
      ctx.stroke();
    }

    const grad = ctx.createRadialGradient(
      -p.radius * 0.35,
      -p.radius * 0.35,
      p.radius * 0.12,
      0,
      0,
      p.radius,
    );
    grad.addColorStop(0, p.colorLight);
    grad.addColorStop(1, p.colorDark);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(244, 213, 137, 0.32)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.restore();
  }
}
