import { LEVEL_DEFINITIONS } from '@/config/levelDefinitions';
import { ALL_LEVEL_IDS, type LevelId, type LevelProgress } from '@/types/game';
import { createButton, createPanel, createStars } from '@/ui/components';

export interface LevelSelectCallbacks {
  onStartLevel: (levelId: LevelId) => void;
  onBack: () => void;
}

function buildMiniPreviewSvg(levelId: LevelId): string {
  const accentColors: Record<LevelId, string> = {
    1: '#38b6ff',
    2: '#ff9d2e',
    3: '#ff6b7a',
    4: '#a78bfa',
    5: '#ffb838',
    6: '#3ee09e',
  };
  const accent = accentColors[levelId];
  const armCount = LEVEL_DEFINITIONS[levelId].retrogradeArmCount;
  const dual = LEVEL_DEFINITIONS[levelId].dualNetwork;

  const armDots = [
    `<circle cx="48" cy="30" r="6" fill="#d48436"/>`,
    `<circle cx="176" cy="54" r="6" fill="#c94b4b"/>`,
    `<circle cx="150" cy="20" r="5" fill="#ffb838"/>`,
    `<circle cx="70" cy="22" r="5" fill="#3ee09e"/>`,
  ]
    .slice(0, Math.max(1, armCount))
    .join('');

  return `
    <svg viewBox="0 0 220 84" width="100%" height="100%" aria-hidden="true">
      <ellipse cx="110" cy="44" rx="90" ry="26" fill="none" stroke="${accent}" stroke-width="1.3" opacity="0.65"/>
      <ellipse cx="110" cy="44" rx="60" ry="18" fill="none" stroke="#c89b49" stroke-width="1.3" opacity="0.8"/>
      ${armCount >= 3 ? `<ellipse cx="110" cy="44" rx="38" ry="12" fill="none" stroke="#38b6ff" stroke-width="1.1" opacity="0.6"/>` : ''}
      ${armDots}
      <rect x="42" y="60" width="136" height="4" rx="2" fill="#c89b49"/>
      <rect x="105" y="64" width="10" height="16" fill="#7a5620"/>
      ${dual ? `<rect x="26" y="40" width="9" height="32" fill="#1b65a8"/><rect x="185" y="40" width="9" height="32" fill="#b85c10"/>` : ''}
      <polygon points="110,18 121,40 110,58 99,40" fill="${accent}"/>
      <polygon points="110,23 116,40 110,51 104,40" fill="#dcf7ff"/>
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

  for (const id of ALL_LEVEL_IDS) {
    const def = LEVEL_DEFINITIONS[id];
    const prog = progress[id];
    const isUnlocked = prog.unlocked;

    const card = createPanel(
      isUnlocked ? (def.dualNetwork ? 'amber' : 'blue') : 'default',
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
    stars.style.fontSize = '16px';

    const actionBtn = createButton({
      label: isUnlocked ? (prog.completed ? 'Replay' : 'Start') : 'Locked',
      variant: isUnlocked ? 'primary' : 'default',
      size: 'small',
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
