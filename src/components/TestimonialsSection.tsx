import { TESTIMONIALS } from '../data/portfolioData';
import { BlueprintNode } from './BlueprintNode';
import { ParallaxTiltCard } from './ParallaxTiltCard';

export function TestimonialsSection() {
  return (
    <section id="testimonials" className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 md:py-20">
      <div className="mb-8">
        <BlueprintNode tag="h2" order={0} waveTotal={5}>
          <div>
            <p className="font-mono text-xs text-[#4ADE80]">$ cat ./peer_reviews.log</p>
            <h2 className="mt-2 font-mono text-3xl font-extrabold tracking-tight text-[#ECFDF5] sm:text-4xl">
              WHAT COLLEAGUES SAY
            </h2>
          </div>
        </BlueprintNode>
        <BlueprintNode tag="p" order={1} waveTotal={5} className="mt-2">
          <p className="font-mono text-xs text-[#6EE7B7]/85 sm:text-sm">
            Feedback from engineering leads and product partners across shipped engagements.
          </p>
        </BlueprintNode>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {TESTIMONIALS.map((item, idx) => (
          <ParallaxTiltCard key={item.name} depth={0.22 + idx * 0.25} className="flex">
            <BlueprintNode
              tag="figure"
              order={2 + idx}
              waveTotal={5}
              flashYellow
              className="flex w-full"
            >
              <figure className="flex w-full flex-col justify-between border border-[#1B3627] bg-[#08100C] p-6 transition-colors hover:border-[#22C55E]">
                <blockquote className="font-mono text-xs leading-relaxed text-[#D1FAE5] sm:text-sm">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3 border-t border-[#1B3627] pt-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#22C55E] font-mono text-sm font-bold text-[#040806]">
                    {item.initials}
                  </div>
                  <div>
                    <p className="font-mono text-sm font-semibold text-[#ECFDF5]">{item.name}</p>
                    <p className="font-mono text-[11px] text-[#6EE7B7]/85">
                      {item.role} · {item.organization}
                    </p>
                  </div>
                </figcaption>
              </figure>
            </BlueprintNode>
          </ParallaxTiltCard>
        ))}
      </div>
    </section>
  );
}
