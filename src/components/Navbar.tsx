import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useBlueprintBuild } from '../context/BlueprintBuildContext';
import { BlueprintNode } from './BlueprintNode';

const NAV_ITEMS = [
  { label: 'About', href: '#about' },
  { label: 'Pipeline', href: '#pipeline' },
  { label: 'Journey', href: '#journey' },
  { label: 'Projects', href: '#projects' },
  { label: 'Contact', href: '#contact' },
];

export function Navbar() {
  const { instant, bootPhase } = useBlueprintBuild();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pageProgress, setPageProgress] = useState(0);

  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setPageProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  const hiddenForBoot = !instant && bootPhase === 'booting';

  return (
    <header
      className={`sticky top-0 z-50 border-b border-zinc-800/80 bg-[#050505]/90 backdrop-blur-md transition-opacity duration-200 ${
        hiddenForBoot ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <BlueprintNode tag="a" order={0} waveTotal={7} waitForBoot>
          <a
            href="#about"
            className="shrink-0 whitespace-nowrap font-[family-name:var(--font-display)] text-2xl font-bold tracking-wide text-zinc-100 transition-colors hover:text-[#F2B705]"
          >
            SURDEEP KASHYAP
          </a>
        </BlueprintNode>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="Main navigation">
          {NAV_ITEMS.map((item, idx) => (
            <BlueprintNode key={item.href} tag="a" order={idx + 1} waveTotal={7} waitForBoot>
              <a
                href={item.href}
                className="shrink-0 whitespace-nowrap text-sm font-medium text-zinc-400 transition-colors hover:text-zinc-100"
              >
                {item.label}
              </a>
            </BlueprintNode>
          ))}
        </nav>

        {/* Zone 3: 1 Primary Action + Mobile Menu Trigger */}
        <div className="flex shrink-0 items-center gap-3">
          <BlueprintNode tag="button" order={6} waveTotal={7} waitForBoot flashYellow>
            <a
              href="#contact"
              className="hidden shrink-0 whitespace-nowrap bg-[#F2B705] px-4 py-2 text-xs font-bold uppercase tracking-wider text-black transition-colors hover:bg-[#facc15] md:inline-flex"
            >
              Let&apos;s Talk
            </a>
          </BlueprintNode>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center border border-zinc-800 text-zinc-200 transition-colors hover:border-[#F2B705] hover:text-[#F2B705] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-zinc-800 bg-[#050505] px-6 py-4 md:hidden"
        >
          <div className="flex flex-col gap-3">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-2 text-sm font-medium text-zinc-300 transition-colors hover:text-[#F2B705]"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#contact"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex justify-center bg-[#F2B705] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-black"
            >
              Let&apos;s Talk
            </a>
          </div>
        </nav>
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-transparent"
      >
        <div
          className="h-full bg-[#F2B705] transition-[width] duration-75"
          style={{ width: `${Math.round(pageProgress * 100)}%` }}
        />
      </div>
    </header>
  );
}
