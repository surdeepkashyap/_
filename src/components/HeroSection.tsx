import { useEffect, useState } from 'react';
import { ArrowUpRight, RotateCcw, Terminal } from 'lucide-react';
import { HERO_METRICS } from '../data/portfolioData';
import { BlueprintNode } from './BlueprintNode';

interface HeroSectionProps {
  onReplayBuild: () => void;
}

const SPECIALTIES = [
  'Machine Learning',
  'Deep Learning',
  'Natural Language Processing',
  'Computer Vision',
  'Production MLOps',
];

const HERO_SIGNALS = [
  {
    tag: 'Active Focus',
    title: 'Healthcare Sentiment NLP',
    meta: 'Sub-100ms clinical feedback triage',
    href: '#projects',
  },
  {
    tag: 'Latest Shipped',
    title: 'Model Serving Gateway',
    meta: 'Shadow canary proxy · p99 46ms',
    href: '#projects',
  },
  {
    tag: 'Core Stack',
    title: 'PyTorch · Transformers · MLOps',
    meta: 'FastAPI · Docker · AWS · ChromaDB',
    href: '#stack',
  },
];

export function HeroSection({ onReplayBuild }: HeroSectionProps) {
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
  const portraitParallax = reducedMotion
    ? undefined
    : `perspective(1000px) translate3d(0, ${Math.round(-scrollOffset * 0.05)}px, 0)`;
  const cardRx = heroTilt.active ? heroTilt.rx : Number((scrollOffset * 0.015).toFixed(2));
  const cardRy = heroTilt.active ? heroTilt.ry : 0;
  const cardParallax = reducedMotion
    ? undefined
    : `perspective(1200px) translate3d(0, ${Math.round(
        -scrollOffset * 0.08
      )}px, 0) rotateX(${cardRx}deg) rotateY(${cardRy}deg)`;

  return (
    <section id="about" className="mx-auto max-w-[1200px] px-6 pb-20 pt-10 md:pt-14">
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        {/* Zone 1: Left Headline + Bio + Actions (matching video Hero) */}
        <div className="flex flex-col justify-between lg:col-span-6">
          <div>
            <BlueprintNode tag="span" order={0} waveTotal={14} waitForBoot>
              <p className="mb-2 font-mono text-xs tracking-wide text-zinc-400">
                AI/ML Engineer · Deep Learning &amp; Production Systems
              </p>
            </BlueprintNode>

            <BlueprintNode tag="h1" order={1} waveTotal={14} waitForBoot>
              <div className="mb-4">
                <p
                  aria-hidden="true"
                  style={{ transform: outlineParallax }}
                  className="display-outline select-none font-[family-name:var(--font-display)] text-[clamp(3.3rem,7.8vw,6.2rem)] font-extrabold leading-[0.86] tracking-tight transition-transform duration-75"
                >
                  AI/ML ENGINEER
                </p>
                <h1 className="mt-1.5 font-[family-name:var(--font-display)] text-[clamp(2.6rem,5.4vw,4.35rem)] font-extrabold leading-[0.95] tracking-tight text-zinc-100">
                  <span className="mr-3 font-[family-name:var(--font-sans)] text-2xl font-medium italic text-zinc-400 sm:text-3xl">
                    Hello, I&apos;m
                  </span>
                  <span className="text-[#F2B705]">SURDEEP.</span>
                </h1>
              </div>
            </BlueprintNode>

            <BlueprintNode tag="div" order={2} waveTotal={14} waitForBoot>
              <div className="mb-4 flex items-center gap-2 font-mono text-xs text-[#38BDF8]">
                <Terminal className="h-3.5 w-3.5 shrink-0" />
                <span>Active focus: {SPECIALTIES[specialtyIndex]}</span>
              </div>
            </BlueprintNode>

            <BlueprintNode tag="p" order={3} waveTotal={14} waitForBoot>
              <p className="max-w-lg text-sm leading-relaxed text-zinc-300 sm:text-base">
                I design and deploy machine learning models that solve real-world problems. From
                raw data pipelines to low-latency inference APIs, I turn complexity into reliable
                production clarity.
              </p>
            </BlueprintNode>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <BlueprintNode tag="button" order={4} waveTotal={14} waitForBoot flashYellow>
              <a
                href="#projects"
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap bg-[#F2B705] px-5 py-2.5 text-sm font-bold text-black transition-colors hover:bg-[#facc15]"
              >
                View My Work
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </BlueprintNode>

            <BlueprintNode tag="a" order={5} waveTotal={14} waitForBoot>
              <a
                href="#contact"
                className="inline-flex shrink-0 items-center whitespace-nowrap border border-zinc-700 px-5 py-2.5 text-sm font-semibold text-zinc-100 transition-colors hover:border-[#F2B705] hover:text-[#F2B705]"
              >
                Get In Touch
              </a>
            </BlueprintNode>

            <BlueprintNode tag="button" order={6} waveTotal={14} waitForBoot>
              <button
                type="button"
                onClick={onReplayBuild}
                className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap border border-zinc-800 bg-zinc-950 px-4 py-2.5 font-mono text-xs font-medium text-zinc-300 transition-colors hover:border-[#38BDF8] hover:text-[#38BDF8]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Replay Build
              </button>
            </BlueprintNode>
          </div>
        </div>

        {/* Zone 2: Center Circular Portrait (matching 00:02-00:05 video layout) */}
        <div
          style={{ transform: portraitParallax }}
          className="flex flex-col items-center justify-center py-2 lg:col-span-3"
        >
          <BlueprintNode tag="img" shape="circle" order={7} waveTotal={14} waitForBoot>
            <div className="relative h-48 w-48 overflow-hidden rounded-full border-2 border-[#F2B705]/85 bg-zinc-900 shadow-[0_0_40px_rgba(242,183,5,0.08)] sm:h-52 sm:w-52">
              {!photoError ? (
                <img
                  src={`${import.meta.env.BASE_URL}photo.jpg`}
                  alt="Portrait of Surdeep Kashyap Panda"
                  referrerPolicy="no-referrer"
                  onError={() => setPhotoError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center font-[family-name:var(--font-display)] text-4xl font-bold text-[#F2B705]">
                  SP
                </div>
              )}
            </div>
          </BlueprintNode>

          <BlueprintNode tag="span" order={8} waveTotal={14} waitForBoot className="mt-4">
            <div className="text-center">
              <p className="font-[family-name:var(--font-display)] text-xl font-bold tracking-wide text-zinc-100">
                SURDEEP KASHYAP PANDA
              </p>
              <p className="font-mono text-xs text-zinc-400">@surdeepkashyap</p>
            </div>
          </BlueprintNode>
        </div>

        {/* Zone 3: Right Live Telemetry / Activity Stack with 3D Pointer Tilt */}
        <div
          onMouseMove={handleCardMouseMove}
          onMouseLeave={handleCardMouseLeave}
          style={{ transform: cardParallax }}
          className="flex flex-col justify-between border border-zinc-800 bg-[#0B0B0D] p-5 transition-[transform,border-color] duration-150 ease-out hover:border-[#F2B705]/70 lg:col-span-3"
        >
          <div className="divide-y divide-zinc-800/80">
            {HERO_SIGNALS.map((signal, idx) => (
              <BlueprintNode
                key={signal.title}
                tag="div"
                order={9 + idx}
                waveTotal={14}
                waitForBoot
                flashYellow
              >
                <a
                  href={signal.href}
                  className="group block py-3 first:pt-0 last:pb-3 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#F2B705]">
                      {signal.tag}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-zinc-600 transition-colors group-hover:text-[#F2B705]" />
                  </div>
                  <p className="mt-0.5 text-sm font-semibold text-zinc-100 group-hover:text-white">
                    {signal.title}
                  </p>
                  <p className="mt-0.5 text-xs text-zinc-400">{signal.meta}</p>
                </a>
              </BlueprintNode>
            ))}
          </div>

          <BlueprintNode tag="div" order={12} waveTotal={14} waitForBoot>
            <div className="flex items-center justify-between border-t border-zinc-800/80 pt-3.5">
              <a
                href="https://github.com/surdeepkashyap"
                target="_blank"
                rel="noreferrer"
                aria-label="Surdeep Kashyap on GitHub"
                className="inline-flex items-center gap-1 text-xs font-medium text-zinc-300 transition-colors hover:text-[#F2B705]"
              >
                GitHub
                <ArrowUpRight className="h-3 w-3" />
              </a>
              <a
                href="https://www.linkedin.com/in/surdeep-kashyap-panda-6a735b400"
                target="_blank"
                rel="noreferrer"
                aria-label="Surdeep Kashyap on LinkedIn"
                className="inline-flex items-center gap-1 text-xs font-medium text-zinc-300 transition-colors hover:text-[#F2B705]"
              >
                LinkedIn
                <ArrowUpRight className="h-3 w-3" />
              </a>
              <a
                href="https://x.com/SurdeepKashyap"
                target="_blank"
                rel="noreferrer"
                aria-label="Surdeep Kashyap on X"
                className="inline-flex items-center gap-1 text-xs font-medium text-zinc-300 transition-colors hover:text-[#F2B705]"
              >
                X / Twitter
                <ArrowUpRight className="h-3 w-3" />
              </a>
            </div>
          </BlueprintNode>
        </div>
      </div>

      {/* Full-width 4-Column KPI Strip */}
      <div className="mt-12 grid grid-cols-2 border-y border-zinc-800 md:grid-cols-4">
        {HERO_METRICS.map((metric, idx) => (
          <BlueprintNode
            key={metric.label}
            tag="div"
            order={10 + idx}
            waveTotal={14}
            waitForBoot
            className={`${idx > 0 ? 'md:border-l md:border-zinc-800 md:pl-6' : ''} ${
              idx % 2 === 1 ? 'border-l border-zinc-800 pl-6 md:pl-6' : 'pr-4'
            } ${idx >= 2 ? 'border-t border-zinc-800 md:border-t-0' : ''}`}
          >
            <div className="py-6">
              <p className="font-[family-name:var(--font-display)] text-4xl font-extrabold tabular-nums text-zinc-100 sm:text-5xl">
                {metric.value}
              </p>
              <p className="mt-1 text-xs leading-snug text-zinc-400">{metric.label}</p>
            </div>
          </BlueprintNode>
        ))}
      </div>
    </section>
  );
}
