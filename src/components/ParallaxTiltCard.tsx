import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useBlueprintBuild } from '../context/BlueprintBuildContext';
import { computeParallaxTransform } from '../utils/scroll3dMath';

interface ParallaxTiltCardProps {
  depth?: number;
  className?: string;
  children: ReactNode;
}

export function ParallaxTiltCard({
  depth = 0.5,
  className = '',
  children,
}: ParallaxTiltCardProps) {
  const { performanceTier, isTouch } = useBlueprintBuild();
  const disable3D = performanceTier === 'lite' || isTouch;
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [scrollStyle, setScrollStyle] = useState({ translateY: 0, rotateX: 0, scale: 1 });
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, active: false });

  useEffect(() => {
    if (disable3D) return;

    const update = () => {
      const el = cardRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const center = rect.top + rect.height / 2;
      const progress = 1 - center / vh;
      setScrollStyle(computeParallaxTransform(progress, depth, 5));
    };

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        update();
      });
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', update);
    };
  }, [depth, disable3D]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (disable3D) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Math.round(-py * 8 * 100) / 100,
      ry: Math.round(px * 8 * 100) / 100,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    if (disable3D) return;
    setTilt({ rx: 0, ry: 0, active: false });
  };

  const combinedTransform = disable3D
    ? undefined
    : `perspective(1000px) translate3d(0, ${scrollStyle.translateY}px, 0) rotateX(${
        tilt.active ? tilt.rx : scrollStyle.rotateX
      }deg) rotateY(${tilt.active ? tilt.ry : 0}deg) scale(${
        tilt.active ? 1.012 : scrollStyle.scale
      })`;

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        disable3D
          ? undefined
          : { transform: combinedTransform, willChange: 'transform' }
      }
      className={disable3D ? className : `transition-transform duration-200 ease-out ${className}`}
    >
      {children}
    </div>
  );
}
