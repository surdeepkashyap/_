import { useEffect, useState } from 'react';
import { ArrowUpRight, Play, X } from 'lucide-react';
import type { ProjectItem } from '../data/portfolioData';
import { runProjectSandbox } from '../utils/portfolioLogic';
import { SchematicArt } from './SchematicArt';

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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040806]/90 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-project-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto border border-[#22C55E]/60 bg-[#08100C] p-4 sm:p-6">
        <div className="flex items-start justify-between gap-4 border-b border-[#1B3627] pb-3">
          <div>
            <p className="font-mono text-xs text-[#FACC15]">
              {project.category} · {project.status} · {project.year}
            </p>
            <h3
              id="modal-project-title"
              className="mt-1 font-mono text-xl font-extrabold tracking-tight text-[#ECFDF5] sm:text-2xl"
            >
              {project.title.toUpperCase()}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="inline-flex h-11 w-11 touch-manipulation shrink-0 items-center justify-center border border-[#1B3627] text-[#A7F3D0] transition-colors hover:border-[#22C55E] hover:text-[#4ADE80]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="my-4 border border-[#1B3627] bg-[#040806] px-4 py-2">
          <div className="mx-auto max-w-[280px]">
            <SchematicArt kind={project.schematic} />
          </div>
        </div>

        <p className="font-mono text-xs leading-relaxed text-[#D1FAE5] sm:text-sm">
          {project.summary}
        </p>
        <p className="mt-2 font-mono text-xs text-[#22D3EE]">Measured impact: {project.impact}</p>

        <div className="mt-4">
          <h4 className="font-mono text-xs uppercase tracking-wider text-[#6EE7B7]">
            $ cat ./architecture.steps
          </h4>
          <ol className="mt-2 space-y-1.5 border border-[#1B3627] bg-[#040806] p-3.5 font-mono text-xs text-[#A7F3D0]">
            {project.architectureSteps.map((step, index) => (
              <li key={step} className="flex gap-3">
                <span className="font-bold text-[#FACC15]">0{index + 1}.</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* Interactive Simulation Sandbox */}
        <div className="mt-4 border border-[#1B3627] bg-[#040806] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-mono text-xs uppercase tracking-wider text-[#4ADE80]">
              $ ./inference_sandbox --interactive
            </h4>
            <span className="font-mono text-[11px] text-[#6EE7B7]/70">local simulation</span>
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
              className="w-full resize-none border border-[#1B3627] bg-[#08100C] px-3 py-2 font-mono text-base leading-relaxed text-[#ECFDF5] focus:border-[#22C55E] focus:outline-none sm:text-xs"
            />
            <button
              type="submit"
              className="inline-flex min-h-[44px] touch-manipulation shrink-0 items-center justify-center gap-2 whitespace-nowrap bg-[#22C55E] px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-[#040806] transition-colors hover:bg-[#4ADE80]"
            >
              <Play className="h-3.5 w-3.5" />
              {project.demoLabel}
            </button>
          </form>

          {result && (
            <div className="mt-3 border-t border-[#1B3627] pt-3">
              <p className="font-mono text-xs font-semibold text-[#ECFDF5]">{result.headline}</p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {result.metrics.map((m) => (
                  <div key={m.label} className="border border-[#1B3627] bg-[#08100C] p-2">
                    <p className="font-mono text-[10px] uppercase text-[#6EE7B7]/75">{m.label}</p>
                    <p className="font-mono text-xs font-semibold tabular-nums text-[#22D3EE]">
                      {m.value}
                    </p>
                  </div>
                ))}
              </div>
              <ul className="mt-2.5 space-y-1 font-mono text-[11px] text-[#A7F3D0]/85">
                {result.outputLines.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#1B3627] pt-4">
          <p className="font-mono text-xs text-[#6EE7B7]">{project.stack.join(' · ')}</p>
          <a
            href={project.repoUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[42px] touch-manipulation shrink-0 items-center gap-1.5 whitespace-nowrap border border-[#1B3627] px-4 py-2 font-mono text-xs font-semibold text-[#ECFDF5] transition-colors hover:border-[#22C55E] hover:text-[#4ADE80]"
          >
            View GitHub
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
