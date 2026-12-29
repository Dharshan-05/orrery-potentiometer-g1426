export type ScreenId =
  | 'menu'
  | 'level-select'
  | 'playing'
  | 'paused'
  | 'settings'
  | 'how-to-play'
  | 'credits'
  | 'victory'
  | 'game-over';

export type LevelId = 1 | 2 | 3 | 4 | 5 | 6;

export const ALL_LEVEL_IDS: readonly LevelId[] = [1, 2, 3, 4, 5, 6] as const;

export interface LevelProgress {
  unlocked: boolean;
  completed: boolean;
  bestStars: number;
  bestTimeSeconds: number | null;
}

export interface KeyBindings {
  leftPrimary: string;
  rightPrimary: string;
  leftSecondary: string;
  rightSecondary: string;
  switchControl: string;
  pause: string;
  restart: string;
}

export interface SettingsState {
  masterVolume: number;
  sfxVolume: number;
  ambienceVolume: number;
  muted: boolean;
  reducedMotion: boolean;
  highContrast: boolean;
  showControlHints: boolean;
  keyBindings: KeyBindings;
}

export interface RunSummary {
  levelId: LevelId;
  stars: number;
  timeElapsed: number;
  integrityRemaining: number;
  stabilityScore: number;
  reason?: string;
}

export interface GameState {
  screen: ScreenId;
  previousScreen: ScreenId | null;
  currentLevel: LevelId;
  progress: Record<LevelId, LevelProgress>;
  settings: SettingsState;
  lastRun: RunSummary | null;
}

export type StateListener = (state: Readonly<GameState>) => void;
