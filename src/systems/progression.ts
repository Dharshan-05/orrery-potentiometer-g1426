import type { LevelId, LevelProgress } from '@/types/game';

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
  return progress[2].unlocked || progress[1].completed;
}

export function getLevelStatusLabel(
  levelId: LevelId,
  progress: Record<LevelId, LevelProgress>,
): string {
  const p = progress[levelId];
  if (!isLevelUnlocked(levelId, progress)) {
    return 'Complete Level 1 to unlock';
  }
  if (p.completed && p.bestTimeSeconds !== null) {
    return `Cleared • Best ${formatTime(p.bestTimeSeconds)}`;
  }
  return 'Ready for Calibration';
}
