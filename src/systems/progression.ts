import { ALL_LEVEL_IDS, type LevelId, type LevelProgress } from '@/types/game';

export function formatTime(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function calculateStarRating(
  integrityRemaining: number,
  timeRemainingRatio: number,
  stabilityScore: number,
): number {
  let stars = 1;
  if (integrityRemaining >= 60 && stabilityScore >= 0.65) {
    stars = 2;
  }
  if (integrityRemaining >= 82 && stabilityScore >= 0.8 && timeRemainingRatio >= 0.15) {
    stars = 3;
  }
  return stars;
}

export function isLevelUnlocked(
  levelId: LevelId,
  progress: Record<LevelId, LevelProgress>,
): boolean {
  if (levelId === 1) return true;
  const prevId = (levelId - 1) as LevelId;
  return Boolean(progress[levelId]?.unlocked || progress[prevId]?.completed);
}

export function getNextLevelId(levelId: LevelId): LevelId | null {
  const idx = ALL_LEVEL_IDS.indexOf(levelId);
  if (idx === -1 || idx >= ALL_LEVEL_IDS.length - 1) return null;
  return ALL_LEVEL_IDS[idx + 1];
}

export function getLevelStatusLabel(
  levelId: LevelId,
  progress: Record<LevelId, LevelProgress>,
): string {
  const p = progress[levelId];
  if (!isLevelUnlocked(levelId, progress)) {
    return `Complete Level ${levelId - 1} to unlock`;
  }
  if (p.completed && p.bestTimeSeconds !== null) {
    return `Cleared • Best ${formatTime(p.bestTimeSeconds)}`;
  }
  return 'Ready for Calibration';
}
