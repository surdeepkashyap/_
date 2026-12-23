import { useEffect, useRef, useState } from 'react';
import { BlueprintNode } from './BlueprintNode';
import {
  SCROLLY_STAGES,
  clamp01,
  computeStickyProgress,
  getScrollytellingStage,
  project3DPoint,
} from '../utils/scroll3dMath';

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

const POINT_COUNT = 420;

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
    // Impact bowl + concentric ripple wave (inspired by scroll-driven 3D surface impact)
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

export function Scroll3DShowcase() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressRef = useRef(0);
  const pointerRef = useRef({ rx: 0, ry: 0 });
  const [scrollProgress, setScrollProgress] = useState(0);

  const stage = getScrollytellingStage(scrollProgress);

  useEffect(() => {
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
  }, []);

  useEffect(() => {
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

      // Compute continuous morph between 4 3D shapes driven directly by scroll progress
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

      // Depth-sort back-to-front for crisp 3D occlusion
      projected.sort((a, b) => b.depth - a.depth);

      // Draw subtle 3D attention/wireframe links on stage 02 and stage 04
      if ((p > 0.16 && p < 0.56) || p > 0.72) {
        ctx.lineWidth = 0.8;
        for (let i = 0; i < projected.length - 18; i += 9) {
          const a = projected[i];
          const b = projected[i + 15];
          const dist = Math.hypot(a.sx - b.sx, a.sy - b.sy);
          if (dist < 110) {
            ctx.strokeStyle =
              i % 2 === 0 ? 'rgba(56, 189, 248, 0.22)' : 'rgba(242, 183, 5, 0.20)';
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.stroke();
          }
        }
      }

      // Draw concentric 3D calibration ring in wavefield & production core
      if (p > 0.42) {
        ctx.strokeStyle = 'rgba(242, 183, 5, 0.22)';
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
        const alpha = Math.max(0.18, Math.min(1, 0.92 - pt.depth / 340));
        const size = Math.max(1.4, Math.min(4.2, pt.scale * 2.6));
        if (pt.idx % 7 === 0) {
          ctx.fillStyle = `rgba(242, 183, 5, ${alpha})`;
        } else if (pt.idx % 5 === 0) {
          ctx.fillStyle = `rgba(56, 189, 248, ${alpha})`;
        } else {
          ctx.fillStyle = `rgba(244, 244, 245, ${alpha * 0.85})`;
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
  }, []);

  const jumpToStage = (stageIdx: number) => {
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

  return (
    <section
      id="pipeline"
      ref={containerRef}
      aria-label="Scroll-driven 3D neural pipeline"
      className="relative mx-auto max-w-[1200px] px-6 py-8 md:h-[220vh]"
    >
      <div className="relative md:sticky md:top-20 md:h-[calc(100vh-6.5rem)] md:min-h-[540px] md:max-h-[760px]">
        <BlueprintNode tag="section" order={0} waveTotal={3} className="h-full">
          <div className="relative h-full overflow-hidden border border-zinc-800 bg-[#070709]">
        {/* Top Scrubbed Chapter Rail (inspired by scroll-driven 3D websites) */}
        <div className="relative z-20 flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800/90 bg-[#050505]/90 px-5 py-3.5 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs font-semibold text-[#F2B705]">
              {stage.code} / 04
            </span>
            <span className="text-xs font-medium text-zinc-300">
              Scroll-Driven 3D Pipeline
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
                  className={`px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors ${
                    active
                      ? 'bg-[#F2B705] text-black'
                      : 'border border-zinc-800 text-zinc-400 hover:border-zinc-600 hover:text-zinc-100'
                  }`}
                >
                  {s.code}
                </button>
              );
            })}
          </div>

          {/* Hairline progress rail */}
          <div className="absolute inset-x-0 bottom-0 h-[2px] bg-zinc-900">
            <div
              className="h-full bg-[#F2B705] transition-[width] duration-100"
              style={{ width: `${Math.round(scrollProgress * 100)}%` }}
            />
          </div>
        </div>

        {/* 3D Canvas Stage */}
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

          {/* Bottom Scrim & Foreground Stage Narrative */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#050505] via-[#050505]/85 to-transparent p-6 sm:p-8">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-xl">
                <p className="font-mono text-xs uppercase tracking-wider text-[#38BDF8]">
                  Stage {stage.code} · Interactive 3D Projection
                </p>
                <h2 className="mt-1 font-[family-name:var(--font-display)] text-4xl font-extrabold tracking-tight text-zinc-100 sm:text-5xl">
                  {stage.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                  {stage.subtitle}
                </p>
              </div>

              <div className="shrink-0 border border-zinc-800 bg-[#0B0B0D]/95 px-5 py-3">
                <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                  {stage.metricLabel}
                </p>
                <p className="mt-0.5 font-[family-name:var(--font-display)] text-3xl font-extrabold tabular-nums text-[#F2B705]">
                  {stage.metricValue}
                </p>
              </div>
            </div>
          </div>
        </div>
          </div>
        </BlueprintNode>
      </div>
    </section>
  );
}
