import { useEffect, useState } from 'react';
import { ArrowUpRight, RotateCcw, Terminal } from 'lucide-react';
import { HERO_METRICS } from '../data/portfolioData';
import { BlueprintBlock } from './BlueprintBlock';
import type { BlueprintTargetRect } from './BuilderDronesOverlay';

interface HeroSectionProps {
  buildKey: number;
  instant: boolean;
  onReplayBuild: () => void;
  onConstructRect: (rect: BlueprintTargetRect | null) => void;
}

const SPECIALTIES = [
  'Machine Learning',
  'Deep Learning',
  'Natural Language Processing',
  'Computer Vision',
  'Production MLOps',
];

export function HeroSection({
  buildKey,
  instant,
  onReplayBuild,
  onConstructRect,
}: HeroSectionProps) {
  const [specialtyIndex, setSpecialtyIndex] = useState(0);
  const [photoError, setPhotoError] = useState(false);
  const [scrollOffset, setScrollOffset] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [heroTilt, setHeroTilt] = useState({ rx: 0, ry: 0, active: false });

  useEffect(() => {
    const id = window.setInterval(() => {
      setSpecialtyIndex((prev) => (prev + 1) % SPECIALTIES.length);
    }, 2400);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    if (mq.matches) return () => mq.removeEventListener('change', onChange);

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        setScrollOffset(Math.min(420, window.scrollY));
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      mq.removeEventListener('change', onChange);
    };
  }, []);

  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setHeroTilt({
      rx: Math.round(-py * 7 * 100) / 100,
      ry: Math.round(px * 7 * 100) / 100,
      active: true,
    });
  };

  const handleCardMouseLeave = () => {
    setHeroTilt({ rx: 0, ry: 0, active: false });
  };

  const outlineParallax = reducedMotion
    ? undefined
    : `translate3d(0, ${Math.round(scrollOffset * 0.14)}px, 0)`;
  const cardRx = heroTilt.active ? heroTilt.rx : Number((scrollOffset * 0.015).toFixed(2));
  const cardRy = heroTilt.active ? heroTilt.ry : 0;
  const cardParallax = reducedMotion
    ? undefined
    : `perspective(1200px) translate3d(0, ${Math.round(
        -scrollOffset * 0.08
      )}px, 0) rotateX(${cardRx}deg) rotateY(${cardRy}deg)`;

  return (
    <section id="about" className="mx-auto max-w-[1200px] px-6 pb-20 pt-12 md:pt-16">
      <BlueprintBlock
        label="HERO_GRID"
        buildKey={buildKey}
        instant={instant}
        onConstructRect={onConstructRect}
      >
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
          {/* Left Column: Monumental Display Headline + Lead + Actions */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <p className="mb-3 font-mono text-xs tracking-wide text-zinc-400">
                AI/ML Engineer · Deep Learning &amp; Production Systems
              </p>

              <div className="mb-5">
                <p
                  aria-hidden="true"
                  style={{ transform: outlineParallax }}
                  className="display-outline select-none font-[family-name:var(--font-display)] text-[clamp(3.6rem,9vw,6.8rem)] font-extrabold leading-[0.86] tracking-tight transition-transform duration-75"
                >
                  AI/ML ENGINEER
                </p>
                <h1 className="mt-2 font-[family-name:var(--font-display)] text-[clamp(2.75rem,6.4vw,4.75rem)] font-extrabold leading-[0.95] tracking-tight text-zinc-100">
                  <span className="mr-3 font-[family-name:var(--font-sans)] text-2xl font-medium italic text-zinc-400 sm:text-3xl">
                    Hello, I&apos;m
                  </span>
                  <span className="text-[#F2B705]">SURDEEP.</span>
                </h1>
              </div>

              <div className="mb-5 flex items-center gap-2 font-mono text-xs text-[#38BDF8]">
                <Terminal className="h-3.5 w-3.5 shrink-0" />
                <span>Active focus: {SPECIALTIES[specialtyIndex]}</span>
              </div>

              <p className="max-w-xl text-base leading-relaxed text-zinc-300">
                I design and deploy machine learning models that solve real-world problems. From
                raw data pipelines to low-latency inference APIs, I turn complexity into reliable
                production clarity.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#projects"
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap bg-[#F2B705] px-6 py-3 text-sm font-bold text-black transition-colors hover:bg-[#facc15]"
              >
                View My Work
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <a
                href="#contact"
                className="inline-flex shrink-0 items-center whitespace-nowrap border border-zinc-700 px-6 py-3 text-sm font-semibold text-zinc-100 transition-colors hover:border-[#F2B705] hover:text-[#F2B705]"
              >
                Get In Touch
              </a>
              <button
                type="button"
                onClick={onReplayBuild}
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap border border-zinc-800 bg-zinc-950 px-4 py-3 font-mono text-xs font-medium text-zinc-300 transition-colors hover:border-[#38BDF8] hover:text-[#38BDF8]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Replay Build
              </button>
            </div>
          </div>

          {/* Right Column: Portrait & Live Engineering Stack Card */}
          <div
            onMouseMove={handleCardMouseMove}
            onMouseLeave={handleCardMouseLeave}
            style={{ transform: cardParallax }}
            className="flex flex-col justify-between border border-zinc-800 bg-[#0B0B0D] p-6 transition-[transform,border-color] duration-150 ease-out hover:border-[#F2B705]/70 lg:col-span-5"
          >
            <div className="flex items-center gap-5 border-b border-zinc-800/80 pb-6">
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full border-2 border-[#F2B705]/80 bg-zinc-900">
                {!photoError ? (
                  <img
                    src={`${import.meta.env.BASE_URL}photo.jpg`}
                    alt="Portrait of Surdeep Kashyap Panda"
                    referrerPolicy="no-referrer"
                    onError={() => setPhotoError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center font-[family-name:var(--font-display)] text-2xl font-bold text-[#F2B705]">
                    SP
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <p className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-wide text-zinc-100">
                  SURDEEP KASHYAP PANDA
                </p>
                <p className="font-mono text-xs text-zinc-400">@surdeepkashyap</p>
                <p className="mt-1.5 text-xs text-zinc-400">
                  Deep Learning · NLP · Computer Vision
                </p>
              </div>
            </div>

            <div className="my-5 space-y-3">
              <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                Current Engineering Focus
              </p>
              <div className="border border-zinc-800 bg-[#050505] p-4">
                <p className="text-sm font-semibold text-zinc-100">
                  Healthcare Sentiment NLP Pipeline
                </p>
                <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                  Streaming clinical feedback classification with calibrated confidence routing and
                  sub-100ms inference.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-zinc-800/80 pt-4">
              <span className="font-mono text-xs text-zinc-500">Connect</span>
              <div className="flex items-center gap-4">
                <a
                  href="https://github.com/surdeepkashyap"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Surdeep Kashyap on GitHub"
                  className="inline-flex items-center gap-1 text-xs font-medium text-zinc-300 transition-colors hover:text-[#F2B705]"
                >
                  GitHub
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href="https://www.linkedin.com/in/surdeep-kashyap-panda-6a735b400"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Surdeep Kashyap on LinkedIn"
                  className="inline-flex items-center gap-1 text-xs font-medium text-zinc-300 transition-colors hover:text-[#F2B705]"
                >
                  LinkedIn
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href="https://x.com/SurdeepKashyap"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Surdeep Kashyap on X"
                  className="inline-flex items-center gap-1 text-xs font-medium text-zinc-300 transition-colors hover:text-[#F2B705]"
                >
                  X / Twitter
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-Column KPI Strip below Hero Split */}
        <div className="mt-12 grid grid-cols-2 border-y border-zinc-800 md:grid-cols-4">
          {HERO_METRICS.map((metric, idx) => (
            <div
              key={metric.label}
              className={`py-6 ${idx > 0 ? 'md:border-l md:border-zinc-800 md:pl-6' : ''} ${
                idx % 2 === 1 ? 'border-l border-zinc-800 pl-6 md:pl-6' : 'pr-4'
              } ${idx >= 2 ? 'border-t border-zinc-800 md:border-t-0' : ''}`}
            >
              <p className="font-[family-name:var(--font-display)] text-4xl font-extrabold tabular-nums text-zinc-100 sm:text-5xl">
                {metric.value}
              </p>
              <p className="mt-1 text-xs leading-snug text-zinc-400">{metric.label}</p>
            </div>
          ))}
        </div>
      </BlueprintBlock>
    </section>
  );
}
