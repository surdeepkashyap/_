import { TESTIMONIALS } from '../data/portfolioData';
import { BlueprintBlock } from './BlueprintBlock';
import type { BlueprintTargetRect } from './BuilderDronesOverlay';
import { ParallaxTiltCard } from './ParallaxTiltCard';

interface TestimonialsSectionProps {
  buildKey: number;
  instant: boolean;
  onConstructRect: (rect: BlueprintTargetRect | null) => void;
}

export function TestimonialsSection({
  buildKey,
  instant,
  onConstructRect,
}: TestimonialsSectionProps) {
  return (
    <section id="testimonials" className="mx-auto max-w-[1200px] px-6 py-20">
      <BlueprintBlock
        label="ENDORSEMENTS"
        buildKey={buildKey}
        instant={instant}
        onConstructRect={onConstructRect}
      >
        <div className="mb-8">
          <h2 className="font-[family-name:var(--font-display)] text-5xl font-extrabold tracking-tight text-zinc-100 sm:text-6xl">
            WHAT COLLEAGUES SAY
          </h2>
          <p className="mt-2 text-sm text-zinc-400">
            Feedback from engineering leads and product partners across shipped engagements.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((item, idx) => (
            <ParallaxTiltCard
              key={item.name}
              depth={0.22 + idx * 0.25}
              className="flex"
            >
              <figure className="flex w-full flex-col justify-between border border-zinc-800 bg-[#0B0B0D] p-6 transition-colors hover:border-[#F2B705]">
                <blockquote className="text-sm leading-relaxed text-zinc-200">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3 border-t border-zinc-800/80 pt-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#F2B705] font-[family-name:var(--font-display)] text-base font-bold text-black">
                    {item.initials}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-zinc-100">{item.name}</p>
                    <p className="font-mono text-xs text-zinc-400">
                      {item.role} · {item.organization}
                    </p>
                  </div>
                </figcaption>
              </figure>
            </ParallaxTiltCard>
          ))}
        </div>
      </BlueprintBlock>
    </section>
  );
}
