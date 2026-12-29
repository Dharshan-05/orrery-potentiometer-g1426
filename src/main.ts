import './styles/design-system.css';
import './styles/layout.css';
import { GAME_CONFIG } from '@/config/gameConfig';
import { initializeCanvas } from '@/engine/canvasSetup';

function renderFoundationFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
): void {
  const { palette } = GAME_CONFIG;

  const bg = ctx.createRadialGradient(
    width / 2,
    height * 0.45,
    40,
    width / 2,
    height / 2,
    width * 0.65,
  );
  bg.addColorStop(0, palette.nebulaBlue);
  bg.addColorStop(0.55, palette.obsidian);
  bg.addColorStop(1, palette.voidDeep);

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle brass outer border confirming fixed 1280x720 canvas bounds
  ctx.strokeStyle = palette.brassMid;
  ctx.lineWidth = 2;
  ctx.strokeRect(18, 18, width - 36, height - 36);

  ctx.strokeStyle = palette.brassDark;
  ctx.lineWidth = 1;
  ctx.strokeRect(24, 24, width - 48, height - 48);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = palette.brassLight;
  ctx.font = 'bold 42px Georgia, serif';
  ctx.fillText(GAME_CONFIG.title.toUpperCase(), width / 2, height / 2 - 22);

  ctx.fillStyle = palette.textSecondary;
  ctx.font = '18px Georgia, serif';
  ctx.fillText(GAME_CONFIG.subtitle, width / 2, height / 2 + 20);

  ctx.fillStyle = palette.crystalGlow;
  ctx.font = '13px monospace';
  ctx.fillText(
    `${GAME_CONFIG.id}  |  ${GAME_CONFIG.version}  |  Canvas ${width}×${height} Ready`,
    width / 2,
    height / 2 + 56,
  );
}

function bootstrap(): void {
  const handle = initializeCanvas('game-canvas');
  renderFoundationFrame(handle.ctx, handle.logicalWidth, handle.logicalHeight);
}

bootstrap();
