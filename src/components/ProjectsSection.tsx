import { ArrowUpRight, X } from 'lucide-react';
import type { ProjectCategory, ProjectItem } from '../data/portfolioData';
import { filterProjects } from '../utils/portfolioLogic';
import { BlueprintNode } from './BlueprintNode';
import { ParallaxTiltCard } from './ParallaxTiltCard';
import { SchematicArt } from './SchematicArt';
import { SyntaxText } from './SyntaxText';

interface ProjectsSectionProps {
  projects: ProjectItem[];
  activeCategory: ProjectCategory;
  selectedTech: string | null;
  onSelectCategory: (category: ProjectCategory) => void;
  onClearTech: () => void;
  onOpenProject: (project: ProjectItem) => void;
}

const CATEGORIES: ProjectCategory[] = ['All', 'NLP & LLMs', 'Computer Vision', 'MLOps'];

export function ProjectsSection({
  projects,
  activeCategory,
  selectedTech,
  onSelectCategory,
  onClearTech,
  onOpenProject,
}: ProjectsSectionProps) {
  const filtered = filterProjects(projects, activeCategory, selectedTech);
  const totalNodes = 3 + filtered.length * 3;

  return (
    <section id="projects" className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 md:py-20">
      <div className="flex flex-col justify-between gap-6 border-b border-[#263040] pb-6 md:flex-row md:items-end">
        <div>
          <BlueprintNode tag="h2" order={0} waveTotal={totalNodes}>
            <div>
              <p className="font-mono text-xs">
                <span className="text-[#C678DD]">$</span>{' '}
                <span className="text-[#61AFEF]">ls</span>{' '}
                <span className="text-[#56B6C2]">-la</span>{' '}
                <span className="text-[#98C379]">./deployments</span>{' '}
                <span className="ml-2 hidden text-[11px] text-[#8B949E] sm:inline">
                  drwxr-xr-x surdeep ml
                </span>
              </p>
              <h2 className="mt-2 font-mono text-3xl font-extrabold tracking-tight text-[#E6EDF3] sm:text-4xl">
                THINGS I&apos;VE SHIPPED
              </h2>
            </div>
          </BlueprintNode>
          <BlueprintNode tag="p" order={1} waveTotal={totalNodes} className="mt-2">
            <p className="font-mono text-xs text-[#B8C3D1] sm:text-sm">
              <SyntaxText text="Production ML services, computer vision apps, and AI tools I've built end-to-end." />
            </p>
          </BlueprintNode>
        </div>

        <BlueprintNode tag="div" order={2} waveTotal={totalNodes}>
          <div
            className="flex flex-wrap items-center gap-1 border border-[#263040] bg-[#11161F] p-1"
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
                  className={`min-h-[38px] touch-manipulation shrink-0 whitespace-nowrap px-3.5 py-2 font-mono text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#61AFEF] text-[#0D1117]'
                      : 'text-[#9CA3AF] hover:text-[#E6EDF3]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </BlueprintNode>
      </div>

      {selectedTech && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border border-[#263040] bg-[#11161F] px-4 py-2.5 text-xs">
          <span className="font-mono text-[#D1D9E4]">
            <span className="text-[#56B6C2]">--filter</span>=
            <span className="text-[#98C379]">&quot;{selectedTech}&quot;</span> ({filtered.length}{' '}
            {filtered.length === 1 ? 'match' : 'matches'})
          </span>
          <button
            type="button"
            onClick={onClearTech}
            className="inline-flex min-h-[36px] touch-manipulation items-center gap-1 font-mono text-[#E06C75] transition-colors hover:text-[#E6EDF3]"
          >
            <X className="h-3.5 w-3.5" />
            clear
          </button>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="mt-8 border border-[#263040] bg-[#11161F] p-10 text-center">
          <p className="font-mono text-sm text-[#D1D9E4]">
            0 matches for filter ({activeCategory} + {selectedTech}).
          </p>
          <button
            type="button"
            onClick={() => {
              onSelectCategory('All');
              onClearTech();
            }}
            className="mt-4 min-h-[44px] touch-manipulation bg-[#61AFEF] px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-[#0D1117]"
          >
            reset_filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project, index) => {
            const baseOrder = 3 + index * 3;
            return (
              <ParallaxTiltCard
                key={project.id}
                depth={0.25 + (index % 3) * 0.22}
                className="flex"
              >
                <article className="group flex w-full flex-col justify-between border border-[#263040] bg-[#11161F] transition-colors hover:border-[#61AFEF]">
                  <div>
                    <div className="flex items-center justify-between border-b border-[#263040] bg-[#161B22] px-4 py-2 font-mono text-[10px]">
                      <span className="truncate pr-2">
                        <span className="mr-1.5 hidden text-[#4ADE80]/80 sm:inline">-rwxr-xr-x</span>
                        <span className="text-[#C678DD]">pid-0{index + 1}</span>
                        <span className="text-[#8B949E]"> · </span>
                        <span className="text-[#61AFEF]">{project.id}.py</span>
                      </span>
                      <span className="shrink-0 text-[#E5C07B]">{project.status}</span>
                    </div>

                    <BlueprintNode tag="div" order={baseOrder} waveTotal={totalNodes} typeText={false}>
                      <div className="border-b border-[#263040] bg-[#0D1117] px-4 py-3">
                        <SchematicArt kind={project.schematic} />
                      </div>
                    </BlueprintNode>

                    <div className="p-5 sm:p-6">
                      <BlueprintNode tag="h3" order={baseOrder + 1} waveTotal={totalNodes}>
                        <p className="font-mono text-[11px]">
                          <span className="text-[#C678DD]">{project.category}</span>
                          <span className="text-[#8B949E]" aria-hidden="true"> · </span>
                          <span className="tabular-nums text-[#D19A66]">{project.year}</span>
                        </p>

                        <h3 className="mt-2 font-mono text-lg font-bold leading-snug tracking-tight text-[#E6EDF3] sm:text-xl">
                          {project.title.toUpperCase()}
                        </h3>

                        <p className="mt-2 font-mono text-xs leading-relaxed text-[#D1D9E4]">
                          <SyntaxText text={project.summary} />
                        </p>
                      </BlueprintNode>
                    </div>
                  </div>

                  <BlueprintNode tag="div" order={baseOrder + 2} waveTotal={totalNodes} flashYellow>
                    <div className="border-t border-[#263040] px-5 py-4 sm:px-6">
                      <p className="font-mono text-[11px] text-[#56B6C2]">
                        {project.stack.join(' · ')}
                      </p>
                      <div className="mt-3 flex items-center justify-between gap-4">
                        <button
                          type="button"
                          onClick={() => onOpenProject(project)}
                          className="inline-flex min-h-[40px] touch-manipulation shrink-0 items-center gap-1.5 whitespace-nowrap font-mono text-xs font-bold uppercase tracking-wider text-[#61AFEF] transition-colors hover:text-[#98C379]"
                        >
                          <span className="text-[#C678DD]">$</span> ./inspect_live
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex min-h-[40px] touch-manipulation shrink-0 items-center whitespace-nowrap font-mono text-xs text-[#E5C07B] transition-colors hover:text-[#E6EDF3]"
                        >
                          [src]
                        </a>
                      </div>
                    </div>
                  </BlueprintNode>
                </article>
              </ParallaxTiltCard>
            );
          })}
        </div>
      )}
    </section>
  );
}
