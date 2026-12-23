import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { TIMELINE_MILESTONES } from '../data/portfolioData';
import { computeCardHingeTransform } from '../utils/scroll3dMath';
import { BlueprintNode } from './BlueprintNode';

function HingeTimelineRow({
  year,
  title,
  description,
  detail,
  isExpanded,
  onToggle,
}: {
  year: string;
  title: string;
  description: string;
  detail: string;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const rowRef = useRef<HTMLDivElement | null>(null);
  const [hinge, setHinge] = useState({ rotateX: 0, translateZ: 0, opacity: 1 });

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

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
  }, []);

  return (
    <div
      ref={rowRef}
      style={{
        transform: `perspective(900px) rotateX(${hinge.rotateX}deg) translateZ(${hinge.translateZ}px)`,
        opacity: hinge.opacity,
      }}
      className="py-4 transition-transform duration-100"
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isExpanded}
        className="flex w-full items-center justify-between gap-4 text-left transition-colors hover:text-[#F2B705]"
      >
        <div className="flex items-baseline gap-6">
          <span className="font-[family-name:var(--font-display)] text-3xl font-extrabold tabular-nums text-[#F2B705] sm:text-4xl">
            {year}
          </span>
          <div>
            <p className="text-sm font-semibold text-zinc-100">{title}</p>
            <p className="mt-0.5 text-xs text-zinc-400">{description}</p>
          </div>
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-zinc-500 transition-transform duration-200 ${
            isExpanded ? 'rotate-180 text-[#F2B705]' : ''
          }`}
        />
      </button>
      {isExpanded && (
        <div className="mt-3 pl-[4.5rem] pr-6 font-mono text-xs leading-relaxed text-zinc-400">
          {detail}
        </div>
      )}
    </div>
  );
}

export function JourneySection() {
  const [activeYear, setActiveYear] = useState<string>('2026');

  return (
    <section id="journey" className="mx-auto max-w-[1200px] px-6 py-20">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        {/* Left Column: Sticky Narrative + Signature Highlighted Statement */}
        <div className="lg:sticky lg:top-24 lg:col-span-5 lg:self-start">
          <BlueprintNode tag="h2" order={0} waveTotal={10}>
            <h2 className="font-[family-name:var(--font-display)] text-5xl font-extrabold tracking-tight text-zinc-100 sm:text-6xl">
              HOW I GOT HERE
            </h2>
          </BlueprintNode>

          <div className="mt-6 space-y-4 text-sm leading-relaxed text-zinc-300">
            <BlueprintNode tag="p" order={1} waveTotal={10}>
              <p>
                I&apos;m an AI/ML Engineer focused on turning deep learning research into dependable
                production systems. Whether it&apos;s fine-tuning transformer encoders or shipping
                containerized FastAPI microservices, I care about every link from raw data to live
                user impact.
              </p>
            </BlueprintNode>
            <BlueprintNode tag="p" order={2} waveTotal={10}>
              <p>
                Beyond client deployments, I contribute to open-source ML tooling, publish technical
                deep dives, and stress-test new architectures so models stay fast and interpretable
                under real traffic.
              </p>
            </BlueprintNode>
          </div>

          <BlueprintNode tag="blockquote" order={3} waveTotal={10} flashYellow className="mt-8">
            <blockquote className="border border-zinc-800 bg-[#0B0B0D] p-5 text-base font-semibold leading-snug text-zinc-100">
              If a model can&apos;t{' '}
              <span className="bg-[#F2B705] px-1.5 py-0.5 text-black">
                run reliably in production
              </span>
              , I haven&apos;t finished building it.
            </blockquote>
          </BlueprintNode>
        </div>

        {/* Right Column: 3D Scroll-Hinge Timeline Rows with Granular Wireframes */}
        <div className="divide-y divide-zinc-800 border-y border-zinc-800 lg:col-span-7">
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
