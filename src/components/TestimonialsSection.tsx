import { TESTIMONIALS } from '../data/portfolioData';
import { BlueprintNode } from './BlueprintNode';
import { ParallaxTiltCard } from './ParallaxTiltCard';
import { SyntaxText } from './SyntaxText';

const BADGE_COLORS = ['bg-[#61AFEF]', 'bg-[#C678DD]', 'bg-[#98C379]'];

export function TestimonialsSection() {
  return (
    <section id="testimonials" className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 md:py-20">
      <div className="mb-8">
        <BlueprintNode tag="h2" order={0} waveTotal={5}>
          <div>
            <p className="font-mono text-xs">
              <span className="text-[#C678DD]">$</span>{' '}
              <span className="text-[#61AFEF]">cat</span>{' '}
              <span className="text-[#98C379]">./peer_reviews.log</span>
            </p>
            <h2 className="mt-2 font-mono text-3xl font-extrabold tracking-tight text-[#E6EDF3] sm:text-4xl">
              WHAT COLLEAGUES SAY
            </h2>
          </div>
        </BlueprintNode>
        <BlueprintNode tag="p" order={1} waveTotal={5} className="mt-2">
          <p className="font-mono text-xs text-[#B8C3D1] sm:text-sm">
            <SyntaxText text="Feedback from engineering leads and product partners across shipped engagements." />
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
              <figure className="flex w-full flex-col justify-between border border-[#263040] bg-[#11161F] p-6 transition-colors hover:border-[#61AFEF]">
                <blockquote className="font-mono text-xs leading-relaxed text-[#D1D9E4] sm:text-sm">
                  <span className="text-[#8B949E]">&ldquo;</span>
                  <SyntaxText text={item.quote} />
                  <span className="text-[#8B949E]">&rdquo;</span>
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3 border-t border-[#263040] pt-4">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center font-mono text-sm font-bold text-[#0D1117] ${
                      BADGE_COLORS[idx % BADGE_COLORS.length]
                    }`}
                  >
                    {item.initials}
                  </div>
                  <div>
                    <p className="font-mono text-sm font-semibold text-[#E6EDF3]">{item.name}</p>
                    <p className="font-mono text-[11px]">
                      <span className="text-[#E5C07B]">{item.role}</span>
                      <span className="text-[#8B949E]"> · </span>
                      <span className="text-[#56B6C2]">{item.organization}</span>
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
