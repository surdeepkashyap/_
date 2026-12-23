import { useEffect, useState } from 'react';
import { ArrowUpRight, Play, X } from 'lucide-react';
import type { ProjectItem } from '../data/portfolioData';
import { runProjectSandbox } from '../utils/portfolioLogic';
import { SchematicArt } from './SchematicArt';
import { SyntaxText } from './SyntaxText';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  const [input, setInput] = useState('');
  const [result, setResult] = useState<ReturnType<typeof runProjectSandbox> | null>(null);

  useEffect(() => {
    if (!project) return;
    setInput(project.defaultInput);
    setResult(runProjectSandbox(project.id, project.defaultInput));
  }, [project]);

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  const handleRun = (e: React.FormEvent) => {
    e.preventDefault();
    setResult(runProjectSandbox(project.id, input));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D1117]/90 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-project-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto border border-[#61AFEF]/60 bg-[#11161F] p-4 sm:p-6">
        <div className="flex items-start justify-between gap-4 border-b border-[#263040] pb-3">
          <div>
            <p className="font-mono text-xs">
              <span className="text-[#C678DD]">{project.category}</span>
              <span className="text-[#8B949E]"> · </span>
              <span className="text-[#E5C07B]">{project.status}</span>
              <span className="text-[#8B949E]"> · </span>
              <span className="text-[#D19A66]">{project.year}</span>
            </p>
            <h3
              id="modal-project-title"
              className="mt-1 font-mono text-xl font-extrabold tracking-tight text-[#E6EDF3] sm:text-2xl"
            >
              {project.title.toUpperCase()}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="inline-flex h-11 w-11 touch-manipulation shrink-0 items-center justify-center border border-[#263040] text-[#9CA3AF] transition-colors hover:border-[#61AFEF] hover:text-[#61AFEF]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="my-4 border border-[#263040] bg-[#0D1117] px-4 py-2">
          <div className="mx-auto max-w-[280px]">
            <SchematicArt kind={project.schematic} />
          </div>
        </div>

        <p className="font-mono text-xs leading-relaxed text-[#D1D9E4] sm:text-sm">
          <SyntaxText text={project.summary} />
        </p>
        <p className="mt-2 font-mono text-xs text-[#98C379]">
          <span className="text-[#56B6C2]">Measured impact:</span>{' '}
          <SyntaxText text={project.impact} />
        </p>

        <div className="mt-4">
          <h4 className="font-mono text-xs uppercase tracking-wider">
            <span className="text-[#C678DD]">$</span>{' '}
            <span className="text-[#61AFEF]">cat</span>{' '}
            <span className="text-[#98C379]">./architecture.steps</span>
          </h4>
          <ol className="mt-2 space-y-1.5 border border-[#263040] bg-[#0D1117] p-3.5 font-mono text-xs text-[#D1D9E4]">
            {project.architectureSteps.map((step, index) => (
              <li key={step} className="flex gap-3">
                <span className="font-bold text-[#D19A66]">0{index + 1}.</span>
                <span>
                  <SyntaxText text={step} />
                </span>
              </li>
            ))}
          </ol>
        </div>

        {/* Interactive Simulation Sandbox */}
        <div className="mt-4 border border-[#263040] bg-[#0D1117] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-mono text-xs uppercase tracking-wider">
              <span className="text-[#C678DD]">$</span>{' '}
              <span className="text-[#61AFEF]">./inference_sandbox</span>{' '}
              <span className="text-[#56B6C2]">--interactive</span>
            </h4>
            <span className="font-mono text-[11px] text-[#8B949E]">local simulation</span>
          </div>

          <form onSubmit={handleRun} className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:items-stretch">
            <label htmlFor="sandbox-input" className="sr-only">
              Sample model input
            </label>
            <textarea
              id="sandbox-input"
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="w-full resize-none border border-[#263040] bg-[#11161F] px-3 py-2 font-mono text-base leading-relaxed text-[#E6EDF3] focus:border-[#61AFEF] focus:outline-none sm:text-xs"
            />
            <button
              type="submit"
              className="inline-flex min-h-[44px] touch-manipulation shrink-0 items-center justify-center gap-2 whitespace-nowrap bg-[#61AFEF] px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-[#0D1117] transition-colors hover:bg-[#79C0FF]"
            >
              <Play className="h-3.5 w-3.5" />
              {project.demoLabel}
            </button>
          </form>

          {result && (
            <div className="mt-3 border-t border-[#263040] pt-3">
              <p className="font-mono text-xs font-semibold text-[#98C379]">{result.headline}</p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {result.metrics.map((m) => (
                  <div key={m.label} className="border border-[#263040] bg-[#11161F] p-2">
                    <p className="font-mono text-[10px] uppercase text-[#9CA3AF]">{m.label}</p>
                    <p className="font-mono text-xs font-semibold tabular-nums text-[#E5C07B]">
                      {m.value}
                    </p>
                  </div>
                ))}
              </div>
              <ul className="mt-2.5 space-y-1 font-mono text-[11px] text-[#D1D9E4]">
                {result.outputLines.map((line) => (
                  <li key={line}>
                    <SyntaxText text={line} />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#263040] pt-4">
          <p className="font-mono text-xs text-[#56B6C2]">{project.stack.join(' · ')}</p>
          <a
            href={project.repoUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[42px] touch-manipulation shrink-0 items-center gap-1.5 whitespace-nowrap border border-[#263040] px-4 py-2 font-mono text-xs font-semibold text-[#E5C07B] transition-colors hover:border-[#61AFEF] hover:text-[#61AFEF]"
          >
            View GitHub
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
