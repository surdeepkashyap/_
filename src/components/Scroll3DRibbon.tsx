import { useEffect, useRef, useState } from 'react';
import { computeHorizontalScrubOffset } from '../utils/scroll3dMath';

const TOP_ITEMS = [
  'Deep Learning',
  'Transformer Inference',
  'Computer Vision',
  'Production MLOps',
  'RAG Systems',
  'FastAPI Microservices',
];

const BOTTOM_ITEMS = [
  'PyTorch',
  'TensorFlow',
  'ONNX Runtime',
  'Drift Monitoring',
  'LangChain',
  'Docker & AWS',
];

export function Scroll3DRibbon() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [offsets, setOffsets] = useState({ top: 0, bottom: 0 });
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    const update = () => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const progress = 1 - (rect.top + rect.height / 2) / vh;
      setOffsets({
        top: computeHorizontalScrubOffset(progress, -1, 140),
        bottom: computeHorizontalScrubOffset(progress, 1, 140),
      });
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
  }, [reducedMotion]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="relative overflow-hidden border-y border-zinc-800/80 bg-[#070709] py-6"
    >
      <div
        style={{
          transform: reducedMotion
            ? undefined
            : `perspective(900px) rotateX(10deg) translate3d(${offsets.top}px, 0, 0)`,
        }}
        className="flex whitespace-nowrap transition-transform duration-75"
      >
        {[...TOP_ITEMS, ...TOP_ITEMS].map((item, idx) => (
          <span
            key={`${item}-${idx}`}
            className="mx-5 font-[family-name:var(--font-display)] text-2xl font-bold tracking-wider text-zinc-500 sm:text-3xl"
          >
            {item.toUpperCase()} <span className="ml-5 text-[#F2B705]">·</span>
          </span>
        ))}
      </div>

      <div
        style={{
          transform: reducedMotion
            ? undefined
            : `perspective(900px) rotateX(-8deg) translate3d(${offsets.bottom}px, 0, 0)`,
        }}
        className="mt-2 flex whitespace-nowrap transition-transform duration-75"
      >
        {[...BOTTOM_ITEMS, ...BOTTOM_ITEMS].map((item, idx) => (
          <span
            key={`${item}-${idx}`}
            className="mx-5 font-mono text-xs uppercase tracking-[0.2em] text-zinc-400"
          >
            {item} <span className="ml-5 text-[#38BDF8]">/</span>
          </span>
        ))}
      </div>
    </div>
  );
}
