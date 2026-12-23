import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useBlueprintBuild } from '../context/BlueprintBuildContext';
import { BlueprintNode } from './BlueprintNode';

const NAV_ITEMS = [
  { label: 'about.tsx', href: '#about', dot: 'bg-[#E5C07B]', hover: 'hover:text-[#E5C07B]' },
  { label: 'pipeline.py', href: '#pipeline', dot: 'bg-[#56B6C2]', hover: 'hover:text-[#56B6C2]' },
  { label: 'journey.log', href: '#journey', dot: 'bg-[#C678DD]', hover: 'hover:text-[#C678DD]' },
  { label: 'shipped.ts', href: '#projects', dot: 'bg-[#61AFEF]', hover: 'hover:text-[#61AFEF]' },
  { label: 'contact.sh', href: '#contact', dot: 'bg-[#98C379]', hover: 'hover:text-[#98C379]' },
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
      className={`sticky top-0 z-50 border-b border-[#263040] bg-[#0D1117]/95 transition-opacity duration-200 md:backdrop-blur-md ${
        hiddenForBoot ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
        {/* Zone 1: VS Code / Multi-Color Shell Prompt Brand */}
        <BlueprintNode tag="a" order={0} waveTotal={7} waitForBoot>
          <a
            href="#about"
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap font-mono text-sm font-bold tracking-tight sm:text-base"
          >
            <span className="hidden items-center gap-1.5 sm:inline-flex" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F56]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#FFBD2E]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#27C93F]" />
            </span>
            <span className="text-[#98C379]">surdeep@ml</span>
            <span className="text-[#7D8590]">:</span>
            <span className="text-[#61AFEF]">~/portfolio</span>
            <span className="text-[#C678DD]">$</span>
            <span className="terminal-cursor inline-block h-4 w-2 bg-[#61AFEF]" aria-hidden="true" />
          </a>
        </BlueprintNode>

        {/* Zone 2: Editor Tabs Navigation */}
        <nav className="hidden items-center gap-5 lg:flex" aria-label="Main navigation">
          {NAV_ITEMS.map((item, idx) => (
            <BlueprintNode key={item.href} tag="a" order={idx + 1} waveTotal={7} waitForBoot>
              <a
                href={item.href}
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap font-mono text-xs font-medium text-[#9CA3AF] transition-colors ${item.hover}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${item.dot}`} aria-hidden="true" />
                {item.label}
              </a>
            </BlueprintNode>
          ))}
        </nav>

        {/* Zone 3: 1 Primary Action + Mobile Touch Drawer Trigger */}
        <div className="flex shrink-0 items-center gap-3">
          <BlueprintNode tag="button" order={6} waveTotal={7} waitForBoot flashYellow>
            <a
              href="#contact"
              className="hidden min-h-[38px] shrink-0 items-center gap-1 whitespace-nowrap bg-[#61AFEF] px-4 py-2 font-mono text-xs font-bold tracking-wide text-[#0D1117] transition-colors hover:bg-[#79C0FF] md:inline-flex"
            >
              <span>$</span>
              <span>./contact</span>
            </a>
          </BlueprintNode>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-11 w-11 touch-manipulation items-center justify-center border border-[#263040] bg-[#11161F] text-[#61AFEF] transition-colors hover:border-[#61AFEF] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[#263040] bg-[#0D1117] px-4 py-3 lg:hidden"
        >
          <div className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] touch-manipulation items-center justify-between border border-[#263040] bg-[#11161F] px-3.5 font-mono text-sm font-medium text-[#E6EDF3] transition-colors active:bg-[#161B22]"
              >
                <span className="flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${item.dot}`} aria-hidden="true" />
                  <span className="text-[#C678DD]">open</span>
                  <span className="text-[#98C379]">&quot;{item.label}&quot;</span>
                </span>
                <span className="text-xs text-[#61AFEF]">&rarr;</span>
              </a>
            ))}
            <a
              href="#contact"
              onClick={() => setMobileOpen(false)}
              className="mt-1.5 flex min-h-[46px] touch-manipulation items-center justify-center bg-[#61AFEF] px-4 font-mono text-xs font-bold uppercase tracking-wider text-[#0D1117]"
            >
              $ ./contact --open
            </a>
          </div>
        </nav>
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-transparent"
      >
        <div
          className="h-full bg-gradient-to-r from-[#C678DD] via-[#61AFEF] to-[#98C379] transition-[width] duration-75"
          style={{ width: `${Math.round(pageProgress * 100)}%` }}
        />
      </div>
    </header>
  );
}
