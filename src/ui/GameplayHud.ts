import { getBeamAngleDegrees } from '@/systems/beamPhysics';
import { getStabilityLabel } from '@/systems/crystalPhysics';
import type { LevelSnapshot } from '@/systems/levelController';
import { formatTime } from '@/systems/progression';
import { createBadge, createButton, createMeter, createPanel, type MeterHandle } from '@/ui/components';

export interface GameplayHudCallbacks {
  onPause: () => void;
  onPotAChange: (position: number) => void;
  onPotBChange: (position: number) => void;
}

export interface GameplayHudHandle {
  root: HTMLDivElement;
  update: (snapshot: LevelSnapshot) => void;
}

export function createGameplayHud(
  dualNetwork: boolean,
  titleText: string,
  objectiveText: string,
  showControlHints: boolean,
  callbacks: GameplayHudCallbacks,
): GameplayHudHandle {
  const root = document.createElement('div');
  root.className = 'ui-screen hud-screen';
  root.dataset.screen = 'playing';

  // Top bar
  const topbar = document.createElement('div');
  topbar.className = 'hud-topbar';

  const titlePill = createPanel('default', 'hud-title-pill');
  titlePill.textContent = titleText;

  const topRight = document.createElement('div');
  topRight.className = 'hud-top-right';

  const timerEl = createPanel('default', 'hud-timer');
  timerEl.textContent = '00:00';

  const pauseBtn = createButton({
    label: '❚❚',
    ariaLabel: 'Pause game',
    onClick: callbacks.onPause,
  });
  pauseBtn.classList.add('hud-pause-btn');

  topRight.append(timerEl, pauseBtn);
  topbar.append(titlePill, topRight);

  // Contextual banner
  const banner = document.createElement('div');
  banner.className = 'hud-banner';
  banner.textContent = 'Initializing...';

  // Left panel: Motor A / B / Total Voltage
  const leftPanel = createPanel('blue', 'hud-side hud-side--left');
  const motorAVal = createStatBlock(leftPanel, dualNetwork ? 'Left Motor' : 'Motor A', 'hud-stat__value--blue');
  const motorAMeter = createMeter('blue');
  leftPanel.appendChild(motorAMeter.root);

  const motorBVal = createStatBlock(leftPanel, dualNetwork ? 'Right Motor' : 'Motor B', 'hud-stat__value--amber');
  const motorBMeter = createMeter('amber');
  leftPanel.appendChild(motorBMeter.root);

  const divL = document.createElement('div');
  divL.className = 'hud-divider';
  leftPanel.appendChild(divL);

  const totalVVal = createStatBlock(leftPanel, 'Total Voltage');
  const stageLabel = document.createElement('div');
  stageLabel.className = 'hud-stage-bar__label';
  const stageBar = createMeter('green');
  const stageWrap = document.createElement('div');
  stageWrap.className = 'hud-stage-bar';
  stageWrap.append(stageLabel, stageBar.root);
  leftPanel.appendChild(stageWrap);

  // Right panel: Crystal Stability, Beam Angle, Machine Integrity
  const rightPanel = createPanel('amber', 'hud-side hud-side--right');

  const stabLabel = document.createElement('span');
  stabLabel.className = 'orrery-label';
  stabLabel.textContent = 'Crystal Stability';
  const stabBadge = createBadge('STABLE', 'stable');
  rightPanel.append(stabLabel, stabBadge);

  const divR1 = document.createElement('div');
  divR1.className = 'hud-divider';
  rightPanel.appendChild(divR1);

  const angleVal = createStatBlock(rightPanel, 'Beam Angle');

  const divR2 = document.createElement('div');
  divR2.className = 'hud-divider';
  rightPanel.appendChild(divR2);

  const integrityVal = createStatBlock(rightPanel, 'Machine Integrity');
  const integrityMeter = createMeter('green');
  rightPanel.appendChild(integrityMeter.root);

  // Bottom dock
  const bottom = document.createElement('div');
  bottom.className = 'hud-bottom';

  const controlsBox = createPanel('default', 'hud-controls-box');
  if (showControlHints) {
    controlsBox.innerHTML = dualNetwork
      ? `
        <strong>Controls</strong>
        <div class="hud-control-row"><span class="key-chip">A/D</span> Left Slider</div>
        <div class="hud-control-row"><span class="key-chip">←/→</span> Right Slider</div>
        <div class="hud-control-row"><span class="key-chip">R</span> Restart &nbsp;<span class="key-chip">Esc</span> Pause</div>
      `
      : `
        <strong>Controls</strong>
        <div class="hud-control-row"><span class="key-chip">A/D</span> Move Slider</div>
        <div class="hud-control-row"><span class="key-chip">Drag</span> Precise Control</div>
        <div class="hud-control-row"><span class="key-chip">R</span> Restart &nbsp;<span class="key-chip">Esc</span> Pause</div>
      `;
  } else {
    controlsBox.innerHTML = `<strong>Controls</strong><div>Hints hidden (Settings)</div>`;
  }

  const potDock = createPanel('default', 'hud-pot-dock');
  const potHeader = document.createElement('div');
  potHeader.className = 'hud-pot-header';
  const potTitle = document.createElement('span');
  potTitle.textContent = dualNetwork ? 'Dual Potentiometer Network' : 'Epicycle-Arm Potentiometer';
  const potStageText = document.createElement('span');
  potStageText.className = 'orrery-value';
  potStageText.style.fontSize = '11px';
  potHeader.append(potTitle, potStageText);

  const potGrid = document.createElement('div');
  potGrid.className = dualNetwork ? 'hud-pot-grid hud-pot-grid--dual' : 'hud-pot-grid hud-pot-grid--single';

  const sliderA = createPotSlider(
    'blue',
    dualNetwork ? 'Left Network' : 'More to Motor B',
    dualNetwork ? 'Bias Right' : 'More to Motor A',
    callbacks.onPotAChange,
  );
  potGrid.appendChild(sliderA.unit);

  let sliderB: PotSliderHandle | null = null;
  if (dualNetwork) {
    sliderB = createPotSlider('amber', 'Left Bias', 'More to Right Motor', callbacks.onPotBChange);
    potGrid.appendChild(sliderB.unit);
  }

  potDock.append(potHeader, potGrid);

  const objectiveBox = createPanel('default', 'hud-objective-box');
  objectiveBox.innerHTML = `<strong>Objective</strong><div>${objectiveText}</div>`;

  bottom.append(controlsBox, potDock, objectiveBox);
  root.append(topbar, banner, leftPanel, rightPanel, bottom);

  return {
    root,
    update: (snap: LevelSnapshot) => {
      timerEl.textContent = formatTime(snap.timeRemaining);
      timerEl.classList.toggle('hud-timer--urgent', snap.timeRemaining <= 20);

      motorAVal.textContent = `${snap.voltage.motorAPercent.toFixed(0)}%`;
      motorBVal.textContent = `${snap.voltage.motorBPercent.toFixed(0)}%`;
      totalVVal.textContent = `${snap.voltage.totalVoltage.toFixed(0)}V`;

      motorAMeter.setPercent(snap.motors.motorA.currentOutput);
      motorAMeter.setColor(snap.motors.motorA.overloaded ? 'danger' : 'blue');

      motorBMeter.setPercent(snap.motors.motorB.currentOutput);
      motorBMeter.setColor(snap.motors.motorB.overloaded ? 'danger' : 'amber');

      const holdPct = snap.stageHoldProgress * 100;
      stageLabel.textContent = `LOCK ${snap.stageIndex + 1}/${snap.definition.stages.length} • ${holdPct.toFixed(0)}%`;
      stageBar.setPercent(holdPct);

      const stab = getStabilityLabel(snap.crystal.stability);
      stabBadge.textContent = stab;
      stabBadge.className = `orrery-badge orrery-badge--${
        stab === 'STABLE' ? 'stable' : stab === 'DRIFTING' ? 'warning' : 'danger'
      }`;

      angleVal.textContent = `${getBeamAngleDegrees(snap.beam).toFixed(1)}°`;
      integrityVal.textContent = `${Math.ceil(snap.integrity.integrity)}%`;
      updateIntegrityMeter(integrityMeter, snap.integrity.integrity);

      potStageText.textContent = snap.stage.label;
      sliderA.sync(snap.potA.position, snap.stage.targetPosition, snap.stage.tolerance, snap.activePotIndex === 0);
      if (sliderB && snap.potB) {
        sliderB.sync(snap.potB.position, snap.stage.targetPosition, snap.stage.tolerance, snap.activePotIndex === 1);
      }

      if (snap.hazardCollision) {
        banner.textContent = '⚠ PLANETARY IMPACT! Re-stabilize crystal!';
        banner.className = 'hud-banner hud-banner--warning';
      } else if (snap.hazardWarning) {
        banner.textContent = '⚠ Retrograde arm approaching beam corridor!';
        banner.className = 'hud-banner hud-banner--warning';
      } else {
        banner.textContent = snap.tutorialHint;
        banner.className = snap.health.anyOverload || snap.crystal.stability < 0.4
          ? 'hud-banner hud-banner--warning'
          : snap.health.inTargetZone
            ? 'hud-banner hud-banner--locked'
            : 'hud-banner';
      }
    },
  };
}

function createStatBlock(
  parent: HTMLElement,
  label: string,
  valueClass?: string,
): HTMLSpanElement {
  const wrap = document.createElement('div');
  wrap.className = 'hud-stat';
  const row = document.createElement('div');
  row.className = 'hud-stat__row';
  const lbl = document.createElement('span');
  lbl.className = 'orrery-label';
  lbl.textContent = label;
  const val = document.createElement('span');
  val.className = valueClass ? `hud-stat__value ${valueClass}` : 'hud-stat__value';
  val.textContent = '0';
  row.append(lbl, val);
  wrap.appendChild(row);
  parent.appendChild(wrap);
  return val;
}

function updateIntegrityMeter(meter: MeterHandle, value: number): void {
  meter.setPercent(value);
  meter.setColor(value >= 60 ? 'green' : value >= 30 ? 'amber' : 'danger');
}

interface PotSliderHandle {
  unit: HTMLDivElement;
  sync: (pos: number, target: number, tolerance: number, focused: boolean) => void;
}

function createPotSlider(
  tone: 'blue' | 'amber',
  leftLabel: string,
  rightLabel: string,
  onChange: (pos: number) => void,
): PotSliderHandle {
  const unit = document.createElement('div');
  unit.className = 'hud-pot-unit';

  const track = document.createElement('div');
  track.className = 'hud-pot-track';

  const targetBand = document.createElement('div');
  targetBand.className = 'hud-pot-target';

  const knob = document.createElement('div');
  knob.className = `hud-pot-knob hud-pot-knob--${tone}`;

  const input = document.createElement('input');
  input.type = 'range';
  input.min = '0';
  input.max = '1000';
  input.step = '1';
  input.value = '500';
  input.className = 'hud-pot-input';
  input.setAttribute('aria-label', `${rightLabel} potentiometer slider`);
  input.addEventListener('input', () => {
    onChange(Number(input.value) / 1000);
  });

  track.append(targetBand, knob, input);

  const captions = document.createElement('div');
  captions.className = 'hud-pot-captions';
  captions.innerHTML = `<span class="blue">${leftLabel}</span><span class="amber">${rightLabel}</span>`;

  unit.append(track, captions);

  return {
    unit,
    sync: (pos: number, target: number, tolerance: number, focused: boolean) => {
      const pct = Math.max(0, Math.min(100, pos * 100));
      knob.style.left = `${pct}%`;
      if (document.activeElement !== input) {
        input.value = String(Math.round(pos * 1000));
      }
      const leftPct = Math.max(0, (target - tolerance) * 100);
      const widthPct = Math.min(100 - leftPct, tolerance * 200);
      targetBand.style.left = `${leftPct}%`;
      targetBand.style.width = `${widthPct}%`;
      unit.classList.toggle('hud-pot-unit--focused', focused);
    },
  };
}
