import { createButton, createPanel } from '@/ui/components';

export interface PauseMenuCallbacks {
  onResume: () => void;
  onRestart: () => void;
  onSettings: () => void;
  onMainMenu: () => void;
}

export function createPauseMenu(callbacks: PauseMenuCallbacks): HTMLDivElement {
  const screen = document.createElement('div');
  screen.className = 'ui-screen ui-screen--backdrop';
  screen.dataset.screen = 'paused';

  const card = createPanel('default', 'modal-card modal-card--narrow');

  const title = document.createElement('h2');
  title.className = 'orrery-title modal-card__title';
  title.textContent = 'Paused';

  const nav = document.createElement('div');
  nav.className = 'menu-nav';
  nav.style.width = '100%';
  nav.style.marginBottom = '0';

  nav.append(
    createButton({ label: 'Resume', variant: 'primary', onClick: callbacks.onResume }),
    createButton({ label: 'Restart', onClick: callbacks.onRestart }),
    createButton({ label: 'Settings', onClick: callbacks.onSettings }),
    createButton({ label: 'Main Menu', onClick: callbacks.onMainMenu }),
  );

  card.append(title, nav);
  screen.appendChild(card);
  return screen;
}
