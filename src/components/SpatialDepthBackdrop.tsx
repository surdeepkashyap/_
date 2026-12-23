import { useEffect, useRef } from 'react';
import { useBlueprintBuild } from '../context/BlueprintBuildContext';
import { project3DPoint } from '../utils/scroll3dMath';

interface StarNode {
  x: number;
  y: number;
  z: number;
  color: string;
}

const STAR_COUNT = 75;
const STAR_COLORS = ['#4ADE80', '#22D3EE', '#FACC15'];

export function SpatialDepthBackdrop() {
  const { performanceTier } = useBlueprintBuild();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (performanceTier === 'lite') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const stars: StarNode[] = Array.from({ length: STAR_COUNT }, (_, i) => ({
      x: (Math.random() - 0.5) * 1400,
      y: (Math.random() - 0.5) * 900,
      z: (i / STAR_COUNT) * 900 - 150,
      color: STAR_COLORS[i % STAR_COLORS.length],
    }));

    let scrollDepth = window.scrollY;
    let rafId = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      const maxScroll = Math.max(1, document.documentElement.scrollHeight - height);
      const scrollRatio = scrollDepth / maxScroll;
      const rotX = (scrollRatio - 0.5) * 0.24;
      const rotY = Math.sin(scrollRatio * Math.PI * 2) * 0.12;
      const cx = width / 2;
      const cy = height / 2;

      // Subtle 3D phosphor-green horizon depth lines
      ctx.strokeStyle = 'rgba(34, 197, 94, 0.08)';
      ctx.lineWidth = 1;
      for (let gx = -600; gx <= 600; gx += 200) {
        const p1 = project3DPoint(gx, 320, -100, rotX, rotY, 520, cx, cy);
        const p2 = project3DPoint(gx, 320, 750, rotX, rotY, 520, cx, cy);
        ctx.beginPath();
        ctx.moveTo(p1.sx, p1.sy);
        ctx.lineTo(p2.sx, p2.sy);
        ctx.stroke();
      }

      const zOffset = (scrollDepth * 0.35) % 900;

      for (const s of stars) {
        let z = s.z - zOffset;
        if (z < -150) z += 900;
        const proj = project3DPoint(s.x, s.y, z, rotX, rotY, 520, cx, cy);
        if (proj.sx < -20 || proj.sx > width + 20 || proj.sy < -20 || proj.sy > height + 20) {
          continue;
        }
        const alpha = Math.max(0.06, Math.min(0.42, (1 - z / 800) * 0.42));
        const size = Math.max(1, Math.min(2.6, proj.scale * 1.5));
        ctx.fillStyle = s.color;
        ctx.globalAlpha = alpha;
        ctx.fillRect(proj.sx, proj.sy, size, size);
      }
      ctx.globalAlpha = 1;
    };

    const scheduleRender = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        scrollDepth = window.scrollY;
        render();
      });
    };

    render();
    if (!prefersReducedMotion) {
      window.addEventListener('scroll', scheduleRender, { passive: true });
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleRender);
      window.removeEventListener('resize', handleResize);
    };
  }, [performanceTier]);

  if (performanceTier === 'lite') {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      data-testid="spatial-depth-canvas"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
}
