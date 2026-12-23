import { useCallback, useMemo, useState } from 'react';
import {
  SHIPPED_PROJECTS,
  type ProjectCategory,
  type ProjectItem,
} from './data/portfolioData';
import { BlueprintBuildProvider } from './context/BlueprintBuildContext';
import { BuilderDronesOverlay } from './components/BuilderDronesOverlay';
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

import { readWindowPerformanceProfile } from './utils/deviceProfile';

export function App() {
  const skipIntro = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  }, []);

  const [buildKey, setBuildKey] = useState(1);
  const [introComplete, setIntroComplete] = useState(
    () => skipIntro || readWindowPerformanceProfile().tier === 'lite'
  );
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

  return (
    <BlueprintBuildProvider
      buildKey={buildKey}
      skipIntro={skipIntro && buildKey === 1}
      onBuildComplete={handleBuildComplete}
    >
      <div
        className="relative min-h-screen text-[#E6EDF3]"
        data-build-state={introComplete ? 'built' : 'building'}
      >
        <SpatialDepthBackdrop />
        <BuilderDronesOverlay />

        <Navbar />

        <main className="relative z-10">
          <HeroSection onReplayBuild={handleReplayBuild} />

          <Scroll3DShowcase />

          <JourneySection />

          <Scroll3DRibbon />

          <ProjectsSection
            projects={SHIPPED_PROJECTS}
            activeCategory={activeCategory}
            selectedTech={selectedTech}
            onSelectCategory={setActiveCategory}
            onClearTech={() => setSelectedTech(null)}
            onOpenProject={setActiveProject}
          />

          <TechStackSection
            selectedTech={selectedTech}
            onSelectTech={setSelectedTech}
          />

          <TestimonialsSection />

          <ParticleFinaleSection />
        </main>

        <footer className="relative z-10 border-t border-[#263040] bg-[#0D1117] py-8">
          <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-4 px-4 font-mono text-xs text-[#9CA3AF] sm:flex-row sm:px-6">
            <p>&copy; {new Date().getFullYear()} Surdeep Kashyap Panda. All rights reserved.</p>
            <p className="text-[11px] text-[#8B949E]">
              <span className="text-[#4ADE80]">[ OK ]</span> Linux x86_64 · systemd · CUDA
            </p>
            <a
              href="#about"
              className="inline-flex min-h-[36px] touch-manipulation items-center gap-1 font-mono text-[#61AFEF] transition-colors hover:text-[#98C379]"
            >
              <span className="text-[#C678DD]">$</span> cd ~/top
            </a>
          </div>
        </footer>

        <ProjectModal project={activeProject} onClose={() => setActiveProject(null)} />
      </div>
    </BlueprintBuildProvider>
  );
}

export default App;
