export interface Point2D {
  x: number;
  y: number;
}

export interface RectBounds {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface AgentPosition {
  x: number;
  y: number;
  idle: boolean;
}

export function easeInOutCubic(k: number): number {
  const t = Math.max(0, Math.min(1, k));
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function quadraticBezierPoint(
  p0: Point2D,
  control: Point2D,
  p2: Point2D,
  t: number
): Point2D {
  const clamped = Math.max(0, Math.min(1, t));
  const u = 1 - clamped;
  return {
    x: u * u * p0.x + 2 * u * clamped * control.x + clamped * clamped * p2.x,
    y: u * u * p0.y + 2 * u * clamped * control.y + clamped * clamped * p2.y,
  };
}

export function computeFlightDurationMs(distancePx: number): number {
  const d = Math.max(0, distancePx);
  return Math.round(Math.max(210, Math.min(760, 170 + d * 0.5)));
}

export function computeIdleOrbitPoint(
  index: number,
  centerX: number,
  centerY: number,
  minViewportDim: number,
  timeMs: number,
  phase: number,
  radiusScale = 1,
  angularVel = 1
): Point2D {
  const baseRadius = Math.max(48, minViewportDim * 0.14 * radiusScale + 26);
  const angle = phase + timeMs * 0.0011 * angularVel;
  const wobble = 1 + 0.18 * Math.sin(timeMs * 0.002 + index);
  return {
    x: centerX + Math.cos(angle) * baseRadius * wobble,
    y: centerY + Math.sin(angle) * baseRadius,
  };
}

export function computeRingPoint(
  index: number,
  total: number,
  rect: RectBounds,
  timeMs: number
): Point2D {
  const safeTotal = Math.max(1, total);
  const angle = (index / safeTotal) * Math.PI * 2 + timeMs * 0.00035;
  const cx = rect.left + rect.width * 0.5;
  const cy = rect.top + rect.height * 0.5;
  return {
    x: cx + Math.cos(angle) * (rect.width * 0.5 + 80) - 4,
    y: cy + Math.sin(angle) * (rect.height * 0.5 + 52) - 7,
  };
}

export function formatWireframeDimensions(width: number, height: number): string | null {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width < 46) {
    return null;
  }
  return `${Math.max(0, Math.round(width))} × ${Math.max(0, Math.round(height))}`;
}

export function pickNearestIdleAgentIndex(
  agents: AgentPosition[],
  targetX: number,
  targetY: number
): number {
  let bestIndex = -1;
  let bestDistSq = Infinity;
  for (let i = 0; i < agents.length; i++) {
    const a = agents[i];
    if (!a.idle) continue;
    const dx = a.x - targetX;
    const dy = a.y - targetY;
    const distSq = dx * dx + dy * dy;
    if (distSq < bestDistSq) {
      bestDistSq = distSq;
      bestIndex = i;
    }
  }
  return bestIndex;
}

export function getAgentCountForTier(tier: 'lite' | 'full', reducedMotion: boolean): number {
  if (reducedMotion) return 0;
  return tier === 'lite' ? 4 : 18;
}
