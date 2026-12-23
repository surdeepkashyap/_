import { useCallback, useMemo, useState } from 'react';
import {
  SHIPPED_PROJECTS,
  type ProjectCategory,
  type ProjectItem,
} from './data/portfolioData';
import {
  BuilderDronesOverlay,
  type BlueprintTargetRect,
} from './components/BuilderDronesOverlay';
import { HeroSection } from './components/HeroSection';
import { JourneySection } from './components/JourneySection';
import { Navbar } from './components/Navbar';
import { ParticleFinaleSection } from './components/ParticleFinaleSection';
import { ProjectModal } from './components/ProjectModal';
import { ProjectsSection } from './components/ProjectsSection';
import { Scroll3DRibbon } from './components/Scroll3DRibbon';
import { Scroll3DShowcase } from './components/Scroll3DShowcase';
import { SpatialDepthBackdrop } from './components/SpatialDepthBackdrop';
import { TechStackSection } from './components/TechStackSection';
import { TestimonialsSection } from './components/TestimonialsSection';

export function App() {
  const skipIntro = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  }, []);

  const [buildKey, setBuildKey] = useState(1);
  const [introComplete, setIntroComplete] = useState(skipIntro);
  const [activeRect, setActiveRect] = useState<BlueprintTargetRect | null>(null);
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('All');
  const [selectedTech, setSelectedTech] = useState<string | null>(null);
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);

  const handleReplayBuild = useCallback(() => {
    setIntroComplete(false);
    setBuildKey((prev) => prev + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleBuildComplete = useCallback(() => {
    setIntroComplete(true);
  }, []);

  const handleConstructRect = useCallback((rect: BlueprintTargetRect | null) => {
    setActiveRect(rect);
  }, []);

  return (
    <div
      className="relative min-h-screen text-zinc-100"
      data-build-state={introComplete ? 'built' : 'building'}
    >
      <SpatialDepthBackdrop />

      <BuilderDronesOverlay
        buildKey={buildKey}
        activeRect={activeRect}
        skipIntro={skipIntro && buildKey === 1}
        onBuildComplete={handleBuildComplete}
      />

      <Navbar />

      <main className="relative z-10">
        <HeroSection
          buildKey={buildKey}
          instant={skipIntro && buildKey === 1}
          onReplayBuild={handleReplayBuild}
          onConstructRect={handleConstructRect}
        />

        <Scroll3DShowcase />

        <JourneySection
          buildKey={buildKey}
          instant={skipIntro && buildKey === 1}
          onConstructRect={handleConstructRect}
        />

        <Scroll3DRibbon />

        <ProjectsSection
          projects={SHIPPED_PROJECTS}
          activeCategory={activeCategory}
          selectedTech={selectedTech}
          buildKey={buildKey}
          instant={skipIntro && buildKey === 1}
          onSelectCategory={setActiveCategory}
          onClearTech={() => setSelectedTech(null)}
          onOpenProject={setActiveProject}
          onConstructRect={handleConstructRect}
        />

        <TechStackSection
          selectedTech={selectedTech}
          buildKey={buildKey}
          instant={skipIntro && buildKey === 1}
          onSelectTech={setSelectedTech}
          onConstructRect={handleConstructRect}
        />

        <TestimonialsSection
          buildKey={buildKey}
          instant={skipIntro && buildKey === 1}
          onConstructRect={handleConstructRect}
        />

        <ParticleFinaleSection
          buildKey={buildKey}
          instant={skipIntro && buildKey === 1}
          onConstructRect={handleConstructRect}
        />
      </main>

      <footer className="relative z-10 border-t border-zinc-800/80 bg-[#050505] py-8">
        <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-4 px-6 text-xs text-zinc-500 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} Surdeep Kashyap Panda. All rights reserved.</p>
          <a
            href="#about"
            className="font-mono text-zinc-400 transition-colors hover:text-[#F2B705]"
          >
            Back to top
          </a>
        </div>
      </footer>

      <ProjectModal project={activeProject} onClose={() => setActiveProject(null)} />
    </div>
  );
}

export default App;
