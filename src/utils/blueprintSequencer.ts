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
  maxWaveSpanMs = 460
): number {
  if (orderIndex <= 0 || totalInWave <= 1) return 0;
  const clampedTotal = Math.max(2, totalInWave);
  const step = Math.min(48, maxWaveSpanMs / (clampedTotal - 1));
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

export function computeTypingDurationMs(totalChars: number): number {
  if (totalChars <= 0) return 0;
  return Math.min(620, Math.max(220, Math.round(180 + totalChars * 4.5)));
}

export function sliceTextSlicesByProgress(lengths: number[], progress: number): number[] {
  if (lengths.length === 0) return [];
  const clamped = Math.max(0, Math.min(1, progress));
  const totalChars = lengths.reduce((sum, len) => sum + Math.max(0, len), 0);
  if (totalChars === 0 || clamped >= 1) {
    return lengths.map((len) => Math.max(0, len));
  }
  if (clamped <= 0) {
    return lengths.map(() => 0);
  }

  let remaining = Math.floor(totalChars * clamped);
  return lengths.map((len) => {
    const safeLen = Math.max(0, len);
    const take = Math.min(safeLen, remaining);
    remaining -= take;
    return take;
  });
}

export function computeBootScanlineY(
  viewportHeight: number,
  elapsedMs: number,
  bootDurationMs = 900
): number {
  if (viewportHeight <= 0 || bootDurationMs <= 0) return 0;
  const progress = Math.max(0, Math.min(1, elapsedMs / bootDurationMs));
  return Math.round(progress * viewportHeight);
}


