import { GAME_CONFIG } from '@/config/gameConfig';
import { createButton, createPanel } from '@/ui/components';

export function createHowToPlayScreen(onBack: () => void): HTMLDivElement {
  const screen = document.createElement('div');
  screen.className = 'ui-screen ui-screen--backdrop';
  screen.dataset.screen = 'how-to-play';

  const card = createPanel('default', 'modal-card');
  const title = document.createElement('h2');
  title.className = 'orrery-title modal-card__title';
  title.textContent = 'How to Play';

  const body = document.createElement('div');
  body.className = 'modal-card__body';

  const intro = document.createElement('p');
  intro.textContent =
    'Divide total electrical voltage between opposing motors to balance the celestial beam and keep the blue crystal centered without shattering it or overloading the coils.';

  const formula = document.createElement('div');
  formula.className = 'info-box';
  formula.innerHTML = `
    <h4>Voltage Distribution Law</h4>
    <p><code>V<sub>A</sub> = V<sub>total</sub> × p</code> &nbsp; | &nbsp; <code>V<sub>B</sub> = V<sub>total</sub> × (1 - p)</code>. Move the potentiometer knob to bias power toward either motor.</p>
  `;

  const grid = document.createElement('div');
  grid.className = 'info-grid';
  grid.innerHTML = `
    <div class="info-box">
      <h4>Primary Controls</h4>
      <p><span class="key-chip">A</span> / <span class="key-chip">D</span> or Mouse Drag — Move active potentiometer slider.</p>
    </div>
    <div class="info-box">
      <h4>Dual Network (Level 2)</h4>
      <p><span class="key-chip">←</span> / <span class="key-chip">→</span> — Move Right slider. <span class="key-chip">Tab</span> — Switch focus.</p>
    </div>
    <div class="info-box">
      <h4>Hazard Warnings</h4>
      <p>In Level 2, retrograde planetary arms sweep across the beam. Counter-tilt carefully before impact zones ignite.</p>
    </div>
    <div class="info-box">
      <h4>Quick Actions</h4>
      <p><span class="key-chip">Esc</span> — Pause &nbsp;|&nbsp; <span class="key-chip">R</span> — Instant Restart.</p>
    </div>
  `;

  body.append(intro, formula, grid);

  const actions = document.createElement('div');
  actions.className = 'modal-card__actions';
  actions.append(createButton({ label: 'Back', variant: 'primary', onClick: onBack }));

  card.append(title, body, actions);
  screen.appendChild(card);
  return screen;
}

export function createCreditsScreen(onBack: () => void): HTMLDivElement {
  const screen = document.createElement('div');
  screen.className = 'ui-screen ui-screen--backdrop';
  screen.dataset.screen = 'credits';

  const card = createPanel('default', 'modal-card modal-card--narrow');
  const title = document.createElement('h2');
  title.className = 'orrery-title modal-card__title';
  title.textContent = 'Credits';

  const body = document.createElement('div');
  body.className = 'modal-card__body';
  body.innerHTML = `
    <p><strong>${GAME_CONFIG.title}</strong> (${GAME_CONFIG.id})</p>
    <p>Steampunk Mechanical Resource-Management Puzzle</p>
    <div class="info-box">
      <h4>Built With</h4>
      <p>HTML5 Canvas • TypeScript • Vite • Vitest • Web Audio API</p>
    </div>
    <div class="info-box">
      <h4>Studio &amp; Version</h4>
      <p>${GAME_CONFIG.author} • ${GAME_CONFIG.version}</p>
    </div>
  `;

  const actions = document.createElement('div');
  actions.className = 'modal-card__actions';
  actions.append(createButton({ label: 'Back', variant: 'primary', onClick: onBack }));

  card.append(title, body, actions);
  screen.appendChild(card);
  return screen;
}

export function showQuitDialog(host: HTMLElement): void {
  const existing = host.querySelector('.quit-dialog-backdrop');
  if (existing) return;

  const backdrop = document.createElement('div');
  backdrop.className = 'ui-screen ui-screen--backdrop quit-dialog-backdrop';
  backdrop.style.zIndex = '40';

  const card = createPanel('default', 'modal-card modal-card--narrow');
  const title = document.createElement('h2');
  title.className = 'orrery-title modal-card__title';
  title.textContent = 'Leave Observatory?';

  const msg = document.createElement('p');
  msg.className = 'modal-card__body';
  msg.textContent = 'Your progress and settings are saved locally in this browser.';

  const actions = document.createElement('div');
  actions.className = 'modal-card__actions';

  const stayBtn = createButton({
    label: 'Stay',
    variant: 'primary',
    onClick: () => backdrop.remove(),
  });

  const closeBtn = createButton({
    label: 'Exit Tab',
    variant: 'danger',
    onClick: () => {
      window.close();
      msg.textContent = 'Browser prevented auto-closing this tab. You may close it manually.';
    },
  });

  actions.append(stayBtn, closeBtn);
  card.append(title, msg, actions);
  backdrop.appendChild(card);
  host.appendChild(backdrop);
}
