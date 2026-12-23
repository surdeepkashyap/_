import { ArrowUpRight, X } from 'lucide-react';
import type { ProjectCategory, ProjectItem } from '../data/portfolioData';
import { filterProjects } from '../utils/portfolioLogic';
import { BlueprintBlock } from './BlueprintBlock';
import type { BlueprintTargetRect } from './BuilderDronesOverlay';
import { ParallaxTiltCard } from './ParallaxTiltCard';
import { SchematicArt } from './SchematicArt';

interface ProjectsSectionProps {
  projects: ProjectItem[];
  activeCategory: ProjectCategory;
  selectedTech: string | null;
  buildKey: number;
  instant: boolean;
  onSelectCategory: (category: ProjectCategory) => void;
  onClearTech: () => void;
  onOpenProject: (project: ProjectItem) => void;
  onConstructRect: (rect: BlueprintTargetRect | null) => void;
}

const CATEGORIES: ProjectCategory[] = ['All', 'NLP & LLMs', 'Computer Vision', 'MLOps'];

export function ProjectsSection({
  projects,
  activeCategory,
  selectedTech,
  buildKey,
  instant,
  onSelectCategory,
  onClearTech,
  onOpenProject,
  onConstructRect,
}: ProjectsSectionProps) {
  const filtered = filterProjects(projects, activeCategory, selectedTech);

  return (
    <section id="projects" className="mx-auto max-w-[1200px] px-6 py-20">
      <BlueprintBlock
        label="PROJECTS_GRID"
        buildKey={buildKey}
        instant={instant}
        onConstructRect={onConstructRect}
      >
        <div className="flex flex-col justify-between gap-6 border-b border-zinc-800 pb-6 md:flex-row md:items-end">
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-5xl font-extrabold tracking-tight text-zinc-100 sm:text-6xl">
              THINGS I&apos;VE SHIPPED
            </h2>
            <p className="mt-2 text-sm text-zinc-400">
              Production ML services, computer vision apps, and AI tools I&apos;ve built end-to-end.
            </p>
          </div>

          <div
            className="flex flex-wrap items-center gap-1 bg-zinc-900/90 p-1"
            role="group"
            aria-label="Filter projects by category"
          >
            {CATEGORIES.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => onSelectCategory(category)}
                  aria-pressed={isActive}
                  className={`shrink-0 whitespace-nowrap px-3.5 py-2 text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#F2B705] text-black'
                      : 'text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {selectedTech && (
          <div className="mt-5 flex items-center justify-between border border-zinc-800 bg-[#0B0B0D] px-4 py-2.5 text-xs">
            <span className="font-mono text-zinc-300">
              Filtering stack: <strong className="text-[#F2B705]">{selectedTech}</strong> ({filtered.length}{' '}
              {filtered.length === 1 ? 'project' : 'projects'})
            </span>
            <button
              type="button"
              onClick={onClearTech}
              className="inline-flex items-center gap-1 font-mono text-zinc-400 transition-colors hover:text-zinc-100"
            >
              <X className="h-3.5 w-3.5" />
              Clear stack filter
            </button>
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="mt-8 border border-zinc-800 bg-[#0B0B0D] p-10 text-center">
            <p className="text-sm text-zinc-300">
              No shipped projects match the combined filter ({activeCategory} + {selectedTech}).
            </p>
            <button
              type="button"
              onClick={() => {
                onSelectCategory('All');
                onClearTech();
              }}
              className="mt-4 bg-[#F2B705] px-4 py-2 text-xs font-bold uppercase tracking-wider text-black"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((project, index) => (
              <ParallaxTiltCard
                key={project.id}
                depth={0.25 + (index % 3) * 0.22}
                className="flex"
              >
                <article className="group flex w-full flex-col justify-between border border-zinc-800 bg-[#0B0B0D] transition-colors hover:border-[#F2B705]">
                  <div>
                    <div className="border-b border-zinc-800/80 bg-[#08080A] px-4 py-3">
                      <SchematicArt kind={project.schematic} />
                    </div>

                    <div className="p-6">
                      <p className="font-mono text-xs text-zinc-400">
                        <span>{project.category}</span>
                        <span aria-hidden="true"> · </span>
                        <span className="text-[#F2B705]">{project.status}</span>
                        <span aria-hidden="true"> · </span>
                        <span className="tabular-nums">{project.year}</span>
                      </p>

                      <h3 className="mt-2 font-[family-name:var(--font-display)] text-[26px] font-bold leading-tight tracking-wide text-zinc-100">
                        {project.title.toUpperCase()}
                      </h3>

                      <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                        {project.summary}
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-zinc-800/80 px-6 py-4">
                    <p className="font-mono text-[11px] text-zinc-400">
                      {project.stack.join(' · ')}
                    </p>
                    <div className="mt-4 flex items-center justify-between gap-4">
                      <button
                        type="button"
                        onClick={() => onOpenProject(project)}
                        className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-bold uppercase tracking-wider text-[#F2B705] transition-colors hover:text-[#facc15]"
                      >
                        Inspect &amp; Test Live
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="shrink-0 whitespace-nowrap font-mono text-xs text-zinc-400 transition-colors hover:text-zinc-100"
                      >
                        Source
                      </a>
                    </div>
                  </div>
                </article>
              </ParallaxTiltCard>
            ))}
          </div>
        )}
      </BlueprintBlock>
    </section>
  );
}
