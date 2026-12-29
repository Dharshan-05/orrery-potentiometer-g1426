import type { RetrogradeArm } from '@/systems/retrogradeHazards';

/**
 * Renders brass retrograde planetary arms with warning halo rings and glowing
 * interference trajectories across the observatory chamber.
 */
export function renderRetrogradeArms(
  ctx: CanvasRenderingContext2D,
  arms: RetrogradeArm[],
  elapsed: number,
): void {
  for (const arm of arms) {
    if (!arm.active) continue;

    ctx.save();

    // Subtle brass ellipse track
    ctx.strokeStyle = arm.warning
      ? `rgba(255, 130, 56, ${(0.35 + 0.25 * Math.sin(elapsed * 12)).toFixed(3)})`
      : 'rgba(200, 155, 73, 0.2)';
    ctx.setLineDash([6, 8]);
    ctx.lineWidth = arm.warning ? 2 : 1.2;
    ctx.beginPath();
    ctx.ellipse(arm.pivotX, arm.pivotY, arm.armLength, arm.armLength * 0.62, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Connecting brass strut
    ctx.strokeStyle = arm.warning ? '#ffb838' : '#8c6228';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(arm.pivotX, arm.pivotY);
    ctx.lineTo(arm.bobX, arm.bobY);
    ctx.stroke();

    // Warning interference pulse ring
    if (arm.warning) {
      const pulseR = arm.radius + 10 + 6 * Math.sin(elapsed * 14);
      ctx.strokeStyle = 'rgba(255, 92, 66, 0.72)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(arm.bobX, arm.bobY, pulseR, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Planetary bob sphere
    const grad = ctx.createRadialGradient(
      arm.bobX - arm.radius * 0.35,
      arm.bobY - arm.radius * 0.35,
      3,
      arm.bobX,
      arm.bobY,
      arm.radius,
    );
    grad.addColorStop(0, arm.warning ? '#ffd07a' : '#d69754');
    grad.addColorStop(1, arm.warning ? '#a32820' : '#4a2514');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(arm.bobX, arm.bobY, arm.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = arm.warning ? '#ff8b6b' : '#f4d58d';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.restore();
  }
}
