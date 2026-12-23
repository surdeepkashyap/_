import { useEffect, useRef, useState } from 'react';
import { useBlueprintBuild } from '../context/BlueprintBuildContext';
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

const TOP_COLORS = ['text-[#61AFEF]', 'text-[#C678DD]', 'text-[#98C379]', 'text-[#E5C07B]'];
const BOTTOM_COLORS = ['text-[#E5C07B]', 'text-[#56B6C2]', 'text-[#98C379]', 'text-[#D19A66]'];

export function Scroll3DRibbon() {
  const { performanceTier } = useBlueprintBuild();
  const disableScrollTransform = performanceTier === 'lite';
  const ref = useRef<HTMLDivElement | null>(null);
  const [offsets, setOffsets] = useState({ top: 0, bottom: 0 });

  useEffect(() => {
    if (disableScrollTransform) return;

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
  }, [disableScrollTransform]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="relative overflow-hidden border-y border-[#263040] bg-[#11161F] py-5 sm:py-6"
    >
      <div
        style={{
          transform: disableScrollTransform
            ? undefined
            : `perspective(900px) rotateX(10deg) translate3d(${offsets.top}px, 0, 0)`,
        }}
        className="flex whitespace-nowrap transition-transform duration-75"
      >
        {[...TOP_ITEMS, ...TOP_ITEMS].map((item, idx) => (
          <span
            key={`${item}-${idx}`}
            className={`mx-4 font-mono text-lg font-bold tracking-wider sm:mx-5 sm:text-2xl ${
              TOP_COLORS[idx % TOP_COLORS.length]
            }`}
          >
            {item.toUpperCase()} <span className="ml-4 text-[#56B6C2] sm:ml-5">::</span>
          </span>
        ))}
      </div>

      <div
        style={{
          transform: disableScrollTransform
            ? undefined
            : `perspective(900px) rotateX(-8deg) translate3d(${offsets.bottom}px, 0, 0)`,
        }}
        className="mt-2 flex whitespace-nowrap transition-transform duration-75"
      >
        {[...BOTTOM_ITEMS, ...BOTTOM_ITEMS].map((item, idx) => (
          <span
            key={`${item}-${idx}`}
            className={`mx-4 font-mono text-[11px] uppercase tracking-[0.2em] sm:mx-5 sm:text-xs ${
              BOTTOM_COLORS[idx % BOTTOM_COLORS.length]
            }`}
          >
            {item} <span className="ml-4 text-[#8B949E] sm:ml-5">|</span>
          </span>
        ))}
      </div>
    </div>
  );
}
