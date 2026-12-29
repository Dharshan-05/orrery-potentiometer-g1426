import type { KeyBindings, SettingsState } from '@/types/game';
import { createButton, createPanel } from '@/ui/components';

export interface SettingsCallbacks {
  onChange: (partial: Partial<SettingsState>) => void;
  onReset: () => void;
  onBack: () => void;
}

const REBINDABLE_KEYS: Array<{ field: keyof KeyBindings; label: string }> = [
  { field: 'leftPrimary', label: 'Left Slider (−)' },
  { field: 'rightPrimary', label: 'Left Slider (+)' },
  { field: 'leftSecondary', label: 'Right Slider (−)' },
  { field: 'rightSecondary', label: 'Right Slider (+)' },
  { field: 'pause', label: 'Pause' },
  { field: 'restart', label: 'Instant Restart' },
];

export function createSettingsScreen(
  settings: SettingsState,
  callbacks: SettingsCallbacks,
): HTMLDivElement {
  const screen = document.createElement('div');
  screen.className = 'ui-screen ui-screen--backdrop';
  screen.dataset.screen = 'settings';

  const card = createPanel('default', 'modal-card');
  const title = document.createElement('h2');
  title.className = 'orrery-title modal-card__title';
  title.textContent = 'Settings';

  const body = document.createElement('div');
  body.className = 'modal-card__body';

  // Audio controls
  const audioBox = document.createElement('div');
  audioBox.className = 'info-box';
  audioBox.style.display = 'flex';
  audioBox.style.flexDirection = 'column';
  audioBox.style.gap = '10px';
  const audioTitle = document.createElement('h4');
  audioTitle.textContent = 'Audio Controls';
  audioBox.appendChild(audioTitle);

  audioBox.append(
    createVolumeSlider('Master Volume', settings.masterVolume, (v) =>
      callbacks.onChange({ masterVolume: v }),
    ),
    createVolumeSlider('SFX Volume', settings.sfxVolume, (v) =>
      callbacks.onChange({ sfxVolume: v }),
    ),
    createVolumeSlider('Ambience Volume', settings.ambienceVolume, (v) =>
      callbacks.onChange({ ambienceVolume: v }),
    ),
    createCheckboxRow('Mute All Audio', settings.muted, (checked) =>
      callbacks.onChange({ muted: checked }),
    ),
  );

  // Accessibility & Visual options
  const visualBox = document.createElement('div');
  visualBox.className = 'info-box';
  visualBox.style.display = 'flex';
  visualBox.style.flexDirection = 'column';
  visualBox.style.gap = '8px';
  const visualTitle = document.createElement('h4');
  visualTitle.textContent = 'Visual & Accessibility';
  visualBox.appendChild(visualTitle);

  visualBox.append(
    createCheckboxRow('High Contrast Labels', settings.highContrast, (checked) =>
      callbacks.onChange({ highContrast: checked }),
    ),
    createCheckboxRow('Reduced Motion Effects', settings.reducedMotion, (checked) =>
      callbacks.onChange({ reducedMotion: checked }),
    ),
    createCheckboxRow('Show Control Hints on HUD', settings.showControlHints, (checked) =>
      callbacks.onChange({ showControlHints: checked }),
    ),
  );

  // Keybindings
  const bindBox = document.createElement('div');
  bindBox.className = 'info-box';
  bindBox.innerHTML = `<h4>Key Bindings (Click to Rebind)</h4>`;
  const bindGrid = document.createElement('div');
  bindGrid.style.display = 'grid';
  bindGrid.style.gridTemplateColumns = '1fr 1fr';
  bindGrid.style.gap = '8px';
  bindGrid.style.marginTop = '6px';

  for (const item of REBINDABLE_KEYS) {
    const row = document.createElement('div');
    row.style.display = 'flex';
    row.style.alignItems = 'center';
    row.style.justifyContent = 'space-between';
    row.style.fontSize = '12px';

    const lbl = document.createElement('span');
    lbl.textContent = item.label;

    const btn = createButton({
      label: formatKeyCode(settings.keyBindings[item.field]),
      size: 'small',
      onClick: () => {
        btn.textContent = 'Press key…';
        const capture = (ev: KeyboardEvent) => {
          ev.preventDefault();
          ev.stopPropagation();
          window.removeEventListener('keydown', capture, true);
          const nextBindings = { ...settings.keyBindings, [item.field]: ev.code };
          callbacks.onChange({ keyBindings: nextBindings });
          btn.textContent = formatKeyCode(ev.code);
        };
        window.addEventListener('keydown', capture, true);
      },
    });
    btn.style.minWidth = '84px';
    row.append(lbl, btn);
    bindGrid.appendChild(row);
  }
  bindBox.appendChild(bindGrid);

  body.append(audioBox, visualBox, bindBox);

  const actions = document.createElement('div');
  actions.className = 'modal-card__actions';
  actions.append(
    createButton({ label: 'Reset Defaults', size: 'small', onClick: callbacks.onReset }),
    createButton({ label: 'Back', variant: 'primary', onClick: callbacks.onBack }),
  );

  card.append(title, body, actions);
  screen.appendChild(card);
  return screen;
}

function createVolumeSlider(
  label: string,
  value: number,
  onChange: (next: number) => void,
): HTMLDivElement {
  const row = document.createElement('div');
  row.style.display = 'flex';
  row.style.flexDirection = 'column';
  row.style.gap = '4px';

  const header = document.createElement('div');
  header.style.display = 'flex';
  header.style.justifyContent = 'space-between';
  header.style.fontSize = '12px';

  const lbl = document.createElement('span');
  lbl.textContent = label;
  const pct = document.createElement('span');
  pct.className = 'orrery-value';
  pct.textContent = `${Math.round(value * 100)}%`;
  header.append(lbl, pct);

  const input = document.createElement('input');
  input.type = 'range';
  input.min = '0';
  input.max = '100';
  input.value = String(Math.round(value * 100));
  input.className = 'orrery-range';
  input.addEventListener('input', () => {
    const next = Number(input.value) / 100;
    pct.textContent = `${Math.round(next * 100)}%`;
    onChange(next);
  });

  row.append(header, input);
  return row;
}

function createCheckboxRow(
  label: string,
  checked: boolean,
  onChange: (next: boolean) => void,
): HTMLLabelElement {
  const row = document.createElement('label');
  row.style.display = 'flex';
  row.style.alignItems = 'center';
  row.style.justifyContent = 'space-between';
  row.style.fontSize = '12px';
  row.style.cursor = 'pointer';

  const span = document.createElement('span');
  span.textContent = label;

  const input = document.createElement('input');
  input.type = 'checkbox';
  input.checked = checked;
  input.style.width = '16px';
  input.style.height = '16px';
  input.style.accentColor = '#38b6ff';
  input.addEventListener('change', () => onChange(input.checked));

  row.append(span, input);
  return row;
}

function formatKeyCode(code: string): string {
  return code
    .replace(/^Key/, '')
    .replace(/^Arrow/, '')
    .replace(/^Digit/, '');
}
