export interface SplitLaneMetrics {
  leftPosition: number;
  rightPosition: number;
  combinedRatio: number;
  laneDesync: number;
  synchronized: boolean;
}

/**
 * Computes Level 2's independent dual potentiometer network balance and
 * split-lane synchronization status.
 */
export function evaluateSplitLaneNetwork(
  leftPosition: number,
  rightPosition: number,
  desyncTolerance: number = 0.24,
): SplitLaneMetrics {
  const safeL = Math.max(0, Math.min(1, leftPosition));
  const safeR = Math.max(0, Math.min(1, rightPosition));
  const laneDesync = Math.abs(safeL - safeR);
  return {
    leftPosition: safeL,
    rightPosition: safeR,
    combinedRatio: (safeL + safeR) / 2,
    laneDesync,
    synchronized: laneDesync <= desyncTolerance,
  };
}
