import { LEVEL_DEFINITIONS } from '@/config/levelDefinitions';
import type { LevelId, LevelProgress } from '@/types/game';
import { createButton, createPanel, createStars } from '@/ui/components';

export interface LevelSelectCallbacks {
  onStartLevel: (levelId: LevelId) => void;
  onBack: () => void;
}

function buildMiniPreviewSvg(levelId: LevelId): string {
  if (levelId === 1) {
    return `
      <svg viewBox="0 0 220 96" width="100%" height="100%" aria-hidden="true">
        <ellipse cx="110" cy="48" rx="88" ry="26" fill="none" stroke="#c89b49" stroke-width="1.5" opacity="0.65"/>
        <ellipse cx="110" cy="48" rx="58" ry="18" fill="none" stroke="#f4d58d" stroke-width="1.5" opacity="0.8"/>
        <circle cx="48" cy="30" r="8" fill="#c77b38"/>
        <circle cx="176" cy="60" r="6" fill="#6b85a8"/>
        <rect x="44" y="64" width="132" height="5" rx="2" fill="#c89b49"/>
        <rect x="104" y="68" width="12" height="22" fill="#7a5620"/>
        <polygon points="110,24 122,46 110,64 98,46" fill="#38b6ff"/>
        <polygon points="110,28 117,46 110,58 103,46" fill="#dcf7ff"/>
      </svg>
    `;
  }
  return `
    <svg viewBox="0 0 220 96" width="100%" height="100%" aria-hidden="true">
      <ellipse cx="110" cy="48" rx="92" ry="30" fill="none" stroke="#ff9d2e" stroke-width="1.4" opacity="0.6"/>
      <ellipse cx="110" cy="48" rx="66" ry="22" fill="none" stroke="#c89b49" stroke-width="1.4" opacity="0.75"/>
      <ellipse cx="110" cy="48" rx="44" ry="14" fill="none" stroke="#38b6ff" stroke-width="1.2" opacity="0.65"/>
      <circle cx="38" cy="48" r="9" fill="#d48436"/>
      <circle cx="182" cy="40" r="7" fill="#c94b4b"/>
      <circle cx="146" cy="24" r="4" fill="#ffd07a"/>
      <rect x="40" y="66" width="140" height="5" rx="2" fill="#c89b49"/>
      <rect x="26" y="42" width="10" height="36" fill="#1b65a8"/>
      <rect x="184" y="42" width="10" height="36" fill="#b85c10"/>
      <polygon points="110,22 121,44 110,62 99,44" fill="#38b6ff"/>
      <polygon points="110,26 116,44 110,56 104,44" fill="#dcf7ff"/>
    </svg>
  `;
}

export function createLevelSelectScreen(
  progress: Record<LevelId, LevelProgress>,
  callbacks: LevelSelectCallbacks,
): HTMLDivElement {
  const screen = document.createElement('div');
  screen.className = 'ui-screen ui-screen--backdrop level-select-screen';
  screen.dataset.screen = 'level-select';

  const title = document.createElement('h2');
  title.className = 'orrery-title modal-card__title';
  title.textContent = 'Select Level';

  const cardsWrap = document.createElement('div');
  cardsWrap.className = 'level-cards';

  const levelIds: LevelId[] = [1, 2];
  for (const id of levelIds) {
    const def = LEVEL_DEFINITIONS[id];
    const prog = progress[id];
    const isUnlocked = prog.unlocked;

    const card = createPanel(
      isUnlocked ? (id === 1 ? 'blue' : 'amber') : 'default',
      isUnlocked ? 'level-card' : 'level-card level-card--locked',
    );

    const eyebrow = document.createElement('div');
    eyebrow.className = 'level-card__eyebrow';
    eyebrow.textContent = def.eyebrow;

    const name = document.createElement('h3');
    name.className = 'level-card__name';
    name.textContent = def.name;

    const preview = document.createElement('div');
    preview.className = 'level-card__preview';
    preview.innerHTML = buildMiniPreviewSvg(id);

    const desc = document.createElement('p');
    desc.className = 'level-card__desc';
    desc.textContent = def.description;

    const meta = document.createElement('span');
    meta.className = 'level-card__meta';
    meta.textContent = `${def.difficultyLabel} • ${Math.floor(def.timeLimitSeconds / 60)}:${String(def.timeLimitSeconds % 60).padStart(2, '0')}`;

    const stars = createStars(prog.bestStars, 3);

    const actionBtn = createButton({
      label: isUnlocked ? (prog.completed ? 'Replay' : 'Start') : 'Locked',
      variant: isUnlocked ? 'primary' : 'default',
      disabled: !isUnlocked,
      onClick: () => callbacks.onStartLevel(id),
    });
    actionBtn.style.width = '100%';

    card.append(eyebrow, name, preview, desc, meta, stars, actionBtn);
    cardsWrap.appendChild(card);
  }

  const backWrap = document.createElement('div');
  backWrap.className = 'level-select-back';
  backWrap.append(createButton({ label: '← Back', size: 'small', onClick: callbacks.onBack }));

  screen.append(title, cardsWrap, backWrap);
  return screen;
}
