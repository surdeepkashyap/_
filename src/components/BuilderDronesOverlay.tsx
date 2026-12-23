import { useEffect, useRef } from 'react';
import { useBlueprintBuild } from '../context/BlueprintBuildContext';
import { pickDroneTarget, type TargetPoint } from '../utils/blueprintSequencer';

export interface BlueprintTargetRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface BuilderDronesOverlayProps {
  activeRect?: BlueprintTargetRect | null;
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
  ringRadius: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

const DRONE_COLORS = [
  '#F2B705',
  '#38BDF8',
  '#FB7185',
  '#34D399',
  '#A78BFA',
  '#FB923C',
  '#FAFAFA',
  '#F2B705',
  '#38BDF8',
  '#34D399',
  '#FB7185',
  '#F2B705',
  '#38BDF8',
  '#FAFAFA',
];

export function BuilderDronesOverlay({ activeRect = null }: BuilderDronesOverlayProps) {
  const { buildKey, instant, bootPhase, activeTargets } = useBlueprintBuild();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const targetsRef = useRef<TargetPoint[]>(activeTargets);
  const bootPhaseRef = useRef(bootPhase);
  const activeRectRef = useRef<BlueprintTargetRect | null>(activeRect);

  useEffect(() => {
    targetsRef.current = activeTargets;
  }, [activeTargets]);

  useEffect(() => {
    bootPhaseRef.current = bootPhase;
  }, [bootPhase]);

  useEffect(() => {
    activeRectRef.current = activeRect;
  }, [activeRect]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    if (instant) {
      ctx.clearRect(0, 0, width, height);
      return () => window.removeEventListener('resize', handleResize);
    }

    const drones: Drone[] = DRONE_COLORS.map((color, index) => ({
      x: width / 2 + Math.cos(index * 0.7) * 44,
      y: height / 2 + Math.sin(index * 0.7) * 28,
      vx: (Math.random() - 0.5) * 4,
      vy: (Math.random() - 0.5) * 4,
      angle: 0,
      color,
      trail: [],
      orbitOffset: (index / DRONE_COLORS.length) * Math.PI * 2,
      ringRadius: 34 + (index % 3) * 26,
    }));

    const sparks: Spark[] = [];
    let pointerX = width * 0.58;
    let pointerY = height * 0.38;
    let hasPointer = false;

    const onPointerMove = (e: MouseEvent) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
      hasPointer = true;
    };
    window.addEventListener('mousemove', onPointerMove, { passive: true });

    let frameId = 0;

    const drawDroneShip = (d: Drone, scale = 1) => {
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.rotate(d.angle);
      ctx.scale(scale, scale);

      // Exhaust glow
      ctx.fillStyle = d.color;
      ctx.globalAlpha = 0.88;
      ctx.beginPath();
      ctx.moveTo(-8, -2.2);
      ctx.lineTo(-14 - Math.random() * 4, 0);
      ctx.lineTo(-8, 2.2);
      ctx.closePath();
      ctx.fill();

      // Sleek ship chassis matching video
      ctx.globalAlpha = 1;
      ctx.fillStyle = d.color;
      ctx.beginPath();
      ctx.moveTo(8.5, 0);
      ctx.lineTo(-6.5, -5);
      ctx.lineTo(-3.5, 0);
      ctx.lineTo(-6.5, 5);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#050505';
      ctx.beginPath();
      ctx.arc(1.5, 0, 1.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const render = (now: number) => {
      const phase = bootPhaseRef.current;
      const targets = targetsRef.current;
      const fallbackRect = activeRectRef.current;
      ctx.clearRect(0, 0, width, height);

      if (phase === 'booting') {
        // Center terminal blueprint cube + 3D orbital drone vortex matching 00:00 of video
        const cx = width / 2;
        const cy = height / 2 - 20;

        // Glowing cyan horizon beam near bottom
        const beamY = height * 0.84;
        const beamGrad = ctx.createLinearGradient(0, beamY - 22, 0, beamY + 22);
        beamGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
        beamGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.72)');
        beamGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = beamGrad;
        ctx.fillRect(0, beamY - 22, width, 44);

        ctx.fillStyle = '#7DD3FC';
        ctx.fillRect(0, beamY - 1.5, width, 3);

        // Center terminal chip
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.8)';
        ctx.fillStyle = 'rgba(11, 11, 13, 0.92)';
        ctx.lineWidth = 1.5;
        ctx.fillRect(cx - 18, cy - 18, 36, 36);
        ctx.strokeRect(cx - 18, cy - 18, 36, 36);

        ctx.fillStyle = '#38BDF8';
        ctx.font = '600 11px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('</>', cx, cy + 1);
      }

      drones.forEach((d, idx) => {
        const t = now * 0.002 + d.orbitOffset;
        let tx: number;
        let ty: number;
        let targetForBeam: TargetPoint | null = null;

        if (phase === 'booting') {
          const cx = width / 2;
          const cy = height / 2 - 20;
          const orbitSpeed = 2.6 + (idx % 3) * 0.6;
          tx = cx + Math.cos(t * orbitSpeed) * (d.ringRadius * 1.45);
          ty = cy + Math.sin(t * orbitSpeed) * (d.ringRadius * 0.82);
        } else if (targets.length > 0) {
          const target = pickDroneTarget(targets, idx);
          if (target) {
            targetForBeam = target;
            const cornerAngle = t * 2.4;
            tx =
              target.left +
              target.width * 0.5 +
              Math.cos(cornerAngle) * Math.min(target.width * 0.48, 120);
            ty =
              target.top +
              target.height * 0.5 +
              Math.sin(cornerAngle) * Math.min(target.height * 0.48, 60);
          } else {
            tx = width * 0.5;
            ty = height * 0.4;
          }
        } else if (fallbackRect) {
          tx =
            fallbackRect.left +
            fallbackRect.width / 2 +
            Math.cos(t * 2) * (fallbackRect.width * 0.35);
          ty =
            fallbackRect.top +
            fallbackRect.height / 2 +
            Math.sin(t * 2) * Math.min(fallbackRect.height * 0.3, 120);
        } else if (hasPointer && idx < 5) {
          tx = pointerX + Math.cos(t * 1.2) * (75 + idx * 24);
          ty = pointerY + Math.sin(t * 1.2) * (54 + idx * 18);
        } else {
          tx = width * (0.14 + 0.72 * ((Math.sin(t * 0.42 + idx * 0.9) + 1) / 2));
          ty = height * (0.14 + 0.72 * ((Math.cos(t * 0.36 + idx * 1.4) + 1) / 2));
        }

        const dx = tx - d.x;
        const dy = ty - d.y;
        const accel = targets.length > 0 || phase === 'booting' ? 0.085 : 0.032;
        const damping = targets.length > 0 ? 0.82 : 0.89;
        d.vx = d.vx * damping + dx * accel;
        d.vy = d.vy * damping + dy * accel;

        const speed = Math.hypot(d.vx, d.vy);
        const maxSpeed = phase === 'booting' ? 14 : targets.length > 0 ? 22 : 7.5;
        if (speed > maxSpeed) {
          d.vx = (d.vx / speed) * maxSpeed;
          d.vy = (d.vy / speed) * maxSpeed;
        }

        d.x += d.vx;
        d.y += d.vy;
        d.angle = Math.atan2(d.vy, d.vx);

        d.trail.push({ x: d.x, y: d.y });
        if (d.trail.length > (targets.length > 0 ? 12 : 8)) {
          d.trail.shift();
        }

        // Draw flight trail
        if (d.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(d.trail[0].x, d.trail[0].y);
          for (let i = 1; i < d.trail.length; i++) {
            ctx.lineTo(d.trail[i].x, d.trail[i].y);
          }
          ctx.strokeStyle = d.color;
          ctx.globalAlpha = targets.length > 0 ? 0.5 : 0.22;
          ctx.lineWidth = targets.length > 0 ? 1.8 : 1.3;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }

        // Draw subtle laser weld beam when snapping near active wireframe box
        if (targetForBeam && Math.hypot(dx, dy) < 110 && idx % 2 === 0) {
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(
            targetForBeam.left + targetForBeam.width * 0.5,
            targetForBeam.top + targetForBeam.height * 0.5
          );
          ctx.strokeStyle = idx % 4 === 0 ? 'rgba(242, 183, 5, 0.35)' : 'rgba(56, 189, 248, 0.35)';
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        // Emit weld sparks near targets
        if ((phase === 'booting' || targetForBeam) && Math.random() < 0.28 && sparks.length < 70) {
          sparks.push({
            x: d.x,
            y: d.y,
            vx: (Math.random() - 0.5) * 3.8,
            vy: (Math.random() - 0.5) * 3.8,
            life: 1,
            color: d.color,
          });
        }

        const scale = phase === 'booting' ? 0.9 + ((idx % 3) * 0.14) : 0.96;
        drawDroneShip(d, scale);
      });

      // Render weld sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.life -= 0.065;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.fillStyle = s.color;
        ctx.globalAlpha = s.life;
        ctx.fillRect(s.x, s.y, 2, 2);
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
  }, [buildKey, instant]);

  return (
    <>
      {!instant && bootPhase === 'booting' && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[60] bg-[#050505]"
        />
      )}
      <canvas
        ref={canvasRef}
        data-testid="builder-drones-canvas"
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 ${
          !instant && bootPhase === 'booting' ? 'z-[70]' : 'z-40'
        }`}
      />
    </>
  );
}
