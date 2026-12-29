import { LEVEL_DEFINITIONS } from '@/config/levelDefinitions';
import { formatTime, getNextLevelId } from '@/systems/progression';
import type { RunSummary } from '@/types/game';
import { createButton, createPanel, createStars } from '@/ui/components';

export interface VictoryCallbacks {
  onNextLevel: () => void;
  onReplay: () => void;
  onMainMenu: () => void;
}

export function createVictoryScreen(
  summary: RunSummary,
  callbacks: VictoryCallbacks,
): HTMLDivElement {
  const screen = document.createElement('div');
  screen.className = 'ui-screen ui-screen--backdrop';
  screen.dataset.screen = 'victory';

  const card = createPanel('blue', 'modal-card modal-card--narrow');
  card.style.width = 'min(470px, 90%)';

  const title = document.createElement('h2');
  title.className = 'orrery-title modal-card__title';
  title.textContent = 'Level Complete!';

  const sub = document.createElement('p');
  sub.className = 'orrery-subtitle';
  sub.style.color = '#f5e4be';
  sub.textContent = 'Well Done, Engineer!';

  const nextLevelId = getNextLevelId(summary.levelId);
  const currentDef = LEVEL_DEFINITIONS[summary.levelId];

  const desc = document.createElement('p');
  desc.style.fontSize = '14px';
  desc.style.color = 'var(--text-secondary)';
  desc.textContent = nextLevelId
    ? `You balanced ${currentDef.name}! Level ${nextLevelId} is now unlocked.`
    : 'You mastered The Grand Orrery Core! All 6 chambers are calibrated.';

  const stars = createStars(summary.stars, 3);
  stars.style.justifyContent = 'center';
  stars.style.fontSize = '34px';

  const stats = document.createElement('div');
  stats.className = 'info-grid';
  stats.innerHTML = `
    <div class="info-box"><h4>Time</h4><p class="orrery-value">${formatTime(summary.timeElapsed)}</p></div>
    <div class="info-box"><h4>Integrity</h4><p class="orrery-value">${Math.ceil(summary.integrityRemaining)}%</p></div>
  `;

  const actions = document.createElement('div');
  actions.className = 'modal-card__actions';
  if (nextLevelId) {
    actions.append(createButton({ label: `Level ${nextLevelId} →`, variant: 'primary', onClick: callbacks.onNextLevel }));
  } else {
    actions.append(createButton({ label: 'Replay', variant: 'primary', onClick: callbacks.onReplay }));
  }
  actions.append(createButton({ label: 'Main Menu', onClick: callbacks.onMainMenu }));

  card.append(title, sub, desc, stars, stats, actions);
  screen.appendChild(card);
  return screen;
}

export interface GameOverCallbacks {
  onRetry: () => void;
  onMainMenu: () => void;
}

export function createGameOverScreen(
  summary: RunSummary,
  callbacks: GameOverCallbacks,
): HTMLDivElement {
  const screen = document.createElement('div');
  screen.className = 'ui-screen ui-screen--danger-tint';
  screen.dataset.screen = 'game-over';

  const card = createPanel('danger', 'modal-card modal-card--narrow');
  card.style.width = 'min(440px, 90%)';

  const title = document.createElement('h2');
  title.className = 'modal-card__title';
  title.style.fontFamily = 'var(--font-display)';
  title.style.color = '#ff5e6c';
  title.style.letterSpacing = '0.12em';
  title.style.textTransform = 'uppercase';
  title.style.textShadow = '0 0 18px rgba(255, 71, 87, 0.65)';
  title.textContent = 'Game Over';

  const reason = document.createElement('p');
  reason.style.fontSize = '15px';
  reason.style.color = 'var(--text-primary)';
  reason.textContent = summary.reason ?? 'The crystal has fallen...';

  const stats = document.createElement('div');
  stats.className = 'info-grid';
  stats.innerHTML = `
    <div class="info-box"><h4>Time Survived</h4><p class="orrery-value">${formatTime(summary.timeElapsed)}</p></div>
    <div class="info-box"><h4>Integrity</h4><p class="orrery-value">${Math.ceil(summary.integrityRemaining)}%</p></div>
  `;

  const actions = document.createElement('div');
  actions.className = 'modal-card__actions';
  actions.append(
    createButton({ label: 'Retry', variant: 'danger', onClick: callbacks.onRetry }),
    createButton({ label: 'Main Menu', onClick: callbacks.onMainMenu }),
  );

  card.append(title, reason, stats, actions);
  screen.appendChild(card);
  return screen;
}
