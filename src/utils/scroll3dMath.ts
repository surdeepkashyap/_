export interface ScrollyStageInfo {
  index: number;
  code: string;
  title: string;
  subtitle: string;
  metricLabel: string;
  metricValue: string;
}

export const SCROLLY_STAGES: ScrollyStageInfo[] = [
  {
    index: 0,
    code: '01',
    title: 'TENSOR INGESTION',
    subtitle:
      'Raw multi-modal streams normalize into structured 3D feature tensors with schema validation at line speed.',
    metricLabel: 'Throughput',
    metricValue: '12.4k/s',
  },
  {
    index: 1,
    code: '02',
    title: 'ATTENTION MESH',
    subtitle:
      'Multi-head transformer layers map semantic relationships across tokens, clinical notes, and visual patches.',
    metricLabel: 'Context Depth',
    metricValue: '8,192 tok',
  },
  {
    index: 2,
    code: '03',
    title: 'LOSS WAVEFIELD',
    subtitle:
      'Calibrated optimization dampens gradient noise and compresses tail latency before weights hit production.',
    metricLabel: 'p95 Latency',
    metricValue: '38 ms',
  },
  {
    index: 3,
    code: '04',
    title: 'LIVE DEPLOYMENT',
    subtitle:
      'Quantized endpoints run behind FastAPI & Docker with continuous drift radar and automated shadow rollouts.',
    metricLabel: 'Uptime SLA',
    metricValue: '99.94%',
  },
];

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function computeStickyProgress(
  containerTop: number,
  containerHeight: number,
  viewportHeight: number
): number {
  const scrollableDistance = containerHeight - viewportHeight;
  if (scrollableDistance <= 0) return 0;
  return clamp01(-containerTop / scrollableDistance);
}

export function computeParallaxTransform(
  viewportProgress: number,
  depth: number,
  maxRotateDeg = 6
): { translateY: number; rotateX: number; scale: number } {
  const centered = clamp01(viewportProgress) - 0.5; // -0.5 .. 0.5
  const translateY = Math.round(centered * depth * -60 * 100) / 100 || 0;
  const rotateX = Math.round(-centered * maxRotateDeg * 100) / 100 || 0;
  const scale = Math.round((1 - Math.abs(centered) * 0.04 * Math.abs(depth)) * 1000) / 1000;
  return { translateY, rotateX, scale };
}

export interface ProjectedPoint {
  sx: number;
  sy: number;
  scale: number;
  depth: number;
}

export function project3DPoint(
  x: number,
  y: number,
  z: number,
  rotX: number,
  rotY: number,
  fov: number,
  centerX: number,
  centerY: number
): ProjectedPoint {
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const x1 = x * cosY - z * sinY;
  const z1 = x * sinY + z * cosY;

  const cosX = Math.cos(rotX);
  const sinX = Math.sin(rotX);
  const y2 = y * cosX - z1 * sinX;
  const z2 = y * sinX + z1 * cosX;

  const cameraDist = fov + z2;
  const safeDist = Math.max(40, cameraDist);
  const scale = fov / safeDist;

  return {
    sx: centerX + x1 * scale,
    sy: centerY + y2 * scale,
    scale,
    depth: z2,
  };
}

export function getScrollytellingStage(progress: number): ScrollyStageInfo {
  const p = clamp01(progress);
  if (p < 0.25) return SCROLLY_STAGES[0];
  if (p < 0.5) return SCROLLY_STAGES[1];
  if (p < 0.75) return SCROLLY_STAGES[2];
  return SCROLLY_STAGES[3];
}

export function computeHorizontalScrubOffset(
  viewportProgress: number,
  direction: 1 | -1,
  rangePx = 120
): number {
  const centered = clamp01(viewportProgress) - 0.5;
  return Math.round(centered * direction * rangePx * 100) / 100 || 0;
}

export function computeCardHingeTransform(
  viewportProgress: number
): { rotateX: number; translateZ: number; opacity: number } {
  const p = clamp01(viewportProgress);
  const distFromCenter = Math.abs(p - 0.5) * 2; // 0 at center, 1 at edges
  const rotateX = Math.round((p < 0.5 ? 1 : -1) * distFromCenter * 10 * 100) / 100 || 0;
  const translateZ = Math.round(-distFromCenter * 28 * 100) / 100 || 0;
  const opacity = Math.round((1 - distFromCenter * 0.28) * 1000) / 1000;
  return { rotateX, translateZ, opacity };
}

