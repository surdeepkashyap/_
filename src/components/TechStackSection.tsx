import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useBlueprintBuild } from '../context/BlueprintBuildContext';
import { TECH_CATEGORIES } from '../data/portfolioData';
import { computeHorizontalScrubOffset } from '../utils/scroll3dMath';
import { BlueprintNode } from './BlueprintNode';
import { SkillProficiencyMatrix } from './SkillProficiencyMatrix';
import { SyntaxText } from './SyntaxText';

interface TechStackSectionProps {
  selectedTech: string | null;
  onSelectTech: (tech: string | null) => void;
}

const CATEGORY_LABEL_COLORS = ['text-[#C678DD]', 'text-[#E5C07B]', 'text-[#56B6C2]', 'text-[#98C379]'];

export function TechStackSection({ selectedTech, onSelectTech }: TechStackSectionProps) {
  const { performanceTier } = useBlueprintBuild();
  const disableScrollTransform = performanceTier === 'lite';
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0.5);

  useEffect(() => {
    if (disableScrollTransform) return;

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
  }, [disableScrollTransform]);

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
      className="mx-auto max-w-[1200px] overflow-x-clip px-4 py-16 sm:px-6 md:py-20"
    >
      <div className="mb-8">
        <BlueprintNode tag="h2" order={0} waveTotal={totalNodes}>
          <div>
            <p className="font-mono text-xs">
              <span className="text-[#C678DD]">$</span>{' '}
              <span className="text-[#61AFEF]">./inspect_stack.sh</span>
            </p>
            <h2 className="mt-2 font-mono text-3xl font-extrabold tracking-tight text-[#E6EDF3] sm:text-4xl">
              WHAT I BUILD WITH
            </h2>
          </div>
        </BlueprintNode>
        <BlueprintNode tag="p" order={1} waveTotal={totalNodes} className="mt-2">
          <p className="font-mono text-xs text-[#B8C3D1] sm:text-sm">
            <SyntaxText text="Tap or click any tool below to inspect where I use it and filter matching projects." />
          </p>
        </BlueprintNode>
      </div>

      <div className="divide-y divide-[#263040] border-y border-[#263040]">
        {TECH_CATEGORIES.map((category, rowIdx) => {
          const dir: 1 | -1 = rowIdx % 2 === 0 ? 1 : -1;
          const shiftX = disableScrollTransform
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
                  <span
                    className={`font-mono text-xs font-semibold ${
                      CATEGORY_LABEL_COLORS[rowIdx % CATEGORY_LABEL_COLORS.length]
                    }`}
                  >
                    {category.label}
                  </span>
                </BlueprintNode>
              </div>
              <div
                style={{
                  transform: disableScrollTransform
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
                        className={`min-h-[42px] touch-manipulation shrink-0 whitespace-nowrap border px-3.5 py-2 font-mono text-xs font-bold tracking-wider transition-colors sm:text-sm ${
                          isSelected
                            ? 'border-[#61AFEF] bg-[#61AFEF] text-[#0D1117]'
                            : 'border-[#263040] bg-[#11161F] text-[#E5C07B] hover:border-[#61AFEF] hover:text-[#61AFEF]'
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
        <div className="mt-6 flex flex-col justify-between gap-4 border border-[#263040] bg-[#11161F] p-5 sm:flex-row sm:items-center">
          <div>
            <p className="font-mono text-xs">
              <span className="font-semibold text-[#E5C07B]">{activeItem.name}</span>
              <span className="text-[#8B949E]"> · </span>
              <span className="text-[#D19A66]">{activeItem.years}</span>{' '}
              <span className="text-[#9CA3AF]">production experience</span>
            </p>
            <p className="mt-1 font-mono text-xs text-[#E6EDF3] sm:text-sm">
              <SyntaxText text={activeItem.role} />
            </p>
          </div>
          <a
            href="#projects"
            className="inline-flex min-h-[44px] touch-manipulation shrink-0 items-center justify-center gap-1.5 whitespace-nowrap bg-[#61AFEF] px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-[#0D1117] transition-colors hover:bg-[#79C0FF]"
          >
            View Matching Projects
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      )}

      <BlueprintNode tag="figure" order={totalNodes} waveTotal={totalNodes + 1} typeText={false}>
        <SkillProficiencyMatrix selectedTech={selectedTech} onSelectTech={onSelectTech} />
      </BlueprintNode>
    </section>
  );
}
