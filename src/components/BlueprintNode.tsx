import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { useBlueprintBuild } from '../context/BlueprintBuildContext';
import { computeStaggerDelay } from '../utils/blueprintSequencer';

type NodePhase = 'wireframe' | 'welding' | 'built';

interface BlueprintNodeProps {
  tag: string;
  order?: number;
  waveTotal?: number;
  waitForBoot?: boolean;
  shape?: 'rect' | 'circle';
  flashYellow?: boolean;
  className?: string;
  children: ReactNode;
}

export function BlueprintNode({
  tag,
  order = 0,
  waveTotal = 10,
  waitForBoot = false,
  shape = 'rect',
  flashYellow = false,
  className = '',
  children,
}: BlueprintNodeProps) {
  const { buildKey, instant, bootPhase, registerTarget, unregisterTarget } = useBlueprintBuild();
  const nodeId = useId();
  const ref = useRef<HTMLDivElement | null>(null);
  const [phase, setPhase] = useState<NodePhase>(instant ? 'built' : 'wireframe');
  const [yellowPulse, setYellowPulse] = useState(false);

  useEffect(() => {
    if (instant) {
      setPhase('built');
      setYellowPulse(false);
      unregisterTarget(nodeId);
      return;
    }

    setPhase('wireframe');
    setYellowPulse(false);
    const el = ref.current;
    if (!el) return;

    if (waitForBoot && bootPhase === 'booting') {
      return;
    }

    let triggered = false;
    let startTimer: number | undefined;
    let finishTimer: number | undefined;
    let flashTimer: number | undefined;

    const triggerWeld = () => {
      if (triggered) return;
      triggered = true;
      const delay = computeStaggerDelay(order, waveTotal, 760);

      startTimer = window.setTimeout(() => {
        const rect = el.getBoundingClientRect();
        registerTarget({
          id: nodeId,
          left: rect.left,
          top: rect.top,
          width: rect.width,
          height: rect.height,
        });
        setPhase('welding');

        finishTimer = window.setTimeout(() => {
          unregisterTarget(nodeId);
          setPhase('built');
          if (flashYellow) {
            setYellowPulse(true);
            flashTimer = window.setTimeout(() => setYellowPulse(false), 260);
          }
        }, 280);
      }, delay);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            triggerWeld();
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.04, rootMargin: '60px 0px' }
    );

    observer.observe(el);

    // Immediate check in case already in viewport on boot completion or direct hash scroll
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight + 60 && rect.bottom > -60) {
      triggerWeld();
      observer.disconnect();
    }

    return () => {
      observer.disconnect();
      unregisterTarget(nodeId);
      if (startTimer) window.clearTimeout(startTimer);
      if (finishTimer) window.clearTimeout(finishTimer);
      if (flashTimer) window.clearTimeout(flashTimer);
    };
  }, [
    buildKey,
    instant,
    waitForBoot,
    bootPhase,
    order,
    waveTotal,
    flashYellow,
    nodeId,
    registerTarget,
    unregisterTarget,
  ]);

  const showWireframe = phase !== 'built';
  const isCircle = shape === 'circle';

  return (
    <div ref={ref} className={`relative ${className}`}>
      {/* Wireframe Blueprint Overlay */}
      {showWireframe && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-[2px] z-20 transition-all duration-200 ${
            isCircle ? 'rounded-full' : ''
          } ${
            phase === 'welding'
              ? 'border border-[#38BDF8] bg-[#38BDF8]/[0.11] shadow-[0_0_14px_rgba(56,189,248,0.28)]'
              : 'border border-[#38BDF8]/65 bg-[#38BDF8]/[0.035]'
          }`}
        >
          {/* HTML Tag Label Pill matching video */}
          <span
            className={`absolute left-0 top-0 -translate-y-full px-1 py-[1px] font-mono text-[9px] font-semibold leading-none tracking-tight ${
              phase === 'welding'
                ? 'bg-[#F2B705] text-black'
                : 'bg-[#38BDF8] text-[#050505]'
            }`}
          >
            {tag}
          </span>

          {/* Crisp Corner Handles */}
          {!isCircle && (
            <>
              <span className="absolute -left-[2px] -top-[2px] h-1.5 w-1.5 bg-[#38BDF8]" />
              <span className="absolute -right-[2px] -top-[2px] h-1.5 w-1.5 bg-[#38BDF8]" />
              <span className="absolute -bottom-[2px] -left-[2px] h-1.5 w-1.5 bg-[#38BDF8]" />
              <span className="absolute -bottom-[2px] -right-[2px] h-1.5 w-1.5 bg-[#38BDF8]" />
            </>
          )}

          {/* Laser weld sweep on active construction */}
          {phase === 'welding' && (
            <div className="blueprint-scanline absolute inset-x-0 top-0 h-[2px] bg-[#F2B705] shadow-[0_0_10px_#F2B705]" />
          )}
        </div>
      )}

      {/* Brief Yellow Construction Flash (like tech stack badges at 00:21 in video) */}
      {yellowPulse && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-20 border border-[#F2B705] bg-[#F2B705]/25 ${
            isCircle ? 'rounded-full' : ''
          }`}
        />
      )}

      <div
        className={`h-full w-full transition-all duration-300 ${
          phase === 'wireframe'
            ? 'opacity-0 translate-y-1'
            : phase === 'welding'
              ? 'opacity-85 translate-y-0'
              : 'opacity-100 translate-y-0'
        }`}
      >
        {children}
      </div>
    </div>
  );
}
