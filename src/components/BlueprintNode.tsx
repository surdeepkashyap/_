import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { useBlueprintBuild } from '../context/BlueprintBuildContext';
import { computeStaggerDelay } from '../utils/blueprintSequencer';

type NodePhase = 'idle' | 'drawing' | 'revealing' | 'built';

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
  const [phase, setPhase] = useState<NodePhase>(instant ? 'built' : 'idle');
  const [yellowPulse, setYellowPulse] = useState(false);

  const bootReady = !waitForBoot || bootPhase !== 'booting';
  const drawnBuildKeyRef = useRef<number>(instant ? buildKey : 0);

  useEffect(() => {
    if (instant) {
      drawnBuildKeyRef.current = buildKey;
      setPhase('built');
      setYellowPulse(false);
      unregisterTarget(nodeId);
      return;
    }

    if (drawnBuildKeyRef.current === buildKey) {
      return;
    }

    setPhase('idle');
    setYellowPulse(false);
    const el = ref.current;
    if (!el) return;

    if (!bootReady) {
      return;
    }

    let triggered = false;
    let startTimer: number | undefined;
    let revealTimer: number | undefined;
    let finishTimer: number | undefined;
    let flashTimer: number | undefined;

    const triggerDraw = () => {
      if (triggered) return;
      triggered = true;
      const delay = computeStaggerDelay(order, waveTotal, 460);

      startTimer = window.setTimeout(() => {
        drawnBuildKeyRef.current = buildKey;
        const rect = el.getBoundingClientRect();
        registerTarget({
          id: nodeId,
          left: rect.left,
          top: rect.top,
          width: rect.width,
          height: rect.height,
        });
        // Step 1: Drag-draw the cyan rectangle from top-left to bottom-right
        setPhase('drawing');

        // Step 2: Reveal real content while cyan wireframe dissolves away
        revealTimer = window.setTimeout(() => {
          setPhase('revealing');
          if (flashYellow) {
            setYellowPulse(true);
            flashTimer = window.setTimeout(() => setYellowPulse(false), 220);
          }

          // Step 3: Unmount wireframe completely so no static blue boxes ever remain
          finishTimer = window.setTimeout(() => {
            unregisterTarget(nodeId);
            setPhase('built');
          }, 240);
        }, 280);
      }, delay);
    };

    const checkVisible = () => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight + 40 && rect.bottom > -40) {
        triggerDraw();
        return true;
      }
      return false;
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            triggerDraw();
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.02, rootMargin: '40px 0px' }
    );

    observer.observe(el);

    if (checkVisible()) {
      observer.disconnect();
    }

    const onScroll = () => {
      if (!triggered && checkVisible()) {
        observer.disconnect();
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      unregisterTarget(nodeId);
      if (startTimer) window.clearTimeout(startTimer);
      if (revealTimer) window.clearTimeout(revealTimer);
      if (finishTimer) window.clearTimeout(finishTimer);
      if (flashTimer) window.clearTimeout(flashTimer);
    };
  }, [
    buildKey,
    instant,
    bootReady,
    order,
    waveTotal,
    flashYellow,
    nodeId,
    registerTarget,
    unregisterTarget,
  ]);

  const showWireframe = phase === 'drawing' || phase === 'revealing';
  const isCircle = shape === 'circle';

  return (
    <div ref={ref} className={`relative ${className}`}>
      {/* Corner-to-corner Paint/Figma-style rectangle draw overlay */}
      {showWireframe && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -left-[2px] -top-[2px] z-20 ${
            isCircle ? 'rounded-full' : ''
          } ${
            phase === 'drawing'
              ? 'blueprint-drag-rect border border-[#22D3EE] bg-[#22D3EE]/[0.07] shadow-[0_0_16px_rgba(34,211,238,0.22)]'
              : 'h-[calc(100%+4px)] w-[calc(100%+4px)] border border-[#22D3EE]/50 bg-transparent opacity-0 transition-opacity duration-200'
          }`}
        >
          {/* Top-left HTML Tag Tab */}
          <span
            className={`absolute left-0 top-0 -translate-y-full px-1 py-[1px] font-mono text-[9px] font-semibold leading-none tracking-tight ${
              phase === 'drawing'
                ? 'bg-[#22D3EE] text-[#040806]'
                : 'bg-[#4ADE80] text-[#040806]'
            }`}
          >
            &lt;{tag}&gt;
          </span>

          {/* Corner Handles + Moving Bottom-Right Drag Cursor Dot */}
          {!isCircle && (
            <>
              <span className="absolute -left-[2px] -top-[2px] h-1.5 w-1.5 bg-[#22D3EE]" />
              <span className="absolute -right-[2px] -top-[2px] h-1.5 w-1.5 bg-[#22D3EE]" />
              <span className="absolute -bottom-[2px] -left-[2px] h-1.5 w-1.5 bg-[#22D3EE]" />
              <span className="absolute -bottom-[3px] -right-[3px] h-2.5 w-2.5 border border-[#040806] bg-[#FACC15] shadow-[0_0_8px_#FACC15]" />
            </>
          )}
        </div>
      )}

      {/* Brief Terminal Phosphor Construction Flash */}
      {yellowPulse && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-20 border border-[#4ADE80] bg-[#4ADE80]/20 ${
            isCircle ? 'rounded-full' : ''
          }`}
        />
      )}

      <div
        className={`h-full w-full transition-opacity duration-200 ${
          phase === 'idle' || phase === 'drawing' ? 'opacity-0' : 'opacity-100'
        }`}
      >
        {children}
      </div>
    </div>
  );
}
