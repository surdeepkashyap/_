import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { TECH_CATEGORIES } from '../data/portfolioData';
import { computeHorizontalScrubOffset } from '../utils/scroll3dMath';
import { BlueprintNode } from './BlueprintNode';

interface TechStackSectionProps {
  selectedTech: string | null;
  onSelectTech: (tech: string | null) => void;
}

export function TechStackSection({ selectedTech, onSelectTech }: TechStackSectionProps) {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0.5);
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
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      setScrollProgress(1 - (rect.top + rect.height / 2) / vh);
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

  const activeItem = TECH_CATEGORIES.flatMap((c) => c.items).find(
    (item) => item.name === selectedTech
  );

  const totalChips = TECH_CATEGORIES.reduce((sum, cat) => sum + cat.items.length, 0);
  const totalNodes = 2 + TECH_CATEGORIES.length + totalChips;
  let runningOrder = 2;

  return (
    <section
      id="stack"
      ref={sectionRef}
      className="mx-auto max-w-[1200px] overflow-x-clip px-6 py-20"
    >
      <div className="mb-8">
        <BlueprintNode tag="h2" order={0} waveTotal={totalNodes}>
          <h2 className="font-[family-name:var(--font-display)] text-5xl font-extrabold tracking-tight text-zinc-100 sm:text-6xl">
            WHAT I BUILD WITH
          </h2>
        </BlueprintNode>
        <BlueprintNode tag="p" order={1} waveTotal={totalNodes} className="mt-2">
          <p className="text-sm text-zinc-400">
            Select any tool below to inspect where I use it and filter matching projects.
          </p>
        </BlueprintNode>
      </div>

      <div className="divide-y divide-zinc-800 border-y border-zinc-800">
        {TECH_CATEGORIES.map((category, rowIdx) => {
          const dir: 1 | -1 = rowIdx % 2 === 0 ? 1 : -1;
          const shiftX = reducedMotion
            ? 0
            : computeHorizontalScrubOffset(scrollProgress, dir, 36);
          const labelOrder = runningOrder++;

          return (
            <div
              key={category.label}
              className="grid grid-cols-1 gap-4 py-5 md:grid-cols-12 md:items-center"
            >
              <div className="md:col-span-3">
                <BlueprintNode tag="span" order={labelOrder} waveTotal={totalNodes}>
                  <span className="font-mono text-xs font-medium text-zinc-400">
                    {category.label}
                  </span>
                </BlueprintNode>
              </div>
              <div
                style={{
                  transform: reducedMotion
                    ? undefined
                    : `perspective(900px) translate3d(${shiftX}px, 0, 0)`,
                }}
                className="flex flex-wrap gap-2.5 transition-transform duration-100 md:col-span-9"
              >
                {category.items.map((item) => {
                  const isSelected = selectedTech === item.name;
                  const chipOrder = runningOrder++;
                  return (
                    <BlueprintNode
                      key={item.name}
                      tag="span"
                      order={chipOrder}
                      waveTotal={totalNodes}
                      flashYellow
                    >
                      <button
                        type="button"
                        onClick={() => onSelectTech(isSelected ? null : item.name)}
                        aria-pressed={isSelected}
                        className={`shrink-0 whitespace-nowrap border px-4 py-2 font-[family-name:var(--font-display)] text-lg font-bold tracking-wider transition-colors ${
                          isSelected
                            ? 'border-[#F2B705] bg-[#F2B705] text-black'
                            : 'border-zinc-800 bg-[#0B0B0D] text-zinc-200 hover:border-zinc-600 hover:text-white'
                        }`}
                      >
                        {item.name.toUpperCase()}
                      </button>
                    </BlueprintNode>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {activeItem && (
        <div className="mt-6 flex flex-col justify-between gap-4 border border-zinc-800 bg-[#0B0B0D] p-5 sm:flex-row sm:items-center">
          <div>
            <p className="font-mono text-xs text-[#F2B705]">
              {activeItem.name} · {activeItem.years} production experience
            </p>
            <p className="mt-1 text-sm text-zinc-200">{activeItem.role}</p>
          </div>
          <a
            href="#projects"
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap bg-[#F2B705] px-4 py-2 text-xs font-bold uppercase tracking-wider text-black transition-colors hover:bg-[#facc15]"
          >
            View Matching Projects
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      )}
    </section>
  );
}
