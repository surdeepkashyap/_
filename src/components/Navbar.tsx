import { useEffect, useState } from 'react';
import { Menu, Terminal, X } from 'lucide-react';
import { useBlueprintBuild } from '../context/BlueprintBuildContext';
import { BlueprintNode } from './BlueprintNode';

const NAV_ITEMS = [
  { label: './about', href: '#about' },
  { label: './pipeline', href: '#pipeline' },
  { label: './journey', href: '#journey' },
  { label: './projects', href: '#projects' },
  { label: './contact', href: '#contact' },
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
      className={`sticky top-0 z-50 border-b border-[#1B3627] bg-[#040806]/95 transition-opacity duration-200 md:backdrop-blur-md ${
        hiddenForBoot ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
        {/* Zone 1: Terminal Prompt Brand */}
        <BlueprintNode tag="a" order={0} waveTotal={7} waitForBoot>
          <a
            href="#about"
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap font-mono text-sm font-bold tracking-tight text-[#4ADE80] transition-colors hover:text-[#FACC15] sm:text-base"
          >
            <Terminal className="h-4 w-4 text-[#22C55E]" />
            <span>surdeep@ml:~</span>
            <span className="terminal-cursor inline-block h-4 w-2 bg-[#4ADE80]" aria-hidden="true" />
          </a>
        </BlueprintNode>

        {/* Zone 2: 5 concise single-line terminal path links */}
        <nav className="hidden items-center gap-6 lg:flex" aria-label="Main navigation">
          {NAV_ITEMS.map((item, idx) => (
            <BlueprintNode key={item.href} tag="a" order={idx + 1} waveTotal={7} waitForBoot>
              <a
                href={item.href}
                className="shrink-0 whitespace-nowrap font-mono text-xs font-medium text-[#6EE7B7]/80 transition-colors hover:text-[#4ADE80]"
              >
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
              className="hidden min-h-[38px] shrink-0 items-center whitespace-nowrap border border-[#22C55E] bg-[#22C55E] px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-[#040806] transition-colors hover:bg-[#4ADE80] md:inline-flex"
            >
              $ ./contact
            </a>
          </BlueprintNode>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-11 w-11 touch-manipulation items-center justify-center border border-[#1B3627] bg-[#08100C] text-[#4ADE80] transition-colors hover:border-[#22C55E] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[#1B3627] bg-[#040806] px-4 py-3 lg:hidden"
        >
          <div className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] touch-manipulation items-center justify-between border border-[#1B3627]/60 bg-[#08100C] px-3.5 font-mono text-sm font-medium text-[#A7F3D0] transition-colors active:bg-[#1B3627] hover:border-[#22C55E] hover:text-[#4ADE80]"
              >
                <span>$ cd {item.label}</span>
                <span className="text-xs text-[#22C55E]">&rarr;</span>
              </a>
            ))}
            <a
              href="#contact"
              onClick={() => setMobileOpen(false)}
              className="mt-1.5 flex min-h-[46px] touch-manipulation items-center justify-center bg-[#22C55E] px-4 font-mono text-xs font-bold uppercase tracking-wider text-[#040806]"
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
          className="h-full bg-[#22C55E] transition-[width] duration-75"
          style={{ width: `${Math.round(pageProgress * 100)}%` }}
        />
      </div>
    </header>
  );
}
