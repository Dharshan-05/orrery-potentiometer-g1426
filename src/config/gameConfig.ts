export const GAME_CONFIG = {
  id: 'G1426',
  title: 'Orrery Potentiometer',
  subtitle: 'Balance • Adjust • Stabilize',
  version: 'v0.1.0',
  author: 'BLACKVERSE',
  canvas: {
    width: 1280,
    height: 720,
    aspectRatio: 16 / 9,
    maxDpr: 2,
  },
  palette: {
    // Observatory backdrop
    voidDeep: '#050811',
    obsidian: '#090d1a',
    indigoNight: '#111932',
    nebulaBlue: '#1a2748',

    // Brass, copper & antique gold machinery
    brassLight: '#f2d084',
    brassMid: '#c89b49',
    brassDark: '#7a5620',
    copper: '#9c5a2c',
    ironDark: '#1b1d26',

    // Crystal & electrical energy
    crystalCore: '#d8f6ff',
    crystalGlow: '#39b8ff',
    crystalDeep: '#0e4c92',
    energyBlue: '#2ea8ff',
    energyAmber: '#ff9d2e',
    energyAmberBright: '#ffd07a',

    // Status & typography
    textPrimary: '#f5e4be',
    textSecondary: '#b7a480',
    textMuted: '#7d7361',
    statusStable: '#3ee09e',
    statusWarning: '#ffb838',
    statusDanger: '#ff4757',
  },
  simulation: {
    fixedTimeStep: 1 / 60,
    maxDeltaSeconds: 0.05,
  },
} as const;

export type GameConfig = typeof GAME_CONFIG;
