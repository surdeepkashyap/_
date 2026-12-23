export interface TargetPoint {
  id: string;
  left: number;
  top: number;
  width: number;
  height: number;
}

export function computeStaggerDelay(
  orderIndex: number,
  totalInWave: number,
  maxWaveSpanMs = 780
): number {
  if (orderIndex <= 0 || totalInWave <= 1) return 0;
  const clampedTotal = Math.max(2, totalInWave);
  const step = Math.min(62, maxWaveSpanMs / (clampedTotal - 1));
  return Math.round(orderIndex * step);
}

export function pickDroneTarget(
  targets: TargetPoint[],
  droneIndex: number
): TargetPoint | null {
  if (targets.length === 0) return null;
  const idx = ((droneIndex % targets.length) + targets.length) % targets.length;
  return targets[idx];
}
