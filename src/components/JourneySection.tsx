import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useBlueprintBuild } from '../context/BlueprintBuildContext';
import { TIMELINE_MILESTONES } from '../data/portfolioData';
import { computeCardHingeTransform } from '../utils/scroll3dMath';
import { BlueprintNode } from './BlueprintNode';
import { SyntaxText } from './SyntaxText';

function HingeTimelineRow({
  year,
  title,
  description,
  detail,
  isExpanded,
  disable3D,
  onToggle,
}: {
  year: string;
  title: string;
  description: string;
  detail: string;
  isExpanded: boolean;
  disable3D: boolean;
  onToggle: () => void;
}) {
  const rowRef = useRef<HTMLDivElement | null>(null);
  const [hinge, setHinge] = useState({ rotateX: 0, translateZ: 0, opacity: 1 });

  useEffect(() => {
    if (disable3D) return;

    const update = () => {
      const el = rowRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const progress = 1 - (rect.top + rect.height / 2) / vh;
      setHinge(computeCardHingeTransform(progress));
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
  }, [disable3D]);

  return (
    <div
      ref={rowRef}
      style={
        disable3D
          ? undefined
          : {
              transform: `perspective(900px) rotateX(${hinge.rotateX}deg) translateZ(${hinge.translateZ}px)`,
              opacity: hinge.opacity,
            }
      }
      className="py-4 transition-transform duration-100"
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isExpanded}
        className="flex min-h-[48px] w-full touch-manipulation items-center justify-between gap-4 text-left transition-colors hover:text-[#61AFEF]"
      >
        <div className="flex items-baseline gap-4 sm:gap-6">
          <span className="font-mono text-xl font-extrabold tabular-nums text-[#D19A66] sm:text-2xl">
            <span className="text-[#8B949E]">[</span>
            {year}
            <span className="text-[#8B949E]">]</span>
          </span>
          <div>
            <p className="font-mono text-sm font-bold text-[#E6EDF3]">{title}</p>
            <p className="mt-0.5 font-mono text-xs text-[#9CA3AF]">
              <SyntaxText text={description} />
            </p>
          </div>
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#8B949E] transition-transform duration-200 ${
            isExpanded ? 'rotate-180 text-[#61AFEF]' : ''
          }`}
        />
      </button>
      {isExpanded && (
        <div className="mt-3 border-l-2 border-[#61AFEF] pl-4 pr-2 font-mono text-xs leading-relaxed text-[#D1D9E4] sm:ml-[5.25rem]">
          <SyntaxText text={detail} />
        </div>
      )}
    </div>
  );
}

export function JourneySection() {
  const { performanceTier, isTouch } = useBlueprintBuild();
  const disable3D = performanceTier === 'lite' || isTouch;
  const [activeYear, setActiveYear] = useState<string>('2026');

  return (
    <section id="journey" className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 md:py-20">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:sticky lg:top-24 lg:col-span-5 lg:self-start">
          <BlueprintNode tag="h2" order={0} waveTotal={10}>
            <div>
              <p className="font-mono text-xs">
                <span className="text-[#C678DD]">$</span>{' '}
                <span className="text-[#61AFEF]">cat</span>{' '}
                <span className="text-[#98C379]">./journey.log</span>{' '}
                <span className="ml-2 hidden text-[11px] text-[#8B949E] sm:inline">
                  -rw-r--r-- surdeep ml
                </span>
              </p>
              <h2 className="mt-2 font-mono text-3xl font-extrabold tracking-tight text-[#E6EDF3] sm:text-4xl">
                HOW I GOT HERE
              </h2>
            </div>
          </BlueprintNode>

          <div className="mt-5 space-y-4 font-mono text-xs leading-relaxed text-[#D1D9E4] sm:text-sm">
            <BlueprintNode tag="p" order={1} waveTotal={10}>
              <p>
                <SyntaxText text="I'm an AI/ML Engineer focused on turning deep learning research into dependable production systems. Whether it's fine-tuning transformer encoders or shipping containerized FastAPI microservices, I care about every link from raw data to live user impact." />
              </p>
            </BlueprintNode>
            <BlueprintNode tag="p" order={2} waveTotal={10}>
              <p>
                <SyntaxText text="Beyond client deployments, I contribute to open-source ML tooling, publish technical deep dives, and stress-test new architectures so models stay fast and interpretable under real traffic." />
              </p>
            </BlueprintNode>
          </div>

          <BlueprintNode tag="blockquote" order={3} waveTotal={10} flashYellow className="mt-8">
            <blockquote className="border border-[#263040] bg-[#11161F] p-5 font-mono text-sm font-semibold leading-snug text-[#E6EDF3] sm:text-base">
              <span className="mr-1.5 text-[#C678DD]">//</span>
              If a <span className="text-[#61AFEF]">model</span> can&apos;t{' '}
              <span className="bg-[#61AFEF] px-1.5 py-0.5 text-[#0D1117]">
                run reliably in production
              </span>
              , I haven&apos;t finished building it.
            </blockquote>
          </BlueprintNode>
        </div>

        <div className="divide-y divide-[#263040] border-y border-[#263040] lg:col-span-7">
          {TIMELINE_MILESTONES.map((item, idx) => {
            const isExpanded = activeYear === item.year;
            return (
              <BlueprintNode key={item.year} tag="div" order={4 + idx} waveTotal={10}>
                <HingeTimelineRow
                  year={item.year}
                  title={item.title}
                  description={item.description}
                  detail={item.detail}
                  isExpanded={isExpanded}
                  disable3D={disable3D}
                  onToggle={() => setActiveYear(isExpanded ? '' : item.year)}
                />
              </BlueprintNode>
            );
          })}
        </div>
      </div>
    </section>
  );
}
