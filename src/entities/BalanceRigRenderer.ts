import { GAME_CONFIG } from '@/config/gameConfig';
import type { BeamState } from '@/systems/beamPhysics';
import { getCrystalWorldPosition, type CrystalState } from '@/systems/crystalPhysics';
import type { MotorState } from '@/systems/motorSimulation';

export interface RigRenderParams {
  pivotX: number;
  pivotY: number;
  beam: BeamState;
  crystal: CrystalState;
  motorA: MotorState;
  motorB: MotorState;
  elapsed: number;
  damageFlash: number;
  dualNetwork: boolean;
}

/**
 * Draws the centerpiece mechanical assembly: central brass pedestal, left/right
 * electrical motor coils, energy arcs, tilting graduated beam, and the glowing
 * faceted blue crystal.
 */
export function renderBalanceRig(ctx: CanvasRenderingContext2D, p: RigRenderParams): void {
  const { pivotX, pivotY, beam, crystal, motorA, motorB, elapsed } = p;
  const { palette } = GAME_CONFIG;

  const leftMotorX = pivotX - beam.halfLength - 58;
  const rightMotorX = pivotX + beam.halfLength + 58;
  const motorBaseY = pivotY + 135;

  // 1. Motor coils flanking the beam
  drawMotorCoil(ctx, leftMotorX, motorBaseY, 'A', motorA.currentOutput, motorA.overloaded, 'blue', elapsed);
  drawMotorCoil(ctx, rightMotorX, motorBaseY, 'B', motorB.currentOutput, motorB.overloaded, 'amber', elapsed);

  // 2. Electrical energy arcs feeding the beam ends
  const cosA = Math.cos(beam.angle);
  const sinA = Math.sin(beam.angle);
  const leftTipX = pivotX - beam.halfLength * cosA;
  const leftTipY = pivotY - beam.halfLength * sinA;
  const rightTipX = pivotX + beam.halfLength * cosA;
  const rightTipY = pivotY + beam.halfLength * sinA;

  drawEnergyArc(ctx, leftMotorX + 18, motorBaseY - 120, leftTipX, leftTipY, motorA.currentOutput, '#38b6ff', elapsed);
  drawEnergyArc(ctx, rightMotorX - 18, motorBaseY - 120, rightTipX, rightTipY, motorB.currentOutput, '#ff9d2e', elapsed + 1.3);

  // 3. Central ornate brass pedestal
  const pedGrad = ctx.createLinearGradient(pivotX - 55, pivotY, pivotX + 55, pivotY);
  pedGrad.addColorStop(0, '#3a2710');
  pedGrad.addColorStop(0.35, palette.brassMid);
  pedGrad.addColorStop(0.6, palette.brassLight);
  pedGrad.addColorStop(1, '#2b1c0b');

  ctx.fillStyle = pedGrad;
  ctx.beginPath();
  ctx.moveTo(pivotX - 30, pivotY + 14);
  ctx.lineTo(pivotX + 30, pivotY + 14);
  ctx.lineTo(pivotX + 56, pivotY + 135);
  ctx.lineTo(pivotX - 56, pivotY + 135);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = palette.brassDark;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Base flange
  ctx.fillStyle = '#5c4119';
  ctx.fillRect(pivotX - 78, pivotY + 122, 156, 16);
  ctx.strokeStyle = palette.brassLight;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(pivotX - 78, pivotY + 122, 156, 16);

  // 4. Tilting brass balance beam
  ctx.save();
  ctx.translate(pivotX, pivotY);
  ctx.rotate(beam.angle);

  const beamGrad = ctx.createLinearGradient(0, -14, 0, 14);
  beamGrad.addColorStop(0, palette.brassLight);
  beamGrad.addColorStop(0.45, palette.brassMid);
  beamGrad.addColorStop(1, '#5a3d14');

  ctx.fillStyle = beamGrad;
  ctx.fillRect(-beam.halfLength, -10, beam.halfLength * 2, 20);
  ctx.strokeStyle = p.damageFlash > 0.2 ? palette.statusDanger : '#2a1c0a';
  ctx.lineWidth = 2;
  ctx.strokeRect(-beam.halfLength, -10, beam.halfLength * 2, 20);

  // Center safe-zone bracket glow
  ctx.fillStyle = 'rgba(56, 182, 255, 0.28)';
  ctx.fillRect(-42, -12, 84, 4);

  // Graduation tick marks
  ctx.strokeStyle = 'rgba(40, 26, 8, 0.75)';
  ctx.lineWidth = 1.5;
  for (let x = -beam.halfLength + 20; x <= beam.halfLength - 20; x += 20) {
    const h = x === 0 ? 10 : x % 60 === 0 ? 7 : 4;
    ctx.beginPath();
    ctx.moveTo(x, -10);
    ctx.lineTo(x, -10 + h);
    ctx.stroke();
  }

  // End bumper caps (subtle brass stops)
  ctx.fillStyle = '#38b6ff';
  ctx.beginPath();
  ctx.arc(-beam.halfLength, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = palette.brassLight;
  ctx.stroke();

  ctx.fillStyle = '#ff9d2e';
  ctx.beginPath();
  ctx.arc(beam.halfLength, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = palette.brassLight;
  ctx.stroke();

  // Secondary ring indicator for Level 2
  if (p.dualNetwork) {
    ctx.strokeStyle = 'rgba(255, 157, 46, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-beam.halfLength + 8, 12, beam.halfLength * 2 - 16, 4);
  }

  ctx.restore();

  // Central pivot bearing
  const hubGrad = ctx.createRadialGradient(pivotX - 4, pivotY - 4, 2, pivotX, pivotY, 18);
  hubGrad.addColorStop(0, '#fff0c2');
  hubGrad.addColorStop(0.6, palette.brassMid);
  hubGrad.addColorStop(1, '#3a2710');
  ctx.fillStyle = hubGrad;
  ctx.beginPath();
  ctx.arc(pivotX, pivotY, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#201507';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 5. Glowing faceted blue crystal
  const pos = getCrystalWorldPosition(crystal, beam, pivotX, pivotY);
  drawCrystal(ctx, pos.x, pos.y, crystal.radius, crystal.stability, elapsed, beam.angle, crystal.fallen);
}

function drawMotorCoil(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  label: 'A' | 'B',
  output: number,
  overloaded: boolean,
  tone: 'blue' | 'amber',
  elapsed: number,
): void {
  const glowColor = overloaded
    ? '#ff4757'
    : tone === 'blue'
      ? '#38b6ff'
      : '#ff9d2e';
  const pulse = 0.72 + 0.28 * Math.sin(elapsed * (3 + output * 0.08));
  const powerFrac = Math.max(0.08, Math.min(1, output / 100));

  // Glow halo behind coil
  const halo = ctx.createRadialGradient(x, baseY - 82, 8, x, baseY - 82, 68 * (0.65 + 0.35 * powerFrac));
  halo.addColorStop(0, overloaded ? 'rgba(255,71,87,0.45)' : tone === 'blue' ? 'rgba(56,182,255,0.42)' : 'rgba(255,157,46,0.38)');
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, baseY - 82, 72, 0, Math.PI * 2);
  ctx.fill();

  // Pedestal base
  ctx.fillStyle = '#261c12';
  ctx.fillRect(x - 36, baseY - 22, 72, 22);
  ctx.strokeStyle = '#c89b49';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 36, baseY - 22, 72, 22);

  // Glass coil cylinder
  ctx.fillStyle = 'rgba(10, 14, 24, 0.88)';
  ctx.fillRect(x - 24, baseY - 134, 48, 112);

  // Inner plasma fill proportional to motor output
  const fillH = 104 * powerFrac;
  ctx.globalAlpha = 0.35 + 0.55 * pulse;
  ctx.fillStyle = glowColor;
  ctx.fillRect(x - 18, baseY - 26 - fillH, 36, fillH);
  ctx.globalAlpha = 1;

  // Brass coil ribs
  ctx.strokeStyle = '#c89b49';
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i += 1) {
    const ry = baseY - 40 - i * 24;
    ctx.beginPath();
    ctx.moveTo(x - 28, ry);
    ctx.lineTo(x + 28, ry);
    ctx.stroke();
  }

  // Top dome cap
  ctx.fillStyle = '#7a5620';
  ctx.beginPath();
  ctx.ellipse(x, baseY - 134, 26, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f4d58d';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Label badge
  ctx.fillStyle = '#f5e4be';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x, baseY - 10);
}

function drawEnergyArc(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  output: number,
  color: string,
  elapsed: number,
): void {
  if (output < 5) return;
  const alpha = Math.min(0.85, 0.2 + (output / 100) * 0.65);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = 1.5 + (output / 100) * 2.5;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  const segs = 6;
  for (let i = 1; i < segs; i += 1) {
    const t = i / segs;
    const jitter = Math.sin(elapsed * 26 + i * 3.1) * (4 + output * 0.06);
    ctx.lineTo(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + jitter);
  }
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

function drawCrystal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  stability: number,
  elapsed: number,
  beamAngle: number,
  fallen: boolean,
): void {
  const pulse = 0.8 + 0.2 * Math.sin(elapsed * 4.2);
  const isDanger = stability < 0.35;
  const outerColor = isDanger ? '#ff6b7a' : '#38b6ff';
  const coreColor = isDanger ? '#ffe0e4' : '#e6f9ff';

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(fallen ? elapsed * 3.5 : beamAngle * 0.35);

  // Outer aura
  const aura = ctx.createRadialGradient(0, 0, radius * 0.2, 0, 0, radius * 2.2 * pulse);
  aura.addColorStop(0, isDanger ? 'rgba(255,71,87,0.52)' : 'rgba(56,182,255,0.55)');
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 2.2 * pulse, 0, Math.PI * 2);
  ctx.fill();

  // Faceted diamond body
  ctx.beginPath();
  ctx.moveTo(0, -radius * 1.38);
  ctx.lineTo(radius * 0.88, -radius * 0.15);
  ctx.lineTo(radius * 0.56, radius * 0.72);
  ctx.lineTo(0, radius * 1.05);
  ctx.lineTo(-radius * 0.56, radius * 0.72);
  ctx.lineTo(-radius * 0.88, -radius * 0.15);
  ctx.closePath();

  const bodyGrad = ctx.createLinearGradient(-radius, -radius, radius, radius);
  bodyGrad.addColorStop(0, coreColor);
  bodyGrad.addColorStop(0.5, outerColor);
  bodyGrad.addColorStop(1, isDanger ? '#7d1323' : '#0e4c92');
  ctx.fillStyle = bodyGrad;
  ctx.fill();
  ctx.strokeStyle = coreColor;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Inner facet lines
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, -radius * 1.38);
  ctx.lineTo(0, radius * 1.05);
  ctx.moveTo(-radius * 0.88, -radius * 0.15);
  ctx.lineTo(radius * 0.88, -radius * 0.15);
  ctx.stroke();

  ctx.restore();
}
