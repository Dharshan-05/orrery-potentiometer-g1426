export interface ButtonOptions {
  label: string;
  variant?: 'default' | 'primary' | 'danger';
  size?: 'default' | 'small';
  disabled?: boolean;
  onClick?: () => void;
  ariaLabel?: string;
}

export function createButton(options: ButtonOptions): HTMLButtonElement {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'orrery-btn';
  if (options.variant === 'primary') btn.classList.add('orrery-btn--primary');
  if (options.variant === 'danger') btn.classList.add('orrery-btn--danger');
  if (options.size === 'small') btn.classList.add('orrery-btn--small');
  btn.textContent = options.label;
  if (options.ariaLabel) btn.setAttribute('aria-label', options.ariaLabel);
  if (options.disabled) btn.disabled = true;
  if (options.onClick) btn.addEventListener('click', options.onClick);
  return btn;
}

export function createPanel(
  variant: 'default' | 'blue' | 'amber' | 'danger' = 'default',
  extraClass?: string,
): HTMLDivElement {
  const panel = document.createElement('div');
  panel.className = 'orrery-panel';
  if (variant !== 'default') panel.classList.add(`orrery-panel--${variant}`);
  if (extraClass) {
    for (const cls of extraClass.trim().split(/\s+/)) {
      if (cls) panel.classList.add(cls);
    }
  }
  return panel;
}

export function createBadge(
  text: string,
  tone: 'stable' | 'warning' | 'danger' = 'stable',
): HTMLSpanElement {
  const badge = document.createElement('span');
  badge.className = `orrery-badge orrery-badge--${tone}`;
  badge.textContent = text;
  return badge;
}

export function createStars(filledCount: number, total: number = 3): HTMLDivElement {
  const wrap = document.createElement('div');
  wrap.className = 'orrery-stars';
  wrap.setAttribute('aria-label', `${filledCount} of ${total} stars`);
  for (let i = 0; i < total; i += 1) {
    const star = document.createElement('span');
    star.className = i < filledCount ? 'orrery-star orrery-star--filled' : 'orrery-star';
    star.textContent = '★';
    wrap.appendChild(star);
  }
  return wrap;
}

export interface MeterHandle {
  root: HTMLDivElement;
  fill: HTMLDivElement;
  setPercent: (pct: number) => void;
  setColor: (color: 'blue' | 'amber' | 'green' | 'danger') => void;
}

export function createMeter(color: 'blue' | 'amber' | 'green' | 'danger' = 'blue'): MeterHandle {
  const root = document.createElement('div');
  root.className = 'orrery-meter';
  const fill = document.createElement('div');
  fill.className = `orrery-meter__fill orrery-meter__fill--${color}`;
  fill.style.width = '0%';
  root.appendChild(fill);

  return {
    root,
    fill,
    setPercent: (pct: number) => {
      const clamped = Math.max(0, Math.min(100, pct));
      fill.style.width = `${clamped.toFixed(1)}%`;
    },
    setColor: (next: 'blue' | 'amber' | 'green' | 'danger') => {
      fill.className = `orrery-meter__fill orrery-meter__fill--${next}`;
    },
  };
}
