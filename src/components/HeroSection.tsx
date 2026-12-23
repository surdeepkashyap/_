import { useEffect, useState } from 'react';
import { ArrowUpRight, RotateCcw, Terminal } from 'lucide-react';
import { useBlueprintBuild } from '../context/BlueprintBuildContext';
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
    tag: 'active_focus',
    title: 'Healthcare Sentiment NLP',
    meta: 'Sub-100ms clinical feedback triage',
    href: '#projects',
  },
  {
    tag: 'latest_shipped',
    title: 'Model Serving Gateway',
    meta: 'Shadow canary proxy · p99 46ms',
    href: '#projects',
  },
  {
    tag: 'core_stack',
    title: 'PyTorch · Transformers · MLOps',
    meta: 'FastAPI · Docker · AWS · ChromaDB',
    href: '#stack',
  },
];

export function HeroSection({ onReplayBuild }: HeroSectionProps) {
  const { performanceTier, isTouch } = useBlueprintBuild();
  const liteMode = performanceTier === 'lite';
  const disableTilt = liteMode || isTouch;

  const [specialtyIndex, setSpecialtyIndex] = useState(0);
  const [photoError, setPhotoError] = useState(false);
  const [scrollOffset, setScrollOffset] = useState(0);
  const [heroTilt, setHeroTilt] = useState({ rx: 0, ry: 0, active: false });

  useEffect(() => {
    const id = window.setInterval(() => {
      setSpecialtyIndex((prev) => (prev + 1) % SPECIALTIES.length);
    }, 2400);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (liteMode) return;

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
    };
  }, [liteMode]);

  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (disableTilt) return;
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
    if (disableTilt) return;
    setHeroTilt({ rx: 0, ry: 0, active: false });
  };

  const outlineParallax = liteMode
    ? undefined
    : `translate3d(0, ${Math.round(scrollOffset * 0.14)}px, 0)`;
  const portraitParallax = liteMode
    ? undefined
    : `perspective(1000px) translate3d(0, ${Math.round(-scrollOffset * 0.05)}px, 0)`;
  const cardRx = heroTilt.active ? heroTilt.rx : Number((scrollOffset * 0.015).toFixed(2));
  const cardRy = heroTilt.active ? heroTilt.ry : 0;
  const cardParallax = disableTilt
    ? undefined
    : `perspective(1200px) translate3d(0, ${Math.round(
        -scrollOffset * 0.08
      )}px, 0) rotateX(${cardRx}deg) rotateY(${cardRy}deg)`;

  return (
    <section id="about" className="mx-auto max-w-[1200px] px-4 pb-16 pt-8 sm:px-6 md:pb-20 md:pt-14">
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        {/* Zone 1: Terminal Prompt Headline + Bio + Actions */}
        <div className="flex flex-col justify-between lg:col-span-6">
          <div>
            <BlueprintNode tag="span" order={0} waveTotal={14} waitForBoot>
              <p className="mb-3 font-mono text-xs tracking-wide text-[#4ADE80]">
                $ whoami --role &quot;AI/ML Engineer · Deep Learning &amp; Production Systems&quot;
              </p>
            </BlueprintNode>

            <BlueprintNode tag="h1" order={1} waveTotal={14} waitForBoot>
              <div className="mb-4">
                <p
                  aria-hidden="true"
                  style={{ transform: outlineParallax }}
                  className="display-outline select-none font-mono text-[clamp(2.2rem,8.5vw,4.9rem)] font-extrabold leading-[0.9] tracking-tight transition-transform duration-75"
                >
                  AI/ML ENGINEER
                </p>
                <h1 className="mt-2 font-mono text-[clamp(1.85rem,5vw,3.35rem)] font-extrabold leading-[1.02] tracking-tight text-[#ECFDF5]">
                  <span className="mr-2 text-lg font-medium text-[#6EE7B7] sm:mr-3 sm:text-2xl">
                    &gt; Hello, I&apos;m
                  </span>
                  <span className="text-[#4ADE80]">SURDEEP</span>
                  <span className="text-[#FACC15]">.</span>
                  <span
                    className="terminal-cursor ml-1.5 inline-block h-[0.85em] w-2.5 translate-y-[0.12em] bg-[#4ADE80]"
                    aria-hidden="true"
                  />
                </h1>
              </div>
            </BlueprintNode>

            <BlueprintNode tag="div" order={2} waveTotal={14} waitForBoot>
              <div className="mb-4 flex items-center gap-2 font-mono text-xs text-[#22D3EE]">
                <Terminal className="h-3.5 w-3.5 shrink-0 text-[#4ADE80]" />
                <span>active_focus=&quot;{SPECIALTIES[specialtyIndex]}&quot;</span>
              </div>
            </BlueprintNode>

            <BlueprintNode tag="p" order={3} waveTotal={14} waitForBoot>
              <p className="max-w-lg font-mono text-xs leading-relaxed text-[#A7F3D0]/90 sm:text-sm">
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
                className="inline-flex min-h-[44px] touch-manipulation shrink-0 items-center gap-2 whitespace-nowrap bg-[#22C55E] px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider text-[#040806] transition-colors hover:bg-[#4ADE80]"
              >
                $ ./view_work
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </BlueprintNode>

            <BlueprintNode tag="a" order={5} waveTotal={14} waitForBoot>
              <a
                href="#contact"
                className="inline-flex min-h-[44px] touch-manipulation shrink-0 items-center whitespace-nowrap border border-[#1B3627] bg-[#08100C] px-5 py-2.5 font-mono text-xs font-semibold text-[#D1FAE5] transition-colors hover:border-[#22C55E] hover:text-[#4ADE80]"
              >
                $ ./get_in_touch
              </a>
            </BlueprintNode>

            {!liteMode && (
              <BlueprintNode tag="button" order={6} waveTotal={14} waitForBoot>
                <button
                  type="button"
                  onClick={onReplayBuild}
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap border border-[#1B3627] bg-[#08100C] px-4 py-2.5 font-mono text-xs font-medium text-[#6EE7B7] transition-colors hover:border-[#22D3EE] hover:text-[#22D3EE]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  replay_build
                </button>
              </BlueprintNode>
            )}
          </div>
        </div>

        {/* Zone 2: Center Circular Portrait Frame */}
        <div
          style={{ transform: portraitParallax }}
          className="flex flex-col items-center justify-center py-2 lg:col-span-3"
        >
          <BlueprintNode tag="img" shape="circle" order={7} waveTotal={14} waitForBoot>
            <div className="relative h-44 w-44 overflow-hidden rounded-full border-2 border-[#22C55E]/85 bg-[#08100C] shadow-[0_0_32px_rgba(34,197,94,0.14)] sm:h-52 sm:w-52">
              {!photoError ? (
                <img
                  src={`${import.meta.env.BASE_URL}photo.jpg`}
                  alt="Portrait of Surdeep Kashyap Panda"
                  referrerPolicy="no-referrer"
                  onError={() => setPhotoError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center font-mono text-3xl font-bold text-[#4ADE80]">
                  SP
                </div>
              )}
            </div>
          </BlueprintNode>

          <BlueprintNode tag="span" order={8} waveTotal={14} waitForBoot className="mt-4">
            <div className="text-center font-mono">
              <p className="text-base font-bold tracking-wide text-[#ECFDF5] sm:text-lg">
                SURDEEP KASHYAP PANDA
              </p>
              <p className="text-xs text-[#4ADE80]">@surdeepkashyap</p>
            </div>
          </BlueprintNode>
        </div>

        {/* Zone 3: Terminal Console Card */}
        <div
          onMouseMove={handleCardMouseMove}
          onMouseLeave={handleCardMouseLeave}
          style={{ transform: cardParallax }}
          className="flex flex-col justify-between border border-[#1B3627] bg-[#08100C] transition-[transform,border-color] duration-150 ease-out hover:border-[#22C55E] lg:col-span-3"
        >
          <div className="flex items-center justify-between border-b border-[#1B3627] bg-[#0C1812] px-4 py-2 font-mono text-[10px] text-[#6EE7B7]">
            <span>tty0 · overview.log</span>
            <span className="text-[#4ADE80]">[utf-8]</span>
          </div>

          <div className="divide-y divide-[#1B3627] p-5">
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
                  className="group block touch-manipulation py-3 first:pt-0 last:pb-3 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#FACC15]">
                      ${signal.tag}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#1B3627] transition-colors group-hover:text-[#4ADE80]" />
                  </div>
                  <p className="mt-0.5 font-mono text-xs font-bold text-[#ECFDF5] group-hover:text-[#4ADE80] sm:text-sm">
                    {signal.title}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-[#6EE7B7]/80">{signal.meta}</p>
                </a>
              </BlueprintNode>
            ))}
          </div>

          <BlueprintNode tag="div" order={12} waveTotal={14} waitForBoot>
            <div className="flex items-center justify-between border-t border-[#1B3627] bg-[#0C1812]/60 px-5 py-3">
              <a
                href="https://github.com/surdeepkashyap"
                target="_blank"
                rel="noreferrer"
                aria-label="Surdeep Kashyap on GitHub"
                className="inline-flex min-h-[36px] touch-manipulation items-center gap-1 font-mono text-xs font-medium text-[#A7F3D0] transition-colors hover:text-[#4ADE80]"
              >
                GitHub
                <ArrowUpRight className="h-3 w-3" />
              </a>
              <a
                href="https://www.linkedin.com/in/surdeep-kashyap-panda-6a735b400"
                target="_blank"
                rel="noreferrer"
                aria-label="Surdeep Kashyap on LinkedIn"
                className="inline-flex min-h-[36px] touch-manipulation items-center gap-1 font-mono text-xs font-medium text-[#A7F3D0] transition-colors hover:text-[#4ADE80]"
              >
                LinkedIn
                <ArrowUpRight className="h-3 w-3" />
              </a>
              <a
                href="https://x.com/SurdeepKashyap"
                target="_blank"
                rel="noreferrer"
                aria-label="Surdeep Kashyap on X"
                className="inline-flex min-h-[36px] touch-manipulation items-center gap-1 font-mono text-xs font-medium text-[#A7F3D0] transition-colors hover:text-[#4ADE80]"
              >
                X
                <ArrowUpRight className="h-3 w-3" />
              </a>
            </div>
          </BlueprintNode>
        </div>
      </div>

      {/* Full-width 4-Column Terminal KPI Strip */}
      <div className="mt-10 grid grid-cols-2 border-y border-[#1B3627] bg-[#08100C]/60 md:mt-12 md:grid-cols-4">
        {HERO_METRICS.map((metric, idx) => (
          <BlueprintNode
            key={metric.label}
            tag="div"
            order={10 + idx}
            waveTotal={14}
            waitForBoot
            className={`${idx > 0 ? 'md:border-l md:border-[#1B3627] md:pl-6' : ''} ${
              idx % 2 === 1 ? 'border-l border-[#1B3627] pl-4 sm:pl-6' : 'px-4 sm:px-0 sm:pr-4'
            } ${idx === 0 ? 'md:pl-6' : ''} ${idx >= 2 ? 'border-t border-[#1B3627] md:border-t-0' : ''}`}
          >
            <div className="py-5 sm:py-6">
              <p className="font-mono text-3xl font-extrabold tabular-nums text-[#4ADE80] sm:text-4xl">
                {metric.value}
              </p>
              <p className="mt-1 font-mono text-[11px] leading-snug text-[#A7F3D0]/80 sm:text-xs">
                {metric.label}
              </p>
            </div>
          </BlueprintNode>
        ))}
      </div>
    </section>
  );
}
