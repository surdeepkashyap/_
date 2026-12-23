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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-project-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto border border-zinc-700 bg-[#0B0B0D] p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4 border-b border-zinc-800 pb-3">
          <div>
            <p className="font-mono text-xs text-[#F2B705]">
              {project.category} · {project.status} · {project.year}
            </p>
            <h3
              id="modal-project-title"
              className="mt-1 font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-wide text-zinc-100 sm:text-4xl"
            >
              {project.title.toUpperCase()}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-zinc-700 text-zinc-300 transition-colors hover:border-[#F2B705] hover:text-[#F2B705]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="my-4 border border-zinc-800 bg-[#050505] px-4 py-2">
          <div className="mx-auto max-w-[280px]">
            <SchematicArt kind={project.schematic} />
          </div>
        </div>

        <p className="text-sm leading-relaxed text-zinc-300">{project.summary}</p>
        <p className="mt-2 font-mono text-xs text-[#38BDF8]">Measured impact: {project.impact}</p>

        <div className="mt-4">
          <h4 className="font-mono text-xs uppercase tracking-wider text-zinc-400">
            Pipeline Architecture
          </h4>
          <ol className="mt-2 space-y-1.5 border border-zinc-800 bg-[#050505] p-3.5 text-xs text-zinc-300">
            {project.architectureSteps.map((step, index) => (
              <li key={step} className="flex gap-3">
                <span className="font-mono font-bold text-[#F2B705]">0{index + 1}.</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* Interactive Simulation Sandbox */}
        <div className="mt-4 border border-zinc-800 bg-[#050505] p-4">
          <div className="flex items-center justify-between gap-2">
            <h4 className="font-mono text-xs uppercase tracking-wider text-[#F2B705]">
              Interactive Inference Sandbox
            </h4>
            <span className="font-mono text-[11px] text-zinc-500">Client-side simulation</span>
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
              className="w-full resize-none border border-zinc-700 bg-[#0B0B0D] px-3 py-2 font-mono text-xs leading-relaxed text-zinc-100 focus:border-[#F2B705] focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap bg-[#F2B705] px-4 py-2 text-xs font-bold uppercase tracking-wider text-black transition-colors hover:bg-[#facc15]"
            >
              <Play className="h-3.5 w-3.5" />
              {project.demoLabel}
            </button>
          </form>

          {result && (
            <div className="mt-3 border-t border-zinc-800 pt-3">
              <p className="font-mono text-xs font-semibold text-zinc-100">{result.headline}</p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {result.metrics.map((m) => (
                  <div key={m.label} className="border border-zinc-800 bg-[#0B0B0D] p-2">
                    <p className="font-mono text-[10px] uppercase text-zinc-500">{m.label}</p>
                    <p className="font-mono text-xs font-semibold tabular-nums text-[#38BDF8]">
                      {m.value}
                    </p>
                  </div>
                ))}
              </div>
              <ul className="mt-2.5 space-y-1 font-mono text-[11px] text-zinc-400">
                {result.outputLines.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-zinc-800 pt-4">
          <p className="font-mono text-xs text-zinc-400">{project.stack.join(' · ')}</p>
          <a
            href={project.repoUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border border-zinc-700 px-4 py-2 text-xs font-semibold text-zinc-100 transition-colors hover:border-[#F2B705] hover:text-[#F2B705]"
          >
            View GitHub
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
