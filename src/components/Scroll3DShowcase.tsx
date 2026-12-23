import { useEffect, useRef, useState } from 'react';
import { useBlueprintBuild } from '../context/BlueprintBuildContext';
import {
  SCROLLY_STAGES,
  clamp01,
  computeStickyProgress,
  getScrollytellingStage,
  project3DPoint,
} from '../utils/scroll3dMath';
import { BlueprintNode } from './BlueprintNode';
import { SyntaxText } from './SyntaxText';

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

const POINT_COUNT = 400;

function generateCubeTargets(count: number): Vec3[] {
  const pts: Vec3[] = [];
  const side = Math.ceil(Math.cbrt(count));
  const spacing = 38;
  const offset = ((side - 1) * spacing) / 2;
  for (let i = 0; i < count; i++) {
    const ix = i % side;
    const iy = Math.floor(i / side) % side;
    const iz = Math.floor(i / (side * side));
    pts.push({
      x: ix * spacing - offset,
      y: iy * spacing - offset,
      z: iz * spacing - offset,
    });
  }
  return pts;
}

function generateNeuralLayers(count: number): Vec3[] {
  const pts: Vec3[] = [];
  const layers = 4;
  const perLayer = Math.ceil(count / layers);
  const cols = Math.ceil(Math.sqrt(perLayer));
  for (let i = 0; i < count; i++) {
    const layer = Math.floor(i / perLayer);
    const idx = i % perLayer;
    const row = Math.floor(idx / cols);
    const col = idx % cols;
    const x = (layer - 1.5) * 105;
    const y = (row - cols / 2 + 0.5) * 28;
    const z = (col - cols / 2 + 0.5) * 28;
    pts.push({ x, y, z });
  }
  return pts;
}

function generateWavefield(count: number, phase: number): Vec3[] {
  const pts: Vec3[] = [];
  const grid = Math.ceil(Math.sqrt(count));
  const span = 320;
  for (let i = 0; i < count; i++) {
    const row = Math.floor(i / grid);
    const col = i % grid;
    const nx = (col / (grid - 1) - 0.5) * 2;
    const nz = (row / (grid - 1) - 0.5) * 2;
    const dist = Math.hypot(nx, nz);
    const impactDip = -58 * Math.exp(-dist * dist * 5.2);
    const ripple = Math.sin(dist * 10 - phase * 6) * 22 * Math.exp(-dist * 1.4);
    pts.push({
      x: nx * (span / 2),
      y: 26 + impactDip + ripple,
      z: nz * (span / 2),
    });
  }
  return pts;
}

function generateSphereCore(count: number): Vec3[] {
  const pts: Vec3[] = [];
  const radius = 128;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    pts.push({
      x: Math.cos(theta) * r * radius,
      y: y * radius,
      z: Math.sin(theta) * r * radius,
    });
  }
  return pts;
}

function lerpVec3(a: Vec3, b: Vec3, t: number): Vec3 {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    z: a.z + (b.z - a.z) * t,
  };
}

const LITE_STAGE_ASCII = [
  'stream -> schema_check -> tensor(B, 3, 224, 224)',
  'tokens -> multi_head_attn(8x) -> context_8192',
  'grad_step -> loss_0.042 -> p95 38ms quantized',
  'FastAPI -> shadow_canary -> SLA 99.94% live',
];

export function Scroll3DShowcase() {
  const { performanceTier } = useBlueprintBuild();
  const liteMode = performanceTier === 'lite';

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressRef = useRef(0);
  const pointerRef = useRef({ rx: 0, ry: 0 });
  const touchStartXRef = useRef<number | null>(null);

  const [scrollProgress, setScrollProgress] = useState(0);
  const [liteStageIdx, setLiteStageIdx] = useState(0);

  const stage = liteMode ? SCROLLY_STAGES[liteStageIdx] : getScrollytellingStage(scrollProgress);

  useEffect(() => {
    if (liteMode) return;

    const updateScroll = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const p = computeStickyProgress(rect.top, rect.height, window.innerHeight);
      progressRef.current = p;
      setScrollProgress(p);
    };

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        updateScroll();
      });
    };

    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', updateScroll);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, [liteMode]);

  useEffect(() => {
    if (liteMode) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const cubePts = generateCubeTargets(POINT_COUNT);
    const layerPts = generateNeuralLayers(POINT_COUNT);
    const spherePts = generateSphereCore(POINT_COUNT);

    let width = (canvas.width = canvas.clientWidth || 960);
    let height = (canvas.height = canvas.clientHeight || 520);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.clientWidth || 960;
      height = canvas.height = canvas.clientHeight || 520;
    };
    window.addEventListener('resize', handleResize);

    let frameId = 0;
    let ambientTime = 0;

    const renderFrame = () => {
      ambientTime += prefersReducedMotion ? 0 : 0.012;
      const p = progressRef.current;

      ctx.clearRect(0, 0, width, height);

      const wavePts = generateWavefield(POINT_COUNT, p * 2.4 + ambientTime * 0.35);

      const rotY = p * Math.PI * 2.4 + ambientTime * 0.35 + pointerRef.current.ry;
      const rotX = 0.28 + Math.sin(p * Math.PI * 2) * 0.28 + pointerRef.current.rx;
      const fov = 460 - p * 40;
      const cx = width / 2;
      const cy = height / 2 - 14;

      const projected: { sx: number; sy: number; scale: number; depth: number; idx: number }[] = [];

      for (let i = 0; i < POINT_COUNT; i++) {
        let pt: Vec3;
        if (p < 0.33) {
          const t = clamp01(p / 0.33);
          pt = lerpVec3(cubePts[i], layerPts[i], t);
        } else if (p < 0.66) {
          const t = clamp01((p - 0.33) / 0.33);
          pt = lerpVec3(layerPts[i], wavePts[i], t);
        } else {
          const t = clamp01((p - 0.66) / 0.34);
          pt = lerpVec3(wavePts[i], spherePts[i], t);
        }

        const proj = project3DPoint(pt.x, pt.y, pt.z, rotX, rotY, fov, cx, cy);
        projected.push({ ...proj, idx: i });
      }

      projected.sort((a, b) => b.depth - a.depth);

      if ((p > 0.16 && p < 0.56) || p > 0.72) {
        ctx.lineWidth = 0.8;
        for (let i = 0; i < projected.length - 18; i += 9) {
          const a = projected[i];
          const b = projected[i + 15];
          const dist = Math.hypot(a.sx - b.sx, a.sy - b.sy);
          if (dist < 110) {
            ctx.strokeStyle =
              i % 2 === 0 ? 'rgba(97, 175, 239, 0.25)' : 'rgba(198, 120, 221, 0.24)';
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.stroke();
          }
        }
      }

      if (p > 0.42) {
        ctx.strokeStyle = 'rgba(229, 192, 123, 0.25)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(
          cx,
          cy + 14,
          170 * (0.85 + p * 0.22),
          48 * (0.7 + Math.abs(Math.sin(rotX)) * 0.8),
          0,
          0,
          Math.PI * 2
        );
        ctx.stroke();
      }

      for (const pt of projected) {
        const alpha = Math.max(0.22, Math.min(1, 0.94 - pt.depth / 340));
        const size = Math.max(1.5, Math.min(4.2, pt.scale * 2.6));
        if (pt.idx % 7 === 0) {
          ctx.fillStyle = `rgba(229, 192, 123, ${alpha})`;
        } else if (pt.idx % 5 === 0) {
          ctx.fillStyle = `rgba(198, 120, 221, ${alpha})`;
        } else if (pt.idx % 3 === 0) {
          ctx.fillStyle = `rgba(152, 195, 121, ${alpha})`;
        } else {
          ctx.fillStyle = `rgba(97, 175, 239, ${alpha * 0.95})`;
        }
        ctx.fillRect(pt.sx - size / 2, pt.sy - size / 2, size, size);
      }

      if (!prefersReducedMotion) {
        frameId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      if (frameId) window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleResize);
    };
  }, [liteMode]);

  const jumpToStage = (stageIdx: number) => {
    if (liteMode) {
      setLiteStageIdx(stageIdx);
      return;
    }
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const docTop = window.scrollY + rect.top;
    const scrollable = Math.max(1, rect.height - window.innerHeight);
    const targetProgress = stageIdx === 0 ? 0.05 : stageIdx === 1 ? 0.34 : stageIdx === 2 ? 0.6 : 0.88;
    window.scrollTo({
      top: docTop + scrollable * targetProgress,
      behavior: 'smooth',
    });
  };

  const progressPercent = liteMode ? ((liteStageIdx + 1) / 4) * 100 : Math.round(scrollProgress * 100);

  return (
    <section
      id="pipeline"
      ref={containerRef}
      aria-label="Scroll-driven 3D neural pipeline"
      className={`relative mx-auto max-w-[1200px] px-4 py-8 sm:px-6 ${liteMode ? '' : 'md:h-[220vh]'}`}
    >
      <div
        className={
          liteMode
            ? 'relative'
            : 'relative md:sticky md:top-20 md:h-[calc(100vh-6.5rem)] md:min-h-[540px] md:max-h-[760px]'
        }
      >
        <BlueprintNode tag="section" order={0} waveTotal={3} className="h-full" typeText={false}>
          <div className="relative h-full overflow-hidden border border-[#263040] bg-[#11161F]">
            {/* Top IDE Tab Chapter Rail */}
            <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 border-b border-[#263040] bg-[#161B22] px-4 py-3 sm:px-5 sm:py-3.5">
              <div className="flex items-center gap-3 font-mono">
                <span className="text-xs font-bold text-[#D19A66]">
                  [{stage.code}/04]
                </span>
                <span className="text-xs font-medium text-[#E6EDF3]">
                  <span className="text-[#C678DD]">def</span>{' '}
                  <span className="text-[#61AFEF]">neural_pipeline</span>
                  <span className="text-[#8B949E]">()</span>
                </span>
              </div>

              <div
                className="flex items-center gap-1.5"
                role="group"
                aria-label="3D pipeline stages"
              >
                {SCROLLY_STAGES.map((s) => {
                  const active = s.index === stage.index;
                  return (
                    <button
                      key={s.code}
                      type="button"
                      onClick={() => jumpToStage(s.index)}
                      aria-pressed={active}
                      className={`min-h-[36px] touch-manipulation px-3 py-1 font-mono text-[11px] font-bold transition-colors ${
                        active
                          ? 'bg-[#61AFEF] text-[#0D1117]'
                          : 'border border-[#263040] bg-[#0D1117] text-[#9CA3AF] hover:border-[#61AFEF] hover:text-[#E6EDF3]'
                      }`}
                    >
                      {s.code}
                    </button>
                  );
                })}
              </div>

              <div className="absolute inset-x-0 bottom-0 h-[2px] bg-[#0D1117]">
                <div
                  className="h-full bg-gradient-to-r from-[#C678DD] via-[#61AFEF] to-[#98C379] transition-[width] duration-150"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {liteMode ? (
              /* Mobile / Low-End Device Lightweight Touch Pipeline View (Zero Canvas Overhead) */
              <div
                onTouchStart={(e) => {
                  touchStartXRef.current = e.touches[0]?.clientX ?? null;
                }}
                onTouchEnd={(e) => {
                  const startX = touchStartXRef.current;
                  touchStartXRef.current = null;
                  if (startX === null) return;
                  const endX = e.changedTouches[0]?.clientX ?? startX;
                  const delta = endX - startX;
                  if (Math.abs(delta) > 40) {
                    setLiteStageIdx((prev) =>
                      delta < 0 ? (prev + 1) % SCROLLY_STAGES.length : (prev + 3) % SCROLLY_STAGES.length
                    );
                  }
                }}
                className="touch-pan-y p-5 sm:p-6"
              >
                <div className="border border-[#263040] bg-[#0D1117] p-4 font-mono">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span>
                      <span className="text-[#C678DD]">$</span>{' '}
                      <span className="text-[#61AFEF]">./ml_pipeline</span>{' '}
                      <span className="text-[#56B6C2]">--stage</span>
                      <span className="text-[#8B949E]">=</span>
                      <span className="text-[#D19A66]">{stage.code}</span>
                    </span>
                    <span className="text-[#E5C07B]">swipe or tap</span>
                  </div>
                  <p className="mt-3 break-words text-xs font-semibold leading-relaxed text-[#E6EDF3]">
                    <SyntaxText text={LITE_STAGE_ASCII[stage.index]} />
                  </p>
                </div>

                <div className="mt-5 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                  <div>
                    <p className="font-mono text-xs uppercase tracking-wider text-[#56B6C2]">
                      Stage <span className="text-[#D19A66]">{stage.code}</span> · ML Architecture
                    </p>
                    <h2 className="mt-1 font-mono text-2xl font-extrabold tracking-tight text-[#E6EDF3] sm:text-3xl">
                      {stage.title}
                    </h2>
                    <p className="mt-2 font-mono text-xs leading-relaxed text-[#D1D9E4]">
                      <SyntaxText text={stage.subtitle} />
                    </p>
                  </div>

                  <div className="shrink-0 border border-[#263040] bg-[#0D1117] px-4 py-3 font-mono">
                    <p className="text-[10px] uppercase tracking-wider text-[#9CA3AF]">
                      {stage.metricLabel}
                    </p>
                    <p className="mt-0.5 text-2xl font-extrabold tabular-nums text-[#E5C07B]">
                      {stage.metricValue}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              /* Full Desktop 3D Canvas Stage */
              <div
                className="relative h-[420px] w-full md:h-[calc(100%-3.25rem)]"
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const nx = (e.clientX - rect.left) / rect.width - 0.5;
                  const ny = (e.clientY - rect.top) / rect.height - 0.5;
                  pointerRef.current = { rx: ny * 0.45, ry: nx * 0.65 };
                }}
                onMouseLeave={() => {
                  pointerRef.current = { rx: 0, ry: 0 };
                }}
              >
                <canvas
                  ref={canvasRef}
                  data-testid="scroll-3d-canvas"
                  data-stage={stage.code}
                  className="h-full w-full"
                />

                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0D1117] via-[#0D1117]/92 to-transparent p-6 sm:p-8">
                  <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                    <div className="max-w-xl">
                      <p className="font-mono text-xs uppercase tracking-wider text-[#56B6C2]">
                        Stage <span className="text-[#D19A66]">{stage.code}</span> · Interactive 3D Projection
                      </p>
                      <h2 className="mt-1 font-mono text-3xl font-extrabold tracking-tight text-[#E6EDF3] sm:text-4xl">
                        {stage.title}
                      </h2>
                      <p className="mt-2 font-mono text-xs leading-relaxed text-[#D1D9E4] sm:text-sm">
                        <SyntaxText text={stage.subtitle} />
                      </p>
                    </div>

                    <div className="shrink-0 border border-[#263040] bg-[#11161F]/95 px-5 py-3 font-mono">
                      <p className="text-[11px] uppercase tracking-wider text-[#9CA3AF]">
                        {stage.metricLabel}
                      </p>
                      <p className="mt-0.5 text-3xl font-extrabold tabular-nums text-[#E5C07B]">
                        {stage.metricValue}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </BlueprintNode>
      </div>
    </section>
  );
}
