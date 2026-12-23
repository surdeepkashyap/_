import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { BlueprintTargetRect } from './BuilderDronesOverlay';

interface BlueprintBlockProps {
  label: string;
  buildKey: number;
  instant?: boolean;
  className?: string;
  onConstructRect?: (rect: BlueprintTargetRect | null) => void;
  children: ReactNode;
}

export function BlueprintBlock({
  label,
  buildKey,
  instant = false,
  className = '',
  onConstructRect,
  children,
}: BlueprintBlockProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [phase, setPhase] = useState<'idle' | 'wireframe' | 'built'>(
    instant ? 'built' : 'idle'
  );
  const [dimensions, setDimensions] = useState('AUTO');

  useEffect(() => {
    if (instant) {
      setPhase('built');
      return;
    }

    setPhase('idle');
    const el = containerRef.current;
    if (!el) return;

    let timer: number | undefined;
    let clearRectTimer: number | undefined;

    const triggerBuild = () => {
      const rect = el.getBoundingClientRect();
      setDimensions(`${Math.round(rect.width)}×${Math.round(rect.height)}`);
      setPhase('wireframe');
      onConstructRect?.({
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
      });

      timer = window.setTimeout(() => {
        setPhase('built');
      }, 420);

      clearRectTimer = window.setTimeout(() => {
        onConstructRect?.(null);
      }, 650);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            triggerBuild();
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      if (timer) window.clearTimeout(timer);
      if (clearRectTimer) window.clearTimeout(clearRectTimer);
    };
  }, [buildKey, instant, onConstructRect]);

  const showWireframe = phase === 'wireframe';

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {showWireframe && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-2 z-20 border border-[#38BDF8]/70 bg-[#38BDF8]/[0.03] transition-opacity duration-200"
        >
          <span className="absolute -top-5 left-0 bg-[#050505] px-1.5 font-mono text-[11px] text-[#38BDF8]">
            {label} · {dimensions}
          </span>
          <span className="absolute -left-1 -top-1 h-2 w-2 bg-[#38BDF8]" />
          <span className="absolute -right-1 -top-1 h-2 w-2 bg-[#38BDF8]" />
          <span className="absolute -bottom-1 -left-1 h-2 w-2 bg-[#38BDF8]" />
          <span className="absolute -bottom-1 -right-1 h-2 w-2 bg-[#38BDF8]" />
          <div className="blueprint-scanline absolute inset-x-0 top-0 h-1 bg-[#38BDF8]/70" />
        </div>
      )}
      <div
        className={`transition-all duration-300 ${
          phase === 'idle'
            ? 'opacity-90'
            : phase === 'wireframe'
              ? 'opacity-65'
              : 'opacity-100'
        }`}
      >
        {children}
      </div>
    </div>
  );
}
