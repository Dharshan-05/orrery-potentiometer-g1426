import { GAME_CONFIG } from '@/config/gameConfig';
import { createButton } from '@/ui/components';

export interface MainMenuCallbacks {
  onPlay: () => void;
  onSettings: () => void;
  onHowToPlay: () => void;
  onCredits: () => void;
  onQuit: () => void;
}

export function createMainMenu(callbacks: MainMenuCallbacks): HTMLDivElement {
  const screen = document.createElement('div');
  screen.className = 'ui-screen menu-screen';
  screen.dataset.screen = 'menu';

  const header = document.createElement('header');
  header.className = 'menu-header';

  const title = document.createElement('h1');
  title.className = 'orrery-title menu-title';
  title.innerHTML = `Orrery<span class="menu-title--sub">Potentiometer</span>`;

  const subtitle = document.createElement('p');
  subtitle.className = 'orrery-subtitle menu-subtitle';
  subtitle.textContent = GAME_CONFIG.subtitle;

  header.append(title, subtitle);

  const nav = document.createElement('nav');
  nav.className = 'menu-nav';
  nav.setAttribute('aria-label', 'Main menu');

  const playBtn = createButton({
    label: 'Play',
    variant: 'primary',
    onClick: callbacks.onPlay,
  });
  playBtn.classList.add('pulse-glow');

  nav.append(
    playBtn,
    createButton({ label: 'Settings', onClick: callbacks.onSettings }),
    createButton({ label: 'How to Play', onClick: callbacks.onHowToPlay }),
    createButton({ label: 'Credits', onClick: callbacks.onCredits }),
    createButton({ label: 'Quit', onClick: callbacks.onQuit }),
  );

  const leftTag = document.createElement('span');
  leftTag.className = 'footer-tag footer-tag--left';
  leftTag.textContent = GAME_CONFIG.id;

  const rightTag = document.createElement('span');
  rightTag.className = 'footer-tag footer-tag--right';
  rightTag.textContent = `${GAME_CONFIG.version} • ${GAME_CONFIG.author}`;

  screen.append(header, nav, leftTag, rightTag);
  return screen;
}
