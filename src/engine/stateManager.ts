import type { GameState, LevelId, RunSummary, ScreenId, SettingsState, StateListener } from '@/types/game';

const STORAGE_KEY_SETTINGS = 'g1426_orrery_settings_v1';
const STORAGE_KEY_PROGRESS = 'g1426_orrery_progress_v1';

export const DEFAULT_SETTINGS: SettingsState = {
  masterVolume: 0.75,
  sfxVolume: 0.85,
  ambienceVolume: 0.55,
  muted: false,
  reducedMotion: false,
  highContrast: false,
  showControlHints: true,
  keyBindings: {
    leftPrimary: 'KeyA',
    rightPrimary: 'KeyD',
    leftSecondary: 'ArrowLeft',
    rightSecondary: 'ArrowRight',
    switchControl: 'Tab',
    pause: 'Escape',
    restart: 'KeyR',
  },
};

export function createInitialState(): GameState {
  return {
    screen: 'menu',
    previousScreen: null,
    currentLevel: 1,
    progress: {
      1: { unlocked: true, completed: false, bestStars: 0, bestTimeSeconds: null },
      2: { unlocked: false, completed: false, bestStars: 0, bestTimeSeconds: null },
    },
    settings: {
      ...DEFAULT_SETTINGS,
      keyBindings: { ...DEFAULT_SETTINGS.keyBindings },
    },
    lastRun: null,
  };
}

function safeReadStorage<T>(key: string): T | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function safeWriteStorage(key: string, value: unknown): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or sandbox errors
  }
}

/**
 * Centralized observable state manager handling screen navigation, level
 * progression, persistent settings, and run summaries.
 */
export class StateManager {
  private state: GameState;
  private readonly listeners = new Set<StateListener>();

  constructor(initialState: GameState = createInitialState()) {
    this.state = initialState;
    this.hydrateFromStorage();
  }

  public getState(): Readonly<GameState> {
    return this.state;
  }

  public subscribe(listener: StateListener): () => void {
    this.listeners.add(listener);
    listener(this.state);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public setScreen(screen: ScreenId): void {
    if (this.state.screen === screen) return;
    this.state = {
      ...this.state,
      previousScreen: this.state.screen,
      screen,
    };
    this.emit();
  }

  public goBack(fallback: ScreenId = 'menu'): void {
    const target = this.state.previousScreen && this.state.previousScreen !== this.state.screen
      ? this.state.previousScreen
      : fallback;
    this.setScreen(target);
  }

  public selectLevel(levelId: LevelId): boolean {
    if (!this.state.progress[levelId].unlocked) {
      return false;
    }
    this.state = {
      ...this.state,
      currentLevel: levelId,
    };
    this.emit();
    return true;
  }

  public recordLevelComplete(summary: RunSummary): void {
    const prev = this.state.progress[summary.levelId];
    const bestStars = Math.max(prev.bestStars, summary.stars);
    const bestTimeSeconds =
      prev.bestTimeSeconds === null
        ? summary.timeElapsed
        : Math.min(prev.bestTimeSeconds, summary.timeElapsed);

    const nextProgress = {
      ...this.state.progress,
      [summary.levelId]: {
        unlocked: true,
        completed: true,
        bestStars,
        bestTimeSeconds,
      },
    };

    if (summary.levelId === 1) {
      nextProgress[2] = {
        ...nextProgress[2],
        unlocked: true,
      };
    }

    this.state = {
      ...this.state,
      progress: nextProgress,
      lastRun: summary,
      previousScreen: this.state.screen,
      screen: 'victory',
    };

    safeWriteStorage(STORAGE_KEY_PROGRESS, this.state.progress);
    this.emit();
  }

  public recordGameOver(summary: RunSummary): void {
    this.state = {
      ...this.state,
      lastRun: summary,
      previousScreen: this.state.screen,
      screen: 'game-over',
    };
    this.emit();
  }

  public updateSettings(partial: Partial<SettingsState>): void {
    this.state = {
      ...this.state,
      settings: {
        ...this.state.settings,
        ...partial,
        keyBindings: partial.keyBindings
          ? { ...this.state.settings.keyBindings, ...partial.keyBindings }
          : this.state.settings.keyBindings,
      },
    };
    safeWriteStorage(STORAGE_KEY_SETTINGS, this.state.settings);
    this.emit();
  }

  public resetSettings(): void {
    this.updateSettings({
      ...DEFAULT_SETTINGS,
      keyBindings: { ...DEFAULT_SETTINGS.keyBindings },
    });
  }

  public unlockAllLevels(): void {
    this.state = {
      ...this.state,
      progress: {
        1: { ...this.state.progress[1], unlocked: true },
        2: { ...this.state.progress[2], unlocked: true },
      },
    };
    safeWriteStorage(STORAGE_KEY_PROGRESS, this.state.progress);
    this.emit();
  }

  private hydrateFromStorage(): void {
    const savedSettings = safeReadStorage<Partial<SettingsState>>(STORAGE_KEY_SETTINGS);
    if (savedSettings) {
      this.state = {
        ...this.state,
        settings: {
          ...DEFAULT_SETTINGS,
          ...savedSettings,
          keyBindings: {
            ...DEFAULT_SETTINGS.keyBindings,
            ...(savedSettings.keyBindings ?? {}),
          },
        },
      };
    }

    const savedProgress = safeReadStorage<GameState['progress']>(STORAGE_KEY_PROGRESS);
    if (savedProgress && savedProgress[1] && savedProgress[2]) {
      this.state = {
        ...this.state,
        progress: {
          1: { ...savedProgress[1], unlocked: true },
          2: { ...savedProgress[2] },
        },
      };
    }
  }

  private emit(): void {
    for (const listener of this.listeners) {
      listener(this.state);
    }
  }
}
