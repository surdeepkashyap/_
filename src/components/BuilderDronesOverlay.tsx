import { useEffect, useRef, useState } from 'react';

export interface BlueprintTargetRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface BuilderDronesOverlayProps {
  buildKey: number;
  activeRect: BlueprintTargetRect | null;
  skipIntro: boolean;
  onBuildComplete: () => void;
}

interface Drone {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  color: string;
  trail: { x: number; y: number }[];
  orbitOffset: number;
  speed: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

const DRONE_COLORS = ['#F2B705', '#38BDF8', '#FB7185', '#34D399', '#A78BFA', '#FB923C'];

export function BuilderDronesOverlay({
  buildKey,
  activeRect,
  skipIntro,
  onBuildComplete,
}: BuilderDronesOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeRectRef = useRef<BlueprintTargetRect | null>(activeRect);
  const [isBuildingIntro, setIsBuildingIntro] = useState(!skipIntro);

  useEffect(() => {
    activeRectRef.current = activeRect;
  }, [activeRect]);

  useEffect(() => {
    if (skipIntro) {
      setIsBuildingIntro(false);
      onBuildComplete();
      return;
    }

    setIsBuildingIntro(true);
    const timer = window.setTimeout(() => {
      setIsBuildingIntro(false);
      onBuildComplete();
    }, 1500);

    return () => window.clearTimeout(timer);
  }, [buildKey, skipIntro, onBuildComplete]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    if (prefersReducedMotion) {
      ctx.clearRect(0, 0, width, height);
      return () => window.removeEventListener('resize', handleResize);
    }

    const drones: Drone[] = DRONE_COLORS.map((color, index) => ({
      x: width / 2 + Math.cos(index) * 32,
      y: height / 2 + Math.sin(index) * 32,
      vx: (Math.random() - 0.5) * 6,
      vy: (Math.random() - 0.5) * 6,
      angle: 0,
      color,
      trail: [],
      orbitOffset: (index / DRONE_COLORS.length) * Math.PI * 2,
      speed: 0.018 + index * 0.003,
    }));

    const sparks: Spark[] = [];
    let pointerX = width * 0.68;
    let pointerY = height * 0.36;
    let hasPointer = false;

    const onPointerMove = (e: MouseEvent) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
      hasPointer = true;
    };
    window.addEventListener('mousemove', onPointerMove, { passive: true });

    let frameId = 0;
    const startTime = performance.now();

    const drawDroneShip = (d: Drone) => {
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.rotate(d.angle);

      // Thruster flame
      ctx.fillStyle = d.color;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.moveTo(-10, -2.5);
      ctx.lineTo(-16 - Math.random() * 4, 0);
      ctx.lineTo(-10, 2.5);
      ctx.closePath();
      ctx.fill();

      // Main ship body (sleek geometric builder bot matching video)
      ctx.globalAlpha = 1;
      ctx.fillStyle = d.color;
      ctx.beginPath();
      ctx.moveTo(9, 0);
      ctx.lineTo(-7, -5.5);
      ctx.lineTo(-4, 0);
      ctx.lineTo(-7, 5.5);
      ctx.closePath();
      ctx.fill();

      // Crisp cockpit dot
      ctx.fillStyle = '#050505';
      ctx.beginPath();
      ctx.arc(1.5, 0, 1.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const render = (now: number) => {
      const elapsed = now - startTime;
      const inIntro = !skipIntro && elapsed < 1500;
      ctx.clearRect(0, 0, width, height);

      // Draw intro sweep scanline & wireframe guides
      if (inIntro) {
        const progress = elapsed / 1500;
        const scanY = progress * height;
        const grad = ctx.createLinearGradient(0, scanY - 24, 0, scanY + 6);
        grad.addColorStop(0, 'rgba(56, 189, 248, 0)');
        grad.addColorStop(0.85, 'rgba(56, 189, 248, 0.45)');
        grad.addColorStop(1, 'rgba(242, 183, 5, 0.65)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, scanY - 24, width, 30);

        // Blueprint grid brackets during intro construction
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.32)';
        ctx.lineWidth = 1;
        const padX = Math.max(24, (width - 1160) / 2);
        const boxW = Math.min(1160, width - 48);
        ctx.strokeRect(padX, 96, boxW, Math.min(520, height - 150));
      }

      const rect = activeRectRef.current;

      drones.forEach((d, idx) => {
        const t = now * 0.0012 + d.orbitOffset;
        let tx: number;
        let ty: number;

        if (inIntro) {
          // Sweep across hero corners rapidly
          const corner = idx % 4;
          const padX = Math.max(40, (width - 1100) / 2);
          const boxW = Math.min(1100, width - 80);
          tx =
            corner === 0 || corner === 3
              ? padX + Math.cos(t * 3.5) * 140 + 80
              : padX + boxW - Math.sin(t * 3.5) * 140 - 80;
          ty = corner < 2 ? 150 + Math.sin(t * 4) * 90 : Math.min(height - 120, 440) + Math.cos(t * 4) * 70;
        } else if (rect) {
          // Orbit the section currently being constructed
          const edgeAngle = t * 2.2;
          tx = rect.left + rect.width / 2 + Math.cos(edgeAngle) * (rect.width * 0.42);
          ty = Math.max(
            60,
            Math.min(height - 60, rect.top + rect.height / 2 + Math.sin(edgeAngle) * Math.min(rect.height * 0.35, 160))
          );
        } else if (hasPointer && idx < 3) {
          // First 3 drones loosely orbit around pointer / upper margin
          tx = pointerX + Math.cos(t * 1.4) * (90 + idx * 28);
          ty = pointerY + Math.sin(t * 1.4) * (64 + idx * 22);
        } else {
          // Gentle perimeter patrol
          tx = width * (0.2 + 0.6 * ((Math.sin(t * 0.55 + idx) + 1) / 2));
          ty = height * (0.18 + 0.64 * ((Math.cos(t * 0.45 + idx * 1.7) + 1) / 2));
        }

        const dx = tx - d.x;
        const dy = ty - d.y;
        d.vx = d.vx * 0.88 + dx * 0.035;
        d.vy = d.vy * 0.88 + dy * 0.035;

        const speed = Math.hypot(d.vx, d.vy);
        const maxSpeed = inIntro ? 16 : 7.5;
        if (speed > maxSpeed) {
          d.vx = (d.vx / speed) * maxSpeed;
          d.vy = (d.vy / speed) * maxSpeed;
        }

        d.x += d.vx;
        d.y += d.vy;
        d.angle = Math.atan2(d.vy, d.vx);

        d.trail.push({ x: d.x, y: d.y });
        if (d.trail.length > (inIntro ? 14 : 9)) {
          d.trail.shift();
        }

        // Draw trail
        if (d.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(d.trail[0].x, d.trail[0].y);
          for (let i = 1; i < d.trail.length; i++) {
            ctx.lineTo(d.trail[i].x, d.trail[i].y);
          }
          ctx.strokeStyle = d.color;
          ctx.globalAlpha = inIntro ? 0.55 : 0.25;
          ctx.lineWidth = inIntro ? 2 : 1.4;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }

        // Emit occasional weld sparks during intro or active construction
        if ((inIntro || rect) && Math.random() < 0.22 && sparks.length < 40) {
          sparks.push({
            x: d.x,
            y: d.y,
            vx: (Math.random() - 0.5) * 3.2,
            vy: (Math.random() - 0.5) * 3.2,
            life: 1,
            color: d.color,
          });
        }

        drawDroneShip(d);
      });

      // Update and render weld sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.life -= 0.06;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.fillStyle = s.color;
        ctx.globalAlpha = s.life;
        ctx.fillRect(s.x, s.y, 2.2, 2.2);
        ctx.globalAlpha = 1;
      }

      frameId = window.requestAnimationFrame(render);
    };

    frameId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', onPointerMove);
    };
  }, [buildKey, skipIntro]);

  return (
    <>
      <canvas
        ref={canvasRef}
        data-testid="builder-drones-canvas"
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40"
      />
      {isBuildingIntro && (
        <div
          aria-live="polite"
          className="pointer-events-none fixed bottom-6 left-1/2 z-50 -translate-x-1/2 border border-[#38BDF8]/50 bg-[#050505]/90 px-4 py-1.5 font-mono text-xs tracking-wider text-[#38BDF8]"
        >
          CONSTRUCTING LAYOUT WIREFRAMES...
        </div>
      )}
    </>
  );
}
